# Look upgrade plan (17 Nov 2026): Hidden Hands Shorts to Ricks level

**Status: lessons and plan only. Nothing in `hidden-hands-video/src/three/` was changed** (Episode 5 is rendering from it). Build starts only after the user approves.

Studied: `D:\reference videos\rick.mp4` (gold mine), `rick (2).mp4` (railroad), `rick 3.mp4`, plus the 5 added on 17 Nov ("How Napoleon Faced an Army Alone", "The Instinct That Makes You Crash", "The Prisoner Who Fed the Wall", "What If Humans Aged Backwards", "What if You Caught a Shooting Star"), against our `ep05-dbcooper-short-v5.mp4` and `ep04-atm-short-v5.mp4`. Frames every 2 s, plus full-resolution close-ups.

Comparison sheets (Ricks on top, ours below, same size):
- `look-upgrade/characters-ricks-top-vs-ours-bottom.jpg`
- `look-upgrade/sets-ricks-top-vs-ours-bottom.jpg`
- `look-upgrade/outfit-closeup-ricks-vs-ours.jpg` (Ricks top-hat man vs our Cooper)

## 0. Keep our round white head + bell body + stick legs, or change? **KEEP the shape. Change how it is drawn and lit.**

Evidence: `look-upgrade/head-style-keep-or-change.jpg`. Top row, the same family as ours: Ricks, Napoleon, Instinct, Shooting Star. Bottom row: Prisoner and Aged Backwards (a different style), then our Cooper and our pilot.

- **6 of the 8 Shorts-style references use our family** (round off-white head, capsule or bell body, black stick legs): Ricks ×3, Napoleon, Instinct, Shooting Star. **Only Prisoner (a 2D egg head with a thick brown line, flat colour) and Aged Backwards (skin-tone capsule heads) use a different one.** Those two are no better than the others on any measure (table in §1). So the shape is not what separates us from the references, and changing it would throw away the Toon4 kit, poses, grips and faces that took four episodes to build.
- **What differs is the drawing and the light on the same shape** (sampled at head centre and head edge):

| | Head centre | Head edge | Look |
|---|---|---|---|
| Ricks top-hat man | `#FFEBDB` | `#FDEAD7` | warm cream, flat, brown ink |
| Napoleon | `#E2E5E0` | `#8F9088` | grey-white, shaded to the side away from the sun |
| Shooting Star | `#EFD0C1` | `#BA9D99` | peach cream, shaded rim, ribbed beanie |
| **Our Cooper** | **`#FFFFEA`** | `#AB8653` | **clipped yellow-white glow** |
| **Our pilot** | **`#FFFFD2`** | **`#FFFFD3`** | **clipped all the way to the edge: no shape at all** |

- So: keep the silhouette and proportions; change **skin colour and shading (no glow), ink colour and weight, face drawing, hats, outfits, and the world around it** (gaps 1, 4 and 5 below). Shooting Star's beanie kid is the clearest proof: almost our exact build and framing, but it reads as finished because the head is shaded cream, the beanie is ribbed, the pyjamas carry a pattern, and the city behind is lit and blurred.

### The peer session's four claims, tested
| Claim | Test | Result |
|---|---|---|
| 1. Their worlds have real materials and light; ours are flat boxes | Edge density and flat-block share (§1) | **True.** Ricks, Napoleon, Instinct, Prisoner and Backwards all have 10.4-13.6% edge density; ours 5.5%. Napoleon even uses **simple cone trees like ours**, but with soft GI, contact shadows, depth of field and a vignette, so it looks finished: light matters more than models. One exception: Shooting Star is as flat as us (3.3%) but hides it with heavy depth of field and motion blur on a lit night city. |
| 2. Their heads are shaded, ours are blown-out | Share of frame that is clipped white (all channels > 240) | **True for Ep 5, not Ep 4.** Ep 5: 3.9% on average, up to 37% of a frame, 7 of 35 frames over 5%. All references: 0.3-1.6% on average, at most 2 frames each over 5%. Ep 4: 0.4% (masked thieves and a skin colour set, so the default-skin glow in `toon4.tsx:873` never fired). |
| 3. They use signature hats and accessories per role | Count in the sheets | **True.** Nearly every reference character wears a role hat (top hat, bicorne, shako, ranger, sheriff, engineer cap, bowler, beanie with pompom, prisoner cap, nurse cap) plus 1-2 accessories (aviator glasses, epaulettes, moustache, sash, rose, suspenders, name badge). In Ep 5, Cooper has hair and sunglasses and the boy has curls; only the pilot has a role hat. |
| 4. They frame medium or wide; we push into giant heads | Shots where a head fills more than half the frame width | **Mostly true, with a nuance.** Ricks 0-2 of 16, Napoleon 0 of 15, Backwards 0 of 8, Instinct 1 of 15; but Prisoner about 3 of 8 and Shooting Star 2 of 8 do use big heads. Big heads work there because the face is shaded and textured and the outfit and background still show. Ours 5 of 16, with blank glowing heads. **Rule: a close-up is allowed only when the head is shaded and the hat or outfit is in frame.** |

