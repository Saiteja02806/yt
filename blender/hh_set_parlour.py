# Episode 8, set D2: the front parlour of 29 Wolverton Street, the night of 20 January 1931, Ricks LOOK B.
# Fact: Wallace came home, found the parlour dark, struck a match and found Julia lying on the hearth rug.
# NON-GRAPHIC (user, 22 Nov 2026: "we also need to show she was dead"): she lies still, face down, face away from the
# camera. No blood, no wound, no weapon. The match light and Wallace's frozen face carry the moment.
#   blender -b --factory-startup --python hh_set_parlour.py -- OUT.png VIEW [samples]    VIEW: enter | reveal | face
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//parlour.png"
VIEW = argv[1] if len(argv) > 1 else "reveal"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
random.seed(4)

WALLP = H.flat("pwall", (0.36, 0.42, 0.30))           # green Victorian wallpaper
STRIPE = H.flat("pstripe", (0.28, 0.33, 0.22))
DADO = H.flat("pdado", (0.30, 0.15, 0.07))
FLOOR = H.flat("pfloor", (0.30, 0.17, 0.08))
CREAM = H.flat("pcream", (0.88, 0.83, 0.70))
DARK = H.flat("pdark", (0.05, 0.04, 0.04))
BRASS = H.flat("pbrass", (0.92, 0.70, 0.28), 0.3, 0.5)

# room: x -2.2..2.2, y 0 (front wall, the street window) .. 4.0 (fireplace wall); door from the hall at x = 1.6 on the front wall
W, D, HT = 4.4, 4.0, 2.8
H.box((0, D / 2, -0.02), (W, D, 0.04), FLOOR, bevel=0, name="floor")
for k in range(-10, 11):                                                               # floorboards
    H.box((k * 0.22, D / 2, 0.002), (0.012, D - 0.02, 0.004), H.flat("board", (0.18, 0.09, 0.04)), bevel=0)
H.box((0, D + 0.05, HT / 2), (W, 0.1, HT), WALLP, bevel=0, name="backwall")
H.box((-W / 2 - 0.05, D / 2, HT / 2), (0.1, D, HT), WALLP, bevel=0, name="leftwall")
H.box((W / 2 + 0.05, D / 2, HT / 2), (0.1, D, HT), WALLP, bevel=0, name="rightwall")
H.box((0, D / 2, HT + 0.03), (W, D, 0.06), CREAM, bevel=0)
# front wall with the hall doorway (x 1.15..1.95) - built as pieces that do not overlap (no coplanar seams)
H.box((-0.4, -0.05, HT / 2), (3.6, 0.1, HT), WALLP, bevel=0)
H.box((2.075, -0.05, HT / 2), (0.25, 0.1, HT), WALLP, bevel=0)
H.box((1.55, -0.05, 2.45), (0.8, 0.1, 0.7), WALLP, bevel=0)
for x in (1.12, 1.98):
    H.box((x, -0.02, 1.05), (0.06, 0.14, 2.1), CREAM, bevel=0.01)
H.box((1.55, -0.02, 2.13), (0.92, 0.14, 0.06), CREAM, bevel=0.01)
hall = H.box((1.55, -0.6, 1.2), (0.8, 0.05, 2.4), H.emit("hallglow", (0.25, 0.32, 0.55), 0.5), bevel=0)   # faint moonlit hall
# wallpaper stripes and dado rail on the back and left walls (standing 0.01 off the wall, not flush)
for k in range(-9, 10):
    H.box((k * 0.24, D - 0.012, 1.85), (0.05, 0.01, 1.8), STRIPE, bevel=0)
for k in range(8):
    H.box((-W / 2 + 0.012, 0.3 + k * 0.48, 1.85), (0.01, 0.05, 1.8), STRIPE, bevel=0)
H.box((0, D - 0.02, 0.9), (W, 0.03, 0.06), DADO, bevel=0)
H.box((-W / 2 + 0.02, D / 2, 0.9), (0.03, D, 0.06), DADO, bevel=0)
H.box((0, D - 0.03, 0.09), (W, 0.05, 0.18), DADO, bevel=0)
# fireplace: black iron grate (cold), a stone surround, the mantel with a clock, candlesticks and a mirror above
H.box((0, D - 0.15, 0.6), (1.4, 0.3, 1.2), H.flat("surround", (0.62, 0.56, 0.48)), bevel=0.02)
H.box((0, D - 0.29, 0.45), (0.7, 0.05, 0.75), DARK, bevel=0.01, name="grate")
for k in range(5):
    H.cyl((-0.25 + k * 0.125, D - 0.33, 0.35), 0.012, 0.5, H.flat("iron", (0.1, 0.1, 0.11), 0.5), v=8)
H.box((0, D - 0.2, 1.24), (1.7, 0.42, 0.08), DADO, bevel=0.02, name="mantel")
H.box((0, D - 0.12, 1.29), (0.32, 0.16, 0.36), H.flat("clockcase", (0.25, 0.12, 0.05)), bevel=0.03)
H.cyl((0, D - 0.21, 1.48), 0.11, 0.02, CREAM, rot=(math.radians(90), 0, 0), v=32)
for sx in (-1, 1):
    H.cyl((sx * 0.6, D - 0.18, 1.4), 0.03, 0.26, BRASS, v=12)
    H.cyl((sx * 0.6, D - 0.18, 1.58), 0.012, 0.12, CREAM, v=8)
