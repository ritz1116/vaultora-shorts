# Vaultora Shorts

Daily AI Short for Vaultora (YouTube, Instagram, Facebook, Telegram). Free tools only.

1. **Scripts**: a weekly scheduled Claude task writes 7 fact-checked scripts to `content/queue/YYYY-MM-DD.json` (rules: `content/STYLE.md`).
2. **Render**: `.github/workflows/daily-render.yml` runs at 06:00 IST, makes the voice (Kokoro), music and video (Remotion), and publishes release `ep-YYYY-MM-DD` with `video.mp4` + `meta.json`.
3. **Post**: the Make scenario "Vaultora daily post" runs at 10:00 IST and posts today's release.

Local test: `pip install kokoro-onnx soundfile numpy && npm ci && node scripts/build.mjs content/queue/<date>.json --sheet`
(needs `models/kokoro-v1.0.onnx` and `models/voices-v1.0.bin` from the kokoro-onnx GitHub releases).
