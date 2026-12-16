"""Standalone Universal True-Ricks Cast Sheet, 360° Turnaround & Animation Rig Verifier.

Zero external repo dependencies — runs cleanly inside Blender 4.2 for ANY episode cast!
Outputs (all raw renders on D:\\, optional compact labeled boards copied to --cmp):
  1. lineup.png           - 1600x900 full cast lineup with auto-projected bottom labels
  2. turnaround_360.png   - 1600x1200 mandatory 360° turnaround (0° / 42° / 90° / 180°) across up to 6 key roles
  3. rig_anim_check.png   - 3-frame strip (F1 / F12 / F24) proving live RicksActor walk + wave + prop + expression swap!

Usage:
  & "C:\\tools\\blender-4.2.3-windows-x64\\blender.exe" -b --factory-startup --python-exit-code 1 `
      --python .agents\\skills\\ricks-character-generator\\scripts\\render_cast_sheets.py -- `
      --preset ep14 --tex D:\\ep14_ricks_cast\\textures_v2 --out D:\\ep14_ricks_cast\\renders_v2 `
      --cmp c:\\Users\\chund\\OneDrive\\Desktop\\yt\\episode-14-prison-stay\\cmp
"""
from __future__ import annotations
import argparse
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import ricks_builder as RB  # noqa: E402

PRESET_JSON = HERE.parent / "resources" / "ep14_cast_preset.json"


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--preset", default="ep14")
    ap.add_argument("--spec", default="")
    ap.add_argument("--tex", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--cmp", default="")
    ap.add_argument("--samples", type=int, default=20)
    return ap.parse_args(argv)


def _reset_scene(w: int, h: int, samples: int = 20):
    RB.clear_cache()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = samples
    sc.eevee.use_shadows = True
    if hasattr(sc.eevee, "shadow_pool_size"):
        sc.eevee.shadow_pool_size = "1024"
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.use_motion_blur = False
    RB.configure_ricks_color_management(sc, exposure=-0.15)

    # Dual-tone warm indoor / subtle cool ambient world
    wd = bpy.data.worlds.new("RicksWorld")
    sc.world = wd
    wd.use_nodes = True
    nt = wd.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.24, 0.21, 0.19, 1.0)
    bg.inputs["Strength"].default_value = 0.45
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs[0], out.inputs[0])
    return sc


def _aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def _cam(loc, target, lens=34.0):
    cd = bpy.data.cameras.new("Cam")
    cd.lens = lens
    co = bpy.data.objects.new("Cam", cd)
    bpy.context.scene.collection.objects.link(co)
    co.location = Vector(loc)
    _aim(co, target)
    bpy.context.scene.camera = co
    return co


def _light(ltype, loc, energy, color, target=None, size=2.4, spot_deg=68.0, blend=0.65):
    ld = bpy.data.lights.new(f"L_{ltype}", type=ltype)
    ld.energy = energy
    ld.color = color
    if ltype == "AREA":
        ld.size = size
    elif ltype == "SPOT":
        ld.spot_size = math.radians(spot_deg)
        ld.spot_blend = blend
        ld.shadow_soft_size = 0.35
    lo = bpy.data.objects.new(f"L_{ltype}", ld)
    bpy.context.scene.collection.objects.link(lo)
    lo.location = Vector(loc)
    if target is not None:
        _aim(lo, target)
    return lo


def _wood_wall_mat(name="RicksWoodWall", col1=(0.28, 0.125, 0.042), col2=(0.22, 0.095, 0.030)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    bs = N["Principled BSDF"]; bs.inputs["Roughness"].default_value = 0.78
    if "Specular IOR Level" in bs.inputs:
        bs.inputs["Specular IOR Level"].default_value = 0.14
    geo = N.new("ShaderNodeNewGeometry")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
    L.new(geo.outputs["Position"], mp.inputs["Vector"])
    br = N.new("ShaderNodeTexBrick"); br.offset = 0.5
    br.inputs["Scale"].default_value = 1.0; br.inputs["Brick Width"].default_value = 1.8; br.inputs["Row Height"].default_value = 0.22
    br.inputs["Mortar Size"].default_value = 0.012; br.inputs["Mortar Smooth"].default_value = 0.15
    br.inputs["Color1"].default_value = (*col1, 1); br.inputs["Color2"].default_value = (*col2, 1)
    br.inputs["Mortar"].default_value = (0.04, 0.018, 0.008, 1)
    L.new(mp.outputs["Vector"], br.inputs["Vector"])
    L.new(br.outputs["Color"], bs.inputs["Base Color"])
    bmp = N.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.22; bmp.inputs["Distance"].default_value = 0.008
    L.new(br.outputs["Fac"], bmp.inputs["Height"]); L.new(bmp.outputs["Normal"], bs.inputs["Normal"])
    return m


def _flat_mat(name, col, rough=0.84):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*col, 1)
    bs.inputs["Roughness"].default_value = rough
    return m


