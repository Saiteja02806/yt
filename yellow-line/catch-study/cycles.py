"""Render matching portrait samples with Cycles on the available local device."""

import os
from pathlib import Path
import sys

import bpy


folder=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.render.engine="CYCLES"
preferences=bpy.context.preferences.addons["cycles"].preferences
preferences.compute_device_type="OPTIX"
preferences.refresh_devices()
optix=[d for d in preferences.devices if d.type=="OPTIX"]
scene.cycles.device="GPU" if optix else "CPU"
for device in preferences.devices:
    device.use=device in optix
print("CYCLES DEVICE",[(d.name,d.type) for d in optix] or "CPU",flush=True)
scene.cycles.use_denoising=True
scene.cycles.denoiser="OPTIX" if optix else "OPENIMAGEDENOISE"
scene.cycles.denoising_input_passes="RGB_ALBEDO_NORMAL"
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.085
scene.cycles.adaptive_min_samples=6
scene.render.use_persistent_data=True
scene.render.image_settings.compression=16
mode=sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "probe"
if mode=="full":
    target=folder/"cycles"
    target.mkdir(exist_ok=True)
    scene.render.filepath=str(target/"frame-")
    scene.cycles.samples=20
    bpy.ops.render.render(animation=True)
    assert len(list(target.glob("frame-*.png")))==120
else:
    target=folder/"review"
    target.mkdir(exist_ok=True)
    scene.cycles.samples=18
    for frame in (8,23,33,39,49,65,81,101,115):
        scene.frame_set(frame)
        scene.render.filepath=str(target/f"cycles-{frame:03}.png")
        bpy.ops.render.render(write_still=True)
