r"""Automated Cinematography & Dead-Space QA Gate (Pre-Render .blend + Post-Still Image Audit).

Blocks dead-on 2D elevation cameras, pinhole CGI macros, cut-frame teleports, dead earth aprons,
oversized dark roofs, and axis-aligned flat framing before full animation renders.

Usage (Mode 1 — inside Blender):
    & 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ^
      ".agents\skills\blender-cinematography-framing\scripts\camera_audit.py" -- ^
      --blend D:\my-short\scene.blend --out D:\my-short\audit_camera.json

Usage (Mode 2 — standalone Python on QA still):
    python ".agents\skills\blender-cinematography-framing\scripts\camera_audit.py" ^
      --img D:\my-short\stills\s3.png --archetype cutaway_arch --out D:\my-short\audit_frame.json
"""
import argparse
import json
import math
import os
import sys

ARCHETYPE_RULES = {
    "hero_exterior":    {"min_yaw": 15.0, "pitch": (-24.0, 16.0), "max_sky": 0.34, "max_dark_top": 0.14, "min_diag": 0.22, "require_shallow_dof": False},
    "cutaway_arch":     {"min_yaw": 18.0, "pitch": (-26.0,  8.0), "max_sky": 0.14, "max_dark_top": 0.16, "min_diag": 0.22, "require_shallow_dof": False},
    "cutaway_terrain":  {"min_yaw": 14.0, "pitch": (-42.0, -18.0),"max_sky": 0.14, "max_dark_top": 0.16, "min_diag": 0.22, "require_shallow_dof": False},
    "macro_workbench":  {"min_yaw": 16.0, "pitch": (-32.0, -10.0),"max_sky": 0.06, "max_dark_top": 0.20, "min_diag": 0.22, "require_shallow_dof": True},
    "interior_tension": {"min_yaw": 12.0, "pitch": (-20.0, 12.0), "max_sky": 0.08, "max_dark_top": 0.26, "min_diag": 0.20, "require_shallow_dof": False},
    "aerial_drone":     {"min_yaw": 20.0, "pitch": (-65.0, -20.0),"max_sky": 0.32, "max_dark_top": 0.16, "min_diag": 0.24, "require_shallow_dof": False},
    "worms_eye_macro":  {"min_yaw": 15.0, "pitch": (  2.0, 18.0), "max_sky": 0.32, "max_dark_top": 0.16, "min_diag": 0.20, "require_shallow_dof": True},
}


