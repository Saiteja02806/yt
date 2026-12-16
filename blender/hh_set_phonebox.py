# Episode 8, set G: the epilogue. Night, fog, an empty red telephone kiosk under a gas lamp; inside, the receiver
# hangs off its hook on its cord. Shots 36 ("nobody ever found out who Qualtrough really was") and 37 (the hold).
#   blender -b --factory-startup --python hh_set_phonebox.py -- OUT.png VIEW [samples]   VIEW: far | receiver
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//phonebox.png"
VIEW = argv[1] if len(argv) > 1 else "far"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
random.seed(21)

RED = H.flat("kioskred", (0.72, 0.04, 0.05), 0.45, 0.35)
REDD = H.flat("kioskredd", (0.50, 0.03, 0.04), 0.45, 0.35)
IRON = H.flat("iron", (0.05, 0.05, 0.06), 0.5)
BLACK = H.flat("bakelite", (0.03, 0.03, 0.035), 0.25, 0.6)
BRASS = H.flat("brass", (0.92, 0.70, 0.28), 0.3, 0.5)
STONE = H.flat("stone", (0.55, 0.53, 0.50))
BRICK = H.brick("brick", (0.38, 0.13, 0.07), (0.31, 0.10, 0.05), (0.14, 0.09, 0.08))

# ground: wet cobbles (rows of rounded stones near the camera), a kerb, pavement flags, puddles
for row in range(30):
    y = -3.0 + row * 0.15
    for i in range(36):
        x = -3.0 + i * 0.17 + (row % 2) * 0.085
        H.box((x, y, 0.02), (0.15, 0.13, 0.05), random.choice([H.flat("c1", (0.22, 0.23, 0.28), 0.2, 0.5), H.flat("c2", (0.18, 0.19, 0.24), 0.2, 0.5), H.flat("c3", (0.27, 0.27, 0.31), 0.2, 0.5)]), bevel=0.012)
H.box((0, -0.5, -0.02), (12, 10, 0.04), H.flat("roadbase", (0.08, 0.08, 0.11)), bevel=0)
H.box((0, 1.6, 0.08), (12, 0.2, 0.16), STONE, bevel=0.02)
for k in range(-6, 7):
    H.box((k * 0.9, 2.4, 0.08), (0.88, 1.4, 0.14), H.flat("flag", (0.34, 0.34, 0.37), 0.35), bevel=0.01)
for (px, py, sx, sy) in [(-0.6, 0.9, 0.7, 0.22), (1.0, -0.2, 0.55, 0.2)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1, depth=0.004, location=(px, py, 0.047))
    pd = bpy.context.active_object; pd.scale = (sx, sy, 1); pd.data.materials.append(H.flat("puddle", (0.16, 0.22, 0.40), 0.02, 1.0)); H.to_set(pd)
# a dark terrace wall behind, one lit window high up
H.box((0, 4.0, 3.0), (12, 0.5, 6.0), BRICK, bevel=0)
for (x, z, lit) in [(-2.4, 1.6, False), (-2.4, 4.2, False), (2.6, 1.6, False), (2.6, 4.2, True), (-0.2, 4.2, False)]:
    H.box((x, 3.74, z), (0.92, 0.06, 1.3), H.flat("frame", (0.85, 0.82, 0.72)), bevel=0.01)
    H.box((x, 3.71, z), (0.78, 0.04, 1.16), H.emit("winlit", (1.0, 0.62, 0.25), 2.0) if lit else H.flat("windark", (0.05, 0.08, 0.18), 0.1, 0.5), bevel=0)

# ------------------------------------------------------------------ the kiosk (front faces -y, door on the front)
KX, KY = 0.0, 2.4
W2, HT = 0.5, 2.45
H.box((KX, KY, 0.2), (1.12, 1.12, 0.12), STONE, bevel=0.01)                                # plinth
H.box((KX, KY, 0.32), (1.04, 1.04, 0.12), RED, bevel=0.01)
for sx in (-1, 1):                                                                            # corner posts
    for sy in (-1, 1):
        H.box((KX + sx * W2, KY + sy * W2, 0.3 + HT / 2), (0.1, 0.1, HT), RED, bevel=0.01)
