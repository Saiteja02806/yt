# Backgrounds: how the reference Shorts build their worlds

Sources:
- **Ricks**: "How One Cart Stopped an Entire Army" and the roller-coaster original.
- **Celyxi**: "The Bell That Caught A Thief".
- **Claude-made**: the Opus and Fable rebuilds.

This file goes deeper than the background lessons in `design-study/` (blockout, modular kit, materials, grass, light and haze); those lessons are not repeated here.

Images:
- `img/ricks-cart-contact-1fps.png`: one frame per second of the whole Ricks Short.
- `img/celyxi-bell-contact-1fps.png`: one frame per second of the whole Celyxi Short.
- `img/claude-vs-original-contact.png`: Opus, Fable and the original, one frame every 2 s.
- `img/ricks-characters.png`: daylight castle, night wall and the night coaster.

---

## 1. Measured brightness and colour

Measured with signalstats, sampled at 2 fps over the whole video. YAVG is brightness on a 0–255 scale; SATAVG is saturation.

| Video | Mean brightness | 10th–90th percentile | Mean saturation | Loudness |
| --- | --- | --- | --- | --- |
| Ricks, cart Short | **114** | 79–145 | **21** | −14.3 LUFS |
| Celyxi, bell Short | **99** | 61–130 | **23** | −13.5 LUFS |
| Ricks, roller-coaster original (panel crop) | **104** | (not measured) | **27** | (not measured) |
| Claude Fable 5.2 rebuild | **119** | (not measured) | **23** | (not measured) |
| Claude Opus 5.5 rebuild | **82** | (not measured) | **14** | (not measured) |
| Our Episode 1 | 51 | (not measured) | 12 | (not measured) |

Opus's rebuild has the same problem as our Episode 1: brown haze over everything, dark, grey. Its weakest frames look like ours. The references sit at brightness ≈ 100–115 and saturation ≈ 20–27. Even their darkest "night" shots stay around 60–80, not 30.

## 2. Palettes per scene (k-means on real frames, largest cluster first)

| Scene | Main colours | Read |
| --- | --- | --- |
| Celyxi, court wide (1.5 s) | #8A4228 lacquer red-brown, #D46F43 orange-red, #D7D7B3 cream, #A9A58C stone, #6DC19F jade teal | Warm red and orange + one cool accent (jade or teal) |
| Celyxi, judge and bell (18 s) | #281A16 shadow, #B3A56C brass, #A36432 wood, #5E5B38 bronze-green, #801712 red, #E9DBBA cream | Warm and rich, with the bronze bell as the prop colour |
| Celyxi, crowd (40.5 s) | #683E23 wood, #3A2113 dark wood, #9F6348, #47825C green, #C6A380, #E5E1D5 heads | Wood frames the colourful crowd |
| Celyxi, confession at night (59.5 s) | #1E1814, #0C0807 near-black, #362C1E, #D4BEA8 face, #3A1644 purple, #755D65 | The only dark scene: black with purple, and the face is the brightest value |
| Ricks, castle day (9.5 s) | #3F4533 grass shadow, #484A5C stone, #887150 wood, #838DB1 sky-blue stone, #DED4D0 heads | Cool grey stone + green + red costume |
| Ricks, night rain (30 s) | #271E2E, #414F79 blue, #353652, #8E323E red tunic, #F1D9CA face | Blue night with the red costume and a warm lantern |
| Ricks, army field (45 s) | #669541 grass, #A9966C, #666E63, #2F3F2E, #5A672F | Green field with yellow uniforms |
| Ricks, rocket fire (55 s) | #E6BA71, #B68340 gold, #E0DDE6, #5D88D3 sky blue, #9EAED8 | Hot gold against blue sky (complementary) |

**Pattern:**
- Each scene has **one dominant temperature** (warm court, cool stone, blue night, gold fire).
- One **complementary accent** sits against it (jade in the red court, red tunic in the blue night, blue sky behind gold fire).
- The **faces are always the lightest value** in the frame, cream-white in the #DED4D0–#F1D9CA range.

