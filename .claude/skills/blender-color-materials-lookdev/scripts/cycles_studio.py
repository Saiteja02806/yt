r"""Blender 4.2.3 Cycles OptiX Studio Renderer, Luminous Nishita + Volumetric Cloud Sky,
and Physical Solid-Prism Water Optics (Tuned for RTX 4050 6 GB VRAM / 15.2 GB RAM).

Eliminates EEVEE dark-ceiling interior caves, overcast slate HDRI gloom, SSR dropouts,
and broken double-BLENDED cutaway water while holding ~3.5-5.0s/frame & <2 GB RAM.
"""
import math
import random
import bpy
from mathutils import Vector


def enable_optix_gpu(scene=None):
    """MANDATORY in EVERY render process (Preferences are NOT saved inside .blend files!).
    Locks Cycles strictly to NVIDIA RTX 4050 OPTIX, disabling integrated AMD HIP & CPU fallback."""
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    active = []
    for d in prefs.devices:
        d.use = (d.type == "OPTIX")
        if d.use:
            active.append(f"{d.name} ({d.type})")
    if scene is not None:
        scene.render.engine = "CYCLES"
        scene.cycles.device = "GPU"
    print(f"CYCLES GPU LOCKED: {active or ['WARNING: NO OPTIX DEVICE FOUND!']}", flush=True)
    return active


def configure_cycles_optix(
    scene,
    samples=48,
    adaptive_threshold=0.03,
    use_gpu_oidn=True,
    has_vol_clouds=True,
    look="AgX - Medium High Contrast",
    exposure=0.10,
    enable_compositor=True,
    texture_limit="1024",
    cinema_finishing=True,
):
    """Configure Blender 4.2.3 Cycles OptiX strictly on NVIDIA RTX 4050 (disabling AMD HIP & CPU)."""
    scene.render.engine = "CYCLES"
    c = scene.cycles
    enable_optix_gpu(scene)

    c.use_adaptive_sampling = True
    c.adaptive_threshold = adaptive_threshold
    c.adaptive_min_samples = min(16, samples)
    c.samples = samples

    c.use_denoising = True
    if use_gpu_oidn:
        c.denoiser = "OPENIMAGEDENOISE"
        c.denoising_use_gpu = True
        c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        c.denoising_prefilter = "ACCURATE"
    else:
        c.denoiser = "OPTIX"
        c.denoising_input_passes = "RGB_ALBEDO_NORMAL"

    c.max_bounces = 6
    c.diffuse_bounces = 4          # True multi-bounce GI keeping upstairs rooms luminous!
    c.glossy_bounces = 4           # Real wet concrete puddles, clearcoat & Fresnel water
    c.transmission_bounces = 6     # Clean glass-cut water + submerged props
    c.transparent_max_bounces = 10 # Zero black stacks on alpha-card foliage
    c.volume_bounces = 1 if has_vol_clouds else 0
    c.volume_step_rate = 2.5
    c.volume_max_steps = 64

    c.caustics_reflective = False
    c.caustics_refractive = False  # Use LightPath->IsShadowRay caustic shader instead
    c.blur_glossy = 0.8
    c.sample_clamp_direct = 0.0
    c.sample_clamp_indirect = 6.0
    c.use_light_tree = True

    # MANDATORY RAM/VRAM Guards on RTX 4050 6 GB / 15.2 GB laptop ("1024" anims, "2048" hero showcases)
    scene.render.use_simplify = True          # Required so texture_limit_render actually takes effect!
    c.texture_limit_render = str(texture_limit)
    scene.render.use_persistent_data = False  # Prevents cross-chunk BVH RAM creep
    c.use_auto_tile = False

    scene.render.use_motion_blur = True
    scene.render.motion_blur_position = "START"
    scene.render.motion_blur_shutter = 0.45

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = look
    except Exception:
        scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = exposure
    scene.view_settings.gamma = 1.0

    if enable_compositor:
        if cinema_finishing:
            setup_cinema_compositor(scene)
        else:
            if bpy.app.version >= (5, 0, 0):
                setup_cinema_compositor(
                    scene,
                    grain_strength=0.0,
                    vignette_strength=0.0,
                    dispersion=0.0,
                    glare_threshold=1.35,
                    glare_mix=-0.55,
                )
            else:
                scene.use_nodes = True
                if hasattr(scene.render, "compositor_device"):
                    scene.render.compositor_device = "CPU"  # Headless Windows stability
                nt = scene.node_tree
                nt.nodes.clear()
                rl = nt.nodes.new("CompositorNodeRLayers")
                gl = nt.nodes.new("CompositorNodeGlare")
                gl.glare_type = "FOG_GLOW"
                gl.quality = "HIGH"
                gl.threshold = 1.35
                gl.size = 6
                gl.mix = -0.55
                comp = nt.nodes.new("CompositorNodeComposite")
                nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
                nt.links.new(gl.outputs["Image"], comp.inputs["Image"])


