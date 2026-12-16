# Craft study: how the reference videos are made (15 Nov 2026)

**For both channels.** The user asked to *learn the lessons, not copy*: how they built the characters, the voice, the captions, the sound effects and backgrounds, and the level of quality and detail.
Earlier, deeper studies still apply: `knowledge/visuals/` (Celyxi and Ricks proportions, faces, palettes, camera), `knowledge/narration/`, `knowledge/panic-lab/`.

Sources:
- the three full-HD Ricks Shorts (gold mine, railroad, Japan) in `D:\reference videos`;
- the three "Zombie Outbreak" episodes in `D:\reference videos\2nd channel`.

Method: contact sheets at 1 frame / 4 s, full-resolution crops of heads, hands and materials (`D:\ref-study\heads.jpg`, `zclose.jpg`), spectrograms of the sound (`D:\ref-study\spec.png`, compared with our Short 1 mix), and the loudness, pace and pause measures from `panic-lab-voice`.

## 1. Characters: what makes them look "premium" while staying simple
| | Ricks (3D Shorts) | Zombie Outbreak (2D long-form) | Ours now |
|---|---|---|---|
| Look | **Flat, cartoon-drawn people** placed in a 3D world: flat colour fills, almost no shading on skin | Hand-inked stickmen: line weight varies, hair drawn as strands, soft colour wash | 3D toon with a **glossy highlight on heads** (reads as plastic) |
| Outline | **Dark brown**, about 3% of head width, the same on everything | Black ink, thick-and-thin, slightly rough | Pure black, even |
| Head | White, round; big simple features; teeth shown as a **grid of squares** in a grin | White circle, dot eyes, few lines | White sphere, our face decals (good) |
| Identity | One hat plus one clothing pattern per person: **knit beanie with ribs**, ranger hat with a lamp, top hat with moustache and rose, bowler, flat cap | One accessory: beanie and scarf, red round glasses, paint cap and apron | Hoodie colour; plain zombie clothes |
| Clothing detail | **Textures that read at a glance:** plaid, pinstripe vest, knit ribs, buttons, a flower | A few ink folds | Mostly flat colour (we added plaid and stains) |
| Size and shape | **Different builds:** a tall boss, a short worker, a round banker | Same body, different accessory | Builds differ only for zombies |
| Scene light on the character | Lit by the world (lantern warmth, blue night) | **A warm lamp glow on the face underside**; the character sits in the scene's light | The character colour barely changes with light |
| Acting | A new pose and expression nearly every 1-2 s; props in hand | Small poses; the story is carried by narration and cards | Better after Short 1 (face timeline, shiver, tremble) |

**Lessons:**
1. **Simple shapes, rich surface.** The body stays simple; the detail goes into hat, pattern and props.
2. **Matte, flat skin.** No specular shine on heads (ours reads as plastic).
3. **A warmer, darker outline colour** (dark brown) looks drawn and premium; pure black looks like a diagram.
4. **Every character is identifiable in silhouette** (hat and build), not only by colour.
5. **Characters belong to the light** of their scene: lantern-warm, night-blue, screen-glow.

## 2. Backgrounds: where the "wow" comes from
| | Ricks gold mine | Ricks Japan office | Zombie Outbreak | Ours now |
|---|---|---|---|---|
| Materials | **Photo-quality textures:** cracked rock, wood grain, worn metal rails, burlap | Toon-outlined 3D, flat colours, but **every edge inked** | Painted textures, hand-drawn lines, textured skies | Canvas siding, a lawn, flat-coloured boxes |
| Prop density | Lanterns, barrels, crates, carts, tools, a mine cart, a calendar, a newspaper | Fire alarm, electrical panel, posters, desks, nameplates, a cat figure | Bookshelves full of spines, mugs, rugs, pipes, gravel | Moderate: house, fence, path, tree, bin, hose, mailbox |
| **Story text in props** | "SURE THING MINE EST. 1899", calendar 1909, newspaper "MILLIONAIRE DUE TO MORROW", a $100 bill | "CAREER DEVELOPMENT ROOM", "KEN" nameplates, Japanese signs | Chalk messages on roofs, radio cards | Only the phone screen |
| Light | Warm lantern pools, god rays, glints on gold | **Mood switches:** office daylight, then night blue with a warm lamp cone | Time of day per scene: night navy, dawn pink, overcast | One dusk setup |
| Depth | Foreground props, mid character, deep background | Same | Window frames and pot plants in the foreground | Mostly the mid-ground |

**Lessons:**
1. **Texture is the biggest gap.** Code-coloured boxes can't match rock, wood and fabric. We need **real textures** (free CC0 libraries such as ambientCG or Poly Haven, downloaded with permission; or generated texture images) on the main surfaces.
2. **Props that tell the story:** at least 3 readable signs, papers or labels per set, written for the story.
3. **One mood per scene,** switched on story beats (a lamp turning on, night falling).
4. **Foreground framing objects** in about half the shots (a doorframe, a plant, a lantern, a fence post).

## 3. Voice
| | Ricks Shorts | Zombie Outbreak | Ours (Short 1) |
|---|---|---|---|
| Pace | 214-231 wpm, no pause over 0.3 s | 160-168 wpm, a breath every few sentences, 1.5-2 s pauses at scares and day cuts | 146 wpm, about 23 pauses a minute |
| Delivery | Fast, confident storyteller | Calm, flat, dry | Calm, with timed pauses |
| Loudness | -14 LUFS, range 2-3 LU (compressed) | -25 LUFS, range about 6 LU | -14 LUFS, range about 5 LU |

## 4. Captions
- **Ricks:** 1-2 words, white bold rounded sans with a thick black outline (and a soft shadow), centred at about 68-70% of the height, on every word.
- **Zombie Outbreak:** no burned captions. Full-screen cards (DAY N, SUPPLIES, SIEGE RULE) carry the key words.
- **Ours:** the Binance style (Arial Bold 64, outline, y = 1320). It matches Ricks closely. Consider a rounder, heavier font (e.g. Montserrat ExtraBold or Poppins Bold) to look less default.

## 5. Sound effects and music (spectrograms)
- **Ricks:** the spectrum is **dense and continuous**. A music bed runs under the whole Short, with effects on almost every beat. There are no holes: energy all the time.
- **Zombie Outbreak:** a **quiet ambient bed** (room tone, wind, a low pad) under the voice, and **real holes**: full dark gaps at the day cuts. Silence is used as a tool.
- **Ours:** effects plus the voice, but **a thin broadband hiss across all frequencies** from the pink-noise room tone and the wind. It reads as noise, not atmosphere. Fix: low-pass the room tone (under about 4 kHz), or drop it and fill the pauses with a warm music pad.
- **Neither reference relies on effects alone:** both have a **bed** (music for Ricks, ambience and a pad for Zombie Outbreak). We have no music yet.

## 6. Level of quality: what to aim for
- **Hidden Hands:** Ricks-level worlds (textured, prop-dense, readable story text), flat-drawn characters with patterns and hats, a continuous music bed, fast voice, Ricks captions.
- **Panic Lab:** the Zombie Outbreak feeling (dread, silence, a ledger of supplies), with Ricks-level 3D worlds: textures, story props (chalk messages, labels, signs), light per mood, and matte, scene-lit characters.