## 3. Ricks: realistic 3D world (game-engine look)

- **Look:** a real-time game-engine world built from realistic asset-store parts, with a light painterly filter. The clouds are stylised (painted blue-shaded billows), but grass, stone and wood are photo-textured.
- **Grass:** dense tall blades that move in the wind, with bright yellow-green tips. The camera often sits **inside the grass** at 20–40 cm height, so blades fill the bottom 30 % of the frame, out of focus.
- **Stone castle:** grey brick walls with mortar and lighter top edges, crenellations, an arched gateway with **warm light spilling through it** (a lit interior or the sun behind). Repeating **blue banners with a white dragon emblem** break every wall section, at one banner per 3–4 m.
- **Asian roofs:** a red and black pagoda gate tower with curved eaves and red pillars. One landmark silhouette per place makes it read as "this fort".
- **The valley:**
  - patchwork green fields and a dirt road winding to the fort, which is the army's path;
  - **dust and smoke trails** behind the marching army;
  - distant mountains in blue haze;
  - big cumulus clouds.
- **Story props are photoreal and lit like the set:**
  - the yellow drilled board, the cart with spoked wheels, paper-wrapped tubes with strings;
  - a coiled rope lying in the grass;
  - grindstones and stacked swords at the gate;
  - ladders against the wall.
- **Night:**
  - a blue-violet sky;
  - wet stone;
  - **warm wall lanterns** as practical lights;
  - rain streaks;
  - the cart under a canvas.
  - Night shots stay near brightness 70–80 because the blues are lifted, not crushed.
- **Fire and sky:**
  - the fuse spark is the brightest pixel, with heavy bloom and lens flare;
  - rocket smoke trails draw white arcs across a blue sky;
  - the final explosion is an orange fireball over the field.
- **Roller-coaster original:**
  - a real-scale coaster with steel lattice supports;
  - a fairground with a Ferris wheel, bunting and balloons;
  - grass, a road with a 1950s car;
  - a chalkboard blueprint of the loop;
  - night with a full moon and **coloured fairy lights along the loop**.
  - Every place is a full location, not a backdrop.

## 4. Celyxi: toon world matched to the characters

- **One location, many angles:** the whole Short is one courtroom plus one street lineup wall. Variety comes from camera angles, lighting changes (day → candle-lit dark) and set props, not new places. That is cheap to build and still feels rich.
- **Courtroom kit:**
  - red lacquered pillars;
  - a coffered wooden ceiling with gold studs;
  - teal and jade beams with painted diamond motifs;
  - a **teal wave (seigaiha) pattern** on the walls;
  - a red and white plaque with gold Chinese characters above the bench;
  - red banners with single characters;
  - **red hanging lanterns**;
  - a red carpet with a yellow diamond border;
  - a wooden spectator railing;
  - a judge's desk with a sun-wave emblem.
  - Every large surface has a painted pattern or a trim. None is a flat fill.
- **Hero props:**
  - the green-bronze temple bell with gold bosses (the brightest prop, with a specular glint on the bosses);
  - the black curtain booth under a gold radial canopy;
  - a stool with a "WITNESS" sign (the literal picture of "no witness");
  - a height-chart lineup wall (the picture of "five suspects");
  - an open treasure chest, empty (the picture of "the silver was gone");
  - an ink bucket and brush, a candle.
- **Outlines on sets:** set pieces have a thinner ink outline than the characters (about 1–2 px at 720 wide). Painted textures use dark line detail.
- **Toon shading on sets:** soft gradients. Lantern and window areas get bloom, and the frame has a light warm vignette.
- **Depth of field:** the background crowd and far walls are clearly blurred whenever a character is in close-up. Busy patterns behind faces therefore never compete with the face.
- **Dark reveal scene (54–62 s):**
  - the court goes **black**;
  - one candle flame with bloom;
  - floating dust specks;
  - purple and blue rim light on the characters.
  - It is the only dark section, about 12 % of the runtime, and it marks the twist.

