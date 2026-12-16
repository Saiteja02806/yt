---
name: teja-chundu-remotion-production
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL ONLY. Governs the Hybrid Pro-Editor Remotion 4 + React 18
  pipeline on the NVIDIA RTX 4050: combining 35-40% real documentary photography/B-roll plates
  (graded + Ken Burns + 35mm grain), 15% full-bleed authentic news/data proof screens (solid
  inverted highlights), and 45% Swiss monochrome or tactile OS motion graphics — with offline
  cached local woff2 fonts, physical slot-machine digit reels, AE-style single-camera zoom
  continuity, hard downbeat cuts (zero CSS blur wipes), and D:\teja-chundu\ disk layout.
  Use whenever building, coding, or rendering a Teja Chundu video. Not for Hidden Hands or Panic Lab.
---

# Teja Chundu: Hybrid Pro-Editor Remotion Production Pipeline

Works with: `teja-chundu-motion-design-system` (Pro-Editor laws), `teja-chundu-heygen-voice-audio` (`master_audio.wav`, `timings.json`, `heygen_hook.mp4`), `teja-chundu-qa-and-growth` (Gate 1 & Gate 2).
Forensic study: `knowledge/teja-chundu/frame-by-frame-forensics.md`.
Hardware rules: `AGENTS.md` (§1, §1b, §2).

## 1. The Hybrid Pro-Editor Formula (Why It Never Looks "Coded")

Pure 100%-code animation looks like a web dashboard. Pure generative AI video garbles text and numbers.
**Senior human editors win by fusing 3 distinct visual mediums inside ONE Remotion timeline:**

| Visual Layer | Share of Runtime | How We Produce It Locally | Quality Bar |
|---|---|---|---|
| **1. Documentary Photo / Video B-Roll Plates** | **35–40%** (Mode B) / 10–15% (Mode A) | Real CC0/editorial photography, public footage, or bespoke photoreal documentary stills (data centers, silicon wafers, power grids, engineers, founders) graded with a cohesive **documentary film look + subtle 35mm grain + calm `1.00 → 1.07` Ken Burns motion** | Must look shot on a real cinema camera (natural shadows, real lens bokeh, zero glossy AI CGI look). |
| **2. Full-Bleed Authentic Proof Screens** | **15%** | Edge-to-edge `1080px` realistic news articles (real masthead typography, reporter bylines, dense serif columns) or zoomed dark financial tables — animated with **solid `#000`/`#FFF` inverted line-by-line highlights** | Zero floating fake browser chrome, zero cartoon traffic-light dots, zero bolted-on CSS summary banners. |
| **3. Swiss Monochrome / Tactile OS Motion Graphics** | **45%** (Mode B) / 70–85% (Mode A) | Pure `#000000` + `Inter ExtraLight/Light (200–300)` + physical slot-machine digit reels + orbiting dot-to-slice proofs + organic radial constellations (Mode B), OR tactile macOS desktop + persistent Dock + single-camera zoom continuity (Mode A) | Zero neon glows, zero chunky Tailwind cards, zero CSS `filter: blur()` wipes. |
| **4. Human Anchor (HeyGen Avatar IV)** | **5–8%** (`0:00–0:03.2`) | Pre-lit studio frame (`teja_lookA_dark_mic.jpg` or `teja_lookB_bright_office.jpg`) driven by exact ElevenLabs `hook_for_heygen.wav`, composited muted full-width in bottom 50% | Zero audio seam at cut; restrained natural motion. |

---

## 2. Hard Engineering & Resource Rules Learned From Production (`U + E`, 02 Dec 2026)

0. **MANDATORY STEP 0 — REAL-ASSET GAP AUDIT & ZERO FAKE CODED APP UI (`U`, 02 Dec 2026 — HARD GATE!):**
   - **PERMANENTLY BANNED:** Coding fake app UI screens in React/CSS (`GenericGreyChatbotMock`, homemade purple paywalls, chat bubbles pasted on JPEGs, fake iOS push notifications, empty 4-box grey `"AI Chat App #1..4"` wireframes) OR reusing unrelated/weak screenshots (`duolingo_shot_01` with no owl) OR recycling the same commercial clip 3 times to cover missing footage!
   - **BEFORE writing a single line of Remotion TSX or generating audio:** Build a beat-by-beat **Real-Asset Gap Audit Table** showing (a) which exact real video timestamps / real verified captures we ALREADY have, and (b) **EVERY missing real asset we need — AND EXPLICITLY ASK TEJA FOR THEM FIRST** (or rewrite/trim the script so 100% of beats run on real high-craft footage!).
   - **Target Visual Detail & Velocity Bar (Forensic Measured vs `D:\yt_videos`):**
     - UI Detail Density **`EDGE% >= 7.5%`** (ref mean `8.82%` — achieved by displaying crisp, large, real screen recordings & real interfaces on a cohesive calibrated CAD canvas instead of muddy dark blur!).
     - Motion Curves: **BAN flat linear `interpolate()` crawls!** Use snappy `Easing.bezier(0.16, 1, 0.3, 1)` or overshoot `spring({damping: 14, stiffness: 260})` over `6–12 frames`, median shot **`1.3–1.9 s`**, dead seconds **`< 12%`**.
     - Captions & Foley: Bold **`54–62 px` word-by-word pop captions** (`3-frame` snap-in per word) + **`16–22` crisp tactile SFX/audio hits per 10 s**!
   - **HARD FRAMING BAN (`U`):** NEVER punch in to a full-screen zoomed close-up of an AI-generated presenter clip! Keep it strictly inside the lower half / 3-Layer Pop-Out Box (`Y = 58%→100%`).
