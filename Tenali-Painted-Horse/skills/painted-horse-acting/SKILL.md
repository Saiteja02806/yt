---
name: painted-horse-acting
description: Direct gestures, grip, gaze, blinks, brows and expression timing on the Three.js Painted Horse motion rigs. Use for performance edits and close-up review.
---

# Stage a reaction

Open ../../story.js and inspect faceMotion(), palm(), rig() and stage(). Use ?move0#detail for an acting close-up and ?move12#detail for a carried object. Compare with the original cast boards. Use the same role ID and face proportions for each costume.

## Time the thought

1. Mark the event that attracts attention. Set cue in seconds relative to that event. In the sample the pupils shift at 2.33, the head follows at 2.42 and curiosity rises at 2.46. The body and hand respond after the gaze. Keep the pose visible for a beat before releasing.
2. Keep the eye whites, iris and catchlight together when blinking. The brow stays outside the lid group. Use the existing short close and slower opening. Keep the pupil inside the white at both yaw extremes. Vary gaze direction by scene partner. The sample uses role parity only for demonstration.
3. Shape recognition with brow height, eyelid opening, head tilt and mouth together. The demonstration transitions through curiosity to a smile and nod. For a quieter response reduce joy and nod amplitude. Preserve the character's asymmetric resting brow. Check whether a beard or moustache conceals the mouth.
4. For dialogue, mark actual audio events before editing timing. This demo has no recording or phoneme track. Its moving mouth is expressive only. Do not present it as lip sync.

## Direct the hands

- Set the leading side for each role. Give the opposite wrist a smaller follow-through. The boy's high greeting and the elder's restrained acknowledgment should remain distinct. Set role offsets in cue. Keep the gesture arc clear of the chest, necklaces and neighbouring performers.
- The wrist is a target for the shoulder and elbow chain. palm() uses four articulated fingers, each with a second segment, and a separately moving thumb. Use open for separation and curl for closing. For a tool lock the grip around the handle. Keep the brush aligned to hand-local X and check the tip never crosses a face.
- The scroll, pot and basket sit at the Load node with local upward support. Counter-rotate the load to keep it level. The staff follows the opposite foot and must return to the ground on contact. Check grip, base and rim from a side view whenever the prop or body width changes.
- Inspect ?moveN#manual with window.motion.draw(t) around approach, contact, peak and release. Repeat in the group. Check both arms, fingertips, prop silhouette, brows and footwear. Use motion_review.py --all --preview to refresh the silent demonstration after changes. Check the encoded close-ups before delivery.
