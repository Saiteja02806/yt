"""True-Ricks 3D VFX, Lighting, Glow & Camera Effects Kit (.agents/skills/ricks-sets-and-3d-vfx/scripts/ricks_vfx_lighting.py).

Implements all 10 signature Rick's 3D viewer effects observed across rick.mp4, rick (2).mp4 & rick 3.mp4:
  1. Dual-Tone Mood Lighting Presets ("indoor_warm", "office_sunbeam", "night_cobalt_sconce", "tunnel_lantern", "sunset_canyon")
  2. Compositor Tight Glow + 4-Point Star Glints (FOG_GLOW threshold=1.0 size=7 + STREAKS 4@45° threshold=12)
  3. Volumetric / Graphic Sunbeam Wedge (angled golden light shaft slicing across tiled walls — rick3/f_005!)
  4. Tunnel Dust Haze & Floating Golden Motes (translucent layered haze + suspended particles — rick1/f_023!)
  5. Firecracker Sparks Burst & Smoke Puff (radiating emissive spark needles + smoke cloud — rick1/f_022!)
  6. Thermal / Explainer Neon Heat-Glow Shader (animated cool violet -> hot orange -> yellow expansion — rick2/f_016/017!)
  7. 3D Comic Rage VFX (head violet tint + plum-outlined cartoon steam puffs shooting from both ears — rick2/f_008!)
  8. 3D Radiating Impact Action Lines (comic burst strokes around button slams / hits — rick3/f_001!)
  9. Practical Wall Sconce & Hanging Mine Lantern with real light pools (rick1/f_004 & rick3/f_022!)
 10. Shallow DoF Macro Focus Pull helper (sharp glowing foreground trigger + blurred reacting character — rick3/f_001!)
"""
from __future__ import annotations
import math
import random
import bpy
import bmesh
from mathutils import Vector

PLUM_INK = (0.025, 0.013, 0.020)


def _link(o):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    return o


def _aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def _new_mat(name: str):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    return m, nt.nodes, nt.links


# ------------------------------------------------------------------ 1. Compositor Glow & 4-Point Star Sparkles
def setup_ricks_compositor(sc=None, fog_threshold=1.0, fog_size=7, streak_threshold=10.5, enable_streaks=True):
    """Tight Rick's glow halo (2-3% of frame width, tinted by emitter) + optional 4-point star sparkles on glints!"""
    sc = sc or bpy.context.scene
    sc.use_nodes = True
    nt = sc.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")
    cur = rl.outputs["Image"]

    gl = nt.nodes.new("CompositorNodeGlare")
    gl.glare_type = "FOG_GLOW"
    gl.quality = "HIGH"
    gl.threshold = fog_threshold
    gl.size = fog_size
    gl.mix = -0.25  # Tight, never milky white haze!
    nt.links.new(cur, gl.inputs["Image"])
    cur = gl.outputs["Image"]

    if enable_streaks:
        st = nt.nodes.new("CompositorNodeGlare")
        st.glare_type = "STREAKS"
        st.quality = "HIGH"
        st.streaks = 4
        st.angle_offset = math.radians(45.0)
        st.threshold = streak_threshold
        st.fade = 0.88
        st.mix = -0.35
        nt.links.new(cur, st.inputs["Image"])
        cur = st.outputs["Image"]

    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(cur, comp.inputs["Image"])
    return nt


# ------------------------------------------------------------------ 2. World Sky & Dual-Tone Mood Lighting
def set_ricks_sky(top_rgb, horizon_rgb, strength=0.65, sc=None):
    sc = sc or bpy.context.scene
    wd = bpy.data.worlds.new("RicksMoodWorld")
    sc.world = wd
    wd.use_nodes = True
    N, L = wd.node_tree.nodes, wd.node_tree.links
    N.clear()
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    # World Generated.Z is ray direction dz in [-1..+1]: horizon is 0.0, top of 9:16 frame is ~0.40!
    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.02; rp.color_ramp.elements[0].color = (*horizon_rgb, 1.0)
    rp.color_ramp.elements[1].position = 0.34; rp.color_ramp.elements[1].color = (*top_rgb, 1.0)
    L.new(sp.outputs["Z"], rp.inputs[0])
    bg = N.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = strength
    L.new(rp.outputs["Color"], bg.inputs["Color"])
    out = N.new("ShaderNodeOutputWorld"); L.new(bg.outputs[0], out.inputs[0])
    return wd


