# Reference notes: Paper Billions

Studied 12 Nov 2026 from the two videos the user supplied:
"How a Chinese Spy Got Inside Nvidia" (19:48, 1.3M views in 1 day) and
"Why the Stock Market Just Crashed" (15:00, 1M views in 3 days). The channel had 3 videos and
8.72K subscribers at the time. Audio was transcribed locally (ffmpeg whisper filter, small.en
model); transcripts are not stored with these notes (copyright). Measurements are from 240p/144p
YouTube downloads, so pitch and level figures are approximate.

## Audio and narration measurements

| Measure | Nvidia spy | Market crash |
| --- | --- | --- |
| Words | 3,024 | 2,252 |
| Pace | 153 wpm | 150 wpm |
| First word | 0:00 | 0:00 |
| Median sentence | 6 words | 8 words |
| Sentences of 6 words or fewer | 51% | 40% |
| Sentences of 20+ words | 5% | 10% |
| Questions | 50 | 15 |
| Pauses over 1 s (whole video) | 4 | 3 |
| Number mentions per minute | 4.6 | 6.4 |
| "you / your" | 27 | 14 |
| Integrated loudness (download) | -17.4 LUFS | -17.6 LUFS |
| Loudness range | 2.2 LU | 2.3 LU |
| Narrator median pitch | ~140 Hz | ~139 Hz |

- Several voices: narrator ~120-150 Hz on most lines; a higher voice (~240-275 Hz) and a deeper one
  (~85-95 Hz) on many character lines. So the reference uses a separate cast for dialogue.
- Music bed under speech roughly 17 dB below the voice; rare gaps let it rise.

## Narration techniques

- Cold open inside a scene (a dinner, a market morning), the stakes, "this is the story of...",
  then a jump back to where it began.
