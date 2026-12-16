"""Ricks-style face painter, written from scratch (28 Nov 2026) from the full-size teardown
(knowledge/visuals/ricks-teardown-2026-11-28.md, boards ricks-teardown-parts / -expressions).

Canvas: x, z in -1..1 across the head seen from the front (z up); projected onto the head by ricks_char.
Measured placement (fractions of head width/height): eye centres +-0.36, z -0.06; eye oval 0.17 x 0.24 (dot);
brows z +0.20, 0.30 long, thick and tapered; mouth z -0.46. Plum ink (45, 30, 40); open mouth dark red (110, 28, 38) with a
pink tongue (232, 120, 128) and a white upper-teeth sliver. No nose. Every line is a tapered brush stroke.
Hair is NOT painted here (it is 3D geometry in ricks_char).
"""
import math
from PIL import Image, ImageDraw, ImageFilter

S = 4096                       # supersampled, saved at 2048
INK = (45, 30, 40, 255)
MOUTH = (110, 28, 38, 255)
TONGUE = (232, 120, 128, 255)
WHITE = (252, 250, 247, 255)
BLUSH = (240, 140, 140, 120)
SWEAT = (130, 195, 255, 255)

EX, EZ = 0.36, -0.06
BZ = 0.20
MZ = -0.46


def P(x, z):
    return ((x + 1) / 2 * S, (1 - (z + 1) / 2) * S)


def _bez(pts, n=40):
    """Catmull-Rom through the points: smooth curves from a few control points."""
    if len(pts) < 3:
        return [pts[0][0] + (pts[-1][0] - pts[0][0]) * t / n for t in range(n + 1)] and [
            (pts[0][0] + (pts[-1][0] - pts[0][0]) * t / n, pts[0][1] + (pts[-1][1] - pts[0][1]) * t / n) for t in range(n + 1)]
    q = [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(pts[-1])
    return out


class Face:
    def __init__(self):
        self.im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def stroke(self, pts, w, col=INK, taper=0.35):
        """brush stroke: full width w in the middle, taper*w at both ends"""
        q = _bez(pts)
        L = [0.0]
        for a, b in zip(q, q[1:]):
            L.append(L[-1] + math.dist(a, b))
        tot = L[-1] or 1e-6
        j = 0; s = 0.0; step = w * 0.08
        while s <= tot:
            while j < len(L) - 2 and L[j + 1] < s:
                j += 1
            f = (s - L[j]) / ((L[j + 1] - L[j]) or 1e-6)
            x = q[j][0] + (q[j + 1][0] - q[j][0]) * f; z = q[j][1] + (q[j + 1][1] - q[j][1]) * f
            ww = w * (taper + (1 - taper) * math.sin(math.pi * s / tot) ** 0.6)
            cx, cy = P(x, z); r = ww / 2 * S / 2
            self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
            s += step

    def fill(self, pts, col, smooth=True):
        q = _bez(pts + [pts[0]]) if smooth else pts
        self.d.polygon([P(*p) for p in q], fill=col)

    def oval(self, x, z, rx, rz, col):
        a, b = P(x - rx, z + rz), P(x + rx, z - rz)
        self.d.ellipse([a, b], fill=col)

    def soft(self, x, z, rx, rz, col, blur=0.03):
        lay = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        d.ellipse([P(x - rx, z + rz), P(x + rx, z - rz)], fill=col)
        self.im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(blur * S / 2)))

    def save(self, path):
        self.im.resize((2048, 2048), Image.LANCZOS).save(path)


