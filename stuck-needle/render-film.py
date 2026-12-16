"""Efficiently render the 24 fps portrait timeline from the verified saved project."""
from pathlib import Path
import os
import time
import bpy

folder=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples=24
scene.render.image_settings.compression=14
scene.render.use_sequencer=False
edition=folder/"picture"
edition.mkdir(exist_ok=True)
scene.render.filepath=str(edition/"frame-")
def still(f):
    scene.frame_set(f)
    scene.render.filepath=str(edition/f"frame-{f:04d}.png")
    bpy.ops.render.render(write_still=True)
time0=time.monotonic()
still(1)
scene.frame_start=67
scene.frame_end=345
scene.render.filepath=str(edition/"frame-")
bpy.ops.render.render(animation=True)
for first, stop, reuse in ((2,67,1),(346,361,345)):
    for f in range(first,stop):
        dst=edition/f"frame-{f:04d}.png"
        if not dst.exists():
            os.link(edition/f"frame-{reuse:04d}.png",dst)
assert {p.name for p in edition.glob("frame-*.png")}=={f"frame-{i:04d}.png" for i in range(1,361)}
print(f"All 360 frames available after {time.monotonic()-time0:.1f} seconds.",flush=True)
