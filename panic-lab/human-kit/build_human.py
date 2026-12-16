# Panic Lab: realistic human test of hero boy F (olive field jacket, brown short hair).
# blender -b --python build_human.py -- <out_dir>
import bpy, sys, os, shutil, math, json
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1]
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
for m in addon_utils.modules():
    if 'mpfb' in m.__name__:
        addon_utils.enable(m.__name__, default_set=True)
        MP = m.__name__
print('MPFB module', MP)
import importlib
LS = importlib.import_module(MP + '.services.locationservice').LocationService
HS = importlib.import_module(MP + '.services.humanservice').HumanService
TS = importlib.import_module(MP + '.services.targetservice').TargetService
CS = importlib.import_module(MP + '.services.clothesservice').ClothesService

# copy the CC0 system assets into MPFB's user data dir once
dst = LS.get_user_data('')
if not os.path.exists(os.path.join(dst, 'skins', 'young_caucasian_male')):
    for d in os.listdir('D:/human-test/assets'):
        shutil.copytree(os.path.join('D:/human-test/assets', d), os.path.join(dst, d), dirs_exist_ok=True)

info = HS.get_default_human_info() if hasattr(HS, 'get_default_human_info') else None
info = {
    'phenotype': {'gender': 1.0, 'age': 0.42, 'muscle': 0.5, 'weight': 0.45, 'proportions': 0.6, 'height': 0.5,
                  'cupsize': 0.5, 'firmness': 0.5, 'race': {'asian': 0.0, 'caucasian': 1.0, 'african': 0.0}},
    'rig': os.environ.get('RIG', 'default'), 'eyes': 'high-poly.mhclo', 'eyebrows': 'eyebrow001.mhclo', 'eyelashes': 'eyelashes01.mhclo',
    'tongue': '', 'teeth': 'teeth_base.mhclo', 'hair': 'short02.mhclo', 'proxy': '', 'targets': [],
    'clothes': ['male_casualsuit05.mhclo', 'shoes01.mhclo'], 'skin_mhmat': 'young_caucasian_male.mhmat',
    'skin_material_type': 'ENHANCED_SSS', 'eyes_material_type': 'PROCEDURAL_EYES',
    'skin_material_settings': {}, 'eyes_material_settings': {}, 'expressions': [], 'name': 'boyF',
}
ov = json.loads(os.environ.get('HUMAN_OVR', '{}'))
for k, v in ov.items():
    if k == 'phenotype': info['phenotype'].update(v)
    else: info[k] = v
settings = {'mask_helpers': True, 'detailed_helpers': True, 'extra_vertex_groups': True, 'feet_on_ground': True,
            'scale': 0.1, 'subdiv_levels': 1, 'load_clothes': True, 'material_instances': 'ENHANCED'}
basemesh = HS.deserialize_from_dict(info, settings)
print('basemesh', basemesh, [o.name for o in bpy.data.objects])

# --- olive tint on the jacket, darker brown hair ---
def tint(obj_pred, rgb, fac):
    for o in bpy.data.objects:
        if o.type == 'MESH' and obj_pred(o.name.lower()):
            for s in o.material_slots:
                m = s.material
                if not m or not m.use_nodes: continue
                nt = m.node_tree
                for n in nt.nodes:
                    if n.type == 'BSDF_PRINCIPLED':
                        lk = n.inputs['Base Color'].links
                        if not lk: n.inputs['Base Color'].default_value = (*rgb, 1); continue
                        src = lk[0].from_socket
                        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
                        mix.inputs['Factor'].default_value = fac
                        mix.inputs[7].default_value = (*rgb, 1)
                        nt.links.new(src, mix.inputs[6]); nt.links.new(mix.outputs[2], n.inputs['Base Color'])
tint(lambda n: 'short02' in n, (0.28, 0.17, 0.10), 0.6)
if os.environ.get('ZOMBIE'):
    tint(lambda n: n.endswith('.body'), (0.62, 0.72, 0.58), 0.75)
    tint(lambda n: 'worksuit' in n, (0.45, 0.42, 0.36), 0.8)
    tint(lambda n: 'short04' in n, (0.3, 0.3, 0.28), 0.7)

# --- pose: arms down from the A-pose ---
rig = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
print('rig bones', [b.name for b in rig.pose.bones][:60] if rig else None)

def find_bone(*names):
    for n in names:
        if rig and n in rig.pose.bones: return rig.pose.bones[n]
    return None

from mathutils import Matrix
def rot_bone(name, ang, axis='Y'):
    pb = rig.pose.bones.get(name)
    if not pb: print('no bone', name); return
    h = pb.head.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
