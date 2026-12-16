---
name: zelva-keyframes
description: Design and verify first, middle, and ending images for continuous illustrated shots, and choose which images a video generator should receive.
---

# Keyframes and continuity

Plan the beginning, action peak, and end for every shot. Keep design review images distinct from the inputs a particular video model supports. An end image can communicate intent and provide a strong QA target even when the generation uses only a start frame.

Choose the camera path with [Camera movement and momentum](../camera-movement-and-momentum/SKILL.md) before composing the first still. Use it to reserve room for the subject, any near edge entering the frame, and the background area the move will expose.

## What the local material shows

- *California’s First Millionaire* opens with a side-on merchant raising his arm beside the repeated vertical handles. By 0:01 the coat, hat, and face read front-on. Around 0:02 his coat is smaller in the frame and the handles describe the setting. Near 1:40 the closing pan close-up restores the face and green coat from the hook. This is a visual callback across shots, separate from sharing a frame across a cut.
- *Chinese Spy* changes scale from a centered character and guards at 0:00 to a high, much wider aisle at 0:03. The columns, floor streaks, guards, and red-yellow outfit provide alignment. The final portrait near 1:44 uses a different space and returns to the same hair and garment identity.
- *Lions* starts with claws on the upper wall edge at 0:00 and the body pitched forward by about 0:01. The pale dorsal pattern makes the new angle readable. The closing near-ground image resolves on both animals through F2754. Its last decoded frame, index 2755, is black. Keep the last picture-bearing frame distinct from any intentional tail or fade. *Dexter* opens near a blue garage threshold and closes behind vertical bars. *Why Millions Cheer A Real Killer* begins on a dark figure group silhouetted against an orange exterior, then ends in a blue stadium with a mascot as a visual coda.
- The `notmad42` palace demo starts on the seated crowned figure and red dais. He leans by F10, stands by F20 (0.83 s), then raises his palm by F32 (1.33 s). Use separate pose anchors. The camera next shows the woman from behind at 0:03, then the pool and its figures at 0:04 to 0:06, and closes on a gold ornament at about 0:10. Treat the final macro as a distinct visual destination. The supplied JPG closely resembles the opening view, and similarity alone leaves its role in the creator’s toolchain unknown.

## Frame packet

| Record | Include |
| --- | --- |
| Start image | Exact 9:16 crop, approved identity references, precise pose and gaze, physical contact state, screen position, camera height and orientation, visible set landmarks and key light direction. |
| Midpoint guide | The most failure-prone state. Examples include fingers reaching the latch, a cloth crossing the central silhouette, or a near pillar passing the lens. Draw an arrow or stick figure on a separate guide if helpful. |
| End image | Intended final pose, gaze, prop ownership and location, scale and framing, and whether the image holds, cuts, or carries forward. Derive the frame from the same scene plate and cast revision. |
| Timing | Narration word time for the visible change, generated clip duration, action envelope, hold length, screen direction, and next shot’s opening state. |
| Provider payload receipt | Provider and model revision, exact asset hashes, each asset’s semantic role (start, end, character, motion), seed if supported, and any resize or crop. Record the opening image the provider actually consumed. |

Make the start by compositing an approved character with the approved location, through targeted still-image editing or controlled placement in a depth proxy. Generate or edit the end from that same setup. Reposition or rotate the cast as a deliberate scene change. Keep lens class, set landmarks, wardrobe, contact prop, light direction, and palette coherent. Bake a new camera view from geometry or establish a second aligned background plate if parallax or a new visible wall is crucial. Use independently generated compositions when the edit intentionally changes location or framing with a hard cut.

## Choose a generation route

1. **Start frame only.** Default to when the shot needs fluid acting or travel and the end can be found by trimming. Define the end verbally, then compare the actual cut frame to the internally approved end image. The supplied PDF reports that its author had better results with one start image on the service they tested. It reports morphing in an earlier paired-still experiment (PDF pp. 2–3). Treat this as one workflow result.
2. **Explicit first and last frames.** Try when the ending has exact narrative geometry and the provider supports both input roles together. Keep linked anchors visually close and reserve the biggest change for one action. Generate a cheap proof and inspect native first and last frames as well as the movement in between. If framing or bodies morph, reduce the difference or split into setup and insert. Verify what other features the pairing mode supports before adding references.
3. **Multiple distinct shots.** Use an intentional edit when framing changes abruptly, when a body reverses its direction, or when a different angle is needed to show the result. Rebuild each start from the same identity and location cards. Match local action direction, hand and prop positions, and believable time order. Carry the approved end frame directly only when both segments are the same continuous shot and the image has passed continuity QA.

## Original 4-second test

The canal archivist stands beside a stone pier looking into the middle distance. A foreground pillar travels screen-right across the left edge while the camera trucks left to uncover a bronze flood gauge behind her. She glances toward the gauge before turning her chin. At the end, her right hand rests on the wooden frame beneath the gauge. Use the approved coat, clasp, pouch, and clipped bob in every keyframe. Preserve the gauge, pier, window light, and floor joints. For a first trial, use one start image and a separate original motion-only test plate. If the right-hand contact matters for the next cut, trim at first clean contact or make a dedicated insert with a paired-frame proof.

## Acceptance checks

Inspect frame 0, actual last included frame, action peak, and several frames on either side of a cut. Confirm aperture and gaze, hairstyle and outfit features, prop ownership, contact, screen direction, set landmarks, foreground motion, and caption-safe framing.

### Mandatory Pre-Video Still-Cleanliness & Trajectory Gate (16 Dec 2026)

Before ANY approved still is ever used as a video Start/End anchor:
1. **Zero stray artifacts:** Check water surfaces, backgrounds, and hands at 100% zoom for stray lines, floating pebbles, or overlapping bow/prop tips (a stray pebble/line in water in `K3` caused the video model to animate a phantom hanging weight!). Fix the still via `image-generator` first.
2. **Exact projectile / motion vector alignment:** For flying-object shots (`Start → Macro Impact`), verify the projectile tip in the Start Frame points **directly along the straight line toward the exact target point** in the End Frame (e.g., arrow tip aimed dead-center at the golden fish's eye, not below the wheel).
3. **Gravity-locked hair & cloth:** When orbiting 180° around a character with a long braid or scarf, anchor the braid vertically along the back in both Start and End frames so the video model does not whip the braid horizontally into mid-air.

Score exact prompts and providers against that same list. Compare high-resolution output with its approved low-resolution take because regenerating at a different resolution can change the action. Keep the held ending and its timestamp available for the next shot’s continuity packet.
