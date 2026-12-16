---
name: color-light-glow
description: How colour, light, glow and gradients are made in the reference cartoon-3D videos (Ricks Shorts, the Episode 14 prison reference) and how to reproduce them in Blender or Three.js. Covers why our renders look grey or cream (the AgX grade, white room reflections, flat even light), the anatomy of reference gold, glowing bulbs and lamps, hue-shifting gradients, warm coloured shadows, the AgX-vs-Standard pipeline choice with a calibration procedure, material recipes, and a mandatory measurement check with color_probe.py. Use before lighting or grading any set, when making any shiny, glowing or "precious" object (gold, coins, neon, lamps, screens, fire), when the user says colours look dull, washed, flat or not like the reference, and before showing any still. Both channels.
---

# Colour, light and glow: how the reference gets its colour

Built 28 Nov 2026 from the Episode 14 gold problem (it read cream four times in a row) and a measured study of the
Episode 14 reference (`episode-14-prison-stay/cmp/full`, `cmp/gold`) and the Ricks Shorts (`knowledge/visuals/ricks-fresh/frames`).
**Why this skill exists:** we kept fixing colour by guessing (change a base colour, re-render, still wrong). Colour in a
render comes from FOUR things together: the material, the light colour, the colour pipeline (grade), and the glow pass.
Change the wrong one and nothing improves. Measure first, then change the one that is actually wrong.

Tool: `python .claude/skills/color-light-glow/color_probe.py` (section 7).

---
## 1. What the reference does (measured, not guessed)

### 1a. Saturation holds as things get brighter, then jumps to a white highlight
Saturation of coloured pixels by brightness band (`color_probe.py`):

| | 0-.3 | .3-.5 | .5-.7 | .7-.85 | .85-1 |
|---|---|---|---|---|---|
| Ricks (27 frames) | 0.46 | 0.55 | 0.53 | 0.49 | 0.53 |
| Ep 14 reference (16 frames) | 0.51 | 0.49 | 0.50 | 0.46 | 0.47 |

**Bright areas are as colourful as mid-tones.** Only a thin specular highlight goes white. A render where bright
surfaces fade to cream (saturation dropping in the top bands) will always look "not like Ricks", even if the
average colour numbers match.

### 1b. Anatomy of reference gold (one bar, Ep 14 at 0:41, 1080p)
| Part | RGB | hue / sat / value |
|---|---|---|
| thin line on the rounded top edge | 255,255,182 | 60 / 0.29 / 1.00 (the only pale part) |
| band just below it | 255,223,76 | 49 / 0.70 / 1.00 |
| the whole front face (flat, no falloff) | 237,175,40 | 40 / 0.82 / 0.93 |
| rounded bottom edge | 183,127,35 | 37 / 0.81 / 0.72 |
| shelf under it | 197,137,48 | |

So gold = **constant high saturation (~0.8)**, **light changes the hue** (yellow 49 deg where lit, orange 37 deg where
shaded), **one flat bright front**, **rounded edges** that catch **one thin white highlight**. It is never grey.
The same rule makes any "precious" colour read rich: coins, brass, neon signs, candy-coloured props.

### 1c. Anatomy of glow
- Around a gold highlight: a **pure white core**, then a **halo tinted by the object's own colour** (yellow 46-47 deg,
  sat 0.6-0.7) only **2-3% of the frame width** wide, then straight back to the object colour. No wide white haze.
- A string-light bulb: a white-cream core plateau about 2% of the width (the bulb plus a tight halo), falling to the
  warm wall within about 3%. Coloured bulbs (blue, yellow, pink, orange) are colour at the edge, cream at the core.
- Rule: **glow is tight and takes the colour of what glows.** A big soft white bloom washes the frame out.

### 1d. Gradients shift HUE, not just brightness
- Cell wall going away from the lamp: 52 deg / sat .41 / val .93 near the lamp -> 38 -> 35 -> 34 -> 31 deg / val .73.
  Near the light the colour is YELLOWER; away from it, more ORANGE-BROWN. It does not just get darker.
- An evenly lit wall (courtroom) stays strongly saturated even when dark: 31 deg / sat .64 / val .45.

### 1e. Shadows are warm and coloured; highlights are warm
- Darkest 10% of reference frames: hue 22-50, sat 0.42-0.80. Never grey, never neutral black.
- Brightest 10%: hue 33-47 (warm yellow), sat 0.27-0.46.
- Ricks (more varied scenes): shadows pick up the scene's colour (purple-blue, brown), skies are bright saturated blue.

### 1f. Light has colour and direction (the Ricks look)
- A warm key ("sun" or lamp: yellow-orange) and a cool fill (blue in the shadows). A visible warm patch of light on
  a wall. Bright blue sky outdoors. Frames are bright: Ricks average 99-135.