def _box(loc, size, mat, name="Box"):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    return o


def _build_stage(w_span=10.5):
    fl_m = _flat_mat("StageFloor", (0.19, 0.13, 0.085), rough=0.88)
    wl_m = _wood_wall_mat("StageWall")
    tr_m = _flat_mat("StageTrim", (0.10, 0.048, 0.020), rough=0.72)
    _box((0.0, -0.2, -0.05), (w_span, 5.2, 0.10), fl_m, "StageFloor")
    _box((0.0, 1.55, 2.0), (w_span, 0.14, 4.4), wl_m, "StageWall")
    _box((0.0, 1.46, 0.96), (w_span, 0.08, 0.08), tr_m, "StageTrim")


def _setup_lights(target=(0.0, 0.0, 0.96), wide=True):
    _light("SPOT", (-2.6 if wide else -1.5, -2.8, 3.0), 1600.0 if wide else 840.0, (1.0, 0.86, 0.68), target=target)
    f = _light("AREA", (2.4 if wide else 1.5, -2.2, 1.8), 135.0 if wide else 80.0, (0.64, 0.78, 1.0), target=target, size=2.8)
    f.data.use_shadow = False
    _light("AREA", (0.0, -0.4, 3.0), 85.0 if wide else 52.0, (1.0, 0.92, 0.80), target=(target[0], target[1], 0.0), size=2.8)


def render_lineup(roles: dict, tex_dir: Path, out_dir: Path, samples: int):
    """Render full cast lineup automatically spaced for any role count + return normalized label X coords."""
    sc = _reset_scene(1600, 900, samples)
    _build_stage(w_span=11.0)
    names = list(roles.keys())
    n = len(names)
    step = min(0.64, 5.4 / max(1, n - 1)) if n > 1 else 0.0
    x0 = -0.5 * step * (n - 1)

    default_poses = {
        "prisoner":  ("scheme",     dict(armL="hips", armR="hold",      legs="wide",  propR="gold_bar")),
        "judge":     ("confused",   dict(armL="hips", armR="up",        legs="stand", propR="gavel")),
        "guard_a":   ("smug",       dict(armL="hips", armR="hold",      legs="wide",  propR="mug")),
        "guard_b":   ("scheme",     dict(armL="hips", armR="point_fwd", legs="step",  propR="flashlight")),
        "manager":   ("sweat",      dict(armL="up",   armR="up",        legs="stand", lean=-3)),
        "detective": ("inspect",    dict(armL="hold", armR="show",      legs="step",  propL="clipboard", propR="magnifier")),
        "police_a":  ("stern",      dict(armL="hips", armR="show",      legs="wide",  propR="baton")),
        "spectator": ("laugh",      dict(armL="belly", armR="hips",     legs="stand", lean=-3)),
    }
    xs = []
    for i, role in enumerate(names):
        x = x0 + i * step
        xs.append(x)
        rot = max(-12.0, min(12.0, -x * 4.5))
        rspec = roles[role]
        default_face = next(iter(rspec.get("faces", {"calm": {}}).keys()))
        fc, kw = default_poses.get(role, (default_face, dict(armL="hips", armR="down")))
        if fc not in rspec.get("faces", {}):
            fc = default_face
        RB.build_ricks_actor(role, rspec, tex_dir, face=fc, pos=(x, 0.0, 0.0), rot=rot, **kw)

    # Showcase hero props cleanly resting on top of the floor along foreground
    props_fg = [
        ("loot_sack", -2.15, 0.00, (0, 0, math.radians(15))),
        ("mop",       -1.40, 0.11, (math.radians(88), 0, math.radians(72))),
        ("wrench",    -0.80, 0.03, (math.radians(90), 0, math.radians(25))),
        ("gold_bar",  -0.30, 0.00, (0, 0, math.radians(18))),
        ("lantern",    0.28, 0.00, (0, 0, 0)),
        ("handcuffs",  0.86, 0.02, (math.radians(88), 0, math.radians(-10))),
        ("shovel",     1.58, 0.05, (math.radians(88), 0, math.radians(-78))),
    ]
    for kind, px, pz, prot in props_fg:
        RB.make_ricks_prop(kind, loc=(px, -0.72, pz), rot=prot, scale=0.82)

    cam_y = -(max(5.2, n * 0.66))
    lens = 34.0
    _setup_lights(target=(0.0, 0.0, 0.96), wide=True)
    _cam((0.0, cam_y, 1.15), (0.0, 0.0, 0.96), lens=lens)

    out_p = out_dir / "lineup_raw.png"
    sc.render.filepath = str(out_p)
    bpy.ops.render.render(write_still=True)

    # Exact camera-projected X fractions for dead-center bottom labels!
    half_w = abs(cam_y) * (18.0 / lens)
    rx_list = [(role, 0.5 + x / (2.0 * half_w)) for role, x in zip(names, xs)]
    print("WROTE", out_p, flush=True)
    return out_p, rx_list


