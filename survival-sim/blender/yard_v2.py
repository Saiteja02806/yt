# Survival Simulation: zombie yard v2 (15 Nov 2026), Cycles + rebuilt characters. Everything built by script in Blender:
# 3D ink-toon characters (egg heads, thick outline, dot eyes, thick brows, stick legs) and a sunny
# American front yard (siding house, picket fence, mailbox, trees, tufted grass, real sun shadows).
# Run: blender -b --python yard_test.py -- <out_dir> [engine]
import bpy, math, random, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT_DIR = argv[0] if argv else os.path.dirname(os.path.abspath(__file__))
SAMPLES = int(argv[1]) if len(argv) > 1 else 64
PCT = int(argv[2]) if len(argv) > 2 else 100
ONLY = argv[3].split(',') if len(argv) > 3 else ['girl', 'zombie', 'wide']
SKY = float(argv[4]) if len(argv) > 4 else 0.11
random.seed(3)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


# ---------------- materials ----------------
def mat(name, color, rough=0.8, noise=None, scale=6.0, emit=0.0, spec=0.2):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    try:
        b.inputs['Specular IOR Level'].default_value = spec
    except KeyError:
        pass
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emit
    if noise:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 6
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = (*color, 1)
        ramp.color_ramp.elements[1].color = (*noise, 1)
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        nt.links.new(n.outputs['Fac'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


def toon(name, color, emit=0.12):
    # character colours: matte, a little self-lit so faces and clothes stay bright in shade
    return mat(name, color, rough=0.9, emit=emit, spec=0.05)


INK = None


def ink():
    global INK
    if INK:
        return INK
    m = bpy.data.materials.new('ink')
    m.use_nodes = True
    m.use_backface_culling = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mix = nt.nodes.new('ShaderNodeMixShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (0.01, 0.008, 0.006, 1)
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(em.outputs['Emission'], mix.inputs[1])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    # only the camera sees the ink shell; for light and shadow rays it is fully transparent
    # (otherwise the shell shades the character underneath: grey skin, black clothes)
    lp = nt.nodes.new('ShaderNodeLightPath')
    mix2 = nt.nodes.new('ShaderNodeMixShader')
    tr2 = nt.nodes.new('ShaderNodeBsdfTransparent')
    nt.links.new(lp.outputs['Is Camera Ray'], mix2.inputs['Fac'])
    nt.links.new(tr2.outputs['BSDF'], mix2.inputs[1])
    nt.links.new(mix.outputs['Shader'], mix2.inputs[2])
    nt.links.new(mix2.outputs['Shader'], out.inputs['Surface'])
    INK = m
    return m


def outline(o, t=0.025):
    o.data.materials.append(ink())
    s = o.modifiers.new('outline', 'SOLIDIFY')
    s.thickness = t
    s.offset = 1
    s.use_flip_normals = True
    s.material_offset = len(o.data.materials) - 1
    s.use_rim = False


def act():
    return bpy.context.active_object


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def box(size, loc, m, rot=(0, 0, 0), bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = act()
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL')
        b.width = bevel
        b.segments = 2
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def sphere(loc, scale, m, seg=32, parent=None, out=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=seg, ring_count=seg // 2)
    o = act()
    o.scale = scale
    smooth(o)
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    if out:
        outline(o, out)
    return o


def cyl(r, h, loc, m, rot=(0, 0, 0), verts=16, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = act()
    smooth(o)
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


# ---------------- characters v2 (15 Nov 2026) ----------------
# Rebuilt after the first test was rejected: drawn faces projected on the head (faces.py), real hair
# shapes, limbs that bend at elbow and knee, mitten hands with thumbs, sneakers, clothing details.
import bmesh
FACE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces')
INK_F = toon('inkface', (0.012, 0.01, 0.008), 0.0)
WHITE = toon('white', (0.95, 0.95, 0.93), 0.25)
SKINC = (1.0, 0.95, 0.86)
ZSKINC = (0.33, 0.58, 0.2)
SKIN = toon('skin', SKINC, 0.25)
ZSKIN = toon('zskin', ZSKINC, 0.1)


def head_mat(name, base, png):
    # flat cartoon skin with the drawn face projected from the front (object space: unit sphere)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out, tc, sep = N('ShaderNodeOutputMaterial'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ')
    mu, mv, comb, img = N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeCombineXYZ'), N('ShaderNodeTexImage')
    lt, ma, mixc = N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeMixRGB')
    dif, em, mixs = N('ShaderNodeBsdfDiffuse'), N('ShaderNodeEmission'), N('ShaderNodeMixShader')
    for n in (mu, mv):
        n.operation = 'MULTIPLY_ADD'
        n.inputs[1].default_value = 0.5
        n.inputs[2].default_value = 0.5
    lt.operation = 'LESS_THAN'
    lt.inputs[1].default_value = 0.0
    ma.operation = 'MULTIPLY'
    img.image = bpy.data.images.load(os.path.join(FACE_DIR, png))
    img.extension = 'CLIP'
    mixc.inputs['Color1'].default_value = (*base, 1)
    em.inputs['Strength'].default_value = 0.55
    mixs.inputs['Fac'].default_value = 0.3
    L = nt.links.new
    L(tc.outputs['Object'], sep.inputs[0])
    L(sep.outputs['X'], mu.inputs[0])
    L(sep.outputs['Z'], mv.inputs[0])
    L(mu.outputs[0], comb.inputs['X'])
    L(mv.outputs[0], comb.inputs['Y'])
    L(comb.outputs[0], img.inputs['Vector'])
    L(sep.outputs['Y'], lt.inputs[0])
    L(img.outputs['Alpha'], ma.inputs[0])
    L(lt.outputs[0], ma.inputs[1])
    L(ma.outputs[0], mixc.inputs['Fac'])
    L(img.outputs['Color'], mixc.inputs['Color2'])
    L(mixc.outputs[0], dif.inputs['Color'])
    L(mixc.outputs[0], em.inputs['Color'])
    L(dif.outputs[0], mixs.inputs[1])
    L(em.outputs[0], mixs.inputs[2])
    L(mixs.outputs[0], out.inputs['Surface'])
    return m


def limb(root, pts, m, thick):
    cu = bpy.data.curves.new('limb', 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for p, v in zip(sp.bezier_points, pts):
        p.co = v
        p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.bevel_depth = thick
    cu.bevel_resolution = 5
    cu.use_fill_caps = True
    o = bpy.data.objects.new('limb', cu)
    o.parent = root
    col.objects.link(o)
    o.data.materials.append(m)
    return o


def hand(root, at, m, side, r=0.095):
    sphere(at, (r, r * 0.8, r * 1.05), m, 20, parent=root, out=0.016)
    sphere((at[0] + side * r * 0.75, at[1] - r * 0.25, at[2] + r * 0.35), (r * 0.42, r * 0.38, r * 0.5), m, 12, parent=root, out=0.012)


def cut_sphere(loc, scale, m, co, no, parent, out=0.022):
    # a sphere with one side sliced away (hair caps, fringes)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=48, ring_count=24)
    o = act()
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(o.data)
    bm.free()
    o.scale = scale
    smooth(o)
    o.data.materials.append(m)
    o.parent = parent
    if out:
        outline(o, out)
    return o


def character(loc, rot_z, kind, scale=1.0, expr='worried', pose='stand'):
    root = bpy.data.objects.new(kind, None)
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)
    root.scale = (scale,) * 3
    col.objects.link(root)
    zombie = kind.startswith('zombie')
    LEG = 0.78
    hip = LEG + 0.06
    # legs: thin ink lines with a knee, feet in shoes
    for s in (-1, 1):
        fx = s * 0.13 + (0.05 * s if zombie else 0)
        knee = (s * 0.12 + (0.05 if zombie else 0.0), -0.05 if not zombie else -0.09, LEG * 0.5)
        limb(root, [(s * 0.1, 0, hip), knee, (fx, 0.0, 0.07)], INK_F, 0.028)
        if kind == 'girl':
            sphere((fx, -0.07, 0.065), (0.085, 0.15, 0.065), WHITE, 20, parent=root, out=0.014)
            sphere((fx, -0.07, 0.022), (0.09, 0.155, 0.022), toon('sole', (0.85, 0.85, 0.85), 0.2), 16, parent=root)
            sphere((fx, -0.19, 0.075), (0.05, 0.04, 0.03), toon('toecap', (0.8, 0.03, 0.03), 0.1), 12, parent=root)
        else:
            sphere((fx, -0.06, 0.055), (0.085, 0.14, 0.06), toon('zshoe', (0.16, 0.12, 0.1), 0.05), 16, parent=root, out=0.012)
    # body
    bz = LEG + 0.42
    if kind == 'girl':
        bcol = (0.78, 0.03, 0.03)
        bc = toon('hoodie', bcol, 0.1)
        dark = toon('hoodie_dark', (0.55, 0.02, 0.02), 0.08)
        sphere((0, 0, bz), (0.32, 0.27, 0.47), bc, 32, parent=root, out=0.022)
        # hood lying behind the neck, kangaroo pocket, hem band, drawstrings with white tips
        bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.085, location=(0, 0.07, bz + 0.4), rotation=(0.35, 0, 0))
        h = act()
        smooth(h)
        h.data.materials.append(bc)
        h.parent = root
        outline(h, 0.016)
        cut_sphere((0, -0.2, bz - 0.13), (0.2, 0.09, 0.11), dark, (0, 0, 0.55), (0, 0, 1), root, out=0.012)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.235, minor_radius=0.04, location=(0, 0, bz - 0.36))
        hb = act()
        hb.scale = (1.0, 0.84, 1.0)
        smooth(hb)
        hb.data.materials.append(dark)
        hb.parent = root
        for s in (-1, 1):
            limb(root, [(s * 0.07, -0.22, bz + 0.33), (s * 0.085, -0.275, bz + 0.2), (s * 0.075, -0.285, bz + 0.07)], WHITE, 0.011)
            sphere((s * 0.075, -0.287, bz + 0.05), (0.018, 0.018, 0.026), WHITE, 8, parent=root)
        sleeve, hand_m = bc, SKIN
    else:
        zc = {'zombie1': (0.42, 0.28, 0.14), 'zombie2': (0.14, 0.24, 0.5), 'zombie3': (0.56, 0.16, 0.14), 'zombie4': (0.28, 0.3, 0.33), 'zombie5': (0.52, 0.42, 0.06)}[kind]
        bc = mat('shirt_' + kind, zc, 0.95, noise=tuple(v * 0.45 for v in zc), scale=5.5)  # stained cloth
        sphere((0, 0, bz), (0.33, 0.27, 0.47), bc, 32, parent=root, out=0.022)
        for i in range(11):  # ragged hem all the way round
            a = i / 11 * math.pi * 2
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.07, depth=random.uniform(0.1, 0.22), location=(math.cos(a) * 0.25, math.sin(a) * 0.2, bz - 0.4), rotation=(math.pi, 0, a))
            c = act()
            c.data.materials.append(bc)
            c.parent = root
        # an open collar and a loose tie or a name badge, so each zombie was clearly someone
        cut_sphere((0, -0.19, bz + 0.3), (0.13, 0.08, 0.1), ZSKIN, (0, 0, -0.3), (0, 0, -1), root, out=0.0)
        if kind in ('zombie2', 'zombie4'):
            limb(root, [(0, -0.26, bz + 0.24), (0.03, -0.3, bz + 0.05), (0.07, -0.285, bz - 0.14)], toon('tie' + kind, (0.6, 0.1, 0.1), 0.1), 0.028)
        else:
            box((0.1, 0.02, 0.07), (0.14, -0.262, bz + 0.12), WHITE, rot=(0.1, 0, 0.2), parent=root)
        sleeve, hand_m = bc, ZSKIN
    # head: an egg with the drawn face
    R, Ry, Rz = 0.44, 0.42, 0.5
    hz = LEG + 0.86 + 0.47
    face_png = ('zombie%s.png' % kind[-1]) if zombie else ('girl_%s.png' % expr)
    hm = head_mat('head_' + kind, ZSKINC if zombie else SKINC, face_png)
    head = sphere((0, 0, hz), (R, Ry, Rz), hm, 64, parent=root, out=0.03)
    for s in (-1, 1):  # ears
        sphere((s * (R - 0.01), 0.02, hz - 0.02), (0.06, 0.05, 0.085), ZSKIN if zombie else SKIN, 12, parent=root, out=0.014)
    if kind == 'girl':
        hair = mat('blonde', (0.8, 0.42, 0.02), 0.6, noise=(0.95, 0.62, 0.08), scale=3.0, emit=0.05)
        # hair cap with a side-swept fringe, locks in front of the ears, a high ponytail with a tie
        cut_sphere((0, 0.015, hz + 0.02), (R * 1.12, Ry * 1.13, Rz * 1.1), hair, (0.0, -0.9, 0.42), (0.55, -0.6, -1.0), root, out=0.026)
        for s in (-1, 1):
            lk = sphere((s * (R + 0.0), -0.1, hz - 0.08), (0.075, 0.1, 0.27), hair, 16, parent=root, out=0.016)
            lk.rotation_euler = (0.1, s * 0.12, 0)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.085, minor_radius=0.04, location=(0.2, 0.3, hz + 0.44), rotation=(0.5, -0.5, 0))
        t = act()
        smooth(t)
        t.data.materials.append(toon('tie', (0.85, 0.08, 0.3), 0.15))
        t.parent = root
        pts = [(0.22, 0.32, hz + 0.46), (0.5, 0.42, hz + 0.56), (0.66, 0.44, hz + 0.3), (0.62, 0.42, hz - 0.02)]
        pt = limb(root, pts, hair, 0.12)
        pt.data.splines[0].bezier_points[0].radius = 0.6
        pt.data.splines[0].bezier_points[3].radius = 0.25
    else:
        # a few stray hairs and, for one of them, the traffic cone
        hairm = toon('zhair', (0.1, 0.1, 0.08), 0.0)
        for i in range(5):
            a = random.uniform(-0.9, 0.9)
            limb(root, [(math.sin(a) * 0.2, 0.05, hz + Rz - 0.03), (math.sin(a) * 0.3, random.uniform(-0.1, 0.1), hz + Rz + random.uniform(0.12, 0.22))], hairm, 0.012)
        if kind == 'zombie3':
            orange = toon('cone', (1.0, 0.36, 0.03), 0.15)
            bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.24, radius2=0.045, depth=0.62, location=(0.04, 0.02, hz + Rz + 0.2), rotation=(0, 0.14, 0))
            c = act()
            smooth(c)
            c.data.materials.append(orange)
            c.parent = root
            outline(c, 0.02)
            for (dz, rr) in ((0.12, 0.185), (0.3, 0.115)):
                bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=0.028, location=(0.04 + dz * 0.14, 0.02, hz + Rz + dz), rotation=(0, 0.14, 0))
                st = act()
                st.data.materials.append(WHITE)
                st.parent = root
            bb = box((0.6, 0.6, 0.05), (0.0, 0.02, hz + Rz - 0.09), orange, rot=(0, 0.14, 0.3), bevel=0.02, parent=root)
            outline(bb, 0.016)
    # arms: sleeves that bend at the elbow, hands with thumbs
    sh = LEG + 0.7
    for s in (-1, 1):
        S0 = (s * 0.27, 0, sh)
        if zombie:
            j = random.uniform(-0.1, 0.1)
            E, W = (s * 0.3, -0.3, sh - 0.12 + j), (s * 0.22 + j, -0.62, sh + 0.02 + j)
        elif pose == 'tiptoe':
            E, W = (s * 0.45, -0.08, sh - 0.2), (s * 0.5, -0.28, sh + 0.02)
        elif pose == 'hold' and s > 0:
            E, W = (0.42, -0.12, sh - 0.25), (0.3, -0.36, sh - 0.12)
        else:
            E, W = (s * 0.41, 0.02, sh - 0.3), (s * 0.39, -0.1, sh - 0.6)
        sl = limb(root, [S0, E, W], sleeve, 0.058)
        outline(sl, 0.014)
        if not zombie:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.058, minor_radius=0.022, location=W)
            cf = act()
            cf.rotation_euler = (Vector(W) - Vector(E)).to_track_quat('Z', 'Y').to_euler()
            cf.data.materials.append(dark)
            cf.parent = root
        d = (Vector(W) - Vector(E)).normalized() * 0.09
        hand(root, tuple(Vector(W) + d), hand_m, s)
    return root


