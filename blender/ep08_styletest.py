# Episode 8 Blender style test (built IN Blender, never bridged): Wallace under a gas lamp at night, looking up at
# the "MENLOVE GARDENS WEST" sign, a red phone box behind him. Ricks look: flat 2-tone toon shading + thick black
# inverted-hull outlines on the character; a lit, foggy, textured 3D street.
# Run: blender -b --factory-startup --python ep08_styletest.py -- OUT.png [samples]
import bpy, bmesh, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//styletest.png"
SAMPLES = int(argv[1]) if len(argv) > 1 else 48
VIEW = argv[2] if len(argv) > 2 else "hook"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = 100
sc.eevee.taa_render_samples = SAMPLES
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
try:
    sc.eevee.use_shadows = True
    sc.eevee.use_raytracing = False
except Exception:
    pass

# ---------------------------------------------------------------- materials
def nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return nt, nt.nodes, nt.links

def toon(name, rgb, shadow=0.70):
    """flat colour, one hard shadow step (Ricks)"""
    m = bpy.data.materials.new(name)
    nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial')
    dif = N.new('ShaderNodeBsdfDiffuse'); dif.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N.new('ShaderNodeShaderToRGB')
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (shadow, shadow, shadow, 1)
    ramp.color_ramp.elements[1].position = 0.12; ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    bw = N.new('ShaderNodeRGBToBW')
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
    mul.inputs[7].default_value = (*rgb, 1)
    em = N.new('ShaderNodeEmission')
    L.new(dif.outputs[0], s2r.inputs[0]); L.new(s2r.outputs['Color'], bw.inputs[0]); L.new(bw.outputs[0], ramp.inputs[0])
    L.new(ramp.outputs['Color'], mul.inputs[6]); L.new(mul.outputs[2], em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.0
    L.new(em.outputs[0], out.inputs['Surface'])
    return m

INK = bpy.data.materials.new("ink")
nt, N, L = nodes(INK)
o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (0.01, 0.01, 0.01, 1)
L.new(e.outputs[0], o.inputs['Surface'])
INK.use_backface_culling = True

def pbr(name, rgb, rough=0.6, metal=0.0, emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = emit_strength
    return m

def outline(obj, thick=0.014):
    """inverted hull: a solidify shell with flipped normals in black ink, back faces culled"""
    obj.data.materials.append(INK)
    md = obj.modifiers.new("outline", 'SOLIDIFY')
    md.thickness = thick; md.offset = 1.0; md.use_flip_normals = True
    md.material_offset = len(obj.data.materials) - 1
    md.use_rim = False

def link(o):
    bpy.context.collection.objects.link(o) if o.name not in bpy.context.collection.objects else None
    return o

def sphere(name, r, loc, scale=(1, 1, 1), mat=None, seg=48, ring=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.shade_smooth()
    if mat: o.data.materials.append(mat)
    return o

def tube(name, pts, r, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, c in zip(sp.bezier_points, pts):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); link(o)
    cu.materials.append(mat)
    return o

# ---------------------------------------------------------------- Wallace (Ricks-style, our own design)
WHITE = toon("skin", (1.0, 1.0, 1.0), 0.78)
COAT = toon("coat", (0.16, 0.30, 0.55))     # tall thin insurance man: a royal-blue overcoat
TROUSER = toon("trouser", (0.10, 0.07, 0.06))
LIMB = toon("limb", (0.05, 0.035, 0.03), 0.8)
HAT = toon("hat", (0.07, 0.07, 0.08), 0.75)
HAIR = toon("hair", (0.28, 0.17, 0.10))
BRASS = toon("brass", (0.85, 0.65, 0.25))

W = bpy.data.objects.new("Wallace", None); link(W)
def part(o):
    o.parent = W
    return o

# body: a tall bean, coat over a dark trouser band
body = part(sphere("body", 0.19, (0, 0, 0.98), (1.0, 0.72, 1.45), COAT))
outline(body, 0.016)
pants = part(sphere("pants", 0.19, (0, 0, 0.79), (0.98, 0.70, 0.55), TROUSER))
# head: a big round white ball, sitting into the top of the body (no neck), looking up at the sign
head = part(sphere("head", 0.21, (0, 0, 1.36), (1, 0.92, 0.98), WHITE))
outline(head, 0.016)
head.rotation_euler = (math.radians(-14), 0, math.radians(-8))
# hair: a brown cap round the back and sides, under the hat
hair = part(sphere("hair", 0.214, (0, 0.012, 1.37), (1, 0.92, 0.98), HAIR))
bm = bmesh.new(); bm.from_mesh(hair.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.z < -0.02 and v.co.y > -0.05) or (v.co.y < -0.08 and v.co.z < 0.12)], context='VERTS')
bm.to_mesh(hair.data); bm.free()
outline(hair, 0.012)
# bowler hat
crown = part(sphere("crown", 0.19, (0, 0, 1.53), (1.02, 0.97, 0.62), HAT))
bm = bmesh.new(); bm.from_mesh(crown.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.002], context='VERTS'); bm.to_mesh(crown.data); bm.free()
outline(crown, 0.012)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.27, depth=0.022, location=(0, 0, 1.535)); brim = part(bpy.context.active_object)
brim.scale = (1, 0.95, 1); brim.data.materials.append(HAT); outline(brim, 0.01)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.196, depth=0.045, location=(0, 0, 1.565)); band = part(bpy.context.active_object)
band.scale = (1, 0.93, 1); band.data.materials.append(toon("band", (0.45, 0.08, 0.08)))
# face on the front of the head (-Y faces the camera): small dot eyes, heavy brows, glasses, a brush moustache
fy = -0.198
for sx in (-1, 1):
    e = part(sphere(f"eye{sx}", 0.022, (sx * 0.065, fy, 1.39), (0.85, 0.4, 1.15), INK, 16, 12))
    tube(f"brow{sx}", [(sx * 0.03, fy + 0.012, 1.465), (sx * 0.065, fy + 0.006, 1.478), (sx * 0.10, fy + 0.018, 1.47)], 0.012, INK).parent = W
    bpy.ops.mesh.primitive_torus_add(major_radius=0.046, minor_radius=0.007, location=(sx * 0.065, fy - 0.012, 1.39), rotation=(math.radians(90), 0, 0))
    g = part(bpy.context.active_object); g.data.materials.append(INK)