def side(axis, sgn, open_door=False):
    """one side: a bottom panel and a window grid of glazing bars (no glass panes: Freestyle stops at glass)"""
    c = Vector((KX, KY, 0)); n = Vector((sgn, 0, 0)) if axis == 'x' else Vector((0, sgn, 0))
    t = Vector((0, 1, 0)) if axis == 'x' else Vector((1, 0, 0))
    def at(u, z): return c + n * W2 + t * u + Vector((0, 0, z))
    def bx(u, z, su, sz, m, d=0.06):
        size = (d, su, sz) if axis == 'x' else (su, d, sz)
        return H.box(tuple(at(u, z)), size, m, bevel=0.005)
    bx(0, 0.62, 0.9, 0.5, REDD)
    for u in (-0.3, -0.1, 0.1, 0.3):                                                         # vertical bars
        bx(u, 1.7, 0.03, 1.66, RED, 0.04)
    for z in [0.9 + k * 0.2 for k in range(9)]:                                               # horizontal bars
        bx(0, z, 0.9, 0.03, RED, 0.04)
    bx(0, 2.55, 0.9, 0.22, H.emit("signglow", (1.0, 0.96, 0.86), 2.2), 0.04)              # the lit sign
    lab = H.label("TELEPHONE", tuple(at(0, 2.55) + n * 0.035), 0.12, BLACK, font=H.S['sans'], ext=0.002,
                  rot=(math.radians(90), 0, 0) if axis == 'y' else (math.radians(90), 0, math.radians(90)))
    if axis == 'y' and sgn < 0:
        lab.rotation_euler = (math.radians(90), 0, 0)
    elif axis == 'y':
        lab.rotation_euler = (math.radians(90), 0, math.radians(180))
    elif sgn < 0:
        lab.rotation_euler = (math.radians(90), 0, math.radians(-90))
for (ax, sg) in [('y', -1), ('y', 1), ('x', -1), ('x', 1)]:
    if VIEW in ("receiver", "call") and (ax, sg) == ('y', -1):
        continue                                     # the door stands open for the close shot
    side(ax, sg)
if VIEW in ("receiver", "call"):                     # the open door, swung out on its right-hand hinge
    hinge = bpy.data.objects.new("hinge", None); link(hinge); hinge.location = (KX + W2, KY - W2, 0)
    parts = [H.box((-0.45, -0.02, 0.62), (0.9, 0.06, 0.5), REDD, bevel=0.005)]
    for u in (-0.75, -0.55, -0.35, -0.15):
        parts.append(H.box((u, -0.02, 1.7), (0.03, 0.04, 1.66), RED, bevel=0.005))
    for z in [0.9 + k * 0.2 for k in range(9)]:
        parts.append(H.box((-0.45, -0.02, z), (0.9, 0.04, 0.03), RED, bevel=0.005))
    for p_ in parts: p_.parent = hinge
    hinge.rotation_euler = (0, 0, math.radians(-75))
