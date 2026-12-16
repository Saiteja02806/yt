# The same chess-club corner (Liverpool, Monday 19 January 1931) in Ricks Look A and Look B, with the new cast.
# Run: blender -b --factory-startup --python hh_look_test.py -- OUT.png LOOK(A|B) VIEW(two|close) [samples]
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from ep08_lib import new_scene, camera, light, link
import hh_kit as K

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//look.png"
LOOK = argv[1] if len(argv) > 1 else "B"
VIEW = argv[2] if len(argv) > 2 else "two"
SAMPLES = int(argv[3]) if len(argv) > 3 else 48
sc = new_scene(SAMPLES)
sc.view_settings.look = 'None'
sc.eevee.use_shadows = True
try:
    sc.eevee.use_raytracing = (LOOK == "A")
except Exception:
    pass
random.seed(7)
SET = bpy.data.collections.new("SET"); sc.collection.children.link(SET)
FONT = bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf")
FONT2 = bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf")

def to_set(o):
    for c in list(o.users_collection): c.objects.unlink(o)
    SET.objects.link(o); return o

# ------------------------------------------------------------------ materials per look
def mat_flat(name, rgb, rough=0.9):
    """Look B: one flat saturated colour, smooth light gradient (diffuse only); ink comes from Freestyle"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = 0.15
    return m

def mat_real(name, rgb, kind="plain", rough=0.6, scale=6.0, var=0.25, bump=0.25):
    """Look A: real-looking surface: colour variation, grain or grime, roughness variation, bump, darker in corners (AO)"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    if kind == "wood":
        var = min(var, 0.10); bump = min(bump, 0.04)
        mp.inputs['Scale'].default_value = (scale, scale * 0.08, scale)
        w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.4; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 4
        L.new(mp.outputs[0], w.inputs['Vector']); src = w.outputs['Fac']
    else:
        mp.inputs['Scale'].default_value = (scale, scale, scale)
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 10; nz.inputs['Roughness'].default_value = 0.65
        L.new(mp.outputs[0], nz.inputs['Vector']); src = nz.outputs['Fac']
    r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*[c * (1 - var) for c in rgb], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + var * 0.6)) for c in rgb], 1)
    L.new(src, r.inputs[0])
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.35
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 0.6
    L.new(r.outputs[0], mul.inputs['A']); L.new(ao.outputs['AO'], mul.inputs['B'])
    L.new(mul.outputs['Result'], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; L.new(src, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m

def M(name, rgb, kind="plain", rough=0.7, **kw):
    return mat_real(name, rgb, kind, rough, **kw) if LOOK == "A" else mat_flat(name, rgb, rough)

def emit(name, rgb, s):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = s
    b.inputs['Base Color'].default_value = (*rgb, 1)
    return m

def box(loc, size, mat, bevel=0.01, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("b", 'BEVEL'); bv.width = bevel; bv.segments = 2
    o.data.materials.append(mat)
    return to_set(o)

def cylr(loc, r, d, mat, rot=(0, 0, 0), v=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.data.materials.append(mat)
    bpy.ops.object.shade_smooth(); return to_set(o)

def label(body, loc, size, mat, rot=(math.radians(90), 0, 0), font=None, ext=0.004):
    cu = bpy.data.curves.new("t", 'FONT'); cu.body = body; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = size
    cu.font = font or FONT; cu.extrude = ext
    o = bpy.data.objects.new("t", cu); link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(mat)
    return to_set(o)

# ------------------------------------------------------------------ colours (one palette, both looks)
WALL = (0.16, 0.42, 0.30)       # deep green wallpaper
WALL2 = (0.12, 0.34, 0.24)
WOOD = (0.42, 0.20, 0.08)
FLOOR = (0.50, 0.28, 0.12)
CREAMC = (0.92, 0.86, 0.70)
INK = mat_flat("inkset", (0.026, 0.012, 0.012))

# floor: individual boards (each its own tone; real gaps)
for k in range(-14, 15):
    tone = 0.85 + random.random() * 0.3
    box((k * 0.2, 1.0, -0.02), (0.195, 7.0, 0.04), M(f"board{k%5}", tuple(c * tone for c in FLOOR), "wood", 0.45, scale=4.0), bevel=0.004)
# back wall (y = 3.0) and left wall (x = -2.0), wainscot, dado and picture rails
for (loc, size) in [((0, 3.05, 1.6), (6, 0.1, 3.2)), ((-2.05, 1.0, 1.6), (0.1, 6, 3.2))]:
    box(loc, size, M("wall", WALL, "plain", 0.9, scale=3.0, var=0.18, bump=0.05), bevel=0)
STRIPE = M("stripe", WALL2, "plain", 0.9, scale=3.0, var=0.1, bump=0.02)
for k in range(-10, 11):            # wallpaper stripes above the dado (real thin strips, so both looks show them)
    box((k * 0.3, 2.995, 2.0), (0.09, 0.01, 2.0), STRIPE, bevel=0)
    box((-1.995, k * 0.3 + 1.0, 2.0), (0.01, 0.09, 2.0), STRIPE, bevel=0)
WAIN = M("wain", WOOD, "wood", 0.5, scale=5.0)
box((0, 2.97, 0.5), (6, 0.06, 1.0), WAIN); box((-1.97, 1.0, 0.5), (0.06, 6, 1.0), WAIN)
for x in [-1.6, -0.8, 0.0, 0.8, 1.6, 2.4]:                       # raised panels
    box((x, 2.93, 0.5), (0.6, 0.03, 0.7), M("panel", tuple(c * 1.15 for c in WOOD), "wood", 0.5, scale=5.0))
for y in [-0.4, 0.4, 1.2, 2.0]:
    box((-1.93, y, 0.5), (0.03, 0.6, 0.7), M("panel", tuple(c * 1.15 for c in WOOD), "wood", 0.5, scale=5.0))
for z, h in [(1.0, 0.06), (2.55, 0.05), (0.06, 0.12)]:
    box((0, 2.94, z), (6, 0.08, h), WAIN); box((-1.94, 1.0, z), (0.08, 6, h), WAIN)

box((0, 1.0, 3.05), (6, 6, 0.1), M("ceiling", (0.85, 0.80, 0.66), "plain", 0.9, scale=2.0, var=0.12, bump=0.05), bevel=0)
box((0, 2.95, 2.95), (6, 0.12, 0.12), WAIN); box((-1.95, 1.0, 2.95), (0.12, 6, 0.12), WAIN)
cylr((0.15, 1.35, 2.75), 0.006, 0.55, mat_flat("cord", (0.05, 0.04, 0.04)), v=8)
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.26, radius2=0.06, depth=0.2, location=(0.15, 1.35, 2.42))
pd = bpy.context.active_object; pd.data.materials.append(M("pshade", (0.20, 0.45, 0.30), "plain", 0.5)); bpy.ops.object.shade_smooth(); to_set(pd)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, location=(0.15, 1.35, 2.31)); pb = bpy.context.active_object; pb.data.materials.append(emit("pbulb", (1.0, 0.82, 0.5), 30)); to_set(pb)
light('SPOT', (0.15, 1.35, 2.28), 420, (1.0, 0.64, 0.30), rot=(0, 0, 0), spot=120, blend=0.8, soft=0.08).rotation_euler = (math.radians(180), 0, 0)
light('POINT', (0.15, 1.2, 2.2), 120, (1.0, 0.66, 0.32), soft=0.1)
for yb in (0.0, 1.2, 2.4):                                    # ceiling beams
    box((0, yb, 2.9), (6, 0.16, 0.18), WAIN)
# door on the back wall with a frosted glass panel and its sign
DOOR = M("door", (0.36, 0.14, 0.06), "wood", 0.45, scale=4.0)
box((1.35, 2.96, 1.05), (1.0, 0.1, 2.15), M("frame", (0.30, 0.12, 0.05), "wood", 0.5))
# v2: the door hangs on a hinge (object "clubhinge") so Wallace can come in through it; a dark corridor shows when it opens
box((1.35, 2.9, 1.02), (0.84, 0.01, 2.0), emit("corridor", (0.12, 0.08, 0.05), 0.6))
_dp = [box((1.35, 2.92, 1.02), (0.86, 0.06, 2.02), DOOR),
       box((1.35, 2.885, 1.5), (0.6, 0.02, 0.62), emit("frost", (0.75, 0.85, 0.95), 0.35)),
       label("CHESS CLUB", (1.35, 2.87, 1.62), 0.09, mat_flat("goldtxt", (0.85, 0.62, 0.18), 0.4)),
       label("Members only", (1.35, 2.87, 1.42), 0.05, mat_flat("inktxt", (0.05, 0.04, 0.04))),
       cylr((1.68, 2.86, 1.0), 0.035, 0.05, mat_flat("brass", (0.85, 0.62, 0.22), 0.3), rot=(math.radians(90), 0, 0))]
_hg = bpy.data.objects.new("clubhinge", None); link(_hg); _hg.location = (0.92, 2.92, 0)
for o_ in _dp:
    o_.parent = _hg; o_.matrix_parent_inverse = __import__('mathutils').Matrix.Translation((-0.92, -2.92, 0))   # (matrix_world is stale here)
# the club's wall telephone (the message came in on it the night before): a wooden box, two brass bells, a mouthpiece
box((-0.45, 2.93, 1.5), (0.24, 0.08, 0.36), M("phonewood", (0.42, 0.22, 0.09), "wood", 0.5, scale=4.0))
for k, bx_ in enumerate((-0.51, -0.39)):
    bl = cylr((bx_, 2.86, 1.62), 0.045, 0.03, mat_flat("brass", (0.85, 0.62, 0.22), 0.3), rot=(math.radians(90), 0, 0)); bl.name = "bell%d" % (k + 1)
cylr((-0.45, 2.86, 1.45), 0.025, 0.08, mat_flat("blackphone", (0.04, 0.04, 0.05), 0.4), rot=(math.radians(90), 0, 0))
box((-0.31, 2.87, 1.52), (0.03, 0.04, 0.08), mat_flat("blackphone", (0.04, 0.04, 0.05), 0.4))

# wall lamp on the back wall: bracket, cone shade, glowing bulb, warm light (the visible light source, skill §4.1)
box((0.72, 2.93, 2.18), (0.05, 0.12, 0.05), mat_flat("iron", (0.08, 0.07, 0.07), 0.4))
bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=0.2, radius2=0.08, depth=0.22, location=(0.72, 2.78, 2.12))
sh = bpy.context.active_object; sh.data.materials.append(M("shade", (0.95, 0.78, 0.45), "plain", 0.8)); bpy.ops.object.shade_smooth(); to_set(sh)
bul = bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(0.72, 2.78, 2.02)); b_ = bpy.context.active_object; b_.data.materials.append(emit("bulb", (1.0, 0.8, 0.5), 25)); to_set(b_)
light("POINT", (0.72, 2.7, 1.95), 120, (1.0, 0.62, 0.30), soft=0.12)
light("SPOT", (0.72, 2.7, 2.0), 180, (1.0, 0.65, 0.32), rot=(math.radians(180), 0, 0), spot=110, blend=0.6, soft=0.1)

