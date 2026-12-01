"""Generate an original, copyright-free background track (soft pads + light beat).

Usage: python scripts/music.py <seconds> <seed> <out.wav>
Every episode gets a different key, progression and tempo from its seed.
"""
import sys
import numpy as np
import soundfile as sf

secs, seed, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
import hashlib
rng = np.random.default_rng(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))
sr = 44100
n = int(secs * sr)
t = np.arange(n) / sr

bpm = rng.choice([92, 98, 104, 110])
beat = 60 / bpm
root = 220 * 2 ** (rng.integers(-3, 4) / 12)  # random key around A3
progs = [[0, 5, 3, 4], [0, 3, 5, 4], [5, 3, 0, 4], [0, 4, 5, 3]]
prog = progs[rng.integers(len(progs))]
scale = [0, 2, 4, 5, 7, 9, 11]  # major scale degrees
minor = rng.random() < 0.5
if minor:
    scale = [0, 2, 3, 5, 7, 8, 10]

def chord(deg):
    notes = [scale[(deg + k) % 7] + 12 * ((deg + k) // 7) for k in (0, 2, 4)]
    return [root * 2 ** (s / 12) for s in notes]

bar = beat * 4
pad = np.zeros(n)
for b in range(int(secs / bar) + 1):
    s0, s1 = int(b * bar * sr), min(n, int((b + 1) * bar * sr))
    if s0 >= n:
        break
    seg = t[s0:s1] - b * bar
    env = np.minimum(1, seg / 0.6) * np.minimum(1, (bar - seg) / 0.4)
    for f in chord(prog[b % len(prog)]):
        pad[s0:s1] += env * (np.sin(2 * np.pi * f * t[s0:s1]) + 0.3 * np.sin(2 * np.pi * 2 * f * t[s0:s1]))
pad *= 0.12

drums = np.zeros(n)
for i in range(int(secs / beat) + 1):
    s0 = int(i * beat * sr)
    if s0 >= n:
        break
    L = min(int(0.25 * sr), n - s0)
    tt = np.arange(L) / sr
    if i % 2 == 0:  # kick
        drums[s0:s0 + L] += np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 12) * 0.5
    else:  # soft snare/clap
        drums[s0:s0 + L] += rng.standard_normal(L) * np.exp(-tt * 25) * 0.12
    h0 = int((i + 0.5) * beat * sr)  # off-beat hat
    if h0 < n:
        HL = min(int(0.05 * sr), n - h0)
        drums[h0:h0 + HL] += rng.standard_normal(HL) * np.exp(-np.arange(HL) / sr * 80) * 0.05

mix = pad + drums
fade = int(1.2 * sr)
mix[:fade] *= np.linspace(0, 1, fade)
mix[-fade:] *= np.linspace(1, 0, fade)
mix = mix / (np.max(np.abs(mix)) or 1) * 0.8
sf.write(out, np.stack([mix, mix], axis=1).astype(np.float32), sr)
print(f"music: {secs:.1f}s, {bpm} bpm, {'minor' if minor else 'major'}")
