---
name: zelva-action-sequence-continuity
description: Stage a 10–20 second generated action sequence across multiple shots, validate first frames and reflections, and review moving handoffs and payoff.
---

# Action sequence continuity and image validation

Use this with [camera movement](../camera-movement-and-momentum/SKILL.md), [character identity](../character-identity/SKILL.md), [keyframes](../keyframes/SKILL.md), and [review](../reference-audit-and-qa/SKILL.md). The [Mithila pool case study](../../pilots/mithila-pool/sequence-audit.md) separates what the available tools have actually demonstrated from what one sequence still needs to prove.

## Map the event

1. Identify the actor's starting intent, the first visible change, the clue, the decisive action, and the result. Give each shot one of these main jobs. Story time can be shorter than the requested model clip. Leave handles during generation, then trim to the action.
2. Draw an overhead layout with the actor, near and far water edges, the foreground object, the source of the reflection, and the main light. Mark which side of the set each camera occupies. If an insert reverses a visual relationship, cut back through a common landmark or deliberately re-establish the room.
3. Freeze the face, hair, costume, and recurring prop silhouettes. Track each prop’s on-screen state as it is introduced, picked up, held, and resolved. Reuse the same object reference for the reflection and the final close-up. A reflected object requires the correct relation to the reflecting surface and surrounding landmarks, with texture and contrast appropriate to water.
4. Let a gesture, foreground edge, or clue motivate travel. Assign each move an entry, acceleration, reveal, and settle or handoff. The foreground movement, middle-plane actor, and distant landmarks should tell a consistent spatial story.

## Accept a shot image for its intended role

| Check | Evidence required |
| --- | --- |
| Identity | Side-by-side crops show the same jaw, hairline, eye spacing, marks, fabric edges, and accessory placement. |
| Starting pose | Eyes point at the intended subject. Ground contact, load-bearing posture, and hands are visible enough for the coming motion. Start before the change the clip must show. |
| Prop | Count, attachments, and silhouette are readable at both native size and the chosen generator resolution. Inspect the prop and nearby fingers at 100%. |
| Depth and camera room | Three clear planes. Record what enters or leaves frame at the most exposed moment, with room for the actor’s changing silhouette and the clue. |
| Reflection | Check the direct object against its reflection using unique shape, center, color cues, and the fixed pool edge. View it first at 9:16 phone scale to confirm it reads as a reflection. |
| Continuity and handoff | Confirm visible room landmarks, side of key light, eye direction, hand and prop state, and the point where the next shot picks up the action. |

Mark each image **accepted for its named use**, **revise**, or **unverified**. A visually appealing start image can still fail as a reference for an interaction, another angle, or the final shot. Keep approved identity and set images separate from provider-designated first and last frames.

## Accept the moving take

Watch the returned clip at 1×, first muted. Inspect the actual first frame, the largest pose or camera change, the first clear clue frame, and the last frame used. At the edit, scrub both sides at native frame rate. Confirm the generated motion actually consumes the selected anchor, the same prop travels through the action, and the result remains on screen long enough to recognize it. Check continuous identity and geometry independently from image quality. Repeat with the final narration and effects when available.

If a take fails, isolate the most important action and test it in one short clip before generating the whole sequence. Fix a faulty frame before changing the model; fix a bad camera path or moving interaction before polishing color or texture. Log exact clip times and the next acceptance check.
