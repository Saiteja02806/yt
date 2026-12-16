# Episode 8, set E: the police incident room, 1931, Ricks LOOK B. Shots 23 (the note on the board, "Qualtrough?"
# in chalk), 24 (the detective at the wall map), 25 (two pins, the red string, "400 YARDS"), 29 (circled witness cards).
#   blender -b --factory-startup --python hh_set_office.py -- OUT.png VIEW [samples]    VIEW: map | pins | board
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//office.png"
VIEW = argv[1] if len(argv) > 1 else "map"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
TEX = K.TEX

PLASTER = H.flat("plaster", (0.52, 0.58, 0.50))
DADO = H.flat("dado", (0.34, 0.18, 0.08))
WOODL = H.flat("woodl", (0.50, 0.30, 0.14))
CORK = H.flat("cork", (0.70, 0.48, 0.26))
IRON = H.flat("iron", (0.06, 0.06, 0.07), 0.5)
BRASS = H.flat("brass", (0.92, 0.70, 0.28), 0.3, 0.5)
RED = H.flat("red", (0.80, 0.06, 0.06), 0.5)
PAPERM = H.flat("paperm", (0.95, 0.93, 0.85))

def card(name, img, size, loc, rot=(math.radians(90), 0, 0)):
    o = K._card(name, size, os.path.join(TEX, img)); o.location = loc; o.rotation_euler = rot
    return H.to_set(o)

# the room: floorboards, back wall (y = 3.0), left wall with a window, dado and picture rail
for k in range(-14, 15):
    H.box((k * 0.2, 1.0, -0.02), (0.195, 6.0, 0.04), H.flat("fb%d" % (k % 3), [(0.40, 0.22, 0.10), (0.36, 0.19, 0.08), (0.44, 0.25, 0.12)][k % 3]), bevel=0.003)
H.box((0, 3.05, 1.6), (6.0, 0.1, 3.2), PLASTER, bevel=0)
H.box((-2.55, 1.0, 1.6), (0.1, 6.0, 3.2), PLASTER, bevel=0)
H.box((0, 2.97, 0.5), (6.0, 0.06, 1.0), DADO, bevel=0); H.box((-2.47, 1.0, 0.5), (0.06, 6.0, 1.0), DADO, bevel=0)
for z, h in [(1.0, 0.06), (2.75, 0.05)]:
    H.box((0, 2.94, z), (6.0, 0.06, h), DADO, bevel=0); H.box((-2.44, 1.0, z), (0.06, 6.0, h), DADO, bevel=0)
H.box((0, 1.0, 3.2), (6.0, 6.0, 0.06), H.flat("ceiling", (0.80, 0.78, 0.68)), bevel=0)
# night window with a half-drawn blind on the left wall
H.box((-2.49, 1.2, 1.75), (0.04, 1.0, 1.2), H.emit("night", (0.10, 0.18, 0.45), 1.0), bevel=0)
H.box((-2.46, 1.2, 2.15), (0.04, 1.05, 0.5), H.flat("blind", (0.85, 0.78, 0.55)), bevel=0)
for (y, z, sy, sz) in [(1.2, 1.75, 0.05, 1.2), (1.2, 1.75, 1.0, 0.05)]:
    H.box((-2.45, y, z), (0.05, sy, sz), H.flat("frame", (0.9, 0.88, 0.8)), bevel=0)

# ------------------------------------------------------------------ the wall map with its pins and the red string
MW, MH, MX, MZ = 2.4, 1.7, -0.2, 1.85
H.box((MX, 2.985, MZ), (MW + 0.12, 0.03, MH + 0.12), DADO, bevel=0.01)                  # its wooden frame
card("map", "office_map.png", (MW, MH), (MX, 2.965, MZ))
def mappt(px, py):                                                                      # map pixel -> world point
    return Vector((MX + (px / 2400 - 0.5) * MW, 2.94, MZ + (0.5 - py / 1700) * MH))
