# Hidden Hands faces, drawn like the Ricks faces (studied 22 Nov 2026 from knowledge/visuals/ricks-fresh/faces/):
#  - every line is a BRUSH STROKE: smooth curve, thick in the middle, tapering to points (no even-width lines)
#  - open grin: a crescent mouth (gentle top curve, deep round bottom), dark inside, a band of white upper teeth
#    hugging the top lip with thin dark gaps, corners tapering to points
#  - gritted teeth: a rounded white block (squircle) with a thick outline and a 4x2 tooth grid
#  - eyes: solid tall ovals, no catch-light; happy eyes are thick tapered arcs; shock = thick ring + big pupil
#  - brows: short thick tapered bars, slightly curved; angry = wedge, thick at the inside
#  - hair painted on the head: a flat shape with an ink edge, light streaks along it and a parting line
#  - moustaches: curved shapes with a lighter lower half, highlight strokes, curls for the curly kind
#  - blush: soft pink ovals
# Coordinates: x, z in -1..1 across the head seen from the front, z up. Drawn at 4096, saved at 2048.
import math
from PIL import Image, ImageDraw, ImageFilter

SS, OUT = 4096, 2048
INK = (40, 26, 26, 255)
SKIN = (250, 248, 244, 255)
WHITE = (252, 251, 248, 255)
MOUTH = (58, 22, 24, 255)
TONGUE = (205, 90, 95, 255)

def P(x, z):
    return ((x + 1) / 2 * SS, (1 - (z + 1) / 2) * SS)

def px(w):
    return w / 2 * SS

def spline(pts, n=24, closed=False):
    """Catmull-Rom through the control points"""
    if closed:
        pts = [pts[-1]] + list(pts) + [pts[0], pts[1]]
    else:
        pts = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    if not closed:
        out.append(pts[-2])
    return out

def arc_pts(cx, cz, rx, rz, a0, a1, n=8):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cz + rz * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]