def _add_light(name, ltype, loc, energy, color, target=None, size=2.0, spot_deg=55.0, blend=0.55, shadow=True):
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy; ld.color = color
    if ltype == "AREA":
        ld.size = size
    elif ltype == "SPOT":
        ld.spot_size = math.radians(spot_deg); ld.spot_blend = blend; ld.shadow_soft_size = 0.25
    elif ltype == "POINT":
        ld.shadow_soft_size = 0.14
    ld.use_shadow = shadow
    lo = bpy.data.objects.new(name, ld); _link(lo)
    lo.location = Vector(loc)
    if target is not None:
        _aim(lo, target)
    return lo


def setup_mood_lighting(mood: str = "indoor_warm", target=(0.0, 0.0, 0.95)):
    """5 measured Rick's lighting moods calibrated for Standard view transform (rich hue contrast, zero clipped highlights!)."""
    tx, ty, tz = target
    if mood == "indoor_warm":
        set_ricks_sky((0.12, 0.16, 0.28), (0.28, 0.20, 0.13), strength=0.40)
        _add_light("KeyWarm", "SPOT", (tx - 1.8, ty - 2.6, tz + 2.2), 680, (1.0, 0.84, 0.62), target=target, spot_deg=62)
        _add_light("FillCool", "AREA", (tx + 2.2, ty - 2.0, tz + 1.0), 65, (0.52, 0.72, 1.0), target=target, size=2.4, shadow=False)
        _add_light("WallPatch", "SPOT", (tx - 1.2, ty - 1.8, tz + 1.6), 190, (1.0, 0.72, 0.36), target=(tx + 0.2, ty + 1.4, tz + 0.3), spot_deg=38, shadow=False)

    elif mood == "office_sunbeam":
        # Clean bright Rick's Video 3 mint-office daylight — NO giant round spotlight wash; angled sunbeam wedge carries the beam!
        set_ricks_sky((0.24, 0.46, 0.82), (0.54, 0.68, 0.86), strength=0.52)
        _add_light("OfficeKey", "AREA", (tx + 1.6, ty - 2.4, tz + 1.8), 115, (1.0, 0.95, 0.84), target=target, size=2.4)
        _add_light("CoolBounce", "AREA", (tx - 2.0, ty - 1.5, tz + 0.6), 48, (0.50, 0.76, 1.0), target=target, size=2.6, shadow=False)

    elif mood == "night_cobalt_sconce":
        # Dramatic Rick's Video 3 deep blue corridor slashed by ONE warm amber focal sconce (calibrated for Standard!)
        set_ricks_sky((0.02, 0.05, 0.28), (0.04, 0.10, 0.48), strength=0.45)
        _add_light("BlueCorridorKey", "AREA", (tx + 2.4, ty - 2.2, tz + 1.4), 105, (0.10, 0.30, 1.0), target=target, size=3.0, shadow=False)

    elif mood == "tunnel_lantern":
        # Cozy underground mine/tunnel: cool slate ambient vs warm golden lantern (never clipped white!)
        set_ricks_sky((0.04, 0.06, 0.12), (0.07, 0.07, 0.11), strength=0.28)
        _add_light("CoolCaveRim", "AREA", (tx + 1.8, ty - 1.8, tz + 2.2), 48, (0.36, 0.52, 0.82), target=target, size=2.2, shadow=False)
        _add_light("LanternWarm", "POINT", (tx - 0.55, ty - 0.85, tz + 0.65), 72, (1.0, 0.68, 0.26))
        _add_light("CandleBounce", "POINT", (tx + 0.85, ty + 0.20, tz + 0.45), 42, (1.0, 0.58, 0.18))

    elif mood == "sunset_canyon":
        # Crisp Rick's Video 2 desert canyon: vibrant blue upper sky fading to warm sunset peach right at horizon!
        set_ricks_sky((0.12, 0.38, 0.92), (0.98, 0.68, 0.42), strength=0.88)
        _add_light("SunsetSun", "SUN", (tx - 4.0, ty - 3.0, tz + 4.0), 2.4, (1.0, 0.84, 0.58), target=target)
        _add_light("SkyBounce", "AREA", (tx + 2.6, ty - 2.0, tz + 1.6), 70, (0.45, 0.72, 1.0), target=target, size=3.2, shadow=False)


