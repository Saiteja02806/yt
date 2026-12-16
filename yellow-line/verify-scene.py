"""Evaluate the reopened scene on the delivery clock."""

import hashlib
import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import numpy as np


here=Path(__file__).resolve().parent
scene=bpy.context.scene
rig=bpy.data.objects["Plant Operator | Pose Rig"]
boots=bpy.data.objects["Black safety boots"]
body=bpy.data.objects["Plant Operator.body"]
trolley=bpy.data.objects["Trolley | animated chassis"]
bot=bpy.data.objects["Sweeper | chassis"]
original=here.parent/"stuck-needle/the-stuck-needle.blend"
assert hashlib.sha256(original.read_bytes()).hexdigest().upper()==(here/"source-sha256.txt").read_text().strip()
assert (scene.frame_start,scene.frame_end,scene.render.fps)==(1,960,24)
assert (scene.render.resolution_x,scene.render.resolution_y)==(720,1280)
assert len(rig.pose.bones)==163
assert len(scene.timeline_markers)==12
sound=next(iter(scene.sequence_editor.sequences))
assert sound.type=="SOUND" and sound.sound.packed_file and sound.frame_final_end==961
assert all(image.packed_file for image in bpy.data.images if image.source=="FILE")
assert (hashlib.sha256(sound.sound.packed_file.data).digest()
        ==hashlib.sha256((here/"the-yellow-line-foley.wav").read_bytes()).digest()), "Packed Foley differs from the mix"

author={entry["frame"]:entry for entry in json.loads((here/"review/author-pose.json").read_text())}
groups={group.index:group.name for group in body.vertex_groups}
hands={}
scene.frame_set(458)
hand_mesh=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
hand_mesh_size=len(hand_mesh.vertices)
for side in ("L","R"):
    def hand_group(name):
        return name.endswith("."+side) and name.startswith(("finger","wrist","metacarpal"))
    hands[side]=[v.index for v in hand_mesh.vertices
                 if any(g.weight>.31 and hand_group(groups.get(g.group,"")) for g in v.groups)]


def positions(obj, graph):
    obj=obj.evaluated_get(graph)
    data=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    obj.data.vertices.foreach_get("co",data)
    matrix=np.array(obj.matrix_world)
    return data.reshape(-1,3)@matrix[:3,:3].T+matrix[:3,3]


def camera_point(point):
    vec=world_to_camera_view(scene,scene.camera,point)
    return [round(vec.x,5),round(vec.y,5),round(vec.z,5)]


roll=[]
foot_offsets=[]
foot_clearances=[]
grip_gaps={"L":[],"R":[]}
bot_gaps=[]
record={}
check_frames={11,69,129,163,199,245,261,297,341,351,381,447,458,471,494,
              522,565,611,691,736,757,776,830,858,923,953,960}

