# Shots and editing: how the pictures follow the words

Sources:
- **Ricks**: "How One Cart Stopped an Entire Army" (67 s, 232 spoken words ≈ 3.5 words/s).
- **Celyxi**: "The Bell That Caught A Thief" (68 s, about 190 words ≈ 2.8 words/s).
- **Claude-made**: the Opus and Fable rebuilds of the roller-coaster original (63 s audio, 36 shots each).

Images:
- `img/ricks-cart-contact-1fps.png`
- `img/celyxi-bell-contact-1fps.png`
- `img/ricks-flythrough-transitions.png`: frame-by-frame view of Ricks' camera moving from the character into the object.
- `img/celyxi-camera-strip-10-20s.png`: Celyxi 10–20 s at 4 frames per second.
- `img/claude-vs-original-contact.png`

---

## 1. The headline numbers

| | Ricks | Celyxi | Claude Opus | Claude Fable | Our Episode 1 |
| --- | --- | --- | --- | --- | --- |
| New picture every | **≈ 1.7 s** (about 40 pictures in 67 s) | **≈ 2.3 s** (about 30 pictures) | 1.75 s (36 shots) | 1.75 s (36 shots) | 5–16 s |
| Hard cuts per minute | **≈ 5** (most changes are camera moves or dissolves) | **≈ 23** | ≈ 24 | ≈ 27 | (not measured) |
| Longest hold without any change | about 4 s (the army charge, which still moves) | about 7 s (the curtain line: people walk in and out) | about 4 s | about 3 s | 16 s |
| Shots with a character | ≈ 70 % | ≈ 95 % | ≈ 83 % | ≈ 80 % | many without |
| Shots that are a story prop or insert close-up | ≈ 30 % | ≈ 10 % | ≈ 15 % | ≈ 20 % | text cards |
| Music + sound effects | Yes, continuous bed, many hits | Yes, continuous bed, many hits | Fable: original mix. Opus: its own sound effects added on top | (see Opus column) | none |
| Loudness | −14.3 LUFS integrated | −13.5 LUFS | (not measured) | (not measured) | (not measured) |

Hard cuts were detected with ffmpeg's scdet scene detector. Silence detection found **zero gaps below −40 dB longer than 0.25 s** in either reference: the audio never drops to silence. The spectrograms show a constant low-frequency music bed plus dense broadband spikes (whooshes, impacts, a slap, rain, fire) on top of the voice.

## 2. How Ricks moves between pictures: the camera travels, it rarely cuts

This is the biggest discovery. In 67 s of the Ricks Short the scene detector finds **no hard cut above a 0.3 score**. Instead, the picture changes in three ways:

1. **Fly-through moves (most common).** The camera physically travels from one subject to the next in 0.3–0.7 s, with motion blur.
   - "He drilled 82 **holes**": the camera starts on the hero and dives past his head into the hand drill and the board (0.97–1.5 s, `ricks-flythrough-transitions.png` top).
   - "into the wood **because** down the hill": the camera lifts over the wall and past the pagoda roof, then tilts down the valley to find the army on the word "army" (2.0–2.7 s, bottom of that image).
   - "The spark **races** down it, **splits** into 82 tiny **flames**": the camera tracks the spark up the fuse, pushes into the fan of strings as it splits, then flies into the burst of arrows (51–54 s).
2. **Quick cross-dissolves (0.2–0.4 s)** between places that can't be connected by a move. Examples: the army → the gate where everyone sharpens swords; the soldiers chatting → the hero "in the corner"; the day → "That night".
3. **Continuous slow moves inside a shot.** Every held picture is a push-in, a truck or an orbit, so nothing stands still. The army charge is a slow push across the packed ranks; "closer and closer" is a push toward the army with a soldier's face rising into the foreground.

The roller-coaster original works the same way: one hard cut in 70 s; everything else is camera travel, POV rides in the cart, and dissolves.

**Why it matters for us:** in Three.js a camera spline costs nothing, and it removes the "slideshow" feel completely. A cut says "new slide"; a move says "same world, look here now".

## 3. How Celyxi moves: hard cuts on words, plus push-ins and occasional whips