# clock and calendar on the back wall (story text: MON 19 JAN)
cylr((-1.35, 2.97, 2.2), 0.2, 0.05, mat_flat("clockrim", (0.55, 0.10, 0.08), 0.4), rot=(math.radians(90), 0, 0), v=48)
cylr((-1.35, 2.94, 2.2), 0.17, 0.02, mat_flat("clockface", (0.97, 0.95, 0.9)), rot=(math.radians(90), 0, 0), v=48)
for k in range(12):
    a = math.radians(k * 30)
    box((-1.35 + 0.14 * math.sin(a), 2.925, 2.2 + 0.14 * math.cos(a)), (0.012, 0.005, 0.03), INK, bevel=0, rot=(0, -a, 0))
box((-1.35 + 0.04, 2.92, 2.2 + 0.03), (0.012, 0.005, 0.1), INK, bevel=0, rot=(0, math.radians(-55), 0))
box((-1.35 - 0.0, 2.92, 2.2 + 0.06), (0.012, 0.005, 0.13), INK, bevel=0, rot=(0, math.radians(5), 0))
box((-0.15, 2.95, 1.55), (0.36, 0.02, 0.44), mat_flat("calpaper", (0.96, 0.94, 0.88)))
box((-0.15, 2.938, 1.71), (0.36, 0.01, 0.12), mat_flat("calred", (0.80, 0.10, 0.10)))
label("JAN 1931", (-0.15, 2.925, 1.71), 0.045, mat_flat("caltxt", (0.98, 0.96, 0.9)), font=FONT2)
label("MON", (-0.15, 2.93, 1.58), 0.05, mat_flat("caltxt2", (0.06, 0.05, 0.05)), font=FONT2)
label("19", (-0.15, 2.93, 1.44), 0.12, mat_flat("caltxt3", (0.06, 0.05, 0.05)), font=FONT2)

