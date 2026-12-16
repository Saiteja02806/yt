# Blender pilot (14 Nov 2026): the tunnel dig, built entirely by script, to test whether Blender gets us
# closer to the Ricks look than our Three.js sets. No downloaded assets: everything is procedural.
# Run: blender -b --python tunnel_pilot.py -- <output.png> [samples] [percent]
import bpy, bmesh, math, random, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '//pilot.png'
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
PCT = int(argv[2]) if len(argv) > 2 else 100
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


# ---------- helpers ----------
def mat_principled(name, color, rough=0.9, bump=0.0, noise_scale=8.0, color2=None, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Base Color'].default_value = (*color, 1)
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emit
    if color2 or bump:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = noise_scale
        n.inputs['Detail'].default_value = 8
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        if color2:
            ramp = nt.nodes.new('ShaderNodeValToRGB')
            ramp.color_ramp.elements[0].position = 0.35
            ramp.color_ramp.elements[0].color = (*color, 1)
            ramp.color_ramp.elements[1].position = 0.7
            ramp.color_ramp.elements[1].color = (*color2, 1)
            nt.links.new(n.outputs['Fac'], ramp.inputs['Fac'])
            nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mat_flat(name, color, strength=1.0):
    # flat "drawn" colour that ignores lighting a little (Ricks characters look like paper cut-outs)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    mix = nt.nodes.new('ShaderNodeMixShader')
    dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
    em = nt.nodes.new('ShaderNodeEmission')
    dif.inputs['Color'].default_value = (*color, 1)
    em.inputs['Color'].default_value = (*color, 1)
    em.inputs['Strength'].default_value = strength
    mix.inputs['Fac'].default_value = 0.35
    nt.links.new(dif.outputs['BSDF'], mix.inputs[1])
    nt.links.new(em.outputs['Emission'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m


def mat_ink():
    # black outline shell: only back faces are visible (inverted hull)
    m = bpy.data.materials.new('ink')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mix = nt.nodes.new('ShaderNodeMixShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (0.01, 0.008, 0.006, 1)
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    # the shell's normals are flipped: faces seen from outside are back faces -> invisible; the far side shows as ink
    nt.links.new(em.outputs['Emission'], mix.inputs[1])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m


INK = None


def outline(obj, thick=0.02):
    global INK
    if INK is None:
        INK = mat_ink()
    obj.data.materials.append(INK)
    s = obj.modifiers.new('outline', 'SOLIDIFY')
    s.thickness = thick
    s.offset = 1
    s.use_flip_normals = True
    s.material_offset = len(obj.data.materials) - 1
    s.use_rim = False


def add(obj_op, **kw):
    obj_op(**kw)
    return bpy.context.active_object


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02):
    o = add(bpy.ops.mesh.primitive_cube_add, size=1, location=loc, rotation=rot)
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL')
        b.width = bevel
        b.segments = 2
    o.data.materials.append(mat)
    return o


# ---------- materials ----------
M_DIRT = mat_principled('dirt', (0.13, 0.045, 0.015), 0.95, bump=0.9, noise_scale=3.5, color2=(0.50, 0.20, 0.06))
M_ROCK = mat_principled('rock', (0.33, 0.30, 0.27), 0.9, bump=0.6, noise_scale=6, color2=(0.55, 0.50, 0.44))
M_ROCK2 = mat_principled('rock2', (0.42, 0.26, 0.15), 0.9, bump=0.6, noise_scale=6, color2=(0.62, 0.42, 0.25))
M_WOODS = [mat_principled('wood%d' % i, c, 0.7, bump=0.35, noise_scale=14, color2=tuple(x * 1.35 for x in c)) for i, c in enumerate([(0.20, 0.08, 0.025), (0.30, 0.13, 0.04), (0.13, 0.05, 0.015), (0.38, 0.19, 0.06)])]
M_METAL = mat_principled('metal', (0.45, 0.47, 0.5), 0.35)
M_RED = mat_principled('red', (0.75, 0.10, 0.07), 0.5)
M_GLOW = mat_principled('glow', (1.0, 0.72, 0.35), 0.5, emit=18)

# ---------- tunnel: a displaced rock tube ----------
L = 26
tube = add(bpy.ops.mesh.primitive_cylinder_add, vertices=48, radius=2.4, depth=L, location=(0, L / 2 - 3, 1.55), rotation=(math.pi / 2, 0, 0), end_fill_type='NOTHING')
tube.scale = (1.0, 0.82, 1.0)
bpy.ops.object.transform_apply(scale=True, rotation=True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.subdivide(number_cuts=40)
bpy.ops.mesh.normals_make_consistent(inside=True)
bpy.ops.object.mode_set(mode='OBJECT')
tex = bpy.data.textures.new('rocknoise', 'CLOUDS')
tex.noise_scale = 1.1
tex.noise_depth = 3
d = tube.modifiers.new('disp', 'DISPLACE')
d.texture = tex
d.strength = 0.55
tex2 = bpy.data.textures.new('fine', 'CLOUDS')
tex2.noise_scale = 0.25
d2 = tube.modifiers.new('disp2', 'DISPLACE')
d2.texture = tex2
d2.strength = 0.12
smooth(tube)
tube.data.materials.append(M_DIRT)
# end wall (the dig face)
face = add(bpy.ops.mesh.primitive_uv_sphere_add, radius=2.6, location=(0, L - 3.4, 1.4), segments=48, ring_count=24)
face.scale = (1, 0.5, 0.9)
dd = face.modifiers.new('disp', 'DISPLACE')
dd.texture = tex
dd.strength = 0.5
smooth(face)
face.data.materials.append(M_DIRT)

# ---------- floor: packed earth + individual planks with gaps and random tones ----------
box('ground', (6, L + 4, 0.3), (0, L / 2 - 3, -0.17), M_DIRT, bevel=0)
y = -3.0
while y < L - 5:
    w = random.uniform(0.34, 0.5)
    p = box('plank', (random.uniform(2.5, 2.9), w, 0.07), (random.uniform(-0.08, 0.08), y + w / 2, 0.02 + random.uniform(0, 0.015)), random.choice(M_WOODS), rot=(random.uniform(-0.01, 0.01), 0, random.uniform(-0.03, 0.03)), bevel=0.012)
    y += w + random.uniform(0.02, 0.05)

# ---------- timber frames with braces, every 3 m ----------
for i in range(7):
    yy = -1.5 + i * 3.1
    for s in (-1, 1):
        box('post', (0.26, 0.26, 3.1), (s * 1.62, yy, 1.5), random.choice(M_WOODS), rot=(0, s * 0.05, random.uniform(-0.05, 0.05)), bevel=0.03)
        box('brace', (0.16, 0.16, 1.0), (s * 1.3, yy, 2.72), random.choice(M_WOODS), rot=(0, s * 0.8, 0), bevel=0.02)
    box('beam', (3.9, 0.3, 0.28), (0, yy, 3.08), random.choice(M_WOODS), rot=(0, random.uniform(-0.02, 0.02), 0), bevel=0.03)
    # hanging lantern on every other frame: a real light source with a glowing glass
    if i % 2 == 0:
        lx = random.choice((-0.7, 0.6))
        box('hook', (0.02, 0.02, 0.45), (lx, yy, 2.72), M_METAL, bevel=0)
        cage = add(bpy.ops.mesh.primitive_cylinder_add, vertices=12, radius=0.11, depth=0.26, location=(lx, yy, 2.4))
        cage.data.materials.append(M_GLOW)
        cap = add(bpy.ops.mesh.primitive_cone_add, vertices=12, radius1=0.16, depth=0.1, location=(lx, yy, 2.58))
        cap.data.materials.append(M_METAL)
        base = add(bpy.ops.mesh.primitive_cylinder_add, vertices=12, radius=0.13, depth=0.05, location=(lx, yy, 2.25))
        base.data.materials.append(M_METAL)
        lamp = bpy.data.lights.new('lantern', 'POINT')
        lamp.energy = 900
        lamp.color = (1.0, 0.62, 0.30)
        lamp.shadow_soft_size = 0.12
        lo = bpy.data.objects.new('lantern', lamp)
        lo.location = (lx, yy, 2.32)
        col.objects.link(lo)

# ---------- scattered rocks and gravel (hundreds of individual stones, like the references) ----------
rock_src = []
for k in range(5):
    r = add(bpy.ops.mesh.primitive_ico_sphere_add, subdivisions=2, radius=1, location=(0, 0, -20))
    t = bpy.data.textures.new('r%d' % k, 'VORONOI')
    t.noise_scale = 1.2 + k * 0.3
    m = r.modifiers.new('d', 'DISPLACE')
    m.texture = t
    m.strength = 0.5
    bpy.ops.object.modifier_apply(modifier='d')
    smooth(r)
    r.data.materials.append(M_ROCK if k % 2 else M_ROCK2)
    rock_src.append(r)


def stone(loc, s):
    src = random.choice(rock_src)
    o = bpy.data.objects.new('stone', src.data)
    o.location = loc
    o.scale = (s * random.uniform(0.7, 1.3), s * random.uniform(0.7, 1.3), s * random.uniform(0.5, 0.9))
    o.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))
    col.objects.link(o)


for _ in range(650):  # gravel along both walls
    s = random.choice((-1, 1))
    stone((s * random.uniform(1.35, 2.0), random.uniform(-3, L - 5), random.uniform(0.0, 0.12)), random.uniform(0.03, 0.11))
for _ in range(40):  # bigger rocks
    s = random.choice((-1, 1))
    stone((s * random.uniform(1.5, 1.95), random.uniform(-2, L - 5), 0.12), random.uniform(0.14, 0.3))
for _ in range(260):  # rubble pile at the dig face
    a = random.uniform(0, math.pi * 2)
    rr = abs(random.gauss(0, 0.75))
    stone((math.cos(a) * rr * 1.1 - 0.2, L - 5.6 + math.sin(a) * rr * 0.6, max(0.05, 0.7 - rr * 0.55) * random.uniform(0.2, 1)), random.uniform(0.05, 0.2))

# ---------- props: buckets, a crate, a pickaxe, rails for the dirt cart ----------
for (bx, by) in ((1.05, 7.2), (1.25, 6.5)):
    bk = add(bpy.ops.mesh.primitive_cone_add, vertices=24, radius1=0.2, radius2=0.26, depth=0.42, location=(bx, by, 0.27))
    bk.data.materials.append(M_RED)
    smooth(bk)
    soil = add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.24, location=(bx, by, 0.46))
    soil.scale = (1, 1, 0.35)
    soil.data.materials.append(M_DIRT)
    for _ in range(14):
        stone((bx + random.uniform(-0.15, 0.15), by + random.uniform(-0.15, 0.15), 0.52), random.uniform(0.03, 0.06))
for i in range(2):
    cr = box('crate', (0.6, 0.6, 0.5), (-1.15 + i * 0.1, 4.2 + i * 0.75, 0.3 + i * 0.0), random.choice(M_WOODS), rot=(0, 0, 0.3 * i + 0.1), bevel=0.02)
for s in (-0.45, 0.45):
    box('rail', (0.06, L - 2, 0.07), (s, L / 2 - 4, 0.09), M_METAL, bevel=0.01)

# ---------- characters (Ricks style: white round head, bean body, ink outline, stick legs) ----------
M_SKIN = mat_flat('skin', (1.0, 0.97, 0.90), 1.0)
M_BLACK = mat_flat('black', (0.012, 0.01, 0.008), 0.0)
M_BLUSH = mat_flat('blush', (1.0, 0.55, 0.5), 0.8)


def character(loc, rot_z, body_col, hat_col, mood='focused', scale=1.0, lean=0.0):
    root = bpy.data.objects.new('char', None)
    root.location = loc
    root.rotation_euler = (lean, 0, rot_z)
    root.scale = (scale,) * 3
    col.objects.link(root)

    def child(o):
        o.parent = root
        return o

    legs_h = 0.62
    for s in (-1, 1):
        leg = child(add(bpy.ops.mesh.primitive_cylinder_add, vertices=10, radius=0.022, depth=legs_h, location=(s * 0.1, 0, legs_h / 2)))
        leg.data.materials.append(M_BLACK)
        foot = child(add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.06, location=(s * 0.1, -0.03, 0.03)))
        foot.scale = (0.8, 1.5, 0.5)
        foot.data.materials.append(M_BLACK)
    # bean body, wider at the bottom
    body = child(add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.3, location=(0, 0, legs_h + 0.3), segments=32, ring_count=16))
    body.scale = (0.95, 0.8, 1.25)
    smooth(body)
    body.data.materials.append(mat_flat('body', body_col, 0.6))
    outline(body, 0.02)
    belt = child(add(bpy.ops.mesh.primitive_torus_add, major_radius=0.275, minor_radius=0.03, location=(0, 0, legs_h + 0.2)))
    belt.scale = (0.97, 0.82, 1)
    belt.data.materials.append(M_BLACK)
    # big round head
    hz = legs_h + 0.98
    head = child(add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.4, location=(0, 0, hz), segments=48, ring_count=24))
    smooth(head)
    head.data.materials.append(M_SKIN)
    outline(head, 0.024)

    def on_face(x, z, sx, sz, mat, rot=0.0, depth=0.02):
        # a flat feature stuck on the front of the head (front is -Y)
        yy = -math.sqrt(max(0.0, 0.4 ** 2 - x * x - z * z)) - 0.004
        o = child(add(bpy.ops.mesh.primitive_uv_sphere_add, radius=1, location=(x, yy, hz + z), segments=16, ring_count=8))
        o.scale = (sx, depth, sz)
        o.rotation_euler = (z * 1.6, rot, -x * 1.9)
        o.data.materials.append(mat)
        return o

    ey = 0.02
    for s in (-1, 1):
        on_face(s * 0.11, ey, 0.045, 0.058, M_BLACK)
        on_face(s * 0.2, -0.07, 0.05, 0.03, M_BLUSH, depth=0.008)
        if mood == 'focused':
            on_face(s * 0.12, ey + 0.115, 0.075, 0.02, M_BLACK, rot=s * 0.45)
        else:
            on_face(s * 0.12, ey + 0.15, 0.075, 0.02, M_BLACK, rot=-s * 0.3)
    if mood == 'focused':
        on_face(0, -0.13, 0.05, 0.012, M_BLACK)
    else:
        on_face(0, -0.14, 0.04, 0.045, M_BLACK)
    # hard hat with brim and lamp
    hat = child(add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.36, location=(0, 0.02, hz + 0.2), segments=32, ring_count=16))
    hat.scale = (1.02, 1.05, 0.62)
    smooth(hat)
    hat.data.materials.append(mat_flat('hat', hat_col, 0.7))
    outline(hat, 0.02)
    brim = child(add(bpy.ops.mesh.primitive_cylinder_add, vertices=32, radius=0.43, depth=0.04, location=(0, -0.04, hz + 0.2)))
    brim.data.materials.append(hat.data.materials[0])
    outline(brim, 0.016)
    lampm = child(add(bpy.ops.mesh.primitive_cylinder_add, vertices=16, radius=0.07, depth=0.06, location=(0, -0.36, hz + 0.3), rotation=(math.pi / 2, 0, 0)))
    lampm.data.materials.append(M_GLOW)
    return root, legs_h


