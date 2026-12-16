# Mike narration v2 for the zombie Short (15 Nov 2026). The user wanted more emotion, but earlier said heavy
# emotion tags sounded overdone. So the emotion comes from TIMING, not acting:
#   v1 measured: pauses between sentences 0.03-0.2 s everywhere (even after "Silence."), the plan section was
#   the fastest part (193 wpm), the chase no faster than the opening, -19 LUFS.
#   v2: one ElevenLabs call per section (with previous/next text so it flows, as in the Binance voice-build),
#   a speed per section (calm opening, slower dread, faster chase), real pauses placed by hand,
#   only three light tags, then the whole thing levelled to -14 LUFS.
# Run: XI_KEY=... python build.py   -> ../narration_mike_v2.mp3 + ../narration_mike_v2.json (word timings)
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error

key = os.environ.get("XI_KEY") or sys.exit("XI_KEY is not set")
HERE = os.path.dirname(os.path.abspath(__file__))
MIKE = "zfc8CJQpe8Kqyl0vvCzo"
# (name, text, speed, pause AFTER this section in seconds)
SECS = [
    ("s01", "Your house is surrounded by zombies. You have a high fever. And your medicine is outside.", 1.0, 0.3),
    ("s02", "It's lying in the yard, twenty steps from your door.", 1.0, 0.3),
    ("s03", "Zombies can't see well. But they hear everything.", 0.97, 0.25),
    ("s04", "One sound, and they all come.", 0.95, 0.45),
    ("s05", "So how do you get it?", 1.0, 0.45),
    ("s06", "You take your phone. You set a timer for ten seconds. And you throw it as far as you can.", 1.0, 0.25),
    ("s07", "It lands across the street. Then it starts to ring. Every zombie turns. And they walk toward the sound.", 1.0, 0.3),
    ("s08", "The yard is empty. Now you go.", 1.0, 0.25),
    ("s09", "Ten steps. Fifteen. Twenty. You grab the bag.", 0.95, 0.35),
    ("s10", "[whispers] Then the ringing stops.", 0.88, 0.25),
    ("s11", "[whispers] Silence.", 0.95, 0.9),
    ("s12", "Now the only sound out here is you. Every zombie turns around.", 0.95, 0.2),
    ("s13", "[urgent] And they run. You run too. Twenty steps back to the door. Ten. Five. You fall inside and slam the door.", 1.12, 0.15),
    ("s14", "Hands hit the other side.", 1.05, 0.55),
    ("s15", "[exhales] You made it. Just.", 0.95, 0.0),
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
out = os.path.join(HERE, "..", "narration_mike_v2.mp3")
raw = os.path.join(HERE, "joined.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", flt, "-map", "[o]", "-ar", "44100", raw], check=True)
# level to -14 LUFS for Shorts: measure, then apply the exact gain with a limiter at -1 dBTP
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.89", "-ar", "44100", "-b:a", "192k", out], check=True)
print("loudness", I, "LUFS -> -14")

json.dump({"characters": chars, "character_start_times_seconds": cst, "character_end_times_seconds": cen},
          open(os.path.join(HERE, "..", "narration_mike_v2.json"), "w"))
print("built", round(t, 2), "s ->", out)
