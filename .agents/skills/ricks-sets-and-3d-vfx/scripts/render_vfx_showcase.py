"""Live 4-Scene Verification Showcase combining ricks-sets-and-3d-vfx + ricks-character-generator.

Renders 4 signature 9:16 (540x960) Rick's scenes directly mirroring rick.mp4, rick (2).mp4 & rick 3.mp4:
  1. vfx_01_modeA_tunnel.png   - Mode A: Tactile cave sandstone w/ gold veins, stenciled crate, pebbles, lantern, glint gold stack, dust haze & spark burst
  2. vfx_02_modeB_sunbeam.png  - Mode B: Outlined mint cinderblock office, red wall clock, desk, angled golden sunbeam wedge, seated character w/ shoes
  3. vfx_03_modeB_sconce.png   - Mode B: Night cobalt corridor, warm wall sconce pool, outlined electrical panel, foreground glowing red hazard button + impact burst + DoF
  4. vfx_04_modeA_rage.png     - Mode A: Sunset terracotta canyon, pebbles, neon thermal heat-glow bars & purple-faced comic rage steam puffs!
"""
from __future__ import annotations
import argparse
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHAR_SKILL = HERE.parents[1] / "ricks-character-generator"
for p in (HERE, CHAR_SKILL / "scripts"):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import ricks_builder as RB  # noqa: E402
import ricks_materials_sets as RMS  # noqa: E402
import ricks_vfx_lighting as RVL  # noqa: E402


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--tex", required=True, help="Path to painted character textures on D:\\")
    ap.add_argument("--out", required=True, help="Output directory on D:\\")
    ap.add_argument("--samples", type=int, default=24)
    return ap.parse_args(argv)


def _begin(samples=24, w=540, h=960, exposure=-0.15):
    RB.clear_cache(); RMS.clear_cache()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = samples
    sc.eevee.use_shadows = True
    if hasattr(sc.eevee, "shadow_pool_size"):
        sc.eevee.shadow_pool_size = "1024"
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGB"
    sc.render.use_motion_blur = False
    RB.configure_ricks_color_management(sc, exposure=exposure)
    RVL.setup_ricks_compositor(sc, fog_threshold=1.0, fog_size=7, streak_threshold=9.5, enable_streaks=True)
    return sc


