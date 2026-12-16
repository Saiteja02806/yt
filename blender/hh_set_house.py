# Episode 8, set D: Wallace's terraced house (Wolverton Street, Anfield), January 1931, Ricks LOOK B.
# Non-graphic: Julia is never shown. Shots 20 (the door ajar), 21 (his face in the hall; behind him, down the hall,
# the open, empty cash box on the kitchen floor), 22 (police at the door), 34 (his bowler on an empty chair, rain).
#   blender -b --factory-startup --python hh_set_house.py -- OUT.png VIEW [samples]    VIEW: door | face | police | hat
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//house.png"
VIEW = argv[1] if len(argv) > 1 else "door"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
random.seed(9)
DAY = (VIEW == "hat")

BRICK = H.brick("brick", (0.42, 0.14, 0.07), (0.34, 0.11, 0.05), (0.15, 0.10, 0.09))
STONE = H.flat("stone", (0.62, 0.58, 0.50))
CREAM = H.flat("cream", (0.90, 0.85, 0.70))
IRON = H.flat("iron", (0.05, 0.05, 0.06), 0.5)
BRASS = H.flat("brass", (0.92, 0.70, 0.28), 0.3, 0.5)
DOOR = H.flat("door29", (0.10, 0.26, 0.16))
WALLP = H.flat("wallpaper", (0.62, 0.52, 0.32))
WALLP2 = H.flat("wallstripe", (0.50, 0.40, 0.22))
DADO = H.flat("dado", (0.36, 0.18, 0.08))
DARKWIN = H.flat("windark", (0.06, 0.09, 0.20), 0.1, 0.5)
GLOWWIN = H.emit("winlit", (1.0, 0.62, 0.25), 2.0)

def lino(name, a, b, scale):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    c = N.new('ShaderNodeTexChecker'); c.inputs['Color1'].default_value = (*a, 1); c.inputs['Color2'].default_value = (*b, 1); c.inputs['Scale'].default_value = scale
    tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], c.inputs['Vector']); L.new(c.outputs['Color'], N['Principled BSDF'].inputs['Base Color'])
    N['Principled BSDF'].inputs['Roughness'].default_value = 0.4
    return m

# ------------------------------------------------------------------ outside: three terraced fronts, no. 29 in the middle (facade at y = 0)
H.box((0, -3.0, -0.03), (24, 8, 0.06), H.flat("road", (0.12, 0.12, 0.15)), bevel=0)
H.box((0, -0.9, 0.07), (24, 1.8, 0.14), H.flat("pave", (0.36, 0.36, 0.38), 0.4), bevel=0)
H.box((0, -1.82, 0.08), (24, 0.16, 0.16), STONE, bevel=0.02)
for k in range(-12, 13):
    H.box((k * 0.9, -0.9, 0.145), (0.02, 1.8, 0.01), H.flat("joint", (0.2, 0.2, 0.22)), bevel=0)
