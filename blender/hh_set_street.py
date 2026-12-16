# Episode 8, set A: a Liverpool street at night, January 1931 (Menlove Gardens), in the Ricks LOOK B.
# Shots 1, 2, 4, 14-19, 27-28 (and a day version later). Run:
#   blender -b --factory-startup --python hh_set_street.py -- OUT.png VIEW [samples]
#   VIEW: hook (shot 1), wide (shot 4), pole (shot 15), ask (shot 16)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector
from ep08_lib import camera, light, link
import hh_set as H
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//street.png"
VIEW = argv[1] if len(argv) > 1 else "hook"
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
sc = H.begin(SAMPLES)
random.seed(5)

# ------------------------------------------------------------------ palette (warm lamps against a deep blue night)
BRICK = H.brick("brick", (0.46, 0.15, 0.07), (0.38, 0.11, 0.05), (0.16, 0.10, 0.09))
BRICK2 = H.brick("brick2", (0.40, 0.17, 0.10), (0.33, 0.13, 0.08), (0.15, 0.10, 0.09))
STONE = H.flat("stone", (0.62, 0.58, 0.50))
CREAM = H.flat("cream", (0.90, 0.85, 0.70))
SLATE = H.flat("slate", (0.16, 0.17, 0.24))
IRON = H.flat("iron", (0.05, 0.05, 0.06), 0.5)
PAVE = H.flat("pave", (0.36, 0.36, 0.38), 0.4)
GLOWWIN = H.emit("winlit", (1.0, 0.62, 0.25), 3.0)
DARKWIN = H.flat("windark", (0.06, 0.09, 0.20), 0.1, 0.5)
CURTAIN = H.flat("curtain", (0.62, 0.12, 0.10))
DOORS = [H.flat("door1", (0.10, 0.30, 0.18)), H.flat("door2", (0.45, 0.06, 0.06)), H.flat("door3", (0.08, 0.14, 0.38)), H.flat("door4", (0.12, 0.10, 0.08))]
BRASS = H.flat("brass", (0.92, 0.70, 0.28), 0.3, 0.5)
RED = H.flat("phonered", (0.78, 0.06, 0.06), 0.4, 0.3)

# ------------------------------------------------------------------ road: real cobbles near the camera, rails, kerb
me = bpy.data.meshes.new("cobbles"); bm = bmesh.new()
mats = [H.flat("cob1", (0.30, 0.30, 0.34), 0.25, 0.4), H.flat("cob2", (0.24, 0.24, 0.28), 0.25, 0.4), H.flat("cob3", (0.36, 0.34, 0.36), 0.25, 0.4)]
for row in range(int(6.4 / 0.16)):
    y = -5.2 + row * 0.16
    off = (row % 2) * 0.11
    x = -6.0 + off
    while x < 7.0:
        w = 0.19 + random.uniform(-0.02, 0.02); d = 0.14; h = 0.05 + random.uniform(0, 0.02)
        res = bmesh.ops.create_cube(bm, size=1.0)
        vs = res['verts']
        for v in vs:
            v.co.x = v.co.x * w + x + random.uniform(-0.008, 0.008); v.co.y = v.co.y * d + y; v.co.z = v.co.z * h + h / 2 - 0.02
        mi = random.randrange(3)
        for f in {f for v in vs for f in v.link_faces}:
            f.material_index = mi
        x += 0.22
bm.to_mesh(me); bm.free()
cob = bpy.data.objects.new("cobbles", me); link(cob); H.to_set(cob)
for m in mats: me.materials.append(m)
bv = cob.modifiers.new("b", 'BEVEL'); bv.width = 0.018; bv.segments = 2
H.box((0, -1.6, -0.03), (40, 14, 0.06), H.flat("roadbase", (0.10, 0.10, 0.13)), bevel=0)
for y in (-2.3, -0.86):                                   # tram rails, shiny
    H.box((0, y, 0.035), (40, 0.07, 0.03), H.flat("rail", (0.75, 0.75, 0.78), 0.15, 0.9), bevel=0.005)
# puddles that catch the lamp
for (px, py, sx, sy) in [(-0.7, -0.4, 1.4, 0.5), (1.6, -1.2, 1.0, 0.35), (-2.6, -2.0, 1.2, 0.4)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1, depth=0.004, location=(px, py, 0.075))
    pd = bpy.context.active_object; pd.scale = (sx, sy, 1); pd.data.materials.append(H.flat("puddle", (0.04, 0.06, 0.12), 0.03, 1.0))
