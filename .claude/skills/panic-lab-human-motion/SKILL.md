---
name: panic-lab-human-motion
description: PANIC LAB ONLY. How to make the human cast MOVE in Three.js (ModernPerson rig) - walk, panic run, sneak, point, hold a phone or torch, grab a bag, hug and tremble, hands to cheeks, hands up, wave, head turns, lean, crouch, breathing and auto-blink - with the exact props, the pose list, and the check that every pose works before a shot uses it. Use when animating any Panic Lab person, writing a shot plan's actions, or reviewing a render where someone moves. Pairs with panic-lab-character-emotion (faces) and panic-lab-character-design (looks). Not for Hidden Hands.
---

# Panic Lab: human motion (ModernPerson rig, 5 Dec 2026)

**User rule:** movement is critical; nobody stands frozen (memory: Movement and hands, Panic Lab human style).
Code: `hidden-hands-video/src/panic_modern_test/ModernPerson.tsx`. Proof clip and sheets: `ideas/panic-lab/cast-v4/` (`motion.mp4`, `motion_75.jpg`); composition `PanicModernMotion` in `src/panic_modern_test_index.tsx`.

## 1. The props of `<ModernPerson>`
| Prop | What it does | Typical values |
|---|---|---|
| `role` | which person (everyday, dealer, executive, engineer, inspector, woman) | |
| `face` | expression name (see panic-lab-character-emotion §7) | changes on story beats |
| `t` | time in seconds (`frame / fps`); drives breathing, nod, blink, shiver | always pass it |
| `walk` | walk phase in radians; 0 or constant = standing | walk `t*7`, sneak `t*4.5`, run `t*11` |
| `stride` | step length multiplier | sneak 0.6, walk 1, run 1.6 |
| `lean` | forward lean in degrees | walk 0-5, sneak 16, run 12, grab 8 |
| `crouch` | hips lowered (m) | sneak 0.07 |
| `headYaw / headPitch / headRoll` | head turn in degrees | look around `sin(t*1.6)*35`, read phone pitch 10 |
| `shiver` | 0-1 tremble (fear, fever, cold) | terrified 1 |
| `armL / armR` | pose name, or `[from, to, k]` to blend, or `{at:[x,y,z], hint}` | see §2 |
| `propL / propR` | phone, flashlight, keys, bag | |
| `blink` | auto-blink on (default true) | off only for closed-eye faces |

## 2. Arm poses (two-bone IK, fixed arm length)
rest, hip, wave, point, hold, show, reach, grab, up, hug, cheeks, run (swing comes from `walk`).
- **Blend, don't pop:** `armR: ['rest', 'point', clamp((t - 1) * 2)]` gives a 0.5 s move. Add anticipation: a small lean back before a reach.
- **Point goes OUT TO THE SIDE** at shoulder height. Aimed at the camera it foreshortens into a raised fist (happened in v4).
- **Phone:** `armR:'show', armL:'hold', propR:'phone', headPitch: 10`. **Torch:** `armR:'reach', propR:'flashlight'`. **Bag:** `armR:'grab'` or rest + `propR:'bag'` (hangs straight down).
- **Fear:** `hug` both arms + `shiver: 1` + terrified face. **Shock:** `cheeks` both arms. **Panic:** `up` both arms (shakes) or `run`.

## 3. Rules
1. Every visible person moves every frame: breathing and nod are automatic if `t` is passed; add a weight shift or head turn on long holds.
2. Body agrees with the face (no relaxed stance on a terrified face).
3. Walking people must travel: move `position` at the speed of the stride, or the feet slide. Walk in place is only for proof sheets.
4. Feet on the floor: set the floor at the person's `position.y`; check contact shadows.
5. Hands never pass through the head, torso or a prop: check hug and cheeks on every new body build (belly, lab coat, waistcoat).

## 4. Check before a shot uses a pose
1. Render `PanicModernMotion` (or a shot-specific sheet) as stills at the start, middle and end of each move on the RTX, one still at a time (parallel stills leave orphan Chrome processes and blank frames).
2. Render the clip and look at a frame strip every 0.5 s: blinks happen, legs alternate, nothing pops between frames.
3. Known weak spots (v4): the grab move is small; hands are balls with no pointing finger.
