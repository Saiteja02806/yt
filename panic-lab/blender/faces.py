# Panic Lab face textures (v2, 15 Nov 2026). Drawn with Pillow, projected onto the front of the 3D head
# (object space: image x = head x, image y = head z, image centre = head centre).
# v2 fixes from the test-1 review: bigger features that read on a phone, a fever face that reads "sick"
# (not "bored"), a determined face without the smug smile, and zombie faces that read "hungry", not "surprised".
# Run with system Python:  python faces.py   -> faces/<name>.png
import os, math
from PIL import Image, ImageDraw

S = 1024
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces')
INK = (18, 14, 12, 255)
WHITE = (252, 250, 244, 255)


def P(x, z):
    return ((x + 1) / 2 * S, (1 - (z + 1) / 2) * S)


def ell(d, x, z, rx, rz, fill=None, outline=None, w=0):
    d.ellipse([P(x - rx, z + rz), P(x + rx, z - rz)], fill=fill, outline=outline, width=w)


def line(d, pts, w, col=INK):
    d.line([P(*p) for p in pts], fill=col, width=w, joint='curve')
    for p in (pts[0], pts[-1]):
        x, y = P(*p)
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=col)


def curve(x0, z0, x1, z1, bend, n=14):
    return [(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n + bend * math.sin(math.pi * i / n)) for i in range(n + 1)]


def poly(d, pts, fill):
    d.polygon([P(*p) for p in pts], fill=fill)


EX, EZ = 0.30, 0.04   # eye centres


def brows(d, kind):
    for s in (-1, 1):
        if kind == 'up':        # worry / sickness: inner ends raised
            line(d, curve(s * 0.48, EZ + 0.21, s * 0.16, EZ + 0.31, 0.02), 26)
        elif kind == 'down':    # determination: inner ends lowered, straight
            line(d, curve(s * 0.48, EZ + 0.30, s * 0.15, EZ + 0.21, 0.0), 30)
        else:
            line(d, curve(s * 0.46, EZ + 0.24, s * 0.16, EZ + 0.26, 0.04), 24)


def dot_eyes(d, rx=0.075, rz=0.105):
    for s in (-1, 1):
        ell(d, s * EX, EZ, rx, rz, fill=INK)
        ell(d, s * EX - 0.025, EZ + 0.045, 0.024, 0.03, fill=(255, 255, 255, 255))


def hero(expr):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if expr == 'neutral':
        brows(d, 'flat'); dot_eyes(d)
        line(d, curve(-0.10, -0.30, 0.10, -0.30, -0.03), 18)
    elif expr == 'determined':
        brows(d, 'down'); dot_eyes(d, 0.07, 0.09)
        line(d, curve(-0.12, -0.31, 0.12, -0.31, 0.0), 20)          # firm flat mouth, no smile
    elif expr == 'worried':
        brows(d, 'up'); dot_eyes(d)
        line(d, curve(-0.12, -0.33, 0.12, -0.33, 0.05), 18)
    elif expr == 'scared':
        brows(d, 'up')
        for s in (-1, 1):
            ell(d, s * EX, EZ, 0.13, 0.15, fill=WHITE, outline=INK, w=16)
            ell(d, s * EX, EZ - 0.01, 0.04, 0.045, fill=INK)
        ell(d, 0, -0.34, 0.07, 0.09, fill=INK)
    elif expr == 'relieved':
        brows(d, 'flat')
        for s in (-1, 1):
            line(d, curve(s * 0.39, EZ - 0.02, s * 0.21, EZ - 0.02, 0.07), 22)
        line(d, curve(-0.14, -0.27, 0.14, -0.27, -0.08), 18)
    elif expr == 'fever':
        brows(d, 'up')
        # droopy half-shut eyes: the lower half of the dot under a heavy lid line
        for s in (-1, 1):
            ell(d, s * EX, EZ - 0.04, 0.075, 0.07, fill=INK)
            poly(d, [(s * EX - 0.12, EZ - 0.03), (s * EX + 0.12, EZ - 0.03), (s * EX + 0.12, EZ + 0.12), (s * EX - 0.12, EZ + 0.12)], (0, 0, 0, 0))
            line(d, curve(s * EX - 0.11, EZ - 0.02, s * EX + 0.11, EZ - 0.02, 0.03), 18)
        # strong fever cheeks and a wobbly mouth
        for s in (-1, 1):
            ell(d, s * 0.42, -0.15, 0.13, 0.075, fill=(232, 70, 70, 210))
        line(d, [(-0.12, -0.35), (-0.06, -0.32), (0.0, -0.35), (0.06, -0.32), (0.12, -0.35)], 16)
    return im


