# Episode 8, sets F and F2: the courtroom (Liverpool Assizes, April 1931) and the Court of Criminal Appeal
# (May 1931, the same room re-dressed), Ricks LOOK B.
#   VIEW: sentence (shot 3/30: the judge with the black cap) | dock (shot 3: Wallace's face) |
#         wide (shot 30) | appeal (shot 31: three judges lean forward) | doors (shot 33: he walks out into daylight)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//court.png"
VIEW = argv[1] if len(argv) > 1 else "sentence"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
APPEAL = VIEW in ("appeal", "doors")

OAK = H.flat("oak", (0.46, 0.24, 0.10)); OAKD = H.flat("oakd", (0.32, 0.16, 0.06)); OAKL = H.flat("oakl", (0.56, 0.32, 0.14))
GOLD = H.flat("gold", (0.92, 0.70, 0.28), 0.3, 0.5)
DRAPE = H.flat("drape", (0.62, 0.05, 0.08) if APPEAL else (0.10, 0.30, 0.18))
WALL = H.flat("wall", (0.78, 0.70, 0.54))
GREEN = H.flat("leather", (0.10, 0.32, 0.20), 0.6)

# floor, walls, panelling, ceiling with beams
for k in range(-20, 21):
    H.box((k * 0.2, 4.0, -0.02), (0.195, 9.0, 0.04), [OAKD, OAK][k % 2], bevel=0.003)
H.box((0, 8.05, 2.5), (9.0, 0.1, 5.0), WALL, bevel=0); H.box((-4.05, 4.0, 2.5), (0.1, 9.0, 5.0), WALL, bevel=0)
H.box((4.05, 4.0, 2.5), (0.1, 9.0, 5.0), WALL, bevel=0); H.box((0, -0.55, 2.5), (9.0, 0.1, 5.0), WALL, bevel=0)
for (loc, size) in [((0, 7.97, 1.1), (9.0, 0.06, 2.2)), ((-3.97, 4.0, 1.1), (0.06, 9.0, 2.2)), ((3.97, 4.0, 1.1), (0.06, 9.0, 2.2)), ((0, -0.47, 1.1), (9.0, 0.06, 2.2))]:
    H.box(loc, size, OAK, bevel=0)
for x in [-3.4 + k * 0.85 for k in range(9)]:
    H.box((x, 7.93, 1.05), (0.65, 0.03, 1.6), OAKL, bevel=0.01)
    H.box((x, -0.43, 1.05), (0.65, 0.03, 1.6), OAKL, bevel=0.01)
H.box((0, 4.0, 5.0), (9.0, 9.0, 0.08), H.flat("ceil", (0.70, 0.62, 0.48)), bevel=0)
for yb in (1.0, 3.0, 5.0, 7.0):
    H.box((0, yb, 4.85), (9.0, 0.25, 0.25), OAKD, bevel=0.01)
# tall windows on the right wall
for y in (1.6, 4.0, 6.4):
    H.box((3.99, y, 3.0), (0.04, 1.1, 2.4), H.emit("win", (0.62, 0.72, 0.92) if APPEAL else (0.35, 0.45, 0.70), 1.4), bevel=0)
    for (zz, hh) in [(3.0, 2.4)]:
        H.box((3.96, y, zz), (0.05, 0.06, hh), WALL, bevel=0); H.box((3.96, y, zz), (0.05, 1.1, 0.06), WALL, bevel=0)
light('AREA', (3.2, 4.0, 3.2), 300 if APPEAL else 160, (0.70, 0.80, 1.0), rot=(0, math.radians(-90), 0), size=5)

# the judge's bench: a raised platform, a tall panelled front, red/green drapes and a gold crest behind
H.box((0, 7.0, 0.45), (7.0, 2.0, 0.9), OAKD, bevel=0.01)
H.box((0, 6.0, 0.86), (6.8, 0.2, 1.72), OAK, bevel=0.01)
H.box((0, 5.95, 1.75), (7.0, 0.35, 0.08), OAKL, bevel=0.02)
for x in [-3.0 + k * 1.0 for k in range(7)]:
    H.box((x, 5.88, 0.86), (0.75, 0.03, 1.3), OAKL, bevel=0.01)
for x in (-3.0, -1.6, 1.6, 3.0):
    H.box((x, 7.9, 3.2), (0.9, 0.12, 3.6), DRAPE, bevel=0.03)
