# Paints the Hidden Hands character textures as ink drawings (skill hidden-hands-ricks-look §1.1).
# Faces and costumes are flat RGBA images; Blender projects them on the front of the head and the bean body.
# Run with normal Python (PIL): python hh_paint.py OUT_DIR
# Coordinates: x, z in -1..1 of the head (or body) as seen from the front; z up. Image top = top of the shape.
import sys, os, math
from PIL import Image, ImageDraw

S = 2048
INK = (45, 30, 30, 255)
WHITE = (252, 250, 246, 255)

def P(x, z):
    return ((x + 1) / 2 * S, (1 - (z + 1) / 2) * S)

def W(w):          # a width in local units -> pixels
    return max(1, int(w / 2 * S))

class Pen:
    def __init__(self):
        self.im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def ell(self, x, z, rx, rz, fill=None, line=None, w=0.045):
        a = P(x - rx, z + rz); b = P(x + rx, z - rz)
        self.d.ellipse([a, b], fill=fill, outline=line, width=W(w) if line else 0)
    def poly(self, pts, fill=None, line=None, w=0.045):
        q = [P(*p) for p in pts]
        if fill: self.d.polygon(q, fill=fill)
        if line: self.d.line(q + [q[0]], fill=line, width=W(w), joint="curve"); [self.dot(*p, w / 2, line) for p in pts]
    def line(self, pts, w=0.045, col=INK):
        q = [P(*p) for p in pts]
        self.d.line(q, fill=col, width=W(w), joint="curve")
        self.dot(*pts[0], w / 2, col); self.dot(*pts[-1], w / 2, col)
    def dot(self, x, z, r, col=INK):
        self.ell(x, z, r, r, fill=col)
    def arc(self, x, z, rx, rz, a0, a1, w=0.045, col=INK, n=40):
        pts = [(x + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)), z + rz * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]
        self.line(pts, w, col)
    def dashes(self, pts, w=0.014, dash=0.05, gap=0.04, col=INK):
        """stitching: short dashes along a polyline"""
        for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
            L = math.hypot(x1 - x0, z1 - z0); t = 0.0
            while t < L:
                t1 = min(t + dash, L)
                self.line([(x0 + (x1 - x0) * t / L, z0 + (z1 - z0) * t / L), (x0 + (x1 - x0) * t1 / L, z0 + (z1 - z0) * t1 / L)], w, col)
                t = t1 + gap
    def save(self, path):
        self.im.save(path)

def rgb(c, a=255):
    return (int(c[0] * 255), int(c[1] * 255), int(c[2] * 255), a)

def shade(c, k):
    return tuple(min(1.0, v * k) for v in c)