def run_blend_camera_audit(blend_path: str, out_path: str):
    import bpy
    from mathutils import Vector

    bpy.ops.wm.open_mainfile(filepath=blend_path)
    sc = bpy.context.scene
    depsgraph = bpy.context.evaluated_depsgraph_get()
    is_vertical = sc.render.resolution_y > sc.render.resolution_x

    fails, warns, cams_checked = [], [], []
    cams = [o for o in sc.objects if o.type == "CAMERA"]
    if not cams:
        fails.append("NO_CAMERAS: Scene contains zero camera objects")

    for cam in cams:
        seg_raw = cam.get("shot_segments_json", "")
        if seg_raw:
            segments = json.loads(seg_raw)
        else:
            segments = [{
                "name": cam.name,
                "archetype": cam.get("shot_archetype", "cutaway_arch"),
                "plane_normal": list(cam.get("plane_normal", [0.0, -1.0, 0.0])),
                "f_start": int(cam.get("frame_start", sc.frame_start)),
                "f_end": int(cam.get("frame_end", sc.frame_start)),
            }]

        if is_vertical and cam.data.sensor_fit != "VERTICAL":
            fails.append(f"[SENSOR] {cam.name}: 9:16 render MUST set sensor_fit='VERTICAL' (got {cam.data.sensor_fit})")

        for seg in segments:
            arch = seg.get("archetype", "cutaway_arch")
            if arch not in ARCHETYPE_RULES:
                arch = "cutaway_arch"
            rule = ARCHETYPE_RULES[arch]
            n_raw = seg.get("plane_normal", [0.0, -1.0, 0.0])
            n_xy = Vector((float(n_raw[0]), float(n_raw[1]), 0.0))
            n_xy = n_xy.normalized() if n_xy.length > 1e-5 else Vector((0.0, -1.0, 0.0))

            f0 = int(seg.get("f_start", sc.frame_start))
            f1 = int(seg.get("f_end", sc.frame_start))
            fmid = (f0 + f1) // 2
            seg_label = f"{cam.name}[{seg.get('name', arch)}]" if seg_raw else cam.name

            sample_frames = sorted(set([f0, fmid, f1]))
            positions, yaws, pitches = [], [], []
            mid_fstop = cam.data.dof.aperture_fstop
            mid_lens = cam.data.lens
            for f in sample_frames:
                sc.frame_set(f)
                depsgraph.update()
                ev_cam = cam.evaluated_get(depsgraph)
                mw = ev_cam.matrix_world
                pos = mw.translation.copy()
                fwd = (-mw.to_3x3().col[2]).normalized()
                v_xy = Vector((-fwd.x, -fwd.y, 0.0))
                yaw_deg = math.degrees(v_xy.normalized().angle(n_xy)) if v_xy.length > 1e-5 else 0.0
                pitch_deg = math.degrees(math.asin(max(-1.0, min(1.0, fwd.z))))
                positions.append(pos); yaws.append(yaw_deg); pitches.append(pitch_deg)
                if f == fmid:
                    mid_fstop = ev_cam.data.dof.aperture_fstop
                    mid_lens = ev_cam.data.lens
                    if rule["require_shallow_dof"] and (not ev_cam.data.dof.use_dof or mid_fstop > 3.6):
                        fails.append(f"[PINHOLE-DOF] {seg_label} f{f} ({arch}): requires use_dof=True & fstop<=3.6 (got {ev_cam.data.dof.use_dof}, f/{mid_fstop:.1f})")

                if yaw_deg < rule["min_yaw"]:
                    fails.append(f"[DEAD-ON-YAW] {seg_label} f{f}: yaw_offset={yaw_deg:.1f} deg < {rule['min_yaw']:.1f} deg ({arch})")
                pmin, pmax = rule["pitch"]
                if not (pmin <= pitch_deg <= pmax):
                    fails.append(f"[PITCH-OUT-OF-RANGE] {seg_label} f{f}: pitch={pitch_deg:.1f} deg outside [{pmin}, {pmax}]")
                if arch == "cutaway_arch" and abs(pitch_deg) < 8.0 and yaw_deg < 32.0:
                    fails.append(f"[FLAT-CROSS-SECTION] {seg_label} f{f}: flat pitch {pitch_deg:.1f} requires reverse-3/4 yaw>=32 deg")

            if (f1 - f0) > 15:
                pos_span = max((p - positions[0]).length for p in positions)
                ang_span = max(abs(y - yaws[0]) for y in yaws) + max(abs(p - pitches[0]) for p in pitches)
                if pos_span < 0.004 and ang_span < 0.08:
                    warns.append(f"[DEAD-TRIPOD] {seg_label} f{f0}-f{f1}: zero camera drift detected (add handheld/orbit)")

            cams_checked.append({"camera": seg_label, "archetype": arch, "yaw_mid": round(yaws[len(yaws)//2], 1), "pitch_mid": round(pitches[len(pitches)//2], 1), "lens": round(mid_lens, 1), "dof": cam.data.dof.use_dof, "fstop": round(mid_fstop, 1)})

    report = {"mode": "blend_camera", "blend": blend_path, "status": "PASS" if not fails else "FAIL", "fail_count": len(fails), "warn_count": len(warns), "fails": fails, "warns": warns, "cameras": cams_checked}
    if out_path:
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
    print(f"CAMERA AUDIT (BLEND) | STATUS={report['status']} | FAILS={len(fails)} | WARNS={len(warns)} | cams={len(cams_checked)}")
    for x in fails: print(f"  [FAIL] {x}")
    for x in warns: print(f"  [WARN] {x}")
    sys.exit(0 if not fails else 1)


def run_image_camera_audit(img_path: str, archetype: str, out_path: str):
    import numpy as np
    from PIL import Image

    rule = ARCHETYPE_RULES[archetype]
    rgb = np.asarray(Image.open(img_path).convert("RGB"), dtype=np.float32) / 255.0
    H, W, _ = rgb.shape
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]

    gx = -lum[:-2, :-2] + lum[:-2, 2:] - 2.0 * lum[1:-1, :-2] + 2.0 * lum[1:-1, 2:] - lum[2:, :-2] + lum[2:, 2:]
    gy = -lum[:-2, :-2] - 2.0 * lum[:-2, 1:-1] - lum[:-2, 2:] + lum[2:, :-2] + 2.0 * lum[2:, 1:-1] + lum[2:, 2:]
    grad_mag = np.hypot(gx, gy)
    h_g, w_g = grad_mag.shape

    b35 = grad_mag[int(0.65 * h_g):, :]
    b25 = grad_mag[int(0.75 * h_g):, :]
    b35_flat = float((b35 < 0.025).sum()) / float(h_g * w_g)
    b25_flat = float((b25 < 0.025).mean())

    top_lum = lum[:int(0.35 * H), :]
    top_grad = grad_mag[:int(0.35 * h_g), :]
    dark_mask = (top_lum[:top_grad.shape[0], :top_grad.shape[1]] < 0.18) & (top_grad < 0.045)
    top_dark = float(dark_mask.sum()) / float(h_g * w_g)

    up_rgb = rgb[:int(0.45 * H), :, :]
    up_grad = grad_mag[:min(int(0.45 * H), h_g), :]
    r, g, b = up_rgb[:up_grad.shape[0], :up_grad.shape[1], 0], up_rgb[:up_grad.shape[0], :up_grad.shape[1], 1], up_rgb[:up_grad.shape[0], :up_grad.shape[1], 2]
    sky_mask = ((b > r + 0.06) & (b > 0.35) & (up_grad < 0.06)) | ((r > 0.72) & (g > 0.74) & (b > 0.76) & (up_grad < 0.05))
    sky_frac = float(sky_mask.sum()) / float(h_g * w_g)

    strong = grad_mag > np.percentile(grad_mag, 85)
    angles = np.degrees(np.abs(np.arctan2(gy[strong], gx[strong])))
    angles = np.minimum(angles, 180.0 - angles)
    diag_ratio = float(((angles >= 10.0) & (angles <= 80.0)).mean()) if strong.any() else 0.0

    lap = lum[:-2, 1:-1] + lum[2:, 1:-1] + lum[1:-1, :-2] + lum[1:-1, 2:] - 4.0 * lum[1:-1, 1:-1]
    bg_sharp = None
    if rule["require_shallow_dof"]:
        bg_var = float(np.var(lap[:int(0.28 * lap.shape[0]), :]))
        hero_var = float(np.var(lap[int(0.35 * lap.shape[0]):int(0.75 * lap.shape[0]), int(0.15 * lap.shape[1]):int(0.85 * lap.shape[1])])) + 1e-8
        bg_sharp = round(bg_var / hero_var, 3)

    fails = []
    if not rule["require_shallow_dof"] and (b35_flat > 0.18 or b25_flat > 0.55):
        fails.append(f"[DEAD-BOTTOM-APRON] b35_flat={b35_flat*100:.1f}% (max 18%), b25_flat={b25_flat*100:.1f}% (max 55%)")
    if top_dark > rule["max_dark_top"]:
        fails.append(f"[DARK-ROOF-MASS] top_dark={top_dark*100:.1f}% > {rule['max_dark_top']*100:.1f}%")
    if sky_frac > rule["max_sky"]:
        fails.append(f"[SKY-OVERBUDGET] sky={sky_frac*100:.1f}% > {rule['max_sky']*100:.1f}% ({archetype})")
    if diag_ratio < rule["min_diag"]:
        fails.append(f"[2D-FLAT-ELEVATION] diagonal_edges={diag_ratio*100:.1f}% < {rule['min_diag']*100:.1f}%")
    if bg_sharp is not None and bg_sharp > 0.75:
        fails.append(f"[PINHOLE-MACRO-BG] bg/hero sharpness={bg_sharp:.2f} > 0.75 (open f-stop to f/2.0-f/2.8)")

    metrics = {"b35_flat": round(b35_flat, 4), "b25_flat": round(b25_flat, 4), "top_dark": round(top_dark, 4), "sky_frac": round(sky_frac, 4), "diag_ratio": round(diag_ratio, 4), "bg_sharp": bg_sharp}
    report = {"mode": "image_camera", "img": img_path, "archetype": archetype, "status": "PASS" if not fails else "FAIL", "metrics": metrics, "fails": fails}
    if out_path:
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
    print(f"CAMERA AUDIT [{archetype}] | STATUS={report['status']} | diag={diag_ratio*100:.1f}% | b25_flat={b25_flat*100:.1f}% | sky={sky_frac*100:.1f}% | top_dark={top_dark*100:.1f}% | bg_sharp={bg_sharp}")
    for x in fails: print(f"  [FAIL] {x}")
    sys.exit(0 if not fails else 1)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("--blend", default="")
    ap.add_argument("--img", default="")
    ap.add_argument("--archetype", default="cutaway_arch", choices=list(ARCHETYPE_RULES.keys()))
    ap.add_argument("--out", default="")
    args = ap.parse_args(argv)
    if args.blend:
        run_blend_camera_audit(args.blend, args.out)
    elif args.img:
        run_image_camera_audit(args.img, args.archetype, args.out)
    else:
        ap.print_help(); sys.exit(2)


if __name__ == "__main__":
    main()
