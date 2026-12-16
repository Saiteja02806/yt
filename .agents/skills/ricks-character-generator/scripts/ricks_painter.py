"""True-Ricks 360° Face, Hair & Costume Texture Painter (.agents/skills/ricks-character-generator/scripts/ricks_painter.py).

Produces supersampled RGBA textures calibrated directly from full-HD Rick's reference frames:
  1. face_<role>_<expr>.png  (2048x2048 front facial expression ONLY: eyes, brows, mouth, glasses, mustache, blush, sweat)
  2. hair360_<role>.png      (2048x1024 seamless 360° spherical hair map: bangs, sideburns, back hairline, plum outline & highlight sweeps — ZERO temple bald gap!)
  3. coat360_<role>.png      (2048x1024 seamless 360° torso costume map: belts, suspenders, stoles, hems, stripes, pinstripes, pockets, ties, fabric weave — ZERO vanishing side/back details!)

UV360 coordinate convention (matches ricks_builder.py exactly):
  - u in [0..1] wraps 360° around Z: u=0.50 is dead-front (-Y), u=0.25 is viewer-left (-X), u=0.75 is viewer-right (+X), u=0.00/1.00 is dead-back (+Y).
  - v in [0..1] runs bottom (0.0) to top (1.0) linearly in local Z (so horizontal stripes, belts, hems & back hairlines stay 100% straight!).

Usage (CLI or imported):
  python ricks_painter.py --preset ep14 --out D:\\ep14_ricks_cast\\textures
  python ricks_painter.py --spec path/to/cast_spec.json --out D:\\my_ep\\textures
"""
from __future__ import annotations
import argparse
import json
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

# Face canvas (front projection -1..1)
FACE_SS = 3072
FACE_OUT = 1536

# 360° wrap canvas (2:1 aspect, supersampled 2x -> 2048x1024)
WRAP_W_SS = 4096
WRAP_H_SS = 2048
WRAP_W_OUT = 2048
WRAP_H_OUT = 1024

# Exact Rick's palette measured at 1080p
INK = (45, 30, 40, 255)             # Plum ink #2D1E28 (NEVER pure black!)
WHITE = (252, 249, 244, 255)
CREAM = (244, 236, 222, 255)
MOUTH_RED = (108, 28, 38, 255)
TONGUE = (232, 118, 126, 255)
BLUSH = (242, 142, 148, 115)
SWEAT = (126, 196, 252, 245)
GOLD = (230, 178, 48, 255)
CRIMSON = (192, 34, 42, 255)
SILVER = (212, 218, 228, 255)
LEATHER = (62, 40, 32, 255)
CHARCOAL = (36, 30, 36, 255)

# Facial layout in front -1..1 space
EX = 0.28
EZ = -0.02
BZ = 0.22
MZ = -0.34


def _lin_to_rgba(rgb, scale: float = 1.0, alpha: int = 255) -> tuple[int, int, int, int]:
    def ch(v: float) -> int:
        v = max(0.0, min(1.0, v * scale))
        s = (12.92 * v) if v <= 0.0031308 else (1.055 * (v ** (1.0 / 2.4)) - 0.055)
        return int(round(max(0.0, min(1.0, s)) * 255))
    return (ch(rgb[0]), ch(rgb[1]), ch(rgb[2]), alpha)


def _spline(pts, n: int = 24, closed: bool = False):
    if len(pts) < 3:
        return [
            (pts[0][0] + (pts[-1][0] - pts[0][0]) * (k / n),
             pts[0][1] + (pts[-1][1] - pts[0][1]) * (k / n))
            for k in range(n + 1)
        ]
    q = ([pts[-1]] + list(pts) + [pts[0], pts[1]]) if closed else ([pts[0]] + list(pts) + [pts[-1]])
    out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(
                0.5 * (
                    2 * p1[j]
                    + (-p0[j] + p2[j]) * t
                    + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3
                )
                for j in (0, 1)
            ))
    if not closed:
        out.append(pts[-1])
    return out


def arc_pts(cx, cz, rx, rz, a0, a1, n=14):
    return [
        (cx + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)),
         cz + rz * math.sin(math.radians(a0 + (a1 - a0) * k / n)))
        for k in range(n + 1)
    ]


# ------------------------------------------------------------------ 1. Front Face Canvas (-1..1)
class FaceCanvas:
    def __init__(self):
        self.im = Image.new("RGBA", (FACE_SS, FACE_SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    @staticmethod
    def P(x: float, z: float) -> tuple[float, float]:
        return ((x + 1.0) * 0.5 * FACE_SS, (1.0 - (z + 1.0) * 0.5) * FACE_SS)

    @staticmethod
    def px(w: float) -> float:
        return w * 0.5 * FACE_SS

    def fill(self, pts, col, smooth=True, closed=True):
        q = _spline(pts, closed=closed) if smooth else pts
        self.d.polygon([self.P(*p) for p in q], fill=col)

    def stroke(self, pts, w, col=INK, taper=0.35, smooth=True, power=0.65):
        q = _spline(pts) if smooth else pts
        L = [0.0]
        for a, b in zip(q, q[1:]):
            L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        tot = L[-1] or 1e-6
        step = max(w * 0.10, 0.0025)
        s, j = 0.0, 0
        while s <= tot:
            while j < len(L) - 2 and L[j + 1] < s:
                j += 1
            f = (s - L[j]) / ((L[j + 1] - L[j]) or 1e-6)
            x = q[j][0] + (q[j + 1][0] - q[j][0]) * f
            z = q[j][1] + (q[j + 1][1] - q[j][1]) * f
            ww = w * (taper + (1.0 - taper) * (math.sin(math.pi * s / tot) ** power))
            cx, cy = self.P(x, z)
            r = self.px(ww) * 0.5
            self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
            s += step

    def oval(self, x, z, rx, rz, col):
        self.d.ellipse([self.P(x - rx, z + rz), self.P(x + rx, z - rz)], fill=col)

    def soft(self, x, z, rx, rz, col, blur=0.032):
        lay = Image.new("RGBA", (FACE_SS, FACE_SS), (0, 0, 0, 0))
        ImageDraw.Draw(lay).ellipse([self.P(x - rx, z + rz), self.P(x + rx, z - rz)], fill=col)
        self.im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(self.px(blur))))

    def save(self, path: Path):
        self.im.resize((FACE_OUT, FACE_OUT), Image.LANCZOS).save(str(path))


