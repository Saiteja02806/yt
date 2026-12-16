# Quaternius Universal Base Character (CC0) as it comes: hair + brows on, posed by 4 Universal Animation Library clips.
import bpy, math, os
from mathutils import Vector
UBC = 'D:/styled-test/ubc/Universal Base Characters[Standard]/'
UAL = 'D:/styled-test/ual/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=UAL)
lib = [o for o in bpy.data.objects]
for o in lib: bpy.data.objects.remove(o)
CLIPS = [('Idle_Loop_Armature', 0.3), ('Crouch_Fwd_Loop_Armature', 0.4), ('PickUp_Table_Armature', 0.5), ('Hit_Chest_Armature', 0.35), ('Sprint_Loop_Armature', 0.3)]
for i, (clip, ph) in enumerate(CLIPS):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=UBC + 'Base Characters/Godot - UE/Superhero_Male_FullBody.gltf')
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == 'ARMATURE')
    for o in new:
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
    # hair: the parted style, placed at origin then bound to the head bone
    b2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=UBC + 'Hairstyles/Origin at 0/glTF (Godot)/Hair_SimpleParted.gltf')
    for h in [o for o in bpy.data.objects if o not in b2]:
        if h.type != 'MESH': bpy.data.objects.remove(h); continue
        mw = h.matrix_world.copy(); h.parent = arm; h.parent_type = 'BONE'; h.parent_bone = 'Head'
        bpy.context.view_layer.update(); h.matrix_world = mw
    act = bpy.data.actions[clip]
    arm.animation_data_create(); arm.animation_data.action = act
    arm.location.x = (i - 2) * 1.1
    fr = act.frame_range; f = fr[0] + (fr[1] - fr[0]) * ph
    # each character shows its own frame: bake that pose by an NLA-free trick (offset the action with a strip time)
    tr = arm.animation_data.nla_tracks.new(); st = tr.strips.new(clip, int(fr[0]), act); arm.animation_data.action = None
    st.action_frame_start = f; st.action_frame_end = f + 1; st.frame_end = st.frame_start + 400; st.extrapolation = 'HOLD'
sc.frame_set(1)
# stage
bpy.ops.mesh.primitive_plane_add(size=40); fl = bpy.context.object
m = bpy.data.materials.new('f'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.55, 0.57, 0.53, 1); fl.data.materials.append(m)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.8, 0.86, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.9
def light(n, loc, e, s):
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-3, -5, 5), 900, 4); light('rim', (3, 4, 4), 400, 3)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -7.2, 1.3); cam.data.lens = 35
cam.rotation_euler = (Vector((0, 0, 0.95)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
for d in p.devices: d.use = d.type == 'OPTIX'
print('devices', [d.name for d in p.devices if d.use])
sc.cycles.device = 'GPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.filepath = 'D:/styled-test/lineup.png'; bpy.ops.render.render(write_still=True)
# face close-up of the idle one
cam.location = (-2.2 + 0.25, -1.3, 1.62); cam.data.lens = 60
cam.rotation_euler = (Vector((-2.2, 0, 1.58)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.resolution_x, sc.render.resolution_y = 1080, 1080
sc.render.filepath = 'D:/styled-test/face.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath='D:/styled-test/lineup.blend')
