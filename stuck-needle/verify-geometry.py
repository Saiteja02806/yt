"""Check the reopened film's real hand surfaces, planted feet, and cue timing."""
import hashlib
import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view

folder=Path(__file__).resolve().parent
scene=bpy.context.scene
body=bpy.data.objects["Plant Operator.body"]
rig=bpy.data.objects["Plant Operator | Pose Rig"]
rim=bpy.data.objects["Valve | handwheel rim"]
wheel=bpy.data.objects["Valve | wheel pivot"]
needle=bpy.data.objects["Gauge | needle pivot"]
glass=bpy.data.objects["Gauge | glass contact surface"]
source=Path("C:/Users/chund/OneDrive/Desktop/notch/.scratch/hidden-hands-character-study/operator-v2/plant-operator-v2.blend")
assert hashlib.sha256(source.read_bytes()).hexdigest()=="8eaaaa95c182760f2a38c76f3b413e3bb451b470011972e4e220549992c439ce"
assert len(rig.pose.bones)==163
assert all(img.packed_file for img in bpy.data.images if img.source=="FILE")
assert len(scene.sequence_editor.sequences)==1
audio=next(iter(scene.sequence_editor.sequences))
assert audio.type=="SOUND" and audio.frame_final_end==361 and audio.sound.packed_file
assert scene.frame_start==1 and scene.frame_end==360 and scene.render.fps==24
assert (scene.render.resolution_x,scene.render.resolution_y)==(720,1280)
cameras={marker.frame:marker.camera for marker in scene.timeline_markers}
assert cameras[1]==cameras[110]==cameras[265]
major=rim["Rim ring radius (m)"]
minor=rim["Rim cross section radius (m)"]
groups={group.index:group.name for group in body.vertex_groups}
bounds={}
records={}
feet={}
needle_frames={}
world_hat=[]
glassy=glass.matrix_world.translation.y+.0005
center=glass.matrix_world.translation
for frame in sorted(set(range(121,142)) | set(range(151,265)) | {1,66,68,79,94,132,135,265,285,304,321,345,360}):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    if frame in {1,66,132,135,265,285,304,321,345,360}:
        needle_frames[frame]=round(math.degrees(needle.rotation_euler.y),3)
    if frame in {151,185,224,264,265}:
        feet[frame]={side:list(rig.matrix_world @ rig.pose.bones[f"foot.{side}"].head) for side in ("L","R")}
        world_hat.append([frame,list(bpy.data.objects["Hard hat | molded crown"].matrix_world.translation)])
    if not (121<=frame<=141 or 182<=frame<=264):
        continue
    obj=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    surfaces={"L":[],"R":[],"tip":[]}
    mats=obj.matrix_world
    for vertex in obj.data.vertices:
        valid=[groups.get(group.group,"") for group in vertex.groups if group.weight>.31]
        for side in ("L","R"):
            if any(g.startswith(("finger","wrist","metacarpal")) and g.endswith(f".{side}") for g in valid):
                surfaces[side].append(mats @ vertex.co)
        if "finger2-3.R" in valid:
            surfaces["tip"].append(mats @ vertex.co)
    if 121<=frame<=141:
        tip=min(surfaces["tip"],key=lambda x:x.y)
        gap=(tip.y-glassy)*1000
        near=[p for p in surfaces["R"] if math.hypot(p.x-center.x,p.z-center.z)<.095]
        surface=min(((p.y-glassy)*1000 for p in near),default=None)
        records[frame]={"tap_clear_mm":round(gap,3),"lowest_visible_skin_mm":None if surface is None else round(surface,3),
                       "tip_screen": list(world_to_camera_view(scene,scene.camera,tip))}
    else:
        hit={}
        camera={}
        for side in ("L","R"):
            offset=[p-wheel.matrix_world.translation for p in surfaces[side]]
            gaps=[math.hypot(math.hypot(p.x,p.z)-major,p.y)-minor for p in offset]
            screens=[world_to_camera_view(scene,scene.camera,p) for p in surfaces[side]]
            left=min(p.x for p in screens)
            bottom=min(p.y for p in screens)
            right=max(p.x for p in screens)
            top=max(p.y for p in screens)
            hit[side]=round(1000*min(gaps),3)
            camera[side]=[left,bottom,right,top]
        records[frame]={"wheel_degrees":math.degrees(wheel.rotation_euler.y),
                        "skin_gap_mm":hit,"projected_hand_bounds":camera}
def dist(a,b):
    return math.sqrt(sum((x-y)**2 for x,y in zip(a,b)))
drift=max(dist(feet[151][side],points[side]) for points in feet.values() for side in ("L","R"))
locked=[records[f] for f in range(187,265)]
all_gaps=[v for f in locked for v in f["skin_gap_mm"].values()]
all_bounds=[bbox for f in range(197,265) for bbox in records[f]["projected_hand_bounds"].values()]
edge_margin=min(min(a,b,1-c,1-d) for a,b,c,d in all_bounds)
head_shift=dist(world_hat[0][1],world_hat[2][1])
assert abs(records[132]["tap_clear_mm"])<1.4, records[132]
assert min(all_gaps)>-1.0 and max(all_gaps)<5, (min(all_gaps),max(all_gaps))
assert edge_margin>.018, edge_margin
assert drift<.00005 and head_shift>.065,(drift,head_shift)
assert needle_frames[1]==needle_frames[66] and needle_frames[135]<-55 and needle_frames[360]>25
summary={"tap":records[132],"locked_grip_frames":len(locked),
         "wheel_skin_gaps_mm":[min(all_gaps),max(all_gaps)],
         "grip_minimum_camera_margin":edge_margin,"foot_world_drift_mm":drift*1000,
         "hard_hat_travel_under_load_mm":head_shift*1000,
         "final_wheel_rotation_degrees":round(max(f["wheel_degrees"] for f in locked),4),
         "needle_angles":needle_frames}
(folder/"geometry-verification.json").write_text(json.dumps({"summary":summary,"frames":records},indent=2),encoding="utf-8")
print(json.dumps(summary,indent=2),flush=True)
