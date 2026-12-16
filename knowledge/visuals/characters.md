# Characters: how the reference Shorts build them

Studied 13 Nov 2026 from three videos:
- **Ricks**: "How One Cart Stopped an Entire Army" (RicksClips Short, 67 s), plus the RicksClips roller-coaster Short shown as "Original" in the comparison video.
- **Celyxi**: "The Bell That Caught A Thief" (Celyxi Short, 68 s, 720x1280).
- **Claude-made**: the same roller-coaster Short rebuilt by Claude Opus 5.5 and Claude Fable 5.2 (comparison video, 7:20).

This file goes deeper than `design-study/design-guide.md` and `learning-notes.md`. Those cover shape language, the cute formula, the five-digit hand and the outline rule; they are not repeated here. All measurements are in pixels on 720x1280 frames unless stated otherwise.

Images:
- `img/celyxi-proportions.png`: Celyxi suspect with measurement lines.
- `img/celyxi-expressions.png`: four Celyxi faces (happy and innocent, deadpan judge, panic with sweat drops, laughing clerk).
- `img/celyxi-hands.png`: white gloves raised, plus ink-black palms.
- `img/ricks-characters.png`: Ricks hero, commander, army and roller-coaster owner.
- `img/claude-vs-original-closeups.png`: the same moments as Opus, Fable and the original.

---

## 1. Two working styles, one skeleton

Both channels use the **same skeleton**:
- a white disc or ball head with a thick ink outline;
- a short pill or bowling-pin torso that carries the costume;
- two black ink **stick legs** with tiny feet;
- thin tube arms ending in small hands.

What differs is how the skeleton sits in the world.

| | Celyxi (toon world) | Ricks (2D card in a realistic world) |
| --- | --- | --- |
| Head | A 3D sphere with a drawn face decal. Soft sphere shading (warm cream centre, slightly darker rim) and a faint glossy sheen on top. | A flat white disc with a hand-drawn wobbly ink line, no shading at all. |
| Body | A 3D pill or bowling pin with painted cloth textures (dots, quilting, trims), soft two-tone shading, outlined. | A flat drawn tunic with one or two flat colour tones and an ink line. It reads like paper cut-out. |
| How it sits in 3D | A real mesh: it turns, gets lit, casts a shadow. | A billboard card standing in a game-engine world. When the camera orbits, the card tilts or turns flat (see "it" in `ricks-characters.png`). It gets contact shadows and a little scene tint, nothing more. |
| Why it works | Character and set share one language (ink outline and painted patterns everywhere). | The character is the simplest, flattest and whitest thing in a busy photoreal frame, so the eye goes there first. |

The Claude-made versions copied the Ricks *character* (white disc head, stick legs, top hats, berets) but built it as a 3D toon mesh in a toon set. Neither of their worlds is realistic, so they land between the two styles. See `claude-made-shorts.md`.

## 2. Proportions (measured)

### Celyxi
Measured on the standing suspect at 8.3 s (`img/celyxi-proportions.png`):
- **Total height without the hair bun:** 590 px = 3.6 head-heights.
  - Head: 165 px (28 %).
  - Robe body: 185 px (31 %).
  - Legs: 245 px (41 %).
- **Head width** 190 px ≈ **robe width** 185 px, so the head is as wide as the body.
- **Head outline:** about 6 px, which is 3 % of head width. Robe outline about 4 px (2 %). Leg sticks about 12 px thick, solid ink.
- **Face:** measured from the head top (0 %) down to the chin (100 %).
  - Brows at **27 %**.
  - Eyes at **50 %**.
  - Mouth at **67 %**.
  - Eye dots about **8–10 % of head width**, centres **25 %** of head width apart.
  - The face cluster takes only the middle 45 % of the head width.

Measured on the judge close-up at 27.3 s (head 460 px wide):
- **Eyes:** 45 px dots (10 %), 115 px apart (25 %), at 56 % of head height.
- **Nose:** a small black dot *between and level with* the eyes. It is the only nose type used.
- **Brows:** two thick arcs, each about 70 px (15 % of head width), at 37 %.
- **Mouth:** a small smile curve at 76 %, under a two-stroke moustache. The goatee is a black triangle hanging off the chin outline.

### Ricks
Ricks frames are low resolution, so these are approximate ratios measured on the roller-coaster owner and the army:
- **Total height:** about 3.5 heads (head 1, tunic or overalls 1.1, legs 1.4).
- **The head is wider than the body:** head width ≈ **1.3–1.5 × torso width**. This makes Ricks characters more "lollipop" than Celyxi.
- **Eyes:** two small black dots with a half-lid line over them (a bored or smug default). The pair sits at roughly 45–50 % of head height and spans only about 30 % of head width.
- **Brows:** short, very thick, often angled.
- **No nose.**
- **Mouth:** a small line, or an open D-shape showing a row of teeth when shouting.

### Claude-made (Opus and Fable)
These reuse the Ricks disc head with these proportions:
- **Head:** ≈ 1.2–1.6 × body width.
- **Eyes:** round **ring eyes** (white with an ink ring and a pupil, often behind glasses), at about 50 %.
- **Legs:** stick legs.
- **Faces:** heavier and busier than either reference. Fable's hammer close-up has eyes about 18 % of head width each, plus a teeth grid and a brow bar. The faces read at phone size but lose the "small features, empty face" appeal.

