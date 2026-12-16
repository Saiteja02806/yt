"""Reusable ARKit 52 facial emotion preset driver for Blender 4.2.
Drives all synced facial meshes (Head, Eyes, EyeAO, Eyelashes, Teeth, Tongue) cleanly in lockstep.
"""
import json, os

_DEFAULT_PRESETS = os.path.join(os.path.dirname(__file__), "..", "resources", "emotions.json")


def load_presets(path=None):
    with open(path or _DEFAULT_PRESETS, "r", encoding="utf-8") as f:
        return json.load(f)["presets"]


def smoothstep(a, b, x):
    if x <= a:
        return 0.0
    if x >= b:
        return 1.0
    t = (x - a) / (b - a)
    return t * t * (3.0 - 2.0 * t)


def blink_curve(frame, centers, half_width=3.5):
    val = 0.0
    for c in centers:
        d = abs(frame - c)
        if d <= half_width:
            u = 1.0 - (d / float(half_width))
            val = max(val, u * u)
    return val


def blend_emotions(presets, weights_list, extra=None):
    """Mix [(preset_name, weight), ...] plus optional per-key overrides (blinks, eye darts, panting)."""
    out = {}
    for pname, w in weights_list:
        if w <= 1e-4:
            continue
        for k, v in presets.get(pname, {}).items():
            out[k] = min(1.0, out.get(k, 0.0) + v * w)
    if extra:
        for k, v in extra.items():
            out[k] = min(1.0, max(0.0, out.get(k, 0.0) + v))
    return out


def apply_emotion_pose(face_meshes, preset_name, strength=1.0, presets=None, extra=None):
    """Set a single emotion pose cleanly across all facial shape-key meshes."""
    p = presets or load_presets()
    vals = blend_emotions(p, [(preset_name, strength)], extra=extra)
    for obj in face_meshes:
        if not obj.data.shape_keys:
            continue
        for kb in obj.data.shape_keys.key_blocks:
            if kb.name == "Basis":
                continue
            kb.value = vals.get(kb.name, 0.0)


def bake_emotion_timeline(face_meshes, nf, fps, frame_weights_fn, blink_frames=None, presets=None):
    """Keyframe all synced face meshes across frames 1..nf.
    frame_weights_fn(fr, t) -> ([(preset_name, weight), ...], extra_dict)
    """
    p = presets or load_presets()
    blinks = blink_frames or []
    for fr in range(1, nf + 1):
        t = (fr - 1) / float(fps)
        wlist, extra = frame_weights_fn(fr, t)
        extra = dict(extra or {})
        if blinks:
            blk = blink_curve(fr, blinks)
            if blk > 0.01:
                extra["eyeBlinkLeft"] = extra.get("eyeBlinkLeft", 0.0) + blk * 0.94
                extra["eyeBlinkRight"] = extra.get("eyeBlinkRight", 0.0) + blk * 0.94
        vals = blend_emotions(p, wlist, extra=extra)
        for obj in face_meshes:
            if not obj.data.shape_keys:
                continue
            for kb in obj.data.shape_keys.key_blocks:
                if kb.name == "Basis":
                    continue
                kb.value = vals.get(kb.name, 0.0)
                kb.keyframe_insert("value", frame=fr)
