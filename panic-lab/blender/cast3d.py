# Panic Lab 3D cast, test 2 (15 Nov 2026). Built from scratch for channel 2 (not the Hidden Hands cast).
# The reference stickman language rebuilt in 3D as INK-TOON: flat two-tone shading (EEVEE Shader to RGB),
# a bold inverted-hull ink line on every shape, saturated colours.
# Fixes from the test-1 review:
#   - toy/plastic look -> toon shading and bold outlines
#   - Kenny-like hood -> hero redesigned: blonde high ponytail with a fringe, red hoodie with the hood DOWN
#   - fat bean bodies -> slim torso, full-length sleeves, shorter legs, a collar instead of a stick neck
#   - floating feet -> shoes sit on the floor
#   - lampshade blanket -> draped plaid blanket with folds, the hands grip its front edges; thermometer prop
#   - cute zombies -> three different builds, darker skin, hunched shamble, dangling arms, a dragged foot,
#     torn clothes with a slanted ragged hem, hungry faces
# Run: blender -b --python cast3d.py -- <out_dir> [samples] [pct] [shots]   shots: lineup,close,zclose
import bpy, bmesh, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = argv[0] if argv else os.path.join(HERE, 'renders')
SAMPLES = int(argv[1]) if len(argv) > 1 else 32
PCT = int(argv[2]) if len(argv) > 2 else 100
SHOTS = argv[3].split(',') if len(argv) > 3 else ['lineup', 'close', 'zclose']
FACES = os.path.join(HERE, 'faces')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


# ---------------- toon materials ----------------
SHADOW_TINT = (0.60, 0.62, 0.78)   # the shadow side goes a little cooler, like the references' blue-grey shade


def toon_nodes(m, base_socket_fn, shadow=SHADOW_TINT, light=1.0):
    """Diffuse -> Shader to RGB -> constant ramp (shadow / lit) -> multiply by the base colour -> emission."""
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out, dif, s2r, ramp, mul, em = N('ShaderNodeOutputMaterial'), N('ShaderNodeBsdfDiffuse'), N('ShaderNodeShaderToRGB'), N('ShaderNodeValToRGB'), N('ShaderNodeMixRGB'), N('ShaderNodeEmission')
    dif.inputs['Color'].default_value = (1, 1, 1, 1)
    ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*shadow, 1)
    ramp.color_ramp.elements[1].position = 0.18
    ramp.color_ramp.elements[1].color = (light, light, light, 1)
    mul.blend_type = 'MULTIPLY'
    mul.inputs['Fac'].default_value = 1.0
    L = nt.links.new
    L(dif.outputs['BSDF'], s2r.inputs['Shader'])
    L(s2r.outputs['Color'], ramp.inputs['Fac'])
    L(ramp.outputs['Color'], mul.inputs['Color2'])
    base_socket_fn(nt, mul.inputs['Color1'])
    L(mul.outputs['Color'], em.inputs['Color'])
    L(em.outputs['Emission'], out.inputs['Surface'])
    return m


def toon(name, color, pattern=None, pcolor=None, pscale=4.0, **k):
    m = bpy.data.materials.new(name)
    m.use_nodes = True

    def base(nt, sock):
        if not pattern:
            sock.default_value = (*color, 1)
            return
        N, L = nt.nodes.new, nt.links.new
        tc = N('ShaderNodeTexCoord')
        mix = N('ShaderNodeMixRGB')
        mix.inputs['Color1'].default_value = (*color, 1)
        mix.inputs['Color2'].default_value = (*pcolor, 1)
        if pattern == 'plaid':
            w1, w2, mx = N('ShaderNodeTexWave'), N('ShaderNodeTexWave'), N('ShaderNodeMath')
            for w, d in ((w1, 'X'), (w2, 'Z')):
                w.bands_direction = d
                w.inputs['Scale'].default_value = pscale
                w.inputs['Distortion'].default_value = 0
                L(tc.outputs['Object'], w.inputs['Vector'])
            mx.operation = 'MAXIMUM'
            L(w1.outputs['Fac'], mx.inputs[0])
            L(w2.outputs['Fac'], mx.inputs[1])
            gt = N('ShaderNodeMath')
            gt.operation = 'GREATER_THAN'
            gt.inputs[1].default_value = 0.88
            L(mx.outputs[0], gt.inputs[0])
            L(gt.outputs[0], mix.inputs['Fac'])
        else:  # 'grime': soft dirty patches
            n, gt = N('ShaderNodeTexNoise'), N('ShaderNodeMath')
            n.inputs['Scale'].default_value = pscale
            gt.operation = 'GREATER_THAN'
            gt.inputs[1].default_value = 0.66
            L(tc.outputs['Object'], n.inputs['Vector'])
            L(n.outputs['Fac'], gt.inputs[0])
            L(gt.outputs[0], mix.inputs['Fac'])
        L(mix.outputs['Color'], sock)
    return toon_nodes(m, base, **k)