# notice board on the left wall (story text)
box((-1.93, 0.9, 1.65), (0.04, 1.0, 0.7), M("cork", (0.62, 0.42, 0.22), "plain", 0.9, scale=20, var=0.3, bump=0.4))
box((-1.92, 0.9, 1.65), (0.05, 1.06, 0.76), M("frame2", WOOD, "wood", 0.5), bevel=0.005)
for (y, z, rz, txt) in [(0.62, 1.78, 4, "TOURNAMENT\nTONIGHT 7.30"), (1.05, 1.82, -3, "CENTRAL\nCUP"), (1.15, 1.5, 6, "TELEPHONE\nMESSAGES"), (0.62, 1.48, -5, "")]:
    p = box((-1.89, y, z), (0.01, 0.3, 0.22), mat_flat("paper", (0.97, 0.95, 0.88)), bevel=0, rot=(math.radians(rz), 0, 0))
    if txt:
        label(txt, (-1.875, y, z), 0.035, mat_flat("ptxt", (0.08, 0.06, 0.06)), rot=(math.radians(90 + rz), 0, math.radians(90)), font=FONT2, ext=0.001)
    cylr((-1.875, y, z + 0.08), 0.012, 0.02, mat_flat("pin", (0.85, 0.1, 0.1), 0.3), rot=(0, math.radians(90), 0), v=12)

