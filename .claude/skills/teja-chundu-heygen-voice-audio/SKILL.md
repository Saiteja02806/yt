---
name: teja-chundu-heygen-voice-audio
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL ONLY. Governs Teja's zero-camera secret-sauce pipeline:
  ElevenLabs personal voice clone narration with word-level timestamps, audio-driven 3-second
  HeyGen Avatar hook generation (zero voice seam), anti-uncanny framing rules, crisp UI
  micro-SFX design, subtle music bed ducking, and -14.5 LUFS mastering. Use after locking a
  script in teja-chundu-script-and-hooks and before building the Remotion timeline.
  Not for Hidden Hands or Panic Lab.
---

# Teja Chundu: HeyGen 3-Second Hook, Voice Clone & Audio Mix

Works with: `teja-chundu-script-and-hooks` (locked VO + SFX cues), `teja-chundu-remotion-production` (imports `master_audio.wav`, `timings.json`, and `heygen_hook.mp4`).
Measured reference baseline: `knowledge/teja-chundu/reference-study.md` (`-14.0` to `-15.8 LUFS`, `175–185 WPM`, `LRA 2.0–3.5 LU`).

## 1. The Zero-Seam Secret Sauce Order (NEVER Reverse This!)

**Rule #1 (`U`):** **ElevenLabs generates the FULL narration FIRST; HeyGen lip-syncs ONLY the sliced hook WAV.**
NEVER use HeyGen's built-in TTS voice for the first 3 seconds and ElevenLabs for the rest — viewers immediately hear the timbre/room-tone jump at `0:03` and smell AI!

```text
Locked Script
   │
   ▼
[1] ElevenLabs API (Teja Voice Clone) ──► Full Narration + Word Timestamps (timings.json)
   │                                           │
   ├──► Slice Beat 1 (0:00 → ~3.5s) WAV ──► [2] HeyGen Audio-Driven Lip-Sync (heygen_hook.mp4)
   │    (+ optional 2.0s bridge/outro WAV)      (Strip HeyGen's re-encoded audio on import!)
   │
   └──► [3] UI Micro-SFX + Soft Tech Bed ──► [4] Sidechain Mix & Master (-14.5 LUFS)
                                                   │
                                                   ▼
                                         Remotion Composition
```

## 2. Step 1 — ElevenLabs Professional Voice Clone Configuration (`U`, Updated 04 Dec 2026)
- **FINALIZED Primary PVC Voice ID (`U`, 04 Dec 2026):** Teja Chundu's Professional Voice Clone = **`5mnkcAlSCeRBsSWnA4Dl`** (`sai`, category: `professional`, fine-tuned for Eleven v4!). *(Legacy IVC fallback only if PVC account key unavailable: `OJfgIS9kKMLqC7qEVxAA` on `eleven_multilingual_v2`.)*
- **CRITICAL MODEL + `clone_strength` RULE (`E + U`, 04 Dec 2026):**
  - **ALWAYS use `model_id: "eleven_v4"`** with Teja's exact locked sliders:
    - `stability`: **`0.50`** (midpoint Creative ↔ Robust)
    - `similarity_boost`: **`0.75`**
    - **`clone_strength`: `0.96`** *(High — EXCLUSIVE to `eleven_v4` PVC! Calling `eleven_v3` omits `clone_strength` and drifts into a generic non-Teja accent!)*
  - **Mandatory Emotion Pairing:** Because `clone_strength: 0.96` locks 100% of Teja's real timbre tightly to his training samples, unannotated plain text sounds flat/robotic. **ALWAYS** place surgical word-, subline-, and beat-level `[emotion]` tags (`[amazed, energetic]`, `[curious, leaning in]`, `[surprised, emphatic]`, `[skeptical]`, `[softly, reflective]`, `[serious, lowered voice]`, `[calm, grounded]`, `[warmly, energetic]`) wherever emotional lift is needed!
