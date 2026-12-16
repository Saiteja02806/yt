---
name: teja-chundu-reapi-magi2-video
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL ONLY. Complete workflow for generating natural
  talking-head presenter video clips via reAPI (reapi.ai) using a 2-stage multi-reference
  pipeline: (1) ByteDance Seedream 5.5 (`doubao-seedream-5-5`, $0.037/2K) for a relaxed
  dynamic half-body starting frame anchored on Teja's 4 real smartphone candid photos, followed
  by a mandatory manual approval gate, and (2) FINALIZED PRIMARY MODEL: Alibaba Wan 3.0
  (`wan3.0-video`, $0.117/s @ 1080P = 1440x1440, 4s = $0.47, `generation_type: "reference"`,
  `image_urls` JPG no-alpha + `audio_urls` real `eleven_v4` Teja hook MP3 + mandatory acoustic
  envelope onset-trim for 0.00s/0.0f lip sync, corr=0.968). Secondary option: `doubao-seedance-2.5-face`
  ($0.245/s 720p). MAGI-2 deprecated. NEVER show AI clips full-screen close-up.
  Not for Hidden Hands or Panic Lab.
---

# Teja Chundu: reAPI Multi-Reference Video Production (`Seedream 5.5` → `MAGI-2`)

Works with: `teja-chundu-avatar-identity-studio`, `teja-chundu-heygen-voice-audio` (provides ElevenLabs Indian English hook audio `hook_for_heygen.mp3`), `teja-style-drafting-board-studio`, `teja-style-swiss-documentary-math`, `teja-style-creator-story-pip`, `teja-style-apple-keynote-teardown`.

CLI Tools:
- Starting Frame Generator: `D:\teja-chundu\tools\reapi_seedream_startframe.py`
- Multi-Ref Video Generator: `D:\teja-chundu\tools\reapi_magi2_video.py`

---

## 1. Why This 2-Stage Video-Gen Pipeline Beats Legacy Photo-Avatar Lip-Sync (`E + U`, 02 Dec 2026)

Our forensic audit of legacy `HeyGen Avatar IV` (`frame0_face_zoom_audit.jpg`) proved two hard failure modes when animating a single stiff arms-down still photo:
1. **Identity Mutation Within 10 Frames:** Legacy `avatar_iv` bent Teja's straight horizontal eyebrows into thin curved arches, drooped eyelids, narrowed the nose, and substituted generic mouth/teeth whenever asked for real speaking momentum.
2. **Frozen Statue Torso + Repetitive Center Hands:** A single arms-down passport photo forced the shoulders to stay glued while only waving small synthetic hands in the middle of the chest.

**The reAPI `Seedream 5.5` → `MAGI-2` Multi-Reference Solution Fixes Both:**
- **Stage 1 (`doubao-seedream-5-5`):** Generates a **relaxed, dynamic half-body starting frame** (`2048×2048`, `1:1`) anchored directly on **4 real camera reference photos** (`REAL_CANDID_1..4` + glare-free approved still) — with shoulders relaxed, natural human skin, and **hands ALREADY poised near lower chest** ready to continue into natural momentum (ZERO stiff arms-down mugshot, ZERO painted mic blocking the chest!).
- **Stage 2 (`magi-2-reference-to-video`):** Sends **ALL FOUR required anchors together in ONE single 1080p native audio-video generation pass**:
  1. **`image_urls[0]`:** Teja's manually approved **clear starting frame** (rehosted permanently on `https://cdn.reapi.ai/...` directly from Stage 1),
  2. **`image_urls[1..4]`:** Teja's **4 real smartphone candid face-consistency photos** so MAGI-2 keeps exact straight eyebrows, eyes, glasses, nose, mustache, jaw, and skin across every head tilt and expression,
  3. **`audio_urls[0]`:** Teja's exact ElevenLabs Indian English audio clip (`2.0–30.0 s`, e.g., `hook_for_heygen.mp3` at `3.04 s`),
  4. **`prompt`:** Structured director prompt containing the **EXACT verbatim spoken words in quotes** + **second-by-second human body & hand momentum choreography** + **stationary tripod & steady studio wall lock**!

