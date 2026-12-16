---
name: hidden-hands-motion
description: How Hidden Hands characters move - which hand to use (full glove vs ball hand), how tools are gripped, action cycles (dig, shovel, carry, climb, wave, point, react, walk), timing to the narration, and how to review motion. Use before animating any character action or prop in code, and when reviewing a rendered shot where someone does something. User rule (14 Nov 2026) - movement is critical.
---

# Hidden Hands motion

Works with: `hidden-hands-character-emotion` (faces and body acting per beat), `hidden-hands-character-design` (the acting kit is planned there), `hidden-hands-shot-check`. Map: `.claude/skills/README.md`.

The user's rule: **movement is really important.** A great set is ruined by a stiff or wrong action. Example from the Brazil test: the digger raised an open glove while the pickaxe floated beside it, and the arm and tool did not move together.

References:
- `knowledge/visuals/characters.md` §5 (hands) and §"actions";
- `knowledge/visuals/img/celyxi-hands.png`, `ricks-characters.png`, `ricks-flythrough-transitions.png`.


## Held props: grip sockets (user rule, 17 Nov 2026, after props passed through hands three times)
- Hold every prop with Toon4 `gripR` / `gripL` (`front` | `out` | `up` | `down` | `center`). The prop's origin is its grip point, placed on the hand's surface, and the prop follows the drawn, animated hand.
- Offset the prop by its own half-size beyond the grip point: a glass by its radius; a note or card by half its width, held by its edge; a bag hanging by its full height.
- A prop that a hand works on (a notepad being written on, a case being opened) is held or placed so the hands touch its surface, never pass through it.
- Before any full render: run the `video-logic-check` 3D audit (audit.py). Zero overlaps is the gate.

## 1. Which hand
| Situation | Hand | Kit setting |
|---|---|---|
| The hand *is* the message: hands up, wave, point, hush, show palms, count, present, cheer | **Full five-finger glove** (white, palm toward camera) | gesture poses `up`, `wave`, `point`, `present` (auto) |
| Arms at rest, walking, crowds, wide shots | **Ball hand** (small white ball with ink outline) or hidden in the sleeve | `down`, `hips`, `desk`, `chin`, `fold` (auto) |
| Holding or gripping a tool, bag or bucket | **Ball hand on the handle.** The tool does the acting | `hold`, or a tool pose object with `hand: 'ball'` |
| Plot point about hands (dirty money, black palms) | **Story hand:** a colour change | special case |

Never show an open glove next to a tool it should be holding.

## 2. Tools and props
- **Attach the tool to the hands.** The tool has a pivot near the body; both wrists sit on the handle (`grip points`), and the elbows bend outward between shoulder and wrist. Arm and tool then move as one.
- **The tool's head travels in one clear plane**, readable from the camera. Turn the character three-quarters to the camera so both face and swing read.
- **Heavy things look heavy:** a slower lift, the body leans back, a bob on the set-down. Bags sag, buckets swing.

## 3. The three beats of every action (Disney principles, simplified)
1. **Wind-up** (anticipation): move the opposite way first, slower (about 40% of the cycle). Pickaxe goes up and back; the body leans back.
2. **Action:** fast (10–15% of the cycle), with the body leaning into it.
3. **Follow-through and settle:** overshoot, a small recoil, then a hold (10–15%), then recover. Something reacts at the contact: dirt flies, a puff of dust, the camera shakes slightly, a sound effect.

Timing at 30 fps:
- a pickaxe cycle is 36–45 frames;
- a shovel scoop-lift-toss is 45–60;
- a nod is 8–12;
- a surprised jump is 6 frames up and 10 down.

## 4. Action library
| Action | Hands | Motion |
|---|---|---|
| Dig with a pickaxe | 2 ball hands on the handle | Wind up over the shoulder, strike forward and down, dirt burst, recoil, recover. Body leans back, then forward 0.2 rad, with a bob at impact |
| Shovel | 2 ball hands (top and middle of the handle) | Push the blade in low, lift with the load, turn the body ~0.6 rad and toss into the bucket (a clump flies), return |
| Carry a bag or bucket | Ball hand(s) | Arm straight down from the weight, body leans away, step bob every 15 frames |
| Climb out of a hole | Ball hands on the rim, then gloves up to cheer | Push up in 2 steps, then pop out |
| Stack or grab cash | Ball hands | Reach, grab, lift to the bag, drop with a small bounce |
| Wave, cheer | Glove(s) | Wrist arc ±0.4 rad, 12–16 frames per swing |
| Point | Glove, index out | Snap to the target in 4–6 frames and hold; the head turns with it |
| Shock or surrender | 2 gloves up | Jump 6 frames up, 10 down; sweat drops appear |
| Walk | Ball hands | Arms swing opposite the legs, body bob twice per stride |
| Idle | Ball hands | Breathing scale ±1.2%, a blink every ~3.8 s, small weight shift |

## 5. Timing to the narration
- The **contact frame** (strike, grab, point) lands on the stressed word, ±3 frames, using word timestamps.
- The face changes expression on the word; the body never freezes. Background characters keep their idle loops.

## 6. Review (every action shot)
- [ ] Render the shot as a **clip**, not just a still. Watch it at full speed and at quarter speed.
- [ ] Hands follow the table in §1; no open glove beside a tool.
- [ ] The tool stays in the hands for the whole clip (check the wind-up and strike frames).
- [ ] All three beats are visible; the contact causes a reaction (particles, a bob, a sound cue in the shot plan).
- [ ] The face stays readable during the action (three-quarter view).
- [ ] Nothing pops, floats or intersects (a tool through a head, a hand through a wall).

## 7. Kit notes (code)
- `toon3d.tsx` `Arm`:
  - `pose` is a name from `ARM`, or an object `{E, W, hand}` with the elbow and wrist in body coordinates, so arms can follow a tool frame by frame;
  - `hands="auto"` picks a glove for gesture poses and a ball hand otherwise.
- `toon4.tsx` `Toon4`:
  - `tool` renders a node in body coordinates (moves with the body);
  - `lean` tilts the upper body forward or back.
- Tool cycles live with the set (`BrazilSets.tsx`: `pickaxeCycle`, `shovelCycle`). Reuse them; don't hand-place props per frame.

## 8. Mistakes from the Brazil Short v1 (14 Nov 2026), now rules
- **Never add a "bob" without the movement that causes it.** A body bouncing on a timer while the legs stand still reads as shaking. Bounce only comes from a walk cycle (`walk` prop on Toon4) or from an action's impact (`bob` returned by a tool cycle).
- **Anyone who moves from A to B walks** (`walk={f * 0.42}`): legs swing from the hip, arms swing opposite, and the body bobs twice per stride. No sliding.
- **Gestures live:** `wave` swings the forearm, while `present` and `point` sway slightly (`animPose` in toon4.tsx). A frozen gesture looks like a mannequin.
- **Review every shot as a moving clip** before the full render: a 5 fps strip of each action shot at full speed. A still frame hides shaking and sliding.
- **Cameras stay inside the set:** check that the camera position is within the room or tunnel walls (shot 24 rendered black because the camera sat inside a wall).
