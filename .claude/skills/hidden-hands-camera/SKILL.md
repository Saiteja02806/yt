---
name: hidden-hands-camera
description: HIDDEN HANDS ONLY. Camera movement and momentum for money-crime stories, long-form (16:9) and Shorts (9:16). What each move makes the viewer feel, which move fits each crime-story beat (the offer, the con, the hidden side, the heist, the turning point, the money leaving, the arrest), keeping every held shot moving, flying through a location instead of cutting, cutting on the stressed word, the no-stop-then-whip spline rule, the two-worlds camera language (victim vs villain), framing, and the code patterns (ShortEngine runs). Built from the long-form references, the Ricks Shorts and the Brazil and Binance Shorts. Use when writing a shot plan, setting cameras and reviewing a cut. Not for Panic Lab (use panic-lab-camera).
---

# Hidden Hands: camera and momentum

**Why:** camera movement drives the story forward and makes the viewer feel each beat (user, 15 Nov 2026).
Related: `hidden-hands-storyboard` (the camera rules there stay in force; this skill expands them), `hidden-hands-shot-check`, `hidden-hands-character-emotion`, `hidden-hands-3d-visuals`.

## 1. Base rules (already measured; keep them)
- **Every held shot moves:** a push-in of 5-15% per 3 s, a truck or an orbit; a punch-in on emphatic lines. No static hold over 4 s.
- **Inside one location, fly between subjects** (0.3-0.7 s, eased) instead of cutting. Cut, or use a soft wipe, for a change of place or time.
- **Cut on the stressed word** (±0.1 s), driven by word timings, never hard-coded seconds.
- **No stop-then-whip:** consecutive shots in one set are one run with one time-based Hermite spline; the speed never drops to zero at a word cut. An angle change over 22°, a large move or a big zoom change becomes a clean cut.
- **No empty moves:** every move starts and ends on a subject; never travel through bare walls, ground or sky.
- **Ricks Shorts style:** the camera flies continuously, low and wide, with motion blur, always with a subject; 0-14 cuts a minute.

## 2. What each move makes the viewer feel
| Move | Feels like | Hidden Hands use |
|---|---|---|
| Slow push-in | "this matters", suspicion growing | the offer, the file, the villain's screen |
| Punch-in (0.2-0.4 s) | emphasis, shock | the turning point; a big number; "six billion dollars" |
| Pull-back reveal | "it's bigger than you thought" | from the victim's laptop out to show the hacker's room watching it; from one coin to the whole vault |
| Orbit | scheming, decision | the con artist planning; the gang around the plan |
| Low angle | power, threat | the boss, the tower, the villain |
| High angle | smallness, a victim | the victim alone at the desk at night |
| Tracking with the money | flow, loss | coins streaming out; the bag carried out of the vault |
| Crane up from a detail | scale | from the tunnel hole up to the whole street and bank |
| Locked, held | weight, finality | the empty inbox; the arrest; a black line card (long-form) |
| Shake (short, decaying) | impact | the alarm, the raid, the vault door |
| Slow motion (one per video) | the point of no return | the click on `coding_test.zip` |

## 3. The move for each crime-story beat
| Beat | Move | Why |
|---|---|---|
| Hook (the strange action) | a fast push or punch-in on the action, the hero big in frame from frame 1 | stops the scroll |
| Normal life / the target | steady, warm, slow drift | calm before the fall |
| The offer / the con | a slow push on the con artist's friendly face, then a **whip or cut to their sly face turned away** | shows the lie |
| The hidden side (villain world) | a slow creeping push, low angle, cold light; the camera "lurks" behind monitors | menace |
| The plan / the mechanism | a fly-through from step to step along the plan (the tunnel route, the network map) | understanding as motion |
| The heist / the action | tracking with the movement; faster cuts (every 1-1.5 s in Shorts) | momentum |
| **Turning point** | **punch-in on the face plus a reaction cut**, on the stressed word, with a sound hit | Binance undersold this: never again |
| Money leaving | tracking along the stream, then a pull-back to show the size | loss as motion |
| Consequence (loss) | a slow pull-back from the slumped victim, held 1.5-2 s | emptiness |
| Law catches up | low-angle push on the officer or judge; a locked frame for the verdict | authority, finality |
| The ending line | a slow push or pull to rest on the final image, then stop | the payoff |

## 4. Two worlds, two camera languages
- **Victim world** (warm, bright, daylight): eye level, smooth slow moves, steady.
- **Villain world** (cold blue, many screens): low angles, slow creeping pushes, the camera half-hidden behind objects, and a mirror shot (their monitor shows the victim's screen).
- When cutting between the worlds, **match the move** (push in one, push in the other) so the intercut feels like one motion, and keep screen direction (the victim looks right, the hacker looks left, facing each other across the cut).

## 5. Framing
- **Long-form 16:9:** subjects on the thirds; leave room for black line cards to follow; characters 30-60% of the frame height in story shots.
- **Shorts 9:16:** the face in the upper third, never under the captions (top at y = 1320); vertical subjects (towers, stacks of coins, falling money) suit the frame.
- Depth: the subject in the foreground, the consequence in the background (the victim in front, the hacker's screens behind glass).
- **Show the whole thing that's named:** a building or shop is fully in frame when it's the subject. A tight crop on a sign reads as an error.

## 6. Code
- Shorts are built with `makeShort` in `hidden-hands-video/src/three/ShortEngine.tsx`. Each shot sets `cam` keyframes; shots that share a set (`S`) form a run (automatic fly-through); `cut: true` forces a hard cut; `keep: true` keeps props in the run.
- Verify with the per-frame motion check: "stop-then-whip at word cuts" must be 0, and "speed spikes after non-hard cuts" about 0 (Brazil: 17 → 0 and 18 → 2).
- Check the first, middle and last frame of every moving shot (`hidden-hands-shot-check` pass A); a fly-through must never pass through a wall or desk.
