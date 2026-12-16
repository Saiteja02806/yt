r"""Teja Chundu Studio — Dynamic Human Voice Pacing & Pause Shaper (`shape_voice_pacing.py`).

Fixes flat uniform-pace ElevenLabs voiceovers by applying measured reference-grade:
  1. Per-beat pitch-preserved tempo ramping (`atempo` 0.95x - 1.20x: Fast Sprint Hook -> Tight Setup ->
     Rapid Walkthrough -> Deliberate Slower Twist -> Crisp Punchy CTA)
  2. Intentional pause engineering (55-85ms breathless chains vs 220-270ms twist beat-drops)
  3. Subtle vocal presence contouring (+1.2 dB hook/climax, -0.8 dB grounded twist)
  4. Built-in acoustic audit (`--audit <wav>`) verifying Hook >= 4.4 syl/s, spread >= 0.5, dB_std >= 2.2!

Usage:
  # Audit any existing voiceover WAV/MP3 against the 5-reference pacing targets:
  python D:\teja-chundu\tools\shape_voice_pacing.py --audit path\to\vo.wav

  # Apply per-beat speed/pause/gain shaping from a JSON zone plan + Whisper timings:
  python D:\teja-chundu\tools\shape_voice_pacing.py --in raw_vo.wav --plan pacing_plan.json --out shaped_vo.wav
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt, find_peaks

SR = 48000


def audit_wav(path: str) -> dict:
    with tempfile.TemporaryDirectory() as td:
        w16 = os.path.join(td, "a16.wav")
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", w16],
            check=True,
        )
        sr, x = wavfile.read(w16)
    x = x.astype(np.float64) / 32768.0
    dur = len(x) / sr
    b, a = butter(3, [300 / (sr * 0.5), 3400 / (sr * 0.5)], btype="band")
    sp = filtfilt(b, a, x)
    hop, win = int(sr * 0.01), int(sr * 0.03)
    n_frames = max(1, (len(sp) - win) // hop)
    env = np.array([np.sqrt(np.mean(sp[i * hop : i * hop + win] ** 2)) for i in range(n_frames)])
    env_s = np.convolve(env, np.ones(5) / 5.0, mode="same")
    voiced = env_s[env_s > 0.005]
    thr = float(np.percentile(voiced, 25)) if len(voiced) else 0.01

    peaks, _ = find_peaks(env_s, height=thr * 1.15, distance=11, prominence=thr * 0.35)
    pt = peaks * 0.01

    def rate(t0: float, t1: float) -> float:
        t1c = min(t1, dur)
        dt = max(0.5, t1c - t0)
        return float(np.sum((pt >= t0) & (pt < t1c)) / dt)

    silent = env_s < (thr * 0.40)
    pauses, run = [], 0
    for s in silent:
        if s:
            run += 1
        else:
            if run >= 12:
                pauses.append(run * 0.01)
            run = 0

    sec_db = [
        float(20 * np.log10(np.sqrt(np.mean(sp[i * sr : (i + 1) * sr] ** 2)) + 1e-9))
        for i in range(max(1, int(dur)))
    ]
    r_hook = rate(0.0, 4.0)
    r_early = rate(4.0, 12.0)
    r_mid = rate(12.0, min(26.0, max(13.0, dur - 4.0)))
    r_late = rate(max(12.0, dur - 12.0), max(13.0, dur - 4.0))
    r_end = rate(max(0.0, dur - 4.0), dur)
    spread = max(r_hook, r_early, r_mid, r_late, r_end) - min(r_hook, r_early, r_mid, r_late, r_end)
    db_std = float(np.std(sec_db))

    res = {
        "duration_s": round(dur, 2),
        "syl_all": round(len(pt) / max(0.1, dur), 2),
        "syl_hook_0_4s": round(r_hook, 2),
        "syl_4_12s": round(r_early, 2),
        "syl_mid": round(r_mid, 2),
        "syl_late": round(r_late, 2),
        "syl_end": round(r_end, 2),
        "tempo_spread": round(spread, 2),
        "pauses_ge_120ms": len(pauses),
        "median_pause_ms": int(round(float(np.median(pauses)) * 1000)) if pauses else 0,
        "db_std": round(db_std, 2),
        "pass_hook": r_hook >= 4.35,
        "pass_spread": spread >= 0.50,
        "pass_pauses": len(pauses) <= 10,
        "pass_energy": db_std >= 2.20,
    }
    print(json.dumps(res, indent=2))
    return res


def shape_audio(in_path: str, plan_path: str, out_path: str) -> None:
    """Apply per-segment pitch-preserved atempo + dB presence contour + engineered pauses.

    plan.json format:
    {
      "segments": [
        {"id": "hook", "start_s": 0.00, "end_s": 3.55, "tempo": 1.16, "gain_db": 1.2, "pause_after_ms": 75},
        ...
      ]
    }
    """
    plan = json.loads(Path(plan_path).read_text(encoding="utf-8"))
    segs = plan["segments"]
    out_chunks = []
    fade = int(SR * 0.008)  # 8ms click-free edge taper

    with tempfile.TemporaryDirectory() as td:
        for idx, seg in enumerate(segs):
            t0 = float(seg["start_s"])
            t1 = float(seg["end_s"])
            tempo = float(seg.get("tempo", 1.0))
            gain_db = float(seg.get("gain_db", 0.0))
            pause_ms = int(seg.get("pause_after_ms", 90))
            if not (0.90 <= tempo <= 1.24):
                raise ValueError(f"Segment {seg.get('id', idx)} tempo {tempo} outside safe [0.90, 1.24] range!")

            tmp_seg = os.path.join(td, f"seg_{idx:02d}.wav")
            af = f"atempo={tempo:.4f},volume={gain_db:+.2f}dB"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", in_path, "-ss", f"{t0:.4f}", "-to", f"{t1:.4f}",
                    "-af", af, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", tmp_seg,
                ],
                check=True,
            )
            sr, data = wavfile.read(tmp_seg)
            x = data.astype(np.float32) / 32768.0
            if len(x) > fade * 2:
                x[:fade] *= np.linspace(0.0, 1.0, fade)
                x[-fade:] *= np.linspace(1.0, 0.0, fade)
            out_chunks.append(x)
            if pause_ms > 0:
                out_chunks.append(np.zeros(int(SR * pause_ms / 1000.0), dtype=np.float32))

    full = np.concatenate(out_chunks)
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(out_path, SR, np.clip(full * 32767.0, -32767, 32767).astype(np.int16))
    print(f"[ok] Shaped voiceover -> {out_path} ({len(full)/SR:.2f}s)")
    audit_wav(out_path)


def main() -> None:
    ap = argparse.ArgumentParser(description="Teja Chundu Human Voice Pacing Auditor & Shaper")
    ap.add_argument("--audit", help="Audit an existing WAV/MP3 against 5-ref pacing targets")
    ap.add_argument("--in", dest="in_path", help="Raw ElevenLabs WAV/MP3 input")
    ap.add_argument("--plan", help="Per-segment pacing_plan.json")
    ap.add_argument("--out", help="Output shaped 48kHz mono WAV")
    args = ap.parse_args()

    if args.audit:
        audit_wav(args.audit)
    elif args.in_path and args.plan and args.out:
        shape_audio(args.in_path, args.plan, args.out)
    else:
        ap.error("Provide either --audit <file> OR --in <file> --plan <json> --out <wav>.")


if __name__ == "__main__":
    main()