HOUSE = mappt(480, 590); KIOSK = mappt(870, 885)
for p, col in ((HOUSE, (0.15, 0.35, 0.85)), (KIOSK, (0.85, 0.08, 0.08))):
    H.cyl(tuple(p + Vector((0, -0.03, 0))), 0.008, 0.06, IRON, rot=(math.radians(90), 0, 0), v=8)
    H.ball(tuple(p + Vector((0, -0.07, 0))), 0.035, H.flat("pin%s" % str(col), col, 0.3, 0.5))
dv = (KIOSK - HOUSE); mid = (HOUSE + KIOSK) / 2
def string(name, a, b, y=-0.065):
    """red string from a to b with its origin at a, so a shot can GROW it (objs scale z 0 -> 1)"""
    a = Vector(a) + Vector((0, y, 0)); b = Vector(b) + Vector((0, y, 0)); d = b - a
    o = H.cyl((0, 0, 0), 0.007, d.length, RED, v=8, name=name)
    o.data.transform(__import__('mathutils').Matrix.Translation((0, 0, d.length / 2)))
    o.location = a; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return o
s_ = string("string", HOUSE, KIOSK)
tg = card("tag400", "tag_400.png", (0.36, 0.134), tuple(mid + Vector((-0.12, -0.075, -0.17))), rot=(math.radians(90), math.radians(-6), 0))
H.label("HOME", tuple(HOUSE + Vector((0, -0.08, 0.08))), 0.05, H.flat("bluetxt", (0.1, 0.2, 0.6)), font=H.S['sans'], ext=0.001)
H.label("PHONE BOX", tuple(KIOSK + Vector((0, -0.08, -0.08))), 0.05, RED, font=H.S['sans'], ext=0.001)

# ------------------------------------------------------------------ the evidence board: the note, a chalked "Qualtrough?", circled witnesses
# v2 board (22 Nov 2026): bigger. Top row: the message, the street that does not exist, the chalked question.
# Middle: Wallace's photo. Bottom: the three witnesses, joined to Wallace by red strings that GROW (web1-3).
# Red crosses (cross_q, cross_note, cross_street) WRITE ON for "no Qualtrough. No job. No street."
BX, BZ = 2.0, 1.75
H.box((BX, 2.975, BZ), (1.7, 0.04, 1.3), CORK, bevel=0.01)
H.box((BX, 2.985, BZ), (1.8, 0.03, 1.4), DADO, bevel=0.01)
card("note", "prop_note.png", (0.36, 0.25), (BX - 0.55, 2.94, BZ + 0.36), rot=(math.radians(90), math.radians(4), 0))
H.ball((BX - 0.55, 2.92, BZ + 0.47), 0.022, RED)
card("streetcard", "card_street.png", (0.34, 0.134), (BX + 0.0, 2.94, BZ + 0.4), rot=(math.radians(90), math.radians(-3), 0))
H.ball((BX - 0.14, 2.92, BZ + 0.45), 0.016, BRASS)
card("wcard", "card_wallace.png", (0.2, 0.253), (BX, 2.94, BZ + 0.02), rot=(math.radians(90), math.radians(2), 0))
H.ball((BX, 2.92, BZ + 0.13), 0.02, RED)
for k, (nm, dx) in enumerate([("constable", -0.55), ("shopkeeper", 0.0), ("stranger", 0.55)]):
    card("w" + nm, f"card_{nm}.png", (0.24, 0.30), (BX + dx, 2.94, BZ - 0.38), rot=(math.radians(90), math.radians((-3, 2, -2)[k]), 0))
    H.ball((BX + dx, 2.92, BZ - 0.245), 0.016, BRASS)
    string("web%d" % (k + 1), (BX + dx, 2.94, BZ - 0.245), (BX, 2.94, BZ - 0.1), y=-0.03)
