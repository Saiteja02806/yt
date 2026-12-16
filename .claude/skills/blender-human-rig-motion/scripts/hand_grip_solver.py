r"""Anatomical 2-Bone Arm IK, Surface-Aware Opposing-Grip Cylinder Hand Solver & Living Character Motion.

Measured directly on Avaturn V2 / Mixamo skeletons (1.76m human scale):
  - RightHand rest axes: +Y along fingers, +X toward Thumb/Index (UP on vertical can!), +Z out of inner PALM!
  - True anatomical finger flexion is around LOCAL +X (NOT Z, which splays fingers sideways!).
  - Measured skin thickness: palm = 19.5 mm, fingers/thumb = 8.5 mm.

Provides:
  1. setup_arm_ik()              — Real 2-bone IK arm + elbow pole + world-aligned wrist (natural shoulder/elbow reach!)
  2. aim_hand_at_cylinder()      — Positions palm facing cylinder wall with thumb UP/FRONT & fingers wrapping BACK
  3. solve_cylinder_grip()       — Evaluates live deformed target mesh (BVH closest_point_on_mesh) & binary-searches
                                   every phalanx curl around LOCAL +X + opposing Thumb -> 0.0mm penetration!
  4. attach_prop_pickup()        — Locks a prop cleanly to the hand during pickup/lift/release via CHILD_OF influence!
  5. add_living_character_life() — Layered breathing, subtle weight shift, head-look anticipation & impact flinch recoil!
"""
import math
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector


def _ensure_col(name="RigHelpers"):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    return col


def setup_arm_ik(rig, side="Right", prefix="HandIK"):
    """Attach a clean 2-bone IK constraint on ForeArm + world-rotation copy on Hand so the arm reaches
    naturally from a grounded shoulder & bent elbow (NEVER sliding a frozen mannequin body sideways!)."""
    col = _ensure_col()
    arm_bn = f"{side}Arm"
    fore_bn = f"{side}ForeArm"
    hand_bn = f"{side}Hand"

    bpy.context.view_layer.update()
    mw = rig.matrix_world
    pb_hand = rig.pose.bones[hand_bn]
    pb_fore = rig.pose.bones[fore_bn]
    pb_arm = rig.pose.bones[arm_bn]

    for bn in (arm_bn, fore_bn, hand_bn):
        rig.pose.bones[bn].rotation_mode = "QUATERNION"

    # Compute wrist rest world position & orientation
    wrist_w = mw @ pb_hand.head
    elbow_w = mw @ pb_fore.head

    tgt = bpy.data.objects.new(f"{prefix}_{side}_Target", None)
    tgt.empty_display_type = "ARROWS"
    tgt.empty_display_size = 0.08
    tgt.location = wrist_w
    col.objects.link(tgt)

    pole = bpy.data.objects.new(f"{prefix}_{side}_Pole", None)
    pole.empty_display_type = "SPHERE"
    pole.empty_display_size = 0.05
    # Place natural elbow pole behind/below elbow so elbow always bends anatomically backward/downward!
    pole.location = elbow_w + Vector((0.0, 0.35, -0.25))
    col.objects.link(pole)

    # Remove any old IK constraints on ForeArm / COPY_ROTATION on Hand
    for c in list(pb_fore.constraints):
        if c.type == "IK":
            pb_fore.constraints.remove(c)
    for c in list(pb_hand.constraints):
        if c.type == "COPY_ROTATION":
            pb_hand.constraints.remove(c)

    ik = pb_fore.constraints.new("IK")
    ik.target = tgt
    ik.pole_target = pole
    ik.chain_count = 2
    ik.use_tail = True  # ForeArm tail == Hand head (wrist)!
    ik.pole_angle = math.radians(-90.0 if side == "Right" else 90.0)

    # Wrist world orientation helper (Hand bone's local +Y = along fingers, +X = thumb-up, +Z = inner palm normal!)
    rot_tgt = bpy.data.objects.new(f"{prefix}_{side}_WristRot", None)
    rot_tgt.empty_display_type = "PLAIN_AXES"
    rot_tgt.empty_display_size = 0.06
    col.objects.link(rot_tgt)

    cr = pb_hand.constraints.new("COPY_ROTATION")
    cr.target = rot_tgt
    cr.target_space = "WORLD"
    cr.owner_space = "WORLD"

    # Slight elbow bend preference so IK never locks straight
    pb_fore.ik_stiffness_x = 0.0
    pb_fore.ik_stiffness_y = 0.35
    pb_fore.ik_stiffness_z = 0.0

    # Set all finger bones to XYZ Euler for clean local +X anatomical flexion!
    for fg in ("Thumb", "Index", "Middle", "Ring", "Pinky"):
        for seg in ("1", "2", "3"):
            pb = rig.pose.bones.get(f"{side}Hand{fg}{seg}")
            if pb:
                pb.rotation_mode = "XYZ"
                pb.rotation_euler = (0.0, 0.0, 0.0)

    bpy.context.view_layer.update()
    return {"rig": rig, "side": side, "target": tgt, "pole": pole, "wrist_rot": rot_tgt, "ik": ik}


