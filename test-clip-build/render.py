"""Hidden Hands test clip: placeholder vector animatic, T01-T09 (30.5 s, 24 fps).
Usage: render.py stills <outdir>   -> one mid-shot frame per shot + contact sheet
       render.py video <out.mp4>   -> silent video
"""
import math, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, SS, FPS = 1280, 720, 2, 24
NAVY = (30, 43, 51); CHAR = (21, 24, 26); AMBER = (217, 164, 65); CREAM = (239, 226, 190)
RED = (200, 85, 61); TEAL = (47, 93, 98); SLATE = (74, 90, 102); WOOD = (58, 44, 36)
BLACK = (0, 0, 0)
FD = "C:/Windows/Fonts/"
_fc = {}


def font(name, size):
    k = (name, int(size))
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FD + name + ".ttf", max(4, int(size)))
    return _fc[k]


class Cam:
    def __init__(self, zoom=1.0, cx=W / 2, cy=H / 2):
        self.im = Image.new("RGB", (W * SS, H * SS), BLACK)
        self.d = ImageDraw.Draw(self.im, "RGBA")
        self.zoom, self.cx, self.cy, self.k = zoom, cx, cy, 1.0

    def z(self):
        return 1 + (self.zoom - 1) * self.k

    def P(self, x, y):
        z = self.z()
        return ((x - self.cx) * z + W / 2) * SS, ((y - self.cy) * z + H / 2) * SS

    def L(self, v):
        return max(1, v * self.z() * SS)

    def fill(self, col):
        self.d.rectangle([0, 0, W * SS, H * SS], fill=col)

    def rect(self, x0, y0, x1, y1, fill=None, outline=None, r=0, w=2):
        a, b = self.P(x0, y0), self.P(x1, y1)
        self.d.rounded_rectangle([a, b], radius=self.L(r), fill=fill, outline=outline, width=int(self.L(w)) if outline else 0)

    def ell(self, x, y, rx, ry, fill=None, outline=None, w=2):
        a, b = self.P(x - rx, y - ry), self.P(x + rx, y + ry)
        self.d.ellipse([a, b], fill=fill, outline=outline, width=int(self.L(w)) if outline else 0)

    def poly(self, pts, fill=None, outline=None):
        self.d.polygon([self.P(*p) for p in pts], fill=fill, outline=outline)

    def line(self, pts, fill, w=2, outline=None):
        P = [self.P(*p) for p in pts]
        if outline:
            self.d.line(P, fill=outline, width=int(self.L(w + 4)), joint="curve")
        self.d.line(P, fill=fill, width=int(self.L(w)), joint="curve")

    def text(self, x, y, s, size, fill, f="courbd", anchor="mm"):
        self.d.text(self.P(x, y), s, font=font(f, self.L(size)), fill=fill, anchor=anchor)


def hud_tag(cam, s, x, y, anchor="la", size=20, col=CREAM, alpha=1.0):
    """Screen-space tag (no camera)."""
    d = cam.d
    f = font("courbd", size * SS)
    tw = d.textlength(s, font=f)
    px, py = x * SS, y * SS
    pad = 10 * SS
    x0 = px if anchor == "la" else px - tw - 2 * pad
    d.rounded_rectangle([x0, py, x0 + tw + 2 * pad, py + size * SS + pad], radius=6 * SS, fill=(15, 17, 19, int(190 * alpha)), outline=col + (int(255 * alpha),), width=2 * SS)
    d.text((x0 + pad, py + pad * 0.6), s, font=f, fill=col + (int(255 * alpha),))


