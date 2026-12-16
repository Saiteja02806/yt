# Claude-made Shorts vs the original (video B)

**Source:** "Claude Fable 5.2 vs Opus 5.5 Makes RicksClips Short (INSANE RESULTS)", 7:20 at 1280x720.
- It compares three vertical panels: **Claude Opus 5.5 (left)**, **Claude Fable 5.2 (middle)** and **the RicksClips original (right)**. The original is a roller-coaster Short of about 63 s, said to have over 7 million views.
- The macOS dock under the panels shows Finder, the Creatorize app, Chrome and **Blender**.

**Caveat:** the video is an advert for the narrator's own paid app, Creatorize ("built for YouTube automation", "550+ people", first link in the description). Treat its numbers as the maker's claims.

Images:
- `img/claude-vs-original-contact.png`: the three films, one frame every 2 s, over 70 s. Rows are Opus, Fable, Original.
- `img/claude-vs-original-closeups.png`: four matched moments.

---

## 1. Workflow stated in the video (paraphrased)

**Input:** only the finished audio file of the original Short (voice, music and sound effects already mixed) plus one plain-language prompt. The same prompt and the same audio went to both models; no model is named in the prompt.

**Where it ran:** a chat page inside Creatorize called "Berserk". It "runs the whole app for you". The model is chosen in Berserk's picker: Claude Opus 5.5 at medium effort, then Claude Fable 5.2 at medium effort. Both runs went at the same time on one PC.

**The prompt** (visible on screen, partly blurred; its points, paraphrased):
- Make a "3D Cartoon Shorts (New)" video (a style preset in the app) from roller_coaster_audio.wav.
- It's a finished 63-second Short. Keep the audio exactly as it is: no trimming of pauses, no cleaning, no added music, no sound design. Export with that audio, at the same length.
- Listen first and **time every shot to the words**.
- Wanted: funny, expressive characters that act out what the narrator says; big clear poses; a new picture every few seconds; real camera moves; and the physics explained so a child would understand it.
- Hook the viewer in the first two seconds. No walls of text, no empty frames, nothing that just stands still.
- Vertical 1080x1920. Pictures and textures from Higgsfield (an image-generation service) at 1k, medium quality, only where the film really needs them.
- Work end to end without asking any questions, and export.

**What happened (on-screen timeline, "Two runs, one clock"):**

1. **No questions asked** by either model.
2. **Shot plan first:** both made **36 shots, cut on words**. The first step shown is "Create video – Timing the words".
3. **Build:** about 47 minutes for both (48 and 46).
4. **The same four passes, in order:** Camera angles → **Environment overhaul** → Post processing → Shading.
5. **Fix rounds:** Berserk looked at rendered frames and sent fixes back to the builder. Opus had 3 fix rounds; Fable had 1 round with 4 fixes.
6. **Sound:** a final "designing the sound on the finished picture" step appears in Opus's run.

**Results:**
- **Total time:** Opus 115 min, Fable 135 min. Most of the gap is the environment pass: Fable spent about 45 min on the set, Opus about 21.
- **Tokens:** output about 447k (Opus) vs 382k (Fable). Fresh input was tiny (about 1,000 and 600 tokens) because nearly everything was read from cache. Total about 77M and 78M tokens.
- **Pictures bought** (Higgsfield): 7 (Opus) and 10 (Fable).

**"Every shot is code."** The video shows how each model coded the same moment, the hammer beating the loop flat:
- **Opus** wrote the hammer hits as **hard-coded seconds**: an array like `HITS = [15.80, 16.20, 16.96]`. Each hit flattens the loop one step through a smooth function.
- **Fable** **keyed the hits to the narrator's words**: the hit times come from word timings ("beats, bottom, long, lazy") through an object like `W.beats` and `W.together`.
- The narrator presents Fable's way as better: if the audio timing shifts, word-keyed animation still lands.

**Audio failure:**
- The "3D Cartoon Shorts" style **trims the pauses out of a voice by default**, and its export **adds its own sound effects**.
- **Fable** noticed this conflict with the prompt before building. It built on the untouched file and repaired the sound at the end: "63 s, as given".
- **Opus** did not notice. It produced a shorter film with extra sound effects on top. It admitted this in its final message, and the pauses had to be put back into its picture by hand afterwards.

**Verdict in the video:** the narrator would upload **Fable**.
- **For Fable:** it kept the audio as asked; its physics is easier to follow; it used fewer tokens.
- **For Opus:** it was 20 minutes faster and has the funnier ending.

## 2. What the AI versions got right

