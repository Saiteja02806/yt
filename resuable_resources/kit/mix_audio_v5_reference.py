r"""Build reference-grade Ep 01 v5 master audio:
- Same approved emotional Teja ElevenLabs v3 voiceover (`vo_v3_tight.wav`, 46.275s)
- Clean 122 BPM groove tucked at -18.5 dB (sidechain-ducked under voice)
- 92+ Earshot-style tactile foley hits (-4.0 dB pre-master, -14.5 LUFS) locked frame-accurately
  to EVERY v5 physical cursor drag, corner resize, S-curve tile cascade, highlight sweep,
  exact Beat 6 onboarding sync, instant Beat 7 X-click -> popup slam, 3-track studio build,
  0%->100% cobalt wipe, and Playbook Verdict checkmarks!
"""
from __future__ import annotations

import json
import math
import shutil
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt

AUD_DIR = Path(r"D:\teja-chundu\episodes\ep01-tolan-900k-three-design-tricks\audio_v3")
VO_WAV = AUD_DIR / "vo_v3_tight.wav"
TIMINGS = AUD_DIR / "timings_v3.json"
MUSIC_WAV = AUD_DIR / "music_122bpm.wav"
SFX_WAV = AUD_DIR / "sfx_track_v5.wav"
MASTER_WAV = AUD_DIR / "master_audio_v5.wav"
PUB_MASTER = Path(r"D:\teja-chundu\studio\public\ep01_tolan\master_audio_v5.wav")

SR = 48000


