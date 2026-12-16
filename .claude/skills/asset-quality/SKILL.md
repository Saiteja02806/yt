---
name: asset-quality
description: Make every asset (vehicles, furniture, props, signs, kiosks, lamps, food, money, tools) look as good as the reference cartoon-3D videos instead of stacked boxes. A study-then-build process (crop and measure the reference asset, name its parts, build the silhouette from a curved profile, round every edge, give it real materials, add detail in layers), proven recipes with code (the toy car in vehicles.py, kiosk, gate, lamp post, cones, gold bars), the mistakes we made, and a mandatory close-up check beside the reference before an asset goes into a set. Use whenever you build or change any asset or prop, when a set "looks plain", and when the user says an asset (car, furniture, prop) does not look good. Both channels. Pairs with color-light-glow (colour and glow) and hidden-hands-ricks-look (the overall look).
---

# Asset quality: assets carry the value of the frame

Built 28 Nov 2026 after the user said of the Episode 14 street: "the car was not looking good... these cars, all of that,
come under assets... the assets really add up in value, so we also need to have a look at these assets as well"
and asked for a skill "so that I don't have to say it every time".
**What happened:** the first police car and taxi were two stacked boxes with box wheels and flat paint. They read as
placeholders next to the reference's soft, glossy toy cars, and dragged the whole frame down even though the set,
light and colour matched. **One weak asset in the frame makes the whole frame look cheap.**

Old notes (reference only, not current rules): `yt/old/skills/hidden-hands-asset-design/SKILL.md`.

---
## 1. The rule: study the reference asset BEFORE building it
1. **Find it in the reference.** Grab the frame at full size (1080p) and crop the asset:
   `ffmpeg -ss <t> -i <ref.mp4> -frames:v 1 f.png`, then crop with PIL. Transition frames lie: check the crop shows the asset.
2. **Measure its colours** with `color_probe.py --swatch` (skill color-light-glow): body, glass, trim, lights.
3. **Name its parts** in a list before writing code. Car example: body (bonnet, windscreen, roof, rear screen, boot),
   side windows, wheel arches, tyres, hubcaps, bumpers, grille, headlights, tail lights, door seam, door panel, roof sign/light bar.
   If you can't name 8-15 parts, you haven't looked closely enough.
4. **Describe its style in one line.** Episode 14 vehicles: "soft rounded toy cars, glossy paint with highlights,
   chrome bumpers, round lights".

## 2. How a good cartoon asset is built (the five layers)
1. **Silhouette from a curved profile, not boxes.** Draw the side outline as points (x along the object, z up) and
   extrude it to the width (`_prism()` in `episode-14-prison-stay/design/vehicles.py`). A car, bench, mailbox, kiosk
   roof or bathtub is a profile, not a stack of cubes.
2. **Round every edge.** Bevel (0.05-0.11 m, 3 segments) + Subdivision Surface level 2 + smooth shading on soft
   objects; bevel 0.01-0.04 on hard ones (signs, crates, kiosks). Hard 90-degree edges read as "placeholder".
3. **Real materials per part** (not one flat colour for everything):
   - paint / plastic: roughness 0.25-0.3 + clear coat 0.5-0.6, so curves catch highlights (`paint()` in vehicles.py);
   - glass: dark blue-grey, roughness 0.08; chrome/silver: metallic 0.35, roughness 0.3, coat 0.5 (full metal reflects the
     dark ground and reads black); rubber/tyres: matte 0.7; cloth, wood, stone: matte 0.8-0.95;
   - lights: emissive (headlights cream, tail lights red, sign boxes), stronger at night plus a real point/spot light;
   - colours from the reference measurement, converted to linear (`lin()`), never guessed.
4. **Detail in layers, at readable size.** Primary shape -> secondary parts (windows, wheels, bumpers, awning,
   doors) -> small accents (hubcaps, seams, stripes, text, lights). Each layer must read at phone size; details
   smaller than ~0.5% of the frame width become noise, so leave them out.
