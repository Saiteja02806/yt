"""Read a cartoon character's GEOMETRY from a frame (user, 28 Nov 2026: "why don't you read the geometry and rebuild it?").

Ink lines are segmented (dark plum/black pixels); the head-skin and body-fill regions are the non-ink regions under two seed
points. Everything is reported in units of the HEAD WIDTH so a Ricks frame and our render compare directly.

usage: python geometry_probe.py <image> <head_x,head_y> <body_x,body_y> [label]
prints: head h/w, ink thickness, body w, body h, body widest point (0 top .. 1 bottom), body width at 10 heights,
        head/body overlap, leg length, leg spacing at hip and foot, and saves <image>_seg.png to check the segmentation.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage


def ink_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r < 95) & (g < 75) & (b < 85) & (np.abs(r - b) < 50)


def probe(path, hs, bs, label=""):
    a = np.asarray(Image.open(path).convert("RGB")).astype(int)
    ink = ink_mask(a)
    lab, _ = ndimage.label(~ink)
    head = lab == lab[hs[1], hs[0]]
    body = ndimage.binary_fill_holes(lab == lab[bs[1], bs[0]])
    # outer head: skin + the ink ring around it (and hair, which is dark ink-coloured): fill holes in a dilation
    t_ink = None
    ys, xs = np.nonzero(head)
    yc = int(np.median(ys))
    row = ink[yc]; xl = xs[ys == yc].min()
    k = xl - 1; n = 0
    while k > 0 and row[k]:
        n += 1; k -= 1
    t_ink = n
    head_out = ndimage.binary_dilation(head, iterations=max(1, t_ink))
    hy, hx = np.nonzero(head_out)
    HW = hx.max() - hx.min()
    by, bx = np.nonzero(body)
    body_out = ndimage.binary_dilation(body, iterations=max(1, t_ink))
    oy, ox = np.nonzero(body_out)
    BW = ox.max() - ox.min(); BH = oy.max() - oy.min()
    prof = []
    for t in np.linspace(0.05, 0.95, 10):
        y = int(oy.min() + t * BH); r_ = np.nonzero(body_out[y])[0]
        prof.append(round((r_.max() - r_.min()) / HW, 2) if len(r_) else 0)
    widest = (np.argmax(prof) * 0.1 + 0.05)
    overlap = (hy.max() - oy.min()) / HW
    # legs: ink runs below the body bottom
    y0 = oy.max() + 4
    rows = []
    for y in range(y0, a.shape[0]):
        xsr = np.nonzero(ink[y, ox.min() - int(HW * 0.3): ox.max() + int(HW * 0.3)])[0]
        if len(xsr) == 0:
            if rows and y - rows[-1][0] > 25: break
            continue
        rows.append((y, xsr))
    leg_len = (rows[-1][0] - oy.max()) / HW if rows else 0
    def spread(xsr):
        runs = np.split(xsr, np.where(np.diff(xsr) > 3)[0] + 1)
        cs = [r.mean() for r in runs if len(r) > 3]
        return (max(cs) - min(cs)) / HW if len(cs) >= 2 else 0
    hip_sp = spread(rows[3][1]) if len(rows) > 3 else 0
    foot_sp = spread(rows[-15][1]) if len(rows) > 15 else 0
    out = dict(label=label, head_px=int(HW), ink=round(t_ink / HW, 3), head_h=round((hy.max() - hy.min()) / HW, 2),
               body_w=round(BW / HW, 2), body_h=round(BH / HW, 2), widest_at=round(widest, 2), overlap=round(overlap, 2),
               leg=round(leg_len, 2), hip_gap=round(hip_sp, 2), foot_gap=round(foot_sp, 2), body_profile=prof)
    vis = np.zeros(a.shape, np.uint8); vis[ink] = (90, 90, 90); vis[head] = (250, 200, 200); vis[body] = (120, 220, 200)
    Image.fromarray(vis).save(path.rsplit(".", 1)[0] + "_seg.png")
    return out


if __name__ == "__main__":
    p = sys.argv[1]; hs = tuple(map(int, sys.argv[2].split(","))); bs = tuple(map(int, sys.argv[3].split(",")))
    r = probe(p, hs, bs, sys.argv[4] if len(sys.argv) > 4 else "")
    for k, v in r.items():
        print(f"{k:12s} {v}")
