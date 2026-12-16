"""True-Ricks 360° 3D Character, Hat, Prop & Animation Rig Builder (.agents/skills/ricks-character-generator/scripts/ricks_builder.py).

Reverse-engineered directly from full-HD frames of Rick's videos (including 0° front, 42° 3/4, 90° side, and 180° back):
  1. HEAD: Plump cheek-wide 3D pillow-oval (D = 0.88 * W — stays full & round at 90° side profile!),
     explicit seam-safe UV360 layer carrying seamless 360° hair (ZERO temple bald gap!) + keyframable multi-expression
     front face shader (FaceIndex node with CONSTANT keyframes -> 100% .blend-safe!).
  2. BODY: Sleek tapered 3D capsule bean (BW = 0.62..0.80 * W, BH = 0.96..1.14 * W, BD = 0.84 * BW — plump in 90° profile!),
     explicit seam-safe UV360 layer carrying full 360° costumes (belts, suspenders, stoles, hems, stripes & fabric grain!).
  3. SEATING: Zero neck — head sits naturally centered over shoulders (y = -BD * 0.08, z = BH + HH * 0.34), overlapping top ~14% of bean.
  4. LIMBS & FEET: Sleek plum wire-noodles (r = 0.036 * W), compact Rick's ball hands (1.72 * r), crisp straighter legs
     (seg = LEG * 0.502 — zero bowed C-curve knees!) flowing continuously into bent L-stroke feet (+ optional chunky seated shoes).
  5. RIGGING: Live RicksActor controller with Hook-rigged arms/legs/hands/props + native keyframable set_face(), blink(),
     set_pose(), walk_cycle(), bounce_beat(), and attach_prop() — 100% saved in .blend with zero render-time callbacks!
  6. OUTLINES & COLOR: Uniform shadow-free plum ink #2D1E28 (0.025, 0.013, 0.020), warm peach-ivory ShaderToRGB heads,
     designed for Blender Standard view transform (look="None", exposure=-0.15).
"""
from __future__ import annotations
import math
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

PLUM_INK = (0.025, 0.013, 0.020)       # Exact Rick's plum #2D1E28 (NEVER pure black!)
WARM_WHITE = (1.0, 0.962, 0.915)       # Luminous warm-ivory Ricks head base
_M_CACHE: dict = {}

# Sleek tapered bean profile (t=0 top .. t=1 bottom): sloped shoulders, gentle pear curve, flat-rounded U bottom
BODY_PROFILE = [
    (0.00, 0.00), (0.03, 0.34), (0.08, 0.62), (0.15, 0.76), (0.24, 0.85),
    (0.36, 0.92), (0.50, 0.97), (0.64, 1.00), (0.76, 0.98), (0.85, 0.91),
    (0.92, 0.77), (0.96, 0.54), (0.99, 0.26), (1.00, 0.00),
]


def clear_cache():
    _M_CACHE.clear()


def configure_ricks_color_management(sc=None, exposure: float = -0.15):
    """Apply mandatory Rick's color management: Standard view transform keeps white heads luminous & costumes saturated."""
    sc = sc or bpy.context.scene
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = exposure
    sc.render.use_freestyle = False
    return sc


def _prof(t: float) -> float:
    t = max(0.0, min(1.0, t))
    for (t0, w0), (t1, w1) in zip(BODY_PROFILE, BODY_PROFILE[1:]):
        if t <= t1:
            return w0 + (w1 - w0) * (t - t0) / ((t1 - t0) or 1.0)
    return 0.0


def body_hw(bw: float, zn: float) -> float:
    return _prof((1.0 - zn) * 0.5) * bw * 0.5


def _link(o):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    return o


def _mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    _link(o)
    o.data.materials.append(mat)
    return o


def _assign_uv360(bm, orig_coords: dict[int, Vector]):
    """Write a seam-safe 360° cylindrical/spherical UV layer 'UV360' onto bmesh faces.
    u=0.50 -> front (-Y), u=0.25 -> viewer left (-X), u=0.75 -> viewer right (+X), u=0.00/1.00 -> back (+Y).
    v=0.00 -> bottom (z=-1), v=1.00 -> top (z=+1).
    """
    uv_layer = bm.loops.layers.uv.get("UV360") or bm.loops.layers.uv.new("UV360")
    for f in bm.faces:
        raw = []
        non_pole_us = []
        for lp in f.loops:
            c = orig_coords[lp.vert.index]
            r_xy = math.hypot(c.x, c.y)
            v = max(0.0, min(1.0, (c.z + 1.0) * 0.5))
            if r_xy < 1e-4:
                raw.append((None, v))
            else:
                u = 0.5 + math.atan2(c.x, -c.y) / math.tau
                raw.append((u, v))
                non_pole_us.append(u)
        # Resolve back seam (+Y wrap) across face
        if non_pole_us and (max(non_pole_us) - min(non_pole_us) > 0.5):
            non_pole_us = [u + 1.0 if u < 0.5 else u for u in non_pole_us]
            fixed = []
            for u, v in raw:
                if u is None:
                    fixed.append((sum(non_pole_us) / len(non_pole_us), v))
                else:
                    fixed.append((u + 1.0 if u < 0.5 else u, v))
        else:
            avg_u = (sum(non_pole_us) / len(non_pole_us)) if non_pole_us else 0.5
            fixed = [(avg_u if u is None else u, v) for u, v in raw]
        for lp, (u, v) in zip(f.loops, fixed):
            lp[uv_layer].uv = (u, v)


# ------------------------------------------------------------------ 1. Ricks Toon & Plum-Ink Shaders
def _new_mat(name: str):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    return m, nt.nodes, nt.links


def ink_mat():
    if "ricks_plum_ink" in _M_CACHE:
        try:
            _ = _M_CACHE["ricks_plum_ink"].name
            return _M_CACHE["ricks_plum_ink"]
        except ReferenceError:
            del _M_CACHE["ricks_plum_ink"]
    m, N, L = _new_mat("ricks_plum_ink")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*PLUM_INK, 1.0)
    lp = N.new("ShaderNodeLightPath"); tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Shadow Ray"], mx.inputs[0])
    L.new(em.outputs[0], mx.inputs[1])
    L.new(tr.outputs[0], mx.inputs[2])
    out = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], out.inputs["Surface"])
    m.use_backface_culling = True
    m.use_transparent_shadow = True
    _M_CACHE["ricks_plum_ink"] = m
    return m


def add_ink(obj, thick: float):
    obj.data.materials.append(ink_mat())
    md = obj.modifiers.new("ricks_ink", "SOLIDIFY")
    md.thickness = thick
    md.offset = 1.0
    md.use_flip_normals = True
    md.use_rim = False
    md.material_offset = len(obj.data.materials) - 1
    return obj