H.box((KX, KY, 2.88), (1.14, 1.14, 0.16), RED, bevel=0.03)                                  # roof
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.62, location=(KX, KY, 2.92)); dome = bpy.context.active_object
dome.scale = (1, 1, 0.32); dome.data.materials.append(RED); bpy.ops.object.shade_smooth(); H.to_set(dome)
H.box((KX + 0.36, KY - 0.52, 1.25), (0.04, 0.04, 0.1), BRASS, bevel=0.005)                  # door handle
# inside: the telephone on the back wall, the coin box with buttons A and B, a directory on a shelf
IY = KY + 0.42
H.box((KX, IY - 0.02, 1.35), (0.3, 0.06, 0.4), BLACK, bevel=0.02)                            # coin box
H.box((KX - 0.07, IY - 0.06, 1.22), (0.08, 0.02, 0.06), BRASS, bevel=0.005); H.box((KX + 0.07, IY - 0.06, 1.22), (0.08, 0.02, 0.06), BRASS, bevel=0.005)
H.label("A      B", (KX, IY - 0.075, 1.22), 0.04, BLACK, font=H.S['sans'], ext=0.001)
H.box((KX, IY - 0.02, 1.68), (0.22, 0.06, 0.22), BLACK, bevel=0.02)                          # the phone body
H.cyl((KX, IY - 0.06, 1.7), 0.07, 0.02, H.flat("dial", (0.9, 0.88, 0.8)), rot=(math.radians(90), 0, 0), v=24)
H.box((KX + 0.14, IY - 0.04, 1.8), (0.04, 0.05, 0.06), BLACK, bevel=0.005)                  # the empty hook
H.box((KX - 0.3, IY - 0.1, 0.95), (0.3, 0.22, 0.03), H.flat("shelf", (0.45, 0.25, 0.1)), bevel=0)
H.box((KX - 0.3, IY - 0.1, 1.0), (0.24, 0.18, 0.06), H.flat("directory", (0.85, 0.7, 0.3)), bevel=0.005)
# the receiver hangs on its cord, swung a little to one side
top = Vector((KX + 0.12, IY - 0.06, 1.62)); rec = Vector((KX + 0.2, IY - 0.12, 0.95))
pts = [top + (rec - top) * (k / 10) + Vector((0.03 * math.sin(k * 1.9), -0.02 * math.sin(k * 1.3), 0)) for k in range(11)]
from ep08_lib import tube as _tube
cord = _tube("cord", [tuple(p) for p in pts], 0.008, BLACK); H.to_set(cord)
_rp = [cord]
for (dz, r) in [(0.0, 0.035), (-0.16, 0.035)]:
    _rp.append(H.ball(tuple(rec + Vector((0, 0, dz))), r * 1.4, BLACK, scale=(1, 0.8, 1.1)))
_rp.append(H.cyl(tuple(rec + Vector((0, 0, -0.08))), 0.02, 0.18, BLACK, v=12))
_piv = bpy.data.objects.new("receiver", None); bpy.context.scene.collection.objects.link(_piv); _piv.location = top
for o_ in _rp:
    o_.parent = _piv; o_.matrix_parent_inverse = __import__('mathutils').Matrix.Translation(-top)   # (matrix_world is stale here)
_kl = light('POINT', (KX, KY - 0.1, 2.6), 55, (1.0, 0.82, 0.55), soft=0.1); _kl.name = "kiosklamp"     # the kiosk's own lamp

# the gas lamp beside it, a cold fog of moonlight, a dark sky
H.cyl((1.45, 1.75, 1.9), 0.045, 3.8, IRON, v=12)
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.14, radius2=0.24, depth=0.4, location=(1.45, 1.75, 3.9))
lm = bpy.context.active_object; lm.data.materials.append(H.emit("lampglass", (1.0, 0.78, 0.42), 9)); H.to_set(lm)
_gl = light('POINT', (1.45, 1.6, 3.75), 500, (1.0, 0.62, 0.28), soft=0.15); _gl.name = "gaslamp"
H.sky()
moon = light('SUN', (0, 0, 10), 0.7, (0.45, 0.58, 1.0)); moon.rotation_euler = (math.radians(55), 0, math.radians(200))
light('AREA', (-2.0, -3.0, 3.0), 120, (0.35, 0.48, 1.0), rot=(math.radians(65), 0, math.radians(-30)), size=5)
H.ink_lines(3.0)

if VIEW == "call":         # shot 27 (flashback): Wallace inside the box, the receiver at his ear
    K.person("wallace", "wallace", "smirk", loc=(KX + 0.05, KY - 0.02, 0.38), rot=10, legs="stand", armL="carry", propL="case",
             armR=((0.0, -0.04, 0.30), (1, 0.2, -0.6)), turn=-10)
    H.key((KX, KY - 0.1, 1.45), (KX - 0.6, KY - 1.6, 2.2), 500, color=(0.6, 0.72, 1.0))
    camera((KX - 0.2, KY - 1.6, 1.45), (KX, KY, 1.4), lens=32)
elif VIEW == "far":         # shot 36 start: the empty box in the fog, under the lamp
    camera((-0.9, -3.6, 1.2), (0.05, 2.2, 1.65), lens=26)
elif VIEW == "receiver":  # shot 36 end: through the door bars, the receiver hanging off the hook
    camera((KX - 0.15, KY - 1.15, 1.4), (KX + 0.08, IY, 1.3), lens=30)
H.finish(OUT, mist=((0.14, 0.20, 0.40), 2.5, 9.0, 0.55) if VIEW == "far" else None)
