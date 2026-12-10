"""Silent stand-in voice for test renders (TTS=silent): no API calls, timing estimated from text length.

Usage: python scripts/tts_silent.py <episode.json> <out_dir>
"""
import json, os, sys

import numpy as np
import soundfile as sf

ep = json.load(open(sys.argv[1], encoding="utf-8"))
out_dir = sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
sr, t, timing = 24000, 0.15, []
for line in ep["lines"]:
    dur = max(1.5, len(line["caption"]) / 15)  # about 15 characters a second
    timing.append({"start": round(t, 3), "end": round(t + dur, 3)}); t += dur + 0.25
sf.write(os.path.join(out_dir, "voice.wav"), np.zeros(int(t * sr), dtype=np.float32), sr)
json.dump({"lines": timing, "duration": round(t, 3)}, open(os.path.join(out_dir, "timing.json"), "w"), indent=1)
print(f"silent voice: {len(timing)} lines, {t:.1f}s")
