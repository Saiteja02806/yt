"""Build each set, save its .blend on D:, render one 9:16 check still (EEVEE on the RTX).
blender -b --factory-startup --python render_sets.py -- --out D:\\robots-work\\sets [--only street,power]"""
import sys, argparse, traceback
from pathlib import Path
import bpy

sys.path.insert(0, str(Path(__file__).parent))
import cast  # noqa: E402,F401
import ricks_builder as RB  # noqa: E402
import ricks_materials_sets as RMS  # noqa: E402
import ricks_vfx_lighting as RVL  # noqa: E402
import sets as S  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); ap.add_argument("--only", default="")
ap.add_argument("--scale", type=int, default=100)
A = ap.parse_args(argv)
OUT = Path(A.out); OUT.mkdir(parents=True, exist_ok=True)

names = A.only.split(",") if A.only else list(S.SETS)
for n in names:
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        RB.clear_cache(); RMS.clear_cache(); S._MC.clear()
        sc = bpy.context.scene
        sc.render.engine = "BLENDER_EEVEE_NEXT"
        sc.eevee.taa_render_samples = 32
        sc.eevee.use_shadows = True
        sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
        sc.render.resolution_percentage = A.scale
        RB.configure_ricks_color_management(exposure=-0.15)
        RVL.setup_ricks_compositor()
        S.SETS[n]()
        bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f"{n}.blend"))
        sc.render.filepath = str(OUT / f"{n}.png")
        bpy.ops.render.render(write_still=True)
        print("WROTE", n, flush=True)
    except Exception:
        traceback.print_exc()
        print("FAILED", n, flush=True)
