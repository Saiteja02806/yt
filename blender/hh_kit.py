# Hidden Hands character kit, built fresh from skill hidden-hands-ricks-look (22 Nov 2026).
#  - simple 3D shapes (sphere head, bean body, stick limbs, modelled hats)
#  - faces and costumes are PAINTED ink drawings (hh_paint.py) projected on the front
#  - shading is a toon ramp driven by the REAL scene lights, so lamps tint the characters
#  - an inverted-hull ink outline about 2.5% of the head width on every part
import os, math, bpy
from mathutils import Vector, Matrix
from ep08_lib import link, tube

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, "tex")
INK_RGB = (0.026, 0.012, 0.012)          # sRGB (45, 30, 30)
R = 0.21                                 # head radius (m)
OUTLINE = 0.0145                         # 2.5% of the head width
_M = {}

# ------------------------------------------------------------------ shading
def toon_group():
    """HHToon: Color in -> lit colour out. Diffuse -> Shader to RGB gives the real light (colour and amount).
    The amount goes through a soft 2-step ramp (shadow side about 15% darker); the light's colour tints the result."""
    if "HHToon" in bpy.data.node_groups:
        return bpy.data.node_groups["HHToon"]
    g = bpy.data.node_groups.new("HHToon", 'ShaderNodeTree')
    g.interface.new_socket("Color", in_out='INPUT', socket_type='NodeSocketColor')
    g.interface.new_socket("Tint", in_out='INPUT', socket_type='NodeSocketFloat')
    g.interface.new_socket("Shader", in_out='OUTPUT', socket_type='NodeSocketShader')
    N, L = g.nodes, g.links
    gi = N.new('NodeGroupInput'); go = N.new('NodeGroupOutput')
    dif = N.new('ShaderNodeBsdfDiffuse'); dif.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N.new('ShaderNodeShaderToRGB'); L.new(dif.outputs[0], s2r.inputs[0])
    bw = N.new('ShaderNodeRGBToBW'); L.new(s2r.outputs['Color'], bw.inputs[0])
    sp = N.new('ShaderNodeSeparateColor'); L.new(s2r.outputs['Color'], sp.inputs[0])          # normalise by the brightest channel:
    m01 = N.new('ShaderNodeMath'); m01.operation = 'MAXIMUM'; L.new(sp.outputs[0], m01.inputs[0]); L.new(sp.outputs[1], m01.inputs[1])
    m02 = N.new('ShaderNodeMath'); m02.operation = 'MAXIMUM'; L.new(m01.outputs[0], m02.inputs[0]); L.new(sp.outputs[2], m02.inputs[1])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0.02; L.new(m02.outputs[0], mx.inputs[0])
    cmb = N.new('ShaderNodeCombineXYZ')
    for k in range(3): L.new(mx.outputs[0], cmb.inputs[k])
    div = N.new('ShaderNodeVectorMath'); div.operation = 'DIVIDE'; L.new(s2r.outputs['Color'], div.inputs[0]); L.new(cmb.outputs[0], div.inputs[1])
    mn = N.new('ShaderNodeVectorMath'); mn.operation = 'MINIMUM'; mn.inputs[1].default_value = (1.0, 1.0, 1.0); L.new(div.outputs[0], mn.inputs[0])
    tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.inputs['A'].default_value = (1, 1, 1, 1)
    L.new(gi.outputs['Tint'], tint.inputs['Factor']); L.new(mn.outputs[0], tint.inputs['B'])
    ramp = N.new('ShaderNodeValToRGB'); cr = ramp.color_ramp
    cr.elements[0].position = 0.0; cr.elements[0].color = (0.60, 0.60, 0.60, 1)
    cr.elements[1].position = 0.10; cr.elements[1].color = (0.60, 0.60, 0.60, 1)
    for pos, v in [(0.16, 0.84), (0.40, 0.84), (0.50, 1.0)]:
        e = cr.elements.new(pos); e.color = (v, v, v, 1)
    L.new(bw.outputs[0], ramp.inputs[0])
    m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs['Factor'].default_value = 1
    L.new(gi.outputs['Color'], m1.inputs['A']); L.new(tint.outputs['Result'], m1.inputs['B'])
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1
    L.new(m1.outputs['Result'], m2.inputs['A']); L.new(ramp.outputs['Color'], m2.inputs['B'])
    em = N.new('ShaderNodeEmission'); L.new(m2.outputs['Result'], em.inputs['Color'])
    L.new(em.outputs[0], go.inputs['Shader'])
    return g

def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    return m, nt.nodes, nt.links

def _toon_out(N, L, color_socket, tint=0.45):
    grp = N.new('ShaderNodeGroup'); grp.node_tree = toon_group(); grp.inputs['Tint'].default_value = tint
    L.new(color_socket, grp.inputs['Color'])
    out = N.new('ShaderNodeOutputMaterial'); L.new(grp.outputs[0], out.inputs['Surface'])
    return grp

def flat(name, rgb, tint=0.55):
    key = ("flat", name, tuple(rgb), tint)
    if key in _M: return _M[key]
    m, N, L = _mat(name)
    c = N.new('ShaderNodeRGB'); c.outputs[0].default_value = (*rgb, 1)
    _toon_out(N, L, c.outputs[0], tint); _M[key] = m
    return m

def ink_mat():
    if "hh_ink" in _M: return _M["hh_ink"]
    m, N, L = _mat("hh_ink")
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*INK_RGB, 1)
    # the outline shell must NOT cast shadows: it wraps every part, so it would put the whole character in shadow
    # (only the blue ambient got through, which made every head cold grey-blue)
    lp = N.new('ShaderNodeLightPath'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L.new(em.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
    out = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], out.inputs['Surface'])
    m.use_backface_culling = True; m.use_transparent_shadow = True; _M["hh_ink"] = m
    return m