def _ricks_toon_out(N, L, col_sock, tint=0.38, rim_rgb=(0.86, 0.78, 0.80), side_rgb=(0.91, 0.85, 0.86), shadow_lo=0.78):
    """Scene-lit warm Ricks volume shader: real scene lamps tint & shade softly with warm peach-cream shadow floor."""
    dif = N.new("ShaderNodeBsdfDiffuse"); dif.inputs["Color"].default_value = (1, 1, 1, 1)
    s2r = N.new("ShaderNodeShaderToRGB"); L.new(dif.outputs[0], s2r.inputs[0])
    bw = N.new("ShaderNodeRGBToBW"); L.new(s2r.outputs["Color"], bw.inputs[0])

    sp = N.new("ShaderNodeSeparateColor"); L.new(s2r.outputs["Color"], sp.inputs[0])
    m01 = N.new("ShaderNodeMath"); m01.operation = "MAXIMUM"; L.new(sp.outputs[0], m01.inputs[0]); L.new(sp.outputs[1], m01.inputs[1])
    m02 = N.new("ShaderNodeMath"); m02.operation = "MAXIMUM"; L.new(m01.outputs[0], m02.inputs[0]); L.new(sp.outputs[2], m02.inputs[1])
    mxv = N.new("ShaderNodeMath"); mxv.operation = "MAXIMUM"; mxv.inputs[1].default_value = 0.05; L.new(m02.outputs[0], mxv.inputs[0])
    cmb = N.new("ShaderNodeCombineXYZ")
    for k in range(3):
        L.new(mxv.outputs[0], cmb.inputs[k])
    div = N.new("ShaderNodeVectorMath"); div.operation = "DIVIDE"; L.new(s2r.outputs["Color"], div.inputs[0]); L.new(cmb.outputs[0], div.inputs[1])
    mn = N.new("ShaderNodeVectorMath"); mn.operation = "MINIMUM"; mn.inputs[1].default_value = (1.0, 1.0, 1.0); L.new(div.outputs[0], mn.inputs[0])

    mt = N.new("ShaderNodeMix"); mt.data_type = "RGBA"; mt.inputs["Factor"].default_value = tint; mt.inputs["A"].default_value = (1, 1, 1, 1)
    L.new(mn.outputs[0], mt.inputs["B"])

    rp = N.new("ShaderNodeValToRGB"); rp.color_ramp.interpolation = "EASE"
    rp.color_ramp.elements[0].position = 0.04
    rp.color_ramp.elements[0].color = (min(1.0, shadow_lo * 1.02), shadow_lo * 0.99, shadow_lo * 0.95, 1.0)
    rp.color_ramp.elements[1].position = 0.40
    rp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    L.new(bw.outputs[0], rp.inputs[0])

    m_t = N.new("ShaderNodeMix"); m_t.data_type = "RGBA"; m_t.blend_type = "MULTIPLY"; m_t.inputs["Factor"].default_value = 1.0
    L.new(col_sock, m_t.inputs["A"]); L.new(mt.outputs["Result"], m_t.inputs["B"])
    m_l = N.new("ShaderNodeMix"); m_l.data_type = "RGBA"; m_l.blend_type = "MULTIPLY"; m_l.inputs["Factor"].default_value = 1.0
    L.new(m_t.outputs["Result"], m_l.inputs["A"]); L.new(rp.outputs["Color"], m_l.inputs["B"])

    tc = N.new("ShaderNodeTexCoord"); nsp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Normal"], nsp.inputs[0])
    mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; mr.inputs["From Min"].default_value = -0.15; mr.inputs["From Max"].default_value = 0.95
    L.new(nsp.outputs["X"], mr.inputs["Value"])
    m_s = N.new("ShaderNodeMix"); m_s.data_type = "RGBA"; m_s.blend_type = "MULTIPLY"
    L.new(mr.outputs["Result"], m_s.inputs["Factor"]); L.new(m_l.outputs["Result"], m_s.inputs["A"]); m_s.inputs["B"].default_value = (*side_rgb, 1.0)

    lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.36
    pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 1.8; L.new(lw.outputs["Facing"], pw.inputs[0])
    m_r = N.new("ShaderNodeMix"); m_r.data_type = "RGBA"; m_r.blend_type = "MULTIPLY"
    L.new(pw.outputs[0], m_r.inputs["Factor"]); L.new(m_s.outputs["Result"], m_r.inputs["A"]); m_r.inputs["B"].default_value = (*rim_rgb, 1.0)

    em = N.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.0
    L.new(m_r.outputs["Result"], em.inputs["Color"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(em.outputs[0], out.inputs["Surface"])


def toon_mat(name, rgb, tint=0.38, rim=(0.78, 0.74, 0.78), side=(0.88, 0.85, 0.88), shadow_lo=0.78):
    key = ("rt", name, tuple(rgb), tint)
    if key in _M_CACHE:
        try:
            _ = _M_CACHE[key].name
            return _M_CACHE[key]
        except ReferenceError:
            del _M_CACHE[key]
    m, N, L = _new_mat(name)
    c = N.new("ShaderNodeRGB"); c.outputs[0].default_value = (*rgb, 1.0)
    _ricks_toon_out(N, L, c.outputs[0], tint=tint, rim_rgb=rim, side_rgb=side, shadow_lo=shadow_lo)
    _M_CACHE[key] = m
    return m


def _uv360_tex(N, L, png_path: Path):
    uv = N.new("ShaderNodeUVMap"); uv.uv_map = "UV360"
    im = N.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(str(png_path), check_existing=True)
    im.extension = "REPEAT"
    im.interpolation = "Cubic"
    L.new(uv.outputs["UV"], im.inputs["Vector"])
    return im


def head_mat_360(inst: str, hair360_png: Path, face_paths: dict[str, Path], initial_face: str):
    """Warm-ivory Ricks head with seamless 360° UV hair + native keyframable multi-expression FaceIndex shader!"""
    m, N, L = _new_mat(f"rhead360_{inst}")
    c_skin = N.new("ShaderNodeRGB"); c_skin.outputs[0].default_value = (*WARM_WHITE, 1.0)
    base = c_skin.outputs[0]

    # Layer 1: Seamless 360° Hair + Plum Hairline + Back Highlights (ZERO temple gap at any angle!)
    if hair360_png.exists():
        him = _uv360_tex(N, L, hair360_png)
        mxh = N.new("ShaderNodeMix"); mxh.data_type = "RGBA"
        L.new(him.outputs["Alpha"], mxh.inputs["Factor"])
        L.new(base, mxh.inputs["A"]); L.new(him.outputs["Color"], mxh.inputs["B"])
        base = mxh.outputs["Result"]

    # Layer 2: Front-projected expression switcher driven by keyframable Value node 'FaceIndex'
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sep.inputs[0])
    fuv = N.new("ShaderNodeCombineXYZ"); L.new(sep.outputs["X"], fuv.inputs["X"]); L.new(sep.outputs["Z"], fuv.inputs["Y"])
    ns = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Normal"], ns.inputs[0])
    fmask = N.new("ShaderNodeMapRange"); fmask.inputs["From Min"].default_value = -0.06; fmask.inputs["From Max"].default_value = -0.32
    L.new(ns.outputs["Y"], fmask.inputs["Value"])

    face_names = list(face_paths.keys())
    init_idx = face_names.index(initial_face) if initial_face in face_names else 0
    idx_node = N.new("ShaderNodeValue"); idx_node.name = "FaceIndex"; idx_node.label = "FaceIndex"
    idx_node.outputs[0].default_value = float(init_idx)

    cur = base
    for i, fname in enumerate(face_names):
        fim = N.new("ShaderNodeTexImage")
        fim.image = bpy.data.images.load(str(face_paths[fname]), check_existing=True)
        fim.extension = "CLIP"; fim.interpolation = "Cubic"
        L.new(fuv.outputs[0], fim.inputs["Vector"])

        # Active only when FaceIndex == i
        cmp_n = N.new("ShaderNodeMath"); cmp_n.operation = "COMPARE"
        cmp_n.inputs[1].default_value = float(i); cmp_n.inputs[2].default_value = 0.45
        L.new(idx_node.outputs[0], cmp_n.inputs[0])

        af = N.new("ShaderNodeMath"); af.operation = "MULTIPLY"
        L.new(fim.outputs["Alpha"], af.inputs[0]); L.new(fmask.outputs[0], af.inputs[1])
        af2 = N.new("ShaderNodeMath"); af2.operation = "MULTIPLY"
        L.new(af.outputs[0], af2.inputs[0]); L.new(cmp_n.outputs[0], af2.inputs[1])

        mxf = N.new("ShaderNodeMix"); mxf.data_type = "RGBA"
        L.new(af2.outputs[0], mxf.inputs["Factor"]); L.new(cur, mxf.inputs["A"]); L.new(fim.outputs["Color"], mxf.inputs["B"])
        cur = mxf.outputs["Result"]

    _ricks_toon_out(N, L, cur, tint=0.46, rim_rgb=(0.94, 0.85, 0.79), side_rgb=(0.97, 0.91, 0.87), shadow_lo=0.87)
    return m, face_names, idx_node


def body_mat_360(role: str, coat360_png: Path):
    """Full 360° wrapped costume shader (belts, suspenders, stoles, hems, stripes & fabric weave on ALL sides!)."""
    key = ("rbody360", role, str(coat360_png))
    if key in _M_CACHE:
        try:
            _ = _M_CACHE[key].name
            return _M_CACHE[key]
        except ReferenceError:
            del _M_CACHE[key]
    m, N, L = _new_mat(f"rbody360_{role}")
    im = _uv360_tex(N, L, coat360_png)
    _ricks_toon_out(N, L, im.outputs["Color"], tint=0.40, rim_rgb=(0.74, 0.70, 0.74), side_rgb=(0.84, 0.82, 0.86), shadow_lo=0.78)
    _M_CACHE[key] = m
    return m


def striped_cap_mat(name, col_a, col_b, count=14.0):
    m, N, L = _new_mat(name)
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    cx = N.new("ShaderNodeMath"); cx.operation = "SUBTRACT"; cx.inputs[1].default_value = 0.5; L.new(sp.outputs["X"], cx.inputs[0])
    cy = N.new("ShaderNodeMath"); cy.operation = "SUBTRACT"; cy.inputs[1].default_value = 0.5; L.new(sp.outputs["Y"], cy.inputs[0])
    at = N.new("ShaderNodeMath"); at.operation = "ARCTAN2"; L.new(cy.outputs[0], at.inputs[0]); L.new(cx.outputs[0], at.inputs[1])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = count / math.tau; L.new(at.outputs[0], mul.inputs[0])
    fr = N.new("ShaderNodeMath"); fr.operation = "FRACT"; L.new(mul.outputs[0], fr.inputs[0])
    rp = N.new("ShaderNodeValToRGB"); rp.color_ramp.interpolation = "CONSTANT"
    rp.color_ramp.elements[0].color = (*col_a, 1.0)
    rp.color_ramp.elements[1].position = 0.52; rp.color_ramp.elements[1].color = (*col_b, 1.0)
    L.new(fr.outputs[0], rp.inputs[0])
    _ricks_toon_out(N, L, rp.outputs["Color"], tint=0.35, rim_rgb=(0.74, 0.70, 0.74), side_rgb=(0.84, 0.82, 0.86))
    return m


# ------------------------------------------------------------------ 2. True-Ricks 3D Geometry Primitives (Plump 360°!)
def _ricks_head_mesh(name, W, H, D, mat):
    """Cheek-wide, plump 3D pillow-oval with explicit seam-safe UV360 layer (D = 0.88 * W -> plump in 90° profile!)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1.0)
    bm.verts.ensure_lookup_table()
    orig = {v.index: v.co.copy() for v in bm.verts}
    for v in bm.verts:
        x, y, z = v.co
        cheek = 1.0 + 0.045 * math.exp(-((z - 0.16) / 0.36) ** 2)
        chin = 1.0 - 0.145 * (max(0.0, -z) ** 1.65)
        k = cheek * chin
        v.co = Vector((x * W * 0.5 * k, y * D * 0.5 * k, z * H * 0.5))
    _assign_uv360(bm, orig)
    return _mesh_obj(name, bm, mat)


def _ricks_bean_mesh(name, BW, BH, BD, mat):
    """Sleek tapered 3D capsule bean with explicit seam-safe UV360 layer (BD = 0.84 * BW -> full rounded side profile!)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=44, radius=1.0)
    bm.verts.ensure_lookup_table()
    orig = {v.index: v.co.copy() for v in bm.verts}
    for v in bm.verts:
        x, y, z = v.co
        t = (1.0 - z) * 0.5
        r = math.hypot(x, y)
        k = (_prof(t) / r) if r > 1e-6 else 0.0
        v.co = Vector((x * k * BW * 0.5, y * k * BD * 0.5, (0.5 - t) * BH))
    _assign_uv360(bm, orig)
    return _mesh_obj(name, bm, mat)


