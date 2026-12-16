---
name: hidden-hands-world-design
description: "HIDDEN HANDS ONLY. How to design and build the worlds of money-crime stories (offices, banks, vaults, trading floors, homes at night, hacker rooms, streets, courtrooms, tunnels) at Ricks quality: textured materials, prop density, story text in props (signs, papers, screens, calendars, newspapers), the two-worlds lighting (victim vs villain), depth layers, screens kept under 20%, and a set check. Use before building or changing any Hidden Hands set and when reviewing one. Pairs with hidden-hands-3d-visuals (measured palettes and brightness) and render-tool-choice. Not for Panic Lab."
---

# Hidden Hands: world design

Experience to respect: `hidden-hands-shot-check` §3 (Episode 1, Brazil and Binance failures), `hidden-hands-3d-visuals` (measured palettes and brightness, the Blender pipeline), `render-tool-choice`. Map: `.claude/skills/README.md`.

Read first: `knowledge/visuals/backgrounds.md` (measured palettes, brightness, layering), `knowledge/craft/README.md` §2, and skill `render-tool-choice` (code or Blender).

**Light and materials for every set:** the user-approved recipe in `hidden-hands-asset-design` §0 (target frame `knowledge/visuals/img/approved-lit-world-cabin.png`). **Props, vehicles, furniture and their materials:** designed with `hidden-hands-asset-design` (drawn people in a lit world: no ink on props, real materials, value control).

