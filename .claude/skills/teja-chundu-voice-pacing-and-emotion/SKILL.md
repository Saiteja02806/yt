---
name: teja-chundu-voice-pacing-and-emotion
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL ONLY. Eliminates flat, uniform-pace AI voiceovers by enforcing
  measured human tempo curves, dynamic hook acceleration (4.5-5.0 syl/s in 0-4s), restrained ElevenLabs
  v3 emotion cues (ONLY where required), intentional pause contrast (50ms breathless chains vs 240ms
  twist beat-drops), and post-TTS per-beat speed/energy shaping. Calibrated directly from acoustic
  forensics of all 5 core reference videos in D:\yt_videos vs Ep 01. Use EVERY TIME before voicing or
  directing an ElevenLabs script and immediately after generating raw TTS audio.
---

# Teja Chundu: Human Voice Pacing, Speed Curves & Restrained Emotion

Works with: `teja-chundu-script-and-hooks` (writes the words), `teja-chundu-heygen-voice-audio` (`OJfgIS9kKMLqC7qEVxAA` clone & `-14.5 LUFS` mix), `resuable_resources/kit/shape_voice_pacing.py` (automated per-beat speed & pause shaper).

---

## 1. Acoustic Forensic Proof: Why Raw ElevenLabs Sounds "Flat Normal Pace" (`E`, 03 Dec 2026)

Direct acoustic measurement of all 5 core reference videos (`Unslop`, `BLA`, `Founder Skill`, `25 Claude Plugins`, `3D Motion Studio`) vs our single-pass Ep 01 voiceover (`vo_v3_tight.wav`) proved **4 exact mathematical gaps**:

| Measured Track | Total `syl/s` | **Hook (`0–4 s`)** | `4–12 s` | Mid | Late Twist | **Closer (Last `4 s`)** | **Pauses `>=120ms`** | Median Pause | **Dynamic `dB_std`** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `REF_Unslop` | `4.30` | **`4.50`** | `4.00` | `4.21` | `4.12` | **`5.25`** | `8` | `145 ms` | **`3.09 dB`** |
| `REF_BLA` | `4.41` | **`4.75`** | `4.25` | `4.36` | `5.98` | `4.25` | **`1`** | `160 ms` | **`2.39 dB`** |
| `REF_Founder` | `4.48` | **`4.75`** | `4.62` | `4.50` | `4.12` | **`4.75`** | `6` | `140 ms` | **`3.23 dB`** |
| `REF_25Plugins` | `4.71` | **`5.00`** | `5.12` | `4.79` | `4.12` | **`4.75`** | `10` | `155 ms` | `1.79 dB` |
| `REF_3DMotion` | `4.43` | `4.25` | **`4.75`** | `4.36` | `4.25` | **`4.75`** | **`4`** | `150 ms` | **`3.56 dB`** |
| **`OUR_Ep01_VO`** | `4.11` | **`3.50` (TOO SLOW!)** | `4.00` | `4.29` | `4.00` | `4.25` | **`15` (TOO MANY!)** | **`190 ms`** | **`1.71 dB` (TOO FLAT!)** |

### The 4 Core Truths Real Creators Use That Uniform TTS Destroys:
1. **The Opening 0–4 s MUST Be Faster, Never Slower!** Real creators sprint out of the gate at **`4.50–5.00 syl/s`** (`~215–240 WPM`) in the first 4 seconds to stop scrolling thumbs. Single-pass ElevenLabs started Ep 01 at **`3.50 syl/s`** (`188 WPM`) — **28% slower** than the references!
2. **Contrast Creates Human Realism (Fast ↔ Slow, Never Constant Speed):** Notice `Founder`, `25Plugins`, and `Unslop` ALL run a **W-shaped tempo curve**: **Fast Hook (`4.5–5.0`) → Settled Proof (`4.2–4.6`) → Deliberate Slower Twist/Weight (`4.0–4.15`) → Snappy Closer (`4.75–5.25`)**. Flat uniform `1.05×` stretching kills that human wave!
3. **Cut Sluggish Mid-Sentence Pauses in Half:** References average only **`4–8` pauses >= 120 ms** across an entire 40–45 s video (median `140–155 ms`). Ep 01 had **`15` pauses** (median `190 ms`, up to `340 ms`), making it sound like disconnected lines read off a sheet.
4. **Dynamic Energy Contrast (`dB_std 2.4–3.5 dB` vs flat `1.71 dB`):** Real creators lean in with slightly higher vocal presence on hooks & shocks (`+1.5 dB`) and drop slightly more grounded/intimate (`-1.0 dB`) on the secret/reframe twist!

---

## 2. The Mandatory Natural-Pace 5-Zone Blueprint (`U`, 03 Dec 2026 — Teja Approved!)