# pavement: big flagstones with a stone kerb
H.box((0, 1.25, 0.08), (40, 0.22, 0.16), STONE, bevel=0.02)
for k in range(-20, 21):
    for j, yy in enumerate((1.85, 2.55)):
        H.box((k * 1.0 + (0.5 if j else 0), yy, 0.08), (0.98, 0.68, 0.14), PAVE, bevel=0.01)

# ------------------------------------------------------------------ the terrace (front wall at y = 3.0)
def house(x0, w, idx, shop=False):
    br = BRICK if idx % 2 else BRICK2
    H.box((x0 + w / 2, 3.6, 3.2), (w - 0.02, 1.2, 6.4), br, bevel=0)
    H.box((x0 + 0.02, 2.98, 3.2), (0.06, 0.06, 6.4), H.flat("pier", (0.30, 0.10, 0.05)), bevel=0)      # party wall line
    H.box((x0 + w / 2, 2.97, 6.42), (w, 0.16, 0.12), STONE, bevel=0.01)                              # cornice
    # roof and chimney stack
    vs = [(x0, 2.92, 6.48), (x0 + w, 2.92, 6.48), (x0 + w, 4.0, 7.6), (x0, 4.0, 7.6)]
    mm = bpy.data.meshes.new("roof"); mm.from_pydata(vs, [], [(0, 1, 2, 3)]); mm.update()
    ro = bpy.data.objects.new("roof", mm); link(ro); ro.data.materials.append(SLATE); H.to_set(ro)
    H.box((x0 + w - 0.5, 3.8, 8.0), (0.7, 0.5, 1.2), br, bevel=0)
    for c in (-0.16, 0.16):
        H.cyl((x0 + w - 0.5 + c, 3.8, 8.75), 0.09, 0.32, H.flat("pot", (0.62, 0.30, 0.14)), v=16)
    # upper floor: two sash windows
    for wx in (x0 + w * 0.3, x0 + w * 0.72):
        window(wx, 4.6, random.random() < 0.45)
    if shop:
        # the newsagent: a big lit shop window, a sign board, papers in the window
        H.box((x0 + w / 2, 2.9, 2.75), (w - 0.3, 0.12, 0.5), H.flat("fascia", (0.10, 0.22, 0.14)), bevel=0.01)
        H.label("NEWSAGENT", (x0 + w / 2, 2.83, 2.75), 0.3, H.flat("gold", (0.95, 0.78, 0.32), 0.3), font=H.S['serif'])
        H.box((x0 + w * 0.38, 2.95, 1.45), (w * 0.56, 0.06, 1.9), H.emit("shopglow", (1.0, 0.74, 0.42), 0.45), bevel=0)
        H.box((x0 + w * 0.38, 2.92, 1.45), (w * 0.6, 0.05, 2.0), CREAM, bevel=0.01).scale = (1, 1, 1)
        for k in range(5):
            H.box((x0 + 0.5 + k * 0.42, 2.88, 0.95 + (k % 2) * 0.35), (0.3, 0.02, 0.4), H.flat("paper%d" % k, (0.95, 0.93, 0.86)), bevel=0)
            H.label(["ECHO", "NEWS", "EXPRESS", "POST", "MAIL"][k], (x0 + 0.5 + k * 0.42, 2.86, 1.08 + (k % 2) * 0.35), 0.06, IRON, font=H.S['sans'], ext=0.001)
        H.box((x0 + w * 0.84, 2.94, 1.15), (0.85, 0.08, 2.2), DOORS[1], bevel=0.01)
        light('AREA', (x0 + w * 0.38, 2.4, 1.6), 70, (1.0, 0.68, 0.34), rot=(math.radians(90), 0, 0), size=2.0)
    else:
        window(x0 + w * 0.3, 1.75, random.random() < 0.5, tall=True)
        door(x0 + w * 0.74, idx)

def window(x, z, lit, tall=False):
    hgt = 1.5 if tall else 1.25
    H.box((x, 2.97, z), (0.92, 0.1, hgt + 0.14), CREAM, bevel=0.01)                                   # frame
    H.box((x, 2.93, z), (0.78, 0.04, hgt), GLOWWIN if lit else DARKWIN, bevel=0)
    H.box((x, 2.9, z), (0.86, 0.03, 0.05), CREAM, bevel=0)                                            # sash bar
    H.box((x, 2.9, z), (0.04, 0.03, hgt), CREAM, bevel=0)
    H.box((x, 2.88, z - hgt / 2 - 0.1), (1.05, 0.2, 0.08), STONE, bevel=0.01)                           # sill
    if lit:
        for sx in (-1, 1):
            H.box((x + sx * 0.3, 2.9, z + 0.05), (0.18, 0.02, hgt - 0.1), CURTAIN, bevel=0)
        light('POINT', (x, 2.5, z), 25, (1.0, 0.62, 0.28), soft=0.2)

