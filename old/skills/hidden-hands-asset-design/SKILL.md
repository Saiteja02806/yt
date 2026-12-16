---
name: hidden-hands-asset-design
description: HIDDEN HANDS ONLY. Holds the USER-APPROVED lit-world look (17 Nov 2026), with its exact light, post, skin and material settings and the target image. Also how to design and build 3D props, vehicles, furniture and set pieces (and the materials and light on them) at the reference level, "drawn people in a lit world". Covers choosing what objects a place needs, the signature-feature recipe, parts and materials per part, value control (no random bright blobs), vignettes, wear and story text, scale, the code-vs-Blender-modelling choice for each asset, the material library (materials4), the lit-world switch (no ink on props, environment light, AO, soft shadows, skin chosen by rendered value) and an asset check. Use before designing, building or changing any prop, vehicle, furniture or set piece, and when a frame "looks cheap". Built from the 17 Nov 2026 look study (Ricks, Napoleon, Instinct, Aged Backwards, Prisoner, Shooting Star) and the LookLab prototype. Not for Panic Lab.
---

# Hidden Hands: asset design (props, vehicles, furniture, set pieces)

Works with: `hidden-hands-world-design` (what a whole set needs), `hidden-hands-3d-visuals` (measured palettes, brightness, the kit), `hidden-hands-character-design` (people), `render-tool-choice` (code or Blender), `hidden-hands-shot-check`, `video-logic-check`. Map: `.claude/skills/README.md`.

Read first:
- `knowledge/visuals/look-upgrade-2026-11.md` (§8 assets and materials, §10 LookLab results);
- the sheets in `knowledge/visuals/look-upgrade/`: `ref-asset-closeups.jpg`, `assets-materials-refs-top-vs-ours-bottom.jpg`, `lab-before-after.jpg`;
- `knowledge/craft/ep04-atm-takeaways.md` §3 (the Cadillac and ATM recipe the user praised).

## 0. The APPROVED look (U, 17 Nov 2026): reuse this recipe on every new set
The user, on the LookLab cabin still: "the final image was really looking real… save the results so that we can keep using these results."
- **Target images:**
  - `knowledge/visuals/img/approved-lit-world-cabin.png` (the approved frame);
  - `knowledge/visuals/img/approved-lit-world-before-after.jpg` (Episode 5 as published, left, against approved, right).
- **Open them before building any set or prop, and compare every new still to them at the same size.**
- **Working code to copy from:**
  - `hidden-hands-video/src/three/LookLab.tsx` (the scene setup);
  - `materials4.tsx` (materials, `LitWorld`, `EnvLight`, `SpotKey`, `RBox`);
  - `CabinRow4.tsx` (an asset built to this skill).
  - Render: `npx remotion still src/looklab/index.ts LookLab out.png --props='{"look":"new","cam":"medium","props":true,"rows":true}'`.

**Characters in this look** wear layered outfits built by `hidden-hands-character-design` §6. User-approved on 17 Nov 2026; target `knowledge/visuals/img/approved-cooper-outfit-front.png`.

