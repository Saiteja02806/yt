# Set C: a Liverpool tram at night, January 1931 (shot 13: "he takes the tram across the city").
# A double-deck tramcar of the period (cream and dark crimson, open-ended balconies, a trolley pole to the overhead
# wire), lit windows, Wallace at a lower-deck window with his case; a wet street with rails, terraces and gas lamps.
# Run: blender -b --factory-startup --python ep08_set_tram.py -- OUT.png [samples] [view]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import *

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//tram.png"
SAMPLES = int(argv[1]) if len(argv) > 1 else 32
VIEW = argv[2] if len(argv) > 2 else "side"
new_scene(SAMPLES)
bpy.context.scene.view_settings.look = 'High Contrast'

# ---------------------------------------------------------------- street (the tram runs along x)
COB = bpy.data.materials.new("cobble"); nt, N, L = nodes(COB)
out = N.new('ShaderNodeOutputMaterial'); b = N.new('ShaderNodeBsdfPrincipled'); L.new(b.outputs[0], out.inputs['Surface'])
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (7, 7, 7); L.new(tc.outputs['Object'], mp.inputs['Vector'])
v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; L.new(mp.outputs[0], v.inputs['Vector'])
r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (0.01, 0.01, 0.012, 1); r.color_ramp.elements[1].position = 0.08; r.color_ramp.elements[1].color = (0.11, 0.10, 0.095, 1)
L.new(v.outputs['Distance'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.15
bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; L.new(v.outputs['Distance'], bump.inputs['Height']); L.new(bump.outputs[0], b.inputs['Normal'])
plane((0, 2, 0), 60, 20, COB)
RAIL = pbr("rail", (0.4, 0.4, 0.42), 0.2, 0.9)
for y in (-0.72, 0.72):
    box((0, y, 0.006), (60, 0.06, 0.02), RAIL)
# pavements and terraces on the far side
box((0, 5.2, 0.07), (60, 2.6, 0.14), pbr("pave", (0.14, 0.14, 0.14), 0.35))
BRICK = bpy.data.materials.new("brick"); nt, N, L = nodes(BRICK)
o_ = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], o_.inputs['Surface'])
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(90), 0, 0); L.new(tc.outputs['Object'], mp.inputs['Vector'])
br = N.new('ShaderNodeTexBrick'); br.offset = 0.5; br.inputs['Color1'].default_value = (0.55, 0.16, 0.06, 1); br.inputs['Color2'].default_value = (0.40, 0.10, 0.04, 1)
br.inputs['Mortar'].default_value = (0.45, 0.42, 0.38, 1); br.inputs['Scale'].default_value = 2.2; br.inputs['Brick Width'].default_value = 0.22; br.inputs['Row Height'].default_value = 0.075; br.inputs['Mortar Size'].default_value = 0.012
L.new(mp.outputs[0], br.inputs['Vector']); L.new(br.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.85
WLIT = pbr("winlit", (0.9, 0.6, 0.3), 0.5, emit=(1.0, 0.55, 0.22), emit_strength=2.2)
WDARK = pbr("windark", (0.02, 0.025, 0.035), 0.15)
FRAME = pbr("frame", (0.75, 0.72, 0.65), 0.5)
for k, x in enumerate(range(-14, 15, 3)):
    box((x, 8.0, 5.0), (2.98, 2.0, 10.0), BRICK, apply=True)
    for (wx, wz, lit) in [(-0.6, 1.6, (k * 7) % 3 == 0), (0.6, 1.6, False), (-0.6, 4.2, (k * 5) % 4 == 1), (0.6, 4.2, k % 3 == 2), (-0.6, 6.8, k % 4 == 3), (0.6, 6.8, (k * 3) % 5 == 1)]:
        plane((x + wx, 6.99, wz), 0.7, 1.1, WLIT if lit else WDARK, rot=(math.radians(90), 0, 0))
        for (fx, fz, sx, sz) in [(0, 0.58, 0.8, 0.07), (0, -0.58, 0.8, 0.07), (-0.37, 0, 0.07, 1.2), (0.37, 0, 0.07, 1.2), (0, 0, 0.74, 0.035)]:
            box((x + wx + fx, 6.96, wz + fz), (sx, 0.05, sz), FRAME)
SLATE_TEX = proc("slatetex", 'stripes', (0.20, 0.22, 0.30), (0.12, 0.13, 0.19), 9.0, 0.45)
IRON_G = pbr("gutter", (0.04, 0.04, 0.05), 0.5)
for k, x in enumerate(range(-14, 15, 3)):
    hx = 1.49
    vs = [(x - hx, 6.85, 10.0), (x + hx, 6.85, 10.0), (x + hx, 8.0, 11.5), (x - hx, 8.0, 11.5), (x - hx, 9.15, 10.0), (x + hx, 9.15, 10.0)]
    me_ = bpy.data.meshes.new("roof"); me_.from_pydata(vs, [], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)]); me_.update()
    rf = bpy.data.objects.new("roof", me_); link(rf); rf.data.materials.append(SLATE_TEX)
    box((x, 6.85, 9.97), (2.98, 0.12, 0.1), IRON_G)                                     # gutter
    box((x + 0.9, 8.2, 11.6), (0.9, 0.5, 1.8), BRICK, apply=True)
    box((x + 0.9, 8.2, 12.52), (1.0, 0.6, 0.08), FRAME)
    for c in (-0.12, 0.12):
        cyl((x + 0.9 + c * 2, 8.2, 12.75), 0.09, 0.4, pbr("pot", (0.55, 0.25, 0.12), 0.6), verts=10)