## 1. What makes a Ricks-level world
- **Real-feeling materials:** rock with cracks, wood grain, worn metal, carpet, marble in banks, brushed steel in vaults, glass towers. Use textures (CC0 libraries such as ambientCG or Poly Haven with the user's OK, or generated textures). Flat coloured boxes are the Episode 1 failure.
- **Prop density:** 8-15 props per set, in big, medium and small sizes. Banks: counters, ropes, a vault wheel, money bags, a security camera, a clock. Offices: desks, monitors, plants, a coffee machine, a whiteboard, papers. Homes at night: a lamp, a mug, posters, cables, a laptop.
- **Story text in props** (Ricks: "SURE THING MINE EST. 1899", a 1909 calendar, a "MILLIONAIRE" newspaper; the Japan office: "CAREER DEVELOPMENT ROOM", "KEN" nameplates). Every set gets **3 or more readable story props**: a company sign (made up, never a real logo), a date on a calendar, a headline, a sticky note, a file name on screen, an amount on a cheque. All of it must match the case file.
- **Wear:** scratches, stains, dust, used objects. Worlds look lived in.

## 2. Two worlds, two lights
- **Victim world:** warm daylight or warm lamps; brightness 100-115, saturation 23-27.
- **Villain world:** a cold blue base, screens glowing, and **a coloured key light on faces** (never under brightness 80 on faces).
- **Mood shifts on story beats:** the alarm turns everything red; the night falls when the hack starts; the dawn comes with the arrest.
- Palette per location written before building: 5-6 hex colours, one dominant temperature, one accent (`hidden-hands-3d-visuals`).

## 3. Depth and composition
- Three layers: **foreground framing** (a monitor edge, a plant, a doorframe, a stack of files), the **mid-ground** (characters and the key prop), a **filled background** (city through windows, rows of desks, shelves).
- No flat area over 10% of the frame; break walls every 3-4 m with doors, windows, posters and shelves.
- **Measured 17 Nov 2026 (`video-logic-check/looks.py`):** references have about 20% flat area, Episode 5 had 49%. Every surface in the references carries texture: wood grain, gravel, brick, wallpaper patterns, rugs, stains, wear. A smooth single-colour wall, floor or sky is the most visible sign of "cheap". Give every large surface a texture or pattern, and fill skies with clouds or a gradient plus shapes.
- **No burnt white:** keep large white surfaces (paper close-ups, white walls, headrests, white fuselages) off-white with texture, and keep the Knee roll-off on (`hidden-hands-asset-design` §0). Whole-video clipped white should be about 2%.
- **Show the whole thing named** (a bank, a shop, a tower) when it's the subject.

## 4. Screens and abstract pictures
- **Screens and laptop UIs in under 20% of shots** (Binance was about a third). Act the moment out with people and objects instead.
- When a screen is needed, put it **in the world** (on a monitor in the room, seen over a shoulder), with clear big text, not a full-frame flat UI.
- **Metaphors:** one per idea, never repeated (the vault coins four times in Binance).

## 5. Build route
- Use the existing code sets (Binance, Brazil) when the story fits; add texture and props there first.
- Blender only for sets **built in Blender** (`render-tool-choice`). Never re-render a code video in Blender for "quality".

## 6. Set check
Render 4-6 views (wide, medium, close on the key prop, villain world, victim world). Compare with a Ricks frame at the same size.
- [ ] Textured materials on every large surface; no flat boxes.
- [ ] 8 or more props in the wide shot; 3 or more readable story-text props, facts matching the case file, no real logos.
- [ ] Victim and villain worlds clearly different in light; faces lit in both.
- [ ] Three depth layers; the background filled; no flat area over 10%.
- [ ] Brightness and saturation in range (`hidden-hands-shot-check`).

## Outdoor sets: lessons from Episode 6 set A (18 Nov 2026, compare sheet episode-06-bridge/set/before-after-ricks.jpg)
- Use `ValleyKit.tsx` for outdoor sets: `PineForest` (tall slim jagged pines, in the thousands), `Shrubs`/`GrassTufts` (soft alpha cards; never faceted ball bushes), `Ballast` (3D stones), `TrackHardware`, `Sparks`.
- A few big faceted cones and blob bushes were the main thing that made the set look cheap next to Ricks.
- Steel is I-sections in grey-green paint with soft rust; plain brown square sticks read as wood. Keep the paint subtle, because busy rust blobs read as wallpaper.
- A far ridge plus blue fog (`#B4C8DC`, 90–1150) gives aerial depth. Match the sky's horizon colour to the fog.
- Put a sky sphere's UV seam behind the cameras (rotate the sphere). A seam in frame shows as a pale vertical band.
- Give kit materials `userData.keep`, or keep them outside `LitWorld`. LitWorld rebuilds materials and drops vertex colours.
- Each shot shows its story beat (shot 1: sparks, the grinning foreman, the police car behind them). Use depth of field on medium shots.
- The camera guard throws an error if a camera sits inside the terrain (`hT`).
- Never return a value from `useLayoutEffect`/`useEffect`. An arrow like `() => a && b.copy(c)` returns an object, and React then crashes on cleanup with "c is not a function".
- **Fog bug (found 18 Nov 2026):** `<fog attach="fog">` inside a `<group>` attaches the fog to the group, not the scene, so it does nothing. Use `SceneFog` (BridgeSet.tsx), which sets `scene.fog`. ATMSets, AirportSet, BinanceSets, BrazilSets, Ep1Sets and NightSets still use the old pattern. Check each one before reusing it.
- Wide valley shots: clump the woods with `fbm` (forests, clearings and meadows), put birches on the edges and by the river, drape rapeseed `Field`s on the far hills, cluster grass along edges (`grassKeep`), give the river bank rocks, reeds and foam, and build the far ridge in two layers so the haze stacks them in bands.
- **Metal must read as metal (user, 18 Nov 2026):** brown rails read as wood. Rails are dark grey steel (#45403C to #56504A, metalness about 0.75) with a bright worn running top (#B4B8BC). Rust shows only as a tint, never as the base colour. Wood is the brown in the picture (sleepers), so keep it the only brown.
- **Low tracking shots over rails and grass shimmer** (thin edges and alpha cards). Give those shots `ss: 2.3` (supersampling) in the shot config. The blink check flags it.
- **Sky textures must wrap seamlessly** (crossfade the cloud layer across the u seam, as `skyTexB` does). Rotating the sphere only moves the seam to another camera.
- **Rich textures (user, 18 Nov 2026: "the texture is what makes us stand out"):** every close surface gets a colour map AND a bump map drawn from the same marks (`Textures6.tsx`):
  - sleepers: bleached grain, cracks, knots, end grain, four looks;
  - rails: rust pits with a polished head, bolted joint plates;
  - ballast: thousands of small rounded multicoloured speckled pebbles packed up to the sleeper tops, over a pebble-bed texture;
  - bridge steel: 1024 px paint with flakes, pits and scratches, plus rivet and flake relief;
  - stone: block relief with sunken joints;
  - ground: blade relief.

  Smooth flat fills read as cheap next to Ricks. Compare a close-up crop against a Ricks frame before any render.

## Window views and skylines (U circled the Florence dome, 20 Nov 2026)
A landmark in a painted window view must sit on something: the dome on its drum on the building body, the houses in front of its base, the hills behind it. A lone half-circle in the sky reads as a bell or a lamp.