### The exact settings that made it (copy them, then tune per set)
| Part | Approved value |
|---|---|
| Set materials | inside `<ToonCtx.Provider value={false}>` + `<LitWorld>` (no ink on sets or props, MeshStandard + grain bump, shadows on) |
| Designed props | `M.*` library materials (kept as built by LitWorld), `RBox` rounded edges |
| Characters | stay toon with ink, outside `LitWorld` |
| Environment light | `EnvLight` intensity **0.35** (three's RoomEnvironment) |
| Room practicals | the set's own lamps at about **0.42** of their Ep 5 strength |
| Face key | warm `#FFE2B8` point light at intensity **3.5**, off to the side of the face, never close in front |
| Shadow practical | `SpotKey` reading light `#FFD9A0`, intensity **12**, angle 0.45, penumbra 0.8, shadow radius 6, map 2048, **aimed at the props (the tray), not the head** |
| Skin | `skin: '#E8D5C5'` on every look (also kills the default emissive glow). It renders as cream, darker on the far side. Re-tune if the light changes; the target is the approved head |
| Post | `N8AO` aoRadius 1.1, intensity 3, distanceFalloff 0.6, halfRes, colour `#2A1C18` → `Bloom` 0.6, threshold **0.9** → `HueSaturation` 0.12 → `BrightnessContrast` exposure per set / contrast **0** → **`Knee` highlight roll-off (start 0.5, top 0.86, linear)** → `Vignette` 0.3 / 0.45 (multisampling 0). In ShortEngine: `post: {lit: true}` |
| **Correction (17 Nov 2026, measured)** | The approved still itself had the lit half of Cooper's face burnt to pure white (4.3% of the frame clipped). The composer has no tone mapping, so any surface lit above 1.0 clips. Episode 5 v7 with this recipe: 13% clipped (faces, paper, headrests, fuselage, sky); references 0.4-5.7%. **The Knee roll-off is now part of the approved recipe**: faces shade from cream to warm grey, paper keeps its texture, clipped white 0-0.3%. |
| Exposure per set | measured after the Knee: daylight sets ran 157-178, so DayAirport -0.12, River -0.14, Office -0.08, Forest -0.05, interiors +0.02. Target: each shot 90-140, the whole video near 110 |
| Framing | medium: the character from hat to knees, the head at most 35% of the frame width, props and set around them, three depth layers. Ep 5 cabin example: camera across the aisle at about 1.5 m, fov 50 |
| Measured result | brightness 111 (target 100-115), flat area 25% (old 36%), clipped white 0.17% (old 0.81%) |

### How to apply it to a new set
1. Write the asset spec (§4): parts, material, value for every object. Name every small part, or cut it.
2. Build the props in a new file with `M.*` and `RBox`. Build the set with the usual kit, then wrap it in `ToonCtx false` + `LitWorld`.
3. Copy the light and post block above. Set `skin` on every character look.
4. Render one still at medium framing. Compare it with `approved-lit-world-cabin.png` at the same size: head colour, no white blobs, light falloff on walls, shadows under props, brightness 100-115. **Run `video-logic-check/looks.py` on the still or the render: clipped white, brightness, flat area and contrast against the reference numbers.** Eyes say "cream" when the pixels are burnt; the numbers don't lie.
5. Only then place the shot cameras, checked against the new prop sizes.

## 1. The look in one line (U, 17 Nov 2026)
**Drawn people in a lit world.**
- The characters keep toon shading and ink outlines.
- Props and sets are real-looking objects: real materials, soft light, shadows, no ink.
- The people pop because they are the only drawn things in the frame.

Every reference that uses our character family does this (Ricks, Napoleon, Instinct, Aged Backwards, Shooting Star).

## 2. What the reference assets do (R, measured 17 Nov 2026)
1. **Everyday objects with their canonical shape.**
   - Each one is recognisable in a 1-second glance at phone size: the blue enamel coffee pot with spout, lid and knob; glass salt shakers; a stencilled candle crate; a tree-stump stool with rings; a gold scale; a green-shaded oil lamp; a pendulum clock.
   - In a living room: a sofa with cushions, a teapot, a bookshelf of coloured spines, a floor lamp, a framed photo, a mug with steam.
2. **3-6 parts per object, one material per part** (the pot: body, spout, handle, lid, knob; the police SUV: paint, chrome, glass, rubber, light-bar lenses, push bar).
3. **Grouped into vignettes, not scattered.** A crate with pot, cups and shakers next to a stool; a counter with lamp, scale, gold pan and price board. Each group tells "who lives or works here".
4. **Everything sits on something.** Contact shadows under every object; nothing floats or hovers.
5. **Wear:** chipped paint on plank edges, darker metal brackets, dirt toward the floor, uneven boards.
6. **Story text printed on the object** ("TODAY $20.67 per oz GOLD", "CANDLES 40 LBS", "NELLIE", "SHERIFF", "CHILDHOOD FUND", "MANAGER").
7. **Value control.** The brightest things are the faces and the story prop (the glowing gold pan, the lit lamp). Small background objects are mid-values. Nothing small and white sits next to a face unless it matters.
8. **Lit by the scene:** soft shadows, ambient occlusion in every seam, glossy surfaces reflecting the room or sky, light pools from practical lamps, steam or dust in light shafts.

## 3. What went wrong in ours (E)
- **Props built from boxes and cylinders with hard edges.** The ATM is a box with flat panels, the dynamite is three plain cylinders, the airstair steps are slabs.
- **One flat toon colour per part,** so paint, metal, glass and wood all look like the same plastic.
- **Ink outlines on props** made them look like stickers.
- **Unreadable small parts become noise.** In the LookLab still (17 Nov 2026) the armrest ashtray lids are plain white boxes. They read as "a white thing", and are brighter than anything near Cooper's face. The user spotted it at once.
  - Rule: **if a small part can't be recognised at phone size, give it its real shape (a chrome ashtray lid with a hinge and a dark slot) and a mid value, or cut it.**
- **The 17 Nov cabin row rebuild** (`CabinRow4.tsx`, results in `look-upgrade-2026-11.md` §10b) worked because every part was named first. What it taught:
  - a belt drawn as one wide tan strip read as a plank; narrow dark webbing reads as a belt;
  - a practical aimed at a head turns the face orange, so aim practicals at the props;
  - rebuilt props change the sizes the shot cameras were placed against, so re-check every camera.
- **Glowing heads** (Ep 5): default skin emissive 0.28 plus bloom threshold 0.72 clipped heads to `#FFFFEA`.
  - Rule: choose skin by its **rendered** value (target about `#EFD6C4`). The base colour depends on the light: `#C9B09E` under the strong cabin lights, `#E8D5C5` after softening them. Re-check the rendered head whenever the light changes.

## 4. Design process for every asset
1. **List the objects.** Take the script's story props, plus the place's "expected objects" (what anyone would expect to see there: a 1971 cabin has ashtrays, call buttons, reading lights, seat pockets, NO SMOKING signs). Aim for the `hidden-hands-world-design` count: 6 big, 8 medium, 12 small per set.
2. **Signature features (3-5) per object.** Write them before building (the Cadillac recipe in `ep04-atm-takeaways.md` §3). If you can't name what makes it recognisable, look at a real photo description first.
3. **Parts and materials:** list each part with its material from §6.
4. **Size:** real metres inside `<group scale={PROP_SCALE}>` (2.4). Check against the cast: a door is a head taller than the tallest character, a table is at hip height, a car roof at chest height.
5. **Value plan:** mark the story prop as the brightest after the faces. Everything else is mid-value. No pure white or pure black small parts in the background.
6. **Vignette:** place it with 2-4 friends on a surface, touching, with contact shadow.
7. **Wear and story text:** edge chips, scuffs, stains, a label, a price, a date. All text matches the case file. No real logos.
8. **Build route** (§5).
9. **Check** (§8): a still next to the cast, at phone size, beside a reference frame.

## 5. Code or Blender modelling? (decided 17 Nov 2026; `render-tool-choice` owns the render choice)
- **The render always stays in Remotion** on the RTX 4050 (about 13-16 min per Short). Never render whole Shorts in Blender (Cycles is about 8-9 h; the Binance re-render looked the same).
- **Code** (`RoundedBoxGeometry` from three, the `materials4` library, canvas textures) for anything made of boxes, slabs, panels and cylinders: rooms, counters, shelves, crates, signs, seats, screens, papers, bags, cash, cans, glasses, cups.
- **Blender as the modelling workshop** for curved, sculpted or soft shapes:
  - which assets: cars, aircraft, rock piles, trees, sofas and armchairs, curtains, thrones, statues, lamps with curved shades, tools and guns;
  - build by Python script (like `blender/tunnel_pilot.py`), with bevel and subdivision modifiers, UVs and baked AO;
  - export `.glb` into `hidden-hands-video/public/kit/` and load it with three's built-in `GLTFLoader`;
  - budget 1-3 h per hero asset; build once and reuse across episodes.
- **CC0 starter models or textures** (Poly Haven, ambientCG, Kenney) only with the user's OK for each download.

## 6. Material library (`hidden-hands-video/src/three/materials4.tsx`, `M.*`)
| Material | Recipe | Use |
|---|---|---|
| Car paint | Physical, roughness 0.35, clearcoat 1, clearcoat roughness 0.08 | cars, fuselage, ATM shell |
| Chrome | metalness 1, roughness 0.15 | bumpers, grilles, trim, handles, ashtray lids |
| Brushed metal | metalness 0.9, roughness 0.42 | ATM, galley, rails, latches |
| Glass | Physical, transmission 0.85, roughness 0.04 | windows, glasses, lamps |
| Liquid | Physical, transmission 0.4 | drinks |
| Rubber | roughness 0.95, near black | tyres, cables, seals |
| Plastic | roughness 0.5, a little clearcoat | trays, phones, buttons |
| Fabric | Physical, sheen 0.6, weave bump | seats, coats, curtains, carpets |
| Paper | roughness 0.92 | notes, newspapers, money, napkins |
| Glow | Basic, `toneMapped={false}`, bloomed | lamps, screens, light bars, signs |

Edges: `RBox` (rounded box) with a bevel radius of 0.5-3 cm at real scale, so every edge catches a highlight line.

## 7. The lit-world switch (how LookLab does it, without editing set files)
- **Sets:** render inside `<ToonCtx.Provider value={false}>` (the kit's own PBR switch) and wrap them in `LitWorld`. That hides the ink hulls, converts materials to MeshStandard with a grain bump, and turns on shadows.
- **Characters:** stay inside `<ToonCtx.Provider value={true}>`, outside `LitWorld`.
- **Light:**
  - `EnvLight` (three's `RoomEnvironment`, intensity 0.35-0.6) for reflections;
  - one shadow-casting practical (`SpotKey`, soft shadow radius 6);
  - room practicals at moderate intensity, and a face key that never clips.
- **Post:** N8AO (radius about 1.1, intensity 3) and bloom threshold 0.9 (only lamps, screens and sparks bloom).
- **Brightness:** the target is 100-115. LookLab moved from 145 to 104.
  - Lowering brightness is not the goal on its own. What makes surfaces read as real is light that varies across them (falloff, shadow, contact shading) and no clipped areas. A clipped area has no shading and no texture.

## 8. Asset check (before any shot uses the asset)
- [ ] Recognised in 1 second at 270 px wide, with no caption.
- [ ] 3-5 signature features present; 3-6 parts, each with its own material.
- [ ] Rounded edges; no razor-sharp box edges on hero props.
- [ ] No ink outline on the prop; contact shadow under it; nothing floating (`video-logic-check`).
- [ ] Correct size next to the cast (§4.4).
- [ ] Value: not brighter than the faces unless it is the story prop; no small white or black blobs.
- [ ] Wear and at least one story text on story props, matching the case file.
- [ ] Side by side with a reference frame at the same size: does it belong in that world?