---

## 2. Verified Live `reapi.ai` API Contract & Pricing (`E`, 02 Dec 2026)

- **Auth:** `REAPI_KEY` loaded via `D:\teja-chundu\tools\env_loader.py` from `D:\teja-chundu\.env`, sent as `Authorization: Bearer <REAPI_KEY>`.
- **Check Balance:** `GET https://api.reapi.ai/api/v1/balance` (`1 credit = $0.001`).
- **Task Polling (Universal Async Pattern):** `GET https://api.reapi.ai/v1/tasks/{task_id}` every `2–3 s` until `status == "completed"` or `"failed"` (failed tasks auto-refund 100% of credits!).
- **Hard URL Rule (Platform-Wide):** Base64 and `data:` URIs are **rejected** by `reapi.ai`. All `image`, `image_urls`, `video_urls`, and `audio_urls` MUST be public `https://` URLs!
  - Local files (real candid photos, ElevenLabs MP3s) are hosted for **`$0.00`** via `upload_public_url()` (HeyGen `POST /v3/assets`, cached for 5 days in `D:\teja-chundu\brand\avatar\reapi_ref_urls.json`).
  - Seedream 5.5 outputs automatically return permanent `https://cdn.reapi.ai/...` URLs that feed straight into MAGI-2 without re-uploading!

| Stage | Endpoint | Exact Model ID | Live Price | Reference Limits & Status |
|---|---|---|---|---|
| **Stage 1: Starting Frame** | `POST https://api.reapi.ai/v1/images/generations` | `doubao-seedream-5-5` | **`$0.024`** (`1K`) / **`$0.037`** (`2K`) / **`$0.057`** (`2048×2048`) | `image`: up to **10** public HTTPS URLs — **APPROVED (`SF02`)** |
| **Stage 2: FINALIZED PRIMARY (`U`, 04 Dec 2026)** | `POST https://api.reapi.ai/v1/videos/generations` | **`wan3.0-video`** | **`$0.117 / sec`** @ `1080P` (`1440×1440` → **`4 s = $0.47`**) | **`generation_type: "reference"`** (NEVER mix `first_frame` + `audio_urls` → HTTP 400!), `image_urls` (≤10, **JPG no-alpha!**), `audio_urls` (≤5, `1–15 s`), `size: "1:1"`, `resolution: "1080P"`, `prompt_extend: false`. Prompt references: **`Image 1`..`Image 5`**, **`Audio 1`** (NO `@` prefix!). Verified `9.8/10` face lock & **`corr = 0.968` (`0.0f` lag)** after trimming `+0.08–0.09 s` onset! CLI: `D:\teja-chundu\tools\reapi_hook_bakeoff.py --models wan3` + `sync_wan3_v14.py`. |
| **Stage 2: Secondary Option** | `POST https://api.reapi.ai/v1/videos/generations` | `doubao-seedance-2.5-face` | **`$0.245 / sec`** (`720p`: `4 s = $0.98`) / **`$0.539 / sec`** (`1080p`: `4 s = $2.16`) | `omni_reference_task_type: "reference"`, `image_urls` (≤30), `audio_urls` (≤10), `size: "1:1"`, prompt tags `@Image 1` / `@Audio 1`. Best 2-hand gestures, but 2× cost & lower res (`960px`) vs Wan 3.0 (`1440px`). |
| **Stage 2: Deprecated Fallback** | `POST https://api.reapi.ai/v1/videos/generations` | `magi-2-reference-to-video` | `$0.08 / sec` @ `1080p` (`4 s = $0.32`) | **DEPRECATED (`U`):** Beaten decisively by `wan3.0-video` on face sharpness, skin realism, and hand motion. |

