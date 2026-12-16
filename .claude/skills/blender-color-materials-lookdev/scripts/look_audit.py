r"""Dual-Mode Biome-Aware Automated Color, Lighting & Material Look-Dev Audit Gate.

Calibrated across 3 viral 'Mildly Elsewhere' reference biomes:
  - temperate       (Suburban / Architectural / Basement — ref v1: bright=107, shadow_val=0.08, sat=0.45, contrast=10.4:1)
  - tropical        (Rainforest / Road / Swarms          — ref v2: bright=106, shadow_val=0.08, sat=0.58, contrast=10.6:1)
  - high_key_desert (Sahara / Open Sand / Snow           — ref v3: bright=136, shadow_val=0.31, sat=0.81, colourful=41.9)
  - night_drama     (Midnight Storm / Moonlit Ocean)

Mode 1 — Inside Blender 4.2 (.blend scene material & lighting audit):
    & 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ^
      ".agents\skills\blender-color-materials-lookdev\scripts\look_audit.py" -- ^
      --blend D:\project\scene.blend --out D:\project\look_audit.json

Mode 2 — Standalone Python (rendered still(s) or MP4 color/contrast/reference audit):
    python ".agents\skills\blender-color-materials-lookdev\scripts\look_audit.py" ^
      --img D:\project\qa\still.png --profile temperate --ref D:\project\ref.mp4 --out D:\project\color_audit.json
"""
import argparse
import colorsys
import json
import os
import subprocess
import sys
import tempfile

BIOME_PROFILES = {
    "temperate": {
        "bright_min": 88, "bright_max": 136,
        "shadow_val_max": 0.16, "shadow_sat_min": 0.22,
        "contrast_min": 5.5, "colourfulness_min": 12.0,
        "clipped_white_max": 4.5, "dark_band_sat_min": 0.40,
    },
    "tropical": {
        "bright_min": 86, "bright_max": 136,
        "shadow_val_max": 0.14, "shadow_sat_min": 0.35,
        "contrast_min": 6.0, "colourfulness_min": 19.0,
        "clipped_white_max": 4.5, "dark_band_sat_min": 0.50,
    },
    "high_key_desert": {
        "bright_min": 110, "bright_max": 152,
        "shadow_val_max": 0.35, "shadow_sat_min": 0.55,
        "contrast_min": 2.3, "colourfulness_min": 28.0,
        "clipped_white_max": 4.5, "dark_band_sat_min": 0.55,
    },
    "night_drama": {
        "bright_min": 32, "bright_max": 92,
        "shadow_val_max": 0.09, "shadow_sat_min": 0.25,
        "contrast_min": 7.5, "colourfulness_min": 10.0,
        "clipped_white_max": 4.5, "dark_band_sat_min": 0.40,
    },
}


