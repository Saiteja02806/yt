"""Close-up contact sheets: every 3rd frame of the shots where a prop touches a person (hand-offs, held notes,
opening cases, drinks, money), big enough to see a prop passing through a hand, a head or a body.

usage: python contact.py <video.mp4> <Short.tsx> [shot numbers, e.g. 2,7,8,10]
With no shot numbers it takes every shot whose CFG entry mentions a prop near a person (propR, propL, tool,
Briefcase, BombCase, Note, Glass, MoneyStack, MoneyBag, Parachute, extra with a person in the same shot).
writes <video folder>/logic-check/contact/shotNN.jpg (frames 360x640, 6 per row, time printed under each)
"""
import os
import re
import subprocess
import sys

PROP_WORDS = ['coopJ', 'propR', 'propL', 'tool:', 'Briefcase', 'BombCase', 'Note', 'Glass', 'MoneyStack', 'MoneyBag', 'Parachute', 'Notepad', 'Tie ']


def shots_from(src):
    text = open(src, encoding='utf-8').read()
    starts = [float(x) for x in re.search(r"const STARTS\s*=\s*\[([^\]]+)\]", text).group(1).split(',') if x.strip()]
    # split the CFG into shot blocks by the /* N ... */ comments
    blocks = re.split(r"\n  /\* (\d+)[^*]*\*/", text[text.index('const CFG = ['):])
    picked = []
    for k in range(1, len(blocks) - 1, 2):
        n, body = int(blocks[k]), blocks[k + 1]
        if any(w in body for w in PROP_WORDS) and ('people' in body):
            picked.append(n)
    return starts, picked


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    video, src = sys.argv[1], sys.argv[2]
    starts, auto = shots_from(src)
    shots = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else auto
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout)
    out = os.path.join(os.path.dirname(os.path.abspath(video)), "logic-check", "contact")
    os.makedirs(out, exist_ok=True)
    for n in shots:
        s = starts[n - 1]
        e = starts[n] if n < len(starts) else dur
        name = os.path.join(out, f"shot{n:02d}.jpg")
        # every 3rd frame (0.1 s), max 24 frames, 6 per row
        step = max(0.1, (e - s) / 24)
        cnt = min(24, int((e - s) / step))
        rows = (cnt + 5) // 6
        vf = f"fps={1 / step:.4f},scale=360:640,tile=6x{rows}"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{s + 0.03:.3f}", "-to", f"{e - 0.03:.3f}", "-i", video, "-vf", vf, "-frames:v", "1", name], check=True)
        print(f"shot {n:02d}  {s:6.2f}-{e:6.2f}s  every {step:.2f}s  -> {name}")


if __name__ == "__main__":
    main()
