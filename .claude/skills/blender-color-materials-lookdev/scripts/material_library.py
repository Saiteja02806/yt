r"""Blender 4.2 Studio-Grade Procedural + 1K CC0 PBR Material & Biome Lighting Library.

Calibrated from forensic analysis of 3 viral 'Mildly Elsewhere' 3D explainers:
  - Video 1 (Temperate Suburban / Flooded Basement): wood, silty/clear water, hollow CMU, damp slab, 5-band soil, car clearcoat
  - Video 2 (Tropical Island / Crab Tunnels): weathered aggregate asphalt, translucent 3-tier foliage, glossy jittered swarm chitin, moonlit ocean
  - Video 3 (High-Key Sahara / Desert Oasis): rippled dune sand, glossy wet capillary cutaway, olive date palms, turquoise aquifer water

Every material obeys the 4-Channel Realism Law:
  1. Multi-scale Albedo Variation (true linear values converted from sRGB)
  2. Spatially Varying Roughness Map (varnish vs pore, wet puddle vs dry concrete, oil stain vs scuff)
  3. Dual-scale Bump / Normal Relief (macro seams/swells/aggregate + micro fibers/grit/ripples)
  4. Ambient Occlusion Cavity Darkening (ShaderNodeAmbientOcclusion multiplied into Base Color)
"""
import math
import os
import bpy


# ---------------------------------------------------------------------------
# Color Math Helpers (NEVER paste raw sRGB values directly into Blender!)
# ---------------------------------------------------------------------------
def srgb_ch_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def srgb_to_linear(r: float, g: float, b: float):
    if max(r, g, b) > 1.0:
        r, g, b = r / 255.0, g / 255.0, b / 255.0
    return (srgb_ch_to_linear(r), srgb_ch_to_linear(g), srgb_ch_to_linear(b))


def hex_to_linear(hex_str: str):
    h = hex_str.strip().lstrip("#")
    return srgb_to_linear(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


# ---------------------------------------------------------------------------
# Node Graph Plumbing Helpers (Blender 4.2 safe)
# ---------------------------------------------------------------------------
def _new_mat(name: str):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    out.location = (640, 0)
    bsdf.location = (300, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m, nt, bsdf, out


def _mix_rgba(nt, blend_type: str, fac, a, b):
    """Blender 4.2 ShaderNodeMix (RGBA) using unambiguous socket indices."""
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.blend_type = blend_type
    mx.clamp_factor = True
    mx.clamp_result = True
    if isinstance(fac, (int, float)):
        mx.inputs[0].default_value = float(fac)
    else:
        nt.links.new(fac, mx.inputs[0])
    if isinstance(a, tuple):
        mx.inputs[6].default_value = a if len(a) == 4 else (*a, 1.0)
    else:
        nt.links.new(a, mx.inputs[6])
    if isinstance(b, tuple):
        mx.inputs[7].default_value = b if len(b) == 4 else (*b, 1.0)
    else:
        nt.links.new(b, mx.inputs[7])
    return mx.outputs[2]


def _map_range(nt, val_sock, fmin, fmax, tmin, tmax, clamp=True):
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.clamp = clamp
    mr.inputs["From Min"].default_value = fmin
    mr.inputs["From Max"].default_value = fmax
    mr.inputs["To Min"].default_value = tmin
    mr.inputs["To Max"].default_value = tmax
    nt.links.new(val_sock, mr.inputs["Value"])
    return mr.outputs["Result"]


def _apply_ao(nt, color_sock, distance=0.35, strength=0.45, samples=8):
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = samples
    ao.inputs["Distance"].default_value = distance
    ao_ramp = nt.nodes.new("ShaderNodeValToRGB")
    ao_ramp.color_ramp.elements[0].position = 0.08
    ao_ramp.color_ramp.elements[0].color = (0.18, 0.15, 0.12, 1.0)
    ao_ramp.color_ramp.elements[1].position = 0.92
    ao_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])
    return _mix_rgba(nt, "MULTIPLY", strength, color_sock, ao_ramp.outputs["Color"])


def _bump(nt, height_sock, strength=0.25, distance=0.01, normal_in=None):
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    bp.inputs["Distance"].default_value = distance
    nt.links.new(height_sock, bp.inputs["Height"])
    if normal_in is not None:
        nt.links.new(normal_in, bp.inputs["Normal"])
    return bp.outputs["Normal"]