# ===========================================================================
# MODE 1: BLENDER .BLEND MATERIAL, ALBEDO & LIGHTING AUDIT
# ===========================================================================
def run_blender_audit(blend_path: str, out_path: str):
    import bpy

    bpy.ops.wm.open_mainfile(filepath=blend_path)
    sc = bpy.context.scene
    fails = []
    warns = []
    info = {}

    vt = sc.view_settings.view_transform
    lk = sc.view_settings.look
    info["color_management"] = {"view_transform": vt, "look": lk, "exposure": round(sc.view_settings.exposure, 3)}
    if vt not in ("AgX", "Filmic"):
        warns.append(f"VIEW_TRANSFORM: '{vt}' (recommend 'AgX' + 'AgX - Punchy')")
    elif vt == "AgX" and lk in ("None", "AgX - Low Contrast", "AgX - Very Low Contrast"):
        warns.append(f"FLAT_LOOK: AgX look is '{lk}' (recommend 'AgX - Punchy' or 'AgX - Medium High Contrast')")

    world = sc.world
    has_lp_split = False
    max_bg_str = 0.0
    if world and world.use_nodes:
        nodes = world.node_tree.nodes
        has_lp_split = any(n.type == "LIGHT_PATH" for n in nodes)
        for n in nodes:
            if n.type == "BACKGROUND":
                max_bg_str = max(max_bg_str, n.inputs["Strength"].default_value)
    sun_energies = [o.data.energy for o in sc.objects if o.type == "LIGHT" and o.data.type == "SUN"]
    max_sun = max(sun_energies) if sun_energies else 0.0
    info["lighting"] = {
        "has_world_light_path_split": has_lp_split,
        "max_world_bg_strength": round(max_bg_str, 3),
        "max_sun_energy": round(max_sun, 3),
    }
    if max_bg_str > 0.85 and not has_lp_split:
        fails.append(
            f"WASHED_SHADOWS_WORLD: World Background strength={max_bg_str:.2f} without Light Path 'Is Camera Ray' split — "
            "bright sky floods all shadows into milky grey (target fill <= 0.55 while camera sky stays ~1.30)"
        )
    if max_sun > 0.0 and max_bg_str > 0.0 and not has_lp_split and (max_sun / max_bg_str) < 3.5:
        warns.append(f"LOW_KEY_FILL_RATIO: Sun/World ratio is {max_sun / max_bg_str:.1f}:1 (target >= 4:1)")

    mat_usage = {}
    for o in sc.objects:
        if o.type != "MESH" or o.hide_render:
            continue
        dims = o.dimensions
        max_dim = max(dims.x, dims.y, dims.z)
        for slot in o.material_slots:
            if slot.material:
                mat_usage.setdefault(slot.material.name, []).append((o.name, max_dim))

    hero_hints = ("wood", "bench", "joist", "floor", "concrete", "cinder", "cmu", "wall", "soil", "dirt", "sand", "asphalt", "road", "grass", "lawn", "siding", "water", "river", "pool", "ocean", "truck", "car")
    water_hints = ("water", "river", "pool", "ocean", "lake", "flood")
    ignore_hints = ("avaturn", "eye", "teeth", "tongue", "hair", "beard", "eyelash", "glass", "window", "sky", "cloud", "arrow", "emit", "led", "glow", "light", "membrane")

    audited_mats = []
    for mname, users in sorted(mat_usage.items()):
        mat = bpy.data.materials.get(mname)
        if not mat or not mat.use_nodes:
            continue
        low = mname.lower()
        if any(h in low for h in ignore_hints):
            continue
        nt = mat.node_tree
        bsdfs = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"]
        if not bsdfs:
            continue
        bsdf = bsdfs[0]
        if bsdf.inputs["Emission Strength"].default_value > 0.25 or bsdf.inputs["Emission Strength"].is_linked:
            continue

        max_obj_dim = max(d for _, d in users)
        bc_sock = bsdf.inputs["Base Color"]
        r_sock = bsdf.inputs["Roughness"]
        n_sock = bsdf.inputs["Normal"]
        has_ao = any(n.type == "AMBIENT_OCCLUSION" for n in nt.nodes)
        has_tex = any(n.type in ("TEX_IMAGE", "TEX_NOISE", "TEX_WAVE", "TEX_BRICK", "TEX_VORONOI") for n in nt.nodes)
        is_transmissive = bsdf.inputs["Transmission Weight"].default_value >= 0.75
        is_cutaway_glass = is_transmissive and any(k in low for k in ("front", "meniscus", "slice"))

        if not bc_sock.is_linked and not is_transmissive:
            r, g, b = bc_sock.default_value[:3]
            if max(r, g, b) > 0.82 and bsdf.inputs["Metallic"].default_value < 0.5:
                fails.append(
                    f"BLOWN_ALBEDO: Material '{mname}' has raw linear Base Color ({r:.2f},{g:.2f},{b:.2f}) > 0.82 — "
                    "non-metallic paint/white must be <= 0.78 linear (convert sRGB with hex_to_linear!)"
                )
            if max_obj_dim >= 0.8 and any(h in low for h in hero_hints):
                fails.append(f"FLAT_PLASTIC_COLOR: Hero surface '{mname}' (max_dim={max_obj_dim:.1f}m) has flat unlinked Base Color")
            if ("grass" in low or "lawn" in low) and g > 0.22:
                fails.append(f"NEON_GRASS_ALBEDO: '{mname}' linear G={g:.2f} > 0.22 (natural grass linear G is 0.06-0.16)")

        is_hero = max_obj_dim >= 0.8 and any(h in low for h in hero_hints)
        if is_hero and not is_cutaway_glass:
            if not n_sock.is_linked:
                fails.append(f"MISSING_SURFACE_RELIEF: Hero material '{mname}' has NO Bump/Normal map")
            if not r_sock.is_linked and not is_transmissive and not any(h in low for h in ("car", "truck")):
                warns.append(f"FLAT_ROUGHNESS: Hero material '{mname}' uses constant Roughness={r_sock.default_value:.2f}")
            if not has_ao and not is_transmissive and not any(h in low for h in water_hints):
                warns.append(f"MISSING_AO_GROUNDING: Hero material '{mname}' lacks Ambient Occlusion cavity darkening")

        if any(h in low for h in water_hints) and not is_cutaway_glass:
            if not n_sock.is_linked:
                fails.append(f"FLAT_MIRROR_WATER: Water material '{mname}' has no ripple Bump/Normal map")
            if bsdf.inputs["Roughness"].default_value > 0.16 and not r_sock.is_linked:
                warns.append(f"CHALKY_WATER: Water '{mname}' Roughness={bsdf.inputs['Roughness'].default_value:.2f} > 0.16")

        if any(h in low for h in ("car", "truck")) and any(h in low for h in ("red", "crimson", "paint", "body")):
            if bsdf.inputs["Coat Weight"].default_value < 0.4:
                warns.append(f"MATTE_CAR_PAINT: '{mname}' Coat Weight={bsdf.inputs['Coat Weight'].default_value:.2f} < 0.4")

        audited_mats.append({
            "name": mname, "max_obj_dim": round(max_obj_dim, 2),
            "color_linked": bc_sock.is_linked, "rough_linked": r_sock.is_linked,
            "normal_linked": n_sock.is_linked, "has_ao": has_ao, "has_tex": has_tex,
        })

    report = {
        "mode": "blender_scene", "blend": blend_path,
        "status": "PASS" if not fails else "FAIL",
        "fail_count": len(fails), "warn_count": len(warns),
        "fails": fails, "warns": warns, "info": info, "audited_materials": audited_mats,
    }
    if out_path:
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    print(f"LOOK AUDIT (SCENE) | STATUS={report['status']} | FAILS={len(fails)} | WARNS={len(warns)}")
    for item in fails:
        print(f"  [FAIL] {item}")
    for item in warns[:12]:
        print(f"  [WARN] {item}")
    if len(warns) > 12:
        print(f"  ... and {len(warns) - 12} more warnings (see JSON)")
    sys.exit(0 if not fails else 1)


