---
name: camera-movement-cinematography
description: >-
  General, engine-agnostic camera movement, shot grammar, and cinematography skill
  for 9:16 Shorts and 16:9 videos across ALL engines (Three.js / Panic Lab / Last Move,
  Boris-3D toon-shorts, Blender 4.2, and Remotion). Enforces motivated camera moves,
  continuous momentum, 3/4 oblique depth, 180-degree spatial continuity, Shorts safe-zone
  framing, and an engine translation table.
---

# General Camera Movement & Cinematography Skill

A universal camera playbook for **any** 3D or motion-graphics pipeline (Three.js, Boris-3D `toon-shorts`, Blender 4.2, Remotion). Use this whenever planning shot lists, blocking scenes, animating camera rigs, or reviewing rough cuts so every shot feels directed by a human cinematographer—never a frozen security camera or random spinning tripod.

---

## 1. Core Laws (Apply to Every Shot)

1. **No Dead Tripods (Unless Earned):**
   - A camera should **never** sit completely frozen for more than ~1.0s.
   - Even during dialogue or "hold" beats, apply a subtle **4%–8%/sec creep** (slow push-in, gentle lateral drift, or 6°–12° micro-orbit) so the frame stays alive.
   - **Exception (Static Freeze):** Maximum 1–2 per Short, `< 1.0s` each, reserved strictly for a pre-impact pause, a shocked deadpan beat, or the final punchline freeze.
2. **Every Move Needs Story Motivation:**
   - Never move the camera just to "add motion." Every move must answer *why*:
     - **Push-in** = rising tension, suspicion, focus, realization.
     - **Pull-out** = reveal context, show the crowd/trap, zoom out on consequences.
     - **Pan / Re-aim** = shift attention from Speaker A → Speaker B or Clue → Reaction in the same space.
     - **Orbit** = character thinking, cornered, or sizing up an opponent.
     - **Punch-in** = gag, shock, lie caught, or twist reveal.
3. **Arrive Moving, Leave Moving:**
   - Avoid starting a move from a dead stop mid-shot or slamming to a dead stop before a cut/dissolve.
   - Start incoming shots already carrying gentle momentum, and accelerate slightly (`ease-in`) into dissolves/whip-cuts so cuts feel invisible.
4. **3/4 Oblique Depth Over Flat Elevations:**
   - Avoid dead-on `0°` flat front/side views for rooms, streets, or groups. Stage cameras at **20°–40° oblique 3/4 angles** with foreground/midground/background layers so 3D depth reads instantly.
5. **180-Degree Continuity Rule:**
   - When cutting between two speakers (e.g., Accuser and Hero), keep the camera on the **same side** of the imaginary line between them so Speaker A always faces right and Speaker B always faces left. Never flip them left-to-right across a cut unless the camera physically orbits across the line first.

---

## 2. Universal Shot Grammar & 9:16 Safe Zones

| Shot Code | Framing | Primary Use |
|---|---|---|
| **`EWS` / `WS`** | Full environment + characters head-to-toe | Opening location, crowd reaction, pull-out trap reveal |
| **`MS`** | Waist-up | Dialogue exchanges, gestures, hand props (papers, coins, tools) |
| **`MCU`** | Chest-up | Main storytelling shot—face + shoulder posture clearly readable |
| **`CU`** | Face + neck | Lies, realizations, quiet confidence, emotional turns |
| **`ECU`** | Eyes, mouth, or small hero prop | Micro-clue, contract line, sweat drop, sudden shock |
| **`OTS`** | Over Speaker A's blurred shoulder toward Speaker B | Confrontations, Panchayat/court debates, interrogation |
| **`Low Angle`** | Camera below eye-level looking slightly up | Authority, villain intimidation, hero's triumphant reversal |
| **`High Angle`** | Camera above eye-level looking slightly down | Vulnerability, trapped victim, overview of a setup |

### 9:16 Vertical Framing Rules (Shorts / Reels)
- **Top `0%–14%`:** Reserved (platform UI / title bar). Keep heads clear of the top edge.
- **Hero Face Zone (`20%–55%` from top):** Keep the primary speaker's eyes and mouth in this upper-middle band.
- **Caption Band (`66%–78%` from top):** **NEVER** let a hero's face, mouth, or key prop sit behind the caption band at the end of a push-in or creep. Check the **last frame** of every close-up push!

---

## 3. The 10 General Camera Moves