## 1. Measured (one frame every 2 s, 540x960)

| | Ricks gold mine | Ricks railroad | Rick 3 | Our Ep 5 | Our Ep 4 |
|---|---|---|---|---|---|
| Brightness | 102 | 115 | 136 | 108 | 82 |
| **Edge density** (pixels on a drawn or texture edge) | **11.0%** | **13.6%** | 7.2% | **5.5%** | 8.5% |
| **Flat area** (16 px blocks with no texture) | **29%** | **36%** | 55% | **60%** | 52% |
| Colour variety (colour bins per frame) | 136 | 208 | 202 | 114 | 162 |
| Shots where a head fills more than half the frame width | 0 of 16 | 1 of 16 | 2 of 15 | **5 of 16** | 2 of 16 |

New references added 17 Nov (same measure):

| | Napoleon | Instinct | Prisoner | Aged Backwards | Shooting Star |
|---|---|---|---|---|---|
| Brightness | 106 | 113 | 76 | 121 | 71 |
| Edge density | 10.4% | 11.6% | 12.1% | 10.5% | 3.3% |
| Flat area | 50% | 44% | 33% | 40% | 66% |
| Head style | ours | ours | 2D egg | skin capsule | ours |

Read: our brightness and colour are fine. **The gap is surface detail: Ricks frames have about 2x the detail and half the flat area of ours.** Rick 3 (the flatter, 2D-ish one) still has textured brick walls behind every character.

## 2. The gaps, ranked by impact on views

Impact = how many seconds of every Short it affects × how much a viewer notices it in the first 3 s.

### Gap 1. Light and render: our frames look like flat plastic, Ricks look like a lit game world (every frame; effort S, 3-4 h)
- **Ricks:** soft shadows under everything, ambient occlusion in every corner (dark crevices where rock meets wood, under crates, under feet), warm practical lamps with a glow, a soft bounce fill, depth of field on far layers. Faces off-white with a soft warm-grey shade on one side; never glowing.
- **Ours:**
  - **Heads glow.** `toon4.tsx:873` gives default skin `emissiveIntensity 0.28`; with Bloom's `luminanceThreshold 0.72` (`ShortEngine.tsx:290`) the white heads cross the threshold and bloom into yellow balls (see Cooper in the close-up sheet). This is the single most "cheap-looking" thing in Episode 5.
  - No ambient occlusion anywhere; objects look pasted on the floor.
  - Hard, even toon light; one shade on big walls.
- **Change:**
  1. Skin: `emissiveIntensity` 0.28 → 0.06, colour `#F3EEE8` (off-white), 3-step ramp with the dark step at 85% (warm grey `#D9CFC6`), never bloomed. Raise Bloom threshold to 0.9 so only lamps, screens and sparks bloom.
  2. Add **N8AO** ambient occlusion to `Post` (`n8ao` is already installed under `hidden-hands-video/node_modules`, so no download): radius about 1.5 units, intensity 2.5, `halfRes`. Gives the dark contact lines Ricks has under every object.
  3. Soft shadows: `PCFSoftShadowMap`, a 2048 map on the key light, shadow radius 4; every prop and character casts and receives.
  4. Every interior gets 2-3 visible **practical lights** (a lamp mesh with `toneMapped={false}` glow plus a `pointLight` with decay), warm at 2700 K-ish `#FFB766`; a cool bounce fill opposite.
  5. Switch large set surfaces from `MeshToonMaterial` to `MeshStandardMaterial` (roughness 0.7-0.9, a little normal map) so light falls off across a wall. Keep toon only on characters (Ricks: drawn people in a lit world).