def _sph(name, r, loc, scale, mat, seg=32, ring=20):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    o = _mesh_obj(name, bm, mat)
    o.location = loc
    return o


def _cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=36, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bv = o.modifiers.new("bev", "BEVEL"); bv.width = min(0.006, d * 0.25); bv.segments = 2
    bpy.ops.object.shade_smooth(); o.data.materials.append(mat)
    return o


def _tube(name, pts, r, mat, handle_types=None):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
    for i, (bp, p) in enumerate(zip(sp.bezier_points, pts)):
        bp.co = p
        ht = handle_types[i] if handle_types else "AUTO"
        bp.handle_left_type = bp.handle_right_type = ht
    o = bpy.data.objects.new(name, cu); _link(o); cu.materials.append(mat)
    return o


def _hook_curve_point(curve_obj, pt_idx: int, target_empty, name: str):
    """Attach a Blender HOOK modifier binding bezier control point pt_idx (and its handles) to target_empty."""
    bpy.context.view_layer.update()
    md = curve_obj.modifiers.new(name, "HOOK")
    md.object = target_empty
    md.matrix_inverse = target_empty.matrix_world.inverted() @ curve_obj.matrix_world
    # Bezier spline point i occupies vertex indices [3*i, 3*i+1, 3*i+2] (left handle, point, right handle)
    md.vertex_indices_set([3 * pt_idx, 3 * pt_idx + 1, 3 * pt_idx + 2])
    return md


def _ik(a, b, l1, l2, bend):
    a, b, bend = Vector(a), Vector(b), Vector(bend).normalized()
    d = (b - a).length
    if d >= l1 + l2 - 1e-4:
        return a.lerp(b, l1 / (l1 + l2))
    x = (l1 * l1 - l2 * l2 + d * d) / (2.0 * d)
    h = math.sqrt(max(0.0, l1 * l1 - x * x))
    ax = (b - a).normalized()
    perp = bend - ax * bend.dot(ax)
    perp = perp.normalized() if perp.length > 1e-6 else Vector((0, -1, 0))
    return a + ax * x + perp * h