# window on the left wall: cold blue night outside (the cool fill), rain on the glass
box((-1.99, 2.35, 1.75), (0.05, 0.7, 1.0), emit("night", (0.12, 0.22, 0.55), 1.2), bevel=0)
for (y, z) in [(2.35, 1.75)]:
    box((-1.96, y, z), (0.04, 0.06, 1.0), M("mullion", (0.9, 0.88, 0.82), "plain", 0.6), bevel=0)
    box((-1.96, y, z), (0.04, 0.7, 0.05), M("mullion", (0.9, 0.88, 0.82), "plain", 0.6), bevel=0)
light('AREA', (-1.6, 2.35, 1.8), 60, (0.35, 0.50, 1.0), rot=(0, math.radians(-90), 0), size=1.0)
light('AREA', (1.5, -2.0, 2.6), 90, (0.30, 0.42, 1.0), rot=(math.radians(60), 0, math.radians(150)), size=3.0)   # cool fill from the room

# warm key from an off-screen fire on the camera side: lights the faces (skill §1.2, v3 'someone')
KEY = light('SPOT', (-1.0, -0.9, 1.6), 900, (1.0, 0.58, 0.28), spot=60, blend=0.9, soft=0.4)
KEY.rotation_euler = (Vector((-0.25, 0.55, 1.15)) - Vector((-1.0, -0.9, 1.6))).to_track_quat('-Z', 'Y').to_euler()
# table with a chess game, two bentwood chairs, coat stand with a hat
TBL = M("table", (0.34, 0.16, 0.07), "wood", 0.35, scale=4.0)
box((0.55, 1.3, 0.74), (0.9, 0.7, 0.05), TBL)
for (dx, dy) in [(-0.4, -0.3), (0.4, -0.3), (-0.4, 0.3), (0.4, 0.3)]:
    box((0.55 + dx, 1.3 + dy, 0.37), (0.05, 0.05, 0.72), TBL)
