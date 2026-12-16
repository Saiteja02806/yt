---
name: panic-lab-camera
description: PANIC LAB ONLY. Camera movement and momentum, so the camera drives the story forward and makes the viewer feel each beat. Covers what every move means (push-in, pull-back, crane, low or high angle, tracking beside or ahead, orbit, locked-off, shake, slow motion, follow-the-object), choosing a move per beat, speed and easing, carrying momentum across cuts (direction, match action, cut on the word), 9:16 framing, legal camera positions, and the code patterns in ShortPL.tsx. Measured from the Zombie Outbreak and Ricks references and from Short 1. Use when writing a shot plan, setting cameras, and reviewing a cut. Not for Hidden Hands.
---

# Panic Lab: camera and momentum

**User rule (15 Nov 2026):** camera movement "really drives the story forward and makes the viewer visually feel something." A shot that only holds the frame is a missed chance; a move that means nothing is noise.

Related: `panic-lab-storyboard` (what each line shows), `panic-lab-shot-check` (legal positions, framing checks), `panic-lab-character-emotion` (what the moment feels like).

## 1. What the references do (measured 15 Nov 2026)
| | Cuts | Median shot | How the camera moves |
|---|---|---|---|
| Zombie Outbreak (long-form, 2D) | 77-167 per episode | 3.6-5.4 s | Near-still pictures with a **slow push-in or drift** on almost every shot. Fast moves are rare, so they hit hard. A peephole POV and straight-down city shots for scale. |
| Ricks Shorts (3D) | 0-14 in about 60 s | long takes | The camera **flies continuously** between subjects (low and wide, with motion blur); it never shows an empty wall on the way. The momentum comes from movement, not cuts. |
| Our Short 1 | 26 shots in 64 s | about 2.5 s | Mixed: pushes, tracking and a crane, but several locked-off shots where the beat needed motion (§6). |

**Takeaway for Shorts:** keep the camera moving (a slow push is the default), cut every 2-3 s or fly between subjects, and save the stillest frame for the one moment that must feel frozen.

## 2. What each move makes the viewer feel
| Move | Feels like | Use it for | Short 1 example |
|---|---|---|---|
| **Slow push-in** (toward the subject, 5-15% closer per shot) | tension rising, "this matters", realisation | a threat, a thought, a key prop, a face as fear builds | the zombie's face on "they hear everything" |
| **Fast push-in / snap zoom** (0.3-0.5 s) | shock, a sudden realisation | the turn of the story | (missing) "Then the ringing stops" should snap in on the phone |
| **Pull-back / reveal** | isolation, scale, "it's worse than you thought", or relief and release | the size of the danger; the last shot | the last shot pulls back from her face |
| **Crane up / rise** | scale, overview, escape | the crowd moving, the whole street | zombies leaving the yard |
| **Crane down / descend** | arriving into danger, "you are here" | the opener, from the neighbourhood down to the house | shot 1 |
| **Low angle** | threat, power (of what is looked at) | zombies, the throw seen from below | the throw from the yard |
| **High angle** | vulnerability, being watched | the hero alone in the yard | the silence shot, from high behind her |
| **Tracking beside** (parallel) | being with her, held breath | sneaking | the sneak along the path |
| **Tracking ahead** (backward, facing her) | pursuit, urgency; the threat grows behind her | the chase | the run to the door |
| **Following an object** | anticipation, "where will it land?" | a thrown, falling or rolling prop | the phone's arc (cut as it arrives) |
| **Orbit / arc around** | dread, decision, time stretching | a character deciding; a frozen moment | (could be used on "So how do you get it?") |
| **Locked-off** (no move) | frozen, stopped time, silence | ONE moment per Short at most | "Silence." |
| **Shake** (0.2-0.4 s, decaying) | impact | a slam, a fall, a hit | the door slam, the thuds |
| **Handheld drift** (small, constant) | nervousness, a POV | POV through a window, peeking | (could be added to the window POV) |
| **Slow motion** (the world clock at 0.3-0.5×) | the key action, the point of no return | one action per Short | the throw (the arc lasts 2.2 s) |

## 3. Choose the move from the beat
For each line in the shot plan:
1. **What does the viewer feel here?** (from the emotion timeline)
2. **Pick the move from §2** that creates that feeling.
3. **Direction:** move **toward** the thing that matters at that moment (the threat, the prop, the face); move **away** to reveal or release.
4. **Speed matches the beat:** dread is slow (5-10% closer per second); panic is fast (tracking at the running speed, cuts every 1 s); relief slows down again.
5. **Escalate:** each move in a sequence is a little faster, closer or lower than the last as tension rises. The calmest move comes right before the biggest scare (contrast).

## 4. Momentum across cuts (how a sequence feels like one motion)
- **Keep screen direction.** If she runs right-to-left in one shot, she runs right-to-left in the next. Keep the zombies coming from the same side. Don't cross the line of action without a neutral shot.
- **Match action:** cut in the middle of a movement (the throw, the dive, the slam) and continue it in the next shot.
- **Carry the move:** if shot A pushes in, shot B can keep pushing (momentum) or pull back (release). Never follow a fast move with a cut to a dead-still frame unless it's the planned stop.
- **Cut on the word** that changes the picture (±3 frames). The new shot's move starts on the cut, not after a pause.
- **Arrive, then cut:** follow an object until it reaches its target, then cut on the arrival. Never keep filming empty sky after the subject has gone (it happened: 0.7 s of empty sky after the throw).
- **One stop:** the single locked-off frame (the silence) works because everything around it moves.

## 5. Framing in 9:16
- The subject's eyes sit on the upper third; the face never goes under the captions (top of the captions at y = 1320 of 1920).
- Leave room in the direction of movement or of the look (lead room).
- Use depth: the subject in the foreground, the threat in the background (the silence shot: her near and low, the crowd far away by the hedge).
- Vertical subjects suit 9:16: a standing figure, a falling or thrown object, a crane move.

## 6. Short 1 audit (what to improve next time)
| Shot | Now | Better |
|---|---|---|
| 6 "One sound, and they all come." (bird) | locked | a fast push toward the bird as it flaps, then a whip to the heads snapping |
| 12 "The yard is empty." | locked wide | a slow push down the empty path toward the gate (inviting her out) |
| 13 the door opens | locked | a slow push in on the door crack |
| 15 "Then the ringing stops." | locked close | a **snap push-in** on the dark screen (the shock) |
| 18 "Every zombie turns around." | locked | a slow push over their shoulders toward her |
| 19 "And they run." | locked | a fast backward track ahead of the running zombies |
| 21-22 inside the door | locked | a small drift, plus the shake on each thud |
| Window POV (shot 2) | a slow slide | add a handheld drift (she is peeking) |

## 7. Legal positions and code
- Cameras live in `SHOTS` in `ShortPL.tsx`: `[start, (t, world) => ({pos, look, fov})]`.
- `K(a, b, t, t0, t1)` = an eased move from `a` to `b` over the shot.
- Tracking cameras read `world.hero.pos` every frame.
- Shake is added in `ShortPL` (`shake` from the slam and thuds).
- **Never** let a moving camera enter a wall, roof, hair or tree. Clamp tracking cameras to the open side of the set, or cut before the subject reaches a wall. Check the first, middle and last frame of every moving shot (`panic-lab-shot-check` pass A).
- **Easing:** every move eases in and out (smoothstep). Linear moves only for the snap push-in and for a chase where the speed is constant.
- The field of view tells the story too: 26-34° for close and tense (compression), 46-56° for wide and exposed. Don't zoom without a reason.
