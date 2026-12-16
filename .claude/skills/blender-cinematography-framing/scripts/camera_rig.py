r"""Cinematic 9:16 Camera Rig & Zero Dead-On Elevation Enforcement for Blender 4.2.

Provides 2-tier camera rigs (Master dolly/orbit -> Handheld FModifierNoise drift -> Camera)
with mathematical guards against dead-on 2D elevation angles, flat bottom earth aprons,
pinhole CGI macros, and cut-frame motion-blur teleports.
"""
import math
import bpy
from mathutils import Matrix, Vector

SHOT_PRESETS = {
    "hero_exterior": {
        "yaw_range": (18.0, 38.0),
        "pitch_range": (-24.0, 14.0),
        "lens": 26.0,
        "fstop": 6.3,
        "fill_frac": 0.62,
        "bottom_anchor": 0.84,
        "handheld": {"scale": 70.0, "rot_xy": 0.0045, "rot_z": 0.0025, "loc": 0.018, "depth": 2},
        "orbit_deg": 10.0,
    },
    "cutaway_arch": {
        "yaw_range": (22.0, 42.0),
        "pitch_range": (-22.0, -10.0),
        "lens": 30.0,
        "fstop": 4.5,
        "fill_frac": 0.64,
        "bottom_anchor": 0.86,
        "handheld": {"scale": 68.0, "rot_xy": 0.0040, "rot_z": 0.0022, "loc": 0.015, "depth": 2},
        "orbit_deg": 12.0,
    },
    "cutaway_terrain": {
        "yaw_range": (15.0, 35.0),
        "pitch_range": (-38.0, -22.0),
        "lens": 32.0,
        "fstop": 6.3,
        "fill_frac": 0.72,
        "bottom_anchor": 0.90,
        "handheld": {"scale": 75.0, "rot_xy": 0.0038, "rot_z": 0.0020, "loc": 0.020, "depth": 2},
        "orbit_deg": 10.0,
    },
    "macro_workbench": {
        "yaw_range": (20.0, 38.0),
        "pitch_range": (-28.0, -16.0),
        "lens": 55.0,
        "fstop": 2.6,
        "fill_frac": 0.48,
        "bottom_anchor": 0.74,
        "handheld": {"scale": 56.0, "rot_xy": 0.0030, "rot_z": 0.0018, "loc": 0.003, "depth": 2},
        "orbit_deg": 8.0,
    },
    "interior_tension": {
        "yaw_range": (18.0, 45.0),
        "pitch_range": (-14.0, 8.0),
        "lens": 28.0,
        "fstop": 3.2,
        "fill_frac": 0.58,
        "bottom_anchor": 0.84,
        "handheld": {"scale": 40.0, "rot_xy": 0.0085, "rot_z": 0.0045, "loc": 0.015, "depth": 3},
        "orbit_deg": 6.0,
    },
    "aerial_drone": {
        "yaw_range": (25.0, 50.0),
        "pitch_range": (-55.0, -25.0),
        "lens": 28.0,
        "fstop": 8.0,
        "fill_frac": 0.75,
        "bottom_anchor": 0.88,
        "handheld": {"scale": 110.0, "rot_xy": 0.0035, "rot_z": 0.0020, "loc": 0.055, "depth": 1},
        "orbit_deg": 14.0,
    },
    "worms_eye_macro": {
        "yaw_range": (18.0, 40.0),
        "pitch_range": (4.0, 14.0),
        "lens": 24.0,
        "fstop": 2.4,
        "fill_frac": 0.56,
        "bottom_anchor": 0.86,
        "handheld": {"scale": 48.0, "rot_xy": 0.0040, "rot_z": 0.0022, "loc": 0.005, "depth": 2},
        "orbit_deg": 8.0,
    },
}


def configure_cinema_render_motion(scene, shutter=0.45):
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = float(shutter)
    scene.render.motion_blur_position = "START"


def _ensure_collection(name="CameraRigs"):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    return col