# gas lamps along the pavement
IRON = pbr("iron", (0.03, 0.035, 0.03), 0.4, 0.6)
for x in (-9, -3, 3, 9):
    cyl((x, 4.2, 1.8), 0.06, 3.6, IRON, verts=12)
    cyl((x, 4.2, 3.78), 0.2, 0.42, pbr("lamp", (1, 0.8, 0.4), 0.3, emit=(1.0, 0.7, 0.35), emit_strength=6), verts=6)
    light('POINT', (x, 4.1, 3.6), 700, (1.0, 0.66, 0.32), soft=0.15)
light('AREA', (0, 4.5, 5.5), 2500, (1.0, 0.7, 0.4), rot=(math.radians(60), 0, 0), size=24)
# a gas lamp in the foreground on the near pavement: its pool of light on the wet stones
box((0, -4.0, 0.07), (60, 2.4, 0.14), proc("flags", 'checker', (0.12, 0.115, 0.11), (0.09, 0.087, 0.085), 1.6, 0.18), apply=True)
box((0, -2.78, 0.07), (60, 0.12, 0.16), pbr("kerb", (0.35, 0.34, 0.32), 0.6))
PUDDLE = pbr("puddle", (0.02, 0.025, 0.04), 0.02, 0.0)
for (px, py, sx, sy) in [(-1.2, -1.9, 2.2, 0.8), (2.4, -1.6, 1.6, 0.6), (-4.5, -2.2, 1.4, 0.5)]:
    plane((px, py, 0.004), sx, sy, PUDDLE)
cyl((1.9, -4.6, 0.7), 0.22, 1.3, pbr("postbox", (0.7, 0.03, 0.03), 0.35), verts=24)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.23, location=(1.9, -4.6, 1.35)); pt_ = bpy.context.active_object; pt_.scale = (1, 1, 0.45); pt_.data.materials.append(pbr("postbox2", (0.7, 0.03, 0.03), 0.35))
box((1.9, -4.37, 1.0), (0.18, 0.02, 0.03), pbr("slot", (0.01, 0.01, 0.01), 0.5))
cyl((-3.3, -4.6, 1.8), 0.07, 3.6, IRON, verts=12)
cyl((-3.3, -4.6, 3.78), 0.2, 0.42, pbr("lamp2", (1, 0.8, 0.4), 0.3, emit=(1.0, 0.7, 0.35), emit_strength=6), verts=6)
light('POINT', (-3.3, -4.7, 3.6), 1400, (1.0, 0.66, 0.32), soft=0.15)
sphere("moon", 2.4, (-7, 45, 47), (1, 1, 1), pbr("moonm", (1, 1, 0.9), 0.5, emit=(1.0, 0.97, 0.85), emit_strength=6))
import random as _r; _r.seed(4)
STAR = pbr("star", (1, 1, 1), 0.5, emit=(1.0, 0.95, 0.85), emit_strength=8)
for _ in range(70):
    sphere("star", _r.uniform(0.08, 0.17), (_r.uniform(-40, 40), 60, _r.uniform(40, 95)), (1, 1, 1), STAR, 8, 6)
for (cx, cz, sc_) in [(-1, 44, 2.2), (2, 45, 2.8), (5, 44, 2.0), (12, 58, 2.5), (15, 59, 3.2), (18, 58, 2.2), (-22, 62, 2.4), (-19, 63, 3.0)]:
    sphere("cloud", 1.0, (cx, 50, cz), (sc_, 1, sc_ * 0.45), pbr("cloudm", (0.25, 0.3, 0.45), 0.9, emit=(0.20, 0.27, 0.50), emit_strength=0.6))