### Gap 2. Surfaces are flat colour; Ricks surfaces are made of pieces (60% of each frame; effort M, 8-12 h for a texture kit)
- **Ricks:** floors are individual planks with grain and gaps; gravel is hundreds of separate stones in 4-5 colours; rock walls carry cracks, strata and dirt; ceilings are pressed-tin tiles; crates have stencil text ("CANDLES 40 LBS"); wood has worn, lighter edges.
- **Ours:** `CabinSet.tsx` has 16 meshes and 1 canvas texture for the whole cabin; seats are one big plaid at a pattern scale about 4x too large; tarmac, sand and grass are one colour each.
- **Change: a procedural texture kit** (new file `textures4.ts`, canvas-generated, cached, 1024-2048 px, each returning `map` + `normalMap` + `roughnessMap`):
  - `wood(planks, grain, wornEdges)`, `tiles(ceiling | checker | terrazzo)`, `carpet(pattern, wear)`, `concrete(stains, cracks, oil spots)`, `asphalt(markings, patches)`, `metal(rivets, scratches, panel lines)`, `fabric(weave, plaid at real scale, stitch seams)`, `brick(mortar, colour jitter ±8%)`, `sand(ripples, footprints, pebbles)`, `bark`, `rock(strata)`.
  - Every texture gets **±8% colour jitter, edge wear and a dirt gradient toward the floor** (Ricks walls are darker at the bottom).
  - Real-world scale: one plaid repeat ≈ 15 cm, one plank 12-20 cm wide, one tile 30 cm.
