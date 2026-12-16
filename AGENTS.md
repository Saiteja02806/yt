# Workspace Rules — 3D Video & Shorts Production (`yt`)

Always apply these hard invariants in every session inside `c:\Users\chund\OneDrive\Desktop\yt`.

## 1. Hardware, Disk & RAM Invariants (RTX 4050 Laptop, 15.2 GB RAM)
- **Disk safety (`C:` has < 5 GB free; `D:` has ~34 GB free):**
  - **NEVER** store `.blend` files, FBX/GLB assets, HDRIs, textures, audio scratch WAVs, or rendered PNG frame sequences on `C:`. Put all working project data on `D:\` (e.g. `D:\<project>\`).
  - Copy **only** compact final MP4s (~5–15 MB) and JPG contact sheets to workspace folders on `C:`.
- **RAM safety (typically only 2–4 GB free RAM):**
  - **NEVER** build/import 15+ GLBs/FBXs and render Cycles in the **same** Blender process (`LLVM ERROR: out of memory`). Always run `build` (save `.blend` and exit) and `render` (fresh Blender process) as **two separate commands**.
  - For Cycles OptiX renders (**default for photoreal explainers**): set `sc.render.use_simplify = True` + `sc.cycles.texture_limit_render = "1024"`, lock **RTX 4050 `OPTIX` only** (explicitly disable AMD `HIP` & `CPU` — AND **MUST** re-call `cs.enable_optix_gpu(sc)` in Process 2 after `open_mainfile()` because Blender Preferences do NOT persist in `.blend`!), use **GPU `OPENIMAGEDENOISE`** (`RGB_ALBEDO_NORMAL`, `ACCURATE`, fallback `OPTIX`), `use_light_tree = True`, `diffuse_bounces = 4`, `use_persistent_data = False`, and render in RAM-safe auto-resuming chunks (`45` frames per Blender process).
  - For fast EEVEE Next preview/stylized renders (`720×1280` or `1280×720`): render in `145`-frame chunks with skip-existing resume logic.
- **Blender binaries & installed Tier-1 tools on this machine:**
  - Primary production renderer: `C:\tools\blender-4.2.3-windows-x64\blender.exe`
  - Poly Haven 5.x `.blend` → `.glb` converter only: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
  - Enabled Blender 4.2 extensions/add-ons: `archimesh`, `sapling_tree_gen`, `cell_fracture`, `antlandscape`, `extra_mesh_objects`, `extra_curve_objectes`, `rigacar` (`v8.3.0`), `blosm` (`v2.7.26`).
  - Cached 6,015-asset zero-login `.glb` fetcher: `.agents/skills/blender-hero-asset-and-environment-craft/scripts/asset_fetcher.py` (catalog & `.glb` cache on `D:\assets_library\models\objaverse\`).
  - Offline PBR Normal/Height/Curvature CLI (`DeepBump`): `D:\tools\DeepBump\.venv\Scripts\python.exe D:\tools\DeepBump\cli.py`.

## 1b. GLOBAL RENDER RULE — ALWAYS use the NVIDIA RTX 4050 (6 GB VRAM) fully (user, 29 Nov 2026)
Every render in this project (Blender EEVEE/Cycles, Remotion/Chrome, ffmpeg encodes where possible) runs on the **NVIDIA GeForce RTX 4050 Laptop GPU** and uses its 6 GB VRAM, without the user having to ask.
- **Prove it:** before and during every render run `nvidia-smi --query-gpu=name,utilization.gpu,memory.used --format=csv` and confirm `blender.exe` (or the renderer) is on the RTX; report it to the user. Never let a render fall back to the AMD iGPU or CPU.
- **Cycles:** `OPTIX` on the RTX only (HIP and CPU off), re-enabled in every fresh render process.
- **Fill the 6 GB:** one EEVEE process uses only ~1-1.5 GB and idles while loading, so render with **2-3 parallel Blender workers** (job list + `xargs -P 2`, extra worker on the reversed list; skip-existing frames prevent duplicates).
- **Free RAM first** (15 GB is the real limit): before any render longer than ~5 min, suspend heavy apps (Comet, Antigravity + language_server, ChatGPT, Spotify; never Claude or Wispr Flow) with NtSuspendProcess + EmptyWorkingSet, save their PIDs to the project's render folder on D:, and resume them when the render ends.
- **Do less work:** review passes at 16 EEVEE samples; re-render only the shots a fix touches.

## 1c. GLOBAL PRE-RENDER RULE — check every frame BEFORE any full render (user, 29 Nov 2026)
Never use a full render to discover mistakes. Before every full render run skill `.claude/skills/pre-render-check/`:
Gate 1 `frame_probe.py` on every built shot (seconds, no render), Gate 2 `preview_pass.py` (every frame at half size on
the RTX, sheets + preview.mp4 with voice), Gate 3 the written frame-by-frame checklist. Fix everything, then full-render
only the shots that changed.

## 2. Windows PowerShell 5.1 Hygiene
- **NEVER** chain commands with `&&` in PowerShell 5.1; use `;` or separate lines.
- **NEVER** pass complex multi-line Python via `--python-expr` (PowerShell mangles quotes); write scripts to `.py` files on `D:\` and invoke with `--python`.
- When diagnosing a failed Blender command, **NEVER** pipe through `Select-String` (it hides the real traceback/stderr). Run unfiltered (`Select-Object -Last 40`).

## 3. Mandatory Skill Routing (Activate Before Building!)
Read the matching skill's `SKILL.md` **before** writing scene/animation/render code:

| Task | Activate Skill |
|---|---|
| **General Camera Movement & Cinematography (ALL 3D & Video Engines):** Engine-agnostic shot grammar, 10 universal camera moves, 9:16 safe-zone framing, 180° continuity, and Three.js / Boris-3D / Blender translation rules | `.agents/skills/camera-movement-cinematography/SKILL.md` |
| Zelva-style illustrated stories or painterly palace shots, including image generation, start/end frames, and video generation | `zelva-system/SKILL.md` and `zelva-system/subskills/camera-movement-and-momentum/SKILL.md`. Consult the referenced frame archive before prompting. |
| 9:16 3/4 oblique cameras, DoF bokeh, handheld micro-drift, vertical canvas budget & Timeline Marker cuts | `.agents/skills/blender-cinematography-framing/SKILL.md` |
| Cycles OptiX + Nishita/volumetric skies, color palettes, `AgX` grade & 4-layer `ambientCG` grunge PBR textures | `.agents/skills/blender-color-materials-lookdev/SKILL.md` |
| Hero CC0 sourcing, front-gable architecture, 50K 3D GeoNodes grass, scalloped shorelines & 2-slab wall fracture | `.agents/skills/blender-hero-asset-and-environment-craft/SKILL.md` |
| 3D human characters, Mixamo retargeting, poses, grounding, zero cut-blur | `.agents/skills/blender-human-rig-motion/SKILL.md` |
| Facial emotion presets (ARKit 52), auto-blinks, eye darts, breathing, skin shading | `.agents/skills/blender-arkit-emotions/SKILL.md` |
| Voiceover-first 9:16/16:9 explainers, sentence-safe captions, whip-pans, SFX & chunk renders | `.agents/skills/blender-3d-explainer-production/SKILL.md` |
| Mandatory pre-render 3D/camera/asset/look-dev audits + post-render MP4/loudness/caption gate | `.agents/skills/blender-render-qa-gate/SKILL.md` |
| Rick's-style 3D cartoon character generation, 360° seamless hair/costumes, hats, props, expressions & animation rigs | `.agents/skills/ricks-character-generator/SKILL.md` |
| Rick's-style 3D background sets (Mode A dioramas & Mode B outlined rooms), dual-tone lighting & 3D VFX (sunbeams, dust, sparks, thermal glow, rage steam, DoF) | `.agents/skills/ricks-sets-and-3d-vfx/SKILL.md` |
| Legacy cartoon/stylized reference notes (when producing Ricks/toon channel only) | `.claude/skills/asset-quality/SKILL.md`, `.claude/skills/color-light-glow/SKILL.md` |
| **Telugu Shorts Anti-Repetition & Last-6-Videos Diversity Gate (`Last Move` / `Panic Lab` / `Hidden Hands`):** MANDATORY Step 0 before ANY new story idea or script — enforces zero overlap with the last 3 videos (setting, villain, hero, prop, genre) and a completely different plot/twist from the last 6 videos via `references/recent_videos_ledger.md` | `.agents/skills/telugu-story-anti-repetition/SKILL.md` |
| **Telugu Shorts Story Engine & 5-Agent Human-Simulation Panel (`Last Move` / `Panic Lab` / `Hidden Hands`):** Real 20–34 Telugu male audience playbook (`74.2% Male`, `29.7% 25–34M`), 6 winning story archetypes, and mandatory 5-agent blind parallel viewer simulation (`/50` gate, min `40/50` before voicing/animating!) | `.agents/skills/telugu-story-5-agent-panel/SKILL.md` |
| **Teja Chundu** personal brand positioning: **23-Year-Old Software Engineer & AI Builder Playbook** (`40/35/25` evergreen pillars: `40%` Real Career/AI Leverage Math, `35%` "I Built/Tested at 23" Experiments, `25%` Product & Young Solo-Builder Teardowns; zero late news, zero guru fluff) & 20-pt scoring | `.agents/skills/teja-chundu-brand-and-ideas/SKILL.md` |
| **Teja Chundu** reference-calibrated viral scriptwriting (3 modes from all 15 `D:\yt_videos\` transcripts: Mode A Swiss Doc `145–230w`, Mode B Story `190–280w`, Mode C Fast Tool `100–185w`; common-user clarity, Show-Don't-Tell, natural signpost bridges, honest caveat, zero AI-slop endings) | `.agents/skills/teja-chundu-script-and-hooks/SKILL.md` |
| **Teja Chundu** MANDATORY Pre-VO **Cold-Scroll Reality Red-Team Audit** (5 gates: Hook-to-Reward lock, Common-User clarity, Show-Don't-Tell human rhythm, Honest caveat + mode-matched length, Zero AI-slop closer — ZERO TTS/video before 5/5 PASS + Teja approval!) | `.agents/skills/teja-chundu-cold-scroll-audit/SKILL.md` |
| **Teja Chundu** natural human voice pacing & `eleven_v4` high-clone-strength word/subline emotion tagging (`VO-only` speed-up, `1.00×` normal music bed, chunked `<=28s` Whisper `temperature=0`, **Audio-First Acoustic Lip-Sync Lock**) | `.agents/skills/teja-chundu-voice-pacing-and-emotion/SKILL.md` |
| **Teja Chundu** natural presenter identity: normal human skin (ZERO AI face redraws), mandatory moving hands, 3-layer head-pop-out cutout, **NO full-screen AI close-up**, plain wall + black tee & manual approval gate | `.agents/skills/teja-chundu-avatar-identity-studio/SKILL.md` |
| **Teja Chundu** ElevenLabs PVC voice (`5mnkcAlSCeRBsSWnA4Dl` on **`eleven_v4`**, `stability=0.50`, `similarity=0.75`, **`clone_strength=0.96`**), 122 BPM `1.00×` groove, subtle foley & `-14.5 LUFS` mix | `.agents/skills/teja-chundu-heygen-voice-audio/SKILL.md` |
| **Teja Chundu** multi-reference presenter video gen via reAPI (**FINALIZED: Alibaba `wan3.0-video` `1440×1440`** `$0.117/s`, `generation_type: "reference"` + `SF02` JPG + 4 real face refs + `eleven_v4` audio + `0.00 s` acoustic onset lock; NO full-screen close-up) | `.agents/skills/teja-chundu-reapi-magi2-video/SKILL.md` |
| **Teja Chundu** master visual style router (pick 1 creator style per video), 13 banned AI-slop tells (NO fake CSS app UI, NO weak asset reuse — Ask Teja before building!), snappy curves & 9:16 safe zones | `.agents/skills/teja-chundu-motion-design-system/SKILL.md` |
| **Teja Style #1 — Drafting-Board CAD Studio** (`BLA`, `Founder Skill`, `25 Claude Plugins`, `3D Motion Studio`, `MAGI-2`, `Unslop`, `Private LLM`): 5 CAD themes, 3-layer pop-out speaker box (NO full-screen AI zoom!), 100% real high-density UI (`EDGE% >= 7.5%`) & 9 after-face effects | `.agents/skills/teja-style-drafting-board-studio/SKILL.md` |
| **Teja Style #2 — Swiss Documentary Math** (`SpaceX`, `Jensen Huang`, `Tesla FSD`, `Claude One-Click`): **LOCKED `50/50` edge-to-edge Wan 3.0 split hook (`Y = 960 px`)**, 40/15/45 B-roll/proof/200-wt monochrome math, 16:9 inset blur & macOS Dock | `.agents/skills/teja-style-swiss-documentary-math/SKILL.md` |
| **Teja Style #3 — Creator Story & PIP** (`Nvidia Employees`, `15 Google Tools`, `Slow Wi-Fi`, `GTA 6`): serif bridge beats, wrinkled-paper clippings w/ lime sweeps & bottom-left PIP `#01` lists | `.agents/skills/teja-style-creator-story-pip/SKILL.md` |
| **Teja Style #4 — Apple-Keynote Teardown** (`I Rebuilt Tolan`, 9:16-adapted): tinted aura halos + dark commercial cuts, `Decision 1` slide-offs, 1.0×→1.75× iPhone scroll zooms, 3D cards & drawn rings | `.agents/skills/teja-style-apple-keynote-teardown/SKILL.md` |
| **Teja Style #5 — Storyteller (Tactile 2.5D Cinema Documentary)** (`Angelo Manalo` ref): Teja live DSLR hook (`0:00–0:03.2`) → warm archival noir + single `#DC2626` crimson accent, multi-plane alpha cutouts with lens rack-focus, physical bordered photo prints on 3D tilted desks/maps, museum hairline leader pins + monospace name labels, manila price tags, red-string maps & selective condensed emphasis captions | `.agents/skills/teja-style-storyteller/SKILL.md` |
| **Teja Chundu** Remotion 4 + React 18 code-first build (Step 0 Real-Asset Gap Audit — zero fake CSS UI!), reusable kit & RTX 4050 rendering on `D:\teja-chundu\` | `.agents/skills/teja-chundu-remotion-production/SKILL.md` |
| **Teja Chundu** reusable asset vault (`c:\Users\chund\OneDrive\Desktop\yt\resuable_resources`): Step-0 asset lookup (real Apple PNG mockups via `<RealAppleDevice>`, avatar refs, music/SFX, fonts, kit), C: disk caps & end-of-episode promotion | `.agents/skills/teja-chundu-reusable-resources/SKILL.md` |
| **Teja Chundu** high-CTR 9:16 + 4:5 grid & 16:9 YouTube thumbnail/cover studio (3-Element Law, real app proof + `Seedream 5.5` natural face + 160 px squint test & manual gate) | `.agents/skills/teja-chundu-thumbnail-cover/SKILL.md` |
| **Teja Chundu** pre-render/post-render QA gate (0:03 seam, legibility, LUFS) & YT/LinkedIn/X growth loop | `.agents/skills/teja-chundu-qa-and-growth/SKILL.md` |
| **Teja Chundu** multi-agent micro-motion & edit forensics observer (6 fps strips + parallel subagents per reference video: cursor drags, box resizes, background pulls, zero-collision & highlight precision) | `.agents/skills/teja-chundu-micro-motion-observer/SKILL.md` |
| **Teja Chundu** daily video critic (80-pt blind reference scorecard, **10 Hard Auto-Rejection Vetoes**, min 68/80, compounding `improvement-log.md`) | `.agents/skills/teja-chundu-video-critic-and-improver/SKILL.md` |
| **Teja Chundu** fastest-growth engine, retention diagnostics, outlier mining & 10/20/30-video niche-pivot playbook | `.agents/skills/teja-chundu-growth-engine/SKILL.md` |

## 4. Simple 1-Shot Studio Pipeline & Non-Negotiable Quality Gates
1. **Simple 1-Shot = 1 Clean `.blend` Rule (DEFAULT for YouTube Shorts!):**
   - **NEVER jam 4–5 different environments + 4 characters into ONE giant monolithic `.blend`** where fixing one shot breaks another and renders take an hour.
   - Build **1 focused `.blend` per 3–4s shot** (`72–96` frames) with dedicated lighting, render fast (`24–32` Cycles OptiX samples + `setup_cinema_compositor()` = `~3–6 min` per shot), approve each shot visually, and assemble all approved shots with `stitch_shots.py` in 5 seconds!
2. **Downloaded Real Assets First & Zero Fragile Overcomplication:**
   - **NEVER code entire houses, rooms, vehicles, or complex heroes from raw Python cubes** when real `.glb` assets exist (`asset_fetcher.py` 6,015-model catalog, Poly Haven, Sketchfab CC0).
   - **Avoid fragile close-up realistic finger-grasping puzzles** — prefer clear hero prop/physics motion, X-ray/cutaway mechanisms, arrows, and wide/medium Mixamo human acting (keep `hand_grip_solver.py` only when explicitly requested).
3. **Visual Quality Floor (No Exceptions):**
   - **No dead-on 2D elevation cameras**, **no pinhole macro shots**, **no frozen mannequin statues** (every visible human breathes/moves via `add_living_character_life()` or Mixamo loops), **no box-wedge vehicles**, **no lollipop sphere trees**, **no unsplit gloomy skies**, and **no flat plastic hero materials**.
   - **Three.js / Panic Lab / Last Move Acting & Lip-Sync Floor (USER RULE):** NEVER ship a video with frozen static faces or stiff standing cutouts. Every speaking character MUST have **voiceover-synced talking-mouth animation** (rapid open/closed mouth cadence locked to spoken dialogue timestamps + natural blinks) and **continuous full-body acting** (head turns/nods, lean/sway, smooth `cue`/`pulse` arm gestures, and walking/stepping motion matching `Half-Moustache` & `Delivery-Alibi` quality).
4. **Gate 2.5 Fast Check + Gate 3 Video QA:**
   - Always inspect `1–3` Cycles still(s) + a fast Workbench motion check before rendering a full shot, and **never ship an MP4 without running `video_qa.py` AND watching the encoded MP4 via `read_file`**.
