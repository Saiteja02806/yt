# Paints the police-office textures for Episode 8 set E (ink-drawn, like the cast):
#  - a schematic wall map of Anfield, Liverpool (a drawing, not a real map: street grid, park, labels)
#  - witness cards: the people Wallace asked, each with a drawn face and a label (later circled in red)
#  - a "400 YARDS" tag for the string between the two pins
# Run: python hh_paint_office.py [tex_dir]
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
INK = (40, 26, 26, 255)
PAPER = (236, 224, 192, 255)
F = lambda n, s: ImageFont.truetype("C:/Windows/Fonts/" + n, s)

def the_map():
    W, H = 2400, 1700
    im = Image.new("RGBA", (W, H), PAPER); d = ImageDraw.Draw(im)
    random.seed(4)
    for y in range(120, H, 110):                                  # side streets: rows of terraces (drawn first)
        d.line([(60, y + random.randint(-10, 10)), (W - 60, y + random.randint(-10, 10))], fill=(170, 150, 120, 255), width=6)
    for x in range(140, W, 150):
        d.line([(x + random.randint(-10, 10), 60), (x + random.randint(-10, 10), H - 60)], fill=(170, 150, 120, 255), width=6)
    d.rounded_rectangle([1500, 180, 2150, 760], 60, fill=(150, 185, 120, 255), outline=INK, width=8)
    d.text((1825, 470), "PARK", fill=INK, font=F("georgiab.ttf", 64), anchor="mm")
    d.rounded_rectangle([200, 1150, 800, 1580], 40, fill=(185, 195, 160, 255), outline=INK, width=8)
    d.text((500, 1365), "CEMETERY", fill=INK, font=F("georgiab.ttf", 56), anchor="mm")
    d.line([(60, 900), (W - 60, 820)], fill=INK, width=26); d.line([(60, 900), (W - 60, 820)], fill=(240, 205, 120, 255), width=14)
    d.line([(1150, 160), (1050, H - 60)], fill=INK, width=26); d.line([(1150, 160), (1050, H - 60)], fill=(240, 205, 120, 255), width=14)
    d.line([(120, 590), (980, 590)], fill=INK, width=12)
    def tag_(xy, text, size):
        f = F("arialbd.ttf", size); b = d.textbbox(xy, text, font=f, anchor="mm")
        d.rectangle([b[0] - 12, b[1] - 8, b[2] + 12, b[3] + 8], fill=PAPER); d.text(xy, text, fill=INK, font=f, anchor="mm")
    tag_((400, 960), "BRECK ROAD", 46)
    tag_((1300, 330), "BELMONT RD", 40)
    tag_((480, 530), "WOLVERTON ST", 42)
    d.text((W // 2, 70), "ANFIELD  -  LIVERPOOL", fill=INK, font=F("georgiab.ttf", 80), anchor="mm")
    d.rectangle([12, 12, W - 12, H - 12], outline=INK, width=24)
    # a compass rose
    cx, cy = W - 220, H - 230
    d.polygon([(cx, cy - 120), (cx + 30, cy), (cx, cy + 120), (cx - 30, cy)], fill=INK)
    d.text((cx, cy - 165), "N", fill=INK, font=F("georgiab.ttf", 60), anchor="mm")
    im.save(os.path.join(OUT, "office_map.png"))

def card(name, portrait, label):
    """a witness card: the person's real rendered portrait in a photo box, the label, the red marker loop"""
    W, H = 600, 760
    im = Image.new("RGBA", (W, H), (246, 240, 222, 255)); d = ImageDraw.Draw(im)
    d.rectangle([8, 8, W - 8, H - 8], outline=INK, width=12)
    d.rectangle([70, 50, 530, 480], fill=(205, 198, 178, 255), outline=INK, width=8)
    pt = Image.open(os.path.join(OUT, portrait)).resize((460, 460)).crop((0, 0, 460, 430))
    im.alpha_composite(pt, (70, 50))
    d.rectangle([70, 50, 530, 480], outline=INK, width=8)
    d.text((W // 2, 560), label, fill=INK, font=F("arialbd.ttf", 64), anchor="mm")
    for y in (640, 690):
        d.line([(70, y), (W - 70, y)], fill=(150, 140, 120, 255), width=6)
    marker(im, (300, 275), 255, 250, seed=len(name))          # round the face only, clear of the label
    im.save(os.path.join(OUT, f"card_{name}.png"))

def marker(im, c, rx, ry, seed=1, col=(205, 25, 30)):
    """a hand-drawn red marker loop: one fast stroke that wobbles, starts at the top right, goes round a bit more than
    once so the ends overlap, thick in the middle of the stroke, slightly see-through like real marker ink"""
    random.seed(seed)
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    a0 = math.radians(-60); turns = 1.12; n = 260
    wob = [random.uniform(-1, 1) for _ in range(6)]
    for k in range(n):
        t = k / n; a = a0 + t * turns * 2 * math.pi
        r = 1 + 0.05 * math.sin(3 * a + wob[0]) + 0.03 * math.sin(5 * a + wob[1]) + 0.04 * t     # loose, drifting outward
        x = c[0] + rx * r * math.cos(a) + 8 * wob[2] * math.sin(2 * a)
        y = c[1] + ry * r * math.sin(a) * (1 + 0.04 * wob[3])
        w = 10 + 9 * math.sin(math.pi * min(1, t * 1.15)) ** 0.6
        d.ellipse([x - w, y - w, x + w, y + w], fill=(*col, 215))
    im.alpha_composite(lay)

def tag():
    im = Image.new("RGBA", (700, 260), (250, 246, 230, 255)); d = ImageDraw.Draw(im)
    d.rectangle([8, 8, 692, 252], outline=INK, width=12)
    d.text((350, 130), "400 YARDS", fill=(170, 20, 20, 255), font=F("arialbd.ttf", 110), anchor="mm")
    im.save(os.path.join(OUT, "tag_400.png"))

if __name__ == "__main__":
    the_map()
    card("constable", "portrait_constable.png", "CONSTABLE")
    card("shopkeeper", "portrait_shopkeeper.png", "SHOPKEEPER")
    card("stranger", "portrait_passerby.png", "PASSER-BY")
    tag()
    print("painted office textures")