# ------------------------------------------------------------------ eyes
def eyes(f, kind="dot", look=0.0, size=1.0):
    for sx in (-1, 1):
        x = sx * EX + look
        if kind == "dot":                      # solid tall ink oval, no white, no catch-light
            f.oval(x, EZ, 0.085 * size, 0.12 * size, INK)
        elif kind == "small":
            f.oval(x, EZ, 0.06 * size, 0.085 * size, INK)
        elif kind == "sleepy":                 # the oval with a flat lid laid across its top (r1 0:08)
            f.oval(x, EZ - 0.02, 0.085 * size, 0.10 * size, INK)
            f.d.rectangle([P(x - 0.2, EZ + 0.2), P(x + 0.2, EZ + 0.02)], fill=(0, 0, 0, 0))
            f.stroke([(x - 0.15, EZ + 0.025), (x, EZ + 0.035), (x + 0.15, EZ + 0.02)], 0.05, taper=0.5)
        elif kind == "happy":                  # closed upward arcs
            f.stroke([(x - 0.12, EZ - 0.04), (x - 0.06, EZ + 0.04), (x, EZ + 0.06), (x + 0.06, EZ + 0.04), (x + 0.12, EZ - 0.04)], 0.055, taper=0.4)
        elif kind == "ring":                   # shock: white ring with a thick ink edge and a small pupil
            f.oval(x, EZ, 0.15, 0.15, INK); f.oval(x, EZ, 0.105, 0.105, WHITE); f.oval(x + look * 0.5, EZ, 0.05, 0.055, INK)
        elif kind == "closed":                 # sleeping: relaxed down-curves
            f.stroke([(x - 0.12, EZ + 0.02), (x, EZ - 0.04), (x + 0.12, EZ + 0.02)], 0.05, taper=0.4)
        elif kind == "blink":
            f.stroke([(x - 0.11, EZ), (x, EZ - 0.015), (x + 0.11, EZ)], 0.05, taper=0.45)


def brows(f, kind="flat"):
    for sx in (-1, 1):
        x = sx * EX
        if kind == "flat":
            f.stroke([(x - 0.13, BZ), (x, BZ + 0.025), (x + 0.13, BZ)], 0.06, taper=0.45)
        elif kind == "raised":
            f.stroke([(x - 0.13, BZ + 0.02), (x, BZ + 0.08), (x + 0.13, BZ + 0.03)], 0.055, taper=0.45)
        elif kind == "angry":                  # wedge sloping down to the nose, thick inside
            inner, outer = (x - sx * 0.12, BZ - 0.06), (x + sx * 0.13, BZ + 0.05)
            f.fill([outer, (inner[0], inner[1] + 0.06), (inner[0] - sx * 0.01, inner[1] - 0.015), (outer[0], outer[1] - 0.035)], INK, smooth=False)
        elif kind == "worried":
            f.stroke([(x + sx * 0.13, BZ - 0.03), (x, BZ + 0.03), (x - sx * 0.12, BZ + 0.08)], 0.05, taper=0.45)


def mouth(f, kind="smile"):
    z = MZ
    if kind == "smile":
        f.stroke([(-0.13, z + 0.03), (0, z - 0.03), (0.13, z + 0.03)], 0.05, taper=0.4)
    elif kind == "flat":
        f.stroke([(-0.09, z), (0.09, z)], 0.045, taper=0.5)
    elif kind == "frown":
        f.stroke([(-0.1, z - 0.03), (0, z + 0.02), (0.1, z - 0.03)], 0.045, taper=0.45)
    elif kind == "smirk":
        f.stroke([(-0.1, z), (0.03, z - 0.02), (0.13, z + 0.04)], 0.045, taper=0.4)
    elif kind == "open":                       # talking: ink oval, dark red inside, pink tongue, teeth sliver
        f.oval(0, z, 0.115, 0.095, INK); f.oval(0, z - 0.005, 0.085, 0.07, MOUTH)
        f.oval(0, z - 0.05, 0.06, 0.03, TONGUE); f.d.rectangle([P(-0.05, z + 0.06), P(0.05, z + 0.035)], fill=WHITE)
    elif kind == "o":
        f.oval(0, z, 0.06, 0.07, INK); f.oval(0, z - 0.005, 0.035, 0.045, MOUTH)
    elif kind == "grin":                       # wide crescent, dark inside, white upper-teeth band
        top = [(-0.24, z + 0.07), (0, z + 0.03), (0.24, z + 0.07)]
        bot = [(0.24, z + 0.07), (0.12, z - 0.10), (0, z - 0.14), (-0.12, z - 0.10), (-0.24, z + 0.07)]
        f.fill(top[:-1] + bot, INK)
        f.fill([(-0.19, z + 0.04), (0, z + 0.005), (0.19, z + 0.04), (0.15, z - 0.04), (0, z - 0.075), (-0.15, z - 0.04)], MOUTH)
        f.fill([(-0.2, z + 0.055), (0, z + 0.02), (0.2, z + 0.055), (0.17, z + 0.0), (0, z - 0.025), (-0.17, z + 0.0)], WHITE)
        for tx in (-0.1, -0.03, 0.04, 0.11):
            f.stroke([(tx, z + 0.04), (tx, z - 0.01)], 0.012, taper=1.0)
        f.oval(0, z - 0.085, 0.07, 0.03, TONGUE)
    elif kind == "gritted":                    # rounded white block, thick outline, tooth grid
        f.oval(0, z, 0.2, 0.1, INK)
        f.d.rounded_rectangle([P(-0.2, z + 0.09), P(0.2, z - 0.09)], radius=int(0.06 * S / 2), fill=INK)
        f.d.rounded_rectangle([P(-0.16, z + 0.055), P(0.16, z - 0.055)], radius=int(0.04 * S / 2), fill=WHITE)
        f.stroke([(-0.16, z), (0.16, z)], 0.02, taper=1.0)
        for tx in (-0.08, 0.0, 0.08):
            f.stroke([(tx, z + 0.055), (tx, z - 0.055)], 0.02, taper=1.0)
    elif kind == "whistle":
        f.oval(0.02, z, 0.045, 0.045, INK); f.oval(0.02, z, 0.022, 0.022, MOUTH)