# ------------------------------------------------------------------ 3. 10 Sculpted 360°-Snug Ricks Hats
def _build_hat(inst, H, spec, W, HH, D, ink_t):
    hat = spec.get("hat", "none")
    if hat == "none":
        return
    R = W * 0.5
    RD = D * 0.5
    dy = D / W  # ~0.88: ensures EVERY hat wraps the plump 360° skull cleanly from front, side AND back!
    hc = toon_mat(f"hat_{inst}", spec.get("hat_col", (0.1, 0.1, 0.12)))
    band_m = toon_mat(f"band_{inst}", spec.get("band", (0.04, 0.04, 0.05)))
    gold_m = toon_mat("ricks_gold", (0.94, 0.72, 0.16), tint=0.25, rim=(0.75, 0.58, 0.25))
    peak_m = toon_mat("ricks_peak", (0.03, 0.025, 0.035), tint=0.20)

    def add(o, k=0.85):
        o.parent = H; o.visible_shadow = False; o["hh_char"] = 1
        if k > 0 and o.type == "MESH":
            add_ink(o, ink_t * k)
        return o

    if hat == "wig":
        # Judge's 360° powdered white wig: top dome + rear back-cap (zero bald back!) + 2x3 side curls
        add(_sph(f"{inst}_wigtop", 1.0, (0, RD * 0.10, HH * 0.30), (R * 1.12, RD * 1.12, HH * 0.34), hc), 0.90)
        add(_sph(f"{inst}_wigback", 1.0, (0, RD * 0.42, HH * 0.04), (R * 0.96, RD * 0.68, HH * 0.42), hc), 0.85)
        for sx in (-1, 1):
            for k in range(3):
                add(_sph(f"{inst}_curl_{sx}_{k}", R * 0.28, (sx * R * 1.00, RD * 0.12, HH * (0.14 - k * 0.19)), (0.92, 1.02, 0.78), hc), 0.72)

    elif hat in ("peaked", "police_cap"):
        bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=R * 0.98, radius2=R * 1.20, depth=0.092, location=(0, 0.01, HH * 0.37))
        cr = bpy.context.active_object; cr.name = f"{inst}_crown"; cr.scale = (1.02, dy * 1.04, 1.0)
        bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); cr.data.materials.append(hc)
        add(cr, 0.90)
        add(_sph(f"{inst}_ctop", 1.0, (0, 0.01, HH * 0.37 + 0.046), (R * 1.20, RD * 1.22, 0.028), hc), 0.85)
        add(_cyl(f"{inst}_cband", R * 0.98, 0.042, (0, 0.0, HH * 0.28), band_m, scale=(1.01, dy * 1.02, 1.0)), 0.65)
        add(_cyl(f"{inst}_cpeak", R * 0.80, 0.018, (0, -RD * 0.94, HH * 0.24), peak_m, rot=(math.radians(-14), 0, 0), scale=(1.0, 0.56, 1.0)), 0.72)
        emblem = gold_m if hat == "peaked" else toon_mat("ricks_silv", (0.82, 0.86, 0.92), tint=0.25)
        add(_cyl(f"{inst}_cbadge", 0.036, 0.012, (0, -RD * 1.05, HH * 0.40), emblem, rot=(math.radians(82), 0, 0), verts=14), 0.50)

    elif hat == "ranger":
        add(_sph(f"{inst}_rcrown", 1.0, (0, 0.0, HH * 0.36), (R * 0.99, RD * 1.02, HH * 0.29), hc), 0.90)
        add(_cyl(f"{inst}_rbrim", R * 1.48, 0.022, (0, 0.0, HH * 0.27), hc, scale=(1.0, dy * 1.02, 1.0)), 0.90)
        add(_cyl(f"{inst}_rband", R * 0.98, 0.040, (0, 0.0, HH * 0.31), band_m, scale=(1.01, dy * 1.03, 1.0)), 0.60)
        add(_cyl(f"{inst}_rpin", 0.040, 0.014, (0, -RD * 1.02, HH * 0.41), gold_m, rot=(math.radians(80), 0, 0), verts=18), 0.55)

    elif hat == "bowler":
        add(_sph(f"{inst}_bcrown", 1.0, (0, 0.0, HH * 0.36), (R * 0.99, RD * 1.02, HH * 0.35), hc), 0.92)
        add(_cyl(f"{inst}_bbrim", R * 1.34, 0.020, (0, 0.0, HH * 0.27), hc, scale=(1.0, dy * 1.02, 1.0)), 0.90)
        add(_cyl(f"{inst}_bband", R * 0.97, 0.042, (0, 0.0, HH * 0.32), band_m, scale=(1.01, dy * 1.02, 1.0)), 0.55)
        hi_m = toon_mat("bowler_gleam", (0.72, 0.72, 0.76), tint=0.1, rim=(1, 1, 1), side=(1, 1, 1))
        add(_sph(f"{inst}_bgleam", 1.0, (-R * 0.28, -RD * 0.76, HH * 0.51), (R * 0.34, 0.018, 0.028), hi_m), 0.0)

    elif hat == "newsboy":
        sm = striped_cap_mat(f"nb_{inst}", spec["hat_col"], spec.get("stripe", (0.66, 0.54, 0.34)), count=14.0)
        add(_sph(f"{inst}_ncrown", 1.0, (0, 0.01, HH * 0.38), (R * 1.15, RD * 1.16, HH * 0.25), sm), 0.92)
        add(_cyl(f"{inst}_nband", R * 0.99, 0.042, (0, 0.0, HH * 0.28), hc, scale=(1.01, dy * 1.02, 1.0)), 0.65)
        add(_cyl(f"{inst}_npeak", R * 0.78, 0.018, (0, -RD * 0.96, HH * 0.24), hc, rot=(math.radians(-10), 0, 0), scale=(1.0, 0.55, 1.0)), 0.72)
        add(_sph(f"{inst}_nbtn", 0.024, (0, 0.01, HH * 0.63), (1.0, 1.0, 0.6), hc), 0.55)

    elif hat == "top_hat":
        # Classic Rick's Rich Guy tall top hat!
        add(_cyl(f"{inst}_tbrim", R * 1.38, 0.020, (0, 0.0, HH * 0.28), hc, scale=(1.0, dy * 1.02, 1.0)), 0.90)
        add(_cyl(f"{inst}_tcrown", R * 0.94, HH * 0.68, (0, 0.0, HH * 0.60), hc, scale=(1.0, dy * 1.02, 1.0)), 0.92)
        add(_cyl(f"{inst}_tband", R * 0.96, 0.060, (0, 0.0, HH * 0.34), band_m, scale=(1.0, dy * 1.02, 1.0)), 0.55)

    elif hat == "beanie":
        # Classic Rick's Miner ribbed knit beanie!
        add(_sph(f"{inst}_bdome", 1.0, (0, 0.0, HH * 0.34), (R * 1.03, RD * 1.04, HH * 0.32), hc), 0.90)
        add(_cyl(f"{inst}_bcuff", R * 1.04, 0.056, (0, 0.0, HH * 0.29), band_m, scale=(1.0, dy * 1.02, 1.0)), 0.78)

    elif hat == "bun":
        add(_sph(f"{inst}_bun", R * 0.38, (0, RD * 0.88, HH * 0.42), (1.0, 0.94, 0.94), hc), 0.82)


