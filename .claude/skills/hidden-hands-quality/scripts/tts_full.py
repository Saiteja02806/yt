"""Voice every speech segment with Mike (ElevenLabs). Skips segments already generated."""
import base64, json, os, sys, time, urllib.request, urllib.error

key = os.environ["XI_KEY"]
MIKE = "zfc8CJQpe8Kqyl0vvCzo"
segs = json.load(open("segments.json", encoding="utf-8"))
speech = [s[1] for s in segs if s[0] == "speech"]
for k, text in enumerate(speech, 1):
    out = f"S{k:02d}"
    if os.path.exists(out + ".mp3") and os.path.exists(out + ".json"):
        continue
    body = {"text": text, "model_id": "eleven_multilingual_v2",
            "previous_text": " ".join(speech[:k - 1])[-500:],
            "next_text": speech[k][:300] if k < len(speech) else "",
            "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True}}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{MIKE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    for attempt in range(3):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300))
            break
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]
            if e.code in (429, 500, 502, 503) and attempt < 2:
                time.sleep(5 * (attempt + 1)); continue
            print(out, "HTTP", e.code, msg); sys.exit(1)
    open(out + ".mp3", "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(out + ".json", "w"))
    print(out, "ok", len(text), "chars", flush=True)
print("done", len(speech), "segments")