> **HARD RULE — NATURAL HUMAN PACE FIRST (ZERO BLANKET SPEED-UP!):**
> **NEVER** speed up 70–80% of a video at `1.12×–1.18×` on top of trimming pauses — stacking both shrinks a 50 s read to 40 s and makes the whole video feel rushed/sped-up!
> Instead, keep **~85% of Teja's voice at true natural `0.98×–1.01×` speed**, gently tighten **only** long awkward AI dead-air pauses (`> 175–200 ms` → `115–145 ms`), and add a subtle **`1.05×–1.07×`** lift **only** on 2 brief bursts (the 3 s opening Hook + a rapid 3-item list).

Every Teja Chundu script MUST be annotated with **5 explicit pacing zones** BEFORE voicing (whether voiced via `build_voice.py` API sections OR ElevenLabs v3 Web UI + `shape_voice_pacing.py`):

| Zone | Typical Window | Target `syl/s` | Post `atempo` (Max!) | Internal Gap Trim / Pause After | Vocal Energy & Emotion Rule |
|---|---|---:|---:|---:|---|
| **Z1 · Crisp Natural Hook** | `0:00 – 0:03.5` | **`4.20 – 4.60`** | **`1.05 – 1.07×`** | `>175ms → 115ms` / `130–140 ms` | **Natural forward energy (NEVER rushed!).** Crisp curiosity (`+0.8–1.0 dB` presence). |
| **Z2 · Natural Setup & Stats** | `0:03.5 – 0:15` | **`4.00 – 4.35`** | **`1.00×` (UNTOUCHED!)** | `>180ms → 125–130ms` / `150–160 ms` | **100% natural conversational speed.** Let Teja's real ElevenLabs phrasing breathe; clean punch on surprising numbers (`"70%"`, `"not teenagers"`). |
| **Z3 · Walkthrough & 3-Item List** | `0:15 – 0:28` | **`4.15 – 4.60`** | **`1.00–1.01×`** (only `1.05–1.06×` on rapid 3-item list!) | `>160–180ms → 105–125ms` / `130–145 ms` | **Effortless demo flow.** Subtle `1.06×` lift ONLY on chained lists (`"name it, pick its voice, and wake it up"`), drop straight back to **`0.98–1.01×`** on *"Now it feels yours"* and the popup line (`+0.9 dB`). |
| **Z4 · Grounded Twist / Reframe** | `0:28 – 0:41` | **`3.90 – 4.15`** | **`0.98 – 0.99×`** (natural calm weight) | `>190–200ms → 140–145ms` / **`200–240 ms` BEFORE twist** | **Calm builder authority (`-0.5 to -0.6 dB` intimate drop).** Natural breath before the lesson so it lands like a human mentor. |
| **Z5 · Clean Natural Closer / CTA** | Last `3.5–4.5 s` | **`4.20 – 4.50`** | **`1.02 – 1.04×`** | `>170ms → 115ms` / `220 ms` tail | **Warm, confident wrap (`+0.6 dB`).** Crisp ending with zero clipping on the final syllable. |

---

## 3. ElevenLabs `eleven_v4` High-Clone-Strength Emotion Markup Rules (`U`, Updated 04 Dec 2026)

Teja's finalized voice architecture (`5mnkcAlSCeRBsSWnA4Dl` PVC on **`eleven_v4`** with **`stability: 0.50`**, **`similarity_boost: 0.75`**, **`clone_strength: 0.96`**) solves the voice-likeness vs. emotion tradeoff:
- **Why Word/Subline Tags Are Mandatory at High `clone_strength`:** When `clone_strength` is set High (`0.95–1.00`) to lock 100% of Teja's real voice, unannotated lines come out flat/robotic. Placing **surgical inline `[emotion]` tags on every word, subline, or clause that needs emotional lift** unlocks genuine human inflection *without* losing Teja's real Indian English timbre!
- **Exact Calibrated Tag Palette (Natural Founder Storytelling — Zero Cartoon Over-Acting):**
  1. **Hook Shock (`Z1`):** `[amazed, energetic]` on the setup + `[excited]` right before the big payoff figure (`[amazed, energetic] This little pink alien app [excited] makes almost a million a month!`).
  2. **Assumption Shatter (`Z2`):** `[curious, leaning in]` → `[surprised, emphatic]` → `[matter-of-fact, clear]` → `[warmly, surprised]`.
  3. **Rhetorical Question (`Z2–Z3`):** `[curious, questioning]` → `[emphatic]` on the price/stat → `[skeptical]` on the free alternative.
  4. **Secret / Walkthrough (`Z3`):** `[confident, conspiratorial]` → `[engaging, conversational]` → `[warmly]` → `[softly, reflective]` on the emotional realization (*"Now... it feels yours."*).
  5. **Visual Climax (`Z3`):** `[emphatic, pointing out]` → `[intrigued]` → `[serious, lowered voice]` → `[emphatic, sharp]` on the punch phrase (*"less intelligent"*).
  6. **Grounded Reframe & CTA (`Z4–Z5`):** `[calm, grounded]` → `[clear, punchy]` → `[direct, confident]` → `[firm, urgent]` → `[earnest, passionate]` → `[softly, resonant]` → `[warmly, energetic]` on CTA.
