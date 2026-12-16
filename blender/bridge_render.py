# Render frames exported by the Remotion SceneExporter (ShortEngine.tsx) in Blender.
# usage: blender -b --python bridge_render.py -- <glb_dir> <out_dir> <EEVEE|CYCLES> [first] [last] [samples]
# Each frame_XXXX.glb is imported on its own (fresh scene), relit, outlined and rendered to <out_dir>/XXXX.png.
import bpy, sys, os, json, time, math
from mathutils import Matrix

a = sys.argv[sys.argv.index('--') + 1:]
GLB, OUT, ENGINE = a[0], a[1], a[2].upper()
FIRST = int(a[3]) if len(a) > 3 else 0
LAST = int(a[4]) if len(a) > 4 else 99999
LIGHT_K = float(os.environ.get('LIGHT_K', '3500'))
POINT_W = float(os.environ.get('POINT_W', '66'))   # Blender watts per three.js point-light unit (matched on shot 16)
SUN_K = float(os.environ.get('SUN_K', '2.0'))      # Blender sun strength per three.js directional unit
HEMI_K = float(os.environ.get('HEMI_K', '0.25'))   # world strength per three.js hemisphere/ambient unit
SKY = os.environ.get('SKY', 'FFE2B8')
SKY_S = float(os.environ.get('SKY_S', '0.15'))
EMIT_K = float(os.environ.get('EMIT_K', '0.6'))
SAMPLES = int(a[5]) if len(a) > 5 else (64 if ENGINE == 'CYCLES' else 32)
os.makedirs(OUT, exist_ok=True)

# three.js world (Y up) -> Blender world (Z up): (x, y, z) -> (x, -z, y). Both cameras look down local -Z.
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))


def setup_render():
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    if ENGINE == 'CYCLES':
        sc.render.engine = 'CYCLES'
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = 'OPTIX'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type == 'OPTIX'
        sc.cycles.device = 'GPU'
        sc.cycles.samples = SAMPLES
        sc.cycles.use_denoising = True
        sc.cycles.max_bounces = 4
    else:
        sc.render.engine = 'BLENDER_EEVEE_NEXT'
        sc.eevee.taa_render_samples = SAMPLES
        sc.eevee.use_shadows = True
    w = bpy.data.worlds.new('sky')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    srgb = lambda c: (c / 255) ** 2.2
    bg.inputs['Color'].default_value = (*[srgb(int(SKY[i:i + 2], 16)) for i in (0, 2, 4)], 1)
    bg.inputs['Strength'].default_value = SKY_S
    # the sky lights the room but the camera sees black behind the set, like the code version
    nt = w.node_tree
    lp = nt.nodes.new('ShaderNodeLightPath')
    dark = nt.nodes.new('ShaderNodeBackground')
    dark.inputs['Color'].default_value = (0, 0, 0, 1)
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
    nt.links.new(bg.outputs[0], mix.inputs[1])
    nt.links.new(dark.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['World Output'].inputs['Surface'])
    sc.world = w
    w['bg'], w['dark'] = bg.name, dark.name
    # soft glow on bright spots, like the bloom in the code version
    sc.use_nodes = True
    ct = sc.node_tree
    rl, comp = ct.nodes['Render Layers'], ct.nodes['Composite']
    gl = ct.nodes.new('CompositorNodeGlare')
    gl.glare_type, gl.quality, gl.threshold, gl.mix, gl.size = 'FOG_GLOW', 'HIGH', 0.8, -0.75, 8
    ct.links.new(rl.outputs['Image'], gl.inputs['Image'])
    ct.links.new(gl.outputs['Image'], comp.inputs['Image'])


def hexlin(h):
    return [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]


def tb(v):  # three.js position -> Blender position
    from mathutils import Vector
    return Vector((v[0], -v[2], v[1]))


