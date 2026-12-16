"""Build 2x4 Side-by-Side Comparison Board: Real 1080p Rick's Sets & 3D VFX (top) vs Our Skill Output (bottom)."""
from __future__ import annotations
import argparse
import shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps


def _font(size: int):
    for p in (r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ours", required=True, help="Directory with vfx_01..04 renders")
    ap.add_argument("--ricks-ref", default=r"D:\ep14_ricks_study", help="Directory with rick1/rick2/rick3 1080p frames")
    ap.add_argument("--out", required=True, help="Output comparison JPG path")
    ap.add_argument("--copy-to", default="", help="Optional second copy path (e.g. artifact dir)")
    args = ap.parse_args()

    ours = Path(args.ours)
    ref = Path(args.ricks_ref)
    cw, ch, hdr, pad = 420, 680, 40, 12
    W = 4 * cw + 5 * pad
    H = 2 * (ch + hdr) + 3 * pad
    board = Image.new("RGB", (W, H), (18, 16, 20))
    d = ImageDraw.Draw(board)
    fh = _font(16)

    pairs = [
        ("RICKS v1: Cave Diorama + Lantern + Crate", ref / "rick1" / "f_004.png",
         "OURS (Mode A): Cave Rock + Gold + Dust + Sparks", ours / "vfx_01_modeA_tunnel.png"),
        ("RICKS v3: Mint Tile + Sunbeam + Clock", ref / "rick3" / "f_005.png",
         "OURS (Mode B): Mint Tile + Sunbeam + Clock", ours / "vfx_02_modeB_sunbeam.png"),
        ("RICKS v3: Cobalt Hall + Sconce + Panel", ref / "rick3" / "f_022.png",
         "OURS (Mode B): Cobalt Hall + Sconce + Red Btn", ours / "vfx_03_modeB_sconce.png"),
        ("RICKS v2: Canyon + Purple Steam Rage", ref / "rick2" / "f_008.png",
         "OURS (Mode A): Canyon + Heat Rails + Rage Steam", ours / "vfx_04_modeA_rage.png"),
    ]

    for col, (r_lbl, r_p, o_lbl, o_p) in enumerate(pairs):
        x = pad + col * (cw + pad)
        y0 = pad
        y1 = pad + (ch + hdr) + pad

        d.rectangle([x, y0, x + cw, y0 + hdr], fill=(32, 74, 46))
        d.text((x + 10, y0 + 11), r_lbl, fill=(238, 250, 240), font=fh)
        rim = ImageOps.fit(Image.open(r_p).convert("RGB"), (cw, ch), method=Image.LANCZOS)
        board.paste(rim, (x, y0 + hdr))

        d.rectangle([x, y1, x + cw, y1 + hdr], fill=(56, 36, 82))
        d.text((x + 10, y1 + 11), o_lbl, fill=(248, 238, 255), font=fh)
        oim = ImageOps.fit(Image.open(o_p).convert("RGB"), (cw, ch), method=Image.LANCZOS)
        board.paste(oim, (x, y1 + hdr))

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    board.save(out, quality=93)
    print("WROTE", out)
    if args.copy_to:
        dst = Path(args.copy_to)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(out, dst)
        print("COPIED TO", dst)


if __name__ == "__main__":
    main()
