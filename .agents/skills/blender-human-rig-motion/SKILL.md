---
name: blender-human-rig-motion
description: >-
  Use whenever creating, posing, retargeting, or animating realistic 3D human
  characters in Blender 4.2 using Mixamo studio motions and Avaturn V2 / Daz /
  ARKit characters. Prevents bulged bodies, flipped FBX skeletons, splayed
  manual arm poses, floating feet, prop/furniture clipping, and 1-frame
  hard-cut motion blur smears.
---

# Blender 3D Human Rigging, Retargeting & Motion

Distilled from Pass 1 (MPFB2 + 2003 CMU BVH), Pass 2 (Mixamo Remy), Pass 3 (Avaturn V2 + Mixamo), and the 9:16 Flooded Basement Explainer. Follow every rule strictly so past mistakes never repeat.

## 1. Character Source Selection (Never Repeat Bad Picks)
- **NEVER use MPFB2 + 2003 CMU BVH** for realistic human videos: bulky default jackets bulge shoulders, 2003 CMU has zero finger animation, and MPFB2 faces look dated/uncanny next to modern avatars.
- **Mixamo built-in characters (e.g. Remy):** Clean body + 40 finger bones, **0 facial blendshapes** (use only when no facial close-ups are needed).
- **CRITICAL TRAP:** Uploading a character to Mixamo's online Auto-Rigger **strips all facial shape keys**. Always keep the original `.glb`/`.fbx` face mesh in Blender and retarget Mixamo `.fbx` body motions locally in Blender using [mixamo_retarget.py](./scripts/mixamo_retarget.py).
- **Recommended rigs:**
  - **Fast prototyping / personal videos:** **Avaturn V2 `.glb`** (`54` Mixamo-named bones + `73` synced ARKit/Viseme shape keys across 6 face meshes; generate unlimited fictional cast members via 3-view AI studio portraits uploaded to `hub.avaturn.me/create/upload` with Male/Female + **V2**).
  - **Monetized commercial YouTube production:** **Daz 3D Genesis 9 → Blender** (100% commercial rights + ARKit shapes) or commercial-licensed Avaturn tier.
- Always delete stray import helper meshes matching `icosphere`, `wdg_`, or `no_key`.