1. **100% Offline Local Fonts (NEVER fetch Google Fonts at render time!):**
   - All brand `.woff2` files (`Inter 200/300/400/600/700`, `Instrument Serif Italic`, `JetBrains Mono`) live locally in `D:\teja-chundu\studio\public\fonts\` with relative `./font_*.woff2` URLs in `brand-fonts.css`.
   - Inject `<link rel="stylesheet" href={staticFile('fonts/brand-fonts.css')} />` **synchronously without top-level `delayRender()`** — eliminates Remotion multi-worker tab timeouts 100% permanently!
2. **Pre-Bundle Once Before Stills or Multi-Shot Checks:**
   - Always run `remotion bundle src/index.ts --out-dir="D:\teja-chundu\tmp\remotion-bundle"` ONCE, then render all stills/clips from that cached bundle (5–10× faster!).
3. **Hard Disk & Junction Setup (Protect `C:`):**
   - `D:\teja-chundu\studio\node_modules` is NTFS-junctioned (`mklink /J`) to the workspace's existing Remotion 4.0.290 install (0 MB duplicate bloat on `D:`, zero writes to `C:`).
   - Always redirect `$env:TEMP = "D:\teja-chundu\tmp"` and `$env:TMP = "D:\teja-chundu\tmp"` before every bundle/render.
4. **RTX 4050 GPU Lock:**
   - `D:\teja-chundu\studio\remotion.config.js` pins `C:/Program Files/Google/Chrome/Application/chrome.exe` + `--gl=angle`. Confirm via `GpuCheck` still (`NVIDIA GeForce RTX 4050 Laptop GPU`) and `nvidia-smi` before/after renders.
5. **Real Cutting Discipline (Zero CSS `filter: blur()` Wipes):**
   - Cut cleanly on spoken downbeats (`timings.json` word starts).
   - Inside scenes, animate continuous **physical transformations** (slot-machine vertical digit reels, dots morphing into hollow squares, `$1.2B` dot flying onto the `$100B` perimeter and compressing into a `1.2%` arc slice, AE-style camera pan/zoom across one continuous canvas).
   - Target **10–14 visual shots per 44 s Short** (`avg 3.2–3.8 s` per shot) so the viewer's eye stays locked effortlessly.

---

## 3. Directory & Reusable Kit Architecture (`D:\teja-chundu\`)

```text
D:\teja-chundu\
├── brand\
│   ├── avatar\              # Locked pre-lit studio frames (teja_lookA_dark_mic.jpg, teja_lookB_bright_office.jpg)
│   ├── sfx\                 # Whisper-subtle realistic foley & UI ticks (no arcade beeps!)
│   └── music\               # Warm organic documentary score / subtle editorial beds
├── studio\
│   ├── remotion.config.js   # Chrome -> RTX 4050 (--gl=angle)
│   ├── public\
│   │   ├── fonts\           # Local offline Inter (200-700), Instrument Serif, JetBrains Mono woff2
│   │   ├── avatar\          # Master studio frames
│   │   └── broll\           # Episode documentary photography / B-roll plates
│   └── src\
│       ├── kit\
│       │   ├── theme.ts                 # Offline local fonts + Swiss Monochrome & Tactile Desktop tokens
│       │   ├── DocumentaryPlate.tsx     # Real-photo/video B-roll + cinema color grade + Ken Burns + 35mm grain + negative-space editorial titles
│       │   ├── SplitHookCanvas.tsx      # 0:00-0:02.5 50/50 split (Top: real documentary visual + bold seam kinetics; Bottom: edge-to-edge speaker)
│       │   ├── EditorialArticle.tsx     # 100% full-bleed realistic news/brief page + solid inverted #000/#FFF line-by-line highlight
│       │   ├── SwissMathKit.tsx         # Recurring B&W circular SubjectAnchor, vertical SlotMachineOdometer, DotToSquareMorph, OrbitToSliceProof, OrganicConstellation, StarfieldOutro
│       │   ├── TactileDesktopKit.tsx    # Mode A warm macOS desktop, persistent Dock, inverted X-post card, AE-style virtual camera stage
│       │   └── EditorialCaptions.tsx    # Restrained 38-42px captions (pure white on black, compact translucent dark pill on bright/B-roll)
│       └── episodes\<slug>\
├── episodes\<slug>\         # script.md, sections.json, audio/, video/, checks/, out/
├── tools\                   # build_voice.py (--test / --full), mix_episode_audio.py, render_gate1_sheet.ps1
└── tmp\                     # TEMP, TMP, and cached Remotion bundles
```

---

## 4. Fast RTX 4050 Render Commands (PowerShell 5.1)

```powershell
$env:TEMP = "D:\teja-chundu\tmp"; $env:TMP = "D:\teja-chundu\tmp"
nvidia-smi --query-gpu=name,utilization.gpu,memory.used --format=csv
Set-Location "D:\teja-chundu\studio"
& ".\node_modules\.bin\remotion.cmd" bundle src/index.ts --out-dir="D:\teja-chundu\tmp\bundle"
# Full 1080x1920 30fps render (~2-3 min on RTX 4050)
& ".\node_modules\.bin\remotion.cmd" render "D:\teja-chundu\tmp\bundle" <EpisodeComp> "D:\teja-chundu\episodes\<slug>\out\final.mp4" --gl=angle --concurrency=2 --codec=h264 --crf=18 --pixel-format=yuv420p
```
- If free RAM drops under 2.5 GB, use `--concurrency=1`.
- Audio-only tweak (zero re-render!): `ffmpeg -y -i draft.mp4 -i master_audio.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest final.mp4`.
