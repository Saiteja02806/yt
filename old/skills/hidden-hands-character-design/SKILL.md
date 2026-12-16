---
name: hidden-hands-character-design
description: HIDDEN HANDS ONLY (money crimes, scams, heists, hacks, business stories). How to design the people of a story (victim, con artist, boss, hacker, banker, police, investors, real public figures) so they are original, recognisable in silhouette, readable at phone size, and at Ricks/Celyxi quality. A step-by-step process (brief, role colour, silhouette, signature, build, face set, costume pattern, outline and matte shading, scene light, acting kit), how to suggest a real person without a likeness, and a design check. Use before designing or changing any Hidden Hands character. Pairs with hidden-hands-3d-visuals (measured proportions), hidden-hands-character-emotion and hidden-hands-world-design. Not for Panic Lab.
---

# Hidden Hands: character design

Experience to respect: the mistakes in `hidden-hands-shot-check` §3 and `hidden-hands-3d-visuals` (measured proportions, the v2 redesign, flicker rules), and hands in `hidden-hands-motion`. Map: `.claude/skills/README.md`.

Read first: `knowledge/visuals/characters.md` (measured Celyxi and Ricks builds), `knowledge/craft/README.md` §1, and the Toon4 kit (`hidden-hands-video/src/three/toon4.tsx`, `LOOKS4`).
**Learn, don't copy:** take the principles, never the reference channels' characters.

## 1. The Hidden Hands look in one line
**Flat, cartoon-drawn people with strong costumes in rich, textured worlds.** About 3.6 heads tall, head as wide as the body, cream matte skin, dot eyes, high brows, a small mouth, no nose, bold outlines, and one saturated costume colour with one pattern.

## 2. Design process
1. **Brief:** name (or role), side of the story (victim, villain, law, bystander), what they want, and what they hide.
2. **Role colour:** colour-code the sides.
   - Victim side: warm and friendly (yellow, teal, light blue).
   - Villain side: dark or loud (black hoodie, dark suit with a red tie, pink "friendly" suit for a con artist).
   - Law: navy or uniform blue.

   One colour per person; never two main people in the same colour.
3. **Silhouette:** must be nameable as a black shape. Vary:
   - **build** (`bw`, `bh`, `lh` in `LOOKS4`: a tall thin engineer, a wide short boss);
   - **headwear and hair** (curly, slicked, bob, ponytail, hood, hard hat, cap, top hat);
   - **one big accessory** (headphones, briefcase, lanyard, shades, glasses).
4. **Signature item** each recurring person keeps in every shot (the engineer's headphones, the fake boss's moustache and shades).
5. **Face set:** base, plus the beats the story needs (`hidden-hands-character-emotion`).
6. **Costume surface:** **one pattern plus 1-2 trims**, drawn into the outfit texture (`drawOutfit4`): pinstripes, plaid, knit, a badge, a lanyard ID, buttons, a pocket square. The detail goes in the costume, not the body.
7. **Outline and shading:** bold outline (3% of head width on the head, 2% on clothes), dark brown-black; matte two-tone skin with no specular; no shadow across the face.
8. **Scene light:** victim world warm daylight on faces; villain world a cold blue with a **coloured key light** on faces (Binance: villain faces too dark at brightness 74).
9. **Hands and acting kit:** list every verb in the script and test a pose for it. A full glove only for gestures; ball hands gripping tools (`hidden-hands-motion`).
10. **Design check (§4).**

## 3. Real people (CEOs, founders, criminals in the news)
- **No likeness and no caricature of a real face.** Suggest the role through costume and context: a black turtleneck for a tech CEO, a court suit, a company-coloured hoodie. The narration names them.
- Never put a real logo or brand on a character (no branding rule).
- Keep a recurring real person consistent across a story (the same hair, colour and signature item).
- Accused people: neutral faces until the facts say otherwise (fairness and safety).

## 4. Design check
Render a lineup (like `CastBN`) and a 9:16 close-up; compare with a Ricks or Celyxi frame at the same size.
- [ ] Silhouette test: every person is nameable as a black shape.
- [ ] Phone test at 270 px: the face, the costume colour and the signature item read.
- [ ] Sides read by colour (victim warm, villain dark or loud, law blue).
- [ ] One pattern and 1-2 trims per costume; nothing plain.
- [ ] Matte skin, no shine, no shadow across a face; outlines on every shape.
- [ ] Each verb in the script has a working pose; hands grip what they use.
- [ ] No real-person likeness, no real logos, not a copy of a reference character.

