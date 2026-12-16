---
name: hidden-hands-ricks-look
description: HIDDEN HANDS ONLY. The ONE current rulebook for how Hidden Hands videos look (characters, sets, light, framing, captions), started fresh on 22 Nov 2026 from a study of the three Ricks Shorts. It replaces the seven archived visual skills in yt/old/skills. Use before designing, building or changing any character, prop, set, light or camera, and before showing ANY still or video to the user (section 7 is a required check). Not for Panic Lab.
---

# Hidden Hands: the Ricks look (the one current visual rulebook)

**Source:** 62 frames, one every 3 s, from `D:\reference videos\rick.mp4`, `rick (2).mp4` and `rick 3.mp4`. They are saved in `knowledge/visuals/ricks-fresh/frames/` (v1 = gold mine, v2 = railroad, v3 = office), with contact sheets `sheet_v1.jpg`, `sheet_v2.jpg` and `sheet_v3.jpg`.

**Rules for this rulebook:**
- One rule per topic. When the user changes a rule, **replace** the old line; don't add a second one.
- Old rules live only in `yt/old/skills/` (reference, never current).
- Learn the principles; never copy Ricks's characters, names or sets.

## 0. The lesson that started this rulebook
Our Episode 8 tram and club stills **matched Ricks on every global number** (brightness, contrast, saturation, warm/cool share, edge density), and the user still rated them 0/10.

**Global numbers do not catch this kind of failure.** What fails is *how things are made* (sections 1-5), and it only shows when a still sits next to a Ricks frame at the same framing (section 7).

| Measured (mean per frame) | Brightness | Contrast | Saturation | Edge % |
|---|---|---|---|---|
| Ricks v1 / v2 / v3 | 97 / 116 / 135 | 47 / 49 / 53 | 53 / 48 / 44 | 7.2 / 9.7 / 5.6 |
| Ours: tram side / club | 86 / 115 | 49 / 48 | 47 / 43 | 7.7 / 7.5 |

## 1. Characters: how they are made
1. **Drawn details, not modelled bumps.** The shapes are simple 3D (a round head, a bean body, a hat). Every detail is **painted into the texture as an ink drawing**: lapels, pockets, stitch dashes, suspenders, polka dots, buttons, tie stripes, moustache curls with highlight strokes, blush.
   - We used to model buttons, pockets and ties as little spheres and tubes. That is what made them look like toys.
   - Build: draw each costume as a flat image (PIL or SVG, at least 2048 px) and UV-project it on the front of the bean.
2. **The scene's light falls on them.** Heads are white, but they take the colour of the light around them.
   - A lantern makes the head peachy cream (253, 234, 213). A blue room puts blue in the dark side.
   - The shadow side is only about 15% darker (lit 252 vs shadow 212), a soft two-step ramp.
   - **Never use a fixed-direction emission shader.** It ignores the set lights, so the characters look pasted onto the set (our Ep 8 mistake).
   - Use a toon ramp driven by the real scene lights (EEVEE: Diffuse → Shader to RGB → 2-step ramp, soft edge), so a lamp or neon tints them.
3. **Ink outline on the character and everything they wear or hold:** dark brown-black (about 45, 30, 30).
   - About 12 px at 1080 wide on a head 450 px wide, so about 2.5% of head width.
   - The same weight on hats, props and limbs.
