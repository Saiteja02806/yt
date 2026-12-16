---
name: hidden-hands-storyboard
description: Turn a Hidden Hands narration script into a shot plan, deciding what picture goes with every line, where text cards on black go, how fast to cut, how the camera moves and where music and sound effects hit. Use after the script is approved and voiced, before building any set or rendering, and when reviewing an episode's picture against its words. Built from three long-form reference videos studied shot by shot (knowledge/narration/).
---

# Hidden Hands storyboard

Works with: `hidden-hands-camera` (which move each beat needs, momentum across cuts), `hidden-hands-character-emotion` (the face per beat), `hidden-hands-shot-check` (check every shot before rendering). Map: `.claude/skills/README.md`.

Purpose: every line Mike says gets the right picture at the right moment, so the episode plays like a cartoon story, not a narrated slideshow (Episode 1's main failure).

Read first: `knowledge/narration/README.md` (shared rules and numbers). For examples, open the three study files next to it; each has a line-to-picture table of 80–110 shots.

## Inputs
- The approved script and the voiced narration with **word timestamps** (from `/with-timestamps` or whisper).
- The cast list (who appears, their signature traits) and the location list.

## Output: the shot plan (one row per picture)
| # | start word (timestamp) | spoken clause | picture: who / where / action / object | picture type | shot size | camera move | on-screen text | sound hit |

The user approves this table before anything is built.

## How to choose the picture for a line (in this order)
1. **Is there a concrete noun or verb?** Show it literally: the object, or a character doing the verb with a prop. (Default; most rows.)
2. **Is it a number?** An object in the world that carries the figure: a counter landing on it, a price tag, a cheque, a calendar, a whiteboard sum. Then make it everyday once (per person, per $100).
3. **Is it an abstract idea, a law or an institution?** Stage it as a labelled object or building: an "OWED" box, a vault, a whiteboard of rules being rewritten.
4. **Is it an idiom?** Draw it literally ("left on the table": a banquet table).
5. **Is it the sharpest line of the paragraph, a punchline or a turn?** A **text card on black** (see below).
6. **Is it a reaction or a feeling?** A character's face filling at least a third of the frame, with the expression switched on the word.
7. **Is it a place or time change?** An establishing wide with an in-world location or date stamp.
8. **Is it a comparison?** Only if it passed the script rule (one sentence, mirrors the mechanism). Draw both sides literally, side by side.

Plus three standing devices:
- **A master image for the big idea,** revisited for each sub-point.
- **A stand-in prop for the main person,** shown empty when they are gone.
- **The opening image returns at the end, changed.**

## Rhythm
- **One spoken clause, one picture:** a new picture every 2–3 s on average (24–30 a minute). Nothing holds longer than 4 s unless something inside it changes every 2 s.
- **Cut on the stressed word** (±0.1 s from its timestamp). Never hard-code seconds; drive every hit from word timings so a re-voice doesn't break the picture.
- **Fastest in explanations and exchanges.** At reveals, slow down and use a black card plus a short music drop.
- **Shot sizes:** about 25% wide, 45% medium, 30% close-up or insert. Never two same-size static shots in a row.
- **A character face in at least 3 of every 4 shots.**

## Text cards on black
**Shorts: no black cards** (user rule, 14 Nov 2026). Their lines are spoken over pictures. Black cards are for long-form only.

- **Chapter titles:** shown whole, with a 0.1–0.9 s music drop under them.
- **Line cards:** about one every 20 s, the sharpest line of a paragraph (never a setup line). Typed word by word in sync with Mike, held 1–3 s, then a hard cut. Aim for 8–13% of runtime.
- **Text inside the world:** signs, tags, documents, name tags on first appearance, location and date stamps. Floating overlay text that just repeats the narration is not allowed.

## Camera
- **Every held shot moves:** a push-in of 5–15% per 3 s, a truck or an orbit, plus a punch-in on emphatic lines.
- **Inside one location,** move from subject to subject with a 0.3–0.7 s fly-through instead of cutting. Use cuts and soft wipes for place or time changes.

## Sound plan (part of the storyboard)
- **Music bed under the whole episode,** 10–12 dB below Mike, changing per chapter, dropping only at chapter titles and before the biggest reveal.
- **One sound effect per visual hit:** whoosh on moves, stamp on documents, cash register on numbers, bell, crash.
- **Master at −14 LUFS,** range about 2 LU, true peak −1 dB. Music and effects must be licensed (ask the user).
- **Sources:**
  - YouTube Audio Library (in Studio; free, no Content ID claims);
  - Epidemic Sound or Artlist (paid);
  - ElevenLabs sound effects (the user's plan).
  - Never chart music or random tracks (copyright claims cost the ad revenue).
- **Mix:**
  - The music bed is ducked under Mike with sidechain compression, about 10–12 dB under the voice, swelling slightly in pauses.
  - Cue changes on chapter titles.
  - Effects are placed from word timestamps.
  - Verify with ebur128 and silencedetect.
- **Typical hits:**
  - whoosh on wipes and fly-throughs;
  - typewriter ticks on black cards;
  - stamp on documents;
  - coin or register on numbers;
  - bell, gavel, door, phone buzz where shown;
  - a low boom on the big drop;
  - music cut just before the biggest reveal.

## Mike-only adaptation
The references use character voices for short comic exchanges. We don't. Mike tells them as reported speech while the characters act silently, mouths moving only on quoted lines. Or the line appears as a speech bubble or sign while Mike narrates.

## Review gates (run before showing anyone)
- [ ] Every row has a specific object or action, not "office" or "chart".
- [ ] Cuts per minute ≥ 24; no static hold over 4 s.
- [ ] Face visible in ≥ 75% of frames on a 2 s frame sheet.
- [ ] Black line cards: about one per 20 s; each is a punch line, typed in sync.
- [ ] Every number appears as an object, matching the script exactly.
- [ ] Music under 100% of runtime; 0 silences over 0.25 s in the mix; −14 LUFS ± 1.
- [ ] Shot audit: read the plan aloud. Does each picture show what is being said at that moment?

## Lessons from the Brazil Short (14 Nov 2026)
- **No jump cuts inside one place.** Consecutive shots in the same set are one continuous take: at each word cut the camera *travels* to the next angle (about 12 frames, eased) instead of cutting. In ShortBR this is automatic: shots that share a set are grouped. A hard cut is only for a change of place (or set `cut: true` on purpose).
- **Show the whole thing named.** A building or shop must be fully in frame when it's the subject. A tight crop on a sign that cuts off the shop reads as an error. Wide first, inserts only when the detail is the point.
- **Nothing passes through text.** Check signs for poles, columns or props crossing them.

## Root cause of the "jumps" (found 14 Nov 2026, measured)
The jumps were not the renderer. Per-frame motion analysis showed two causes:
1. **Stop-then-whip camera:** each shot eased its camera to zero speed on its last frame, then a short travel whipped to the next angle. Fix: consecutive shots in one set form a *run* with one camera path through all keyframes (time-based Hermite spline; speed never drops to zero at a word cut). A very different angle (over 22°, a large move, or a big zoom change) becomes a clean cut instead of a fast travel.
2. **Props popping:** each shot had its own props, so characters and objects appeared or vanished at word cuts inside a continuous take. Fix: the world persists. Story state carries forward (SOLD tags stay, the leader stays, the officer stays), and per-shot extras marked `keep: true` stay in the run.

**Verification gate (run on every review render):** per-frame motion; count "stop-then-whip at word cuts" (must be 0) and "speed spikes after non-hard cuts" (must be about 0). Brazil Short: 17 → 0 and 18 → 2 (the 2 were real cuts between places).

## Shorts captions and empty moves (user rules, 14 Nov 2026)
- **Shorts carry burned-in captions:** 1-3 words at a time, white with a black outline, centred in the lower-middle (about 68-70% of the height), switching on each word's timestamp. Long-form keeps the separate .srt.
- **No empty camera moves:** every move starts and ends on a subject. Cut instead of travelling through bare walls, ground or sky.
- **Every shot row names its subject and its size in frame** (at least 30% of the height).
- **Which reference teaches what** is listed in `knowledge/visuals/reference-set-2.md`. Pick the matching reference before planning a shot type.