class Face:
    def __init__(self):
        self.im = Image.new("RGBA", (SS, SS), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def fill(self, pts, col, smooth=True, closed=True):
        q = spline(pts, closed=True) if smooth else pts
        self.d.polygon([P(*p) for p in q], fill=col)
    def stroke(self, pts, w, col=INK, taper=0.25, smooth=True, power=0.7):
        """a brush stroke: width w in the middle, taper*w at the ends"""
        q = spline(pts) if smooth else pts
        L = [0.0]
        for a, b in zip(q, q[1:]):
            L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        tot = L[-1] or 1e-6
        # resample evenly and densely
        step = max(w * 0.12, 0.002); s = 0.0; j = 0
        while s <= tot:
            while j < len(L) - 2 and L[j + 1] < s: j += 1
            seg = (L[j + 1] - L[j]) or 1e-6; f = (s - L[j]) / seg
            x = q[j][0] + (q[j + 1][0] - q[j][0]) * f; z = q[j][1] + (q[j + 1][1] - q[j][1]) * f
            t = s / tot
            ww = w * (taper + (1 - taper) * (math.sin(math.pi * t) ** power))
            cx, cy = P(x, z); r = px(ww) / 2
            self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
            s += step
    def oval(self, x, z, rx, rz, col):
        a = P(x - rx, z + rz); b = P(x + rx, z - rz); self.d.ellipse([a, b], fill=col)
    def ring(self, x, z, r, w, fill, col=INK):
        self.oval(x, z, r + w / 2, r + w / 2, col); self.oval(x, z, r - w / 2, r - w / 2, fill)
    def soft(self, x, z, rx, rz, col, blur=0.03):
        lay = Image.new("RGBA", (SS, SS), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        a = P(x - rx, z + rz); b = P(x + rx, z - rz); d.ellipse([a, b], fill=col)
        lay = lay.filter(ImageFilter.GaussianBlur(px(blur)))
        self.im.alpha_composite(lay)
    def save(self, path):
        self.im.resize((OUT, OUT), Image.LANCZOS).save(path)

# ------------------------------------------------------------------ parts
EX, EZ = 0.31, 0.02          # eye centres
BZ = 0.30                    # brow height
MZ = -0.36                   # mouth line

def eyes(f, kind, look=0.0):
    for sx in (-1, 1):
        x = sx * EX
        if kind == "dot":
            f.oval(x + look, EZ, 0.095, 0.14, INK)
        elif kind == "small":
            f.oval(x + look, EZ, 0.06, 0.085, INK)
        elif kind == "ring":
            f.ring(x, EZ, 0.17, 0.06, WHITE); f.oval(x + look * 0.6, EZ - 0.01, 0.075, 0.08, INK)
        elif kind == "happy":
            f.stroke(arc_pts(x, EZ - 0.07, 0.12, 0.13, 165, 15), 0.075, taper=0.3)
        elif kind == "sly":
            f.oval(x + look, EZ - 0.03, 0.085, 0.09, INK)
            f.fill([(x - 0.16, EZ + 0.16), (x + 0.16, EZ + 0.16), (x + 0.16, EZ + 0.005), (x - 0.16, EZ + 0.005)], SKIN, smooth=False)
            f.stroke([(x - 0.14, EZ + 0.01), (x, EZ + 0.02), (x + 0.14, EZ + 0.005)], 0.06, taper=0.35)
        elif kind == "shut":
            f.stroke(arc_pts(x, EZ + 0.06, 0.12, 0.08, 200, 340), 0.065, taper=0.3)

def brows(f, kind):
    for sx in (-1, 1):
        x = sx * EX
        if kind == "flat":
            f.stroke([(x - 0.15, BZ - 0.02), (x, BZ + 0.02), (x + 0.15, BZ - 0.02)], 0.1, taper=0.45)
        elif kind == "raised":
            f.stroke(arc_pts(x, BZ - 0.03, 0.15, 0.09, 160, 20), 0.095, taper=0.4)
        elif kind == "angry":           # a wedge, thick at the inside end, sloping down to the nose
            inner, outer = (x - sx * 0.13, BZ - 0.06), (x + sx * 0.13, BZ + 0.07)
            f.fill([(outer[0], outer[1] + 0.015), (inner[0], inner[1] + 0.05), (inner[0] - sx * 0.01, inner[1] - 0.03), (outer[0] + sx * 0.0, outer[1] - 0.025)], INK, smooth=False)
        elif kind == "worried":
            inner, outer = (x - sx * 0.13, BZ + 0.07), (x + sx * 0.13, BZ - 0.04)
            f.stroke([outer, ((inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 + 0.025), inner], 0.075, taper=0.4)

def _lip_top(w, sag, z):
    return [(-w, z + 0.02), (-w * 0.5, z - sag * 0.8), (0, z - sag), (w * 0.5, z - sag * 0.8), (w, z + 0.02)]

def mouth(f, kind):
    z = MZ
    if kind == "flat":
        f.stroke([(-0.13, z), (0.0, z - 0.005), (0.13, z)], 0.055, taper=0.35)
    elif kind == "smile":
        f.stroke(arc_pts(0, z + 0.1, 0.2, 0.13, 205, 335), 0.06, taper=0.25)
    elif kind == "smirk":
        f.stroke([(-0.16, z - 0.005), (-0.02, z - 0.03), (0.12, z - 0.01), (0.2, z + 0.05)], 0.058, taper=0.25)
        f.stroke([(0.17, z + 0.065), (0.22, z + 0.035)], 0.04, taper=0.4)          # the little dimple tick
    elif kind == "frown":
        f.stroke(arc_pts(0, z - 0.12, 0.17, 0.1, 25, 155), 0.06, taper=0.25)
    elif kind == "o":                    # surprise: a dark rounded mouth with a tongue at the bottom
        shape = [(0, z + 0.09), (0.08, z + 0.05), (0.09, z - 0.05), (0, z - 0.11), (-0.09, z - 0.05), (-0.08, z + 0.05)]
        f.fill(shape, MOUTH)
        f.fill([(-0.06, z - 0.06), (0, z - 0.03), (0.06, z - 0.06), (0, z - 0.1)], TONGUE)
        f.stroke(shape + [shape[0]], 0.035, taper=0.9)
    elif kind == "grin":                 # the open toothy grin: crescent, dark inside, upper teeth band
        w, sag, depth = 0.34, 0.05, 0.26
        top = _lip_top(w, sag, z + 0.06)
        bottom = [(w, z + 0.08), (w * 0.6, z - depth * 0.7), (0, z - depth), (-w * 0.6, z - depth * 0.7), (-w, z + 0.08)]
        f.fill(top + bottom[1:-1], MOUTH)
        # teeth: a white band along the top lip, about a third of the mouth deep, with rounded bottoms
        tq = spline(top, n=20)
        band = tq + [(x_, z_ - 0.085 + 0.02 * (abs(x_) / w) ** 2) for (x_, z_) in reversed(tq)]
        f.fill(band, WHITE, smooth=False)
        for k in range(-3, 4):          # tooth gaps
            x_ = k * 0.075
            if abs(x_) > w * 0.85: continue
            zt = z + 0.06 - sag * (1 - (x_ / w) ** 2) + 0.005
            f.stroke([(x_, zt), (x_, zt - 0.075)], 0.016, taper=0.8, smooth=False)
        f.fill([(-0.1, z - depth + 0.04), (0, z - depth * 0.55), (0.1, z - depth + 0.04), (0, z - depth + 0.005)], TONGUE)
        f.stroke(top, 0.05, taper=0.15); f.stroke(bottom, 0.055, taper=0.15)
    elif kind == "gritted":              # a rounded white block with a thick outline and a tooth grid
        w, h = 0.27, 0.15
        z = z + 0.03
        sq = [(w * math.copysign(abs(math.cos(a)) ** 0.4, math.cos(a)), z + h * math.copysign(abs(math.sin(a)) ** 0.4, math.sin(a))) for a in [k * math.pi / 18 for k in range(36)]]
        f.fill(sq, WHITE, smooth=False)
        f.stroke(sq + [sq[0]], 0.05, taper=1.0, smooth=False)
        f.stroke([(-w * 0.95, z), (w * 0.95, z)], 0.03, taper=1.0, smooth=False)
        for k in (-1, 0, 1):
            f.stroke([(k * w * 0.5, z + h * 0.92), (k * w * 0.5, z - h * 0.92)], 0.03, taper=1.0, smooth=False)

def tache(f, kind, col):
    c = tuple(int(v * 255) for v in col) + (255,)
    lo = tuple(int(min(255, v * 255 * 1.12 + 6)) for v in col) + (255,)
    hi = (255, 255, 255, 150)
    z = MZ + 0.16
    if kind == "brush":
        z += 0.015
        shape = [(-0.27, z + 0.0), (-0.1, z + 0.07), (0, z + 0.045), (0.1, z + 0.07), (0.27, z + 0.0), (0.2, z - 0.07), (0, z - 0.04), (-0.2, z - 0.07)]
        f.fill(shape, c); f.fill([(-0.22, z - 0.02), (0, z - 0.008), (0.22, z - 0.02), (0.17, z - 0.06), (0, z - 0.035), (-0.17, z - 0.06)], lo)
        f.stroke(shape + [shape[0]], 0.032, taper=0.9)
        for sx in (-1, 1):
            f.stroke([(sx * 0.05, z + 0.02), (sx * 0.14, z + 0.0)], 0.014, col=hi, taper=0.3)
    elif kind == "walrus":
        shape = [(0, z + 0.06), (0.12, z + 0.055), (0.26, z + 0.0), (0.3, z - 0.09), (0.19, z - 0.07), (0, z - 0.045), (-0.19, z - 0.07), (-0.3, z - 0.09), (-0.26, z + 0.0), (-0.12, z + 0.055)]
        f.fill(shape, c); f.fill([(-0.24, z - 0.04), (0, z - 0.015), (0.24, z - 0.04), (0.26, z - 0.075), (0, z - 0.04), (-0.26, z - 0.075)], lo)
        f.stroke(shape + [shape[0]], 0.034, taper=0.9)
        for sx in (-1, 1):
            f.stroke([(sx * 0.06, z + 0.03), (sx * 0.22, z - 0.01)], 0.014, col=hi, taper=0.3)
    elif kind == "curly":
        for sx in (-1, 1):
            shape = [(sx * 0.02, z + 0.04), (sx * 0.16, z + 0.03), (sx * 0.3, z - 0.02), (sx * 0.36, z + 0.05), (sx * 0.3, z + 0.1), (sx * 0.38, z + 0.06), (sx * 0.34, z - 0.07), (sx * 0.18, z - 0.06), (sx * 0.02, z - 0.03)]
            f.fill(shape, c); f.stroke(shape, 0.03, taper=0.8)
            f.stroke([(sx * 0.06, z + 0.0), (sx * 0.24, z - 0.02)], 0.014, col=hi, taper=0.3)

def hair(f, kind, col):
    if not kind: return
    c = tuple(int(v * 255) for v in col) + (255,)
    hi = tuple(int(min(255, v * 255 * 1.35 + 40)) for v in col) + (255,)
    if kind == "sides":                  # under a hat: two flat patches by the temples
        for sx in (-1, 1):
            shape = [(sx * 0.6, 0.62), (sx * 0.78, 0.55), (sx * 0.95, 0.25), (sx * 0.96, -0.02), (sx * 0.85, 0.0), (sx * 0.74, 0.18), (sx * 0.66, 0.42)]
            f.fill(shape, c)
            f.stroke(shape[3:] + [shape[0]], 0.04, taper=0.5)
            f.stroke([(sx * 0.78, 0.45), (sx * 0.88, 0.15)], 0.02, col=hi, taper=0.3)
    elif kind == "cap":                  # bare head: a big flat hair shape with a swoop, streaks and a parting
        shape = [(-0.98, 0.1), (-0.9, 0.55), (-0.6, 0.86), (0, 1.0), (0.6, 0.86), (0.9, 0.55), (0.98, 0.1), (0.85, 0.2), (0.72, 0.5), (0.35, 0.62), (0.1, 0.56), (-0.3, 0.66), (-0.7, 0.52), (-0.86, 0.2)]
        f.fill(shape, c)
        f.stroke(shape[6:] + [shape[0]], 0.045, taper=0.5)
        for k in range(3):
            f.stroke(arc_pts(0, 0.1, 0.62 + k * 0.08, 0.66 + k * 0.08, 150 - k * 3, 30 + k * 3), 0.022, col=hi, taper=0.2)
        f.stroke([(0.1, 0.56), (0.18, 0.75), (0.22, 0.95)], 0.025, taper=0.4)

def face(path, eyes_="dot", brows_="flat", mouth_="flat", tache_=None, tache_col=(0.30, 0.18, 0.10), glasses=False, blush=False, sweat=False, hair_=None, hair_col=(0.38, 0.24, 0.14), look=0.0):
    f = Face()
    hair(f, hair_, hair_col)
    if blush:
        for sx in (-1, 1):
            f.soft(sx * 0.52, -0.08, 0.12, 0.07, (240, 130, 135, 150), blur=0.035)
    eyes(f, eyes_, look); brows(f, brows_)
    if glasses:
        for sx in (-1, 1):
            f.stroke(arc_pts(sx * EX, EZ, 0.19, 0.19, 0, 360, n=24), 0.04, taper=1.0)
        f.stroke(arc_pts(0, EZ + 0.02, 0.12, 0.06, 160, 20), 0.04, taper=0.8)
        for sx in (-1, 1):
            f.stroke([(sx * (EX + 0.19), EZ + 0.04), (sx * 0.8, EZ + 0.1)], 0.035, taper=0.8)
    if tache_:
        tache(f, tache_, tache_col)
    if tache_ in ("walrus", "curly") and mouth_ in ("grin", "o", "gritted"):
        global MZ
        keep = MZ; MZ = MZ - (0.19 if mouth_ == 'gritted' else 0.10); mouth(f, mouth_); MZ = keep
    else:
        mouth(f, mouth_)
    if sweat:
        drop = [(0.66, 0.36), (0.72, 0.18), (0.66, 0.1), (0.6, 0.18)]
        f.fill(drop, (120, 190, 255, 255)); f.stroke(drop + [drop[0]], 0.025, taper=0.9)
        f.stroke([(0.655, 0.25), (0.64, 0.18)], 0.015, col=(255, 255, 255, 220), taper=0.4)
    f.save(path)