# ------------------------------------------------------------------ 4. 15 Boldly Outlined 3D Ricks Props
def make_ricks_prop(kind: str, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    root = bpy.data.objects.new(f"rprop_{kind}", None)
    _link(root)
    root.location = loc; root.rotation_euler = rot; root.scale = (scale, scale, scale)

    wood = toon_mat("rp_wood", (0.36, 0.16, 0.06))
    wood_lt = toon_mat("rp_wood_lt", (0.62, 0.42, 0.20))
    gold = toon_mat("rp_gold", (0.98, 0.74, 0.16), tint=0.2, rim=(0.76, 0.54, 0.18))
    iron = toon_mat("rp_iron", (0.14, 0.15, 0.18))
    steel = toon_mat("rp_steel", (0.68, 0.72, 0.78), tint=0.2)
    burlap = toon_mat("rp_burlap", (0.64, 0.50, 0.30))
    cream = toon_mat("rp_cream", (0.95, 0.92, 0.85), tint=0.2)
    ink_t = 0.0085

    def add(o, k=1.0):
        o.parent = root
        if k > 0 and o.type == "MESH":
            add_ink(o, ink_t * k)
        return o

    if kind == "gavel":
        add(_cyl(f"{root.name}_h", 0.016, 0.26, (0, 0, 0.10), wood, verts=16), 0.8)
        add(_cyl(f"{root.name}_hd", 0.044, 0.15, (0, 0, 0.24), wood, rot=(0, math.radians(90), 0), verts=20), 0.9)
        for sx in (-0.052, 0.052):
            add(_cyl(f"{root.name}_rg{sx}", 0.047, 0.016, (sx, 0, 0.24), gold, rot=(0, math.radians(90), 0), verts=20), 0.0)

    elif kind == "gold_bar":
        bm = bmesh.new()
        v0 = [bm.verts.new(c) for c in ((-0.12, -0.055, 0.0), (0.12, -0.055, 0.0), (0.12, 0.055, 0.0), (-0.12, 0.055, 0.0))]
        v1 = [bm.verts.new(c) for c in ((-0.095, -0.038, 0.062), (0.095, -0.038, 0.062), (0.095, 0.038, 0.062), (-0.095, 0.038, 0.062))]
        bm.faces.new(tuple(reversed(v0))); bm.faces.new(tuple(v1))
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((v0[i], v0[j], v1[j], v1[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = _mesh_obj(f"{root.name}_ingot", bm, gold)
        bv = ob.modifiers.new("bev", "BEVEL"); bv.width = 0.006; bv.segments = 2
        add(ob, 0.85)

    elif kind == "mug":
        mug_m = toon_mat("rp_mug", (0.12, 0.34, 0.78))
        add(_cyl(f"{root.name}_cup", 0.048, 0.105, (0, -0.04, 0.01), mug_m, verts=22), 0.85)
        add(_tube(f"{root.name}_hdl", [(0.044, -0.04, 0.035), (0.075, -0.04, 0.010), (0.044, -0.04, -0.018)], 0.009, ink_mat()), 0.0)

    elif kind == "flashlight":
        add(_cyl(f"{root.name}_b", 0.022, 0.20, (0, -0.06, 0), gold, rot=(math.radians(90), 0, 0), verts=18), 0.8)
        add(_cyl(f"{root.name}_h", 0.038, 0.052, (0, -0.17, 0), gold, rot=(math.radians(90), 0, 0), verts=20), 0.85)
        glow_m, N, L = _new_mat("rp_fl_glow")
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.94, 0.65, 1); em.inputs["Strength"].default_value = 3.0
        L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
        ln = add(_cyl(f"{root.name}_l", 0.032, 0.012, (0, -0.198, 0), glow_m, rot=(math.radians(90), 0, 0), verts=18), 0.0)
        ln.visible_shadow = False

    elif kind == "magnifier":
        add(_cyl(f"{root.name}_h", 0.016, 0.16, (0, 0, 0.06), wood, verts=16), 0.8)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.088, minor_radius=0.015, location=(0, 0, 0.225), rotation=(math.radians(90), 0, 0))
        rim = bpy.context.active_object; rim.name = f"{root.name}_r"; bpy.ops.object.shade_smooth(); rim.data.materials.append(gold)
        add(rim, 0.8)
        add(_cyl(f"{root.name}_g", 0.076, 0.008, (0, 0, 0.225), toon_mat("rp_glass", (0.72, 0.90, 1.0), tint=0.1), rot=(math.radians(90), 0, 0), verts=24), 0.0)

    elif kind == "clipboard":
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.04, 0.08))
        b = bpy.context.active_object; b.name = f"{root.name}_bd"; b.scale = (0.20, 0.018, 0.26); bpy.ops.object.transform_apply(scale=True)
        b.data.materials.append(wood_lt); add(b, 0.8)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.052, 0.075))
        p = bpy.context.active_object; p.name = f"{root.name}_pg"; p.scale = (0.165, 0.008, 0.21); bpy.ops.object.transform_apply(scale=True)
        p.data.materials.append(toon_mat("rp_paper", (0.97, 0.95, 0.90), tint=0.15)); add(p, 0.4)

    elif kind == "baton":
        add(_cyl(f"{root.name}_s", 0.020, 0.42, (0, 0, 0.15), iron, verts=16), 0.8)

    elif kind == "loot_sack":
        add(_sph(f"{root.name}_b", 0.165, (0, 0, 0.155), (1.08, 0.92, 0.96), burlap), 0.95)
        add(_cyl(f"{root.name}_n", 0.050, 0.045, (0, 0, 0.31), toon_mat("rp_rope", (0.58, 0.38, 0.16)), verts=18), 0.75)
        add(_sph(f"{root.name}_f", 0.068, (0, 0, 0.355), (1.1, 0.9, 0.45), burlap), 0.75)

    elif kind == "lantern":
        add(_cyl(f"{root.name}_bs", 0.068, 0.036, (0, 0, 0.018), iron, verts=20), 0.8)
        add(_cyl(f"{root.name}_cp", 0.062, 0.036, (0, 0, 0.20), iron, verts=20), 0.8)
        glow_m, N, L = _new_mat("rp_lan_glow")
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.88, 0.48, 1); em.inputs["Strength"].default_value = 3.2
        L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
        g = add(_cyl(f"{root.name}_gl", 0.048, 0.145, (0, 0, 0.11), glow_m, verts=20), 0.0)
        g.visible_shadow = False
        add(_tube(f"{root.name}_bl", [(-0.05, 0, 0.21), (0, 0, 0.26), (0.05, 0, 0.21)], 0.008, ink_mat()), 0.0)

    elif kind == "mop":
        # Wooden mop pole + chunky fluffy mop head (for cleaning beats!)
        add(_cyl(f"{root.name}_p", 0.015, 0.96, (0, 0, 0.06), wood_lt, verts=14), 0.75)
        add(_cyl(f"{root.name}_c", 0.034, 0.045, (0, 0, -0.42), iron, verts=16), 0.7)
        add(_sph(f"{root.name}_hd", 0.095, (0, 0, -0.49), (1.25, 1.05, 0.70), cream, seg=24, ring=16), 0.90)

    elif kind == "wrench":
        # Bold cartoon mechanic wrench (for fixing coffee machine / machinery!)
        add(_cyl(f"{root.name}_sh", 0.016, 0.24, (0, 0, 0.08), steel, verts=14, scale=(1.2, 0.55, 1.0)), 0.75)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.036, minor_radius=0.012, location=(0, 0, 0.215), rotation=(math.radians(90), 0, 0))
        jaw = bpy.context.active_object; jaw.name = f"{root.name}_j"; bpy.ops.object.shade_smooth(); jaw.data.materials.append(steel)
        add(jaw, 0.75)

    elif kind == "handcuffs":
        # Twin steel rings + short chain (for arrest beats!)
        for sx in (-0.065, 0.065):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.044, minor_radius=0.010, location=(sx, 0, 0.0), rotation=(math.radians(90), 0, 0))
            rg = bpy.context.active_object; rg.name = f"{root.name}_c{sx}"; bpy.ops.object.shade_smooth(); rg.data.materials.append(steel)
            add(rg, 0.7)
        add(_cyl(f"{root.name}_lk", 0.008, 0.055, (0, 0, 0.0), steel, rot=(0, math.radians(90), 0), verts=12), 0.5)

    elif kind == "shovel":
        # Tunnel digging spade!
        add(_cyl(f"{root.name}_p", 0.016, 0.78, (0, 0, 0.05), wood, verts=14), 0.75)
        add(_cyl(f"{root.name}_hd", 0.015, 0.11, (0, 0, 0.44), wood, rot=(0, math.radians(90), 0), verts=14), 0.7)
        add(_sph(f"{root.name}_bl", 0.095, (0, -0.01, -0.40), (0.85, 0.24, 1.25), steel, seg=20, ring=14), 0.85)

    elif kind == "cane":
        # Rich guy / Boss walking cane (exact rick2_019!)
        add(_cyl(f"{root.name}_st", 0.014, 0.78, (0, 0, -0.34), wood_lt, verts=14), 0.75)
        add(_sph(f"{root.name}_kb", 0.032, (0, 0, 0.06), (1, 1, 1), gold, seg=18, ring=14), 0.75)

    elif kind == "key":
        # Bold brass key + optional red tag (exact rick3_002!)
        add(_cyl(f"{root.name}_sh", 0.010, 0.14, (0, 0, -0.06), gold, verts=12), 0.65)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.032, minor_radius=0.009, location=(0, 0, 0.03), rotation=(math.radians(90), 0, 0))
        rg = bpy.context.active_object; rg.name = f"{root.name}_kr"; bpy.ops.object.shade_smooth(); rg.data.materials.append(gold)
        add(rg, 0.65)

    return root