Celyxi cuts much more (≈ 23 hard cuts per minute), but:
- **Every cut lands on a stressed word,** usually the noun just spoken. The cut to the empty chest lands on "silver"; the cut to the laughing crowd lands on "court"; the close-up of the judge's face lands on "blink".
- **Inside long shots the camera keeps moving.** There is a slow push-in on the judge and bell over 6 s. A punch-in (a 5–10 % zoom step) marks "it stays silent". A lateral pan along the suspect lineup moves one face per phrase ("Five suspects", "no witness", "every one", "swore he was innocent").
- **One whip pan with motion blur** (11.9 s) carries us from the judge's bench to the guards dragging the bell. A continuous move then slides across the bell to the judge.
- **The curtain section (28–39 s) is one fixed set-up.** The suspects enter and leave the booth on each count ("The first… second… third… fourth… fifth"). The repetition is the joke, and the camera stays still *on purpose*, so the five beats stay countable.

## 4. How literally the words are shown

Both references illustrate **the noun or verb being spoken right now**, almost word by word. Abstract lines are turned into a concrete object.

### Ricks shot list (condensed)

| Time | Words (fragment) | Picture | Type | Camera |
| --- | --- | --- | --- | --- |
| 0.0 | "He drilled 82 holes" | Hero drilling the yellow board in the grass | MS, low | Dive into the drill |
| 1.5 | "into the wood" | The drill bit going into wood | Insert CU | Track |
| 2.0 | "because down the hill" | Up over the wall and pagoda, down into the valley | Wide | Crane-up fly-over |
| 3.0 | "an army marching" | The commander under a parasol leading ranks on the road | Wide-MS | Truck back with the march |
| 5.8 | "everyone else sharpened swords" | Soldiers at grindstones in the gate | MS group | Dissolve, slow push |
| 7.9 | "in the corner still drilling" | The hero alone with the board | MS | Dissolve |
| 9.5 | "grating cheese?" (quoted) | The commander leans in, shouting | 2-shot | Push |
| 14 | "bolts the wood onto a cart" | The board on the cart | MS-wide | Orbit |
| 16 | "long and thin, wrapped in paper" | The holes, then a tube with string | Macro insert | Fly into the hole |
| 19 | "twists all the strings into one rope" | Strings gathered, a coil on the grass | Insert | Tilt down |
| 23 | "slaps his hands" | A soldier reaching, the slap | MS | Quick push |
| 25 | "the whole fort hears it" | Wide of the fort, everyone turning | Wide | Pull back |
| 27 | "That night, it poured" | Rain, a blue night, the hero's face | CU | Dissolve |
| 30 | "human umbrella" | The hero lying on the coat-covered cart, a lantern beside him | MS | Orbit |
| 33 | "One drop gets in" | A soldier, worried, at the cart | MS | Push |
| 36 | "ladders slam against the walls" | Dawn: the cart on the wall walk, ladders | Wide | Crane |
| 39 | "the army charges" | The commander with the parasol, ranks running | Wide | Truck |
| 40 | "Everyone screams at him" | Garrison on the wall, mouths open | Group MS | Push |
| 43 | "closer and closer" | A field of yellow soldiers, a face rising in front | Wide → CU | Push |
| 45 | "shoulder to shoulder" | A packed block with flags | Wide | Slow push |
| 47 | "see their teeth" | Enemy faces shouting | CU group | (static) |
| 48 | "rips off the coat and laughs" | The hero and the commander at the cart | 2-shot | (static) |
| 51 | "The spark races" | Following the spark up the fuse | Insert | Track along the fuse |
| 52 | "splits into 82 tiny flames" | The fan of strings lights up | Insert | Push |
| 54 | "a tube of gunpowder strapped to an arrow" | One arrow close up, the tube highlighted | Macro | Tilt up |
| 56 | "turning every one of them into a rocket" | The arrow lifting off | Insert | Follow up |
| 59 | "All 82 blast off" | The cart firing, smoke trails | Wide | Pull back |
| 61 | "flying every which way" | White trails arcing over the sky | Wide sky | Tilt |
| 64 | "not a single one misses" | Explosion over the army, the hero smug in front | CU + background fireball | (static) |

### Celyxi shot list (condensed)