## 5. Known gaps (from the Brazil and Binance reviews)
- Same-looking casts, small in frame (Brazil): vary builds and hats; make characters 30-60% of the frame height.
- Characters barely act (Binance): build the acting kit before the shot plan.
- A dark villain world hid faces: give faces a coloured key light.

## 0. NEW CAST KIT: drawn characters (U, 17 Nov 2026: "come out of this analogy completely… redesign the entire characters")
Full-resolution study: `knowledge/visuals/ricks-character-teardown.md`. **Ricks characters are 2D hand-drawn figures standing in a 3D lit world, not 3D dolls.** Every Toon4 tweak still looked the same because the base (3D spheres and bells) was wrong.
- Kit: `hidden-hands-video/src/three/InkCast.tsx`. `drawInk(ctx, spec, pose)` draws a whole character on a canvas; `<InkPerson spec pose position height/>` stands it in a 3D set on an upright plane that turns to the camera, with a contact shadow.
- Spec: `head` {w, h, n (squircle roundness), topWide, face scale}, `face` {eyes ring | oval | lid | closed | beady | big, eyeSize, gap, look, brow thick | thin | bushy | arch | mono, mood, mouth grin | gritted | o | frown | smirk | buck | pinched | wavy, moustache curly | walrus | brush, nose hook | bulb | dot, glasses, bags, freckles, stubble, scar, blush, goatee}, `hair` {color, sides, fringe}, `hat` {kind hardhat | peaked | beanie, …}, `outfit` {base, pattern check | stripes, vest, jacket, bib, apron, scarf, belly}, `body` {w, h, leg, arm}.
- Pose: `armL`/`armR` [shoulderDeg, elbowDeg], `walk`, `lean`, `tilt`, `facing` (-1..1), `expr` (neutral, happy, angry, worried, shocked), `look`, `propR`/`propL` {kind clipboard | torch | rail, ang}.
- Example cast: `INK_BRIDGE`. Sheets: `episode-06-bridge/cast/ink-drawn.png`, `ink-3d.png`, `ricks-vs-ink.jpg`.
- **Use InkCast for every new cast.** Toon4 stays only for old episodes. Sections 5b-6 below describe the old Toon4 kit.

## 5b. Reference comparison, 17 Nov 2026 (U asked: "compare the characters")
Ricks x3, Napoleon, Instinct, Aged Backwards and Prisoner next to Episode 5 v7. **Keep the shape** (round head, bell body, stick legs; 6 of 8 references use it). What to change:

