"""Ricks-style 3D character, built FROM SCRATCH (28 Nov 2026). User: "do not depend upon the previous characters…
design from scratch". Every part follows the full-size teardown (knowledge/visuals/ricks-teardown-2026-11-28.md):

  head   egg (width W, height 1.05 W), warm white, soft cream toward the silhouette, plum ink outline 3.3% of W
  face   painted by ricks_face.py, projected on the front of the head
  hair   REAL geometry: a cap that follows the skull, cut along a designed hairline (scalloped fringe, smooth swoop,
         side patch...), very dark, with optional light streak strokes; the head outline wraps it
  body   pear-bean (superellipse section, widest low down), 0.95 W wide, 1.25 W tall, no neck: the head overlaps its top
  arms   plum noodles leaving the body's side at its upper third; hands are plum balls 2.3 x the arm thickness that land
         ON the body surface for hip / chest / belly poses (never floating)
  legs   plum noodles from under the body's middle, 1.2 x body height, the end bends into a short foot stroke
  look   toon shading lit from the upper left: light side, darker right side, darker toward the silhouette

build(name, spec, face_png, loc, rot, armL, armR, legs) -> root Empty
"""
import math
import bpy
import bmesh
from mathutils import Vector

INK = (0.026, 0.014, 0.022)                  # plum (45, 30, 40) as linear RGB
_M = {}


# ------------------------------------------------------------------ materials
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()
    return m, N, L


def ink_mat():
    if "rc_ink" in _M:
        return _M["rc_ink"]
    m, N, L = _mat("rc_ink")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*INK, 1)
    lp = N.new("ShaderNodeLightPath"); tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); L.new(em.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
    out = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], out.inputs["Surface"])
    m.use_backface_culling = True
    _M["rc_ink"] = m
    return m