- **VO-Only Speed-Up + Dynamic Fast/Normal Per-Beat Curve + `1.00×` Steady Music (`U`, 04 Dec 2026 — LOCKED!):**
  Because `eleven_v4` with high `clone_strength: 0.96` reads slightly slow on dramatic openings (`~150 WPM`), NEVER leave the entire video uniformly slow OR uniformly sped-up! Apply a **dynamic human speed curve** to BOTH the voiceover AND matched visuals/Wan 3.0 video in lockstep (keeping **`0.00 s` lip sync** and **`1.00×` steady continuous 122 BPM music** with zero tempo wobble!):
  - **FAST (`1.18×–1.24×` vs raw `eleven_v4`):** Opening **0–3.2 s Hook** (Wan 3.0 video + VO sped up together so lip sync stays `0.00 s` and hook lands crisp in `~3.0–3.2 s`!), Myth-Bust transition, Secret Bridge, 3-item demo chains, and the closing **CTA**.
  - **CRISP (`1.07×–1.12×`):** Fact/stat proofs, rhetorical questions, and punchy directives.
  - **NORMAL (`0.98×–1.04×`):** Emotional pauses & mic-drop punches (*"Now it feels yours"*, *"less intelligent if you stay free"*, *"Under the hood..."*, *"so canceling feels like leaving a friend"*).
  - Reference implementation: `D:\teja-chundu\tools\apply_dynamic_pacing_v14.py`!

---

## 4. Mandatory Script Delivery Format (Always Deliver Both Columns!)

Whenever writing or delivering a voiceover script to Teja, **ALWAYS** deliver:
1. **Clean ElevenLabs-Ready Script** with ONLY the `3–4` required emotion cues + explicit `[PACE: FAST 1.16x]` / `[PACE: SLOW 1.00x]` director notes cleanly separated so Teja knows *where* speed changes happen.
2. **A `pacing_zones.json` Block** ready for `shape_voice_pacing.py` (or `sections.json` for `build_voice.py`) specifying exact `tempo`, `gain_db`, and `pause_after_ms` per sentence!

---

## 5. Pre-Render Voice Pacing Verification Gate (Run Before Building Remotion!)

Run the acoustic check + **listen to the shaped VO MP3 via `read_file` AND preview it to Teja before full render**:
- [ ] **85%+ of speech stays at `0.98× – 1.01×` natural speed** (NEVER blanket `1.12×+` across the video!)
- [ ] **Selective bursts capped at `1.05× – 1.07×` MAX** (Hook & rapid 3-item list only — zero rushed/chipmunk feel!)
- [ ] **Dead-air hygiene:** Trim ONLY long awkward silences (`> 175–200 ms` → `115–145 ms`); keep natural breaths (`135–240 ms`) between beats so pacing feels human, not choppy.
- [ ] **Whisper Alignment Hygiene:** For VOs `>= 30 s`, split cleanly at a natural pause around `27–29 s` before calling Whisper-1 (`temperature=0`) so Whisper never truncates the second half.
- [ ] **Subtle vocal presence contrast:** `+0.8–0.9 dB` on Hook/Popup, `-0.5–0.6 dB` on Grounded Twist (never flat brick-wall monotony, never harsh pumping).

---

## 6. HARD INVARIANT: Audio-First Presenter Video Lip-Sync Lock (`U`, 03 Dec 2026 — NEVER REPEAT!)

> **CRITICAL LESSON (TEJA EXPLICIT FEEDBACK):** Whenever you speed up, slow down, trim lead-in silence, or swap the voiceover audio, **NEVER play the presenter character video linearly (`localFrame={frame}`) against the modified voice!** Speeding up the voice without speeding/warping the character video destroys lip sync immediately (e.g., `-390 ms` to `-700 ms` drift within 1.5 seconds).

**Mandatory Execution Rule (Every Single Episode):**
1. **Preferred Order (Audio-First):** Finalize & approve the paced voiceover (`vo_natural.wav`) **BEFORE** generating or filming the presenter hook clip (`Seedance 2.5` / `HeyGen` / real camera), so the character is lip-synced natively to the final speed.
2. **Mandatory Time-Warp Whenever VO Speed Changes After Video Exists:** If you adjust VO pacing or swap audio *after* a presenter clip already exists (speaking the same words):
   - Measure exact Whisper word timestamps on BOTH the presenter clip's native audio (`t_src`) AND the new final VO (`t_new`), plus exact speech-onset offset (`first_speech_s` — watch out for `0.3–0.4 s` silent lead-ins in generated clips!).
   - Compute exact piecewise linear frame mapping in Remotion (`hookLipSyncFrame = Math.round(interpolate(frame, newWordFrames, srcAlphaFrames))`) so **every single spoken syllable's mouth shape lands within `±1 frame` (`<= 33 ms`)** of the final audio!
   - **BANNED:** Passing `localFrame={frame}` to any presenter clip whose underlying audio differs in speed or lead-in offset from `master_audio.wav`.