# ------------------------------------------------------------------ faces
def face(path, eyes="dot", brows="flat", mouth="flat", tache=None, tache_col=(0.30, 0.18, 0.10), glasses=False, blush=False, sweat=False):
    p = Pen(); ex, ez = 0.30, 0.14
    for sx in (-1, 1):
        x = sx * ex
        if eyes == "dot":
            p.ell(x, ez, 0.09, 0.14, fill=INK)
            p.ell(x - 0.02, ez + 0.045, 0.022, 0.03, fill=WHITE)            # a small catch-light
        elif eyes == "ring":
            p.ell(x, ez, 0.2, 0.2, fill=WHITE, line=INK, w=0.055); p.dot(x, ez - 0.01, 0.07)
        elif eyes == "happy":
            p.arc(x, ez - 0.06, 0.13, 0.11, 20, 160, w=0.055)
        elif eyes == "sly":
            p.ell(x, ez - 0.02, 0.08, 0.06, fill=INK); p.line([(x - 0.13, ez + 0.035), (x + 0.13, ez + 0.035)], w=0.05)
        elif eyes == "shut":
            p.line([(x - 0.11, ez), (x + 0.11, ez)], w=0.05)
        bz = 0.44
        if brows == "flat":
            p.line([(x - 0.13, bz), (x + 0.13, bz)], w=0.075)
        elif brows == "angry":
            p.line([(x - sx * 0.14, bz - 0.04), (x + sx * 0.12, bz + 0.07)], w=0.08)
        elif brows == "worried":
            p.line([(x - sx * 0.14, bz + 0.07), (x + sx * 0.12, bz - 0.04)], w=0.075)
        elif brows == "raised":
            p.arc(x, bz + 0.02, 0.14, 0.06, 20, 160, w=0.07)
        if glasses:
            r = 0.2 if eyes != "ring" else 0.22
            p.ell(x, ez, r, r * 0.92, line=INK, w=0.042)
        if blush:
            p.ell(sx * 0.52, -0.18, 0.11, 0.06, fill=(240, 140, 140, 120))
    if glasses:
        p.arc(0, ez + 0.02, 0.1, 0.07, 20, 160, w=0.04)
    mz = -0.30
    if mouth == "flat":
        p.line([(-0.12, mz), (0.12, mz)], w=0.05)
    elif mouth == "smirk":
        p.line([(-0.14, mz - 0.01), (0.06, mz - 0.02), (0.18, mz + 0.06)], w=0.05)
    elif mouth == "smile":
        p.arc(0, mz + 0.08, 0.2, 0.12, 200, 340, w=0.05)
    elif mouth == "frown":
        p.arc(0, mz - 0.1, 0.17, 0.09, 20, 160, w=0.05)
    elif mouth == "o":
        p.ell(0, mz, 0.08, 0.1, fill=INK)
    elif mouth in ("grin", "gritted"):
        if mouth == "grin":
            pts = [(-0.34, mz + 0.08)] + [(0.34 * math.cos(math.radians(a)), mz + 0.08 - 0.26 * math.sin(math.radians(a))) for a in range(180, 361, 10)][1:]
            p.poly(pts, fill=INK)
            p.poly([(-0.24, mz + 0.03), (0.24, mz + 0.03), (0.2, mz - 0.07), (-0.2, mz - 0.07)], fill=WHITE)
            for k in (-0.12, 0.0, 0.12):
                p.line([(k, mz + 0.03), (k, mz - 0.07)], w=0.025)
        else:
            p.poly([(-0.22, mz + 0.09), (0.22, mz + 0.09), (0.22, mz - 0.09), (-0.22, mz - 0.09)], fill=WHITE, line=INK, w=0.045)
            p.line([(-0.22, mz), (0.22, mz)], w=0.03)
            for k in (-0.11, 0.0, 0.11):
                p.line([(k, mz + 0.09), (k, mz - 0.09)], w=0.03)
    tc = rgb(tache_col)
    if tache == "brush":
        p.poly([(-0.2, -0.13), (0.2, -0.13), (0.16, -0.2), (0.0, -0.175), (-0.16, -0.2)], fill=tc, line=INK, w=0.03)
    elif tache == "walrus":
        p.poly([(-0.07, -0.04), (0.07, -0.04), (0.32, -0.14), (0.36, -0.28), (0.2, -0.21), (0, -0.16), (-0.2, -0.21), (-0.36, -0.28), (-0.32, -0.14)], fill=tc, line=INK, w=0.035)
        for sx in (-1, 1):
            p.line([(sx * 0.08, -0.1), (sx * 0.26, -0.18)], w=0.015, col=(255, 255, 255, 110))
    elif tache == "curly":
        for sx in (-1, 1):
            p.ell(sx * 0.15, -0.2, 0.15, 0.07, fill=tc, line=INK, w=0.03)
            p.arc(sx * 0.31, -0.19, 0.06, 0.06, 0, 300, w=0.03)
            p.line([(sx * 0.07, -0.18), (sx * 0.2, -0.17)], w=0.014, col=(255, 255, 255, 120))
    if sweat:
        p.poly([(0.62, 0.3), (0.56, 0.12), (0.62, 0.06), (0.68, 0.12)], fill=(120, 190, 255, 255), line=INK, w=0.03)
    p.save(path)

