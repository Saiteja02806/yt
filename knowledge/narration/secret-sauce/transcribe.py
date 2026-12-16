# Transcribe every Short in D:\reference videos with whisper.cpp (ffmpeg's whisper filter, ggml-small.en),
# for the "secret sauce" study (25 Nov 2026). Long-form zombie episodes and the 5-minute short film are skipped.
# Output: transcripts/<name>.srt and transcripts/_durations.txt
import os, re, subprocess, glob, shutil
SRC = r"D:\reference videos"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "transcripts"); os.makedirs(OUT, exist_ok=True)
WDIR = os.path.expanduser(r"~\.cache\whisper")      # the model lives here; the filter can't take a "C:" path
durs = []
for f in sorted(glob.glob(os.path.join(SRC, "*.mp4"))):
    b = os.path.splitext(os.path.basename(f))[0]
    b = re.sub(r"vidssave\.com |#.*| 720P| 1080P", "", b); b = re.sub(r"[^A-Za-z0-9 ]", "", b).strip(); b = re.sub(r" +", "_", b)
    if b.startswith(("Zombie", "1_MINUTE")): continue
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    durs.append(f"{b} {d:.1f}")
    dst = os.path.join(OUT, b + ".srt")
    if os.path.exists(dst) and os.path.getsize(dst) > 0: continue
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f, "-vn", "-af",
                    "whisper=model=ggml-small.en.bin:language=en:destination=ss_tmp.srt:format=srt", "-f", "null", "-"], cwd=WDIR)
    tmp = os.path.join(WDIR, "ss_tmp.srt")
    if os.path.exists(tmp): shutil.move(tmp, dst); print("ok", b, flush=True)
    else: print("FAILED", b, flush=True)
open(os.path.join(OUT, "_durations.txt"), "w").write("\n".join(durs))