| Move | Timing & Curve | Typical Range | When to Use |
|---|---|---|---|
| **1. Slow Creep** | Linear or gentle `easeInOutSine`, entire beat | `4%–8%` zoom or `0.2–0.5 m` dolly | Default living motion during dialogue & holds |
| **2. Slow Push-In** | `easeInOutQuad` over `1.5–3.5s` | `MS → MCU` or `MCU → CU` (`1.1x–1.35x`) | Escalating tension, secret plan, interrogation |
| **3. Reaction Punch-In** | Fast `easeOutCubic` or `inOutQuad`, `8–14 frames` (`0.3–0.5s`) | `+8%–18%` FOV/dolly snap | Landing *on* a key word, lie, smirk, or twist |
| **4. Pull-Out Reveal** | `easeOutCubic`, `1.2–2.0s` | `CU/MS → WS/EWS` | Exposing a crowd, hidden witness, or "they were trapped all along" |
| **5. Smooth Re-Aim / Pan** | `easeInOutCubic`, `14–22 frames` (`0.5–0.8s`) | `15°–60°` yaw turn | Shifting from Speaker A to Speaker B or prop in the same set |
| **6. Whip Pan** | Ultra-fast `easeInOutExpo`, `8–12 frames` | `45°–120°` yaw turn | High-energy jump between two subjects in the same scene |
| **7. Orbit / Arc** | `easeInOutSine`, `2.0–4.0s` | `15°–40°` around subject | Character thinking, tense standoff, circling a Panchayat/table |
| **8. Track / Follow** | Matched to subject velocity (slight lag) | Lateral or trailing | Walking, running, chasing, following a thrown/handed prop |
| **9. Crane / Pedestal** | `easeInOutQuad`, `1.5–3.0s` | `±0.8–2.5 m` vertical | Rising over a crowd/village or dropping from sky to hero |
| **10. Impact Impulse** | Exponentially decaying sine, `8–12 frames` | `0.8°–1.8°` pitch/roll jolt | ONLY on physical hits (gavel slam, door bang, fall)—never idle shaky-cam |

---

## 4. Cut & Pacing Rules

- **Beat Cadence:** Change framing, angle, or camera move every **1.2s–2.5s** (never let one static wide shot run for 6–8 seconds of dialogue).
- **Cut on Action or Word:** Trigger cuts or punch-ins right on a **gesture landing, head turn, or stressed word**—never on awkward mid-arm-swing dead air unless it's a deliberate match-on-action.
- **No Double-Moves on the Same Beat:** Never trigger a whip-pan + punch-in + heavy shake on the exact same 10 frames; pick **one** clear camera intention per beat.
- **Never Cut Between Two Identical Angles:** If cutting from Shot A to Shot B of the same character, change shot size by at least one step (e.g., `MS → CU`) OR shift angle by `>= 25°` so it doesn't look like a jump-cut glitch.

---

## 5. Engine Translation Guide

| General Move | Three.js (`panic-lab` / `last-move`) | Boris-3D (`toon-shorts`) | Blender 4.2 |
|---|---|---|---|
| **Creep / Push-In** | Lerp `camera.position` + `lookAt` target per frame with `smoothstep` / `easeInOut` | `creep` (default) or `S.camera('push', { from, to })` | Continuous dolly + `8°–14°` orbit on `CamRig` (`bezier` / `easeInOut`) |
| **Punch-In** | `8–14` frame `easeOutCubic` FOV tighten or dolly snap on VO timestamp | `S.camera('move', { from: 'mcu', to: 'cu', at, dur: 12*F })` or `react` | Exponential speed-ramp (`9–12` frames) with `2.5%` spring settle |
| **Pull-Out Reveal** | `easeOutCubic` pull back on `camera.position` + widen target | `S.camera('reveal', { from: 'cu', to: 'ws', dur: 1.6 })` | Speed-ramp pull-back (`build_continuous_speedramp_cam`) |
| **Re-Aim / Whip** | `easeInOutCubic` slerp on `lookAt` target | `pan` (`18*F`) or `trans: 'whip'` (`12*F`) | `CamRig` yaw rotation (`shutter = 0.50` for motion blur) |
| **Orbit** | Polar angle `theta += speed * dt` around `target` | `S.camera('orbit', { deg: 35 })` | Parent `CamRig` to subject empty, keyframe Z-rotation |
| **Impact Impulse** | Decaying `Math.exp(-k * dt) * Math.sin(w * dt)` on impact timestamp | `react: [{ at: tHit, amt: -.12, frames: 9 }]` | `add_impact_camera_shake()` (`10–14` frames, decay) |

---

## 6. Pre-Render Camera Checklist (Mandatory)

- [ ] No shot stays dead-still (`> 1.0s`) without a justified freeze beat.
- [ ] Every speaker's face stays inside the **20%–55% vertical safe band** (above the `66%–78%` caption zone) on both the **first and last frame** of every push-in.
- [ ] 180-degree left/right screen geography holds across every dialogue cut.
- [ ] Every cut changes either shot size (`>= 1` step) or camera angle (`>= 25°`).
- [ ] Motion curves ease smoothly (no linear robotic snaps or sudden mid-move halts).