def arm_down(side):
    pb = rig.pose.bones['upperarm01.' + side]; pb.rotation_mode = 'XYZ'
    tip = rig.pose.bones['lowerarm02.' + side] if 'lowerarm02.' + side in rig.pose.bones else rig.pose.bones['lowerarm01.' + side]
    best = None
    for ax in range(3):
        for a in [x * 0.05 for x in range(-30, 31)]:
            e = [0, 0, 0]; e[ax] = a; pb.rotation_euler = e
            bpy.context.view_layer.update()
            sh = (rig.matrix_world @ pb.head); t = (rig.matrix_world @ tip.tail)
            d = (t - sh).normalized()
            # want: pointing down, a little out to the side, not forward/back
            score = -d.z - 2 * abs(d.y) - abs(abs(d.x) - 0.2)
            if best is None or score > best[0]: best = (score, list(e), tuple(round(c, 2) for c in d))
    pb.rotation_euler = best[1]; print('arm', side, best)
bpy.context.view_layer.update()
def set_arms(down=1.0):
    for side, sgn in (('L', 1), ('R', -1)):
        b = find_bone('upperarm01.' + side, 'upper_arm.' + side)
        if b:
            b.rotation_mode = 'XYZ'; b.rotation_euler = (0, 0, sgn * -0.0)
            b.rotation_mode = 'QUATERNION'
        lo = find_bone('lowerarm01.' + side)
        if lo: lo.rotation_mode = 'XYZ'; lo.rotation_euler = (0.25, 0, 0)

# --- expressions from MakeHuman face units ---
UNIT = os.path.join(LS.get_mpfb_data('targets'), 'expression', 'units', 'caucasian')
loaded = {}
def expr(d):
    for k in loaded: loaded[k].value = 0
    for k, w in d.items():
        for side in (['left', 'right'] if '*' in k else [None]):
            name = k.replace('*', side) if side else k
            if name not in loaded:
                TS.load_target(basemesh, os.path.join(UNIT, name + '.target.gz'), weight=0, name='ex_' + name)
                loaded[name] = basemesh.data.shape_keys.key_blocks['ex_' + name]
            loaded[name].value = w
    for o in bpy.data.objects:
        if o.type == 'MESH' and o is not basemesh and any(k in o.name for k in ('eyebrow', 'eyelash', 'high-poly', 'teeth')):
            try: CS.fit_clothes_to_human(o, basemesh, set_parent=False)
            except Exception as ex: print('refit fail', o.name, ex)

EMO = {
    'calm': {'mouth-corner-puller': 0.12},
    'terrified': {'eyebrows-*-inner-up': 1.0, 'eyebrows-*-up': 0.4, 'eye-*-opened-up': 1.0, 'mouth-open': 0.35, 'mouth-depression-retraction': 1.0, 'mouth-retraction': 0.5, 'neck-platysma': 1.0, 'nose-*-dilatation': 0.6},
    'idea': {'eyebrows-*-up': 1.0, 'eyebrows-*-extern-up': 0.5, 'eye-*-opened-up': 0.6, 'mouth-corner-puller': 0.35, 'mouth-open': 0.3},
    'relieved': {'eye-*-slit': 0.45, 'mouth-corner-puller': 0.75, 'eyebrows-*-inner-up': 0.35},
}

# --- scene: Cycles on the NVIDIA card (OptiX) ---
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
print('devices', [(d.name, d.use) for d in prefs.devices])
sc.cycles.device = 'GPU'; sc.cycles.samples = 96; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1080
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.68, 0.78, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.6
def light(name, loc, energy, size, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.55)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-1.4, -2.2, 2.4), 260, 1.6, (1, 0.95, 0.88))
light('fill', (1.8, -1.8, 1.7), 90, 2.0, (0.85, 0.9, 1))
light('rim', (0.6, 1.8, 2.2), 180, 1.0)
# backdrop
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 4, 0), rotation=(math.pi / 2, 0, 0))
bd = bpy.context.object; mt = bpy.data.materials.new('bd'); mt.use_nodes = True
mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.55, 0.6, 0.66, 1); bd.data.materials.append(mt)

# head height
zs = [ (basemesh.matrix_world @ v.co).z for v in basemesh.data.vertices ]
top = max(zs); print('height', top)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam

def shoot(name, loc, look, lens):
    cam.location = loc; cam.data.lens = lens
    cam.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)

hz = top - 0.12
if os.environ.get('NORENDER'):
    expr({}); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'boyF_human.blend')); print('DONE'); raise SystemExit
for e, d in EMO.items():
    expr(d)
    shoot('face_' + e, (0.0, -1.1, hz + 0.0), (0, 0, hz - 0.06), 70)
expr(EMO['calm'])
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
shoot('full_body', (0, -5.2, top * 0.55), (0, 0, top * 0.5), 50)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'boyF_human.blend'))
print('DONE')