tube("bridge", [(-0.02, fy - 0.014, 1.395), (0, fy - 0.018, 1.40), (0.02, fy - 0.014, 1.395)], 0.006, INK).parent = W
tube("tache", [(-0.06, fy + 0.006, 1.315), (-0.02, fy - 0.004, 1.325), (0.02, fy - 0.004, 1.325), (0.06, fy + 0.006, 1.315)], 0.016, INK).parent = W
tube("mouth", [(-0.025, fy + 0.004, 1.285), (0, fy - 0.002, 1.279), (0.025, fy + 0.004, 1.285)], 0.006, INK).parent = W
# coat details: buttons, a collar line, pocket
for z in (1.06, 0.98, 0.90):
    b = part(sphere(f"btn{z}", 0.012, (0.012, -0.135, z), (1, 0.5, 1), BRASS, 12, 8))
tube("placket", [(0.0, -0.137, 1.16), (0.0, -0.138, 0.86)], 0.004, INK).parent = W
# legs: long dark tubes with a soft knee, shoes
for sx in (-1, 1):
    tube(f"leg{sx}", [(sx * 0.075, 0, 0.50), (sx * 0.085, -0.02, 0.27), (sx * 0.09, 0, 0.06)], 0.024, LIMB).parent = W
    s = part(sphere(f"shoe{sx}", 0.055, (sx * 0.095, -0.04, 0.038), (0.9, 1.5, 0.6), LIMB, 20, 12))