def hero_fever_fix():
    # the lid polygon above cannot erase pixels with ImageDraw; rebuild the fever face by compositing
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    brows(d, 'up')
    for s in (-1, 1):
        eye = Image.new('L', (S, S), 0)
        ImageDraw.Draw(eye).ellipse([P(s * EX - 0.075, EZ + 0.03), P(s * EX + 0.075, EZ - 0.11)], fill=255)
        cut = Image.new('L', (S, S), 0)
        ImageDraw.Draw(cut).rectangle([P(s * EX - 0.2, EZ - 0.035), P(s * EX + 0.2, EZ - 0.2)], fill=255)
        from PIL import ImageChops
        mask = ImageChops.multiply(eye, cut)
        base.paste(Image.new('RGBA', (S, S), INK), (0, 0), mask)
        line(d, curve(s * EX - 0.11, EZ - 0.03, s * EX + 0.11, EZ - 0.03, 0.035), 18)
    for s in (-1, 1):
        ell(d, s * 0.42, -0.16, 0.13, 0.075, fill=(232, 70, 70, 210))
    line(d, [(-0.12, -0.35), (-0.06, -0.31), (0.0, -0.35), (0.06, -0.31), (0.12, -0.35)], 16)
    return base


def zombie(expr='hungry'):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for s in (-1, 1):
        # deep sockets, small staring eyes, a heavy brow pressing down from the outside
        ell(d, s * EX, EZ - 0.02, 0.19, 0.17, fill=(34, 52, 30, 170))
        ell(d, s * EX, EZ - 0.02, 0.10, 0.10, fill=(236, 236, 214, 255), outline=INK, w=12)
        off = 0.025 if s < 0 else -0.02
        ell(d, s * EX + off, EZ - 0.03, 0.028, 0.028, fill=INK)
        line(d, curve(s * 0.50, EZ + 0.18, s * 0.14, EZ + 0.09, 0.0), 30)
    if expr == 'hungry':
        # a sagging open mouth with a few square teeth
        mouth = [(-0.20, -0.30), (0.20, -0.27), (0.16, -0.46), (-0.15, -0.48)]
        poly(d, mouth, (30, 16, 16, 255))
        d.line([P(*p) for p in mouth + [mouth[0]]], fill=INK, width=14, joint='curve')
        for x in (-0.12, -0.02, 0.09):
            poly(d, [(x, -0.29), (x + 0.07, -0.285), (x + 0.065, -0.34), (x + 0.005, -0.345)], (232, 226, 196, 255))
        poly(d, [(0.03, -0.47), (0.10, -0.465), (0.095, -0.42), (0.035, -0.425)], (232, 226, 196, 255))
    else:  # 'shut': mouth closed in a crooked line (calmer, creepier)
        line(d, [(-0.18, -0.33), (-0.05, -0.36), (0.06, -0.32), (0.18, -0.36)], 18)
    # a stitched scar on one side
    line(d, [(0.38, 0.40), (0.52, 0.30)], 10)
    for t in (0.25, 0.5, 0.75):
        x, z = 0.38 + 0.14 * t, 0.40 - 0.10 * t
        line(d, [(x - 0.03, z - 0.04), (x + 0.03, z + 0.04)], 8)
    return im


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for e in ('neutral', 'worried', 'scared', 'determined', 'relieved'):
        hero(e).save(os.path.join(OUT, 'hero_%s.png' % e))
    hero_fever_fix().save(os.path.join(OUT, 'hero_fever.png'))
    for e in ('hungry', 'shut'):
        zombie(e).save(os.path.join(OUT, 'zombie_%s.png' % e))
    for old in ('zombie_blank.png', 'zombie_turn.png'):
        p = os.path.join(OUT, old)
        if os.path.exists(p):
            os.remove(p)
    # contact sheet for a quick check
    names = ['hero_neutral', 'hero_determined', 'hero_worried', 'hero_scared', 'hero_relieved', 'hero_fever', 'zombie_hungry', 'zombie_shut']
    sheet = Image.new('RGBA', (8 * 256, 256), (255, 255, 255, 255))
    for i, n in enumerate(names):
        bg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        ImageDraw.Draw(bg).ellipse([0, 0, S, S], fill=(245, 243, 236, 255) if n.startswith('hero') else (110, 140, 92, 255))
        bg.alpha_composite(Image.open(os.path.join(OUT, n + '.png')))
        sheet.paste(bg.resize((256, 256)), (i * 256, 0))
    sheet.convert('RGB').save(os.path.join(os.path.dirname(OUT), 'renders', 'faces_sheet.jpg'), quality=88)
    print('faces written to', OUT)
