"""Make the voice-over for one episode with ElevenLabs (used when the episode has "voice": "elevenlabs").

Usage: python scripts/tts_eleven.py <episode.json> <out_dir>
Writes <out_dir>/voice.wav and <out_dir>/timing.json (start/end seconds per line), like scripts/tts.py.

Env:
  ELEVENLABS_API_KEY   required
  ELEVENLABS_VOICE_ID  optional; otherwise the voice is looked up by name in "My Voices"
  ELEVENLABS_VOICE     name to look up (default "Viraj"); the episode's "voice_name" wins
  ELEVENLABS_MODEL     default "eleven_multilingual_v2" (about 1 credit per character)
Hinglish: write Hindi words in Devanagari and English words in Latin script, as in the Kokoro episodes.
"""
import io, json, os, subprocess, sys, time, urllib.parse, urllib.request

import numpy as np
import soundfile as sf

API = "https://api.elevenlabs.io"
KEY = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("ELEVENLABS_API_KEY is not set")
MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")
GAP, LEAD, SR = 0.25, 0.15, 44100

ep_path, out_dir = sys.argv[1], sys.argv[2]
ep = json.load(open(ep_path, encoding="utf-8"))
os.makedirs(out_dir, exist_ok=True)


def call(path, body=None, tries=4):
    for i in range(tries):
        req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                     headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:400]
            if e.code in (429, 500, 502, 503) and i < tries - 1:
                time.sleep(5 * (i + 1)); continue
            sys.exit(f"ElevenLabs {path} -> HTTP {e.code}: {msg}")


def voice_id():
    vid = os.environ.get("ELEVENLABS_VOICE_ID")
    if vid:
        return vid
    name = ep.get("voice_name") or os.environ.get("ELEVENLABS_VOICE", "Viraj")
    res = json.loads(call("/v2/voices?" + urllib.parse.urlencode({"search": name, "page_size": 20})))
    for v in res.get("voices", []):
        if v["name"].lower().startswith(name.lower()):
            print(f"voice: {v['name']} ({v['voice_id']})")
            return v["voice_id"]
    sys.exit(f'Voice "{name}" is not in My Voices. In ElevenLabs open the voice library, press + on it, '
             "or set ELEVENLABS_VOICE_ID.")


VID = voice_id()
says = [l["say"] for l in ep["lines"]]
chunks, timing, t = [np.zeros(int(LEAD * SR), dtype=np.float32)], [], LEAD
for i, text in enumerate(says):
    body = {"text": text, "model_id": MODEL,
            "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.2, "use_speaker_boost": True}}
    if i: body["previous_text"] = says[i - 1]          # keeps the tone continuous across lines
    if i + 1 < len(says): body["next_text"] = says[i + 1]
    mp3 = call(f"/v1/text-to-speech/{VID}?output_format=mp3_44100_128", body)
    wav = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(SR), "-f", "wav", "pipe:1"],
                         input=mp3, capture_output=True, check=True).stdout
    audio, _ = sf.read(io.BytesIO(wav), dtype="float32")
    dur = len(audio) / SR
    timing.append({"start": round(t, 3), "end": round(t + dur, 3)})
    chunks += [audio, np.zeros(int(GAP * SR), dtype=np.float32)]; t += dur + GAP
    print(f"  line {i + 1}/{len(says)}: {dur:.1f}s")

voice = np.concatenate(chunks)
voice = voice / (float(np.max(np.abs(voice))) or 1.0) * 0.89
sf.write(os.path.join(out_dir, "voice.wav"), voice, SR)
json.dump({"lines": timing, "duration": round(t, 3)}, open(os.path.join(out_dir, "timing.json"), "w"), indent=1)
print(f"voice (ElevenLabs {MODEL}): {len(timing)} lines, {t:.1f}s, {sum(len(s) for s in says)} characters")