# ---------------- the yard ----------------
GRASS = mat('grassground', (0.08, 0.3, 0.03), 0.95, noise=(0.28, 0.5, 0.12), scale=3)
BLADE = mat('blade', (0.1, 0.4, 0.04), 0.8, noise=(0.3, 0.6, 0.08), scale=12)
CONCRETE = mat('concrete', (0.62, 0.6, 0.56), 0.9, noise=(0.75, 0.73, 0.68), scale=10)
TRIM = mat('trim', (0.95, 0.95, 0.92), 0.6)
SIDINGS = [mat('siding%d' % i, c, 0.7) for i, c in enumerate([(0.36, 0.58, 0.76), (0.32, 0.54, 0.72), (0.4, 0.62, 0.8)])]
BRICK = mat('brick', (0.45, 0.16, 0.1), 0.9, noise=(0.62, 0.26, 0.16), scale=18)
ROOF = mat('roof', (0.2, 0.2, 0.24), 0.9, noise=(0.3, 0.3, 0.34), scale=20)
DOOR = mat('door', (0.7, 0.12, 0.1), 0.6)
SHUTTER = mat('shutter', (0.12, 0.3, 0.22), 0.7)
ROOM = mat('room', (0.25, 0.16, 0.1), 0.9)
BARK = mat('bark', (0.3, 0.2, 0.12), 0.9, noise=(0.42, 0.3, 0.18), scale=14)
LEAF = mat('leaf', (0.12, 0.34, 0.08), 0.85, noise=(0.3, 0.55, 0.14), scale=4)
METAL = mat('metal', (0.3, 0.32, 0.35), 0.4, spec=0.5)