# ------------------------------------------------------------------ 3. Practical Glowing Lamps & Sconces
def make_hanging_lantern(name, loc, scale=1.0, light_energy=180.0):
    """Mine/prison hanging oil lantern with warm glass globe + real amber point light (exact rick1/f_004!)."""
    root = bpy.data.objects.new(name, None); _link(root)
    root.location = loc; root.scale = (scale, scale, scale)
    iron_m, N, L = _new_mat(f"{name}_iron")
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Base Color"].default_value = (0.14, 0.05, 0.04, 1.0); bs.inputs["Roughness"].default_value = 0.55
    L.new(bs.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    glow_m, N2, L2 = _new_mat(f"{name}_glow")
    em = N2.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.88, 0.58, 1.0); em.inputs["Strength"].default_value = 3.8
    L2.new(em.outputs[0], N2.new("ShaderNodeOutputMaterial").inputs["Surface"])

    for suffix, r, d, z, m in (("base", 0.095, 0.055, -0.16, iron_m), ("cap", 0.088, 0.05, 0.09, iron_m), ("glass", 0.072, 0.20, -0.035, glow_m)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=d, location=(0, 0, z))
        o = bpy.context.active_object; o.name = f"{name}_{suffix}"; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
        if suffix == "glass":
            o.visible_shadow = False
        o.parent = root
    if light_energy > 0:
        lp = _add_light(f"{name}_pt", "POINT", (0, -0.06, -0.04), light_energy, (1.0, 0.72, 0.30))
        lp.parent = root
    return root


