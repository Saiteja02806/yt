"""Cut every shot of a rendered video into an 8-frame motion strip for the video logic check.

usage: python strips.py <video.mp4> <Short.tsx | "0,1.45,4.11,...">
writes <video folder>/logic-check/shotNN.jpg (8 frames across the shot, 0-100%) and all.jpg (every strip stacked).
"""
import os
import re
import subprocess
import sys


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return float(out.strip())


def starts_from(arg):
    if os.path.exists(arg):
        src = open(arg, encoding="utf-8").read()
        m = re.search(r"const STARTS\s*=\s*\[([^\]]+)\]", src)
        if not m:
            sys.exit("no 'const STARTS = [...]' in " + arg)
        return [float(x) for x in m.group(1).split(",") if x.strip()]
    return [float(x) for x in arg.split(",") if x.strip()]


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    video, src = sys.argv[1], sys.argv[2]
    starts = starts_from(src)
    end = duration(video)
    out = os.path.join(os.path.dirname(os.path.abspath(video)), "logic-check")
    os.makedirs(out, exist_ok=True)
    strips = []
    for i, s in enumerate(starts):
        e = starts[i + 1] if i + 1 < len(starts) else end
        span = max(0.1, e - s)
        name = os.path.join(out, f"shot{i + 1:02d}.jpg")
        # 8 frames evenly across the shot (first frame just after the cut, last just before the next)
        times = [s + 0.04 + (span - 0.12) * k / 7 for k in range(8)]
        args = ["ffmpeg", "-nostdin", "-v", "error", "-y"]
        for t in times:
            args += ["-ss", f"{t:.3f}", "-i", video]
        chain = "".join(f"[{k}:v]scale=180:320,setsar=1[v{k}];" for k in range(8))
        chain += "".join(f"[v{k}]" for k in range(8)) + "hstack=8"
        args += ["-filter_complex", chain, "-frames:v", "1", name]
        subprocess.run(args, check=True)
        strips.append(name)
        print(f"shot {i + 1:02d}  {s:6.2f}-{e:6.2f}s  -> {name}")
    # one tall sheet with every strip, in order
    args = ["ffmpeg", "-nostdin", "-v", "error", "-y"]
    for n in strips:
        args += ["-i", n]
    args += ["-filter_complex", "".join(f"[{k}:v]" for k in range(len(strips))) + f"vstack={len(strips)}", os.path.join(out, "all.jpg")]
    subprocess.run(args, check=True)
    print("sheet:", os.path.join(out, "all.jpg"))


if __name__ == "__main__":
    main()
