# Panic Lab human-style MOTION TEST (16 Nov 2026): boy F in a night kitchen.
# Beats (seconds): 0 calm-worried at the table -> 3.0 thud at the door -> snap toward it, terrified, camera pushes in
# -> 8.4 looks down at his phone -> 9.4 the idea -> 11.5 end.  1080x1920, 30 fps, Cycles OptiX on the RTX 4050.
# blender -b --python scene_motion.py -- <out_dir> [first last] [samples]
import bpy, sys, os, math, random, importlib
from mathutils import Vector, Quaternion, Matrix

A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; FIRST = int(A[1]) if len(A) > 1 else 0; LAST = int(A[2]) if len(A) > 2 else 344
SAMPLES = int(A[3]) if len(A) > 3 else 32
FPS = 30
def F(t): return round(t * FPS)

bpy.ops.wm.open_mainfile(filepath='D:/human-test/out/boyF_human.blend')
import addon_utils
MP = next(m.__name__ for m in addon_utils.modules() if 'mpfb' in m.__name__)
addon_utils.enable(MP, default_set=True)
TS = importlib.import_module(MP + '.services.targetservice').TargetService
LS = importlib.import_module(MP + '.services.locationservice').LocationService

sc = bpy.context.scene
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA') or o.name == 'Plane':
        bpy.data.objects.remove(o)
rig = bpy.data.objects['boyF']; body = bpy.data.objects['boyF.body']

# ---------------- face: shape keys ----------------
UNIT = os.path.join(LS.get_mpfb_data('targets'), 'expression', 'units', 'caucasian')
KB = body.data.shape_keys.key_blocks
def sk(name):
    k = 'ex_' + name
    if k not in KB:
        TS.load_target(body, os.path.join(UNIT, name + '.target.gz'), weight=0, name=k)
    return body.data.shape_keys.key_blocks[k]
for k in KB:
    if k.name.startswith('ex_'): k.value = 0
FACE_UNITS = ['eyebrows-*-inner-up', 'eyebrows-*-up', 'eyebrows-*-extern-up', 'eyebrows-*-down', 'eye-*-opened-up', 'eye-*-closure', 'eye-*-slit',
              'mouth-open', 'mouth-corner-puller', 'mouth-depression-retraction', 'mouth-retraction', 'mouth-compression', 'neck-platysma', 'nose-*-dilatation']
def expand(u): return [u.replace('*', s) for s in ('left', 'right')] if '*' in u else [u]
for u in FACE_UNITS:
    for n in expand(u): sk(n)

FACES = {
    'worried':   {'eyebrows-*-inner-up': 0.45, 'mouth-compression': 0.25, 'eye-*-slit': 0.1},
    'startle':   {'eyebrows-*-inner-up': 0.8, 'eyebrows-*-up': 0.9, 'eye-*-opened-up': 1.0, 'mouth-open': 0.25, 'neck-platysma': 0.5},
    'terrified': {'eyebrows-*-inner-up': 1.0, 'eyebrows-*-up': 0.4, 'eye-*-opened-up': 1.0, 'mouth-open': 0.3, 'mouth-depression-retraction': 1.0,
                  'mouth-retraction': 0.5, 'neck-platysma': 1.0, 'nose-*-dilatation': 0.6},
    'thinking':  {'eyebrows-*-inner-up': 0.5, 'eyebrows-*-down': 0.2, 'eye-*-slit': 0.25, 'mouth-compression': 0.4},
    'idea':      {'eyebrows-*-up': 1.0, 'eyebrows-*-extern-up': 0.5, 'eye-*-opened-up': 0.6, 'mouth-corner-puller': 0.3, 'mouth-open': 0.15},
}
def face_key(name, t):
    want = {}
    for u, w in FACES[name].items():
        for n in expand(u): want[n] = w
    for u in FACE_UNITS:
        for n in expand(u):
            if 'closure' in n: continue
            k = sk(n); k.value = want.get(n, 0.0); k.keyframe_insert('value', frame=F(t))