| Time | Words (fragment) | Picture | Type | Camera |
| --- | --- | --- | --- | --- |
| 0.0 | "To catch a thief" | A black silhouette at the treasure chest (the ending, shown first) | MS | (static) |
| 1.2 | "the judge made" | The judge on his bench | MS | Push |
| 2.0 | "five men touch a bell in the dark" | Suspects lined up, then a hand on the bell in darkness | Wide → CU | Cut on "bell" |
| 4.1 | "The town's silver was gone" | A guard by the empty open chest | MS | Push |
| 6.1 | "Five suspects, no witness" | The height-chart lineup wall, then a stool with a "WITNESS" sign | Wide | Lateral pan |
| 8–10 | "swore he was innocent" | Each suspect in turn; hands up and a halo on "innocent" | MS | Pan |
| 10.7 | "the new judge" | The bench with the plaque | MS | Push |
| 11.9 | "old temple bell dragged into court" | Guards straining; the bell | MS → CU | Whip, track |
| 14–20 | "This bell is magic… stays silent… It rings" | Judge beside the bell; hush finger; hand up on "rings" | MS | Slow push + punch-ins |
| 20.5 | "The whole court bursts out laughing" | Crowd wide, then the laughing clerk | Wide → MS | Cut |
| 22.9 | "The biggest suspect grins… might bite" | The purple suspect grinning, boys around him | MS | Cut |
| 26.6 | "The judge doesn't blink" | Judge CU | CU | (static) |
| 28.1 | "hides the bell behind a black curtain" | Booth under a canopy, guards | Wide | Cut |
| 30–39 | "one at a time… The first… fifth. Not a sound." | Suspects enter and exit the booth one per count | MS | Locked off |
| 39.3 | "Now the crowd is howling" | Crowd behind a railing | Group MS | Cut |
| 41–43 | "Arrest the bell… It's lying" | Individual crowd members, the suspect | MS | Cuts |
| 44 | "the judge just smiles. Show me your hands" | Judge CU | CU | Push |
| 46 | "palms as black as night" | Four men, black hands raised | Group MS | Cut |
| 48.7 | "The big one… perfectly clean" | Clean white palms; guards grab him | MS | Cut |
| 51.7 | "the bell was never magic" | The bell under the booth, dark | Insert | Push |
| 53.7 | "painted it with wet ink" | The judge with a brush by a candle | MS | Cut |
| 55.8 | "An innocent man… fear" | Dark: an honest man touching the bell | MS | Push |
| 58.8 | "so he grabs… just enough" | The thief sweating, hands hovering | CU | Push |
| 62 | "The bell never rang" | The suspect led out between guards | MS from behind | Cut |
| 64–67 | "a curtain and a guilty man in the dark" | The bell, the booth, then the silhouette from the opening | Insert → MS | Callback |

### What this teaches about literalness

1. **Nouns get shown the moment they are said:** the bell, the silver chest, the witness stool, the curtain, the drill, the rope, the coat, the ladders, the spark.
2. **Abstract phrases become a staged object or a sign.**
   - "No witness" is shown as an empty stool with a WITNESS sign.
   - "Five suspects" is shown as a police height chart.
   - "Innocent" is shown as raised hands plus a halo.
   - "Every one of them swore" is shown as a pan across each face.
3. **Numbers get counted on screen:** 82 holes, 82 flames and 82 rockets are all shown as a dense grid. In the curtain count, one man goes in per number.
4. **Quoted dialogue cuts to the speaker's face, mouth open.**
5. **The cold open shows the last image first.** Celyxi opens on the silhouette of the guilty man in the dark and closes on the same picture. Ricks opens mid-action, already drilling.

## 5. Shot sizes and point of view

**Close-up vs wide ratio:**
- Ricks: about 30 % wide or establishing, 40 % medium, 30 % close-up or insert.
- Celyxi: about 20 % wide, 55 % medium, 25 % close-up.

**Lens and height:**
- Ricks uses a **wide lens at a low height** (grass at the lens, looking up at people), which makes small cartoon people feel heroic in a big world.
- Celyxi uses a **normal lens at eye level** and lets the patterned background fill the frame.

**Point-of-view shots:**
- Ricks: following the spark along the fuse; a macro view into the drilled hole.
- Roller-coaster original: rider-POV shots in the cart, looking down the drop.
- Celyxi uses none. It is staged like a theatre.

**Rule of variety:** neither reference ever puts two shots of the same size back to back unless the camera is also moving.

## 6. Effects

| Effect | Where | How it looks |
| --- | --- | --- |
| Motion-blur camera moves | Ricks: all fly-throughs; Celyxi: one whip | Strong directional blur for 4–8 frames |
| Spark and fire | Ricks, 49–66 s | A white-hot core, heavy bloom, radial light streaks, sparks flying out |
| Smoke trails | Ricks, rockets and the marching army | Soft white volumes, lit by the sun |
| Rain | Ricks, night | Streaks plus wet highlights |
| Explosion | Ricks, ending | Orange fireball, a mushroom shape, sky lit up |
| Dust motes | Celyxi, dark scene | Small floating specks in the candle light |
| Cartoon symbols | Celyxi | A halo, sweat drops, ink drips from hands |
| Light bloom | Both | Lanterns, the candle, the sun, gold reflections |

