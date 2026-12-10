// Build one Short: voice -> music -> render MP4.
// Usage: node scripts/build.mjs content/queue/2026-12-02.json [--sheet]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const epPath = process.argv[2];
if (!epPath) throw new Error("usage: node scripts/build.mjs <episode.json> [--sheet]");
const sheet = process.argv.includes("--sheet");
const ep = JSON.parse(readFileSync(epPath, "utf8"));
const root = resolve(".");
const buildDir = resolve("public/build");
mkdirSync(buildDir, { recursive: true });
mkdirSync("out", { recursive: true });
const py = process.env.PYTHON || "python3";

// voice: Kokoro (free, default) or ElevenLabs when the episode says "voice": "elevenlabs"
const tts = process.env.TTS || ep.voice || "kokoro";
execFileSync(py, [tts === "elevenlabs" ? "scripts/tts_eleven.py" : tts === "silent" ? "scripts/tts_silent.py" : "scripts/tts.py", epPath, buildDir], { stdio: "inherit" });
// illustrated scenes (Gemini), only for episodes that use "scene" visuals
if (ep.lines.some((l) => l.visual?.type === "scene")) execFileSync(py, ["scripts/images.py", epPath, buildDir], { stdio: "inherit" });
const timing = JSON.parse(readFileSync(`${buildDir}/timing.json`, "utf8"));
execFileSync(py, ["scripts/music.py", String(timing.duration + 1), ep.id, `${buildDir}/music.wav`], { stdio: "inherit" });

const inputProps = { ep, timing, handle: process.env.HANDLE || "@the.vaultora" };
const browserExecutable = process.env.CHROME_PATH || null;
const serveUrl = await bundle({ entryPoint: resolve(root, "remotion/index.ts"), publicDir: resolve(root, "public") });
const composition = await selectComposition({ serveUrl, id: "Short", inputProps, browserExecutable });

if (sheet) {
  // stills from the middle of every scene, for a quick visual check
  mkdirSync("out/review", { recursive: true });
  for (const [i, l] of timing.lines.entries()) {
    const frame = Math.round(((l.start + l.end) / 2) * composition.fps);
    await renderStill({ serveUrl, composition, inputProps, frame, output: `out/review/${ep.id}-${i}.png`, browserExecutable });
  }
  await renderStill({ serveUrl, composition, inputProps, frame: 0, output: `out/review/${ep.id}-first.png`, browserExecutable });
}

const output = resolve(`out/${ep.id}.mp4`);
await renderMedia({
  serveUrl, composition, inputProps, codec: "h264", outputLocation: output, browserExecutable,
  crf: 26, audioCodec: "aac", pixelFormat: "yuv420p", concurrency: Number(process.env.CONCURRENCY || 2),
  x264Preset: "veryfast",
  onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`render ${Math.round(progress * 100)}%\r`); },
});
// Instagram needs the index (moov atom) at the front of the file
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", output, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", output.replace(".mp4", "-final.mp4")]);
console.log(`\ndone: ${output.replace(".mp4", "-final.mp4")}`);
