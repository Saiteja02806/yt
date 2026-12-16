# Hidden Hands — production playbook (lessons from Episode 1)

Goal: every episode is worth the viewer's time. Clear story, natural voice, pictures that show exactly what is being said, and no technical distractions.

---

## 1. Every mistake on Episode 1, and the rule that prevents it

### Script
| Mistake | Rule from now on |
| --- | --- |
| "Shovel seller / gold rush" metaphor confused viewers | Explain literally first. At most one comparison per episode, only if a 12-year-old gets it instantly |
| "Think of a gym…" detour, then "the gym, in other words" | No analogy that needs its own scene; never call back to one |
| Cold open 64 s, teasing four threads | Cold open ≤ 30 s (~75 words), one thread, last line promises exactly what comes next |
| "We have to go back… to a shop that sells shovels" (promise not kept) | The hook must match the next act |
| Story jumped around in time; "this spring" vs "late last year" contradicted | Date order after the cold open; exact dates only |
| Same facts said 2–3 times (bell, 12%, roles, $8 of $100, "never public") | Each fact once; one callback allowed in the last 15 s |
| 11 minutes, stretched | Length follows content (~1,200 words ≈ 8 min for a story like this) |
| $300B, $830B, $2,400 were wrong or our own estimates; "below $4T" was intraday only | Every number: source + date + moment (intraday / close / week). No own estimates |
| "He did nothing" (editorial) | Attribute; no opinion in Mike's voice |
| "Chips that are banned from China" (unclear grammar) | Read every claim sentence as a stranger would; rewrite anything that can be read two ways |
| "$4.8 billion" said as "four point eight" | Round honestly ("almost five billion"); never round up past the fact |

Tooling: project skill `hidden-hands-script` holds these rules and a pre-voice checklist.

### Voice
| Mistake | Rule |
| --- | --- |
| Old model (Multilingual v2) sounded robotic | Mike on **Eleven v4**, stability 0.35–0.5, tone tags per beat ([tense], [warm, direct to the viewer]) |
| Tags did not slow the ending (came out faster) | Pace comes from the text: commas, short sentences, written pauses; generate 2–4 takes of key passages and keep the best |
| 1–3 s silences at act changes, day cards and before tagged takes | Silence gaps ≤ 0.8 s; trim leading/trailing silence of every take; scan with `silencedetect` before building video |
| Mono audio caused playback doubts | Final mux in stereo AAC 192 kbps |

### Picture
| Mistake | Rule |
| --- | --- |
| 2D cast sheets looked "basic" | 3D characters in lit 3D sets (done) — next step: real assets (section 3) |
| Picture said something else than the words (laughing Jensen on "quit", China map on "help an army", Washington for Nvidia results) | **Shot audit** before every render: a table of each shot next to the words over it; the shot must show who/where/what is said |
| Props contradicted the script ($4T tag vs $5T line; wall said 12% when script said 14%; crash chart before the crash; stray "?") | Every number or word inside a set is checked against the script line it appears under |
| Same set reused for many ideas (Washington office ~14×) | One location per idea; build or buy a specific visual for each key noun (the 8-K, the letter, the newspaper headline, the phone) |
| Text cut off at the screen edge | Text auto-fits; frame sheet check |
| Camera flew through heads | Camera paths checked against characters; frame sheet check |
| Characters mostly static | Characters must *do* the verb in the line (types, points, raises hands, walks) |
| "HIDDEN HANDS" title card / channel name inside the video | No branding inside episodes; end card = sources line + SUBSCRIBE only |

### Edit and render
| Mistake | Rule |
| --- | --- |
| Dark flash at every cut; camera stopped and restarted each shot | No dips; camera drifts continuously |
| Hard jump cuts in the same place; black first frames; title flash | Soft gradient wipe between places (~0.9 s), soft fade within a place (~0.6 s), draw-gate on 3D frames |
| Render crashed after ~5,000 frames (WebGL contexts) | Release contexts per shot; render in 1-minute chunks that resume |
| Rendered on the slow integrated GPU | Chrome set to **High performance (RTX 4050)** in Windows Graphics settings — 2× faster |
| 1080p only | 1440p with CRF 16 (YouTube gives 1440p uploads a sharper stream) |
| No music or sound effects | Music bed + SFX are part of the definition of done |

---

## 1b. Episode 1 vs a Claude-made RicksClips Short (studied 13 Nov 2026)

Reference: a 58 s comparison of the same Short made by Claude Opus 5.5, by Claude Fable 5.2 (both apparently built in Blender) and the RicksClips original. Image: `design-study/reference-short-vs-ep1.png`.

