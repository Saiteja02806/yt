"""Paint Ricks-style ROBOT textures for the Ricks builder (same file names as humans):
hair360_<role>.png  -> opaque metal head shell (panel seams, bolts, top seam)
coat360_<role>.png  -> metal torso panels (chest plate, chest light, waist seam, accent band)
face_<role>_<expr>.png -> dark rounded visor screen with glowing eyes
Run: python robot_painter.py --out D:\\robots-work\\textures
"""
import argparse, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SK = Path(r"C:\Users\chund\OneDrive\Desktop\yt\.agents\skills\ricks-character-generator\scripts")
sys.path.insert(0, str(SK))
import ricks_painter as RP  # noqa: E402

INK = RP.INK
VISOR = (18, 24, 40, 255)
VISOR_HI = (52, 66, 96, 255)

ROBOTS = {
    # name: metal, accent, eye colour
    "robot_street":  dict(metal=(214, 222, 232), shade=(176, 188, 204), accent=(36, 92, 200), eye=(96, 236, 255)),
    "robot_home":    dict(metal=(244, 240, 232), shade=(206, 200, 190), accent=(236, 120, 34), eye=(120, 255, 190)),
    "robot_factory": dict(metal=(238, 186, 40),  shade=(196, 146, 26),  accent=(40, 36, 44),  eye=(255, 236, 120)),
}
EXPRS = ["idle", "happy", "work", "blink", "off", "scan"]


def rgba(c, a=255):
    return (c[0], c[1], c[2], a)


def paint_head(path, r):
    c = RP.WrapCanvas(bg=rgba(r["metal"]))
    # top cap seam ring + crown plate
    c.band(0.86, 0.875, INK)
    c.band(0.875, 1.0, rgba(r["shade"]))
    # vertical panel seams on the sides and back (not across the face)
    for u in (0.22, 0.30, 0.70, 0.78, 0.02, 0.98):
        c.stroke_uv([(u, 0.12), (u, 0.86)], 0.010, col=INK, taper=1.0, smooth=False)
    # side "ear" plates painted under the 3D ear discs + bolts
    for u in (0.25, 0.75):
        cx, cy = c.uv(u, 0.52)
        rr = 0.09 * RP.WRAP_H_SS
        c.d.ellipse([cx - rr * 0.6 - 8, cy - rr - 8, cx + rr * 0.6 + 8, cy + rr + 8], fill=INK)
        c.d.ellipse([cx - rr * 0.6, cy - rr, cx + rr * 0.6, cy + rr], fill=rgba(r["accent"]))
    for u in (0.12, 0.40, 0.60, 0.88):
        cx, cy = c.uv(u, 0.30)
        b = 18
        c.d.ellipse([cx - b, cy - b, cx + b, cy + b], fill=INK)
        c.d.ellipse([cx - b * 0.6, cy - b * 0.6, cx + b * 0.6, cy + b * 0.6], fill=rgba(r["shade"]))
    c.save(path)


def paint_body(path, r):
    c = RP.WrapCanvas(bg=rgba(r["metal"]))
    # lower hip plate + waist seam
    c.band(0.0, 0.22, rgba(r["shade"]))
    c.band(0.215, 0.235, INK)
    # accent band at the chest line all round
    c.band(0.60, 0.66, rgba(r["accent"]), outline_w=0.006)
    if r["accent"] == (40, 36, 44):  # factory robot: hazard stripes on the hip plate
        for k in range(40):
            u0 = k / 40.0
            c.poly_uv([(u0, 0.0), (u0 + 0.012, 0.0), (u0 + 0.024, 0.21), (u0 + 0.012, 0.21)], INK)
    # side seams
    for u in (0.27, 0.73, 0.0, 1.0):
        c.stroke_uv([(u, 0.235), (u, 0.92)], 0.010, col=INK, taper=1.0, smooth=False)
    # chest plate (rounded) + chest light
    pts = [(-0.55, 0.52), (0.55, 0.52), (0.62, 0.20), (0.50, -0.10), (-0.50, -0.10), (-0.62, 0.20)]
    c.front_poly(pts, rgba(r["shade"]), smooth=True, outline_w=0.010)
    c.front_oval(0.0, 0.18, 0.20, 0.10, INK)
    c.front_oval(0.0, 0.18, 0.15, 0.075, rgba(r["eye"]))
    c.front_oval(-0.04, 0.21, 0.05, 0.025, (255, 255, 255, 255))
    for x in (-0.40, 0.40):
        c.front_button(x, 0.36, 0.022, rgba(r["metal"]))
    c.save(path)


def paint_face(path, r, expr):
    f = RP.FaceCanvas()
    # visor: rounded screen across the front
    vis = [(-0.70, 0.36), (0.70, 0.36), (0.80, 0.04), (0.66, -0.50), (-0.66, -0.50), (-0.80, 0.04)]
    f.fill(vis, INK)
    inner = [(x * 0.92, z * 0.90 - 0.012) for x, z in vis]
    f.fill(inner, VISOR)
    f.stroke([(-0.52, 0.24), (-0.20, 0.27)], 0.03, col=VISOR_HI, taper=0.6)  # glass glint
    eye = rgba(r["eye"])
    glow = rgba(r["eye"], 120)
    ez = -0.05
    if expr != "off":
        for sx in (-1, 1):
            x = sx * 0.30
            if expr in ("idle", "scan"):
                f.soft(x, ez, 0.15, 0.20, glow, blur=0.05)
                f.oval(x, ez, 0.085, 0.135, eye)
            elif expr == "happy":
                f.soft(x, ez, 0.16, 0.14, glow, blur=0.05)
                f.stroke(RP.arc_pts(x, ez - 0.06, 0.12, 0.11, 165, 15, n=14), 0.07, col=eye, taper=0.4)
            elif expr == "work":
                f.soft(x, ez, 0.16, 0.10, glow, blur=0.05)
                f.oval(x, ez, 0.11, 0.05, eye)
            elif expr == "blink":
                f.stroke([(x - 0.11, ez), (x + 0.11, ez)], 0.045, col=eye, taper=0.6, smooth=False)
        if expr == "scan":
            f.stroke([(-0.62, -0.30), (0.62, -0.30)], 0.022, col=eye, taper=0.9, smooth=False)
        else:
            # small dotted mouth line
            for k in range(5):
                x = -0.16 + k * 0.08
                f.oval(x, -0.33, 0.022, 0.018, eye)
    f.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for name, r in ROBOTS.items():
        paint_head(out / f"hair360_{name}.png", r)
        paint_body(out / f"coat360_{name}.png", r)
        for e in EXPRS:
            paint_face(out / f"face_{name}_{e}.png", r, e)
    print("robots painted ->", out)


if __name__ == "__main__":
    main()