# ------------------------------------------------------------------ 5. Expressive Poses & Live RicksActor Rig
def _arm_target(pose_name, sx, BW, BH, BD):
    zc = BH * 0.5
    def side_x(zn):
        return sx * (body_hw(BW, zn) + 0.014)
    def front_pt(xr, zn):
        hw = body_hw(BW, zn); hd = hw * BD / BW
        x = sx * xr * hw
        y = -hd * math.sqrt(max(0.0, 1.0 - (x / (hw or 1e-4)) ** 2)) - 0.016
        return x, y

    if pose_name == "hips":
        return Vector((side_x(-0.28), -0.02, zc - BH * 0.14)), Vector((sx * 1.0, 0.1, -0.3))
    if pose_name == "belly":
        x, y = front_pt(0.16, -0.32); return Vector((x, y, zc - BH * 0.18)), Vector((sx * 0.9, 0.0, -0.5))
    if pose_name == "chest":
        x, y = front_pt(0.32, 0.18); return Vector((x, y, zc + BH * 0.08)), Vector((sx * 0.85, 0.1, -0.6))
    if pose_name == "hold":
        return Vector((sx * BW * 0.26, -BD * 0.78, zc - BH * 0.04)), Vector((sx * 0.9, 0.0, -0.6))
    if pose_name == "show":
        return Vector((sx * BW * 0.52, -BD * 0.76, zc + BH * 0.12)), Vector((sx * 0.8, 0.1, -0.8))
    if pose_name == "point_fwd":
        return Vector((sx * BW * 0.42, -BD * 0.95, zc + BH * 0.06)), Vector((sx * 0.8, 0.0, -0.7))
    if pose_name == "up":
        return Vector((sx * BW * 0.72, -BD * 0.22, zc + BH * 0.86)), Vector((sx * 1.0, 0.15, -0.25))
    if pose_name == "wave":
        return Vector((sx * BW * 0.92, -BD * 0.20, zc + BH * 0.62)), Vector((sx * 1.0, 0.0, -0.6))
    if pose_name == "shrug":
        return Vector((sx * BW * 0.95, -BD * 0.30, zc + BH * 0.12)), Vector((sx * 0.3, 0.0, -1.0))
    return Vector((side_x(-0.42) + sx * 0.050, -0.01, zc - BH * 0.32)), Vector((sx * 0.7, 0.5, 0.0))