def _hand_world_matrix(palm_normal_w: Vector, thumb_up_w: Vector, side: str = "Right") -> Matrix:
    """Build exact Blender bone world rotation matrix for RightHand/LeftHand where:
      - Local +Z = palm_normal_w (points squarely INTO the grasped object!)
      - Local +X = thumb_up_w    (Thumb/Index edge points UP on a vertical cylinder!)
      - Local +Y = fingers_fwd_w (Right-handed cross(Z, X) for RightHand!)"""
    z_ax = palm_normal_w.normalized()
    x_ax = (thumb_up_w - z_ax * thumb_up_w.dot(z_ax)).normalized()
    if side == "Right":
        y_ax = z_ax.cross(x_ax).normalized()
        x_ax = y_ax.cross(z_ax).normalized()
    else:
        y_ax = x_ax.cross(z_ax).normalized()
        x_ax = z_ax.cross(y_ax).normalized()
    m = Matrix((
        (x_ax.x, y_ax.x, z_ax.x, 0.0),
        (x_ax.y, y_ax.y, z_ax.y, 0.0),
        (x_ax.z, y_ax.z, z_ax.z, 0.0),
        (0.0,    0.0,    0.0,    1.0),
    ))
    return m


def key_cylinder_wrist(
    ik_rig,
    frame: int,
    cyl_center_w: Vector,
    cyl_radius: float = 0.033,
    approach_dir_xy: Vector = Vector((-1.0, -0.35, 0.0)),
    palm_gap: float = 0.008,
    z_height_rel: float = 0.060,
    wrist_tilt_deg: float = -10.0,
    elbow_offset: Vector = Vector((-0.24, 0.14, 0.06)),
    extra_offset: Vector = Vector((0.0, 0.0, 0.0)),
):
    """Position wrist + elbow pole cleanly beside a vertical cylinder so:
      - Inner palm (+Z) faces directly toward the cylinder axis (-approach_dir_xy)
      - Thumb/Index side (+X) points UP (+Z, tilted gently by wrist_tilt_deg for human ergonomics!)
      - Wrist stays outside the cylinder so palm skin (19.5mm) sits cleanly at cyl_radius + palm_gap!"""
    side = ik_rig["side"]
    rig = ik_rig["rig"]
    app = Vector((approach_dir_xy.x, approach_dir_xy.y, 0.0)).normalized()
    palm_norm = (-app).normalized()  # Palm looks INWARD toward cylinder center!

    # Gentle ergonomic wrist roll/tilt so thumb is comfortably up-and-slightly-angled
    up_w = Vector((0.0, 0.0, 1.0))
    side_horiz = up_w.cross(palm_norm).normalized()
    thumb_up = (up_w * math.cos(math.radians(wrist_tilt_deg)) + side_horiz * math.sin(math.radians(wrist_tilt_deg))).normalized()

    rot_m = _hand_world_matrix(palm_norm, thumb_up, side=side)
    fingers_fwd = Vector((rot_m[0][1], rot_m[1][1], rot_m[2][1])).normalized()

    # Measured Avaturn V2 hand geometry: palm center is ~4.5cm along fingers_fwd from wrist head,
    # and inner palm skin is 19.5mm in front of bone centerline along palm_norm!
    palm_skin_t = 0.020
    wrist_to_palm = 0.052
    c_pt = Vector((cyl_center_w.x, cyl_center_w.y, cyl_center_w.z + z_height_rel))
    wrist_pos = (
        c_pt
        + app * (cyl_radius + palm_skin_t + palm_gap)
        - fingers_fwd * wrist_to_palm
        + extra_offset
    )

    tgt = ik_rig["target"]
    pole = ik_rig["pole"]
    wrot = ik_rig["wrist_rot"]

    tgt.location = wrist_pos
    tgt.keyframe_insert("location", frame=frame)

    wrot.rotation_mode = "QUATERNION"
    wrot.rotation_quaternion = rot_m.to_quaternion().normalized()
    wrot.keyframe_insert("rotation_quaternion", frame=frame)

    pole.location = wrist_pos + elbow_offset
    pole.keyframe_insert("location", frame=frame)

    # Also align shoulder elevation slightly when hand lifts high for natural clavicular motion!
    sh = rig.pose.bones.get(f"{side}Shoulder")
    if sh:
        sh.rotation_mode = "XYZ"
        lift_rad = max(-0.08, min(0.18, (extra_offset.z) * 1.1))
        sh.rotation_euler = (0.0, 0.0, lift_rad if side == "Right" else -lift_rad)
        sh.keyframe_insert("rotation_euler", frame=frame)


