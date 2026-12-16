"""Look gate: colour and light numbers per shot, against the reference videos (measured 17 Nov 2026).

usage: python looks.py <video.mp4> [Short.tsx]   (with the Short's source it reports per shot, else per 2 s)
Ignores the caption band (y 64-76% of height). Frames are sampled at 4 per second, 270x480.

Reference ranges (Ricks x3, Napoleon, Instinct, Prisoner, Aged Backwards, Shooting Star):
  brightness (mean luma 0-255) 66-133, most 100-120
  saturation (mean HSV S, %)   29-60,  most 43-55
  clipped white (% of pixels with a channel > 247)  0.35-5.7, most under 3
  flat area (% of 8x8 blocks with almost no texture)  6-43, Ricks 6-29
  contrast (std of luma)        52-68
Per 2-second window across all references (5th / 50th / 90th / 95th percentile):
  brightness 53 / 110 / 144 / 152   saturation 25 / 47 / 64 / 70   clipped 0.1 / 1.8 / 7.2 / 9.3
  flat 4 / 20 / 40 / 46             contrast 43 / 55 / 68 / 73
Gate = outside what 95% of reference windows do (fails a shot): clipped white > 9%, brightness outside 50-152,
flat area > 46%. Warn = outside 90%: clipped > 7%, contrast > 68, saturation < 25.
Whole video should land near the reference medians: clipped about 2%, brightness about 110, flat about 20%.
"""
import os, re, subprocess, sys
import numpy as np

W, H, FPS = 270, 480, 4


def load(path):
    p = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    n = len(a) // (W * H * 3)
    return a[: n * W * H * 3].reshape(n, H, W, 3).astype(np.float32) / 255


def stats(f):
    keep = np.ones(H, bool)
    keep[int(H * 0.64):int(H * 0.76)] = False
    f = f[:, keep]
    mx, mn = f.max(-1), f.min(-1)
    s = np.where(mx > 1e-3, (mx - mn) / np.maximum(mx, 1e-3), 0)
    luma = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
    b = luma[:, : luma.shape[1] // 8 * 8, : luma.shape[2] // 8 * 8]
    b = b.reshape(b.shape[0], b.shape[1] // 8, 8, b.shape[2] // 8, 8).std(axis=(2, 4))
    return dict(bright=luma.mean() * 255, sat=s.mean() * 100, clip=(mx > 0.97).mean() * 100, flat=(b < 0.006).mean() * 100, contrast=luma.std() * 255)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    v = sys.argv[1]
    f = load(v)
    n = len(f)
    if len(sys.argv) > 2:
        st = [float(x) for x in re.search(r"const STARTS\s*=\s*\[([^\]]+)\]", open(sys.argv[2], encoding='utf-8').read()).group(1).split(',') if x.strip()]
    else:
        st = [i * 2.0 for i in range(int(n / FPS / 2) + 1)]
    edges = st + [n / FPS]
    fails = 0
    print(f"{'shot':>4} {'time':>13} {'bright':>6} {'sat':>5} {'clip%':>6} {'flat%':>6} {'contr':>6}  verdict")
    for i in range(len(st)):
        a, b = int(edges[i] * FPS), max(int(edges[i] * FPS) + 1, int(edges[i + 1] * FPS))
        if a >= n:
            break
        r = stats(f[a:b])
        bad = []
        if r['clip'] > 9: bad.append('BURNT WHITE')
        if not 50 <= r['bright'] <= 152: bad.append('TOO DARK' if r['bright'] < 50 else 'TOO BRIGHT')
        if r['flat'] > 46: bad.append('FLAT (no texture)')
        warn = []
        if r['clip'] > 7: warn.append('near burnt')
        if r['contrast'] > 68: warn.append('harsh contrast')
        if r['sat'] < 25: warn.append('dull colour')
        fails += bool(bad)
        verdict = ('FAIL: ' + ', '.join(bad)) if bad else ('ok' + (' (warn: ' + ', '.join(warn) + ')' if warn else ''))
        print(f"{i + 1:4d} {edges[i]:6.2f}-{edges[i + 1]:6.2f} {r['bright']:6.0f} {r['sat']:5.1f} {r['clip']:6.2f} {r['flat']:6.1f} {r['contrast']:6.1f}  {verdict}")
    r = stats(f)
    print(f"\nwhole video: bright {r['bright']:.0f}  sat {r['sat']:.1f}  clip {r['clip']:.2f}%  flat {r['flat']:.1f}%  contrast {r['contrast']:.1f}   failing shots: {fails}")
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