# arms: one hand on the hat brim (looking up at the sign), the other down holding an insurance case
tube("armL", [(-0.17, 0, 1.12), (-0.25, -0.05, 0.92), (-0.24, -0.06, 0.72)], 0.019, LIMB).parent = W
part(sphere("handL", 0.036, (-0.24, -0.06, 0.70), (1, 1, 1), LIMB, 16, 12))
tube("armR", [(0.17, 0, 1.12), (0.27, -0.10, 1.30), (0.17, -0.20, 1.50)], 0.019, LIMB).parent = W
part(sphere("handR", 0.036, (0.16, -0.21, 1.52), (1, 1, 1), LIMB, 16, 12))
bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.24, -0.08, 0.58)); case = part(bpy.context.active_object)
case.scale = (0.05, 0.26, 0.18); case.data.materials.append(toon("case", (0.30, 0.16, 0.08))); outline(case, 0.01)
LEGS = {"leg-1", "leg1", "shoe-1", "shoe1"}
for o in list(W.children):
    if o.name.split('.')[0] not in LEGS:
        o.location.z -= 0.24
        if o.type == 'CURVE':
            for sp in o.data.splines:
                for bp in sp.bezier_points:
                    bp.co.z -= 0.24; bp.handle_left.z -= 0.24; bp.handle_right.z -= 0.24
            o.location.z += 0.24  # curves were moved through their points, not the object
W.location = (0.25, -0.2, 0); W.rotation_euler = (0, 0, math.radians(18))

# ---------------------------------------------------------------- the street at night
def proc(name, kind):
    m = bpy.data.materials.new(name); nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial'); b = N.new('ShaderNodeBsdfPrincipled'); L.new(b.outputs[0], out.inputs['Surface'])
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    if kind == 'cobble':
        mp.inputs['Scale'].default_value = (7, 7, 7)
        v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; L.new(mp.outputs[0], v.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.0; r.color_ramp.elements[0].color = (0.01, 0.01, 0.012, 1)
        r.color_ramp.elements[1].position = 0.08; r.color_ramp.elements[1].color = (0.11, 0.10, 0.095, 1)
        L.new(v.outputs['Distance'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.18   # wet stones: the lamps reflect
        bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; L.new(v.outputs['Distance'], bump.inputs['Height']); L.new(bump.outputs[0], b.inputs['Normal'])
    if kind == 'brick':
        mp.inputs['Scale'].default_value = (1.0, 1.0, 1.0); mp.inputs['Rotation'].default_value = (math.radians(90), 0, 0)
        br = N.new('ShaderNodeTexBrick'); br.offset = 0.5; br.squash = 1.0; br.inputs['Color1'].default_value = (0.38, 0.11, 0.05, 1); br.inputs['Color2'].default_value = (0.26, 0.07, 0.035, 1)
        br.inputs['Mortar'].default_value = (0.5, 0.47, 0.42, 1); br.inputs['Scale'].default_value = 2.2; br.inputs['Brick Width'].default_value = 0.22; br.inputs['Row Height'].default_value = 0.075; br.inputs['Mortar Size'].default_value = 0.012
        L.new(mp.outputs[0], br.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; L.new(mp.outputs[0], nz.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 0.45
        L.new(br.outputs['Color'], mx.inputs[6]); L.new(nz.outputs['Color'], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.85
        bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.8; L.new(br.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs[0], b.inputs['Normal'])
    return m

COBBLE, BRICK = proc("cobble", 'cobble'), proc("brick", 'brick')
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 4, 0)); g = bpy.context.active_object; g.data.materials.append(COBBLE)
# a kerb and pavement
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 1.6, 0.06)); pv = bpy.context.active_object; pv.scale = (40, 2.2, 0.12)
pv.data.materials.append(pbr("pavement", (0.13, 0.13, 0.13), 0.4))
# terraced houses behind: brick, white window frames, a few lit windows, doors, chimneys
WIN_LIT = pbr("winlit", (0.9, 0.6, 0.3), 0.5, emit=(1.0, 0.52, 0.2), emit_strength=0.9)
WIN_DARK = pbr("windark", (0.02, 0.025, 0.035), 0.15)
FRAME = pbr("frame", (0.75, 0.72, 0.65), 0.5)
CURTAIN = pbr("curtain", (0.35, 0.05, 0.04), 0.9, emit=(0.6, 0.12, 0.05), emit_strength=0.6)
DOOR = pbr("door", (0.10, 0.18, 0.12), 0.5)
for k, x in enumerate([-5.0, -2.5, 0.0, 2.5, 5.0]):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 4.0, 3.0)); h = bpy.context.active_object; h.scale = (2.48, 1.5, 6.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    h.data.materials.append(BRICK)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + 0.8, 3.0, 6.3)); c = bpy.context.active_object; c.scale = (0.5, 0.5, 1.0); c.data.materials.append(BRICK)
    for (wx, wz, lit) in [(-0.55, 1.6, k % 2 == 0), (0.55, 1.6, False), (-0.55, 4.2, k == 1), (0.55, 4.2, k == 3)]:
        X = x + wx
        for (fx, fz, sx_, sz_) in [(0, 0.56, 0.78, 0.07), (0, -0.56, 0.78, 0.07), (-0.36, 0, 0.07, 1.18), (0.36, 0, 0.07, 1.18)]:
            bpy.ops.mesh.primitive_cube_add(size=1, location=(X + fx, 3.22, wz + fz)); f = bpy.context.active_object; f.scale = (sx_, 0.08, sz_); f.data.materials.append(FRAME)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(X, 3.16, wz - 0.64)); sl = bpy.context.active_object; sl.scale = (0.9, 0.2, 0.07); sl.data.materials.append(FRAME)
        bpy.ops.mesh.primitive_plane_add(size=1, location=(X, 3.27, wz), rotation=(math.radians(90), 0, 0)); p = bpy.context.active_object; p.scale = (0.66, 1.06, 1)
        p.data.materials.append(WIN_LIT if lit else WIN_DARK)
        for (bx_, bz_, sx_, sz_) in [(0, 0, 0.66, 0.035), (0, 0.27, 0.66, 0.02), (0, -0.27, 0.66, 0.02), (0, 0, 0.03, 1.06)]:
            bpy.ops.mesh.primitive_cube_add(size=1, location=(X + bx_, 3.255, wz + bz_)); gb = bpy.context.active_object; gb.scale = (sx_, 0.02, sz_); gb.data.materials.append(FRAME)
        if lit:
            for cx in (-0.22, 0.22):
                bpy.ops.mesh.primitive_cube_add(size=1, location=(X + cx, 3.265, wz + 0.02)); cu_ = bpy.context.active_object; cu_.scale = (0.2, 0.01, 1.0)
                cu_.data.materials.append(CURTAIN)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + 0.9, 3.22, 1.0)); d = bpy.context.active_object; d.scale = (0.5, 0.06, 2.0); d.data.materials.append(DOOR)