for frame in range(1,961):
    scene.frame_set(frame)
    graph=bpy.context.evaluated_depsgraph_get()
    t=(frame-1)/24
    roll.append(trolley.location.y)
    pose=author[frame]
    r={}
    for side in ("L","R"):
        ankle=rig.matrix_world@rig.pose.bones[f"foot.{side}"].head
        foot_offsets.append((frame,side,1000*(ankle-Vector(pose["foot_goal_"+side])).length,
                             pose["planted_"+side]))
    if 4.0<=t<=7.5 or 10.25<=t<=14.63 or 17.71<=t<=32 or frame in check_frames:
        sole=positions(boots,graph)[:,2].min()
        foot_clearances.append((frame,float(sole*1000.)))
    if t>=27.5:
        boot=positions(boots,graph)
        foot=boot[(boot[:,2]>.05)&(boot[:,2]<.145)]
        radial=np.linalg.norm(foot[:,:2]-np.array(bot.location)[:2],axis=1)
        # The 138 mm wheel hub and 117 mm rolling radius overlap sweeper height.
        axle_clearances=[]
        for x in (-.309,.309):
            for wheel_y in (-.48,.48):
                center_y=trolley.location.y+wheel_y
                dx=max(0.,abs(bot.location.x-x)-.066)
                dy=max(0.,abs(bot.location.y-center_y)-.117)
                axle_clearances.append(math.hypot(dx,dy)-.246)
        bot_gaps.append((frame,float((min(radial)-.246)*1000.),min(axle_clearances)*1000.))
    if 19.06<=t<=31.10:
        skin=positions(body,graph)
        assert len(skin)==hand_mesh_size
        for side,indices in hands.items():
            points=skin[indices]
            axis=np.clip(points[:,0],-.356,.356)
            delta_y=points[:,1]-(trolley.location.y-.668)
            delta_z=points[:,2]-1.14
            distance=np.sqrt((points[:,0]-axis)**2+delta_y**2+delta_z**2)-.035
            near=float(np.min(distance)*1000.)
            grip_gaps[side].append((frame,near))
            r["gap_mm_"+side]=round(near,3)
    if frame in check_frames or 245<=frame<352:
        head=rig.matrix_world@rig.pose.bones["head"].head
        r.update({
            "camera":scene.camera.name,
            "trolley":camera_point(Vector((0,trolley.location.y,.55))),
            "sweeper":camera_point(Vector((bot.location.x,bot.location.y,.13))),
            "head":camera_point(head),
            "left_shoe":camera_point(rig.matrix_world@rig.pose.bones["foot.L"].head),
            "right_shoe":camera_point(rig.matrix_world@rig.pose.bones["foot.R"].head),
        })
    if r:
        record[frame]=r

catch_root=[author[f]["foot_goal_L"][1] for f in range(463,478)]
assert abs(roll[0]-8.4)<1e-5 and abs(roll[-1]+4.17)<1e-5
assert min(np.diff(roll))<-.01 and abs(roll[-1]-roll[-219])<1e-5
assert max(catch_root)-min(catch_root)>.225
run_window=[value for f,value in record.items()
            if 247<=f<352 and value.get("camera","").startswith("05")]
assert run_window and min(value["head"][2] for value in run_window)>0.
head_margin_min=min(min(value["head"][:2]+[1-value["head"][0],1-value["head"][1]])
                    for value in run_window)

summary={
    "reopened_frames":960,
    "shots":len(scene.timeline_markers),
    "source_scene_unchanged":True,
    "packed_foley_frames":int(sound.frame_final_duration),
    "maximum_planted_ankle_target_error_mm":round(max(a[2] for a in foot_offsets if a[3]),4),
    "actual_shoe_surface_z_mm": [round(min(a[1] for a in foot_clearances),3),
                                  round(max(a[1] for a in foot_clearances),3)],
    "shoe_floor_worst_frame":min(foot_clearances,key=lambda a:a[1]),
    "trolley_rail_skin_gap_mm":{side:[round(min(v for f,v in pairs),3),round(max(v for f,v in pairs),3)]
                                for side,pairs in grip_gaps.items()},
    "grip_probe_frames":len(grip_gaps["L"]),
    "run_head_smallest_frame_margin":round(head_margin_min,4),
    "first_brake_boot_slide_mm":round(1000*(max(catch_root)-min(catch_root)),2),
    "sweeper_boot_clearance_mm":round(min(row[1] for row in bot_gaps),3),
    "sweeper_cart_wheel_clearance_mm":round(min(row[2] for row in bot_gaps),3),
}
(here/"review/scene-check.json").write_text(json.dumps(
    {"summary":summary,"picture":record,"sole":foot_clearances,"grip":grip_gaps,
     "sweeper":bot_gaps},indent=2),encoding="utf-8")
print(json.dumps(summary,indent=2),flush=True)
assert summary["maximum_planted_ankle_target_error_mm"] < .1
assert min(row[1] for row in foot_clearances)>0.
assert all(-1.5<gap<3. for pairs in grip_gaps.values() for _,gap in pairs)
assert head_margin_min>.12
assert min(min(row[1],row[2]) for row in bot_gaps)>0., min(bot_gaps,key=lambda row:min(row[1:]))
