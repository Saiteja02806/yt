# Panic Lab characters

## Current: the Remotion kit (v1, 15 Nov 2026), built the Binance way
The user's direction: build the characters "normally" in code (three.js inside Remotion), check them as stills, animate them there, then export every frame as .glb and render it in Blender with `blender/bridge_render.py`, the same as the Binance Short.

- Kit: `hidden-hands-video/src/three/PanicCast.tsx` (`PanicToon`, `PL_LOOKS`, `PL_ARM`). Channel 2 only; it shares the low-level toon tools (`toon3d.tsx`) but none of the Hidden Hands cast.
- Checks: `hidden-hands-video/src/three/PanicCastScene.tsx`, with compositions `CastPL` (lineup, 16:9) and `CastPLClose` (9:16, props `shot`: fever, hero, zombie).
- Stills: `panic-lab/cast/castpl-lineup-v3.png`, `castpl-close-fever.png`, `castpl-close-hero.png`, `castpl-close-zombie.png`.
- Render a still: `npx remotion still src/index.ts CastPL ../panic-lab/cast/x.png --gl=angle`.
- Looks: `hero`, `fever` (blanket), `zOffice`, `zTee`, `zOveralls`.
- Faces (`expr`): neutral, determined, worried, scared, relieved, fever, zombie_hungry, zombie_shut.
- Arm poses: down, ready, hug, wave, point, hush (zombies: reach, dangle), or custom `{E, W}`.
- Motion props: `walk` (phase), `drag` (zombie trailing leg), `lean`, `headTurn`, `t` (idle sway, zombie head loll).

## Earlier: Blender-only design tests (test 2, superseded, kept as a design reference)

Built from scratch for Panic Lab, not reused from Hidden Hands or `survival-sim/`. The style comes from the "Zombie Outbreak" references (white round head, dot eyes, black stick limbs), rebuilt in 3D as **ink-toon**: EEVEE, flat two-tone shading (Shader to RGB), and a bold inverted-hull ink line on every shape.

- Script: `blender/cast3d.py` (`blender -b --python cast3d.py -- <out> [samples] [pct] [lineup,close,zclose]`), about 5 s per frame on EEVEE.
- Faces: `blender/faces.py` writes `blender/faces/*.png` and `renders/faces_sheet.jpg`. Hero faces: neutral, determined, worried, scared, relieved, fever. Zombie faces: hungry, shut.
- Renders: `renders/cast_lineup.jpg`, `cast_close.jpg` (fever hero), `cast_zclose.jpg` (office zombie).

| Character | Design |
|---|---|
| Hero ("you") | Blonde high ponytail with a swept fringe, red hoodie with the **hood down** (no Kenny-like hood), full red sleeves, white sneakers with red soles |
| Hero with fever | Blue plaid blanket draped over the shoulders with folds, half-shut eyes, raised inner brows, red cheeks, wobbly mouth |
| Office zombie | Tall and thin, grimy white shirt, red tie, grey slacks |
| T-shirt zombie | Medium build, mustard tee with one torn sleeve and a slanted hem |
| Overalls zombie | Short and wide, plaid shirt under denim overalls with straps |
| All zombies | Dark green head, deep sockets, small staring eyes, heavy angry brows, stitched scar, hunched lean, dangling arms, one dragged foot |

Fixed from the test-1 review: plastic toy look, Kenny-like hood, fat bodies, floating feet, lampshade blanket, cute zombies, unreadable faces.
Rejected along the way: a thermometer in the mouth (read as a cigarette), ball hands on the blanket (read as buttons), a three-lock fringe (read as coins), spotty textures on hair, floor and tee.

Still to do: a skeleton rig for animation (walk, sneak, flinch, head turn), hand-gesture shapes, and a check against the 3D set (a yard) under story lighting.