# the red telephone box (behind-left), lit inside
RED = pbr("boxred", (0.55, 0.03, 0.02), 0.35)
GLASS = pbr("boxglass", (0.5, 0.4, 0.25), 0.2, emit=(1.0, 0.72, 0.38), emit_strength=0.8)
bx, by = -1.05, 1.0
GL = bpy.data.materials.new("realglass"); GL.use_nodes = True
gb_ = GL.node_tree.nodes['Principled BSDF']
gb_.inputs['Base Color'].default_value = (0.9, 0.85, 0.7, 1); gb_.inputs['Roughness'].default_value = 0.05
gb_.inputs['Alpha'].default_value = 0.22; gb_.inputs['Emission Color'].default_value = (1.0, 0.75, 0.4, 1); gb_.inputs['Emission Strength'].default_value = 0.12
GL.surface_render_method = 'BLENDED'
def rbox(loc, scl, mat=RED, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o_ = bpy.context.active_object; o_.scale = scl; o_.data.materials.append(mat)
    if bevel:
        b_ = o_.modifiers.new("bev", 'BEVEL'); b_.width = bevel; b_.segments = 2
    return o_
H_, Wd = 2.5, 0.95
rbox((bx, by + Wd / 2 - 0.03, H_ / 2), (Wd, 0.06, H_))                      # back wall
for sx_ in (-1, 1):                                                          # side walls and corner posts
    rbox((bx + sx_ * (Wd / 2 - 0.03), by, H_ / 2), (0.06, Wd, H_))
    rbox((bx + sx_ * (Wd / 2), by - Wd / 2, H_ / 2), (0.1, 0.1, H_), bevel=0.02)
rbox((bx, by - Wd / 2, 0.35), (Wd, 0.06, 0.7))                               # front: kick panel, header
rbox((bx, by - Wd / 2, 2.25), (Wd, 0.06, 0.5))
rbox((bx, by, 0.03), (Wd, Wd, 0.06))                                         # floor
for k_ in range(4):                                                          # glazing bars: 4 uprights, 4 rails
    rbox((bx - 0.39 + k_ * 0.26, by - Wd / 2 - 0.01, 1.35), (0.035, 0.05, 1.3))
for k_ in range(4):
    rbox((bx, by - Wd / 2 - 0.01, 0.72 + k_ * 0.42), (Wd, 0.05, 0.035))
bpy.ops.mesh.primitive_plane_add(size=1, location=(bx, by - Wd / 2, 1.35), rotation=(math.radians(90), 0, 0)); gp_ = bpy.context.active_object
gp_.scale = (Wd - 0.06, 1.3, 1); gp_.data.materials.append(GL)
rbox((bx, by, 2.62), (1.05, 1.05, 0.25))                                     # roof
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.52, depth=0.95, location=(bx, by, 2.72), rotation=(math.radians(90), 0, 0)); dome = bpy.context.active_object
dome.scale = (1, 1, 0.35); dome.data.materials.append(RED)
# inside: the telephone on the back wall, a little shelf, a directory
BLACK = pbr("bakelite", (0.02, 0.02, 0.02), 0.25)
rbox((bx, by + 0.36, 1.45), (0.22, 0.1, 0.32), BLACK, 0.01)
rbox((bx + 0.13, by + 0.33, 1.52), (0.05, 0.06, 0.2), BLACK, 0.01)
rbox((bx, by + 0.3, 1.05), (0.5, 0.25, 0.04), pbr("shelf", (0.25, 0.15, 0.08), 0.6))
rbox((bx - 0.1, by + 0.3, 1.1), (0.2, 0.15, 0.05), pbr("directory", (0.6, 0.15, 0.1), 0.7))
sign = bpy.data.curves.new("tel", 'FONT'); sign.body = "TELEPHONE"; sign.align_x = 'CENTER'; sign.size = 0.12
to = bpy.data.objects.new("tel", sign); link(to); to.location = (bx, by - 0.49, 2.38); to.rotation_euler = (math.radians(90), 0, 0)
to.data.materials.append(pbr("telwhite", (1, 1, 1), 0.5, emit=(1, 1, 1), emit_strength=4))
bpy.ops.object.light_add(type='POINT', location=(bx, by, 2.0)); bl = bpy.context.active_object; bl.data.energy = 60; bl.data.color = (1.0, 0.8, 0.5); bl.data.shadow_soft_size = 0.3