# grass tuft source (instanced thousands of times)
blades = []
for i in range(9):
    h = random.uniform(0.16, 0.34)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.018, depth=h, location=(random.uniform(-0.06, 0.06), random.uniform(-0.06, 0.06), h / 2 - 100), rotation=(random.uniform(-0.35, 0.35), random.uniform(-0.35, 0.35), random.uniform(0, 3)))
    b = act()
    b.data.materials.append(BLADE)
    blades.append(b)
bpy.ops.object.select_all(action='DESELECT')
for b in blades:
    b.select_set(True)
bpy.context.view_layer.objects.active = blades[0]
bpy.ops.object.join()
TUFT = act()
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
TUFT.location = (0, 0, -100)


def grass_patch(x0, x1, y0, y1, count, seed):
    bpy.ops.mesh.primitive_plane_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, 0))
    g = act()
    g.scale = (x1 - x0, y1 - y0, 1)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=8)
    bpy.ops.object.mode_set(mode='OBJECT')
    g.data.materials.append(GRASS)
    mod = g.modifiers.new('tufts', 'PARTICLE_SYSTEM')
    mod.particle_system.seed = seed
    ps = mod.particle_system.settings
    ps.type = 'EMITTER'
    ps.count = count
    ps.frame_start = 0
    ps.frame_end = 0
    ps.lifetime = 100000
    ps.emit_from = 'FACE'
    ps.distribution = 'RAND'
    ps.physics_type = 'NO'
    ps.normal_factor = 0.0
    ps.render_type = 'OBJECT'
    ps.instance_object = TUFT
    ps.particle_size = 1.0
    ps.size_random = 0.6
    return g