H.box((0, 7.9, 4.6), (7.0, 0.14, 0.5), DRAPE, bevel=0.03)
H.cyl((0, 7.88, 3.55), 0.5, 0.06, GOLD, rot=(math.radians(90), 0, 0), v=48)
H.cyl((0, 7.85, 3.55), 0.4, 0.04, DRAPE, rot=(math.radians(90), 0, 0), v=48)
H.label("JUSTICE", (0, 7.82, 3.55), 0.13, GOLD, font=H.S['serif'])
for sx in (-1, 1):                                          # the judges' tall chairs
    pass
for x in ((-1.1, 0, 1.1) if APPEAL else (0,)):
    H.box((x, 7.6, 2.4), (0.8, 0.12, 2.4), GREEN, bevel=0.04)
# bench-top things: books, an inkstand, papers, a thin case file
H.box((-2.2, 5.95, 1.86), (0.4, 0.3, 0.14), H.flat("bk1", (0.5, 0.1, 0.1)), bevel=0.01)
H.box((-1.8, 5.95, 1.84), (0.35, 0.28, 0.1), H.flat("bk2", (0.1, 0.2, 0.4)), bevel=0.01)
H.box((2.0, 5.95, 1.82), (0.35, 0.25, 0.06), H.flat("ink", (0.05, 0.05, 0.06)), bevel=0.01)
H.box((0.6, 5.9, 1.8), (0.42, 0.3, 0.02), H.flat("file", (0.88, 0.80, 0.55)), bevel=0)

# the dock: a waist-high panelled box with brass spindles, on a raised step
DX, DY = -1.6, 2.0
H.box((DX, DY, 0.15), (1.6, 1.4, 0.3), OAKD, bevel=0.01)
for (loc, size) in [((DX, DY - 0.7, 0.75), (1.6, 0.08, 0.9)), ((DX - 0.8, DY, 0.75), (0.08, 1.4, 0.9)), ((DX + 0.8, DY, 0.75), (0.08, 1.4, 0.9))]:
    H.box(loc, size, OAK, bevel=0.01)
H.box((DX, DY - 0.7, 1.22), (1.7, 0.14, 0.06), OAKL, bevel=0.01)
H.box((DX, DY - 0.7, 1.3), (1.7, 0.05, 0.04), GOLD, bevel=0)                      # a brass rail on top, face clear above it
# counsel's table and benches in front of the bench
H.box((1.2, 4.2, 0.76), (2.4, 0.8, 0.06), OAKL, bevel=0.01)
for (dx, dy) in [(-1.1, -0.35), (1.1, -0.35), (-1.1, 0.35), (1.1, 0.35)]:
    H.box((1.2 + dx, 4.2 + dy, 0.38), (0.06, 0.06, 0.76), OAK, bevel=0)
for k in range(4):
    H.box((0.4 + k * 0.5, 4.2, 0.82), (0.3, 0.22, 0.04), H.flat("brief%d" % k, [(0.92, 0.88, 0.75), (0.85, 0.3, 0.3), (0.92, 0.88, 0.75), (0.3, 0.4, 0.6)][k]), bevel=0.003, rot=(0, 0, k * 0.1))
# brass wall lamps (the light sources) and a big clock
for (x, y, rz) in [(-3.95, 3.0, -90), (-3.95, 6.0, -90)]:
    H.box((x + 0.1, y, 2.6), (0.2, 0.06, 0.06), GOLD, bevel=0)
    H.ball((x + 0.22, y, 2.6), 0.08, H.emit("lampg", (1.0, 0.8, 0.45), 14))
    light('POINT', (x + 0.4, y, 2.6), 160, (1.0, 0.64, 0.32), soft=0.1)
H.cyl((2.5, 7.92, 3.6), 0.35, 0.06, OAKD, rot=(math.radians(90), 0, 0), v=48)
H.cyl((2.5, 7.88, 3.6), 0.29, 0.04, H.flat("clockf", (0.96, 0.94, 0.88)), rot=(math.radians(90), 0, 0), v=48)
for k in range(12):
    a = math.radians(k * 30); H.box((2.5 + 0.23 * math.sin(a), 7.86, 3.6 + 0.23 * math.cos(a)), (0.02, 0.01, 0.05), H.flat("tick", (0.1, 0.08, 0.08)), bevel=0, rot=(0, -a, 0))
