---
name: blender-cinematography-framing
description: >-
  Use whenever setting up cameras, shot composition, lens focal lengths, Depth of
  Field bokeh, handheld micro-drift, cutaway perspective angles, or 9:16 vertical
  canvas framing in Blender 4.2 ("Mildly Elsewhere" / cinematic 3D explainer look).
  Enforces the Zero Dead-On Elevation Law (20-42 deg oblique 3/4 views), anti-dead-apron
  cutaway framing math, macro f/2.0-f/3.2 optical bokeh, 2-tier handheld rigs, and
  Timeline Marker hard-cut camera switching via camera_rig.py and camera_audit.py.
---

# Blender 9:16 Cinematography, 3/4 Perspective & Depth-of-Field Craft

Derived from a 6-shot side-by-side autopsy of our flat 2D-elevation v3 renders vs. 48 frames across 3 viral *Mildly Elsewhere* Shorts. **Dead-on perpendicular cameras flatten 3D worlds into textbook diagrams** — this skill mathematically bans flat elevations, dead earth aprons, and pinhole CGI macros forever.

---

## 1. The Zero Dead-On Elevation Law (Hard Rules)

1. **Standardize 9:16 Sensor First (Every Camera):**
   - Always set `cam.data.sensor_fit = 'VERTICAL'` and `cam.data.sensor_height = 36.0` (rotated full-frame 35mm cinema sensor).
2. **Forbidden Dead-Zones (`camera_audit.py` hard FAIL):**
   - **NEVER** shoot Hero Exteriors, Cutaways, or Macro Workbenches dead-on (`|yaw_offset| < 15°`). Always stage **20°–42° diagonal 3/4 angles** so walls, joists, tabletops, and streets converge in real 3D perspective.
   - **NEVER** shoot Cutaway Architecture flat (`|pitch| < 8°`) unless executing an intentional **Hero Reverse-3/4 Sweep** (`|yaw| >= 32°` AND `lens <= 28mm`).
   - **NEVER** let roads, sidewalks, fences, or workbench edges run parallel (`±5°`) to screen borders (minimum `22%` Sobel diagonal edge energy).

| Shot Archetype | `yaw_offset` | `pitch` | `lens` (`36mm V`) | `f-stop` | Hero Vertical Fill |
|---|---|---|---|---|---|
| **`hero_exterior`** | `20° – 38°` | `-10° – -20°` | `24 – 30 mm` | `f/5.6 – f/8.0` | `50% – 75%` |
| **`cutaway_arch`** | `22° – 42°` | `-10° – -22°` *(or `-2°..+6°` if `yaw>=32°`)* | `24 – 38 mm` | `f/4.0 – f/5.6` | `55% – 85%` |
| **`cutaway_terrain`** | `15° – 35°` | `-22° – -38°` | `28 – 38 mm` | `f/5.6 – f/8.0` | `65% – 95%` |
| **`macro_workbench`** | `20° – 38°` | `-16° – -28°` | `50 – 75 mm` | **`f/2.0 – f/3.2`** | `35% – 60%` |
| **`interior_tension`** | `18° – 45°` | `-14° – +8°` | `24 – 35 mm` | `f/2.8 – f/4.0` | `40% – 70%` |
| **`aerial_drone`** | `25° – 50°` | `-25° – -55°` | `24 – 35 mm` | `f/8.0 – f/11.0` | `70% – 100%` |
| **`worms_eye_macro`** | `18° – 40°` | `+4° – +14°` | `22 – 28 mm` | **`f/2.0 – f/2.8`** | `45% – 75%` |

---

## 2. 9:16 Vertical Canvas Budget (Anti-Dead-Space Rules)

- **Crown Band (`Y = 0–22%`):**
  - Exteriors: Sky + clouds `<= 28%` area; **dark roof mass `<= 10–12%`** (orient hero houses **front-gable** so luminous siding climbs upward into the sky instead of presenting a giant dark roof triangle!).
  - Cutaways / Macros: **Sky `<= 8%`** — fill the top band with upstairs rooms, exposed joists, or soft-bokeh pegboard.
- **Anti-35%-Dead-Earth Rule (Cutaways):** Pin the lowest structural footing/slab edge to **`bottom_anchor = 0.82–0.90`** (`78%–90%` down from top) — leaving ONLY `10–22%` below for angled textured gravel & 3D earth. Never waste 35% of the bottom screen on a blank tan block!
- **Optical Bokeh Separation (Macros):** Bind `cam.data.dof.focus_object` to an animated `FocusTarget` empty on the hero prop (`55mm @ f/2.6`, `7` blades) so background pegboards/walls melt into soft optical bokeh (`bg/hero Laplacian sharpness <= 0.75`).

---

## 3. Unified-World Speed-Ramp Momentum & Audio-Motion Lock (Mildly Elsewhere Rule)

- **No Dead Tripods & No Slideshow Hard Cuts:** Use ONE unified 3D world (house exterior, yard, floodwater, and interior cutaway at the **exact same coordinates**, peeling exterior walls via `key_visibility_toggle()` mid-dive!) driven by ONE continuous 2-tier camera rig (`build_continuous_speedramp_cam()`):
  - **Hold Beats:** Continuous living 3/4 orbit (`8°–14°`) + subtle dolly push + uncorrelated `FModifierNoise` micro-drift on `CamRig_Handheld`.
  - **Exponential Speed-Ramp Transitions (`9–12` frames, `shutter = 0.50`):** Launches smoothly, covers ~70% distance in the first half (peaking directional motion blur right on the whoosh SFX!), and settles with a **2.5%–3.5% damped physical spring overshoot** onto the next beat.
  - **Audio-Locked Impact Shakes (`add_impact_camera_shake()`):** Every major physical slam/crack/crush triggers an exponentially decaying high-frequency camera impulse (`1.2°–2.0°`, `10–14` frames) right on the impact frame.
  - **Strict Audio-Motion Lock:** **NEVER** play a whoosh SFX on a static hard cut — whooshes ONLY play when the camera physically dives or whip-pans through 3D space! Use Timeline Marker hard cuts (`bind_shot_marker`) ONLY when intentionally cutting across disconnected geographic locations (with `motion_blur_position = "START"` + blur disabled on `cut_frame - 1` and NO fake whoosh).

---

## 4. Production Scripts & Mandatory Gate

- **Authoring Rig:** [scripts/camera_rig.py](./scripts/camera_rig.py) (`compute_34_cam_endpoints`, `build_continuous_speedramp_cam`, `add_impact_camera_shake`, `key_visibility_toggle`, `place_34_hero_cam`, `enable_cinematic_dof`, `add_handheld_drift`, `bind_shot_marker`, `configure_cinema_render_motion`)
- **Automated Camera & Dead-Space Audit Gate:** [scripts/camera_audit.py](./scripts/camera_audit.py) *(audits both single continuous speed-ramp cameras via `shot_segments_json` and multi-camera Timeline Marker rigs!)*
```powershell
# A. Pre-render 3D camera yaw/pitch/DoF/teleport/tripod audit (inside Blender)
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-cinematography-framing\scripts\camera_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\audit_camera.json

# B. Post-still image-space dead-apron, dark-roof, diagonal-energy & macro bokeh audit
python ".agents\skills\blender-cinematography-framing\scripts\camera_audit.py" --img D:\my-short\stills\s3.png --archetype cutaway_arch --out D:\my-short\audit_frame.json
```