# ---------------------------------------------------------------- puppets
def puppet(c, x, y, u, kind, hands):
    host = kind == "host"
    suit = CHAR if host else CREAM
    tw, top, bot = 1.3 * u, y + 0.55 * u, y + 2.6 * u
    c.rect(x - tw / 2, top, x + tw / 2, bot, fill=suit, outline=CHAR, r=0.15 * u, w=2)
    if host:
        c.poly([(x - 0.28 * u, top), (x + 0.28 * u, top), (x, top + 0.75 * u)], fill=CREAM)
    else:
        for s0, s1 in ((x - tw / 2, x - 0.13 * u), (x + 0.13 * u, x + tw / 2)):
            c.rect(s0, top, s1, bot, fill=SLATE, outline=CHAR, r=0.1 * u, w=2)
    c.rect(x - 0.12 * u, y + 0.38 * u, x + 0.12 * u, y + 0.62 * u, fill=(24, 28, 32) if host else (206, 190, 150), r=0.05 * u, w=2)
    for sgn, (hx, hy) in zip((-1, 1), hands):
        sx, sy = x + sgn * 0.62 * u, y + 0.82 * u
        ex, ey = sx + sgn * 0.16 * u, (sy + hy) / 2 + 0.12 * u
        c.line([(sx, sy), (ex, ey), (hx, hy)], suit if host else SLATE, w=0.2 * u, outline=CHAR)
        c.ell(sx, sy, 0.09 * u, 0.09 * u, fill=WOOD)
        c.ell(ex, ey, 0.08 * u, 0.08 * u, fill=WOOD)
        c.ell(hx, hy, 0.11 * u, 0.11 * u, fill=CREAM, outline=CHAR, w=2)
    if host:
        c.ell(x, y, 0.4 * u, 0.5 * u, fill=(22, 26, 30), outline=CHAR, w=2)
        for sgn in (-1, 1):
            c.ell(x + sgn * 0.16 * u, y + 0.02 * u, 0.05 * u, 0.03 * u, fill=CREAM)
        c.ell(x, y - 0.38 * u, 0.9 * u, 0.14 * u, fill=CHAR, outline=(40, 44, 48), w=2)
        c.rect(x - 0.43 * u, y - 0.95 * u, x + 0.43 * u, y - 0.4 * u, fill=CHAR, outline=(40, 44, 48), r=0.2 * u, w=2)
        c.rect(x - 0.43 * u, y - 0.52 * u, x + 0.43 * u, y - 0.44 * u, fill=AMBER)
        c.poly([(x, y + 0.62 * u), (x - 0.24 * u, y + 0.5 * u), (x - 0.24 * u, y + 0.74 * u)], fill=AMBER, outline=CHAR)
        c.poly([(x, y + 0.62 * u), (x + 0.24 * u, y + 0.5 * u), (x + 0.24 * u, y + 0.74 * u)], fill=AMBER, outline=CHAR)
        c.ell(x, y + 0.62 * u, 0.06 * u, 0.06 * u, fill=(150, 110, 40))
    else:
        c.ell(x, y - 0.12 * u, 0.44 * u, 0.5 * u, fill=CHAR)
        c.ell(x, y + 0.06 * u, 0.39 * u, 0.46 * u, fill=CREAM, outline=CHAR, w=2)
        for sgn in (-1, 1):
            ex = x + sgn * 0.16 * u
            c.ell(ex, y + 0.04 * u, 0.12 * u, 0.12 * u, outline=CHAR, w=2)
            c.ell(ex, y + 0.04 * u, 0.035 * u, 0.035 * u, fill=CHAR)
            c.line([(ex - 0.1 * u, y - 0.14 * u), (ex + 0.1 * u, y - 0.12 * u - sgn * 0.01 * u)], CHAR, w=0.03 * u)
        c.line([(x - 0.07 * u, y + 0.28 * u), (x + 0.07 * u, y + 0.28 * u)], CHAR, w=0.03 * u)
        c.line([(x - 0.3 * u, y + 0.3 * u), (x - 0.22 * u, y + 0.38 * u)], (170, 156, 120), w=0.02 * u)


def gloved_hand(c, x, y, s, rot=1):
    c.ell(x, y, 34 * s, 26 * s, fill=CHAR, outline=(60, 64, 68), w=2)
    for i in range(4):
        c.rect(x - 28 * s + i * 17 * s, y + 16 * s, x - 14 * s + i * 17 * s, y + 52 * s, fill=CHAR, outline=(60, 64, 68), r=6 * s, w=2)
        c.ell(x - 21 * s + i * 17 * s, y - 2 * s, 3 * s, 3 * s, fill=RED)


