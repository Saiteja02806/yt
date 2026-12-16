"""Render cast check sheets (EEVEE on the RTX): lineup, robot turnaround, robot faces.
blender -b --factory-startup --python render_cast.py -- --out D:\\robots-work\\cast_renders [--only lineup|turn|faces]"""
import math, sys, argparse
from pathlib import Path
import bpy

sys.path.insert(0, str(Path(__file__).parent))
import cast  # noqa: E402
import ricks_builder as RB  # noqa: E402
import ricks_vfx_lighting as RVL  # noqa: E402
import ricks_materials_sets as RMS  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); ap.add_argument("--only", default="")
A = ap.parse_args(argv)
OUT = Path(A.out); OUT.mkdir(parents=True, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    RB.clear_cache(); RMS.clear_cache()
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = 32
    sc.render.film_transparent = False
    RB.configure_ricks_color_management(exposure=-0.15)
    return sc


def stage(sc, w=1920, h=1080, floor_col=(0.24, 0.42, 0.64)):
    sc.render.resolution_x, sc.render.resolution_y = w, h
    RVL.set_ricks_sky((0.10, 0.16, 0.34), (0.52, 0.62, 0.80), strength=0.7)
    fl = RMS.make_box("floor", (0, 0, -0.05), (30, 30, 0.1), RMS.mat_graphic_tile_floor(col1=floor_col, col2=tuple(c * 0.9 for c in floor_col)))
    wall = RMS.make_box("wall", (0, 3.0, 2.5), (30, 0.1, 6), RMS.mat_graphic_flat("wallmat", (0.20, 0.32, 0.52)))
    RVL.setup_mood_lighting("indoor_warm", target=(0, 0, 0.9))
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.data.type == "SPOT":
            o.data.spot_size = math.radians(110); o.data.spot_blend = 1.0; o.data.energy *= 1.6
            o.location = (o.location.x, o.location.y - 3.0, o.location.z + 3.0)


def cam(loc, target, lens=35):
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.scene.collection.objects.link(c)
    c.data.lens = lens
    t = bpy.data.objects.new("camT", None); bpy.context.scene.collection.objects.link(t); t.location = target
    tc = c.constraints.new("TRACK_TO"); tc.target = t; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
    c.location = loc; bpy.context.scene.camera = c
    return c


def shot(name):
    sc = bpy.context.scene
    sc.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("WROTE", sc.render.filepath, flush=True)


def lineup():
    sc = reset(); stage(sc)
    order = [("h", "yuva", "calm"), ("r", "robot_street", "idle"), ("h", "amma", "calm"), ("r", "robot_home", "happy"),
             ("h", "office", "calm"), ("r", "robot_factory", "work"), ("h", "student", "happy"), ("h", "shopkeeper", "calm"),
             ("h", "crowd_a", "normal"), ("h", "crowd_b", "normal"), ("h", "crowd_c", "normal")]
    n = len(order); sp = 0.78
    for i, (k, role, face) in enumerate(order):
        x = (i - (n - 1) / 2) * sp
        kw = dict(face=face, pos=(x, 0, 0), rot=0, armL="hips", armR="hips" if i % 2 else "wave")
        cast.robot(role, **kw) if k == "r" else cast.human(role, **kw)
    cam((0, -11.2, 1.3), (0, 0, 0.80), lens=42)
    shot("lineup")


def turn():
    sc = reset(); stage(sc)
    roles = [("r", "robot_street", "idle"), ("r", "robot_home", "happy"), ("r", "robot_factory", "work"), ("h", "yuva", "calm")]
    angs = [0, 42, 90, 180]
    for j, (k, role, face) in enumerate(roles):
        for i, a in enumerate(angs):
            x = (i - 1.5) * 0.9 + (j - 1.5) * 3.9
            kw = dict(face=face, pos=(x, 0, 0), rot=a)
            cast.robot(role, **kw) if k == "r" else cast.human(role, **kw)
    cam((0, -17.5, 1.2), (0, 0, 0.82), lens=50)
    shot("turnaround")


def faces():
    ex = ["idle", "happy", "work", "scan", "blink", "off"]
    for v in ["robot_street", "robot_home", "robot_factory"]:
        sc = reset(); stage(sc, 1920, 640)
        for i, e in enumerate(ex):
            cast.robot(v, face=e, pos=((i - 2.5) * 0.62, 0, 0), rot=0, name=f"{v}_{e}")
        cam((0, -5.0, 1.15), (0, 0, 1.12), lens=40)
        shot(f"faces_{v}")


todo = [A.only] if A.only else ["lineup", "turn", "faces"]
for t in todo:
    {"lineup": lineup, "turn": turn, "faces": faces}[t]()