- **VO-Only Speed-Up + `1.00×` Normal Music Rule (`U`, 04 Dec 2026):** If `eleven_v4` reads slightly slow on dramatic hooks, apply pitch-preserved `atempo` (`1.12×–1.18×`) **STRICTLY to the VO track** and speed-match the Wan 3.0 video (`0.00 s` lag) — **NEVER speed up the 122 BPM background music bed or SFX** (always mix music & SFX at `1.00×` normal speed!).
- **Credit-Safety Rule (`U`, locked 01 Dec 2026):** **NEVER run full-episode TTS on a draft or unapproved script!** Any voice, model, or pacing test MUST be **strictly `≤ 5 seconds` (1 short sentence, ~50–70 chars)** first. Only run full-episode TTS AFTER script sign-off.
- **API Key Hygiene:** Read strictly from `$env:ELEVEN_TEMP_KEY` / `$env:ELEVENLABS_API_KEY`. **NEVER write API keys into scripts, skills, or git files.**
- **Working Folder (C: Disk Rule):** All raw audio takes, WAVs, SFX stems, and video-gen clips live on **`D:\teja-chundu\<slug>\audio\`** — NEVER on `C:`.
- **Section Stitching & Pauses (hand-controlled, not model-guessed):**
  - Generate by beat (`[S1]` Hook, `[S2]` Anchor, `[S3]` Proof, `[S4]` Thesis, `[S5]` Kicker) passing `previous_text` and `next_text` so intonation stays continuous across cuts.
  - Trim leading/trailing dead air (`20 ms` head, `60 ms` tail).
  - Hand-insert crisp pauses:
    - Normal sentence break: **`0.15–0.22 s`**
    - After Hook (right on the `0:03.5` hard cut from HeyGen to full-screen UI): **`0.12–0.18 s`** (tight momentum!)
    - Before Founder Thesis (`"Here's where this breaks..."`): **`0.30–0.40 s`** (deliberate authority pause)
  - Output: `D:\teja-chundu\<slug>\audio\vo_clean.wav` (48 kHz, mono/stereo WAV) + `D:\teja-chundu\<slug>\audio\timings.json`.

## 3. Step 2 — HeyGen 3-Second Momentum Hook Setup (Anti-Uncanny Rules)

Why 3 seconds works: Reference R3 (`Elon SpaceX`) uses **2.0 s** of talking head total; R2 (`Claude One-Click`) uses **2.2 s** at the start. Inside a bottom-40% framed split-screen while the top 55% immediately animates, 2.5–3.5 seconds gives instant human brand trust with **zero uncanny-valley exposure**.

### Teja's Locked Avatar Realness Standard (`U`, 01 Dec 2026 — Face & Actions MUST Look Real!)
- **Hard Rule:** The opening 3-second face, blinks, micro-expressions, and hand gestures MUST look indistinguishable from a real filmed creator (matching the reference bar in `D:\yt_videos`). **NEVER ship a stiff, waxy, passport-photo AI avatar!**
- **Ranked Source Hierarchy (Best Realness → Good — Zero Expensive Camera/Studio Needed):**
  1. **Tier 1 (Recommended — Zero Filming Per Video, 95–98% Realness): HeyGen Video Digital Twin (Instant Avatar)** trained ONCE from a single **2-minute real smartphone video** of Teja speaking naturally with real hand gestures beside a bright window (even against a plain wall — replace/blur background into a clean shallow-DoF studio once!). Feed every episode's `hook_for_heygen.wav` into this Video Twin so real blinks, posture shifts, and hand movements carry over automatically.
  2. **Tier 1B (100% Realness — 15 Seconds Per Video): Real 3.5 s Phone Hook + Studio Background Pipeline** — record just the 11-word hook on a phone near window light, apply clean studio background blur/swap + cinema color grade + film grain in post, and sync clean audio.
  3. **Tier 2 (Only If Using Photo Avatar IV): Candid Directional-Light Portrait** — NEVER a flat passport headshot! Must have real skin texture, side window key light, relaxed torso with natural posture, dark crewneck/hoodie, shallow-DoF neutral studio background, and moderate/natural motion prompt (`never high/exaggerated` which warps hands/teeth).
- **Rotating Studio Looks & 100% Face Consistency (`U`, 02 Dec 2026 — Owned by `teja-chundu-avatar-identity-studio`):**
  - **NEVER reuse the same image, same black t-shirt, or same warm-lamp backdrop on consecutive videos!**
  - Follow **`teja-chundu-avatar-identity-studio`** before EVERY HeyGen render: pull Teja's multi-angle real face references (`D:\teja-chundu\brand\avatar\identity_refs\` + `raw\photo2_relaxed.jpg`), rotate a fresh outfit + architectural studio room from the 8-Look Matrix (verified anti-repeat in `looks_catalog.json`), pass the mandatory **6-Point Blind Face & Skin-Texture Audit**, and ONLY THEN send the verified studio frame + `hook_for_heygen.wav` into HeyGen Avatar IV!
- **NEVER upload raw neon green-screen (`#00FF00`) or frozen raised-hand poses directly into HeyGen!** Always pre-composite & relight onto a shallow-DoF studio backdrop FIRST (zero green hair spill, zero frozen mid-air hands).
- **Exact HeyGen Avatar IV Motion Prompt (Restrained Realism):** *"Speaking directly and calmly to camera like a real tech founder, subtle natural eye blinks, slight confident head nod on key words, relaxed shoulders, zero exaggerated mouth or hand movement, steady 50mm cinema camera."*
- **Optical Realness Finish in Remotion:** Apply subtle `1.00 → 1.025` push-in, `2%` fine film grain, balanced contrast/skin tone (never oversharpened AI HDR), and strict 100%-zoom check on **blinks, teeth, jawline, and hands** in Gate 2 before shipping.

### HeyGen Generation Rules
1. **Slice Hook Audio:** Export exact Beat 1 audio (`0.00 s` → end of Beat 1 word + `0.15 s` pad, typically `2.5–3.8 s`) to `D:\teja-chundu\<slug>\audio\hook_for_heygen.wav`.
2. **Audio-Driven Lip-Sync (HeyGen Avatar IV / Photo Avatar):**
   - Upload `hook_for_heygen.wav` directly to HeyGen (API or web studio).
   - Enable natural subtle head motion & hand gesture (`expressiveness: natural / moderate` — NEVER crank to "high/exaggerated", which warps teeth/hands!).
   - Export at `1080p`, `30 fps` → save as `D:\teja-chundu\<slug>\video\heygen_hook.mp4`.