person("bobby", CAST['policeman'], dict(handL=(0.0, 0.05, -0.05), handR=(0.05, -0.05, -0.12), mouth='flat', turn=30), loc=(-2.5, -4.1, 0.14), rot=math.radians(-20))
for (px, py, sx, sy) in [(-2.4, -4.9, 1.6, 0.5), (0.6, -5.2, 1.2, 0.4)]:
    plane((px, py, 0.145), sx, sy, PUDDLE)
# overhead tram wire
cyl((0, 0, 5.6), 0.008, 60, IRON, rot=(0, math.radians(90), 0), verts=6)

# ---------------------------------------------------------------- the tramcar (x: -4.2..4.2, y: -1..1)
CREAM = pbr("cream", (0.95, 0.80, 0.48), 0.35)
CRIM = pbr("crimson", (0.62, 0.03, 0.06), 0.3)
DARK = pbr("darkwood", (0.12, 0.06, 0.03), 0.5)
GLOW = pbr("tramglow", (1.0, 0.8, 0.5), 0.4, emit=(1.0, 0.7, 0.38), emit_strength=0.9)
T = bpy.data.objects.new("tram", None); link(T)
def tp(o):
    o.parent = T
    return o
tp(box((0, 0, 0.55), (7.4, 2.0, 0.55), CRIM, bevel=0.04))                    # lower dash panels
tp(box((0, 0.95, 1.55), (7.4, 0.06, 1.45), CREAM))                           # lower saloon: far wall
for sx in (-1, 1):
    tp(box((sx * 3.7, 0, 1.55), (0.06, 1.96, 1.45), CREAM))                  # ends
tp(box((0, 0, 0.84), (7.4, 1.96, 0.04), DARK))                               # floor
tp(box((0, -0.95, 1.08), (7.4, 0.06, 0.5), CREAM))                           # near side: panel under the windows
tp(box((0, -0.95, 2.22), (7.4, 0.06, 0.2), CREAM))                           # and the rail over them
tp(box((0, 0, 2.3), (7.4, 1.96, 0.04), CREAM))                               # ceiling of the lower deck
tp(box((0, 0, 2.45), (8.2, 2.1, 0.32), CRIM, bevel=0.03))                    # deck band (with the fleet lettering)
tp(box((0, 0.95, 3.3), (7.6, 0.06, 1.4), CREAM))                             # upper saloon: far wall
for sx in (-1, 1):
    tp(box((sx * 3.8, 0, 3.3), (0.06, 1.96, 1.4), CREAM))
tp(box((0, -0.95, 2.82), (7.6, 0.06, 0.45), CREAM))                          # near side: panel under the windows
tp(box((0, -0.95, 3.92), (7.6, 0.06, 0.16), CREAM))
tp(box((0, 0, 4.05), (7.8, 2.06, 0.12), DARK, bevel=0.02))                   # roof
for sx in (-1, 1):                                                           # open platforms with stairs
    tp(box((sx * 4.05, 0, 0.45), (0.7, 1.9, 0.3), CRIM))
    tp(box((sx * 4.35, 0, 1.1), (0.08, 1.9, 1.3), DARK))
# lit windows down both sides, with pillars between them
for side in (-1, 1):
    for k in range(6):
        x = -3.0 + k * 1.2
        tp(plane((x, side * 0.985 if side > 0 else -0.99, 1.75), 0.95, 0.85, GLOW, rot=(math.radians(90), 0, 0) if side < 0 else (math.radians(-90), 0, math.radians(180))))
        if side > 0: tp(plane((x, side * 0.985, 3.4), 0.95, 0.8, GLOW, rot=(math.radians(90), 0, 0) if side < 0 else (math.radians(-90), 0, math.radians(180))))
    for k in range(7):
        x = -3.6 + k * 1.2
        tp(box((x, side * 0.99, 1.75), (0.18, 0.03, 0.95), CRIM))
        tp(box((x, side * 0.99, 3.4), (0.18, 0.03, 0.9), CRIM))
gold = pbr("gilt", (0.9, 0.7, 0.3), 0.3, 0.8)
tp(text("LIVERPOOL CORPORATION TRAMWAYS", (0, -1.06, 2.45), 0.14, gold))
tp(text("12", (-3.9, -1.0, 3.3), 0.3, pbr("number", (0.05, 0.05, 0.05), 0.5)))
# wheels and trucks, a fender at each end, headlamp
for sx in (-1, 1):
    for wx in (-0.45, 0.45):
        tp(cyl((sx * 2.4 + wx, -0.95, 0.3), 0.3, 0.1, DARK, rot=(math.radians(90), 0, 0)))
    tp(cyl((sx * 4.45, 0, 0.75), 0.11, 0.1, pbr("headlamp", (1, 0.9, 0.6), 0.3, emit=(1, 0.9, 0.6), emit_strength=8), rot=(0, math.radians(90), 0)))
