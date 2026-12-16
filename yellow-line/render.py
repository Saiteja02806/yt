"""Render representative probes or the complete PNG sequence in Blender."""

from pathlib import Path
import sys
import time

import bpy


here=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.render.use_sequencer=False
scene.render.image_settings.color_mode="RGB"
scene.render.use_persistent_data=True
mode=sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "probe"

if mode in ("probe","quick","contact"):
    clocks=(.4,2.82,5.35,6.76,8.25,10.83,12.33,14.17,15.83,17.79,18.60,19.045,
            19.58,20.55,21.7,23.5,25.42,28.75,30.62,32.3,34.55,35.72,38.4,39.65)
    if mode=="quick":
        clocks=(8.25,10.83,12.33,14.17,19.045,20.55,23.50,30.62,35.72,38.40,39.65)
    if mode=="contact":
        clocks=(19.045,23.50,30.62,38.40,39.65)
    folder=here/"review"
    folder.mkdir(exist_ok=True)
    scene.eevee.taa_render_samples=12
    scene.render.resolution_percentage=68
    scene.render.image_settings.file_format="JPEG"
    scene.render.image_settings.quality=90
    for second in clocks:
        scene.frame_set(1+round(second*24))
        scene.render.filepath=str(folder/f"probe-{scene.frame_current:04d}.jpg")
        bpy.ops.render.render(write_still=True)
else:
    start=time.monotonic()
    folder=here/"picture"
    folder.mkdir(exist_ok=True)
    scene.eevee.taa_render_samples=10
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.compression=11
    scene.render.filepath=str(folder/"frame-")
    if mode=="benchmark":
        scene.frame_start,scene.frame_end=452,471
    if mode=="first":
        scene.frame_end=438
    if mode=="second":
        scene.frame_start=439
    if mode=="ending":
        scene.frame_start=int(sys.argv[sys.argv.index("--")+2])
    bpy.ops.render.render(animation=True)
    if mode in ("full","second","ending"):
        assert len(list(folder.glob("frame-*.png")))==960
    print(f"Rendered {scene.frame_end-scene.frame_start+1} frames in {time.monotonic()-start:.1f} seconds.",flush=True)