def door(x, idx):
    H.box((x, 2.98, 1.25), (1.05, 0.1, 2.4), CREAM, bevel=0.01)
    H.box((x, 2.93, 1.15), (0.85, 0.06, 2.2), DOORS[idx % 4], bevel=0.01)
    H.box((x, 2.9, 2.18), (0.7, 0.03, 0.22), GLOWWIN if idx % 3 == 0 else DARKWIN, bevel=0)           # fanlight
    for dz in (0.55, 1.55):
        H.box((x, 2.89, dz), (0.6, 0.02, 0.7), H.flat("panel%d" % (idx % 4), tuple(c * 1.25 for c in DOORS[idx % 4].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3])), bevel=0.005)
    H.ball((x + 0.3, 2.86, 1.15), 0.04, BRASS)
    H.label(str(20 + idx * 2), (x, 2.86, 2.0), 0.09, BRASS, font=H.S['serif'], ext=0.002)
    H.box((x, 2.75, 0.2), (1.1, 0.5, 0.12), STONE, bevel=0.01)                                         # step

x = -9.0
for i in range(7):
    if i == 5:                                  # the side street: a gap with a far terrace and its own pavement
        H.box((x + 1.6, 7.0, 0.06), (3.2, 8.0, 0.12), PAVE, bevel=0)
        H.box((x + 1.6, 7.0, 0.03), (1.6, 8.0, 0.06), H.flat("roadbase2", (0.12, 0.12, 0.15)), bevel=0)
        H.box((x + 1.6, 11.2, 3.0), (3.2, 0.5, 6.0), BRICK2, bevel=0)
        for wx in (x + 0.8, x + 2.4):
            H.box((wx, 10.93, 4.2), (0.7, 0.05, 1.0), GLOWWIN if wx > x + 1 else DARKWIN, bevel=0)
            H.box((wx, 10.93, 1.6), (0.7, 0.05, 1.0), DARKWIN, bevel=0)
        H.box((x + 0.05, 7.0, 3.2), (0.1, 8.0, 6.4), BRICK, bevel=0)                 # the end walls of the terrace
        H.box((x + 3.15, 7.0, 3.2), (0.1, 8.0, 6.4), BRICK2, bevel=0)
        x += 3.2
        continue
    house(x, 3.2, i, shop=(i == 2))
    x += 3.2

# the street sign on the wall: MENLOVE GARDENS WEST
# (v2: moved up to z 3.4 - at 2.85 it sat INSIDE the newsagent fascia and was never seen)
H.box((-1.2, 2.93, 3.4), (1.9, 0.05, 0.36), H.flat("signboard", (0.95, 0.94, 0.88)), bevel=0.01)
H.label("MENLOVE GARDENS WEST", (-1.2, 2.9, 3.4), 0.15, IRON, font=H.S['sans'], ext=0.002)

# ------------------------------------------------------------------ the gas lamp (the light source in frame)
LX, LY = 0.75, 1.45
H.cyl((LX, LY, 0.2), 0.12, 0.4, IRON, v=16); H.cyl((LX, LY, 1.9), 0.045, 3.4, IRON, v=12)
H.box((LX, LY, 3.4), (0.5, 0.05, 0.05), IRON, bevel=0)                                                # ladder bar
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.16, radius2=0.26, depth=0.42, location=(LX, LY, 3.75))
lam = bpy.context.active_object; lam.data.materials.append(H.emit("lampglass", (1.0, 0.78, 0.42), 9)); H.to_set(lam)
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.3, radius2=0.05, depth=0.16, location=(LX, LY, 4.04))
cap = bpy.context.active_object; cap.data.materials.append(IRON); H.to_set(cap)
light('POINT', (LX, LY, 3.7), 650, (1.0, 0.62, 0.28), soft=0.15)
sp = light('SPOT', (LX, LY, 3.6), 1400, (1.0, 0.64, 0.30), spot=100, blend=0.9, soft=0.2); sp.rotation_euler = (0, 0, 0); sp.rotation_euler.x = math.radians(180)