## 7. On-screen captions

| | Ricks | Celyxi | Claude-made |
| --- | --- | --- | --- |
| Words per caption | **1** (sometimes 2) | **1–3** (short phrase) | **2** |
| Case | As spoken, lower case, with punctuation | As spoken, with punctuation | **ALL CAPS** |
| Font | Heavy rounded sans (Arial Black or Montserrat ExtraBold type) | Same family, very heavy | Very heavy condensed sans |
| Size (cap height relative to frame width) | ≈ 4–5 % | ≈ 5–6 % | ≈ 8–9 % |
| Colour | White, thin black stroke + soft shadow | White, thin dark stroke + shadow | White, thick black stroke |
| Vertical position (from top) | ≈ 70 % | ≈ 80–86 % (sometimes about 70 % over the chest) | ≈ 68 % |
| Highlight colour per word | None | None | None |
| Animation | Hard switch on each word | Hard switch on each phrase | Pop-in |

The references keep the captions **small and secondary**. The picture does the telling, and the caption never covers a face. The AI versions use captions twice as large, and these compete with the picture.

**Our rule:** captions are delivered as a separate .srt file and are never burned in. The reference style still tells us what our .srt cues should look like: 1–3 words per cue, cue changes exactly on word onsets.

## 8. Sound

- **Music:** a continuous bed from first frame to last, with no gaps longer than 0.25 s and no fade to silence. It is mixed under the voice; the voice sits clearly on top.
- **Sound effects on every visual hit.** From the spectrogram and the edit, Ricks has about 1 broadband hit every 1–2 s: drill, whoosh on each fly-through, slap, thunder and rain, ladders, crowd shouts, fuse hiss, rocket launches, explosion. Celyxi does the same: bell ring, crowd laugh, curtain swish, a sting on the twist.
- **Loudness:** −13.5 to −14.3 LUFS integrated, which is normal for Shorts.
- **Video B confirms the method.** The original's single audio file contained voice, music and sound effects already mixed; the model's job was to time pictures to it.

---

## Rules to build by (numbered)

1. **A new picture every 1.7–2.5 s** on average (24–35 per minute). No picture holds longer than 4 s unless something inside it changes at least every 2 s (people entering, a count, a push-in).
2. **Change the picture on the stressed word.** The cut or the arrival of a camera move lands within ±3 frames (±0.1 s) of that word's onset, taken from word-level timestamps.
3. **Prefer camera travel to cuts inside one location:** fly-through moves of 0.3–0.7 s with motion blur from subject A to subject B. Use hard cuts or 0.2–0.4 s dissolves only when the place or time changes.
4. **Every held shot moves:** a push-in of 5–15 % of frame size per 3 s, a truck, or an orbit. Add one punch-in (a 5–10 % zoom step) for an emphatic line.
5. **Show the noun as it is spoken.** Every concrete noun in the script gets a picture of that object; every abstract idea gets a staged object or sign. Write the object next to each line of the shot plan.
6. **Count numbers on screen:** if the script says 82, show a grid that reads as many. If it counts 1 to 5, give one beat per count with a locked camera.
7. **Shot mix:** about 25 % wide, 45 % medium, 30 % close-up or insert. Never two same-size static shots in a row.
8. **At least 1 low-angle wide** (camera at grass or floor height) per location, and at least 1 POV or follow-the-object move per episode section.
9. **Quoted dialogue:** cut to the speaker's face with the mouth shape changed, for the length of the quote.
10. **Cold open:** show the end image or the strangest action within 0–2 s; return to the same picture at the end.
11. **Effects** (sparks, smoke, rain, motion blur, cartoon symbols) only where the words call for them. Each has a bloom source and a sound effect.
12. **Music bed under 100 % of the runtime.** One sound effect per visual hit (on average one every 1–2 s). Final mix at −14 LUFS integrated.
13. **Caption cues** (in the .srt, never burned in): 1–3 words per cue, switched on word onsets.
14. **The dark "twist" lighting state** runs at most about 15 % of the runtime and is always paired with a music change or a sting.
