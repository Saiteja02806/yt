---
name: blender-render-qa-gate
description: >-
  MANDATORY quality gate to run BEFORE every full Blender animation render and
  AFTER every MP4 encode. Automatically detects character-vs-furniture
  overlaps, hand/prop clipping along travel paths, blocked camera sightlines,
  flat-shaded curved meshes, cut-frame motion-blur hazards, decode errors,
  loudness drift, and sentence-run-on captions so repeated mistakes never
  reach the user.
---

# Blender Pre-Render & Post-Render QA Gate

No full animation render starts until **Gate 1 + Gate 2 + Gate 2.5 (Moving Motion Playblast)** pass, and no finished video is presented to the user until **Gate 3** passes.

## Gate 1 — Automated 3D Scene, Camera, Asset & Look-Dev Audits (Run Inside Blender Before Stills/Render!)
Run ALL FOUR pre-render `.blend` audits before rendering any animation:
```powershell
# 1A. Overlaps, hand-prop travel clipping, sightlines, smooth shading, cut-frame blur
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-render-qa-gate\scripts\scene_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\audit_scene.json --sample-step 6

# 1B. Zero dead-on 2D elevations, 9:16 VERTICAL sensor, macro DoF bokeh & teleport smear check
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-cinematography-framing\scripts\camera_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\audit_camera.json

# 1C. Hero asset geometry floor, banned placeholders (box cars, lollipop trees, cloud blobs)
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-hero-asset-and-environment-craft\scripts\asset_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\audit_assets.json

# 1D. Albedo limits, Light Path sky split, roughness/normal/AO material completeness
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-color-materials-lookdev\scripts\look_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\audit_look.json
```
*(Also run `camera_audit.py --img <still.png> --archetype <type>` + `look_audit.py --img <still.png> --profile <biome>` on Gate 2 stills BEFORE full chunk rendering!)*
What `scene_audit.py` automatically flags:
1. **Character vs. Furniture/Prop overlaps:** Tests every character armature's evaluated body/shoes AABB against tables, desks, counters, and crates across sampled frames (catches legs standing inside tables!).
2. **Hand/Arm vs. Target Prop penetrations across ENTIRE travel paths:** Checks left/right hand & forearm bone segments against near props (cans, valves, tools) across EVERY sampled frame — catching both horizontal glide slicing (`t - 0.25s`) AND fingertips poking inside rigid cylinders at peak contact!
3. **Camera Sightline Obstructions:** Casts a Blender BVH ray from the active camera to its `TRACK_TO` target (or character Head) on every shot still frame — catching crates, walls, or pipes blocking Face Close-Ups!
4. **Flat-Shaded Curved Primitives:** Flags any mesh named `*can*`, `*cloud*`, `*tree*`, `*tire*`, `*hose*`, `*cylinder*`, `*sphere*` that still has flat-shaded polygons (`use_smooth == False`).
5. **Cut-Boundary Motion Blur Hazard:** Flags when `use_motion_blur == True` and `motion_blur_position != "START"` on a multi-camera / multi-marker scene.

Fix every `FAIL` item (or verify intentional contact) before starting a full render.

## Gate 2 — Mandatory Multi-Moment Visual Stills Check
Never inspect only 1 midpoint still of a contact or moving shot!
- Render and inspect via `read_file`:
  - Midpoint of every shot (`s1..sN`),
  - For every **hand-to-prop contact shot**: inspect **4 close-up frames** — approach/open (`t - 0.35s`), wrapped grip (`t - 0.08s`), peak crush/lift (`t + 0.25s`), and second-prop wrap/pickup — so finger curl axis, thumb opposition, and surface contact are 100% verified.
  - For every **face close-up**: verify eyes & open mouth are sharp, inside frame (chin-to-hair), clear of the lower caption band (`y < 1065` on `720×1280`), and showing the intended emotion.

## Gate 2.5 — MANDATORY 20-Second Moving Motion Playblast (Studio's #1 Rule — BEFORE Any Cycles Render!)
**NEVER spend 45+ minutes rendering Cycles before watching the FULL video moving at 24 fps with real audio + captions!** Static stills hide stiff cameras, frozen characters, broken timing, and hand-contact glides.
Run [scripts/playblast_preview.py](./scripts/playblast_preview.py) (`~20–30s` total using `BLENDER_WORKBENCH` at `360×640 @ 24 fps`):
```powershell
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-render-qa-gate\scripts\playblast_preview.py" -- --blend D:\my-short\scene.blend --out D:\my-short\qa\playblast.mp4 --audio D:\my-short\audio\explainer_mix.wav --ass D:\my-short\audio\captions.ass
```
**Watch the entire `playblast.mp4` via `read_file` and verify ALL 4 motion criteria before launching Cycles:**
1. **Camera Momentum:** Does every whip-pan/dive feel explosive and locked to the whoosh SFX (zero sluggish 1°/sec slideshow cuts)? Do impacts visibly jolt the lens?
2. **Natural Hand & Prop Contact:** Does the arm reach organically from the shoulder, wrap Thumb-Front vs. 4-Fingers-Back around the prop with `0.0 mm` clipping, and lift/crush smoothly?
3. **Living Characters:** Is EVERY visible human breathing, shifting weight, or physically flinching on impacts (zero frozen statues)?
4. **Audio-Visual Beat Lock:** Does every visual payoff land on the exact spoken word (with `0.25–0.4s` anticipation pause on big twists)?

If ANY motion flaw appears in the Playblast, fix it and re-blast in 30 seconds until motion feels electric — ONLY THEN start the Cycles OptiX render!

## Gate 3 — Automated Final MP4 + Captions + Loudness QA (Mandatory Before Delivery!)
Run [scripts/video_qa.py](./scripts/video_qa.py) on EVERY encoded MP4:
```powershell
python ".agents\skills\blender-render-qa-gate\scripts\video_qa.py" --mp4 C:\path\to\final.mp4 --ass D:\my-short\audio\captions.ass --out-dir D:\my-short\qa
```
Hard pass criteria (exits non-zero if any check fails):
- **`DECODE_ERRORS == 0`** (`ffmpeg -v error -i final.mp4 -f null -`).
- **Loudness:** Integrated `-14.0 ± 1.0 LUFS` and True Peak `<= -0.5 dBFS` (`ebur128`).
- **Caption Integrity (`--ass`):** Flags any subtitle card containing mid-line sentence-boundary run-ons (e.g., `"could Soaked"` or `"cracks Squeeze"` — lowercase word followed by Capitalized new-sentence word without punctuation, or missing terminal punctuation between beats), overly long lines (`> 38 chars`), or cards shorter than `0.15s`.
- **1-fps Captioned Contact Strip (`qa_strip.jpg`):** Automatically generated so you inspect **every second** of the rendered video WITH burned captions.
- **Final Eyes-On Watch:** ALWAYS call `read_file` on both the final `.mp4` AND `qa_strip.jpg` before telling the user the video is ready. Report honestly any minor residual flaw.

## Rule: Negative-Test Every New Check
Whenever a new visual bug slips past QA, add a detector to `scene_audit.py` or `video_qa.py`, run it against the broken file to prove it flags the bug, and keep the check active permanently.