## 3. Face construction details worth copying

- **Faces are 2D decals, not sculpted.** Every feature is a flat ink shape on the head surface. Expressions are swapped (or the decal texture redrawn) per shot, not animated with bones.
- **Pupils stay solid black.** White ring eyes with a dot pupil are used *only* for shock or fear. The scared suspect at 60 s has two big open rings with dot pupils, a small red "O" mouth and two blue sweat drops.
- **Character marks** identify suspects at thumbnail size:
  - a stitched scar (three red cross-stitches on the cheek);
  - tattoo swirls on the temple;
  - a scar line through one brow;
  - a long white beard with a moustache;
  - a goatee triangle.
- **Hair and hats are separate pieces** pushed onto the sphere. They break the circle silhouette: a hair bun with a gold pin, a headband, a conical straw hat, an official's black hat with long side wings, a helmet with a red plume.
- **Specular:** Celyxi heads have a faint, broad, soft sheen (in the judge close-up a pale window-shaped reflection crosses the eyes). It is very low contrast. A sharp white hotspot never appears. Ricks heads have none.
- **Rim light in night scenes:** in the dark confession scene (54–62 s), heads keep a lavender or purple rim and the face stays readable. Character values never drop below mid-grey.

## 4. Expression set and when each is used (Celyxi, 68 s)

| Expression | Construction | Used on the words |
| --- | --- | --- |
| Deadpan | Dot eyes, flat or slightly angled brows, short flat mouth | "The judge doesn't blink", "the judge just smiles" (judge only) |
| Smug or happy | Eyes become **closed arcs** (^ ^), raised brows, smile | "every one of them swore he was innocent" (with a cartoon halo over his head), "bursts out laughing" |
| Grin or threat | Arcs, wide toothy grin | "The biggest suspect grins", "it might bite" |
| Angry or stern | Brows slanted down to the centre, small frown | Guards dragging the bell; the tattooed suspect |
| Shock or panic | **Ring eyes** with pupils, brows lifted high, small open "O" mouth, 1–3 sweat drops | The four with black palms; the thief caught |
| Eyes closed and calm | Two flat lines | Crowd members, the clerk with an abacus |

