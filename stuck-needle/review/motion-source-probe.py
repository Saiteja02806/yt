from pathlib import Path
import json
import re
import sys

import bpy


study = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
clips = []
selected = {"16_08", "16_33", "69_70", "77_34", "81_05", "81_06", "81_07"}
joints = (
    "Hips", "Spine", "Spine1", "Neck", "Head",
    "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase",
    "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase",
    "LeftArm", "LeftForeArm", "LeftHand",
    "RightArm", "RightForeArm", "RightHand",
)

for file in sorted((study / "motion" / "cmu").glob("*.bvh")):
    source = file.read_text(encoding="ascii")
    metadata = re.search(r"Frames:\s*(\d+)\s*Frame Time:\s*(\S+)", source)
    frame_count, frame_time = int(metadata[1]), float(metadata[2])
    motion_rows = source[metadata.end():].splitlines()
    motion_rows = [line for line in motion_rows if line.strip()]
    channel_count = sum(int(n) for n in re.findall(r"CHANNELS\s+(\d+)", source[:metadata.start()]))
    assert len(motion_rows) == frame_count
    assert all(len(row.split()) == channel_count for row in motion_rows)
    bpy.ops.import_anim.bvh(
        filepath=str(file), global_scale=0.056, frame_start=1, use_fps_scale=False,
        update_scene_fps=False, update_scene_duration=False, rotate_mode="NATIVE",
        axis_forward="-Z", axis_up="Y",
    )
    rig = bpy.context.object
    action = rig.animation_data.action
    start, end = (int(frame) for frame in action.frame_range)
    assert len(rig.pose.bones) > 20 and end - start + 1 == frame_count, (file, start, end, frame_count)
    assert all(rig.pose.bones.get(joint) is not None for joint in joints), file
    record = {
        "clip": file.stem,
        "frames": frame_count,
        "frame_time": frame_time,
        "last_sample_s": round((frame_count - 1) * frame_time, 3),
        "bones": len(rig.pose.bones),
        "channels": channel_count,
    }
    clips.append(record)
    if file.stem in selected:
        rows = []
        for frame in range(start, end + 1, 3):
            scene.frame_set(frame)
            points = []
            for joint in joints:
                point = rig.matrix_world @ rig.pose.bones[joint].head
                points.append([round(float(value), 5) for value in point])
            rows.append([frame - start, points])
        record["pose_samples"] = rows
    print("IMPORTED", file.name, frame_count, "frames", len(rig.pose.bones), "bones")
    bpy.data.objects.remove(rig, do_unlink=True)

output = {"axes": "Blender XYZ", "scale": 0.056, "joints": joints, "clips": clips}
(study.parent / "review" / "motion-source-samples.json").write_text(json.dumps(output), encoding="utf-8")