- Our early sets were lit by one even warm light: everything the same muted brown (colourfulness 17.5 vs Ricks 26-32).

---
## 2. Why our renders went grey or cream (the mistakes, in order of how often they bit us)

1. **The AgX grade compresses bright saturated colour toward white.** Measured on the same gold material: raising its
   brightness from value .74 to .84 dropped saturation from .99 to .60. In AgX the brightest clean gold front we
   could get was about value .80 at saturation .75 (the reference is .93 / .82). **No material setting gets past
   this ceiling in AgX.** Symptom: bright faces of coloured objects read peach / cream while their darker sides look fine.
2. **Metallic surfaces reflect the room.** Our metallic 24k gold on flat shelf bars reflected the pale room and read
   white. Metal colour = what it reflects, tinted. In a cartoon set, keep big flat "gold" mostly non-metallic or
   self-lit; use metallic only on small curved props (a bar in a hand, a coin, a ring), where it reads right.
3. **Self-glow (emission) added on top of lit colour** pushes it brighter and into the AgX wash. Emission must
   REPLACE the lit colour (base colour black, low specular), not add to it.
4. **A high specular / sheen** on a coloured object adds white over the whole face. Keep specular low (≤0.05) on
   self-lit colour; get the highlight from the shape (rounded edges) and the glow pass instead.
5. **Flat even lighting** (one soft light): no warm-cool contrast, no light patch, no hue shift. Looks muted.
6. **A global saturation boost** (compositor Hue/Sat x1.35) turned skin orange and the frame dark-yellow. Push
   saturation through light colour and materials, keep any global lift small (x1.1 at most).
7. **Measuring only the whole frame.** The global probe said "OK" while the gold, a small area, was clearly wrong.
   Always also measure the hero object itself (`--swatch`).
8. **Comparing with our previous render instead of the reference.** (See `hidden-hands-ricks-look` §7.)

---
## 3. The pipeline choice: AgX or Standard

| | AgX (Blender default family) | Standard (plain sRGB, like a game engine) |
|---|---|---|
| What you author is what you see | No: bright saturated colours are compressed toward white | Yes: a colour shows as authored, until it clips |
| Bright saturated gold, neon, sky | Ceiling about value .80 at sat .75 | Exact (237,175,40 is reachable) |
| Forgiving with strong lights | Yes, nothing clips harshly | No: over-lit faces clip to flat 255 |
| Needs | nothing special | a light calibration (3b) |
| Use when | quick sets, mixed lighting, no hero colour objects | the reference has bright saturated hero colours (gold vault, neon, candy props, blue sky) |

The reference videos look like a game-engine render: bright AND saturated. That is the Standard behaviour.
Status 28 Nov 2026: Episode 14 renders in **AgX - Punchy** (`render_sets.py` default). **User decision (28 Nov 2026): keep AgX for now**; Standard stays an option for later. `--std --exp=-3.0` switches to
Standard; it is NOT calibrated yet (skin clips at 255 while the walls are right: the key light hits characters about
3x too hard for Standard). Calibrate (3b) before making Standard the default.

### 3a. AgX: get the most colour out of it
- Look **AgX - Punchy** (keeps more saturation than Medium High Contrast; walls and skin stayed in range).
- Keep saturated hero objects in the safe zone: value ≤ 0.80. Above that they cream out.
- Hero colour objects: self-lit ramp material (4a) at a strength tuned by measurement (gold: 2.0).
- A small compositor lift is fine (Hue/Sat x1.12, value x1.08, contrast +6), never more.

### 3b. Standard: calibrate once per set, then colour is exact
1. Exposure first: put a white card (albedo 0.8) where the main character stands. Set exposure so it reads about
   235-245. Lower the key light (not the exposure) if faces clip while walls are fine.
2. Author every important colour from the reference measurement, converted to linear:
   `lin = c/12.92 if c <= 0.04045 else ((c + 0.055)/1.055) ** 2.4` (c = sRGB/255).
   Example: gold front 237,175,40 -> (0.846, 0.429, 0.021).
3. Self-lit (emission) colours show 1:1 when `strength = 2 ** -exposure` (exposure -3.0 -> strength 8).
4. No compositor saturation/contrast lift in Standard (it pushed calibrated gold to 255,223,0).
5. Re-measure skin, one wall and the hero object against the reference (`--swatch`). Skin target ~176,136,95.

---
## 4. Recipes