# ---------------------------------------------------------------------------
# 0. REAL 1K CC0 IMAGE PBR MATERIAL LOADER (ambientCG / Poly Haven)
# ---------------------------------------------------------------------------
def make_pbr_image_material(
    name: str,
    color_path: str = "",
    rough_path: str = "",
    normal_path: str = "",
    uv_scale=(1.0, 1.0, 1.0),
    rough_min=0.15,
    rough_max=0.90,
    normal_strength=0.85,
    ao_strength=0.42,
    use_box_projection=False,
):
    """Wire real 1K CC0 PBR maps (Color + Roughness + Normal) with AO crevice grounding."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = uv_scale
    nt.links.new(tc.outputs["Object" if use_box_projection else "UV"], mp.inputs["Vector"])

    def _load(path, colorspace):
        img = bpy.data.images.load(path, check_existing=True)
        img.colorspace_settings.name = colorspace
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        if use_box_projection:
            tex.projection = "BOX"
            tex.projection_blend = 0.2
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        return tex

    if color_path and os.path.exists(color_path):
        c_tex = _load(color_path, "sRGB")
        nt.links.new(_apply_ao(nt, c_tex.outputs["Color"], distance=0.35, strength=ao_strength), bsdf.inputs["Base Color"])

    if rough_path and os.path.exists(rough_path):
        r_tex = _load(rough_path, "Non-Color")
        nt.links.new(_map_range(nt, r_tex.outputs["Color"], 0.0, 1.0, rough_min, rough_max), bsdf.inputs["Roughness"])

    if normal_path and os.path.exists(normal_path):
        n_tex = _load(normal_path, "Non-Color")
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = normal_strength
        nt.links.new(n_tex.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------
# 1. WOOD MATERIALS (Authentic Fibrous Plank Wood — ZERO Zebra Stripes!)
# ---------------------------------------------------------------------------
def make_plank_wood(
    name="WorkbenchWood",
    honey_hex="#C87A38",
    mid_hex="#9E5624",
    dark_hex="#4F260F",
    plank_width=0.24,
    grain_scale=3.8,
    varnish_rough_min=0.26,
    grain_rough_max=0.74,
    along_axis="X",
    add_oil_and_scuffs=True,
):
    """Natural aged plank wood with dark plank seams, long directional fibrous grain (stretched Noise,
    never periodic sine-wave zebra stripes!), oil-stain darkening, dusty paint scuffs, and varnish roughness."""
    m, nt, bsdf, _ = _new_mat(name)
    c_hi = hex_to_linear(honey_hex)
    c_md = hex_to_linear(mid_hex)
    c_dk = hex_to_linear(dark_hex)
    c_dust = hex_to_linear("#D6C4A8")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    if along_axis.upper() == "X":
        nt.links.new(sep.outputs["X"], comb.inputs["X"])
        nt.links.new(sep.outputs["Y"], comb.inputs["Y"])
    else:
        nt.links.new(sep.outputs["Y"], comb.inputs["X"])
        nt.links.new(sep.outputs["X"], comb.inputs["Y"])

    # Plank boards + dark recessed seams
    planks = nt.nodes.new("ShaderNodeTexBrick")
    planks.offset = 0.42
    planks.inputs["Scale"].default_value = 1.0 / max(0.05, plank_width)
    planks.inputs["Brick Width"].default_value = 7.5
    planks.inputs["Row Height"].default_value = 1.0
    planks.inputs["Mortar Size"].default_value = 0.015
    planks.inputs["Mortar Smooth"].default_value = 0.12
    planks.inputs["Color1"].default_value = (1.00, 0.98, 0.95, 1.0)
    planks.inputs["Color2"].default_value = (0.78, 0.72, 0.66, 1.0)
    planks.inputs["Mortar"].default_value = (0.10, 0.06, 0.03, 1.0)
    nt.links.new(comb.outputs["Vector"], planks.inputs["Vector"])

    # Long anisotropic wood fiber coordinates (18:1 stretch along board grain!)
    mp_grain = nt.nodes.new("ShaderNodeMapping")
    mp_grain.inputs["Scale"].default_value = (0.75, 13.5, 1.5) if along_axis.upper() == "X" else (13.5, 0.75, 1.5)
    nt.links.new(tc.outputs["Object"], mp_grain.inputs["Vector"])

    # Broad organic cathedral grain (low distortion Noise — natural wood look, zero zebra!)
    nz_broad = nt.nodes.new("ShaderNodeTexNoise")
    nz_broad.inputs["Scale"].default_value = grain_scale * 0.75
    nz_broad.inputs["Detail"].default_value = 8.0
    nz_broad.inputs["Roughness"].default_value = 0.62
    nz_broad.inputs["Distortion"].default_value = 0.65
    nt.links.new(mp_grain.outputs["Vector"], nz_broad.inputs["Vector"])

    # Fine splinter/fiber micro-pores
    nz_fine = nt.nodes.new("ShaderNodeTexNoise")
    nz_fine.inputs["Scale"].default_value = grain_scale * 3.8
    nz_fine.inputs["Detail"].default_value = 10.0
    nz_fine.inputs["Roughness"].default_value = 0.74
    nz_fine.inputs["Distortion"].default_value = 0.25
    nt.links.new(mp_grain.outputs["Vector"], nz_fine.inputs["Vector"])

    # Blend broad + fine grain smoothly (keeps midtone rich, only thin streaks drop dark!)
    m_fine = nt.nodes.new("ShaderNodeMath")
    m_fine.operation = "MULTIPLY"
    m_fine.inputs[1].default_value = 0.35
    nt.links.new(nz_fine.outputs["Fac"], m_fine.inputs[0])
    grain = nt.nodes.new("ShaderNodeMath")
    grain.operation = "MULTIPLY_ADD"
    grain.inputs[1].default_value = 0.65
    nt.links.new(nz_broad.outputs["Fac"], grain.inputs[0])
    nt.links.new(m_fine.outputs["Value"], grain.inputs[2])

    rmp = nt.nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.26; rmp.color_ramp.elements[0].color = (*c_dk, 1.0)
    e1 = rmp.color_ramp.elements.new(0.46); e1.color = (*c_md, 1.0)
    rmp.color_ramp.elements[2].position = 0.78; rmp.color_ramp.elements[2].color = (*c_hi, 1.0)
    nt.links.new(grain.outputs["Value"], rmp.inputs["Fac"])

    col = _mix_rgba(nt, "MULTIPLY", 0.90, rmp.outputs["Color"], planks.outputs["Color"])

    # Optional realistic workshop wear: dark glossy oil blotches + matte pale sawdust scuffs
    r_base = _map_range(nt, grain.outputs["Value"], 0.25, 0.78, grain_rough_max, varnish_rough_min)
    if add_oil_and_scuffs:
        nz_oil = nt.nodes.new("ShaderNodeTexNoise")
        nz_oil.inputs["Scale"].default_value = 1.9
        nz_oil.inputs["Detail"].default_value = 5.0
        nt.links.new(tc.outputs["Object"], nz_oil.inputs["Vector"])
        oil_mask = _map_range(nt, nz_oil.outputs["Fac"], 0.64, 0.78, 0.0, 0.45)
        col = _mix_rgba(nt, "MULTIPLY", oil_mask, col, (0.38, 0.28, 0.20, 1.0))

        nz_scuff = nt.nodes.new("ShaderNodeTexNoise")
        nz_scuff.inputs["Scale"].default_value = 5.5
        nz_scuff.inputs["Detail"].default_value = 8.0
        nt.links.new(tc.outputs["Object"], nz_scuff.inputs["Vector"])
        scuff_mask = _map_range(nt, nz_scuff.outputs["Fac"], 0.70, 0.80, 0.0, 0.26)
        col = _mix_rgba(nt, "MIX", scuff_mask, col, c_dust)

        # Oil glosses surface; dust raises roughness
        r_oil = _map_range(nt, oil_mask, 0.0, 0.45, 0.0, -0.14)
        r_scuff = _map_range(nt, scuff_mask, 0.0, 0.26, 0.0, 0.28)
        r1 = nt.nodes.new("ShaderNodeMath"); r1.operation = "ADD"; r1.use_clamp = True
        nt.links.new(r_base, r1.inputs[0]); nt.links.new(r_oil, r1.inputs[1])
        r2 = nt.nodes.new("ShaderNodeMath"); r2.operation = "ADD"; r2.use_clamp = True
        nt.links.new(r1.outputs["Value"], r2.inputs[0]); nt.links.new(r_scuff, r2.inputs[1])
        nt.links.new(r2.outputs["Value"], bsdf.inputs["Roughness"])
    else:
        nt.links.new(r_base, bsdf.inputs["Roughness"])

    nt.links.new(_apply_ao(nt, col, distance=0.28, strength=0.48), bsdf.inputs["Base Color"])
    bsdf.inputs["Coat Weight"].default_value = 0.26
    bsdf.inputs["Coat Roughness"].default_value = 0.22
    bsdf.inputs["Specular IOR Level"].default_value = 0.55

    bp_grain = _bump(nt, grain.outputs["Value"], strength=0.16, distance=0.004)
    bp_seam = _bump(nt, planks.outputs["Fac"], strength=0.42, distance=0.007, normal_in=bp_grain)
    nt.links.new(bp_seam, bsdf.inputs["Normal"])
    return m


def make_structural_lumber(name="JoistPine"):
    return make_plank_wood(
        name=name,
        honey_hex="#D6B27A",
        mid_hex="#B88E56",
        dark_hex="#73512B",
        plank_width=0.65,
        grain_scale=3.0,
        varnish_rough_min=0.58,
        grain_rough_max=0.88,
        along_axis="X",
        add_oil_and_scuffs=False,
    )


# ---------------------------------------------------------------------------
# 2. WATER MATERIALS (Silty Flood, Clear Cutaway + IOR 1.03 Slice, Moonlit Ocean)
# ---------------------------------------------------------------------------
def make_muddy_water(
    name="MuddyFloodWater",
    silt_hex="#685A45",
    deep_hex="#3B3122",
    wave_scale=3.2,
    ripple_scale=22.0,
    frame_end=418,
):
    """Opaque sunlit silty floodwater (Transmission=0, IOR=1.333, Roughness 0.03-0.08, Coat 0.85)
    with flow-stretched waves + fine chop so Fresnel mirrors sky & trees realistically."""
    m, nt, bsdf, _ = _new_mat(name)
    c_silt = hex_to_linear(silt_hex)
    c_deep = hex_to_linear(deep_hex)
    c_foam = hex_to_linear("#B8A88E")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp1 = nt.nodes.new("ShaderNodeMapping")
    mp1.inputs["Scale"].default_value = (1.2, 4.5, 1.0)
    mp2 = nt.nodes.new("ShaderNodeMapping")
    nt.links.new(tc.outputs["Object"], mp1.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], mp2.inputs["Vector"])

    if frame_end and frame_end > 1:
        mp1.inputs["Location"].default_value = (0, 0, 0); mp1.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp1.inputs["Location"].default_value = (0.4, 2.2, 0.1); mp1.inputs["Location"].keyframe_insert("default_value", frame=frame_end)
        mp2.inputs["Location"].default_value = (0, 0, 0); mp2.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp2.inputs["Location"].default_value = (-1.6, 1.8, 0.4); mp2.inputs["Location"].keyframe_insert("default_value", frame=frame_end)

    nz_flow = nt.nodes.new("ShaderNodeTexNoise")
    nz_flow.inputs["Scale"].default_value = wave_scale
    nz_flow.inputs["Detail"].default_value = 6.0
    nz_flow.inputs["Distortion"].default_value = 1.6
    nt.links.new(mp1.outputs["Vector"], nz_flow.inputs["Vector"])

    nz_chop = nt.nodes.new("ShaderNodeTexNoise")
    nz_chop.inputs["Scale"].default_value = ripple_scale
    nz_chop.inputs["Detail"].default_value = 7.0
    nt.links.new(mp2.outputs["Vector"], nz_chop.inputs["Vector"])

    # Silt turbidity + faint current foam streaks
    col = _mix_rgba(nt, "MIX", nz_flow.outputs["Fac"], c_deep, c_silt)
    foam_mask = _map_range(nt, nz_flow.outputs["Fac"], 0.72, 0.84, 0.0, 0.35)
    col = _mix_rgba(nt, "MIX", foam_mask, col, c_foam)
    nt.links.new(col, bsdf.inputs["Base Color"])

    r_map = _map_range(nt, foam_mask, 0.0, 0.35, 0.04, 0.28)
    nt.links.new(r_map, bsdf.inputs["Roughness"])
    bsdf.inputs["IOR"].default_value = 1.333
    bsdf.inputs["Specular IOR Level"].default_value = 0.88
    bsdf.inputs["Coat Weight"].default_value = 0.85
    bsdf.inputs["Coat Roughness"].default_value = 0.025

    bp1 = _bump(nt, nz_flow.outputs["Fac"], strength=0.12, distance=0.02)
    bp2 = _bump(nt, nz_chop.outputs["Fac"], strength=0.05, distance=0.006, normal_in=bp1)
    nt.links.new(bp2, bsdf.inputs["Normal"])
    return m


def make_clear_water(
    name="CleanCutawayWater",
    tint_hex="#346D6A",
    surface_hex="#CBEBE7",
    wave_scale=4.2,
    ripple_scale=18.0,
    absorption_density=0.42,
    frame_end=418,
    alpha_eevee=0.42,
    cutaway_front_face=False,
):
    """Crystal-clear deep emerald-teal water.
    Set cutaway_front_face=True on vertical glass-cut slices to use IOR 1.03 (eliminates black TIR!)."""
    m, nt, bsdf, out = _new_mat(name)
    c_surf = hex_to_linear(surface_hex)
    c_abs = hex_to_linear(tint_hex)

    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "BLENDED"
    if hasattr(m, "use_raytrace_refraction"):
        m.use_raytrace_refraction = True

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    if frame_end and frame_end > 1:
        mp.inputs["Location"].default_value = (0, 0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp.inputs["Location"].default_value = (1.5, 1.0, 0.2); mp.inputs["Location"].keyframe_insert("default_value", frame=frame_end)

    nz_swell = nt.nodes.new("ShaderNodeTexNoise")
    nz_swell.inputs["Scale"].default_value = wave_scale
    nz_swell.inputs["Detail"].default_value = 4.0
    nt.links.new(mp.outputs["Vector"], nz_swell.inputs["Vector"])

    nz_rip = nt.nodes.new("ShaderNodeTexNoise")
    nz_rip.inputs["Scale"].default_value = ripple_scale
    nz_rip.inputs["Detail"].default_value = 6.0
    nt.links.new(mp.outputs["Vector"], nz_rip.inputs["Vector"])

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.26
    nt.links.new(_mix_rgba(nt, "MIX", lw.outputs["Facing"], c_abs, c_surf), bsdf.inputs["Base Color"])

    if cutaway_front_face:
        bsdf.inputs["IOR"].default_value = 1.03
        bsdf.inputs["Alpha"].default_value = min(0.35, alpha_eevee)
    else:
        bsdf.inputs["IOR"].default_value = 1.333
        nt.links.new(_map_range(nt, lw.outputs["Fresnel"], 0.0, 1.0, alpha_eevee, 0.86), bsdf.inputs["Alpha"])

    nt.links.new(_map_range(nt, nz_rip.outputs["Fac"], 0.2, 0.8, 0.02, 0.055), bsdf.inputs["Roughness"])
    bsdf.inputs["Transmission Weight"].default_value = 0.88
    bsdf.inputs["Coat Weight"].default_value = 0.95
    bsdf.inputs["Coat Roughness"].default_value = 0.015

    bp1 = _bump(nt, nz_swell.outputs["Fac"], strength=0.09 if not cutaway_front_face else 0.02, distance=0.016)
    bp2 = _bump(nt, nz_rip.outputs["Fac"], strength=0.04 if not cutaway_front_face else 0.01, distance=0.005, normal_in=bp1)
    nt.links.new(bp2, bsdf.inputs["Normal"])

    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (*c_abs, 1.0)
    vol.inputs["Density"].default_value = absorption_density
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return m


def make_moonlit_ocean(name="MoonlitOcean", frame_end=418):
    """Deep navy-indigo night ocean with horizontal swell waves aligned to catch silver moon glitter."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.35, 3.8, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    if frame_end and frame_end > 1:
        mp.inputs["Location"].default_value = (0, 0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp.inputs["Location"].default_value = (0, -2.5, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=frame_end)

    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"; wv.bands_direction = "Y"
    wv.inputs["Scale"].default_value = 4.2; wv.inputs["Distortion"].default_value = 2.8; wv.inputs["Detail"].default_value = 5.0
    nt.links.new(mp.outputs["Vector"], wv.inputs["Vector"])

    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 26.0; nz.inputs["Detail"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    nt.links.new(_mix_rgba(nt, "MIX", wv.outputs["Fac"], hex_to_linear("#0E1D29"), hex_to_linear("#1E384E")), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, 0.03, 0.11), bsdf.inputs["Roughness"])
    bsdf.inputs["IOR"].default_value = 1.333
    bsdf.inputs["Coat Weight"].default_value = 1.0; bsdf.inputs["Coat Roughness"].default_value = 0.03

    bp1 = _bump(nt, wv.outputs["Fac"], strength=0.22, distance=0.04)
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.06, distance=0.008, normal_in=bp1), bsdf.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------
# 3. SOIL, GRAVEL, DESERT SAND & ASPHALT ROAD MATERIALS
# ---------------------------------------------------------------------------
def make_layered_soil(
    name="CutawaySoilStrata",
    z_top=1.5,
    z_bottom=-1.5,
    wet_band_frac=0.66,
):
    """5-band realistic geological cutaway soil (NO uniform corduroy wave stripes!):
      1. Dark wet organic topsoil
      2. Mottled golden-tan sandy middle band (localized horizontal bedding ONLY here!)
      3. Glossy wet capillary flood-seepage umber band (Roughness 0.16, Coat 0.75!)
      4. Pitted deep subsoil clay with scattered bright quartz mineral specks + vertical seepage drips."""
    m, nt, bsdf, _ = _new_mat(name)
    c_top  = hex_to_linear("#362214")
    c_sand = hex_to_linear("#A68452")
    c_wet  = hex_to_linear("#452B15")
    c_deep = hex_to_linear("#5B4536")
    c_spec = hex_to_linear("#D6CCB8")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])

    nz_warp = nt.nodes.new("ShaderNodeTexNoise")
    nz_warp.inputs["Scale"].default_value = 1.3; nz_warp.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], nz_warp.inputs["Vector"])

    z_norm = _map_range(nt, sep.outputs["Z"], z_bottom, z_top, 0.0, 1.0)
    w_off = _map_range(nt, nz_warp.outputs["Fac"], 0.0, 1.0, -0.045, 0.045)
    z_w = nt.nodes.new("ShaderNodeMath"); z_w.operation = "ADD"; z_w.use_clamp = True
    nt.links.new(z_norm, z_w.inputs[0]); nt.links.new(w_off, z_w.inputs[1])

    # Crisp geological strata bands
    strata = nt.nodes.new("ShaderNodeValToRGB")
    cr = strata.color_ramp
    cr.elements[0].position = 0.00; cr.elements[0].color = (*c_deep, 1.0)
    cr.elements[1].position = 0.40; cr.elements[1].color = (*c_sand, 1.0)
    e2 = cr.elements.new(max(0.50, wet_band_frac - 0.07)); e2.color = (*c_wet, 1.0)
    e3 = cr.elements.new(min(0.88, wet_band_frac + 0.09)); e3.color = (*c_wet, 1.0)
    e4 = cr.elements.new(0.95); e4.color = (*c_top, 1.0)
    nt.links.new(z_w.outputs["Value"], strata.inputs["Fac"])

    # Organic earth mottling + deep pebble dimples + tiny white mineral specks + vertical seepage drips
    nz_mottle = nt.nodes.new("ShaderNodeTexNoise")
    nz_mottle.inputs["Scale"].default_value = 4.2; nz_mottle.inputs["Detail"].default_value = 9.0; nz_mottle.inputs["Roughness"].default_value = 0.72
    nt.links.new(tc.outputs["Object"], nz_mottle.inputs["Vector"])

    vor_pore = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_pore.inputs["Scale"].default_value = 32.0
    nt.links.new(tc.outputs["Object"], vor_pore.inputs["Vector"])
    speck_mask = _map_range(nt, vor_pore.outputs["Distance"], 0.0, 0.14, 0.55, 0.0)

    mp_drip = nt.nodes.new("ShaderNodeMapping"); mp_drip.inputs["Scale"].default_value = (12.0, 12.0, 0.65)
    nt.links.new(tc.outputs["Object"], mp_drip.inputs["Vector"])
    nz_drip = nt.nodes.new("ShaderNodeTexNoise")
    nz_drip.inputs["Scale"].default_value = 2.6; nz_drip.inputs["Detail"].default_value = 6.0
    nt.links.new(mp_drip.outputs["Vector"], nz_drip.inputs["Vector"])
    drip_mask = _map_range(nt, nz_drip.outputs["Fac"], 0.62, 0.78, 0.0, 0.45)

    col = _mix_rgba(nt, "OVERLAY", 0.30, strata.outputs["Color"], nz_mottle.outputs["Color"])
    col = _mix_rgba(nt, "MULTIPLY", drip_mask, col, (0.45, 0.38, 0.32, 1.0))
    col = _mix_rgba(nt, "MIX", speck_mask, col, c_spec)
    nt.links.new(_apply_ao(nt, col, distance=0.45, strength=0.52), bsdf.inputs["Base Color"])

    # Glossy wet capillary band gleams (R=0.18, Coat=0.72) while dry sand/deep subsoil stays matte (R=0.84)
    wet_band = nt.nodes.new("ShaderNodeValToRGB")
    wc = wet_band.color_ramp
    wc.elements[0].position = max(0.05, wet_band_frac - 0.14); wc.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    w1 = wc.elements.new(wet_band_frac); w1.color = (1.0, 1.0, 1.0, 1.0)
    wc.elements[2].position = min(0.95, wet_band_frac + 0.14); wc.elements[2].color = (0.0, 0.0, 0.0, 1.0)
    nt.links.new(z_w.outputs["Value"], wet_band.inputs["Fac"])

    nt.links.new(_map_range(nt, wet_band.outputs["Color"], 0.0, 1.0, 0.84, 0.18), bsdf.inputs["Roughness"])
    nt.links.new(_map_range(nt, wet_band.outputs["Color"], 0.0, 1.0, 0.0, 0.72), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.08

    bp1 = _bump(nt, nz_mottle.outputs["Fac"], strength=0.34, distance=0.015)
    bp2 = _bump(nt, vor_pore.outputs["Distance"], strength=0.28, distance=0.008, normal_in=bp1)
    nt.links.new(bp2, bsdf.inputs["Normal"])
    return m


def make_gravel_bed(name="CrushedGravel", scale=55.0):
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])

    rmp = nt.nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.10; rmp.color_ramp.elements[0].color = (*hex_to_linear("#262523"), 1.0)
    e1 = rmp.color_ramp.elements.new(0.52); e1.color = (*hex_to_linear("#6E6A63"), 1.0)
    rmp.color_ramp.elements[2].position = 0.86; rmp.color_ramp.elements[2].color = (*hex_to_linear("#B8B2A6"), 1.0)
    nt.links.new(vor.outputs["Color"], rmp.inputs["Fac"])

    nt.links.new(_apply_ao(nt, rmp.outputs["Color"], distance=0.25, strength=0.55), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, vor.outputs["Distance"], 0.0, 0.8, 0.76, 0.94), bsdf.inputs["Roughness"])
    nt.links.new(_bump(nt, vor.outputs["Distance"], strength=0.72, distance=0.018), bsdf.inputs["Normal"])
    return m


