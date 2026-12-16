---
name: blender-3d-explainer-production
description: >-
  Use whenever producing voiceover-first 9:16 or 16:9 3D narrative explainers
  ("Mildly Elsewhere" / "Zack D. Films" style) in Blender 4.2 EEVEE Next or
  Cycles OptiX. Enforces voiceover-first beat sync, sentence-safe captions,
  whip-pan camera choreography + whoosh SFX, architectural cutaways without
  sky/void leaks, real CC0 asset hygiene, and RAM-safe chunk rendering.
---

# Blender 3D Explainer Production Pipeline (Voiceover-First)

Complete end-to-end production runbook for viral 9:16 (`720×1280`) and 16:9 (`1280×720`) 3D Shorts on the RTX 4050 laptop. Pairs with `blender-human-rig-motion`, `blender-arkit-emotions`, and `blender-render-qa-gate`.

## 1. Phase 1 — Voiceover, Anticipation Micro-Pauses & Sentence-Safe Captions FIRST (Never Animate Before VO!)
Always generate audio and exact word timestamps **before** authoring a single Blender keyframe so every whip-pan, impact, and expression shift lands on the exact spoken syllable.
- **Narration Rhythm & Anticipation Pauses:** Write punchy cause-and-effect beats (`3–5` seconds per major visual revelation) and build a **`0.25–0.40 s` breath pause** right before a major impact or twist (e.g., right before *"it crumples."* or *"A full one won't budge."*), so the viewer's eye registers the hand wrapping the can *before* the crush snaps!
- **Audio-Motion Lock:** Place whoosh SFX **strictly** on real physical camera dives / whip-pans (`build_continuous_speedramp_cam()`), NEVER on static hard cuts! Layer physical Foley impacts (thud, concrete crack, aluminum crunch) locked to the exact frame of `add_impact_camera_shake()`.

Use [scripts/voiceover_captions.py](./scripts/voiceover_captions.py):
```powershell
python ".agents\skills\blender-3d-explainer-production\scripts\voiceover_captions.py" --beats beats.json --out-dir D:\my-short\audio --voice en-US-BrianNeural --rate "+7%"
```
- **Why this script exists (eliminates caption run-ons forever):** `edge-tts` `WordBoundary` events strip punctuation (`. , ! ?`), which caused captions like `"the river could Soaked"` to fuse sentences together. This script aligns every `WordBoundary` token back against the original punctuated `beats.json` so **every caption card breaks strictly at sentence punctuation and beat boundaries** (`2–4` words max, crisp white `Segoe UI Semibold` with dark outline, `PlayResX=720 PlayResY=1280`, `MarginV=215`).

## 2. Phase 2 — Real Asset Craft & Poly Haven GLB Hygiene
- **Never ship blocky placeholders when CC0 assets exist:** Prefer real CC0 models (Poly Haven `.glb` converted via Blender 5.3, BlenderKit, Sketchfab CC0) for vehicles, furniture, trees, and tools. For stylized procedural props, follow `.claude/skills/asset-quality/SKILL.md` (curved profiles, beveled edges, `shade_smooth`, per-part PBR materials).
- **Mandatory Poly Haven `.glb` cleanup on import:**
  - Strip Blender rig widgets / stray helpers: delete any object matching `wdg_`, `icosphere`, or `no_key`.
  - Filter multi-fitting catalog kits (`modular_industrial_pipes_01.glb`) to clean pieces (`pipe01`, `pipe02`, `pipe08`) so loose elbows don't float.
- **Texture orientation rules (eliminates stripes & seams):**
  - Corrugated / metal wall panels: tile horizontally ONLY (`Mapping.Scale = (N, 1.0, 1.0)`) so there is no mid-wall horizontal UV cut seam.
  - Brick / cinderblock shaders on procedural cutaway walls: map `Object` coordinates strictly to `(Y, Z)` for X-facing walls and `(X, Z)` for Y-facing walls so mortar courses stay horizontal even when walls deform/bow.
- **Smooth shading rule:** Always apply smooth shading (`for p in obj.data.polygons: p.use_smooth = True`) + `subdivisions >= 3` on trees, clouds, soda cans, tires, hoses, and curved props.

