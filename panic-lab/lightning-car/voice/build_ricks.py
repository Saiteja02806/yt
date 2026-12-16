# Mike narration for the lightning Short, built the RICKS way (user, 23 Nov 2026: "use Ricks' voice rules").
# Ricks Shorts, measured (knowledge/narration/shorts-narration.md, panic-lab-voice section 1):
#   214-233 wpm, ZERO silences over 0.4 s (one continuous read), character lines acted in the narrator's voice,
#   -14 LUFS with a small loudness range (about 2-3 LU).
# So: ONE continuous take (not 15 sections), fastest natural speed (1.2), the buddy's two lines acted with a light
# tag, then every gap capped at 0.25 s, then time-stretched to 222 wpm, then levelled to -14 LUFS with gentle
# compression. Word timings are carried through every step for the captions.
# Run with the key in XI_KEY:  python build_ricks.py  -> ../narration_ricks_v1.mp3 + ../narration_ricks_v1.json
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error

key = os.environ.get("XI_KEY") or sys.exit("XI_KEY is not set")
HERE = os.path.dirname(os.path.abspath(__file__))
MIKE = "zfc8CJQpe8Kqyl0vvCzo"
TARGET_WPM = 222
MAX_GAP = 0.25

src = open(os.path.join(HERE, "..", "script-v4.md"), encoding="utf-8").read().split("## Script v4")[1].split("## Checks")[0]
lines = [re.sub(r"^\d+\.\s*", "", l).strip() for l in src.splitlines() if re.match(r"^\d+\.", l)]
# act the buddy's two lines (Ricks acts dialogue); nothing else is tagged
text = " ".join(lines)
text = text.replace('"Metal attracts lightning, genius!"', '[shouting] "Metal attracts lightning, genius!"')
text = text.replace('"And look at those tyres! They\'re bald!"', '[shouting] "And look at those tyres! They\'re bald!"')
words_n = len(re.sub(r"\[[^\]]*\]", "", text).split())

raw_mp3, raw_js = os.path.join(HERE, "ricks_take.mp3"), os.path.join(HERE, "ricks_take.json")
if not os.path.exists(raw_mp3):
    body = {"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": 0.35, "similarity_boost": 0.8, "speed": 1.2}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{MIKE}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code} {e.read()[:300].decode(errors='ignore')}")
    open(raw_mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(raw_js, "w"))
    print("take ok", flush=True)
al = json.load(open(raw_js))
ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]

# 1) words with times
words, cur = [], None
for c, s, e in zip(ch, st, en):
    if c.isspace():
        if cur: words.append(cur); cur = None
    else:
        cur = [cur[0] + c, cur[1], e] if cur else [c, s, e]
if cur: words.append(cur)

# 2) cap every gap between words at MAX_GAP: cut the audio into word-runs and rejoin
segs, t_out, wmap = [], 0.0, []
run_start = words[0][1]
for i, (w, s, e) in enumerate(words):
    nxt = words[i + 1][1] if i + 1 < len(words) else None
    if nxt is None or nxt - e > MAX_GAP:
        a, b = max(0.0, run_start - 0.02), e + 0.06
        segs.append((a, b, MAX_GAP if nxt is not None else 0.0))
        run_start = nxt if nxt is not None else run_start
offs, t = [], 0.0
for a, b, g in segs:
    offs.append((a, b, t)); t += (b - a) + g
def remap(x):
    for a, b, o in offs:
        if x <= b + 1e-6: return o + max(0.0, x - a)
    return t
inputs, flt = [], ""
for k, (a, b, g) in enumerate(segs):
    inputs += ["-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", raw_mp3]
    flt += f"[{k}:a]afade=t=in:d=0.01,afade=t=out:st={max(0, b - a - 0.03):.3f}:d=0.03,apad=pad_dur={g}[p{k}];"
flt += "".join(f"[p{k}]" for k in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[o]"
tight = os.path.join(HERE, "ricks_tight.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", flt, "-map", "[o]", "-ar", "44100", "-ac", "1", tight], check=True)
dur_tight = t

# 3) stretch to the Ricks pace (keeps the pitch)
tempo = max(0.8, min(1.35, TARGET_WPM / (words_n / dur_tight * 60)))   # >1 speeds up
stretched = os.path.join(HERE, "ricks_stretched.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tight, "-af", f"atempo={tempo:.4f}", stretched], check=True)

# 4) level: gentle compression for a small loudness range, then exactly -14 LUFS with a -1 dBTP limiter
comp = os.path.join(HERE, "ricks_comp.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", stretched, "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2", comp], check=True)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", comp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])
out = os.path.join(HERE, "..", "narration_ricks_v1.mp3")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", comp, "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.89", "-ar", "44100", "-b:a", "192k", out], check=True)

# word timings for captions, through the gap-cap and the stretch
wt = [{"w": re.sub(r"\[[^\]]*\]", "", w).strip(), "t": round(remap(s) / tempo, 3), "end": round(remap(e) / tempo, 3)} for w, s, e in words]
wt = [x for x in wt if x["w"]]
json.dump(wt, open(os.path.join(HERE, "..", "narration_ricks_v1.json"), "w"), indent=0)
final = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], capture_output=True, text=True).stdout)
print(f"take {en[-1]:.1f} s, gaps capped -> {dur_tight:.1f} s, atempo {tempo:.3f} -> {final:.1f} s, {words_n} words = {words_n / final * 60:.0f} wpm")