def face(path, eyes_="dot", brows_="flat", mouth_="smile", look=0.0, blush=False, sweat=False, tache=None, glasses=False, eye_size=1.0, feat=1.25):
    """feat scales every feature about the face centre (0, -0.2): the projected head shows the -1..1 canvas over its full
    width, so features drawn at the measured size read small; 1.25 matches the Ricks miner at the same scale."""
    _face(path, eyes_, brows_, mouth_, look, blush, sweat, tache, glasses, eye_size)
    im = Image.open(path).convert("RGBA"); Wd = im.size[0]
    nw = int(Wd * feat); big = im.resize((nw, nw), Image.LANCZOS)
    cy = (1 - (-0.2)) / 2 * Wd
    out = Image.new("RGBA", (Wd, Wd), (0, 0, 0, 0))
    out.alpha_composite(big.crop((int((nw - Wd) / 2), int(cy * feat - cy), int((nw - Wd) / 2) + Wd, int(cy * feat - cy) + Wd)))
    out.save(path)


def _face(path, eyes_, brows_, mouth_, look, blush, sweat, tache, glasses, eye_size):
    f = Face()
    if blush:
        for sx in (-1, 1):
            f.soft(sx * 0.52, -0.26, 0.11, 0.06, BLUSH, blur=0.03)
    eyes(f, eyes_, look, eye_size); brows(f, brows_)
    if glasses:
        for sx in (-1, 1):
            f.stroke([(sx * EX + 0.17 * math.cos(a / 12 * math.pi), EZ + 0.17 * math.sin(a / 12 * math.pi)) for a in range(25)], 0.035, taper=1.0)
        f.stroke([(-0.19, EZ + 0.02), (0, EZ + 0.05), (0.19, EZ + 0.02)], 0.03, taper=0.9)
    if tache == "brush":
        f.fill([(-0.17, MZ + 0.12), (0, MZ + 0.16), (0.17, MZ + 0.12), (0.12, MZ + 0.07), (0, MZ + 0.1), (-0.12, MZ + 0.07)], INK)
    elif tache == "curly":
        for sx in (-1, 1):
            f.stroke([(0, MZ + 0.13), (sx * 0.12, MZ + 0.12), (sx * 0.22, MZ + 0.08), (sx * 0.25, MZ + 0.14), (sx * 0.2, MZ + 0.17)], 0.07, taper=0.3)
    elif tache == "walrus":
        f.fill([(-0.24, MZ + 0.03), (-0.12, MZ + 0.15), (0, MZ + 0.13), (0.12, MZ + 0.15), (0.24, MZ + 0.03), (0.1, MZ + 0.07), (0, MZ + 0.05), (-0.1, MZ + 0.07)], (230, 230, 232, 255))
        f.stroke([(-0.24, MZ + 0.03), (-0.12, MZ + 0.15), (0, MZ + 0.13), (0.12, MZ + 0.15), (0.24, MZ + 0.03)], 0.03, taper=0.6)
    mouth(f, mouth_)
    if sweat:
        drop = [(0.62, 0.42), (0.68, 0.24), (0.62, 0.17), (0.56, 0.24)]
        f.fill(drop, SWEAT); f.stroke(drop + [drop[0]], 0.022, taper=0.9)
    f.save(path)