**The core difference in one line:** theirs is a cartoon where a character acts out every few words; ours is a narrated slideshow of places, charts and text cards.

| Measure (first ~57 s) | Reference | Episode 1 | What it means |
| --- | --- | --- | --- |
| New picture every | ~1.5 s (≈38 cuts) | ~5.4 s (74 shots in 6:40); some shots hold 8–16 s | We are 3–4× too slow. Even long-form Paper Billions is ~2.5 s |
| Character face on screen | Almost every shot, filling a third of the frame | Many shots have no character (charts, data center, desks), or tiny crowds seen from behind | Viewers follow faces; empty sets lose them |
| What the picture shows | The literal thing said: wallet on "everything", hammer, crushed dummy, speed dial at 5 vs 60 | Text cards that repeat the words ("THOUSANDS OF CHIPS", "TECH GIANTS / STARTUPS") over the same room | Show the noun, don't write it |
| Brightness (0–255) | 105–131 | 51 | Ours is half as bright: night, black backgrounds, black outfit |
| Colour saturation | 21–29 | 12 | Ours is greyish; theirs is warm sunlight or a blue moonlit night |
| Sound bed | Music + effects fill every gap; 0 silences | Voice only; 22 silent gaps in the first minute | Silence between sentences reads as dead air without music |
| Loudness | −14 LUFS, range 1.7 LU | −16.6 LUFS, range 3.9 LU | Ours plays quieter than other videos on YouTube |
| Pace | ~200 wpm (Short) | 156 wpm (long-form) | Our pace is right for long-form; energy must come from the cuts and sound, not speed |
| Captions | Big burned-in word captions | .srt only (channel rule) | Keep our rule for long-form; burned captions are a Shorts habit |