def _setup_cinema_compositor_v5(
    scene,
    grain_strength=0.030,
    vignette_strength=0.12,
    dispersion=0.0020,
    glare_threshold=1.15,
    glare_mix=-0.52,
):
    """Blender 5.x native compositor finishing using scene.compositing_node_group."""
    if hasattr(scene.render, "compositor_device"):
        scene.render.compositor_device = "CPU"
    tree = bpy.data.node_groups.get("StudioCinemaComp")
    if tree is None:
        tree = bpy.data.node_groups.new("StudioCinemaComp", "CompositorNodeTree")
    tree.nodes.clear()
    if not any(s.in_out == "OUTPUT" for s in tree.interface.items_tree if s.item_type == "SOCKET"):
        tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = tree.nodes.new("CompositorNodeRLayers")
    out = tree.nodes.new("NodeGroupOutput")
    scene.compositing_node_group = tree
    scene.render.use_compositing = True

    sock = rl.outputs["Image"]

    gl = tree.nodes.new("CompositorNodeGlare")
    if "Type" in gl.inputs:
        gl.inputs["Type"].default_value = "Fog Glow"
    if "Quality" in gl.inputs:
        gl.inputs["Quality"].default_value = "High"
    if "Threshold" in gl.inputs:
        gl.inputs["Threshold"].default_value = float(glare_threshold)
    if "Strength" in gl.inputs:
        # Map 4.2 mix (-1..0) to gentle 5.x strength (0.0..0.35)
        gl.inputs["Strength"].default_value = max(0.05, min(0.45, (1.0 + float(glare_mix)) * 0.45))
    if "Size" in gl.inputs:
        gl.inputs["Size"].default_value = 0.55
    tree.links.new(sock, gl.inputs["Image"])
    sock = gl.outputs["Image"]

    cb = tree.nodes.new("CompositorNodeColorBalance")
    if "Type" in cb.inputs:
        cb.inputs["Type"].default_value = "Lift/Gamma/Gain"
    def _set_color_sock(node, target_name, rgb):
        for inp in node.inputs:
            if inp.name == target_name and hasattr(inp, "default_value") and hasattr(inp.default_value, "__len__"):
                n = len(inp.default_value)
                inp.default_value = tuple(rgb) + ((1.0,) * max(0, n - 3))
                return
    _set_color_sock(cb, "Lift", (0.986, 0.994, 1.012))
    _set_color_sock(cb, "Gamma", (1.006, 1.002, 0.994))
    _set_color_sock(cb, "Gain", (1.032, 1.010, 0.984))
    tree.links.new(sock, cb.inputs["Image"])
    sock = cb.outputs["Image"]

    if dispersion > 0.0:
        ld = tree.nodes.new("CompositorNodeLensdist")
        if "Fit" in ld.inputs:
            ld.inputs["Fit"].default_value = True
        elif hasattr(ld, "use_fit"):
            ld.use_fit = True
        for k in ("Distortion", "Distort"):
            if k in ld.inputs:
                ld.inputs[k].default_value = 0.0
        if "Dispersion" in ld.inputs:
            ld.inputs["Dispersion"].default_value = float(dispersion)
        tree.links.new(sock, ld.inputs["Image"])
        sock = ld.outputs["Image"]

    # Optional built-in Blender 5.x essentials assets (Vignette / Film Grain) if present
    import os
    ess_path = os.path.join(bpy.utils.system_resource("DATAFILES"), "assets", "nodes", "compositing_nodes_essentials.blend")
    if os.path.exists(ess_path):
        def _load_ess(asset_name):
            ng = bpy.data.node_groups.get(asset_name)
            if ng is not None:
                return ng
            with bpy.data.libraries.load(ess_path, link=False) as (src, dst):
                if asset_name in src.node_groups:
                    dst.node_groups = [asset_name]
            return bpy.data.node_groups.get(asset_name)

        if grain_strength > 0.0:
            fg_ng = _load_ess("Film Grain")
            if fg_ng is not None:
                fg = tree.nodes.new("CompositorNodeGroup")
                fg.node_tree = fg_ng
                for k in ("Factor", "Strength", "Intensity"):
                    if k in fg.inputs:
                        fg.inputs[k].default_value = min(1.0, float(grain_strength) * 6.0)
                        break
                in_sock = fg.inputs.get("Input") or fg.inputs.get("Image") or fg.inputs[0]
                out_sock = fg.outputs.get("Result") or fg.outputs.get("Image") or fg.outputs[0]
                tree.links.new(sock, in_sock)
                sock = out_sock

        if vignette_strength > 0.0:
            vg_ng = _load_ess("Vignette")
            if vg_ng is not None:
                vg = tree.nodes.new("CompositorNodeGroup")
                vg.node_tree = vg_ng
                if "Factor" in vg.inputs:
                    vg.inputs["Factor"].default_value = float(vignette_strength)
                if "Feather" in vg.inputs:
                    vg.inputs["Feather"].default_value = 0.45
                tree.links.new(sock, vg.inputs["Image"])
                sock = vg.outputs["Image"]

    tree.links.new(sock, out.inputs["Image"])