def make_chipped_asphalt(name="WeatheredAsphalt", sunlit_hex="#7F888C", wear_hex="#4A4F54"):
    """Sun-bleached medium-cool gray road asphalt (NEVER pitch black!) with longitudinal tire wear
    and high-frequency crushed-stone aggregate bump that holds up at 4cm worm's-eye close-ups."""
    m, nt, bsdf, _ = _new_mat(name)
    c_sun = hex_to_linear(sunlit_hex)
    c_wear = hex_to_linear(wear_hex)

    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz_mac = nt.nodes.new("ShaderNodeTexNoise")
    nz_mac.inputs["Scale"].default_value = 0.9; nz_mac.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], nz_mac.inputs["Vector"])

    vor_agg = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_agg.inputs["Scale"].default_value = 65.0
    nt.links.new(tc.outputs["Object"], vor_agg.inputs["Vector"])

    nz_grit = nt.nodes.new("ShaderNodeTexNoise")
    nz_grit.inputs["Scale"].default_value = 42.0; nz_grit.inputs["Detail"].default_value = 10.0; nz_grit.inputs["Roughness"].default_value = 0.78
    nt.links.new(tc.outputs["Object"], nz_grit.inputs["Vector"])

    col = _mix_rgba(nt, "MIX", nz_mac.outputs["Fac"], c_wear, c_sun)
    col = _mix_rgba(nt, "OVERLAY", 0.32, col, vor_agg.outputs["Color"])
    nt.links.new(_apply_ao(nt, col, distance=0.30, strength=0.45), bsdf.inputs["Base Color"])

    # Stone chips catch subtle grazing specular (0.48) vs matte tar binder (0.88)
    nt.links.new(_map_range(nt, vor_agg.outputs["Distance"], 0.1, 0.75, 0.48, 0.88), bsdf.inputs["Roughness"])
    bp1 = _bump(nt, vor_agg.outputs["Distance"], strength=0.48, distance=0.008)
    nt.links.new(_bump(nt, nz_grit.outputs["Fac"], strength=0.25, distance=0.004, normal_in=bp1), bsdf.inputs["Normal"])
    return m