### Every Episode 1 visual and sound mistake (most costly first)
1. **Shots held too long.** One idea gets one set for 5–16 s (data center ~16 s, trading floor ~12 s). Fix: one picture per 4–8 words, about 2 s each.
2. **No character in many shots.** The story is about people, but whole stretches show rooms, charts and screens. Fix: a character face in at least 3 of every 4 shots, reacting to the line.
3. **Text instead of pictures.** Overlay words repeat the narration rather than showing it. Fix: text only for numbers, names, dates and places; everything else is shown as an object or action.
4. **Characters don't act.** They stand and wave; nothing is picked up, thrown, typed or broken. Fix: each line's verb is performed with a prop.
5. **Too dark and colourless.** Brightness 51 vs 105–131; saturation 12 vs 21–29. Fix: daylight or a lit night; target average brightness ≥ 90 and saturation ≥ 20 per shot.
6. **Plain sets.** Single-colour walls and floors, black voids, no foreground layer. Fix: textured materials, set dressing, foreground objects, sky (see `design-study/design-guide.md`).
7. **Framing.** Close-ups crop the face (Jensen's face cut by the frame edge while the chip fills the shot); wide shots make characters tiny. Fix: face fully in frame, at about the size of one third of the frame height.
8. **No music, no effects.** Voice alone with 22 short silences a minute. Fix: a licensed music bed about 17 dB under the voice, plus one effect per visual hit (whoosh on wipes, a bell, a stamp, a crash).
9. **Loudness −16.6 LUFS.** Fix: master to −14 LUFS with a true peak at −1 dB.
10. **Glossy plastic look.** Shiny skin and leather, a single colour per outfit. Fix: matte toon shading and patterned costumes (design guide).

### Fast check gates (run on every render before anyone watches it)
- Cuts per minute ≥ 25 (scene detect).
- Mean brightness ≥ 90, mean saturation ≥ 20 (signalstats).
- Silences over 0.25 s at −40 dB in the final mix: 0 (silencedetect).
- Integrated loudness −14 LUFS ± 1 (ebur128).
- Frame sheet every 2 s: a face visible in ≥ 75% of frames; no frame is only text.

## 2. What the reference does that we don't yet (Ricks Clips, "How One Cart Stopped an Entire Army")

Studied frame by frame (one frame every 1.5 s of a 67 s Short):

1. **Every few words get their own picture, showing the exact thing said.** "82" → the 82 holes; "rips the rope" → a hand ripping the rope; "flying" → arrows in the air. Shots last 1–2 s.
2. **Real-looking worlds.** Grass with thousands of blades, stone walls with real textures, sky with clouds, mountains, hundreds of soldiers in a field. These are game-engine environments built from ready-made assets, not boxes.
3. **Close-ups and point-of-view shots.** Macro shots of the mechanism, a first-person view down the cart, hands doing things.
4. **Action and effects.** Sparks, a fireball, arrows streaking, smoke, explosions.
5. **Characters perform the verbs.** They pull, twist, kneel, react — not just stand.
6. **Simple characters, rich world.** The flat cartoon characters are fine *because* the world around them is rich.

Our gap is not the characters any more. It is (a) the richness of sets and props, (b) one specific picture per sentence, (c) character actions and effects, (d) sound.

---

## 3. How to raise visual quality — options

All options keep the rule "made in code / no AI video generation". Using ready-made 3D models is like using stock fonts: allowed and standard.

### A. Keep Three.js + Remotion, add real assets (recommended next step)
- **Free CC0 libraries** (commercial use allowed, check each pack's licence page):
  - Kenney — rigged, animated characters and many prop/city packs in glTF ([Kenney animated characters](https://app.cinevva.com/assets?providers=kenney)).
  - Quaternius — 50+ animated characters, buildings, props (glTF/FBX) ([free rigged character guide](https://app.cinevva.com/guides/free-rigged-3d-character-models)).
  - KayKit, Polygonal Mind "100 Avatars" — rigged CC0 characters.
  - Poly Haven — CC0 HDRI skies, PBR textures (stone, wood, asphalt, carpet) and props ([asset sources overview](https://app.cinevva.com/guides/game-assets-guide)).
- **Paid stylized packs** (one-time, tens of dollars each) such as city, office, police, military, airport packs give whole matching worlds quickly.
- **Lighting upgrades:** HDRI environment light, PBR textures, ambient occlusion, colour grading.
- **Effects:** particle sparks, smoke, money flying, screens glowing, paper flying.
- Cost: low. Speed: fast. Quality jump: large (sets stop looking like boxes).

### B. Blender driven by Python (next level of fidelity)
- Scenes built and animated by script, rendered with EEVEE (fast) or Cycles (film-like) on the RTX 4050 ([programmatic rendering in Blender](https://blog.cg-wire.com/blender-programmatic-rendering), [programmatic animation](https://blog.cg-wire.com/blender-programmatic-animation)).
- Huge asset ecosystem, real lighting, real depth of field, grass and crowd tools.
- Cost: free software; slower renders; a 1–2 day pilot to rebuild one scene.

### C. Unreal Engine (closest to the reference look)
- Real-time film-quality worlds (grass, rock, sky) with large free asset libraries.
- Heavier to automate from code; more manual work per scene. Best if a 3D artist joins.

**Recommendation:** do A now (assets + lighting + effects + character actions) for Episode 2; run a 30-second Blender pilot (B) of one scene in parallel to compare quality and render time before committing.

### People / skills that would help most
| Role | What they add | When |
| --- | --- | --- |
| 3D environment artist (freelance, one-off) | Builds reusable sets the channel will use again: trading floor, newsroom, boardroom, city street, office, courtroom | Before Episode 2 |
| Animator (or Mixamo-style animation clips) | Character actions: typing, pointing, walking, reacting | Ongoing library |
| Sound designer / music library | Music bed + sound effects | Every episode |
| Fact-checker / editor (can be a checklist) | Numbers and legal wording | Every episode |

---

## 4. Narration and voice

- **Model:** Eleven v4 is ElevenLabs' newest model; keep Mike on v4. Expression comes from tone tags and lower stability (v4 has no style/speed sliders).
- **Plan tier:** Starter only allows 128 kbps MP3 from the API. **Creator** unlocks 192 kbps MP3; **Pro** unlocks lossless 44.1 kHz PCM ([ElevenLabs audio formats](https://elevenlabs.io/docs/help-center/troubleshooting/what-audio-formats-do-you-support), [pricing](https://elevenlabs.io/pricing)). Pro is the useful ceiling; higher tiers add volume, not quality.
- **Narration mistakes on Episode 1:** robotic first model, too fast in places, long silences between parts, metaphors and repeats, one confusing line ("banned from China"), rounding ("four point eight").
- **Rules:** 150–160 wpm; key passages generated in 2–4 takes and the best kept; every pause ≤ 0.8 s except a deliberate beat; listen to the full narration once before building video.

---

## 5. The workflow for every episode (definition of done)

1. Case file: every fact with source, date, and moment.
2. Script → `hidden-hands-script` checklist → **user approves text**.
3. Voice test of the cold open → full voice → silence scan.
4. **Storyboard table: one specific picture per sentence** (who / where / what action / on-screen text) → user approves (cheap to change).
5. Build or buy the sets and props the storyboard needs.
6. Shot audit (picture vs words) + frame sheet every 3 s: numbers consistent, text fits, faces visible, no branding.
7. Render 1440p on the RTX GPU in chunks → scan (black frames, jumps, sync, silences) → music + SFX mix → stereo master.
8. Upload pack: title, description with all sources, chapters, captions (.srt), thumbnail.
