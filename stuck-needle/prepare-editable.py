from pathlib import Path
import bpy
s=bpy.context.scene
s.render.engine="BLENDER_EEVEE_NEXT"
s.eevee.taa_render_samples=24
s.render.use_sequencer=False
s.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().parent/"the-stuck-needle.blend"))
print("Saved the source at the opening shot with the delivery render settings.",flush=True)