> **MANDATORY ACOUSTIC LIP-SYNC LOCK (`E + U`, 04 Dec 2026):** `wan3.0-video` typically adds a `+0.08–0.09 s` (`+2.4–2.7 frames`) speech-onset lead-in that Whisper masks by pinning Word 0 to `0.00 s`. **ALWAYS** run acoustic envelope correlation (`D:\teja-chundu\tools\sync_wan3_v14.py`) against the final VO WAV to trim the exact millisecond onset (and speed-match via `setpts` if VO was sped up) until **`RESIDUAL LAG <= ±0.01 s (±0.3 frames)`** before extracting 30 fps Remotion frames!

> **HARD FRAMING RULE (`U`, 04 Dec 2026 — LOCKED!):** Regardless of model, **NEVER punch in to a full-screen zoomed close-up!** Keep the finalized **Wan 3.0 (`1440×1440`)** clip cleanly inside the **LOCKED Bottom 50% (`50/50` edge-to-edge split, `Y = 960–1920 px`, `objectPosition: '50% 18%'`)** so BOTH your face AND active hand gestures stay clearly visible, then hard-cut directly into full-screen real product footage!

---

## 3. Stage 1 — Building the Perfect Starting Frame (`Seedream 5.5`)

**NEVER skip or rush the starting frame!** Every single flaw in the starting frame multiplies inside video generation:

1. **Always Anchor on Real Unedited Photos (4 Refs):**
   - `D:\teja-chundu\brand\avatar\identity_refs\WhatsApp Image 2026-12-01 at 2.21.33 AM.jpeg`
   - `D:\teja-chundu\brand\avatar\identity_refs\WhatsApp Image 2026-12-01 at 11.14.44 PM.jpeg`
   - `D:\teja-chundu\brand\avatar\ref_check\v1_f1.jpg` *(sharp real camera speaking frame)*
   - `D:\teja-chundu\brand\avatar\looks\teja_real_pixel_grey_noglare.jpg` *(glare-free lenses + black tee reference)*
2. **Mandatory Starting-Frame Anatomy Checklist:**
   - **Framing:** `1:1` square (`2048×2048`) **half-body from head (~10% headroom) down to lower torso/waist** — fits BOTH Style #1's 3-Layer Pop-Out CAD Box (`Y = 58%–100%`) AND Style #2/#3/#4's 50/50 split (`1080×960`) without vertical cropping!
   - **Hands & Posture Ready for Momentum:** Relaxed slight `~10°` candid torso angle, shoulders loose (NOT stiff passport shoulders!), **hands already naturally positioned near lower-chest height** in a casual open-palm ready-to-gesture pose (NEVER arms pinned straight down!).
   - **NO Painted Mic on Chest:** Leave chest unobstructed so hands move freely with zero mic distortion. (Add optional steady bottom-edge mic in Remotion *after* video gen if desired!)
   - **Face & Skin Lock:** Straight horizontal eyebrows, clear transparent thin-rim glasses with **zero lens glare**, exact mustache/stubble/jawline/hair, normal unretouched DSLR human skin tone.
   - **Background Lock:** Plain smooth matte medium stone-grey studio wall (`#96908B`, zero shelves/plants/lamps/headrests) so Remotion can cleanly alpha-matte Teja into Style #1's 3-Layer Pop-Out Box!
3. **HARD MANUAL APPROVAL GATE (`U`):**
   - Run `python D:\teja-chundu\tools\reapi_seedream_startframe.py` → generates 2 pose variants (`SF01_relaxed_hands_poised`, `SF02_direct_mid_gesture`) and saves `seedream55_startframes_approval.jpg` side-by-side against Teja's real candid photos.
   - **NEVER submit MAGI-2 until Teja manually inspects the starting frame and confirms 100% face likeness + posture!**

---

## 4. Stage 2 — The 4-Part `MAGI-2` Prompt & Payload Architecture

Every `magi-2-reference-to-video` call MUST combine ALL 4 elements cleanly (automated in `reapi_magi2_video.py`):

1. **`image_urls` (`5` images total):**
   - `[0]` = Approved `https://cdn.reapi.ai/...` starting frame (`SF01` or `SF02`),
   - `[1..4]` = Teja's 4 real face-consistency reference URLs (`REAL_CANDID_1..4`).