## 5. Layering (foreground, middle, background) in practice

| Shot | Foreground | Middle | Background |
| --- | --- | --- | --- |
| Ricks, hero drilling | Out-of-focus grass blades | Hero + board | Stone wall + banner + gate light |
| Ricks, army close | Grass at the lens | Shouting enemy faces + shields | Packed army, flags, mountains, sky |
| Ricks, roller-coaster owner | Wooden platform edge | Owner + hammer | Track, trees, sky |
| Celyxi, crowd | Wooden railing | 3 sharp extras | Blurred rows of crowd, beams, ceiling |
| Celyxi, judge with bell | The bell itself, cut by the frame edge | Judge | Banners, pillars, lanterns (soft) |
| Celyxi, curtain | The red carpet leading in | Curtain booth + guard | Bench, plaque, pillars |

At least **one foreground object cut by the frame edge** appears in roughly 60–70 % of shots in both references.

## 6. Where the Claude-made sets fell short

- **Opus:**
  - a fairground at dusk with heavy brown and orange haze;
  - wooden decks, bunting, string lights;
  - every shot looks like the same muddy evening;
  - some close-ups sit against a **plain sky or flat background** (the narrator of video B points this out).
- **Fable:**
  - brighter and more varied (warm daylight fairground, a green park with a grey road for the car shot, a night loop with moonlight);
  - but still low-poly with flat or blotchy textures (the road and grass are flat colour planes);
  - trees are lollipop shapes;
  - no grass blades.
- **Neither** reaches the original's realistic scale, materials or sky.
- The original reads as a **real place** because of four things:
  - real-scale structures (steel lattice towers, a 30 m loop);
  - natural daylight;
  - grass;
  - distant scenery with haze.

---

## Rules to build by (numbered)

1. **Mean frame brightness** 100–115 (0–255 luma) over the episode; never below 60 for any shot that should be legible; night shots at 60–80 with lifted blue shadows.
2. **Mean saturation** (signalstats SATAVG) ≥ 20, target 23–27.
3. **Each scene:** 1 dominant temperature + 1 complementary accent + cream faces as the lightest value. Write 5–6 hex colours per location before building it.
4. **No surface over 10 % of the frame** may be a flat fill. It gets a pattern (waves, diamonds, bricks), a trim band, or texture variation of at least ±8 % brightness.
5. **Break repetition** every 3–4 m of wall with a banner, lantern, plaque or doorway light.
6. **One landmark silhouette per location** (the pagoda gate, the coaster loop, the bench plaque), visible in the establishing wide and at least 2 more shots.
7. **One location can carry a whole Short:** plan 1–2 sets and 8–12 camera positions in each, rather than 10 thin sets.
8. **Practical lights in every interior or night shot** (lanterns, a candle, string lights), with bloom on the source.
9. **One foreground element cut by the frame edge** in about 60 % of shots: grass, a railing, a prop or a bell.
10. **Depth of field** behind every close-up, enough that the background pattern is unreadable while the face is sharp.
11. **Grass shots:** camera 20–40 cm above the ground, blades filling the bottom 25–30 % of frame, out of focus, with a wind sway.
12. **Story props get the most detail and the brightest highlights** (the bell, the drilled board, the gauge). The set behind them is calmer.
13. **One dark "reveal" lighting state** of at most 15 % of runtime (black + one practical light + rim light) to mark the twist. Everything else is lit.
14. **Haze or fog only on far layers.** Never wash the whole frame in brown or orange haze (the Opus failure).
15. **For the realistic-world option:** real-scale structures, natural sky with stylised clouds, far mountains in haze, photo-textured materials. For the toon option: an ink outline on sets at about half the character outline weight.