def render_turnaround_360(roles: dict, tex_dir: Path, out_dir: Path, samples: int):
    """Mandatory 360° turnaround (0° / 42° / 90° / 180°) across 4 key diverse silhouettes to verify zero gaps/vanishing belts!"""
    pick = [r for r in ("prisoner", "judge", "guard_b", "spectator") if r in roles]
    if len(pick) < 4:
        pick = list(roles.keys())[:4]

    angles = [0, 42, 90, 180]
    xs = [-1.44, -0.48, 0.48, 1.44]
    outs = []
    for batch_idx, pair in enumerate((pick[:2], pick[2:4])):
        if not pair:
            continue
        sc = _reset_scene(1600, 900, samples)
        _build_stage(w_span=8.0)
        shelf_m = _wood_wall_mat("TurnShelf", (0.24, 0.11, 0.036), (0.19, 0.085, 0.026))
        _box((0.0, 0.30, 0.54), (5.6, 0.65, 1.08), shelf_m, "TurnShelf")
        for row_idx, role in enumerate(pair):
            z = 1.08 if row_idx == 0 else 0.0
            y = 0.25 if row_idx == 0 else -0.25
            rspec = roles[role]
            fc = next(iter(rspec.get("faces", {"calm": {}}).keys()))
            for x, ang in zip(xs, angles):
                kw = dict(armL="hips", armR="up", propR="gavel") if role == "judge" else dict(armL="hips", armR="down")
                RB.build_ricks_actor(role, rspec, tex_dir, face=fc, pos=(x, y, z), rot=ang, name=f"{role}_{ang}", **kw)
        _setup_lights(target=(0.0, 0.0, 1.48), wide=True)
        _cam((0.0, -4.65, 1.56), (0.0, 0.0, 1.48), lens=35.0)
        p = out_dir / f"turn360_{batch_idx + 1}.png"
        sc.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        outs.append(p)
        print("WROTE", p, flush=True)
    return outs


def render_rig_anim_check(roles: dict, tex_dir: Path, out_dir: Path, samples: int):
    """Render 3 keyframed frames (F1, F12, F24) of a live RicksActor walking + waving + prop-holding + blinking/swapping faces!"""
    sc = _reset_scene(540, 720, samples)
    _build_stage(w_span=5.0)
    role = "prisoner" if "prisoner" in roles else next(iter(roles.keys()))
    rspec = roles[role]
    actor = RB.build_ricks_actor(role, rspec, tex_dir, face="innocent", pos=(-0.18, 0.0, 0.0), rot=18,
                                 armL="hips", armR="hold", propR="gold_bar")
    # Keyframe live walk + wave + face swap + blink!
    actor.walk_cycle(1, 28, stride_frames=16, step_len=0.18)
    actor.set_pose(armL="hips", armR="hold", lean=0, head_tilt=0, head_turn=-5, frame=1)
    actor.set_face("innocent", frame=1)
    actor.set_pose(armL="wave", armR="up", lean=-5, head_tilt=-6, head_turn=8, frame=12)
    actor.set_face("scheme", frame=12)
    actor.set_pose(armL="belly", armR="show", lean=4, head_tilt=5, head_turn=-10, frame=24)
    actor.set_face("happy", frame=24)

    _setup_lights(target=(0.0, 0.0, 0.90), wide=False)
    _cam((0.0, -2.55, 0.98), (0.0, 0.0, 0.88), lens=34.0)

    outs = []
    for f in (1, 12, 24):
        sc.frame_set(f)
        p = out_dir / f"rig_f{f:02d}.png"
        sc.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        outs.append(p)
        print("WROTE", p, flush=True)
    return outs


def main():
    args = _parse_args()
    spec_path = Path(args.spec) if args.spec else PRESET_JSON
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    roles = spec.get("roles", spec)
    tex_dir = Path(args.tex)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    line_p, rx_list = render_lineup(roles, tex_dir, out_dir, args.samples)
    turn_ps = render_turnaround_360(roles, tex_dir, out_dir, args.samples)
    rig_ps = render_rig_anim_check(roles, tex_dir, out_dir, args.samples)

    # Write manifest for post-labeling via system Python (Blender's bundled Python may not have PIL)
    manifest = {
        "lineup_raw": str(line_p),
        "labels": rx_list,
        "turnarounds": [str(p) for p in turn_ps],
        "rig_frames": [str(p) for p in rig_ps],
        "cmp_dir": args.cmp,
    }
    (out_dir / "sheets_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("ALL SKILL VERIFICATION RENDERS DONE!", flush=True)


if __name__ == "__main__":
    main()