def _front_overlay(N, L, base_socket, img_path):
    """paint an RGBA drawing on the front of the shape: projected along y using Generated x/z, masked to front-facing normals"""
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
    uv = N.new('ShaderNodeCombineXYZ'); L.new(sep.outputs['X'], uv.inputs['X']); L.new(sep.outputs['Z'], uv.inputs['Y'])
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(img_path, check_existing=True); im.extension = 'CLIP'
    im.interpolation = 'Cubic'; L.new(uv.outputs[0], im.inputs['Vector'])
    nsep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], nsep.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -0.15; mr.inputs['From Max'].default_value = -0.40
    L.new(nsep.outputs['Y'], mr.inputs['Value'])
    fac = N.new('ShaderNodeMath'); fac.operation = 'MULTIPLY'; L.new(im.outputs['Alpha'], fac.inputs[0]); L.new(mr.outputs[0], fac.inputs[1])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(fac.outputs[0], mix.inputs['Factor'])
    L.new(base_socket, mix.inputs['A']); L.new(im.outputs['Color'], mix.inputs['B'])
    return mix.outputs['Result'], sep

def head_mat(face_png, skin=(0.98, 0.97, 0.95)):
    m, N, L = _mat("head_" + os.path.basename(face_png))
    c = N.new('ShaderNodeRGB'); c.outputs[0].default_value = (*skin, 1)
    col, _ = _front_overlay(N, L, c.outputs[0], face_png)
    _toon_out(N, L, col)
    return m

def body_mat(coat_png, coat, trousers, split_gen=0.20):
    m, N, L = _mat("body_" + os.path.basename(coat_png))
    a = N.new('ShaderNodeRGB'); a.outputs[0].default_value = (*coat, 1)
    b = N.new('ShaderNodeRGB'); b.outputs[0].default_value = (*trousers, 1)
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
    st = N.new('ShaderNodeMath'); st.operation = 'LESS_THAN'; st.inputs[1].default_value = split_gen; L.new(sep.outputs['Z'], st.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(st.outputs[0], mx.inputs['Factor']); L.new(a.outputs[0], mx.inputs['A']); L.new(b.outputs[0], mx.inputs['B'])
    col, _ = _front_overlay(N, L, mx.outputs['Result'], coat_png)
    _toon_out(N, L, col)
    return m

def hair_mat(rgb):
    """a shell over the head: hair on the sides, the top and the back, with a painted ink edge; transparent elsewhere"""
    m, N, L = _mat("hair" + str(rgb)); m.surface_render_method = 'DITHERED'
    tc = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], g.inputs[0])
    nrm = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], nrm.inputs[0])
    def op(kind, a, b=None, val=None):
        n = N.new('ShaderNodeMath'); n.operation = kind
        L.new(a, n.inputs[0])
        if b is not None: L.new(b, n.inputs[1])
        if val is not None: n.inputs[1].default_value = val
        return n.outputs[0]
    sx = op('ABSOLUTE', op('SUBTRACT', g.outputs['X'], val=0.5))
    z = g.outputs['Z']
    zc = op('SUBTRACT', op('MULTIPLY', z, val=2.0), val=1.0)          # -1 (chin) .. 1 (crown)
    def region(off):
        # hairline: at the crown it reaches the front (ny > -0.85), at ear height only the sides and back (ny > -0.05)
        thr = op('SUBTRACT', op('MULTIPLY', zc, val=-0.8), val=0.05 + off)
        backness = op('MAXIMUM', nrm.outputs['Y'], val=0.0)
        above = op('GREATER_THAN', zc, op('SUBTRACT', op('MULTIPLY', backness, val=-0.6), val=0.15 + off))
        return op('MULTIPLY', op('GREATER_THAN', nrm.outputs['Y'], thr), above)
    hair = region(0.0)
    edge = region(0.07)
    c = N.new('ShaderNodeRGB'); c.outputs[0].default_value = (*rgb, 1)
    grp = N.new('ShaderNodeGroup'); grp.node_tree = toon_group(); grp.inputs['Tint'].default_value = 0.45; L.new(c.outputs[0], grp.inputs['Color'])
    ink = N.new('ShaderNodeEmission'); ink.inputs['Color'].default_value = (*INK_RGB, 1)
    tr = N.new('ShaderNodeBsdfTransparent')
    m1 = N.new('ShaderNodeMixShader'); L.new(edge, m1.inputs[0]); L.new(tr.outputs[0], m1.inputs[1]); L.new(ink.outputs[0], m1.inputs[2])
    m2 = N.new('ShaderNodeMixShader'); L.new(hair, m2.inputs[0]); L.new(m1.outputs[0], m2.inputs[1]); L.new(grp.outputs[0], m2.inputs[2])
    out = N.new('ShaderNodeOutputMaterial'); L.new(m2.outputs[0], out.inputs['Surface'])
    return m

def stripes_mat(a, b, scale=7.0):
    """cap cloth: bold stripes running front to back (bands across x), toon-lit"""
    m, N, L = _mat("stripes" + str(a) + str(b))
    # stripes RADIATE from the button on top, like segments of a real cap (bands across x made rings on the sides)
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
    cx = N.new('ShaderNodeMath'); cx.operation = 'SUBTRACT'; cx.inputs[1].default_value = 0.5; L.new(sep.outputs['X'], cx.inputs[0])
    cy = N.new('ShaderNodeMath'); cy.operation = 'SUBTRACT'; cy.inputs[1].default_value = 0.5; L.new(sep.outputs['Y'], cy.inputs[0])
    at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(cy.outputs[0], at.inputs[0]); L.new(cx.outputs[0], at.inputs[1])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = scale * 2.6 / (2 * math.pi); L.new(at.outputs[0], mul.inputs[0])
    w = N.new('ShaderNodeMath'); w.operation = 'FRACT'; L.new(mul.outputs[0], w.inputs[0])
    w.outputs[0].name
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].position = 0.5; r.color_ramp.elements[1].color = (*b, 1)
    L.new(w.outputs[0], r.inputs[0])
    _toon_out(N, L, r.outputs[0])
    return m