# the gas lamp and the street sign MENLOVE GARDENS WEST (the camera looks up at it with him)
IRONM = pbr("iron", (0.03, 0.035, 0.03), 0.4, 0.6)
lx, ly = 0.9, 0.85
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.06, depth=3.6, location=(lx, ly, 1.8)); post = bpy.context.active_object; post.data.materials.append(IRONM)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.2, depth=0.42, location=(lx, ly, 3.78)); lan = bpy.context.active_object
lan.data.materials.append(pbr("lampglass", (1, 0.8, 0.4), 0.3, emit=(1.0, 0.7, 0.35), emit_strength=5))
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.28, depth=0.25, location=(lx, ly, 4.11)); cap = bpy.context.active_object; cap.data.materials.append(IRONM)
bpy.ops.object.light_add(type='POINT', location=(lx, ly - 0.1, 3.7)); gl = bpy.context.active_object; gl.data.energy = 600; gl.data.color = (1.0, 0.66, 0.32); gl.data.shadow_soft_size = 0.15
bpy.ops.object.light_add(type='SPOT', location=(lx, ly - 0.3, 3.6), rotation=(math.radians(15), 0, 0)); sp = bpy.context.active_object
sp.data.energy = 2500; sp.data.spot_size = math.radians(80); sp.data.spot_blend = 0.6; sp.data.color = (1.0, 0.68, 0.34)
bpy.ops.mesh.primitive_cube_add(size=1, location=(lx + 0.0, ly - 0.08, 2.75)); sb = bpy.context.active_object; sb.scale = (1.3, 0.04, 0.26)
sb.data.materials.append(pbr("signboard", (0.92, 0.9, 0.84), 0.6))
st = bpy.data.curves.new("street", 'FONT'); st.body = "MENLOVE GARDENS WEST"; st.align_x = 'CENTER'; st.align_y = 'CENTER'; st.size = 0.11
so = bpy.data.objects.new("street", st); link(so); so.location = (lx, ly - 0.105, 2.75); so.rotation_euler = (math.radians(90), 0, 0)
so.data.materials.append(pbr("signtext", (0.02, 0.02, 0.02), 0.6))

