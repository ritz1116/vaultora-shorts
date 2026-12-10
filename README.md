# Vaultora Shorts

Daily AI Short for Vaultora (YouTube, Instagram, Facebook, Telegram). Free tools only.

1. **Scripts**: a weekly scheduled Claude task writes 7 fact-checked scripts to `content/queue/YYYY-MM-DD.json` (rules: `content/STYLE.md`).
2. **Render**: `.github/workflows/daily-render.yml` runs at 06:00 IST, makes the voice (Kokoro), music and video (Remotion), and publishes release `ep-YYYY-MM-DD` with `video.mp4` + `meta.json`.
3. **Post**: the Make scenario "Vaultora daily post" runs at 10:00 IST and posts today's release.

Local test: `pip install kokoro-onnx soundfile numpy && npm ci && node scripts/build.mjs content/queue/<date>.json --sheet`
(needs `models/kokoro-v1.0.onnx` and `models/voices-v1.0.bin` from the kokoro-onnx GitHub releases).

## Art reels (Hinglish, illustrated)

Episodes in `content/art-series/` use two extra things:
- `"voice": "elevenlabs"` → `scripts/tts_eleven.py` (needs secret `ELEVENLABS_API_KEY`; voice "Anant" (episode field `voice_name`) must be in *My Voices*, or set the repo variable `ELEVENLABS_VOICE_ID`).
- `scene` visuals → `scripts/images.py` makes 9:16 illustrations with the Gemini API (secret `GEMINI_API_KEY`), all in the episode's `art.style`, with `art.character` kept consistent by passing the first scene as a reference.

Review first: Actions → **art-test-render** → Run (episode `art-day0`). It publishes a pre-release `art-test-art-day0` with `video.mp4`; nothing is posted.
To schedule: copy the episode to `content/queue/YYYY-MM-DD.json` (the normal daily-render then publishes `ep-YYYY-MM-DD`) and switch on the Make scenario "Vaultora daily post".
Local test without API calls: `TTS=silent node scripts/build.mjs content/art-series/art-day0.json --sheet` (put placeholder JPGs in `public/build/scenes/`).
