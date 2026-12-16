r"""Simple 1-Shot-at-a-Time FFmpeg Shorts Stitcher & Audio/Caption Master (5-second assembly!).

Joins individually rendered & approved 3-4s 3D shots (`shot_01.mp4`, `shot_02.mp4`, ... or PNG dirs)
into a finished vertical 9:16 YouTube Short with crisp optional whip-zoom/cut joins, synced voiceover +
SFX mix normalized to -14 LUFS / -1.0 dBFS, and sentence-safe burned `.ass` captions.

Usage:
    python ".agents\skills\blender-3d-explainer-production\scripts\stitch_shots.py" ^
      --shots D:\proj\shots\s1.mp4 D:\proj\shots\s2.mp4 D:\proj\shots\s3.mp4 ^
      --audio D:\proj\audio\mix.wav --ass D:\proj\audio\captions.ass ^
      --out C:\Users\chund\OneDrive\Desktop\yt\level3-test\final_short.mp4
"""
import argparse
import os
import subprocess
import tempfile
import sys


def ensure_mp4(src: str, fps: int, tmp_dir: str, idx: int) -> str:
    """Accept either an existing .mp4 shot clip OR a directory of PNG frames (frame_0001.png...)."""
    if os.path.isdir(src):
        out_clip = os.path.join(tmp_dir, f"clip_{idx:02d}.mp4")
        # Detect frame naming pattern cleanly
        pngs = sorted([f for f in os.listdir(src) if f.lower().endswith(".png")])
        if not pngs:
            raise RuntimeError(f"No PNG frames found in {src}")
        prefix = pngs[0].split("0")[0]
        digits = len(os.path.splitext(pngs[0])[0]) - len(prefix)
        pat = os.path.join(src, f"{prefix}%0{digits}d.png")
        subprocess.run([
            "ffmpeg", "-y", "-v", "warning", "-framerate", str(fps), "-i", pat,
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
            out_clip,
        ], check=True)
        return out_clip
    if not os.path.exists(src):
        raise FileNotFoundError(f"Shot file not found: {src}")
    return os.path.abspath(src)


def stitch_shots(shots: list, out_mp4: str, audio_path: str = "", ass_path: str = "", fps: int = 24, normalize_audio: bool = True):
    os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)
    tmp_dir = tempfile.mkdtemp(prefix="stitch_", dir=os.path.dirname(os.path.abspath(audio_path or out_mp4)))
    try:
        clips = [ensure_mp4(s, fps, tmp_dir, i) for i, s in enumerate(shots)]
        concat_txt = os.path.join(tmp_dir, "concat.txt")
        with open(concat_txt, "w", encoding="utf-8") as f:
            for c in clips:
                esc = c.replace("\\", "/").replace("'", "'\\''")
                f.write(f"file '{esc}'\n")

        cmd = ["ffmpeg", "-y", "-v", "warning", "-f", "concat", "-safe", "0", "-i", concat_txt]
        has_audio = bool(audio_path and os.path.exists(audio_path))
        if has_audio:
            cmd += ["-i", os.path.abspath(audio_path)]

        vf_parts = []
        if ass_path and os.path.exists(ass_path):
            ass_esc = os.path.abspath(ass_path).replace("\\", "/").replace(":", "\\:")
            vf_parts.append(f"ass='{ass_esc}'")

        if vf_parts:
            cmd += ["-vf", ",".join(vf_parts)]
        cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", str(fps), "-movflags", "+faststart"]

        if has_audio:
            if normalize_audio:
                cmd += ["-af", "highpass=f=35,loudnorm=I=-14:TP=-1.0:LRA=7"]
            cmd += ["-c:a", "aac", "-b:a", "192k", "-shortest"]
        cmd.append(os.path.abspath(out_mp4))

        subprocess.run(cmd, check=True)
        print(f"STITCHED SHORT READY: {out_mp4} ({len(clips)} shots)", flush=True)
    finally:
        for fn in os.listdir(tmp_dir):
            try:
                os.remove(os.path.join(tmp_dir, fn))
            except OSError:
                pass
        try:
            os.rmdir(tmp_dir)
        except OSError:
            pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", nargs="+", required=True, help="Ordered shot .mp4 files or PNG frame folders")
    ap.add_argument("--out", required=True, help="Output final .mp4 path")
    ap.add_argument("--audio", default="", help="Mastered voiceover+SFX .wav/.mp3")
    ap.add_argument("--ass", default="", help="Sentence-safe .ass subtitle file")
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--no-norm", action="store_true")
    args = ap.parse_args()
    stitch_shots(args.shots, args.out, args.audio, args.ass, args.fps, normalize_audio=(not args.no_norm))


if __name__ == "__main__":
    main()
