from pathlib import Path
from math import cos, sin, tau
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parent
W, H = 900, 1260
paper = (235, 222, 196)
img = Image.new('RGB', (W, H), paper)
d = ImageDraw.Draw(img)
left, top, right, bottom = 83, 58, 873, H - 58
d.rounded_rectangle((left, top, right, bottom), 32, fill='#33234c', outline='#9d786e', width=4)
d.rounded_rectangle((left+15, top+15, right-15, bottom-15), 23, fill='#50336f', outline='#e5be91', width=3)
d.rounded_rectangle((left+36, top+36, right-36, bottom-36), 15, fill='#3e295d', outline='#9673a8', width=4)

def flower(x, y, r, ink, petals=4, width=2):
    points = []
    for p in range(145):
        a = p*tau/144
        rr = r*(.68+.32*cos(a*petals))
        points.append((x+cos(a)*rr,y+sin(a)*rr))
    d.line(points, fill=ink, width=width)

for j, y in enumerate(range(135, 1140, 45)):
    for x in range(151+(j%2)*22, 824, 45):
        flower(x, y, 12, '#a587af')
        d.ellipse((x-2,y-2,x+2,y+2), fill='#dfba8a')

cx = (left+right)//2
for cy in [408, 852]:
    d.ellipse((cx-116,cy-116,cx+116,cy+116), fill='#4a3069', outline='#d8ab84', width=4)
    d.ellipse((cx-103,cy-103,cx+103,cy+103), outline='#957ab0', width=3)
    for a in range(32):
        angle = a*tau/32
        x,y = cx+cos(angle)*91,cy+sin(angle)*91
        d.ellipse((x-2.2,y-2.2,x+2.2,y+2.2), fill='#d8ab84')
    flower(cx,cy,78,'#f2d3a2',petals=8,width=4)
    flower(cx,cy,54,'#b19ac3',petals=4,width=3)
    d.ellipse((cx-9,cy-9,cx+9,cy+9),fill='#ead099')

for x in [left+72,right-72]:
    for y in [top+75,bottom-75]:
        flower(x,y,30,'#e1b793',petals=8,width=3)

rng = np.random.default_rng(77)
px = np.asarray(img).astype(np.float32)
px += rng.normal(0, 1.9, px.shape[:2])[:, :, None]
Image.fromarray(np.uint8(np.clip(px,0,255))).save(ROOT/'card.png')