# ---------------------------------------------------------------- scenes
def vault_hall(c, doors, glow, pulse, labels, timer=None, parallax=True):
    names = ["XRP", "BTC", "ETH", "TRX", "SOL", "ARB", "OP", "BASE", "AVAX", "POL"]
    c.k = 0.6 if parallax else 1.0
    c.rect(-400, -300, 1700, 540, fill=(24, 34, 42))
    for x in range(-200, 1500, 160):
        c.rect(x, -300, x + 6, 540, fill=(28, 40, 49))
    c.k = 1.0
    c.rect(-400, 520, 1700, 1100, fill=(34, 42, 50))
    for yy in (545, 580, 625, 685, 760):
        c.rect(-400, yy, 1700, yy + 3, fill=(42, 52, 60))
    for xs in range(-640, 2000, 160):
        c.line([(640 + (xs - 640) * 0.35, 522), (xs, 900)], (42, 52, 60), w=3)
    for i in range(10):
        cx = 100 + 120 * i
        a = doors[i]
        c.rect(cx - 58, 236, cx + 58, 490, fill=(16, 19, 22), r=8)
        if a < 0.02:
            c.rect(cx - 50, 250, cx + 50, 480, fill=(46, 55, 64), outline=AMBER, r=6, w=3)
            c.ell(cx, 365, 26, 26, outline=AMBER, w=4)
            for k in range(4):
                ang = k * math.pi / 4
                c.line([(cx - 26 * math.cos(ang), 365 - 26 * math.sin(ang)), (cx + 26 * math.cos(ang), 365 + 26 * math.sin(ang))], AMBER, w=3)
            c.rect(cx - 24, 262, cx + 24, 284, fill=(30, 36, 42), outline=(100, 90, 60), r=3, w=2)
        else:
            c.rect(cx - 50, 250, cx + 50, 480, fill=(9, 11, 13), r=6)
            for k in range(6):
                c.ell(cx, 380, 46 - k * 6, 110 - k * 14, fill=RED + (int((18 + 16 * pulse) * glow),))
            wd = max(8, 100 * (1 - a) * 0.55)
            c.poly([(cx - 50, 250), (cx - 50 + wd, 262), (cx - 50 + wd, 468), (cx - 50, 480)], fill=(46, 55, 64), outline=AMBER)
            if labels:
                c.text(cx, 222, names[i], 20, CREAM)
    if glow > 0:
        c.ell(640, 380, 700, 260, fill=RED + (int(14 * glow * (0.5 + 0.5 * pulse)),))
    c.k = 1.6
    c.rect(1235, -400, 1315, 1100, fill=(13, 15, 17), outline=(36, 40, 44), w=3)
    c.rect(1301, -400, 1309, 1100, fill=(34, 38, 42))
    if timer is not None:
        tx, ty = 250, 585
        c.ell(tx, ty + 8, 98, 94, fill=(0, 0, 0, 90))
        c.ell(tx, ty, 92, 92, fill=RED, outline=CHAR, w=4)
        c.ell(tx, ty, 70, 70, fill=CREAM, outline=CHAR, w=3)
        for k in range(12):
            ang = k * math.pi / 6
            c.line([(tx + 58 * math.sin(ang), ty - 58 * math.cos(ang)), (tx + 66 * math.sin(ang), ty - 66 * math.cos(ang))], CHAR, w=3)
        ang = 2 * math.pi * timer
        c.line([(tx, ty), (tx + 52 * math.sin(ang), ty - 52 * math.cos(ang))], AMBER, w=7, outline=CHAR)
        c.ell(tx, ty, 8, 8, fill=CHAR)
        c.rect(tx - 14, ty - 108, tx + 14, ty - 90, fill=CHAR, r=4)
    c.k = 1.0


def shot_T01(c, lt):
    c.fill(BLACK)
    s1, s2 = "It was a little after four", "on a Thursday afternoon."
    n = int(min(1, max(0, (lt - 0.2) / 1.8)) * (len(s1) + len(s2)))
    t1, t2 = s1[:n], s2[:n - len(s1)] if n > len(s1) else ""
    cur = "_" if int(lt * 3) % 2 == 0 else " "
    c.text(640, 330, t1 + (cur if n <= len(s1) else ""), 50, CREAM)
    c.text(640, 400, t2 + (cur if n > len(s1) else ""), 50, CREAM)