grass_patch(-12, -0.85, -12, 7.6, 9000, 1)
grass_patch(0.85, 12, -12, 7.6, 9000, 2)
box((40, 30, 0.1), (0, 10, -0.08), GRASS)
# path of concrete slabs from the door to the sidewalk
y = -11.5
while y < 6.8:
    box((1.5, 0.9, 0.08), (random.uniform(-0.03, 0.03), y + 0.45, 0.02), CONCRETE, rot=(0, 0, random.uniform(-0.02, 0.02)), bevel=0.02)
    y += 0.98

# house facade with real window and door openings
FX0, FX1, FY = -6.5, 6.5, 8.0
holes = [(-4.2, -2.4, 1.9, 3.6), (2.4, 4.2, 1.9, 3.6), (-0.65, 0.65, 0.6, 3.1), (-4.0, -2.6, 4.2, 5.2), (2.6, 4.0, 4.2, 5.2)]
z = 0.6
row = 0
while z < 5.8:
    segs = [(FX0, FX1)]
    for (hx0, hx1, hz0, hz1) in holes:
        if z + 0.25 > hz0 and z < hz1:
            new = []
            for (a, b) in segs:
                if hx1 <= a or hx0 >= b:
                    new.append((a, b))
                else:
                    if hx0 > a:
                        new.append((a, hx0))
                    if hx1 < b:
                        new.append((hx1, b))
            segs = new
    for (a, b) in segs:
        box((b - a, 0.08, 0.25), ((a + b) / 2, FY + 0.04 * (row % 2), z + 0.125), SIDINGS[row % 3], rot=(-0.06, 0, 0), bevel=0.01)
    z += 0.25
    row += 1
