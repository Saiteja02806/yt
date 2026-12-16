# Full narration of the locked script, read normally (no emotion tags), in Brian and Callum.
# User direction 15 Nov 2026: keep it simple; the emotion-tag test sounded overdone.
# One request per voice with timestamps (for the captions). Key from XI_KEY, never written to a file.
import base64, json, os, re, sys, urllib.request, urllib.error

key = os.environ.get("XI_KEY") or sys.exit("XI_KEY is not set")
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "script-final.md"), encoding="utf-8").read().splitlines()
text = "\n\n".join(l.strip() for l in src if l.strip() and not l.startswith("#") and not l.startswith("Voice:"))
VOICES = {"mike": "zfc8CJQpe8Kqyl0vvCzo"}   # user, 15 Nov 2026: Mike (as in the Binance Short)
for name, vid in VOICES.items():
    body = {"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": 0.35, "similarity_boost": 0.8}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        print(name, "HTTP", e.code, e.read()[:300].decode(errors="ignore"))
        continue
    open(os.path.join(HERE, f"narration_{name}.mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d.get("alignment"), open(os.path.join(HERE, f"narration_{name}.json"), "w"))
    print(name, "ok")