def arm(root, a, b, colr, thick=0.045):
    # a tube arm from shoulder a to hand b (in the character's space), with a white ball hand
    mid = (Vector(a) + Vector(b)) / 2 + Vector((0, -0.05, -0.08))
    cu = bpy.data.curves.new('arm', 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(2)
    for p, v in zip(sp.bezier_points, (a, mid, b)):
        p.co = v
        p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.bevel_depth = thick
    cu.bevel_resolution = 4
    o = bpy.data.objects.new('arm', cu)
    o.parent = root
    col.objects.link(o)
    o.data.materials.append(mat_flat('sleeve', colr, 0.6))
    h = add(bpy.ops.mesh.primitive_uv_sphere_add, radius=0.075, location=b)
    h.parent = root
    h.data.materials.append(M_SKIN)
    outline(h, 0.014)


def pickaxe(root, grip_a, grip_b):
    a, b = Vector(grip_a), Vector(grip_b)
    d = (b - a).normalized()
    start = a - d * 0.25
    length = 1.25
    mid = start + d * length / 2
    h = add(bpy.ops.mesh.primitive_cylinder_add, vertices=12, radius=0.028, depth=length, location=mid)
    h.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    h.parent = root
    h.data.materials.append(M_WOODS[1])
    outline(h, 0.01)
    tip = start + d * length
    hd = add(bpy.ops.mesh.primitive_cone_add, vertices=8, radius1=0.05, radius2=0.012, depth=0.75, location=tip)
    hd.rotation_euler = (d.cross(Vector((1, 0, 0)))).to_track_quat('Z', 'Y').to_euler()
    hd.parent = root
    hd.data.materials.append(M_METAL)
    outline(hd, 0.01)


# ---------- cast cards: the drawn base cast (cast.py) standing in the 3D world, Ricks style ----------
import os
CAST_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast')


def card(name, expr, loc, height=1.9, rot_z=0.0):
    img = bpy.data.images.load(os.path.join(CAST_DIR, '%s_%s.png' % (name, expr)))
    w = height * img.size[0] / img.size[1]
    o = add(bpy.ops.mesh.primitive_plane_add, size=1, location=(loc[0], loc[1], loc[2] + height / 2), rotation=(math.pi / 2, 0, rot_z))
    o.scale = (w, height, 1)
    m = bpy.data.materials.new('card_' + name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = 0.9
    mix = nt.nodes.new('ShaderNodeMixShader')
    mix.inputs['Fac'].default_value = 0.45  # part lit by the scene, part self-lit so faces stay readable
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    amix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], dif.inputs['Color'])
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    nt.links.new(dif.outputs['BSDF'], mix.inputs[1])
    nt.links.new(em.outputs['Emission'], mix.inputs[2])
    nt.links.new(tex.outputs['Alpha'], amix.inputs['Fac'])
    nt.links.new(tr.outputs['BSDF'], amix.inputs[1])
    nt.links.new(mix.outputs['Shader'], amix.inputs[2])
    nt.links.new(amix.outputs['Shader'], out.inputs['Surface'])
    o.data.materials.append(m)
    return o


