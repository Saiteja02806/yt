# Episode 8 v2 textures (22 Nov 2026): the drawings that WRITE THEMSELVES ON (hh_set.reveal_card) and the new inserts.
#   python hh_paint_v2.py [tex_dir]
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hh_paint_office import marker, INK, PAPER, F

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
CLEAR = (0, 0, 0, 0)
RED = (205, 25, 30)
HAND = lambda s: ImageFont.truetype("C:/Windows/Fonts/Inkfree.ttf", s)

def note_parts():
    """the club message split in two: the blank paper, and the handwriting alone (3 rows) for the write-on"""
    im = Image.new("RGBA", (1024, 720), (246, 240, 222, 255)); d = ImageDraw.Draw(im)
    for y in range(150, 700, 95):
        d.line([(40, y), (984, y)], fill=(170, 190, 220, 255), width=4)
    d.rectangle([4, 4, 1019, 715], outline=INK, width=14)
    im.save(os.path.join(OUT, "note_blank.png"))
    tx = Image.new("RGBA", (1024, 720), CLEAR); d = ImageDraw.Draw(tx)
    for k, line in enumerate(["R. M. Qualtrough", "25 Menlove Gdns East", "Tomorrow 7.30"]):
        d.text((70, 240 * k + 70), line, fill=(30, 40, 110, 255), font=HAND(86))
    tx.save(os.path.join(OUT, "note_text.png"))
    # where "East" sits (for the marker loop), in pixels of this 1024x720 sheet
    b = d.textbbox((70, 240 + 70), "25 Menlove Gdns ", font=HAND(86)); e = d.textbbox((b[2], 240 + 70), "East", font=HAND(86))
    return e

def loop(name, w, h, rx, ry, seed=3):
    im = Image.new("RGBA", (w, h), CLEAR)
    marker(im, (w // 2, h // 2), rx, ry, seed=seed)
    im.save(os.path.join(OUT, name))

def cross(name, w=600, h=600, seed=5):
    """two fast red marker strokes"""
    random.seed(seed)
    im = Image.new("RGBA", (w, h), CLEAR); d = ImageDraw.Draw(im)
    for (x0, y0, x1, y1) in [(60, 70, w - 50, h - 60), (w - 70, 60, 50, h - 70)]:
        n = 120
        for k in range(n):
            t = k / n; x = x0 + (x1 - x0) * t + 10 * math.sin(t * 7 + seed); y = y0 + (y1 - y0) * t
            r = 16 + 10 * math.sin(math.pi * t)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(*RED, 225))
    im.save(os.path.join(OUT, name))

def chalk():
    im = Image.new("RGBA", (1100, 600), CLEAR); d = ImageDraw.Draw(im)
    d.text((550, 300), "Qualtrough?", fill=(238, 238, 228, 255), font=HAND(170), anchor="mm")
    random.seed(2)
    px = im.load()                                    # chalk: knock out random specks so it looks dusty
    for _ in range(26000):
        x, y = random.randrange(1100), random.randrange(600)
        if px[x, y][3]: px[x, y] = (238, 238, 228, random.choice((0, 60, 140)))
    im.save(os.path.join(OUT, "chalk_q.png"))

def street_card():
    im = Image.new("RGBA", (760, 300), (30, 40, 70, 255)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 750, 290], outline=(240, 236, 220, 255), width=14)
    d.text((380, 110), "MENLOVE GDNS", fill=(240, 236, 220, 255), font=F("arialbd.ttf", 84), anchor="mm")
    d.text((380, 210), "EAST", fill=(240, 236, 220, 255), font=F("arialbd.ttf", 84), anchor="mm")
    im.save(os.path.join(OUT, "card_street.png"))

