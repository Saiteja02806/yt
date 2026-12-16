"""Republish the editable local scene with the exact mastered WAV embedded."""

import hashlib
from pathlib import Path

import bpy


here=Path(__file__).resolve().parent
master=here/"the-yellow-line-foley.wav"
scene=bpy.context.scene
strip=next(iter(scene.sequence_editor.sequences))
previous=strip.sound
strip.sound=bpy.data.sounds.load(str(master),check_existing=False)
if previous.users==0:
    bpy.data.sounds.remove(previous)
bpy.ops.file.pack_all()
assert hashlib.sha256(strip.sound.packed_file.data).digest()==hashlib.sha256(master.read_bytes()).digest()
assert strip.frame_final_end==961
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/"the-yellow-line.blend"))
