"""Measure the evaluated Blender animation used by the encoder."""

import json
from pathlib import Path

import bpy


root=Path(__file__).resolve().parent
scene=bpy.context.scene
ramp=bpy.data.objects["Plant Operator | Pose Rig"]
trolley=bpy.data.objects["Trolley | animated chassis"]
probe=[]
for f in range(1,121):
    scene.frame_set(f)
    graph=bpy.context.evaluated_depsgraph_get()
    rig=ramp.evaluated_get(graph)
    world=lambda bone:list(rig.matrix_world@rig.pose.bones[bone].head)
    probe.append({"frame":f,"head":world("head"),"feet":{s:world("foot."+s) for s in "LR"},
                  "wrists":{s:world("wrist."+s) for s in "LR"},
                  "trolley":list(trolley.evaluated_get(graph).matrix_world.translation)})
(root/"cycles-geometry.json").write_text(json.dumps(probe,indent=2))