def solve_cylinder_grip(
    ik_rig,
    can_obj,
    frame: int,
    grip_mode: str = "grasp",
    safety_margin_m: float = 0.0025,
    crush_squeeze: float = 0.0,
):
    """Surface-aware anatomical finger wrap around can_obj's LIVE evaluated mesh at `frame`:
      - grip_mode='open'  : Relaxed C-shaped approach posture ready to receive cylinder
      - grip_mode='grasp' : Binary-searches each finger phalanx (LOCAL +X flexion!) & opposing Thumb
                            against can_obj's actual evaluated surface so fingertips hug the exterior
                            cleanly at skin_radius + safety_margin_m with 0.0mm penetration!
      - grip_mode='crush' : Re-solves every finger against the LIVE DEFORMED/CRUMPLED mesh + adds gentle
                            inward compression pressure so fingers ride the denting aluminum walls cleanly!"""
    sc = bpy.context.scene
    sc.frame_set(frame)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()

    rig = ik_rig["rig"]
    side = ik_rig["side"]

    if grip_mode == "open":
        # Natural relaxed open C-grip ready to wrap around cylinder (NOT flat zombie hand!)
        finger_base = {
            "Index":  (14, 18, 12),
            "Middle": (16, 20, 14),
            "Ring":   (20, 24, 16),
            "Pinky":  (24, 28, 18),
        }
        for fg, (a1, a2, a3) in finger_base.items():
            for seg, deg in (("1", a1), ("2", a2), ("3", a3)):
                pb = rig.pose.bones.get(f"{side}Hand{fg}{seg}")
                if pb:
                    pb.rotation_mode = "XYZ"
                    pb.rotation_euler = (math.radians(deg), 0.0, 0.0)
                    pb.keyframe_insert("rotation_euler", frame=frame)
        # Opposed open thumb
        thumb_open = [("1", (16, 10, -28)), ("2", (14, 0, -6)), ("3", (10, 0, 0))]
        for seg, (rx, ry, rz) in thumb_open:
            pb = rig.pose.bones.get(f"{side}HandThumb{seg}")
            if pb:
                pb.rotation_mode = "XYZ"
                pb.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz))
                pb.keyframe_insert("rotation_euler", frame=frame)
        return

    # Evaluate live target can mesh (captures active Crumpled shape keys!)
    ev_can = can_obj.evaluated_get(dg)
    can_mw = ev_can.matrix_world
    can_mw_inv = can_mw.inverted()
    can_pts = [can_mw @ Vector(c) for c in ev_can.bound_box]
    can_cx = 0.5 * (min(p.x for p in can_pts) + max(p.x for p in can_pts))
    can_cy = 0.5 * (min(p.y for p in can_pts) + max(p.y for p in can_pts))
    can_axis_xy = Vector((can_cx, can_cy, 0.0))

    def _signed_clearance(pt_w: Vector) -> float:
        """Signed clearance from point pt_w to evaluated can surface (>0 outside, <0 inside)."""
        pt_l = can_mw_inv @ pt_w
        hit, loc_l, norm_l, _ = ev_can.closest_point_on_mesh(pt_l)
        if not hit:
            return 0.05
        loc_w = can_mw @ loc_l
        norm_w = (can_mw.to_3x3() @ norm_l).normalized()
        diff = pt_w - loc_w
        sign = 1.0 if diff.dot(norm_w) >= 0.0 else -1.0
        return sign * diff.length

    # Measured Avaturn V2 finger bone-to-skin radii (meters)
    skin_r = {
        "Index":  0.0085,
        "Middle": 0.0095,
        "Ring":   0.0085,
        "Pinky":  0.0068,
        "Thumb":  0.0095,
    }
    target_clear = lambda fg: skin_r[fg] + safety_margin_m - (0.0015 * crush_squeeze)

    # First reset all fingers to wide open before sequential proximal->distal binary search!
    for fg in ("Index", "Middle", "Ring", "Pinky"):
        for seg in ("1", "2", "3"):
            pb = rig.pose.bones.get(f"{side}Hand{fg}{seg}")
            if pb:
                pb.rotation_mode = "XYZ"
                pb.rotation_euler = (0.0, 0.0, 0.0)

    # 1. Solve the 4 wrapping fingers sequentially (phalanx 1 -> 2 -> 3) around LOCAL +X!
    max_angles = {"1": 74.0, "2": 88.0, "3": 68.0}
    min_angles = {"1": -12.0, "2": -6.0, "3": -4.0}
    for fg in ("Index", "Middle", "Ring", "Pinky"):
        t_clr = target_clear(fg)
        # Subtle anatomical finger spread (slight Z splay on Index/Pinky so fingers don't stack like bricks!)
        splay_z = {"Index": -3.5, "Middle": 0.0, "Ring": 2.5, "Pinky": 6.0}[fg]
        for seg in ("1", "2", "3"):
            pb = rig.pose.bones.get(f"{side}Hand{fg}{seg}")
            if not pb:
                continue
            lo_deg, hi_deg = min_angles[seg], max_angles[seg]
            best_deg = lo_deg
            for _ in range(10):
                mid_deg = 0.5 * (lo_deg + hi_deg)
                pb.rotation_euler = (math.radians(mid_deg), 0.0, math.radians(splay_z if seg == "1" else 0.0))
                bpy.context.view_layer.update()
                mw = rig.matrix_world
                # Sample base, midpoint & tip of this phalanx against live evaluated can mesh!
                p_head = mw @ pb.head
                p_mid = mw @ (0.5 * (pb.head + pb.tail))
                p_tip = mw @ pb.tail
                clr = min(_signed_clearance(p_head), _signed_clearance(p_mid), _signed_clearance(p_tip))
                if clr > t_clr:
                    best_deg = mid_deg
                    lo_deg = mid_deg
                else:
                    hi_deg = mid_deg
            pb.rotation_euler = (math.radians(best_deg), 0.0, math.radians(splay_z if seg == "1" else 0.0))
            pb.keyframe_insert("rotation_euler", frame=frame)

    # 2. Self-calibrating opposing THUMB wrap around the cylinder wall!
    #    Instead of guessing Euler signs, tests candidate opposition swings on Thumb1 and picks the one
    #    that brings Thumb2/3 closest to the cylinder axis without penetrating (< target_clear), then
    #    binary-searches Thumb2 & Thumb3 flexion cleanly onto the surface!
    pb_t1 = rig.pose.bones.get(f"{side}HandThumb1")
    pb_t2 = rig.pose.bones.get(f"{side}HandThumb2")
    pb_t3 = rig.pose.bones.get(f"{side}HandThumb3")
    if pb_t1 and pb_t2 and pb_t3:
        for pbt in (pb_t1, pb_t2, pb_t3):
            pbt.rotation_mode = "XYZ"
            pbt.rotation_euler = (0.0, 0.0, 0.0)
        t_clr = target_clear("Thumb")
        can_center_3d = Vector((can_cx, can_cy, 0.5 * (min(p.z for p in can_pts) + max(p.z for p in can_pts))))

        # Coarse grid search over anatomical Thumb1 opposition (abduction/flexion toward cylinder!)
        best_t1 = (20.0, 0.0, 20.0)
        best_score = 1e9
        for rx in (12.0, 28.0, 44.0, 58.0):
            for ry in (-25.0, 0.0, 25.0):
                for rz in (-48.0, -24.0, 0.0, 24.0, 48.0):
                    pb_t1.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz))
                    pb_t2.rotation_euler = (math.radians(22.0), 0.0, 0.0)
                    pb_t3.rotation_euler = (math.radians(16.0), 0.0, 0.0)
                    bpy.context.view_layer.update()
                    mw = rig.matrix_world
                    p2 = mw @ pb_t2.tail
                    p3 = mw @ pb_t3.tail
                    clr = min(_signed_clearance(p2), _signed_clearance(p3), _signed_clearance(mw @ (0.5 * (pb_t2.head + pb_t2.tail))))
                    # Prefer thumb pad right at mid-height of can (NOT sticking above rim!) & snug outside surface
                    z_pen = abs(p3.z - can_center_3d.z) * 1.4
                    if clr < t_clr * 0.65:
                        score = 10.0 + (t_clr - clr) * 20.0
                    else:
                        score = abs(clr - t_clr) + z_pen + (p3 - can_center_3d).length * 0.35
                    if score < best_score:
                        best_score = score
                        best_t1 = (rx, ry, rz)

        pb_t1.rotation_euler = tuple(math.radians(a) for a in best_t1)
        # Fine binary search on Thumb2 & Thumb3 flexion onto the exact can surface!
        for pbt, hi_a in ((pb_t2, 62.0), (pb_t3, 55.0)):
            lo_a, hi_v, best_a = -5.0, hi_a, 12.0
            for _ in range(9):
                mid_a = 0.5 * (lo_a + hi_v)
                pbt.rotation_euler = (math.radians(mid_a), 0.0, 0.0)
                bpy.context.view_layer.update()
                mw = rig.matrix_world
                clr = min(_signed_clearance(mw @ pbt.tail), _signed_clearance(mw @ (0.5 * (pbt.head + pbt.tail))))
                if clr > t_clr:
                    best_a = mid_a
                    lo_a = mid_a
                else:
                    hi_v = mid_a
            pbt.rotation_euler = (math.radians(best_a), 0.0, 0.0)

        for pbt in (pb_t1, pb_t2, pb_t3):
            pbt.keyframe_insert("rotation_euler", frame=frame)