def face_toon(name, skin, png):
    m = bpy.data.materials.new(name)
    m.use_nodes = True

    def base(nt, sock):
        N, L = nt.nodes.new, nt.links.new
        tc, sep = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ')
        mu, mv, comb, img = N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeCombineXYZ'), N('ShaderNodeTexImage')
        lt, ma, mixc = N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeMixRGB')
        for n in (mu, mv):
            n.operation = 'MULTIPLY_ADD'
            n.inputs[1].default_value = 0.5
            n.inputs[2].default_value = 0.5
        lt.operation = 'LESS_THAN'
        lt.inputs[1].default_value = 0.0
        ma.operation = 'MULTIPLY'
        img.image = bpy.data.images.load(os.path.join(FACES, png))
        img.extension = 'CLIP'
        mixc.inputs['Color1'].default_value = (*skin, 1)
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
        L(mixc.outputs[0], sock)
    return toon_nodes(m, base, shadow=(0.80, 0.81, 0.90))   # faces keep a soft shadow so features never vanish


_INK = None


def ink():
    global _INK
    if _INK:
        return _INK
    m = bpy.data.materials.new('ink')
    m.use_nodes = True
    m.use_backface_culling = True
    nt = m.node_tree
    nt.nodes.clear()
    em, out = nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeOutputMaterial')
    em.inputs['Color'].default_value = (0.012, 0.010, 0.010, 1)
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    _INK = m
    return m


STICK = toon('stick', (0.03, 0.028, 0.03), shadow=(0.6, 0.6, 0.6))
_mats = {}


def M(key, fn):
    if key not in _mats:
        _mats[key] = fn()
    return _mats[key]


# ---------------- mesh helpers ----------------
def act():
    return bpy.context.active_object


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def outline(o, t):
    o.data.materials.append(ink())
    s = o.modifiers.new('outline', 'SOLIDIFY')
    s.thickness = t
    s.offset = 1
    s.use_flip_normals = True
    s.material_offset = len(o.data.materials) - 1
    s.use_rim = False


def place(o, loc, rot, parent):
    o.rotation_euler = rot
    o.location = loc
    o.parent = parent


def sphere(loc, scale, m, parent, out=0.0, seg=40, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0, 0), segments=seg, ring_count=seg // 2)
    o = act()
    o.scale = scale
    place(o, loc, rot, parent)
    smooth(o)
    o.data.materials.append(m)
    if out:
        outline(o, out)
    return o


def cut_mesh(o, cuts):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for co, no in cuts:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(o.data)
    bm.free()


def shell(loc, scale, m, parent, cuts, thick=0.0, out=0.0, rot=(0, 0, 0), seg=56):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0, 0), segments=seg, ring_count=seg // 2)
    o = act()
    cut_mesh(o, cuts)
    o.scale = scale
    place(o, loc, rot, parent)
    smooth(o)
    o.data.materials.append(m)
    if thick:
        s = o.modifiers.new('cloth', 'SOLIDIFY')
        s.thickness = thick
        s.offset = -1
    if out:
        outline(o, out)
    return o


def tube(pts, r, m, parent, name='tube', out=0.0, taper=None):
    # a bent tube through the points, converted to a mesh so it can take an outline
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for i, (p, v) in enumerate(zip(sp.bezier_points, pts)):
        p.co = v
        p.handle_left_type = p.handle_right_type = 'AUTO'
        if taper:
            p.radius = taper[i]
    cu.bevel_depth = r
    cu.bevel_resolution = 5
    cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu)
    col.objects.link(o)
    o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    o = act()
    o.parent = parent
    if out:
        outline(o, out)
    return o