# ------------------------------------------------------------------ costumes (body front, x/z of the bean -1..1)
SPLIT = -0.60      # the trouser line on the bean (z); the shader colours below it, the drawing ends here
def coat(path, col, kind="suit", tie=(0.80, 0.10, 0.12), scarf=None, pocket=True, buttons="brass", suspenders=False, badge=False, watch=False):
    p = Pen(); dk = rgb(shade(col, 0.72)); lt = rgb(shade(col, 1.18))
    top = 0.98
    # the shirt V under the chin
    p.poly([(-0.27, top), (0.27, top), (0.0, 0.42)], fill=WHITE, line=INK, w=0.035)
    if scarf:          # neckerchief: a wide triangle with polka dots
        sc = rgb(scarf)
        p.poly([(-0.25, 0.95), (0.25, 0.95), (0.0, 0.52)], fill=sc, line=INK, w=0.03)
        for (dx, dz) in [(-0.12, 0.86), (0.0, 0.84), (0.12, 0.86), (-0.06, 0.74), (0.06, 0.74), (0.0, 0.63)]:
            p.dot(dx, dz, 0.022, WHITE)
    elif tie:
        tc = rgb(tie)
        p.poly([(-0.06, 0.95), (0.06, 0.95), (0.045, 0.86), (-0.045, 0.86)], fill=tc, line=INK, w=0.025)         # knot
        p.poly([(-0.045, 0.86), (0.045, 0.86), (0.075, 0.42), (0.0, 0.34), (-0.075, 0.42)], fill=tc, line=INK, w=0.025)
        for k in range(4):
            z = 0.8 - k * 0.11
            p.line([(-0.05, z - 0.03), (0.05, z + 0.01)], w=0.018, col=(255, 255, 255, 120))                    # stripe highlights
    if kind in ("suit", "uniform"):
        # lapels: lighter tone with an ink edge, folding out from the V
        for sx in (-1, 1):
            p.poly([(sx * 0.27, top), (sx * 0.02, 0.40), (sx * 0.16, 0.48), (sx * 0.44, 0.74), (sx * 0.38, top)], fill=lt, line=INK, w=0.03)
    # the button line down the front
    p.line([(0.0, 0.40), (0.0, SPLIT + 0.02)], w=0.022)
    bc = (225, 175, 70, 255) if buttons == "brass" else WHITE
    for k in range(3):
        z = 0.24 - k * 0.2
        p.ell(0.07, z, 0.045, 0.045, fill=bc, line=INK, w=0.022)
    if pocket:         # a breast pocket with stitching, and two flap pockets
        p.poly([(-0.5, 0.36), (-0.24, 0.36), (-0.24, 0.12), (-0.5, 0.12)], fill=dk, line=INK, w=0.026)
        p.dashes([(-0.47, 0.32), (-0.27, 0.32)], w=0.012)
        for sx in (-1, 1):
            p.poly([(sx * 0.18, -0.08), (sx * 0.5, -0.08), (sx * 0.5, -0.17), (sx * 0.18, -0.17)], fill=dk, line=INK, w=0.024)
    if suspenders:
        for sx in (-1, 1):
            p.poly([(sx * 0.3, top), (sx * 0.42, top), (sx * 0.34, SPLIT), (sx * 0.22, SPLIT)], fill=(60, 40, 30, 255), line=INK, w=0.02)
            p.dashes([(sx * 0.33, top - 0.03), (sx * 0.27, SPLIT + 0.03)], w=0.01, col=(220, 200, 170, 255))
            p.poly([(sx * 0.21, SPLIT + 0.12), (sx * 0.35, SPLIT + 0.12), (sx * 0.35, SPLIT + 0.02), (sx * 0.21, SPLIT + 0.02)], fill=(225, 175, 70, 255), line=INK, w=0.02)
    if badge:
        p.poly([(0.34, 0.42), (0.44, 0.36), (0.44, 0.2), (0.34, 0.12), (0.24, 0.2), (0.24, 0.36)], fill=(230, 200, 110, 255), line=INK, w=0.022)
    if watch:          # a watch chain swinging across the waist
        p.arc(0.25, -0.02, 0.2, 0.09, 200, 340, w=0.022, col=(225, 175, 70, 255))
    # stitching along the hem and the side seams
    p.save(path)