H.box((0, D - 0.02, 1.95), (0.9, 0.03, 0.8), H.flat("mirrorframe", (0.65, 0.50, 0.20)), bevel=0.01)
H.box((0, D - 0.04, 1.95), (0.76, 0.01, 0.66), H.flat("mirror", (0.20, 0.24, 0.30), 0.1, 0.9), bevel=0)
# the hearth rug: patterned, in front of the fire
H.box((0, D - 1.05, 0.006), (1.8, 1.1, 0.012), H.flat("rug", (0.55, 0.12, 0.10)), bevel=0, name="rug")
H.box((0, D - 1.05, 0.013), (1.5, 0.82, 0.004), H.flat("rugin", (0.80, 0.60, 0.25)), bevel=0)
H.box((0, D - 1.05, 0.016), (1.3, 0.64, 0.004), H.flat("rugcore", (0.55, 0.12, 0.10)), bevel=0)
# armchair (right of the fire) and a second chair, the piano against the left wall, a small table with a lamp
def chair(x, y, rot, col):
    m = H.flat("chair%d" % int(x * 10), col)
    root = bpy.data.objects.new("chair", None); link(root)
    for p in (H.box((0, 0, 0.32), (0.7, 0.65, 0.22), m, bevel=0.06), H.box((0, 0.28, 0.75), (0.7, 0.14, 0.75), m, bevel=0.06),
              H.box((-0.33, 0, 0.5), (0.12, 0.62, 0.32), m, bevel=0.05), H.box((0.33, 0, 0.5), (0.12, 0.62, 0.32), m, bevel=0.05)):
        p.parent = root
    root.location = (x, y, 0); root.rotation_euler = (0, 0, math.radians(rot))
chair(1.35, D - 0.9, 150, (0.45, 0.30, 0.18))
H.box((-W / 2 + 0.35, 1.3, 0.62), (0.6, 1.5, 1.24), H.flat("piano", (0.10, 0.05, 0.03), 0.4), bevel=0.02, name="piano")
H.box((-W / 2 + 0.68, 1.3, 0.78), (0.08, 1.3, 0.06), CREAM, bevel=0)                                # the keys
H.box((-W / 2 + 0.25, 1.3, 1.3), (0.3, 1.2, 0.1), H.flat("pianotop", (0.12, 0.06, 0.03), 0.4), bevel=0.02)
H.cyl((-W / 2 + 0.3, 0.9, 1.46), 0.05, 0.22, H.flat("vase", (0.25, 0.45, 0.55)), v=16)
H.box((-W / 2 + 0.3, 1.7, 1.42), (0.18, 0.04, 0.24), H.flat("photo", (0.70, 0.60, 0.35)), bevel=0.005)
# the street window on the front wall, heavy curtains half drawn, cold moonlight
H.box((-0.9, -0.03, 1.55), (1.2, 0.06, 1.4), CREAM, bevel=0.01)
H.box((-0.9, -0.04, 1.55), (1.05, 0.04, 1.25), H.emit("pwindow", (0.10, 0.16, 0.38), 0.8), bevel=0, name="pwin")
for sx in (-1, 1):
    H.box((-0.9 + sx * 0.5, 0.06, 1.45), (0.36, 0.08, 2.3), H.flat("curtain", (0.45, 0.08, 0.10)), bevel=0.03)
H.box((-0.9, 0.06, 2.62), (1.6, 0.1, 0.08), BRASS, bevel=0.01)
# Julia's things: her mackintosh over the chair, a sheet of music on the piano (a quiet evening at home)
H.box((-W / 2 + 0.65, 1.3, 1.02), (0.02, 0.32, 0.22), CREAM, bevel=0, rot=(0, math.radians(-15), 0))

# ------------------------------------------------------------------ light: only the match (keyed by the shot) and the moon
moon = light('AREA', (-0.9, 0.4, 1.7), 30, (0.50, 0.62, 1.0), rot=(math.radians(-90), 0, 0), size=1.2)
moon.name = "moonfill"
fill = light('POINT', (1.3, 0.8, 1.4), 0.0, (1.0, 0.60, 0.26), soft=0.4); fill.name = "matchfill"   # the match's light on the room
H.sky(top=(0.0, 0.0, 0.01), horizon=(0.01, 0.01, 0.02), strength=0.2)
H.ink_lines(2.6)

# ------------------------------------------------------------------ Julia: lying still on the hearth rug, face DOWN, head toward the fire
jr = K.person("julia", "julia", "calm", loc=(0, 0, 0), rot=0, legs="wide", armR="up", armL="wave")
jr.rotation_euler = (math.radians(90), 0, math.radians(200))       # face down; head toward the fireplace
jr.location = (-0.05, D - 1.55, 0.13)

if VIEW == "enter":      # his point of view from the doorway: the dark room; the match flares (matchfill) and shows her shape
    camera((1.45, -0.04, 1.65), (0.0, 2.6, 0.1), lens=16)
elif VIEW == "reveal":   # wide from the fireplace corner: Julia on the rug in front, Wallace frozen in the doorway with the match
    K.person("wallace", "wallace", "shock", loc=(1.5, 0.35, 0.0), rot=200, legs="stand", armR="strike", armL="carry", propR="match", propL="case", tilt=-6)
    camera((-1.9, 3.95, 1.75), (1.0, 0.75, 0.3), lens=18)
elif VIEW == "face":     # his face lit from below by the match, Julia's shape soft behind/below frame
    K.person("wallace", "wallace", "shock", loc=(1.5, 0.35, 0.0), rot=200, legs="stand", armR="strike", armL="carry", propR="match", propL="case", tilt=-10)
    cam = camera((1.15, 1.3, 1.25), (1.5, 0.35, 1.18), lens=40)
fill.location = (1.45, 0.75, 1.35) if VIEW != "enter" else (1.5, 0.15, 1.4)
H.finish(OUT)
