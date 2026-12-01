"""Make the English voice-over for one episode with Kokoro (open-source, Apache-2.0).

Usage: python scripts/tts.py <episode.json> <out_dir>
Writes <out_dir>/voice.wav and <out_dir>/timing.json (start/end seconds per line).

Hinglish text: write Hindi words in Devanagari and English/tech words in Latin script.
espeak-ng then reads Hindi with Hindi sounds and English words with English sounds.
"""
import json, os, re, sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODELS = os.environ.get("KOKORO_DIR", "models")
VOICE = os.environ.get("VOICE", "af_heart")
LANG = os.environ.get("VOICE_LANG", "en-us")
SPEED = float(os.environ.get("VOICE_SPEED", "1.12"))
GAP = 0.22  # seconds of silence between lines
LEAD = 0.15  # silence before the first line

ep_path, out_dir = sys.argv[1], sys.argv[2]
ep = json.load(open(ep_path, encoding="utf-8"))
os.makedirs(out_dir, exist_ok=True)

k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))

chunks, timing, t = [], [], 0.0
sr = 24000
chunks.append(np.zeros(int(LEAD * sr), dtype=np.float32)); t += LEAD
for i, line in enumerate(ep["lines"]):
    ph = k.tokenizer.phonemize(line["say"], LANG)
    ph = re.sub(r"\([a-z-]+\)", "", ph)  # drop espeak language-switch markers
    audio, sr = k.create(ph, voice=VOICE, speed=SPEED, is_phonemes=True)
    dur = len(audio) / sr
    timing.append({"start": round(t, 3), "end": round(t + dur, 3)})
    chunks.append(audio.astype(np.float32)); t += dur
    chunks.append(np.zeros(int(GAP * sr), dtype=np.float32)); t += GAP

voice = np.concatenate(chunks)
peak = float(np.max(np.abs(voice))) or 1.0
voice = voice / peak * 0.89  # normalise loudness
sf.write(os.path.join(out_dir, "voice.wav"), voice, sr)
json.dump({"lines": timing, "duration": round(t, 3)}, open(os.path.join(out_dir, "timing.json"), "w"), indent=1)
print(f"voice: {len(timing)} lines, {t:.1f}s")