# ------------------------------------------------------------------ geometry
def _sph(name, r, loc, scale=(1, 1, 1), mat=None, seg=48, ring=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if mat: o.data.materials.append(mat)
    return o

def _cyl(name, r, depth, loc, mat, rot=(0, 0, 0), verts=48, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bv = o.modifiers.new("bev", 'BEVEL'); bv.width = min(0.006, depth * 0.3); bv.segments = 3
    bpy.ops.object.shade_smooth(); o.data.materials.append(mat)
    return o

def ink_line(o, thick=OUTLINE):
    o.data.materials.append(ink_mat())
    md = o.modifiers.new("ink", 'SOLIDIFY'); md.thickness = thick; md.offset = 1.0; md.use_flip_normals = True
    md.material_offset = len(o.data.materials) - 1; md.use_rim = False
    return o

LOOKS = {
    "wallace": dict(coat=(0.22, 0.42, 0.78), trousers=(0.16, 0.11, 0.10), hair=(0.38, 0.24, 0.14), hat="bowler", hat_col=(0.08, 0.08, 0.09), band=(0.75, 0.10, 0.12)),
    "captain": dict(coat=(0.16, 0.58, 0.50), trousers=(0.22, 0.15, 0.11), hair=(0.70, 0.69, 0.67), hat="cap", hat_col=(0.14, 0.24, 0.52), stripe=(0.93, 0.93, 0.96)),
    "detective": dict(coat=(0.62, 0.50, 0.30), trousers=(0.62, 0.50, 0.30), hair=(0.15, 0.12, 0.10), hat="bowler", hat_col=(0.24, 0.17, 0.11), band=(0.06, 0.05, 0.05)),
    "conductor": dict(coat=(0.12, 0.17, 0.32), trousers=(0.12, 0.17, 0.32), hair=(0.22, 0.14, 0.08), hat="peaked", hat_col=(0.08, 0.10, 0.20), band=(0.92, 0.74, 0.30)),
    "shopkeeper": dict(coat=(0.93, 0.91, 0.85), trousers=(0.93, 0.91, 0.85), hair=(0.62, 0.62, 0.64), hat="none", hat_col=(0, 0, 0)),
    "passerby": dict(coat=(0.55, 0.12, 0.16), trousers=(0.55, 0.12, 0.16), hair=(0.12, 0.08, 0.05), hat="cap", hat_col=(0.36, 0.24, 0.14), stripe=(0.46, 0.33, 0.20)),
    "judge": dict(coat=(0.68, 0.05, 0.08), trousers=(0.68, 0.05, 0.08), hair=(0.93, 0.92, 0.88), hat="wig", hat_col=(0.93, 0.92, 0.88)),
    "judgebc": dict(coat=(0.68, 0.05, 0.08), trousers=(0.68, 0.05, 0.08), hair=(0.93, 0.92, 0.88), hat="wig", hat_col=(0.93, 0.92, 0.88), blackcap=True),
    "appeal1": dict(coat=(0.68, 0.05, 0.08), trousers=(0.68, 0.05, 0.08), hair=(0.93, 0.92, 0.88), hat="wig", hat_col=(0.93, 0.92, 0.88)),
    "appeal2": dict(coat=(0.68, 0.05, 0.08), trousers=(0.68, 0.05, 0.08), hair=(0.93, 0.92, 0.88), hat="wig", hat_col=(0.93, 0.92, 0.88)),
    "appeal3": dict(coat=(0.68, 0.05, 0.08), trousers=(0.68, 0.05, 0.08), hair=(0.93, 0.92, 0.88), hat="wig", hat_col=(0.93, 0.92, 0.88)),
    "julia": dict(coat=(0.36, 0.20, 0.40), trousers=(0.36, 0.20, 0.40), hair=(0.20, 0.13, 0.09), hat="bun", hat_col=(0.20, 0.13, 0.09)),
    "operator": dict(coat=(0.85, 0.55, 0.20), trousers=(0.20, 0.18, 0.22), hair=(0.55, 0.22, 0.10), hat="headset", hat_col=(0.08, 0.08, 0.09)),
    "client": dict(coat=(0.80, 0.35, 0.45), trousers=(0.80, 0.35, 0.45), hair=(0.75, 0.62, 0.30), hat="bun", hat_col=(0.75, 0.62, 0.30)),
    "member": dict(coat=(0.45, 0.36, 0.20), trousers=(0.25, 0.20, 0.14), hair=(0.85, 0.85, 0.85), hat="none", hat_col=(0, 0, 0)),
    "constable": dict(coat=(0.10, 0.16, 0.38), trousers=(0.06, 0.07, 0.14), hair=(0.32, 0.18, 0.08), hat="helmet", hat_col=(0.07, 0.09, 0.20)),
}

# ---------------------------------------------------------------- poses (studied 22 Nov 2026 from ricks-fresh/faces/_poses.jpg)
# Ricks limbs are soft noodles, not stiff sticks: knees and elbows bend in smooth curves, the body leans hard into
# the action (crouch 30-40 deg forward), feet splay out, one leg lifts to dance, hands go to the chest, chin, hips.
# Arms: hand target (x, y, z) from the RIGHT shoulder in body space (x out, -y toward the viewer, z up) and the
# direction the elbow bows to. The left arm mirrors x.
ARMS = {
    "down":      ((0.05, -0.02, -0.30), (1, 0.4, 0)),
    "hips":      ((0.03, -0.03, -0.22), (1, 0.1, 0.3)),
    "wave":      ((0.12, -0.04, 0.28), (1, 0, -0.5)),
    "up":        ((0.08, -0.02, 0.31), (1, 0, 0)),
    "point":     ((0.30, -0.12, 0.05), (0, 0, -1)),
    "point_fwd": ((0.06, -0.30, 0.04), (1, 0, -0.6)),
    "hold":      ((-0.09, -0.24, -0.12), (1, 0, -0.5)),
    "chest":     ((-0.14, -0.17, -0.03), (1, 0, -1)),
    "chin":      ((-0.13, -0.18, 0.12), (0.6, 0, -1)),
    "shrug":     ((0.22, -0.08, -0.03), (0.2, 0, -1)),
    "shrug_hi":  ((0.24, -0.10, 0.09), (0.3, 0, -0.5)),     # open-palm shrug that stays above a desk top
    "belly":     ((-0.10, -0.19, -0.24), (1, 0, -0.3)),
    "behind":    ((-0.04, 0.17, -0.20), (1, 0, 0)),
    "reach":     ((0.18, -0.26, -0.06), (1, 0, -0.5)),
    "fist":      ((0.10, -0.10, 0.20), (1, 0.3, -1)),
    "carry":     ((0.13, -0.10, -0.27), (1, 0.2, 0)),
    "hat":       ((0.11, -0.12, 0.30), (1, 0.2, -0.6)),
    "watch":     ((-0.06, -0.24, -0.02), (1, 0, -0.8)),
    "show":      ((0.02, -0.28, 0.02), (1, 0, -0.8)),
    "phone":     ((0.10, -0.03, 0.33), (1, 0.3, -0.6)),     # receiver held to the ear, beside the head    # receiver held to the ear (head is above the shoulder)
    "write":     ((-0.08, -0.26, -0.10), (1, 0, -0.6)),     # writing on a pad / board in front of the chest
    "strike":    ((0.02, -0.30, 0.10), (1, 0, -0.7)),       # holding a lit match out in front
    "slam_up":   ((0.10, -0.16, 0.36), (1, 0.2, -0.5)),     # gavel raised
    "slam_down": ((0.08, -0.30, -0.02), (1, 0, -0.6)),      # gavel down on the bench
    "point_L":   ((-0.32, -0.12, 0.08), (0, 0, -1)),        # right arm pointing across the body (to screen right for a front view)
    "scratch":   ((-0.02, -0.04, 0.40), (1, 0.3, -1)),      # scratching the head
    "push":      ((0.06, -0.34, 0.10), (1, 0, -0.5)),       # pushing a door open
}
# Legs: how far the hips drop, the RIGHT foot (and the left, else mirrored) on the ground (z 0.035) or lifted,
# and the direction each knee bows to.
LEGS = {
    "stand":  dict(drop=0.00, R=(0.08, 0.00, 0.035), kR=(0.25, -1, 0)),
    "wide":   dict(drop=0.0, R=(0.12, 0.00, 0.035), kR=(0.3, -1, 0)),
    "step":   dict(drop=0.02, R=(0.08, 0.11, 0.035), L=(-0.08, -0.14, 0.035), kR=(0.2, -1, 0)),
    "walk":   dict(drop=0.03, R=(0.08, -0.17, 0.06), L=(-0.08, 0.15, 0.035), kR=(0.2, -1, 0.2)),
    "crouch": dict(drop=0.20, lean=30, R=(0.17, 0.06, 0.035), kR=(1, -1, 0.1)),
    "dance":  dict(drop=0.06, R=(0.21, -0.05, 0.15), L=(-0.06, 0.0, 0.035), kR=(1, -0.3, 0.6), kL=(-0.4, -1, 0)),
    "cross":  dict(drop=0.01, R=(-0.035, -0.02, 0.035), L=(0.045, 0.01, 0.035), kR=(0, -1, 0)),
    "sit":    dict(drop=0.10, R=(0.09, -0.30, 0.06), kR=(0.15, -0.3, 1)),
    "sit_cross": dict(drop=0.10, R=(-0.12, -0.30, 0.20), L=(-0.09, -0.30, 0.06), kR=(0.4, -0.3, 1), kL=(-0.15, -0.3, 1)),
}

def _ik(A, C, l1, l2, bend):
    """the joint between A and C on two segments, bowing toward bend"""
    A, C, bend = Vector(A), Vector(C), Vector(bend)
    d = C - A; dist = min(d.length, l1 + l2 - 1e-4) or 1e-4; u = d.normalized()
    a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist); h = math.sqrt(max(l1 * l1 - a * a, 0.0))
    b = bend - u * bend.dot(u)
    b = b.normalized() if b.length > 1e-6 else Vector((0, -1, 0))
    return A + u * a + b * h

def _mx(v, sx):
    return Vector((v[0] * sx, v[1], v[2]))

def img_mat(path, tint=0.45):
    """a toon-lit material showing a painted image through the mesh's UVs (paper props)"""
    m, N, L = _mat("img_" + os.path.basename(path))
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path, check_existing=True)
    _toon_out(N, L, im.outputs['Color'], tint)
    return m