def _cam(loc, target, lens=32.0):
    cd = bpy.data.cameras.new("Cam"); cd.lens = lens
    co = bpy.data.objects.new("Cam", cd); bpy.context.scene.collection.objects.link(co)
    co.location = Vector(loc)
    co.rotation_euler = (Vector(target) - co.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = co
    return co


def render_01_modeA_tunnel(roles, tex_dir: Path, out_dir: Path, samples: int):
    sc = _begin(samples, exposure=-0.12)
    RVL.setup_mood_lighting("tunnel_lantern", target=(0.0, 0.0, 0.95))

    rock_m = RMS.mat_sandstone_rock("CaveRock", crack_gold=True)
    floor_m = RMS.mat_dirt_floor("CaveFloor")
    wood_m = RMS.mat_warm_wood("CaveTimber", (0.38, 0.21, 0.08), (0.28, 0.14, 0.05))

    # Cave walls & floor (Mode A: tactile semi-realistic 3D diorama, NO outlines on terrain!)
    RMS.make_box("Floor", (0, 0.2, -0.05), (5.0, 5.0, 0.10), floor_m, bevel=0.0)
    RMS.make_box("BackWall", (0, 1.45, 1.5), (5.0, 0.35, 4.0), rock_m, bevel=0.0)
    RMS.make_box("LeftWall", (-1.55, 0.2, 1.5), (0.35, 4.5, 4.0), rock_m, bevel=0.0)
    RMS.make_box("TimberPost", (-0.72, 1.15, 1.45), (0.18, 0.18, 3.2), wood_m, bevel=0.015)

    # Tactile diorama props: stenciled crate, pebbles, glowing glint-gold stack, hanging lantern
    RMS.make_stenciled_crate("Crate1", (-0.65, -0.35, 0.0), size=(0.68, 0.50, 0.56), label="CANDLES\n40 LBS", rot_z=12)
    RMS.scatter_3d_pebbles("CavePebbles", (0.2, -0.2, 0.0), (2.4, 2.2), count=75, radius_range=(0.025, 0.085), seed=19)
    RMS.make_beveled_gold_stack("GoldPile", (0.58, -0.28, 0.0), rows=3, cols=3, rot_z=-18)
    RVL.make_hanging_lantern("MineLantern", (-0.48, 0.72, 1.82), scale=1.05, light_energy=72.0)

    # 3D VFX: Tunnel dust haze + golden motes + glowing spark burst near gold!
    RVL.make_tunnel_dust_haze("CaveDust", (0.0, 0.55, 1.15), box_size=(3.2, 1.6, 2.4), opacity=0.10, mote_count=28)
    RVL.make_spark_burst("FuseSparks", (0.52, -0.68, 0.12), count=18, radius=0.34, seed=14)

    # Outlined Rick's hero character contrasting crisply against tactile 3D diorama!
    RB.build_ricks_actor("prisoner", roles["prisoner"], tex_dir, face="scheme",
                         pos=(-0.06, 0.12, 0.0), rot=8, armL="hips", armR="hold", propR="lantern")

    _cam((0.0, -2.35, 1.02), (0.0, 0.15, 0.96), lens=30.0)
    p = out_dir / "vfx_01_modeA_tunnel.png"
    sc.render.filepath = str(p); bpy.ops.render.render(write_still=True)
    print("WROTE", p, flush=True)


def render_02_modeB_sunbeam(roles, tex_dir: Path, out_dir: Path, samples: int):
    sc = _begin(samples, exposure=-0.10)
    RVL.setup_mood_lighting("office_sunbeam", target=(0.0, 0.0, 1.05))

    wall_m = RMS.mat_graphic_cinderblock("MintWall", (0.26, 0.58, 0.36), (0.22, 0.51, 0.31), (0.08, 0.20, 0.11))
    flr_m = RMS.mat_graphic_tile_floor("BlueTile", (0.24, 0.44, 0.68), (0.20, 0.38, 0.60))
    desk_m = RMS.mat_graphic_flat("DeskTop", (0.72, 0.76, 0.80), rough=0.55)
    box_m = RMS.mat_graphic_flat("OrangeBox", (0.86, 0.34, 0.10), rough=0.55)

    # Mode B room + outlined furniture & wall clock (exact rick3/f_005!)
    RMS.make_box("OfficeFloor", (0, 0.0, -0.05), (5.0, 5.0, 0.10), flr_m, bevel=0.0)
    RMS.make_box("BackWall", (0, 1.25, 1.5), (5.0, 0.15, 4.0), wall_m, bevel=0.0)
    RMS.make_box("LeftWall", (-1.15, 0.0, 1.5), (0.15, 4.5, 4.0), wall_m, bevel=0.0)
    RMS.make_box("Desk", (0.0, -0.42, 0.34), (1.35, 0.72, 0.68), desk_m, rot=(0, 0, math.radians(-8)), bevel=0.012, outline=0.014)
    RMS.make_box("OrangeCase", (-0.42, -0.18, 0.74), (0.38, 0.24, 0.12), box_m, rot=(0, 0, math.radians(-8)), bevel=0.008, outline=0.010)
    RMS.make_wall_clock("OfficeClock", (0.04, 1.15, 1.86), radius=0.22, hour=9, minute=5, outline=0.012)

    # Signature Rick's Video 3 angled golden sunbeam wedge slicing upper-right -> lower-left across the tiled wall!
    RVL.make_sunbeam_wedge("GoldenSunbeam", (0.0, 0.92, 1.24), length=3.4, width=0.76, rot_deg=(0, -18, 0), opacity=0.38)

    # Character relaxing behind desk with chunky cartoon shoes!
    RB.build_ricks_actor("spectator_c", roles["spectator_c"], tex_dir, face="normal",
                         pos=(0.04, 0.26, 0.16), rot=-6, armL="belly", armR="hold", propR="mug", shoes=True)

    _cam((0.0, -2.25, 1.38), (0.0, 0.20, 1.02), lens=30.0)
    p = out_dir / "vfx_02_modeB_sunbeam.png"
    sc.render.filepath = str(p); bpy.ops.render.render(write_still=True)
    print("WROTE", p, flush=True)


def render_03_modeB_sconce(roles, tex_dir: Path, out_dir: Path, samples: int):
    sc = _begin(samples, exposure=-0.10)
    RVL.setup_mood_lighting("night_cobalt_sconce", target=(0.0, 0.0, 1.05))

    wall_m = RMS.mat_graphic_flat("CobaltWall", (0.28, 0.38, 0.78), rough=0.72)
    flr_m = RMS.mat_graphic_flat("DarkHallFloor", (0.08, 0.12, 0.32), rough=0.50)
    desk_m = RMS.mat_graphic_flat("FrontDesk", (0.48, 0.28, 0.14), rough=0.65)

    RMS.make_box("HallFloor", (0, 0.0, -0.05), (5.0, 5.0, 0.10), flr_m, bevel=0.0)
    RMS.make_box("HallWall", (0, 1.10, 1.5), (5.0, 0.15, 4.0), wall_m, bevel=0.0)
    RMS.make_electrical_panel("ElecPanel", (0.44, 0.98, 1.16), size=(0.56, 0.08, 0.66), title="ELECTRICAL\nPANEL", outline=0.012)
    RVL.make_wall_sconce("HallSconce", (-0.12, 1.02, 1.88), energy=92.0, outline=0.010)

    # Shocked Bank Manager bathed in warm sconce pool against moody cobalt hallway!
    RB.build_ricks_actor("manager", roles["manager"], tex_dir, face="shock",
                         pos=(-0.22, 0.32, 0.0), rot=8, armL="up", armR="up", lean=-4)

    # Foreground glowing ruby-red emergency button + crisp comic impact lines cleanly below Manager's face + shallow DoF!
    RMS.make_box("ButtonTable", (0.0, -1.05, 0.38), (1.4, 0.55, 0.76), desk_m, bevel=0.01, outline=0.012)
    btn = RMS.make_hazard_button("AlarmBtn", (0.04, -1.05, 0.76), radius=0.13, outline=0.010)
    RVL.make_impact_burst_lines("ImpactLines", (0.04, -1.05, 0.84), count=7, r_in=0.15, r_out=0.22, thick=0.0055, arc_deg=(-160, -20))

    cam = _cam((0.0, -2.05, 1.28), (0.0, 0.15, 1.06), lens=30.0)
    RVL.enable_macro_dof(cam, Vector((0.04, -1.05, 0.82)), fstop=2.4)

    p = out_dir / "vfx_03_modeB_sconce.png"
    sc.render.filepath = str(p); bpy.ops.render.render(write_still=True)
    print("WROTE", p, flush=True)


def render_04_modeA_rage(roles, tex_dir: Path, out_dir: Path, samples: int):
    sc = _begin(samples, exposure=-0.15)
    RVL.setup_mood_lighting("sunset_canyon", target=(0.0, 0.0, 0.95))

    canyon_m = RMS.mat_terracotta_canyon("RedCanyon")
    flr_m = RMS.mat_dirt_floor("DesertDirt", (0.58, 0.24, 0.08), (0.38, 0.14, 0.05))
    tie_m = RMS.mat_warm_wood("RailTie", (0.28, 0.18, 0.12), (0.20, 0.12, 0.08), plank_rows=0.15)

    RMS.make_box("CanyonFloor", (0, 2.0, -0.05), (8.0, 12.0, 0.10), flr_m, bevel=0.0)
    # Sculpted jagged terracotta canyon cliff ledges rising on right side (exact rick2/f_008, clear of steam puffs!)
    for lv, (cx, cz, sx, sz) in enumerate(((1.95, 0.8, 1.6, 1.8), (2.25, 2.2, 2.0, 2.2), (2.55, 3.8, 2.4, 2.6))):
        RMS.make_box(f"CanyonCliff_{lv}", (cx, 2.4, cz), (sx, 10.5, sz), canyon_m,
                     rot=(0, math.radians(-12), math.radians(-5 + lv * 2)), bevel=0.14)
    RMS.scatter_3d_pebbles("TrackGravel", (-0.15, 0.4, 0.0), (1.8, 4.5), count=110, radius_range=(0.025, 0.075), seed=29)

    # Railway ties + glowing thermal heat-shift explainer rails (cool purple -> hot yellow!)
    heat_purple, _ = RVL.mat_thermal_heat_glow("RailHeatPurple", heat=0.0)
    heat_yellow, _ = RVL.mat_thermal_heat_glow("RailHeatYellow", heat=0.95)
    for k in range(8):
        RMS.make_box(f"Tie_{k}", (-0.20, -0.8 + k * 0.55, 0.03), (1.15, 0.14, 0.06), tie_m, bevel=0.006)
    RMS.make_box("RailL", (-0.54, 1.2, 0.095), (0.07, 5.5, 0.07), heat_purple, bevel=0.010)
    RMS.make_box("RailR", (0.14, 1.2, 0.095), (0.07, 5.5, 0.07), heat_yellow, bevel=0.010)

    # Furious purple-faced Bank Manager with twin 3D cartoon steam puffs shooting from both ears!
    boss = RB.build_ricks_actor("manager", roles["manager"], tex_dir, face="angry",
                                pos=(0.14, 0.12, 0.04), rot=-16, armL="hips", armR="show", propR="cane", legs="step")
    RVL.add_comic_rage_steam(boss.head, head_w=0.45, tint_purple=True)

    _cam((-0.10, -2.30, 1.06), (0.08, 0.35, 0.96), lens=28.0)
    p = out_dir / "vfx_04_modeA_rage.png"
    sc.render.filepath = str(p); bpy.ops.render.render(write_still=True)
    print("WROTE", p, flush=True)


def main():
    args = _parse_args()
    preset = json.loads((CHAR_SKILL / "resources" / "ep14_cast_preset.json").read_text(encoding="utf-8"))
    roles = preset["roles"]
    tex_dir = Path(args.tex)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    render_01_modeA_tunnel(roles, tex_dir, out_dir, args.samples)
    render_02_modeB_sunbeam(roles, tex_dir, out_dir, args.samples)
    render_03_modeB_sconce(roles, tex_dir, out_dir, args.samples)
    render_04_modeA_rage(roles, tex_dir, out_dir, args.samples)
    print("ALL 4 RICKS SETS & 3D VFX SHOWCASE SCENES DONE!", flush=True)


if __name__ == "__main__":
    main()