- Protagonist backstory (the Nvidia founder's childhood jobs and near-bankrupt start) before the
  main plot, so viewers care about a person.
- Dialogue sketches about once a minute: quick, funny back-and-forth, running gags that return
  (the "30 days from going out of business" joke comes back as a countdown).
- Numbers translated: per person in America, the price of a used couch, a new car, a parking lot
  of cars, a lemonade stand that grew 90x.
- One analogy per mechanism: one chef vs 10,000 line cooks for chips; renting cars parked across a
  border for chips rented over the internet; a restaurant tab for unpaid invoices; an older cousin
  buying beer for an export loophole.
- Date and place signposts as their own short sentences ("October 2022.").
- "Here's where this story reaches your wallet": index funds, 401(k)s.
- Callback ending: the opening scene returns changed (the empty chair at the dinner).
- Attribution only where it matters ("According to The New York Times", "Nvidia says").
- Reference caveat: it invents dialogue for real named people. Hidden Hands does not.

## Visual observations (24 sampled shots + earlier contact sheets)

- Shots: 368 in 19:48; median 2.5 s, 10th percentile 1.0 s, 90th 6.3 s, longest 23.4 s.
- Characters: round heads, dot eyes with expressive brows, thin limbs, capsule torsos, clean dark
  outlines. Each main character keeps one silhouette everywhere (grey hair + glasses + black jacket
  for the founder; black bob + red top for the spy). Diverse skin tones and hair.
- Introductions: a TV-style lower-third with name and title, shown once.
- Lighting: every set has practical lights (desk lamps, neon "DENNY'S"/"KTV"/"HOTEL" signs, stage
  lights), warm/cool contrast, glow, soft shadows, bokeh and vignettes. Many night scenes.
- Sets with detail: a diner with checkered floor, offices with whiteboards and maps, TV studio
  "ON AIR"/"LIVE", a press conference backdrop, a hearing room, a city bar in the rain.
- In-world text carries information: location stamps top left, "YEARS LATER" bottom left, date
  arrows, calendars, whiteboards with crossed-out figures, documents and memos held up, money
  callouts in price-tag boxes ("$10 FROM EVERY $1"), a character doing the math on paper.
- Chapter cards ("The Approach") and punch lines as typed script text on black.
- Overhead desk inserts with hands, clipboards, checklists and stamps.
- Motion-blur whip transitions between scenes.
- Visual metaphors as props (a burger, a cloud sketch, coins); the crash video turns companies into
  mascots (an apple, a Google "G" with a face).
- No burned-in subtitles anywhere.

## What failed in our first tests (12 Nov 2026)

- Code-drawn placeholder clip: no real characters, no consistency, robotic Windows TTS, no
  subtitles, synthesized sound. Rejected.
- Burned-in subtitles on the voice test: rejected; captions belong in YouTube's CC, as an .srt.
- Brian (ElevenLabs premade) as narrator: median ~108 Hz, deeper and heavier than the reference;
  replaced by Mike.

## More inspiration: Ricks Clips and Celyxi (studied 12 Nov 2026)

Both are YouTube Shorts channels the user pointed to as a quality bar for design and storytelling:
- Ricks Clips (@RicksClips3000): "how/why" mini-stories, 1M-33M views per Short (e.g. "Why Perfect
  Railroads Don't Work" 28M, "The Ancient Jar That Warned an Empire" 33M). About text: Rick is a
  voiceover artist.
- Celyxi (@Celyxi, ~10.8K subscribers): short crime and history stories, up to 6M views
  ("The Pickpocket Who Gave Everything Back").

What they share (from sampled frames; I cannot hear their audio):
- One narrator tells the whole story; characters act, nobody else speaks. Same model as ours.
- The same simple character type (round white head, dot or line eyes, expressive brows, hats and
  mustaches as identity) placed inside rich, lit, mostly 3D-rendered environments: rail yards, a
  luxury train carriage, a police station, a street with a tram. Strong depth of field and
  warm/cool lighting make cheap characters look premium.
- Lots of close-ups: a face with a smirk or wink, a hand on a door lock, a coin. Each line of
  narration gets its own picture.
- Titles are a question or a paradox ("Why...", "How one ... stopped ...", "The ... who ...").
- Vertical 9:16, about 60 seconds, with big word-by-word burned-in captions. That caption style is a
  Shorts convention; our long-form episodes still ship captions as an .srt (user decision).

Takeaway for Hidden Hands: keep the simple puppets but put them in detailed, lit environments with
depth; plan a close-up for every key line; consider cutting each episode into Shorts with the same
narrator.

## Character design, studied frame by frame (Paper Billions, 13 Nov 2026)

Why their characters read instantly and ours (cast sheet v1, rejected as "too basic") did not:

| Element | Paper Billions | Our v1 (rejected) |
| --- | --- | --- |
| Head | Big perfect circle, about 40% of body height | Oval egg with puppet jaw seams |
| Face shading | Soft ball shading: light top-left, warm mid-tone, darker rim at the bottom-right; reads 3D | Flat cream fill |
| Outline | Thin dark-brown/black line, even | Thick black everywhere |
| Eyes | Small black dots/ovals, a white glint, set low and wide; expression comes from brows and mouth | Same idea, but crowded by heavy lines |
| Limbs | Thin dark stick arms and legs with round ends; small shoes | Thick tubes with wooden peg joints (clunky) |
| Torso | Compact rounded body, real clothing detail (lapels, collars, ties, shirt colours) | Big rectangle |
| Caricature | 1-2 traits only: Jensen = grey swept hair + black jacket (they add round glasses); a politician = orange face + yellow hair | Right idea |
| Lighting | Characters are lit by the scene: candle glow, lamp pools, neon, rim light, soft floor shadow | Flat, no scene light |
| Context | Always inside a detailed set (restaurant with candles, school corridor, whiskey bar with neon sign, studio with name lower-third), shallow depth of field | Floating on an empty background |
| Staging | Two-shots across a table, split-screen phone calls, over-the-shoulder; props in hands (forks, phones, glasses) | Model-sheet poses only |

Rules for Hidden Hands characters from now on: round shaded heads, stick limbs, compact clothed bodies,
1-2 caricature traits, always shown lit inside a set, strings only as the story device (no wooden pegs).

Celyxi "The Bell That Caught A Thief" (720p) and Ricks Clips "How One Cart Stopped an Entire Army",
studied 13 Nov 2026, add:
- Thick, bold eyebrows carry most of the emotion; eyes stay small dots; expressions are pushed hard
  (squints, side-eye, big laughs).
- Facial hair, hats and helmets are the identity markers; bodies are capsules with rich costume
  detail (patterns, belts, embroidery, armour plates) on thin stick legs.
- Characters are framed big: in close-ups the head fills 30-40% of the frame height.
- Sets are saturated and warm (red pillars, lanterns, green grass, blue sky), lit, with depth of field;
  crowds of identical heads fill backgrounds. Colour, not darkness, is what holds attention.

## Second frame-by-frame pass: why cast v2 still fell short (13 Nov 2026)

Full-resolution frames from Celyxi "The Bell That Caught A Thief" (720p) and a 32-frame contact sheet
of Ricks Clips "How One Cart Stopped an Entire Army" show the real gap. It is not detail; it is
dimension:

- Both are 3D renders. Celyxi characters are 3D models: sphere heads and capsule bodies with a thick
  black outline, soft real shading, and scene lights on them (warm court light; a purple night key
  with a rim light in the candle scene). Ricks puts flat drawn characters inside full 3D game-style
  worlds (grass blades, brick walls, sky, mountains) with a moving camera and POV shots.
- Heads: big cream spheres, about a third of the figure, outline about 3% of head width.
- Bodies: chunky robes/jackets as wide as the head, rich costume (polka dots, belts with gold buckles,
  trims, jade pendants, chainmail).
- Arms: thick sleeve tubes ending in white four-finger cartoon gloves. Legs: long thin black sticks.
- Faces: drawn decals with heavy shaped brows, closed-eye arcs for laughs, mustaches and goatees,
  scars, sweat drops, glasses rings. Attitude, not cute (no blush).
- Hair and hats are 3D objects (topknots with pins, tall hats, helmets) and carry identity.
- Sets: full 3D rooms (lanterns, columns, carpets, painted ceilings), crowds of characters behind,
  depth of field, saturated colour; night scenes lit with coloured key and rim light.
- Camera: head close-ups at 30-40% of frame height, low angles, over-the-shoulder, push-ins.

Decision: build Hidden Hands characters and sets as real 3D in code (Three.js inside Remotion). Still
100% code, no AI video generation.