## 3. Phase 3 — Simple 1-Shot = 1 Clean `.blend` Production (DEFAULT for YouTube Shorts!)
**Never jam 4–5 disconnected sets into one giant fragile `.blend`!** Follow the real studio Shorts workflow:
1. **1 Shot = 1 Focused `.blend` (`3–4s`, `72–96` frames):**
   - Each shot has its **own clean lighting, exposure, and camera** — fixing lighting on Shot 1 can NEVER blow out Shot 3!
   - Renders fast (`~3–6 min` per shot at `24–32` Cycles OptiX samples + `cs.setup_cinema_compositor()` film grain/halation/grade) so you watch finished moving shots immediately instead of waiting an hour.
2. **Asset-First, Zero Box-Coding:** Always pull real hero `.glb` models from `asset_fetcher.py` (`6,015` cached Objaverse models), Poly Haven, or Sketchfab CC0 rather than hand-coding houses/rooms/vehicles in Python.
3. **Storytelling Over Fragile Complexity:** Avoid close-up realistic finger-grasping puzzles (which break constantly). Show clear hero objects, X-ray mechanisms, animated arrows/pressure highlights, clean camera moves (`camera_rig.py`), and wide/medium Mixamo human loops!
4. **5-Second Multi-Shot Assembly (`scripts/stitch_shots.py`):**
   - Once individual shot clips (`s1.mp4`, `s2.mp4`, ...) are visually approved, stitch them with synced voiceover + SFX (`-14 LUFS`) + burned sentence-safe captions via `scripts/stitch_shots.py`.
5. *(For single-location continuous camera dives only: use `cr.build_continuous_speedramp_cam()` + `cr.key_visibility_toggle()` in one unified coordinate frame, verified via Gate 2.5 `playblast_preview.py` first.)*

## 4. Phase 4 — Engine Selection, RAM Safety & Audio Mastering
- **Engine choice:**
  - **Blender 4.2 `BLENDER_EEVEE_NEXT`** (`taa_render_samples = 32`, `use_raytracing = True`, `use_shadows = True`, `AgX - Medium High Contrast`): **`~1.3s/frame`** on RTX 4050 (`~9 min` for 17s, `~38 min` for 71s). Best default for bright sunlit architectural/diagram explainers.
  - **Blender 4.2 `CYCLES` OptiX** (`samples = 24`, `OPTIX` denoiser `RGB_ALBEDO_NORMAL`, `texture_limit_render = "1024"`): **`~4.5–5.7s/frame`** on RTX 4050. Best for dark volumetric drama / sparks / photoreal skin close-ups.