# ---------------------------------------------------------------- street dressing
METAL = pbr("rail", (0.35, 0.35, 0.36), 0.25, 0.9)
for ry in (-2.6, -2.05):  # tram rails set into the cobbles (he came by tram)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, ry, 0.005)); r = bpy.context.active_object; r.scale = (40, 0.06, 0.02); r.data.materials.append(METAL)
STEP = pbr("step", (0.35, 0.34, 0.32), 0.7)
for k, x in enumerate([-5.0, -2.5, 0.0, 2.5, 5.0]):
    for j in range(13):  # iron railings along the front gardens, a gap at each gate
        px = x - 1.15 + j * 0.19
        if abs(px - (x + 0.9)) < 0.3:
            continue
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.012, depth=0.95, location=(px, 2.85, 0.6)); rl = bpy.context.active_object; rl.data.materials.append(IRONM)
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.022, depth=0.06, location=(px, 2.85, 1.1)); tp = bpy.context.active_object; tp.data.materials.append(IRONM)
    for zr in (0.3, 0.95):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x - 0.45, 2.85, zr)); rb = bpy.context.active_object; rb.scale = (1.4, 0.02, 0.025); rb.data.materials.append(IRONM)
    for st_ in range(2):  # door steps
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x + 0.9, 3.05 - st_ * 0.18, 0.18 + st_ * 0.08)); stp = bpy.context.active_object
        stp.scale = (0.7, 0.25, 0.08); stp.data.materials.append(STEP)
def gaslamp(x, y, energy):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.06, depth=3.6, location=(x, y, 1.8)); pp = bpy.context.active_object; pp.data.materials.append(IRONM)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.2, depth=0.42, location=(x, y, 3.78)); ll = bpy.context.active_object
    ll.data.materials.append(pbr("lampglass2", (1, 0.8, 0.4), 0.3, emit=(1.0, 0.7, 0.35), emit_strength=5))
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.28, depth=0.25, location=(x, y, 4.11)); cc = bpy.context.active_object; cc.data.materials.append(IRONM)
    bpy.ops.object.light_add(type='POINT', location=(x, y - 0.1, 3.6)); pl = bpy.context.active_object; pl.data.energy = energy; pl.data.color = (1.0, 0.66, 0.32)
