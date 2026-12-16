import bpy, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def fac(a):
    l = a.matrix_world @ a.pose.bones['LeftUpLeg'].head - a.matrix_world @ a.pose.bones['RightUpLeg'].head
    l.z=0; return l.normalized().cross(Vector((0,0,1)))
for c in ['17_03','77_34','69_70','16_08','91_32']:
    bpy.ops.import_anim.bvh(filepath=f'D:/human-test/mocap/{c}.bvh', global_scale=0.056, frame_start=0, use_fps_scale=False, update_scene_duration=False, axis_forward='-Z', axis_up='Y')
    a=bpy.context.object; n=int(a.animation_data.action.frame_range[1])
    out=[]
    for f in range(0, n-60, 60):
        sc.frame_set(f); p0=a.matrix_world@a.pose.bones['Hips'].head; fv=fac(a)
        sc.frame_set(f+60); p1=a.matrix_world@a.pose.bones['Hips'].head
        d=p1-p0; d.z=0
        ang = math.degrees(math.atan2(fv.cross(d).z, fv.dot(d))) if d.length>0.05 else None
        out.append(f"{f/120:.1f}:{d.length:.2f}m/{'--' if ang is None else int(ang)}")
    print('CLIP', c, ' '.join(out))
    bpy.data.objects.remove(a)
