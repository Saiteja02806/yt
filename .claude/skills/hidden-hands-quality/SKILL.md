---
name: hidden-hands-quality
description: Quality bar and production rules for the Hidden Hands YouTube channel (animated long-form stories about money crimes, hacks and scams). Use before writing or revising any script, choosing or generating voices, designing characters or scenes, or delivering any audio, video, subtitle or image sample for the channel. Covers the three pillars that drive views (narration, voice, visuals), measured from the Paper Billions reference videos.
---

# Hidden Hands quality bar

Works with: every hidden-hands-* skill. This skill is the overall bar; detail lives in `hidden-hands-ideas` (picking stories), `hidden-hands-script` / `hidden-hands-shorts-script`, `hidden-hands-storyboard` + `hidden-hands-camera`, `hidden-hands-character-design` / `-character-emotion` / `-motion`, `hidden-hands-world-design` + `hidden-hands-3d-visuals`, and `hidden-hands-shot-check`. Map: `.claude/skills/README.md`.

The user judges every output against the reference channel Paper Billions
(https://www.youtube.com/@PaperBillionsTV): 1M+ views per video within days. Views come from
three pillars. Nothing is shown to the user unless all three are at that level, or it is
clearly labeled as a partial check of one pillar.

1. **Narration** (what is said, the script)
2. **Voice** (how it sounds)
3. **Visuals** (what is seen)

Detailed measurements and observations are in [reference-notes.md](reference-notes.md), including
the Shorts channels Ricks Clips and Celyxi (one narrator, simple characters in rich lit 3D-style sets). Read it
before writing a script, a shot list or a prompt.

## Start here: which skill and which knowledge file (updated 14 Nov 2026)

| Step | Skill | Knowledge it draws on |
|---|---|---|
| 0. Code or Blender? (before any build) | `render-tool-choice` | Binance Blender test, 15 Nov 2026 |
| Write the script | `hidden-hands-script` | `knowledge/narration/README.md` (long-form), `knowledge/narration/shorts-narration.md` (Shorts) |
| Plan the pictures, captions, cuts, sound | `hidden-hands-storyboard` | the line-to-picture tables in `knowledge/narration/*.md` |
| Build characters, sets, light | `hidden-hands-3d-visuals` | `knowledge/visuals/reference-set-2.md` (target look), `characters.md`, `backgrounds.md`, `img/` |
| Animate | `hidden-hands-motion` | `knowledge/visuals/shots-and-editing.md` |
| Voice, render, deliver | this skill | `hidden-hands-playbook.md` |

**Shorts vs long-form**

| | Shorts (9:16) | Long-form (16:9) |
|---|---|---|
| Pace | 200-230 wpm | 150-165 wpm |
| Script shape | strange action first, one hero, payoff last, at most 3 numbers | hook question, titled chapters, plant and pay off |
| Text cards on black | never | about one every 20 s |
| Captions | burned in, 1-3 words | separate .srt |
| Length | 60-95 s | follows the content |

**Honest status (14 Nov 2026):** script, voice, sound, sync, motion rules and render checks are proven. The asset and character quality is NOT yet at the reference level; "Quality bar v2" in `hidden-hands-3d-visuals` defines the gates, and no build has passed them yet.

## Before delivering anything: checklist

- [ ] Does it meet the bar on the pillars it touches? If a pillar needs a tool this session lacks
      (image generation, a human-quality voice, licensed music), say so up front and ask before
      substituting. Never present a code-drawn placeholder or a system text-to-speech voice as a
      quality test.
- [ ] Voice: ElevenLabs Mike is the only voice (no character voices). Never Windows/system TTS.
- [ ] Subtitles: long-form gets a separate `.srt` (not burned in). **Shorts get burned-in captions** (1-3 words, lower-middle, on each word) plus the `.srt`.
- [ ] I cannot hear audio. Report what I measured (pace, pitch, loudness) and ask the user to
      listen; never claim it "sounds natural".
- [ ] Facts: every claim traces to the episode case file; hedges stay in the spoken line.

## Pillar 1: Narration

Targets measured from the two reference transcripts (see reference-notes.md):

- About 150 words a minute, narration from 0:00 (no intro, no logo), almost no pauses over 1 s.
- Median sentence 6-8 words; 40-50% of sentences are 6 words or fewer.
- The reference has short character exchanges about once a minute. Hidden Hands has no character
  voices (Mike narrates everything), so the humor and rhythm those exchanges give must come from
  the narration and the visuals instead.
- A main character or villain with a backstory, early (the reference spends ~4 min on it).
- Every big number turned into an everyday picture or a per-person amount
  ("about $18 for every American", "a parking lot of 60,000 new cars").
- Explain mechanisms plainly first; at most one instantly-clear comparison per episode (see the
  `hidden-hands-script` skill: no puzzle metaphors like shovels or the gym).
- Callbacks: a line or scene from the opening returns at the end.
- A "how this reaches your wallet" section near the end.
- Light hedging: attribute in the sentence where the law needs it, not every paragraph.

**Tell it like a small movie** (user direction, 12 Nov 2026: viewers come to YouTube to be entertained,
not lectured):
- Acts with titles, each opening on a place and time ("Taiwan, 2024.") and ending on a cliffhanger
  that pulls into the next act ("Then the Times picked up the phone.").
- Present tense inside scenes; past tense only for background.
- A ticking clock when the facts allow it (Episode 1: "Day 1 ... Day 15" countdown).
- Hold the biggest reveal back; build to it.
- Open loops early, but the promise must match what the next act delivers.
- Explain every concept the moment it appears, in one plain line (plain fact first; at most one one-sentence comparison that mirrors the real mechanism; the gym, the shovels and the locked glass case were all cut).
- Rhythm: punchy fragments between longer sentences; one [beat] of silence before a big reveal.
- Every act still passes the legal wording rules; drama never upgrades an allegation to a fact.

**Plain words, not baby words** (user direction, 12 Nov 2026): no word should send a viewer to a
dictionary, but common news and business terms are fine as they are.
- Keep: data center, CEO, interim CEO, chief financial officer, board, stock, index fund, Ministry of
  State Security, export rules, resign. Don't explain these.
- Replace genuinely hard or legal words: "unsubstantiated" -> "has no proof", "compromised" -> "leaked",
  "diverted" -> "sent somewhere else", "concentration risk" -> "too many eggs in one basket".
- Hard words inside real quotes: keep the quote short, then say it plainly ("In other words, he cheated
  on his wife."). Paraphrase official statements in plain words only when the meaning stays exact.

Channel rules on top of the reference:
- Mike tells what characters do or hear ("The recruiter is all smiles. Great profile. Great fit.");
  characters act it out silently. Real, named people are quoted only with their documented words,
  read by Mike. Dramatized scenes are tagged DRAMATIZED on screen.
- Allegations stay allegations ("attributed by TRM Labs", "Binance says").

## Pillar 2: Voice

- **Narrator: ElevenLabs "Mike - 2D & 3D POV/Storytime"**, voice_id `zfc8CJQpe8Kqyl0vvCzo`
  (chosen by the user and approved after listening to the cold-open test, 12 Nov 2026).
  **Model `eleven_v4`** (user decision, 13 Nov 2026; Multilingual v2 sounded robotic): stability 0.35,
  similarity_boost 0.8. v4 has no style or speed setting; tone comes from audio tags per beat
  (`[tense]`, `[warm, direct to the viewer]`), stripped from previous_text/next_text. Starter plan
  allows mp3_44100_128 only. Scripts: `episode-01-nvidia/build_v6/tts_v4.py`, `assemble_full.py`.
- Generate narration in long blocks (a paragraph or more per request) and pass `previous_text` /
  `next_text`, so intonation flows. Never stitch sentence-by-sentence clips.
- Use the `/with-timestamps` endpoint; its character timings build the caption file.
- Measured on the cold-open test: Mike's median pitch ~110-136 Hz (reference narrator ~140 Hz),
  whole clip 152 wpm (reference 150-153).
- **Mike is the only voice in the video** (user decision, 12 Nov 2026). Characters never speak
  aloud and there is no voice cast; Mike explains the entire story. Do not add character voices,
  even though the reference uses them.
- Pace: **long-form** 150-165 wpm (the three long-form references run 153-165; Episode 1 v6 ran 156). **Shorts** 200-230 wpm (reference Shorts measured 197-233; our Brazil Short ran 170, too slow).
  On v4, pace comes from the text (commas, short sentences, written pauses) and from picking the
  best of 2-4 takes; atempo 0.95 is acceptable for a slow ending. Gaps between segments ≤ 0.35 s;
  no silence over 0.8 s except a deliberate beat.
- Pipeline (scripts/ in this skill): write segments.json (speech / pause / silent card), run
  tts_full.py with XI_KEY set, then assemble_full.py -> narration.wav, captions.srt, cue-sheet.csv.
  Spell acronyms for the voice ("E-I-P seventy-seven oh two", "X-R-P") and map them back to
  digits and acronyms in the caption PHRASES list.
- API keys: never write them into files, scripts or docs; pass them as environment variables for
  the single command. The user's account is Starter (paid); library voices like Mike need a paid plan.

## Pillar 3: Visuals

What makes the reference look expensive (details in reference-notes.md):

- **Build in real 3D, in code** (user bar set 13 Nov 2026, after 2D cast sheets v1 and v2 were
  rejected as "basic"). Celyxi and Ricks Clips are 3D renders. Our kit is Three.js inside Remotion:
  `hidden-hands-video/src/three/toon3d.tsx` (`Toon3D`: sphere head with a thick ink outline, capsule
  outfit body with a painted texture, sleeve arms, white four-finger gloves, stick legs, face decals
  with heavy brows) and set examples in `Keynote3D.tsx` / `Sets3D.tsx`. Every set has practical
  lights, bloom, depth of field and a vignette. Render stills/videos with `--gl=angle`.
  No AI image or video generation.

- A small cast with fixed, recognizable silhouettes: hair color + glasses + one outfit color that
  never changes across years and scenes. Main characters get a TV-style name lower-third once.
- Every scene has a motivated light source (desk lamp, neon sign, window, stage light), glow,
  soft shadows, background depth (bokeh, blur), and a vignette. Night and interiors dominate.
- Story text lives inside the world: signs, calendars ("DAYS LEFT 30"), whiteboards, documents a
  character holds, price-tag style number boxes, location stamps ("SANTA CLARA, CALIF.",
  "YEARS LATER"), date arrows ("DEC 2024 -> JAN 2026").
- Chapter cards and punch lines: short typed lines on black.
- Shot variety: wide establishing, medium dialogue, close-ups, overhead desk inserts with hands.
- Median shot 2.5 s; 37% of shots under 2 s; 11% over 6 s (Nvidia video, 368 shots / 19:48).
- Visual metaphors as props (a burger on a plate, a cloud drawn on paper, coins).
- Real people: a recognizable caricature, not a likeness (user direction): the 2-3 traits people
  know them by (for Jensen Huang: silver swept hair, thick square black glasses, black leather jacket; taken from the user's hidden-hands kit, 13 Nov 2026) plus a name tag on first
  appearance. People covered only by allegations appear as silhouettes.
- Show real company and place names on signs and buildings (NVIDIA, MEGASPEED, Singapore) so the
  story reads at a glance; draw our own sign styling rather than copying logos.
- Maps for any movement of money or goods: a glowing route line, labelled stops, and an
  ALLEGED tag on any route that is only alleged.

Hidden Hands keeps its own identity on top (style bible): marionette puppets with strings that
appear only during manipulation, gloved Hands for the attackers, navy/charcoal/amber/cream palette.

## Subtitles and captions

- Long-form: do not burn subtitles into the video; YouTube shows captions when the viewer turns on CC. Shorts: burn in word captions (see `hidden-hands-storyboard`).
- Deliver an `.srt` built from the voice timestamps: max 2 lines, ~32 characters a line, 1-6 s each,
  numbers as digits ("$6.3 billion"), speaker prefix for dialogue ("RECRUITER: ...").
- Typed black cards are part of the picture, not subtitles.

## Sound

- Music bed low under the voice (rough reference estimate ~17 dB below), stops dead before the
  biggest number; one licensed effect per visual hit; narrow loudness range (reference ~2 LU).
- All voices, music, effects and fonts licensed.

## Where the project lives

- Working docs (claude.ai artifacts): case file, style bible, script, test shot list. Links are in
  the project memory (`hidden-hands-project`).
- Voice tests: `voice-test/` in the project folder.

## Production rules learned on Episode 1 (13 Nov 2026)

Full list of mistakes and fixes: `hidden-hands-playbook.md` in the project root. Before rendering any episode:

- **Storyboard first:** one specific picture per sentence (who / where / action / on-screen text), approved by the user before building.
- **Shot audit:** list every shot next to the words spoken over it; the picture must show what is said (no laughing face on "quit", no China map on "help an army").
- **Props match the script:** every number or word inside a set (walls, laptops, price tags, signs) is checked against its line.
- **No branding inside episodes:** no channel name, title card or tagline; end card = sources line + SUBSCRIBE.
- **Transitions:** soft gradient wipe between places (~0.9 s), soft fade within a place (~0.6 s), continuous camera drift, no dark dips.
- **Voice gaps:** no silence over 0.8 s except a deliberate beat; trim take edges; scan with silencedetect.
- **Render:** 1440p (scale 4/3, CRF 16), Chrome on the RTX 4050 (Windows Graphics: High performance), 1-minute chunks, stereo AAC; then scan for black frames, jumps, silences, sync.
- **Frame sheet check:** one frame every 3 s reviewed for cut-off text, camera inside objects, stray props.
- **Knowledge bases and skills (13 Nov 2026):** `knowledge/narration/` (three long-form references studied shot by shot) and `knowledge/visuals/` (Celyxi, RicksClips, Claude-made Shorts). Skills: `hidden-hands-script` (words), `hidden-hands-storyboard` (picture per line, black cards, cuts, sound), `hidden-hands-3d-visuals` (characters, sets, light, frame gates).
- **Character and set design rules:** `design-study/design-guide.md` (from Celyxi and Ricks frames): matte toon skin with no shine, small central dot-eye faces, the same outline on every part, colourful patterned costumes, three-layer places (foreground grass, subject, sky) with textured walls. Check every new character or set against its checklist, side by side with a reference frame.
- **Next quality step:** real 3D assets (CC0 glTF packs, HDRI lighting, PBR textures), character actions, effects, and a music + SFX bed.
