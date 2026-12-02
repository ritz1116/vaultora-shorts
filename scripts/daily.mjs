// Daily job: render content/queue/<date>.json, publish release ep-<date> with
// video.mp4 + meta.json for Make, then move the script to content/posted/.
// Usage: node scripts/daily.mjs 2026-12-02
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

const date = process.argv[2];
const repo = process.env.GITHUB_REPOSITORY || "ritz1116/vaultora-shorts";
const qPath = `content/queue/${date}.json`;
const ep = JSON.parse(readFileSync(qPath, "utf8"));
const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });

run("node", ["scripts/build.mjs", qPath]);
copyFileSync(`out/${ep.id}-final.mp4`, "out/video.mp4");

const tag = `ep-${date}`;
const meta = {
  date, id: ep.id, format: ep.format,
  title: ep.title.slice(0, 100),
  description: ep.description,
  ig_caption: ep.ig_caption,
  telegram_caption: ep.telegram_caption || ep.ig_caption,
  tags: ep.tags || [],
  publish: process.env.PUBLISH || ep.publish || "public",
  video_url: `https://github.com/${repo}/releases/download/${tag}/video.mp4`,
};
writeFileSync("out/meta.json", JSON.stringify(meta, null, 2));

run("gh", ["release", "create", tag, "out/video.mp4", "out/meta.json",
  "--title", `${date}: ${ep.title.replace(/#\w+/g, "").trim()}`, "--notes", ep.description]);

// keep the queue tidy: move the script to posted/
run("git", ["config", "user.name", "vaultora-bot"]);
run("git", ["config", "user.email", "vaultora-bot@users.noreply.github.com"]);
run("git", ["mv", qPath, `content/posted/${date}.json`]);
run("git", ["commit", "-m", `Rendered ${tag}`]);
run("git", ["pull", "--rebase", "-q"]);
run("git", ["push"]);
console.log(`published ${tag}`);
