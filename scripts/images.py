"""Generate the illustrated scenes of one episode with the Gemini API (Nano Banana).

Usage: python scripts/images.py <episode.json> <out_dir>
For every line whose visual is {"type": "scene", "image": "<name>", "prompt": "..."} this writes
<out_dir>/scenes/<name>.jpg (9:16). The episode's "art" block keeps every scene in one look:
  "art": {"style": "<master style prompt>", "character": "<who appears in every scene>"}
The first scene generated is passed to the later ones as a reference so the character stays the same.
Scenes already on disk are reused (no second charge on a re-run).

Env: GEMINI_API_KEY (required), IMAGE_MODEL (default gemini-nano-banana-2.1), IMAGE_SIZE (default 1K)
"""
import base64, json, os, sys, time, urllib.request

KEY = os.environ.get("GEMINI_API_KEY")
MODEL = os.environ.get("IMAGE_MODEL", "gemini-nano-banana-2.1")
SIZE = os.environ.get("IMAGE_SIZE", "1K")
URL = "https://generativelanguage.googleapis.com/v1beta/interactions"

ep_path, out_dir = sys.argv[1], sys.argv[2]
ep = json.load(open(ep_path, encoding="utf-8"))
art = ep.get("art", {})
scenes = [l["visual"] for l in ep["lines"] if l["visual"].get("type") == "scene"]
seen, todo = set(), []
for v in scenes:  # the same image can be used by several lines
    if v["image"] not in seen: seen.add(v["image"]); todo.append(v)
os.makedirs(os.path.join(out_dir, "scenes"), exist_ok=True)
path = lambda name: os.path.join(out_dir, "scenes", f"{name}.jpg")


def find_image(j):
    if isinstance(j.get("output_image"), dict) and j["output_image"].get("data"):
        return j["output_image"]["data"]
    for step in reversed(j.get("steps", [])):
        for block in reversed(step.get("content", []) or []):
            if block.get("type") == "image" and block.get("data"):
                return block["data"]
    return None


def generate(prompt, ref):
    content = [{"type": "text", "text": prompt}]
    if ref:
        content.append({"type": "image", "mime_type": "image/jpeg", "data": base64.b64encode(open(ref, "rb").read()).decode()})
    body = {"model": MODEL, "input": content,
            "response_format": {"type": "image", "mime_type": "image/jpeg", "aspect_ratio": "9:16", "image_size": SIZE}}
    for i in range(4):
        req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                     headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data = find_image(json.loads(r.read()))
            if data: return base64.b64decode(data)
            print("  no image in the reply, retrying")
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:500]
            if e.code not in (429, 500, 502, 503) or i == 3: sys.exit(f"Gemini image API -> HTTP {e.code}: {msg}")
            print(f"  HTTP {e.code}, retrying")
        time.sleep(6 * (i + 1))
    sys.exit("Gemini returned no image after 4 tries")


if not todo:
    sys.exit(0)
if any(not os.path.exists(path(v["image"])) for v in todo) and not KEY:
    sys.exit("GEMINI_API_KEY is not set")
ref = None
for v in todo:
    out = path(v["image"])
    if not os.path.exists(out):
        prompt = (f"{v['prompt']}\n\nArt style: {art.get('style', '')}\n"
                  + (f"Main character (keep exactly the same face, hair and clothes): {art['character']}\n" if art.get("character") and v.get("character", True) else "")
                  + "Vertical 9:16 composition. Leave the lower third calm (captions go there). No text, letters, logos or watermarks in the image.")
        if ref: prompt += "\nMatch the reference image's art style, colours and character exactly."
        open(out, "wb").write(generate(prompt, ref if v.get("character", True) else None))
        print(f"scene {v['image']}: generated")
    else:
        print(f"scene {v['image']}: reused")
    if v.get("character", True): ref = ref or out
print(f"scenes: {len(todo)} ({MODEL}, {SIZE})")
