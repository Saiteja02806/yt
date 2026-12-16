# Set B: the Liverpool Central Chess Club, a Monday night in January 1931. A warm café room: dark wood panelling,
# green striped wallpaper, gas wall lamps, small tables with chessboards, a wall telephone, a coat stand with wet coats,
# a rainy window. Shot 7/8: Wallace comes in out of the rain; the club captain holds out the message.
# Run: blender -b --factory-startup --python ep08_set_club.py -- OUT.png [samples] [view]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import *

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//club.png"
SAMPLES = int(argv[1]) if len(argv) > 1 else 32
VIEW = argv[2] if len(argv) > 2 else "wide"
new_scene(SAMPLES)

# ---------------------------------------------------------------- the room (x -4..4, y -1..5, back wall at y 5)
FLOOR = proc("floor", 'wood', (0.30, 0.18, 0.09), (0.24, 0.14, 0.07), 1.0, 0.45)
PANEL = proc("panel", 'wood', (0.22, 0.12, 0.06), (0.18, 0.10, 0.05), 1.0, 0.5)
PAPER = proc("wallpaper", 'stripes', (0.16, 0.26, 0.18), (0.12, 0.20, 0.14), 1.0, 0.85)
CEIL = proc("ceiling", 'plaster', (0.75, 0.70, 0.60), (0.62, 0.57, 0.48), 1.0, 0.9)
TRIM = pbr("trim", (0.12, 0.07, 0.04), 0.4)
BRASS = pbr("brass", (0.8, 0.6, 0.25), 0.3, 0.9)
plane((0, 2, 0), 8, 6, FLOOR)
plane((0, 2, 3.2), 8, 6, CEIL, rot=(math.radians(180), 0, 0))
for (loc, rot, w) in [((0, 5, 1.6), (math.radians(90), 0, 0), 8), ((-4, 2, 1.6), (math.radians(90), 0, math.radians(90)), 6), ((4, 2, 1.6), (math.radians(90), 0, math.radians(-90)), 6)]:
    plane(loc, w, 3.2, PAPER, rot=rot)
# dado panelling to 1.1 m and a picture rail, along the back and side walls
box((0, 4.96, 0.55), (8, 0.06, 1.1), PANEL, apply=True)
box((0, 4.93, 1.12), (8, 0.1, 0.06), TRIM)
box((0, 4.94, 2.3), (8, 0.06, 0.04), TRIM)
for sx in (-1, 1):
    box((sx * 3.96, 2, 0.55), (0.06, 6, 1.1), PANEL, apply=True)
    box((sx * 3.93, 2, 1.12), (0.1, 6, 0.06), TRIM)
for k in range(7):  # panel mouldings on the dado
    box((-3.4 + k * 1.13, 4.92, 0.55), (0.9, 0.02, 0.75), TRIM)
# the front door (left wall) with frosted glass, rain outside
DOORW = pbr("doorwood", (0.18, 0.10, 0.05), 0.45)
box((-3.93, 0.6, 1.05), (0.08, 1.0, 2.1), DOORW)
plane((-3.88, 0.6, 1.45), 0.6, 0.8, pbr("frost", (0.3, 0.35, 0.45), 0.2, emit=(0.25, 0.35, 0.55), emit_strength=0.4), rot=(math.radians(90), 0, math.radians(90)))
text("CHESS CLUB", (-3.87, 0.6, 1.45), 0.09, pbr("gilt", (0.85, 0.65, 0.25), 0.3, 0.8), rot=(math.radians(90), 0, math.radians(90)))
# a rainy night window on the back wall (dark blue glass, streaks)
plane((2.2, 4.94, 1.75), 1.2, 1.1, pbr("nightglass", (0.01, 0.015, 0.03), 0.05, emit=(0.03, 0.05, 0.1), emit_strength=0.5), rot=(math.radians(90), 0, 0))
for (fx, fz, sx_, sz_) in [(0, 0.58, 1.3, 0.07), (0, -0.58, 1.3, 0.07), (-0.62, 0, 0.07, 1.2), (0.62, 0, 0.07, 1.2), (0, 0, 0.04, 1.1), (0, 0, 1.2, 0.04)]:
    box((2.2 + fx, 4.91, 1.75 + fz), (sx_, 0.05, sz_), TRIM)
