---
name: panic-lab-character-design
description: PANIC LAB ONLY. How to design a new character (the hero, allies, zombies, other threats) so it is original, readable at phone size and at the quality of the references. A step-by-step process (brief, silhouette, signature item, build, face set, clothing surface, outline and shading, scene light, acting kit), the channel's cast rules, what to learn from Ricks and Zombie Outbreak without copying them, and a design check against reference frames. Use before designing or changing any Panic Lab character, and when reviewing one. Pairs with panic-lab-character-emotion (faces) and panic-lab-world-design (sets). Not for Hidden Hands.
---

# Panic Lab: character design

Experience to respect: `panic-lab-3d-visuals` §5 (every look we tried and why it was kept or rejected), `panic-lab/characters.md`, `panic-lab-shot-check` §3. Map: `.claude/skills/README.md`.

Read first: `knowledge/craft/README.md` §1 (how the references build characters) and `panic-lab/characters.md` (our cast and rejected ideas).
**Rule (user, 15 Nov 2026): learn from the references, don't copy their characters.** Take the principles (simple shapes, rich surface, one signature item, scene light), never their specific people (the mustard-beanie hero, the red-glasses woman, the flat-cap neighbour).

## 1. The Panic Lab look in one line
**Simple, scared people in a dangerous, detailed world.** Big white round heads with clear faces, simple bodies, one signature item each, matte and flat, lit by the world around them.

## 2. Design process (do every step, in order)
1. **Brief, in one line:** role in the story, the feeling they bring, and their story job. E.g. "the neighbour: dread; never moves, always facing your door."
2. **Silhouette first:** draw (or block out) the character as a black shape. It must be recognisable from the shape alone. Change **build** (tall and thin, short and wide, hunched), **headwear** (a ponytail, a cap, a hood down, hair shape) and **one big prop or garment** (a blanket, an apron, a backpack).
3. **One signature item and one colour** that belong only to this character (the hero: blonde high ponytail plus red hoodie). Never reuse that colour on another main character.
4. **Build:** head about 30% of total height (the hero 1.24 of 4.2 units). Bodies stay simple (one shape plus sleeves) and legs are sticks. Vary height between characters by 10-25%.
5. **Face set:** the base face plus every expression the story needs (`panic-lab-character-emotion` §1). Features large and centred.
6. **Clothing surface:** give each garment **one readable texture**, drawn into its canvas texture: knit ribs, plaid, denim stitching, stains, rips, a drawstring, a pocket. The detail goes here, not into the body shape.
7. **Outline and shading:**
   - a **dark brown-black** ink outline (`#1E1712`-ish), about 3% of head width on the head and 2% on clothes;
   - **matte** two- or three-step toon shading;
   - **no specular highlight on heads**, which reads as plastic (current zombie heads: fix).
8. **Scene light:** the character takes the light of the scene: a warm lamp glow on the face's lower side indoors, a cool blue rim at night, red from an alarm. Use emissive tint or a local light, never a flat unlit look.
9. **Acting kit:** list the poses the story needs (sneak, run, throw, grab, hug, dive, slide down) and test each one before the shot plan is final.
10. **Design check (§4)** before any shot uses the character.

## 3. Cast rules for this channel
- **The hero ("you")** appears in every episode, always the same: white round head, blonde high ponytail with a swept fringe, red hoodie with the hood down, white sneakers with red soles (`PL_LOOKS.hero` in `PanicCast.tsx`). Variants are props, not redesigns: a fever blanket, a backpack, a torch, wet hair.
- **Allies** (about one per long-form episode): an older neighbour, a kid, a radio voice made visible. Each has one signature item and one colour that differs from the hero's red.
- **Zombies:** a darker green head, deep sockets, angry brows, teeth, one scar, a hunch, dangling arms. **Each named zombie has one human leftover** (a tie, an apron, overalls, a cap) that tells who they were. Crowd zombies use the light crowd version in recoloured clothes.
- **Other threats** (floods, fire, blackouts) are carried by the world, not by monsters. Keep the cast small.
- **Original only:** never a beanie-and-scarf hero, red round glasses on an older woman, or a flat cap with a bandaged arm; those belong to the reference channel.

## 4. Design check (render it, then answer)
Render a lineup (`CastPL`) and a 9:16 close-up (`CastPLClose`), next to one reference frame at the same size.
- [ ] Silhouette test: shown as black shapes, each character can be named.
- [ ] Phone test at 270 px: the face reads and the signature item reads.
- [ ] Matte: no shine on heads or clothes.
- [ ] One readable texture on each main garment.
- [ ] The outline is even, dark brown-black, and present on every shape.
- [ ] The character looks lit by the scene, not pasted on.
- [ ] Nothing reads as something else (a cigarette, buttons, googly eyes, a star).
- [ ] Not a copy of any reference character.
- [ ] Every pose in the acting kit works with no clipping (arms through the face, sleeves through a blanket).

## 5. Known gaps in our current cast (fix next)
1. Zombie heads are glossy: remove the specular band, make the toon ramp matte.
2. The outlines are pure black: shift to dark brown-black.
3. The hero's hoodie is a flat red: add knit ribs at the cuffs and hem, a slight fabric texture, and stitching on the pocket.
4. Crowd zombies are plain: add 3-4 clothing textures and a hair or cap variant for more variety.
5. The characters don't take the scene's colour: add a light tint per scene (warm window light, blue dusk rim).

## 6. Modern cast v4: every person gets their OWN FACE (5 Dec 2026)
User chose "faces, motion, emotions" after the v3 modern cast had six identical faces under different hats.
Code: `hidden-hands-video/src/panic_modern_test/ModernHead.tsx` (`MODERN_PROFILES`, face painter `paintModernFace`), body `ModernPerson.tsx`, sheets `ModernCastSheets.tsx` (`PanicModernFaceID`, `PanicModernExpr-<role>`, `PanicModernMotion`). Approved sheets: `ideas/panic-lab/cast-v4/`.
- **Face fields per person:** `eyeScale`, `eyeShape [sx, sy]`, `eyeGap`, `restLid` (0 = wide awake, 0.34 = tired), `pupil` (`iris` with a colour or `dot`), `mouthY`, `mouthW`, plus brows, lashes, glasses, freckles, beard, moustache.
- **Rule: any two people differ in at least three of eye size, eye shape, gap, resting lid, pupil style, mouth height.** Example v4: everyday = big round iris eyes; dealer = small button dot eyes behind round glasses; exec = narrow sly lidded green eyes + goatee; engineer = tall dot eyes wide apart; inspector = small heavy-lidded eyes behind square frames; journalist = tall lashed blue eyes.
- **Face-ID test:** render all heads calm in a row (`PanicModernFaceID`); cover the hats; you must still name everyone.
- **Moustache faces:** set a lower `mouthY` (-0.39 to -0.47) and keep the moustache tube clear of the glasses rim and the mouth (curled moustache sits at head-local y about -0.14). Check on the expression sheet with the biggest mouth (panic).
