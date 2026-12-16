# Bold costume drawings for the capsule bodies (Ricks study, 22 Nov 2026, ricks-fresh/faces/_bodies.jpg):
# the details are BIG and fill the front of the body - a deep lapel V, a wide long tie or a big polka-dot
# neckerchief, wide suspenders with stitching and brass clips, rows of big buttons, large pockets with flaps.
# Coordinates: x, z in -1..1 across the body front (z up). The head covers the top ~10% (z > 0.8);
# the curved sides squash anything beyond |x| ~ 0.8, so details stay inside |x| < 0.75.
from hh_face import Face, INK, WHITE

def _c(col, k=1.0, a=255):
    return tuple(int(min(255, v * 255 * k)) for v in col) + (a,)

BRASS = (226, 176, 72, 255)
AS = 0.54        # the body is 0.27 wide and 0.50 tall: squash heights so circles stay round on it

def button(f, x, z, r, fill):
    f.oval(x, z, r + 0.022, (r + 0.022) * AS, INK); f.oval(x, z, r, r * AS, fill)
    f.oval(x - r * 0.3, z + r * 0.3 * AS, r * 0.28, r * 0.28 * AS, (255, 255, 255, 150))       # a little shine
    if fill != BRASS:
        for dx in (-0.25, 0.25):
            f.oval(x + dx * r, z, r * 0.16, r * 0.16 * AS, INK)                              # thread holes

def pocket(f, x0, x1, z0, z1, col, flap=True):
    f.fill([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], col, smooth=False)
    f.stroke([(x0, z0), (x1, z0), (x1, z1), (x0, z1), (x0, z0)], 0.04, taper=1.0, smooth=False)
    if flap:
        f.stroke([(x0, z0 - 0.07), (x1, z0 - 0.07)], 0.028, taper=1.0, smooth=False)
    stitch(f, [(x0 + 0.04, z1 + 0.04), (x1 - 0.04, z1 + 0.04)])

def stitch(f, pts, col=INK, w=0.016):
    import math
    for (a, b) in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / 0.075))
        for k in range(n):
            t0 = k / n; t1 = t0 + 0.55 / n
            f.stroke([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], w, col=col, taper=1.0, smooth=False)

