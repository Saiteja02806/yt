import bpy, math
bpy.ops.wm.open_mainfile(filepath='D:/human-test/action/action_test.blend')
sc=bpy.context.scene; rig=bpy.data.objects['boyF']
for o in bpy.data.objects:
    if o.type=='MESH': o.hide_viewport=True
cross=[];gaps=[]
for f in range(0,360):
    sc.frame_set(f)
    def P(b,t=False): pb=rig.pose.bones[b]; return rig.matrix_world@(pb.tail if t else pb.head)
    # knee & ankle separation measured across the body (hip-to-hip axis)
    ax=(P('LeftUpLeg')-P('RightUpLeg')); ax.z=0; ax.normalize()
    k=(P('LeftLeg')-P('RightLeg')).dot(ax); a=(P('LeftFoot')-P('RightFoot')).dot(ax)
    gaps.append((f,round(k,3),round(a,3)))
    if k<0.08 or a<0.0: cross.append(f)
print('HIPW', round((P('LeftUpLeg')-P('RightUpLeg')).length,3))
print('CROSS/PINCH frames', len(cross))
print('GAPS', [g for g in gaps[::20]])