def _card(name, size, img):
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.active_object; o.name = name
    o.scale = (size[0], size[1], 1); bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(img_mat(os.path.join(TEX, img)))
    return o

def _capsule(name, W, D, H, loc, mat, taper=0.0):
    """the Ricks body (studied 22 Nov 2026, ricks-fresh/faces/_bodies.jpg): a narrow upright capsule with straight
    parallel sides and a round bottom, NOT an egg. Width about 0.65 of the head, height about 1.2 head widths."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1.0, location=(0, 0, 0))
    o = bpy.context.active_object; o.name = name
    rc = W / 2; s_ = max(H / 2 - rc, 0.0)
    for v in o.data.vertices:
        x, y, z = v.co
        # the bottom is FLATTENED (a squared-off U, Ricks), not a round bulge
        v.co = (x * W / 2, y * D / 2, (z * rc + s_) if z >= -1e-6 else (z * rc * 0.42 - s_ - rc * 0.58))
    if taper:                              # Ricks pear (28 Nov 2026 teardown): narrower shoulders, widest low down
        zs = [v.co.z for v in o.data.vertices]; z0, z1 = min(zs), max(zs)
        for v in o.data.vertices:
            t = (v.co.z - z0) / (z1 - z0)
            k = 1.0 - taper * max(0.0, t - 0.35) / 0.65
            v.co.x *= k; v.co.y *= (1.0 - 0.5 * (1.0 - k))
    o.location = loc
    bpy.ops.object.shade_smooth(); o.data.materials.append(mat)
    return o

def make_prop(name, kind, hand, sx, Bm):
    """build a prop held at `hand` (hips space). Returns the objects (parent them to the hips)."""
    out = []
    h = Vector(hand)
    if kind == "case":                     # a leather attache case hanging from the hand by its handle
        bpy.ops.mesh.primitive_cube_add(size=1, location=tuple(h + Vector((0, 0, -0.16))))
        c = bpy.context.active_object; c.name = name + "_case"; c.scale = (0.30, 0.085, 0.22)
        bpy.ops.object.transform_apply(scale=True)
        bv = c.modifiers.new("b", 'BEVEL'); bv.width = 0.018; bv.segments = 3
        c.data.materials.append(flat("leather", (0.40, 0.19, 0.08))); ink_line(c, OUTLINE * 0.8); out.append(c)
        out.append(tube(name + "_handle", [tuple(h + Vector((-0.06, 0, -0.05))), tuple(h + Vector((0, 0, 0.012))), tuple(h + Vector((0.06, 0, -0.05)))], 0.011, ink_mat()))
        for dx in (-0.09, 0.09):
            bpy.ops.mesh.primitive_cube_add(size=1, location=tuple(h + Vector((dx, -0.046, -0.085))))
            k = bpy.context.active_object; k.scale = (0.035, 0.012, 0.03); bpy.ops.object.transform_apply(scale=True)
            k.data.materials.append(flat("brass", (0.92, 0.72, 0.30))); ink_line(k, OUTLINE * 0.4); out.append(k)
        bpy.ops.mesh.primitive_cube_add(size=1, location=tuple(h + Vector((0, -0.045, -0.2))))
        st = bpy.context.active_object; st.scale = (0.26, 0.004, 0.006); bpy.ops.object.transform_apply(scale=True)
        st.data.materials.append(flat("stitch", (0.85, 0.75, 0.55))); out.append(st)
    elif kind in ("note", "paper"):        # paper held up toward the viewer, slightly tipped
        size = (0.16, 0.112) if kind == "note" else (0.20, 0.275)
        c = _card(name + "_" + kind, size, "prop_note.png" if kind == "note" else "prop_paper.png")
        c.rotation_euler = (math.radians(80), math.radians(-sx * 8), 0)
        c.location = h + Vector((sx * 0.02, -0.035, size[1] * 0.35)); out.append(c)
    elif kind == "lantern":                # a police bull's-eye lantern: black drum, glowing lens toward the front
        c = _cyl(name + "_lantern", 0.07, 0.17, tuple(h + Vector((0, -0.02, -0.12))), flat("lanternblk", (0.06, 0.06, 0.07)))
        ink_line(c, OUTLINE * 0.6); out.append(c)
        ln = _cyl(name + "_lens", 0.05, 0.02, tuple(h + Vector((0, -0.095, -0.12))), flat("lens", (1.0, 0.85, 0.5)), rot=(math.radians(90), 0, 0), verts=24)
        m_ = bpy.data.materials.new("lensglow"); m_.use_nodes = True; nt_ = m_.node_tree; nt_.nodes.clear()
        e_ = nt_.nodes.new('ShaderNodeEmission'); e_.inputs['Color'].default_value = (1.0, 0.8, 0.45, 1); e_.inputs['Strength'].default_value = 12
        o_ = nt_.nodes.new('ShaderNodeOutputMaterial'); nt_.links.new(e_.outputs[0], o_.inputs['Surface']); ln.data.materials.clear(); ln.data.materials.append(m_)
        out.append(ln)
        out.append(tube(name + "_lhandle", [tuple(h + Vector((0, 0.03, -0.04))), tuple(h + Vector((0, 0.0, 0.01))), tuple(h + Vector((0, -0.03, -0.04)))], 0.008, ink_mat()))
    elif kind == "match":                  # a lit match: a thin stick and a flame with its own warm light
        st = _cyl(name + "_stick", 0.005, 0.07, tuple(h + Vector((0, -0.03, 0.03))), flat("matchwood", (0.85, 0.7, 0.45)), verts=8); out.append(st)
        fl = _sph(name + "_flame", 0.016, tuple(h + Vector((0, -0.03, 0.075))), (1, 1, 1.7))
        m_ = bpy.data.materials.new("flame"); m_.use_nodes = True; nt_ = m_.node_tree; nt_.nodes.clear()
        e_ = nt_.nodes.new('ShaderNodeEmission'); e_.inputs['Color'].default_value = (1.0, 0.7, 0.25, 1); e_.inputs['Strength'].default_value = 30
        o_ = nt_.nodes.new('ShaderNodeOutputMaterial'); nt_.links.new(e_.outputs[0], o_.inputs['Surface']); fl.data.materials.append(m_); out.append(fl)
        ld = bpy.data.lights.new(name + "_matchlight", 'POINT'); ld.energy = 25; ld.color = (1.0, 0.62, 0.28); ld.shadow_soft_size = 0.02
        lo = bpy.data.objects.new(name + "_matchlight", ld); link(lo); lo.location = h + Vector((0, -0.06, 0.09)); out.append(lo)
    elif kind == "gavel":                  # a judge's gavel: handle in the hand, head on top
        hd_ = _cyl(name + "_ghead", 0.035, 0.12, tuple(h + Vector((0, -0.02, 0.1))), flat("gavel", (0.35, 0.16, 0.06)), rot=(0, math.radians(90), 0), verts=16)
        ink_line(hd_, OUTLINE * 0.5); out.append(hd_)
        out.append(tube(name + "_ghandle", [tuple(h + Vector((0, 0, -0.03))), tuple(h + Vector((0, -0.01, 0.04))), tuple(h + Vector((0, -0.02, 0.09)))], 0.012, flat("gavel", (0.35, 0.16, 0.06))))
    elif kind == "receiver":               # a 1930s candlestick-phone earpiece on its cord
        rc = _cyl(name + "_ear", 0.03, 0.08, tuple(h + Vector((0, -0.01, 0.02))), flat("bakelite", (0.04, 0.04, 0.05)), verts=16)
        ink_line(rc, OUTLINE * 0.5); out.append(rc)
    elif kind == "watch":                  # a pocket watch held up, face to the viewer
        wc = _cyl(name + "_watch", 0.045, 0.015, tuple(h + Vector((0, -0.04, 0.03))), flat("brass", (0.92, 0.72, 0.30)), rot=(math.radians(90), 0, 0), verts=24)
        ink_line(wc, OUTLINE * 0.5); out.append(wc)
        fc = _cyl(name + "_wface", 0.037, 0.004, tuple(h + Vector((0, -0.049, 0.03))), flat("wface", (0.97, 0.95, 0.88)), rot=(math.radians(90), 0, 0), verts=24); out.append(fc)
    elif kind == "pen":                    # a pencil / chalk stick
        out.append(tube(name + "_pen", [tuple(h + Vector((0, 0, -0.01))), tuple(h + Vector((0, -0.03, 0.05))), tuple(h + Vector((0, -0.06, 0.1)))], 0.007, flat("pencil", (0.95, 0.80, 0.20))))
    elif kind == "cane":                   # a walking cane from the hand to the floor, hooked at the top
        floor_root = Bm @ h; floor_root.z = 0.02
        f = Bm.inverted() @ floor_root
        out.append(tube(name + "_cane", [tuple(h + Vector((-sx * 0.06, 0, 0.0))), tuple(h + Vector((-sx * 0.03, 0, 0.05))), tuple(h + Vector((0, 0, 0.02))), tuple(h), tuple(f)], 0.016, flat("cane", (0.30, 0.14, 0.06))))
    return out

RIGS = {}

def _set_curve(cu, pts, frame=None):
    sp = cu.data.splines[0]; n = len(pts)
    for i, bp in enumerate(sp.bezier_points):
        p = Vector(pts[i]); a = Vector(pts[max(i - 1, 0)]); b = Vector(pts[min(i + 1, n - 1)])
        t = (b - a) / (2 if 0 < i < n - 1 else 1) / 3
        bp.handle_left_type = bp.handle_right_type = 'FREE'
        bp.co = p; bp.handle_left = p - t; bp.handle_right = p + t
        if frame is not None:
            for prop in ("co", "handle_left", "handle_right"):
                bp.keyframe_insert(prop, frame=frame)

def _arm_spec(v):
    return ARMS[v] if isinstance(v, str) else v

def _leg_spec(v):
    return LEGS[v] if isinstance(v, str) else v

def _apply(rig, pose, frame=None):
    """pose the rig; with frame, keyframe everything. pose values: legs (LEGS key or dict), armR/armL (ARMS key or
    (offset, bend)), lean, side, tilt, roll, turn (degrees)."""
    lg = _leg_spec(pose.get('legs', 'stand'))
    lean = pose.get('lean', 0.0) + lg.get('lean', 0); side = pose.get('side', 0.0)
    B = rig['B']; B.location = (0, 0, rig['hip0'] - lg['drop'] + pose.get('bob', 0.0)); B.rotation_euler = (math.radians(lean), math.radians(side), 0)
    Bm = B.matrix_basis.copy()
    for (cu, shoe, sx, key) in rig['legs']:
        hip = Bm @ Vector((sx * rig.get('hip_x', 0.07), 0, 0.0))
        foot = Vector(lg[key]) if key in lg else _mx(lg['R'], sx)
        bend = Vector(lg['k' + key]) if ('k' + key) in lg else _mx(lg['kR'], sx)
        ls = rig.get('leg_seg', 0.235)                     # scales with the legs: long legs still reach the floor and bend
        knee = _ik(hip, foot, ls, ls, bend)
        _set_curve(cu, [hip, knee, foot], frame)
        shoe.location = foot + Vector((0, -0.025, -0.005)); shoe.rotation_euler = (0, 0, math.radians(sx * 14))
        if frame is not None: shoe.keyframe_insert("location", frame=frame)
    for (cu, he, sx, key) in rig['arms']:
        off, bend = _arm_spec(pose.get('arm' + key, 'down'))
        shd = Vector((sx * (rig['BW'] / 2 - 0.01), 0, rig['cz'] + rig['BH'] / 2 - 0.12 - rig['hip0']))
        hand = shd + _mx(off, sx)
        asg = rig.get('arm_seg', 0.165)
        elbow = _ik(shd, hand, asg, asg, _mx(bend, sx))
        _set_curve(cu, [shd, elbow, hand], frame)
        he.location = hand
        if frame is not None: he.keyframe_insert("location", frame=frame)
    if 'H' in rig:
        H = rig['H']
        H.rotation_euler = (math.radians(pose.get('tilt', 0) - 0.8 * lean), math.radians(pose.get('roll', 0) - 0.6 * side), math.radians(pose.get('turn', 0)))
        if frame is not None: H.keyframe_insert("rotation_euler", frame=frame)
    if frame is not None:
        B.keyframe_insert("location", frame=frame); B.keyframe_insert("rotation_euler", frame=frame)
    else:
        rig['pose'] = dict(pose)

def lerp_arm(a, b, t):
    a, b = _arm_spec(a), _arm_spec(b)
    return (tuple(a[0][k] + (b[0][k] - a[0][k]) * t for k in range(3)), tuple(a[1][k] + (b[1][k] - a[1][k]) * t for k in range(3)))

def ease(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

def walk_legs(phase, stride=0.17, lift=0.06):
    """a walk cycle: phase 0..1 per step pair; feet swing forward (-y) and lift on the way through"""
    import math as m
    def foot(ph, sx):
        y = -stride * m.cos(2 * m.pi * ph); z = 0.035 + lift * max(0.0, m.sin(2 * m.pi * ph))
        return (sx * 0.08, y, z)
    return dict(drop=0.02, R=foot(phase, 1), L=foot(phase + 0.5, -1), kR=(0.2, -1, 0.2), kL=(-0.2, -1, 0.2))

def bake(name, f0, f1, fn):
    """keyframe the rig on every frame f0..f1 from fn(frame) -> pose dict"""
    rig = RIGS[name]
    for f in range(f0, f1 + 1):
        _apply(rig, fn(f), frame=f)

def person(name, look, face, loc=(0, 0, 0), rot=0.0, armL="down", armR="down", turn=0.0, tilt=0.0,
           legs="stand", lean=0.0, side=0.0, roll=0.0, propL=None, propR=None):
    """a whole character; returns the root empty.
    rot turns the body (deg, 0 = facing -y); lean bends the body forward (+) or back (-) at the hips, side tips it
    toward +x; turn / tilt / roll move the head; legs is a LEGS key; armL / armR are ARMS keys."""
    lk = LOOKS[look]
    root = bpy.data.objects.new(name, None); link(root)
    parts = []
    def add(o, parent=root):
        o.parent = parent; parts.append(o); return o
    BW, BD, BH, LEG = 0.27, 0.22, 0.50, 0.44      # body width, depth, height (head is 0.42 wide)
    # per-person build (Ricks: every person a different shape - tall thin, short wide, big head...). Optional LOOKS keys,
    # defaults 1.0 keep every older episode unchanged: bw body width, bh body height, leg leg length, head (sx, sy, sz)
    BW *= lk.get('bw', 1.0); BD *= lk.get('bw', 1.0) ** 0.5; BH *= lk.get('bh', 1.0); LEG *= lk.get('leg', 1.0)
    HS = lk.get('head', (1.0, 1.0, 1.0))
    cz = LEG - 0.03 + BH / 2
    hz = cz + BH / 2 + R * HS[2] - 0.05
    hip0 = LEG + 0.03
    lg = LEGS[legs]
    # the hips pivot: body, arms and head ride on it, so lean and crouch move them together
    B = bpy.data.objects.new(name + "_hips", None); link(B); add(B)
    B.location = (0, 0, hip0 - lg['drop']); B.rotation_euler = (math.radians(lean + lg.get('lean', 0)), math.radians(side), 0)
    body = add(_capsule(name + "_body", BW, BD, BH, (0, 0, cz - hip0), body_mat(os.path.join(TEX, f"coat_{look}.png"), lk['coat'], lk.get('band_bottom', lk['coat'])), taper=lk.get('taper', 0.0)), B)
    ink_line(body)
    # legs and arms: soft noodles; built once, then posed by _apply (so they can be keyframed for animation)
    rig = dict(root=root, B=B, hip0=hip0, cz=cz, BW=BW, BH=BH, legs=[], arms=[],
               leg_seg=0.235 * (hip0 / 0.47), arm_seg=0.165 * max(1.0, BH / 0.50), hip_x=lk.get('hip_x', 0.07))
    LIMB = lk.get('limb', 0.017)
    for sx, key in ((1, 'R'), (-1, 'L')):
        cu = add(tube(name + "_leg", [(0, 0, 0), (0, 0, 0.1), (0, 0, 0.2)], LIMB, ink_mat()))
        sh_ = add(_sph(name + "_shoe", 1.0, (0, 0, 0), (0.045, 0.072, 0.03), flat("shoe", (0.04, 0.03, 0.03))))
        rig['legs'].append((cu, sh_, sx, key))
    for sx, key in ((1, 'R'), (-1, 'L')):
        cu = add(tube(name + "_arm", [(0, 0, 0), (0, 0, 0.1), (0, 0, 0.2)], LIMB * 0.94, ink_mat()), B)
        he = bpy.data.objects.new(name + "_hand" + key, None); link(he); add(he, B)
        hs = add(_sph(name + "_hand", 0.032, (0, 0, 0), (1, 1, 1), flat("hand", (0.045, 0.03, 0.03))), he)
        rig['arms'].append((cu, he, sx, key))
    RIGS[name] = rig
    _apply(rig, dict(legs=legs, armR=armR, armL=armL, lean=lean, side=side, tilt=tilt, roll=roll, turn=turn))
    Bm = B.matrix_basis.copy()
    for (cu, he, sx, key) in rig['arms']:
        prop = propR if sx == 1 else propL
        if prop:
            hand = he.location.copy()
            for o_ in make_prop(f"{name}_{key}", prop, hand, sx, Bm):
                add(o_, he); o_.matrix_parent_inverse = Matrix.Translation(-hand)
    # head group (turns and tilts together)
    H = bpy.data.objects.new(name + "_head", None); link(H); add(H, B); H.location = (0, 0, hz - hip0)
    H.scale = HS
    rig['H'] = H; _apply(rig, dict(legs=legs, armR=armR, armL=armL, lean=lean, side=side, tilt=tilt, roll=roll, turn=turn))
    hd = add(_sph(name + "_skull", R, (0, 0, 0), (1, 1, 1), head_mat(os.path.join(TEX, f"face_{look}_{face}.png"))), H)
    ink_line(hd); rig['skull'] = hd; rig['look'] = look; rig['face'] = face; rig['add'] = add
    add(_sph(name + "_hair", R * 1.012, (0, 0, 0), (1, 1, 1), hair_mat(lk['hair'])), H)
    hc = flat("hat" + look, lk['hat_col'])
    if lk['hat'] == "bowler":
        cr = add(_sph(name + "_crown", 1.0, (0, 0, R * 0.74), (R * 0.97, R * 0.97, R * 0.78), hc), H); ink_line(cr)
        br = add(_cyl(name + "_brim", R * 1.34, 0.02, (0, 0, R * 0.64), hc, scale=(1, 0.94, 1)), H); ink_line(br)
        bd = add(_cyl(name + "_band", R * 0.94, 0.05, (0, 0, R * 0.72), flat("band" + look, lk['band'])), H); ink_line(bd, OUTLINE * 0.6)
    elif lk['hat'] == "cap":
        sm = stripes_mat(lk['hat_col'], lk['stripe'])
        cr = add(_sph(name + "_cap", 1.0, (0, 0.01, R * 0.76), (R * 1.1, R * 1.12, R * 0.44), sm), H); ink_line(cr)
        bd = add(_cyl(name + "_capband", R * 0.95, 0.055, (0, 0, R * 0.62), hc), H); ink_line(bd, OUTLINE * 0.7)
        pk = add(_cyl(name + "_peak", R * 0.78, 0.02, (0, -R * 0.74, R * 0.56), hc, rot=(math.radians(-8), 0, 0), scale=(1, 0.62, 1)), H); ink_line(pk)
        add(_sph(name + "_capbtn", 0.024, (0, 0.01, R * 1.2), (1, 1, 0.6), sm), H)
    elif lk['hat'] == "peaked":          # a conductor's peaked cap: flat-topped crown, gold band, shiny black peak, badge
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=R * 0.93, radius2=R * 1.06, depth=R * 0.5, location=(0, 0, R * 0.86))
        cr = bpy.context.active_object; cr.data.materials.append(hc); bpy.ops.object.shade_smooth()
        bv_ = cr.modifiers.new("b", 'BEVEL'); bv_.width = 0.012; bv_.segments = 3
        add(cr, H); ink_line(cr)
        bd = add(_cyl(name + "_pband", R * 0.95, 0.04, (0, 0, R * 0.68), flat("pband" + look, lk['band'])), H); ink_line(bd, OUTLINE * 0.6)
        pk = add(_cyl(name + "_ppeak", R * 0.8, 0.018, (0, -R * 0.72, R * 0.6), flat("peakblk", (0.03, 0.03, 0.04)), rot=(math.radians(-14), 0, 0), scale=(1, 0.55, 1)), H); ink_line(pk)
        bg = add(_cyl(name + "_pbadge", 0.035, 0.01, (0, -R * 0.96, R * 0.86), flat("brass", (0.92, 0.72, 0.30)), rot=(math.radians(84), 0, 0), verts=12), H); ink_line(bg, OUTLINE * 0.5)
    elif lk['hat'] == "wig":             # a judge's full-bottomed wig: a white cap with rolled curls down both sides
        wm = flat("wig", lk['hat_col'])
        cr = add(_sph(name + "_wigtop", 1.0, (0, 0.01, R * 0.42), (R * 1.06, R * 1.06, R * 0.72), wm), H); ink_line(cr)
        for sx in (-1, 1):
            for k in range(4):
                c_ = add(_sph(name + "_curl", R * 0.3, (sx * R * 1.02, R * 0.18, R * (0.2 - k * 0.34)), (1, 1.05, 0.82), wm, 24, 16), H); ink_line(c_, OUTLINE * 0.7)
        if lk.get('blackcap'):           # the black cap, laid on the wig for a death sentence
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.0, R * 1.12)); bc = bpy.context.active_object
            bc.scale = (R * 1.3, R * 1.3, 0.012); bpy.ops.object.transform_apply(scale=True); bc.rotation_euler = (0.08, 0, 0.35)
            bc.data.materials.append(flat("blackcap", (0.02, 0.02, 0.025))); add(bc, H); ink_line(bc, OUTLINE * 0.6)
    elif lk['hat'] in ("bun", "headset"):   # women of 1931: hair up in a bun at the back (the operator adds a headset)
        hm = flat("bun" + look, lk['hair'])
        bn = add(_sph(name + "_bun", R * 0.42, (0, R * 0.78, R * 0.55), (1, 1, 0.9), hm), H); ink_line(bn, OUTLINE * 0.7)
        top = add(_sph(name + "_hairtop", 1.0, (0, R * 0.05, R * 0.30), (R * 1.04, R * 1.04, R * 0.80), hm), H); ink_line(top, OUTLINE * 0.8)
        if lk['hat'] == "headset":
            add(tube(name + "_hsband", [(-R * 1.02, 0, 0.0), (0, 0, R * 1.12), (R * 1.02, 0, 0.0)], 0.012, flat("hs", (0.08, 0.08, 0.09))), H)
            ep = add(_cyl(name + "_ear", 0.05, 0.03, (R * 1.0, 0, 0.0), flat("hs", (0.08, 0.08, 0.09)), rot=(0, math.radians(90), 0), verts=20), H); ink_line(ep, OUTLINE * 0.6)
            add(tube(name + "_mic", [(R * 0.95, -0.02, -0.02), (R * 0.75, -R * 0.75, -R * 0.45), (R * 0.2, -R * 1.02, -R * 0.45)], 0.008, flat("hs", (0.08, 0.08, 0.09))), H)
    elif lk['hat'] == "tophat":          # a tall felt top hat with a satin band (Ricks's mine owner)
        cr = add(_cyl(name + "_thcrown", R * 0.72, R * 1.15, (0, 0, R * 1.18), hc), H); ink_line(cr)
        br = add(_cyl(name + "_thbrim", R * 1.22, 0.022, (0, 0, R * 0.62), hc, scale=(1, 0.92, 1)), H); ink_line(br)
        bd = add(_cyl(name + "_thband", R * 0.735, R * 0.22, (0, 0, R * 0.78), flat("band" + look, lk.get('band', (0.10, 0.08, 0.08)))), H); ink_line(bd, OUTLINE * 0.6)
    elif lk['hat'] == "beanie":          # a knit beanie with a rolled cuff and a bobble (Ricks's young miner)
        km = stripes_mat(lk['hat_col'], lk.get('stripe', tuple(min(1.0, c * 1.25) for c in lk['hat_col'])))
        cr = add(_sph(name + "_bncrown", 1.0, (0, 0.0, R * 0.42), (R * 1.07, R * 1.07, R * 0.78), km), H); ink_line(cr)
        cf = add(_cyl(name + "_bncuff", R * 1.07, R * 0.26, (0, 0, R * 0.42), flat("cuff" + look, lk['hat_col'])), H); ink_line(cf, OUTLINE * 0.8)
        add(_sph(name + "_bnbob", R * 0.2, (0, 0, R * 1.2), (1, 1, 0.9), km), H)
    elif lk['hat'] == "helmet":
        cr = add(_sph(name + "_helm", 1.0, (0, 0, R * 0.95), (R * 0.9, R * 0.96, R * 1.12), hc), H); ink_line(cr)
        br = add(_cyl(name + "_hbrim", R * 1.08, 0.02, (0, 0, R * 0.6), hc), H); ink_line(br)
        bg = add(_cyl(name + "_badge", 0.045, 0.012, (0, -R * 0.88, R * 1.1), flat("brass", (0.92, 0.72, 0.30)), rot=(math.radians(80), 0, 0), verts=8), H); ink_line(bg, OUTLINE * 0.6)
        add(_sph(name + "_knob", 0.026, (0, 0, R * 2.06), (1, 1, 1), hc), H)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(rot))
    for p in parts:
        p["hh_char"] = 1
        if p.parent == H and p is not hd:          # hats and hair never throw a shadow on the face (Ricks faces stay clean)
            p.visible_shadow = False
    return root

def glow(threshold=0.9, size=8):
    """the soft bloom round lamps (EEVEE Next has no bloom: compositor Glare, Fog Glow)"""
    sc = bpy.context.scene; sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear()
    rl = nt.nodes.new('CompositorNodeRLayers'); gl = nt.nodes.new('CompositorNodeGlare'); co = nt.nodes.new('CompositorNodeComposite')
    gl.glare_type = 'FOG_GLOW'; gl.quality = 'HIGH'; gl.threshold = threshold; gl.size = size
    nt.links.new(rl.outputs['Image'], gl.inputs['Image']); nt.links.new(gl.outputs['Image'], co.inputs['Image'])

def lerp_legs(a, b, t):
    a, b = _leg_spec(a), _leg_spec(b)
    out = dict(drop=a['drop'] + (b['drop'] - a['drop']) * t)
    for key in ('R', 'L'):
        va = Vector(a[key]) if key in a else _mx(a['R'], -1); vb = Vector(b[key]) if key in b else _mx(b['R'], -1)
        out[key] = tuple(va.lerp(vb, t))
        ka = Vector(a['k' + key]) if ('k' + key) in a else _mx(a['kR'], -1); kb = Vector(b['k' + key]) if ('k' + key) in b else _mx(b['kR'], -1)
        out['k' + key] = tuple(ka.lerp(kb, t))
    return out


def anim_from_env(sc):
    """v2 timeline animation lives in hh_anim2.run (keys, paths, faces, camera paths, set objects)."""
    import hh_anim2
    return hh_anim2.run(sc)
