# Panic Lab reference set: visuals (studied 15 Nov 2026)

**PANIC LAB ONLY.** Hidden Hands rules live in `knowledge/visuals/`.

Source: `D:\reference videos\2nd channel` (three episodes of one series, all 1920x1080 at 30 fps):
| Code | Title | Length | Hard cuts | Median shot | Loudness |
|---|---|---|---|---|---|
| R1 | Zombie Outbreak: 30 Days Trapped On The 30th Floor | 8:12 | 117 | 3.8 s | -25.1 LUFS |
| R2 | Ep. 2: Trapped On The Roof Until Day 60 | 7:41 | 77 | 5.4 s | -25.3 LUFS |
| R3 | Ep. 3: Leaving The Tower On Day 90 | 10:02 | 167 | 3.6 s | -26.0 LUFS |

Method: a frame every 3 s for the whole of each video (contact sheets in scratch), scene cuts (ffmpeg scene > 0.25), EBU R128 loudness, silencedetect.

**The user's direction (15 Nov 2026):** keep this look's *design* (stickman cast, detailed sets, cards, shot grammar) but build it in **3D in Blender**, so it looks better than the 2D original. Rules for doing that are in skill `panic-lab-3d-visuals`.

## 1. The look in one line
Simple stickmen in a dense, lived-in, hand-drawn world. The contrast between plain characters and rich sets *is* the style (the guide says the same).

## 2. Characters
| Character | Silhouette (what makes them readable at thumbnail size) |
|---|---|
| Hero ("you") | White circle head, dot eyes, **mustard knit beanie + grey scarf**, black stick body and limbs. Never named, never speaks. |
| Neighbour turned zombie | **Brown flat cap + bandaged forearm**. Shown human at 0:21 (bandaged arm in the peephole), then grey-green at 1:09. The same marks make him recognisable as a zombie: a zombie with a story. |
| Old woman (R2-R3 ally) | Grey hair, **blue headband, big red round glasses**, holds a radio. |
| Painter (R2-R3 ally across the street) | **Paint-splattered white cap, green apron**; talks by painting huge chalk/paint messages on her roof. |
| Zombies (crowd) | Grey-green round heads, **white ring eyes with small pupils, open O mouth**, stick bodies, often shown as a packed mass of heads. No blood or wounds; the horror is numbers and stillness. |

- Heads are 25-35% of body height; bodies are single black strokes, so **pose and props carry all acting**.
- Every new character gets one hat or accessory and one colour; nobody else shares it.
- Faces change little: dot eyes, a small mouth line, eyebrows for worry. Close-ups are used to make the face count.

## 3. Sets
- **One home set per episode, seen again and again** (R1: the 30th-floor flat; R2-R3: the roof with the water tower). The audience reads progress from what changes in it: couch and bookshelf pushed against the door, bowls on the window ledge, a tent, empty cupboards, candle light.
- Sets are dense: bookshelves full of spines, tiles, pipes, cable runs, gravel with single stones, roof vents, posters, mugs. No flat empty surface.
- **Palette:** muted blue-grey world; warm orange only from candles, lamps, fire and the water tower at night. Time of day shifts the whole palette: night navy, dawn pink, overcast grey, rain dark blue.
- Recurring "view" sets: the building across the street (seen through the window frame with a pot plant in the corner), the stairwell spiral from above, the service tunnel lit from one end.

## 4. Shot grammar (the repeated camera set-ups)
| Shot | Used for | Example |
|---|---|---|
| Wide of the home set, character small | Status: what has changed | R1 living room, 20+ times |
| Medium/close of hero with prop | Doing the action | filling the bathtub, opening cans |
| **Peephole POV** (circular fisheye vignette) | The threat outside the door | neighbour in hallway, the crowd growing |
| **Straight-down city map** (top view) | Scale of the outbreak | crossroads full of people, the army truck |
| **Stairwell spiral from above** | Height, danger, distance | zombies climbing; a radio lowered on a rope |
| Across-the-street view through the window | The other survivor, communication | chalk messages, waving |
| Close-up of the zombie face | The scare beat | ring eyes filling the frame |
| Two-shot close (hero + ally) | Dialogue-free decisions | rooftop at night with radio |

Movement: almost every shot is a near-still illustration with a slow push-in or drift; characters animate only a little (arm moves, small walk). Fast movement is rare and therefore strong.

## 5. On-screen text (cards)
Two card types, both full screen, no narration captions burned in:
1. **DAY N** on near-black (#1b1d22), bold white, centred, 1-2 s. Marks every time jump.
2. **Cream info cards** (#f3f1ea), dark text, one flat icon:
   - `SUPPLIES · DAY N` with icon rows (blue water jugs, orange cans) and a number on the right, plus one wry line ("Two mouths. Everything runs out twice as fast.", "Water is solved. Food is not.", "The fire cost 4 gallons").
   - `SIEGE RULE N` + icon + one line ("Noise is a dinner bell.", "No flame in a sealed room.", "Untreated water stays off the tally."). Rules are numbered across the whole series (rule 8 by R3).
   - Small charts and diagrams: freezer temperature over 72 h, zombies outside the door per day (1, 2, 4, 9), the building with YOU · FLOOR 30 and FIRE · FLOOR 11, "THE DEAL" (your roof water, her roof food).
   - `ON THE RADIO` / `LIVE` with a quote ("A live voice. No proof.", "We can see you.").
   - Real-world fact cards: "HOW TO CROSS A GAP: 1848, the first line across Niagara went over by kite."
- Cards hold 2-4 s and appear every 30-60 s. They are the explanation layer: the narration says it, the card makes it stick.

## 6. Sound
- Mixed quiet (-25 LUFS integrated; YouTube will not boost it). Ours should master to about -14 LUFS for Shorts and -16 to -14 for long-form, keeping the same *dynamics*: quiet room tone, sudden alerts.
- Pauses are used: 14-42 silences of 0.4 s or more per video, at time jumps and after scare lines.
- (Music and effects detail: see `narration.md` §6 once listened.)