# the double doors in the front wall (open onto daylight for the walk out)
for sx in (-1, 1):
    d_ = H.box((sx * 0.55, -0.48, 1.3), (1.0, 0.08, 2.6), OAKD, bevel=0.02)
    hg = bpy.data.objects.new("hinge" + ("R" if sx > 0 else "L"), None); link(hg); hg.location = (sx * 1.05, -0.48, 0)
    d_.parent = hg; d_.location = (-sx * 0.5, 0, 1.3)                     # hinged at the outer edge
    if VIEW == "doors":
        hg.rotation_euler = (0, 0, math.radians(-sx * 70))                  # open outward (toward -y)
if VIEW == "doors":
    H.box((0, -0.62, 1.3), (2.0, 0.04, 2.6), H.emit("daylight", (1.0, 0.97, 0.88), 1.3), bevel=0)
    light('AREA', (0, -0.3, 1.5), 250, (1.0, 0.95, 0.85), rot=(math.radians(-90), 0, 0), size=2.0)
    for k, x in enumerate((-0.7, 0.8)):                                      # press photographers' flash bulbs outside
        fl = light('POINT', (x, -1.2, 1.7), 0.0, (0.85, 0.92, 1.0), soft=0.05); fl.name = "flash%d" % (k + 1)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.04, 0.05, 0.10, 1)
H.ink_lines(3.0)
pd = light('SPOT', (0, 4.5, 4.7), 350, (1.0, 0.70, 0.40), spot=90, blend=0.9, soft=0.2); pd.rotation_euler = (math.radians(180), 0, 0)

# ------------------------------------------------------------------ shots
JZ = 1.35                                                  # people on the bench stand on the platform
if VIEW in ("sentence", "wide", "dock"):
    K.person("judge", "judgebc", "stern", loc=(0, 6.7, JZ), rot=0, legs="stand", armR="slam_up", armL="chest", lean=6, propR="gavel")
    K.person("wallace", "wallace", "shock", loc=(DX, DY + 0.1, 0.3), rot=-25 if VIEW != "dock" else 10, legs="stand", armR="down", armL="down", tilt=-6 if VIEW != "dock" else 4)
    K.person("bobby", "constable", "stern", loc=(DX + 0.55, DY + 0.35, 0.3), rot=-20, legs="stand", armR="down", armL="down")
if VIEW == "sentence":    # low, from the dock, up at the judge with the black cap
    H.key((0, 6.7, JZ + 1.1), (0.3, 4.6, 2.6), 700)
    camera((0.1, 5.1, 1.95), (0, 6.7, 2.25), lens=28)
elif VIEW == "dock":      # Wallace's face in the dock, a sweat drop
    H.key((DX, DY + 0.1, 1.4), (DX + 1.2, DY - 1.3, 2.0), 700)
    camera((DX + 0.2, DY - 1.5, 1.45), (DX, DY + 0.1, 1.33), lens=30)
elif VIEW == "wide":      # the dock in the foreground, the judge high on the bench
    H.key((0, 6.7, JZ + 1.1), (0.5, 4.0, 2.6), 900); H.key((DX, DY + 0.1, 1.4), (DX + 1.5, DY - 1.0, 2.2), 500)
    camera((1.8, -0.1, 1.5), (-0.6, 5.0, 1.9), lens=20)
elif VIEW == "appeal":    # three appeal judges lean forward over the thin file
    for (x, look, rot) in [(-1.1, "appeal1", 12), (0.0, "appeal2", 0), (1.1, "appeal3", -12)]:
        K.person(look, look, "stern", loc=(x, 6.55, JZ), rot=rot, legs="stand", armR="reach", armL="chest", lean=9)
    H.key((0, 6.5, JZ + 1.1), (0.2, 4.3, 2.6), 700)
    camera((0.0, 4.25, 1.95), (0.0, 6.6, 2.2), lens=16)
elif VIEW == "doors":     # he walks free: the doors open onto daylight, Wallace walks out alone
    K.person("wallace", "wallace", "calm", loc=(0.05, 0.8, 0.0), rot=0, legs="walk", armR="down", armL="down", lean=3)
    camera((0.3, 3.6, 1.35), (0.0, 0.0, 1.25), lens=26)
H.finish(OUT)