box((FX1 - FX0 + 0.3, 0.5, 0.6), (0, FY + 0.15, 0.3), BRICK, bevel=0.02)
box((14.4, 4.6, 0.25), (0, FY + 1.6, 6.55), ROOF, rot=(0.62, 0, 0), bevel=0.02)
box((13.6, 0.18, 0.4), (0, FY - 0.15, 5.85), TRIM)
box((13.3, 4.5, 5.4), (0, FY + 2.6, 3.2), ROOM)  # the dark room behind the openings
for (hx0, hx1, hz0, hz1) in holes:
    cx, cz, w, h = (hx0 + hx1) / 2, (hz0 + hz1) / 2, hx1 - hx0, hz1 - hz0
    for (sx, sz, px, pz) in ((w + 0.3, 0.14, cx, hz1 + 0.07), (w + 0.3, 0.14, cx, hz0 - 0.07), (0.14, h, hx0 - 0.07, cz), (0.14, h, hx1 + 0.07, cz)):
        box((sx, 0.18, sz), (px, FY - 0.08, pz), TRIM, bevel=0.01)
    if hz0 > 1:  # windows: shutters and a curtain inside
        for s in (-1, 1):
            box((0.45, 0.06, h + 0.1), (cx + s * (w / 2 + 0.38), FY - 0.06, cz), SHUTTER, bevel=0.01)
        box((0.4, 0.05, h), (hx1 - 0.25, FY + 0.35, cz), mat('curtain', (0.95, 0.88, 0.7), 0.9))