2. **`audio_urls` (`1` track, `2.0–30.0 s`):**
   - Exact ElevenLabs Indian English hook clip (`hook_for_heygen.mp3`, `192 kbps`, trimmed cleanly to sentence end, `>= 2.0 s`).
3. **Structured 4-Block Prompt (NEVER send a vague 1-sentence prompt!):**
   - **Block A — Starting Frame & Scene Lock:** *"Single continuous unedited 50mm studio camera shot starting directly from the exact half-body framing, plain matte stone-grey wall, plain black cotton t-shirt, and natural soft lighting of the first reference image."*
   - **Block B — Multi-Ref Face Identity Lock:** Explicitly locks straight horizontal eyebrows, focused eyes behind glare-free thin translucent glasses, exact nose, mustache, jaw, hair, and normal unretouched human skin across ALL reference images.
   - **Block C — Exact Verbatim Dialogue & Audio Sync:** Put the **exact spoken words in quotation marks** matching `audio_urls[0]` word-for-word (e.g., `He looks naturally into the lens and speaks clearly with tight accurate lip-sync matching the reference audio: "This little pink alien app makes almost a million a month."`).
   - **Block D — Timed Human Hand & Body Momentum + Camera Lock:** Break the 4 seconds into **3 explicit physical momentum beats** (`0.0–1.0s` lean + right-hand chest gesture → `1.0–2.2s` relaxed shoulder shift + asymmetric open hands + natural quick blink → `2.2–3.5s` subtle head nod + hands settling cleanly downward) + stationary tripod lock & steady wall!
4. **CLI Invocation:**
   ```powershell
   # Dry-run first (checks balance, audio duration, cost)
   python D:\teja-chundu\tools\reapi_magi2_video.py `
     --start-frame "https://cdn.reapi.ai/..." `
     --audio D:\teja-chundu\episodes\ep01-tolan-900k-three-design-tricks\audio\hook_for_heygen.wav `
     --spoken-text "This little pink alien app makes almost a million a month." `
     --out D:\teja-chundu\episodes\ep01-tolan-900k-three-design-tricks\assets\teja_magi2_hook.mp4 `
     --duration 4 --aspect-ratio 1:1

   # Run live ONLY after Teja approves the starting frame:
   # add --confirm-spend
   ```

---

## 5. Post-Generation Quality Gate (Mandatory Before Compositing Into Remotion)
1. **Watch the raw `1080p` MP4 via `read_file` AND extract an 8-frame zoom strip (`0.0s → 3.2s`)** comparing Frame 0, `0.8s`, `1.6s`, and `2.4s` directly against Teja's real candid photos.
2. **Verify 5 Hard Pass Criteria:**
   - **Face Consistency:** Straight eyebrows, nose, jaw, and skin stay locked to Teja from Frame 0 through the final frame (no stranger face drift!).
   - **Lip-Sync Alignment (HARD INVARIANT `U`, 03 Dec 2026):** Mouth shapes MUST match the exact spoken syllables of the FINAL `master_audio.wav` within **`±1 frame` (`<= 33 ms`)**. **NEVER** change voiceover speed/pacing after video generation and leave the presenter playing linearly (`localFrame={frame}`)! Either generate the presenter video *after* final VO pacing is locked, OR apply **piecewise word-anchor frame-time warping** (`interpolate(frame, newWordFrames, srcVideoWordFrames)`) accounting for any lead-in silence (`0.3–0.4 s`) and extraction `setpts` scale!
   - **Natural Body & Hand Momentum:** Genuine shoulder weight shift, natural asymmetrical hand arcs, clean 5-finger anatomy, believable eye blinks.
   - **Steady Wall:** Background matte grey wall stays rock-steady so Remotion alpha-matting for Style #1's 3-Layer Pop-Out Box works cleanly without edge flicker.
   - **Zero Uncanny Glitches:** No extra fingers, no melting glasses rims, no sudden zoom jumps.