# ===========================================================================
# MODE 2: BIOME-AWARE IMAGE / VIDEO COLOR & CONTRAST PROBE
# ===========================================================================
def _extract_frames(paths):
    out = []
    for p in paths:
        if p.lower().endswith((".mp4", ".mov", ".mkv", ".webm")):
            d = tempfile.mkdtemp(prefix="look_audit_")
            dur = float(
                subprocess.run(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                    capture_output=True, text=True, check=True,
                ).stdout.strip()
            )
            for k in range(10):
                f = os.path.join(d, f"f{k:02d}.png")
                subprocess.run(
                    ["ffmpeg", "-v", "error", "-y", "-ss", f"{dur * (k + 0.5) / 10:.3f}", "-i", p, "-frames:v", "1", "-vf", "scale=360:-1", f],
                    check=False,
                )
                if os.path.exists(f):
                    out.append(f)
        else:
            out.append(p)
    return out


def _analyze_images(paths):
    import numpy as np
    from PIL import Image

    arrs = []
    for f in paths:
        im = Image.open(f).convert("RGB")
        im.thumbnail((480, 480))
        arrs.append(np.asarray(im, dtype=float).reshape(-1, 3) / 255.0)
    A = np.concatenate(arrs, axis=0)
    mx = A.max(axis=-1)
    mn = A.min(axis=-1)
    sat = np.where(mx > 1e-6, (mx - mn) / np.maximum(mx, 1e-6), 0.0)
    lum = A @ np.array([0.299, 0.587, 0.114])

    p10 = np.percentile(lum, 10)
    p90 = np.percentile(lum, 90)
    dark_rgb = A[lum <= p10].mean(axis=0)
    light_rgb = A[lum >= p90].mean(axis=0)
    dh, ds, dv = colorsys.rgb_to_hsv(*dark_rgb)
    lh, ls, lv = colorsys.rgb_to_hsv(*light_rgb)

    bands = [(0.0, 0.3), (0.3, 0.5), (0.5, 0.7), (0.7, 0.85), (0.85, 1.01)]
    sat_curve = []
    for lo, hi in bands:
        m = (mx >= lo) & (mx < hi) & (sat > 0.15)
        sat_curve.append(round(float(sat[m].mean()), 3) if m.sum() > 40 else None)

    return {
        "frames": len(paths),
        "brightness_255": round(float(lum.mean() * 255.0), 1),
        "colourfulness": round(float((sat * mx).mean() * 100.0), 2),
        "shadow_hue": round(dh * 360.0, 1),
        "shadow_sat": round(ds, 3),
        "shadow_val": round(dv, 3),
        "highlight_hue": round(lh * 360.0, 1),
        "highlight_sat": round(ls, 3),
        "highlight_val": round(lv, 3),
        "contrast_ratio": round(lv / max(dv, 0.01), 2),
        "clipped_white_pct": round(float((mx > 0.985).mean() * 100.0), 2),
        "sat_by_brightness": sat_curve,
    }