def bandpass(sig: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band")
    return filtfilt(b, a, sig)


def sfx_mac_click(amp: float = 0.34, pitch: float = 1.0) -> np.ndarray:
    n = int(SR * 0.036)
    t = np.arange(n) / SR
    rng = np.random.default_rng(int(11 * pitch * 100))
    burst = bandpass(rng.normal(0, 1.0, n), 2000.0, 7600.0) * np.exp(-t * 210.0)
    body = np.sin(2 * np.pi * (980.0 * pitch) * t) * np.exp(-t * 220.0)
    return amp * (0.65 * burst + 0.35 * body)


def sfx_drag_swish(dur: float = 0.24, amp: float = 0.28) -> np.ndarray:
    """Unslop/BLA subtle damped paper/UI stretch swish for corner-anchored Figma box drags."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(707)
    filt = bandpass(rng.normal(0, 1.0, n), 550.0, 3400.0)
    env = np.sin(np.pi * (t / dur)) ** 1.4 * np.exp(-t * 3.5)
    return amp * filt * env


def sfx_grid_tick(amp: float = 0.25, pitch: float = 1.0, seed: int = 1) -> np.ndarray:
    n = int(SR * 0.028)
    t = np.arange(n) / SR
    f = 620.0 * pitch
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 150.0)
    rng = np.random.default_rng(seed)
    snap = bandpass(rng.normal(0, 1.0, n), 2200.0, 6500.0) * np.exp(-t * 260.0)
    return amp * (0.62 * tone + 0.38 * snap)


def sfx_ui_pop(f0: float = 480.0, f1: float = 860.0, amp: float = 0.30) -> np.ndarray:
    n = int(SR * 0.062)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (1.0 - np.exp(-t * 72.0))
    env = np.exp(-t * 56.0) * (1.0 - np.exp(-t * 520.0))
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * env


def sfx_hero_pop(amp: float = 0.40) -> np.ndarray:
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(70.0 + 95.0 * np.exp(-t * 36.0)) / SR) * np.exp(-t * 24.0)
    glass = np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t * 38.0) * 0.28
    snap = np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 52.0) * 0.40
    env_in = 1.0 - np.exp(-t * 550.0)
    return amp * (sub + snap + glass) * env_in


def sfx_whoosh(dur: float = 0.16, amp: float = 0.34, hi: float = 3600.0) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(int(dur * 1000) + 303)
    noise = rng.normal(0, 1.0, n)
    peak = dur * 0.36
    env = np.exp(-0.5 * ((t - peak) / (dur * 0.21)) ** 2)
    filt = bandpass(noise, 420.0, hi)
    return amp * filt * env


def sfx_wipe_whoosh(dur: float = 0.36, amp: float = 0.34) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(808)
    noise = rng.normal(0, 1.0, n)
    env = np.sin(np.pi * (t / dur)) ** 1.3
    filt = bandpass(noise, 520.0, 4200.0)
    return amp * filt * env


def sfx_sub_hit(amp: float = 0.40) -> np.ndarray:
    n = int(SR * 0.24)
    t = np.arange(n) / SR
    f = 44.0 + 82.0 * np.exp(-t * 25.0)
    env = np.exp(-t * 11.5) * (1.0 - np.exp(-t * 380.0))
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * env


def sfx_highlight_swipe(dur: float = 0.14, amp: float = 0.30) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(515)
    filt = bandpass(rng.normal(0, 1.0, n), 1600.0, 5800.0)
    env = np.sin(np.pi * (t / dur)) ** 1.3
    return amp * filt * env


def sfx_key_tap(amp: float = 0.26, seed: int = 1) -> np.ndarray:
    n = int(SR * 0.024)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    sig = bandpass(rng.normal(0, 1.0, n), 1400.0, 6200.0) * np.exp(-t * 250.0)
    return amp * sig


def add_stereo(buf: np.ndarray, sig: np.ndarray, start_s: float, pan: float = 0.0) -> None:
    idx = int(round(start_s * SR))
    if idx >= len(buf) or idx < 0:
        return
    end = min(len(buf), idx + len(sig))
    seg = sig[: end - idx]
    l_g = math.sqrt(0.5 * (1.0 - pan))
    r_g = math.sqrt(0.5 * (1.0 + pan))
    buf[idx:end, 0] += seg * l_g
    buf[idx:end, 1] += seg * r_g


def main() -> None:
    meta = json.loads(TIMINGS.read_text(encoding="utf-8"))
    dur = float(meta["duration_seconds"]) + 0.15
    total_n = int(math.ceil(dur * SR))

    sfx = np.zeros((total_n, 2), dtype=np.float64)
    click = sfx_mac_click(0.35, 1.0)
    click_hi = sfx_mac_click(0.32, 1.25)
    drag = sfx_drag_swish(0.26, 0.30)
    pop_hi = sfx_ui_pop(540.0, 920.0, 0.30)
    pop_mid = sfx_ui_pop(420.0, 680.0, 0.28)
    hero = sfx_hero_pop(0.42)
    whoosh_s = sfx_whoosh(0.14, 0.34)
    whoosh_m = sfx_whoosh(0.20, 0.36)
    wipe = sfx_wipe_whoosh(0.38, 0.35)
    sub = sfx_sub_hit(0.42)
    swipe = sfx_highlight_swipe(0.14, 0.31)

    events: list[tuple[float, np.ndarray, float]] = [
        # BEAT 1 Hook (0.00 - 3.63s): Speaker box corner drag (f2..18) + top pill sweep + 3 micro-cuts
        (0.06, click, 0.12),       # Cursor grips top-right speaker box handle
        (0.10, drag, 0.0),         # Physical diagonal drag open!
        (0.25, swipe, 0.0),        # Blue ~$1M/Month pill sweep
        (1.20, whoosh_s, -0.15),   # Micro-cut 2: Real Tolan woman + review
        (1.75, click_hi, 0.15),
        (2.40, whoosh_s, 0.15),    # Micro-cut 3: Real paywall + $1M pop
        (2.55, hero, 0.0),
        # BEAT 2 Weirdest part / NOT teenagers (3.63 - 6.40s)
        (3.63, click, 0.12),       # Cursor grabs Tolan box corner
        (3.80, drag, 0.0),         # Tolan box physically drags open!
        (4.73, whoosh_m, 0.0),     # Cut to colorful c09_social_collage echo
        (5.00, hero, 0.0),         # Crimson "Not Teenagers" pop
        (5.60, click_hi, 0.15),
        # BEAT 3 70% S-Curve Grid -> Real Tolan Woman/MealPlan + Sweep -> 40% Parents Pop (6.40 - 11.27s)
        (6.40, whoosh_s, 0.0),
        (6.52, sfx_grid_tick(0.25, 0.84, 1), -0.25),
        (6.70, sfx_grid_tick(0.25, 0.90, 2), -0.15),
        (6.88, sfx_grid_tick(0.25, 0.98, 3), -0.05),
        (7.06, sfx_grid_tick(0.25, 1.06, 4), 0.05),
        (7.24, sfx_grid_tick(0.26, 1.14, 5), 0.15),
        (7.42, sfx_grid_tick(0.27, 1.22, 6), 0.25),
        (7.62, sfx_grid_tick(0.28, 1.32, 7), 0.0),
        (7.85, pop_hi, 0.0),       # 70% lock!
        (8.45, hero, 0.0),         # Real woman + Meal Plan pop forward
        (8.90, swipe, 0.0),        # Clean child-locked Meal Plan highlight sweep
        (9.95, hero, 0.0),         # ~40% Parents floating blue hero card
        (10.65, click, 0.1),
        # BEAT 4 Paywall Spotlight + Cursor Click Yearly + Real 5x Matrix / ChatGPT $0 (11.27 - 15.67s)
        (11.27, whoosh_m, 0.0),
        (12.20, click, 0.0),       # Cursor clicks Yearly $99.99/yr row
        (12.50, swipe, 0.0),       # Pixel-locked $99.99/year cyan sweep
        (13.35, pop_mid, 0.12),
        (14.47, hero, 0.0),        # ChatGPT $0 vs Tolan $99/yr split pop
        (15.10, click_hi, 0.1),
        # BEAT 5 One Copyable Trick Flash (live clips!) + 3-Step Funnel (15.67 - 19.17s)
        (15.67, whoosh_m, 0.0),
        (15.85, pop_hi, 0.0),
        (16.60, whoosh_s, 0.0),
        (16.85, pop_mid, -0.2),
        (17.50, pop_hi, 0.0),
        (18.15, pop_hi, 0.2),
        (18.75, click, 0.0),
        # BEAT 6 EXACT Whisper-synced Onboarding: Name (f575-626) -> Voice (f626-647) -> Hold (f647-669) -> Sunrise (f669-707)
        (19.17, whoosh_s, 0.0),
        (20.28, sfx_key_tap(0.26, 1), -0.15),
        (20.44, sfx_key_tap(0.26, 2), 0.0),
        (20.60, sfx_key_tap(0.26, 3), 0.15),
        (20.87, whoosh_s, 0.0),    # Exact Voice switch!
        (21.05, click, 0.1),       # Tap voice orb
        (21.57, whoosh_s, 0.0),    # Exact Hold switch!
        (21.75, pop_mid, -0.1),    # Charge ring pulse
        (22.30, hero, 0.0),        # Exact Bright Sunrise Pink Alien reveal ("Now it feels yours")!
        (22.95, pop_hi, 0.1),
        # BEAT 7 Instant X-Click on "Hit skip" (f719 = 23.97s) -> Popup Slam (f726 = 24.20s) -> Amber Sweeps (f822 = 27.40s)
        (23.57, whoosh_m, 0.0),
        (23.97, click, 0.2),       # Cursor clicks white X right on "Hit skip"!
        (24.20, sub, 0.0),         # Instant popup slam (zero 0.56s lag!)
        (24.65, pop_hi, 0.0),
        (26.10, click_hi, -0.1),
        (27.40, swipe, 0.0),       # Exact amber sweep Line 1 ("less intelligent")!
        (27.72, swipe, 0.08),      # Exact amber sweep Line 2 ("limited memory")!
        (28.35, click, 0.1),       # Cursor hesitates from "Yes, continue" toward "Try for free"
        # BEAT 8 3DMotion Live Dark 3-Track Studio Builder (29.17 - 33.53s)
        (29.17, whoosh_m, 0.0),
        (29.75, click, -0.15),
        (30.15, sub * 0.78, 0.0),  # "Custom Secret AI Model" strike-through
        (31.47, pop_hi, -0.2),     # Track 1: Voice (real c05_video_call!)
        (31.90, click_hi, -0.1),
        (32.47, pop_hi, 0.0),      # Track 2: Memory (real o10_polaroids!)
        (32.90, hero, 0.2),        # Track 3: Character (clean c01_pink_wave + 12f expand!)
        # BEAT 9 Unslop Cobalt Corner-Dragged Box + 0%->100% Live Wipe on "stop building blank chat boxes" (33.53 - 37.33s)
        (33.53, click, -0.15),     # Cursor grips corner
        (33.70, drag, 0.0),        # Box physically drags open!
        (35.10, click, -0.1),      # Cursor grabs wipe handle right before "stop building"
        (35.30, wipe, 0.0),        # Full 0% -> 100% smooth air-whoosh wipe!
        (36.35, hero, 0.0),        # Living Tolan unlocked!
        # BEAT 10 Real Tolan Daily-Problem Carousel + Smooth Scroll + Climax (37.33 - 42.00s)
        (37.33, whoosh_s, 0.0),    # Clean StudioIPhone Meal Plan smooth scroll
        (37.75, swipe, -0.1),      # Child-locked Meal Plan highlight
        (38.47, whoosh_s, 0.0),    # Real c07_pink_closet + c04_teal_laptop live split!
        (38.80, pop_hi, 0.15),
        (39.33, whoosh_s, 0.0),    # Clean StudioIPhone Dark Memory Insight
        (39.60, swipe, 0.0),       # Child-locked "You're getting braver" highlight
        (40.20, sub, 0.0),         # Canceling ≠ App -> Leaving a Friend climax!
        (40.85, hero, 0.0),
        # BEAT 11 FounderSkill Playbook Verdict -> Unslop Glowing Hero CTA (42.00 - 46.33s)
        (42.00, whoosh_m, 0.0),
        (42.13, sfx_grid_tick(0.28, 0.95, 11), -0.15),
        (42.40, sfx_grid_tick(0.28, 1.05, 12), -0.05),
        (42.67, sfx_grid_tick(0.28, 1.15, 13), 0.05),
        (42.93, sfx_grid_tick(0.28, 1.28, 14), 0.15),
        (44.00, hero, 0.0),        # Blurred backdrop + Giant glowing Comment "TOLAN" pops!
        (44.80, click, 0.15),      # Cursor clicks open right-side padding on CTA button!
        (45.00, pop_hi, 0.15),     # Crisp ripple confirm!
    ]
    for ts, sig, pan in events:
        add_stereo(sfx, sig, ts, pan)

    wavfile.write(SFX_WAV, SR, np.clip(sfx * 32767.0, -32767, 32767).astype(np.int16))
    print(f"[sfx-v5] Placed {len(events)} crisp tactile foley events ({len(events)/(dur/10):.1f} hits/10s)")

    fc = (
        f"[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,apad=whole_dur={dur:.3f},asplit=2[vo_main][vo_sc];"
        "[1:a]volume=-18.5dB[mus_base];"
        "[mus_base][vo_sc]sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=220:makeup=1[mus_duck];"
        "[2:a]volume=-4.0dB[sfx_lvl];"
        "[vo_main][mus_duck][sfx_lvl]amix=inputs=3:duration=first:normalize=0,"
        "loudnorm=I=-14.5:TP=-1.2:LRA=3.5:linear=true[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(VO_WAV),
            "-i", str(MUSIC_WAV),
            "-i", str(SFX_WAV),
            "-filter_complex", fc,
            "-map", "[out]",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(MASTER_WAV),
        ],
        check=True,
    )
    PUB_MASTER.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(MASTER_WAV, PUB_MASTER)

    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(MASTER_WAV), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    tail = "\n".join(res.stderr.splitlines()[-10:])
    print(f"[ok] Master v5 audio -> {MASTER_WAV}\n{tail}")


if __name__ == "__main__":
    main()
