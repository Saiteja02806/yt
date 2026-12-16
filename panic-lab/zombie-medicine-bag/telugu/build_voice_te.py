# Telugu voice for the Panic Lab zombie medicine Short (26 Nov 2026).
# The user generated Mike reading script v1 (ElevenLabs 2026-11-26T06_15_22, 64.2 s). This script:
#   1) gets word timings with ElevenLabs forced alignment (audio + the 22 script lines);
#   2) tightens the pauses the Panic Lab way: short gaps capped at MAX_GAP, but the story pauses kept
#      (the think pause after line 7, the true silence after line 15, a breath before the last line);
#   3) levels to -14 LUFS;
#   4) writes each line's start/end in the final audio and the warp knots [teluguTime, videoTime] for ShortPL.
# Run with the key in XI_KEY:  python build_voice_te.py
import json, os, re, subprocess, sys, uuid, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = r"C:\Users\chund\Downloads\ElevenLabs_2026-11-26T06_15_22_Mike - 2D & 3D POV_Storytime _pvc_s50_sim75_v4.mp3"
MAX_GAP = 0.3
KEEP = {7: 0.8, 15: 1.0, 21: 0.5}   # pause AFTER these lines (seconds)

md = open(os.path.join(HERE, "script-telugu.md"), encoding="utf-8").read()
sec = md.split("## Script v1")[1].split("| Line |")[0]
lines = [re.sub(r"^\d+\.\s*", "", l).strip() for l in sec.splitlines() if re.match(r"^\d+\.\s", l)]
assert len(lines) == 22, len(lines)
text = "\n".join(lines)

al_path = os.path.join(HERE, "alignment.json")
if not os.path.exists(al_path):
    key = os.environ.get("XI_KEY") or sys.exit("XI_KEY is not set")
    b = uuid.uuid4().hex
    audio = open(SRC, "rb").read()
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"voice.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n").encode() + audio + \
           (f"\r\n--{b}\r\nContent-Disposition: form-data; name=\"text\"\r\n\r\n").encode() + text.encode("utf-8") + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/forced-alignment", data=body,
                                 headers={"xi-api-key": key, "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code} {e.read()[:400].decode(errors='ignore')}")
    json.dump(d, open(al_path, "w", encoding="utf-8"), ensure_ascii=False)
al = json.load(open(al_path, encoding="utf-8"))
words = [(w["text"], w["start"], w["end"]) for w in al["words"] if w["text"].strip()]
counts = [len(l.split()) for l in lines]
print("aligned words", len(words), "script words", sum(counts), "loss", round(al.get("loss", 0), 3))
assert len(words) == sum(counts), "word count mismatch"
spans, k, last_of_line = [], 0, {}
for li, c in enumerate(counts, start=1):
    seg = words[k:k + c]; spans.append((seg[0][1], seg[-1][2])); last_of_line[k + c - 1] = li; k += c

# runs of speech; the gap after each run is MAX_GAP, or the kept story pause if the run ends a KEEP line
runs, rs = [], words[0][1]
for i, (w, s, e) in enumerate(words):
    nxt = words[i + 1][1] if i + 1 < len(words) else None
    li = last_of_line.get(i)
    keep = KEEP.get(li) if li else None
    if nxt is None or nxt - e > MAX_GAP or keep:
        gap = 0.0 if nxt is None else (keep if keep else MAX_GAP)
        runs.append((max(0.0, rs - 0.03), e + 0.08, gap)); rs = nxt
offs, t = [], 0.0
for a, b2, g in runs:
    offs.append((a, b2, t)); t += (b2 - a) + g
def remap(x):
    for a, b2, o in offs:
        if x <= b2 + 1e-6: return o + max(0.0, x - a)
    return t
inputs, flt = [], ""
for i, (a, b2, g) in enumerate(runs):
    inputs += ["-ss", f"{a:.3f}", "-to", f"{b2:.3f}", "-i", SRC]
    flt += f"[{i}:a]afade=t=in:d=0.01,afade=t=out:st={max(0, b2 - a - 0.03):.3f}:d=0.03,apad=pad_dur={g}[p{i}];"
flt += "".join(f"[p{i}]" for i in range(len(runs))) + f"concat=n={len(runs)}:v=0:a=1,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=7[o]"
wav = os.path.join(HERE, "narration_te.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", flt, "-map", "[o]", "-ar", "44100", "-ac", "2", wav], check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout)

lt = [{"line": i + 1, "start": round(remap(s), 3), "end": round(remap(e), 3)} for i, (s, e) in enumerate(spans)]
json.dump(lt, open(os.path.join(HERE, "lines_te.json"), "w"), indent=0)
# English shot starts on the video clock (the locked narration-final), one per Telugu line
EN = [0.0, 2.60, 4.16, 6.14, 9.64, 13.73, 16.50, 18.63, 22.12, 24.64, 28.40, 31.98, 35.11, 39.86, 41.87, 44.29, 47.17, 49.05, 51.17, 54.17, 56.40, 58.71]
VIDEO_END = 61.75
TE_END = round(dur + 0.6, 3)
knots = [[0.0, 0.0]] + [[x["start"] - 0.12 if i else 0.0, EN[i]] for i, x in enumerate(lt)][1:] + [[TE_END, VIDEO_END]]
json.dump({"knots": knots, "end": TE_END}, open(os.path.join(ROOT, "hidden-hands-video", "src", "three", "pl_te_warp.json"), "w"), indent=0)
print(f"original 64.2 s -> {dur:.1f} s; video {TE_END} s")
for x, e in zip(lt, EN):
    print(f"{x['line']:2d} {x['start']:6.2f}-{x['end']:6.2f}  (English shot at {e:5.2f})")