def make_rippled_desert_sand(name="SaharaDuneSand", gold_hex="#DFA365", ochre_hex="#CD8E3C"):
    """Wind-sculpted golden desert sand with fine parallel windward ripples catching raking sun."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"; wv.bands_direction = "X"
    wv.inputs["Scale"].default_value = 38.0; wv.inputs["Distortion"].default_value = 2.8; wv.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])

    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.35; nz.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    col = _mix_rgba(nt, "MIX", nz.outputs["Fac"], hex_to_linear(ochre_hex), hex_to_linear(gold_hex))
    nt.links.new(_apply_ao(nt, col, distance=0.40, strength=0.35), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, wv.outputs["Fac"], 0.0, 1.0, 0.84, 0.94), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.28
    nt.links.new(_bump(nt, wv.outputs["Fac"], strength=0.28, distance=0.018), bsdf.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------
# 4. CONCRETE, TRIPLANAR CINDERBLOCK WITH SEEPAGE & CLAPBOARD SIDING
# ---------------------------------------------------------------------------
def make_cinderblock(
    name="CinderblockWall",
    plane="AUTO",
    block_hex="#B8A890",
    mortar_hex="#3D372E",
    scale=3.0,
    seepage_amount=0.48,
):
    """Porous cinderblock with AUTO triplanar horizontal courses (zero stretching on X OR Y walls!),
    sharp mortar bump + AO, and vertical dark-wet seepage streaks (darker AND shiny!)."""
    m, nt, bsdf, _ = _new_mat(name)
    c_blk = hex_to_linear(block_hex)
    c_blk2 = tuple(c * 0.88 for c in c_blk)
    c_mrt = hex_to_linear(mortar_hex)
    c_wet = tuple(c * 0.56 for c in c_blk)

    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])

    def _brick_uv(horiz_sock):
        comb = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(horiz_sock, comb.inputs["X"])
        nt.links.new(sep.outputs["Z"], comb.inputs["Y"])
        br = nt.nodes.new("ShaderNodeTexBrick")
        br.inputs["Scale"].default_value = scale
        br.inputs["Brick Width"].default_value = 0.78
        br.inputs["Row Height"].default_value = 0.34
        br.inputs["Mortar Size"].default_value = 0.022
        br.inputs["Mortar Smooth"].default_value = 0.08
        br.inputs["Color1"].default_value = (*c_blk, 1.0)
        br.inputs["Color2"].default_value = (*c_blk2, 1.0)
        br.inputs["Mortar"].default_value = (*c_mrt, 1.0)
        nt.links.new(comb.outputs["Vector"], br.inputs["Vector"])
        return br

    if plane.upper() == "AUTO":
        # Pick horizontal axis automatically from Geometry Normal: |Nx| > |Ny| -> use Y, else X!
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        sn = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(geo.outputs["Normal"], sn.inputs["Vector"])
        ax = nt.nodes.new("ShaderNodeMath"); ax.operation = "ABSOLUTE"; nt.links.new(sn.outputs["X"], ax.inputs[0])
        ay = nt.nodes.new("ShaderNodeMath"); ay.operation = "ABSOLUTE"; nt.links.new(sn.outputs["Y"], ay.inputs[0])
        gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"
        nt.links.new(ax.outputs["Value"], gt.inputs[0]); nt.links.new(ay.outputs["Value"], gt.inputs[1])

        br_xz = _brick_uv(sep.outputs["X"])
        br_yz = _brick_uv(sep.outputs["Y"])
        br_col = _mix_rgba(nt, "MIX", gt.outputs["Value"], br_xz.outputs["Color"], br_yz.outputs["Color"])
        mf = nt.nodes.new("ShaderNodeMix"); mf.data_type = "FLOAT"
        nt.links.new(gt.outputs["Value"], mf.inputs[0])
        nt.links.new(br_xz.outputs["Fac"], mf.inputs[2]); nt.links.new(br_yz.outputs["Fac"], mf.inputs[3])
        br_fac = mf.outputs[0]
    else:
        br = _brick_uv(sep.outputs["Y"] if plane.upper() == "YZ" else sep.outputs["X"])
        br_col = br.outputs["Color"]
        br_fac = br.outputs["Fac"]

    nz_grit = nt.nodes.new("ShaderNodeTexNoise")
    nz_grit.inputs["Scale"].default_value = 42.0; nz_grit.inputs["Detail"].default_value = 10.0; nz_grit.inputs["Roughness"].default_value = 0.76
    nt.links.new(tc.outputs["Object"], nz_grit.inputs["Vector"])

    mp_seep = nt.nodes.new("ShaderNodeMapping"); mp_seep.inputs["Scale"].default_value = (6.5, 6.5, 0.55)
    nt.links.new(tc.outputs["Object"], mp_seep.inputs["Vector"])
    nz_seep = nt.nodes.new("ShaderNodeTexNoise")
    nz_seep.inputs["Scale"].default_value = 2.4; nz_seep.inputs["Detail"].default_value = 7.0; nz_seep.inputs["Distortion"].default_value = 0.45
    nt.links.new(mp_seep.outputs["Vector"], nz_seep.inputs["Vector"])
    seep_mask = _map_range(nt, nz_seep.outputs["Fac"], 0.56 - 0.18 * seepage_amount, 0.74, 0.0, seepage_amount)

    c_grit = _mix_rgba(nt, "MULTIPLY", 0.22, br_col, nz_grit.outputs["Color"])
    c_seep = _mix_rgba(nt, "MIX", seep_mask, c_grit, c_wet)
    nt.links.new(_apply_ao(nt, c_seep, distance=0.35, strength=0.48), bsdf.inputs["Base Color"])

    nt.links.new(_map_range(nt, seep_mask, 0.0, 0.85, 0.86, 0.16), bsdf.inputs["Roughness"])
    nt.links.new(_map_range(nt, seep_mask, 0.0, 0.85, 0.0, 0.55), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.08

    bp_grit = _bump(nt, nz_grit.outputs["Fac"], strength=0.18, distance=0.004)
    nt.links.new(_bump(nt, br_fac, strength=0.48, distance=0.014, normal_in=bp_grit), bsdf.inputs["Normal"])
    return m


def make_damp_concrete(name="DampConcreteFloor", dry_hex="#827968", wet_hex="#3E382D", puddle_amount=0.58):
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz_pud = nt.nodes.new("ShaderNodeTexNoise")
    nz_pud.inputs["Scale"].default_value = 1.3; nz_pud.inputs["Detail"].default_value = 6.0; nz_pud.inputs["Roughness"].default_value = 0.62
    nt.links.new(tc.outputs["Object"], nz_pud.inputs["Vector"])

    nz_grit = nt.nodes.new("ShaderNodeTexNoise")
    nz_grit.inputs["Scale"].default_value = 30.0; nz_grit.inputs["Detail"].default_value = 10.0; nz_grit.inputs["Roughness"].default_value = 0.72
    nt.links.new(tc.outputs["Object"], nz_grit.inputs["Vector"])

    wet_mask = _map_range(nt, nz_pud.outputs["Fac"], 0.62 - 0.25 * puddle_amount, 0.78, 0.0, 1.0)
    col = _mix_rgba(nt, "MIX", wet_mask, hex_to_linear(dry_hex), hex_to_linear(wet_hex))
    col = _mix_rgba(nt, "OVERLAY", 0.18, col, nz_grit.outputs["Color"])
    nt.links.new(_apply_ao(nt, col, distance=0.45, strength=0.52), bsdf.inputs["Base Color"])

    nt.links.new(_map_range(nt, wet_mask, 0.0, 1.0, 0.80, 0.10), bsdf.inputs["Roughness"])
    nt.links.new(_map_range(nt, wet_mask, 0.0, 1.0, 0.0, 0.82), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.04
    nt.links.new(_bump(nt, nz_grit.outputs["Fac"], strength=0.18, distance=0.005), bsdf.inputs["Normal"])
    return m


def make_clapboard_siding(name="HouseSiding", hex_col="#DCE1E6", scale=4.5):
    m, nt, bsdf, _ = _new_mat(name)
    c_base = hex_to_linear(hex_col)
    c_grv = tuple(c * 0.76 for c in c_base)

    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"; wv.bands_direction = "Z"; wv.wave_profile = "SAW"
    wv.inputs["Scale"].default_value = scale; wv.inputs["Distortion"].default_value = 0.0
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])

    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 5.5; nz.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    lap_col = _mix_rgba(nt, "MIX", _map_range(nt, wv.outputs["Fac"], 0.0, 0.16, 1.0, 0.0), c_base, c_grv)
    nt.links.new(_apply_ao(nt, lap_col, distance=0.35, strength=0.38), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, 0.40, 0.54), bsdf.inputs["Roughness"])
    nt.links.new(_bump(nt, wv.outputs["Fac"], strength=0.50, distance=0.015), bsdf.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------
# 5. GRASS, TRANSLUCENT FOLIAGE, CLEARCOAT PAINT, SWARM CHITIN & METALS
# ---------------------------------------------------------------------------
def make_natural_grass(name="NaturalLawnGrass", dark_hex="#1A3B10", mid_hex="#2E6614", tip_hex="#487E1E"):
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz_patch = nt.nodes.new("ShaderNodeTexNoise")
    nz_patch.inputs["Scale"].default_value = 1.4; nz_patch.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], nz_patch.inputs["Vector"])

    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (14.0, 14.0, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz_blade = nt.nodes.new("ShaderNodeTexNoise")
    nz_blade.inputs["Scale"].default_value = 6.5; nz_blade.inputs["Detail"].default_value = 10.0; nz_blade.inputs["Roughness"].default_value = 0.78
    nt.links.new(mp.outputs["Vector"], nz_blade.inputs["Vector"])

    rmp = nt.nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.20; rmp.color_ramp.elements[0].color = (*hex_to_linear(dark_hex), 1.0)
    e1 = rmp.color_ramp.elements.new(0.55); e1.color = (*hex_to_linear(mid_hex), 1.0)
    rmp.color_ramp.elements[2].position = 0.86; rmp.color_ramp.elements[2].color = (*hex_to_linear(tip_hex), 1.0)
    nt.links.new(nz_blade.outputs["Fac"], rmp.inputs["Fac"])

    col = _mix_rgba(nt, "MULTIPLY", 0.35, rmp.outputs["Color"], _map_range(nt, nz_patch.outputs["Fac"], 0.2, 0.8, 0.58, 1.06))
    nt.links.new(_apply_ao(nt, col, distance=0.40, strength=0.58), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz_blade.outputs["Fac"], 0.2, 0.8, 0.90, 0.66), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.35
    nt.links.new(_bump(nt, nz_blade.outputs["Fac"], strength=0.45, distance=0.015), bsdf.inputs["Normal"])
    return m


def make_translucent_foliage(
    name="TranslucentLeaf",
    base_hex="#2E5B1A",
    backlight_hex="#96C768",
    translucency=0.22,
):
    """Rainforest/palm leaf material mixing glossy leaf wax + warm yellow-green Translucent BSDF
    so sunlit crowns glow olive-chartreuse over rich deep forest shadows."""
    m, nt, bsdf, out = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 12.0; nz.inputs["Detail"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    # Per-instance subtle green shift
    c_base = _mix_rgba(nt, "MIX", oi.outputs["Random"], hex_to_linear("#224212"), hex_to_linear(base_hex))
    nt.links.new(_apply_ao(nt, c_base, distance=0.30, strength=0.45), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, 0.34, 0.52), bsdf.inputs["Roughness"])
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.14, distance=0.004), bsdf.inputs["Normal"])

    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    tr.inputs["Color"].default_value = (*hex_to_linear(backlight_hex), 1.0)
    ms = nt.nodes.new("ShaderNodeMixShader")
    ms.inputs["Fac"].default_value = translucency
    nt.links.new(bsdf.outputs["BSDF"], ms.inputs[1])
    nt.links.new(tr.outputs["BSDF"], ms.inputs[2])
    nt.links.new(ms.outputs["Shader"], out.inputs["Surface"])
    return m


def make_glossy_swarm_chitin(name="RedCrabSwarm"):
    """Waxy glossy chitin with 4-band Object Info -> Random hue/value jitter so dense swarms
    catch crisp individual specular highlights instead of flattening into noisy red mush."""
    m, nt, bsdf, _ = _new_mat(name)
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    rmp = nt.nodes.new("ShaderNodeValToRGB")
    cr = rmp.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.00; cr.elements[0].color = (*hex_to_linear("#C81E1E"), 1.0)  # 55% scarlet
    e1 = cr.elements.new(0.55); e1.color = (*hex_to_linear("#E24C24"), 1.0)                 # 30% vermilion
    e2 = cr.elements.new(0.85); e2.color = (*hex_to_linear("#98121B"), 1.0)                 # 12% ruby
    cr.elements[3].position = 0.97; cr.elements[3].color = (*hex_to_linear("#38143D"), 1.0) #  3% rare plum
    nt.links.new(oi.outputs["Random"], rmp.inputs["Fac"])

    nt.links.new(_apply_ao(nt, rmp.outputs["Color"], distance=0.12, strength=0.45), bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.26
    bsdf.inputs["Coat Weight"].default_value = 0.45
    bsdf.inputs["Coat Roughness"].default_value = 0.08
    return m


def make_automotive_paint(name="TruckCrimson", hex_col="#A80E16", metallic=0.32, coat=1.0):
    """Deep metallic clearcoat car paint with subtle metallic flake micro-bump & grazing roll-off."""
    m, nt, bsdf, _ = _new_mat(name)
    c_base = hex_to_linear(hex_col)
    c_dark = tuple(c * 0.48 for c in c_base)

    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.35
    col = _mix_rgba(nt, "MIX", lw.outputs["Facing"], c_base, c_dark)
    nt.links.new(_apply_ao(nt, col, distance=0.25, strength=0.40), bsdf.inputs["Base Color"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz_flake = nt.nodes.new("ShaderNodeTexNoise"); nz_flake.inputs["Scale"].default_value = 240.0; nz_flake.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], nz_flake.inputs["Vector"])

    bsdf.inputs["Metallic"].default_value = metallic
    nt.links.new(_map_range(nt, nz_flake.outputs["Fac"], 0.2, 0.8, 0.16, 0.24), bsdf.inputs["Roughness"])
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.035
    bsdf.inputs["Specular IOR Level"].default_value = 0.78
    nt.links.new(_bump(nt, nz_flake.outputs["Fac"], strength=0.025, distance=0.001), bsdf.inputs["Normal"])
    return m


def make_brushed_metal(name="AnodizedCanTeal", hex_col="#0D8078", metallic=0.88, rough_min=0.14, rough_max=0.30, coat=0.35):
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.5, 1.5, 28.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 18.0; nz.inputs["Detail"].default_value = 8.0
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])

    nt.links.new(_apply_ao(nt, hex_to_linear(hex_col), distance=0.18, strength=0.35), bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = metallic
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, rough_min, rough_max), bsdf.inputs["Roughness"])
    bsdf.inputs["Coat Weight"].default_value = coat; bsdf.inputs["Coat Roughness"].default_value = 0.08
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.04, distance=0.002), bsdf.inputs["Normal"])
    return m


def make_rubber_trim(name="TireRubber", hex_col="#222426"):
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 46.0; nz.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    nt.links.new(_apply_ao(nt, hex_to_linear(hex_col), distance=0.22, strength=0.45), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, 0.64, 0.84), bsdf.inputs["Roughness"])
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.16, distance=0.003), bsdf.inputs["Normal"])
    return m


def make_waterproof_membrane(name="BlackMembrane"):
    """Jet-black satin bituminous waterproofing sheet adhered to exterior CMU walls."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 18.0; nz.inputs["Detail"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bsdf.inputs["Base Color"].default_value = (*hex_to_linear("#101215"), 1.0)
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.2, 0.8, 0.20, 0.34), bsdf.inputs["Roughness"])
    bsdf.inputs["Coat Weight"].default_value = 0.45; bsdf.inputs["Coat Roughness"].default_value = 0.14
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.08, distance=0.003), bsdf.inputs["Normal"])
    return m