### 4a. Rich "precious" colour (gold, brass, coins, candy, neon): the ramp material
Colour comes from a fixed ramp driven by the surface direction, shown as self-lit colour, so lights and grade cannot
grey it. Code: `shelf_gold()` in `episode-14-prison-stay/design/sets.py`.
- Base colour black, specular ≤ 0.05, emission = ramp, strength = GOLD_EMIT (AgX ~2.0; Standard `2 ** -exposure`).
- Ramp on `normal.z` mapped -1..1 -> 0..1: 0.30 dark orange (bottom edge) / 0.50 the main face colour /
  0.80 light yellow (upper edge) / 0.93 near-white (the highlight line) / 1.00 yellow (flat top).
- For other colours keep the same idea: one hue family, hue moves toward yellow/lighter on top and toward
  red/darker below, saturation constant, one pale highlight line.
- Shape: **rounded edges** (bevel 0.05 m, 5 segments, smooth shading) so the highlight line exists.
- Metallic only for small curved props (bar in a hand), never big flat faces.

### 4a-2. Make precious things GLOW (user, 28 Nov 2026: "the gold bars will be glowing… why hasn't our colour skill fixed it?")
The reference gold does not just have the right colour, it GLOWS: a thin near-white line on each rounded top edge,
a soft gold halo, and 4-point star sparkles. Measured (gold_probe.py): reference gold 220,162,48 (val .86) with 1.8% of
the gold area as glint pixels; ours had the right hue, val .77, ZERO glints, so nothing could glow.
**Why the skill missed it (do not repeat):**
1. It specified only the FRONT colour. The flat top was a white-yellow ramp stop and washed to cream in the Ricks grade.
2. Its glow rule said "only highlights above the threshold glow" - but no gold pixel was ever made bright enough
   to cross the glare threshold (1.0 scene-linear), so the glow pass had nothing to spread.
3. The gold was tuned in plain AgX; then the Ricks grade (+0.35 exposure, Hue/Sat x1.12, value x1.08) was added and
   the gold was never re-measured. **Any grade change = re-measure every hero colour.**
4. The probe checked a median colour only; no glint or halo check (now gold_probe.py).
**Recipe (shelf_gold() in episode-14-prison-stay/design/sets.py):**
- body: the 4a ramp (bottom dark orange / front 0.846,0.429,0.021 / upper edge light yellow), flat TOP stays gold
  (0.80,0.40,0.012), never white;
- GLINT band: Map Range (smoothstep) on normal.z 0.55->0.74 times 0.92->0.78 = a narrow band on the rounded top edge;
  emission strength there = body x 9 (GOLD_GLINT). These are the only pixels above the threshold;
- body strength in the Ricks grade (exposure -0.9 + lift): GOLD_EMIT 2.4. A wider band (0.45-0.95) washed the fronts
  pale - keep it narrow;
- shape: bevel 0.05 x 5 segments + smooth shading, or there is no rounded edge for the glint to sit on;
- compositor: FOG_GLOW threshold 1.0 size 7 (the halo) + a STREAKS glare (4 streaks, 45 deg, threshold 14, fade 0.88 - at threshold 6 the eye whites, sweat drops and pocket squares sparkled too; keep it above every non-gold emitter)
  for the star sparkles on glints only (shots.py grade()).
- Same recipe for coins, crowns, jewels, trophies, neon: one saturated body + a thin very bright glint edge + glare.
- EVERY gold object in the video, not just the hero shelf: a held prop bar kept the old brass material and read dull olive next to glowing shelf gold (Ep 14 s17). Swap all gold props to the same material (shots.py glow_gold_props()) and check every shot with gold.
**Check:** `python .claude/skills/color-light-glow/gold_probe.py <our still> <reference still>` - body hue/sat/val
within ~0.08 of the reference, glints present (>0.5% of the gold), halo brighter just outside the objects;
then LOOK at the still full size: you must see the white edge line and the star sparkles.

### 4b. Glowing bulbs, lamps, screens, neon
- Emission colour saturated (e.g. blue 0.05,0.45,1.0 / yellow 1.0,0.6,0.02 / pink 1.0,0.12,0.3 / orange 1.0,0.3,0.02),
  strength ~0.9 in AgX: the core reads cream, the edge reads coloured, like the reference.
- A low-power point light in front of each lamp (8 W) to put its colour on the wall.
- Too strong (2-3+) and every bulb reads white whatever its colour.

### 4c. Glow pass (bloom)
- Blender: compositor Glare FOG_GLOW, threshold 1.0, size 7 (`hh_kit.glow`). Only real highlights and emitters
  should cross the threshold, so the halo stays tight (2-3% of width) and takes the object's colour.
- Three.js / Remotion: `Bloom luminanceThreshold 0.85-0.9, intensity 0.5-0.6, mipmapBlur`; emissive materials with
  `toneMapped: false` on the parts that must glow. A low threshold (<0.7) blooms the whole frame grey-white.