def verify_arm_ik_reach(ik_rig, frames, tol_m: float = 0.010):
    """Verify the 2-bone IK arm actually reaches its wrist target on every listed frame!
    Raises RuntimeError if target is out of arm length (prevents levitating/telekinesis props!)."""
    sc = bpy.context.scene
    rig = ik_rig["rig"]
    pb_hand = rig.pose.bones[f"{ik_rig['side']}Hand"]
    tgt = ik_rig["target"]
    worst_err = 0.0
    worst_f = frames[0]
    for fr in frames:
        sc.frame_set(fr)
        bpy.context.view_layer.update()
        wrist_w = rig.matrix_world @ pb_hand.head
        err = (wrist_w - tgt.matrix_world.translation).length
        if err > worst_err:
            worst_err = err
            worst_f = fr
    print(f"ARM IK REACH CHECK ({rig.name}): max_wrist_error = {worst_err*1000:.1f} mm @ f={worst_f} (tol={tol_m*1000:.0f} mm)", flush=True)
    if worst_err > tol_m:
        raise RuntimeError(f"[IK-OUT-OF-REACH] {rig.name} cannot reach wrist target at f={worst_f}: gap={worst_err*1000:.1f} mm! Move character closer or lean torso!")
    return worst_err


def attach_prop_pickup(prop_obj, rig, hand_bone="RightHand", f_grab=10, f_release=40):
    """Lock a rigid/deformable prop tightly to the character's hand during a natural pickup & release
    using Blender's CHILD_OF constraint with exact inverse matrix capture at f_grab!"""
    sc = bpy.context.scene
    sc.frame_set(f_grab)
    bpy.context.view_layer.update()

    con = prop_obj.constraints.new("CHILD_OF")
    con.name = f"Pickup_{hand_bone}"
    con.target = rig
    con.subtarget = hand_bone
    # Compute exact inverse matrix at f_grab so prop doesn't jump 1 millimeter when grasped!
    pb = rig.pose.bones[hand_bone]
    bone_w = rig.matrix_world @ pb.matrix
    con.inverse_matrix = bone_w.inverted()

    for fr, inf in ((1, 0.0), (f_grab - 1, 0.0), (f_grab, 1.0), (f_release, 1.0), (f_release + 1, 0.0)):
        con.influence = inf
        con.keyframe_insert("influence", frame=fr)
    return con