def make_emissive_accent(name="IndicatorAccent", hex_col="#44FF6E", strength=6.0):
    m, nt, bsdf, _ = _new_mat(name)
    c = hex_to_linear(hex_col)
    bsdf.inputs["Base Color"].default_value = (*c, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.22
    bsdf.inputs["Emission Color"].default_value = (*c, 1.0)
    bsdf.inputs["Emission Strength"].default_value = strength
    return m


# ---------------------------------------------------------------------------
# 6. BIOME-AWARE WORLD LIGHTING (LIGHT PATH SPLIT + OPTIONAL HDRI) & AGX GRADE
# ---------------------------------------------------------------------------
def setup_biome_world(
    scene,
    biome="temperate",
    hdri_path="",
    sky_cam_strength=None,
    sky_fill_strength=None,
    sun_energy=None,
    sun_rot_deg=(46.0, 14.0, -36.0),
):
    """Build a biome-calibrated World shader with Light Path -> Is Camera Ray split.
    Supports optional real CC0 Poly Haven 2K Sky HDRI (replaces flat gradients/metaball clouds!)."""
    presets = {
        "temperate":       dict(cam_h=(0.40,0.65,0.94), cam_z=(0.06,0.24,0.68), fil_h=(0.24,0.42,0.70), fil_z=(0.06,0.18,0.48), c_str=1.30, f_str=0.52, sun_e=5.4, sun_c=(1.0,0.94,0.84), sun_a=1.6),
        "tropical":        dict(cam_h=(0.68,0.88,0.96), cam_z=(0.10,0.36,0.84), fil_h=(0.22,0.42,0.72), fil_z=(0.05,0.16,0.46), c_str=1.35, f_str=0.40, sun_e=5.8, sun_c=(1.0,0.96,0.90), sun_a=1.8),
        "high_key_desert": dict(cam_h=(0.84,0.78,0.66), cam_z=(0.14,0.50,0.92), fil_h=(0.68,0.42,0.16), fil_z=(0.22,0.44,0.74), c_str=1.30, f_str=0.58, sun_e=5.6, sun_c=(1.0,0.92,0.80), sun_a=1.1),
        "night_drama":     dict(cam_h=(0.03,0.07,0.16), cam_z=(0.006,0.018,0.055), fil_h=(0.02,0.05,0.12), fil_z=(0.005,0.014,0.045), c_str=0.95, f_str=0.26, sun_e=1.35, sun_c=(0.54,0.72,1.0), sun_a=1.4),
    }
    p = presets.get(biome, presets["temperate"])
    c_str = p["c_str"] if sky_cam_strength is None else sky_cam_strength
    f_str = p["f_str"] if sky_fill_strength is None else sky_fill_strength
    s_ene = p["sun_e"] if sun_energy is None else sun_energy

    if not scene.world:
        scene.world = bpy.data.worlds.new("LookDevWorld")
    w = scene.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Strength"].default_value = c_str
    bg_fill = nt.nodes.new("ShaderNodeBackground")
    bg_fill.inputs["Strength"].default_value = f_str

    if hdri_path and os.path.exists(hdri_path):
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(hdri_path, check_existing=True)
        nt.links.new(env.outputs["Color"], bg_cam.inputs["Color"])
        nt.links.new(env.outputs["Color"], bg_fill.inputs["Color"])
    else:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])

        rmp_cam = nt.nodes.new("ShaderNodeValToRGB")
        rmp_cam.color_ramp.elements[0].position = 0.02; rmp_cam.color_ramp.elements[0].color = (*p["cam_h"], 1.0)
        rmp_cam.color_ramp.elements[1].position = 0.58; rmp_cam.color_ramp.elements[1].color = (*p["cam_z"], 1.0)
        nt.links.new(sep.outputs["Z"], rmp_cam.inputs["Fac"])
        nt.links.new(rmp_cam.outputs["Color"], bg_cam.inputs["Color"])

        rmp_fill = nt.nodes.new("ShaderNodeValToRGB")
        rmp_fill.color_ramp.elements[0].position = 0.00; rmp_fill.color_ramp.elements[0].color = (*p["fil_h"], 1.0)
        rmp_fill.color_ramp.elements[1].position = 0.55; rmp_fill.color_ramp.elements[1].color = (*p["fil_z"], 1.0)
        nt.links.new(sep.outputs["Z"], rmp_fill.inputs["Fac"])
        nt.links.new(rmp_fill.outputs["Color"], bg_fill.inputs["Color"])

    lp = nt.nodes.new("ShaderNodeLightPath")
    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix_sh.inputs["Fac"])
    nt.links.new(bg_fill.outputs["Background"], mix_sh.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_sh.inputs[2])

    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(mix_sh.outputs["Shader"], out.inputs["Surface"])

    sun_obj = bpy.data.objects.get("LookDev_Sun")
    if sun_obj is None:
        sd = bpy.data.lights.new("LookDev_Sun", type="SUN")
        sun_obj = bpy.data.objects.new("LookDev_Sun", sd)
        scene.collection.objects.link(sun_obj)
    sun_obj.data.color = p["sun_c"]
    sun_obj.data.energy = s_ene
    sun_obj.data.angle = math.radians(p["sun_a"])
    sun_obj.rotation_euler = tuple(math.radians(a) for a in sun_rot_deg)
    return w, sun_obj


