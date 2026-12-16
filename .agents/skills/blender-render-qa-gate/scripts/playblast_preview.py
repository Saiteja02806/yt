r"""MANDATORY GATE 2.5 — 20-Second Moving Motion Playblast Preview (Before ANY Cycles Render!).

Renders the ENTIRE animation sequence at 360x640 @ 24 fps using Blender's ultra-fast
BLENDER_WORKBENCH engine (~0.04-0.06s/frame -> ~20s for a 418-frame Short!), attaches the real
voiceover + SFX + burned captions via FFmpeg, and produces a watchable moving draft MP4 so we
inspect CAMERA MOMENTUM, WHIP-PANS, CHARACTER ACTING & HAND GRIP CONTACT IN MOTION before
spending 45+ minutes on Cycles OptiX!

Usage:
    & 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ^
      ".agents\skills\blender-render-qa-gate\scripts\playblast_preview.py" -- ^
      --blend D:\my-short\scene.blend --out D:\my-short\qa\playblast.mp4 ^
      --audio D:\my-short\audio\explainer_mix.wav --ass D:\my-short\audio\captions.ass
"""
import argparse
import os
import subprocess
import sys
import tempfile
import time
import bpy


def run_playblast(blend_path: str, out_mp4: str, audio_path: str = "", ass_path: str = "", scale_pct: int = 50, f_start: int = None, f_end: int = None):
    t0 = time.time()
    bpy.ops.wm.open_mainfile(filepath=blend_path)
    sc = bpy.context.scene

    # Switch temporarily to ultra-fast Workbench shaded preview (never saves over .blend!)
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.light = "STUDIO"
    sc.display.shading.studio_light = "studio.sl"
    sc.display.shading.color_type = "MATERIAL"
    sc.display.shading.show_shadows = True
    sc.display.shading.shadow_intensity = 0.40
    sc.display.shading.show_cavity = True
    sc.display.shading.cavity_ridge_factor = 0.7
    sc.display.shading.cavity_valley_factor = 0.7
    sc.display.render_aa = "FXAA"
    sc.render.use_compositing = False
    sc.render.resolution_percentage = int(scale_pct)
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 82

    # Auto-sync bright sunlit sky & Cycles material Base Color -> Workbench viewport diffuse_color
    # so Playblasts read in clean recognizable colors instead of flat grey clay!
    if sc.world:
        sc.world.use_nodes = False
        sc.world.color = (0.46, 0.68, 0.92)
    for mt in bpy.data.materials:
        if not mt.use_nodes or not mt.node_tree:
            continue
        dc = mt.diffuse_color
        # Only overwrite untouched default grey (0.8, 0.8, 0.8) materials!
        if abs(dc[0] - 0.8) < 0.02 and abs(dc[1] - 0.8) < 0.02 and abs(dc[2] - 0.8) < 0.02:
            bsdf = next((n for n in mt.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf:
                bc = bsdf.inputs["Base Color"].default_value
                if not bsdf.inputs["Base Color"].is_linked:
                    mt.diffuse_color = (bc[0], bc[1], bc[2], 1.0)
                else:
                    # Try ColorRamp / Mix / RGB node color fallback for procedural materials
                    col_node = next((n for n in mt.node_tree.nodes if n.type in ("VALTORGB", "RGB")), None)
                    if col_node and col_node.type == "VALTORGB" and len(col_node.color_ramp.elements) > 0:
                        c0 = col_node.color_ramp.elements[len(col_node.color_ramp.elements)//2].color
                        mt.diffuse_color = (c0[0], c0[1], c0[2], 1.0)
                    elif col_node and col_node.type == "RGB":
                        c0 = col_node.outputs[0].default_value
                        mt.diffuse_color = (c0[0], c0[1], c0[2], 1.0)

    # Hide volumetric cloud shells & heavy 50K GeoNodes grass scatter in Workbench playblast (6x faster -> ~25s!)
    for o in sc.objects:
        if "cumulus" in o.name.lower() or "cloud" in o.name.lower():
            o.hide_render = True
        for mod in getattr(o, "modifiers", ()):
            if mod.type == "NODES" and "grass" in mod.name.lower():
                mod.show_render = False

    s0 = int(f_start) if f_start is not None else sc.frame_start
    s1 = int(f_end) if f_end is not None else sc.frame_end
    fps = sc.render.fps

    tmp_dir = tempfile.mkdtemp(prefix="playblast_", dir=os.path.dirname(os.path.abspath(out_mp4)))
    os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)

    # Support both Timeline Marker camera cuts AND single continuous camera!
    markers = sorted([m for m in sc.timeline_markers if m.camera is not None], key=lambda x: x.frame)

    for fr in range(s0, s1 + 1):
        sc.frame_set(fr)
        if markers:
            best = None
            for m in markers:
                if m.frame <= fr:
                    best = m.camera
            if best is not None:
                sc.camera = best
        sc.render.filepath = os.path.join(tmp_dir, f"pb_{fr - s0 + 1:04d}.jpg")
        bpy.ops.render.render(write_still=True)

    t_ren = time.time() - t0
    print(f"PLAYBLAST RENDERED {s1 - s0 + 1} frames in {t_ren:.1f}s ({t_ren / max(1, s1 - s0 + 1):.3f}s/f)!", flush=True)

    # Encode fast H.264 moving draft with real audio + burned captions + visible frame-number overlay!
    vf_parts = [
        "drawtext=fontfile='C\\:/Windows/Fonts/consolab.ttf':text='PLAYBLAST f=%{frame_num} t=%{pts\\:hms}':start_number=" + str(s0) + ":x=10:y=10:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.65"
    ]
    if ass_path and os.path.exists(ass_path):
        # Escape Windows drive colon & backslashes for FFmpeg ass filter
        ass_esc = ass_path.replace("\\", "/").replace(":", "\\:")
        vf_parts.append(f"ass='{ass_esc}'")

    cmd = ["ffmpeg", "-y", "-v", "warning", "-framerate", str(fps), "-i", os.path.join(tmp_dir, "pb_%04d.jpg")]
    if audio_path and os.path.exists(audio_path):
        if s0 > 1:
            cmd += ["-ss", f"{(s0 - 1) / float(fps):.3f}"]
        cmd += ["-i", audio_path]
    cmd += ["-vf", ",".join(vf_parts), "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
    if audio_path and os.path.exists(audio_path):
        cmd += ["-c:a", "aac", "-b:a", "128k", "-shortest"]
    cmd.append(out_mp4)
    subprocess.run(cmd, check=True)

    # Clean up temporary JPEGs cleanly
    for fn in os.listdir(tmp_dir):
        try:
            os.remove(os.path.join(tmp_dir, fn))
        except OSError:
            pass
    try:
        os.rmdir(tmp_dir)
    except OSError:
        pass
    print(f"PLAYBLAST READY: {out_mp4} (total {time.time() - t0:.1f}s)", flush=True)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("--blend", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--audio", default="")
    ap.add_argument("--ass", default="")
    ap.add_argument("--scale", type=int, default=50, help="Resolution %% (default 50 -> 360x640)")
    ap.add_argument("--start", type=int, default=None)
    ap.add_argument("--end", type=int, default=None)
    args = ap.parse_args(argv)
    run_playblast(args.blend, args.out, args.audio, args.ass, args.scale, args.start, args.end)


if __name__ == "__main__":
    main()
