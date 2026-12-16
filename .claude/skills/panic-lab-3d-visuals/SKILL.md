---
name: panic-lab-3d-visuals
description: "PANIC LAB ONLY. The BUILD and TECH reference for Panic Lab pictures, from experience: where the character kit, faces, sets and Shorts live in code (Remotion + three.js), the numbers the kit uses (sizes, outline, toon ramps, palette), how to render stills, check sheets and full Shorts on this machine (D: temp, concurrency, memory), and the lessons from every look we tried (Blender tests, ink-toon, line bodies, the chosen cast). Use when building or rendering anything for Panic Lab. Design decisions live in panic-lab-character-design and panic-lab-world-design; this skill is how to make them real. Not for Hidden Hands."
---

# Panic Lab: build and tech (experience)

Role of this skill: **how to build and render**, plus what we learned by doing it. *What* a character or set should look like is decided in `panic-lab-character-design` and `panic-lab-world-design` (reference study); faces in `panic-lab-character-emotion`; checks in `panic-lab-shot-check`.

## 1. Pipeline (decided by the user, 15 Nov 2026)
- **Code first:** characters, sets and animation in Remotion + three.js (`hidden-hands-video/`), rendered with `--gl=angle` on the RTX 4050.
- **Blender** only for sets modelled *in* Blender (`render-tool-choice`). Never re-render code scenes in Blender for "quality".
- Short 1 (the zombie medicine Short) was built fully in code: about 13 min to render at concurrency 2, about 25 min at concurrency 1.

## 2. Where things live
| What | File |
|---|---|
| Character kit (the chosen cast) | `src/three/PanicCast.tsx`: `PanicToon`, `PL_LOOKS` (hero, fever, zOffice, zTee, zOveralls), `PL_ARM`, `drawFacePL` |
| Line-body test kit (not chosen) | `src/three/PanicStick.tsx` |
| Lineup and close-up checks | `src/three/PanicCastScene.tsx`: compositions `CastPL`, `CastPLClose` |
| House-and-yard set, neighbourhood, crowd | `src/three/PanicYard.tsx`: `YardSet`, `MedBag`, `Crowd`, `PL_T` |
| Set check views | `src/three/PanicYardScene.tsx`: `YardPL` (colony, wide, door, window, street) |
| Short 1 | `src/three/ShortPL.tsx`: a story clock, `heroPose`, `zombiePose`, `SHOTS`, `storyTime` (re-voice mapping), `ShortPLCheck` |
| Voice, captions, effects | `panic-lab/zombie-medicine-bag/` (`voice-v2/build.py`, `captions.py`, `sfx/`) |
| Rejected looks and why | `panic-lab/characters.md` |

## 3. Numbers the kit uses
- Character height about 4.2 units: head radius `R = 0.62` (about 30%), hip height `LEG = 1.72`, torso `TH = 1.25`.
- Outline: inverted hull (`outlineMaterial`), dark brown-black `INK #140F0B`, about 0.045 on heads and 0.016-0.034 on clothes.
- Toon ramps: skin two steps (214, 255), clothes three steps. **Heads must be matte**: remove the specular-looking band on zombie heads (a known gap).
- The set scale: door at z = 0, the bag at z = 12, the fence at z = 22, the street z 24-34, the hedge at z 36.5.
- Palette (Short 1): dusk sky navy-orange; lawn `#5C8A3E` with soft patches; hero red `#D8261E`; zombie skin `#5E8A4A` (cast) and `#4E7A3E` (crowd).

## 4. Rendering on this machine
- **C: is nearly full.** Set `TEMP` and `TMP` to `D:\panic-lab-work\tmp`, and write stills and videos to `D:\panic-lab-work\`.
- Stills: `npx remotion still src/index.ts <Comp> <out> --gl=angle --props=...`
- Check sheets: `npx remotion render ... ShortPLCheck <dir> --sequence --image-format=jpeg --concurrency=1`
- Full Short: concurrency 2 if RAM allows, **1 if under about 2 GB free.** The v3 render died ("Chrome ran out of memory") when a stopped render had left Chrome processes running. Before re-rendering, stop only **your own** leftover Chrome tree (check the process command line).
- Audio swaps don't need a re-render: mux the new mix onto the video (`-c:v copy`).

## 5. Lessons from the looks we tried
| Try | Result | Lesson |
|---|---|---|
| Flat Blender test (survival-sim) | Rejected | The 3D world must be rich, not flat |
| Blender test 1 (toy look) | "Plastic toys", a Kenny-like hood | Toon shading plus ink lines; no circular hood framing the face |
| Blender test 2 (ink-toon, EEVEE) | Good look, but built outside the pipeline | Build in the code kit so it animates and renders with the Shorts |
| Line bodies (PanicStick) | Clean, but not chosen | The user prefers the hoodie cast |
| **The PanicToon cast** | **Chosen** (`panic-lab/cast/castpl-lineup-v3.png`) | Keep it; polish the surfaces (`panic-lab-character-design` §5) |
| Thermometer in the mouth | Read as a cigarette | Run the blind read test on props |
| Cone grass | "Pokey triangles" | Blade clumps |
| One house only | Felt empty | The user wants the whole neighbourhood and crowd |
| The house as a solid box | No way in or out | Build shells with real doorways and windows |