5. **Text and story on the asset.** POLICE on the door, TAXI on the roof sign, PRISON over the gate, newspaper rows,
   CITY BANK letters. Text is part of the asset, not an afterthought.

## 3. Proven recipes (code to reuse)
- **Toy car** - `vehicles.car(kind, x, y, rot_deg, night)`: kinds police / taxi / sedan. Curved profile body, bevel 0.11 +
  subsurf 2, glossy paint, side windows (flush plates 0.004 outside the body), windscreen and rear screen offset along the
  glass's OUTWARD normal, dark wheel-arch discs, bevelled tyres, metallic hubcaps, silver bumpers, grille, round head and
  tail lights, door seam; police: white door panels with POLICE, rounded red/blue light bar (+ coloured point lights at
  night); taxi: roof sign + black side stripe. Close-up test scene: `design/car_test.py`.
- **Street kit** - `design/street_tunnel.py`: arched prison gate (stone surround, dark opening, bars, sign), newsstand
  (kiosk, slanted red awning, pastel newspapers with text lines, vendor), lamp post (post, glowing globe, black cap),
  traffic cone (base, cone, white stripe), bin, hydrant, city blocks with framed window grids.
- **Gold bars / precious props** - `shelf_gold()` in `design/sets.py` (see color-light-glow 4a).

## 4. Mistakes we made (do not repeat)
1. **Stacked boxes for curved objects** (first police car, taxi, ships, ATMs): always reads as a placeholder.
2. **Flat single-colour material**: no highlights, so a glossy object looks like clay. Paint needs coat/low roughness.
3. **Full-metal chrome** reflected the dark ground and went black. Use partial metal + coat for cartoon silver.
4. **Windows hidden inside the body**: after bevel + subsurf the surface moves; place glass 0.004 m OUTSIDE the body's
   flat side, and push sloped glass along its outward normal (check the normal's sign: our first windscreen went inward).
5. **Floating parts** (a mirror ball hanging in the air): every part must touch its parent. Check close up.
6. **Props colliding** (a bin inside the newsstand): check footprints in the wide shot.
7. **Ink outlines on props** (Nov 2026) made them look like stickers; the Ep 14 reference has none on sets and props.
8. **Shipping an asset only seen in the wide shot.** Problems hide at that size and show the moment a shot gets close.

## 5. The check (mandatory before an asset goes into a set)
1. Render the asset alone in a **close-up test scene** (like `car_test.py`): plain ground and wall, the set's light
   and grade, 3/4 view, at least two assets side by side.
2. Put the close-up **beside the cropped reference asset** at the same size.
3. Answer honestly; any "no" = fix before using:
   - [ ] Does the silhouette match the reference style (rounded/toy vs boxy)?
   - [ ] Are all edges rounded at the right scale?
   - [ ] Does each part have its own material, and do glossy parts show highlights?
   - [ ] Can you name every part in the render, and do the main parts read at phone size (270 px wide)?
   - [ ] Are colours within ~20 RGB of the reference swatches (`color_probe.py --swatch`)?
   - [ ] Nothing floating, nothing inside something else, glass visible from every side the camera sees?
   - [ ] Text/story details present (signs, labels)?
4. Then render it in the real set and run `color_probe.py --ref ... --ours ...` on the frame.
5. Save the asset as a reusable function in a shared file (vehicles.py, street_tunnel.py, sets.py), not inline in one scene.

## 6. Memory and render limits on this machine
- About 2-4 GB of RAM is free: render each set in its own Blender run; textures capped at 1024 px; at most ~5 characters
  plus a dressed set per render. Kill hung Blender processes before re-running.
- Assets themselves are cheap (a car is ~40 parts); characters are what cost memory.

## 7. History
- 28 Nov 2026: police cars and taxi rebuilt from stacked boxes into soft glossy toy cars (vehicles.py); gate, newsstand,
  lamp caps, cones, crowd added; this skill written at the user's request.