door = box((1.3, 0.1, 2.5), (0, FY + 0.05, 1.85), DOOR, bevel=0.02)
sphere((0.45, FY - 0.03, 1.8), (0.06, 0.06, 0.06), mat('knob', (0.85, 0.7, 0.3), 0.3, spec=0.6), 12)
for i in range(3):
    box((2.4, 0.4, 0.2), (0, FY - 0.35 - i * 0.4, 0.5 - i * 0.2), CONCRETE, bevel=0.02)
lamp = bpy.data.lights.new('room', 'POINT')
lamp.energy = 120
lamp.color = (1.0, 0.75, 0.45)
lo = bpy.data.objects.new('room', lamp)
lo.location = (-3.3, FY + 1.6, 3.0)
col.objects.link(lo)

# white picket fences down both sides
for sx in (-9.0, 9.0):
    y = -12.0
    while y < 7.8:
        box((0.1, 0.12, 1.05), (sx, y, 0.52), TRIM, bevel=0.01)
        box((0.08, 0.12, 0.08), (sx, y, 1.06), TRIM, rot=(0.785, 0, 0))
        y += 0.3
    for zz in (0.3, 0.8):
        box((0.06, 20, 0.1), (sx + 0.08 * (1 if sx < 0 else -1), -2.1, zz), TRIM)
