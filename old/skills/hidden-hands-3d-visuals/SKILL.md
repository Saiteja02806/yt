---
name: hidden-hands-3d-visuals
description: Build rules for Hidden Hands 3D characters, backgrounds, lighting and shot look, with measured numbers from the Celyxi and RicksClips references and the Claude-made comparison Shorts. Use before designing or changing any character, prop, set, lighting or camera in code (Three.js/Remotion or Blender), and when reviewing rendered frames.
---

# Hidden Hands 3D visuals

Works with: `hidden-hands-character-design` and `hidden-hands-world-design` (the design process; they use the numbers measured here), `hidden-hands-character-emotion`, `hidden-hands-camera`, `hidden-hands-shot-check` (checks), `render-tool-choice`. Map: `.claude/skills/README.md`.

Read first: `knowledge/visuals/README.md`.
- Details and measurements: `characters.md`, `backgrounds.md`, `shots-and-editing.md`, `claude-made-shorts.md`.
- Reference images: `knowledge/visuals/img/`.
- Background theory: `design-study/design-guide.md` and `design-study/learning-notes.md`.

**The reference for every character and background is the user's visual video set:**
- the RicksClips cart Short;
- the Claude-vs-original RicksClips comparison;
- the Celyxi bell Short.

Never my own design from simple shapes, which is what made Episode 1's sets look plain. Before each build, open the matching frames in `knowledge/visuals/img/`. Build to the measured numbers, and compare side by side at the same size before showing the user.

Channel rules first: everything is made in code or from licensed/CC0 assets the user approves (no AI image or video generation); captions only as `.srt`; Mike is the only voice.


## Held props: grip sockets (user rule, 17 Nov 2026, after props passed through hands three times)
- Hold every prop with Toon4 `gripR` / `gripL` (`front` | `out` | `up` | `down` | `center`). The prop's origin is its grip point, placed on the hand's surface, and the prop follows the drawn, animated hand.
- Offset the prop by its own half-size beyond the grip point: a glass by its radius; a note or card by half its width, held by its edge; a bag hanging by its full height.
- A prop that a hand works on (a notepad being written on, a case being opened) is held or placed so the hands touch its surface, never pass through it.
- Before any full render: run the `video-logic-check` 3D audit (audit.py). Zero overlaps is the gate.

## Lit world (17 Nov 2026)
The sets and props render PBR with no ink; the cast stays toon. Choose skin by its **rendered** value (about `#EFD6C4`): default skin glowed in Ep 5. The materials, light and switch are owned by `hidden-hands-asset-design` §6-7. **The user approved this look on 17 Nov 2026**: the target frame is `knowledge/visuals/img/approved-lit-world-cabin.png`, with the exact settings in `hidden-hands-asset-design` §0.

## Characters (Celyxi-style toon, our chosen direction)
1. **Height** about 3.6 heads: head 28%, torso 31%, legs 41%. Head width = torso width.
2. **Face** (measured down from the top of the head):
   - eye dots 8–10% of head width, centres 25% apart, at 50–56%;
   - brows at 27–37%, each 15% wide, as thick as an eye dot;
   - mouth at 67–76%, no wider than the eye spacing;
   - no nose, or one dot.
   - Leave half the face empty. Glasses sit around the eyes, never over the whole face.
3. **Outline:** 3% of head width on the head, 2% on clothes and inner lines; legs are solid ink sticks.
4. **Skin:** two matte tones, the rim 10–15% darker. No specular hotspot. No cast shadow on the face.
5. **Expressions** swap per shot on the word:
   - dots = deadpan;
   - closed arcs = happy or smug;
   - ring eyes with 1–3 sweat drops = shock or fear;
   - teeth grin = threat.
6. **Mouths** move only on quoted lines.
7. **Hands:** five digits, slim fingers about as long as the palm, the thumb at 45°, ink between the fingers, the wrist hidden in the sleeve, the palm toward the camera (`Hand` in `toon3d.tsx`). Hands act only when the line has a verb for them. Every action verb gets a pose and a prop, landing within ±3 frames of the word.
8. **Costume:** one saturated colour, one pattern, 1–2 trims; black only for hats, belts and ink. Colour-code the sides of the story. Each recurring person keeps one signature mark. A dark outfit (Jensen) gets a lighter inner layer and a rim light.
9. **Crowds:** about 6 body variants, recoloured. 3 sharp in front, 8–10 in the middle, 20+ blurred flat cards behind, all with one shared expression.