gaslamp(-6.5, 0.85, 1400)
gaslamp(-3.2, 0.85, 900)  # a second lamp far down the street
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.24, depth=0.6, location=(1.9, 1.5, 0.42)); bin_ = bpy.context.active_object; bin_.data.materials.append(pbr("bin", (0.18, 0.19, 0.2), 0.45, 0.7))
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.26, depth=0.05, location=(1.9, 1.5, 0.74)); lid = bpy.context.active_object; lid.data.materials.append(pbr("binlid", (0.2, 0.21, 0.22), 0.45, 0.7))
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.24, depth=1.4, location=(-2.25, 1.35, 0.82)); pb = bpy.context.active_object; pb.data.materials.append(RED)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.25, location=(-2.25, 1.35, 1.52)); pbt = bpy.context.active_object; pbt.scale = (1, 1, 0.45); pbt.data.materials.append(RED)
bpy.ops.mesh.primitive_cube_add(size=1, location=(-2.25, 1.11, 1.15)); slot = bpy.context.active_object; slot.scale = (0.18, 0.02, 0.03); slot.data.materials.append(pbr("slot", (0.01, 0.01, 0.01), 0.5))
PAPER = pbr("paper", (0.22, 0.2, 0.17), 0.95)
for (lx_, ly_, a_) in [(-0.4, -0.9, 0.3), (1.3, -1.6, 1.2), (-1.8, -0.4, 2.0), (0.9, 0.2, 0.7)]:  # litter on the wet stones
    bpy.ops.mesh.primitive_plane_add(size=0.25, location=(lx_, ly_, 0.008), rotation=(0, 0, a_)); lf = bpy.context.active_object; lf.data.materials.append(PAPER)
# the far corner pole: NORTH and SOUTH, but no EAST
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.04, depth=2.6, location=(-4.3, 0.95, 1.3)); fp = bpy.context.active_object; fp.data.materials.append(IRONM)
for i_, txt in enumerate(["MENLOVE GARDENS NORTH", "MENLOVE GARDENS SOUTH"]):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-4.3, 0.9, 2.45 - i_ * 0.24)); bd = bpy.context.active_object; bd.scale = (1.1, 0.03, 0.2)
    bd.data.materials.append(pbr("signboard2", (0.92, 0.9, 0.84), 0.6))
    tc_ = bpy.data.curves.new(f"far{i_}", 'FONT'); tc_.body = txt; tc_.align_x = 'CENTER'; tc_.align_y = 'CENTER'; tc_.size = 0.085
    to_ = bpy.data.objects.new(f"far{i_}", tc_); link(to_); to_.location = (-4.3, 0.88, 2.45 - i_ * 0.24); to_.rotation_euler = (math.radians(90), 0, 0)
    to_.data.materials.append(pbr("signtext2", (0.02, 0.02, 0.02), 0.6))

def bicycle(x, y, rot):
    bk = bpy.data.objects.new("bike", None); link(bk)
    FR = pbr("bikeframe", (0.05, 0.12, 0.08), 0.35, 0.6)
    for wx in (-0.5, 0.5):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.02, location=(wx, 0, 0.35), rotation=(math.radians(90), 0, 0)); w_ = bpy.context.active_object
        w_.data.materials.append(pbr("tyre", (0.02, 0.02, 0.02), 0.7)); w_.parent = bk
    for (a, b) in [((-0.5, 0, 0.35), (0.0, 0, 0.4)), ((0.0, 0, 0.4), (-0.15, 0, 0.8)), ((-0.15, 0, 0.8), (0.4, 0, 0.82)), ((0.4, 0, 0.82), (0.0, 0, 0.4)),
                   ((0.4, 0, 0.82), (0.5, 0, 0.35)), ((-0.5, 0, 0.35), (-0.15, 0, 0.8)), ((0.4, 0, 0.82), (0.38, 0, 1.0))]:
        t_ = tube("bar", [a, ((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2), b], 0.015, FR); t_.parent = bk
    t_ = tube("handle", [(0.38, -0.22, 1.0), (0.38, 0, 1.02), (0.38, 0.22, 1.0)], 0.014, FR); t_.parent = bk
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.17, 0, 0.86)); sd_ = bpy.context.active_object; sd_.scale = (0.2, 0.09, 0.05)
    sd_.data.materials.append(pbr("saddle", (0.2, 0.1, 0.05), 0.5)); sd_.parent = bk
    bk.location = (x, y, 0.0); bk.rotation_euler = (math.radians(-8), 0, rot)
    return bk