def create_camera_rig(name, lens_mm=30.0, shift_y=0.0, collection_name="CameraRigs"):
    col = _ensure_collection(collection_name)
    target = bpy.data.objects.new(f"{name}_Target", None)
    target.empty_display_type = "PLAIN_AXES"
    target.empty_display_size = 0.25
    col.objects.link(target)

    focus = bpy.data.objects.new(f"{name}_Focus", None)
    focus.empty_display_type = "SPHERE"
    focus.empty_display_size = 0.15
    col.objects.link(focus)

    master = bpy.data.objects.new(f"{name}_Master", None)
    col.objects.link(master)
    con = master.constraints.new(type="TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"

    handheld = bpy.data.objects.new(f"{name}_Handheld", None)
    handheld.parent = master
    col.objects.link(handheld)

    cam_data = bpy.data.cameras.new(f"{name}_Data")
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 36.0
    cam_data.lens = float(lens_mm)
    cam_data.shift_y = float(shift_y)
    cam_data.clip_start = 0.05
    cam_data.clip_end = 500.0

    cam_obj = bpy.data.objects.new(name, cam_data)
    cam_obj.parent = handheld
    col.objects.link(cam_obj)
    return {"master": master, "handheld": handheld, "cam": cam_obj, "target": target, "focus": focus}


def enable_cinematic_dof(cam_obj, focus_target, fstop=2.8, blades=7, ratio=1.0, eevee_max_size=64):
    cam_data = cam_obj.data
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = focus_target
    cam_data.dof.aperture_fstop = float(fstop)
    cam_data.dof.aperture_blades = int(blades)
    cam_data.dof.aperture_ratio = float(ratio)
    eevee = getattr(bpy.context.scene, "eevee", None)
    if eevee is not None:
        if hasattr(eevee, "bokeh_max_size"):
            eevee.bokeh_max_size = float(eevee_max_size)
        if hasattr(eevee, "bokeh_overblur"):
            eevee.bokeh_overblur = 5.0


def add_handheld_drift(rig, archetype="cutaway_arch", frame_start=1, frame_end=120, seed=0, override=None):
    params = dict(SHOT_PRESETS[archetype]["handheld"])
    if override:
        params.update(override)
    hh = rig["handheld"]
    hh.location = (0.0, 0.0, 0.0)
    hh.rotation_euler = (0.0, 0.0, 0.0)
    for f in (frame_start, frame_end):
        hh.keyframe_insert(data_path="rotation_euler", frame=f)
        hh.keyframe_insert(data_path="location", frame=f)
    action = hh.animation_data.action
    rot_strengths = (params["rot_xy"], params["rot_xy"], params["rot_z"])
    loc_strengths = (params["loc"] * 0.6, params["loc"] * 0.6, params["loc"])
    for idx in range(3):
        for path, strengths, phase_salt in (
            ("rotation_euler", rot_strengths, 11.3),
            ("location", loc_strengths, 37.9),
        ):
            fc = action.fcurves.find(path, index=idx)
            mod = fc.modifiers.new(type="NOISE")
            mod.scale = float(params["scale"]) * (1.0 + 0.09 * idx)
            mod.strength = float(strengths[idx])
            mod.phase = float(seed * 13.1 + idx * 19.7 + phase_salt)
            mod.depth = int(params["depth"])
            mod.use_restricted_range = True
            mod.frame_start = float(frame_start)
            mod.frame_end = float(frame_end)
            mod.blend_in = min(4.0, max(1.0, (frame_end - frame_start) * 0.1))
            mod.blend_out = min(4.0, max(1.0, (frame_end - frame_start) * 0.1))


def place_34_hero_cam(
    name,
    archetype,
    subject_center,
    subject_height,
    z_bottom,
    plane_normal=(0.0, -1.0, 0.0),
    yaw_offset_deg=None,
    pitch_deg=None,
    lens_mm=None,
    fstop=None,
    fill_frac=None,
    bottom_anchor=None,
    orbit_delta_deg=None,
    push_m=0.0,
    shift_y=0.0,
    frame_start=1,
    frame_end=90,
    allow_reverse_hero_pitch=False,
    seed=0,
):
    """Place a 9:16 3/4 oblique cinematic camera with hard guards against dead-on elevations and dead aprons."""
    preset = SHOT_PRESETS[archetype]
    ymin, ymax = preset["yaw_range"]
    pmin, pmax = preset["pitch_range"]

    yaw = yaw_offset_deg if yaw_offset_deg is not None else 0.5 * (ymin + ymax)
    pitch = pitch_deg if pitch_deg is not None else 0.5 * (pmin + pmax)
    lens = lens_mm if lens_mm is not None else preset["lens"]
    ap = fstop if fstop is not None else preset["fstop"]
    fill = fill_frac if fill_frac is not None else preset["fill_frac"]
    anchor = bottom_anchor if bottom_anchor is not None else preset["bottom_anchor"]
    orbit = orbit_delta_deg if orbit_delta_deg is not None else preset["orbit_deg"]

    if abs(yaw) < ymin:
        raise ValueError(f"[ZERO-DEAD-ON VIOLATION] {name} ({archetype}): |yaw|={abs(yaw):.1f} < {ymin:.1f} deg")
    if archetype == "cutaway_arch" and allow_reverse_hero_pitch:
        if abs(yaw) < 32.0 or not (-2.0 <= pitch <= 6.0):
            raise ValueError(f"[CUTAWAY REVERSE-3/4 VIOLATION] {name}: requires |yaw|>=32 deg and pitch in [-2,+6]")
    elif not (pmin <= pitch <= pmax):
        raise ValueError(f"[PITCH VIOLATION] {name} ({archetype}): pitch={pitch:.1f} outside [{pmin}, {pmax}]")
    if archetype in ("cutaway_arch", "cutaway_terrain") and anchor < 0.78:
        raise ValueError(f"[DEAD-SPACE VIOLATION] {name}: bottom_anchor={anchor:.2f} < 0.78")

    dist_start = (float(subject_height) / float(fill)) * (float(lens) / 36.0)
    h_vis = dist_start * (36.0 / float(lens))
    subj = Vector(subject_center)
    z_target = float(z_bottom) + (float(anchor) - 0.50) * h_vis * math.cos(math.radians(pitch))
    target_pos = Vector((subj.x, subj.y, z_target))
    n_xy = Vector((plane_normal[0], plane_normal[1], 0.0)).normalized()

    def _cam_pos(yaw_d, dist):
        h_dir = (Matrix.Rotation(math.radians(yaw_d), 3, "Z") @ n_xy).normalized()
        elev = math.radians(-pitch)
        offset_dir = h_dir * math.cos(elev) + Vector((0.0, 0.0, 1.0)) * math.sin(elev)
        return target_pos + offset_dir * dist

    rig = create_camera_rig(name, lens_mm=lens, shift_y=shift_y)
    rig["target"].location = target_pos
    rig["focus"].location = subj

    yaw_end = yaw + (orbit if yaw >= 0 else -orbit)
    dist_end = max(0.35, dist_start - float(push_m))
    rig["master"].location = _cam_pos(yaw, dist_start)
    rig["master"].keyframe_insert(data_path="location", frame=frame_start)
    rig["master"].location = _cam_pos(yaw_end, dist_end)
    rig["master"].keyframe_insert(data_path="location", frame=frame_end)
    for fc in rig["master"].animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"

    enable_cinematic_dof(rig["cam"], rig["focus"], fstop=ap, blades=7)
    if frame_end > frame_start:
        add_handheld_drift(rig, archetype=archetype, frame_start=frame_start, frame_end=frame_end, seed=seed)

    rig["cam"]["shot_archetype"] = archetype
    rig["cam"]["plane_normal"] = [float(plane_normal[0]), float(plane_normal[1]), float(plane_normal[2])]
    rig["cam"]["frame_start"] = int(frame_start)
    rig["cam"]["frame_end"] = int(frame_end)
    return rig


def add_whip_pan_transition(rig, end_master_loc, end_target_loc, frame_start, duration=8):
    f0 = int(frame_start)
    f1 = f0 + int(duration)
    for obj, dest in ((rig["master"], Vector(end_master_loc)), (rig["target"], Vector(end_target_loc))):
        obj.keyframe_insert(data_path="location", frame=f0)
        obj.location = dest
        obj.keyframe_insert(data_path="location", frame=f1)
        for fc in obj.animation_data.action.fcurves:
            pts = [kp for kp in fc.keyframe_points if f0 <= kp.co[0] <= f1]
            for kp in pts:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "FREE"
                kp.handle_right_type = "FREE"
            if len(pts) >= 2:
                span = (pts[-1].co[0] - pts[0].co[0]) * 0.42
                pts[0].handle_right = (pts[0].co[0] + span, pts[0].co[1])
                pts[-1].handle_left = (pts[-1].co[0] - span, pts[-1].co[1])


def bind_shot_marker(scene, cam_obj, frame, label=None):
    m = scene.timeline_markers.new(label or cam_obj.name, frame=int(frame))
    m.camera = cam_obj
    return m


# ==============================================================================
# UNIFIED-WORLD CONTINUOUS SPEED-RAMP CAMERA ENGINE (MILDLY ELSEWHERE MOMENTUM!)
# ==============================================================================
def compute_34_cam_endpoints(
    archetype,
    subject_center,
    subject_height,
    z_bottom,
    plane_normal=(0.0, -1.0, 0.0),
    yaw_offset_deg=None,
    pitch_deg=None,
    lens_mm=None,
    fstop=None,
    fill_frac=None,
    bottom_anchor=None,
    orbit_delta_deg=None,
    push_m=0.0,
    allow_reverse_hero_pitch=False,
):
    """Compute validated 3/4 oblique start & end camera positions + target + lens/fstop
    for a segment inside `build_continuous_speedramp_cam()` without creating stray cameras."""
    preset = SHOT_PRESETS[archetype]
    ymin, ymax = preset["yaw_range"]
    pmin, pmax = preset["pitch_range"]

    yaw = yaw_offset_deg if yaw_offset_deg is not None else 0.5 * (ymin + ymax)
    pitch = pitch_deg if pitch_deg is not None else 0.5 * (pmin + pmax)
    lens = float(lens_mm if lens_mm is not None else preset["lens"])
    ap = float(fstop if fstop is not None else preset["fstop"])
    fill = float(fill_frac if fill_frac is not None else preset["fill_frac"])
    anchor = float(bottom_anchor if bottom_anchor is not None else preset["bottom_anchor"])
    orbit = float(orbit_delta_deg if orbit_delta_deg is not None else preset["orbit_deg"])

    if abs(yaw) < ymin:
        raise ValueError(f"[ZERO-DEAD-ON VIOLATION] ({archetype}): |yaw|={abs(yaw):.1f} < {ymin:.1f} deg")
    if archetype == "cutaway_arch" and allow_reverse_hero_pitch:
        if abs(yaw) < 32.0 or not (-2.0 <= pitch <= 6.0):
            raise ValueError(f"[CUTAWAY REVERSE-3/4 VIOLATION]: requires |yaw|>=32 deg and pitch in [-2,+6]")
    elif not (pmin <= pitch <= pmax):
        raise ValueError(f"[PITCH VIOLATION] ({archetype}): pitch={pitch:.1f} outside [{pmin}, {pmax}]")
    if archetype in ("cutaway_arch", "cutaway_terrain") and anchor < 0.78:
        raise ValueError(f"[DEAD-SPACE VIOLATION]: bottom_anchor={anchor:.2f} < 0.78")

    dist_start = (float(subject_height) / fill) * (lens / 36.0)
    h_vis = dist_start * (36.0 / lens)
    subj = Vector(subject_center)
    z_target = float(z_bottom) + (anchor - 0.50) * h_vis * math.cos(math.radians(pitch))
    target_pos = Vector((subj.x, subj.y, z_target))
    n_xy = Vector((plane_normal[0], plane_normal[1], 0.0)).normalized()

    def _cam_pos(yaw_d, dist):
        h_dir = (Matrix.Rotation(math.radians(yaw_d), 3, "Z") @ n_xy).normalized()
        elev = math.radians(-pitch)
        offset_dir = h_dir * math.cos(elev) + Vector((0.0, 0.0, 1.0)) * math.sin(elev)
        return target_pos + offset_dir * dist

    yaw_end = yaw + (orbit if yaw >= 0 else -orbit)
    dist_end = max(0.35, dist_start - float(push_m))
    return {
        "archetype": archetype,
        "plane_normal": [float(plane_normal[0]), float(plane_normal[1]), float(plane_normal[2])],
        "master_start": _cam_pos(yaw, dist_start),
        "master_end": _cam_pos(yaw_end, dist_end),
        "target_start": target_pos.copy(),
        "target_end": target_pos.copy(),
        "focus_start": subj.copy(),
        "focus_end": subj.copy(),
        "lens_mm": lens,
        "fstop": ap,
    }


def _speedramp_ease(u: float, overshoot: float = 0.032) -> float:
    """Asymmetrical Mildly-Elsewhere speed-ramp curve:
      - Smooth 2-frame launch (zero harsh velocity snap)
      - Explosive mid-transition whip covering ~70% distance in first half (peaks motion blur right on whoosh SFX!)
      - Snappy exponential deceleration with subtle damped physical overshoot (2.5-3.5%) settling onto the target."""
    u = max(0.0, min(1.0, float(u)))
    # Skew curve earlier so velocity peaks cleanly around u=0.38..0.48
    uw = u ** 0.68
    base = uw * uw * (3.0 - 2.0 * uw)
    # Damped arrival overshoot peaking around u=0.80 and returning cleanly to 0 at u=1.0
    ov = float(overshoot) * math.sin(u * math.pi) * (u * u) * (1.0 - u) * 6.5
    return base + ov


def build_continuous_speedramp_cam(
    name: str,
    segments: list,
    frame_start: int = 1,
    frame_end: int = 418,
    shutter: float = 0.50,
    handheld_scale: float = 52.0,
    handheld_rot_xy: float = 0.0042,
    handheld_rot_z: float = 0.0022,
    handheld_loc: float = 0.014,
    seed: int = 17,
):
    """Build ONE unified-world continuous speed-ramp camera rig spanning the ENTIRE Short!

    Each dict in `segments` defines a story beat hold + incoming speed-ramp transition:
      - name, archetype, f_start, f_end (inclusive hold beat range)
      - master_start, master_end (Vector): continuous living orbit/push during hold
      - target_start, target_end (Vector): Track-To look point
      - focus_start, focus_end (Vector): Optical DoF focus point
      - lens_mm (float), fstop (float)
      - transition_frames (int, optional): frames spanning whip-pan/dive from previous segment into `f_start`
      - overshoot (float, optional, default 0.032): spring arrival overshoot fraction
      - arc_offset (Vector, optional): mid-transition 3D swoop/dive curve offset (prevents clipping walls!)
      - focus_keys (list of (frame, Vector), optional): custom mid-segment DoF rack focus keyframes!
    """
    import json

    rig = create_camera_rig(name, lens_mm=segments[0]["lens_mm"])
    master = rig["master"]
    target = rig["target"]
    focus = rig["focus"]
    cam = rig["cam"]
    enable_cinematic_dof(cam, focus, fstop=segments[0]["fstop"], blades=7)

    # Pre-build exact per-frame timeline (guarantees zero bezier overshoot artifacts between distant sets
    # while giving mathematically exact exponential whip-pan velocity & spring settle!)
    n_segs = len(segments)
    seg_meta = []

    def _hold_sample(seg, fr):
        span = max(1, seg["f_end"] - seg["f_start"])
        u = max(0.0, min(1.0, (fr - seg["f_start"]) / float(span)))
        # Gentle organic ease-in-out on hold drift so camera keeps breathing
        u_s = u * 0.72 + (u * u * (3.0 - 2.0 * u)) * 0.28
        m_p = Vector(seg["master_start"]).lerp(Vector(seg["master_end"]), u_s)
        t_p = Vector(seg["target_start"]).lerp(Vector(seg["target_end"]), u_s)
        f_p = Vector(seg["focus_start"]).lerp(Vector(seg["focus_end"]), u_s)
        if seg.get("focus_keys"):
            fks = sorted(seg["focus_keys"], key=lambda x: x[0])
            if fr <= fks[0][0]:
                f_p = Vector(fks[0][1])
            elif fr >= fks[-1][0]:
                f_p = Vector(fks[-1][1])
            else:
                for k0, k1 in zip(fks[:-1], fks[1:]):
                    if k0[0] <= fr <= k1[0]:
                        fu = (fr - k0[0]) / float(max(1, k1[0] - k0[0]))
                        fu = fu * fu * (3.0 - 2.0 * fu)
                        f_p = Vector(k0[1]).lerp(Vector(k1[1]), fu)
                        break
        return m_p, t_p, f_p, float(seg["lens_mm"]), float(seg["fstop"])

    # Compute transition intervals: each transition runs across [t0, t1] where t0 < seg[i].f_start <= t1
    transitions = []
    for i in range(1, n_segs):
        dur = int(segments[i].get("transition_frames", 10))
        if dur <= 0:
            continue
        # Center 65% of transition BEFORE f_start so camera arrives right on the spoken beat!
        pre = int(round(dur * 0.65))
        t0 = max(segments[i - 1]["f_start"] + 2, segments[i]["f_start"] - pre)
        t1 = min(segments[i]["f_end"] - 2, t0 + dur)
        transitions.append((i - 1, i, t0, t1, segments[i]))

    for seg in segments:
        # Hold audit interior window excludes incoming/outgoing whip-pans!
        in_pad = int(seg.get("transition_frames", 0))
        f_a = min(seg["f_end"], seg["f_start"] + max(4, in_pad // 2))
        f_b = max(f_a, seg["f_end"] - 8)
        seg_meta.append({
            "name": seg.get("name", seg["archetype"]),
            "archetype": seg["archetype"],
            "plane_normal": seg.get("plane_normal", [0.0, -1.0, 0.0]),
            "f_start": int(f_a),
            "f_end": int(f_b),
        })

    for fr in range(frame_start, frame_end + 1):
        # Check if fr falls inside a speed-ramp transition
        active_tr = None
        for prev_i, next_i, t0, t1, next_seg in transitions:
            if t0 <= fr <= t1:
                active_tr = (prev_i, next_i, t0, t1, next_seg)
                break

        if active_tr is not None:
            prev_i, next_i, t0, t1, next_seg = active_tr
            m0, t0_p, f0_p, l0, ap0 = _hold_sample(segments[prev_i], t0)
            m1, t1_p, f1_p, l1, ap1 = _hold_sample(segments[next_i], t1)
            u = (fr - t0) / float(max(1, t1 - t0))
            s = _speedramp_ease(u, overshoot=next_seg.get("overshoot", 0.032))
            arc = Vector(next_seg.get("arc_offset", (0.0, 0.0, 0.0))) * math.sin(u * math.pi)
            m_pos = m0 + (m1 - m0) * s + arc
            t_pos = t0_p + (t1_p - t0_p) * s
            f_pos = f0_p.lerp(f1_p, max(0.0, min(1.0, s)))
            lens_v = l0 + (l1 - l0) * max(0.0, min(1.0, s))
            ap_v = ap0 + (ap1 - ap0) * max(0.0, min(1.0, s))
        else:
            # Find owning segment
            seg = segments[-1]
            for cand in segments:
                if cand["f_start"] <= fr <= cand["f_end"]:
                    seg = cand
                    break
            m_pos, t_pos, f_pos, lens_v, ap_v = _hold_sample(seg, fr)

        master.location = m_pos
        master.keyframe_insert("location", frame=fr)
        target.location = t_pos
        target.keyframe_insert("location", frame=fr)
        focus.location = f_pos
        focus.keyframe_insert("location", frame=fr)
        cam.data.lens = lens_v
        cam.data.keyframe_insert("lens", frame=fr)
        cam.data.dof.aperture_fstop = ap_v
        cam.data.dof.keyframe_insert("aperture_fstop", frame=fr)

    # Set linear interpolation between dense per-frame baked keys for exact speed-ramp fidelity
    for obj in (master, target, focus):
        if obj.animation_data and obj.animation_data.action:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"

    # Layer subtle continuous handheld life onto Handheld child!
    add_handheld_drift(
        rig,
        archetype="cutaway_arch",
        frame_start=frame_start,
        frame_end=frame_end,
        seed=seed,
        override={
            "scale": handheld_scale,
            "rot_xy": handheld_rot_xy,
            "rot_z": handheld_rot_z,
            "loc": handheld_loc,
            "depth": 2,
        },
    )

    configure_cinema_render_motion(bpy.context.scene, shutter=shutter)
    cam["shot_archetype"] = segments[0]["archetype"]
    cam["plane_normal"] = segments[0].get("plane_normal", [0.0, -1.0, 0.0])
    cam["frame_start"] = int(frame_start)
    cam["frame_end"] = int(frame_end)
    cam["shot_segments_json"] = json.dumps(seg_meta)
    return rig


def add_impact_camera_shake(
    rig,
    impact_frame: int,
    rot_deg: float = 1.65,
    loc_m: float = 0.045,
    duration_frames: int = 14,
    freq_hz: float = 16.0,
    fps: int = 24,
    seed: int = 7,
):
    """Layer an audio-locked exponentially decaying physical impact impulse onto `rig['handheld']`
    (preserves existing handheld FModifierNoise while adding punchy physical weight on slams/cracks!)."""
    hh = rig["handheld"]
    f0 = int(impact_frame)
    # Keyframe quiet anchors right before & after impact so noise remains clean outside impact window!
    for fr in (f0 - 1, f0 + duration_frames + 1):
        hh.location = (0.0, 0.0, 0.0)
        hh.rotation_euler = (0.0, 0.0, 0.0)
        hh.keyframe_insert("location", frame=fr)
        hh.keyframe_insert("rotation_euler", frame=fr)

    for k in range(duration_frames + 1):
        fr = f0 + k
        dt = k / float(fps)
        env = math.exp(-dt * 9.5)
        sx = math.sin(2.0 * math.pi * freq_hz * dt + seed * 1.1)
        sy = math.cos(2.0 * math.pi * (freq_hz * 1.23) * dt + seed * 2.7)
        sz = math.sin(2.0 * math.pi * (freq_hz * 0.87) * dt + seed * 0.4)
        hh.location = (loc_m * 0.55 * env * sx, loc_m * 0.35 * env * sz, -loc_m * env * abs(sy) if k <= 2 else loc_m * env * sy)
        hh.rotation_euler = (
            math.radians(rot_deg * env * sy),
            math.radians(rot_deg * 0.65 * env * sx),
            math.radians(rot_deg * 0.50 * env * sz),
        )
        hh.keyframe_insert("location", frame=fr)
        hh.keyframe_insert("rotation_euler", frame=fr)


def key_visibility_toggle(objs, visible_ranges, frame_start=1, frame_end=418):
    """Cleanly keyframe `hide_viewport` and `hide_render` for unified-world exterior/cutaway peeling!
    `visible_ranges`: list of inclusive (f_on, f_off) tuples when objects are VISIBLE."""
    vis_set = set()
    for a, b in visible_ranges:
        for f in range(int(a), int(b) + 1):
            vis_set.add(f)
    # Only insert keyframes at transition boundaries + frame_start/frame_end!
    key_frames = {frame_start, frame_end}
    for a, b in visible_ranges:
        for k in (a - 1, a, b, b + 1):
            if frame_start <= k <= frame_end:
                key_frames.add(int(k))
    for obj in objs:
        if obj is None:
            continue
        for fr in sorted(key_frames):
            hidden = fr not in vis_set
            obj.hide_viewport = hidden
            obj.hide_render = hidden
            obj.keyframe_insert("hide_viewport", frame=fr)
            obj.keyframe_insert("hide_render", frame=fr)
        if obj.animation_data and obj.animation_data.action:
            for fc in obj.animation_data.action.fcurves:
                if fc.data_path in ("hide_viewport", "hide_render"):
                    for kp in fc.keyframe_points:
                        kp.interpolation = "CONSTANT"
