r"""Automated Post-Render MP4 + Audio Loudness + ASS Caption Integrity QA Gate.
Must pass before delivering any rendered MP4 to the user!

Usage:
  python video_qa.py --mp4 final.mp4 [--ass captions.ass] --out-dir D:\proj\qa
"""
import argparse, json, os, re, subprocess, sys


def check_ass_captions(ass_path):
    issues = []
    if not ass_path or not os.path.exists(ass_path):
        return issues
    with open(ass_path, "r", encoding="utf-8") as f:
        lines = f.readlines()
    card_idx = 0
    for ln in lines:
        if not ln.startswith("Dialogue:"):
            continue
        card_idx += 1
        parts = ln.split(",", 9)
        if len(parts) < 10:
            continue
        raw_txt = parts[9].strip()
        flat_txt = raw_txt.replace(r"\N", " ").strip()
        # Check line width
        for sub in raw_txt.split(r"\N"):
            if len(sub.strip()) > 38:
                issues.append(f"Card #{card_idx} line too wide ({len(sub.strip())} chars): '{sub.strip()}'")
        # Detect classic edge-tts sentence-boundary run-on (e.g. 'the river could Soaked' or 'it cracks Squeeze')!
        # Any lowercase word immediately followed by a capitalized non-'I' word without punctuation!
        m = re.search(r"\b([a-z]{2,})\s+([A-Z][a-z]+)\b", flat_txt)
        if m and m.group(2) not in ("I", "A"):
            # Allow known proper-noun patterns only if punctuated; unpunctuated mid-card caps signal a sentence run-on!
            issues.append(f"Card #{card_idx} POSSIBLE SENTENCE RUN-ON: '{flat_txt}' ('{m.group(1)} {m.group(2)}')")
        # Also catch 'word A nextword' (e.g. 'crumples A full one')
        m2 = re.search(r"\b([a-z]{2,})\s+(A)\s+([a-z]+)\b", flat_txt)
        if m2:
            issues.append(f"Card #{card_idx} POSSIBLE SENTENCE RUN-ON: '{flat_txt}' ('{m2.group(1)} {m2.group(2)} {m2.group(3)}')")
    return issues


def main():
    ap = argparse.ArgumentParser(description="Post-render MP4 decode, loudness, caption, and 1-fps contact strip QA gate.")
    ap.add_argument("--mp4", required=True)
    ap.add_argument("--ass", default="")
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    fails = []
    warns = []

    # 1. Decode error check
    dec = subprocess.run(["ffmpeg", "-v", "error", "-i", args.mp4, "-f", "null", "-"],
                         capture_output=True, text=True)
    dec_errs = [l for l in dec.stderr.splitlines() if l.strip()]
    if dec_errs:
        fails.append(f"Decode errors ({len(dec_errs)}): {dec_errs[0]}")

    # 2. Stream metadata
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate",
        "-of", "json", args.mp4
    ], text=True)
    meta = json.loads(probe)
    dur = float(meta["format"]["duration"])

    # 3. EBU R128 loudness & true peak
    eb = subprocess.run(["ffmpeg", "-i", args.mp4, "-af", "ebur128=peak=true", "-f", "null", "-"],
                        capture_output=True, text=True)
    lufs = None; peak = None
    for line in eb.stderr.splitlines():
        if "I:" in line and "LUFS" in line:
            m = re.search(r"I:\s*(-?\d+\.\d+)\s*LUFS", line)
            if m: lufs = float(m.group(1))
        if "Peak:" in line and "dBFS" in line:
            m = re.search(r"Peak:\s*(-?\d+\.\d+)\s*dBFS", line)
            if m: peak = float(m.group(1))
    if lufs is None:
        fails.append("Could not measure integrated LUFS loudness.")
    elif not (-15.5 <= lufs <= -12.8):
        fails.append(f"Integrated loudness out of target (-14 +/- 1 LUFS): {lufs} LUFS")
    if peak is not None and peak > -0.5:
        fails.append(f"True peak exceeds -0.5 dBFS ceiling: {peak} dBFS")

    # 4. ASS Caption check
    cap_issues = check_ass_captions(args.ass)
    for ci in cap_issues:
        fails.append(f"CAPTION: {ci}")

    # 5. Generate 1-fps captioned contact strip for mandatory visual review
    strip_path = os.path.join(args.out_dir, "qa_strip.jpg")
    n_tiles = max(4, min(20, int(round(dur))))
    cols = min(5, n_tiles)
    rows = (n_tiles + cols - 1) // cols
    fps_val = n_tiles / max(1.0, dur)
    subprocess.run([
        "ffmpeg", "-y", "-i", args.mp4,
        "-vf", f"fps={fps_val:.4f},scale=270:-1,tile={cols}x{rows}",
        "-frames:v", "1", "-q:v", "3", strip_path
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    report_path = os.path.join(args.out_dir, "video_qa_report.json")
    report = {
        "mp4": args.mp4,
        "duration_s": round(dur, 3),
        "decode_errors": len(dec_errs),
        "lufs": lufs,
        "true_peak_dbfs": peak,
        "qa_strip": strip_path,
        "fails": fails,
        "warns": warns,
    }
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    status = "PASS" if not fails else "FAIL"
    print(f"VIDEO QA {status} | dur={dur:.2f}s | decode_err={len(dec_errs)} | LUFS={lufs} | peak={peak} dBFS | strip={strip_path}")
    for fl in fails:
        print(f"  [FAIL] {fl}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