for t, f in [(0, 'worried'), (2.9, 'worried'), (3.15, 'startle'), (3.6, 'terrified'), (8.2, 'terrified'), (8.9, 'thinking'),
             (9.35, 'thinking'), (9.75, 'idea'), (11.5, 'idea')]:
    face_key(f, t)
def blink(t):
    for n in expand('eye-*-closure'):
        k = sk(n)
        for dt, v in [(-0.07, 0), (0, 1), (0.1, 0)]:
            k.value = v; k.keyframe_insert('value', frame=F(t + dt))
for t in [1.3, 6.9, 9.1]: blink(t)

# eyebrows and lashes follow the face: surface-deform onto the body
for name in ('boyF.eyebrow001', 'boyF.eyelashes01'):
    o = bpy.data.objects[name]
    for m in list(o.modifiers):
        if m.type == 'ARMATURE': o.modifiers.remove(m)
    sd = o.modifiers.new('follow', 'SURFACE_DEFORM'); sd.target = body
    o.modifiers.move(o.modifiers.find('follow'), 0)
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
        bpy.ops.object.surfacedeform_bind(modifier='follow')
    print('bound', name, sd.is_bound)

# ---------------- body: bone keys as world-axis rotations ----------------
REST = {pb.name: pb.bone.matrix_local.to_3x3() for pb in rig.pose.bones}
for pb in rig.pose.bones:
    pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
def wq(bone, rx=0, ry=0, rz=0):
    """rotation given about WORLD axes (rx: tilt forward +, ry: sideways, rz: turn to his left +) -> local quaternion"""
    R = Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y')
    M = REST[bone]
    return (M.inverted() @ R @ M).to_quaternion()
POSE = {}
def pose(t, **bones):
    POSE.setdefault(t, {}).update(bones)
ARM_DOWN = 0.5
base = {'upperarm01.L': (0, ARM_DOWN, 0), 'upperarm01.R': (0, -ARM_DOWN, 0),
        'lowerarm01.L': (0.45, 0, 0), 'lowerarm01.R': (0.45, 0, 0)}
def P(t, extra):
    d = dict(base); d.update(extra); pose(t, **d)
look_table = {'head': (0.22, 0, 0.0), 'neck02': (0.1, 0, 0), 'spine02': (0.05, 0, 0), 'eye.L': (0.18, 0, 0), 'eye.R': (0.18, 0, 0)}
P(0.0, look_table)
P(2.95, look_table)
# the snap toward the door (his left, screen right): eyes lead, head, then spine
P(3.08, {'eye.L': (0, 0, 0.35), 'eye.R': (0, 0, 0.35), 'head': (0.1, 0, 0.05), 'neck02': (0.05, 0, 0), 'spine02': (0.03, 0, 0)})
door = {'head': (-0.05, 0, 0.42), 'neck02': (0, 0, 0.3), 'neck01': (0, 0, 0.12), 'spine02': (0, 0, 0.12), 'spine03': (0, 0, 0.06),
        'eye.L': (0, 0, 0.12), 'eye.R': (0, 0, 0.12),
        'clavicle.L': (0, -0.12, 0), 'clavicle.R': (0, 0.12, 0),           # shoulders up
        'upperarm01.L': (-0.3, ARM_DOWN, 0), 'upperarm01.R': (-0.3, -ARM_DOWN, 0),
        'lowerarm01.L': (-1.2, 0, -0.6), 'lowerarm01.R': (-1.2, 0, 0.6)}    # hands come up to the chest
P(3.45, door)
P(8.2, door)
# back to the table: he looks at his phone
think = {'head': (0.3, 0, 0.08), 'neck02': (0.12, 0, 0.05), 'spine02': (0.08, 0, 0.03), 'eye.L': (0.2, 0, 0), 'eye.R': (0.2, 0, 0),
         'lowerarm01.L': (-0.1, 0, -0.2), 'lowerarm01.R': (-0.1, 0, 0.2)}