3. **Mute HeyGen Audio Inside Remotion:**
   - In Remotion, play `heygen_hook.mp4` with `muted` (or `volume={0}`), aligned at frame `0` against `master_audio.wav`. That preserves studio-grade 48 kHz voice fidelity with zero compression drop at the `0:03.5` cut!
4. **Hard Caps:**
   - Opening HeyGen clip: **`2.2–3.8 seconds`**.
   - Optional mid-video thesis bridge or closing sign-off: **`≤ 2.5 seconds`** each, **`≤ 7.5 seconds` total avatar time per Short**.
   - **NEVER** zoom HeyGen to full-screen 1080×1920 close-up unless the specific clip passes a strict teeth/blink/jaw inspection at 100% resolution! Default to the **bottom-40% rounded card** (`width ~88%`, `height ~36–40%` of canvas) with subtle `1.00 → 1.03` scale drift.

## 4. Step 3 — Editorial Foley, Micro-SFX & Documentary Score (`E`, 02 Dec 2026)

Forensic audio review of `D:\yt_videos` (`SpaceX`, `Claude`) proved why synthetic arcade clicks & chiptune synth arpeggios scream *"coded animation"*:
- **Restraint = Luxury.** Real human editors keep SFX **whisper-subtle (`-12 to -16 dB` under voice)** and realistic (soft tactile mechanical ticks, muted paper/air shifts, quiet low cinema swells) — NEVER loud sci-fi beeps or repetitive 8-bit synth plucks!

### Required Editorial Foley & Micro-SFX Bank (`D:\teja-chundu\brand\sfx\`)
| Event | Sound Character | Level vs Voice | Notes |
|---|---|---|---|
| Odometer / Dot Fill | Soft muffled mechanical/wood tick | `-14 to -16 dB` | Gentle cadence, never sharp high-pitched chirp |
| Editorial Highlight Sweep | Subtle dry paper/ink brush | `-13 to -15 dB` | Short `120–160 ms`, organic |
| Scale Ring / Big Stat Land | Warm muffled cinema low-thump (`45–75 Hz`) | `-10 to -12 dB` | Felt more than heard |
| Real macOS Click (Mode A) | Authentic quiet trackpad tap (`< 30 ms`) | `-11 to -13 dB` | Crisp, zero synth tail |
| Hard Cut Accent (sparingly — max 3–4 per Short!) | Quiet soft air shift | `-14 dB` | Most cuts rely on the score & voice downbeat, NOT constant loud whooshes! |

### Music Bed Rules (`D:\teja-chundu\brand\music\`, Updated `E`, 02 Dec 2026)
Full audit of all 15 viral videos in `D:\yt_videos` proved that **ZERO viral winners use sleepy slow (`< 80 BPM`) sad piano!** Every single winner drives momentum with a crisp modern **`115–128 BPM`** groove:
- **Mode B (Brutal Tech Realities):** Crisp modern driving editorial pulse (`115–126 BPM` — tight pizzicato/plucked strings + punchy muted bass/percussion like `Nvidia Employees`/`Slow Wi-Fi`, OR sleek driving minimal synth-bass groove like `Jensen Huang`/`Tesla FSD`). **BANNED:** sleepy 60 BPM sad piano, chiptune arpeggios, loud EDM drops.
- **Mode A (Micro-Products / Experiments / Drafting-Board):** Snappy upbeat lo-fi funk / modern minimal tech groove (`115–128 BPM` like `3D Motion Studio` / `25 Claude Plugins` / `15 Google Tools`) paired with crisp **`Earshot`-style tactile UI foley** (`Touch`, `Keys`, `Air` micro-clicks at `-12 to -15 dB`).
- **Level:** **`-16 to -19 dB` below voice**, with gentle sidechain ducking (`-3 dB` dip during speech, blooming cleanly during `0.25–0.35 s` pauses and visual B-roll beats).
- **License safety:** Royalty-free / licensed tracks only.

## 5. Step 4 — Mastering & Audio Verification Gate
Before rendering the final Remotion video, run FFmpeg `ebur128` on `D:\teja-chundu\<slug>\audio\master_audio.wav` and confirm:
- [ ] Integrated loudness: **`-14.5 LUFS ± 0.5`** (target range `-14.0` to `-15.0`)
- [ ] True peak: **`<= -1.0 dBTP`** (zero clipping)
- [ ] Loudness Range (`LRA`): **`2.0–4.5 LU`** (up to `5.5 LU` on Mode B dramatic math Shorts)
- [ ] Zero silence gaps > `0.6 s` (except intentional 1-beat thesis pause)
- [ ] Hook WAV exact frame length matches `heygen_hook.mp4` duration (`±1 frame` at 30 fps)
- [ ] `timings.json` verified against spoken words at start, middle, and final word