def make_wall_sconce(name, loc, energy=360.0, outline=0.010):
    """Mode-B outlined wall lamp casting a golden spotlight pool on a cobalt hallway wall (exact rick3/f_022!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    shade_m, N, L = _new_mat(f"{name}_shade")
    bs = N.new("ShaderNodeBsdfPrincipled"); bs.inputs["Base Color"].default_value = (0.92, 0.68, 0.34, 1.0)
    bs.inputs["Emission Color"].default_value = (1.0, 0.72, 0.34, 1.0); bs.inputs["Emission Strength"].default_value = 0.65
    L.new(bs.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    bulb_m, N2, L2 = _new_mat(f"{name}_bulb")
    em = N2.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.94, 0.78, 1.0); em.inputs["Strength"].default_value = 5.5
    L2.new(em.outputs[0], N2.new("ShaderNodeOutputMaterial").inputs["Surface"])

    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.145, radius2=0.088, depth=0.19, location=(0, -0.10, 0.0))
    sh = bpy.context.active_object; sh.name = f"{name}_sh"; bpy.ops.object.shade_smooth(); sh.data.materials.append(shade_m)
    if outline > 0:
        ink_m, Ni, Li = _new_mat(f"{name}_ink")
        emi = Ni.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = (*PLUM_INK, 1.0)
        lpi = Ni.new("ShaderNodeLightPath"); tri = Ni.new("ShaderNodeBsdfTransparent"); mxi = Ni.new("ShaderNodeMixShader")
        Li.new(lpi.outputs["Is Shadow Ray"], mxi.inputs[0]); Li.new(emi.outputs[0], mxi.inputs[1]); Li.new(tri.outputs[0], mxi.inputs[2])
        Li.new(mxi.outputs[0], Ni.new("ShaderNodeOutputMaterial").inputs["Surface"])
        ink_m.use_backface_culling = True; ink_m.use_transparent_shadow = True
        sh.data.materials.append(ink_m)
        md = sh.modifiers.new("ink", "SOLIDIFY"); md.thickness = outline; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False; md.material_offset = 1
    sh.parent = root

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.068, location=(0, -0.10, -0.075))
    bl = bpy.context.active_object; bl.name = f"{name}_bl"; bl.scale = (1.0, 1.0, 0.55); bpy.ops.object.transform_apply(scale=True)
    bl.data.materials.append(bulb_m); bl.visible_shadow = False; bl.parent = root

    if energy > 0:
        sp = _add_light(f"{name}_sp", "SPOT", (0, -0.14, -0.06), energy, (1.0, 0.68, 0.30), target=(0, -0.05, -1.6), spot_deg=115, blend=0.85, shadow=False)
        sp.parent = root
    return root


# ------------------------------------------------------------------ 4. 3D VFX Builders (Sunbeam, Dust Haze, Sparks, Heat, Comic Rage, Impact!)
def make_sunbeam_wedge(name, loc, length=3.8, width=0.95, rot_deg=(0, 22, 0), col=(1.0, 0.86, 0.14), opacity=0.30):
    """Angled translucent golden sunbeam shaft slicing across an interior wall (exact rick3/f_005 & f_006!)."""
    m, N, L = _new_mat(f"{name}_mat")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*col, 1.0); em.inputs["Strength"].default_value = 1.4
    tr = N.new("ShaderNodeBsdfTransparent")
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    # Soft fade near left/right ends so shaft feels volumetric, sharp along top/bottom window edges!
    fade = N.new("ShaderNodeValToRGB")
    fade.color_ramp.elements[0].position = 0.0; fade.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    e1 = fade.color_ramp.elements.new(0.22); e1.color = (opacity, opacity, opacity, 1.0)
    e2 = fade.color_ramp.elements.new(0.82); e2.color = (opacity * 1.15, opacity * 1.15, opacity * 1.15, 1.0)
    fade.color_ramp.elements[-1].position = 1.0; fade.color_ramp.elements[-1].color = (0.0, 0.0, 0.0, 1.0)
    L.new(sp.outputs["X"], fade.inputs[0])

    mx = N.new("ShaderNodeMixShader")
    L.new(fade.outputs["Color"], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    m.blend_method = "BLEND" if hasattr(m, "blend_method") else "HASHED"

    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = (length, width, 1.0)
    o.rotation_euler = (math.radians(90 + rot_deg[0]), math.radians(rot_deg[1]), math.radians(rot_deg[2]))
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m); o.visible_shadow = False
    return o


def make_tunnel_dust_haze(name, center, box_size=(3.2, 2.8, 2.2), haze_col=(0.94, 0.78, 0.54), opacity=0.14, mote_count=38, seed=7):
    """Layered translucent cave/tunnel dust veil + glowing floating golden dust motes (exact rick1/f_023!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = center
    sx, sy, sz = box_size

    # 3 soft translucent depth haze planes (fast & clean in EEVEE Next without noisy volumetric flicker!)
    hm, N, L = _new_mat(f"{name}_haze")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*haze_col, 1.0); em.inputs["Strength"].default_value = 0.95
    tr = N.new("ShaderNodeBsdfTransparent")
    tc = N.new("ShaderNodeTexCoord"); ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 2.6; ns.inputs["Detail"].default_value = 4.0
    L.new(tc.outputs["Generated"], ns.inputs["Vector"])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = opacity
    L.new(ns.outputs["Fac"], mul.inputs[0])
    mx = N.new("ShaderNodeMixShader"); L.new(mul.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    hm.blend_method = "BLEND" if hasattr(hm, "blend_method") else "HASHED"

    for k, y_off in enumerate((-sy * 0.25, 0.0, sy * 0.28)):
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, y_off, 0), rotation=(math.radians(90), 0, 0))
        p = bpy.context.active_object; p.name = f"{name}_veil{k}"; p.scale = (sx, sz, 1.0); bpy.ops.object.transform_apply(scale=True)
        p.data.materials.append(hm); p.visible_shadow = False; p.parent = root

    # Floating illuminated golden dust motes
    mm, N2, L2 = _new_mat(f"{name}_mote")
    em2 = N2.new("ShaderNodeEmission"); em2.inputs["Color"].default_value = (1.0, 0.90, 0.56, 1.0); em2.inputs["Strength"].default_value = 3.2
    L2.new(em2.outputs[0], N2.new("ShaderNodeOutputMaterial").inputs["Surface"])
    bm = bmesh.new()
    rnd = random.Random(seed)
    for _ in range(mote_count):
        r = rnd.uniform(0.008, 0.022)
        ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
        off = Vector((rnd.uniform(-sx * 0.45, sx * 0.45), rnd.uniform(-sy * 0.4, sy * 0.4), rnd.uniform(-sz * 0.4, sz * 0.4)))
        for v in ret["verts"]:
            v.co += off
    me = bpy.data.meshes.new(f"{name}_motes"); bm.to_mesh(me); bm.free()
    mo = bpy.data.objects.new(f"{name}_motes", me); _link(mo); mo.data.materials.append(mm); mo.visible_shadow = False; mo.parent = root
    return root