# mailbox
box((0.12, 0.12, 1.1), (3.4, -6.5, 0.55), BARK)
mb = cyl(0.17, 0.55, (3.4, -6.5, 1.2), mat('mailbox', (0.2, 0.3, 0.55), 0.5), rot=(math.pi / 2, 0, 0), verts=24)
box((0.04, 0.18, 0.18), (3.58, -6.4, 1.38), DOOR)
# trees: trunk + clumps of leaves
for (tx, ty, ts) in ((-7.4, 5.0, 1.0), (7.2, 1.0, 1.15)):
    cyl(0.22 * ts, 3.2 * ts, (tx, ty, 1.6 * ts), BARK, verts=12)
    for k in range(7):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=random.uniform(1.0, 1.5) * ts, location=(tx + random.uniform(-1.1, 1.1) * ts, ty + random.uniform(-0.9, 0.9) * ts, (3.4 + random.uniform(0, 1.4)) * ts))
        c = act()
        t = bpy.data.textures.new('leafy%d' % k, 'CLOUDS')
        t.noise_scale = 0.5
        d = c.modifiers.new('d', 'DISPLACE')
        d.texture = t
        d.strength = 0.35
        smooth(c)
        c.data.materials.append(LEAF)

# the bag of medicine on the lawn, glowing a little
BAG = mat('tote', (0.78, 0.62, 0.4), 0.85)
box((0.5, 0.26, 0.45), (0.95, 1.5, 0.24), BAG, rot=(0, 0, 0.3), bevel=0.04)
bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.025, location=(0.95, 1.5, 0.5), rotation=(math.pi / 2, 0, 0.3))
act().data.materials.append(BAG)
MED = mat('medbox', (0.98, 0.98, 0.96), 0.6, emit=0.6)
RED = mat('cross', (0.85, 0.05, 0.05), 0.5, emit=0.5)
box((0.34, 0.2, 0.26), (0.97, 1.47, 0.55), MED, rot=(0.15, 0, 0.3), bevel=0.02)
box((0.05, 0.21, 0.17), (0.97, 1.46, 0.57), RED, rot=(0.15, 0, 0.3))
box((0.17, 0.21, 0.05), (0.97, 1.46, 0.57), RED, rot=(0.15, 0, 0.3))
glow = bpy.data.lights.new('glow', 'POINT')
glow.energy = 25
glow.color = (1.0, 0.95, 0.75)
go = bpy.data.objects.new('glow', glow)
go.location = (0.95, 1.2, 0.9)
col.objects.link(go)

# the cast
character((0.05, 2.6, 0.06), 0.18, 'girl', 1.0, expr='worried', pose='tiptoe')
for (k, x, yy, rz) in ((1, -4.2, 2.2, 0.5), (2, -1.8, -1.5, -0.3), (3, 3.0, 0.2, 0.2), (4, 5.0, 3.8, -0.7), (5, -6.0, -3.5, 0.9)):
    character((x, yy, 0), rz, 'zombie%d' % k, 1.0)

# ---------------- light: a real sky with sun (Cycles) ----------------
world = bpy.data.worlds.new('w')
world.use_nodes = True
wn = world.node_tree
sky = wn.nodes.new('ShaderNodeTexSky')
sky.sky_type = 'NISHITA'
sky.sun_elevation = math.radians(38)
sky.sun_rotation = math.radians(215)
sky.sun_size = math.radians(3.0)
sky.air_density = 1.2
sky.dust_density = 1.5
sky.ozone_density = 2.0
bgn = wn.nodes['Background']
bgn.inputs['Strength'].default_value = SKY
wn.links.new(sky.outputs['Color'], bgn.inputs['Color'])
scene.world = world

# ---------------- render ----------------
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
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = PCT
scene.view_settings.view_transform = 'Filmic'
scene.view_settings.look = 'High Contrast'
cam = bpy.data.cameras.new('cam')
co = bpy.data.objects.new('cam', cam)
col.objects.link(co)
scene.camera = co
SHOTS = {
    'girl': ((-0.75, -0.9, 1.25), (0.05, 2.6, 1.42), 38, 3.6),
    'zombie': ((2.0, -2.6, 1.2), (2.9, 0.2, 1.55), 34, 2.9),
    'wide': ((0.5, -9.5, 1.3), (-0.3, 4.0, 1.9), 20, None),
}
for name in ONLY:
    pos, tgt, lens, focus = SHOTS[name]
    co.location = pos
    co.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = lens
    cam.dof.use_dof = focus is not None
    if focus:
        cam.dof.focus_distance = focus
        cam.dof.aperture_fstop = 2.8
    scene.render.filepath = os.path.join(OUT_DIR, 'v2_%s.png' % name)
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name)