### 4d. Coloured light (the Ricks key/fill)
- Warm key (1.0, 0.88, 0.70) soft area light + a warm "sun" spot (1.0, 0.78, 0.45, spot 30 deg) making a visible patch
  on the wall behind the character + a cool fill (0.62, 0.74, 1.0) with no shadow. `soft_light()` with `RICKS = True`.
- Night: the blue key IS the light (no sun patch), key x2.2 so faces still read.
- Exteriors by day: bright saturated blue sky (top 0.06,0.22,0.75 / horizon 0.40,0.62,0.92), warm facade.

### 4d-2. Day street, dusk, underground (Ep 14 polish, 28 Nov 2026, measured and probed)
- **Day street:** the reference is mostly NEUTRAL (greys/beiges, sat 0.07-0.18) with a PALE blue-grey sky; the colour
  comes from small props (yellow taxi, red hydrant, green bin). A saturated deep-blue sky was wrong. Light the side
  buildings too (an area light on the prison side), or they fall into shadow and the frame drops to brightness ~100.
- **Dusk:** EVERYTHING warm (hue 18-26, sat ~0.5) including the GROUND (the street glows 167,115,75); pale pink sky;
  warm uplights on the facade; dark navy police cars with white doors and red/blue emissive light bars + coloured
  point lights. A grey road at dusk drops colourfulness by a third (19 vs 27).
- **Underground cutaway:** warm brown earth (150,100,72) against COOL dark timber (38,34,38) and a cool blue world /
  key from above; warm only from the candle and lantern. Warm timber + warm light = everything burnt orange
  (colourfulness 35 vs 17, shadows sat .93).
- Workflow that converged in 4 renders: measure ref swatches -> build -> probe -> change only what the probe flags.

### 4e. Gradients and shadows
- Make light hue-shift: warm-yellow key, warmer-orange or blue fill, so walls go yellow near the light and
  orange/brown or blue away from it.
- Never neutral grey shadows: ambient/world colour warm (indoors) or blue (night/outside), so the darkest 10% keeps
  hue and saturation ≥ 0.4.
- Avoid one huge deep-red or deep-colour surface in shadow (our curtain read sat 0.95 in the darkest 10%).

---
## 5. Three.js / Remotion notes (our code kit)
- The `toon()` ramp in `oilkit.tsx` caps at the base colour: brightness comes from lighter base colours, not more light.
- Tone mapping: keep `toneMapped: false` on emissive hero colours if ACES/AgX-like tone mapping is on, or they cream out
  for the same reason as section 2.1.
- The same ramp idea (4a) works as a custom shader: colour = mix(dark, face, light, highlight) by `normal.z`.

---
## 6. Order of work for any set
1. Pick the pipeline (section 3). 2. Light with colour (4d). 3. Hero colour objects as ramp materials (4a).
4. Lamps/screens (4b). 5. Glow pass (4c). 6. Measure (section 7). Fix the ONE thing the numbers point to. Repeat.

## 7. The check (mandatory before showing any still)
```
python .claude/skills/color-light-glow/color_probe.py --ref <reference frames or video> --ours <our renders>
python .claude/skills/color-light-glow/color_probe.py --swatch <our render> x y [x y ...]     # the hero object, skin, a wall
```
Pass when:
- [ ] colourfulness ≥ 85% of the reference's, brightness within ±18;
- [ ] saturation in the bright bands (.5-.7, .7-.85, .85-1) within 0.10 of the reference (no cream wash);
- [ ] shadows keep hue and saturation ≥ 0.4 (not grey), highlights warm unless the scene is cold;
- [ ] hero object swatches within about 20 RGB of the reference's measured colours (gold front 237,175,40);
- [ ] glow profile: white core, tinted halo gone by 3% of width;
- [ ] precious / glowing objects (gold, coins, neon): `gold_probe.py` shows glints and a halo, and the full-size still shows glint lines + star sparkles (4a-2);
- [ ] if the grade changed since the hero colours were tuned, re-measure them now (4a-2 point 3);
- [ ] then the side-by-side with the reference frame (`hidden-hands-ricks-look` §7).
If the global probe says OK but your eye says no, swatch the object: the problem is usually local (section 2.7).

## 8. History
- 28 Nov 2026 (later): gold read flat/pale in the Ep 14 shots - no glints, so nothing glowed; tuned before the Ricks grade. Added 4a-2 (glint band + star glare + re-measure after grade changes) and gold_probe.py.
- 28 Nov 2026: gold read cream 4 times (metallic reflecting the room, emission added on lit colour, sheen, AgX wash).
  Measured the reference bar; built the ramp material; found the AgX ceiling; found Standard reproduces the reference
  gold exactly but needs light calibration. The user asked for this skill ("we have been facing this issue for a while").
