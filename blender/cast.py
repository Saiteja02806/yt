# Hidden Hands base cast (v1, 14 Nov 2026). Ricks-style flat drawn characters: white head with a thick
# ink line, bean body, stick legs, ball hands. Each character has its OWN head shape, hair, hat, face mark
# and colours, and shares one expression set. Drawn in code with Pillow; output is a transparent PNG that
# Blender places as a card in the 3D world.
# Usage: python cast.py            -> writes cast/<name>_<expr>.png and cast/sheet.png
import math, os
from PIL import Image, ImageDraw

S = 3  # supersampling
W, H = 640, 1100
INK = (22, 16, 12, 255)
SKIN = (255, 250, 240, 255)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast')

CAST = {
    # the clever hero: striped cap, red neckerchief, sleepy confident eyes
    'ace': dict(head=(150, 150), body=(42, 150, 140), cap='striped', hair=(96, 58, 36), eyes='lid', mark=None, extra='kerchief'),
    # the boss: wide head, bowler, thick moustache, heavy brows, mustard vest
    'boss': dict(head=(175, 150), body=(205, 160, 40), cap='bowler', hair=(40, 34, 30), eyes='dot', mark='moustache', extra='vest', brow=1.5),
    # the rich man: tall head, white top hat, curled moustache, monocle, white suit with a red flower
    'baron': dict(head=(140, 172), body=(240, 236, 226), cap='tophat', hair=(60, 50, 44), eyes='dot', mark='curl', extra='suit', monocle=True),
    # the expert: small head, round glasses, purple coat
    'expert': dict(head=(135, 138), body=(110, 60, 130), cap='smallbowler', hair=(70, 60, 56), eyes='glasses', mark=None, extra='coat'),
    # the guard: squarer head, peaked cap with badge, navy uniform, stubble
    'guard': dict(head=(160, 150), body=(40, 62, 120), cap='peaked', hair=(30, 28, 26), eyes='dot', mark='stubble', extra='uniform', square=True),
    # Rosa: auburn bun, lashes, earrings, green dress
    'rosa': dict(head=(148, 152), body=(40, 140, 110), cap=None, hair=(150, 70, 40), eyes='lash', mark='lips', extra='dress', bun=True),
    # old Tom: bald, white beard, straw hat, brown overalls
    'tom': dict(head=(155, 150), body=(140, 95, 55), cap='straw', hair=(235, 232, 225), eyes='dot', mark='beard', extra='overalls'),
    # the rookie: big eyes, freckles, orange beanie, hoodie
    'rookie': dict(head=(150, 146), body=(230, 120, 40), cap='beanie', hair=(200, 150, 60), eyes='big', mark='freckles', extra='hoodie'),
}
EXPRS = ['neutral', 'smug', 'shock', 'rage', 'grin', 'worried']


def P(*v):
    return [x * S for x in v]


