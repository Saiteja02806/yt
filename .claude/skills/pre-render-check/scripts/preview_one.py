# Blender side of the fast preview: render one built shot at half size, 4 EEVEE samples, every frame (RTX), JPEG.
#   blender -b <shot.blend> -P preview_one.py -- <out_dir>
import bpy, sys, os
out = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
sc.render.resolution_percentage = 50
try:
    sc.eevee.taa_render_samples = 4
    sc.eevee.use_raytracing = False          # reflections off: the preview is for staging, timing, framing, motion
except Exception:
    pass
sc.render.use_motion_blur = False
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 80
sc.render.filepath = os.path.join(out, "f_")
sc.render.use_overwrite = True
bpy.ops.render.render(animation=True)
print("PREVIEW_DONE", out, flush=True)