CAST = {
    "wallace": dict(hair=(0.38, 0.24, 0.14), col=(0.22, 0.42, 0.78), kind="suit", tie=(0.82, 0.10, 0.12), watch=True,
                    faces={"calm": dict(eyes="dot", brows="flat", mouth="flat", tache="brush", glasses=True),
                           "smirk": dict(eyes="sly", brows="flat", mouth="smirk", tache="brush", glasses=True),
                           "shock": dict(eyes="ring", brows="worried", mouth="o", tache="brush", glasses=True, sweat=True),
                           "puzzled": dict(eyes="dot", brows="worried", mouth="frown", tache="brush", glasses=True),
                           "tired": dict(eyes="sly", brows="worried", mouth="frown", tache="brush", glasses=True),
                           "happy": dict(eyes="happy", brows="raised", mouth="smile", tache="brush", glasses=True),
                           "scared": dict(eyes="small", brows="worried", mouth="gritted", tache="brush", glasses=True, sweat=True)}),
    "captain": dict(hair=(0.70, 0.69, 0.67), col=(0.16, 0.58, 0.50), kind="jacket", tie=None, scarf=(0.82, 0.12, 0.14), suspenders=True, buttons="white",
                    faces={"happy": dict(eyes="happy", brows="raised", mouth="grin", blush=True),
                           "calm": dict(eyes="dot", brows="flat", mouth="smile"),
                           "grin": dict(eyes="ring", brows="raised", mouth="grin")}),
    "detective": dict(hair=(0.15, 0.12, 0.10), col=(0.62, 0.50, 0.30), kind="suit", tie=(0.15, 0.12, 0.10),
                      faces={"stern": dict(eyes="dot", brows="angry", mouth="flat"),
                             "sly": dict(eyes="sly", brows="flat", mouth="smirk")}),
    "conductor": dict(hair=(0.22, 0.14, 0.08), col=(0.12, 0.17, 0.32), kind="uniform", badge=True,
                      faces={"smile": dict(eyes="dot", brows="raised", mouth="smile"),
                             "unsure": dict(eyes="dot", brows="worried", mouth="flat")}),
    "shopkeeper": dict(hair=(0.62, 0.62, 0.64), col=(0.93, 0.91, 0.85), kind="jacket", tie=None, scarf=None, buttons="white",
                       faces={"smile": dict(eyes="dot", brows="raised", mouth="smile", glasses=True, blush=True),
                              "unsure": dict(eyes="dot", brows="worried", mouth="frown", glasses=True)}),
    "passerby": dict(hair=(0.12, 0.08, 0.05), col=(0.55, 0.12, 0.16), kind="suit", tie=(0.95, 0.80, 0.30),
                     faces={"o": dict(eyes="small", brows="raised", mouth="o", blush=True),
                            "smile": dict(eyes="small", brows="flat", mouth="smirk")}),
    "judge": dict(hair=(0.93, 0.92, 0.88), col=(0.68, 0.05, 0.08), kind="robe", faces={"stern": dict(eyes="dot", brows="angry", mouth="frown")}),
    "judgebc": dict(hair=(0.93, 0.92, 0.88), col=(0.68, 0.05, 0.08), kind="robe", faces={"stern": dict(eyes="sly", brows="angry", mouth="frown")}),
    "appeal1": dict(hair=(0.93, 0.92, 0.88), col=(0.68, 0.05, 0.08), kind="robe", faces={"stern": dict(eyes="dot", brows="angry", mouth="flat", glasses=True)}),
    "appeal2": dict(hair=(0.93, 0.92, 0.88), col=(0.68, 0.05, 0.08), kind="robe", faces={"stern": dict(eyes="small", brows="raised", mouth="o")}),
    "appeal3": dict(hair=(0.93, 0.92, 0.88), col=(0.68, 0.05, 0.08), kind="robe", faces={"stern": dict(eyes="sly", brows="worried", mouth="frown", blush=True)}),
    "member": dict(hair=(0.85, 0.85, 0.85), col=(0.45, 0.36, 0.20), kind="suit", tie=(0.20, 0.35, 0.25),
                   faces={"o": dict(eyes="ring", brows="raised", mouth="o", glasses=True),
                          "calm": dict(eyes="sly", brows="flat", mouth="smirk", glasses=True)}),
    # Episode 9 cast (the oil tanks). Faces differ in eyes, brows, mouth and glasses (one-look rule).
    "dealer": dict(hair=(0.08, 0.07, 0.07), col=(0.58, 0.12, 0.16), kind="suit", tie=(0.98, 0.78, 0.20),
                   faces={"smirk": dict(eyes="sly", brows="angry", mouth="smirk"),
                          "grin": dict(eyes="sly", brows="raised", mouth="grin"),
                          "shock": dict(eyes="ring", brows="worried", mouth="o", sweat=True),
                          "scared": dict(eyes="small", brows="worried", mouth="gritted", sweat=True)}),
    "banker": dict(hair=(0.78, 0.78, 0.76), col=(0.30, 0.62, 0.42), kind="suit", tie=(0.85, 0.30, 0.15),
                   faces={"happy": dict(eyes="happy", brows="raised", mouth="smile", glasses=True, blush=True),
                          "calm": dict(eyes="dot", brows="flat", mouth="smile", glasses=True),
                          "shock": dict(eyes="ring", brows="raised", mouth="o", glasses=True, sweat=True)}),
    "inspector": dict(hair=(0.36, 0.20, 0.09), col=(0.20, 0.38, 0.78), kind="uniform", badge=True,
                      faces={"calm": dict(eyes="small", brows="flat", mouth="flat"),
                             "smile": dict(eyes="small", brows="raised", mouth="smile", blush=True),
                             "o": dict(eyes="ring", brows="raised", mouth="o")}),
    # Episode 10 cast (lightning and the car, a Hidden Hands view experiment). "You" and the doubting buddy:
    # different eyes, brows, mouths and colours (warm mustard jacket vs a red check vest with suspenders).
    "hero": dict(hair=(0.40, 0.24, 0.12), col=(0.86, 0.62, 0.16), kind="jacket", tie=None, scarf=(0.15, 0.30, 0.62), buttons="white",
                 faces={"calm": dict(eyes="dot", brows="flat", mouth="flat"),
                        "smirk": dict(eyes="sly", brows="raised", mouth="smirk"),
                        "shock": dict(eyes="ring", brows="worried", mouth="o", sweat=True),
                        "happy": dict(eyes="happy", brows="raised", mouth="smile")}),
    "buddy": dict(hair=(0.80, 0.36, 0.10), col=(0.72, 0.16, 0.14), kind="jacket", tie=None, scarf=None, suspenders=True, buttons="white",
                  faces={"grin": dict(eyes="small", brows="angry", mouth="grin", blush=True),
                         "scared": dict(eyes="ring", brows="worried", mouth="gritted", sweat=True),
                         "dazed": dict(eyes="small", brows="worried", mouth="o"),
                         "sulk": dict(eyes="sly", brows="worried", mouth="frown")}),
    "julia": dict(hair=(0.20, 0.13, 0.09), col=(0.36, 0.20, 0.40), kind="jacket", tie=None, scarf=(0.85, 0.80, 0.70), buttons="white",
                  faces={"calm": dict(eyes="dot", brows="flat", mouth="smile")}),
    "operator": dict(hair=(0.55, 0.22, 0.10), col=(0.85, 0.55, 0.20), kind="jacket", tie=None, scarf=(0.20, 0.35, 0.70), buttons="white",
                     faces={"calm": dict(eyes="dot", brows="raised", mouth="flat", blush=True),
                            "o": dict(eyes="ring", brows="raised", mouth="o", blush=True)}),
    "client": dict(hair=(0.75, 0.62, 0.30), col=(0.80, 0.35, 0.45), kind="jacket", tie=None, scarf=(0.95, 0.85, 0.40), buttons="white",
                   faces={"smile": dict(eyes="happy", brows="raised", mouth="smile", blush=True)}),
    "constable": dict(hair=(0.32, 0.18, 0.08), col=(0.10, 0.16, 0.38), kind="uniform", tie=None, scarf=None, badge=True, pocket=True,
                      faces={"stern": dict(eyes="dot", brows="angry", mouth="flat"),
                             "o": dict(eyes="ring", brows="raised", mouth="o"),
                             "angry": dict(eyes="dot", brows="angry", mouth="gritted"),
                             "unsure": dict(eyes="dot", brows="raised", mouth="flat")}),
    # Episode 11 cast (the casino and the same deck of cards). Bare heads use the "cap" hair; every face differs.
    "c_star": dict(hair=(0.08, 0.07, 0.07), col=(0.24, 0.24, 0.28), kind="suit", tie=(0.95, 0.74, 0.18), watch=True,
                   faces={"calm": dict(eyes="dot", brows="flat", mouth="flat", hair_="cap"),
                          "smirk": dict(eyes="sly", brows="raised", mouth="smirk", hair_="cap"),
                          "happy": dict(eyes="happy", brows="raised", mouth="grin", hair_="cap"),
                          "shock": dict(eyes="ring", brows="worried", mouth="o", sweat=True, hair_="cap")}),
    "c_friend": dict(hair=(0.10, 0.08, 0.08), col=(0.10, 0.50, 0.40), kind="jacket", tie=None, scarf=(0.96, 0.90, 0.74), buttons="white",
                     faces={"calm": dict(eyes="dot", brows="raised", mouth="smile", blush=True, hair_="cap"),
                            "sly": dict(eyes="sly", brows="raised", mouth="smirk", blush=True, hair_="cap"),
                            "smile": dict(eyes="happy", brows="raised", mouth="smile", blush=True, hair_="cap")}),
    "c_dealer": dict(hair=(0.36, 0.20, 0.09), col=(0.55, 0.10, 0.16), kind="suit", tie=(0.98, 0.80, 0.25),
                     faces={"calm": dict(eyes="small", brows="flat", mouth="flat", glasses=True, hair_="cap"),
                            "shrug": dict(eyes="small", brows="raised", mouth="smile", glasses=True, hair_="cap"),
                            "o": dict(eyes="ring", brows="raised", mouth="o", glasses=True, hair_="cap")}),
    "c_boss": dict(hair=(0.62, 0.62, 0.64), col=(0.14, 0.22, 0.48), kind="suit", tie=(0.85, 0.12, 0.14),
                   faces={"laugh": dict(eyes="happy", brows="raised", mouth="grin", tache="brush", hair_="cap"),
                          "smug": dict(eyes="sly", brows="flat", mouth="smirk", tache="brush", hair_="cap"),
                          "shock": dict(eyes="ring", brows="worried", mouth="o", tache="brush", sweat=True, hair_="cap"),
                          "angry": dict(eyes="dot", brows="angry", mouth="gritted", tache="brush", hair_="cap"),
                          "sad": dict(eyes="sly", brows="worried", mouth="frown", tache="brush", hair_="cap")}),
    # Episode 12 cast (the ship that wanted to get stuck). The explorer is the one moustache (the real man had one);
    # the deckhand is clean-shaven, in a peaked cap, green knit with a mustard neckerchief (red-with-suspenders was
    # too close to the lightning buddy).
    "f_explorer": dict(hair=(0.92, 0.80, 0.52), col=(0.14, 0.30, 0.56), kind="jacket", tie=None, scarf=(0.95, 0.93, 0.88), buttons="white",
                       faces={"calm": dict(eyes="dot", brows="flat", mouth="smirk", tache="walrus", tache_col=(0.85, 0.70, 0.42), hair_="cap"),
                              "happy": dict(eyes="happy", brows="raised", mouth="grin", tache="walrus", tache_col=(0.85, 0.70, 0.42), hair_="cap"),
                              "think": dict(eyes="sly", brows="raised", mouth="flat", tache="walrus", tache_col=(0.85, 0.70, 0.42), hair_="cap"),
                              "shock": dict(eyes="ring", brows="worried", mouth="o", tache="walrus", tache_col=(0.85, 0.70, 0.42), sweat=True, hair_="cap")}),
    "f_deckhand": dict(hair=(0.30, 0.18, 0.08), col=(0.18, 0.48, 0.30), kind="jacket", tie=None, scarf=(0.90, 0.62, 0.18), suspenders=False, buttons="white",
                       faces={"happy": dict(eyes="happy", brows="raised", mouth="grin", blush=True),
                              "calm": dict(eyes="small", brows="flat", mouth="smile", blush=True),
                              "scared": dict(eyes="ring", brows="worried", mouth="gritted", sweat=True)}),
    "f_expert": dict(hair=(0.82, 0.82, 0.84), col=(0.48, 0.34, 0.22), kind="suit", tie=(0.55, 0.12, 0.16),
                     faces={"laugh": dict(eyes="happy", brows="raised", mouth="grin", glasses=True, hair_="cap"),
                            "smug": dict(eyes="sly", brows="flat", mouth="smirk", glasses=True, hair_="cap")}),
    # the second expert: dark hair, grey suit, blue tie, no glasses, no moustache, rosy cheeks
    "f_expert2": dict(hair=(0.16, 0.12, 0.10), col=(0.40, 0.42, 0.46), kind="suit", tie=(0.16, 0.30, 0.62),
                      faces={"laugh": dict(eyes="happy", brows="raised", mouth="grin", blush=True),
                             "smug": dict(eyes="small", brows="angry", mouth="smirk", blush=True)}),
    "f_captain": dict(hair=(0.20, 0.13, 0.08), col=(0.12, 0.18, 0.40), kind="uniform", badge=True,
                      faces={"stern": dict(eyes="dot", brows="angry", mouth="flat"),
                             "shout": dict(eyes="ring", brows="angry", mouth="o"),
                             "happy": dict(eyes="happy", brows="raised", mouth="grin"),
                             "scared": dict(eyes="ring", brows="worried", mouth="gritted", sweat=True)}),
}

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
    os.makedirs(out, exist_ok=True)
    only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
    for name, c in CAST.items():
        if only and name not in only: continue
        from hh_coat import coat as coat2
        coat2(os.path.join(out, f"coat_{name}.png"), c["col"], c["kind"], tie=c.get("tie"), scarf=c.get("scarf"),
              suspenders=c.get("suspenders", False), badge=c.get("badge", False), watch=c.get("watch", False), buttons=c.get("buttons", "brass"))
        from hh_face import face as face2
        for fk, fv in c["faces"].items():
            kw = {k + "_" if k in ("eyes", "brows", "mouth", "tache") else k: v for k, v in fv.items()}
            kw.setdefault("hair_", "sides"); kw.setdefault("hair_col", c.get("hair", (0.38, 0.24, 0.14)))
            face2(os.path.join(out, f"face_{name}_{fk}.png"), **kw)
    print("painted", out)