def setup_cinema_compositor(
    scene,
    grain_strength=0.030,
    vignette_strength=0.12,
    dispersion=0.0020,
    glare_threshold=1.15,
    glare_mix=-0.52,
):
    """DaVinci-style Cinema Compositor Finishing inside Blender 4.2 & 5.x (~0.2s/frame):
      - Warm optical lens halation (Glare FOG_GLOW)
      - Filmic split-tone Lift/Gamma/Gain (cool shadow depth, warm highlights)
      - Subtle cinema lens chromatic aberration (LensDistort dispersion)
      - Organic 35mm film grain (breaks waxy AI-denoiser CG plasticity!)
      - Soft optical lens vignette"""
    if bpy.app.version >= (5, 0, 0):
        return _setup_cinema_compositor_v5(
            scene,
            grain_strength=grain_strength,
            vignette_strength=vignette_strength,
            dispersion=dispersion,
            glare_threshold=glare_threshold,
            glare_mix=glare_mix,
        )
    scene.use_nodes = True
    if hasattr(scene.render, "compositor_device"):
        scene.render.compositor_device = "CPU"
    nt = scene.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")

    gl = nt.nodes.new("CompositorNodeGlare")
    gl.glare_type = "FOG_GLOW"
    gl.quality = "HIGH"
    gl.threshold = float(glare_threshold)
    gl.size = 7
    gl.mix = float(glare_mix)
    nt.links.new(rl.outputs["Image"], gl.inputs["Image"])

    cb = nt.nodes.new("CompositorNodeColorBalance")
    cb.correction_method = "LIFT_GAMMA_GAIN"
    cb.lift = (0.986, 0.994, 1.012)
    cb.gamma = (1.006, 1.002, 0.994)
    cb.gain = (1.032, 1.010, 0.984)
    nt.links.new(gl.outputs["Image"], cb.inputs["Image"])

    ld = nt.nodes.new("CompositorNodeLensdist")
    ld.use_fit = True
    for k in ("Distortion", "Distort"):
        if k in ld.inputs:
            ld.inputs[k].default_value = 0.0
    if "Dispersion" in ld.inputs:
        ld.inputs["Dispersion"].default_value = float(dispersion)
    nt.links.new(cb.outputs["Image"], ld.inputs["Image"])

    tex = bpy.data.textures.get("CinemaFilmGrainTex")
    if tex is None:
        tex = bpy.data.textures.new("CinemaFilmGrainTex", type="NOISE")
    nt_tex = nt.nodes.new("CompositorNodeTexture")
    nt_tex.texture = tex
    mix_g = nt.nodes.new("CompositorNodeMixRGB")
    mix_g.blend_type = "SOFT_LIGHT"
    mix_g.inputs["Fac"].default_value = float(grain_strength)
    nt.links.new(ld.outputs["Image"], mix_g.inputs[1])
    nt.links.new(nt_tex.outputs["Color"], mix_g.inputs[2])

    em = nt.nodes.new("CompositorNodeEllipseMask")
    em.width = 0.88
    em.height = 0.88
    em.x = 0.5
    em.y = 0.5
    bl = nt.nodes.new("CompositorNodeBlur")
    bl.filter_type = "FAST_GAUSS"
    bl.use_relative = True
    bl.factor_x = 24.0
    bl.factor_y = 24.0
    nt.links.new(em.outputs["Mask"], bl.inputs["Image"])

    mix_v = nt.nodes.new("CompositorNodeMixRGB")
    mix_v.blend_type = "MULTIPLY"
    mix_v.inputs["Fac"].default_value = float(vignette_strength)
    nt.links.new(mix_g.outputs["Image"], mix_v.inputs[1])
    nt.links.new(bl.outputs["Image"], mix_v.inputs[2])

    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(mix_v.outputs["Image"], comp.inputs["Image"])