Ricks uses a smaller set of four:
- smug half-lids (the hero's default);
- glare with angled brows (the commander, the angry enemy);
- shouting (open mouth with teeth, for quoted lines like the "grating cheese" line);
- big ring eyes (the enemy soldier pressed close: "close enough to see their teeth").

**Rule both follow:** one expression per character per shot. It changes on the cut or on a word inside the shot, never drifting between states.

## 5. Hands

Celyxi (`img/celyxi-hands.png`):
- **White cartoon gloves:** five digits, slim fingers, one palm crease line, a thin ink outline. They appear only when hands *act* (hands up for "innocent", the judge's hush finger on "it stays silent", palms shown on "show me your hands").
- **At rest,** hands are reduced to **small white balls** at the end of the sleeve (the crowd at 40 s).
- **Story hands:** the palms become solid **ink-black** with drips for "palms as black as night". Hand colour carries the plot twist.

Ricks: small, simple mitten hands, barely visible at Shorts size. The prop in the hand (a drill, a coat, a hammer) does the work.

Claude-made: mitten hands, mostly hidden or holding a prop. Fable's hammer pose is its best acting frame.

## 6. Costumes

Celyxi gives every suspect a different robe colour and a pattern:
- **purple** with gold polka dots, a black belt, a gold buckle and a jade pendant (the thief);
- **green** with patches (the poor farmer);
- **yellow** with blue bands (the tattooed man);
- **teal and blue** (the scholar);
- **pink** (a woman in the crowd);
- **red** with a gold collar trim and a teal belt with jade plaques (the judge);
- quilted **grey armour** with red sleeves and a red-plumed helmet (the guards).

Every costume follows: **one saturated main colour + one pattern + 1–2 trims**. Black is used only for hats, belts and ink.

Ricks uses the same formula in fewer colours:
- the hero in **red** with a brown belt and headband;
- the commander in **blue studded armour** with a red skirt and a red-plumed helmet;
- the friendly soldiers in **olive** and **teal** tunics with flat caps;
- the enemy all in **yellow** with black chevrons, carrying yellow shields with black emblems.

The two sides are **colour-coded**: red and blue for us, yellow for them.

**Role is told by hat:** the judge's winged black hat, the official's flat cap, a helmet with a plume for officers, a conical straw hat for a farmer, a top hat for the rich rival, a beret and glasses for the inventor.

## 7. Crowds

**Celyxi courtroom crowd (39–46 s), in four depth bands:**
1. A foreground railing.
2. 3 hero-detail extras, sharp.
3. 8–10 mid extras, slightly soft.
4. 20+ back extras as flat white-headed cards with black hair, heavily blurred.

About **30 visible faces**, built from **about 6 body variants** with recoloured robes (yellow, green, pink, purple, blue, red) and swapped beards and hair. The back rows repeat freely. Every visible crowd face uses the "happy arcs" expression at the same time, so the crowd reads as one emotion.

**Ricks army (39–47 s):**
- **Hundreds** of identical yellow soldiers, instanced in a block formation, with flags on poles at intervals.
- They read as a mass from far away.
- A close-up then shows **5–6 enemy faces** with different expressions (shouting, glaring, ring-eyed) to make the mass personal.
- The friendly garrison is about 6–10 characters with recoloured tunics.

## 8. How characters act the verbs

Every action verb in the narration gets a pose with a prop in hand, timed to land on the word.

| Word | Ricks | Celyxi |
| --- | --- | --- |
| drilled / drilling | Hero bent over the board, hand drill in both hands | (none) |
| slaps | A fast hand hit with a smear | (none) |
| throws his coat / lies on top | Coat over the cart, hero lying flat on it in the rain | (none) |
| rips off the coat and laughs | Wide pose, mouth open | (none) |
| innocent | (none) | Both hands up, eyes closed, a halo over the head |
| dragged into court | (none) | Two guards straining, faces scrunched, leaning sideways |
| it stays silent | (none) | Judge raises one finger to his lips |
| holds up his palms | (none) | Four men with hands raised beside the head, then one clean pair |
| grabs | (none) | Hands on the bell, sweating |
| painted it with wet ink | (none) | Judge with a brush, bell and ink bucket, candlelit |

**Mouth movement:** mouths change shape only for **quoted dialogue** (Peter's "grating cheese" line; the suspect's "it might bite"). There is no lip-sync for narration. Eyes don't blink on screen. The life comes from camera moves and pose changes on words.

## 9. How real or historical people are made recognisable

Neither Short uses a famous face. Both make people recognisable by **role silhouette**:
- the hat type;
- the costume colour coding;
- **one signature mark** that repeats every time the person appears (the stitched scar, the beret and glasses, the top hat with a moustache).

For our real people (CEOs, traders, fraudsters), the same method works:
- their known hair silhouette and glasses shape;
- one signature garment (Jensen's leather jacket);
- one constant colour;
- the face stays a generic dot-eye face.

## 10. Comparing the three character builds

| | Celyxi | Ricks | Claude Opus 5.5 | Claude Fable 5.2 |
| --- | --- | --- | --- | --- |
| Appeal | High: small features, empty face, rich costume | High: minimal, smug attitude | Medium: busy face (glasses, ring eyes), stiff | Medium-high: big readable faces, best poses |
| Outline | Even, thick outer, thinner inner | Wobbly hand ink | Uniform toon outline | Uniform toon outline |
| Shading | Soft two-tone with a faint sheen | None (flat) | Toon, but muddy under brown haze | Toon, cleaner and brighter |
| Pose acting | Strong, prop on every verb | Strong | Mostly standing at centre frame | More gestures (hammer up, arms out) |

---

## Rules to build by (numbered)

1. **Height** = 3.5–3.6 heads: head 28 %, torso 31 %, legs 41 %.
2. **Head width** = 1.0 × torso width for the toon style (Celyxi), or 1.3–1.5 × for the "lollipop" style (Ricks). Pick one per channel and keep it.
3. **Eye dots** = 8–10 % of head width, centres 25 % of head width apart, at 50–56 % of head height.
4. **Brows** at 27–37 % of head height, each 15 % of head width, as thick as the eye dots are wide.
5. **Mouth** at 67–76 % of head height, no wider than the eye spacing (25 % of head width).
6. **Nose:** none, or one dot level with the eyes.
7. **Outline:** 3 % of head width on the head silhouette; 2 % on clothing and inner lines; legs are solid ink sticks about 6 % of head width thick.
8. **Shading:** 2 tones on skin (cream #F2E8D5-ish centre, 10–15 % darker at the rim). Any sheen is broad and under 10 % brighter, never a hotspot. No cast shadows on the face.
9. **Ring eyes** (white, ink ring, dot pupil) only for shock and fear; closed arcs for happy or smug; dots for everything else.
10. **One expression per character per shot,** switched on a word. Add 1–3 sweat drops for fear and a cartoon symbol (halo, stars) for irony.
11. **Hands** act only when the narration has a verb for them. Otherwise reduce them to a small ball or hide them in the sleeve.
12. **Every action verb** gets a pose plus a prop, landing within ±3 frames of the word.
13. **Costume** = 1 saturated main colour + 1 pattern + 1–2 trims. Black only for hats, belts and ink.
14. **Colour-code the sides of the story** (victims and investigators vs perpetrators) and never let the two palettes mix.
15. **Every recurring person** gets one signature mark (a scar, glasses, a hat, a garment) that shows in every appearance.
16. **Crowds:** about 6 body variants × recolours. Pose 3 hero extras sharp in front, 8–10 mid, 20+ flat blurred cards behind. Use one shared crowd expression per shot.
17. **Mouths move only on quoted dialogue.** Narration never gets lip-sync.
18. **At night,** keep a coloured rim light (lavender or blue) on heads so the character's mean brightness stays ≥ 50 % of daytime.