def _toon(N, L, col_socket, edge=(0.82, 0.74, 0.70), side=(0.88, 0.82, 0.80), strength=1.0):
    """light from the scene through Shader-to-RGB (soft 3-step ramp), times the colour, then a darker right side and a
    darker rim toward the silhouette (the Ricks volume), emitted so the ink-drawn colours stay clean."""
    df = N.new("ShaderNodeBsdfDiffuse"); s2r = N.new("ShaderNodeShaderToRGB"); L.new(df.outputs[0], s2r.inputs[0])
    bw = N.new("ShaderNodeRGBToBW"); L.new(s2r.outputs["Color"], bw.inputs[0])
    rp = N.new("ShaderNodeValToRGB"); E = rp.color_ramp.elements; rp.color_ramp.interpolation = "EASE"
    E[0].position = 0.0; E[0].color = (0.80, 0.78, 0.80, 1); E[1].position = 0.35; E[1].color = (1, 1, 1, 1)
    L.new(bw.outputs[0], rp.inputs[0])
    mul = N.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs["Factor"].default_value = 1
    L.new(col_socket, mul.inputs["A"]); L.new(rp.outputs["Color"], mul.inputs["B"])
    cur = mul.outputs["Result"]
    # darker right side (object normal x)
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Normal"], sp.inputs[0])
    mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs["From Min"].default_value = -0.1; mr.inputs["From Max"].default_value = 1.0
    L.new(sp.outputs["X"], mr.inputs["Value"])
    m1 = N.new("ShaderNodeMix"); m1.data_type = "RGBA"; m1.blend_type = "MULTIPLY"
    L.new(mr.outputs["Result"], m1.inputs["Factor"]); L.new(cur, m1.inputs["A"]); m1.inputs["B"].default_value = (*side, 1)
    # rim toward the silhouette
    lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.45
    pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 1.6; L.new(lw.outputs["Facing"], pw.inputs[0])
    m2 = N.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "MULTIPLY"
    L.new(pw.outputs[0], m2.inputs["Factor"]); L.new(m1.outputs["Result"], m2.inputs["A"]); m2.inputs["B"].default_value = (*edge, 1)
    em = N.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    L.new(m2.outputs["Result"], em.inputs["Color"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(em.outputs[0], out.inputs["Surface"])


def flat_mat(name, rgb, **kw):
    key = ("flat", name, tuple(rgb))
    if key in _M:
        return _M[key]
    m, N, L = _mat(name)
    c = N.new("ShaderNodeRGB"); c.outputs[0].default_value = (*rgb, 1)
    _toon(N, L, c.outputs[0], **kw)
    _M[key] = m
    return m


def _front_image(N, L, base_socket, png, face_min=-0.12, face_max=-0.42):
    """an RGBA drawing projected along -y onto the front of the object (Generated x/z), only where it faces the camera"""
    tc = N.new("ShaderNodeTexCoord"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sep.inputs[0])
    uv = N.new("ShaderNodeCombineXYZ"); L.new(sep.outputs["X"], uv.inputs["X"]); L.new(sep.outputs["Z"], uv.inputs["Y"])
    im = N.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(png, check_existing=True); im.extension = "CLIP"
    im.interpolation = "Cubic"; L.new(uv.outputs[0], im.inputs["Vector"])
    ns = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Normal"], ns.inputs[0])
    mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = face_min; mr.inputs["From Max"].default_value = face_max
    L.new(ns.outputs["Y"], mr.inputs["Value"])
    fac = N.new("ShaderNodeMath"); fac.operation = "MULTIPLY"; L.new(im.outputs["Alpha"], fac.inputs[0]); L.new(mr.outputs[0], fac.inputs[1])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(fac.outputs[0], mx.inputs["Factor"])
    L.new(base_socket, mx.inputs["A"]); L.new(im.outputs["Color"], mx.inputs["B"])
    return mx.outputs["Result"], sep


def head_mat(face_png, skin=(1.0, 0.93, 0.86), strength=1.0):
    m, N, L = _mat("rc_head")
    c = N.new("ShaderNodeRGB"); c.outputs[0].default_value = (*skin, 1)
    col, _ = _front_image(N, L, c.outputs[0], face_png)
    _toon(N, L, col, edge=(0.90, 0.80, 0.74), side=(0.94, 0.88, 0.84), strength=strength)
    return m


def body_mat(name, coat_rgb, coat_png=None, stripes=None):
    """stripes = (white_rgb, ink_rgb, bands) for prison stripes all the way round"""
    m, N, L = _mat(name)
    if stripes:
        w, k, n = stripes
        tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
        mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = n; L.new(sp.outputs["Z"], mu.inputs[0])
        fr = N.new("ShaderNodeMath"); fr.operation = "FRACT"; L.new(mu.outputs[0], fr.inputs[0])
        rp = N.new("ShaderNodeValToRGB"); rp.color_ramp.interpolation = "CONSTANT"
        rp.color_ramp.elements[0].color = (*w, 1); rp.color_ramp.elements[1].position = 0.5; rp.color_ramp.elements[1].color = (*k, 1)
        L.new(fr.outputs[0], rp.inputs[0]); base = rp.outputs["Color"]
    else:
        c = N.new("ShaderNodeRGB"); c.outputs[0].default_value = (*coat_rgb, 1); base = c.outputs[0]
    if coat_png:
        base, _ = _front_image(N, L, base, coat_png, -0.05, -0.35)
    _toon(N, L, base, edge=(0.62, 0.58, 0.62), side=(0.74, 0.72, 0.76))
    return m


def hair_mat(rgb, streak_rgb=None):
    m, N, L = _mat("rc_hair")
    c = N.new("ShaderNodeRGB"); c.outputs[0].default_value = (*rgb, 1)
    base = c.outputs[0]
    if streak_rgb:      # light streak strokes following the cap (v coordinate of the hair grid, stored in UV)
        uvn = N.new("ShaderNodeUVMap"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(uvn.outputs[0], sp.inputs[0])
        st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 1.0
        # streaks: thin bands at v ~0.45 and ~0.62, only across the front half (u)
        def band(v0, w):
            a = N.new("ShaderNodeMath"); a.operation = "SUBTRACT"; a.inputs[1].default_value = v0; L.new(sp.outputs["Y"], a.inputs[0])
            b = N.new("ShaderNodeMath"); b.operation = "ABSOLUTE"; L.new(a.outputs[0], b.inputs[0])
            c_ = N.new("ShaderNodeMath"); c_.operation = "LESS_THAN"; c_.inputs[1].default_value = w; L.new(b.outputs[0], c_.inputs[0])
            return c_.outputs[0]
        b1, b2 = band(0.50, 0.018), band(0.66, 0.014)
        mx = N.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; L.new(b1, mx.inputs[0]); L.new(b2, mx.inputs[1])
        fu = N.new("ShaderNodeMapRange"); fu.inputs["From Min"].default_value = 0.18; fu.inputs["From Max"].default_value = 0.30
        L.new(sp.outputs["X"], fu.inputs["Value"])
        fu2 = N.new("ShaderNodeMapRange"); fu2.inputs["From Min"].default_value = 0.82; fu2.inputs["From Max"].default_value = 0.70
        L.new(sp.outputs["X"], fu2.inputs["Value"])
        k1 = N.new("ShaderNodeMath"); k1.operation = "MULTIPLY"; L.new(fu.outputs[0], k1.inputs[0]); L.new(fu2.outputs[0], k1.inputs[1])
        k2 = N.new("ShaderNodeMath"); k2.operation = "MULTIPLY"; L.new(mx.outputs[0], k2.inputs[0]); L.new(k1.outputs[0], k2.inputs[1])
        s = N.new("ShaderNodeRGB"); s.outputs[0].default_value = (*streak_rgb, 1)
        mixc = N.new("ShaderNodeMix"); mixc.data_type = "RGBA"; L.new(k2.outputs[0], mixc.inputs["Factor"])
        L.new(base, mixc.inputs["A"]); L.new(s.outputs[0], mixc.inputs["B"]); base = mixc.outputs["Result"]
    _toon(N, L, base, edge=(0.8, 0.8, 0.85), side=(0.85, 0.85, 0.9))
    return m


# ------------------------------------------------------------------ geometry helpers
def _link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o)
    return o


def _mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me); _link(o)
    o.data.materials.append(mat)
    return o


def ink(o, thick):
    """inverted-hull outline in plum; never casts shadows"""
    o.data.materials.append(ink_mat())
    md = o.modifiers.new("ink", "SOLIDIFY"); md.thickness = thick; md.offset = 1.0; md.use_flip_normals = True
    md.use_rim = False; md.material_offset = len(o.data.materials) - 1
    return o


def egg(name, w, h, d, mat, segs=64, rings=40):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        k = 1.0 - 0.20 * max(0.0, -z) ** 2         # measured: the lower outline narrows toward the chin
        v.co = Vector((x * w / 2 * k, y * d / 2 * k, z * h / 2))
    return _mesh_obj(name, bm, mat)


# body outline READ from the Ricks miner (r1 0:41, D:/ep14-render/ricks/miner_geometry.json): half-width (fraction of the
# body max half-width) at each height t, 0 = top .. 1 = bottom. Sloped shoulders, widest at 0.6-0.7, quick round bottom.
BODY_PROFILE = [(0.00, 0.0), (0.02, 0.30), (0.05, 0.60), (0.10, 0.71), (0.15, 0.77), (0.20, 0.83), (0.30, 0.88),
                (0.40, 0.925), (0.50, 0.965), (0.60, 1.0), (0.70, 1.0), (0.80, 0.96), (0.85, 0.90), (0.90, 0.82),
                (0.95, 0.62), (0.98, 0.38), (1.00, 0.0)]


def _prof(t):
    t = max(0.0, min(1.0, t))
    for (t0, w0), (t1, w1) in zip(BODY_PROFILE, BODY_PROFILE[1:]):
        if t <= t1:
            return w0 + (w1 - w0) * (t - t0) / ((t1 - t0) or 1)
    return 0.0


def bean(name, w, h, d, mat, segs=64, rings=64, **_):
    """body: the measured Ricks outline spun round (elliptic section w x d)"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        t = (1 - z) / 2                                   # sphere z +1 (top) -> t 0
        r = math.hypot(x, y)
        k = _prof(t) / r if r > 1e-6 else 0.0
        v.co = Vector((x * k * w / 2, y * k * d / 2, (0.5 - t) * h))
    return _mesh_obj(name, bm, mat)


def body_half_width(w, h, zn, **_):
    """zn -1 (bottom) .. +1 (top), as before"""
    return _prof((1 - zn) / 2) * w / 2


def hair_cap(name, hw, hh, hd, hairline, mat, n_az=256, n_s=28, lift=1.03):
    """hair as geometry: a cap following the skull from the crown down to hairline(az) (az 0 = face, +-pi = back),
    given as a normalised height -1..1. The boundary is exact, so a scalloped fringe or a smooth swoop is clean."""
    bm = bmesh.new(); uv_layer = bm.loops.layers.uv.new()
    crown = bm.verts.new((0, 0, hh / 2 * lift))
    rows = []
    for i in range(n_az):
        az = -math.pi + 2 * math.pi * i / n_az
        ze = max(-0.98, min(0.98, hairline(az)))
        te = math.acos(ze)
        col = []
        for j in range(1, n_s + 1):
            t = te * j / n_s
            x = math.sin(t) * math.sin(az); y = -math.sin(t) * math.cos(az); z = math.cos(t)
            col.append(bm.verts.new((x * hw / 2 * lift, y * hd / 2 * lift, z * hh / 2 * lift)))
        rows.append(col)
    for i in range(n_az):
        a, b = rows[i], rows[(i + 1) % n_az]
        u0, u1 = i / n_az, (i + 1) / n_az
        f = bm.faces.new((crown, a[0], b[0]))
        for lp, uv in zip(f.loops, ((u0, 0), (u0, 1 / n_s), (u1, 1 / n_s))):
            lp[uv_layer].uv = uv
        for j in range(n_s - 1):
            f = bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
            for lp, uv in zip(f.loops, ((u0, (j + 1) / n_s), (u0, (j + 2) / n_s), (u1, (j + 2) / n_s), (u1, (j + 1) / n_s))):
                lp[uv_layer].uv = uv
    bm.normal_update()
    return _mesh_obj(name, bm, mat)


def tube(name, pts, r, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu); _link(o); cu.materials.append(mat)
    return o


def set_tube(o, pts):
    for bp, p in zip(o.data.splines[0].bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"


def ball(name, r, loc, mat):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=r)
    o = _mesh_obj(name, bm, mat); o.location = loc
    return o


def _ik(a, b, l1, l2, bend):
    a, b, bend = Vector(a), Vector(b), Vector(bend).normalized()
    d = (b - a).length
    if d >= l1 + l2 - 1e-4:
        return a.lerp(b, l1 / (l1 + l2))
    x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); hgt = math.sqrt(max(0.0, l1 * l1 - x * x))
    ax = (b - a).normalized(); perp = (bend - ax * bend.dot(ax)).normalized()
    return a + ax * x + perp * hgt


# ------------------------------------------------------------------ hairlines (normalised head height of the edge)
def _front(az):
    return max(0.0, math.cos(az))


def hairline_scallop(fringe=0.40, side=-0.20, back=-0.55, n=7, depth=0.07):
    """the miner: a dark band whose front edge is a row of rounded scallops (r1 0:08)"""
    def f(az):
        w = ((1 + math.cos(az)) / 2) ** 1.5
        base = back + (fringe - back) * w if w > 0.33 else back + (side - back) * (w / 0.33)
        sc = depth * _front(az) ** 1.5 * (abs(math.sin(az * n * 1.0)) ** 0.7)   # rounded bumps hanging down
        return base - sc
    return f


def hairline_swoop(fringe=0.30, dip=0.12, side=-0.15, back=-0.55):
    """office man: one smooth arc across the forehead that dips in the middle (r3)"""
    def f(az):
        w = ((1 + math.cos(az)) / 2) ** 1.5
        base = back + (fringe - back) * w if w > 0.33 else back + (side - back) * (w / 0.33)
        return base - dip * _front(az) ** 6
    return f


def hairline_bowl(fringe=0.48, side=0.0, back=-0.50, n=9, depth=0.24):
    """a short bowl cut with a softly ragged fringe (the robber)"""
    def f(az):
        w = ((1 + math.cos(az)) / 2) ** 1.2
        base = back + (side - back) * min(1.0, w / 0.4) if w < 0.4 else side + (fringe - side) * (w - 0.4) / 0.6
        rag = depth * _front(az) ** 0.6 * (1 - abs(math.sin(az * n)) ** 0.5)  # pointed tufts hanging over the forehead (r1 0:08)
        return base - rag
    return f


# ------------------------------------------------------------------ poses: hand targets in BODY space (x right, -y front, z up)
def _hand_target(pose, sx, W, H, D, bz0):
    """returns (hand point, elbow bend direction). bz0 = body bottom z (body space). Hands that touch the body are put
    ON its surface using the same profile the body was built with."""
    zc = bz0 + H / 2
    def surf_side(zn):
        return sx * (body_half_width(W, H, zn) + 0.018)
    def surf_front(xr, zn):
        hw = body_half_width(W, H, zn); hd = hw * D / W
        x = sx * xr * hw
        y = -hd * math.sqrt(max(0.0, 1 - (x / hw) ** 2)) - 0.02
        return x, y
    if pose == "down":                 # hangs close along the body side (Ricks), slight bend backwards
        return Vector((sx * (body_half_width(W, H, -0.45) + 0.075), -0.01, zc - H * 0.33)), Vector((sx * 0.6, 1.0, 0))
    if pose == "hip":                  # hand resting on the body edge at the waist, elbow out wide (r2 0:16)
        return Vector((surf_side(-0.35), -0.04, zc - H * 0.17)), Vector((sx * 1.0, 0.1, -0.35))
    if pose == "chest":                # hand on the chest surface
        x, y = surf_front(0.35, 0.25); return Vector((x, y, zc + H * 0.12)), Vector((sx * 0.8, 0.2, -0.6))
    if pose == "belly":                # both hands meet on the belly (r1 0:41)
        x, y = surf_front(0.12, -0.35); return Vector((x, y, zc - H * 0.18)), Vector((sx * 0.9, 0.0, -0.5))
    if pose == "up":
        return Vector((sx * W * 0.62, -0.05, zc + H * 0.95)), Vector((sx, 0.2, -0.2))
    if pose == "wave":
        return Vector((sx * W * 0.78, -0.08, zc + H * 0.62)), Vector((sx, 0.0, -0.6))
    if pose == "point":
        return Vector((sx * W * 1.15, -0.12, zc + H * 0.20)), Vector((0, 0.3, -1))
    if pose == "chin":
        return Vector((sx * 0.07, -W * 0.48, zc + H * 0.62)), Vector((sx, 0.2, -1))
    return _hand_target("down", sx, W, H, D, bz0)


LEGS = {"stand": dict(R=(0.097, -0.02), kR=(0.15, -1.0, 0.0)), "wide": dict(R=(0.14, -0.02), kR=(0.4, -1.0, 0.0)),
        "cross": dict(R=(-0.03, -0.04), L=(0.05, 0.0), kR=(0.3, -1.0, 0.0))}


# ------------------------------------------------------------------ build
def build(name, spec, face_png, loc=(0, 0, 0), rot=0.0, armL="hip", armR="chest", legs="stand"):
    """spec keys: head_w, head_h, body_w, body_h, leg (x body_h), limb, coat, coat_png, stripes, hair (fn) , hair_rgb,
    streak_rgb, skin, ink (outline thickness, fraction of head width)"""
    W = spec.get("head_w", 0.46); HH = spec.get("head_h", W * 0.98)
    BW = spec.get("body_w", W * 0.93); BH = spec.get("body_h", W * 0.98); BD = BW * 0.80
    LEG = W * spec.get("leg", 1.21); limb = spec.get("limb", W * 0.058)
    ink_t = W * spec.get("ink", 0.056)                    # measured: renders as 0.044 of head width, like Ricks
    root = bpy.data.objects.new(name, None); _link(root); root["hh_char"] = 1
    parts = []
    def add(o, parent):
        o.parent = parent; o["hh_char"] = 1; parts.append(o); return o
    hips = bpy.data.objects.new(name + "_hips", None); _link(hips); add(hips, root); hips.location = (0, 0, LEG)
    # body (bottom at hips)
    body = bean(name + "_body", BW, BH, BD, body_mat(name + "_coat", spec.get("coat", (0.3, 0.5, 0.5)), spec.get("coat_png"), spec.get("stripes")))
    add(body, hips); body.location = (0, 0, BH / 2); ink(body, ink_t)
    # head: overlaps the body top (no neck)
    H = bpy.data.objects.new(name + "_head", None); _link(H); add(H, hips)
    H.location = (0, -BD * 0.18, BH + W * 0.30)           # measured: body top 0.30 below the head centre; head sits in FRONT of
                                                          # the body so its full outline (the chin line) is drawn over it
    skull = egg(name + "_skull", W, HH, W * 0.94, head_mat(face_png, spec.get("skin", (1.0, 0.93, 0.86))))
    add(skull, H); ink(skull, ink_t)
    if spec.get("hair"):
        hc = hair_cap(name + "_hair", W, HH, W * 0.94, spec["hair"], hair_mat(spec.get("hair_rgb", (0.02, 0.016, 0.02)), spec.get("streak_rgb")))
        add(hc, H); ink(hc, ink_t * 0.45)
    # limbs
    lm = flat_mat("rc_limb", (0.035, 0.02, 0.03), edge=(1, 1, 1), side=(1, 1, 1))
    rig = dict(root=root, hips=hips, H=H, skull=skull, W=W, BW=BW, BH=BH, BD=BD, LEG=LEG, arms={}, legs={})
    for key, sx in (("R", 1), ("L", -1)):
        sh = Vector((sx * (body_half_width(BW, BH, 0.42) - 0.01), -0.01, BH * 0.71))      # side of the body, upper third
        a = tube(f"{name}_arm{key}", [sh, sh, sh], limb * 0.95, lm); add(a, hips)
        hb = ball(f"{name}_hand{key}", limb * 2.3 / 2 * 1.0 + 0.004, (0, 0, 0), lm); add(hb, hips)
        rig["arms"][key] = (a, hb, sx, sh)
        hp = Vector((sx * W * 0.135, 0, 0.02))
        lg = tube(f"{name}_leg{key}", [hp, hp, hp], limb, lm); add(lg, root)
        rig["legs"][key] = (lg, sx)
        rig.setdefault("feet", {})[key] = add(tube(f"{name}_foot{key}", [hp, hp, hp], limb, lm), root)
    pose(rig, armL=armL, armR=armR, legs=legs)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(rot))
    for p in parts:
        if p.parent == H:
            p.visible_shadow = False
    return root, rig


def pose(rig, armL="hip", armR="chest", legs="stand"):
    BW, BH, BD, LEG = rig["BW"], rig["BH"], rig["BD"], rig["LEG"]
    la = BH * 0.42                                                    # upper/lower arm length
    for key, pz in (("R", armR), ("L", armL)):
        a, hb, sx, sh = rig["arms"][key]
        tgt, bend = _hand_target(pz, sx, BW, BH, BD, 0.0)
        el = _ik(sh, tgt, la, la, bend)
        set_tube(a, [sh, el, tgt]); hb.location = tgt
    spec = LEGS.get(legs, LEGS["stand"])
    seg = (LEG + 0.02) * 0.515
    for key, sx in (("R", 1), ("L", -1)):
        lg, _ = rig["legs"][key]
        fx, fy = spec.get(key, (sx * spec["R"][0], spec["R"][1])) if key == "L" else spec["R"]
        hip = Vector((sx * rig['W'] * 0.135, 0, LEG + 0.03)); ankle = Vector((fx if key == "L" else fx, fy, 0.035))
        kb = Vector(spec.get("k" + key, (sx * spec["kR"][0], spec["kR"][1], spec["kR"][2])))
        knee = _ik(hip, ankle, seg, seg, kb)
        set_tube(lg, [hip, knee, ankle])                                 # nearly straight noodle, small knee bend
        ft = rig["feet"][key]
        set_tube(ft, [ankle, ankle + Vector((sx * 0.02, -0.05, -0.012)), ankle + Vector((sx * 0.035, -0.095, -0.014))])
