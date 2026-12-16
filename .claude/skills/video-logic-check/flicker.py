"""Automatic flicker / z-fighting detector for a rendered video.

usage: python flicker.py <video.mp4> [Short.tsx | "0,1.45,..."]

How it works: a pixel "blinks" at frame B when it differs from both neighbours A and C while A and C agree
(A -> B -> C = on -> off -> on). Smooth motion (walking, camera moves) never does that; rain moves, so it does not
blink in the SAME place. Outlines fighting each other (z-fighting), props passing through each other, and
texture shimmer blink in the same place again and again. A pixel that blinks 4+ times inside a 0.5 s window is
flagged. Dense clusters (red) are reported as FLICKER (fix); scattered dots (orange: rain, far tree tops,
thin railings) as shimmer. Reports every window with flagged pixels and saves a picture of each with the pixels marked red.
writes <video folder>/logic-check/flicker/*.png and flicker.txt
"""
import os
import re
import subprocess
import sys

import numpy as np

W, H = 270, 480
T_DIFF = 28      # grey levels: a real change
T_SAME = 12      # A and C agree
WINDOW = 15      # frames (0.5 s)
MIN_BLINKS = 4   # blinks at the same pixel inside a window
MIN_PIXELS = 12  # flagged pixels before a window is reported


def frames(path):
    p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
    size = W * H
    while True:
        buf = p.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape(H, W).astype(np.int16)


def starts_from(arg):
    if not arg:
        return []
    if os.path.exists(arg):
        m = re.search(r"const STARTS\s*=\s*\[([^\]]+)\]", open(arg, encoding="utf-8").read())
        return [float(x) for x in m.group(1).split(",") if x.strip()] if m else []
    return [float(x) for x in arg.split(",") if x.strip()]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    video = sys.argv[1]
    starts = starts_from(sys.argv[2] if len(sys.argv) > 2 else "")
    cuts = {round(s * 30) for s in starts}
    out = os.path.join(os.path.dirname(os.path.abspath(video)), "logic-check", "flicker")
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        os.remove(os.path.join(out, f))
    fs = list(frames(video))
    n = len(fs)
    blink = np.zeros((n, H, W), bool)
    for i in range(1, n - 1):
        # skip frames next to a cut: the picture changes completely there
        if i in cuts or i + 1 in cuts:
            continue
        a, b, c = fs[i - 1], fs[i], fs[i + 1]
        blink[i] = (np.abs(a - b) > T_DIFF) & (np.abs(c - b) > T_DIFF) & (np.abs(a - c) < T_SAME)
    report = []
    i = 0
    while i < n:
        j = min(n, i + WINDOW)
        hits = blink[i:j].sum(axis=0)
        mask = hits >= MIN_BLINKS
        # dense clusters = a real blinking edge (z-fighting, props through props); lone dots = rain or far-edge shimmer
        ii = np.pad(mask.astype(np.int32), ((4, 4), (4, 4))).cumsum(0).cumsum(1)
        ii = np.pad(ii, ((1, 0), (1, 0)))
        near = ii[9:, 9:] - ii[:-9, 9:] - ii[9:, :-9] + ii[:-9, :-9]
        dense = mask & (near >= 4)
        cnt = int(mask.sum())
        dcnt = int(dense.sum())
        if dcnt >= 8 or cnt >= MIN_PIXELS * 6:
            t0, t1 = i / 30, j / 30
            shot = sum(1 for s in starts if s <= t0 + 1e-6) if starts else 0
            ys, xs = np.nonzero(mask)
            box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
            img = np.stack([fs[(i + j) // 2]] * 3, -1).clip(0, 255).astype(np.uint8)
            img[mask] = [255, 160, 0]
            img[dense] = [255, 0, 0]
            name = os.path.join(out, f"t{t0:05.1f}_shot{shot:02d}.ppm")
            with open(name, "wb") as fh:
                fh.write(f"P6 {W} {H} 255\n".encode())
                fh.write(img.tobytes())
            png = name[:-4] + ".png"
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", name, "-vf", "scale=540:960:flags=neighbor", png])
            os.remove(name)
            kind = "FLICKER (fix)" if dcnt >= 8 else "shimmer (rain / thin or far edges: look, usually ok)"
            if dcnt >= 8:
                ys, xs = np.nonzero(dense)
                box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
            report.append(f"{t0:6.2f}-{t1:6.2f}s  shot {shot:02d}  {kind:52s} dense {dcnt:4d} / all {cnt:4d} px  region x{box[0]}-{box[2]} y{box[1]}-{box[3]} of {W}x{H}  -> {os.path.basename(png)}")
        i = j
    txt = os.path.join(out, "flicker.txt")
    open(txt, "w").write("\n".join(report) or "no flicker found")
    print("\n".join(report) or "no flicker found")
    print("report:", txt)


if __name__ == "__main__":
    main()