# the red telephone box down the street
PX, PY = 3.3, 2.05
H.box((PX, PY, 1.3), (0.95, 0.95, 2.5), RED, bevel=0.03)
H.box((PX, PY, 2.7), (1.05, 1.05, 0.3), RED, bevel=0.05)
H.box((PX, PY - 0.48, 2.62), (0.7, 0.02, 0.14), H.emit("phonesign", (1.0, 0.95, 0.85), 3.0), bevel=0)
H.label("TELEPHONE", (PX, PY - 0.5, 2.62), 0.085, IRON, font=H.S['sans'], ext=0.001)
for gz in (0.75, 1.25, 1.75):
    for gx in (-0.22, 0.0, 0.22):
        H.box((PX + gx, PY - 0.48, gz), (0.18, 0.02, 0.42), H.emit("phoneglass", (1.0, 0.86, 0.6), 1.2), bevel=0)
light('POINT', (PX, PY, 2.0), 60, (1.0, 0.85, 0.6), soft=0.2)

# the far corner pole: NORTH and SOUTH fingers, and an EMPTY bracket where EAST should be (shot 15)
FX, FY = 7.35, 1.55
H.cyl((FX, FY, 1.6), 0.05, 3.2, IRON, v=12); H.ball((FX, FY, 3.25), 0.08, IRON)
for (z, word, ang) in [(2.85, "NORTH", 0), (2.45, "SOUTH", 180)]:
    arm = H.box((FX + (0.62 if ang == 0 else -0.62), FY - 0.02, z), (1.1, 0.05, 0.24), H.flat("finger", (0.95, 0.94, 0.88)), bevel=0.01)
    H.label(word, (FX + (0.62 if ang == 0 else -0.62), FY - 0.06, z), 0.13, IRON, font=H.S['sans'], ext=0.002)
_brk = H.box((FX + 0.25, FY - 0.02, 2.05), (0.4, 0.04, 0.03), IRON, bevel=0); _brk.name = "bracket"   # the empty bracket
H.box((FX + 0.25, FY - 0.02, 1.88), (0.4, 0.04, 0.03), IRON, bevel=0)
for bx in (0.08, 0.42):
    H.box((FX + bx, FY - 0.02, 1.96), (0.03, 0.04, 0.2), IRON, bevel=0)

# street furniture near the camera: a post box, a bin, railings
H.cyl((-3.3, 1.8, 0.75), 0.24, 1.35, RED, v=32); H.ball((-3.3, 1.8, 1.43), 0.25, RED, scale=(1, 1, 0.45))
H.box((-3.3, 1.55, 1.05), (0.22, 0.02, 0.04), IRON, bevel=0)
H.cyl((-4.2, 1.7, 0.45), 0.25, 0.8, H.flat("bin", (0.30, 0.33, 0.30), 0.5), v=24)

def bicycle(x, y, rz):
    import mathutils
    BK = H.flat("bike", (0.08, 0.20, 0.12), 0.4)
    for dx in (-0.45, 0.45):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.025, location=(x + dx, y, 0.5), rotation=(math.radians(90), 0, 0))
        t = bpy.context.active_object; t.data.materials.append(IRON); H.to_set(t)
        H.cyl((x + dx, y, 0.5), 0.04, 0.06, IRON, rot=(math.radians(90), 0, 0), v=12)
    for (a, b) in [((-0.45, 0.5), (0.0, 0.5)), ((0.0, 0.5), (0.45, 0.5)), ((-0.45, 0.5), (-0.15, 0.95)), ((0.0, 0.5), (-0.15, 0.95)), ((-0.15, 0.95), (0.35, 0.95)), ((0.35, 0.95), (0.45, 0.5)), ((0.35, 0.95), (0.33, 1.1))]:
        p0 = Vector((x + a[0], y, a[1])); p1 = Vector((x + b[0], y, b[1])); d = p1 - p0
        c = H.cyl(tuple((p0 + p1) / 2), 0.022, d.length, BK, v=10)
        c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    H.box((x - 0.15, y, 1.0), (0.24, 0.1, 0.04), H.flat("saddle", (0.12, 0.08, 0.06)), bevel=0.01)
    H.cyl((x + 0.33, y, 1.12), 0.015, 0.42, IRON, rot=(math.radians(90), 0, 0), v=8)
bicycle(-5.4, 2.75, 0)
for (cx, cz) in [(-2.75, 0.33), (-2.75, 0.78), (-2.25, 0.33)]:
    H.box((cx, 2.55, cz), (0.45, 0.42, 0.42), H.flat("crate", (0.55, 0.36, 0.17)), bevel=0.01)
    H.box((cx, 2.33, cz), (0.45, 0.02, 0.06), H.flat("slat", (0.42, 0.26, 0.12)), bevel=0)