## Backgrounds
1. **Mean brightness 100–115, saturation 23–27.** Legible shots never go below 60. Night is 60–80, with lifted blue shadows and a coloured rim light on faces.
2. **Palette per location:** write 5–6 hex colours before building. One dominant temperature, one complementary accent, cream faces as the lightest value.
3. **No flat fill over 10% of the frame:** add a pattern, a trim band, or ±8% texture variation. Walls get per-block colour jitter, mortar and worn edges.
4. **Break up a wall every 3–4 m** (banner, lantern, plaque, lit doorway). One landmark per location, seen in the establishing wide and at least 2 more shots.
5. **Practical lights** in every interior or night shot, with bloom on the source. One key light direction, a soft sky fill, contact shadows (ambient occlusion).
6. **Depth:**
   - a foreground element in about 60% of shots;
   - depth of field behind every close-up;
   - haze only on far layers, never a brown or orange wash over the whole frame.
   - Grass shots: camera 20–40 cm off the ground, blades filling the bottom 25–30% and out of focus, swaying in the wind.
7. **Story props get the most detail and the brightest highlights;** the set behind them stays calmer.
8. **One rich location** with 8–12 camera positions beats many thin sets.
9. **One dark "reveal" lighting state,** at most 15% of runtime, paired with a music change.

## Camera and motion
- New picture every 1.7–2.5 s, timed from word timestamps.
- Inside a location, a 0.3–0.7 s fly-through with motion blur instead of a cut.
- Every held shot pushes in, trucks or orbits.
- At least one low-angle wide per location.
- Mechanisms shown as colour-coded diagrams inside the set (green = safe, red = danger).

## Build order (from the Claude-made Shorts)
1. Shot plan (`hidden-hands-storyboard`).
2. Build.
3. Camera pass.
4. Environment pass. Budget about 40% of the time here; it is the biggest quality gap.
5. Post (grade, bloom, depth of field).
6. Shading pass.
7. Frame-review loop.

## Frame review gates (one still per shot, before rendering the episode)
- [ ] Brightness ≥ 80 (target 100–115), saturation ≥ 18 (target 23–27).
- [ ] The subject the narration names is visible; a face is in frame in ≥ 75% of shots.
- [ ] No close-up against a flat empty background (more than 50% one flat colour).
- [ ] No skin shine, no shadow across a face, eyes readable.
- [ ] Every number and word inside the set matches the script.
- [ ] No 3+ shots in a row sharing a brown or orange cast.

## Character redesign v2 (14 Nov 2026, after user feedback against the Celyxi reference)
- **Body:** a bell-shaped robe (narrow shoulders, wide rounded hem), one colour down to the hem with a dark belt and a gold buckle. No two-tone top/bottom split (it reads as a box).
- **Head:** a little wider than the robe (radius 0.72 on the kit). Outline 0.047 on the head, 0.036 on the body.
- **Face:** thick, long, curved brows; large dot eyes (or big ring eyes for shock); a small nose curve; soft pink cheeks; a small mouth.
- **Recognisable faces:** give main characters facial hair or a mark (moustache, goatee, stubble, scar, glasses), as Celyxi does.
- **Review:** compare a lineup against `knowledge/visuals/img/celyxi-expressions.png` at the same size before using new characters in an episode.

## Flicker ("blink") rules (found frame by frame on the Brazil Short, 14 Nov 2026)
- **Never put two surfaces on the same plane.** The cut-away ground face sat exactly on the front faces of the grass verge and the room edges, so each frame showed a different one (green / grey / dotted): z-fighting. Offset overlapping surfaces by at least 0.05–0.1 units.
- **Camera near 0.3, far 500** (not 0.1 / 800): about 3x more depth precision.
- **Supersample 1.5x** (canvas `dpr`) so thin lines (grass blades, outlines, stripes) don't shimmer; keep grass blades at least 0.14 wide.
- **Check:** crop the same region from 8 consecutive full-resolution frames of any shot with grass, signs or overlapping surfaces. A flat surface must look identical in all of them.

## Quality bar v2 (14 Nov 2026, after the published Brazil Short fell short of the references)
Read `knowledge/visuals/reference-set-2.md` and open `img/ricks-railroad-1fps.jpg` and `img/ricks-goldmine-1fps.jpg` before any build. Our brightness, colour and loudness already match the references; the gap is frame content. A shot ships only if it passes ALL of these.