def draw_char(name, expr='neutral', arms='down'):
    c = CAST[name]
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = W // 2
    hw, hh = c['head']
    head_cy = 300
    body_top = head_cy + hh - 28
    body_h = 300
    body_w = 150
    hip = body_top + body_h
    LW = 9 * S

    def ell(x0, y0, x1, y1, fill, width=LW, outline=INK):
        d.ellipse(P(x0, y0, x1, y1), fill=fill, outline=outline, width=width)

    def line(pts, width=LW, fill=INK):
        d.line([p * S for p in pts], fill=fill, width=width, joint='curve')
        for i in range(0, len(pts), 2):
            r = width / 2
            d.ellipse([pts[i] * S - r, pts[i + 1] * S - r, pts[i] * S + r, pts[i + 1] * S + r], fill=fill)

    # legs and shoes
    for s in (-1, 1):
        line([cx + s * 42, hip - 30, cx + s * 46, 1010], width=13 * S)
        ell(cx + s * 46 - 34 + s * 14, 996, cx + s * 46 + 34 + s * 14, 1036, INK, width=1)
    # body (bean: narrower shoulders, round bottom)
    bc = c['body'] + (255,)
    d.rounded_rectangle(P(cx - body_w, body_top, cx + body_w, hip), radius=120 * S, fill=bc, outline=INK, width=LW)
    ex = c['extra']
    dark = tuple(int(v * 0.7) for v in c['body']) + (255,)
    if ex == 'kerchief':
        d.polygon(P(cx - 70, body_top + 40, cx + 70, body_top + 40, cx, body_top + 130), fill=(200, 50, 45, 255), outline=INK)
        for y in (150, 200, 250):
            ell(cx - 9, body_top + y, cx + 9, body_top + y + 18, INK, width=1)
    elif ex == 'vest':
        d.polygon(P(cx - 60, body_top + 30, cx, body_top + 150, cx + 60, body_top + 30), fill=(250, 246, 236, 255), outline=INK)
        d.polygon(P(cx - 14, body_top + 60, cx + 14, body_top + 60, cx + 20, body_top + 170, cx, body_top + 195, cx - 20, body_top + 170), fill=(40, 34, 30, 255))
        line([cx - 100, body_top + 210, cx - 40, body_top + 222], width=5 * S)  # watch chain
    elif ex == 'suit':
        d.polygon(P(cx - 55, body_top + 30, cx, body_top + 130, cx + 55, body_top + 30), fill=(250, 250, 250, 255), outline=INK)
        for y in (150, 200, 250):
            ell(cx - 10, body_top + y, cx + 10, body_top + y + 20, (60, 50, 44, 255), width=1)
        ell(cx + 62, body_top + 78, cx + 100, body_top + 116, (210, 40, 50, 255), width=5 * S)  # red flower
    elif ex == 'coat':
        line([cx, body_top + 40, cx, hip - 20], width=6 * S)
        for y in (110, 170, 230):
            ell(cx + 16, body_top + y, cx + 34, body_top + y + 18, (235, 200, 80, 255), width=3 * S)
    elif ex == 'uniform':
        line([cx, body_top + 40, cx, hip - 20], width=5 * S)
        d.regular_polygon((cx * S - 78 * S, (body_top + 110) * S, 30 * S), 5, fill=(235, 190, 60, 255), outline=INK)
        d.rectangle(P(cx - body_w + 6, hip - 110, cx + body_w - 6, hip - 84), fill=INK)
        d.rectangle(P(cx - 20, hip - 116, cx + 20, hip - 78), fill=(235, 190, 60, 255), outline=INK, width=4 * S)
    elif ex == 'dress':
        d.polygon(P(cx - 50, body_top + 30, cx, body_top + 90, cx + 50, body_top + 30), fill=SKIN, outline=INK)
        for i in range(-2, 3):
            ell(cx + i * 46 - 9, hip - 70, cx + i * 46 + 9, hip - 52, (250, 246, 236, 255), width=1, outline=None)
        d.rectangle(P(cx - body_w + 8, body_top + 170, cx + body_w - 8, body_top + 190), fill=dark)
    elif ex == 'overalls':
        d.rectangle(P(cx - 80, body_top + 110, cx + 80, hip - 60), fill=(70, 90, 130, 255), outline=INK, width=6 * S)
        for s in (-1, 1):
            line([cx + s * 70, body_top + 112, cx + s * 96, body_top + 40], width=14 * S, fill=(70, 90, 130, 255))
            ell(cx + s * 70 - 10, body_top + 118, cx + s * 70 + 10, body_top + 138, (235, 190, 60, 255), width=3 * S)
    elif ex == 'hoodie':
        d.rounded_rectangle(P(cx - 60, body_top + 160, cx + 60, body_top + 230), radius=20 * S, fill=dark, outline=INK, width=5 * S)
        for s in (-1, 1):
            line([cx + s * 22, body_top + 40, cx + s * 26, body_top + 120], width=5 * S, fill=(250, 246, 236, 255))
    # arms with ball hands
    poses = {'down': [(-1, 150, 250), (1, 150, 250)], 'up': [(-1, 215, -150), (1, 215, -150)], 'hips': [(-1, 100, 190), (1, 100, 190)], 'point': [(-1, 150, 250), (1, 260, 30)]}
    for s, dx, dy in poses[arms]:
        sx, sy = cx + s * (body_w - 22), body_top + 95
        hx, hy = cx + s * (body_w + dx - 90), sy + dy
        mx, my = (sx + hx) / 2 + s * 40, (sy + hy) / 2 + (20 if dy > 0 else -10)
        line([sx, sy, mx, my, hx, hy], width=44 * S)
        line([sx, sy, mx, my, hx, hy], width=28 * S, fill=bc)
        ell(hx - 30, hy - 30, hx + 30, hy + 30, SKIN)
    # hair behind the head
    hc = c['hair'] + (255,)
    if c.get('bun'):
        ell(cx - 60, head_cy - hh - 95, cx + 60, head_cy - hh + 15, hc)
        ell(cx - hw - 8, head_cy - hh - 10, cx + hw + 8, head_cy + hh * 0.5, hc)
    elif c['cap'] in ('striped', 'bowler', 'smallbowler', 'peaked', 'beanie', 'tophat'):
        ell(cx - hw - 6, head_cy - hh * 0.4, cx + hw + 6, head_cy + hh * 0.75, hc)
    # head
    face = (190, 110, 200, 255) if expr == 'rage' else SKIN
    if c.get('square'):
        d.rounded_rectangle(P(cx - hw, head_cy - hh, cx + hw, head_cy + hh), radius=95 * S, fill=face, outline=INK, width=LW + 2 * S)
    else:
        ell(cx - hw, head_cy - hh, cx + hw, head_cy + hh, face, width=LW + 2 * S)
    if c.get('bun'):  # fringe
        d.chord(P(cx - hw + 4, head_cy - hh + 4, cx + hw - 4, head_cy + hh * 0.2), 180, 360, fill=hc)
    if c['mark'] == 'beard':
        d.chord(P(cx - hw + 10, head_cy - 40, cx + hw - 10, head_cy + hh + 60), 0, 180, fill=hc, outline=INK, width=6 * S)
    if c['mark'] == 'stubble':
        for i in range(60):
            a = math.pi * (0.1 + 0.8 * ((i * 37) % 60) / 60)
            rr = 0.72 + ((i * 53) % 25) / 100
            x, y = cx + math.cos(a) * hw * rr, head_cy + 20 + math.sin(a) * hh * rr * 0.8
            d.ellipse(P(x - 3, y - 3, x + 3, y + 3), fill=(90, 80, 75, 255))
    # ---- face ----
    eye_y = head_cy + 6
    gap = hw * 0.36
    bw = c.get('brow', 1.0)
    et = c['eyes']
    for s in (-1, 1):
        x = cx + s * gap
        # eyes
        if expr == 'shock':
            ell(x - 34, eye_y - 38, x + 34, eye_y + 30, (255, 255, 255, 255), width=6 * S)
            ell(x - 8, eye_y - 12, x + 8, eye_y + 4, INK, width=1)
        elif expr == 'grin':
            d.arc(P(x - 26, eye_y - 22, x + 26, eye_y + 26), 200, 340, fill=INK, width=9 * S)
        elif expr == 'rage':
            ell(x - 24, eye_y - 14, x + 24, eye_y + 26, (255, 255, 255, 255), width=6 * S)
            ell(x - 7, eye_y, x + 7, eye_y + 14, INK, width=1)
        else:
            r = 30 if et == 'big' else 19
            ell(x - r * 0.8, eye_y - r, x + r * 0.8, eye_y + r, INK, width=1)
            if et == 'big':
                ell(x - 4, eye_y - 18, x + 10, eye_y - 4, (255, 255, 255, 255), width=1, outline=None)
            if et == 'lid' or expr == 'smug':
                d.rectangle(P(x - 30, eye_y - r - 4, x + 30, eye_y - r * 0.2), fill=face)
                line([x - 26, eye_y - r * 0.2, x + 26, eye_y - r * 0.2], width=7 * S)
            if et == 'lash':
                for k in (-1, 0, 1):
                    line([x + s * 14 + k * 5, eye_y - 16, x + s * 22 + k * 8, eye_y - 30], width=4 * S)
        if et == 'glasses':
            ell(x - 40, eye_y - 40, x + 40, eye_y + 40, None, width=7 * S)
        # brows
        by = eye_y - 58
        tilt = {'neutral': 0, 'smug': -8 if s > 0 else 6, 'shock': -22, 'rage': 26, 'grin': -10, 'worried': -18}[expr]
        inner, outer = (by + tilt, by - tilt * 0.4) if expr in ('rage',) else (by - tilt * 0.2 if expr != 'worried' else by + tilt, by + (tilt if expr != 'worried' else -tilt * 0.3))
        if expr == 'worried':
            inner, outer = by - 16, by + 8
        if expr == 'shock':
            inner = outer = by - 26
        line([x - s * 26, inner, x + s * 30, outer], width=int(11 * S * bw))
    if et == 'glasses':
        line([cx - gap + 40, eye_y, cx + gap - 40, eye_y], width=6 * S)
    if c.get('monocle'):
        ell(cx + gap - 38, eye_y - 38, cx + gap + 38, eye_y + 38, None, width=7 * S, outline=(200, 160, 50, 255))
        line([cx + gap + 30, eye_y + 28, cx + gap + 44, eye_y + 150], width=3 * S, fill=(200, 160, 50, 255))
    # cheeks
    if expr != 'rage':
        for s in (-1, 1):
            d.ellipse(P(cx + s * hw * 0.62 - 20, eye_y + 30, cx + s * hw * 0.62 + 20, eye_y + 54), fill=(255, 170, 160, 150))
    # mouth
    my = head_cy + hh * 0.52
    if expr == 'neutral':
        line([cx - 22, my, cx + 22, my], width=7 * S)
    elif expr == 'smug':
        d.arc(P(cx - 30, my - 26, cx + 40, my + 12), 20, 150, fill=INK, width=8 * S)
    elif expr == 'shock':
        ell(cx - 18, my - 14, cx + 18, my + 30, (60, 20, 20, 255), width=6 * S)
    elif expr == 'rage':
        d.rounded_rectangle(P(cx - 48, my - 14, cx + 48, my + 22), radius=10 * S, fill=(255, 255, 255, 255), outline=INK, width=6 * S)
        for k in (-24, 0, 24):
            line([cx + k, my - 12, cx + k, my + 20], width=4 * S)
        line([cx - 46, my + 4, cx + 46, my + 4], width=4 * S)
    elif expr == 'grin':
        d.chord(P(cx - 50, my - 46, cx + 50, my + 34), 0, 180, fill=(255, 255, 255, 255), outline=INK, width=7 * S)
    elif expr == 'worried':
        line([cx - 26, my + 6, cx - 9, my - 6, cx + 9, my + 6, cx + 26, my - 4], width=7 * S)
    # marks over the mouth
    mk = c['mark']
    if mk == 'moustache':
        d.chord(P(cx - 70, my - 62, cx + 70, my + 2), 180, 360, fill=hc, outline=INK, width=5 * S)
    elif mk == 'curl':
        # handlebar moustache: two thick strokes that turn up at the ends
        for sgn in (-1, 1):
            line([cx + sgn * 6, my - 30, cx + sgn * 46, my - 24, cx + sgn * 78, my - 50], width=15 * S, fill=hc)
    elif mk == 'lips':
        ell(cx - 16, my - 8, cx + 16, my + 10, (210, 60, 70, 255), width=3 * S)
    elif mk == 'freckles':
        for s in (-1, 1):
            for k, (fx, fy) in enumerate(((0, 0), (14, 8), (-12, 10))):
                x, y = cx + s * hw * 0.5 + fx, eye_y + 36 + fy
                d.ellipse(P(x - 4, y - 4, x + 4, y + 4), fill=(190, 120, 70, 255))
    # extras for strong feelings
    if expr in ('shock', 'worried'):
        for (sx, sy) in ((cx + hw * 0.78, head_cy - hh * 0.55), (cx - hw * 0.86, head_cy - hh * 0.2)) if expr == 'shock' else ((cx + hw * 0.78, head_cy - hh * 0.55),):
            d.polygon(P(sx, sy - 30, sx + 15, sy, sx, sy + 14, sx - 15, sy), fill=(140, 205, 245, 255), outline=INK)
    if expr == 'rage':
        for s in (-1, 1):
            for k in range(3):
                ell(cx + s * (hw + 26 + k * 14) - 22, head_cy - hh - 20 - k * 34, cx + s * (hw + 26 + k * 14) + 22, head_cy - hh + 22 - k * 34, (245, 245, 245, 255), width=5 * S)
    # hats (drawn last, over the head)
    top = head_cy - hh
    cap = c['cap']
    if cap == 'striped':
        d.chord(P(cx - hw - 14, top - 62, cx + hw + 14, top + 150), 180, 360, fill=(235, 240, 250, 255), outline=INK, width=LW)
        for k in range(-3, 4):
            line([cx + k * 44, top - 46 + abs(k) * 12, cx + k * 44, top + 40], width=13 * S, fill=(60, 90, 160, 255))
        d.arc(P(cx - hw - 14, top - 62, cx + hw + 14, top + 150), 180, 360, fill=INK, width=LW)
        d.rounded_rectangle(P(cx - hw - 34, top + 30, cx + hw * 0.4, top + 56), radius=12 * S, fill=(60, 90, 160, 255), outline=INK, width=6 * S)
    elif cap in ('bowler', 'smallbowler'):
        k = 1.0 if cap == 'bowler' else 0.72
        col = (40, 36, 34, 255) if cap == 'bowler' else (70, 62, 60, 255)
        d.chord(P(cx - hw * k, top - 96 * k, cx + hw * k, top + 110 * k), 180, 360, fill=col, outline=INK, width=LW)
        d.rounded_rectangle(P(cx - hw * k - 40, top + 2, cx + hw * k + 40, top + 30), radius=14 * S, fill=col, outline=INK, width=6 * S)
        d.rectangle(P(cx - hw * k + 8, top - 14, cx + hw * k - 8, top + 2), fill=(170, 60, 50, 255))
    elif cap == 'tophat':
        d.rectangle(P(cx - 92, top - 190, cx + 92, top + 14), fill=(250, 250, 248, 255), outline=INK, width=LW)
        d.rectangle(P(cx - 88, top - 40, cx + 88, top - 6), fill=(60, 60, 70, 255))
        d.rounded_rectangle(P(cx - 150, top + 2, cx + 150, top + 30), radius=14 * S, fill=(250, 250, 248, 255), outline=INK, width=6 * S)
    elif cap == 'peaked':
        d.chord(P(cx - hw - 6, top - 70, cx + hw + 6, top + 120), 180, 360, fill=(30, 44, 86, 255), outline=INK, width=LW)
        d.rounded_rectangle(P(cx - hw + 6, top + 18, cx + hw + 44, top + 44), radius=12 * S, fill=(20, 20, 26, 255), outline=INK, width=6 * S)
        ell(cx - 22, top - 44, cx + 22, top, (235, 190, 60, 255), width=5 * S)
    elif cap == 'straw':
        d.chord(P(cx - hw * 0.8, top - 80, cx + hw * 0.8, top + 110), 180, 360, fill=(230, 195, 110, 255), outline=INK, width=LW)
        d.ellipse(P(cx - hw - 80, top - 6, cx + hw + 80, top + 44), fill=(230, 195, 110, 255), outline=INK, width=7 * S)
        d.rectangle(P(cx - hw * 0.76, top - 4, cx + hw * 0.76, top + 14), fill=(170, 60, 50, 255))
    elif cap == 'beanie':
        d.chord(P(cx - hw - 4, top - 60, cx + hw + 4, top + 160), 180, 360, fill=(235, 120, 40, 255), outline=INK, width=LW)
        d.rounded_rectangle(P(cx - hw - 10, top + 28, cx + hw + 10, top + 66), radius=16 * S, fill=(250, 170, 80, 255), outline=INK, width=6 * S)
        ell(cx - 26, top - 96, cx + 26, top - 44, (250, 246, 236, 255), width=6 * S)
    return im.resize((W, H), Image.LANCZOS)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    names = list(CAST)
    sheet = Image.new('RGBA', (W * 8 // 2, H // 2 * 2 + 40), (233, 217, 190, 255))
    for i, n in enumerate(names):
        for e in EXPRS:
            draw_char(n, e, 'down').save(os.path.join(OUT, f'{n}_{e}.png'))
        im = draw_char(n, 'neutral', 'hips' if i % 3 == 1 else 'down').resize((W // 2, H // 2), Image.LANCZOS)
        sheet.alpha_composite(im, (i * W // 2, 0))
    for i, e in enumerate(EXPRS):
        who = ['ace', 'boss', 'baron', 'guard', 'rosa', 'rookie'][i]
        im = draw_char(who, e, 'up' if e in ('shock', 'grin') else 'point' if e == 'rage' else 'down').resize((W // 2, H // 2), Image.LANCZOS)
        sheet.alpha_composite(im, (i * W // 2 + W // 2, H // 2 + 40))
    sheet.convert('RGB').save(os.path.join(OUT, 'sheet.jpg'), quality=90)
    print('ok', len(names), 'characters x', len(EXPRS), 'expressions')