P(8.95, think)
P(9.4, think)
idea = dict(think); idea.update({'head': (0.12, 0, 0.0), 'neck02': (0.05, 0, 0), 'eye.L': (0.05, 0, 0), 'eye.R': (0.05, 0, 0)})
P(9.9, idea)
P(11.5, idea)

for t in sorted(POSE):
    for b, r in POSE[t].items():
        pb = rig.pose.bones[b]; pb.rotation_quaternion = wq(b, *r); pb.keyframe_insert('rotation_quaternion', frame=F(t))
# a small step back on the scare
root = rig.pose.bones['root']
for t, y in [(0, 0), (3.1, 0), (3.6, 0.07), (11.5, 0.07)]:
    root.location = (0, 0, 0); root.keyframe_insert('location', frame=F(t))
rig.location = (0, 0, 0); rig.keyframe_insert('location', frame=0)
for t, y in [(3.1, 0), (3.6, 0.07)]:
    rig.location = (0, y, 0); rig.keyframe_insert('location', frame=F(t))

# smooth curves; then add breathing and fear tremble on top (as NLA-free noise modifiers)
for fc in rig.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'; kp.easing = 'AUTO'
def add_noise(bone, idx, strength, scale, t0, t1):
    fc = rig.animation_data.action.fcurves.find(f'pose.bones["{bone}"].rotation_quaternion', index=idx)
    n = fc.modifiers.new('NOISE'); n.strength = strength; n.scale = scale; n.phase = random.random() * 50
    n.use_restricted_range = True; n.frame_start = F(t0); n.frame_end = F(t1); n.blend_in = 6; n.blend_out = 10
random.seed(4)
add_noise('head', 1, 0.012, 2.2, 3.5, 8.3); add_noise('head', 3, 0.012, 2.6, 3.5, 8.3)   # tremble
add_noise('spine03', 1, 0.01, 9, 0, 11.5)                                               # breathing sway
add_noise('spine02', 1, 0.02, 4, 3.5, 8.3)                                              # fast scared breathing
for b in ('lowerarm01.L', 'lowerarm01.R'): add_noise(b, 1, 0.03, 2, 3.6, 8.3)           # shaking hands

# ---------------- set: a night kitchen ----------------
def mat(name, col, rough=0.6, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m
def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m)
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = min(0.01, min(size) / 4); bev.segments = 2
    return o