# Backward-compatible alias
def setup_daylight_world(scene, mode="daylight", **kwargs):
    biome = "night_drama" if mode == "night" else "temperate"
    return setup_biome_world(scene, biome=biome, **kwargs)


def setup_color_management(scene, look="AgX - Punchy", exposure=0.05, enable_subtle_glare=True):
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = look
    except Exception:
        scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = exposure
    scene.view_settings.gamma = 1.0
    if scene.render.engine == "BLENDER_EEVEE_NEXT":
        scene.eevee.use_raytracing = True
        scene.eevee.use_shadows = True
    if enable_subtle_glare:
        scene.use_nodes = True
        nt = scene.node_tree
        nt.nodes.clear()
        rl = nt.nodes.new("CompositorNodeRLayers")
        gl = nt.nodes.new("CompositorNodeGlare")
        gl.glare_type = "FOG_GLOW"
        gl.quality = "HIGH"
        gl.threshold = 1.15
        gl.size = 6
        gl.mix = -0.35
        comp = nt.nodes.new("CompositorNodeComposite")
        nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
        nt.links.new(gl.outputs["Image"], comp.inputs["Image"])


# ===========================================================================
# 7. CYCLES 4-LAYER PHOTOGRAPHIC GRUNGE PBR STACK (ambientCG + Bevel + Wetness)
# ===========================================================================
def make_cycles_grunged_pbr(
    name: str,
    maps: dict,
    uv_scale=(1.0, 1.0, 1.0),
    use_box_projection=True,
    gamma_lift=1.0,
    sat_mult=1.0,
    rough_min=0.18,
    rough_max=0.92,
    normal_strength=0.90,
    disp_bump_strength=0.45,
    ao_strength=0.48,
    edge_wear=0.0,
    workshop_grunge=False,
    wet_puddle_amount=0.0,
    wet_seepage_amount=0.0,
):
    """Build a Cycles-ready photorealistic 4-layer material on top of fetched CC0 PBR maps:
      Layer 1: Color + baked AO + anti-tiling macro Noise + optional midtone Gamma lift
      Layer 2: Raytraced crevice Ambient Occlusion dirt darkening + corner dust roughness
      Layer 3: Cycles ShaderNodeBevel geometric edge wear + optional workshop scratches/oil
      Layer 4: 4-channel physically coupled wetness/puddles/seepage (darken + mirror rough + coat + normal flatten)."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = uv_scale
    nt.links.new(tc.outputs["Object" if use_box_projection else "UV"], mp.inputs["Vector"])

    def _img(key, cs):
        p = maps.get(key)
        if not p or not os.path.exists(p):
            return None
        im = bpy.data.images.load(p, check_existing=True)
        im.colorspace_settings.name = cs
        tx = nt.nodes.new("ShaderNodeTexImage")
        tx.image = im
        if use_box_projection:
            tx.projection = "BOX"
            tx.projection_blend = 0.20
        nt.links.new(mp.outputs["Vector"], tx.inputs["Vector"])
        return tx

    c_tx = _img("color", "sRGB")
    r_tx = _img("rough", "Non-Color")
    n_tx = _img("normal", "Non-Color")
    ao_tx = _img("ao", "Non-Color")
    d_tx = _img("disp", "Non-Color")

    col_sock = c_tx.outputs["Color"] if c_tx else (0.35, 0.32, 0.28, 1.0)

    # Layer 1: Gentle midtone gamma lift (preserves dark grooves!) + baked AO + anti-tiling macro breakup
    if gamma_lift != 1.0 and c_tx:
        gm = nt.nodes.new("ShaderNodeGamma")
        gm.inputs["Gamma"].default_value = gamma_lift
        nt.links.new(col_sock, gm.inputs["Color"])
        col_sock = gm.outputs["Color"]
    if sat_mult != 1.0 and c_tx:
        hsv = nt.nodes.new("ShaderNodeHueSaturation")
        hsv.inputs["Saturation"].default_value = sat_mult
        nt.links.new(col_sock, hsv.inputs["Color"])
        col_sock = hsv.outputs["Color"]
    if ao_tx:
        col_sock = _mix_rgba(nt, "MULTIPLY", 0.55, col_sock, ao_tx.outputs["Color"])

    nz_mac = nt.nodes.new("ShaderNodeTexNoise")
    nz_mac.inputs["Scale"].default_value = 0.65; nz_mac.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], nz_mac.inputs["Vector"])
    mac_val = _map_range(nt, nz_mac.outputs["Fac"], 0.25, 0.75, 0.85, 1.12)
    col_sock = _mix_rgba(nt, "MULTIPLY", 0.65, col_sock, mac_val)

    # Layer 2: Raytraced crevice AO dirt
    col_sock = _apply_ao(nt, col_sock, distance=0.35, strength=ao_strength, samples=12)

    rough_sock = _map_range(nt, r_tx.outputs["Color"], 0.0, 1.0, rough_min, rough_max) if r_tx else None

    # Layer 3: Cycles Geometric Edge Wear (ShaderNodeBevel) + optional workshop scratches/grease
    if edge_wear > 0.0:
        bv = nt.nodes.new("ShaderNodeBevel"); bv.samples = 4; bv.inputs["Radius"].default_value = 0.018
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        dot = nt.nodes.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
        nt.links.new(bv.outputs["Normal"], dot.inputs[0]); nt.links.new(geo.outputs["Normal"], dot.inputs[1])
        inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
        nt.links.new(dot.outputs["Value"], inv.inputs[1])
        nz_ew = nt.nodes.new("ShaderNodeTexNoise"); nz_ew.inputs["Scale"].default_value = 14.0; nz_ew.inputs["Detail"].default_value = 8.0
        nt.links.new(tc.outputs["Object"], nz_ew.inputs["Vector"])
        ew_raw = _map_range(nt, inv.outputs["Value"], 0.02, 0.22, 0.0, edge_wear)
        ew_mul = nt.nodes.new("ShaderNodeMath"); ew_mul.operation = "MULTIPLY"
        nt.links.new(ew_raw, ew_mul.inputs[0]); nt.links.new(nz_ew.outputs["Fac"], ew_mul.inputs[1])
        col_sock = _mix_rgba(nt, "MIX", ew_mul.outputs["Value"], col_sock, hex_to_linear("#D6B688"))

    if workshop_grunge:
        # Stretched tool scratches & pale sawdust scuffs + dark glossy grease blotches
        mp_sc = nt.nodes.new("ShaderNodeMapping"); mp_sc.inputs["Scale"].default_value = (2.5, 22.0, 2.5)
        nt.links.new(tc.outputs["Object"], mp_sc.inputs["Vector"])
        nz_sc = nt.nodes.new("ShaderNodeTexNoise"); nz_sc.inputs["Scale"].default_value = 4.5; nz_sc.inputs["Detail"].default_value = 10.0
        nt.links.new(mp_sc.outputs["Vector"], nz_sc.inputs["Vector"])
        sc_mask = _map_range(nt, nz_sc.outputs["Fac"], 0.72, 0.82, 0.0, 0.42)
        col_sock = _mix_rgba(nt, "MIX", sc_mask, col_sock, hex_to_linear("#DDD0B8"))

        nz_oil = nt.nodes.new("ShaderNodeTexNoise"); nz_oil.inputs["Scale"].default_value = 2.1; nz_oil.inputs["Detail"].default_value = 5.0
        nt.links.new(tc.outputs["Object"], nz_oil.inputs["Vector"])
        oil_mask = _map_range(nt, nz_oil.outputs["Fac"], 0.64, 0.78, 0.0, 0.55)
        col_sock = _mix_rgba(nt, "MULTIPLY", oil_mask, col_sock, hex_to_linear("#4B2E18"))
        bsdf.inputs["Coat Roughness"].default_value = 0.16
        nt.links.new(_map_range(nt, oil_mask, 0.0, 0.55, 0.14, 0.48), bsdf.inputs["Coat Weight"])

    # Layer 4: Physically coupled 4-channel wetness (puddles OR vertical seepage)
    wet_mask = None
    if wet_puddle_amount > 0.0:
        nz_p = nt.nodes.new("ShaderNodeTexNoise"); nz_p.inputs["Scale"].default_value = 1.15; nz_p.inputs["Detail"].default_value = 6.0; nz_p.inputs["Roughness"].default_value = 0.60
        nt.links.new(tc.outputs["Object"], nz_p.inputs["Vector"])
        wet_mask = _map_range(nt, nz_p.outputs["Fac"], 0.62 - 0.24 * wet_puddle_amount, 0.74, 0.0, 1.0)
    elif wet_seepage_amount > 0.0:
        mp_sp = nt.nodes.new("ShaderNodeMapping"); mp_sp.inputs["Scale"].default_value = (6.5, 6.5, 0.45)
        nt.links.new(tc.outputs["Object"], mp_sp.inputs["Vector"])
        nz_sp = nt.nodes.new("ShaderNodeTexNoise"); nz_sp.inputs["Scale"].default_value = 2.2; nz_sp.inputs["Detail"].default_value = 7.0; nz_sp.inputs["Distortion"].default_value = 0.4
        nt.links.new(mp_sp.outputs["Vector"], nz_sp.inputs["Vector"])
        wet_mask = _map_range(nt, nz_sp.outputs["Fac"], 0.58 - 0.20 * wet_seepage_amount, 0.74, 0.0, wet_seepage_amount)

    norm_str_sock = None
    if wet_mask is not None:
        # Wet zones darken & saturate albedo, collapse roughness to 0.06, add clearcoat water film, flatten normal!
        hsv_w = nt.nodes.new("ShaderNodeHueSaturation")
        hsv_w.inputs["Saturation"].default_value = 1.16
        hsv_w.inputs["Value"].default_value = 0.46
        nt.links.new(col_sock, hsv_w.inputs["Color"])
        col_sock = _mix_rgba(nt, "MIX", wet_mask, col_sock, hsv_w.outputs["Color"])

        mr_r = nt.nodes.new("ShaderNodeMix"); mr_r.data_type = "FLOAT"; mr_r.clamp_factor = True
        nt.links.new(wet_mask, mr_r.inputs[0])
        if rough_sock is not None:
            nt.links.new(rough_sock, mr_r.inputs[2])
        else:
            mr_r.inputs[2].default_value = 0.78
        mr_r.inputs[3].default_value = 0.06
        rough_sock = mr_r.outputs[0]

        nt.links.new(_map_range(nt, wet_mask, 0.0, 1.0, 0.0, 0.85), bsdf.inputs["Coat Weight"])
        bsdf.inputs["Coat Roughness"].default_value = 0.03
        bsdf.inputs["Coat IOR"].default_value = 1.333
        norm_str_sock = _map_range(nt, wet_mask, 0.0, 1.0, normal_strength, normal_strength * 0.18)

    if isinstance(col_sock, tuple):
        bsdf.inputs["Base Color"].default_value = col_sock
    else:
        nt.links.new(col_sock, bsdf.inputs["Base Color"])

    if rough_sock is not None:
        nt.links.new(rough_sock, bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = 0.65

    # NormalGL + optional Displacement micro-bump
    n_out = None
    if n_tx:
        nm = nt.nodes.new("ShaderNodeNormalMap")
        if norm_str_sock is not None:
            nt.links.new(norm_str_sock, nm.inputs["Strength"])
        else:
            nm.inputs["Strength"].default_value = normal_strength
        nt.links.new(n_tx.outputs["Color"], nm.inputs["Color"])
        n_out = nm.outputs["Normal"]
    if d_tx and disp_bump_strength > 0.0:
        n_out = _bump(nt, d_tx.outputs["Color"], strength=disp_bump_strength, distance=0.016, normal_in=n_out)
    if n_out is not None:
        nt.links.new(n_out, bsdf.inputs["Normal"])
    return m


def make_grunged_pegboard(name="GrungedPegboard", wood_maps=None):
    """Real fibrous hardboard pegboard (ambientCG Wood098 + sharp dark drilled holes + grime + rough map)."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], comb.inputs["X"]); nt.links.new(sep.outputs["Z"], comb.inputs["Y"])

    vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 38.0; vor.inputs["Randomness"].default_value = 0.0
    nt.links.new(comb.outputs["Vector"], vor.inputs["Vector"])
    hole_mask = _map_range(nt, vor.outputs["Distance"], 0.13, 0.18, 0.0, 1.0)

    # Fibrous wood base or warm mottled noise fallback
    if wood_maps and wood_maps.get("color") and os.path.exists(wood_maps["color"]):
        im = bpy.data.images.load(wood_maps["color"], check_existing=True); im.colorspace_settings.name = "sRGB"
        tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im; tx.projection = "BOX"
        nt.links.new(tc.outputs["Object"], tx.inputs["Vector"])
        base_col = _mix_rgba(nt, "MIX", 0.55, tx.outputs["Color"], hex_to_linear("#B8916A"))
    else:
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 18.0; nz.inputs["Detail"].default_value = 8.0
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        base_col = _mix_rgba(nt, "MIX", nz.outputs["Fac"], hex_to_linear("#9E7A56"), hex_to_linear("#C49E76"))

    # Subtle grime patchiness
    nz_gr = nt.nodes.new("ShaderNodeTexNoise"); nz_gr.inputs["Scale"].default_value = 2.4; nz_gr.inputs["Detail"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], nz_gr.inputs["Vector"])
    base_col = _mix_rgba(nt, "MULTIPLY", 0.30, base_col, _map_range(nt, nz_gr.outputs["Fac"], 0.2, 0.8, 0.72, 1.05))
    final_col = _mix_rgba(nt, "MIX", hole_mask, hex_to_linear("#100B08"), base_col)
    nt.links.new(_apply_ao(nt, final_col, distance=0.25, strength=0.45), bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, nz_gr.outputs["Fac"], 0.2, 0.8, 0.68, 0.90), bsdf.inputs["Roughness"])
    nt.links.new(_bump(nt, hole_mask, strength=0.45, distance=0.008), bsdf.inputs["Normal"])
    return m