def watch_face():
    W = 800; im = Image.new("RGBA", (W, W), CLEAR); d = ImageDraw.Draw(im)
    d.ellipse([10, 10, W - 10, W - 10], fill=(250, 246, 232, 255), outline=INK, width=16)
    for k in range(12):
        a = math.radians(k * 30 - 60); r = 300
        d.text((W / 2 + r * math.cos(a), W / 2 + r * math.sin(a)), str(k + 1), fill=INK, font=F("georgiab.ttf", 70), anchor="mm")
    for k in range(60):
        a = math.radians(k * 6); r0 = 365 if k % 5 else 345
        d.line([(W / 2 + r0 * math.cos(a), W / 2 + r0 * math.sin(a)), (W / 2 + 380 * math.cos(a), W / 2 + 380 * math.sin(a))], fill=INK, width=6)
    im.save(os.path.join(OUT, "watch_face.png"))

def calendar(year, month):
    im = Image.new("RGBA", (700, 900), (250, 248, 240, 255)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 700, 230], fill=(190, 30, 35, 255))
    d.text((350, 115), month, fill=(255, 255, 255, 255), font=F("arialbd.ttf", 110), anchor="mm")
    d.text((350, 520), str(year), fill=INK, font=F("georgiab.ttf", 250), anchor="mm")
    for k in range(7):
        d.line([(60 + k * 97, 720), (60 + k * 97, 860)], fill=(190, 180, 160, 255), width=4)
    d.rectangle([4, 4, 696, 896], outline=INK, width=10)
    im.save(os.path.join(OUT, f"cal_{year}.png"))

def newspaper():
    im = Image.new("RGBA", (900, 1200), (238, 232, 214, 255)); d = ImageDraw.Draw(im)
    d.text((450, 95), "EVENING NEWS", fill=INK, font=F("georgiab.ttf", 100), anchor="mm"); d.line([(40, 170), (860, 170)], fill=INK, width=10)
    d.text((450, 300), "WALLACE", fill=INK, font=F("arialbd.ttf", 150), anchor="mm")
    d.text((450, 460), "FREED!", fill=(180, 20, 25, 255), font=F("arialbd.ttf", 170), anchor="mm")
    d.text((450, 590), "APPEAL COURT FIRST", fill=INK, font=F("arialbd.ttf", 64), anchor="mm")
    for col in (60, 470):
        for y in range(660, 1140, 36):
            d.line([(col, y), (col + 370, y)], fill=(120, 110, 100, 255), width=12)
    d.rectangle([4, 4, 895, 1195], outline=INK, width=14)
    im.save(os.path.join(OUT, "news_appeal.png"))

def stamp():
    im = Image.new("RGBA", (1000, 330), CLEAR); d = ImageDraw.Draw(im)
    d.rounded_rectangle([20, 20, 980, 310], 30, outline=(*RED, 235), width=34)
    d.text((500, 170), "UNSOLVED", fill=(*RED, 235), font=F("arialbd.ttf", 190), anchor="mm")
    random.seed(8); px = im.load()                    # rubber-stamp gaps
    for _ in range(40000):
        x, y = random.randrange(1000), random.randrange(330)
        if px[x, y][3] and random.random() < 0.5: px[x, y] = (*RED, 90)
    im.save(os.path.join(OUT, "stamp_unsolved.png"))
    lb = Image.new("RGBA", (900, 360), (236, 226, 196, 255)); d = ImageDraw.Draw(lb)
    d.rectangle([8, 8, 892, 352], outline=INK, width=12)
    d.text((450, 110), "LIVERPOOL CITY POLICE", fill=INK, font=F("arialbd.ttf", 56), anchor="mm")
    d.text((450, 220), "WALLACE  1931", fill=INK, font=F("georgiab.ttf", 110), anchor="mm")
    lb.save(os.path.join(OUT, "file_label.png"))

def wallace_card():
    from hh_paint_office import card
    card("wallace", "portrait_wallace.png", "W. H. WALLACE")

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    e = note_parts(); print("EAST box", e)
    loop("loop_east.png", 700, 380, 300, 140, seed=7)
    for k in range(3): cross(f"cross{k}.png", seed=5 + k)
    chalk(); street_card(); watch_face(); newspaper(); stamp()
    for y, m in ((1931, "JANUARY"), (1932, "JUNE"), (1933, "FEBRUARY")): calendar(y, m)
    if os.path.exists(os.path.join(OUT, "portrait_wallace.png")): wallace_card()
    print("painted v2", OUT)