**Per shot (check a still of every shot next to a reference frame at the same size)**
- [ ] **Subject:** a character or story object fills at least 30% of the frame height. A camera move never shows only wall, floor or ground for more than 6 frames.
- [ ] **Face:** in at least 3 of 4 shots a face is toward the camera and its expression reads at 200 px wide.
- [ ] **Cast:** each named character has its own hat, body colour and mark. No two characters in a shot look the same.
- [ ] **Density:** no single-colour area larger than 10% of the frame. Floors, walls and ground are built from pieces (stones, planks, tiles, bricks) or carry a painted pattern. Every room has at least 6 props that belong there.
- [ ] **Light:** a warm key and a cool fill (or the reverse), plus one visible light source in interiors.
- [ ] **Text:** numbers and names sit on real props (a newspaper, calendar, sign, dial, or a tag tied to an object), never on a floating label.
- [ ] **No overlaps:** no object intersects another (check furniture and props), and no two surfaces share a plane.

**Per episode**
- [ ] Expression changes at least every 2 s, using the wide set: purple rage with steam, ring eyes with sweat, grin, smug eyes shut, gritted teeth.
- [ ] 8 consecutive full-size frames of grass, signs and overlapping surfaces are identical where nothing moves.

If code alone cannot reach this density (Episode 2 did not), say so before building and propose licensed or CC0 asset packs or Blender, with the user's permission for any download.

## Blender route and base cast (only when `render-tool-choice` picks Blender; code is the default)
- **First read `render-tool-choice`:** re-rendering code scenes in Blender gave the same picture at about 10x the time (Binance, 15 Nov 2026). Use Blender only for sets built in Blender.
- **When Blender is chosen, worlds are built in Blender by Python script** (`blender/tunnel_pilot.py` is the working example): displaced rock, individual planks, scattered stones, real lights, depth of field. Blender 4.2 LTS is portable at `C:\tools\blender-4.2.3-windows-x64\blender.exe` (also `D:\tools\...` when D: is connected); Cycles on the RTX 4050 (OptiX) renders a 1080x1920 frame in about 21 s at 96 samples.
- **Characters are the base cast, drawn flat in code** (`blender/cast.py`, output `blender/cast/<name>_<expr>.png`) and placed in the world as cards (`card()` in the pilot), Ricks style.
- **The cast (v1):** ace (clever hero, striped cap), boss (bowler, moustache), baron (rich man, top hat, monocle), expert (glasses, purple coat), guard (peaked cap, stubble), rosa (auburn bun, green dress), tom (straw hat, white beard), rookie (beanie, freckles). Expressions: neutral, smug, shock, rage, grin, worried. Arm poses: down, up, hips, point.
- **Rules:** never reuse one face for two roles in a video; cast roles from this list and change only hat, outfit and colours per story; add a new base character to `cast.py` rather than improvising one.
- **Not built yet:** moving limbs and tool actions for the cards, the faster EEVEE renderer, mood lighting and prop density at reference level, and the Blender-to-Remotion hand-off for captions and sound.

## Instanced objects blink (found on the Binance Short, 15 Nov 2026)
- **Always set `frustumCulled={false}` on instancedMesh** (coins, grass, crowds) whose instances move or appear over time. Three.js computes the bounds once; if that happened while instances were hidden or elsewhere, the whole group is skipped on some frames and blinks.
- Instances that appear or disappear must grow or shrink in over a few frames, each on its own timing; never pop, and never move all instances together by one shared factor.
- Anything a character holds goes in the `tool` slot of Toon4 (body space), so it moves with the hand.

## Real-size props next to the cast (found on the ATM Short, 15 Nov 2026)
- The Toon4 cast stands about **4.5 units** tall for a 1.75 m adult, so 1 real metre is about 2.5 units. Props modelled in real metres (the Cadillac and ATM in `ATMProps.tsx`) go in the scene inside `<group scale={PROP_SCALE}>` (2.4). Without it, a 1.6 m ATM came out knee-high.
- **Check every new prop in a still next to the cast before using it:**
  - an ATM is about as tall as an adult;
  - a car roof is at chest height;
  - a door is a head taller than the tallest character;
  - a table is at hip height.
