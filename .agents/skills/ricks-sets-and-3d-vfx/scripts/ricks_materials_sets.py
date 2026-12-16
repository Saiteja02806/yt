"""True-Ricks Background Sets & Tactile/Graphic Materials Library (.agents/skills/ricks-sets-and-3d-vfx/scripts/ricks_materials_sets.py).

Implements BOTH reverse-engineered Rick's 3D environment modes directly in Blender 4.2 (zero external dependencies):
  - MODE A ("Tactile Diorama" — rick.mp4 & rick (2).mp4):
      Bumpy semi-realistic PBR cave sandstone rock with gold cracks, scattered 3D gravel pebbles, warm grained wood
      planks & stenciled timber crates, weathered steel rails & ties, terraced terracotta canyon walls, hanging lanterns,
      and beveled glint-gold bars/veins. Characters pop with plum outlines; environments stay richly tactile (NO outline on terrain!).
  - MODE B ("Outlined Graphic" — rick 3.mp4):
      Crisp plum/ink-outlined architecture, desks, doors, wall clocks, electrical panels, glass partitions, mint-green
      cinderblock walls, moody cobalt hallways, and twilight glowing-window skyscrapers.

Works seamlessly with ricks-character-generator under Standard view transform (exposure=-0.15) OR AgX-Punchy.
"""
from __future__ import annotations
import math
import random
import bpy
import bmesh
from mathutils import Vector

PLUM_INK = (0.025, 0.013, 0.020)
_MAT_CACHE: dict = {}


def clear_cache():
    _MAT_CACHE.clear()


def _link(o):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    return o


def _new_mat(name: str):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    return m, nt.nodes, nt.links


def ink_outline_mat():
    if "rset_ink" in _MAT_CACHE:
        try:
            _ = _MAT_CACHE["rset_ink"].name
            return _MAT_CACHE["rset_ink"]
        except ReferenceError:
            del _MAT_CACHE["rset_ink"]
    m, N, L = _new_mat("rset_ink")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*PLUM_INK, 1.0)
    lp = N.new("ShaderNodeLightPath"); tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Shadow Ray"], mx.inputs[0])
    L.new(em.outputs[0], mx.inputs[1])
    L.new(tr.outputs[0], mx.inputs[2])
    out = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], out.inputs["Surface"])
    m.use_backface_culling = True
    m.use_transparent_shadow = True
    _MAT_CACHE["rset_ink"] = m
    return m


def add_outline(obj, thickness: float = 0.012):
    """Apply crisp Rick's Mode-B architectural/prop plum outline via flipped-normal Solidify."""
    if obj.type != "MESH":
        return obj
    obj.data.materials.append(ink_outline_mat())
    md = obj.modifiers.new("rset_outline", "SOLIDIFY")
    md.thickness = thickness
    md.offset = 1.0
    md.use_flip_normals = True
    md.use_rim = False
    md.material_offset = len(obj.data.materials) - 1
    return obj


