"""Reusable 1:1 Mixamo-to-Avaturn/Humanoid World-Delta Retargeter for Blender 4.2.
Preserves all 52+ ARKit facial blendshapes on the target mesh and never corrupts Mixamo's 90-deg X base_rot.
"""
import bpy, os, math
from mathutils import Vector, Quaternion, Matrix

MIXAMO_FWD_RAD = -math.pi / 2.0  # Canonical Mixamo forward axis in Blender Z-up world space


def ordered_bones(arm):
    """Return armature bone names in strict root-to-tip hierarchy order."""
    res = []
    def dfs(b):
        res.append(b.name)
        for ch in b.children:
            dfs(ch)
    for b in arm.data.bones:
        if b.parent is None:
            dfs(b)
    return res


def retarget_mixamo_pose(target_rig, fbx_path, frame_no, scene=None):
    """Apply a single exact Mixamo studio pose (arms, torso, legs, 30 fingers) onto target_rig."""
    sc = scene or bpy.context.scene
    before_o = set(bpy.data.objects)
    before_a = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=fbx_path, automatic_bone_orientation=False)
    mix_rig = next(o for o in bpy.data.objects if o not in before_o and o.type == "ARMATURE")
    new_objs = [o for o in bpy.data.objects if o not in before_o]
    new_acts = [a for a in bpy.data.actions if a not in before_a]

    sc.frame_set(frame_no)
    bpy.context.view_layer.update()
    for pb in target_rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
    bpy.context.view_layer.update()

    mix_w3 = mix_rig.matrix_world.to_3x3().normalized()
    tgt_w3 = target_rig.matrix_world.to_3x3().normalized()
    pose_w = {}
    for bn in ordered_bones(target_rig):
        tb = target_rig.pose.bones[bn]
        clean = bn.replace("mixamorig:", "")
        mb = mix_rig.pose.bones.get("mixamorig:" + clean) or mix_rig.pose.bones.get(clean)
        t_rw = tgt_w3 @ tb.bone.matrix_local.to_3x3()
        if not mb:
            if tb.parent:
                p_rw = tgt_w3 @ tb.parent.bone.matrix_local.to_3x3()
                pose_w[bn] = pose_w[tb.parent.name] @ p_rw.inverted() @ t_rw
            else:
                pose_w[bn] = t_rw
            continue
        m_rw = mix_w3 @ mb.bone.matrix_local.to_3x3()
        m_pw = mix_w3 @ mb.matrix.to_3x3()
        t_tw = (m_pw @ m_rw.inverted()) @ t_rw
        pose_w[bn] = t_tw
        if tb.parent:
            p_pw = pose_w[tb.parent.name]
            p_rw = tgt_w3 @ tb.parent.bone.matrix_local.to_3x3()
            basis_3 = (p_rw.inverted() @ t_rw).inverted() @ (p_pw.inverted() @ t_tw)
        else:
            basis_3 = t_rw.inverted() @ t_tw
        tb.rotation_quaternion = basis_3.to_quaternion().normalized()
    bpy.context.view_layer.update()

    for o in new_objs:
        bpy.data.objects.remove(o, do_unlink=True)
    for a in new_acts:
        bpy.data.actions.remove(a)


def ground_rig_per_segment(rig, shoes_obj, frame_to_seg, base_z_fn, smooth_joins=(), nf=240, scene=None):
    """Ground shoes using 10th-percentile min-Z per segment so feet touch z=0 without killing sprint lift."""
    if not shoes_obj:
        return
    sc = scene or bpy.context.scene
    seg_zs = {}
    for fr in range(1, nf + 1):
        sc.frame_set(fr)
        bpy.context.view_layer.update()
        ev = shoes_obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        min_sz = min((ev.matrix_world @ Vector(v)).z for v in ev.bound_box)
        seg_zs.setdefault(frame_to_seg[fr], []).append(min_sz)
    seg_dz = {sid: -sorted(vals)[max(0, int(len(vals) * 0.10))] for sid, vals in seg_zs.items()}
    for fr in range(1, nf + 1):
        dz = seg_dz[frame_to_seg[fr]]
        for j in smooth_joins:
            if j <= fr < j + 6:
                w = (fr - j + 1) / 7.0
                dz = seg_dz[frame_to_seg[j - 1]] * (1.0 - w) + dz * w
        rig.location.z = base_z_fn(fr) + dz
        rig.keyframe_insert("location", index=2, frame=fr)


def configure_zero_smear_motion_blur(scene, cut_frames, shutter=0.42):
    """Configure START shutter and return exact cut-exit frames where motion blur must be toggled off."""
    scene.render.use_motion_blur = True
    scene.render.motion_blur_position = "START"
    scene.render.motion_blur_shutter = shutter
    return {f - 1 for f in cut_frames if f > 1}