def apply_lights(cam):
    """Rebuild the lights from the three.js values the exporter sent (the glTF ones are dropped)."""
    from mathutils import Vector
    lights = cam.get('lights')
    if lights is None:
        return False
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    w = bpy.context.scene.world
    nt = w.node_tree
    bg, dark = nt.nodes[w['bg']], nt.nodes[w['dark']]
    sky, strength = [0, 0, 0], 0.0
    for L in lights:
        t = L['type']
        if t in ('HemisphereLight', 'AmbientLight'):
            c = hexlin(L['color'])
            if t == 'HemisphereLight':  # world is one colour: lean to the sky colour, a little ground
                g = hexlin(L['ground'])
                c = [0.75 * c[i] + 0.25 * g[i] for i in range(3)]
            k = L['intensity'] * HEMI_K
            sky = [sky[i] + c[i] * k for i in range(3)]
            strength += k
    if strength > 0:
        bg.inputs['Color'].default_value = (*[x / strength for x in sky], 1)
        bg.inputs['Strength'].default_value = strength
    else:
        bg.inputs['Strength'].default_value = 0.0
    if cam.get('bg'):
        dark.inputs['Color'].default_value = (*hexlin(cam['bg']), 1)
    for L in lights:
        t = L['type']
        if t not in ('PointLight', 'DirectionalLight', 'SpotLight'):
            continue
        kind = {'PointLight': 'POINT', 'DirectionalLight': 'SUN', 'SpotLight': 'SPOT'}[t]
        ld = bpy.data.lights.new(t, kind)
        ld.color = hexlin(L['color'])
        if kind == 'SUN':
            ld.energy = L['intensity'] * SUN_K
            ld.angle = math.radians(2)
        else:
            ld.energy = L['intensity'] * POINT_W
            ld.shadow_soft_size = 0.5
            if kind == 'SPOT':
                ld.spot_size = 2 * L.get('angle', 0.6)
                ld.spot_blend = L.get('penumbra', 0.2)
        ld.use_shadow = bool(L['shadow']) or kind != 'SUN'
        ob = bpy.data.objects.new(t, ld)
        bpy.context.scene.collection.objects.link(ob)
        ob.location = tb(L['pos'])
        if 'target' in L:
            d = tb(L['target']) - ob.location
            ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return True