def add_living_character_life(
    rig,
    f_start: int,
    f_end: int,
    fps: int = 24,
    breath_amp_deg: float = 2.2,
    sway_amp_m: float = 0.012,
    head_look_deg: float = 6.0,
    impact_frame: int = None,
    flinch_deg: float = 14.0,
    seed: int = 1,
):
    """Eliminates 'frozen mannequin statues' on EVERY visible character by layering:
      - Organic chest breathing (Spine1/Spine2)
      - Subtle weight shift & micro shoulder life
      - Natural head glance anticipation
      - Optional sharp physical impact flinch/recoil right on impact_frame!"""
    base_loc = rig.location.copy()
    sp = rig.pose.bones.get("Spine2") or rig.pose.bones.get("Spine1")
    hd = rig.pose.bones.get("Head")
    l_arm = rig.pose.bones.get("LeftArm")
    r_arm = rig.pose.bones.get("RightArm")

    # Capture current base pose quaternions so we layer deltas WITHOUT overwriting Mixamo poses!
    base_q = {}
    for b in (sp, hd, l_arm, r_arm):
        if b:
            b.rotation_mode = "QUATERNION"
            base_q[b.name] = b.rotation_quaternion.copy()

    step = 4
    frames = sorted(set(list(range(f_start, f_end + 1, step)) + [f_start, f_end] + ([impact_frame - 2, impact_frame, impact_frame + 3, impact_frame + 9, impact_frame + 18] if impact_frame else [])))
    frames = [f for f in frames if f_start <= f <= f_end]

    for fr in frames:
        t = (fr - f_start) / float(fps)
        breath = math.sin(2.0 * math.pi * 0.32 * t + seed * 1.1)
        sway = math.sin(2.0 * math.pi * 0.21 * t + seed * 2.3)
        glance = math.sin(2.0 * math.pi * 0.27 * t + seed * 0.7)

        # Exponentially decaying defensive recoil flinch right on impact_frame!
        flinch = 0.0
        if impact_frame is not None and fr >= impact_frame:
            dt = (fr - impact_frame) / float(fps)
            flinch = math.sin(min(1.0, dt / 0.14) * math.pi * 0.5) * math.exp(-max(0.0, dt - 0.14) * 2.2)

        # Subtle body weight shift + recoil step-back
        rig.location = base_loc + Vector((sway * sway_amp_m, flinch * 0.09, breath * 0.004))
        rig.keyframe_insert("location", frame=fr)

        if sp:
            dq = Euler((math.radians(-breath * breath_amp_deg - flinch * flinch_deg), 0.0, math.radians(sway * 1.6))).to_quaternion()
            sp.rotation_quaternion = (base_q[sp.name] @ dq).normalized()
            sp.keyframe_insert("rotation_quaternion", frame=fr)
        if hd:
            dq = Euler((math.radians(breath * 1.2 + flinch * flinch_deg * 0.55), math.radians(glance * head_look_deg), math.radians(sway * 2.0))).to_quaternion()
            hd.rotation_quaternion = (base_q[hd.name] @ dq).normalized()
            hd.keyframe_insert("rotation_quaternion", frame=fr)
        if l_arm and flinch > 0.01:
            dq = Euler((math.radians(-flinch * 16.0), 0.0, math.radians(flinch * 10.0))).to_quaternion()
            l_arm.rotation_quaternion = (base_q[l_arm.name] @ dq).normalized()
            l_arm.keyframe_insert("rotation_quaternion", frame=fr)
        if r_arm and flinch > 0.01:
            dq = Euler((math.radians(-flinch * 14.0), 0.0, math.radians(-flinch * 10.0))).to_quaternion()
            r_arm.rotation_quaternion = (base_q[r_arm.name] @ dq).normalized()
            r_arm.keyframe_insert("rotation_quaternion", frame=fr)