class RicksActor:
    """Live, .blend-safe animation controller returned by build_ricks_actor()."""
    def __init__(self, inst, role, root, hips, head, body, skull, dims, face_names, face_idx_node,
                 handles, limb_mat, current_face):
        self.inst = inst
        self.role = role
        self.root = root
        self.hips = hips
        self.head = head
        self.body = body
        self.skull = skull
        self.dims = dims
        self.face_names = face_names
        self.face_idx_node = face_idx_node
        self.handles = handles
        self.limb_mat = limb_mat
        self.current_face = current_face
        self.props: dict[str, bpy.types.Object] = {}

    def _kf_const(self, data_block, data_path, frame):
        data_block.keyframe_insert(data_path=data_path, frame=frame)
        ad = data_block.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                if fc.data_path == data_path:
                    for kp in fc.keyframe_points:
                        if abs(kp.co.x - frame) < 0.1:
                            kp.interpolation = "CONSTANT"

    def set_face(self, expr: str, frame: int | None = None):
        """Switch facial expression immediately or keyframe a crisp CONSTANT swap on frame."""
        if expr not in self.face_names:
            return
        idx = float(self.face_names.index(expr))
        self.face_idx_node.outputs[0].default_value = idx
        self.current_face = expr
        if frame is not None:
            nt = self.skull.data.materials[0].node_tree
            self._kf_const(nt, f'nodes["{self.face_idx_node.name}"].outputs[0].default_value', frame)

    def blink(self, frame: int, dur: int = 4, restore: str | None = None):
        """Insert a snappy Rick's 4-frame eye blink and restore previous expression."""
        prev = restore or self.current_face
        if "blink" not in self.face_names:
            return
        self.set_face("blink", frame=frame)
        self.set_face(prev, frame=frame + dur)

    def attach_prop(self, side: str, kind: str, scale: float = 0.88, rot=(0, 0, 0)):
        """Attach an outlined 3D prop directly to the live animated handL or handR Empty."""
        h_key = "handL" if side.upper() == "L" else "handR"
        p = make_ricks_prop(kind, loc=(0, 0, 0), rot=rot, scale=scale)
        p.parent = self.handles[h_key]
        self.props[f"{side}_{kind}"] = p
        return p

    def set_pose(self, armL=None, armR=None, legs=None, lean=None, head_tilt=None, head_turn=None,
                 hip_dz: float = 0.0, frame: int | None = None):
        """Pose (and optionally keyframe) arms, legs, body lean, and head tilt/turn cleanly via Hook Empties!"""
        BW, BH, BD, LEG = self.dims["BW"], self.dims["BH"], self.dims["BD"], self.dims["LEG"]
        la = BH * 0.44
        if lean is not None:
            self.hips.rotation_euler.x = math.radians(lean)
        self.hips.location.z = LEG + hip_dz
        if head_tilt is not None:
            cur_lean = math.degrees(self.hips.rotation_euler.x)
            self.head.rotation_euler.x = math.radians(head_tilt - cur_lean * 0.7)
        if head_turn is not None:
            self.head.rotation_euler.z = math.radians(head_turn)

        for key, sx, pz in (("L", -1, armL), ("R", 1, armR)):
            if pz is None:
                continue
            sh = Vector((sx * (body_hw(BW, 0.52) - 0.012), -0.008, BH * 0.76))
            tgt, bend = _arm_target(pz, sx, BW, BH, BD)
            el = _ik(sh, tgt, la, la, bend)
            self.handles[f"elbow{key}"].location = el
            self.handles[f"hand{key}"].location = tgt

        if legs is not None:
            hip_dx = BW * 0.24
            seg = (LEG + 0.025) * 0.502  # Crisp natural leg (zero C-curve bow!)
            for key, sx in (("L", -1), ("R", 1)):
                hip = Vector((sx * hip_dx, 0.0, LEG + hip_dz + 0.025))
                if legs == "wide":
                    ank = Vector((sx * (hip_dx + 0.055), -0.01, 0.022))
                elif legs == "step":
                    ank = Vector((sx * (hip_dx + 0.02), -0.08 if sx == 1 else 0.06, 0.022))
                else:
                    ank = Vector((sx * (hip_dx + 0.022), -0.01, 0.022))
                knee = _ik(hip, ank, seg, seg, Vector((sx * 0.12, -1.0, 0.0)))
                toe = ank + Vector((sx * 0.036, -0.088, -0.004))
                self.handles[f"knee{key}"].location = knee
                self.handles[f"ank{key}"].location = ank
                self.handles[f"toe{key}"].location = toe

        if frame is not None:
            self.hips.keyframe_insert("location", frame=frame)
            self.hips.keyframe_insert("rotation_euler", frame=frame)
            self.head.keyframe_insert("rotation_euler", frame=frame)
            for h in self.handles.values():
                h.keyframe_insert("location", frame=frame)

    def bounce_beat(self, frame: int, amp: float = 0.04, tilt: float = 6.0):
        """Signature Rick's lively beat/syllable bounce + playful head tilt!"""
        self.hips.location.z = self.dims["LEG"]
        self.hips.keyframe_insert("location", frame=frame - 2)
        self.hips.location.z = self.dims["LEG"] + amp
        self.hips.keyframe_insert("location", frame=frame + 2)
        self.hips.location.z = self.dims["LEG"]
        self.hips.keyframe_insert("location", frame=frame + 7)

        orig_y = self.head.rotation_euler.y
        self.head.keyframe_insert("rotation_euler", frame=frame - 2)
        self.head.rotation_euler.y = orig_y + math.radians(tilt)
        self.head.keyframe_insert("rotation_euler", frame=frame + 3)
        self.head.rotation_euler.y = orig_y
        self.head.keyframe_insert("rotation_euler", frame=frame + 8)

    def walk_cycle(self, start_frame: int, end_frame: int, stride_frames: int = 16, step_len: float = 0.14):
        """Animate a lively Rick's walk cycle with alternating leg arcs & hip bob on Hook Empties."""
        BW, LEG = self.dims["BW"], self.dims["LEG"]
        hip_dx = BW * 0.24
        seg = (LEG + 0.025) * 0.502
        half = max(4, stride_frames // 2)
        f = start_frame
        step_idx = 0
        while f <= end_frame:
            phase = step_idx % 2
            # Contact pose
            for key, sx in (("L", -1), ("R", 1)):
                fwd = (phase == 0 and sx == -1) or (phase == 1 and sx == 1)
                y_ank = -step_len * 0.5 if fwd else step_len * 0.5
                ank = Vector((sx * (hip_dx + 0.02), y_ank, 0.022))
                hip = Vector((sx * hip_dx, 0.0, LEG + 0.025))
                knee = _ik(hip, ank, seg, seg, Vector((sx * 0.12, -1.0, 0.0)))
                toe = ank + Vector((sx * 0.036, -0.088, -0.004))
                self.handles[f"knee{key}"].location = knee; self.handles[f"knee{key}"].keyframe_insert("location", frame=f)
                self.handles[f"ank{key}"].location = ank; self.handles[f"ank{key}"].keyframe_insert("location", frame=f)
                self.handles[f"toe{key}"].location = toe; self.handles[f"toe{key}"].keyframe_insert("location", frame=f)
            self.hips.location.z = LEG - 0.015; self.hips.keyframe_insert("location", frame=f)

            # Passing pose (mid-step lift + hip rise)
            fm = f + half // 2
            if fm <= end_frame:
                for key, sx in (("L", -1), ("R", 1)):
                    lift = (phase == 0 and sx == 1) or (phase == 1 and sx == -1)
                    ank = Vector((sx * (hip_dx + 0.02), 0.0, 0.095 if lift else 0.022))
                    hip = Vector((sx * hip_dx, 0.0, LEG + 0.045))
                    knee = _ik(hip, ank, seg, seg, Vector((sx * 0.12, -1.0, 0.0)))
                    toe = ank + Vector((sx * 0.036, -0.088, -0.018 if lift else -0.004))
                    self.handles[f"knee{key}"].location = knee; self.handles[f"knee{key}"].keyframe_insert("location", frame=fm)
                    self.handles[f"ank{key}"].location = ank; self.handles[f"ank{key}"].keyframe_insert("location", frame=fm)
                    self.handles[f"toe{key}"].location = toe; self.handles[f"toe{key}"].keyframe_insert("location", frame=fm)
                self.hips.location.z = LEG + 0.020; self.hips.keyframe_insert("location", frame=fm)

            f += half
            step_idx += 1


def build_ricks_actor(role: str, role_spec: dict, tex_dir: Path, face: str = "calm",
                      pos=(0, 0, 0), rot: float = 0.0, name: str | None = None,
                      armL="hips", armR="hips", legs="stand", lean: float = 0.0,
                      head_tilt: float = 0.0, head_turn: float = 0.0,
                      propL: str | None = None, propR: str | None = None,
                      shoes: bool = False) -> RicksActor:
    """Build a 360°-seamless, Hook-rigged, animation-ready True-Ricks character!"""
    tex_dir = Path(tex_dir)
    inst = name or role
    if inst in bpy.data.objects:
        k = 2
        while f"{inst}_{k}" in bpy.data.objects:
            k += 1
        inst = f"{inst}_{k}"

    W = role_spec["W"]
    HH = W * role_spec["hh"]
    D = W * 0.88                 # Plump 360° Rick's pillow-oval depth (NO pancake side profile!)
    BW = W * role_spec["bw"]
    BH = W * role_spec["bh"]
    BD = BW * 0.84               # Plump 360° capsule bean depth (matches rick2/f_009!)
    LEG = BH * role_spec["leg"]
    limb_r = W * 0.036           # Graceful Rick's wire-noodle thickness
    ink_t = W * 0.034            # Uniform crisp plum outline

    root = bpy.data.objects.new(inst, None); _link(root); root["hh_char"] = 1
    hips = bpy.data.objects.new(f"{inst}_hips", None); _link(hips); hips.parent = root
    hips.location = (0, 0, LEG)
    hips.rotation_euler = (math.radians(lean), 0.0, 0.0)

    # 1. Body bean with seamless 360° costume UV map
    coat_png = tex_dir / f"coat360_{role}.png"
    bm_mat = body_mat_360(role, coat_png)
    body = _ricks_bean_mesh(f"{inst}_body", BW, BH, BD, bm_mat)
    body.parent = hips; body.location = (0, 0, BH * 0.5)
    add_ink(body, ink_t)

    # 2. Head centered naturally over torso (zero neck, zero forward turtle jut!)
    H = bpy.data.objects.new(f"{inst}_head", None); _link(H); H.parent = hips
    H.location = (0, -BD * 0.08, BH + HH * 0.34)
    H.rotation_euler = (math.radians(head_tilt - lean * 0.7), 0.0, math.radians(head_turn))

    hair_png = tex_dir / f"hair360_{role}.png"
    face_paths = {p.stem.replace(f"face_{role}_", ""): p for p in sorted(tex_dir.glob(f"face_{role}_*.png"))}
    if not face_paths:
        raise FileNotFoundError(f"No face textures found for role {role!r} in {tex_dir}")
    hmat, face_names, idx_node = head_mat_360(inst, hair_png, face_paths, face)
    skull = _ricks_head_mesh(f"{inst}_skull", W, HH, D, hmat)
    skull.parent = H; add_ink(skull, ink_t)

    # 3. 360°-snug sculpted 3D Hat
    _build_hat(inst, H, role_spec, W, HH, D, ink_t)

    # 4. Live Hook-Rigged Sleek Plum Arms + Compact Ball Hands (1.72 * r)
    lm = toon_mat("ricks_limb_plum", (0.030, 0.017, 0.025), tint=0.12, rim=(1, 1, 1), side=(1, 1, 1), shadow_lo=0.92)
    la = BH * 0.44
    handles: dict[str, bpy.types.Object] = {}
    for key, sx, pz in (("L", -1, armL), ("R", 1, armR)):
        sh = Vector((sx * (body_hw(BW, 0.52) - 0.012), -0.008, BH * 0.76))
        tgt, bend = _arm_target(pz, sx, BW, BH, BD)
        el = _ik(sh, tgt, la, la, bend)
        arm = _tube(f"{inst}_arm{key}", [sh, el, tgt], limb_r, lm)
        arm.parent = hips

        el_e = bpy.data.objects.new(f"{inst}_elbow{key}", None); _link(el_e); el_e.parent = hips; el_e.location = el
        hd_e = bpy.data.objects.new(f"{inst}_hand{key}", None); _link(hd_e); hd_e.parent = hips; hd_e.location = tgt
        _hook_curve_point(arm, 1, el_e, f"hk_el_{key}")
        _hook_curve_point(arm, 2, hd_e, f"hk_hd_{key}")
        handles[f"elbow{key}"] = el_e
        handles[f"hand{key}"] = hd_e

        # Compact sleek Rick's ball hand parented straight to live hand Empty
        hand_m = _sph(f"{inst}_handmesh{key}", limb_r * 1.72, (0, 0, 0), (1, 1, 1), lm, seg=20, ring=14)
        hand_m.parent = hd_e

    # 5. Live Hook-Rigged Crisp Legs + Continuous Bent L-Stroke Feet (+ Optional Chunky Seated Shoes)
    hip_dx = BW * 0.24
    seg = (LEG + 0.025) * 0.502  # Crisp natural leg (zero C-bowed knees in 90° profile!)
    shoe_m = toon_mat("ricks_shoe", (0.24, 0.13, 0.07)) if shoes else None
    for key, sx in (("L", -1), ("R", 1)):
        hip = Vector((sx * hip_dx, 0.0, LEG + 0.025))
        if legs == "wide":
            ank = Vector((sx * (hip_dx + 0.055), -0.01, 0.022))
        elif legs == "step":
            ank = Vector((sx * (hip_dx + 0.02), -0.08 if sx == 1 else 0.06, 0.022))
        else:
            ank = Vector((sx * (hip_dx + 0.022), -0.01, 0.022))
        knee = _ik(hip, ank, seg, seg, Vector((sx * 0.12, -1.0, 0.0)))
        toe = ank + Vector((sx * 0.036, -0.088, -0.004))

        # Single continuous curve from hip -> knee -> ankle -> toe (crisp L bend at ankle, zero kink seam!)
        lg = _tube(f"{inst}_leg{key}", [hip, knee, ank, toe], limb_r * 1.02, lm,
                   handle_types=["AUTO", "AUTO", "VECTOR", "AUTO"])
        lg.parent = root

        kn_e = bpy.data.objects.new(f"{inst}_knee{key}", None); _link(kn_e); kn_e.parent = root; kn_e.location = knee
        an_e = bpy.data.objects.new(f"{inst}_ank{key}", None); _link(an_e); an_e.parent = root; an_e.location = ank
        to_e = bpy.data.objects.new(f"{inst}_toe{key}", None); _link(to_e); to_e.parent = root; to_e.location = toe
        _hook_curve_point(lg, 0, hips, f"hk_hip_{key}")
        _hook_curve_point(lg, 1, kn_e, f"hk_kn_{key}")
        _hook_curve_point(lg, 2, an_e, f"hk_an_{key}")
        _hook_curve_point(lg, 3, to_e, f"hk_to_{key}")
        handles[f"knee{key}"] = kn_e
        handles[f"ank{key}"] = an_e
        handles[f"toe{key}"] = to_e

        if shoes:
            sh_o = _sph(f"{inst}_shoe{key}", 0.052, (sx * 0.016, -0.048, 0.012), (0.85, 1.55, 0.72), shoe_m, seg=20, ring=14)
            sh_o.parent = an_e
            add_ink(sh_o, ink_t * 0.78)

    root.location = pos
    root.rotation_euler = (0.0, 0.0, math.radians(rot))

    actor = RicksActor(
        inst=inst, role=role, root=root, hips=hips, head=H, body=body, skull=skull,
        dims=dict(W=W, HH=HH, D=D, BW=BW, BH=BH, BD=BD, LEG=LEG),
        face_names=face_names, face_idx_node=idx_node, handles=handles, limb_mat=lm,
        current_face=face if face in face_names else face_names[0],
    )
    if propL:
        actor.attach_prop("L", propL)
    if propR:
        actor.attach_prop("R", propR)
    return actor