bicycle(2.9, 2.62, 0.0)
# the newsagent: a dark green shopfront on the left house, a lit window of papers and jars, a fascia sign
SHOPGREEN = pbr("shopgreen", (0.04, 0.16, 0.1), 0.5)
sxc = -5.0
bpy.ops.mesh.primitive_cube_add(size=1, location=(sxc, 3.12, 1.25)); sf = bpy.context.active_object; sf.scale = (2.3, 0.14, 2.5); sf.data.materials.append(SHOPGREEN)
bpy.ops.mesh.primitive_plane_add(size=1, location=(sxc - 0.35, 3.04, 1.15), rotation=(math.radians(90), 0, 0)); sw = bpy.context.active_object; sw.scale = (1.4, 1.5, 1)
sw.data.materials.append(pbr("shopglow", (0.9, 0.7, 0.4), 0.4, emit=(1.0, 0.7, 0.35), emit_strength=1.4))
for k_ in range(3):  # stacked papers and sweet jars in the window
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sxc - 0.85 + k_ * 0.5, 3.0, 0.55)); pp_ = bpy.context.active_object; pp_.scale = (0.35, 0.05, 0.25)
    pp_.data.materials.append(pbr("papers", (0.75, 0.72, 0.62), 0.9))
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.07, depth=0.22, location=(sxc - 0.85 + k_ * 0.5, 2.98, 1.0)); jr = bpy.context.active_object
    jr.data.materials.append(pbr("jar", (0.6, 0.2 + 0.2 * k_, 0.3), 0.15))
bpy.ops.mesh.primitive_cube_add(size=1, location=(sxc + 0.8, 3.03, 1.0)); sd2 = bpy.context.active_object; sd2.scale = (0.6, 0.04, 2.0); sd2.data.materials.append(DOOR)
fx_ = bpy.data.curves.new("fascia", 'FONT'); fx_.body = "NEWSAGENT"; fx_.align_x = 'CENTER'; fx_.align_y = 'CENTER'; fx_.size = 0.24
fo_ = bpy.data.objects.new("fascia", fx_); link(fo_); fo_.location = (sxc, 3.03, 2.25); fo_.rotation_euler = (math.radians(90), 0, 0)
fo_.data.materials.append(pbr("gold", (0.85, 0.65, 0.25), 0.3, 0.8))
bpy.ops.object.light_add(type='AREA', location=(sxc - 0.35, 2.7, 1.2), rotation=(math.radians(90), 0, 0)); sl_ = bpy.context.active_object
sl_.data.energy = 160; sl_.data.size = 1.4; sl_.data.color = (1.0, 0.72, 0.4)

# night: a cold blue moon key from behind-right, low fog, the warm lamp as the key on his face
bpy.ops.object.light_add(type='SUN', location=(0, 0, 10), rotation=(math.radians(55), 0, math.radians(150))); moon = bpy.context.active_object
moon.data.energy = 3.0; moon.data.color = (0.55, 0.68, 1.0)
bpy.ops.object.light_add(type='AREA', location=(1.2, -2.5, 2.2), rotation=(math.radians(75), 0, math.radians(20))); fill = bpy.context.active_object
fill.data.energy = 90; fill.data.size = 2.0; fill.data.color = (0.6, 0.7, 1.0)
world = bpy.data.worlds.new("night"); sc.world = world; nt, N, L = nodes(world)
out = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = (0.03, 0.05, 0.10, 1); bg.inputs['Strength'].default_value = 1.0
vol = N.new('ShaderNodeVolumePrincipled'); vol.inputs['Density'].default_value = 0.018; vol.inputs['Color'].default_value = (0.6, 0.66, 0.8, 1)
L.new(bg.outputs[0], out.inputs['Surface']); L.new(vol.outputs[0], out.inputs['Volume'])
try:
    sc.eevee.volumetric_end = 30
except Exception:
    pass

# camera: low, looking up past him at the sign (the hook picture), 9:16
cam = bpy.data.cameras.new("cam"); cam.lens = 24
co = bpy.data.objects.new("cam", cam); link(co); sc.camera = co
if VIEW == "wide":
    cam.lens = 20
    co.location = (3.6, -4.6, 1.6)
    d = Vector((-2.2, 1.6, 1.4)) - co.location
else:
    co.location = (0.45, -2.9, 1.0)
    d = Vector((0.0, 0.9, 1.65)) - co.location
co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("WROTE", OUT)