# a small blackboard; the chalked question writes itself on (reveal 'chalk_q')
H.box((BX + 0.52, 2.95, BZ + 0.36), (0.52, 0.03, 0.34), H.flat("slateb", (0.08, 0.12, 0.10)), bevel=0.01)
H.reveal_card("chalk_q", os.path.join(TEX, "chalk_q.png"), (0.46, 0.25), (BX + 0.52, 2.93, BZ + 0.36), tint=0.15)
for nm, (dx, dz, w_, h_) in {"cross_q": (0.52, 0.36, 0.42, 0.3), "cross_note": (-0.55, 0.36, 0.3, 0.24), "cross_street": (0.0, 0.4, 0.3, 0.17)}.items():
    H.reveal_card(nm, os.path.join(TEX, "cross%d.png" % (len(nm) % 3)), (w_, h_), (BX + dx, 2.915, BZ + dz))
# a brass picture lamp over the board (the light source for the board shots)
H.box((BX, 2.85, BZ + 0.82), (0.5, 0.12, 0.08), BRASS, bevel=0.01)
H.box((BX, 2.82, BZ + 0.77), (0.44, 0.04, 0.03), H.emit("plamp", (1.0, 0.85, 0.55), 10), bevel=0)
pl = light('SPOT', (BX, 2.6, BZ + 0.85), 110, (1.0, 0.70, 0.38), spot=95, blend=0.8, soft=0.1); H.aim(pl, (BX, 2.95, BZ))

# ------------------------------------------------------------------ the desk, the green lamp, typewriter, telephone, files; a filing cabinet
DX, DY = -0.9, 1.4
H.box((DX, DY, 0.76), (1.5, 0.75, 0.06), WOODL, bevel=0.01)
for sx in (-1, 1):
    H.box((DX + sx * 0.6, DY, 0.38), (0.3, 0.7, 0.74), H.flat("desksides", (0.42, 0.24, 0.10)), bevel=0.01)
H.box((DX + 0.25, DY + 0.05, 0.87), (0.38, 0.3, 0.16), H.flat("typewriter", (0.1, 0.1, 0.12), 0.4), bevel=0.02)
H.box((DX + 0.25, DY + 0.16, 0.99), (0.4, 0.06, 0.08), IRON, bevel=0.01)
H.box((DX + 0.25, DY + 0.2, 1.06), (0.2, 0.01, 0.14), PAPERM, bevel=0)
H.cyl((DX - 0.45, DY + 0.1, 0.82), 0.07, 0.03, IRON, v=16); H.cyl((DX - 0.45, DY + 0.1, 0.98), 0.015, 0.32, IRON, v=8)
H.cyl((DX - 0.45, DY + 0.1, 1.15), 0.03, 0.06, IRON, v=12)
H.cyl((DX - 0.32, DY + 0.1, 0.97), 0.02, 0.16, IRON, rot=(0, math.radians(70), 0), v=8)                             # the earpiece
for k in range(3):
    H.box((DX - 0.05, DY - 0.15, 0.81 + k * 0.03), (0.3, 0.22, 0.025), H.flat("file%d" % k, [(0.85, 0.75, 0.45), (0.6, 0.3, 0.25), (0.4, 0.5, 0.6)][k]), bevel=0.003, rot=(0, 0, k * 0.08))