def run_image_audit(img_paths, ref_paths, profile_name, out_path):
    cfg = BIOME_PROFILES[profile_name]
    ours = _analyze_images(_extract_frames(img_paths))
    ref = _analyze_images(_extract_frames(ref_paths)) if ref_paths else None

    fails = []
    warns = []

    if ours["shadow_val"] > cfg["shadow_val_max"]:
        fails.append(f"LIFTED_SHADOWS [{profile_name}]: shadow_val={ours['shadow_val']:.2f} > {cfg['shadow_val_max']:.2f} (check Light Path split & AO)")
    if ours["shadow_sat"] < cfg["shadow_sat_min"]:
        # In high-key desert, low shadow saturation = milky grey fog (hard FAIL!); in others warn if slight, fail if dead grey
        if profile_name == "high_key_desert" or ours["shadow_sat"] < 0.15:
            fails.append(f"MILKY_GREY_SHADOWS [{profile_name}]: shadow_sat={ours['shadow_sat']:.2f} < {cfg['shadow_sat_min']:.2f} (rich scenes need chromatic shadows!)")
        else:
            warns.append(f"LOW_SHADOW_CHROMA [{profile_name}]: shadow_sat={ours['shadow_sat']:.2f} < {cfg['shadow_sat_min']:.2f}")
    if ours["contrast_ratio"] < cfg["contrast_min"]:
        fails.append(f"FLAT_DYNAMIC_RANGE [{profile_name}]: contrast={ours['contrast_ratio']:.2f}:1 < {cfg['contrast_min']:.1f}:1")
    if ours["brightness_255"] > cfg["bright_max"]:
        fails.append(f"OVEREXPOSED [{profile_name}]: brightness={ours['brightness_255']:.1f}/255 > {cfg['bright_max']}")
    elif ours["brightness_255"] < cfg["bright_min"]:
        fails.append(f"UNDEREXPOSED [{profile_name}]: brightness={ours['brightness_255']:.1f}/255 < {cfg['bright_min']}")
    if ours["colourfulness"] < cfg["colourfulness_min"]:
        warns.append(f"LOW_COLOURFULNESS [{profile_name}]: {ours['colourfulness']:.1f} < {cfg['colourfulness_min']:.1f}")
    if ours["clipped_white_pct"] > cfg["clipped_white_max"]:
        warns.append(f"CLIPPED_HIGHLIGHTS: {ours['clipped_white_pct']:.1f}% > {cfg['clipped_white_max']}%")

    # Universal Chromatic-Shadow Curve Law across all 3 viral refs
    s0, s_hi = ours["sat_by_brightness"][0], ours["sat_by_brightness"][-1]
    if s0 is not None and s0 < cfg["dark_band_sat_min"]:
        warns.append(f"WEAK_DARK_CHROMA: dark-band sat={s0:.2f} < {cfg['dark_band_sat_min']:.2f} (viral refs sit at 0.70-0.77)")
    if s0 is not None and s_hi is not None and s0 < s_hi - 0.05:
        warns.append(f"INVERTED_SAT_CURVE: darks ({s0:.2f}) less saturated than highlights ({s_hi:.2f})")

    if ref:
        if abs(ours["brightness_255"] - ref["brightness_255"]) > 24:
            fails.append(f"REF_BRIGHTNESS_DRIFT: ours={ours['brightness_255']:.1f} vs ref={ref['brightness_255']:.1f}")
        if ours["shadow_val"] > ref["shadow_val"] + 0.12:
            fails.append(f"REF_SHADOW_LIFT: shadow_val {ours['shadow_val']:.2f} vs ref {ref['shadow_val']:.2f}")

    report = {
        "mode": "image_color_probe", "profile": profile_name,
        "status": "PASS" if not fails else "FAIL",
        "ours": ours, "reference": ref, "fails": fails, "warns": warns,
    }
    if out_path:
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    print(
        f"LOOK AUDIT [{profile_name}] | STATUS={report['status']} | bright={ours['brightness_255']}/255 | "
        f"shadow_val={ours['shadow_val']:.2f} (sat={ours['shadow_sat']:.2f}) | "
        f"contrast={ours['contrast_ratio']:.1f}:1 | colourfulness={ours['colourfulness']:.1f}"
    )
    if ref:
        print(
            f"  REF BASELINE     | bright={ref['brightness_255']}/255 | "
            f"shadow_val={ref['shadow_val']:.2f} (sat={ref['shadow_sat']:.2f}) | "
            f"contrast={ref['contrast_ratio']:.1f}:1 | colourfulness={ref['colourfulness']:.1f}"
        )
    for item in fails:
        print(f"  [FAIL] {item}")
    for item in warns:
        print(f"  [WARN] {item}")
    sys.exit(0 if not fails else 1)


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("--blend", default="")
    ap.add_argument("--img", nargs="*", default=[])
    ap.add_argument("--ref", nargs="*", default=[])
    ap.add_argument("--profile", default="temperate", choices=list(BIOME_PROFILES.keys()))
    ap.add_argument("--out", default="")
    args = ap.parse_args(argv)

    if args.blend:
        run_blender_audit(args.blend, args.out)
    elif args.img:
        run_image_audit(args.img, args.ref, args.profile, args.out)
    else:
        ap.print_help()
        sys.exit(2)


if __name__ == "__main__":
    main()