card('ace', 'smug', (0.45, 4.3, 0.05), 2.0, rot_z=-0.15)
card('boss', 'rage', (-0.85, 6.4, 0.05), 2.0, rot_z=-0.1)
card('rookie', 'worried', (0.75, 8.6, 0.05), 1.8, rot_z=-0.1)

# ---------- light: warm lanterns against a cool fill from the tunnel mouth, dusty air ----------
key = bpy.data.lights.new('fill', 'AREA')
key.energy = 1300
key.color = (0.45, 0.62, 1.0)
key.size = 4
ko = bpy.data.objects.new('fill', key)
ko.location = (0.5, -5, 2.2)
ko.rotation_euler = (math.radians(80), 0, 0)
col.objects.link(ko)
rim = bpy.data.lights.new('rim', 'SPOT')
rim.energy = 1400
rim.color = (1.0, 0.55, 0.22)
rim.spot_size = 1.2
ro = bpy.data.objects.new('rim', rim)
ro.location = (-0.6, 12.5, 2.6)
ro.rotation_euler = (math.radians(-75), 0, math.radians(180))
col.objects.link(ro)
face_l = bpy.data.lights.new('face', 'AREA')
face_l.energy = 90
face_l.color = (1.0, 0.85, 0.7)
face_l.size = 2
fo = bpy.data.objects.new('face', face_l)
fo.location = (0.2, 1.2, 2.0)
fo.rotation_euler = (math.radians(72), 0, 0)
col.objects.link(fo)