for k in range(3):
    H.cyl((4.6 + k * 0.1, 2.62, 0.38), 0.035, 0.2, H.flat("milk", (0.96, 0.96, 0.94), 0.2, 0.6), v=12)
    H.cyl((4.6 + k * 0.1, 2.62, 0.5), 0.02, 0.04, H.flat("milkcap", (0.85, 0.75, 0.2), 0.3), v=10)
for _ in range(14):
    H.ball((random.uniform(-6, 9), random.uniform(1.4, 2.8), 0.18), random.uniform(0.03, 0.06), H.flat("litter", (0.92, 0.9, 0.82)), scale=(1, 1, 0.6))
p_ = H.box((1.2, 2.2, 0.16), (0.38, 0.28, 0.01), H.flat("dropped", (0.9, 0.88, 0.8)), bevel=0, rot=(0, 0, math.radians(18)))
H.box((-6.3, 2.95, 1.6), (0.9, 0.03, 1.2), H.flat("poster", (0.93, 0.86, 0.62)), bevel=0)
H.label("CIRCUS\nTONIGHT",(-6.3, 2.92, 1.75), 0.16, H.flat("postred", (0.75, 0.08, 0.06)), font=H.S['sans'], ext=0.001)
# overhead tram wire and its span wire
H.cyl((0, -1.6, 5.6), 0.01, 40, IRON, rot=(0, math.radians(90), 0), v=6)

# ------------------------------------------------------------------ sky, moon, cool fill, fog in the far street
H.sky()
H.ball((-6.0, 40, 30), 2.2, H.emit("moon", (1.0, 0.97, 0.86), 6))
STAR = H.emit("star", (1.0, 0.95, 0.85), 8)
for _ in range(90):
    H.ball((random.uniform(-45, 45), 60, random.uniform(22, 80)), random.uniform(0.08, 0.18), STAR)
CLOUD = H.emit("cloud", (0.22, 0.30, 0.55), 0.7)
for (cx, cz, s_) in [(-14, 34, 3.0), (-11, 35, 3.8), (-8, 34, 2.6), (10, 44, 3.4), (13, 45, 4.2), (16, 44, 3.0)]:
    H.ball((cx, 58, cz), s_, CLOUD, scale=(1, 0.4, 0.5))
moon = light('SUN', (0, 0, 10), 0.9, (0.45, 0.58, 1.0)); moon.rotation_euler = (math.radians(50), 0, math.radians(200))
light('AREA', (-2.0, -4.0, 3.5), 120, (0.35, 0.48, 1.0), rot=(math.radians(70), 0, 0), size=6)
H.ink_lines(3.2)

