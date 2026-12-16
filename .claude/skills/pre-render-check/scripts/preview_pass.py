"""Fast whole-video preview BEFORE the full render (pre-render-check step 2).

  python preview_pass.py --blends D:/ep/blend --order s01,s02,... --out D:/ep/preview [--audio voice.mp3] [--workers 3]

1. renders every shot's .blend at half size / 4 samples / no raytracing on the RTX with N parallel Blender workers
   (minutes, not the 20-40 of a full render);
2. writes one contact sheet per shot with a frame every 0.5 s (sheet_<shot>.jpg) and one overview sheet (all shots);
3. joins everything into preview.mp4 with the voice, to watch once end to end for timing and motion.
"""
import argparse, os, subprocess, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

BLENDER = r"C:\tools\blender-4.2.3-windows-x64\blender.exe"
HERE = os.path.dirname(os.path.abspath(__file__))


def render(blend, out):
    r = subprocess.run([BLENDER, "-b", blend, "-P", os.path.join(HERE, "preview_one.py"), "--", out], capture_output=True, text=True)
    ok = "PREVIEW_DONE" in r.stdout
    print(("OK  " if ok else "FAIL"), os.path.basename(blend), flush=True)
    if not ok:
        print(r.stdout[-1500:], r.stderr[-1500:])


def sheets(out, order, fps=30):
    big = []
    for s in order:
        fs = sorted(glob.glob(os.path.join(out, s, "f_*.jpg")))
        if not fs: continue
        pick = fs[:: fps // 2] + ([fs[-1]] if (len(fs) - 1) % (fps // 2) else [])
        w, h = 180, 320; cols = 8; rows = (len(pick) + cols - 1) // cols
        sh = Image.new("RGB", (w * cols, h * rows)); d = ImageDraw.Draw(sh)
        for i, f in enumerate(pick):
            sh.paste(Image.open(f).resize((w, h)), (i % cols * w, i // cols * h))
            d.text((i % cols * w + 4, i // cols * h + 4), f"{s} {os.path.basename(f)[2:6]}", fill="yellow")
        sh.save(os.path.join(out, f"sheet_{s}.jpg"), quality=82)
        big.append(Image.open(fs[len(fs) // 2]).resize((150, 267)))
    if big:
        cols = 7; rows = (len(big) + cols - 1) // cols; ov = Image.new("RGB", (150 * cols, 267 * rows))
        for i, im in enumerate(big): ov.paste(im, (i % cols * 150, i // cols * 267))
        ov.save(os.path.join(out, "overview.jpg"), quality=82)


def movie(out, order, audio, fps=30):
    lst = os.path.join(out, "frames.txt")
    with open(lst, "w") as fh:
        for s in order:
            for f in sorted(glob.glob(os.path.join(out, s, "f_*.jpg"))):
                fh.write(f"file '{f.replace(os.sep, '/')}'\nduration {1 / fps:.6f}\n")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst]
    if audio: cmd += ["-i", audio, "-shortest"]
    cmd += ["-vf", f"fps={fps},format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", os.path.join(out, "preview.mp4")]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--blends", required=True); ap.add_argument("--order", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--audio", default=""); ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args(); order = a.order.split(",")
    with ThreadPoolExecutor(a.workers) as ex:
        for s in order:
            ex.submit(render, os.path.join(a.blends, f"{s}.blend"), os.path.join(a.out, s))
    sheets(a.out, order); movie(a.out, order, a.audio)
    print("PREVIEW READY", os.path.join(a.out, "preview.mp4"))