world = bpy.data.worlds.new('w')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.03, 0.06, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
scene.world = world
# thin dust in the air so the lanterns glow
vol = add(bpy.ops.mesh.primitive_cube_add, size=1, location=(0, L / 2 - 3, 1.6))
vol.scale = (5, L, 3.4)
vm = bpy.data.materials.new('dust')
vm.use_nodes = True
vm.node_tree.nodes.clear()
vo = vm.node_tree.nodes.new('ShaderNodeOutputMaterial')
vs = vm.node_tree.nodes.new('ShaderNodeVolumeScatter')
vs.inputs['Density'].default_value = 0.010
vs.inputs['Color'].default_value = (1, 0.9, 0.8, 1)
vm.node_tree.links.new(vs.outputs['Volume'], vo.inputs['Volume'])
vol.data.materials.append(vm)

# ---------- camera: low, wide, 9:16, shallow focus on the digger ----------
cam = bpy.data.cameras.new('cam')
cam.lens = 22
cam.dof.use_dof = True
cam.dof.focus_distance = 3.4
cam.dof.aperture_fstop = 2.2
co = bpy.data.objects.new('cam', cam)
co.location = (-0.5, 1.3, 0.75)
co.rotation_euler = (math.radians(97), 0, math.radians(-13))
col.objects.link(co)
scene.camera = co

# ---------- render ----------
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for dv in prefs.devices:
    dv.use = dv.type == 'OPTIX'
scene.cycles.device = 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.denoiser = 'OPTIX'
scene.cycles.volume_bounces = 1
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = PCT
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - High Contrast'
scene.render.filepath = OUT
scene.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('RENDERED', OUT)