for i in range(8):
    for j in range(8):
        box((0.55 - 0.175 + i * 0.05 + 0.025, 1.3 - 0.175 + j * 0.05 + 0.025, 0.772), (0.05, 0.05, 0.006), mat_flat("sqA" if (i + j) % 2 else "sqB", (0.93, 0.88, 0.75) if (i + j) % 2 else (0.25, 0.12, 0.06)), bevel=0)
for (i, j, wht) in [(1, 1, 1), (2, 1, 1), (4, 2, 1), (6, 1, 1), (3, 6, 0), (5, 6, 0), (2, 5, 0), (6, 4, 0)]:
    x = 0.55 - 0.175 + i * 0.05 + 0.025; y = 1.3 - 0.175 + j * 0.05 + 0.025
    pm = mat_flat("pW" if wht else "pB", (0.95, 0.93, 0.86) if wht else (0.08, 0.06, 0.05), 0.4)
    cylr((x, y, 0.79), 0.015, 0.03, pm, v=16); bpy.ops.mesh.primitive_uv_sphere_add(radius=0.013, location=(x, y, 0.815)); s_ = bpy.context.active_object; s_.data.materials.append(pm); to_set(s_)
def chair(x, y, rz):
    CH = M("chair", (0.30, 0.13, 0.06), "wood", 0.4, scale=4.0)
    c = bpy.data.objects.new("chair", None); link(c)
    parts = [box((0, 0, 0.45), (0.42, 0.42, 0.04), CH)]
    for (dx, dy) in [(-0.18, -0.18), (0.18, -0.18), (-0.18, 0.18), (0.18, 0.18)]:
        parts.append(box((dx, dy, 0.22), (0.035, 0.035, 0.45), CH))
    for dx in (-0.18, 0.18):
        parts.append(box((dx, 0.19, 0.72), (0.035, 0.035, 0.55), CH))
    parts.append(box((0, 0.19, 0.95), (0.4, 0.03, 0.1), CH)); parts.append(box((0, 0.19, 0.72), (0.4, 0.02, 0.05), CH))
    for p in parts: p.parent = c
    c.location = (x, y, 0); c.rotation_euler = (0, 0, math.radians(rz))
chair(1.25, 1.35, 100); chair(0.55, 2.0, 180)
STAND = M("stand", (0.22, 0.10, 0.05), "wood", 0.4)
cylr((2.2, 2.6, 0.9), 0.025, 1.8, STAND, v=16)
for a in (0, 120, 240):
    cylr((2.2 + 0.12 * math.cos(math.radians(a)), 2.6 + 0.12 * math.sin(math.radians(a)), 0.05), 0.02, 0.3, STAND, rot=(0, math.radians(90), math.radians(a)), v=12)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, location=(2.2, 2.6, 1.8)); h_ = bpy.context.active_object; h_.scale = (1, 1, 0.7); h_.data.materials.append(mat_flat("bowl", (0.08, 0.08, 0.09), 0.4)); to_set(h_)
cylr((2.2, 2.6, 1.73), 0.24, 0.015, mat_flat("bowl", (0.08, 0.08, 0.09), 0.4), v=32)

# foreground: the back of a chair crossing the bottom left of the frame (skill §2), and a spittoon
chair(-0.9, -0.2, 20)
cylr((-1.5, 0.3, 0.12), 0.13, 0.24, mat_flat("spit", (0.75, 0.55, 0.2), 0.3), v=32)

# Look A extras: haze in the room so the lamp has a beam; dust on the floor
if LOOK == "A":
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 1.0, 1.6)); hz = bpy.context.active_object; hz.scale = (6, 6, 3.2)
    hm = bpy.data.materials.new("haze"); hm.use_nodes = True; N = hm.node_tree.nodes; N.clear()
    v = N.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = 0.012; v.inputs['Color'].default_value = (1, 0.9, 0.8, 1)
    o = N.new('ShaderNodeOutputMaterial'); hm.node_tree.links.new(v.outputs[0], o.inputs['Volume']); hz.data.materials.append(hm)
    for _ in range(140):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(0.004, 0.012), location=(random.uniform(-1.8, 2.5), random.uniform(-0.5, 2.8), 0.003))
        d_ = bpy.context.active_object; d_.scale.z = 0.4; d_.data.materials.append(mat_flat("dust", (0.35, 0.28, 0.2)))