def cone(r1, r2, h, loc, m, parent, rot=(0, 0, 0), verts=32, out=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=(0, 0, 0))
    o = act()
    place(o, loc, rot, parent)
    smooth(o)
    o.data.materials.append(m)
    if out:
        outline(o, out)
    return o


# ---------------- palette and rig ----------------
SKIN = (0.97, 0.95, 0.90)
ZSKIN = (0.36, 0.50, 0.28)
RED = (0.86, 0.10, 0.08)
RED_D = (0.62, 0.05, 0.05)
HAIR = (0.99, 0.76, 0.22)
HAIR_D = (0.86, 0.58, 0.12)

HEAD_R = 0.30
HEAD_Z = 1.50          # head centre; total height about 1.80 plus hair
SH_Z = 1.16            # shoulders
HIP_Z = 0.74
FOOT_Z = 0.055         # ankle height: the shoe bottom sits on the floor
LEGZ = -(HIP_Z - FOOT_Z)

POSES = {
    # per side (left, right): elbow and hand offsets from the shoulder; knee and ankle offsets from the hip
    'stand':  dict(arm=[((0.05, 0.0, -0.22), (0.07, -0.02, -0.44))] * 2, leg=[((0.0, -0.02, -0.34), (0.01, 0.0))] * 2, lean=0, head=(0, 0)),
    'ready':  dict(arm=[((0.08, -0.04, -0.20), (0.04, -0.14, -0.38)), ((0.10, 0.02, -0.21), (0.12, -0.02, -0.43))],
                   leg=[((0.02, -0.06, -0.33), (0.04, -0.07)), ((0.0, 0.03, -0.34), (0.0, 0.10))], lean=4, head=(4, -6)),
    'grip':   dict(arm=[((0.08, -0.10, -0.16), (-0.05, -0.20, -0.08))] * 2, leg=[((0.0, -0.03, -0.34), (0.0, 0.0))] * 2, lean=6, head=(10, 8)),
    'shamble1': dict(arm=[((0.02, -0.17, -0.14), (0.01, -0.34, -0.28)), ((0.04, -0.20, -0.08), (0.03, -0.40, -0.14))],
                     leg=[((0.02, -0.07, -0.32), (0.02, -0.04)), ((0.0, 0.06, -0.33), (0.0, 0.20))], lean=18, head=(8, 14)),
    'shamble2': dict(arm=[((0.05, -0.18, -0.10), (0.04, -0.36, -0.16)), ((0.03, -0.12, -0.18), (0.02, -0.24, -0.36))],
                     leg=[((0.01, 0.04, -0.33), (0.02, 0.14)), ((0.02, -0.06, -0.33), (0.02, -0.02))], lean=14, head=(6, -18)),
    'shamble3': dict(arm=[((0.06, -0.16, -0.16), (0.05, -0.30, -0.30))] * 2,
                     leg=[((0.03, -0.05, -0.32), (0.04, -0.02)), ((0.02, 0.05, -0.33), (0.03, 0.16))], lean=22, head=(10, 6)),
}


