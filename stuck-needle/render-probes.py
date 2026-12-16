"""Render small review frames before committing to the film export."""
from pathlib import Path
import sys
import bpy
s=bpy.context.scene
root=Path(__file__).resolve().parent
is_cycles="--cycles" in sys.argv
if is_cycles:
    s.render.engine="CYCLES"
    p=bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type="OPTIX"
    p.get_devices()
    for item in p.devices:
        item.use=item.type=="OPTIX"
    s.cycles.device="GPU" if any(i.use for i in p.devices) else "CPU"
    s.cycles.samples=10
    s.cycles.adaptive_threshold=.075
    s.cycles.use_denoising=True
else:
    s.render.engine="BLENDER_EEVEE_NEXT"
    s.eevee.taa_render_samples=16

s.render.resolution_percentage=55
s.render.use_persistent_data=True
d=root/("review-cycles" if is_cycles else "check")
d.mkdir(exist_ok=True)
for f in ((132,217) if is_cycles else (79,94,132,187,235,300)):
    s.frame_set(f)
    s.render.filepath=str(d/f"{f:03d}.png")
    bpy.ops.render.render(write_still=True)
