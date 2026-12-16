---
name: render-tool-choice
description: Decide BEFORE building any video (Hidden Hands or Panic Lab, Short or long-form) whether to make it in Remotion + Three.js (code), in Blender, or in both, with measured costs from Episodes 2 and 3. Use when planning a new episode, when the user asks "should we use Blender?", and before starting any render longer than 10 minutes. Built from the Binance Short, where re-rendering code scenes in Blender took about 2 hours and looked almost the same.
---

# Code or Blender? Choose before building

## The one rule
**The renderer does not make a video better. The content does.**
Blender only beats code when the sets and characters are **built inside Blender** (modelled, textured, lit there). Sending code scenes through Blender gives the same picture with softer shadows, at many times the cost.

Proof (Binance Short, 15 Nov 2026): 1608 frames exported from code to Blender and rendered with EEVEE. Same sets, same characters, same cameras. The gain was softer shadows and slightly more natural light. The cost was about 2 h of export and render, 20 corrupt frames to redo, and memory near full. The user's verdict: v3 (code) was fine.

## Measured costs on this machine (RTX 4050 6 GB, Ryzen 7 7445HS, RAM nearly full)
| Path | Speed | 55 s Short (1650 frames) |
|---|---|---|
| Remotion + Three.js, `--gl=angle` (NVIDIA) | ~0.3–0.5 s/frame | ~10–15 min |
| Code → glb export → Blender EEVEE (re-import each frame) | export ~1.1 s + render ~1–5 s/frame | ~1.5–2 h |
| Blender EEVEE, scene built once in Blender | ~0.5–1.5 s/frame (estimate) | ~20–40 min |
| Blender Cycles (OptiX), 64–96 samples | 16–21 s/frame | ~8–9 h; only for stills or very short shots |

Why the bridge is slow: the GPU sits at 0%. The time goes to loading each frame's file and compiling materials on the CPU. Only about 0.8 GB of RAM is free, so parallel Blender copies are not safe.

## Decision table
Answer these in order. The first "yes" decides.

1. **Is the deadline today, or is it a news or reaction Short?** → **Code.**
2. **Can the shot plan be made from our existing code kit** (Toon4 cast, Brazil/Binance sets, screens, coins) **and pass the quality gates?** → **Code.**
3. **Does the gap to the reference come from set density, materials or lighting** (stone, wood, dirt, fog, real light through windows, crowds of props), the way Ricks and the Zombie Outbreak references look? → **Blender, built in Blender.** Use only if there is time to model the sets (budget ½–1 day per main set).
4. **Is it Panic Lab?** → **Code by default** (updated 15 Nov 2026: the user chose the code pipeline, and Short 1 was built fully in Remotion with the PanicToon cast; see `panic-lab-3d-visuals`). Use Blender only under rule 3, with sets modelled in Blender once and animated there, never re-imported per frame.
5. **Is it a thumbnail, poster or one hero still?** → **Blender Cycles** is worth it (one frame, best light).
6. **Is it just "make the existing code video look nicer"?** → **No Blender.** Fix the content instead (see below). This was the Binance mistake.

## Never do
- Never re-render a finished code video in Blender hoping it looks richer.
- Never use the per-frame glb bridge (`blender/bridge_render.py`) for a whole episode. Use it only to test a shot, or to move a camera/animation path into a Blender-built set.
- Never run Cycles for a full video on this machine.
- Never run Blender and a Remotion render at the same time. They fight for RAM and GPU and both slow down 3–5x.
- Never start a render over 30 minutes without first rendering one still per shot and checking it against the reference.

## When the video looks weak, fix these first (they cost nothing in render time)
The Binance review found the real gaps were content, not the renderer:
1. **Too many screen shots** (a third of Binance was laptop UIs). Show people acting it out; keep screens under 20% of shots.
2. **Dark, empty villain world** (brightness 74 against a target of 100). Add a coloured key light on faces and more props.
3. **Characters barely act.** Add walking in, reactions (jump, sweat, slam), and an expression change at least every 2 s (`hidden-hands-motion`).
4. **Thin sets.** Use one rich set per world with 6+ props and no flat area over 10% (`hidden-hands-3d-visuals`).
5. **The turning point is undersold.** Give the key line a close-up, a reaction cut and a sound hit.
6. **One metaphor repeated** (vault coins four times). Vary it or cut it.

## If Blender is chosen: how to do it
- Build each set once in Blender by script (example: `blender/tunnel_pilot.py`), save it as a .blend, and append the cast.
- Animate in Blender (keyframes from the shot plan), or bring in only camera paths and character transforms from code. Don't bring whole scenes in again every frame.
- Render EEVEE at 1080x1920, 32 samples, compositor glare for bloom. Write frames to a local folder outside OneDrive (OneDrive sync corrupted frames 912–934), then check every PNG decodes before assembling.
- Captions, overlays and audio stay in Remotion: render an overlay-only layer (`overlayOnly` prop, ProRes 4444 with alpha) and composite it with ffmpeg (`h264_nvenc`).
- Blender lives at `C:\tools\blender-4.2.3-windows-x64\blender.exe` (also `D:\tools\...` when D: is connected).

## Before you answer "Blender or code?", tell the user
- which path, and the one reason from the table;
- the render time estimate from the cost table;
- what will look better than the code version, concretely (for example "stone walls and real window light in the vault"). If you can't name it, the answer is code.

## GPU check before every render (user rule, 15 Nov 2026)
- Remotion's bundled browser runs on the **AMD Radeon 740M**, not the NVIDIA card, even with `--gl=angle`. `remotion.config.js` in the project points Remotion at the installed Chrome, which Windows pins to the RTX 4050.
- **Before every render:**
  1. Run `npx remotion still GpuCheck gpu.png`.
  2. Open it and confirm it says "NVIDIA GeForce RTX 4050".
  3. During long renders, `nvidia-smi` should show GPU use above 0%.
