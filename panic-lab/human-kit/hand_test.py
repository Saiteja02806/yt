import bpy, os
from mathutils import Vector, Quaternion
bpy.ops.wm.open_mainfile(filepath='D:/human-test/out_cmu/boyF_human.blend')
rig=bpy.data.objects['boyF']; sc=bpy.context.scene
print('HANDBONES', [b.name for b in rig.data.bones if 'Hand' in b.name or 'Finger' in b.name or 'Thumb' in b.name])
V=float(os.environ['V']); AX=os.environ['AX']
for pb in rig.pose.bones:
    pb.rotation_mode='XYZ'
for n in ['LeftFingerBase','LeftHandFinger1']:
    e=[0,0,0]; e['XYZ'.index(AX)]=V; rig.pose.bones[n].rotation_euler=e
e=[0,0,0]; e['XYZ'.index(AX)]=V*0.5; rig.pose.bones['LThumb'].rotation_euler=e
bpy.context.view_layer.update()
h=rig.matrix_world@rig.pose.bones['LeftHand'].head
sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x=sc.render.resolution_y=400
cam=sc.camera; cam.location=h+Vector((0.15,-0.45,0.05)); cam.data.lens=50
cam.rotation_euler=(h-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.filepath=f'D:/human-test/out/hand_{AX}{V}.png'; bpy.ops.render.render(write_still=True)