# ------------------------------------------------------------------ cast and cameras
if __name__ == "__main__":     # imported by other sets (the tram) as a backdrop: build only, no cast or render
    if VIEW == "hook_anim":   # shot 1 animated (0.08-2.6 s): he walks up, stops under the lamp, looks up, hand to hat
        FPS = 30; N = int(argv[3]) if len(argv) > 3 else 76
        sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = N
        K.person("wallace", "wallace", "puzzled", loc=(0.2, 2.45, 0.16), rot=-8, legs="stand", armL="carry", propL="case")
        rig = K.RIGS["wallace"]; root = rig['root']
        WALK_END = 36
        for f in range(1, N + 1):
            t = min(1.0, (f - 1) / (WALK_END - 1))
            root.location = (0.2, 2.45 + (1.75 - 2.45) * K.ease(t) if False else 2.45 + (1.75 - 2.45) * t, 0.16)
            root.keyframe_insert("location", frame=f)
        def pose(f):
            ph = (f - 1) / 18.0
            if f <= WALK_END:
                legs = K.walk_legs(ph, stride=0.12, lift=0.05)
                bob = 0.012 * abs(math.sin(2 * math.pi * ph)); side = 3 * math.sin(2 * math.pi * ph)
                armR = K.lerp_arm("down", ((0.05, 0.06, -0.29), (1, 0.4, 0)), 0.5 + 0.5 * math.sin(2 * math.pi * ph))
                return dict(legs=legs, bob=bob, side=side, armR=armR, armL="carry", tilt=-2, turn=0)
            s1 = K.ease((f - WALK_END) / 8.0)                       # settle the feet
            legs = K.lerp_legs(K.walk_legs((WALK_END - 1) / 18.0, 0.12, 0.05), "step", s1)
            u = K.ease((f - WALK_END - 4) / 14.0)                   # look up and lift the hand to the hat
            breathe = 0.006 * math.sin((f - WALK_END) / 9.0)
            return dict(legs=legs, bob=breathe, armR=K.lerp_arm("down", "hat", u), armL="carry", tilt=-16 * u, turn=14 * u, lean=-3 * u)
        K.bake("wallace", 1, N, pose)
        H.key((0.2, 1.75, 1.2), (-0.9, 0.6, 1.6), 650)
        cam = camera((0.0, 0.0, 0.85), (0.3, 1.75, 1.82), lens=22)
        tgt = Vector((0.3, 1.75, 1.82))
        for f, (pos, lens) in [(1, ((0.0, -0.25, 0.85), 22)), (N, ((0.05, 0.15, 0.88), 22))]:
            cam.location = pos; cam.rotation_euler = (tgt - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
            cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
        import hh_kit as _K; _K.glow(0.95, 8)
        sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
        bpy.ops.render.render(animation=True); print("WROTE", OUT); sys.exit(0)
    if VIEW == "hook":       # shot 1: Wallace under the lamp, peering up, hand on hat
        K.person("wallace", "wallace", "puzzled", loc=(0.2, 1.75, 0.16), rot=-8, legs="step", armR="hat", armL="carry", propL="case", tilt=-16, turn=14)
        H.key((0.2, 1.75, 1.2), (-0.9, 0.6, 1.6), 650)            # the shop window's warm light on his face
        cam = camera((0.05, 0.1, 0.85), (0.25, 1.75, 1.62), lens=22)
    elif VIEW == "wide":     # shot 4: the whole street, 1931, rails, lamps, the newsagent (establishing)
        K.person("wallace", "wallace", "calm", loc=(0.6, 1.0, 0.16), rot=60, legs="walk", armL="carry", propL="case", armR="down")
        H.key((0.6, 1.0, 1.2), (-0.5, -1.5, 2.2), 900)
        cam = camera((-1.0, -6.5, 1.6), (0.6, 2.0, 2.4), lens=18)
    elif VIEW == "pole":     # shot 15: the far pole, NORTH, SOUTH, the empty bracket
        cam = camera((FX - 1.0, FY - 3.0, 1.7), (FX + 0.15, FY, 2.35), lens=35)
    elif VIEW == "shop":     # shot 17: at the lit newsagent door; the shopkeeper shakes his head
        K.person("shopkeeper", "shopkeeper", "unsure", loc=(-0.35, 2.5, 0.16), rot=40, legs="stand", armR="shrug", armL="shrug", roll=-6)
        K.person("wallace", "wallace", "puzzled", loc=(0.35, 2.0, 0.16), rot=-60, legs="step", armL="carry", propL="case", armR="point_fwd", lean=5)
        H.key((0.3, 2.1, 1.3), (0.6, -0.4, 1.9), 800)
        cam = camera((-0.25, 0.1, 1.1), (0.0, 2.2, 1.35), lens=22)
    elif VIEW == "strangers":   # shot 18: a passer-by shrugs; Wallace, frustrated
        K.person("passerby", "passerby", "o", loc=(1.3, 1.95, 0.16), rot=-30, legs="stand", armR="shrug", armL="shrug", roll=6)
        K.person("wallace", "wallace", "puzzled", loc=(-0.1, 1.55, 0.16), rot=35, legs="wide", armL="carry", propL="case", armR="hips", lean=-3)
        H.key((0.4, 1.7, 1.3), (0.2, -0.6, 1.9), 800)
        cam = camera((0.5, -0.45, 1.1), (0.6, 1.8, 1.35), lens=20)
    elif VIEW == "ask":      # shot 16: Wallace asks a constable under the lamp; the constable shrugs
        K.person("wallace", "wallace", "puzzled", loc=(-0.15, 1.15, 0.16), rot=35, legs="step", armL="carry", propL="case", armR="point_fwd", lean=6)
        K.person("constable", "constable", "unsure", loc=(0.75, 1.75, 0.16), rot=-35, legs="wide", armR="shrug", armL="shrug", roll=-6)
        H.key((0.3, 1.4, 1.3), (-0.6, -0.4, 1.9), 900)
        cam = camera((0.1, -0.85, 1.05), (0.4, 1.5, 1.6), lens=20)
    H.finish(OUT, mist=((0.12, 0.18, 0.38), 5.0, 25.0, 0.5))