# world: a dim cool ambient so shadows are blue, not black
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.03, 0.045, 0.12, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

# Look B: ink lines on the set (Freestyle, thinner than the characters' outline)
if LOOK == "B":
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'
    vl = sc.view_layers[0]; fs = vl.freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("set")
    ls.select_by_collection = True; ls.collection = SET
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True
    fs.crease_angle = math.radians(140)
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new("ink")
    ls.linestyle.color = (0.026, 0.012, 0.012); ls.linestyle.thickness = 3.0

# ------------------------------------------------------------------ the cast
CHAR = bpy.data.collections.new("CHAR"); sc.collection.children.link(CHAR)
if VIEW == "two":     # the beat: the captain hands Wallace the telephone message; a member crouches over a game
    K.person("wallace", "wallace", "calm", loc=(-0.3, 0.55, 0), rot=22, legs="step", armL="carry", propL="case", armR="reach", lean=8, tilt=-6, turn=0)
    K.person("captain", "captain", "happy", loc=(0.3, 0.95, 0), rot=-30, legs="wide", armL="reach", propL="note", armR="belly", lean=-6)
    K.person("member", "member", "o", loc=(1.05, 1.7, 0), rot=-30, legs="crouch", armR="reach", armL="behind")
    camera((-0.05, -1.05, 0.95), (0.2, 1.5, 1.05), lens=20)
elif VIEW == "enter":   # v2: Wallace comes in through the club door, takes his hat off; the captain turns with the note
    K.person("wallace", "wallace", "calm", loc=(1.35, 2.6, 0), rot=175, legs="stand", armL="carry", propL="case", armR="down")
    K.person("captain", "captain", "happy", loc=(-0.2, 1.1, 0), rot=60, legs="wide", armL="reach", propL="note", armR="belly")
    K.person("member", "member", "calm", loc=(-1.1, 2.0, 0), rot=30, legs="crouch", armR="reach", armL="behind")
    camera((1.55, 0.15, 1.25), (1.3, 2.6, 1.1), lens=22)
elif VIEW == "phone":   # v2 flashback, the night before: the wall phone rings; the captain answers and listens
    K.person("captain", "captain", "calm", loc=(-0.2, 2.45, 0), rot=25, legs="stand", armR="phone", propR="receiver", armL="hips", turn=-10)
    camera((0.45, 0.85, 1.3), (-0.3, 2.6, 1.42), lens=28)
elif VIEW == "faces":   # three heads close to the lens: a face check at Ricks size
    K.person("wallace", "wallace", "smirk", loc=(-0.25, 0.55, 0), rot=10, armL="down", armR="hold", turn=-4)
    K.person("captain", "captain", "grin", loc=(0.3, 0.8, 0), rot=-6, armL="hips", armR="hips")
    K.person("constable", "constable", "angry", loc=(0.82, 1.05, 0), rot=-12, armL="hips", armR="hips")
    camera((0.05, -1.0, 1.12), (0.22, 0.8, 1.1), lens=22)
else:
    K.person("wallace", "wallace", "puzzled" if VIEW == "frown" else "shock", loc=(-0.25, 0.55, 0), rot=8, armL="down", armR="point", turn=-6, tilt=4)
    K.person("captain", "captain", "calm", loc=(0.75, 1.65, 0), rot=-20, armL="hips", armR="down")
    camera((-0.05, -0.35, 1.12), (-0.3, 0.6, 1.08), lens=24)
aim = bpy.data.objects.new("keyaim", None); link(aim); aim.location = (-0.25, 0.55, 1.15)   # Wallace's face
K.glow(0.95, 8)
if K.anim_from_env(sc): sys.exit(0)
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("WROTE", OUT)