def shot_T02(c, lt):
    p = lt / 3.0
    c.zoom = 1 + 0.04 * p
    c.fill(NAVY)
    c.k = 0.6
    c.rect(-400, -300, 1700, 560, fill=NAVY)
    c.rect(850, 70, 1190, 410, fill=CHAR)
    c.rect(862, 82, 1178, 398, fill=(12, 18, 24))
    rnd = random.Random(4)
    for i in range(14):
        bx = 866 + i * 22
        bh = rnd.randint(40, 150)
        c.rect(bx, 398 - bh, bx + 18, 398, fill=(20, 28, 36))
        for j in range(bh // 22):
            if rnd.random() < 0.45:
                c.rect(bx + 4, 398 - bh + 6 + j * 22, bx + 9, 398 - bh + 13 + j * 22, fill=AMBER + (190,))
    c.ell(1120, 130, 18, 18, fill=CREAM)
    c.rect(50, 90, 340, 540, fill=CHAR, outline=(40, 44, 48), w=3)
    cols = [NAVY, AMBER, CREAM, SLATE]
    for row in range(4):
        for k in range(11):
            c.rect(62 + k * 25, 104 + row * 108, 82 + k * 25, 190 + row * 108, fill=cols[(k + row) % 4] + (230,), outline=CHAR, w=1)
    c.k = 1.0
    c.rect(-400, 560, 1700, 1000, fill=(30, 34, 38))
    puppet(c, 640, 320, 130, "host", [(580, 470), (700, 470)])
    c.rect(280, 470, 1000, 515, fill=WOOD, outline=CHAR, w=3)
    c.rect(300, 515, 980, 760, fill=(40, 31, 26), outline=CHAR, w=3)
    for r_ in range(3):
        for k in range(8):
            c.rect(722 + k * 15, 440 + r_ * 10, 737 + k * 15, 450 + r_ * 10, fill=CREAM if (k + r_) % 2 else CHAR)
    lamp_on = lt > 1.0
    c.line([(360, 470), (385, 410), (440, 372)], SLATE, w=8, outline=CHAR)
    c.poly([(410, 352), (470, 360), (486, 392), (428, 400)], fill=AMBER if lamp_on else SLATE, outline=CHAR)
    if lamp_on:
        k_ = min(1, (lt - 1.0) / 0.15)
        c.poly([(430, 396), (484, 388), (640, 466), (300, 466)], fill=AMBER + (int(46 * k_),))
        c.ell(640, 330, 300, 280, fill=AMBER + (int(14 * k_),))
    dark = 150 if lt < 1.0 else int(150 - 120 * min(1, (lt - 1.0) / 0.15))
    c.d.rectangle([0, 0, W * SS, H * SS], fill=(8, 12, 16, dark))


def shot_T03(c, lt):
    p = lt / 4.5
    c.zoom = 1.06
    c.cx = W / 2 - 40 + 80 * p
    c.fill(NAVY)
    c.k = 0.5
    c.rect(-400, -300, 1700, 500, fill=(26, 36, 44))
    for i, col in enumerate([(34, 48, 60), (52, 66, 74), (92, 84, 66), (150, 112, 62), (196, 140, 62)]):
        c.rect(-400, 200 + i * 48, 1700, 248 + i * 48, fill=col)
    rnd = random.Random(9)
    for i in range(30):
        bx = -300 + i * 62
        c.rect(bx, 360 - rnd.randint(30, 120), bx + 50, 440, fill=(24, 28, 32))
    for x in range(-300, 1600, 213):
        c.rect(x, 190, x + 10, 445, fill=CHAR)
    c.rect(-400, 190, 1700, 200, fill=CHAR)
    c.k = 1.0
    c.rect(-400, 445, 1700, 1000, fill=(36, 42, 48))
    c.rect(-400, 0, 1700, 190, fill=(30, 40, 48))
    c.ell(640, 100, 74, 74, fill=CREAM, outline=CHAR, w=4)
    for k in range(12):
        ang = k * math.pi / 6
        c.line([(640 + 60 * math.sin(ang), 100 - 60 * math.cos(ang)), (640 + 68 * math.sin(ang), 100 - 68 * math.cos(ang))], CHAR, w=3)
    ah, am = math.radians((4 + 5 / 60) * 30), math.radians(30)
    c.line([(640, 100), (640 + 36 * math.sin(ah), 100 - 36 * math.cos(ah))], CHAR, w=7)
    c.line([(640, 100), (640 + 56 * math.sin(am), 100 - 56 * math.cos(am))], CHAR, w=5)
    for dx in (80, 400, 720, 1040):
        c.rect(dx, 480, dx + 280, 500, fill=WOOD, outline=AMBER, w=3)
        c.rect(dx + 20, 500, dx + 260, 760, fill=(44, 34, 28), outline=CHAR, w=3)
        c.rect(dx + 100, 420, dx + 180, 480, fill=CHAR, outline=(70, 76, 80), r=4, w=3)
        c.rect(dx + 108, 428, dx + 172, 470, fill=TEAL)
    for fx in (330, 780, 1010):
        c.ell(fx, 372, 24, 28, fill=(14, 17, 20))
        c.poly([(fx - 30, 400), (fx + 30, 400), (fx + 46, 560), (fx - 46, 560)], fill=(14, 17, 20))


def shot_T04(c, lt):
    c.zoom, c.cx, c.cy = 1 + 0.03 * lt / 2.0, 640, 360
    vault_hall(c, [0] * 10, 0, 0, False)


def shot_T05(c, lt):
    c.zoom, c.cx, c.cy = 2.0 + 0.04 * lt / 3.0, 250, 370
    doors = [min(1, max(0, (lt - s) / 0.6)) for s in (0.4, 1.3, 2.1)] + [0] * 7
    pulse = 0.5 + 0.5 * math.sin(lt * 6)
    vault_hall(c, doors, 1.0 if lt > 0.4 else 0, pulse, True)
    if 0.4 < lt:
        c.d.rectangle([0, 0, W * SS, H * SS], fill=RED + (int(26 * pulse),))


def shot_T06(c, lt):
    c.zoom = 1.25 - 0.25 * min(1, lt / 4.5)
    c.cx, c.cy = 500 + 140 * min(1, lt / 4.5), 360
    doors = [1, 1, 1] + [min(1, max(0, (lt - (0.3 + 0.4 * (i - 3))) / 0.4)) for i in range(3, 10)]
    pulse = 0.5 + 0.5 * math.sin(lt * 9)
    vault_hall(c, doors, 1.0, pulse, True, timer=lt / 5.0)
    c.d.rectangle([0, 0, W * SS, H * SS], fill=RED + (int(30 * pulse),))


def shot_T07(c, lt):
    c.fill(BLACK)
    c.ell(640, 640, 420, 60, fill=(30, 43, 51, 120))
    c.rect(360, 150, 920, 610, fill=AMBER, outline=(120, 86, 26), r=36, w=6)
    c.rect(400, 190, 880, 570, fill=(168, 124, 44), r=24)
    c.rect(450, 236, 830, 530, fill=(8, 8, 8), r=14)
    c.poly([(830, 230), (950, 176), (950, 590), (830, 534)], fill=(190, 140, 48), outline=(120, 86, 26))
    c.ell(890, 382, 26, 26, outline=(120, 86, 26), w=5)
    for cx_ in (540, 600, 700):
        c.ell(cx_, 520, 16, 7, fill=AMBER)
    c.rect(450, 40, 830, 140, fill=CHAR, outline=AMBER, r=10, w=5)
    c.text(640, 92, "$6.3 BILLION", 70, AMBER, f="impact")


def shot_T08(c, lt):
    c.zoom = 1 + 0.03 * lt / 2.5
    c.fill((16, 24, 30))
    c.k = 0.6
    c.rect(-400, -300, 1700, 560, fill=(18, 28, 34))
    c.rect(780, 70, 1200, 440, fill=CHAR)
    c.rect(792, 82, 1188, 428, fill=(8, 13, 20))
    rnd = random.Random(2)
    for i in range(26):
        c.ell(800 + rnd.random() * 380, 90 + rnd.random() * 330, 2, 2, fill=CREAM)
    c.ell(1110, 160, 22, 22, fill=CREAM)
    c.k = 1.0
    c.rect(-400, 560, 1700, 1000, fill=(26, 32, 36))
    puppet(c, 500, 290, 130, "eng", [(460, 468), (540, 468)])
    c.rect(380, 395, 620, 480, fill=CHAR, outline=(70, 76, 80), r=8, w=3)
    c.rect(480, 425, 520, 448, fill=SLATE, r=3)
    c.rect(490, 432, 510, 440, fill=AMBER)
    c.rect(200, 470, 1100, 515, fill=WOOD, outline=CHAR, w=3)
    c.rect(220, 515, 1080, 760, fill=(40, 31, 26), outline=CHAR, w=3)
    c.line([(900, 470), (915, 410), (960, 380)], SLATE, w=8, outline=CHAR)
    c.poly([(930, 362), (990, 370), (1002, 400), (944, 408)], fill=(150, 190, 190), outline=CHAR)
    c.poly([(950, 404), (1000, 396), (1060, 700), (860, 700)], fill=TEAL + (46,))
    c.rect(760, 440, 806, 472, fill=CREAM, outline=CHAR, r=4, w=3)
    c.ell(500, 400, 240, 200, fill=TEAL + (34,))
    c.d.rectangle([0, 0, W * SS, H * SS], fill=TEAL + (40,))


def shot_T09(c, lt):
    c.fill((6, 7, 8))
    c.poly([(520, 0), (760, 0), (980, 700), (300, 700)], fill=NAVY + (110,))
    c.ell(640, 700, 360, 52, fill=NAVY + (200,))
    s = min(1, max(0, (lt - 0.2) / 1.7))
    tight = 14 * max(0, min(1, (lt - 1.9) / 0.5))
    sway = 3 * math.sin(lt * 3)
    hx, hy = 640 + sway, 400
    wl, wr = (hx - 112, 536 - tight), (hx + 112, 536 - tight)
    puppet(c, hx, hy, 130, "eng", [wl, wr])
    bar_y = 52
    c.rect(480, bar_y - 10, 800, bar_y + 10, fill=WOOD, outline=CHAR, r=8, w=3)
    gloved_hand(c, 450, bar_y - 8, 1.0)
    gloved_hand(c, 830, bar_y - 8, 1.0)
    for sx, tx, ty in ((520, wl[0], wl[1]), (600, hx - 20, hy - 70), (680, hx + 20, hy - 70), (760, wr[0], wr[1])):
        ex, ey = sx + (tx - sx) * s, bar_y + 10 + (ty - bar_y - 10) * s
        c.line([(sx, bar_y + 10), (ex, ey)], CREAM + (230,), w=2)
        c.ell(sx, bar_y + 10, 5, 5, fill=AMBER)


SHOTS = [("T01", 0.0, 3.0, shot_T01), ("T02", 3.0, 6.0, shot_T02), ("T03", 6.0, 10.5, shot_T03),
         ("T04", 10.5, 12.5, shot_T04), ("T05", 12.5, 15.5, shot_T05), ("T06", 15.5, 20.5, shot_T06),
         ("T07", 20.5, 25.0, shot_T07), ("T08", 25.0, 27.5, shot_T08), ("T09", 27.5, 30.5, shot_T09)]
TAGS = {"T03": None, "T06": "TRM LABS", "T07": "TRM LABS", "T08": "DRAMATIZED", "T09": "DRAMATIZED \u00b7 BINANCE'S ACCOUNT"}
TOTAL = 30.5

_rng = np.random.default_rng(1)
GRAIN = _rng.normal(0, 4.5, (H, W, 1)).astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W]
VIG = (1 - 0.30 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 2)[..., None].astype(np.float32)