def coat(path, col, kind="suit", tie=(0.80, 0.10, 0.12), scarf=None, suspenders=False, badge=False, watch=False, buttons="brass", **_):
    f = Face()
    lt, dk = _c(col, 1.22), _c(col, 0.72)
    top = 0.98
    if kind == "suit":
        # shirt and a deep V of lapels reaching the middle of the body
        f.fill([(-0.34, top), (0.34, top), (0.0, 0.0)], WHITE, smooth=False)
        if tie:
            tc = _c(tie); hi = (255, 255, 255, 120)
            f.fill([(-0.09, 0.9), (0.09, 0.9), (0.07, 0.76), (-0.07, 0.76)], tc, smooth=False)
            f.stroke([(-0.09, 0.9), (0.09, 0.9), (0.07, 0.76), (-0.07, 0.76), (-0.09, 0.9)], 0.03, taper=1.0, smooth=False)
            blade = [(-0.07, 0.76), (0.07, 0.76), (0.12, -0.12), (0.0, -0.24), (-0.12, -0.12)]
            f.fill(blade, tc, smooth=False); f.stroke(blade + [blade[0]], 0.035, taper=1.0, smooth=False)
            for k in range(6):
                z = 0.62 - k * 0.14
                f.stroke([(-0.08, z - 0.05), (0.08, z + 0.03)], 0.028, col=hi, taper=1.0, smooth=False)
        for sx in (-1, 1):
            lap = [(sx * 0.34, top), (sx * 0.02, -0.02), (sx * 0.2, 0.12), (sx * 0.62, 0.62), (sx * 0.5, top)]
            f.fill(lap, lt, smooth=False); f.stroke(lap, 0.04, taper=1.0, smooth=False)
        f.stroke([(0.0, -0.02), (0.0, -1.0)], 0.032, taper=1.0, smooth=False)                    # the opening
        for z in (-0.3, -0.62):
            button(f, 0.1, z, 0.085, BRASS if buttons == "brass" else WHITE)
        pocket(f, -0.68, -0.34, 0.42, 0.22, dk, flap=False)
        f.fill([(-0.64, 0.42), (-0.44, 0.42), (-0.52, 0.52)], WHITE, smooth=False)             # pocket square
        for sx in (-1, 1):
            pocket(f, sx * 0.24, sx * 0.66, -0.5, -0.66, dk)
        if watch:
            f.stroke([(0.13, -0.32), (0.3, -0.4), (0.44, -0.44)], 0.026, col=BRASS, taper=1.0)
    elif kind == "jacket":                 # the worker's vest: neckerchief, wide suspenders, big white buttons
        f.fill([(-0.36, top), (0.36, top), (0.0, 0.42)], WHITE, smooth=False)
        if scarf:
            sc = _c(scarf)
            tri = [(-0.44, 0.95), (0.44, 0.95), (0.0, 0.25)]
            f.fill(tri, sc, smooth=False); f.stroke(tri + [tri[0]], 0.04, taper=1.0, smooth=False)
            for (dx, dz) in [(-0.24, 0.84), (-0.08, 0.86), (0.08, 0.86), (0.24, 0.84), (-0.15, 0.68), (0.0, 0.7), (0.15, 0.68), (-0.06, 0.52), (0.07, 0.52), (0.0, 0.38)]:
                f.oval(dx, dz, 0.034, 0.034 * AS, WHITE)
        f.stroke([(0.0, 0.3), (0.0, -1.0)], 0.032, taper=1.0, smooth=False)
        for z in (0.05, -0.28, -0.6):
            button(f, 0.0, z, 0.085, WHITE)
        pocket(f, -0.3, -0.08, -0.12, -0.36, dk)
        if suspenders:
            for sx in (-1, 1):
                band = [(sx * 0.3, top), (sx * 0.48, top), (sx * 0.46, -0.98), (sx * 0.3, -0.98)]
                f.fill(band, (70, 45, 32, 255), smooth=False); f.stroke(band + [band[0]], 0.03, taper=1.0, smooth=False)
                stitch(f, [(sx * 0.39, 0.9), (sx * 0.38, -0.9)], col=(230, 210, 170, 255), w=0.018)
                clip = [(sx * 0.27, -0.58), (sx * 0.51, -0.58), (sx * 0.51, -0.74), (sx * 0.27, -0.74)]
                f.fill(clip, BRASS, smooth=False); f.stroke(clip + [clip[0]], 0.028, taper=1.0, smooth=False)
    elif kind == "uniform":                # police tunic: stand collar, two rows of brass buttons, flapped pockets, belt
        f.fill([(-0.5, top), (0.5, top), (0.5, 0.8), (-0.5, 0.8)], dk, smooth=False)
        f.stroke([(-0.5, 0.8), (0.5, 0.8)], 0.035, taper=1.0, smooth=False)
        for sx in (-1, 1):
            f.stroke([(sx * 0.26, 0.92), (sx * 0.3, 0.84)], 0.03, col=BRASS, taper=1.0)           # collar numbers
        f.stroke([(0.0, 0.8), (0.0, -1.0)], 0.032, taper=1.0, smooth=False)
        for z in (0.55, 0.22, -0.12):
            for sx in (-1, 1):
                button(f, sx * 0.17, z, 0.075, BRASS)
        for sx in (-1, 1):
            pocket(f, sx * 0.32, sx * 0.68, 0.55, 0.3, dk)
        belt = [(-0.9, -0.44), (0.9, -0.44), (0.9, -0.6), (-0.9, -0.6)]
        f.fill(belt, (30, 28, 34, 255), smooth=False); f.stroke(belt + [belt[0]], 0.032, taper=1.0, smooth=False)
        buckle = [(-0.12, -0.4), (0.12, -0.4), (0.12, -0.64), (-0.12, -0.64)]
        f.fill(buckle, BRASS, smooth=False); f.stroke(buckle + [buckle[0]], 0.03, taper=1.0, smooth=False)
        if badge:
            sh = [(0.46, 0.06), (0.58, 0.0), (0.58, -0.16), (0.46, -0.24), (0.34, -0.16), (0.34, 0.0)]
            f.fill(sh, BRASS, smooth=False); f.stroke(sh + [sh[0]], 0.026, taper=1.0, smooth=False)
    elif kind == "robe":                   # scarlet judge's robe: white bands at the neck, ermine-trimmed front, a black sash
        f.fill([(-0.3, top), (0.3, top), (0.0, 0.55)], WHITE, smooth=False)
        for sx in (-1, 1):
            band = [(sx * 0.015, 0.9), (sx * 0.1, 0.9), (sx * 0.12, 0.55), (sx * 0.03, 0.55)]
            f.fill(band, WHITE, smooth=False); f.stroke(band + [band[0]], 0.022, taper=1.0, smooth=False)
            trim = [(sx * 0.3, top), (sx * 0.5, top), (sx * 0.36, -1.0), (sx * 0.16, -1.0)]
            f.fill(trim, (246, 242, 232, 255), smooth=False); f.stroke(trim + [trim[0]], 0.03, taper=1.0, smooth=False)
            for k in range(9):                                              # ermine tails
                z = 0.85 - k * 0.21; x = sx * (0.38 - (0.85 - z) * 0.07)
                f.fill([(x - 0.02, z), (x + 0.02, z), (x, z - 0.07)], INK, smooth=False)
        sash = [(-0.9, -0.2), (0.9, -0.05), (0.9, -0.2), (-0.9, -0.35)]
        f.fill(sash, (25, 22, 28, 255), smooth=False); f.stroke(sash + [sash[0]], 0.028, taper=1.0, smooth=False)
    f.save(path)