- **Optional faster route (needs the user's OK to download):** CC0 PBR textures from ambientCG or Poly Haven (wood floor, asphalt, carpet, rock, bark, sand). Ricks looks like a game engine with photo textures; CC0 photo textures would close this gap faster than drawn ones.

### Gap 3. Framing: we crop to giant heads, Ricks shows the whole character in a full set (about 30% of our shots; effort S, camera only, 1-2 h per episode)
- **Ricks:** medium-full shots: hat to knees or hat to feet, character 35-65% of the frame height, with 3-6 props and a lit background visible around them. Even the "close-up" (top-hat man) shows the hat, face, jacket, rose and the dynamite in his hand.
- **Ours:** Ep 5 has 5 of 16 sampled shots where the head fills more than half the frame width (Cooper at 0 s and 12 s, the pilot at 28 s and 40 s). With the head that big, nothing of the outfit, hands or set is visible, and the head's lack of detail is magnified.
- **Change (rule for `hidden-hands-camera` and the shot plan):** default framing is **medium-full**: the head at most 35% of the frame width; feet or knees in frame in 60% of character shots. Real close-ups only on an emotion beat, at most 1 in 6 shots, and then show the hands or a prop too.

### Gap 4. Outfits: one flat fabric vs layered, trimmed clothing (every character shot; effort M, 8-10 h for the library below)
- **Ricks (outfit close-up sheet):** the top-hat man wears a **white double-breasted jacket with 6 black buttons, lapels, a red rose with a green leaf, a red cape lining, a hat with a two-tone band and a highlight line**. The ranger wears a brown felt hat with a badge, a red plaid shirt, suspenders and a belt. The railroad man wears a striped engineer cap, a teal vest with buttons and pockets, a red neckerchief and visible suspender clips. Each outfit is **3 layers** (shirt, vest or jacket, accessory), with seams, pockets, buttons and fold lines drawn in brown ink.
- **Ours:** one canvas texture wrapped on the body (`drawOutfit4`): a colour, a pattern and a painted collar. Cooper's suit is a black pinstripe with a painted tie; the boy's raincoat is a plain yellow body; the pilot has buttons but no lapels, pockets or cuff stripes.
- **Change:** see §3 (outfit library). Build layers as real meshes (a jacket shell 3% larger than the body, open at the front to show shirt and tie; lapels as extruded shapes; collars; pocket flaps; 3D buttons with a highlight) plus a detail texture (seams as dashed stitch lines, fold lines at elbows and waist, fabric weave ±5%).

### Gap 5. Head, face and hair drawing (every face shot; effort S-M, 4-6 h)
- **Ricks:** off-white head, a **dark brown-plum ink** (`#2B1A22`) line at about 2% of head width (ours 3-4.7%, black); small features clustered in the middle third; eyes as dots with half-lid lines; **mouths with drawn teeth rows and a lip line**; moustaches with curled tips and a highlight stroke; soft pink blush only on smiles; **hair as a drawn shape with strand lines** sitting out from the head, and visible sideburns.
- **Ours:** brows are thick sausage blobs; sunglasses are two black boxes; the boy's curls are lumpy balls; cheeks have yellow blush disks; ink is pure black and thick.
- **Change (in `toon4.tsx` face drawer and `toon3d.tsx` `Hair`):**
  1. Ink colour `#2B1A22`, head outline 0.047 → 0.032, clothes 0.036 → 0.024.
  2. Face set v3: brows as tapered arcs (thick middle, thin ends); the teeth-grin mouth with a lip line; half-lid line over dot eyes as the default "smug" (Ricks' main face); moustache styles with curled tips (handlebar, walrus, pencil) and a highlight stroke.
  3. Sunglasses: rounded rectangles with a thin frame, a bridge, a two-stroke glint; lens 60% opaque so the eyes' direction still reads.
  4. Hair: one swept shape (pompadour, side part, curls) with 6-10 strand lines and a lighter top band; curls drawn as a cloud outline, not separate balls.
  5. Hats get a band, an inner brim line and one highlight stroke (Ricks' top hat).

### Gap 6. Prop density and story props (every set; effort M per set, 3-5 h each)
- **Ricks counts (mine interior at 4 s):** coffee pot, 2 cups, 2 salt shakers, a candle crate with stencil text, a stool, a hanging lantern, a wall lantern, a glowing crack, gold specks: **about 12 props in one medium shot**. The saloon wide (16 s): about 20 (clock, stove, shelves of bottles, price board "$20.67", gold pan, scales, lamp, window, rug).
- **Ours:** the cabin aisle shows seats, windows and a door; the beach shows sand, a log and the boy; the forest shows cone trees and flat grass.
- **Change:** the set-detail recipe in §4, per set.

### Gap 7. Nature: cone trees and flat ground vs layered forests and scattered ground (Ep 5's forest, beach and river; effort M, 5-6 h)
- **Ricks:** pines with stacked needle layers and a trunk, ferns, stumps, rocks at three sizes, dirt paths, ground cover with 3-4 greens.
- **Ours (`NightSets.tsx`, forest and river bank):** single-cone pines, flat green ground with a few bushes, flat sand with lines.
- **Change:** a `Nature4` kit: pine with 5-7 drooping tiers, a bark texture and a jitter per tree; ground scatter (instanced, `frustumCulled={false}`): pebbles, needles, fern fans, grass tufts, stumps, fallen branches; wet ground darkening and puddles in rain; sand with ripples, driftwood, shells, footprint dents, and wet-sand darkening at the water line.

## 3. Outfit library proposal (`outfits4.tsx`, new file; `LOOKS4` entries pick from it)

Rule for every outfit: **3 layers + 2 accessories + 1 signature**, one main colour, brown-ink seams and fold lines, real-scale pattern.

| Role | Layers | Accessories | Signature |
|---|---|---|---|
| Hijacker in a suit (Cooper) | white shirt, black clip-on tie with a pearl tie pin, dark suit with notched lapels and a pocket square | raincoat over the arm, attaché case | wrap-around sunglasses (lens 60%) |
| Flight attendant 1971 | blouse, A-line uniform dress with a belt, neck scarf | small pillbox cap, wings pin, name badge | the cap |
| Airline pilot | white shirt and black tie, double-breasted jacket with 4 gold cuff stripes and gold buttons | wings badge, peaked cap with a badge | cuff stripes |
| FBI agent 1970s | white shirt, narrow tie, grey suit | belted trench coat with epaulettes, fedora | the fedora |
| Police officer | button shirt with pocket flaps and shoulder patch | belt with radio and holster, star badge, peaked cap | the badge |
| Ground crew | coverall with reflective bands | ear defenders, work gloves, marshalling wands | ear defenders |
| Searcher / volunteer | flannel shirt, rain poncho | rubber boots, flashlight | hood up |
| Kid 1980 | striped T-shirt, shorts | sneakers with socks, baseball cap | the stripes |
| Banker / boss | shirt with sleeve garters, waistcoat, jacket | pocket-watch chain, ring | the chain |
| Con artist | loud check suit, waistcoat | boutonniere, pocket square, two-tone shoes | the flower |
| Hacker | T-shirt, hoodie with drawstrings and kangaroo pocket | headphones round the neck, laptop | headphones |
| Thief crew (Ep 4 kit, keep) | hoodie or jacket over a T-shirt | ski mask with drawn brows, black gloves | mask colour |

How it plugs in (one small, safe change to `toon4.tsx`): `LOOKS4[x].outfit` becomes either the old string (old episodes still render unchanged) or an object `{base, layers: ['shirt','vest','jacket'], acc: [...], sig}` handled by `outfits4.tsx`.

## 4. Set-detail recipe (every set, before a camera is placed)

1. **Write the palette** (5-6 hex) and **the prop list** before building: at least **6 big, 8 medium, 12 small props** per set, of which **3+ carry story text**.
2. **Every big surface textured** from the kit (§2 gap 2), at real scale, with edge wear and a dirt gradient. No flat area over 10% of a frame (measure: flat blocks under 35%).
3. **Wear and use:** scuffs on floors where people walk, stains under cups, a coat over a seat, an open magazine, crumpled paper, cables.
4. **Practicals:** 2-3 visible light sources per interior and 1-2 per night exterior, each with a glow mesh and a real light.
5. **Three depth layers** in every shot: a foreground edge (seat back, doorframe, plant, rail), the subject in the middle, a filled background.
6. **Gate (measured on a still):** edge density ≥ 10%, flat blocks ≤ 35%, brightness 100-115 (night 60-80), heads not blooming.

Applied to the Episode 5 sets (examples of what to add):
- **CabinSet:** plaid at 15 cm repeat with seat-back seams and headrest covers; overhead bins with latches and seat-number placards; reading lights and call buttons; window shades half down; carpet with an aisle runner and wear; ashtrays in armrests (1971); seat pockets with magazines and sick bags; a galley curtain; a NO SMOKING / FASTEN SEAT BELT sign lit; a raincoat over the seat; a bourbon glass and soda can on the tray.
- **AirportSet:** concrete with expansion joints and oil stains; painted taxi lines worn; a fuel truck, baggage carts, wheel chocks, cones, a stair truck; terminal windows with lit interiors and silhouettes; floodlight towers; a windsock; puddles reflecting lights at night.
- **NightSets (forest, river):** the `Nature4` kit; a search line with flashlight beams; a parked police car with a light bar; a river with moving ripples and rocks at the edge.
- **ATMSets:** already the densest (98 meshes); add textures (brick jitter, worn checker, grimy kitchen tiles) and AO.

## 5. Effort and order

| Step | What | Effort | Gain |
|---|---|---|---|
| 1 | Light and render fixes (skin, bloom threshold, N8AO, soft shadows, standard materials on sets) | 3-4 h | Every frame; fixes glowing heads |
| 2 | Framing rule into `hidden-hands-camera` and the shot plan | 1 h + per-episode camera pass | Shows outfits and sets; hides nothing new |
| 3 | Texture kit `textures4.ts` (or CC0 textures with OK) | 8-12 h (3-4 h with CC0) | Detail ×2, flat area halved |
| 4 | Face, ink and hair v3 | 4-6 h | Ricks-level faces |
| 5 | Outfit library `outfits4.tsx` | 8-10 h | Characters look designed, roles read |
| 6 | Set recipe applied per set; `Nature4` kit | 3-5 h per set; 5-6 h for nature | Lived-in worlds |

Steps 1-2 alone should move us most of the way on first impression; steps 3-5 close the detail gap.

## 6. How to build it without breaking Episode 5

1. New files only first: `LookLab.tsx` (a still composition: Cooper in the cabin, the pilot, the boy on the beach; before and after side by side), `textures4.ts`, `outfits4.tsx`, `Nature4.tsx`, and a `PostV2` in a new file.
2. Render the LookLab stills on the RTX 4050 (`npx remotion still GpuCheck` first), compare against the Ricks frames at the same size, measure edge density and flat blocks, show the user.
3. Only after the user OKs the stills, and after Episode 5 is finished, switch `toon4.tsx`, `ShortEngine.tsx` and the sets over (old looks keep working through the string/object `outfit` switch).

## 8. Asset design and materials: theirs vs ours (added 17 Nov after the user's question)

Evidence: `look-upgrade/assets-materials-refs-top-vs-ours-bottom.jpg`. Top: the Ricks NELLIE cart and rock pile, the Instinct sheriff SUV, the Napoleon throne, the Aged Backwards living room. Bottom: our ATM, our Cadillac street, our briefcase bomb, our plane and stairs.

### What the reference assets do
1. **Real shapes, not boxes.** Every edge is bevelled (rounded by a few cm), so it catches a highlight line. The SUV has curved panels, wheel arches, mirrors, door seams and handles; the throne has studs, a carved frame and a padded cushion; the rocks are sculpted lumps, each different.
2. **Each surface has its own material.** Even on one prop: car paint with a clear-coat reflection, chrome, tinted glass reflecting the sky, rubber tyres with tread, emissive light-bar lenses. On the throne: polished gold, velvet with a soft sheen, wood.
3. **Wear and age.** The NELLIE cart's paint is chipped along the plank edges, the metal brackets are darker, the boards are uneven. Rocks have speckle and dirt.
4. **Story graphics printed on the asset** like real decals: "SHERIFF" and a star on the door, "NELLIE" stencilled on the planks, a "YOUR SPEED 15" sign.
5. **No ink outline on props or sets.** Only the characters are outlined. The props are lit like real objects, so the drawn people pop out of a believable world. (Instinct, Napoleon, Ricks and Backwards all do this; only Prisoner inks its walls.)
6. **Lit by the scene:** soft shadows, ambient occlusion in every seam, and the sky reflected in glossy surfaces.

### What our assets do
1. **Built from code primitives:** boxes, cylinders and spheres with hard edges (`ATMProps.tsx` 28 meshes, `CooperProps.tsx` 26). The ATM is a box with flat panels; the dynamite is three plain cylinders; the stair truck steps are slabs.
2. **One flat toon colour per part** (`MeshToonMaterial` or `MeshBasicMaterial`). Paint, metal, glass, rubber and wood all look like the same matte plastic. Only 5 texture maps in all of `ATMProps.tsx`.
3. **No wear:** every surface is clean and new.
4. **Ink-black edges on props**, the same style as the characters, so props read as stickers and fight with the people for attention.
5. **No reflections:** no environment map, so metal and glass have nothing to reflect.

### Material library (`materials4.ts`, new file; all in three.js, no download needed)
| Material | Recipe | Used for |
|---|---|---|
| Car paint | `MeshPhysicalMaterial` with roughness 0.35, clearcoat 1, clearcoat roughness 0.08, env map | cars, plane fuselage, ATM shell |
| Chrome | metalness 1, roughness 0.15, env map | bumpers, grilles, trim, handles |
| Brushed metal | metalness 0.9, roughness 0.45, stretched noise roughness map | ATM, galley, rails, briefcase latches |
| Glass | `MeshPhysicalMaterial` with transmission 0.6, roughness 0.05, slight tint, env map | windows, windscreens, lamps |
| Rubber | roughness 0.95, near black, tread normal map | tyres, belts, cables |
| Painted wood | wood grain map, paint layer with edge chips, roughness 0.7 | crates, signs, carts, benches |
| Fabric and velvet | weave normal map, `sheen` 0.6 | seats, curtains, carpets, cushions |
| Brick and stone | mortar normal map, ±8% per-block colour jitter, dirt at the base | walls, fireplaces |
| Plastic | roughness 0.5, a little clearcoat | phones, buttons, signs |
| Emissive | `toneMapped={false}` plus bloom | screens, lamps, light bars, signs |

Plus, for all of them:
- **Environment light** from three's built-in `RoomEnvironment` (via PMREM). This is what makes glossy materials look real.
- **Bevels** with three's built-in `RoundedBoxGeometry` (radius 1-3 cm at real scale) instead of `boxGeometry`.
- **No ink outline on props or sets.** Characters keep theirs.
- **Decals** for story graphics, using a canvas texture on a slightly offset plane (keep the anti-flicker gap of at least 0.05 units).

## 9. Do we need Blender all the time? **No. Use Blender as the asset workshop, not as the renderer.**

Decided with skill `render-tool-choice` and the evidence above:
- **Rendering in Blender all the time: no.**
  - Cycles is 16-21 s per frame, about 8-9 h per Short on this RTX 4050.
  - EEVEE needs whole sets built and animated inside Blender (20-40 min per Short, plus days of set work), and it would leave behind the Toon4 cast, poses, grips, faces, captions and the 13-16 min Remotion pipeline.
  - The Binance test proved that re-rendering code scenes in Blender gives the same picture.
  - Most of the gap (light, AO, glow, materials, textures, framing) is fixable in code at no extra render time (§2 gaps 1-3, §8).
- **Blender for modelling hero assets: yes.** This is the one thing code is genuinely bad at: curved, sculpted and bevelled shapes such as car bodies, plane noses, rock piles, tree trunks, a throne, a sofa, curtains with folds.
  - Model them in Blender by Python script, the way `blender/tunnel_pilot.py` works: bevel and subdivision modifiers, UVs, and baked ambient occlusion plus a wear map.
  - Export each as `.glb` into `hidden-hands-video/public/kit/`.
  - Load them in the Remotion scene with three's built-in `GLTFLoader` and give them the §8 materials.
  - The render stays in Remotion on the RTX 4050 at about 13-16 min per Short. Blender never runs during a Remotion render.
  - Cost: about 1-3 h per hero asset, and each asset is reusable across episodes (planes, cars, airport kit, forest kit, office kit).
- **Optional:** free CC0 models (Poly Haven, Kenney, Quaternius) as a starting point for generic props. This needs the user's OK for each download.
- **Proposed update to `render-tool-choice`** (after the user agrees): add a rule 3b. "Gap is asset shape or material detail → model the asset in Blender, export GLB, render in Remotion."

### Which assets go where
| In code (materials4 + RoundedBox + textures) | Modelled in Blender, exported GLB |
|---|---|
| Rooms, walls, floors, counters, shelves, crates, signs, boxes, screens, papers, bags, cash, seats (rounded boxes + fabric) | Cars and vans, aircraft, rock piles, tree and pine kits, sofas and armchairs, curtains, thrones and statues, lamps with curved shades, guns or tools with curves |

## 7. Needs the user's decision
0. Keep the character shape (recommended, §0), or change to the 2D egg-head style of Prisoner and Aged Backwards (that means rebuilding the cast; no measured benefit).
1. Approve the plan and its order (or reorder).
2. **CC0 photo textures (ambientCG / Poly Haven) yes or no.** They are the faster way to match Ricks' game-engine surfaces; drawn canvas textures are the no-download route.
3. The framing rule (head at most 35% of the frame width by default) changes how our Shorts look on the first frame; confirm.
4. Blender as the asset workshop (§9): model hero assets in Blender, render in Remotion. Approve, and say whether CC0 starter models may be downloaded.

## 10. LookLab prototype results (17 Nov 2026, rendered on the RTX 4050)
New files only: `hidden-hands-video/src/three/LookLab.tsx`, `src/three/materials4.tsx`, `src/looklab/index.ts` + `Root.tsx` (its own entry; the shared `Root.tsx` and all set and cast files are untouched).
Render: `npx remotion still src/looklab/index.ts LookLab out.png --props='{"look":"new","cam":"medium","props":true}'` (`look` old|new, `cam` close|medium).
Sheet: `look-upgrade/lab-before-after.jpg` (old close, new close, old medium, new medium); single stills in `look-upgrade/lab/`.

What "new" does, without editing the set or cast files:
- the set renders PBR (the kit's own `ToonCtx` = false switch);
- `LitWorld` hides the ink hulls on props and sets and adds grain bump and environment reflections;
- `RoomEnvironment` light, a shadow-casting reading light, N8AO, and bloom threshold 0.9;
- cream skin `#C9B09E` (renders about `#EFD6C4`);
- the row-18 props: tray table, bourbon with ice, a soda can, a napkin, a folded raincoat;
- medium framing from across the aisle, with the head turned to camera.

| Still | Brightness | Clipped white |
|---|---|---|
| old close (Ep 5 shot 1) | 146 | 4.7% |
| new close | 111 | 2.9% |
| old medium | 144 | 0.8% |
| new medium | 104 | 0.4% |

What it proves:
- Heads stop glowing: the face is cream with a darker side, like the references.
- Brightness drops from 145 to the reference band of 100-115.
- Walls and seats get light falloff and contact shading; props are no longer inked.
- The medium shot shows his suit, the tray and the cabin.

What it does not fix yet:
- The cabin still looks thin. That needs the next steps: the texture kit, rounded and bevelled seats, outfit layers, face v3.
- The close-up still clips a little at the top of the head. The Ep 5 shot-1 key light sits very near the face; lower it per shot or move it to the side.

Lesson for the switch-over: **toon skin is lifted about 1.3x by our cabin lights.** Pick the skin colour by its rendered value (target `#EFD6C4`), not by its hex.


### 10b. The cabin row rebuilt to the asset rules (17 Nov 2026)
New file `hidden-hands-video/src/three/CabinRow4.tsx`, used for rows 15-20 in the new look. `CabinSet` skips those rows through its `skip` prop, so the file itself is unchanged.

Asset spec, written before building:
- **Seats:** rounded cushions with a front roll; tapered backs with a rounded top; a cream linen headrest cover (`#DCD3BF`, not white).
- **Fabric:** 1971 plaid at real scale (about 15 cm per repeat, muted rust, brown and mustard) with fabric sheen.
- **Seat backs:** a stowed tray with a latch, and a seat pocket holding a "SKYWAYS" magazine and a sick bag.
- **Armrests:** dark brown, rounded, with ashtray lids in grey brushed metal plus a hinge and a dark slot. These replace the white boxes the user circled.
- **Frame:** brushed-metal legs on feet, so the floor shows under the seats.
- **Belts:** grey webbing straps with a buckle on the empty seats.
- **Row 18E:** the tray is folded down with its two arms.

Sheets:
- `look-upgrade/lab-before-after.jpg`: old close-up, new close-up, old medium, new medium with the rebuilt rows.
- `look-upgrade/lab-rows-steps.jpg`: old medium, lit-world only, lit world plus rebuilt rows.

| Still | Brightness | Flat area | Clipped | Head colour |
|---|---|---|---|---|
| old medium | 155 | 36% | 0.81% | `#FFFFE4` (glow) |
| new medium, rows rebuilt | 111 | 25% | 0.17% | cream, shaded on the far side |

Lessons:
- **Every part was named before it was built, and it shows.** The seats read as real 1971 seats at phone size, and the white blobs are gone.
- **A belt drawn as one wide tan strip read as "a plank"; narrow dark webbing reads as a belt.** Small parts need their real proportions and a mid value.
- **The reading light aimed at the head turned the face orange.** Aim practicals at the props (the tray), not the face.
- **Skin must be re-tuned whenever the light changes.** With softer light the base became `#E8D5C5`. Check the rendered head every time.
- **Cameras placed for the old seats need re-placing.** In the shot-1 close-up, the new headrest cover of 17E becomes a big cream block in front of the face. When the switch happens, re-check every camera against the new seat sizes.


### 10c. Cooper's layered outfit (17 Nov 2026), APPROVED by the user
New file `hidden-hands-video/src/three/CooperOutfit4.tsx`; LookLab prop `"outfit": true`, camera `"aisle"` for a front-on check. `toon4.tsx` is untouched.
- **Shirt:** the Toon4 body in `#ECE8DF`, with shirt cuffs at the sleeves.
- **Jacket shell:** charcoal wool with a fine pinstripe; notched lapels; two flap pockets and a breast pocket; side seams, waist folds and a darker hem; the V cut out so the shirt and tie show.
- **Tie and buttons:** a 3D black tie (knot plus tapered blade), a gold tie clip with a pearl centre (case-file detail), two buttons a value lighter than the cloth, and a pale blue-grey pocket square.
- **Glasses:** rounded dark wrap-around lenses in thin frames with one glint each, replacing the black boxes.
- **Sheet:** `look-upgrade/cooper-outfit-before-after.jpg` (aisle old, aisle new, seated old, seated new).
- **Leftover:** the collar points read as thin lines.
