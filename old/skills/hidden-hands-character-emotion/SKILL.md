---
name: hidden-hands-character-emotion
description: HIDDEN HANDS ONLY (money crimes, scams, hacks, business stories). Make every character SHOW what they feel and who they are (greed, confidence, deception, trust, shock, loss), and check that it reads. Covers the Toon4 face library, the emotions crime stories need (and the two-faced con artist), what each needs (brows, eyes, mouth, extras), body and hand acting, the emotion timeline per story beat, and a blind readability test. Use when designing or changing a character, writing a shot plan, animating, and reviewing any render with people in it. Built from Episode 1 (Nvidia) and the Brazil and Binance Shorts. Not for Panic Lab (use panic-lab-character-emotion).
---

# Hidden Hands: character emotion

**Why:** emotion keeps people watching (user, 15 Nov 2026). In crime stories, the viewer must read **who is lying, who is fooled and who loses** from the faces alone. The Binance review found the characters "barely act" (skill `render-tool-choice`): that's the first thing to fix.

Code: faces are drawn by `drawFace4` in `hidden-hands-video/src/three/toon4.tsx` and chosen with the `expr` prop of `Toon4`; arms and hands use `armL`/`armR` poses (`ARM` in `toon3d.tsx`); the cast is in `LOOKS4`.
Related: `hidden-hands-3d-visuals` (face proportions), `hidden-hands-motion` (hands, action cycles), `hidden-hands-shot-check`, `hidden-hands-camera`.

## 1. The face library
| expr | Reads as | Brows | Eyes | Mouth | Extras |
|---|---|---|---|---|---|
| `neutral` | deadpan, calm | flat | dots | small line | soft cheeks |
| `focused` | effort, concentration, the plan | pulled down at the centre | dots | pressed | — |
| `happy` | trust, excitement, the dream job | raised | closed arcs | wide smile | — |
| `smug` | the con artist's private win, greed | one up, one flat | half-shut lids | crooked half-smile | — |
| `worried` | doubt, rising fear | inner ends up | small dots | wavy | one sweat drop |
| `shocked` | the discovery, the alarm | high | white rings, small pupils | open "O" | two sweat drops |
| `blink` | life between expressions | — | closed lines | — | automatic about every 3.8 s on calm faces |

**Faces to add next** (the library misses these beats; draw them in `drawFace4`, then run §5):
| Needed | For | Recipe |
|---|---|---|
| `devastated` | the victim after the loss, the company that lost billions | inner brows up and high, eyes looking down (dots low), mouth turned down, one tear |
| `angry` | the boss, the investor, the betrayed | brows sharply down at the centre, small dots, a teeth-clenched rectangle mouth |
| `sly` | the con artist looking AWAY from the victim | smug lids, eyes sliding sideways, a thin smirk, one brow up |
| `stern` | police, judge, investigator | flat heavy brows, dots, a straight firm mouth |
| `greedy` | eyes on the money | wide eyes with a gold glint, a big toothy grin |

## 2. Emotions a crime story needs (and how to show them)
1. **The two-faced con.** The recruiter or fake boss shows `happy` to the victim and `sly` or `smug` the moment they turn away (or in the villain's world). **Show both faces in one sequence.** That contrast tells the story without a word.
2. **Trust before the fall.** The victim is `happy` or `focused` right up to the turn. A calm face just before the shock makes the shock land.
3. **The turning point gets the biggest face.** `shocked` in a close-up on the stressed word, with a camera punch-in and a sound hit (`hidden-hands-camera`). The Binance review: the turning point was undersold. Never again.
4. **Loss lingers.** After the money is gone, hold a `devastated` or `worried` face for 1.5-2 s. Don't cut away on the same word.
5. **Greed is visible.** A `smug` or `greedy` face with eyes on the money, coins or screen.
6. **Authority is calm.** Police and judges are `stern`. Calm power reads stronger than shouting.

## 3. What makes a face read (rules)
- **Brows carry the most:** inner ends up = worry, loss; inner ends down = anger, focus; one brow up = scheming.
- **Eyes:** rings with small pupils = shock; half lids = smug or sly; closed arcs = joy; sliding pupils = hiding something.
- **Mouth and brows must agree:** focused brows plus a smile read as smug; happy eyes plus a frown read as sarcasm. Check every new pairing.
- **Extras:** sweat (stress), a tear (loss), a gold glint (greed): one or two, never a pile.
- **Facial hair and props define the character, not the emotion:** the fake boss's moustache and shades stay, so his emotion has to show in brows and mouth. Make shades smaller, or tilt them down, when his face must read.
- **Mouths move only on quoted lines** (`hidden-hands-3d-visuals`).
- **Size:** in a Short close-up the head is 35% or more of the frame width; long-form medium 12% or more. Check at 270 px wide for Shorts, 480 px for long-form.

## 4. Body and hand acting
| Feeling | Body | Hands (`hidden-hands-motion`) |
|---|---|---|
| Confidence, the con | upright, a slight lean back, `hips` arm | open `present` glove when selling the lie |
| Greed | leaning toward the money | ball hands gripping the coin or bag |
| Trust | a small nod, leaning in to the screen | `desk` hands on the laptop |
| Doubt | head tilt, weight shift | `chin` hand |
| Shock | a jump back, arms `up`, sweat | open gloves up |
| Loss | slumped (`lean` forward, head down), slower idle | ball hands at rest |
| Anger | leaning in, `point` at the person | `point` glove |
| Authority | still, `fold`ed arms | fist (`fold`) |
| Villain world | hunched toward glowing screens, the face lit from below | `desk` hands typing |

**Every action verb gets a pose landing within ±3 frames of the word. A hand holds what it uses.** (The pickaxe that floated beside an open glove: never again.)

## 5. Emotion timeline and readability check
1. **Write the timeline next to the shot plan:** time, line, who is on screen, what each feels, expr, body. Example beats for a scam story:
   - Hook: the victim `happy`, a strange detail.
   - The offer: the recruiter `happy` to camera, then `sly` turned away.
   - The test: the victim `focused`.
   - The hidden side: the hacker `smug` in the cold blue room.
   - The turn: the victim `shocked` (close-up, punch-in, sound hit).
   - The loss: `devastated`, held.
   - The aftermath: authorities `stern`.
2. **A face change at least every 2 s** in Shorts (`render-tool-choice`: "an expression change at least every 2 s") and every 3-5 s in long-form, landing on the word.
3. **Blind test** (`hidden-hands-shot-check` pass B):
   - Render a still at each beat, tile them at phone size, and write the emotion you read before checking the plan. Any mismatch fails.
   - Also fail: a face cut off or covered (shades, hair, a laptop lid, a hand), a face under 12% of the frame in a medium shot, or a face in shadow (no shadow across a face; `hidden-hands-3d-visuals`).
4. **Fix and re-check only the failing stills, then render.**

## 6. Mistakes already made (never repeat)
- Five mild faces for a whole episode (Brazil v5); the cast barely acted (Binance).
- A same-looking cast, small in frame (four near-identical green men in Brazil).
- The turning point not given a close-up, a reaction cut or a sound hit (Binance).
- A tool held next to an open glove instead of gripped (the Brazil pickaxe).
- A villain world so dark (brightness 74) that faces couldn't read (Binance). Add a coloured key light on faces.
