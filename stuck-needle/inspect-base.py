import bpy
s=bpy.context.scene
rig=bpy.data.objects["Plant Operator | Pose Rig"]
for b in rig.pose.bones:
 if b.name.startswith(("spine","root","pelvis","head","neck","foot","finger2-3","wrist")):
  print(b.name, b.parent.name if b.parent else "", tuple(round(x,4) for x in rig.matrix_world @ b.head))
for o in s.objects:
 if o.name.startswith(("Gauge","Cast pipe","Lateral","Riser","01 Gauge","04 Gauge")):
  print(o.name,tuple(round(x,4) for x in o.matrix_world.translation),o.type,o.parent.name if o.parent else "")
for ids in [rig,bpy.data.objects["Plant Operator.body"].data.shape_keys,bpy.data.objects["Valve | wheel pivot"],bpy.data.objects["Gauge | needle pivot"]]:
 print(ids.name,ids.animation_data.action.name,len(ids.animation_data.action.fcurves))