# the club's name board and a framed photo of chess players, a clock
box((-1.2, 4.93, 2.05), (2.2, 0.05, 0.45), pbr("board", (0.08, 0.06, 0.04), 0.5))
text("LIVERPOOL CENTRAL CHESS CLUB", (-1.2, 4.9, 2.05), 0.11, pbr("gilt2", (0.9, 0.7, 0.3), 0.3, 0.8))
box((-2.9, 4.93, 1.65), (0.6, 0.04, 0.45), pbr("frame", (0.5, 0.38, 0.15), 0.4, 0.6))
plane((-2.9, 4.9, 1.65), 0.5, 0.36, pbr("photo", (0.32, 0.28, 0.22), 0.8), rot=(math.radians(90), 0, 0))
cyl((0.6, 4.92, 2.55), 0.22, 0.06, pbr("clock", (0.9, 0.87, 0.8), 0.5), rot=(math.radians(90), 0, 0))
# the wall telephone (right wall): a wooden box with two bells, a crank and the earpiece on its hook
TELW = pbr("telwood", (0.28, 0.15, 0.07), 0.4)
box((3.88, 3.3, 1.55), (0.12, 0.4, 0.6), TELW, bevel=0.01)
for dz in (0.17, ):
    for dy in (-0.08, 0.08):
        b_ = bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(3.8, 3.3 + dy, 1.55 + dz)); o_ = bpy.context.active_object; o_.scale = (0.5, 1, 1); o_.data.materials.append(BRASS)
box((3.81, 3.3, 1.42), (0.03, 0.12, 0.08), pbr("mouthpiece", (0.02, 0.02, 0.02), 0.3))
cyl((3.8, 3.12, 1.5), 0.025, 0.14, pbr("earpiece", (0.02, 0.02, 0.02), 0.3))
# a notice board next to the phone
box((3.92, 2.3, 1.6), (0.04, 0.8, 0.6), pbr("cork", (0.45, 0.32, 0.18), 0.9))
for k, (dy, dz) in enumerate([(-0.2, 0.1), (0.15, 0.12), (0.0, -0.12)]):
    plane((3.89, 2.3 + dy, 1.6 + dz), 0.18, 0.22, pbr("notice", (0.88, 0.85, 0.75), 0.9), rot=(math.radians(90), 0, math.radians(-90)))
# coat stand with wet coats and an umbrella by the door
cyl((-3.4, 1.6, 0.9), 0.03, 1.8, TRIM)
for k, col in enumerate([(0.15, 0.15, 0.17), (0.35, 0.25, 0.15)]):
    c_ = sphere("coat", 0.16, (-3.4 + (k - 0.5) * 0.18, 1.6, 1.3), (0.8, 0.5, 1.6), pbr("coat%d" % k, col, 0.4))
cyl((-3.2, 1.35, 0.45), 0.02, 0.9, pbr("umbrella", (0.05, 0.05, 0.06), 0.3), rot=(0.2, 0, 0))

# ---------------------------------------------------------------- tables, chairs, boards, pieces
CLOTH = pbr("tabletop", (0.2, 0.11, 0.05), 0.35)
BOARD = proc("chessboard", 'checker', (0.85, 0.8, 0.65), (0.18, 0.1, 0.05), 8.0 / 0.4, 0.4)
WP, BP = pbr("whitepiece", (0.9, 0.86, 0.75), 0.3), pbr("blackpiece", (0.05, 0.04, 0.035), 0.3)
def table(x, y, game=True):
    cyl((x, y, 0.37), 0.04, 0.74, TRIM)
    cyl((x, y, 0.02), 0.22, 0.04, TRIM)
    cyl((x, y, 0.75), 0.42, 0.04, CLOTH, verts=48)
    if game:
        b_ = box((x, y, 0.775), (0.4, 0.4, 0.012), BOARD)
        for k in range(10):  # a game in progress: a few pawns and bigger pieces each side
            px = x - 0.175 + (k % 8) * 0.05; side = k % 2
            py = y + (-0.125 if side else 0.125) + (0.05 if k > 7 else 0)
            cyl((px, py, 0.8), 0.014, 0.04 + (0.03 if k > 7 else 0), WP if side else BP, verts=12)