def frame(t):
    for name, a, b, fn in SHOTS:
        if a <= t < b + 1e-9:
            break
    lt = t - a
    c = Cam()
    fn(c, lt)
    if name == "T03":
        hud_tag(c, "29 OCT 2026 \u00b7 4:05 P.M. ET", 40, 36, col=AMBER, size=26, alpha=min(1, lt / 0.3))
    elif TAGS.get(name):
        if name == "T09" or name == "T08":
            hud_tag(c, TAGS[name], W - 40, H - 70, anchor="ra", size=20, col=AMBER)
        else:
            hud_tag(c, TAGS[name], 40, H - 70, size=20)
    im = c.im.resize((W, H), Image.LANCZOS)
    arr = np.asarray(im).astype(np.float32)
    if name not in ("T01",):
        arr = arr * VIG + GRAIN
    else:
        arr = arr + GRAIN * 0.4
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        out = sys.argv[2]
        ims = []
        for name, a, b, fn in SHOTS:
            t = a + (b - a) * (0.9 if name in ("T01", "T05", "T09") else 0.7)
            im = frame(t)
            im.save(f"{out}/{name}.png")
            ims.append(im.resize((640, 360)))
        sheet = Image.new("RGB", (640 * 3, 360 * 3))
        for i, im in enumerate(ims):
            sheet.paste(im, ((i % 3) * 640, (i // 3) * 360))
        sheet.save(f"{out}/sheet.png")
    else:
        out = sys.argv[2]
        n = int(round(TOTAL * FPS))
        p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                              "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(n):
            p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close()
        p.wait()
        print("frames", n)
