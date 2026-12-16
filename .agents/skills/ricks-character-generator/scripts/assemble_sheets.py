"""Assemble labeled Lineup, 360° Turnaround Sheet & Live Rig Animation Strip from render_cast_sheets.py manifest."""
from __future__ import annotations
import argparse
import json
import shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def _font(size: int, bold: bool = True):
    for p in (
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\segoeuib.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True, help="Path to sheets_manifest.json from render_cast_sheets.py")
    ap.add_argument("--prefix", default="ricks_cast", help="Output filename prefix")
    args = ap.parse_args()

    mf = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    out_dir = Path(args.manifest).parent
    cmp_dir = Path(mf["cmp_dir"]) if mf.get("cmp_dir") else None
    if cmp_dir:
        cmp_dir.mkdir(parents=True, exist_ok=True)

    # 1. Labeled lineup
    im = Image.open(mf["lineup_raw"]).convert("RGBA")
    w, h = im.size
    bar = Image.new("RGBA", (w, 54), (24, 16, 22, 225))
    im.alpha_composite(bar, (0, h - 54))
    d = ImageDraw.Draw(im)
    f = _font(16, bold=True)
    for role, rx in mf["labels"]:
        lbl = role.replace("_", " ").title()
        cx = int(w * rx)
        tw = d.textlength(lbl, font=f)
        d.text((cx - tw * 0.5, h - 36), lbl, fill=(252, 240, 212, 255), font=f)
    line_out = out_dir / f"{args.prefix}_lineup.png"
    im.convert("RGB").save(line_out)
    print("WROTE", line_out)

    # 2. Stitched 360° turnaround board (0° / 42° / 90° / 180°)
    turns = [Image.open(p).convert("RGB").resize((1280, 720), Image.LANCZOS) for p in mf["turnarounds"]]
    hdr = 42
    t_board = Image.new("RGB", (1280, hdr + 720 * len(turns)), (20, 16, 22))
    td = ImageDraw.Draw(t_board)
    fh = _font(18, bold=True)
    td.text((20, 10), "360° TURNAROUND VERIFICATION — FRONT (0°)  |  3/4 (42°)  |  SIDE (90°)  |  BACK (180°)", fill=(252, 240, 212), font=fh)
    for idx, tim in enumerate(turns):
        t_board.paste(tim, (0, hdr + idx * 720))
    turn_out = out_dir / f"{args.prefix}_turnaround_360.jpg"
    t_board.save(turn_out, quality=92)
    print("WROTE", turn_out)

    # 3. Live Animation Rig Strip (F1 / F12 / F24)
    rigs = [Image.open(p).convert("RGB") for p in mf["rig_frames"]]
    rw, rh = rigs[0].size
    r_board = Image.new("RGB", (rw * len(rigs) + 16 * (len(rigs) + 1), rh + 58), (20, 16, 22))
    rd = ImageDraw.Draw(r_board)
    titles = ["Frame 1: Innocent + Hold Gold Bar", "Frame 12: Scheme + Wave + Mid-Stride", "Frame 24: Happy + Show Prop + Stride"]
    for i, rim in enumerate(rigs):
        x = 16 + i * (rw + 16)
        rd.rectangle([x, 10, x + rw, 44], fill=(54, 34, 78))
        rd.text((x + 14, 17), titles[i] if i < len(titles) else f"Frame {i}", fill=(252, 240, 212), font=f)
        r_board.paste(rim, (x, 48))
    rig_out = out_dir / f"{args.prefix}_rig_anim_check.jpg"
    r_board.save(rig_out, quality=92)
    print("WROTE", rig_out)

    if cmp_dir:
        for src in (line_out, turn_out, rig_out):
            shutil.copy2(src, cmp_dir / src.name)
        print("COPIED VERIFICATION BOARDS TO", cmp_dir)


if __name__ == "__main__":
    main()
