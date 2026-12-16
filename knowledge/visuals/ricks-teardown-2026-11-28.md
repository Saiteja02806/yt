# Ricks characters and sets: part-by-part teardown (28 Nov 2026)

User: "break down the character of the Ricks clips… separate the heads, body and hands… how the eyes, face, neck, body,
legs and dress have been built… the colours, texture… also study the expressions… also study how the background sets
have been built." Then rebuild our cast from scratch on this.

Sources: `D:\reference videos\rick.mp4`, `rick (2).mp4`, `rick 3.mp4`, at full 1080×1920 (frames in `D:\ep14-render\ricks\full`).
Boards: `img/ricks-teardown-parts.jpg`, `img/ricks-teardown-expressions.jpg`. Pixel values were measured at full size.

## 1. Proportions (full body, r1 0:41, miner + ranger)
| Part | Ricks | Our kit before (Ep 14 v1) |
|---|---|---|
| Head | egg, height 1.0-1.1 × width | perfect sphere |
| Body width | 0.75-0.92 × head width (the miner is almost as wide as his head) | 0.64 |
| Body height | about 0.9-1.0 × head height | 1.19 |
| Legs | 1.2-1.4 × body height, long thin noodles | 0.88 × body |
| Total height | about 3.3 heads | about 3.0 |
| Neck | **none**: the head overlaps the top 10-15% of the body | none (OK) |

## 2. Head and face
- **Skin**: warm white. Lit 250, 240, 235; shadow side a soft cream gradient 242, 220, 213, sometimes lavender or grey from the
  set's light (an office head goes 239, 205, 177 under a warm lamp). It is never pure flat white and never skin-tone.
- **Outline**: dark plum (45, 30, 40), not black. About 8 px on a 310 px head = **2.5% of head width**. Slightly brushy.
- **Eyes**: solid ink ovals, **no whites, no pupils, no catch-light**. Each is about 12% of head height and 8% of head width,
  centres at ±20% of head width, about 55% down the head. Sleepy = a flat lid line laid across the top of the oval.
- **Brows**: short, thick, tapered strokes about 1.5 × the eye width, set well above the eyes. They carry the mood
  (wedge brows slanting down to the nose = angry).
- **Mouth**: small, about 70-75% down the head. Closed = a short curve. Open = an ink oval, dark red inside, pink tongue,
  a sliver of white upper teeth. Grin = a wide crescent with a white upper-teeth band. Gritted = a rounded white block, thick
  outline, tooth grid. Shock = a small dark "o".
- **No nose**, except a small hook in a profile view.
- **Hair is DRAWN, not modelled**: a flat dark shape with an ink edge and 2-3 lighter streak strokes. Fringes are jagged/zigzag
  (the miner) or a smooth swoop; side hair shows under hats as a patch by the temple; grey hair for old men.
- **Signature extras**: curly handlebar moustache (only the boss), round wire glasses, blush, freckle dots, sweat drop, steam puffs.

## 3. Expressions (board `ricks-teardown-expressions.jpg`)
neutral dot eyes + small mouth · sleepy lid + open talking mouth · angry wedge brows + small frown · happy closed arcs + small
smile · big grin with teeth band (dot eyes) · closed-arc eyes + gritted teeth (forced smile) · ring eyes (white ring + dot) + small
"o"/hook mouth (shock) · purple face + steam puffs (rage). One expression per beat; the face changes on the beat word.

## 4. Body, neck, dress
- The body is a soft **bean**: rounded shoulders, nearly straight sides, a flat-ish rounded bottom. The head sits in front of it
  (no neck); a collar, shirt V or red neckerchief peeks out under the chin.
- **Dress = flat saturated colour + real fabric texture + ink-drawn details**:
  - teal knit sweater with a polo placket and one button, ribbed hem band in mustard;
  - red plaid flannel with wide tan suspenders (stitch dashes, brass clips), a darker hem/trouser band at the bottom;
  - mustard waistcoat: white shirt V, black bow tie, welt pockets, gold buttons, gold watch chain;
  - white double-breasted jacket: two rows of dark buttons, lapels, a red rose;
  - navy uniform: brass buttons, black belt with buckle.
  Measured: teal 71, 148, 131; mustard vest 213, 160, 40. The edges of the body darken softly (a rim shade), never a hard band.
- Each costume is one strong colour; textures are fine (knit ribs, plaid lines, wool grain) and never fight the ink details.

## 5. Arms, hands, legs, feet
- Arms and legs are **plum noodles** the same colour as the outline, about 1.6 × the outline width, bending in soft curves.
- **Hands**: a small solid ink ball about 2.3 × the arm width (gloves only for big gestures).
- **Legs** come straight out of the body bottom, about half the body width apart, long (1.2-1.4 × body height).
- **Feet**: there are **no shoe blobs**. The leg simply bends forward into a short foot stroke (an "L" with a round end).

## 6. Hats (3D, textured, lit, outlined)
knit beanie with ribs and a rolled cuff (mustard) · ranger hat with a brass miner's lamp · bowler (glossy black, highlight) ·
white top hat with a grey band · striped engineer cap · navy conductor cap · green visor band. Hats are the biggest shape and the
quickest way to tell people apart.

## 7. Background sets
Two looks, both dense with story props:
1. **Stylised-real 3D** (mine, saloon, canyon, station): real PBR materials with a painted feel. Wood floor planks with nail
   heads, pressed-tin ceiling tiles, chunky low-poly ballast stones, layered canyon rock with painted strata, rough stone walls.
   - Lit by **practical lights in frame** (lantern, lamp, stove glow) with warm light pools on the floor, plus one cool counter
     colour (a blue night window, a blue sky).
   - **Era props with readable text** telling the story: a "TODAY $20.67 per oz GOLD" chalkboard, a 1909 calendar with the date
     circled, newspapers, signs ("SURE THING MINE"), crates stencilled "CANDLES 40 LBS".
   - Low, wide lens, deep perspective (floor rushing away), and a foreground object close to the lens (counter, rail, crate).
2. **Inked flat 3D** (the office Short): every set edge carries the same ink outline as the characters; flat cel colours
   (green brick, blue carpet, white ceiling tiles), hard light shapes on the walls.
- Every set has a dominant colour pair: amber/brown + blue (mine), orange/red rock + blue sky (canyon), green + blue (office).

## 8. What our cast got wrong (Ep 14, before the rebuild)
spherical heads · black (not plum) outline and limbs · eyes too small and close together · shoe blobs · bodies too narrow and
tall, legs too short · smooth 3D hair caps instead of drawn hair with fringe and streaks · flat costume colour with no fabric
texture · faces identical across roles.

## 9. Geometry READ from the frame (user: "why don't you read the geometry?")
Segmented the miner (r1 0:41) by its plum ink and measured row by row (`ricks-miner-geometry.json`), units = head width:
ink 0.044 · body width 0.93, height 0.98, widest at 0.6-0.7 down, sloped shoulders (profile in `blender/ricks_char.py`
BODY_PROFILE) · body top 0.30 below the head centre (head overlaps the body by 0.17; the full head outline incl. the chin
line is drawn OVER the body) · legs 1.21 long, hips 0.27 apart, feet 0.42 apart, nearly straight with a small knee bend ·
arms hang close to the body side.
Built from scratch on these numbers: `blender/ricks_char.py` (body = the measured outline spun round, hair = real cap
geometry with a designed hairline) + `blender/ricks_face.py`. Compare: render on a plain background with an ortho camera
and read the same rows (`D:\ep14-render\rc\plain.py`).