def setup_nishita_daylight_world(
    scene,
    biome="temperate",
    sun_elevation_deg=48.0,
    sun_rotation_deg=-35.0,
    sun_size_deg=1.25,
    sun_intensity=1.15,
    cam_glossy_strength=0.25,
    diffuse_strength=0.20,
):
    """Physically-based Nishita Sky tuned for luminous sunlit white siding (sRGB ~235),
    vibrant cerulean sky, airy bounced rooms, and deeply chromatic blue shadows."""
    if not scene.world:
        scene.world = bpy.data.worlds.new("NishitaStudioWorld")
    w = scene.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()

    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING" if bpy.app.version >= (5, 0, 0) else "NISHITA"
    sky.sun_disc = True
    sky.sun_elevation = math.radians(sun_elevation_deg)
    sky.sun_rotation = math.radians(sun_rotation_deg)
    sky.sun_size = math.radians(sun_size_deg)
    sky.sun_intensity = sun_intensity
    sky.altitude = 150.0
    def _set_dust(val):
        if hasattr(sky, "aerosol_density"):
            sky.aerosol_density = val
        elif hasattr(sky, "dust_density"):
            sky.dust_density = val

    if biome == "high_key_desert":
        sky.air_density = 1.25
        _set_dust(1.65)
        sky.ozone_density = 1.80
        cam_glossy_strength = 0.28
        diffuse_strength = 0.26
    elif biome == "tropical":
        sky.air_density = 1.05
        _set_dust(0.85)
        sky.ozone_density = 2.60
    else:  # temperate suburban (Mildly Elsewhere benchmark!)
        sky.air_density = 1.0
        _set_dust(0.65)
        sky.ozone_density = 2.40

    # Gentle 0.80x diffuse vs camera/glossy split (preserves bright bounced interiors & sky mirror reflections!)
    lp = nt.nodes.new("ShaderNodeLightPath")
    m1 = nt.nodes.new("ShaderNodeMath"); m1.operation = "MAXIMUM"
    nt.links.new(lp.outputs["Is Camera Ray"], m1.inputs[0])
    nt.links.new(lp.outputs["Is Glossy Ray"], m1.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath"); m2.operation = "MAXIMUM"
    nt.links.new(m1.outputs["Value"], m2.inputs[0])
    nt.links.new(lp.outputs["Is Transmission Ray"], m2.inputs[1])

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Strength"].default_value = cam_glossy_strength
    nt.links.new(sky.outputs["Color"], bg_cam.inputs["Color"])

    bg_dif = nt.nodes.new("ShaderNodeBackground")
    bg_dif.inputs["Strength"].default_value = diffuse_strength
    nt.links.new(sky.outputs["Color"], bg_dif.inputs["Color"])

    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(m2.outputs["Value"], mix_sh.inputs["Fac"])
    nt.links.new(bg_dif.outputs["Background"], mix_sh.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_sh.inputs[2])

    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(mix_sh.outputs["Shader"], out.inputs["Surface"])
    return w


def build_volumetric_cumulus_sky(
    scene,
    clusters=None,
    seed=17,
):
    """Build true 3D sunlit cauliflower volumetric cumulus clouds (visible_shadow=False so
    they NEVER cast gloomy clouds on houses/lawns, while reflecting crisply in rivers & windows!)."""
    if clusters is None:
        clusters = [
            (-26.0, 58.0, 24.0, 1.35),
            (  8.0, 68.0, 29.0, 1.65),
            ( 36.0, 62.0, 26.0, 1.45),
            (-48.0, 72.0, 22.0, 1.50),
            ( 64.0, 76.0, 27.0, 1.55),
        ]

    # Volumetric cumulus shader with Mie silver-lining anisotropy + soft sky-blue scatter floor
    mat = bpy.data.materials.get("SunlitCumulusVol")
    if mat is None:
        mat = bpy.data.materials.new("SunlitCumulusVol")
        mat.use_nodes = True
        nt = mat.node_tree; nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        vol = nt.nodes.new("ShaderNodeVolumePrincipled")
        vol.inputs["Color"].default_value = (0.98, 0.99, 1.0, 1.0)
        vol.inputs["Anisotropy"].default_value = 0.45
        vol.inputs["Emission Color"].default_value = (0.62, 0.76, 0.96, 1.0)
        vol.inputs["Emission Strength"].default_value = 0.018

        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 3.8
        nz.inputs["Detail"].default_value = 8.0
        nz.inputs["Roughness"].default_value = 0.68
        nt.links.new(tc.outputs["Generated"], nz.inputs["Vector"])

        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.clamp = True
        mr.inputs["From Min"].default_value = 0.38
        mr.inputs["From Max"].default_value = 0.68
        mr.inputs["To Min"].default_value = 0.0
        mr.inputs["To Max"].default_value = 0.72
        nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], vol.inputs["Density"])
        nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])

    rng = random.Random(seed)
    created = []
    for idx, (cx, cy, cz, sc_c) in enumerate(clusters):
        # Build merged multi-lobe cumulus hull with flat base + billowy cauliflower top
        parts = []
        for k in range(11):
            dx = rng.uniform(-9.0, 9.0) * sc_c
            dy = rng.uniform(-3.5, 3.5) * sc_c
            dz = rng.uniform(0.0, 5.2) * sc_c * (1.0 - abs(dx) / (12.0 * sc_c))
            rad = rng.uniform(2.8, 5.4) * sc_c
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rad, location=(cx + dx, cy + dy, cz + dz))
            o = bpy.context.object
            o.scale = (rng.uniform(1.1, 1.5), rng.uniform(0.75, 1.1), rng.uniform(0.65, 1.05))
            parts.append(o)

        bpy.ops.object.select_all(action="DESELECT")
        for p in parts:
            p.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        bpy.ops.object.join()
        cl = bpy.context.object
        cl.name = f"VolCumulus_{idx:02d}"

        # Flatten cumulus bottom cleanly + convert to RAM-safe 64-voxel Volume via Geometry Nodes!
        bpy.ops.object.transform_apply(scale=True)
        min_z = min((cl.matrix_world @ v.co).z for v in cl.data.vertices)
        cut_z = min_z + 1.8 * sc_c
        for v in cl.data.vertices:
            wco = cl.matrix_world @ v.co
            if wco.z < cut_z:
                wco.z = cut_z
                v.co = cl.matrix_world.inverted() @ wco
        cl.data.update()

        mod = cl.modifiers.new("MeshToCloudVol", "NODES")
        ng = bpy.data.node_groups.new(f"VolCloudNG_{idx}", "GeometryNodeTree")
        mod.node_group = ng
        ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        n_in = ng.nodes.new("NodeGroupInput")
        n_out = ng.nodes.new("NodeGroupOutput")
        n_m2v = ng.nodes.new("GeometryNodeMeshToVolume")
        n_m2v.resolution_mode = "VOXEL_AMOUNT"
        n_m2v.inputs["Voxel Amount"].default_value = 56
        n_m2v.inputs["Density"].default_value = 1.0
        n_m2v.inputs["Interior Band Width"].default_value = 3.2
        n_setm = ng.nodes.new("GeometryNodeSetMaterial")
        n_setm.inputs["Material"].default_value = mat
        ng.links.new(n_in.outputs["Geometry"], n_m2v.inputs["Mesh"])
        ng.links.new(n_m2v.outputs["Volume"], n_setm.inputs["Geometry"])
        ng.links.new(n_setm.outputs["Geometry"], n_out.inputs["Geometry"])

        cl.visible_shadow = False
        cl.visible_diffuse = False
        cl.visible_camera = True
        cl.visible_glossy = True
        cl.visible_transmission = True
        created.append(cl)
    return created