def outline_material():
    m = bpy.data.materials.get('INK')
    if m:
        return m
    m = bpy.data.materials.new('INK')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    ink = nt.nodes.new('ShaderNodeEmission')
    ink.inputs['Color'].default_value = (0.02, 0.02, 0.02, 1)
    clear = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    # inverted hull: only the back faces of the inflated shell show (front faces are see-through)
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(ink.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    for k, v in (('blend_method', 'HASHED'), ('shadow_method', 'NONE'), ('surface_render_method', 'DITHERED')):
        try:
            setattr(m, k, v)
        except Exception:
            pass
    return m


def back_only(mat):
    """three.js BackSide: only the inside of the shell is drawn (scaled ink outline shells, sky domes)."""
    m = mat.copy()
    nt = m.node_tree
    out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
    src = out.inputs['Surface'].links[0].from_socket
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    clear = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(src, mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    for k, v in (('blend_method', 'HASHED'), ('surface_render_method', 'DITHERED'), ('use_backface_culling', False)):
        try:
            setattr(m, k, v)
        except Exception:
            pass
    m['culled'] = 1
    return m


def cull_back(mat):
    """three.js draws one-sided surfaces only from the front; Blender (Cycles) draws both sides.
    Make the back side see-through so walls seen from behind vanish as they do in the code version."""
    if not mat or not mat.use_nodes or not mat.use_backface_culling or mat.get('culled'):
        return
    nt = mat.node_tree
    out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
    if not out or not out.inputs['Surface'].links:
        return
    src = out.inputs['Surface'].links[0].from_socket
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    clear = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(src, mix.inputs[1])
    nt.links.new(clear.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    for k, v in (('blend_method', 'HASHED'), ('surface_render_method', 'DITHERED')):
        try:
            setattr(mat, k, v)
        except Exception:
            pass
    mat['culled'] = 1


def toonify(mat):
    """Matte look: no specular hotspot (Celyxi rule). Unlit/emissive materials are left alone."""
    if not mat or not mat.use_nodes:
        return
    for n in mat.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            n.inputs['Roughness'].default_value = 1.0
            if 'Specular IOR Level' in n.inputs:
                n.inputs['Specular IOR Level'].default_value = 0.0
            n.inputs['Metallic'].default_value = 0.0
            if 'Emission Strength' in n.inputs:
                n.inputs['Emission Strength'].default_value *= EMIT_K


def process(json_path):
    ink = outline_material()
    rebuilt = apply_lights(json.load(open(json_path)))
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT' and not rebuilt:
            # keep the scene's own lights; three.js intensities are not in watts, so rescale per type
            # glTF stores candela; the importer turns three.js intensity 9 into ~0.17 W. Scale back to a room lamp.
            L = o.data
            if L.type == 'SUN':
                L.energy = min(L.energy, 6.0)
            else:
                L.energy = L.energy * LIGHT_K
                L.shadow_soft_size = 0.5
        if o.type == 'MESH' and o.name.startswith('OUTLINE_') and os.environ.get('NOINK'):
            o.hide_render = True
        elif o.type == 'MESH' and o.name.startswith('OUTLINE_'):
            t = float(o.name.split('_')[1].split('.')[0] + '.' + o.name.split('_')[1].split('.')[1][:4])
            o.data = o.data.copy()  # the hull shares mesh data with its part; never repaint the part
            o.data.materials.clear()
            o.data.materials.append(ink)
            d = o.modifiers.new('hull', 'DISPLACE')
            d.direction, d.mid_level, d.strength = 'NORMAL', 0.0, t
            o.visible_shadow = False
        elif o.type == 'MESH' and o.name.startswith('BACKSIDE_'):
            o.visible_shadow = False
            for s in o.material_slots:
                if s.material and s.material.use_nodes:
                    bm = back_only(s.material)
                    s.link = 'OBJECT'
                    s.material = bm
        elif o.type == 'MESH':
            for s in o.material_slots:
                toonify(s.material)
                if not os.environ.get('NOCULL'):
                    cull_back(s.material)
    # a lamp's own shade (a closed cone in Blender) must not swallow its light: meshes that contain a
    # light stop casting shadows, as the shade in the code version lets the light out
    from mathutils import Vector
    lights = [o.matrix_world.translation for o in bpy.data.objects if o.type == 'LIGHT']
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        lo = Vector(map(min, *bb)) - Vector((0.05,) * 3)
        hi = Vector(map(max, *bb)) + Vector((0.05,) * 3)
        if any(all(lo[i] <= p[i] <= hi[i] for i in range(3)) for p in lights):
            o.visible_shadow = False
    cam = json.load(open(json_path))
    m = cam['matrixWorld']
    M = Matrix([[m[0], m[4], m[8], m[12]], [m[1], m[5], m[9], m[13]], [m[2], m[6], m[10], m[14]], [0, 0, 0, 1]])
    cd = bpy.data.cameras.new('cam')
    cd.sensor_fit = 'VERTICAL'
    cd.angle_y = math.radians(cam['fov'])
    cd.clip_start, cd.clip_end = cam['near'], cam['far']
    co = bpy.data.objects.new('cam', cd)
    bpy.context.scene.collection.objects.link(co)
    co.matrix_world = C @ M
    bpy.context.scene.camera = co


frames = sorted(f for f in os.listdir(GLB) if f.endswith('.glb') and FIRST <= int(f[6:10]) <= LAST)
times = []
for f in frames:
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    setup_render()
    bpy.ops.import_scene.gltf(filepath=os.path.join(GLB, f))
    process(os.path.join(GLB, f.replace('.glb', '.json')))
    bpy.context.scene.render.filepath = os.path.join(OUT, f[6:10] + '.png')
    t1 = time.time()
    bpy.ops.render.render(write_still=True)
    times.append((f, round(t1 - t0, 1), round(time.time() - t1, 1)))
    print('FRAME', *times[-1], flush=True)
json.dump(times, open(os.path.join(OUT, 'times.json'), 'w'))