# ------------------------------------------------------------------ 2. Seamless 360° Wrap Canvas (u in 0..1, v in 0..1)
class WrapCanvas:
    """2:1 seamless horizontal equirectangular canvas for 360° head hair & 360° torso costumes.
    u=0.5 is dead-front (-Y), u=0.25/0.75 are 90° sides (-X/+X), u=0.0/1.0 is dead-back (+Y).
    v=0.0 is bottom, v=1.0 is top.
    Note: horizontal span is 2*pi*R ≈ 3.14 * W, while vertical span is ~1.1 * W -> 1 unit of u ≈ 2.6x wider in pixels than v!
    Helper f_u(x) maps front-face [-1..1] cleanly onto u in [0.5 - 0.16 .. 0.5 + 0.16] (≈ ±58° front arc) with exact aspect!
    """
    def __init__(self, bg=(0, 0, 0, 0)):
        self.im = Image.new("RGBA", (WRAP_W_SS, WRAP_H_SS), bg)
        self.d = ImageDraw.Draw(self.im)

    @staticmethod
    def uv(u: float, v: float) -> tuple[float, float]:
        return (u * WRAP_W_SS, (1.0 - v) * WRAP_H_SS)

    @staticmethod
    def fv(z: float) -> float:
        return (z + 1.0) * 0.5

    @staticmethod
    def fu(x: float, span: float = 0.175) -> float:
        # Maps front [-1..1] smoothly onto front azimuth arc around u=0.50
        return 0.5 + x * span

    def band(self, v_lo: float, v_hi: float, col, outline_w: float = 0.0):
        """Full 360° horizontal band (belts, hems, stoles, stripes)."""
        y0 = (1.0 - v_hi) * WRAP_H_SS
        y1 = (1.0 - v_lo) * WRAP_H_SS
        self.d.rectangle([0, y0, WRAP_W_SS, y1], fill=col)
        if outline_w > 0:
            pw = max(2, int(outline_w * WRAP_H_SS))
            self.d.rectangle([0, y0 - pw // 2, WRAP_W_SS, y0 + pw // 2], fill=INK)
            self.d.rectangle([0, y1 - pw // 2, WRAP_W_SS, y1 + pw // 2], fill=INK)

    def poly_uv(self, pts_uv, col, smooth=False, closed=True):
        """Fill polygon in UV space, automatically wrapping across u=0/1 if needed."""
        q = _spline(pts_uv, n=16, closed=closed) if smooth else pts_uv
        for shift in (-1.0, 0.0, 1.0):
            shifted = [(u + shift, v) for u, v in q]
            xs = [u for u, _ in shifted]
            if max(xs) >= 0.0 and min(xs) <= 1.0:
                self.d.polygon([self.uv(u, v) for u, v in shifted], fill=col)

    def stroke_uv(self, pts_uv, w_v: float, col=INK, taper=0.8, smooth=True):
        """Draw crisp brush stroke in UV space with automatic 360° seam wrap & aspect compensation."""
        q = _spline(pts_uv, n=18) if smooth else pts_uv
        L = [0.0]
        for a, b in zip(q, q[1:]):
            # Scale du by 2.0 to match 2:1 pixel aspect
            L.append(L[-1] + math.hypot((b[0] - a[0]) * 2.0, b[1] - a[1]))
        tot = L[-1] or 1e-6
        step = max(w_v * 0.14, 0.0012)
        s, j = 0.0, 0
        ry_base = w_v * WRAP_H_SS * 0.5
        while s <= tot:
            while j < len(L) - 2 and L[j + 1] < s:
                j += 1
            f = (s - L[j]) / ((L[j + 1] - L[j]) or 1e-6)
            u = q[j][0] + (q[j + 1][0] - q[j][0]) * f
            v = q[j][1] + (q[j + 1][1] - q[j][1]) * f
            k = taper + (1.0 - taper) * (math.sin(math.pi * s / tot) ** 0.65)
            r = ry_base * k
            for shift in (-1.0, 0.0, 1.0):
                uu = u + shift
                if -0.05 <= uu <= 1.05:
                    cx, cy = self.uv(uu, v)
                    self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
            s += step

    def front_poly(self, pts_xz, col, smooth=False, outline_w: float = 0.0):
        pts_uv = [(self.fu(x), self.fv(z)) for x, z in pts_xz]
        self.poly_uv(pts_uv, col, smooth=smooth)
        if outline_w > 0:
            self.stroke_uv(pts_uv + [pts_uv[0]], outline_w, col=INK, taper=1.0, smooth=smooth)

    def front_stroke(self, pts_xz, w_v: float, col=INK, taper=0.8, smooth=True):
        pts_uv = [(self.fu(x), self.fv(z)) for x, z in pts_xz]
        self.stroke_uv(pts_uv, w_v, col=col, taper=taper, smooth=smooth)

    def front_oval(self, x: float, z: float, rx_x: float, rz_z: float, col):
        cx, cy = self.uv(self.fu(x), self.fv(z))
        # Physical aspect ratio on bean body: circumference ≈ pi*BW, height ≈ BH ≈ 1.4*BW -> u pixel scale vs v pixel scale
        rx = rx_x * 0.175 * WRAP_W_SS
        ry = rz_z * 0.5 * WRAP_H_SS
        self.d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col)

    def front_button(self, x: float, z: float, r_v: float, col):
        # Round button in physical 3D space (compensate u vs v pixel ratio ~1.45)
        cx, cy = self.uv(self.fu(x), self.fv(z))
        ry = r_v * WRAP_H_SS * 0.5
        rx = ry * 0.88
        o = max(2.0, ry * 0.34)
        self.d.ellipse([cx - rx - o, cy - ry - o, cx + rx + o, cy + ry + o], fill=INK)
        self.d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col)
        self.d.ellipse([cx - rx * 0.55, cy - ry * 0.55, cx - rx * 0.05, cy - ry * 0.05], fill=WHITE)

    def front_stitch(self, a_xz, b_xz, col=INK, w_v=0.007, step=0.06):
        dx, dz = b_xz[0] - a_xz[0], b_xz[1] - a_xz[1]
        dist = math.hypot(dx, dz) or 1e-6
        n = max(2, int(dist / step))
        for k in range(n):
            t0 = k / n
            t1 = min(1.0, t0 + 0.55 / n)
            p0 = (a_xz[0] + dx * t0, a_xz[1] + dz * t0)
            p1 = (a_xz[0] + dx * t1, a_xz[1] + dz * t1)
            self.front_stroke([p0, p1], w_v, col=col, taper=0.9, smooth=False)

    def save(self, path: Path):
        self.im.resize((WRAP_W_OUT, WRAP_H_OUT), Image.LANCZOS).save(str(path))


# ------------------------------------------------------------------ 3. Seamless 360° Head Hair Painter
def paint_hair360(path: Path, style: str, rgb_lin: tuple[float, float, float]):
    """Paint a 100% seamless 360° spherical hair texture (ZERO temple gap at 90°, crisp plum hairline & back highlights!)."""
    c = WrapCanvas()
    if not style or style in ("none", "bald"):
        c.save(path)
        return

    base = _lin_to_rgba(rgb_lin, 1.0)
    hi = tuple(min(255, int(ch * 1.55 + 42)) for ch in base[:3]) + (150,)
    hi_back = tuple(min(255, int(ch * 1.60 + 48)) for ch in base[:3]) + (135,)

    def _fill_hair_profile(pts_uv, outline_w=0.015):
        """Fill everything ABOVE a continuous 360° hairline curve pts_uv (from u=0.0 to u=1.0) + crisp plum outline!"""
        q = _spline(pts_uv, n=12, closed=False)
        poly = [(0.0, 1.02), (1.0, 1.02)] + list(reversed(q))
        c.d.polygon([c.uv(u, v) for u, v in poly], fill=base)
        c.stroke_uv(q, outline_w, col=INK, taper=1.0, smooth=False)

    if style == "tufts":
        # Scalloped Ricks bangs wrapping cleanly across temples into crisp back nape (Prisoner #1127!)
        line = [
            (0.00, 0.42), (0.12, 0.42), (0.20, 0.45), (0.26, 0.51),
            (0.30, 0.62), (0.34, 0.66), (0.38, 0.60), (0.42, 0.68),
            (0.46, 0.61), (0.50, 0.69), (0.54, 0.62), (0.58, 0.68),
            (0.62, 0.60), (0.66, 0.66), (0.70, 0.62), (0.74, 0.51),
            (0.80, 0.45), (0.88, 0.42), (1.00, 0.42),
        ]
        _fill_hair_profile(line, outline_w=0.015)
        # Front asymmetric highlight sweep + back crown sheen (exact rick3_007 & rick3_017!)
        c.stroke_uv([(0.36, 0.74), (0.46, 0.83), (0.59, 0.81)], 0.014, col=hi, taper=0.20)
        c.stroke_uv([(0.53, 0.88), (0.61, 0.86), (0.66, 0.79)], 0.009, col=hi, taper=0.22)
        # Back-of-head curved sheen streaks (visible in 180° back views like rick3_007!)
        c.stroke_uv([(0.88, 0.72), (0.98, 0.78), (1.08, 0.75)], 0.013, col=hi_back, taper=0.18)
        c.stroke_uv([(0.92, 0.81), (1.00, 0.86), (1.06, 0.83)], 0.009, col=hi_back, taper=0.20)

    elif style == "swoop":
        # Sleek side-parted Ricks hair wrapping seamlessly into rear nape (Spectator!)
        line = [
            (0.00, 0.36), (0.14, 0.36), (0.22, 0.42), (0.28, 0.52),
            (0.33, 0.64), (0.40, 0.72), (0.45, 0.77), (0.50, 0.70),
            (0.58, 0.72), (0.66, 0.66), (0.72, 0.54), (0.78, 0.42),
            (0.86, 0.36), (1.00, 0.36),
        ]
        _fill_hair_profile(line, outline_w=0.015)
        # Crisp side-part line
        c.stroke_uv([(0.45, 0.77), (0.47, 0.87), (0.49, 0.95)], 0.012, col=INK, taper=0.45)
        c.stroke_uv([(0.48, 0.79), (0.56, 0.85), (0.66, 0.76)], 0.013, col=hi, taper=0.18)
        c.stroke_uv([(0.35, 0.76), (0.40, 0.82)], 0.009, col=hi, taper=0.25)
        c.stroke_uv([(0.88, 0.70), (0.98, 0.77), (1.09, 0.74)], 0.013, col=hi_back, taper=0.18)

    elif style == "part_classic":
        # Neat male side-part (exact rick3_002 / rick3_017 Office Duo!)
        line = [
            (0.00, 0.42), (0.15, 0.42), (0.24, 0.48), (0.30, 0.58),
            (0.36, 0.72), (0.41, 0.79), (0.46, 0.74), (0.56, 0.76),
            (0.64, 0.70), (0.70, 0.58), (0.76, 0.48), (0.85, 0.42), (1.00, 0.42),
        ]
        _fill_hair_profile(line, outline_w=0.015)
        c.stroke_uv([(0.41, 0.79), (0.43, 0.90)], 0.011, col=INK, taper=0.4)
        c.stroke_uv([(0.45, 0.82), (0.55, 0.87), (0.65, 0.80)], 0.014, col=hi, taper=0.2)
        c.stroke_uv([(0.90, 0.74), (1.00, 0.80), (1.08, 0.76)], 0.012, col=hi_back, taper=0.2)

    elif style == "spiky":
        # Tousled energetic bangs (great for crowd/spectators/younger leads!)
        line = [
            (0.00, 0.40), (0.14, 0.40), (0.24, 0.46), (0.31, 0.58),
            (0.36, 0.69), (0.41, 0.59), (0.47, 0.73), (0.53, 0.60),
            (0.59, 0.72), (0.65, 0.60), (0.71, 0.56), (0.77, 0.46),
            (0.86, 0.40), (1.00, 0.40),
        ]
        _fill_hair_profile(line, outline_w=0.015)
        c.stroke_uv([(0.39, 0.78), (0.50, 0.86), (0.62, 0.79)], 0.013, col=hi, taper=0.2)
        c.stroke_uv([(0.90, 0.72), (1.00, 0.78), (1.08, 0.74)], 0.012, col=hi_back, taper=0.2)

    elif style == "sides":
        # Seamless 360° hatted hair: 100% CLEAN forehead under hat brim (u=0.35..0.65 stays high at v=0.80 hidden inside hat!),
        # smoothly curving down into neat rounded sideburns at temples (u=0.26..0.34 & 0.66..0.74) and straight across back (v=0.42)!
        # Exact match to rick2/f_009.png ("one.") with ZERO temple bald gap!
        line = [
            (0.00, 0.42), (0.15, 0.42), (0.24, 0.44), (0.29, 0.48),
            (0.32, 0.56), (0.34, 0.72), (0.37, 0.82), (0.50, 0.84),
            (0.63, 0.82), (0.66, 0.72), (0.68, 0.56), (0.71, 0.48),
            (0.76, 0.44), (0.85, 0.42), (1.00, 0.42),
        ]
        _fill_hair_profile(line, outline_w=0.014)
        # Subtle sideburn sheen + back hair highlight
        c.stroke_uv([(0.27, 0.56), (0.31, 0.66)], 0.008, col=hi, taper=0.25)
        c.stroke_uv([(0.73, 0.56), (0.69, 0.66)], 0.008, col=hi, taper=0.25)
        c.stroke_uv([(0.90, 0.66), (1.00, 0.70), (1.10, 0.66)], 0.011, col=hi_back, taper=0.20)

    c.save(path)


# ------------------------------------------------------------------ 4. Front Face Expression Painter
def _draw_eyes(c: FaceCanvas, kind: str, look: float = 0.0):
    for sx in (-1, 1):
        x = sx * EX + look
        if kind == "dot":
            c.oval(x, EZ, 0.090, 0.128, INK)
        elif kind == "small":
            c.oval(x, EZ, 0.066, 0.095, INK)
        elif kind == "sleepy":
            lay = FaceCanvas()
            lay.oval(x, EZ - 0.015, 0.092, 0.115, INK)
            lay.d.rectangle([lay.P(x - 0.22, EZ + 0.22), lay.P(x + 0.22, EZ + 0.015)], fill=(0, 0, 0, 0))
            lay.stroke([(x - 0.145, EZ + 0.022), (x, EZ + 0.032), (x + 0.145, EZ + 0.018)], 0.056, col=INK, taper=0.45)
            c.im.alpha_composite(lay.im)
        elif kind == "happy":
            c.stroke(arc_pts(x, EZ - 0.055, 0.125, 0.115, 165, 15, n=14), 0.064, col=INK, taper=0.32)
        elif kind == "ring":
            c.oval(x, EZ, 0.165, 0.168, INK)
            c.oval(x, EZ, 0.118, 0.122, WHITE)
            c.oval(x + look * 0.4, EZ, 0.052, 0.058, INK)
        elif kind == "beg":
            c.oval(x, EZ, 0.162, 0.172, INK)
            c.oval(x, EZ, 0.118, 0.128, WHITE)
            c.oval(x + look * 0.4, EZ - 0.008, 0.072, 0.080, INK)
            c.oval(x + look * 0.4 - 0.026, EZ + 0.034, 0.026, 0.028, WHITE)
        elif kind == "sleep":
            c.stroke(arc_pts(x, EZ + 0.04, 0.120, 0.075, 200, 340, n=12), 0.056, col=INK, taper=0.35)
        elif kind == "blink":
            c.stroke([(x - 0.115, EZ), (x, EZ - 0.018), (x + 0.115, EZ)], 0.052, col=INK, taper=0.4)


def _draw_brows(c: FaceCanvas, kind: str, bz: float = BZ):
    for sx in (-1, 1):
        x = sx * EX
        if kind == "flat":
            c.stroke([(x - 0.125, bz), (x, bz + 0.024), (x + 0.125, bz)], 0.068, col=INK, taper=0.45)
        elif kind == "raised":
            c.stroke(arc_pts(x, bz - 0.01, 0.125, 0.080, 158, 22, n=12), 0.064, col=INK, taper=0.4)
        elif kind == "angry":
            inner, outer = (x - sx * 0.115, bz - 0.055), (x + sx * 0.130, bz + 0.055)
            c.fill([
                (outer[0], outer[1] + 0.022), (inner[0], inner[1] + 0.055),
                (inner[0] - sx * 0.012, inner[1] - 0.028), (outer[0], outer[1] - 0.025),
            ], INK, smooth=False)
        elif kind == "worried":
            inner, outer = (x - sx * 0.115, bz + 0.072), (x + sx * 0.130, bz - 0.035)
            c.stroke([outer, (0.5 * (inner[0] + outer[0]), 0.5 * (inner[1] + outer[1]) + 0.020), inner], 0.060, col=INK, taper=0.4)


def _draw_mouth(c: FaceCanvas, kind: str, z: float = MZ):
    if kind == "smile":
        c.stroke(arc_pts(0.0, z + 0.085, 0.145, 0.105, 210, 330, n=12), 0.054, col=INK, taper=0.35)
    elif kind == "flat":
        c.stroke([(-0.10, z), (0.0, z - 0.004), (0.10, z)], 0.050, col=INK, taper=0.45)
    elif kind == "frown":
        c.stroke(arc_pts(0.0, z - 0.09, 0.135, 0.090, 28, 152, n=12), 0.054, col=INK, taper=0.35)
    elif kind == "wavy":
        c.stroke([(-0.16, z - 0.02), (-0.08, z + 0.035), (0.0, z - 0.02), (0.08, z + 0.035), (0.16, z - 0.02)], 0.048, col=INK, taper=0.35)
    elif kind == "smirk":
        c.stroke([(-0.13, z - 0.01), (0.0, z - 0.028), (0.15, z + 0.042)], 0.054, col=INK, taper=0.30)
        c.stroke([(0.125, z + 0.058), (0.175, z + 0.025)], 0.036, col=INK, taper=0.45)
    elif kind == "o":
        c.oval(0.0, z, 0.080, 0.088, INK)
        c.oval(0.0, z - 0.004, 0.052, 0.058, MOUTH_RED)
        c.oval(0.0, z - 0.036, 0.034, 0.022, TONGUE)
    elif kind == "open":
        c.oval(0.0, z, 0.135, 0.115, INK)
        c.oval(0.0, z - 0.005, 0.102, 0.084, MOUTH_RED)
        c.oval(0.0, z - 0.056, 0.072, 0.036, TONGUE)
        c.d.rectangle([c.P(-0.062, z + 0.072), c.P(0.062, z + 0.042)], fill=WHITE)
    elif kind == "grin":
        w, dep = 0.29, 0.21
        top = [(-w, z + 0.065), (-w * 0.45, z + 0.028), (0.0, z + 0.018), (w * 0.45, z + 0.028), (w, z + 0.065)]
        bot = [(w, z + 0.065), (w * 0.58, z - dep * 0.72), (0.0, z - dep), (-w * 0.58, z - dep * 0.72), (-w, z + 0.065)]
        c.fill(top + bot[1:-1], MOUTH_RED)
        tq = _spline(top, n=18)
        teeth = tq + [(x_, z_ - 0.072 + 0.016 * (abs(x_) / w) ** 2) for (x_, z_) in reversed(tq)]
        c.fill(teeth, WHITE, smooth=False)
        for tx in (-0.16, -0.08, 0.0, 0.08, 0.16):
            c.stroke([(tx, z + 0.048), (tx, z - 0.040)], 0.016, col=INK, taper=0.9, smooth=False)
        c.oval(0.0, z - dep * 0.72, 0.095, 0.044, TONGUE)
        c.stroke(top, 0.048, col=INK, taper=0.25)
        c.stroke(bot, 0.052, col=INK, taper=0.25)
    elif kind == "gritted":
        w, h = 0.225, 0.125
        c.d.rounded_rectangle([c.P(-w - 0.036, z + h + 0.036), c.P(w + 0.036, z - h - 0.036)], radius=int(c.px(0.085)), fill=INK)
        c.d.rounded_rectangle([c.P(-w, z + h), c.P(w, z - h)], radius=int(c.px(0.055)), fill=WHITE)
        c.stroke([(-w, z), (w, z)], 0.024, col=INK, taper=1.0, smooth=False)
        for tx in (-0.11, 0.0, 0.11):
            c.stroke([(tx, z + h), (tx, z - h)], 0.024, col=INK, taper=1.0, smooth=False)


def _draw_glasses(c: FaceCanvas, thick=0.036):
    for sx in (-1, 1):
        c.stroke(arc_pts(sx * EX, EZ, 0.165, 0.165, 0, 360, n=28), thick, col=INK, taper=1.0, smooth=False)
    c.stroke([(-EX + 0.165, EZ + 0.02), (0.0, EZ + 0.055), (EX - 0.165, EZ + 0.02)], thick * 0.85, col=INK, taper=0.9)
    for sx in (-1, 1):
        c.stroke([(sx * (EX + 0.165), EZ + 0.03), (sx * 0.86, EZ + 0.08)], thick * 0.78, col=INK, taper=0.9)


def _draw_tache(c: FaceCanvas, kind: str, col_rgba, z: float):
    hi = (255, 255, 255, 130)
    if kind == "curly":
        for sx in (-1, 1):
            pts = [
                (0.0, z + 0.05), (sx * 0.13, z + 0.045), (sx * 0.26, z - 0.015),
                (sx * 0.34, z + 0.045), (sx * 0.28, z + 0.095), (sx * 0.37, z + 0.055),
                (sx * 0.33, z - 0.065), (sx * 0.17, z - 0.058), (0.0, z - 0.025),
            ]
            c.fill(pts, col_rgba, smooth=True)
            c.stroke(pts + [pts[0]], 0.030, col=INK, taper=0.85)
            c.stroke([(sx * 0.07, z + 0.015), (sx * 0.22, z - 0.010)], 0.016, col=hi, taper=0.3)
    elif kind == "brush":
        pts = [
            (-0.22, z + 0.01), (-0.09, z + 0.065), (0.0, z + 0.045), (0.09, z + 0.065),
            (0.22, z + 0.01), (0.17, z - 0.055), (0.0, z - 0.032), (-0.17, z - 0.055),
        ]
        c.fill(pts, col_rgba, smooth=True)
        c.stroke(pts + [pts[0]], 0.028, col=INK, taper=0.85)
        for sx in (-1, 1):
            c.stroke([(sx * 0.05, z + 0.02), (sx * 0.13, z + 0.005)], 0.014, col=hi, taper=0.3)


def paint_face(path: Path, role_spec: dict, expr_spec: dict):
    """Paint ONLY facial features on transparent RGBA (hair lives on 360° hair360_<role>.png!)."""
    c = FaceCanvas()
    if expr_spec.get("blush") or role_spec.get("blush"):
        for sx in (-1, 1):
            c.soft(sx * 0.46, -0.20, 0.11, 0.058, BLUSH, blur=0.034)
    _draw_eyes(c, expr_spec["eyes"], look=expr_spec.get("look", 0.0))
    _draw_brows(c, expr_spec["brows"], bz=BZ + (0.04 if role_spec.get("glasses") else 0.0))
    if role_spec.get("glasses"):
        _draw_glasses(c)
    tache = role_spec.get("tache")
    zm = MZ
    if tache:
        tz = (MZ + 0.05) if tache[0] == "curly" else (MZ + 0.10)
        _draw_tache(c, tache[0], tuple(tache[1]), z=tz)
        zm = MZ - (0.14 if tache[0] == "curly" else 0.11)
    _draw_mouth(c, expr_spec["mouth"], z=zm)
    if expr_spec.get("sweat"):
        drops = [(0.58, 0.34, 1.0)]
        if expr_spec.get("multi_sweat"):
            drops += [(-0.56, 0.36, 0.85), (0.02, 0.48, 0.80)]
        for dx, dz, sc in drops:
            dp = [(dx, dz + 0.12 * sc), (dx + 0.060 * sc, dz - 0.03 * sc), (dx, dz - 0.09 * sc), (dx - 0.060 * sc, dz - 0.03 * sc)]
            c.fill(dp, SWEAT)
            c.stroke(dp + [dp[0]], 0.024 * sc, col=INK, taper=0.9)
            c.stroke([(dx - 0.015 * sc, dz + 0.03 * sc), (dx - 0.022 * sc, dz - 0.03 * sc)], 0.015 * sc, col=WHITE, taper=0.4)
    c.save(path)


# ------------------------------------------------------------------ 5. Seamless 360° Costume Painter
def _add_fabric_grain(c: WrapCanvas, pattern: str = "weave", seed: int = 1):
    rnd = random.Random(seed)
    tex = Image.new("RGBA", (WRAP_W_SS, WRAP_H_SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(tex)
    if pattern == "pinstripe":
        # Crisp 360° vertical chalk pinstripes all the way around!
        for x in range(0, WRAP_W_SS, 68):
            d.line([(x, 0), (x, WRAP_H_SS)], fill=(255, 255, 255, 34), width=5)
    elif pattern == "knit":
        for x in range(0, WRAP_W_SS, 42):
            d.line([(x, 0), (x, WRAP_H_SS)], fill=(0, 0, 0, 16), width=4)
    elif pattern == "twill":
        for i in range(-WRAP_H_SS, WRAP_W_SS + WRAP_H_SS, 76):
            d.line([(i, 0), (i + WRAP_H_SS, WRAP_H_SS)], fill=(0, 0, 0, 12), width=4)
    elif pattern == "plaid":
        for x in range(0, WRAP_W_SS, 110):
            d.line([(x, 0), (x, WRAP_H_SS)], fill=(45, 20, 20, 70), width=14)
        for y in range(0, WRAP_H_SS, 110):
            d.line([(0, y), (WRAP_W_SS, y)], fill=(45, 20, 20, 70), width=14)
    for _ in range(14000):
        x, y = rnd.randrange(WRAP_W_SS), rnd.randrange(WRAP_H_SS)
        v = rnd.choice((0, 255))
        d.rectangle([x, y, x + 2, y + 2], fill=(v, v, v, 16))
    tex.alpha_composite(c.im)
    c.im = tex
    c.d = ImageDraw.Draw(c.im)


def _front_pocket(c: WrapCanvas, x0, x1, z_top, z_bot, fill_col, flap=True):
    cx = 0.5 * (x0 + x1)
    c.front_poly([(x0, z_top), (x1, z_top), (x1, z_bot), (x0, z_bot)], fill_col, outline_w=0.011)
    if flap:
        c.front_poly([(x0 - 0.02, z_top + 0.015), (x1 + 0.02, z_top + 0.015),
                      (x1 + 0.02, z_top - 0.08), (cx, z_top - 0.12), (x0 - 0.02, z_top - 0.08)],
                     fill_col, outline_w=0.011)


def paint_coat360(path: Path, role_spec: dict, seed: int = 1):
    """Paint a complete 360° torso costume texture (all belts, hems, stoles, suspenders, stripes & fabric wrap seamlessly!)."""
    template = role_spec.get("costume", "casual_tee")
    base_rgba = _lin_to_rgba(role_spec["coat"], 1.0)
    dark_rgba = _lin_to_rgba(role_spec["coat"], 0.72)
    accent = tuple(role_spec.get("accent_rgba", GOLD))
    c = WrapCanvas(bg=base_rgba)

    if template == "prison_stripes":
        # 360° crisp charcoal & cream horizontal stripes
        n_stripes = 7
        for i in range(n_stripes):
            v0 = (i + 0.48) / n_stripes
            v1 = (i + 0.96) / n_stripes
            c.band(v0, v1, CHARCOAL)
        # 360° neck crew ring
        c.band(0.93, 1.00, CHARCOAL)
        # Stitched front #1127 patch & chest pocket
        c.front_poly([(-0.56, 0.56), (-0.08, 0.56), (-0.08, 0.30), (-0.56, 0.30)], CREAM, outline_w=0.012)
        c.front_stitch((-0.52, 0.52), (-0.12, 0.52), w_v=0.005, step=0.05)
        # Hand-inked digits (configurable inmate number, default 1127)
        num = str(role_spec.get("inmate_num", "1127"))
        if num == "1127":
            for dx in (-0.47, -0.39):
                c.front_stroke([(dx, 0.49), (dx, 0.36)], 0.010, col=INK, taper=1.0, smooth=False)
            c.front_stroke([(-0.32, 0.49), (-0.23, 0.49), (-0.32, 0.36), (-0.22, 0.36)], 0.009, col=INK, taper=1.0, smooth=False)
            c.front_stroke([(-0.19, 0.49), (-0.11, 0.49), (-0.16, 0.36)], 0.009, col=INK, taper=1.0, smooth=False)
        _front_pocket(c, 0.16, 0.52, 0.24, -0.02, (236, 232, 222, 230), flap=False)
        _add_fabric_grain(c, "weave", seed)

    elif template == "judicial_robe":
        # 360° Gold-Crimson-Gold ceremonial stole wrapping cleanly over front, sides AND back!
        c.band(0.92, 0.99, GOLD, outline_w=0.009)
        c.band(0.83, 0.92, CRIMSON, outline_w=0.009)
        c.band(0.77, 0.83, GOLD, outline_w=0.010)
        # Pleated white judicial jabot on front chest
        c.front_poly([(-0.22, 0.98), (0.22, 0.98), (0.28, 0.36), (0.14, 0.28),
                      (0.0, 0.34), (-0.14, 0.28), (-0.28, 0.36)], WHITE, outline_w=0.013)
        for px in (-0.10, 0.0, 0.10):
            c.front_stroke([(px, 0.92), (px * 1.15, 0.34)], 0.007, col=(178, 174, 182, 220), taper=0.8, smooth=False)
        # Subtle vertical robe pleat lines front & back
        for u in (0.43, 0.57, 0.94, 0.06):
            c.stroke_uv([(u, 0.76), (u, 0.06)], 0.009, col=(76, 70, 84, 210), taper=0.5, smooth=False)
        _add_fabric_grain(c, "weave", seed)

    elif template == "uniform_belt":
        belt_col = tuple(role_spec.get("belt_rgba", LEATHER))
        buckle_col = tuple(role_spec.get("buckle_rgba", GOLD))
        badge_col = tuple(role_spec.get("badge_rgba", GOLD))
        tie_col = tuple(role_spec.get("tie_rgba", (28, 42, 24, 255)))
        suspenders = bool(role_spec.get("suspenders", False))

        # 360° shirt collar band + front points
        c.band(0.91, 1.00, dark_rgba, outline_w=0.009)
        c.front_stroke([(0.0, 0.86), (0.0, -0.92)], 0.010, col=INK, taper=1.0, smooth=False)
        for sx in (-1, 1):
            c.front_poly([(0.0, 0.82), (sx * 0.42, 0.96), (sx * 0.46, 0.62), (sx * 0.14, 0.68)], dark_rgba, outline_w=0.011)
        # Tie
        c.front_poly([(-0.08, 0.82), (0.08, 0.82), (0.12, -0.18), (0.0, -0.34), (-0.12, -0.18)], tie_col, outline_w=0.011)
        if suspenders:
            # 360° stitched suspenders: front straps + over shoulders + crossed/parallel back straps!
            susp_col = tuple(role_spec.get("suspender_rgba", (46, 62, 34, 255)))
            for u_c in (0.448, 0.552, 0.955, 0.045):
                c.poly_uv([(u_c - 0.016, 0.98), (u_c + 0.016, 0.98), (u_c + 0.016, 0.27), (u_c - 0.016, 0.27)], susp_col)
                c.stroke_uv([(u_c - 0.016, 0.98), (u_c - 0.016, 0.27)], 0.007, col=INK, taper=1.0, smooth=False)
                c.stroke_uv([(u_c + 0.016, 0.98), (u_c + 0.016, 0.27)], 0.007, col=INK, taper=1.0, smooth=False)
                # Gold stitch dots along suspenders
                for k in range(11):
                    vv = 0.32 + k * 0.06
                    c.stroke_uv([(u_c, vv), (u_c, vv + 0.022)], 0.005, col=GOLD, taper=1.0, smooth=False)
        else:
            _front_pocket(c, -0.58, -0.16, 0.34, -0.02, dark_rgba, flap=True)
            _front_pocket(c, 0.16, 0.58, 0.34, -0.02, dark_rgba, flap=True)
            c.front_button(-0.37, 0.24, 0.024, buckle_col)
            c.front_button(0.37, 0.24, 0.024, buckle_col)
        # Chest shield badge
        c.front_poly([(0.24, 0.62), (0.48, 0.62), (0.50, 0.44), (0.36, 0.34), (0.22, 0.44)], badge_col, outline_w=0.010)
        # 360° WAIST BELT wrapping cleanly front, sides AND back!
        c.band(0.21, 0.30, belt_col, outline_w=0.011)
        # Belt loops on sides & back too
        for u_lp in (0.25, 0.75, 0.90, 0.10):
            c.poly_uv([(u_lp - 0.008, 0.31), (u_lp + 0.008, 0.31), (u_lp + 0.008, 0.20), (u_lp - 0.008, 0.20)], dark_rgba)
            c.stroke_uv([(u_lp - 0.008, 0.31), (u_lp - 0.008, 0.20)], 0.005, col=INK, taper=1.0, smooth=False)
            c.stroke_uv([(u_lp + 0.008, 0.31), (u_lp + 0.008, 0.20)], 0.005, col=INK, taper=1.0, smooth=False)
        # Front buckle
        c.front_poly([(-0.15, -0.37), (0.15, -0.37), (0.15, -0.61), (-0.15, -0.61)], buckle_col, outline_w=0.011)
        c.front_poly([(-0.07, -0.44), (0.07, -0.44), (0.07, -0.54), (-0.07, -0.54)], belt_col, outline_w=0.006)
        for z in (-0.14, -0.76):
            c.front_button(0.0, z, 0.022, buckle_col)
        _add_fabric_grain(c, "twill", seed)

    elif template == "pinstripe_suit":
        # 360° chalk pinstripes + suit collar/back vent + crisp white shirt V, red striped tie & gold watch chain!
        _add_fabric_grain(c, "pinstripe", seed)
        # Back center suit seam
        c.stroke_uv([(0.0, 0.90), (0.0, 0.10)], 0.008, col=INK, taper=0.8, smooth=False)
        # White shirt V + red striped tie
        c.front_poly([(-0.34, 0.98), (0.34, 0.98), (0.0, 0.18)], WHITE, outline_w=0.011)
        tie = [(-0.09, 0.90), (0.09, 0.90), (0.13, 0.32), (0.0, 0.18), (-0.13, 0.32)]
        c.front_poly(tie, CRIMSON, outline_w=0.011)
        for dz in (0.72, 0.56, 0.40):
            c.front_stroke([(-0.09, dz + 0.05), (0.09, dz - 0.04)], 0.006, col=WHITE, taper=1.0, smooth=False)
        # Lapels
        for sx in (-1, 1):
            c.front_poly([(sx * 0.32, 0.98), (sx * 0.56, 0.80), (sx * 0.34, 0.50), (sx * 0.42, 0.42), (0.0, 0.14)],
                         dark_rgba, outline_w=0.011)
        # Pocket square & watch chain
        c.front_poly([(0.24, 0.24), (0.48, 0.24), (0.36, 0.39)], WHITE, outline_w=0.009)
        c.front_stroke([(0.0, -0.22), (0.18, -0.39), (0.40, -0.24)], 0.009, col=GOLD, taper=0.8)
        c.front_poly([(0.24, -0.20), (0.56, -0.20), (0.56, -0.28), (0.24, -0.28)], dark_rgba, outline_w=0.009)
        c.front_stroke([(0.0, 0.14), (0.0, -0.94)], 0.010, col=INK, taper=1.0, smooth=False)
        for z in (-0.08, -0.34, -0.60):
            c.front_button(0.0, z, 0.024, GOLD)

    elif template == "trench_coat":
        belt_col = _lin_to_rgba(role_spec["coat"], 0.78)
        # 360° collar & trench coat waist belt wrapping all around!
        c.band(0.90, 1.00, dark_rgba, outline_w=0.009)
        c.band(0.22, 0.30, belt_col, outline_w=0.011)
        # Back trench storm flap seam
        c.stroke_uv([(0.88, 0.68), (1.00, 0.62), (1.12, 0.68)], 0.009, col=INK, taper=0.8)
        # Front shirt V + emerald tie + lapels
        c.front_poly([(-0.26, 0.98), (0.26, 0.98), (0.0, 0.30)], CREAM, outline_w=0.010)
        c.front_poly([(-0.07, 0.88), (0.07, 0.88), (0.09, 0.36), (0.0, 0.26), (-0.09, 0.36)], (36, 98, 56, 255), outline_w=0.010)
        for sx in (-1, 1):
            c.front_poly([(sx * 0.26, 0.98), (sx * 0.60, 0.74), (sx * 0.38, 0.42), (0.0, 0.24)], dark_rgba, outline_w=0.011)
        # Double-breasted buttons + buckle
        for sx in (-0.22, 0.22):
            for z in (0.02, -0.20):
                c.front_button(sx, z, 0.024, (112, 72, 34, 255))
        c.front_poly([(-0.14, -0.38), (0.14, -0.38), (0.14, -0.58), (-0.14, -0.58)], GOLD, outline_w=0.010)
        c.front_stroke([(0.0, 0.24), (0.0, -0.94)], 0.009, col=INK, taper=1.0, smooth=False)
        _add_fabric_grain(c, "twill", seed)

    elif template == "sweater_scarf":
        hem_col = tuple(role_spec.get("hem_rgba", (218, 166, 52, 255)))
        scarf_col = tuple(role_spec.get("scarf_rgba", (214, 58, 52, 255)))
        # 360° ribbed sweater hem & 360° wrapped neckerchief collar!
        c.band(0.08, 0.18, hem_col, outline_w=0.011)
        c.band(0.91, 1.00, scarf_col, outline_w=0.010)
        # Front cardigan placket + white buttons
        c.front_stroke([(0.0, 0.62), (0.0, -0.64)], 0.010, col=INK, taper=1.0, smooth=False)
        for z in (0.18, -0.14, -0.44):
            c.front_button(0.0, z, 0.024, WHITE)
        # Front polka-dot scarf point
        c.front_poly([(-0.46, 0.98), (0.46, 0.98), (0.0, 0.42)], scarf_col, outline_w=0.012)
        for dx, dz in ((-0.18, 0.84), (0.0, 0.86), (0.18, 0.84), (-0.09, 0.68), (0.09, 0.68), (0.0, 0.54)):
            c.front_oval(dx, dz, 0.036, 0.028, WHITE)
        _add_fabric_grain(c, "knit", seed)

    elif template == "plaid_suspenders":
        # Exact Rick's Ranger Buddy plaid shirt + 360° belt + 360° stitched suspenders!
        _add_fabric_grain(c, "plaid", seed)
        c.band(0.00, 0.20, LEATHER, outline_w=0.011)
        susp = (98, 62, 34, 255)
        for u_c in (0.448, 0.552, 0.955, 0.045):
            c.poly_uv([(u_c - 0.016, 0.98), (u_c + 0.016, 0.98), (u_c + 0.016, 0.20), (u_c - 0.016, 0.20)], susp)
            c.stroke_uv([(u_c - 0.016, 0.98), (u_c - 0.016, 0.20)], 0.007, col=INK, taper=1.0, smooth=False)
            c.stroke_uv([(u_c + 0.016, 0.98), (u_c + 0.016, 0.20)], 0.007, col=INK, taper=1.0, smooth=False)
        c.front_poly([(-0.14, -0.58), (0.14, -0.58), (0.14, -0.76), (-0.14, -0.76)], GOLD, outline_w=0.010)

    elif template == "vest_suit":
        # Classic Ricks waistcoat + crisp shirt + watch chain (exact Rick's Rich Guy / Bowler Boss!)
        c.band(0.90, 1.00, WHITE, outline_w=0.009)
        c.band(0.00, 0.16, dark_rgba, outline_w=0.010)
        c.front_poly([(-0.28, 0.98), (0.28, 0.98), (0.0, 0.36)], WHITE, outline_w=0.010)
        c.front_poly([(-0.08, 0.90), (0.08, 0.90), (0.10, 0.44), (0.0, 0.36), (-0.10, 0.44)], accent, outline_w=0.010)
        c.front_stroke([(0.0, 0.36), (0.0, -0.68)], 0.010, col=INK, taper=1.0, smooth=False)
        for z in (0.14, -0.14, -0.42):
            c.front_button(0.0, z, 0.024, GOLD)
        c.front_stroke([(0.0, -0.16), (0.20, -0.34), (0.42, -0.18)], 0.009, col=GOLD, taper=0.8)
        _add_fabric_grain(c, "weave", seed)

    elif template == "office_tie":
        # Modern Ricks office shirt + crisp tie + optional ID lanyard (exact Rick's Video 3!)
        c.band(0.00, 0.16, CHARCOAL, outline_w=0.010)
        c.band(0.91, 1.00, dark_rgba, outline_w=0.009)
        tie_col = tuple(role_spec.get("tie_rgba", CRIMSON))
        c.front_poly([(-0.09, 0.88), (0.09, 0.88), (0.12, -0.14), (0.0, -0.30), (-0.12, -0.14)], tie_col, outline_w=0.011)
        _front_pocket(c, 0.18, 0.52, 0.34, 0.04, dark_rgba, flap=False)
        _add_fabric_grain(c, "weave", seed)

    else:  # casual_tee
        hem_col = tuple(role_spec.get("hem_rgba", dark_rgba))
        c.band(0.06, 0.16, hem_col, outline_w=0.010)
        c.band(0.91, 1.00, dark_rgba, outline_w=0.009)
        _front_pocket(c, 0.18, 0.50, 0.34, 0.04, dark_rgba, flap=False)
        _add_fabric_grain(c, "knit", seed)

    c.save(path)


# ------------------------------------------------------------------ 6. Built-In Episode 14 Complete Cast Preset
E = lambda eyes, brows, mouth, **k: dict(eyes=eyes, brows=brows, mouth=mouth, **k)

EP14_PRESET = {
    "roles": {
        "prisoner": dict(
            W=0.45, hh=0.96, bw=0.72, bh=1.02, leg=1.18,
            coat=(0.94, 0.91, 0.85), costume="prison_stripes", inmate_num="1127",
            hair_style="tufts", hair_rgb=(0.045, 0.024, 0.018), hat="none",
            faces={
                "beg":      E("beg", "worried", "wavy", blush=True, sweat=True),
                "happy":    E("happy", "raised", "grin", blush=True),
                "scheme":   E("sleepy", "angry", "grin"),
                "smug":     E("sleepy", "raised", "smirk"),
                "gritted":  E("dot", "worried", "gritted"),
                "innocent": E("dot", "raised", "smile", look=0.03),
                "sleep":    E("sleep", "flat", "smile"),
                "shock":    E("ring", "raised", "o", sweat=True),
                "blink":    E("blink", "flat", "smile"),
            },
        ),
        "judge": dict(
            W=0.46, hh=0.94, bw=0.78, bh=1.08, leg=1.02,
            coat=(0.045, 0.042, 0.052), costume="judicial_robe",
            hair_style="none", hair_rgb=(0.86, 0.85, 0.84),
            hat="wig", hat_col=(0.90, 0.89, 0.86),
            glasses=True, tache=("curly", (202, 198, 206, 255)),
            faces={
                "confused": E("dot", "worried", "wavy"),
                "shrug":    E("sleepy", "raised", "flat"),
                "calm":     E("dot", "flat", "flat"),
                "blink":    E("blink", "flat", "flat"),
            },
        ),
        "guard_a": dict(
            W=0.46, hh=0.95, bw=0.80, bh=1.06, leg=1.08,
            coat=(0.16, 0.22, 0.13), costume="uniform_belt", suspenders=False,
            hair_style="sides", hair_rgb=(0.04, 0.024, 0.018),
            hat="peaked", hat_col=(0.11, 0.15, 0.09), band=(0.82, 0.62, 0.16),
            faces={
                "chill":      E("sleepy", "flat", "smile"),
                "alert":      E("ring", "raised", "o"),
                "suspicious": E("sleepy", "angry", "flat"),
                "happy":      E("happy", "raised", "grin"),
                "smug":       E("sleepy", "raised", "smirk"),
                "scheme":     E("sleepy", "angry", "grin"),
                "blink":      E("blink", "flat", "flat"),
            },
        ),
        "guard_b": dict(
            W=0.42, hh=1.00, bw=0.62, bh=1.14, leg=1.28,
            coat=(0.54, 0.40, 0.18), costume="uniform_belt", suspenders=True,
            hair_style="sides", hair_rgb=(0.24, 0.11, 0.04),
            hat="ranger", hat_col=(0.26, 0.18, 0.09), band=(0.10, 0.07, 0.04),
            faces={
                "suspicious": E("small", "angry", "flat", look=0.03),
                "alert":      E("ring", "raised", "o"),
                "stern":      E("small", "angry", "frown"),
                "happy":      E("happy", "raised", "grin"),
                "smug":       E("sleepy", "raised", "smirk"),
                "scheme":     E("sleepy", "angry", "grin"),
                "blink":      E("blink", "flat", "flat"),
            },
        ),
        "manager": dict(
            W=0.45, hh=0.95, bw=0.74, bh=0.96, leg=1.08,
            coat=(0.14, 0.15, 0.19), costume="pinstripe_suit",
            hair_style="sides", hair_rgb=(0.025, 0.022, 0.028),
            hat="bowler", hat_col=(0.048, 0.045, 0.055), band=(0.018, 0.016, 0.020),
            tache=("brush", (45, 30, 40, 255)),
            faces={
                "sweat": E("ring", "worried", "frown", sweat=True, multi_sweat=True),
                "angry": E("dot", "angry", "gritted"),
                "shock": E("ring", "raised", "o", sweat=True),
                "calm":  E("dot", "flat", "smile"),
                "blink": E("blink", "flat", "smile"),
            },
        ),
        "detective": dict(
            W=0.43, hh=0.99, bw=0.63, bh=1.10, leg=1.24,
            coat=(0.58, 0.40, 0.18), costume="trench_coat",
            hair_style="sides", hair_rgb=(0.30, 0.13, 0.04),
            hat="newsboy", hat_col=(0.34, 0.22, 0.11), stripe=(0.66, 0.54, 0.34),
            glasses=True,
            faces={
                "inspect":  E("sleepy", "flat", "flat", look=0.02),
                "confused": E("dot", "worried", "wavy"),
                "calm":     E("dot", "flat", "flat"),
                "blink":    E("blink", "flat", "flat"),
            },
        ),
        "police_a": dict(
            W=0.44, hh=0.97, bw=0.68, bh=1.08, leg=1.18,
            coat=(0.08, 0.15, 0.38), costume="uniform_belt", suspenders=False,
            belt_rgba=(24, 24, 30, 255), buckle_rgba=SILVER, badge_rgba=SILVER, tie_rgba=(18, 28, 62, 255),
            hair_style="sides", hair_rgb=(0.035, 0.025, 0.022),
            hat="police_cap", hat_col=(0.06, 0.11, 0.28), band=(0.76, 0.80, 0.88),
            faces={
                "stern": E("dot", "angry", "flat"),
                "alert": E("ring", "raised", "o"),
                "calm":  E("dot", "flat", "flat"),
                "blink": E("blink", "flat", "flat"),
            },
        ),
        "spectator": dict(
            W=0.43, hh=0.96, bw=0.68, bh=1.00, leg=1.14,
            coat=(0.09, 0.44, 0.32), costume="sweater_scarf",
            hair_style="swoop", hair_rgb=(0.050, 0.028, 0.022),
            hat="bun", hat_col=(0.050, 0.028, 0.022), blush=True,
            faces={
                "laugh":  E("happy", "raised", "grin", blush=True),
                "normal": E("dot", "flat", "smile", blush=True),
                "shock":  E("ring", "raised", "o"),
                "blink":  E("blink", "flat", "smile"),
            },
        ),
        "spectator_b": dict(
            W=0.44, hh=0.96, bw=0.70, bh=1.02, leg=1.12,
            coat=(0.64, 0.22, 0.18), costume="sweater_scarf",
            hem_rgba=(236, 212, 166, 255), scarf_rgba=(42, 86, 138, 255),
            hair_style="spiky", hair_rgb=(0.18, 0.08, 0.03), hat="none", glasses=True,
            faces={
                "laugh":  E("happy", "raised", "grin"),
                "normal": E("dot", "flat", "smile"),
                "shock":  E("ring", "raised", "o"),
                "blink":  E("blink", "flat", "smile"),
            },
        ),
        "spectator_c": dict(
            W=0.45, hh=0.95, bw=0.74, bh=1.04, leg=1.10,
            coat=(0.68, 0.48, 0.12), costume="vest_suit", accent_rgba=(36, 98, 56, 255),
            hair_style="part_classic", hair_rgb=(0.08, 0.06, 0.07), hat="none",
            faces={
                "laugh":  E("happy", "raised", "grin"),
                "normal": E("dot", "flat", "smile"),
                "shock":  E("ring", "raised", "o"),
                "blink":  E("blink", "flat", "smile"),
            },
        ),
    }
}


def paint_cast(cast_spec: dict, out_dir: Path) -> tuple[int, int]:
    """Paint all 360° hair maps, 360° costume maps & front face expressions for a cast spec dict."""
    out_dir.mkdir(parents=True, exist_ok=True)
    roles = cast_spec.get("roles", cast_spec)
    n_faces, n_roles = 0, 0
    for idx, (role, rspec) in enumerate(roles.items(), start=1):
        paint_hair360(out_dir / f"hair360_{role}.png", rspec.get("hair_style", "none"), tuple(rspec.get("hair_rgb", (0.04, 0.025, 0.02))))
        paint_coat360(out_dir / f"coat360_{role}.png", rspec, seed=idx)
        for ename, espec in rspec.get("faces", {}).items():
            paint_face(out_dir / f"face_{role}_{ename}.png", rspec, espec)
            n_faces += 1
        n_roles += 1
    print(f"Painted {n_roles} roles (360° hair + 360° costumes) and {n_faces} front expressions -> {out_dir}", flush=True)
    return n_roles, n_faces


def main():
    ap = argparse.ArgumentParser(description="Paint True-Ricks 360° hair, 360° costumes & front expressions.")
    ap.add_argument("--preset", default="ep14", choices=["ep14"], help="Built-in cast preset.")
    ap.add_argument("--spec", default="", help="Optional path to custom cast spec JSON file.")
    ap.add_argument("--out", required=True, help="Output texture directory (MUST be on D:\\ per disk rules!).")
    args = ap.parse_args()

    spec = json.loads(Path(args.spec).read_text(encoding="utf-8")) if args.spec else EP14_PRESET
    paint_cast(spec, Path(args.out))


if __name__ == "__main__":
    main()