def make_spark_burst(name, loc, count=22, radius=0.42, seed=11):
    """Radiating glowing golden-white firecracker/welding spark needles + puff of smoke (exact rick1/f_022!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    sm, N, L = _new_mat(f"{name}_spark")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.78, 0.24, 1.0); em.inputs["Strength"].default_value = 9.0
    L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])

    rnd = random.Random(seed)
    bm = bmesh.new()
    for _ in range(count):
        theta = rnd.uniform(0, math.tau)
        phi = rnd.uniform(0.15, 1.35)
        d = Vector((math.sin(phi) * math.cos(theta), math.sin(phi) * math.sin(theta), math.cos(phi))).normalized()
        dist = rnd.uniform(radius * 0.15, radius)
        slen = rnd.uniform(0.055, 0.145)
        sr = 0.0055
        p0 = d * dist
        # Build elongated thin needle aligned along d
        ret = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=6, radius1=sr, radius2=sr * 0.3, depth=slen)
        q = Vector((0, 0, 1)).rotation_difference(d).to_matrix()
        for v in ret["verts"]:
            v.co = p0 + (q @ v.co)
    me = bpy.data.meshes.new(f"{name}_sparks"); bm.to_mesh(me); bm.free()
    so = bpy.data.objects.new(f"{name}_sparks", me); _link(so); so.data.materials.append(sm); so.visible_shadow = False; so.parent = root

    # Soft translucent smoke puff above the spark source
    smk_m, N2, L2 = _new_mat(f"{name}_smoke")
    em2 = N2.new("ShaderNodeEmission"); em2.inputs["Color"].default_value = (0.86, 0.84, 0.82, 1.0); em2.inputs["Strength"].default_value = 0.8
    tr2 = N2.new("ShaderNodeBsdfTransparent")
    mx2 = N2.new("ShaderNodeMixShader"); mx2.inputs[0].default_value = 0.32
    L2.new(tr2.outputs[0], mx2.inputs[1]); L2.new(em2.outputs[0], mx2.inputs[2])
    L2.new(mx2.outputs[0], N2.new("ShaderNodeOutputMaterial").inputs["Surface"])
    smk_m.blend_method = "BLEND" if hasattr(smk_m, "blend_method") else "HASHED"
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=radius * 0.24, location=(0, 0, radius * 0.22))
    sk = bpy.context.active_object; sk.name = f"{name}_smk"; sk.scale = (1.3, 1.0, 0.85); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth(); sk.data.materials.append(smk_m); sk.visible_shadow = False; sk.parent = root

    lp = _add_light(f"{name}_pt", "POINT", (0, -0.05, 0.06), 95.0, (1.0, 0.62, 0.14))
    lp.parent = root
    return root


def mat_thermal_heat_glow(name="RicksThermalGlow", heat=0.85):
    """Animated thermal/explainer neon heat shader (heat=0.0 cool violet -> 0.5 hot orange -> 1.0 glowing yellow! Exact rick2/f_016 & f_017!)."""
    m, N, L = _new_mat(name)
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (0.04, 0.02, 0.05, 1.0)
    bs.inputs["Roughness"].default_value = 0.28

    hv = N.new("ShaderNodeValue"); hv.name = "HeatLevel"; hv.outputs[0].default_value = heat
    rp = N.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.0; rp.color_ramp.elements[0].color = (0.58, 0.06, 0.92, 1.0)  # Cool neon purple
    e1 = rp.color_ramp.elements.new(0.45); e1.color = (1.00, 0.26, 0.03, 1.0)                           # Hot orange
    rp.color_ramp.elements[-1].position = 1.0; rp.color_ramp.elements[-1].color = (1.00, 0.86, 0.08, 1.0)  # Glowing yellow
    L.new(hv.outputs[0], rp.inputs[0])
    L.new(rp.outputs["Color"], bs.inputs["Emission Color"])
    bs.inputs["Emission Strength"].default_value = 1.15
    L.new(bs.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m, hv


def add_comic_rage_steam(actor_head_obj, head_w=0.45, tint_purple=True):
    """Signature Rick's 3D comic rage VFX: twin clusters of plum-outlined white steam puffs shooting from both temples (exact rick2/f_008!)."""
    root = bpy.data.objects.new(f"{actor_head_obj.name}_rage_vfx", None); _link(root)
    root.parent = actor_head_obj

    wm, N, L = _new_mat(f"{root.name}_w")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.98, 0.97, 0.96, 1.0); em.inputs["Strength"].default_value = 1.05
    L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    ink_m, Ni, Li = _new_mat(f"{root.name}_ink")
    emi = Ni.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = (*PLUM_INK, 1.0)
    lpi = Ni.new("ShaderNodeLightPath"); tri = Ni.new("ShaderNodeBsdfTransparent"); mxi = Ni.new("ShaderNodeMixShader")
    Li.new(lpi.outputs["Is Shadow Ray"], mxi.inputs[0]); Li.new(emi.outputs[0], mxi.inputs[1]); Li.new(tri.outputs[0], mxi.inputs[2])
    Li.new(mxi.outputs[0], Ni.new("ShaderNodeOutputMaterial").inputs["Surface"])
    ink_m.use_backface_culling = True; ink_m.use_transparent_shadow = True

    R = head_w * 0.5
    # 3 distinct separated floating cloud puffs shooting out & up from each temple (exact rick2/f_008!)
    for sx in (-1, 1):
        for k, (dx, dz, rad) in enumerate(((1.26, 0.08, 0.044), (1.62, 0.42, 0.056), (1.92, 0.84, 0.066))):
            bm = bmesh.new()
            for ox, oz, sr in ((0, 0, rad), (sx * rad * 0.52, rad * 0.14, rad * 0.72), (-sx * rad * 0.46, -rad * 0.08, rad * 0.65)):
                ret = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=12, radius=sr)
                for v in ret["verts"]:
                    v.co += Vector((ox, 0, oz))
            me = bpy.data.meshes.new(f"{root.name}_p_{sx}_{k}"); bm.to_mesh(me); bm.free()
            for p in me.polygons:
                p.use_smooth = True
            o = bpy.data.objects.new(f"{root.name}_p_{sx}_{k}", me); _link(o)
            o.location = (sx * R * dx, 0.0, R * dz); o.parent = root; o.visible_shadow = False
            o.data.materials.append(wm); o.data.materials.append(ink_m)
            md = o.modifiers.new("ink", "SOLIDIFY"); md.thickness = 0.008; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False; md.material_offset = 1

    # Optionally tint actor's skull furious purple-violet (exact rick2/f_008!)
    if tint_purple:
        for ch in actor_head_obj.children:
            if ch.type == "MESH" and "skull" in ch.name and ch.data.materials:
                nt = ch.data.materials[0].node_tree
                for nd in nt.nodes:
                    if nd.type == "RGB":
                        nd.outputs[0].default_value = (0.52, 0.14, 0.86, 1.0)
                        break
    return root


