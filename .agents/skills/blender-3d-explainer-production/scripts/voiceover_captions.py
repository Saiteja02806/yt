r"""Voiceover-first generator with SENTENCE-SAFE aligned captions.
Fixes edge-tts stripping punctuation in WordBoundary events by aligning tokens against the original punctuated beats.

Usage:
  python voiceover_captions.py --beats beats.json --out-dir D:\my-short\audio [--voice en-US-BrianNeural] [--rate +7%] [--width 720] [--height 1280]
"""
import argparse, asyncio, json, os, re, subprocess, sys
import edge_tts


def normalize_word(w):
    return re.sub(r"[^a-z0-9']+", "", w.lower())


def ass_time(sec):
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60.0
    return f"{h}:{m:02d}:{s:05.2f}"


def parse_original_tokens(beats):
    """Expand beats list [{'id': ..., 'text': ...}] into punctuated word tokens tagged with beat_id & sentence_end."""
    tokens = []
    for b_idx, item in enumerate(beats):
        bid = item["id"]
        raw_words = item["text"].strip().split()
        for w_idx, rw in enumerate(raw_words):
            is_beat_end = (w_idx == len(raw_words) - 1)
            is_sent_end = bool(re.search(r"[.!?]['\"]?$", rw)) or is_beat_end
            is_clause_end = bool(re.search(r"[,;:—-]['\"]?$", rw))
            tokens.append({
                "display": rw,
                "norm": normalize_word(rw),
                "beat_id": bid,
                "beat_idx": b_idx,
                "is_beat_start": (w_idx == 0),
                "is_beat_end": is_beat_end,
                "is_sent_end": is_sent_end,
                "is_clause_end": is_clause_end,
            })
    return tokens


def align_boundaries(orig_tokens, edge_words):
    """Attach edge-tts (t0, t1) strictly to original punctuated tokens so sentence & beat boundaries never disappear."""
    aligned = []
    ei = 0
    n_e = len(edge_words)
    for tok in orig_tokens:
        found = None
        # Look ahead up to 4 tokens in edge_words for exact normalized match
        for look in range(ei, min(n_e, ei + 5)):
            if normalize_word(edge_words[look]["word"]) == tok["norm"]:
                found = look
                break
        if found is not None:
            ew = edge_words[found]
            ei = found + 1
            t0, t1 = ew["t0"], ew["t1"]
        elif ei < n_e:
            ew = edge_words[ei]
            ei += 1
            t0, t1 = ew["t0"], ew["t1"]
        else:
            prev_t1 = aligned[-1]["t1"] if aligned else 0.0
            t0, t1 = prev_t1, prev_t1 + 0.15
        entry = dict(tok)
        entry["t0"] = round(t0, 3)
        entry["t1"] = round(t1, 3)
        aligned.append(entry)
    return aligned


def chunk_sentence_safe(aligned, max_words=4):
    """Chunk tokens into 2-4 word cards that NEVER cross a sentence or beat boundary."""
    chunks = []
    cur = []
    for tok in aligned:
        # Force break before a new beat if anything is buffered
        if cur and tok["is_beat_start"]:
            chunks.append(cur)
            cur = []
        cur.append(tok)
        if tok["is_sent_end"] or (len(cur) >= 2 and tok["is_clause_end"]) or len(cur) >= max_words:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


async def generate(beats, out_dir, voice, rate, play_w, play_h, margin_v, font_size):
    os.makedirs(out_dir, exist_ok=True)
    full_text = " ".join(item["text"].strip() for item in beats)
    mp3_path = os.path.join(out_dir, "vo_raw.mp3")
    wav_path = os.path.join(out_dir, "vo.wav")

    edge_words = []
    comm = edge_tts.Communicate(full_text, voice, rate=rate, boundary="WordBoundary")
    with open(mp3_path, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                t0 = ch["offset"] / 1e7
                dur = ch["duration"] / 1e7
                edge_words.append({"word": ch["text"], "t0": t0, "t1": t0 + dur})

    subprocess.run(["ffmpeg", "-y", "-i", mp3_path, "-ar", "48000", "-ac", "2", wav_path],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    total_dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav_path],
        text=True
    ).strip())

    orig_tokens = parse_original_tokens(beats)
    aligned = align_boundaries(orig_tokens, edge_words)

    beat_starts = {}
    for tok in aligned:
        if tok["is_beat_start"] and tok["beat_id"] not in beat_starts:
            beat_starts[tok["beat_id"]] = tok["t0"]

    chunks = chunk_sentence_safe(aligned, max_words=4)
    ass_lines = [
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {play_w}",
        f"PlayResY: {play_h}",
        "ScaledBorderAndShadow: yes",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Default,Segoe UI Semibold,{font_size},&H00FFFFFF,&H00FFFFFF,&H00101010,&H64000000,0,0,0,0,100,100,0,0,1,3.0,1.8,2,42,42,{margin_v},1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for i, ch in enumerate(chunks):
        t0 = ch[0]["t0"]
        next_t0 = chunks[i + 1][0]["t0"] - 0.02 if i + 1 < len(chunks) else total_dur + 0.40
        # Do not stretch across long pauses between sentences
        t1 = min(next_t0, ch[-1]["t1"] + 0.35)
        txt = " ".join(x["display"] for x in ch)
        if len(txt) > 20 and len(ch) >= 3:
            mid = len(ch) // 2
            txt = " ".join(x["display"] for x in ch[:mid]) + r"\N" + " ".join(x["display"] for x in ch[mid:])
        ass_lines.append(f"Dialogue: 0,{ass_time(t0)},{ass_time(max(t0 + 0.15, t1))},Default,,0,0,0,,{txt}")

    ass_path = os.path.join(out_dir, "captions.ass")
    with open(ass_path, "w", encoding="utf-8") as f:
        f.write("\n".join(ass_lines))

    timing_path = os.path.join(out_dir, "vo_timing.json")
    with open(timing_path, "w", encoding="utf-8") as f:
        json.dump({
            "voice": voice,
            "rate": rate,
            "duration": round(total_dur, 3),
            "video_duration": round(total_dur + 0.65, 3),
            "beats": beat_starts,
            "words": aligned,
            "caption_count": len(chunks),
        }, f, indent=2)

    print(f"SUCCESS | VO={wav_path} ({total_dur:.2f}s) | ASS={ass_path} ({len(chunks)} sentence-safe cards) | TIMING={timing_path}")


def main():
    ap = argparse.ArgumentParser(description="Generate neural VO, exact beat timestamps, and sentence-safe ASS captions.")
    ap.add_argument("--beats", required=True, help="Path to JSON file containing list of {'id': ..., 'text': ...}")
    ap.add_argument("--out-dir", required=True, help="Output directory (must be on D:)")
    ap.add_argument("--voice", default="en-US-BrianNeural")
    ap.add_argument("--rate", default="+7%")
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--height", type=int, default=1280)
    ap.add_argument("--margin-v", type=int, default=215)
    ap.add_argument("--font-size", type=int, default=50)
    args = ap.parse_args()

    with open(args.beats, "r", encoding="utf-8-sig") as f:
        beats = json.load(f)
    if not isinstance(beats, list) or not beats:
        print("ERROR: beats JSON must be a non-empty list of {'id', 'text'} objects.", file=sys.stderr)
        sys.exit(1)
    asyncio.run(generate(beats, args.out_dir, args.voice, args.rate, args.width, args.height, args.margin_v, args.font_size))


if __name__ == "__main__":
    main()