4. **Hats are the biggest shape and fully 3D.** Each has a real texture: stripes running front to back with a band and a button, or a felt top hat with a satin band. They are lit by the scene and outlined.
5. **Face:** big and high (the eyes sit about halfway up the head, and the features span about 50-60% of the head's width). One expression per beat, as an ink drawing:
   - ring eyes and a grin with tooth lines;
   - happy arcs;
   - a smug half-lid smirk;
   - gritted teeth;
   - an "o" mouth.

   Thick short brows carry the mood. No nose.
   - **How the faces are drawn** (user, 22 Nov 2026: "the mouth, the teeth, there was a huge difference"):
     - Every line is a brush stroke: a smooth curve, thick in the middle and tapering to points. Even-width lines and geometric polygons look cheap.
     - The open grin is a crescent: a gentle top curve and a deep round bottom, dark inside. A band of white upper teeth hugs the top lip, with thin gaps.
     - Gritted teeth are a rounded white block with a thick outline and a tooth grid.
     - Eyes are solid tall ovals with no catch-light.
     - Hats sit high enough to show the brows.
     - **Every person in a story looks different** (user, 22 Nov 2026, on three identical witness cards). Each person gets their own hat or hair, eyes, glasses or blush, and coat colour. Photos and cards show that person's real rendered portrait (`blender/hh_portrait.py`), never a generic face.
     - **Moustaches and beards only where the person needs one** (user, 22 Nov 2026: "there is no need for a mustache for all the people"). Give one to the real person if they had one, or to a single character for a reason; everyone else is clean-shaven. A moustache never touches or covers the mouth, and its lower shade must not read as teeth.
     - Painter: `blender/hh_face.py`. Comparison sheet: `episode-08-wallace/looktest/faces-ricks-vs-ours.jpg`.
6. **Body:** a white or cream head **clearly wider than the body**.
   - **The body is a narrow upright capsule, NOT an egg** (user, 22 Nov 2026, circling it on our frame next to Ricks's): straight parallel sides, a round bottom, the head sitting on the flat top.
   - Width about 0.65 of the head, height about 1.2 head widths. In the kit, `_capsule`: 0.27 wide, 0.22 deep, 0.50 tall, under a head 0.42 wide.
   - An egg (widest in the middle, tapering) looks heavy and toy-like.
   - **Costume details are BIG and fill the body front:**
     - a deep lapel V to mid-body, a wide long tie with stripes;
     - a polka-dot neckerchief, wide stitched suspenders with brass clips;
     - big buttons with a shine;
     - large flapped pockets.
   - Painter: `blender/hh_coat.py`. Draw circles squashed by 0.54 in height, because the square texture stretches over the tall body.
   - **No dark trouser band at the bottom of the body** (user, 22 Nov 2026, circling it on every character). The coat colour runs to the bottom.
   - The bottom is a flattened, squared-off U, not a round bulge. The legs come straight out of the base, about half the body's width apart. The torso is one strong costume colour all the way down.
   - Thin black stick limbs with ball hands and blob shoes.
   - **Legs about 0.8-1.0x the torso height** (user rule: never longer).

7. **Poses (studied 22 Nov 2026, `ricks-fresh/faces/_poses.jpg`):**
   - Limbs are soft noodles: knees and elbows bend in smooth curves, never stiff straight sticks.
   - The body leans hard into the action: 20-40° forward to crouch or inspect, back to laugh or recoil.
   - Feet splay outward. One leg lifts to dance.
   - Hands go to the chest, the chin, the hips, the belly, or up in shock.
   - **Every shot gets a pose that acts the line; nobody stands straight with arms down.**
   - **When the body tips, the head stays nearly level** and still looks ahead.
   - **Keep the legs normal** (user, 22 Nov 2026, circling the detective's bowed squat: "keep the legs normal"). Standing people stand with nearly straight legs, feet a little apart.
     - Bent, bowed or crouched legs only when the line acts it: dancing, crouching, sitting.
     - The `wide` stance is now just feet apart with straight knees.
   - **Characters hold story props:** the case, the note, a cane, a newspaper. Props are built with `make_prop` in the kit, and paper props carry painted text (`prop_note.png`, `prop_paper.png`).
   - Kit: `person(..., legs=LEGS key, armL/armR=ARMS key, lean, side, turn, tilt, roll)` in `blender/hh_kit.py`.
     - Legs: stand, wide, step, walk, crouch, dance, cross, sit, sit_cross.
     - Arms: down, hips, wave, up, point, point_fwd, hold, chest, chin, shrug, belly, behind, reach, fist.
   - Pose sheet: `blender/hh_pose_sheet.py`.

### 1a. Part-by-part teardown (28 Nov 2026) - read before building any character
`knowledge/visuals/ricks-teardown-2026-11-28.md` + boards `knowledge/visuals/img/ricks-teardown-parts.jpg`, `ricks-teardown-expressions.jpg`.
Measured: head egg; outline plum (45,30,40) at 2.5% of head width; eyes solid ink ovals ~8% wide at +-20% of head width; small
features; no neck; body bean 0.75-0.92 x head wide; legs 1.2-1.4 x body (miner 1.35); feet = the leg bending into a short foot
stroke (no shoe blobs); hands = plum ink balls; hair = a bold near-black drawn shape with a jagged fringe and one highlight stroke;
heads and bodies shade softly toward the silhouette (cream on heads), so they read round. Ep 14 implementation:
`episode-14-prison-stay/design/cast_lib.py` (CHANNEL section) + `paint_cast_channel.py`; portraits `cast_study.py`.
- Glow never touches characters: they write a "charmask" shader AOV and the compositor masks the fog glow with it (shots.grade).
- Leg length conflicts with the 22 Nov user rule "legs never longer than the body"; Ep 14 v2 uses the Ricks 1.25-1.4 x pending the user's call.

### 1b. Every person is built differently (user, 28 Nov 2026: "do not make all the characters look the same… see Rick's videos")
Studied from rick.mp4 / rick (2) / rick 3 (sheets: D:/ep14-render/ricks/r1.jpg, r2.jpg, r3.jpg). Ricks changes **at least 4 of these 6** between any two people:
1. **Headwear or hair shape**: knit beanie, white top hat, bowler, striped newsboy cap, ranger hat, wig, helmet; bare heads get their own hair shape.
2. **Build**: tall-thin, short-round, big-wide; body width, body height and leg length all change. Kit LOOKS keys (default 1.0):
   `bw` body width, `bh` body height, `leg` leg length, `head` (sx, sy, sz). Range used: bw 0.82-1.32, bh 0.8-1.16, leg 0.74-1.15.
3. **Eyes**: dot, small/beady, ring, sleepy half-lid, glasses. The role's own eyes replace plain dots in every expression.
4. **One signature**: a moustache (one person, for a reason), glasses, blush, a number patch, a badge.
5. **Coat colour**: one strong colour per person, never two alike - even two guards get different uniforms.
6. **Head shape**: slightly taller or wider heads (`head`).
- Kit hats: bowler, cap (striped), peaked, wig, bun, headset, helmet, **tophat**, **beanie** (added 28 Nov 2026).
- A crowd never shares one face: each laughs their own way (ring eyes + grin, half-lid grin, happy + worried brows, a big "o").
- **Automatic check**: `.claude/skills/video-logic-check/blend_audit.py` sameness_check (any pair sharing 3+ of headwear,
  build, eyes, coat colour, signature = FAIL). Episode 14 example: `episode-14-prison-stay/design/paint_cast_channel.py` (ROLES + sameness()).

### 1c. Never drift from the channel cast to a reference video's cast (user, 28 Nov 2026)
Episode 14 copied a reference video's characters (skin-tone heads, realistic eyes with pupils, bare costumes, a 0.0046 outline
= a third of the kit's) and the user said they "looked completely different from the previous videos… the thick line was not there".
A reference video is for story, sets, colour and staging; **the cast always stays the channel cast** (white heads, hh_face faces,
hh_coat costumes, K.OUTLINE 0.0145 ink, black stick limbs), as in Episodes 11 and 13.
- **Automatic check**: blend_audit.outline_check (every head/body/hat ink >= 80% of K.OUTLINE) runs in every shot build.

## 2. Characters in the frame
- **Characters fill 40-70% of the frame height in most shots.** The story is the people; the set is behind them.
- Wide shots with tiny people are rare: an establishing shot for 1-2 s at most. Our tram side view (people about 10% of the frame) broke this.
- Typical set-ups:
  - medium shot: knees up, head 30-45% of frame width;
  - two-shot: one character closer to the lens;
  - close-up on the emotion beat.
- **The camera sits low and close with a wide lens** (about 18-24 mm equivalent), so the character looms and the floor or rails rush away in deep perspective.
  - Slight Dutch tilts.
  - Foreground objects (a lantern, a rail, a desk edge) cross the near frame.

## 3. Sets: two looks Ricks uses
- **Look A, a game-engine world (v1 mine, v2 railroad).** Dense, real-looking surfaces: thousands of individual stones in the ballast, rock walls, wood grain, rusty rails with bolts, soft clouds, haze, bloom.
  - Needs **real scanned textures and models** (for example CC0 Poly Haven). Ask the user before any download.
  - Procedural noise on boxes can't reach this; that's our toy look.
- **Look B, an ink-lined set (v3 office).** Simple modelled rooms and props **with black ink outlines on the set too** and flat saturated colours, made rich by **coloured light gradients** (a warm lamp pool fading into blue).
  - Buildable fully in Blender: Line Art or Freestyle for the ink, flat toon materials, coloured area and spot lights, glow.
  - **The characters and the set share one drawing language,** so nothing looks pasted.
- **Choose one look per video and keep it in every shot.** Default for Blender work: **Look B**, unless the user picks A.

## 4. Sets: what every frame has
1. **A visible light source in frame:** a lantern, a ceiling lamp, a wall lamp, the sun, a headlamp. Its pool of light falls on the character and the wall, with a soft glow or bloom around it.
2. **Two colours of light:** a warm key (orange or yellow) against a cool fill (blue or purple). One video can lean warm (v1) or cool (v3), but both colours are always there.
3. **Props near the character, at their scale:** barrels, buckets, lanterns, crates, a coffee pot, a calendar, a clock, a fire alarm, a key rack. Mid-distance props at 1-3 m from the camera, not far away.
4. **Story text on props, readable:** "SURE THING MINE", "CAREER DEVELOPMENT ROOM", a calendar showing "MON 7", a newspaper headline, a tag that says "STORAGE".
5. **Wear and imperfection:** chipped wood, scattered stones and dust, bent paper, smoke and steam, depth haze. Nothing perfectly clean or perfectly straight.

## 5. Captions
- One or two words at a time, centred at about 70% of the frame height.
- White, very bold, rounded font with a thick black outline. Synced to each word.

## 6. Blender recipe (the build that follows sections 1-4)
1. `new_scene`: EEVEE, Standard view transform, bloom or glow on, soft shadows, 1080x1920.
2. **Characters:**
   - Simple meshes (sphere head, bean body, tube limbs, a modelled hat).
   - Costume and face as **painted image textures** projected on the front.
   - Toon shading driven by the scene lights (§1.2).
   - Inverted-hull or Line Art outline at about 2.5% of head width.
3. **Set (Look B):**
   - Modelled walls, doors and props with bevels.
   - Flat toon colours with a slight gradient.
   - **Line Art outline on the set** (thinner than the characters', about 60%).
   - A warm practical light plus a cool fill.
   - Light volume or haze near the light.
4. **Camera:** a 20 mm lens, about 0.6-1.2 m from the character, at chest-to-waist height, framing the character at 40-70% of the frame height.
5. **Kit files (22 Nov 2026):**
   - `blender/hh_paint.py` paints faces and costumes with PIL into `blender/tex/`.
   - `blender/hh_kit.py` builds the characters (`person(name, look, face, loc, rot, armL, armR, turn, tilt)`; casts and looks are in `LOOKS` and `CAST`).
   - `blender/hh_look_test.py` builds the chess-club test set in Look A or Look B.
6. **Shading lessons learned while building the kit:**
   - The outline shell must not cast shadows (the ink material is transparent to shadow rays). Otherwise it wraps the character in shadow, and only the blue ambient gets through, so every head turns cold grey-blue.
   - Tint the character by the light colour divided by its brightest channel, at about 45%. A warm key then gives peachy heads (249, 227, 210), matching Ricks's (253, 234, 213).
   - Hats and hair don't cast shadows on the face.
   - Aim the warm key at the face explicitly.
7. **Freestyle ink lines in Look B (lessons from sets A and C, 22 Nov 2026):**
   - Freestyle treats every mesh as solid, even fully clear glass and fog volumes, so everything behind one loses its lines.
     - Use no glass panes: open window frames read the same.
     - Do fog in the compositor from the mist pass, masked by depth so the sky keeps its colour.
   - Faces that pass behind the camera break Freestyle visibility. For interior shots, leave out the near wall (a cutaway) and put the camera outside it.
   - **Never let two faces sit on the same plane** (Ep 8 v1, user found ink lines blinking at 0:20 and 0:32). Freestyle can't decide which face is in front, so the edge line blinks on and off from frame to frame. Seen so far:
     - wall blocks butting edge to edge (build one wall, cut openings with a Boolean);
     - interior walls and ceilings starting flush with the facade (start them 0.06 inside);
     - a bench back flush with the side panel; advert cards flush with a band (keep 0.02+ clear);
     - a thin box (0.06) whose front and back top edges fall 1-2 px apart (make it 0.12+ or a single plane).
   - `flicker.py` misses this. Run `anim/blink.py <shot dir>` and `blinkmap.py` (one-frame blinks: a pixel jumps and comes straight back).
   - Shared set helpers are in `blender/hh_set.py`: `begin`, `flat`, `brick`, `box`, `label`, `sky`, `ink_lines`, `key`, `finish(mist=...)`, and `reveal_card` (a drawing that writes itself on).
8. **Every shot does something** (user on Ep 8 v1, 22 Nov 2026: "the posture keeps repeating, it is static, no visuals that make people stay"). Use `blender/hh_anim2.py` specs:
   - acting `keys` (point, shrug, scratch, phone, write, strike, slam);
   - walking `path`, face swaps `faces`;
   - moving set objects `objs` (doors, bells, the tram, strings, stamps);
   - write-ons `reveal`;
   - camera moves `rel` / `cam` with `shake`.
   - Never reuse the same set and angle twice in a row. A push-in alone is not a visual.
   - Show the story's key fact on screen, non-graphically if it is a death (Ep 8: Julia face down on the hearth rug, lit by Wallace's match).
   - Set files: `hh_set_street.py` (A, importable as the backdrop) and `hh_set_tram.py` (C).

## 7. The check before the user sees anything (required)
- [ ] Build log shows `AUDIT ... pass` for every shot (outline + tabletop), and the cast passes sameness (1b, 1c).
1. Pick the Ricks frame from `ricks-fresh/frames/` closest to the shot (the same kind of set-up and light).
2. Build a side-by-side at the same size (`ffmpeg ... hstack`) and look at it, not at our still alone.
3. Answer every question honestly. Any "no" means fix it, and don't show the still.
   - [ ] Is the character 40-70% of the frame height (unless this is a 1-2 s establishing shot)?
   - [ ] Are costume details drawn ink lines, not little modelled bumps?
   - [ ] Does the set's light tint the character (a warm side or a cool side)?
   - [ ] Does the outline weight match Ricks at this size?
   - [ ] Is there a visible light source in frame, with a glow?
   - [ ] Are there props within 1-3 m of the camera, and does something cross the foreground?
   - [ ] Is there readable story text on a prop?
   - [ ] Are there wear, dust or haze anywhere?
   - [ ] Do the set and the characters share one drawing language (Look A or B, not mixed)?
   - [ ] Would I believe this frame came from the same channel as the Ricks frame beside it?
4. Send the **side-by-side** to the user with the still, plus an honest list of what is still weaker than Ricks.

## 8. Mistakes this rulebook exists to stop (Episodes 1-8)
- Rules stacked over many rounds and contradicted each other (cream vs white skin, 2D vs 3D, long vs short legs, three kits). Fixed by archiving and keeping one rule per topic.
- Characters shaded by a fixed-direction emission shader, so they looked pasted on.
- Details modelled as primitives, so they looked like toys.
- Wide shots with tiny characters.
- Sets built from plain boxes with procedural noise.
- Comparing a render with our own previous render, never with Ricks.
- Fixing the user's bullet points one by one instead of closing the gap with the reference.