## 2. Hard Motion & Retargeting Rules (Zero Distortion)
1. **NEVER hand-type Euler angles on human arms, shoulders, or legs.**
   - Mixamo/Avaturn arm bones rest along `+X`/`-X` with non-intuitive local roll; manual Euler guesses consistently splay arms backward or break wrists.
   - Always drive poses and animations from native 24 fps Mixamo FBX clips (`D:\level3-test\mixamo\`) using exact top-down **world-delta rest-basis retargeting** in [mixamo_retarget.py](./scripts/mixamo_retarget.py):
     `a_target_w = (m_pose_w @ m_rest_w.inverted()) @ a_rest_w`.
2. **NEVER overwrite a Mixamo FBX armature's `base_rot` `(90°, 0°, 0°)` with `(1, 0, 0, 0)`.**
   - Mixamo FBX imports with a 90° X rotation (Y-up → Z-up). Resetting `rotation_quaternion = (1,0,0,0)` lays the character flat on the floor.
   - Always capture `base_rot = rig.matrix_world.to_quaternion().copy()` immediately after import and compose yaw on top: `Quaternion(Vector((0,0,1)), yaw) @ base_rot`.
3. **Canonical Mixamo forward is World `-Y` (`-math.pi / 2`), NOT frame-1 hip twist.**
   - Never align walking/running clips using frame-1 hip vector (stride twist causes 15–17° crab-walk drift). Use `clip_yaw = want_rad - (-math.pi / 2.0)`.
4. **Play Mixamo loops at native 1:1 24 fps speed.**
   - Measure `cycle_len = sf_end - sf_start` (e.g., `Walking`: `30 - 1 = 29`; `FastRun`: `13 - 1 = 12`) and `cycle_disp = hips(sf_end) - hips(sf_start)` so footsteps never slide.
5. **Per-segment 10th-percentile shoe grounding (never per-frame clamping!).**
   - Clamping `min_shoe_z = 0` on every frame kills airborne lift during sprinting (`FastRun`).
   - Compute `ground_ref = sorted(seg_min_zs)[int(len * 0.10)]` per segment using the evaluated `Shoes` / `avaturn_shoes_0` mesh bounding box, then smoothly interpolate across continuous joins.
6. **Zero cut-boundary motion-blur smear (mandatory on every multi-cut scene!).**
   - Set `sc.render.motion_blur_position = "START"` (shutter integrates `[f, f + shutter]`, never peeking backward into the previous shot).
   - Disable `sc.render.use_motion_blur = False` strictly on every **cut-exit frame** (`cut_frame - 1`).

## 3. Natural Hand-to-Prop Acting, 2-Bone Arm IK & Opposing-Grip Contact Rules (Zero Clipping!)
- **NEVER use primitive cylinders/spheres as a human hand, NEVER slide a frozen mannequin body sideways to move a hand, and NEVER rotate Avaturn fingers around local `Z`!**
- **Exact Measured Avaturn V2 Hand Bone Axes (Verified Ground Truth):**
  - `RightHand` rest basis: **Local `+Y` = along fingers**, **Local `+X` = Thumb/Index edge (point UP `+Z` on vertical cylinders!)**, **Local `+Z` = STRAIGHT OUT OF THE INNER PALM (point squarely INTO the grasped prop!)**.
  - **True anatomical finger flexion is positive rotation around LOCAL `+X`** (rotating around local `Z` scissors fingers sideways through the prop!).
  - Measured mesh bone-to-skin thickness: **Palm = `19.5 mm`**, **Index/Middle/Ring/Thumb = `8.5–9.5 mm`**, **Pinky = `6.8 mm`**.
- **Use [scripts/hand_grip_solver.py](./scripts/hand_grip_solver.py) for ALL close-up hand grasps, squeezes & pickups:**
  1. `setup_arm_ik(rig, side="Right")` — real 2-bone Shoulder→Elbow→Wrist IK (`chain_count=2`, `use_tail=True`, anatomical elbow pole behind/below elbow) + world `COPY_ROTATION` on Hand so the arm reaches naturally from a grounded shoulder.
  2. `key_cylinder_wrist(...)` — aims inner palm (`+Z`) squarely into the cylinder wall with Thumb (`+X`) UP/FRONT and wrist cleared by `cyl_radius + 20 mm + gap`. Always insert an intermediate `+8–10 cm` Z-arc lift keyframe when moving from Prop A to Prop B!
  3. `solve_cylinder_grip(ik_rig, can_obj, frame, grip_mode="grasp"|"crush")` — queries `can_obj.evaluated_get(dg).closest_point_on_mesh()` live (capturing active `Crumpled` shape keys!) and binary-searches every phalanx (`1→2→3` around LOCAL `+X`) + opposing Thumb so fingertips hug the actual curved surface cleanly with **`0.0 mm` penetration**!
  4. `attach_prop_pickup(prop_obj, rig, "RightHand", f_grab, f_release)` — locks a prop cleanly to the hand during pickup/lift/set-down via `CHILD_OF` with exact inverse-matrix capture at `f_grab`.
- **Zero Frozen Statues Rule:** NEVER leave any visible human frozen on a single Mixamo frame! Always run `add_living_character_life(rig, f_start, f_end, impact_frame=...)` (organic chest breathing, subtle weight sway, head glance anticipation, and sharp physical recoil flinch right on impacts) OR run live looping Mixamo clips.
- **When to escalate to 5-Second Phone Mocap:** `hand_grip_solver.py` produces clean, physics-true cylinder grabs, squeezes, lifts, and tool holds in pure code. For complex expressive two-hand human acting (e.g., tying knots, expressive conversational hand gestures, catching thrown objects), capture a 5-second phone clip via **Rokoko Video** (free web FBX export) or **MediaPipe Hands** and retarget via `mixamo_retarget.py`.
- **Check furniture footprints before placing any character:** Run `.agents/skills/blender-render-qa-gate/scripts/scene_audit.py` (uses exact BVH mesh penetration checks!) before rendering.

## 4. Reusable Scripts
- [scripts/mixamo_retarget.py](./scripts/mixamo_retarget.py): `retarget_mixamo_pose(...)`, `stitch_mixamo_timeline(...)` (1:1 root travel, top-down world-delta bone transfer, 10th-percentile shoe grounding).
- [scripts/hand_grip_solver.py](./scripts/hand_grip_solver.py): `setup_arm_ik(...)`, `key_cylinder_wrist(...)`, `solve_cylinder_grip(...)`, `attach_prop_pickup(...)`, `add_living_character_life(...)`.

## 5. Common Mistakes (Never Repeat)
| Mistake We Made | Root Cause | Permanent Fix |
|---|---|---|
| Remy laid flat on concrete floor | Set `remy_rig.rotation_quaternion = (1,0,0,0)`, wiping FBX 90° X `base_rot` | Always compose `yaw_q @ base_rot` |
| Hero arms splayed backward (`s1`/`s3`) | Hand-typed Euler guesses on Mixamo arm bones | Always use `mixamo_retarget.py` or `setup_arm_ik()` |
| 1-frame ghost smear on Shot 7 cut (`f=204`) | Cycles default `CENTER` shutter blended `180° → 10°` snap across `f=203..204` | `motion_blur_position = "START"` + disable blur on `cut_frame - 1` |
| Hero legs clipped through dining table (`s7`) | Typed hero `(x, y)` by eye without checking table AABB | Check footprints in code + run `scene_audit.py` gate |
| Hand stabbed through soda can & fingers scissored (`v4 00:10`) | Rotated Avaturn fingers around local `Z` (palm normal!) instead of local `+X`, palm aimed down, slid whole mannequin without Arm IK | Use `hand_grip_solver.py` (2-bone Arm IK + local `+X` BVH surface-contact wrap + `attach_prop_pickup` + Gate 2.5 Playblast check!) |
| Background/cutaway heroes stood like frozen mannequins (`v4`) | Applied 1 static Mixamo frame with zero breathing/flinch animation | Always run `add_living_character_life()` or live Mixamo loops on EVERY visible character |