# the green banker's lamp (visible light source in the wide)
H.cyl((DX - 0.6, DY + 0.2, 0.82), 0.06, 0.04, BRASS, v=16); H.cyl((DX - 0.6, DY + 0.2, 0.98), 0.012, 0.3, BRASS, v=8)
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.14, depth=0.3, location=(DX - 0.6, DY + 0.12, 1.15), rotation=(0, math.radians(90), 0))
sh = bpy.context.active_object; sh.scale = (1, 1, 1); sh.data.materials.append(H.flat("greenshade", (0.08, 0.45, 0.22), 0.3, 0.6)); H.to_set(sh)
H.box((DX - 0.6, DY + 0.12, 1.07), (0.26, 0.2, 0.01), H.emit("lampbulb", (1.0, 0.85, 0.55), 8), bevel=0)
dl = light('SPOT', (DX - 0.6, DY + 0.12, 1.05), 120, (1.0, 0.72, 0.38), spot=110, blend=0.7, soft=0.1); dl.rotation_euler = (math.radians(180), 0, 0)
H.box((1.9, 1.9, 0.65), (0.5, 0.6, 1.3), H.flat("cabinet", (0.28, 0.32, 0.28), 0.5), bevel=0.02)                   # filing cabinet
for k in range(3):
    H.box((1.9, 1.59, 0.3 + k * 0.4), (0.4, 0.02, 0.3), H.flat("cabdrawer", (0.32, 0.37, 0.32), 0.5), bevel=0.01)
    H.box((1.9, 1.57, 0.4 + k * 0.4), (0.12, 0.02, 0.03), BRASS, bevel=0)
H.cyl((-2.1, 2.5, 0.9), 0.025, 1.8, DADO, v=10); H.ball((-2.1, 2.5, 1.82), 0.16, H.flat("bowlerh", (0.24, 0.17, 0.11)), scale=(1, 1, 0.7))

# room light: a pendant lamp, a cool fill from the window, dim blue ambient
H.cyl((0, 1.4, 2.85), 0.006, 0.7, IRON, v=6)
bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=0.26, radius2=0.06, depth=0.2, location=(0, 1.4, 2.45))
pd = bpy.context.active_object; pd.data.materials.append(H.flat("pshade", (0.08, 0.40, 0.22), 0.4)); H.to_set(pd)
H.ball((0, 1.4, 2.34), 0.07, H.emit("pbulb", (1.0, 0.82, 0.5), 25))
pdl = light('SPOT', (0, 1.4, 2.3), 500, (1.0, 0.64, 0.30), spot=120, blend=0.8, soft=0.08); pdl.rotation_euler = (math.radians(180), 0, 0)
light('AREA', (-2.2, 1.2, 1.8), 80, (0.35, 0.50, 1.0), rot=(0, math.radians(-90), 0), size=1.0)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.03, 0.045, 0.12, 1)
H.ink_lines(3.0)

# ------------------------------------------------------------------ shots
if VIEW == "map":        # shot 24: the detective at the wall map, pointing to the pins
    K.person("detective", "detective", "stern", loc=(0.75, 2.45, 0.0), rot=-25, legs="stand", armR="hips", armL="point", turn=20, tilt=-4)
    H.key((0.75, 2.45, 1.25), (0.2, 0.6, 1.8), 600)
    camera((0.3, 0.45, 1.3), (0.15, 2.8, 1.5), lens=22)
elif VIEW == "pins":     # shot 25: the two pins, the red string, 400 YARDS
    H.key(tuple(mid), tuple(mid + Vector((0.3, -1.2, 0.6))), 400, angle=40)
    camera(tuple(mid + Vector((-0.05, -1.25, 0.05))), tuple(mid + Vector((0, 0, -0.05))), lens=30)
elif VIEW == "board":    # the whole board under the picture lamp (shots move the camera across it with 'cam' keys)
    camera((BX, 0.95, BZ + 0.05), (BX, 2.95, BZ + 0.02), lens=22)
elif VIEW == "desk":     # v2: "They trace the phone call" - the detective on the desk telephone, writing it down
    K.person("detective", "detective", "stern", loc=(DX - 0.25, DY + 0.62, 0.0), rot=0, legs="stand", armR="phone", propR="receiver", armL="write", lean=6)
    H.key((DX + 0.05, DY + 0.62, 1.25), (DX + 0.9, DY - 1.2, 2.0), 500)
    camera((DX - 0.15, DY - 1.15, 1.4), (DX - 0.25, DY + 0.55, 1.2), lens=26)
H.finish(OUT)