# the whole terrace front is ONE brick wall with the doorway cut out. (Separate touching boxes made seams at
# x = -1.6 / 1.4 and round the door; Freestyle's ink lines flickered on those hidden seams - v1 at 0:32.)
_wall = H.box((-0.1, 0.25, 3.0), (9.0, 0.5, 6.0), BRICK, bevel=0, name="terrace")
_cut = H.box((0.0, 0.25, 1.05), (0.96, 0.8, 2.3), BRICK, bevel=0, name="doorcut")      # its edges sit inside the cream frame
_b = _wall.modifiers.new("door", 'BOOLEAN'); _b.operation = 'DIFFERENCE'; _b.object = _cut; _b.solver = 'EXACT'
bpy.context.view_layer.objects.active = _wall; bpy.ops.object.modifier_apply(modifier="door")
bpy.data.objects.remove(_cut, do_unlink=True)
for i, x0 in enumerate((-4.6, -1.6, 1.4)):       # each house is 3.0 wide; no. 29's door is at x = 0
    w = 3.0
    for (wx, wz) in (((0.98 if x0 == -1.6 else x0 + 2.25), 1.5), (x0 + 0.9, 4.2), (x0 + 2.25, 4.2)):
        lit = (i != 1) and random.random() < 0.5
        H.box((wx, -0.03, wz), (0.95, 0.08, 1.35), CREAM, bevel=0.01)
        H.box((wx, -0.06, wz), (0.8, 0.04, 1.2), GLOWWIN if lit else DARKWIN, bevel=0)
        H.box((wx, -0.09, wz), (0.86, 0.03, 0.05), CREAM, bevel=0); H.box((wx, -0.09, wz), (0.04, 0.03, 1.2), CREAM, bevel=0)
        H.box((wx, -0.14, wz - 0.72), (1.05, 0.2, 0.08), STONE, bevel=0.01)
    if x0 != -1.6:
        H.box((x0 + 0.75, -0.02, 1.2), (0.95, 0.08, 2.3), CREAM, bevel=0.01)
        H.box((x0 + 0.75, -0.06, 1.15), (0.82, 0.04, 2.15), H.flat("ndoor%d" % i, [(0.45, 0.06, 0.06), (0.08, 0.14, 0.38)][i // 2]), bevel=0.01)
H.box((0, 0.0, 6.05), (9.2, 0.6, 0.12), STONE, bevel=0.01)
# no. 29: the frame, the fanlight, the number, the step, and the door standing ajar (hinged on the left)
H.box((0.0, -0.02, 2.2), (1.0, 0.1, 0.1), CREAM, bevel=0.01)
for sx in (-1, 1):
    H.box((sx * 0.5, -0.02, 1.1), (0.08, 0.1, 2.2), CREAM, bevel=0.01)
H.box((0.0, -0.05, 2.38), (0.8, 0.04, 0.26), DARKWIN, bevel=0)
H.label("29", (0.0, -0.08, 2.38), 0.13, BRASS, font=H.S['serif'], ext=0.002)
H.box((0.0, -0.3, 0.2), (1.1, 0.5, 0.12), STONE, bevel=0.01)
OPEN = 0 if DAY else (95 if VIEW == "face" else 38)
door = H.box((0.42, 0.0, 1.08), (0.84, 0.06, 2.1), DOOR, bevel=0.01)
door.data.transform(__import__('mathutils').Matrix.Translation((0.0, 0, 0)))
pivot = bpy.data.objects.new("hinge", None); link(pivot); pivot.location = (-0.44, 0.02, 0)
door.location = (0.42 + 0.44, -0.02, 1.08); door.parent = pivot; pivot.rotation_euler = (0, 0, math.radians(OPEN))        # opens INWARD into the hall
for dz in (0.55, 1.55):
    p_ = H.box((0.42 + 0.44, -0.06, dz), (0.6, 0.02, 0.7), H.flat("dpanel", (0.14, 0.34, 0.22)), bevel=0.005); p_.parent = pivot
kn = H.ball((0.42 + 0.44 + 0.3, -0.07, 1.1), 0.04, BRASS); kn.parent = pivot
lb = H.box((0.42 + 0.44, -0.07, 1.4), (0.24, 0.02, 0.05), BRASS, bevel=0.004); lb.parent = pivot    # letterbox

# ------------------------------------------------------------------ inside: the hallway, the stairs, the parlour door, the kitchen
HL = 5.0
# the hall's floor, walls and ceiling start 0.06 INSIDE the brick wall: flush with the facade (y = 0) their front faces
# z-fought with the wall front and a light bar blinked above the door (v1 at 0:32)
H.box((0.0, HL / 2 + 0.06, 0.0), (1.3, HL - 0.12, 0.04), lino("hall_lino", (0.55, 0.20, 0.12), (0.85, 0.78, 0.62), 6.0), bevel=0)
H.box((-0.6, HL / 2 + 0.5, 1.35), (0.06, HL - 1.0, 2.7), WALLP, bevel=0)                  # left wall past the parlour door
H.box((-0.6, 0.35, 1.35), (0.06, 0.5, 2.7), WALLP, bevel=0)
H.box((-0.6, 0.85, 2.45), (0.06, 0.5, 0.5), WALLP, bevel=0)                               # over the parlour doorway
H.box((0.6, HL / 2 + 0.06, 1.35), (0.06, HL - 0.12, 2.7), WALLP, bevel=0)
for k in range(12):                                                                          # wallpaper stripes
    H.box((0.565, 0.2 + k * 0.4, 1.9), (0.01, 0.06, 1.6), WALLP2, bevel=0)
    H.box((-0.565, 1.3 + k * 0.3, 1.9), (0.01, 0.05, 1.6), WALLP2, bevel=0)
for sx in (-1, 1):
    H.box((sx * 0.57, HL / 2 + 0.06, 1.0), (0.03, HL - 0.12, 0.06), DADO, bevel=0)
    H.box((sx * 0.57, HL / 2 + 0.06, 0.08), (0.03, HL - 0.12, 0.16), DADO, bevel=0)
H.box((0.0, HL / 2 + 0.06, 2.72), (1.3, HL - 0.12, 0.04), CREAM, bevel=0)
# the parlour doorway on the left, its door half open into the dark front room (Julia is never shown)
H.box((-0.62, 0.85, 1.05), (0.04, 0.6, 2.1), H.flat("dark", (0.01, 0.01, 0.02)), bevel=0)
pd = H.box((-0.85, 0.65, 1.05), (0.5, 0.05, 2.05), H.flat("pdoor", (0.30, 0.15, 0.07)), bevel=0.01, rot=(0, 0, math.radians(60)))
# stairs on the right with a banister
for k in range(9):
    H.box((0.33, 1.6 + k * 0.28, 0.12 + k * 0.24), (0.5, 0.3, 0.06), DADO, bevel=0.01)
H.cyl((0.08, 1.6, 0.55), 0.05, 1.1, DADO, v=12); H.ball((0.08, 1.6, 1.12), 0.07, DADO)
bn = H.cyl((0.08, 2.75, 1.55), 0.03, 2.75, DADO, v=10); bn.rotation_euler = (math.radians(-50), 0, 0)
# coat hooks, a hall stand, a gas bracket
H.box((-0.55, 3.6, 1.7), (0.03, 0.8, 0.08), DADO, bevel=0)
for k in range(3):
    H.cyl((-0.5, 3.35 + k * 0.25, 1.68), 0.015, 0.1, BRASS, rot=(0, math.radians(90), 0), v=8)
H.ball((-0.47, 3.6, 1.52), 0.11, H.flat("scarf", (0.6, 0.12, 0.1)), scale=(0.5, 1.5, 1.2))
H.cyl((0.53, 3.2, 2.05), 0.015, 0.2, BRASS, rot=(0, math.radians(90), 0), v=8)
H.ball((0.43, 3.2, 2.12), 0.07, H.emit("gasglow", (1.0, 0.75, 0.4), 6 if not DAY else 0.5))
light('POINT', (0.4, 3.2, 2.1), 60 if not DAY else 5, (1.0, 0.66, 0.32), soft=0.1)
# the kitchen at the end: lit by its gas lamp; the range, a table and chairs, the shelf, and the cash box on the floor
H.box((0.0, HL + 1.5, 0.0), (3.0, 3.0, 0.04), lino("kit_lino", (0.30, 0.40, 0.30), (0.75, 0.72, 0.55), 5.0), bevel=0)
H.box((0.0, HL + 3.0, 1.35), (3.0, 0.06, 2.7), H.flat("kitwall", (0.55, 0.62, 0.48)), bevel=0)
for sx in (-1, 1):
    H.box((sx * 1.5, HL + 1.5, 1.35), (0.06, 3.0, 2.7), H.flat("kitwall", (0.55, 0.62, 0.48)), bevel=0)
    H.box((sx * 0.98, HL, 1.35), (1.0, 0.06, 2.7), WALLP, bevel=0)                    # the hall's end wall with the doorway
H.box((0.0, HL, 2.4), (1.0, 0.06, 0.6), WALLP, bevel=0)
H.box((0.0, HL + 1.5, 2.72), (3.0, 3.0, 0.04), CREAM, bevel=0)
H.box((0.9, HL + 2.7, 0.55), (1.0, 0.5, 1.1), H.flat("range", (0.06, 0.06, 0.07), 0.4), bevel=0.02)       # black kitchen range
H.box((0.9, HL + 2.45, 0.75), (0.5, 0.02, 0.35), H.emit("fire", (1.0, 0.45, 0.15), 3.0), bevel=0)
H.box((-0.6, HL + 1.6, 0.75), (0.9, 0.6, 0.05), H.flat("table", (0.55, 0.36, 0.18)), bevel=0.01)
for (dx, dy) in [(-0.4, -0.25), (0.4, -0.25), (-0.4, 0.25), (0.4, 0.25)]:
    H.box((-0.6 + dx, HL + 1.6 + dy, 0.37), (0.05, 0.05, 0.74), H.flat("table", (0.55, 0.36, 0.18)), bevel=0)
H.box((-0.9, HL + 2.95, 1.75), (1.0, 0.25, 0.04), DADO, bevel=0)                                          # shelf
for k in range(4):
    H.ball((-1.3 + k * 0.25, HL + 2.92, 1.85), 0.07, H.flat("crock%d" % k, [(0.9, 0.9, 0.85), (0.3, 0.45, 0.75), (0.9, 0.9, 0.85), (0.75, 0.3, 0.25)][k]), scale=(1, 1, 0.8))
# the cash box: open, empty, on the floor (fact: the insurance cash box was found in the kitchen, money gone)
CB = Vector((0.15, HL + 0.9, 0.0))
H.box(tuple(CB + Vector((0, 0, 0.06))), (0.32, 0.22, 0.12), H.flat("cashbox", (0.10, 0.20, 0.12), 0.4), bevel=0.01)
lid = H.box(tuple(CB + Vector((0, 0.13, 0.2))), (0.32, 0.02, 0.22), H.flat("cashbox", (0.10, 0.20, 0.12), 0.4), bevel=0.01, rot=(math.radians(-20), 0, 0))
H.box(tuple(CB + Vector((0, 0, 0.115))), (0.28, 0.18, 0.01), H.flat("cbinside", (0.03, 0.03, 0.04)), bevel=0)
H.box((-0.55, HL + 2.98, 2.0), (0.9, 0.04, 0.9), DARKWIN if not DAY else H.emit("daywin", (0.50, 0.58, 0.70), 0.9), bevel=0)   # kitchen window
for (bx, bz, sx_, sz_) in [(-0.55, 2.47, 1.0, 0.07), (-0.55, 1.53, 1.0, 0.07), (-1.03, 2.0, 0.07, 1.0), (-0.07, 2.0, 0.07, 1.0)]:
    H.box((bx, HL + 2.95, bz), (sx_, 0.05, sz_), CREAM, bevel=0.01)          # a window FRAME (four bars), not a solid board
light('POINT', (0.0, HL + 1.5, 2.3), 140 if not DAY else 20, (1.0, 0.66, 0.32), soft=0.15)
H.ball((0.0, HL + 1.5, 2.45), 0.08, H.emit("kgas", (1.0, 0.75, 0.4), 6 if not DAY else 0.4))

# ------------------------------------------------------------------ sky and street light
if DAY:
    H.sky(top=(0.30, 0.36, 0.48), horizon=(0.55, 0.60, 0.68))
else:
    H.sky()
    H.cyl((2.6, -1.6, 1.9), 0.045, 3.8, IRON, v=12)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.14, radius2=0.24, depth=0.4, location=(2.6, -1.6, 3.9))
    lm = bpy.context.active_object; lm.data.materials.append(H.emit("lampglass", (1.0, 0.78, 0.42), 9)); H.to_set(lm)
    light('POINT', (2.6, -1.6, 3.8), 600, (1.0, 0.62, 0.28), soft=0.15)
    moon = light('SUN', (0, 0, 10), 0.8, (0.45, 0.58, 1.0)); moon.rotation_euler = (math.radians(55), 0, math.radians(200))
H.ink_lines(3.0)

# ------------------------------------------------------------------ shots
if VIEW == "door":       # shot 20: the front door stands ajar, dark inside; Wallace reaches to push it open
    K.person("wallace", "wallace", "puzzled", loc=(-0.35, -0.75, 0.14), rot=-160, legs="step", armR="reach", armL="carry", propL="case", lean=6)
    H.key((-0.35, -0.75, 1.3), (1.6, -2.6, 1.9), 500)
    camera((0.9, -2.9, 1.25), (-0.1, 0.0, 1.35), lens=24)
elif VIEW == "client":   # v2: Wallace the insurance man at a neighbour's door; she takes the policy, he pockets the coins
    K.person("client", "client", "smile", loc=(2.15, -0.38, 0.26), rot=-10, legs="stand", armR="down", armL="hips")
    K.person("wallace", "wallace", "happy", loc=(1.25, -0.85, 0.14), rot=-35, legs="stand", armR="show", propR="note", armL="carry", propL="case", lean=4)
    H.key((1.9, -0.6, 1.3), (0.6, -2.8, 2.0), 650)
    camera((1.75, -3.0, 1.2), (1.75, -0.5, 1.15), lens=26)
elif VIEW == "face":     # shot 21: his face in the hall, frozen; behind him down the hall, the open empty cash box
    K.person("wallace", "wallace", "shock", loc=(-0.28, 0.8, 0.0), rot=8, legs="stand", armR="down", armL="carry", propL="case", turn=-14, tilt=4)
    H.key((-0.28, 0.8, 1.25), (-0.2, -0.8, 1.6), 380, color=(0.55, 0.68, 1.0))               # cold moonlight through the door
    cam = camera((0.1, -0.55, 1.2), (-0.05, 1.6, 1.02), lens=28)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 1.4; cam.data.dof.aperture_fstop = 2.2
elif VIEW == "police":   # shot 22: police at the door with lanterns; the detective in a long coat
    K.person("detective", "detective", "stern", loc=(-0.2, -0.75, 0.14), rot=-15, legs="stand", armR="point_fwd", armL="hips", lean=4)
    K.person("bobby1", "constable", "stern", loc=(0.85, -1.15, 0.14), rot=20, legs="stand", armR="hold", propR="lantern", armL="down")
    K.person("bobby2", "constable", "unsure", loc=(-1.25, -1.3, 0.14), rot=-25, legs="step", armL="hold", propL="lantern", armR="down")
    H.key((-0.2, -0.75, 1.3), (0.6, -3.0, 1.8), 600)
    camera((0.2, -4.6, 1.35), (0.0, -0.4, 1.55), lens=22)
elif VIEW == "hat":      # shot 34: two years later, his bowler on an empty chair by the kitchen window, rain on the glass
    ch = bpy.data.objects.new("chair", None); link(ch)
    CHM = H.flat("chair", (0.40, 0.22, 0.10))
    parts = [H.box((0, 0, 0.45), (0.42, 0.42, 0.04), CHM)]
    for (dx, dy) in [(-0.18, -0.18), (0.18, -0.18), (-0.18, 0.18), (0.18, 0.18)]:
        parts.append(H.box((dx, dy, 0.22), (0.035, 0.035, 0.45), CHM))
    for dx in (-0.18, 0.18):
        parts.append(H.box((dx, 0.19, 0.72), (0.035, 0.035, 0.55), CHM))
    parts.append(H.box((0, 0.19, 0.95), (0.4, 0.03, 0.1), CHM))
    for p_ in parts: p_.parent = ch
    ch.location = (-0.1, HL + 2.5, 0.0); ch.rotation_euler = (0, 0, math.radians(-10))
    H.ball((-0.1, HL + 2.45, 0.56), 0.16, H.flat("bowler", (0.08, 0.08, 0.09), 0.4), scale=(1, 1, 0.75))
    H.cyl((-0.1, HL + 2.45, 0.5), 0.24, 0.015, H.flat("bowler", (0.08, 0.08, 0.09), 0.4), v=32)
    H.cyl((-0.1, HL + 2.45, 0.535), 0.165, 0.04, H.flat("band", (0.75, 0.10, 0.12)), v=32)
    for _ in range(26):                                                                 # rain running down the glass
        H.box((-0.55 + random.uniform(-0.42, 0.42), HL + 2.93, 2.0 + random.uniform(-0.35, 0.35)), (0.008, 0.01, random.uniform(0.06, 0.2)), H.flat("rain", (0.85, 0.9, 1.0), 0.05, 0.8), bevel=0)
    for (bx, bz, sx_, sz_) in [(-0.55, 2.0, 0.04, 0.9), (-0.55, 2.0, 0.9, 0.04)]:
        H.box((bx, HL + 2.93, bz), (sx_, 0.03, sz_), CREAM, bevel=0)
    light('AREA', (-0.55, HL + 3.6, 2.0), 260, (0.75, 0.82, 1.0), rot=(math.radians(90), 0, math.radians(180)), size=1.2)
    camera((0.3, HL + 0.85, 1.05), (-0.3, HL + 2.6, 1.25), lens=24)
H.finish(OUT, mist=((0.12, 0.18, 0.38), 6.0, 25.0, 0.35) if not DAY else None)