- **Build-then-Render separation (mandatory on 15.2 GB RAM laptop):**
  - Save `.blend` and exit Blender in the build script.
  - Render in a **fresh Blender process** in RAM-safe auto-resuming chunks (`145` frames EEVEE / `45` frames Cycles) writing all PNGs to `D:\`.
- **Audio target:** Mix voiceover + whip-pan whooshes + impact/material Foley + subtle bed, normalize strictly via FFmpeg `highpass=f=35,loudnorm=I=-14:TP=-1.0:LRA=7`, and verify with `video_qa.py`.

## 5. Common Mistakes (Never Repeat)
| Mistake We Made | Root Cause | Permanent Fix |
|---|---|---|
| Captions ran across sentences (`"the river could Soaked"`) | `edge-tts` strips punctuation in `WordBoundary` events | Always use `scripts/voiceover_captions.py` beat/punctuation alignment |
| Set A's green lawn poked into Set B's cutaway (`s3`) | Set A lawn was `30 m` wide (`x = -15..+15`) overlapping Set B (`x = 13`) | Check all ground-plane X bounds against neighboring sets |
| Floating vertical water streaks on bowed wall (`s4`) | Flat un-subdivided boxes placed at static X beside curved wall | Parent/deform streaks on the wall mesh itself or use shader wetness |
| Blue sky sliver above basement wall + teal void below cutaway | Wall height stopped `0.23 m` short of subfloor; no earth base below `z=0` | Wall top = subfloor bottom; add `DeepEarth` box `z = -4.0..0.0` |
| `LLVM ERROR: out of memory` during render | Imported 30 GLBs + ran Cycles render in the same Blender process | Always run `build` and `render` in separate Blender processes + `1024px` cap |
| Caption bled `~0.15s` across shot cut (`"locked shut."`) | Spliced separate Part 1 + Part 2 VOs instead of cutting shots from one continuous VO | Always generate **ONE single continuous VO first**, cut shots on sentence pauses (`+2–3` frame buffer), and clamp every caption end `<= shot_end - 0.04s` |
| Passing vehicle blocked the reveal prop (`f82`) | Car parked inside the camera's sightline cone before punchline beat | Clear moving props completely out of camera cone `15–20` frames before the reveal; verify via 3-still strip |
| Saturated blue water / glacier ice clipped to chalky white | Emissive `Strength > 1.5` clips under `AgX - Punchy` | Keep rich colored water/ice `Emission Strength = 0.50–0.65` with deep saturated Base Color |
| Dark black air slit beside cutaway vertical pipe | Left `2–3 cm` margin between cutaway soil/floor and pipe | Seat cutaway soil/concrete flush or slightly overlapping against pipes (`0` air gap) |
| Winter snow looked warm beige-tan | Low Nishita `sun_elevation` (`18°`) casts golden-hour orange light | For winter/cool scenes use `sun_elevation >= 32°`, `sun_intensity ~0.5`, `ozone_density 6–7`, plus cool blue area fill |
| Smooth procedural snow blob looked like floating pancake on `.glb` | Placed primitive icosphere on top of a detailed photoreal `.glb` | Never stick smooth blobs on photoreal `.glb`s; use matching-detail meshes or fine particles only |
| Expanding ice core poked out of closed hydrant before crack frame | Scaled internal core larger than outer shell before impact frame | Keep internal burst/fracture cores strictly inside hull radius until `1–2` frames before fracture |
| Discovered visual errors after 20+ min full render | Skipped pre-render Cycles visual check | Always render a `~10s` `540×960 @ 24 samples` 3-keyframe Cycles strip per shot BEFORE any full-res render |
| Cycles accidentally rendered on CPU or failed after `open_mainfile` | Blender GPU device preferences do not persist in `.blend` files | Always call `cs.enable_optix_gpu(sc)` in Process 2 after `open_mainfile()` and verify `blender.exe` via `nvidia-smi` |
| Flowing water looked like "big blue balls" tumbling down a pipe | Used oversized stretched icosphere slugs (`2.2–3.8 cm`) on top of water ribbon | **Never use big spheres for flowing water!** Drive continuous liquid motion with **UV/Noise-scrolled foam streaks + animated wave bump** along the pipe ribbon, plus tiny micro-bubbles (`<= 0.6 cm`) only |
| Rising toxic gas looked like a string of "green pearls/beads" | Placed spaced spherical puffs along pipe centerline | Use a **continuous noise-scrolled volumetric/shader smoke ribbon** inside the pipe airspace + subtle curved arrows — never discrete spherical beads |
| Pouring water looked like a rigid straight blue stick poking above rim | Used a straight primitive cylinder extending above bowl/rim | Build pouring streams as a **tapered curved ribbon tucked cleanly inside the rim/outlet**, with animated scrolled ripples + micro-splash droplets |
| Cutaway hero `.glb` had jagged sawtooth edge | Deleted faces by center coordinate (`fc.z < Z`) instead of slicing geometry | Always cut `.glb` heroes cleanly with `bmesh.ops.bisect_plane` before deleting the front cutaway faces |
| Rising water clipped outside curved pipe or looked hollow on top | Moved curved water mesh vertically or clipped top without a liquid surface cap | Animate rising/advancing pipe liquid via a **World-X/Z shader clip node** paired with a **horizontal glossy meniscus disc** at the waterline |
| Continuous water/wind SFX competed slightly with narrator speech | Left rushing noise SFX too loud in the `1.5–4 kHz` voice band | Duck continuous rushing SFX **`-14 to -18 dB` below VO** and low-pass/notch `1.5–4 kHz` so narration consonants stay razor-clear |
| Consecutive cutaway shots felt slightly like a zoom jump-cut | Shot 3 pulled back out after Shot 2 ended zoomed in tightly | Follow a purposeful progression across consecutive cutaway shots (wide → medium → tight, or a deliberate `~25–30°` angle shift) |