def cyl(name, loc, r, h, m, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc); o = bpy.context.object; o.name = name
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
WALL = mat('wall', (0.42, 0.38, 0.32), 0.85); FLOOR = mat('floor', (0.23, 0.14, 0.08), 0.45)
WOOD = mat('wood', (0.33, 0.2, 0.11), 0.5); DARKWOOD = mat('darkwood', (0.16, 0.09, 0.05), 0.5)
TRIM = mat('trim', (0.8, 0.78, 0.72), 0.5); NIGHT = mat('night', (0.01, 0.02, 0.05), 0.1, (0.03, 0.06, 0.16), 0.35)
CLOTH = mat('curtain', (0.35, 0.12, 0.1), 0.9); METAL = mat('metal', (0.6, 0.6, 0.62), 0.3)
SHADE = mat('shade', (0.9, 0.82, 0.62), 0.7, (1.0, 0.75, 0.45), 2.5); PHONE = mat('phone', (0.02, 0.02, 0.02), 0.2)
SCREEN = mat('screen', (0.1, 0.2, 0.3), 0.2, (0.45, 0.65, 1.0), 4.0)
box('floor', (0, 0, -0.01), (8, 8, 0.02), FLOOR)
box('backwall', (0, 1.7, 1.6), (8, 0.1, 3.2), WALL)
box('ceiling', (0, 0, 3.0), (8, 8, 0.05), WALL)
box('rightwall', (2.3, 0, 1.6), (0.1, 8, 3.2), WALL)
box('leftwall', (-2.6, 0, 1.6), (0.1, 8, 3.2), WALL)
box('skirting', (0, 1.64, 0.06), (8, 0.03, 0.12), TRIM)
# window behind him (night outside) with frame and curtains
box('glass', (-0.75, 1.66, 1.5), (1.1, 0.02, 1.0), NIGHT)
for x in (-1.32, -0.18): box('wframe', (x, 1.62, 1.5), (0.06, 0.06, 1.1), TRIM)
for z in (0.97, 2.03, 1.5): box('wframe', (-0.75, 1.62, z), (1.2, 0.06, 0.06), TRIM)
box('curtainL', (-1.5, 1.55, 1.45), (0.35, 0.05, 1.5), CLOTH); box('curtainR', (0.0, 1.55, 1.45), (0.35, 0.05, 1.5), CLOTH)
# door on the right wall (where the thud comes from)
box('door', (2.24, 0.6, 1.02), (0.06, 0.9, 2.04), DARKWOOD)
cyl('knob', (2.19, 0.25, 1.0), 0.03, 0.06, METAL).rotation_euler = (0, math.pi / 2, 0)
for y in (0.13, 1.07): box('dframe', (2.22, y, 1.05), (0.08, 0.06, 2.1), TRIM)
# shelf with clutter, a clock and a picture on the back wall
box('shelf', (0.85, 1.55, 1.55), (1.1, 0.22, 0.04), WOOD)
for i, (w, h, c) in enumerate([(0.06, 0.24, (0.5, 0.1, 0.08)), (0.05, 0.22, (0.15, 0.25, 0.4)), (0.07, 0.2, (0.6, 0.5, 0.2)), (0.05, 0.25, (0.2, 0.35, 0.2))]):
    box('book', (0.42 + i * 0.07, 1.55, 1.57 + h / 2), (w, 0.16, h), mat('b%d' % i, c, 0.7))
cyl('jar', (0.95, 1.55, 1.65), 0.06, 0.16, mat('jar', (0.7, 0.75, 0.7), 0.2)); cyl('tin', (1.2, 1.55, 1.63), 0.05, 0.12, mat('tin', (0.7, 0.2, 0.15), 0.4))
c = cyl('clock', (0.85, 1.64, 2.15), 0.17, 0.04, TRIM); c.rotation_euler = (math.pi / 2, 0, 0)
box('picture', (1.75, 1.64, 1.45), (0.45, 0.03, 0.55), mat('pic', (0.3, 0.42, 0.35), 0.6))
box('counter', (-1.9, 1.3, 0.45), (1.2, 0.6, 0.9), WOOD); box('countertop', (-1.9, 1.3, 0.91), (1.25, 0.65, 0.04), TRIM)
# table in front of him, with the phone and a lamp
box('tabletop', (0, -0.55, 0.76), (1.3, 0.75, 0.05), WOOD)
for x in (-0.58, 0.58):
    for y in (-0.85, -0.25): box('leg', (x, y, 0.37), (0.05, 0.05, 0.74), WOOD)
ph = box('phone', (0.12, -0.42, 0.792), (0.08, 0.16, 0.012), PHONE); ph.rotation_euler = (0, 0, 0.35)
sc_ = box('screen', (0.12, -0.42, 0.799), (0.07, 0.145, 0.002), SCREEN); sc_.rotation_euler = (0, 0, 0.35)
cyl('lampbase', (-0.48, -0.42, 0.8), 0.07, 0.04, METAL); cyl('lamppole', (-0.48, -0.42, 0.98), 0.012, 0.36, METAL)
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.17, radius2=0.09, depth=0.18, location=(-0.48, -0.42, 1.2), end_fill_type='NOTHING')
lamp = bpy.context.object; lamp.data.materials.append(SHADE); bpy.ops.object.shade_smooth()
cyl('mug', (0.38, -0.65, 0.83), 0.045, 0.1, mat('mug', (0.75, 0.72, 0.65), 0.3))
box('chair_seat', (-0.9, -0.2, 0.46), (0.45, 0.45, 0.04), WOOD); box('chair_back', (-0.9, 0.02, 0.75), (0.45, 0.04, 0.6), WOOD)
for x in (-1.1, -0.7):
    for y in (-0.4, 0.0): box('cleg', (x, y, 0.23), (0.04, 0.04, 0.46), WOOD)

