# Mike narration for the Panic Lab lightning Short (script v4, written the Ricks way). 23 Nov 2026.
# Copied from zombie-medicine-bag/voice-v2/build.py. Ricks Shorts run 214-231 wpm with about 0.3 s pauses
# (panic-lab-voice section 1), so: speed about 1.06, pauses 0.2-0.3 s, NO emotion tags, and ONE real silence
# (0.85 s) after "And the sky goes white." before the strike.
# Run with the key in XI_KEY (Windows user env var): python build.py -> ../narration_mike_v1.mp3 + .json
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error

key = os.environ.get("XI_KEY") or sys.exit("XI_KEY is not set")
HERE = os.path.dirname(os.path.abspath(__file__))
MIKE = "zfc8CJQpe8Kqyl0vvCzo"
# (name, text, speed, pause AFTER this section in seconds)
SECS = [
    ("s01", 'In the middle of a lightning storm, you run straight toward the biggest piece of metal in the field.', 1.0, 0.25),
    ("s02", 'You see, you and your buddy are halfway across an open field when the sky turns black, and there are only two places to hide: a giant old tree, or your rusty old car.', 1.06, 0.25),
    ("s03", 'Your buddy sprints for the tree. "Metal attracts lightning, genius!"', 1.06, 0.2),
    ("s04", "But you climb into the car, shut the door, and sit with your hands in your lap like you're waiting for a bus.", 1.06, 0.25),
    ("s05", '"And look at those tyres! They\'re bald!"', 1.06, 0.3),
    ("s06", "Then the air starts to hum, and the hair on your buddy's arms stands straight up.", 1.0, 0.2),
    ("s07", 'And the sky goes white.', 0.95, 0.85),
    ("s08", 'Lightning five times hotter than the surface of the sun slams into your roof.', 1.06, 0.2),
    ("s09", 'The radio dies. The antenna sparks. A tyre bangs flat.', 1.1, 0.25),
    ("s10", 'Your buddy is screaming your name from under the tree.', 1.06, 0.3),
    ("s11", 'Then your door creaks open, and you step out without a single scratch.', 1.0, 0.35),
    ("s12", 'You see, the metal never pulled the lightning in, and the rubber never mattered. The lightning raced around the outside of the metal shell and into the ground. Around you, not through you.', 1.0, 0.3),
    ("s13", 'But lightning loves the tallest thing around.', 1.0, 0.2),
    ("s14", 'Right on cue, the next lightning strike hits the tree, and your buddy lands in the mud with his hair smoking.', 1.06, 0.3),
    ("s15", 'He picks himself up, walks over without a word, and climbs into your back seat.', 0.97, 0.0),
]
strip = lambda s: re.sub(r"\[[^\]]*\]\s*", "", s)
texts = [strip(t) for _, t, _, _ in SECS]


def tts(i, name, text, speed):
    mp3, js = os.path.join(HERE, name + ".mp3"), os.path.join(HERE, name + ".json")
    if os.path.exists(mp3):
        return json.load(open(js))
    vs = {"stability": 0.35, "similarity_boost": 0.8, "speed": speed}
    body = {"text": text, "model_id": "eleven_v4", "voice_settings": vs}
    if i > 0:
        body["previous_text"] = " ".join(texts[:i])[-500:]
    if i + 1 < len(texts):
        body["next_text"] = texts[i + 1][:300]
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{MIKE}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f"{name} HTTP {e.code} {e.read()[:300].decode(errors='ignore')}")
    open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(js, "w"))
    print(name, "ok", flush=True)
    return d["alignment"]


# 1) generate each section; 2) trim each to its spoken words (+ small tails); 3) join with the set pauses
parts, chars, cst, cen, t = [], [], [], [], 0.0
for i, (name, text, speed, pause) in enumerate(SECS):
    al = tts(i, name, text, speed)
    sp = [k for k, c in enumerate(al["characters"]) if not c.isspace()]
    a = max(0.0, al["character_start_times_seconds"][sp[0]] - 0.02)
    b = min(al["character_end_times_seconds"][sp[-1]] + 0.12, float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(HERE, name + ".mp3")], capture_output=True, text=True).stdout))
    wav = os.path.join(HERE, name + "_t.wav")
    dur = b - a
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(HERE, name + ".mp3"), "-ss", f"{a:.3f}", "-to", f"{b:.3f}",
                    "-af", f"afade=t=in:d=0.02,afade=t=out:st={max(0, dur - 0.07):.3f}:d=0.07", "-ar", "44100", "-ac", "1", wav], check=True)
    for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if s >= a - 0.001 and e <= b + 0.2:
            chars.append(c); cst.append(round(t + s - a, 3)); cen.append(round(t + e - a, 3))
    chars.append(" "); cst.append(round(t + b - a, 3)); cen.append(round(t + b - a, 3))
    real = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout)
    parts.append((wav, pause))
    t += real + pause

# join: each part followed by its pause of silence
inputs, flt, n = [], "", 0
for wav, pause in parts:
    inputs += ["-i", wav]
for k, (wav, pause) in enumerate(parts):
    flt += f"[{k}:a]apad=pad_dur={pause}[p{k}];"
flt += "".join(f"[p{k}]" for k in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[v];anoisesrc=color=pink:amplitude=0.0008:sample_rate=44100,atrim=0:{t + 1:.2f}[n];[v][n]amix=inputs=2:duration=first:normalize=0[o]"
out = os.path.join(HERE, "..", "narration_mike_v1.mp3")
raw = os.path.join(HERE, "joined.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", flt, "-map", "[o]", "-ar", "44100", raw], check=True)
# level to -14 LUFS for Shorts: measure, then apply the exact gain with a limiter at -1 dBTP
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.89", "-ar", "44100", "-b:a", "192k", out], check=True)
print("loudness", I, "LUFS -> -14")

json.dump({"characters": chars, "character_start_times_seconds": cst, "character_end_times_seconds": cen},
          open(os.path.join(HERE, "..", "narration_mike_v1.json"), "w"))
print("built", round(t, 2), "s ->", out)