# trolley pole to the wire
tp(tube("pole", [(1.5, 0, 4.12), (0.0, 0, 4.9), (-1.6, 0, 5.58)], 0.025, DARK))
# inside light so the windows glow and faces are lit
light('AREA', (0, 0, 2.2), 260, (1.0, 0.8, 0.5), rot=(0, 0, 0), size=6).parent = T
light('AREA', (0, 0, 3.95), 200, (1.0, 0.8, 0.5), size=6).parent = T
for k in range(6):
    tp(box((-3.0 + k * 1.2, -0.45, 2.75), (0.9, 0.45, 0.1), pbr("seat2", (0.4, 0.2, 0.08), 0.6)))
person("up1", CAST['detective'] | dict(coat=(0.55, 0.45, 0.15)), dict(sit=0.33, handL=(0.05, -0.2, -0.2), handR=(-0.05, -0.2, -0.2), mouth='flat', eyes='sly'), loc=(-2.4, -0.55, 2.45), rot=0)
person("up2", CAST['player2'], dict(sit=0.33, handL=(0.05, -0.2, -0.2), handR=(-0.05, -0.2, -0.2), mouth='smile', eyes='happy'), loc=(1.2, -0.55, 2.45), rot=0)

# ---------------------------------------------------------------- passengers seen through the lower windows
# Wallace, case on his knee, looking out of the window at the night (towards the camera)
person("wallace", CAST['wallace'], dict(sit=0.62, case=True, handR=(-0.05, -0.18, -0.18), mouth='flat', brows='worried', look=0), loc=(-0.6, -0.55, 0.6), rot=0)
person("rider", CAST['player1'], dict(sit=0.62, handL=(0.05, -0.2, -0.2), handR=(-0.05, -0.2, -0.2), look=-25, mouth='flat', eyes='sly'), loc=(1.8, -0.55, 0.6), rot=0)
# the glass in front of them (lower deck, side facing the camera): clear, so we see in
for k in range(6):
    x = -3.0 + k * 1.2
    for o in list(bpy.data.objects):
        pass
# swap the camera-side lower windows to clear glass with a warm tint
glass = pbr("glass", (0.95, 0.88, 0.7), 0.05, emit=(1.0, 0.8, 0.5), emit_strength=0.08, alpha=0.12)
for o in list(T.children):
    if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith("tramglow") and abs(o.location.z - 1.75) < 0.05 and o.location.y < -0.5:
        o.data.materials[0] = glass
# seats inside
for k in range(6):
    tp(box((-3.0 + k * 1.2, -0.45, 1.05), (0.9, 0.45, 0.12), pbr("seat", (0.35, 0.18, 0.08), 0.6)))
    tp(box((-3.0 + k * 1.2, -0.2, 1.4), (0.9, 0.08, 0.6), pbr("seatback", (0.3, 0.15, 0.07), 0.6)))
T.location = (0, 0, 0)

# ---------------------------------------------------------------- night light and camera
light('SUN', (0, 0, 10), 1.6, (0.45, 0.6, 1.0), rot=(math.radians(55), 0, math.radians(200)))
light('AREA', (0, -6, 3), 160, (0.55, 0.65, 1.0), rot=(math.radians(80), 0, 0), size=8)
w_ = world((0.10, 0.17, 0.42), 1.0)
nt_, N_, L_ = w_.node_tree, w_.node_tree.nodes, w_.node_tree.links
bg_ = [n for n in N_ if n.type == 'BACKGROUND'][0]
tc_ = N_.new('ShaderNodeTexCoord'); sep_ = N_.new('ShaderNodeSeparateXYZ'); L_.new(tc_.outputs['Generated'], sep_.inputs[0])
rr_ = N_.new('ShaderNodeValToRGB'); L_.new(sep_.outputs['Z'], rr_.inputs[0])
rr_.color_ramp.elements[0].position = 0.0; rr_.color_ramp.elements[0].color = (0.16, 0.26, 0.55, 1)   # horizon: lighter blue
rr_.color_ramp.elements[1].position = 0.6; rr_.color_ramp.elements[1].color = (0.03, 0.06, 0.20, 1)   # overhead: deep navy
L_.new(rr_.outputs[0], bg_.inputs['Color'])
try:
    bpy.context.scene.eevee.use_raytracing = True    # wet stones and puddles reflect the lamps and the tram
except Exception as e_:
    print("no raytracing", e_)
if VIEW == "side":   # travelling beside the tram, low, the whole car in frame, Wallace in the window
    camera((-1.6, -8.4, 1.4), (-0.3, 0, 3.4), lens=20)
else:                # close on Wallace through the window
    camera((-0.3, -3.2, 1.75), (-0.55, -0.4, 1.6), lens=35)
render(OUT)