| # | References | Ours (Ep 5) | Rule from now on |
|---|---|---|---|
| 1 | Almost every character wears headwear or a solid sculpted hairdo: shako, bicorne, sheriff hat, newsboy cap, bowler, top hat, a bun | Cooper's quiff and the pillbox work. The boy's curls are 30 separate balls and read as brown spots | Every speaking role gets a hat or ONE solid sculpted hair shape. No hair made of many separate balls |
| 2 | The face features (brows, eyes, mouth, moustache) fill about half the head's width, so the face reads at phone size from a medium shot | Small features in a big face (Cooper, the boy). The face is mostly empty skin | Scale the face group to about 50% of head width in medium shots. Tiny features only for extreme close-ups |
| 3 | Bold costume graphics: cross straps, epaulettes, sashes, vests, scarves, badges, bow ties. One saturated colour per person, so the role reads instantly | The layered outfit (§6) is approved for Cooper; the rest of the cast still wear printed toon clothes | §6 layers for every main character, plus one bold graphic per role (pilot: wings and braid; FBI: badge and hat; boy: scarf or cap) |
| 4 | Heads are shaded: a lit side and a shadow side, never pure white | Lit half burnt to pure white (13% of frames clipped) | Fixed by the Knee roll-off (asset-design §0). Check with `looks.py`: clipped white about 2% for the whole video |
| 5 | Medium shots: the character small in a full set, heads about 25-35% of frame width. Close-ups only on the emotion beat | Many giant-head close-ups (the attendant's head fills about 70% of the frame) | Default medium. One close-up per emotional turn at most. (This replaces the old "close-up head 35%+" rule in `hidden-hands-shot-check`) |
| 6 | Hands: white gloves with fingers when gesturing or holding | Ball hands when holding | Keep the ball hand for grips (`hidden-hands-motion`); use the glove for gestures and hand-overs in close shots |

## 5c. Ricks build, measured 17 Nov 2026 (U: "design them the way Ricks does"; still the Toon4 kit)
Sheet: `episode-06-bridge/cast/ricks-vs-ours.jpg`. Code: `BridgeCast.tsx` `LOOKS_BRIDGE`.
- **Head:** pure white (`skin: '#F2F1ED'`), softly shaded, thick black outline. Never cream.
- **Body:** a narrow bean torso, no wider than the head (`bw` 0.76-1.08, `bh` 0.86-0.92), on **long thin legs** (`lh` 1.08-1.32).
- **Hands:** small and black (`glove: '#141414'`), on black stick arms.
- **Face:** big oval eye dots, thick short brows that carry the mood, and the toothy grin (`expr: 'grin'`) for happy or scheming beats.
- **Hair under hats:** small sideburn tufts (`hair: 'sideburn'`), never a band round the head (it reads as earmuffs).
- **Clothes look drawn:** ink folds, seams and stitch dashes over the cloth; layered outfits (§6).
- **Props are held out to the side,** never across the face.
- **Still to match:** thicker, hand-drawn outlines; textured hats; more drawn trims.

## 5d. Every character gets their own FACE (U, 17 Nov 2026: "in Ricks every character's face is different; ours were all similar")
Ricks identity lives in the face, not the hat: angry dot eyes and heavy brows (engineer), small sleepy eyes (bowler boss), ring eyes (worker), glasses and a buck-tooth grin (miner), closed happy arcs and a curly moustache (top-hat man); the head even turns purple when angry.
- Give every character a `face` in their look (Toon4 `drawFace4` identity): `eyes` (dot, tall, small, beady, sleepy, shiny) + `eyeSize`/`eyeGap`/`eyeY`, `brow` (angled, arch, bushy, thin, unibrow), `nose` (curve, none, big, dot, long), resting `mouth` (smirk, frown, buck, pout, pinched), `blush`, `extras` (freckles, bags, wrinkles, scar, cheekline, jowls), plus `headShape` [x, y, z] (wide, squat, tall egg).
- **Rule: no two characters in one story share the same eyes AND brows AND head shape.** Change at least three of the six features between any two people. Build the face from the role (the schemer smirks with sly small eyes; the rookie has big shiny eyes; the tired cop has bags and sleepy lids).
- Check with a heads-only sheet, all neutral, at phone size: you must tell everyone apart with the hats covered.
- Example: `BridgeCast.tsx` `LOOKS_BRIDGE`, sheet `episode-06-bridge/cast/cast-id-faces.png`.

## 6. Layered outfits: APPROVED by the user (U, 17 Nov 2026, Cooper). Build every main character's outfit this way
Target images: `knowledge/visuals/img/approved-cooper-outfit-front.png`, `approved-cooper-outfit-seated.png`, `approved-cooper-outfit-before-after.jpg`. Compare every new outfit with them at the same size. The role table in `knowledge/visuals/look-upgrade-2026-11.md` §3 lists layers, accessories and a signature for each role.

The reference outfits have 3 layers (shirt, jacket or vest, accessories) with seams, pockets and buttons. Ours were one painted fabric. How to build a layered outfit **without editing `toon4.tsx`** (example: `hidden-hands-video/src/three/CooperOutfit4.tsx`; sheet `knowledge/visuals/look-upgrade/cooper-outfit-before-after.jpg`):
1. **Write the outfit spec first:** the role, the signature from the case file, and the layers. For each part give its colour and its value, and keep it mid-value unless it is the signature.
2. **Layer 1, the inner garment:** the Toon4 body itself in the shirt colour. Use a look override with `outfit` set to an unknown name (plain fill), `coat` = shirt colour and `cuff` = shirt colour, so shirt cuffs show at the sleeves.
3. **Layer 2, the outer garment:** a `LatheGeometry` shell of the same bell profile at 1.025x, scaled `[bw, bh, bw]`. Its canvas texture (1024x512, front centre at x 512, top = shoulders) carries:
   - cloth noise and a real-scale pattern;
   - painted lapels (a lighter tone, ink edge, shadow under the edge);
   - flap pockets, side seams, waist folds and a darker hem;
   - **the opening cut out with `destination-out` and `alphaTest`**, so the inner layer really shows through. The body's own ink hull outlines the shell.
4. **3D details on the surface:** tie (knot plus tapered blade), buttons, pocket square, tie clip. Use `onBody(t, angle)` for position and `tilt(t)` for the lean.
   - **Sign:** rotate x by `+tilt`, so the lower end comes forward. With `-tilt` the tie sank into the chest.
   - Lift each detail 0.006-0.012 above the shell.
5. **Pass everything through Toon4's `tool` slot** (body space: it breathes and leans with the body). Head accessories (glasses) rebuild the head transform: `y = (bodyH*bh*breathe + 0.7r)/breathe`, the same idle nod, turn and tilt formulas, and scale y by `1/breathe`.
6. **Glasses sit at z = 1.05r or more.** At 0.97r the flat lenses were inside the head, so the face decal drew over them. Lens opacity about 0.93: dark as a signature, and the eyes still faintly read.
7. **Check** front-on (an aisle camera) and in the shot's real framing, next to the old outfit at the same size.

Known leftovers: the shirt collar points read as thin lines, not wings. A stand-up collar band would read better.

## 7. 3D cast checks learned on Episode 7 (20 Nov 2026; the user circled the plumber's forehead)
- **Hat peaks stick out FORWARD above the brows**, never tilt down over the face. The first peaked caps and flat cap laid a band across the eyebrows, and the glossy black peak reflected as grey. Use a matte peak, and check the heads sheet: both brows must be fully visible under every hat.
- **Bare-headed characters need top hair** (`hair.top`, `hair.line`, `hair.part` in Ink3D): a smooth front hairline and full hair over the sides down to the ears. A wavy or jagged hairline reads as drips, and a sideburn "tab" reads as a bald patch from the side.
- **A big signature moustache needs small eyes and thin brows.** Thick brows plus a big curled moustache turned Vincenzo's face into a black mask.
- **A grey brush moustache reads as a plaster bar.** Use a full beard (`stubble` + `beardColor`) for grey-bearded men.
- **Ring eyes read as glasses at small sizes.** Use big solid ovals for "intense eyes".
- **16:9 cast sheets:** two rows of six, each name under its own figure, faces at 1.2-1.25x scale; then a heads sheet and a turnaround (back, front, 3/4, side, second outfit).
- **Period touch from real photos** (moustache style, collar, hat, coat, build), never a likeness. Reference photos go in `episode-XX/references/`.

## 8. Face marks must not merge (U circled the art dealer, 20 Nov 2026)
- A nose, a moustache and a mouth drawn close together merge into one squiggle (the dealer's hook nose + brush bar + smirk). Use at most two marks in the lower face, or space them.
- A moustache must not sag in the middle like a "U" or it reads as a grin. Draw it with a notch under the nose, a flat lower edge and thick halves; tips turn UP only at the ends (`moustache: 'waxed'`). Add a small mouth below so it can't be read as a smile.
- Felt hats (bowler, homburg) are matte (roughness about 0.8). Clearcoat makes them look like plastic. A homburg crease is shallow and wide, or it shows as a notch in the silhouette.
- (U circled the old police officer, 20 Nov 2026) A pink bulb nose drawn at a fixed height slid BELOW the moustache on bigger faces and read as pink lips. The nose must always sit above the moustache; check every face at its real face scale, not only on the sheet.
- (U circled the officer and the detective again, 20 Nov 2026) Even above the moustache, a pink bulb nose between the eyes and the moustache crowds a small face: drop it. The `stubble` beard (zigzag edge across the cheeks plus a pink lip hole) and a long `hook` nose line read as dirt and a scar at medium size. For a grey-bearded older man use `pointBeard` (a neat pointed beard with a drooping moustache, mouth drawn on top). Rule of thumb: eyes + brows + at most TWO marks below the eyes.
- (U, 21 Nov 2026: "the nose was so kind of funny… the teeth were not looking good") Never a round pink ball nose: it reads as a clown nose or as lips. The `bulb` nose is now a small hooked ink line with one nostril, centred between the eyes and the moustache. The `grin` is a smooth open smile (one rounded band of upper teeth and a tongue, no vertical tooth lines); the `walrus` moustache has a soft scalloped edge (a zig-zag edge over a grin reads as fangs).