def character(name, loc, rot_z, kind='hero', expr='neutral', pose='stand', build=(1.0, 1.0), outfit='tee', props=()):
    """build = (width, height); kind = hero | zombie; zombie outfit = office | tee | overalls."""
    W, Hm = build
    root = bpy.data.objects.new(name, None)
    col.objects.link(root)
    pz = POSES[pose]
    zombie = kind == 'zombie'
    blanket = (not zombie) and 'blanket' in props
    body = bpy.data.objects.new(name + '_body', None)
    col.objects.link(body)
    body.parent = root
    body.location = (0, 0, HIP_Z)
    body.rotation_euler = (math.radians(pz['lean']), 0, 0)

    def B(x, y, z):
        return Vector((x * W, y, (z - HIP_Z) * Hm))

    # ---- head on a short neck (the collar hides it)
    head_e = bpy.data.objects.new(name + '_head', None)
    col.objects.link(head_e)
    head_e.parent = body
    head_e.location = B(0, 0.0, HEAD_Z - 0.22)
    head_e.rotation_euler = (math.radians(pz['head'][0]), 0, math.radians(pz['head'][1]))
    hc = Vector((0, 0, 0.22))
    skin = ZSKIN if zombie else SKIN
    png = ('zombie_%s.png' if zombie else 'hero_%s.png') % expr
    hm = M('head' + png, lambda: face_toon('head', skin, png))
    sphere(hc, (HEAD_R, HEAD_R * 0.97, HEAD_R * (1.04 if zombie else 1.0)), hm, head_e, out=0.022)
    tube([Vector((0, 0, 0.0)), Vector((0, 0, -0.12))], 0.03, STICK, head_e, 'neck')

    # ---- arms
    red = M('red', lambda: toon('red', RED))
    redd = M('redd', lambda: toon('redd', RED_D))
    oshirt = M('oshirt', lambda: toon('oshirt', (0.80, 0.80, 0.72), 'grime', (0.66, 0.64, 0.52), 4.0))
    tee = M('tee', lambda: toon('tee', (0.70, 0.55, 0.20)))
    for i, s in enumerate((-1, 1)):
        if blanket:
            break   # arms are under the blanket; only the gripping hands show (added with the blanket)
        S0 = B(s * 0.12, 0, SH_Z)
        (ex, ey, ez), (hx, hy, hz2) = pz['arm'][i]
        E = S0 + Vector((s * ex, ey, ez))
        Hd = S0 + Vector((s * hx, hy, hz2))
        wrist = E + (Hd - E) * 0.80
        if not zombie or outfit == 'office':
            tube([S0, E, wrist], 0.042 if not zombie else 0.038, red if not zombie else oshirt, body, 'sleeve', out=0.012)
            if not zombie:
                tube([wrist, wrist + (Hd - wrist) * 0.2], 0.046, redd, body, 'cuff', out=0.010)
            tube([wrist, Hd], 0.022, STICK, body, 'wrist')
        elif outfit == 'tee':
            tube([S0, S0 + (E - S0) * 0.45], 0.045, tee, body, 'sleeve', out=0.012)
            tube([S0, E, Hd], 0.024, STICK, body, 'arm')
        else:
            tube([S0, E, Hd], 0.024, STICK, body, 'arm')
        sphere(Hd, (0.048, 0.048, 0.048), STICK, body)

    # ---- legs and shoes (world space, so the lean bends at the hips)
    if zombie and outfit in ('office', 'overalls'):
        pm = M('slacks', lambda: toon('slacks', (0.22, 0.22, 0.27))) if outfit == 'office' else M('denim', lambda: toon('denim', (0.20, 0.30, 0.52), 'grime', (0.13, 0.19, 0.34), 5.0))
        sphere(B(0, 0, 0.80), (0.135, 0.105, 0.12), pm, body, out=0.012)
    for i, s in enumerate((-1, 1)):
        Hp = Vector((s * 0.065 * W, 0, HIP_Z))
        (kx, ky, kz), (fx, fy) = pz['leg'][i]
        K = Hp + Vector((s * kx, ky, kz))
        F = Vector((Hp.x + s * fx, fy, FOOT_Z))
        if zombie and outfit == 'overalls':
            tube([Hp, K, K + (F - K) * 0.55], 0.05, M('denim', lambda: toon('denim', (0.20, 0.30, 0.52), 'grime', (0.13, 0.19, 0.34), 5.0)), root, 'trouser', out=0.012)
        elif zombie and outfit == 'office':
            tube([Hp, K, K + (F - K) * 0.80], 0.048, M('slacks', lambda: toon('slacks', (0.22, 0.22, 0.27))), root, 'trouser', out=0.012)
        tube([Hp, K, F], 0.024, STICK, root, 'leg')
        if zombie:
            sphere(F + Vector((0, -0.045, -0.012)), (0.055, 0.095, 0.045), M('zshoe', lambda: toon('zshoe', (0.20, 0.14, 0.11))), root, out=0.010)
        else:
            sphere(F + Vector((0, -0.05, -0.008)), (0.062, 0.115, 0.045), M('sneaker', lambda: toon('sneaker', (0.97, 0.97, 0.95), shadow=(0.75, 0.77, 0.86))), root, out=0.012)
            sphere(F + Vector((0, -0.05, -0.045)), (0.064, 0.118, 0.012), red, root)

    # ---- torso and outfits
    if not zombie:
        sphere(B(0, 0, 0.97), (0.135, 0.11, 0.25), red, body, out=0.016)                        # slim hoodie torso
        sphere(B(0, -0.085, 0.86), (0.085, 0.03, 0.05), redd, body, out=0.010)                  # pocket
        cone(0.115, 0.125, 0.05, B(0, 0, 0.745), redd, body, out=0.010)                         # waistband
        cone(0.075, 0.06, 0.06, B(0, 0, 1.21), redd, body, out=0.010)                           # collar
        shell(B(0, 0.075, 1.19), (0.16, 0.11, 0.09), red, body, [((0, 0, -0.2), (0, 0, -1))], thick=0.03, out=0.012)   # hood lying down
        for s in (-1, 1):
            tube([B(s * 0.035, -0.10, 1.18), B(s * 0.04, -0.12, 1.04)], 0.008, M('string', lambda: toon('string', (0.98, 0.98, 0.96))), body, 'string')
        # hair: cap, a three-lock fringe, side locks and a big high ponytail that reads from the front
        hair = M('hair', lambda: toon('hair', HAIR))
        shell(hc, (HEAD_R * 1.06, HEAD_R * 1.06, HEAD_R * 1.07), hair, head_e, [((0, 0, 0.05), (0, -0.62, -0.78))], thick=0.02, out=0.016)
        # one big swept fringe from the parting across the forehead, plus a small lock on the other side
        tube([hc + Vector((0.10, -0.20, 0.27)), hc + Vector((-0.04, -0.27, 0.20)), hc + Vector((-0.19, -0.24, 0.12))], 0.07, hair, head_e, 'fringe', out=0.012, taper=[1.0, 0.9, 0.35])
        tube([hc + Vector((0.12, -0.22, 0.26)), hc + Vector((0.20, -0.23, 0.16))], 0.05, hair, head_e, 'fringe2', out=0.010, taper=[1.0, 0.4])
        for s in (-1, 1):
            sphere(hc + Vector((s * 0.27, -0.06, 0.0)), (0.05, 0.07, 0.16), hair, head_e, out=0.012, rot=(0, math.radians(-s * 10), 0))
        sphere(hc + Vector((0.02, 0.24, 0.24)), (0.055, 0.055, 0.055), red, head_e, out=0.010)   # hair tie
        tube([hc + Vector((0.02, 0.27, 0.25)), hc + Vector((0.16, 0.40, 0.30)), hc + Vector((0.27, 0.44, 0.08)), hc + Vector((0.23, 0.40, -0.14))],
             0.08, hair, head_e, 'ponytail', out=0.014, taper=[0.8, 1.0, 0.8, 0.25])
        if blanket:
            bl = M('blanket', lambda: toon('blanket', (0.24, 0.38, 0.62), 'plaid', (0.93, 0.86, 0.62), 5.0))
            bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=0.40, radius2=0.15, depth=0.78, end_fill_type='NOTHING', location=(0, 0, 0))
            o = act()
            cut_mesh(o, [((0, -0.30, 0), (0, -1, 0.15))])
            bm = bmesh.new()
            bm.from_mesh(o.data)
            for v in bm.verts:   # vertical folds that grow toward the hem
                a = math.atan2(v.co.y, v.co.x)
                k = (0.39 - v.co.z) / 0.78
                f = 1 + 0.07 * k * math.sin(a * 9)
                v.co.x *= f
                v.co.y *= f
            bm.to_mesh(o.data)
            bm.free()
            place(o, B(0, 0.02, 0.84), (0, 0, 0), body)
            smooth(o)
            o.data.materials.append(bl)
            sd = o.modifiers.new('cloth', 'SOLIDIFY')
            sd.thickness = 0.03
            outline(o, 0.014)
            shell(B(0, 0.02, 1.20), (0.20, 0.17, 0.10), bl, body, [((0, -0.5, 0), (0, -1, 0)), ((0, 0, -0.3), (0, 0, -1))], thick=0.03, out=0.012)
            # no hands showing: black ball hands on the plaid read as buttons (review 15 Nov 2026)
        if 'thermometer' in props:   # retired 15 Nov 2026: it read as a cigarette. Do not use.
            mpt = hc + Vector((0.03, -HEAD_R * 0.93, -0.09))
            tube([mpt, mpt + Vector((0.13, -0.10, -0.07))], 0.011, M('glass', lambda: toon('glass', (0.95, 0.97, 0.99))), head_e, 'thermo', out=0.006)
            sphere(mpt + Vector((0.135, -0.105, -0.073)), (0.016, 0.016, 0.016), red, head_e)
    else:
        if outfit == 'office':
            t = sphere(B(0, 0, 0.98), (0.14, 0.11, 0.27), oshirt, body)
            cut_mesh(t, [((0, 0, -0.80), (0.25, 0, -1))])
            outline(t, 0.016)
            tube([B(0, -0.10, 1.18), B(0.01, -0.12, 1.02), B(0.05, -0.08, 0.88)], 0.025, M('tie', lambda: toon('tie', (0.55, 0.08, 0.10))), body, 'tie', out=0.008, taper=[0.6, 1.0, 1.3])
        elif outfit == 'overalls':
            denim = M('denim', lambda: toon('denim', (0.20, 0.30, 0.52), 'grime', (0.13, 0.19, 0.34), 5.0))
            under = M('check', lambda: toon('check', (0.72, 0.26, 0.20), 'plaid', (0.35, 0.10, 0.08), 7.0))
            sphere(B(0, 0, 1.02), (0.16, 0.13, 0.22), under, body, out=0.014)
            sphere(B(0, 0, 0.88), (0.17, 0.135, 0.17), denim, body, out=0.016)
            for s in (-1, 1):
                tube([B(s * 0.06, -0.11, 0.96), B(s * 0.08, -0.06, 1.16), B(s * 0.07, 0.08, 1.12)], 0.016, denim, body, 'strap', out=0.006)
        else:  # tee with a slanted, ragged hem
            t = sphere(B(0, 0, 0.97), (0.14, 0.11, 0.26), tee, body)
            cut_mesh(t, [((0, 0, -0.72), (-0.35, 0.1, -1))])
            outline(t, 0.016)
        for (x, z, r) in ((0.05, 1.05, 0.03), (-0.07, 0.90, 0.022)):   # torn holes
            sphere(B(x, -0.113, z), (r, 0.006, r * 1.2), M('hole', lambda: toon('hole', (0.10, 0.07, 0.06))), body)
    root.location = loc
    root.rotation_euler = (0, 0, math.radians(rot_z))
    return root


