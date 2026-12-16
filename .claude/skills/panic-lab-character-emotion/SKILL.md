---
name: panic-lab-character-emotion
description: PANIC LAB ONLY. Make every character SHOW the feeling of the moment on the face and in the body, and check that it reads. Covers the face library (hero and zombies), what each emotion needs (brows, eyes, mouth, extras), body acting (shiver, tremble, breath, lean), the emotion timeline per story beat, how often faces must change, and a readability test on rendered frames. Use when designing or changing a character, writing a shot plan, animating a shot, and when reviewing any render where a character is on screen. Built from the zombie medicine Short (15 Nov 2026). Not for Hidden Hands.
---

# Panic Lab: character emotion

**User rule (15 Nov 2026):** "Emotion is what really makes the user view it for a long time." Every character on screen must show what it feels, at every story beat, and it must read on a phone in under a second.

Code: faces are drawn in `hidden-hands-video/src/three/PanicCast.tsx` (`drawFacePL`), and chosen per frame by the `expr` prop of `PanicToon`. Body acting is added in the Short (e.g. `ShortPL.tsx` adds shiver, tremble and breath to position and `headTurn`).

## 1. The face library (what exists now)
| expr | Reads as | Brows | Eyes | Mouth | Extras |
|---|---|---|---|---|---|
| `neutral` | calm | flat, slight arch | dots with a highlight | small smile line | soft cheeks |
| `worried` | uneasy | inner ends **up** | dots | wavy, turned down | one sweat drop |
| `scared` | alarmed | inner ends up | **white rings, small pupils** | small "o" | sweat drop |
| `terrified` | frozen in fear | steep, inner ends high | **big** rings, **tiny** pupils | trembling zig-zag | two sweat drops, no blush |
| `panic` | running for her life | up, steep | rings, pupils | **big open** shouting mouth | sweat flying |
| `fever` | sick | inner ends up | **half-shut** (lid line over the lower half of the dot) | wobbly zig-zag | **red** cheeks, sweat |
| `idea` | "I've got it!" | **high** arches | **big** shiny dots, double highlight | small open "o" | — |
| `hopeful` | it might work | inner ends slightly up | dots | small smile | — |
| `determined` | going to do it | inner ends **down**, thick | slightly smaller dots | **firm flat** line (no smile: a smile reads smug) | — |
| `relieved` | safe | flat | **closed arcs** | wide smile | cheeks |
| `zombie_shut` | menacing, idle | heavy, angled down from outside | small staring eyes in dark sockets | crooked closed line | scar |
| `zombie_hungry` | attacking | heavy | staring | **open** with teeth | scar |
| `zombie_listen` | heard something | raised | **both pupils up and to one side** | small "o" | scar |

Add a new expression whenever a beat has a feeling none of these covers. Draw it in `drawFacePL` and test it with the readability check (§5).

## 2. What makes an emotion read (rules learned the hard way)
1. **Brows carry the most.** Inner ends up = fear, worry, sadness. Inner ends down = anger, determination. Flat = calm. Always change the brows between emotions, not only the mouth.
2. **Eyes change size and shape, not just position.** Fear = white rings with small pupils (bigger ring = more fear). Sick or tired = half-shut lids. Joy or relief = closed arcs. Idea = bigger dots with an extra highlight.
3. **The mouth must match the brows.** Determined brows plus a smile read as **smug** (it happened: test 1 "determined" face). Half-shut eyes plus angled brows read as **bored or annoyed**, not sick (it happened: test 1 "fever" face).
4. **Extras amplify:** sweat drops (fear, effort), strong red cheeks (fever), flying sweat (panic). One or two, never a pile.
5. **Size for the phone:** eyes at least 7% of head width and mouth at least 20%. Features sit in the middle 60% of the face (the projection stretches near the edges). Check at 270 px wide (§5).
6. **No prop may cover the face or read as something else.** A thermometer in the mouth read as a **cigarette** (rejected); an arm pose ("hush") pushed a stick arm **through the face** (fixed).
7. **Zombies need menace, not surprise.** A round "O" mouth with ring eyes reads as **surprised and cute** (test 1). Use heavy angled brows, dark sockets, small staring pupils and teeth.

## 3. Body acting (the face is not enough)
| Feeling | Body | How (PanicToon props / Short code) |
|---|---|---|
| Sick, fever | small fast shiver, head tilted, blanket held | position sine at about 38 rad/s × 0.025, head roll sine × 0.04 |
| Fear, frozen | tremble, arms hugged in, one foot shifts | position sine at about 52 rad/s × 0.02, `armL/R: 'hug'` |
| Thinking | eyes and head turn to the object | `headTurn` yaw toward it, lean 0.05-0.1 |
| Idea, determination | straighten up, arm moves with purpose | lean back to 0; anticipation before the action |
| Sneaking | crouched, slow steps | `lean` 0.25-0.35, walk phase slow (about 4.5 rad/s) |
| Panic run | leaning forward, fast stride | `lean` 0.2+, walk phase about 10 rad/s, `expr: 'panic'` |
| Relief after danger | heavy breathing, sliding down, eyes closed | `headTurn` pitch and `lean` sine at about 5.5 rad/s × 0.03-0.05, position y lowers |
| Zombie idle | constant slow sway, head loll | built into PanicToon (`t`) |
| Zombie hears something | **every head snaps** to the sound, staggered 0.04-0.15 s | rotation lerp over about 0.25 s, `zombie_listen` |
| Zombie chase | arms reaching, faster walk, hungry face | `armL/R: 'reach'`, walk about 9 rad/s, `zombie_hungry` |