def chair(x, y, rot):
    o = bpy.data.objects.new("chair", None); link(o)
    parts = [cyl((0, 0, 0.45), 0.2, 0.03, TRIM, verts=24)]
    for (dx, dy) in [(-0.13, -0.13), (0.13, -0.13), (-0.13, 0.13), (0.13, 0.13)]:
        parts.append(cyl((dx, dy, 0.22), 0.015, 0.45, TRIM, verts=8))
    parts.append(tube("back", [(-0.16, 0.16, 0.45), (-0.17, 0.2, 0.85), (0, 0.22, 0.95), (0.17, 0.2, 0.85), (0.16, 0.16, 0.45)], 0.015, TRIM))
    for p in parts: p.parent = o
    o.location = (x, y, 0); o.rotation_euler = (0, 0, rot)
table(-0.9, 3.0); table(1.0, 3.6); table(-2.5, 4.2); table(2.7, 4.3); table(-2.6, 2.2, False)
for (x, y, r) in [(-0.9, 3.55, 0), (-0.9, 2.45, math.pi), (1.0, 4.15, 0), (1.0, 3.05, math.pi), (-2.5, 4.7, 0), (2.7, 4.8, 0)]:
    chair(x, y, r)

# ---------------------------------------------------------------- people
# players over their games (facing us), the captain by the phone holding out the note, Wallace just in, wet
def note_prop(root, hand):
    n = plane(tuple(hand + Vector((0, -0.05, 0.05))), 0.12, 0.16, pbr("note", (0.95, 0.92, 0.82), 0.9), rot=(math.radians(70), 0, 0)); n.parent = root
person("p1", CAST['player1'], dict(sit=0.45, handL=(0.05, -0.3, -0.2), handR=(-0.05, -0.32, -0.18), look=-25, brows='angry', mouth='smirk', eyes='sly'), loc=(-0.9, 3.55, 0), rot=0)
person("p2", CAST['player2'], dict(sit=0.45, handL=(0.08, -0.32, -0.08), handR=(-0.02, -0.25, -0.22), look=-20, mouth='grin', eyes='happy', brows='flat'), loc=(1.0, 4.15, 0), rot=0)
person("p3", CAST['detective'] | dict(coat=(0.3, 0.32, 0.45)), dict(sit=0.45, handL=(0.05, -0.3, -0.15), handR=(-0.05, -0.3, -0.15), look=-20, mouth='flat'), loc=(-2.5, 4.7, 0), rot=0)
person("captain", CAST['captain'], dict(handR=(0.12, -0.38, 0.0), handL=(-0.07, -0.06, -0.42), turn=20, mouth='o', brows='flat', propR=note_prop), loc=(0.85, 1.75, 0), rot=math.radians(-40))
person("wallace", CAST['wallace'], dict(case=True, handR=(0.05, -0.12, -0.2), turn=-15, mouth='smirk', eyes='sly', brows='flat'), loc=(-0.75, 1.1, 0), rot=math.radians(30))
# rain drips off his coat onto the floor: a small wet patch
plane((-0.75, 1.05, 0.003), 0.45, 0.3, pbr("wet", (0.12, 0.07, 0.04), 0.05))

# ---------------------------------------------------------------- light: warm gas wall lamps, a cool spill from the window and door
for (x, y, z) in [(-2.9, 4.88, 2.3), (1.0, 4.88, 2.3), (-3.88, 3.0, 2.1), (3.88, 1.2, 2.1)]:
    sphere("gasglobe", 0.09, (x, y, z), (1, 1, 1.2), pbr("globe", (1, 0.8, 0.5), 0.3, emit=(1.0, 0.72, 0.38), emit_strength=6))
    light('POINT', (x, y - 0.15 if y > 4 else y, z), 220, (1.0, 0.68, 0.36), soft=0.1)
light('AREA', (0, 0.5, 3.1), 300, (1.0, 0.82, 0.6), rot=(0, 0, 0), size=4)       # ceiling bounce
light('AREA', (2.2, 4.6, 1.8), 40, (0.45, 0.6, 1.0), rot=(math.radians(90), 0, 0), size=1.2)
light('AREA', (0.5, -2.5, 1.8), 120, (1.0, 0.9, 0.8), rot=(math.radians(80), 0, 0), size=3)  # soft front fill for faces
world((0.02, 0.02, 0.03), 1.0)

if VIEW == "wide":
    camera((0.1, -1.6, 1.3), (0.05, 2.5, 1.05), lens=26)
else:  # the captain holds out the note
    camera((-0.3, -0.6, 1.35), (1.2, 1.9, 1.2), lens=32)
render(OUT)
