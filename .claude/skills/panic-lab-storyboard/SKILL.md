---
name: panic-lab-storyboard
description: PANIC LAB ONLY. Turn an approved Panic Lab script into a shot plan, choosing the camera set-up for every line, where DAY cards and supplies/rule cards go, cut rhythm, camera moves, captions and sound, for long-form (16:9) and Shorts (9:16). Built from the three "Zombie Outbreak" reference episodes. Use after panic-lab-script and before building sets or rendering. Not for Hidden Hands.
---

# Panic Lab storyboard

Works with: `panic-lab-camera` (moves and momentum), `panic-lab-character-emotion`, `panic-lab-world-design` (what each set needs), `panic-lab-shot-check`. Map: `.claude/skills/README.md`.

Read first: `knowledge/panic-lab/visuals.md`.

## 1. Every line gets a picture of what it says
- The line names an object, so the shot shows that object (bathtub, freezer, plank at 45 degrees).
- The line names a number, so the shot is a ledger card or the object counted on screen (bowls on the ledge, jugs in a row).
- A mechanism line ("smoke climbs faster than anything dead") gets a **diagram shot**: a cutaway of the building, a chart, or an X-ray view. This is where 3D beats the 2D references (see `panic-lab-3d-visuals` §5).
- No empty moves: the camera always has a subject.

## 2. Shot menu (the reference grammar)
| Set-up | Use | Long-form frame | Shorts frame |
|---|---|---|---|
| **Home wide** | Status: what changed (barricade, bowls, tent) | Wide, hero small, whole room | Taller slice: hero in the lower third, window or door above |
| **Hero + prop medium** | The move | Hero 40-60% of height | Hero 50-70% of height |
| **Peephole POV** | The threat outside | Circular fisheye vignette | Same; the circle fills the width |
| **Top-down city** | Scale of the outbreak | Straight down, slow rotate | Straight down, slow push |
| **Stairwell spiral** | Height, danger, decoys lowered | From the top rail looking down | Perfect for 9:16 (vertical depth) |
| **Across the street** | Ally, messages | Through the window frame with a pot plant | Through the window, the message big |
| **Threat close-up** | Scare beat | Zombie face fills the frame | Same, 1-1.5 s |
| **Two-shot** | Silent decisions with the ally | Close, both faces | Stacked or over the shoulder |
| **Cutaway diagram** | Mechanism | Building section, pipes, smoke path | Vertical building section (ideal 9:16) |

Reuse one **home set** per episode many times; change the light (time of day) and the props to show progress.

## 3. Cards
1. **DAY N:** near-black (#1b1d22), bold white, centred, 1-1.5 s, on every time jump. Long-form only; in Shorts put "DAY 9" as a small label on the picture instead (no black cards in Shorts).
2. **Ledger card** `SUPPLIES · DAY N`: cream (#f3f1ea), icon rows (blue jugs, orange cans), the number at the right, one dry line. In 3D, make it a **physical shelf or tally** in the world (jugs on the floor that empty, a chalk tally on the wall), with the numbers as clean overlay text.
3. **Siege rule card:** `SIEGE RULE N`, an icon and one line. Shown the first time a rule appears, and again when it pays off.
4. **Mechanism card or diagram:** freezer temperature over 72 h, zombies outside the door per day, YOU · FLOOR 30 vs FIRE · FLOOR 11.
5. **Device quotes:** `ON THE RADIO` / `LIVE` with the quote; notes as a handwritten paper close-up.
- Cards hold 2-4 s, at most one every 30 s in long-form and two per Short.

## 4. Rhythm
- Long-form: median shot about 4-5 s (references 3.6-5.4 s); slow pushes and drifts; fast moves only for shocks.
- Shorts: median shot 1.5-2.5 s; a new picture on every key noun in the first 3 s (hero, threat, object, reaction).
- After a scare line, hold 0.5-1 s of silence on the image.

## 5. Captions
- **Shorts:** burned-in captions, 1-3 words, bold white with a black outline, **yellow on numbers and key objects**, in the lower third (about 68-72% of the height), changing word by word.
- **Long-form:** no burned captions; deliver an `.srt`. The cards carry the key numbers.

## 6. Sound
- Room tone always on: wind at height, distant groans, the hum of a dead city. Quiet must feel quiet.
- Small sounds are the threat: a knock, a creak, a buckle click, footsteps on a landing. Each line about a sound gets that exact sound.
- A low drone under danger units, rising toward the move; it cuts to silence on the scare.
- The radio voice gets a band-passed filter; quoted messages get a soft paper or brush sound.
- Signature: a short two-note sting when a clock or count starts (from the guide).
- Master Shorts to about -14 LUFS and long-form to -16 to -14 (the references sit at -25, which is too quiet for phones).

## 7. Output: the shot plan
For every line: time, narration, set-up (from §2), subject, camera move, card or caption, sound. Mark every prop and set it needs, so `panic-lab-3d-visuals` can build only what is on the list.

## 8. Check before building
- [ ] Every line has a picture that matches its words.
- [ ] Every mechanism line has a diagram or cutaway.
- [ ] Every ledger change is seen (card or physical count).
- [ ] The home set returns, and changes each time.
- [ ] Shorts: no black cards, captions burned in, the first 3 s have 3+ pictures.
- [ ] No empty camera moves; no gore.