Movement rules from `hidden-hands-motion` still apply: anticipation, action and follow-through; the hand grips what it holds; nothing stands perfectly still except on purpose (the one silence moment).

## 4. The emotion timeline (write it before animating)
Next to the shot plan, write one row per story beat: **time, line, what the hero feels, expr, body**. Example from Short 1:

| Time | Line | Feels | expr | Body |
|---|---|---|---|---|
| 0-4.3 | "...You have a high fever." | sick | fever | shiver |
| 4.3 | "And your medicine is outside." | worried | worried | shiver |
| 19.9 | "So how do you get it?" | an idea forms | idea | head turns to the phone |
| 22.6 | "You set a timer..." | resolve | determined | purposeful arm |
| 34.6 | "The yard is empty." | hope | hopeful | — |
| 41.4 | "You grab the bag." | a small win | hopeful | — |
| 43.3 | "Then the ringing stops." | alarm | scared | freeze |
| 44.9 | "Silence." | frozen fear | terrified | tremble |
| 52 | "You run too." | panic | panic | sprint, lean |
| 59 | "Hands hit the other side." | fear | terrified | tremble, breath |
| 62.9 | "You made it. Just." | relief | relieved | slide down, breath |

**Rules:**
- **A face change at least every 3-5 s** while a character is on screen in a close or medium shot.
- **The change lands on the word** that causes it (±3 frames).
- **Contrast makes the peak:** put calm or hopeful just before the scare (hopeful → scared at "the ringing stops").
- **The last face is the payoff** (relieved, or a new fear for a cliffhanger), and gets a close-up.

## 5. The readability check (run on every render with a character in it)
1. Render the emotion beats as stills (the `ShortPLCheck` composition takes a list of times; add the beat times there).
2. Tile them at **270 px wide** (phone size) with no captions.
3. **Blind test:** for each frame, write the emotion you read *before* looking at the intended one. If they don't match, the face fails.
4. Check each frame for:
   - [ ] The face is visible: not cut off by the frame, hair, a door edge or a prop. At least the eyes and the mouth are in shot.
   - [ ] The face is large enough. In a close-up the head is 35% or more of the frame width; in a medium shot, 12% or more.
   - [ ] The brows, eyes and mouth agree (§2.3).
   - [ ] No prop reads as something else (a cigarette, a button, googly eyes).
   - [ ] The body agrees with the face (no relaxed stance on a terrified face).
   - [ ] Zombies read as threatening, not cute or surprised.
5. Fix, re-render only the failing stills, and repeat until every frame passes. Then render the video.

## 6. Mistakes already made (never repeat)
- A "determined" face with a smile (read as smug).
- A "fever" face with angry brows (read as bored).
- A thermometer in the mouth (read as a cigarette).
- Ball hands on the plaid blanket (read as buttons, then googly eyes).
- Surprised "O"-mouth zombies (read as cute).
- The last shot cut off the relieved face and showed the torso instead.
- The ponytail filled the frame in a POV over her shoulder.
- A "hush" arm pose pushed the stick arm through her face.
- Tiny open mouths on panic and shock (v4 first pass): unreadable on a phone.
- A hard-edged pale wash on terrified: read as a glass dome on the head.
- A point aimed straight at the camera: foreshortened into a raised fist. Point out to the side.

## 7. Modern cast v4 face library (5 Dec 2026)
`ModernHead.tsx` `EXPRESSIONS` (18): calm, blink, friendly, hopeful, smug, serious, worried, scared, terrified, panic, shock, determined, angry, idea, relieved, laugh, tired, fever. Pass `face="<name>"`; `ModernPerson` adds auto-blink (`<name>:blink`) every ~3.4 s with a per-person offset, so never animate blinks by hand.
- Eye modes: open, wide, shock, ring, tiny, lid, half, angry, closed, happy, sparkle. Extras: sweat 1/2, flying sweat, cheeks, idea star, pale.
- **Strong mouths must be big:** panic shout, shock "O", angry grit, laugh are drawn about 1.5x the calm mouth and grow DOWNWARD from their top edge, so they never hit a moustache. At first they were 1/8 of face width and unreadable at phone size (fixed 5 Dec 2026).
- **Pale (terrified):** a soft radial cool fade plus 4 blue dread lines on the forehead. A hard-edged pale ellipse read as a ghost dome (fixed).
- Check every new person with `PanicModernExpr-<role>` (6x3 sheet) at phone size before using them in a shot.