- **Pace:** 36 shots in 63 s (a new picture every 1.75 s), cut on words. That is the same rhythm as the original.
- **Character design:** both kept the Ricks skeleton (white disc head, stick legs, tube body, a role hat). The owner wears a beret or brown hair; the rival a top hat and moustache. Characters are recognisable across shots.
- **Concrete pictures for physics** (both found good visual metaphors):
  - **Hairpin speed:** Opus made a big **brass speed gauge** in the foreground. Fable **painted the tight bend red** and shot it from above.
  - **Squeeze:** Fable keeps **the whole loop in frame** while it goes tall and skinny.
  - **Physics summary:** Fable shows the whole teardrop loop, **green where gentle, red where tight**, with a cart crawling over the top. This is a diagram built into the set, very clear.
  - **Crushed test dummy:** Opus's is the best of the three AI options (a spring for a head, the owner's face right behind it).
  - **Ending joke:** Opus lands it (the rival in a crushed cart, head squashed flat).
- **Hook:** Opus puts sparks on the first word; Fable shows the face, then the bent loop.
- **Brightness:** Fable is as bright as the original (mean brightness 119 vs 104, saturation 23 vs 27).

## 3. Where they fall short of the original

| Area | Original (RicksClips) | Opus 5.5 | Fable 5.2 |
| --- | --- | --- | --- |
| **World** | Real-scale fairground: steel lattice towers, a 30 m loop, grass, roads, a Ferris wheel, a 1950s car, hills in haze | Small wooden-deck set at dusk; most shots are the same deck and track | More places (park road, deck, night loop) but low-poly: flat-colour grass and roads, lollipop trees |
| **Light** | Natural sun with a blue sky, or a moonlit night with coloured fairy lights on the loop | **Brown and orange haze on every shot**, dark (brightness **82**, saturation **14**) | Clean warm day and blue night (brightness 119, saturation 23) |
| **Materials** | Photo-textured steel, wood, grass; clouds | Muddy, blurred textures; plastic-looking track | Flat toon fills, few textures |
| **Shot sizes** | Many wides and real camera travel: POV ride, fly-overs. About 65 % of frames are the environment or the coaster | About 70 % medium shots of a character at centre frame on the deck; close-ups against plain sky | More close-ups and inserts, some good wides; still mostly static framings |
| **Transitions** | Camera moves and dissolves (1 hard cut in 70 s) | Hard cuts (≈ 24 per minute) | Hard cuts (≈ 27 per minute) |
| **Captions** | Small, white, lower case, 1 word, at 70 % height | Huge ALL CAPS, 2 words (≈ 2 × the original's size) | Same as Opus |
| **Story clarity** | Clear, because the loop is always shown at real scale | The loop is often in the dark; the physics is hard to see | Clearest of the AI versions, but the crushed dummy is hard to read and one shot hides the rival behind a fence |
| **Matching words** | Pictures follow the words exactly | Out of sync until the pauses were re-inserted (trimmed audio) | In sync |

In short:
- The AI versions match the **edit rhythm** and the **character style**, and they invent good **visual metaphors**.
- They lose on **world-building** (scale, sky, real materials, varied places), **light** (Opus's haze), **camera travel**, and **caption restraint**.
- The original's advantage is mostly **environment and camera**, not characters.

## 4. What this means for Hidden Hands

The environment pass took the longest in both runs (21–45 min) and still produced the weakest results. That matches our own Episode 1 problem.

---

## Rules to build by (numbered)

1. **Drive every animation hit from word timestamps** (a word-timing object built from whisper word times), never from hard-coded seconds. Re-timing the voice must not break the picture.
2. **Never trim, clean or re-time the delivered voice.** Check the final export: audio duration equals input duration ±0.05 s, and LUFS differs from the input by no more than 0.5 dB.
3. **Pipeline order:**
   1. shot plan (1 shot per 1.5–2 s, each with a word, an object and a shot size);
   2. build;
   3. camera pass;
   4. environment pass;
   5. post (grade, bloom, depth of field);
   6. shading pass;
   7. a frame-review loop.
4. **Budget the most time for the environment pass:** it is the biggest quality gap. Target about 40 % of build time.
5. **Frame review:** render one still per shot. Reject it if:
   - brightness is under 80;
   - saturation is under 18;
   - a close-up has a flat empty background (more than 50 % of the frame one flat colour);
   - the subject the narration names isn't visible.
6. **No global haze or colour wash.** Haze only on far layers. If the frame's mean hue sits in brown or orange for more than 3 shots in a row, change the lighting state.
7. **Turn physics and mechanisms into diagrams inside the set:** a colour-coded object (green = safe, red = danger), always shown whole in frame.
8. **Show the main structure at real scale in at least 1 wide per 10 s** (the loop, the bank building, the trading floor) so the story has a place.
9. **Replace at least 50 % of hard cuts within a location with camera travel** (0.3–0.7 s fly-through moves).
10. **Keep caption cues small and secondary** (in the .srt only, never burned in). No ALL CAPS.
11. **Use bought or generated images only where code can't make the asset** (≤ 10 per Short, as both runs did). Everything else is procedural, so it stays consistent.
12. **Save the funniest literal gag for the last line** (Opus's squashed-hat ending was its best moment). A joke on the final word beats a summary.