def make_backlit_grass_mat(name="Backlit3DGrassBlade"):
    """Translucent 3D grass blade shader: UV root-to-tip gradient + per-clump ObjectInfo random tint + 28% Translucent BSDF."""
    m, nt, bsdf, out = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sep.inputs["Vector"])

    rmp = nt.nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.05; rmp.color_ramp.elements[0].color = (*hex_to_linear("#1A350A"), 1.0)
    e1 = rmp.color_ramp.elements.new(0.55); e1.color = (*hex_to_linear("#316614"), 1.0)
    rmp.color_ramp.elements[2].position = 0.95; rmp.color_ramp.elements[2].color = (*hex_to_linear("#6A981E"), 1.0)
    nt.links.new(sep.outputs["Y"], rmp.inputs["Fac"])

    oi = nt.nodes.new("ShaderNodeObjectInfo")
    hsv = nt.nodes.new("ShaderNodeHueSaturation")
    nt.links.new(_map_range(nt, oi.outputs["Random"], 0.0, 1.0, 0.485, 0.515), hsv.inputs["Hue"])
    nt.links.new(_map_range(nt, oi.outputs["Random"], 0.0, 1.0, 0.78, 1.18), hsv.inputs["Value"])
    nt.links.new(rmp.outputs["Color"], hsv.inputs["Color"])
    nt.links.new(hsv.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.42
    bsdf.inputs["Specular IOR Level"].default_value = 0.35

    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    tr.inputs["Color"].default_value = (*hex_to_linear("#7AB022"), 1.0)
    ms = nt.nodes.new("ShaderNodeMixShader"); ms.inputs["Fac"].default_value = 0.28
    nt.links.new(bsdf.outputs["BSDF"], ms.inputs[1])
    nt.links.new(tr.outputs["BSDF"], ms.inputs[2])
    nt.links.new(ms.outputs["Shader"], out.inputs["Surface"])
    return m


def make_scalloped_floodwater_mat(name="ScallopedFloodWater", frame_end=1):
    """Muddy river floodwater with GN 'shore_dist' proximity foam/scum band + feathered alpha shoreline."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.1, 3.8, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    if frame_end > 1:
        mp.inputs["Location"].default_value = (0, 0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp.inputs["Location"].default_value = (0.3, 1.8, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=frame_end)

    nz_wave = nt.nodes.new("ShaderNodeTexNoise"); nz_wave.inputs["Scale"].default_value = 3.2; nz_wave.inputs["Detail"].default_value = 6.0; nz_wave.inputs["Distortion"].default_value = 1.4
    nt.links.new(mp.outputs["Vector"], nz_wave.inputs["Vector"])
    nz_chop = nt.nodes.new("ShaderNodeTexNoise"); nz_chop.inputs["Scale"].default_value = 22.0; nz_chop.inputs["Detail"].default_value = 7.0
    nt.links.new(tc.outputs["Object"], nz_chop.inputs["Vector"])

    # Proximity shore foam band (reads 'shore_dist' GN attribute when present)
    attr = nt.nodes.new("ShaderNodeAttribute"); attr.attribute_name = "shore_dist"
    nz_scum = nt.nodes.new("ShaderNodeTexNoise"); nz_scum.inputs["Scale"].default_value = 6.5; nz_scum.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object"], nz_scum.inputs["Vector"])
    pert = nt.nodes.new("ShaderNodeMath"); pert.operation = "MULTIPLY_ADD"; pert.inputs[1].default_value = 0.14
    nt.links.new(nz_scum.outputs["Fac"], pert.inputs[0]); nt.links.new(attr.outputs["Fac"], pert.inputs[2])
    foam_mask = _map_range(nt, pert.outputs["Value"], 0.06, 0.26, 0.85, 0.0)

    silt_col = _mix_rgba(nt, "MIX", nz_wave.outputs["Fac"], hex_to_linear("#3C3020"), hex_to_linear("#685942"))
    col = _mix_rgba(nt, "MIX", foam_mask, silt_col, hex_to_linear("#C8BDA6"))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(_map_range(nt, foam_mask, 0.0, 0.85, 0.045, 0.58), bsdf.inputs["Roughness"])
    bsdf.inputs["IOR"].default_value = 1.333
    bsdf.inputs["Coat Weight"].default_value = 0.85; bsdf.inputs["Coat Roughness"].default_value = 0.025
    nt.links.new(_map_range(nt, attr.outputs["Fac"], 0.0, 0.03, 0.0, 1.0), bsdf.inputs["Alpha"])

    bp1 = _bump(nt, nz_wave.outputs["Fac"], strength=0.11, distance=0.02)
    nt.links.new(_bump(nt, nz_chop.outputs["Fac"], strength=0.05, distance=0.006, normal_in=bp1), bsdf.inputs["Normal"])
    return m


def make_pressurized_jet_mat(name="PressurizedWaterJet", frame_end=1):
    """Animated translucent frothy pressurized water jet stream."""
    m, nt, bsdf, _ = _new_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (2.0, 14.0, 2.0)
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    if frame_end > 1:
        mp.inputs["Location"].default_value = (0, 0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=1)
        mp.inputs["Location"].default_value = (0, -18.0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=frame_end)
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 4.5; nz.inputs["Detail"].default_value = 6.0
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])

    bsdf.inputs["Base Color"].default_value = (*hex_to_linear("#E8F6FA"), 1.0)
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.3, 0.7, 0.04, 0.35), bsdf.inputs["Roughness"])
    nt.links.new(_map_range(nt, nz.outputs["Fac"], 0.35, 0.75, 0.92, 0.35), bsdf.inputs["Transmission Weight"])
    bsdf.inputs["IOR"].default_value = 1.333
    nt.links.new(_bump(nt, nz.outputs["Fac"], strength=0.12, distance=0.004), bsdf.inputs["Normal"])
    return m