def make_cycles_cutaway_water_mats(name_prefix="CyclesPool", frame_end=1):
    """Build Cycles physical closed-prism cutaway water materials:
      - mat_top: IOR 1.333, Transmission 1.0, ripples, VolumeAbsorption + IsShadowRay caustic pass-through!
      - mat_front: IOR 1.025 (zero black TIR!), Transmission 1.0, crystal-clear glass cutaway slice!
      - mat_meniscus: physical dielectric glass rim (IOR 1.45, Rough 0.01) catching crisp highlight strip."""
    def _build(name, ior, ripple_str, add_volume):
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Base Color"].default_value = (0.96, 0.99, 0.99, 1.0)
        bsdf.inputs["IOR"].default_value = ior
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        bsdf.inputs["Roughness"].default_value = 0.018 if ripple_str > 0 else 0.008
        bsdf.inputs["Coat Weight"].default_value = 0.35
        bsdf.inputs["Coat Roughness"].default_value = 0.01

        if ripple_str > 0:
            tc = nt.nodes.new("ShaderNodeTexCoord")
            mp = nt.nodes.new("ShaderNodeMapping")
            nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
            if frame_end > 1:
                mp.inputs["Location"].default_value = (0, 0, 0); mp.inputs["Location"].keyframe_insert("default_value", frame=1)
                mp.inputs["Location"].default_value = (1.2, 0.9, 0.1); mp.inputs["Location"].keyframe_insert("default_value", frame=frame_end)
            nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5.5; nz.inputs["Detail"].default_value = 5.0
            nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = ripple_str; bp.inputs["Distance"].default_value = 0.012
            nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])

            # Noise-free Cycles Shadow-Ray Caustics!
            vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = 7.5
            nt.links.new(mp.outputs["Vector"], vor.inputs["Vector"])
            crmp = nt.nodes.new("ShaderNodeValToRGB")
            crmp.color_ramp.elements[0].position = 0.00; crmp.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
            crmp.color_ramp.elements[1].position = 0.14; crmp.color_ramp.elements[1].color = (0.64, 0.86, 0.84, 1.0)
            nt.links.new(vor.outputs["Distance"], crmp.inputs["Fac"])
            tp = nt.nodes.new("ShaderNodeBsdfTransparent")
            nt.links.new(crmp.outputs["Color"], tp.inputs["Color"])
        else:
            tp = nt.nodes.new("ShaderNodeBsdfTransparent")
            tp.inputs["Color"].default_value = (0.94, 0.98, 0.98, 1.0)

        lp = nt.nodes.new("ShaderNodeLightPath")
        ms = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Shadow Ray"], ms.inputs["Fac"])
        nt.links.new(bsdf.outputs["BSDF"], ms.inputs[1])
        nt.links.new(tp.outputs["BSDF"], ms.inputs[2])
        nt.links.new(ms.outputs["Shader"], out.inputs["Surface"])

        if add_volume:
            va = nt.nodes.new("ShaderNodeVolumeAbsorption")
            va.inputs["Color"].default_value = (0.76, 0.94, 0.96, 1.0)
            va.inputs["Density"].default_value = 0.22
            nt.links.new(va.outputs["Volume"], out.inputs["Volume"])
        return m

    mat_top = _build(f"{name_prefix}_Top", ior=1.333, ripple_str=0.07, add_volume=True)
    mat_front = _build(f"{name_prefix}_Front", ior=1.025, ripple_str=0.0, add_volume=True)
    mat_men = _build(f"{name_prefix}_Meniscus", ior=1.45, ripple_str=0.0, add_volume=False)
    return mat_top, mat_front, mat_men