# ---------------- light ----------------
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.03, 0.06, 1)
def light(name, kind, loc, energy, col, size=0.5, aim=None):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = col
    if kind == 'AREA': l.size = size
    if kind == 'POINT': l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    if aim: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
light('lamp', 'POINT', (-0.48, -0.42, 1.15), 55, (1.0, 0.72, 0.42), 0.06)
light('key', 'AREA', (-1.0, -1.6, 1.9), 70, (1.0, 0.8, 0.6), 0.8, (0, 0.1, 1.5))
mo = light('moon', 'AREA', (-0.75, 1.2, 2.2), 120, (0.55, 0.7, 1.0), 0.8, (0, 0.2, 1.5)); mo.visible_camera = False; mo.visible_glossy = False
light('fill', 'AREA', (1.6, -1.8, 1.3), 25, (0.6, 0.72, 1.0), 2.0, (0, 0, 1.4))
ph_l = light('phoneglow', 'POINT', (0.12, -0.42, 0.85), 1.5, (0.5, 0.7, 1.0), 0.05)

# ---------------- camera ----------------
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 40; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
tgt = bpy.data.objects.new('target', None); sc.collection.objects.link(tgt)
cam.data.dof.focus_object = tgt
tc = cam.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
CAM = [  # t, camera pos, look-at
    (0.0,  (0.35, -2.75, 1.45), (0.0, 0.0, 1.30)),
    (2.95, (0.30, -2.45, 1.47), (0.0, 0.0, 1.33)),
    (3.25, (0.26, -2.05, 1.52), (0.04, 0.0, 1.45)),     # quick push on the thud
    (8.2,  (0.38, -1.20, 1.58), (0.06, 0.05, 1.55)),    # slow creep to a close-up
    (9.4,  (0.10, -1.45, 1.62), (0.02, -0.2, 1.30)),    # drift up and tilt down: his face and the phone
    (11.5, (0.00, -1.62, 1.66), (0.02, -0.15, 1.36)),
]
for t, p, l in CAM:
    cam.location = p; cam.keyframe_insert('location', frame=F(t))
    tgt.location = l; tgt.keyframe_insert('location', frame=F(t))
for o in (cam, tgt):
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'
# camera jolt on the thud
for i in range(3):
    fc = cam.animation_data.action.fcurves.find('location', index=i)
    n = fc.modifiers.new('NOISE'); n.strength = 0.03; n.scale = 1.5; n.phase = i * 7
    n.use_restricted_range = True; n.frame_start = F(3.0); n.frame_end = F(3.6); n.blend_in = 1; n.blend_out = 8
    n2 = fc.modifiers.new('NOISE'); n2.strength = 0.006; n2.scale = 25; n2.phase = 30 + i * 11   # handheld drift

# ---------------- render ----------------
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
print('devices', [(d.name, d.use) for d in prefs.devices if d.use])
sc.cycles.device = 'GPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.fps = FPS
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.frame_start, sc.frame_end = FIRST, LAST
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, 'f_')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath='D:/human-test/motion/motion_test.blend')
if os.environ.get('STILLS'):
    for t in [float(x) for x in os.environ['STILLS'].split(',')]:
        sc.frame_set(F(t)); sc.render.filepath = os.path.join(OUT, 'still_%05.2f.png' % t)
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print('DONE')