def make_impact_burst_lines(name, loc, count=7, r_in=0.14, r_out=0.28, thick=0.011, arc_deg=(-155, -25), col=PLUM_INK):
    """3D radiating comic action lines popping around a button slam, gavel hit, or shock reveal (exact rick3/f_001!)."""
    root = bpy.data.objects.new(name, None); _link(root); root.location = loc
    m, N, L = _new_mat(f"{name}_m")
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*col, 1.0); em.inputs["Strength"].default_value = 1.0
    L.new(em.outputs[0], N.new("ShaderNodeOutputMaterial").inputs["Surface"])
    a0, a1 = arc_deg
    for k in range(count):
        ang = math.radians(a0 + (a1 - a0) * k / max(1, count - 1))
        p0 = Vector((math.cos(ang) * r_in, 0.0, -math.sin(ang) * r_in))
        p1 = Vector((math.cos(ang) * r_out, 0.0, -math.sin(ang) * r_out))
        cu = bpy.data.curves.new(f"{name}_{k}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = thick; cu.use_fill_caps = True
        sp = cu.splines.new("POLY"); sp.points.add(1)
        sp.points[0].co = (*p0, 1.0); sp.points[1].co = (*p1, 1.0)
        o = bpy.data.objects.new(f"{name}_{k}", cu); _link(o); cu.materials.append(m); o.visible_shadow = False; o.parent = root
    return root


def enable_macro_dof(cam_obj, focus_target, fstop=2.0):
    """Shallow Depth-of-Field macro focus lock: sharp foreground trigger + readable blurred character behind (exact rick3/f_001!)."""
    cam_obj.data.dof.use_dof = True
    if isinstance(focus_target, bpy.types.Object):
        cam_obj.data.dof.focus_object = focus_target
    else:
        cam_obj.data.dof.focus_distance = (Vector(focus_target) - cam_obj.location).length
    cam_obj.data.dof.aperture_fstop = fstop
    return cam_obj