# ------------------------------------------------------------------ prop textures (paper with ink writing)
def props(out):
    from PIL import ImageFont
    ink = (40, 26, 26, 255)
    # the telephone message the club captain wrote down (fact: name, address, time from the case record)
    im = Image.new("RGBA", (1024, 720), (246, 240, 222, 255)); d = ImageDraw.Draw(im)
    for y in range(150, 700, 95):
        d.line([(40, y), (984, y)], fill=(170, 190, 220, 255), width=4)                 # ruled lines
    d.rectangle([4, 4, 1019, 715], outline=ink, width=14)
    hand = ImageFont.truetype("C:/Windows/Fonts/Inkfree.ttf", 80)
    for k, line in enumerate(["R. M. Qualtrough", "25 Menlove Gdns East", "Tomorrow 7.30"]):
        d.text((70, 150 + k * 190 - 90), line, fill=(30, 40, 110, 255), font=hand)
    im.save(os.path.join(out, "prop_note.png"))
    # a folded evening paper with a big headline (generic name, no real masthead)
    im = Image.new("RGBA", (800, 1100), (236, 230, 212, 255)); d = ImageDraw.Draw(im)
    big = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 96); mid = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 80)
    d.text((400, 90), "EVENING NEWS", fill=ink, font=big, anchor="mm"); d.line([(40, 160), (760, 160)], fill=ink, width=10)
    d.text((400, 260), "MYSTERY", fill=ink, font=mid, anchor="mm"); d.text((400, 350), "CALLER", fill=ink, font=mid, anchor="mm")
    for col in (60, 420):
        for y in range(430, 1060, 34):
            d.line([(col, y), (col + 320, y)], fill=(120, 110, 100, 255), width=10)
    d.rectangle([4, 4, 795, 1095], outline=ink, width=14)
    im.save(os.path.join(out, "prop_paper.png"))

if __name__ == "__main__":
    props(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex"))