# ---------------- studio ----------------
def studio():
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    act().data.materials.append(toon('floor', (0.66, 0.64, 0.61), shadow=(0.62, 0.64, 0.80)))
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=12, depth=14, location=(0, 14, 7))
    act().data.materials.append(toon('backdrop', (0.42, 0.50, 0.62), shadow=(0.75, 0.78, 0.90)))
    w = scene.world = bpy.data.worlds.new('w')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.35, 0.40, 0.50, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.3
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(52), 0, math.radians(-38)))
    sun = act()
    sun.data.energy = 4.0
    sun.data.angle = math.radians(3)


def camera(loc, look, lens, dof=None):
    bpy.ops.object.camera_add(location=loc)
    c = act()
    c.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    if dof:
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = dof[0]
        c.data.dof.aperture_fstop = dof[1]
    scene.camera = c
    return c


def setup_render(w, h):
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
    scene.eevee.taa_render_samples = SAMPLES
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = PCT
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 90


def render(name):
    scene.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)


studio()
character('hero', (-2.9, 0.0, 0), 18, 'hero', 'determined', 'ready')
character('hero_fever', (-1.55, 0.0, 0), 10, 'hero', 'fever', 'grip', props=('blanket',))
character('hero_scared', (-0.35, 0.05, 0), 0, 'hero', 'scared', 'stand')
character('z_office', (0.95, 0.2, 0), -28, 'zombie', 'hungry', 'shamble1', build=(0.95, 1.06), outfit='office')
character('z_tee', (2.1, 0.35, 0), -40, 'zombie', 'shut', 'shamble2', build=(1.0, 1.0), outfit='tee')
character('z_overalls', (3.2, 0.55, 0), -55, 'zombie', 'hungry', 'shamble3', build=(1.22, 0.92), outfit='overalls')

if 'lineup' in SHOTS:
    camera((-0.6, -7.8, 1.45), (0.2, 0.2, 0.95), 38)
    setup_render(1920, 1080)
    render('cast_lineup.jpg')
if 'close' in SHOTS:
    camera((-1.25, -2.6, 1.45), (-1.55, 0, 1.25), 50)
    setup_render(1080, 1920)
    render('cast_close.jpg')
if 'zclose' in SHOTS:
    camera((0.55, -2.4, 0.95), (1.0, 0.2, 1.25), 40)
    setup_render(1080, 1920)
    render('cast_zclose.jpg')
print('DONE')