# ------------------------------------------------------------------ 1. MODE A — Tactile Diorama Materials (rick1 & rick2!)
def mat_sandstone_rock(name="RicksSandstoneRock", col_a=(0.48, 0.27, 0.12), col_b=(0.24, 0.12, 0.05), crack_gold=False):
    """Organic bumpy sandstone / mine cave rock with distorted natural crevices & localized gold veins (exact rick1/f_004!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.88
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = 0.14
    tc = N.new("ShaderNodeTexCoord")

    # Organic distortion so Voronoi cracks look like natural jagged rock fissures (NEVER honeycomb grid!)
    warp = N.new("ShaderNodeTexNoise"); warp.inputs["Scale"].default_value = 1.8; warp.inputs["Detail"].default_value = 6.0
    L.new(tc.outputs["Object"], warp.inputs["Vector"])
    mix_v = N.new("ShaderNodeMix"); mix_v.data_type = "VECTOR"; mix_v.inputs["Factor"].default_value = 0.34
    L.new(tc.outputs["Object"], mix_v.inputs["A"]); L.new(warp.outputs["Color"], mix_v.inputs["B"])

    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.75, 0.75, 1.5)
    L.new(mix_v.outputs["Result"], mp.inputs["Vector"])

    ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 4.2; ns.inputs["Detail"].default_value = 9.0
    ns.inputs["Roughness"].default_value = 0.65
    L.new(mp.outputs["Vector"], ns.inputs["Vector"])

    vr = N.new("ShaderNodeTexVoronoi"); vr.feature = "DISTANCE_TO_EDGE"; vr.inputs["Scale"].default_value = 1.35
    L.new(mp.outputs["Vector"], vr.inputs["Vector"])
    crk = N.new("ShaderNodeMapRange"); crk.inputs["From Min"].default_value = 0.0; crk.inputs["From Max"].default_value = 0.032
    L.new(vr.outputs["Distance"], crk.inputs["Value"])

    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.22; rp.color_ramp.elements[0].color = (*col_b, 1.0)
    rp.color_ramp.elements[1].position = 0.76; rp.color_ramp.elements[1].color = (*col_a, 1.0)
    L.new(ns.outputs["Fac"], rp.inputs[0])

    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
    L.new(crk.outputs["Result"], mx.inputs["Factor"])
    mx.inputs["A"].default_value = (0.04, 0.02, 0.01, 1.0)
    L.new(rp.outputs["Color"], mx.inputs["B"])
    L.new(mx.outputs["Result"], bs.inputs["Base Color"])

    if crack_gold:
        # Localized sparse gold ore veins ONLY in isolated pockets (never glowing across whole wall!)
        g_inv = N.new("ShaderNodeMapRange"); g_inv.inputs["From Min"].default_value = 0.0; g_inv.inputs["From Max"].default_value = 0.025
        g_inv.inputs["To Min"].default_value = 1.0; g_inv.inputs["To Max"].default_value = 0.0
        L.new(vr.outputs["Distance"], g_inv.inputs["Value"])
        pock = N.new("ShaderNodeTexNoise"); pock.inputs["Scale"].default_value = 0.85; pock.inputs["Detail"].default_value = 3.0
        L.new(tc.outputs["Object"], pock.inputs["Vector"])
        pmask = N.new("ShaderNodeMapRange"); pmask.inputs["From Min"].default_value = 0.62; pmask.inputs["From Max"].default_value = 0.72
        L.new(pock.outputs["Fac"], pmask.inputs["Value"])
        g_comb = N.new("ShaderNodeMath"); g_comb.operation = "MULTIPLY"
        L.new(g_inv.outputs["Result"], g_comb.inputs[0]); L.new(pmask.outputs["Result"], g_comb.inputs[1])
        bs.inputs["Emission Color"].default_value = (1.0, 0.70, 0.08, 1.0)
        g_mul = N.new("ShaderNodeMath"); g_mul.operation = "MULTIPLY"; g_mul.inputs[1].default_value = 1.45
        L.new(g_comb.outputs[0], g_mul.inputs[0])
        L.new(g_mul.outputs[0], bs.inputs["Emission Strength"])

    b1 = N.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = 0.60; b1.inputs["Distance"].default_value = 0.03
    L.new(ns.outputs["Fac"], b1.inputs["Height"])
    b2 = N.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.75; b2.inputs["Distance"].default_value = 0.04
    L.new(crk.outputs["Result"], b2.inputs["Height"]); L.new(b1.outputs["Normal"], b2.inputs["Normal"])
    L.new(b2.outputs["Normal"], bs.inputs["Normal"])

    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_warm_wood(name="RicksWarmWood", col1=(0.36, 0.17, 0.06), col2=(0.24, 0.11, 0.035), plank_rows=0.24, rough=0.72):
    """Rich grained timber planks with mortar grooves & wood grain streaks (exact rick1/f_004, f_007, f_017!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = 0.22
    geo = N.new("ShaderNodeNewGeometry")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
    L.new(geo.outputs["Position"], mp.inputs["Vector"])

    br = N.new("ShaderNodeTexBrick"); br.offset = 0.5
    br.inputs["Scale"].default_value = 1.0; br.inputs["Brick Width"].default_value = 1.85; br.inputs["Row Height"].default_value = plank_rows
    br.inputs["Mortar Size"].default_value = 0.011; br.inputs["Mortar Smooth"].default_value = 0.12
    br.inputs["Color1"].default_value = (*col1, 1.0); br.inputs["Color2"].default_value = (*col2, 1.0)
    br.inputs["Mortar"].default_value = (0.04, 0.018, 0.008, 1.0)
    L.new(mp.outputs["Vector"], br.inputs["Vector"])

    # Wood fiber grain stretched horizontally
    gmp = N.new("ShaderNodeMapping"); gmp.inputs["Scale"].default_value = (0.8, 0.8, 14.0)
    L.new(geo.outputs["Position"], gmp.inputs["Vector"])
    gns = N.new("ShaderNodeTexNoise"); gns.inputs["Scale"].default_value = 3.5; gns.inputs["Detail"].default_value = 6.0
    L.new(gmp.outputs["Vector"], gns.inputs["Vector"])

    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 0.28
    L.new(br.outputs["Color"], mx.inputs["A"])
    gr = N.new("ShaderNodeValToRGB")
    gr.color_ramp.elements[0].position = 0.25; gr.color_ramp.elements[0].color = (0.62, 0.55, 0.48, 1.0)
    gr.color_ramp.elements[1].position = 0.80; gr.color_ramp.elements[1].color = (1.0, 0.98, 0.95, 1.0)
    L.new(gns.outputs["Fac"], gr.inputs[0])
    L.new(gr.outputs["Color"], mx.inputs["B"])
    L.new(mx.outputs["Result"], bs.inputs["Base Color"])

    bmp = N.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.28; bmp.inputs["Distance"].default_value = 0.008
    L.new(br.outputs["Fac"], bmp.inputs["Height"])
    bmp2 = N.new("ShaderNodeBump"); bmp2.inputs["Strength"].default_value = 0.14; bmp2.inputs["Distance"].default_value = 0.004
    L.new(gns.outputs["Fac"], bmp2.inputs["Height"]); L.new(bmp.outputs["Normal"], bmp2.inputs["Normal"])
    L.new(bmp2.outputs["Normal"], bs.inputs["Normal"])

    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_terracotta_canyon(name="RicksTerracottaCanyon"):
    """Layered red-orange-ochre stratified desert canyon cliff (exact rick2/f_008 & f_025!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.88
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sp.inputs[0])
    wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z"
    wv.inputs["Scale"].default_value = 1.4; wv.inputs["Distortion"].default_value = 2.6; wv.inputs["Detail"].default_value = 5.0
    L.new(tc.outputs["Object"], wv.inputs["Vector"])

    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.08; rp.color_ramp.elements[0].color = (0.34, 0.06, 0.02, 1.0)
    e1 = rp.color_ramp.elements.new(0.42); e1.color = (0.76, 0.20, 0.04, 1.0)
    e2 = rp.color_ramp.elements.new(0.72); e2.color = (0.94, 0.42, 0.08, 1.0)
    rp.color_ramp.elements[-1].position = 0.94; rp.color_ramp.elements[-1].color = (0.58, 0.15, 0.03, 1.0)
    L.new(wv.outputs["Fac"], rp.inputs[0])
    L.new(rp.outputs["Color"], bs.inputs["Base Color"])

    bmp = N.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.65; bmp.inputs["Distance"].default_value = 0.08
    L.new(wv.outputs["Fac"], bmp.inputs["Height"]); L.new(bmp.outputs["Normal"], bs.inputs["Normal"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_dirt_floor(name="RicksDirtFloor", col_a=(0.24, 0.14, 0.075), col_b=(0.14, 0.08, 0.04)):
    """Textured bumpy cave/earth/gravel base floor catching golden lamp speculars (exact rick1/f_022!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.76
    tc = N.new("ShaderNodeTexCoord")
    ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 9.5; ns.inputs["Detail"].default_value = 8.0
    L.new(tc.outputs["Object"], ns.inputs["Vector"])
    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.30; rp.color_ramp.elements[0].color = (*col_b, 1.0)
    rp.color_ramp.elements[1].position = 0.72; rp.color_ramp.elements[1].color = (*col_a, 1.0)
    L.new(ns.outputs["Fac"], rp.inputs[0]); L.new(rp.outputs["Color"], bs.inputs["Base Color"])
    bmp = N.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.55; bmp.inputs["Distance"].default_value = 0.025
    L.new(ns.outputs["Fac"], bmp.inputs["Height"]); L.new(bmp.outputs["Normal"], bs.inputs["Normal"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_glint_gold(name="RicksGlintGold", emit_strength=0.92, glint_mult=2.6):
    """Signature Rick's/Ep14 glowing precious gold: constant high saturation + narrow rounded top-edge glint band!
    Triggers Compositor FOG_GLOW + 4-point STREAKS without turning flat fronts pale cream!
    """
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (0.02, 0.01, 0.0, 1.0)
    bs.inputs["Roughness"].default_value = 0.35
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = 0.04

    geo = N.new("ShaderNodeNewGeometry")
    sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Normal"], sep.inputs[0])
    nz01 = N.new("ShaderNodeMapRange"); nz01.inputs["From Min"].default_value = -1.0; nz01.inputs["From Max"].default_value = 1.0
    L.new(sep.outputs["Z"], nz01.inputs["Value"])

    # Hue-shifting gold ramp: dark orange bottom -> saturated gold front -> bright lemon top bevel -> rich gold flat top
    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.25; rp.color_ramp.elements[0].color = (0.48, 0.16, 0.008, 1.0)
    e1 = rp.color_ramp.elements.new(0.50); e1.color = (0.86, 0.44, 0.022, 1.0)
    e2 = rp.color_ramp.elements.new(0.80); e2.color = (1.00, 0.72, 0.08, 1.0)
    e3 = rp.color_ramp.elements.new(0.89); e3.color = (1.00, 0.96, 0.62, 1.0)
    rp.color_ramp.elements[-1].position = 0.98; rp.color_ramp.elements[-1].color = (0.82, 0.42, 0.018, 1.0)
    L.new(nz01.outputs["Result"], rp.inputs[0])
    L.new(rp.outputs["Color"], bs.inputs["Emission Color"])

    # Narrow rounded top-bevel glint band (normal.z in 0.58..0.88) -> triggers glare & star sparkles ONLY on rounded edges!
    r_up = N.new("ShaderNodeMapRange"); r_up.interpolation_type = "SMOOTHSTEP"
    r_up.inputs["From Min"].default_value = 0.56; r_up.inputs["From Max"].default_value = 0.74
    L.new(sep.outputs["Z"], r_up.inputs["Value"])
    r_dn = N.new("ShaderNodeMapRange"); r_dn.interpolation_type = "SMOOTHSTEP"
    r_dn.inputs["From Min"].default_value = 0.92; r_dn.inputs["From Max"].default_value = 0.78
    L.new(sep.outputs["Z"], r_dn.inputs["Value"])
    band = N.new("ShaderNodeMath"); band.operation = "MULTIPLY"
    L.new(r_up.outputs["Result"], band.inputs[0]); L.new(r_dn.outputs["Result"], band.inputs[1])

    glint_e = N.new("ShaderNodeMath"); glint_e.operation = "MULTIPLY"; glint_e.inputs[1].default_value = emit_strength * glint_mult
    L.new(band.outputs[0], glint_e.inputs[0])
    tot_e = N.new("ShaderNodeMath"); tot_e.operation = "ADD"; tot_e.inputs[1].default_value = emit_strength
    L.new(glint_e.outputs[0], tot_e.inputs[0])
    L.new(tot_e.outputs[0], bs.inputs["Emission Strength"])

    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


# ------------------------------------------------------------------ 2. MODE B — Outlined Graphic Materials (rick3!)
def mat_graphic_cinderblock(name="RicksMintCinderblock", col1=(0.24, 0.56, 0.34), col2=(0.20, 0.49, 0.29), mortar=(0.06, 0.14, 0.08)):
    """Clean stylized painted brick/cinderblock wall catching hard yellow sunbeams cleanly (exact rick3/f_005!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.85
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = 0.08
    geo = N.new("ShaderNodeNewGeometry")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
    L.new(geo.outputs["Position"], mp.inputs["Vector"])
    br = N.new("ShaderNodeTexBrick"); br.offset = 0.5
    br.inputs["Scale"].default_value = 1.6; br.inputs["Brick Width"].default_value = 0.65; br.inputs["Row Height"].default_value = 0.28
    br.inputs["Mortar Size"].default_value = 0.015; br.inputs["Mortar Smooth"].default_value = 0.1
    br.inputs["Color1"].default_value = (*col1, 1.0); br.inputs["Color2"].default_value = (*col2, 1.0)
    br.inputs["Mortar"].default_value = (*mortar, 1.0)
    L.new(mp.outputs["Vector"], br.inputs["Vector"])
    L.new(br.outputs["Color"], bs.inputs["Base Color"])
    bmp = N.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.14; bmp.inputs["Distance"].default_value = 0.005
    L.new(br.outputs["Fac"], bmp.inputs["Height"]); L.new(bmp.outputs["Normal"], bs.inputs["Normal"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_graphic_tile_floor(name="RicksTileFloor", col1=(0.24, 0.42, 0.64), col2=(0.21, 0.37, 0.58), mortar=(0.10, 0.19, 0.32)):
    """Clean stylized office/corridor square floor tiles (exact rick3/f_005 & f_007!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.48
    geo = N.new("ShaderNodeNewGeometry")
    br = N.new("ShaderNodeTexBrick"); br.offset = 0.0
    br.inputs["Scale"].default_value = 1.6; br.inputs["Brick Width"].default_value = 0.55; br.inputs["Row Height"].default_value = 0.55
    br.inputs["Mortar Size"].default_value = 0.014; br.inputs["Mortar Smooth"].default_value = 0.1
    br.inputs["Color1"].default_value = (*col1, 1.0); br.inputs["Color2"].default_value = (*col2, 1.0)
    br.inputs["Mortar"].default_value = (*mortar, 1.0)
    L.new(geo.outputs["Position"], br.inputs["Vector"])
    L.new(br.outputs["Color"], bs.inputs["Base Color"])
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_graphic_flat(name, col, rough=0.72, spec=0.14):
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (*col, 1.0)
    bs.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = spec
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    return m


def mat_glass_partition(name="RicksGlassPartition", tint=(0.76, 0.88, 0.96), alpha=0.22):
    """Translucent reflective office/window glass partition (exact rick3/f_006!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (*tint, 1.0)
    bs.inputs["Roughness"].default_value = 0.06
    bs.inputs["Alpha"].default_value = alpha
    if "Coat Weight" in bs.inputs:
        bs.inputs["Coat Weight"].default_value = 0.85
    out = N.new("ShaderNodeOutputMaterial"); L.new(bs.outputs[0], out.inputs["Surface"])
    m.blend_method = "BLEND" if hasattr(m, "blend_method") else "HASHED"
    return m


# ------------------------------------------------------------------ 3. Reusable Set Piece & Environmental Builders
def make_box(name, loc, size, mat, rot=(0, 0, 0), bevel=0.008, outline=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        bv = o.modifiers.new("bev", "BEVEL"); bv.width = bevel; bv.segments = 2
    o.data.materials.append(mat)
    if outline > 0:
        add_outline(o, outline)
    return o


def make_label_3d(name, text, loc, size, col_rgb, rot=(math.radians(90), 0, 0), emit=0.0, align="CENTER"):
    """Zero-dependency 3D diegetic sign/stencil text (CANDLES 40 LBS, ELECTRICAL PANEL, MAY 1880, VAULT WEIGHT!)."""
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = text
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.extrude = size * 0.03
    o = bpy.data.objects.new(name, cu); _link(o)
    o.location = loc; o.rotation_euler = rot
    if emit > 0:
        m, N, L = _new_mat(f"{name}_em")
        em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*col_rgb, 1.0); em.inputs["Strength"].default_value = emit
        L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    else:
        m = mat_graphic_flat(f"{name}_m", col_rgb, rough=0.8)
    cu.materials.append(m)
    return o


def scatter_3d_pebbles(name, center, area_xy, count=90, radius_range=(0.025, 0.095), seed=42):
    """Scatter low-poly faceted 3D diorama pebbles/rocks (exact rick1/f_006, f_023 & rick2/f_016!)."""
    rnd = random.Random(seed)
    mats = [
        mat_graphic_flat(f"{name}_r1", (0.36, 0.24, 0.14), rough=0.88),
        mat_graphic_flat(f"{name}_r2", (0.48, 0.36, 0.24), rough=0.86),
        mat_graphic_flat(f"{name}_r3", (0.28, 0.25, 0.23), rough=0.90),
    ]
    bm_list = [bmesh.new() for _ in mats]
    cx, cy, cz = center
    ax, ay = area_xy
    for _ in range(count):
        mi = rnd.randrange(len(mats))
        bm = bm_list[mi]
        r = rnd.uniform(*radius_range)
        ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
        sx, sy, sz = rnd.uniform(0.75, 1.35), rnd.uniform(0.75, 1.35), rnd.uniform(0.38, 0.72)
        px = cx + rnd.uniform(-ax * 0.5, ax * 0.5)
        py = cy + rnd.uniform(-ay * 0.5, ay * 0.5)
        pz = cz + r * sz * 0.45
        ang = rnd.uniform(0, math.tau)
        ca, sa = math.cos(ang), math.sin(ang)
        for v in ret["verts"]:
            x0, y0, z0 = v.co.x * sx, v.co.y * sy, v.co.z * sz
            v.co = Vector((px + x0 * ca - y0 * sa, py + x0 * sa + y0 * ca, pz + z0))
    objs = []
    for idx, (bm, mat) in enumerate(zip(bm_list, mats)):
        me = bpy.data.meshes.new(f"{name}_{idx}")
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f"{name}_{idx}", me); _link(o)
        o.data.materials.append(mat)
        objs.append(o)
    return objs


def make_stenciled_crate(name, loc, size=(0.56, 0.46, 0.42), label="CANDLES\n40 LBS", rot_z=0.0):
    """Tactile wooden supply crate with corner trim slats & crisp dark stencil text (exact rick1/f_004!)."""
    root = bpy.data.objects.new(name, None); _link(root)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(rot_z))
    wm = mat_warm_wood(f"{name}_w", (0.56, 0.36, 0.15), (0.46, 0.28, 0.11), plank_rows=0.14, rough=0.78)
    tm = mat_graphic_flat(f"{name}_t", (0.34, 0.20, 0.08), rough=0.80)
    sx, sy, sz = size
    body = make_box(f"{name}_body", (0, 0, sz * 0.5), size, wm, bevel=0.006); body.parent = root
    for dx in (-sx * 0.47, sx * 0.47):
        post = make_box(f"{name}_p{dx:.2f}", (dx, -sy * 0.49, sz * 0.5), (0.032, 0.025, sz * 0.98), tm, bevel=0.003)
        post.parent = root
    if label:
        txt = make_label_3d(f"{name}_lbl", label, (0, -sy * 0.506, sz * 0.54), sz * 0.14, (0.06, 0.03, 0.015))
        txt.parent = root
    return root


def make_beveled_gold_stack(name, loc, rows=2, cols=3, bar_size=(0.24, 0.11, 0.072), rot_z=0.0):
    """Glowing beveled 3D gold bar stack using mat_glint_gold() (exact Ep14 & rick1 treasure shimmer!)."""
    root = bpy.data.objects.new(name, None); _link(root)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(rot_z))
    gm = mat_glint_gold(f"{name}_gold")
    bw, bd, bh = bar_size
    for r in range(rows):
        nc = max(1, cols - r)
        for c in range(nc):
            x = (c - (nc - 1) * 0.5) * (bw * 1.08)
            z = r * bh
            bm = bmesh.new()
            v0 = [bm.verts.new(p) for p in ((-bw * 0.5, -bd * 0.5, 0), (bw * 0.5, -bd * 0.5, 0), (bw * 0.5, bd * 0.5, 0), (-bw * 0.5, bd * 0.5, 0))]
            v1 = [bm.verts.new(p) for p in ((-bw * 0.40, -bd * 0.38, bh), (bw * 0.40, -bd * 0.38, bh), (bw * 0.40, bd * 0.38, bh), (-bw * 0.40, bd * 0.38, bh))]
            bm.faces.new(tuple(reversed(v0))); bm.faces.new(tuple(v1))
            for i in range(4):
                j = (i + 1) % 4
                bm.faces.new((v0[i], v0[j], v1[j], v1[i]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            me = bpy.data.meshes.new(f"{name}_b_{r}_{c}"); bm.to_mesh(me); bm.free()
            for p in me.polygons:
                p.use_smooth = True
            ob = bpy.data.objects.new(f"{name}_b_{r}_{c}", me); _link(ob)
            ob.location = (x, 0, z); ob.parent = root
            ob.data.materials.append(gm)
            bv = ob.modifiers.new("bev", "BEVEL"); bv.width = 0.012; bv.segments = 4
    return root


def make_wall_clock(name, loc, radius=0.22, hour=9, minute=5, rim_col=(0.76, 0.16, 0.10), outline=0.012):
    """Crisp Mode-B Rick's 3D wall clock with tick marks & animatable hands (exact rick3/f_005 & f_017!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    rim_m = mat_graphic_flat(f"{name}_rim", rim_col, rough=0.55)
    face_m = mat_graphic_flat(f"{name}_face", (0.96, 0.95, 0.92), rough=0.8)
    ink_m = mat_graphic_flat(f"{name}_ink", PLUM_INK, rough=0.9)

    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=radius, depth=0.055, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    body = bpy.context.active_object; body.name = f"{name}_body"; bpy.ops.object.shade_smooth(); body.data.materials.append(rim_m)
    if outline > 0:
        add_outline(body, outline)
    body.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=radius * 0.84, depth=0.012, location=(0, -0.026, 0), rotation=(math.radians(90), 0, 0))
    fc = bpy.context.active_object; fc.name = f"{name}_dial"; fc.data.materials.append(face_m); fc.parent = root

    for k in range(12):
        ang = math.radians(k * 30)
        tx, tz = math.sin(ang) * radius * 0.72, math.cos(ang) * radius * 0.72
        tk = make_box(f"{name}_t{k}", (tx, -0.034, tz), (0.010, 0.006, 0.028 if k % 3 == 0 else 0.016), ink_m, rot=(0, -ang, 0), bevel=0.0)
        tk.parent = root

    # Hour & minute hands
    h_ang = math.radians((hour % 12 + minute / 60.0) * 30.0)
    m_ang = math.radians(minute * 6.0)
    hh = make_box(f"{name}_hr", (math.sin(h_ang) * radius * 0.24, -0.038, math.cos(h_ang) * radius * 0.24),
                  (0.014, 0.006, radius * 0.50), ink_m, rot=(0, -h_ang, 0), bevel=0.0)
    mh = make_box(f"{name}_mn", (math.sin(m_ang) * radius * 0.34, -0.042, math.cos(m_ang) * radius * 0.34),
                  (0.010, 0.006, radius * 0.70), ink_m, rot=(0, -m_ang, 0), bevel=0.0)
    hh.parent = root; mh.parent = root
    return root


def make_electrical_panel(name, loc, size=(0.56, 0.08, 0.68), title="ELECTRICAL PANEL", outline=0.012):
    """Mode-B outlined wall cabinet with yellow hazard triangle & bold label (exact rick3/f_022!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    sx, sy, sz = size
    box_m = mat_graphic_flat(f"{name}_m", (0.72, 0.74, 0.78), rough=0.55)
    yel_m = mat_graphic_flat(f"{name}_y", (0.95, 0.72, 0.06), rough=0.45)
    cab = make_box(f"{name}_cab", (0, 0, 0), size, box_m, bevel=0.008, outline=outline); cab.parent = root
    # Yellow hazard triangle badge pointing UP ▲
    bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=sx * 0.19, depth=0.012, location=(0, -sy * 0.52, sz * 0.22), rotation=(math.radians(90), 0.0, 0.0))
    tri = bpy.context.active_object; tri.name = f"{name}_tri"; tri.data.materials.append(yel_m)
    if outline > 0:
        add_outline(tri, outline * 0.55)
    tri.parent = root
    lbl = make_label_3d(f"{name}_lbl", title, (0, -sy * 0.54, sz * 0.0), sx * 0.085, PLUM_INK); lbl.parent = root
    return root


def make_hazard_button(name, loc, radius=0.14, outline=0.010):
    """Glowing red emergency button inside yellow-black hazard ring (exact rick3/f_001 "fired"!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    base_m = mat_graphic_flat(f"{name}_base", (0.48, 0.50, 0.54), rough=0.5)
    ring_m = mat_graphic_flat(f"{name}_ring", (0.95, 0.76, 0.08), rough=0.45)

    # Glowing hot ruby-red dome button (calibrated for Standard: rich red, never clipped white!)
    btn_m, N, L = _new_mat(f"{name}_redglow")
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (0.72, 0.03, 0.02, 1.0)
    bs.inputs["Roughness"].default_value = 0.20
    bs.inputs["Emission Color"].default_value = (0.98, 0.08, 0.03, 1.0)
    bs.inputs["Emission Strength"].default_value = 1.25
    L.new(bs.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])

    pl = make_box(f"{name}_plate", (0, 0, 0.02), (radius * 2.7, radius * 2.4, 0.04), base_m, bevel=0.008, outline=outline)
    pl.parent = root
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius * 1.15, depth=0.025, location=(0, 0, 0.048))
    rg = bpy.context.active_object; rg.name = f"{name}_rg"; rg.data.materials.append(ring_m); add_outline(rg, outline * 0.7)
    rg.parent = root
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=radius * 0.88, location=(0, 0, 0.052))
    dm = bpy.context.active_object; dm.name = f"{name}_dome"; dm.scale = (1.0, 1.0, 0.55)
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); dm.data.materials.append(btn_m)
    dm.parent = root
    ld = bpy.data.lights.new(f"{name}_glowL", type="POINT"); ld.energy = 12.0; ld.color = (1.0, 0.14, 0.05); ld.shadow_soft_size = 0.10
    lo = bpy.data.objects.new(f"{name}_glowL", ld); _link(lo); lo.location = (0, 0, 0.16); lo.parent = root
    return root
