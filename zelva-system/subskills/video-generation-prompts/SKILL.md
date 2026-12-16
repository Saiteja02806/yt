---
name: video-generation-prompts
description: Translate narration and reference motion into image-to-video prompts. Use for Telugu voice cues, acting, camera momentum, silent studies and continuity across generated takes.
---

# Write a video prompt from the actual shot

Open the [court comparison](../../pilots/mithila-pool/prompt-review.jpg) and [camera board](../../references/archive/palace/camera-beats.jpg) for the Mithila format. For another scene, use the corresponding interval in its own reference. Read the [camera guide](../camera-movement-and-momentum/SKILL.md) and inspect the actual first image. A model receiving only the start image and text has no access to the reference timing in these notes.

## Before writing

For narrated scenes, load [Narration and edit](../narration-and-edit/SKILL.md#send-the-meaning-to-the-video-prompt) and complete the following handoff first. For silent studies skip to [Reference timing](#reference-timing).

## Translate narration into action

1. Keep the original clause and the approved take ID in the shot record. Paraphrase the whole idea in the prompt language. Resolve pronouns, negation, cause, surprise and who knows what. Identify the audience's question before the line and what the picture must answer by its end.
2. Turn each important phrase into an observable change. Specify the actor's starting gaze, what enters view, the exact clue the viewer can recognize and how long it remains readable. A narrator's whisper might motivate a still, attentive room. A character's lips stay at rest during external narration. When the brief calls for dialogue, assign the exact line to the correct speaker and use a supported voice or lip-sync workflow.
3. Use word times from the edited voice track. At normal speed, **generated cue time = timeline cue time − shot timeline start + trimmed lead-in**. At constant playback speed multiply the timeline difference by the speed factor before adding the lead-in. For ramps use the edit time map. If the cue falls outside the usable interval, change the shot boundary or divide the beat.
4. Write the prompt in sequence. Give each visible event a local time window. Include a short statement of the story meaning, the action before the cue, the evidence on the cue, the reaction or pause and the exit. For separate voiceover use the visuals to express the line, keep the narrator offscreen, disable generated speech and add the approved track in the edit. Keep captions separate when requested.
5. Reconcile conflicts before submitting. If the line needs a clue visible in water, hold the surface in frame until the clue reads. Delay the reference push or use a matching insert. When a later line names the object, decide whether the current beat may reveal its identity. Reference speed is a starting point for this decision.

### Worked Telugu example for Mithila

This is an invented insert. The source shows the court reflected at F132 and the ornament overhead by F192. Use this insert only when the script calls for it. For the source camera study, use the silent example below and preserve that order.

Illustrative offscreen line for the adaptation, with provisional timing. “రాముడు నీటిలోకి చూశాడు… అందులో బంగారు చేప ప్రతిబింబం కనిపించింది.” Rama looks into the water and sees the reflection of a golden fish. The audience must understand that the object is overhead. Prepare a pool angle or insert where the reflection can appear. The previous court image on its own shows the court reflected.

| Local time | Phrase | Visual instruction |
| --- | --- | --- |
| 0.00–1.10 s | రాముడు నీటిలోకి చూశాడు | His eyes settle on the pool. Follow the gaze down so the stone rim remains an orientation cue. |
| 1.10–1.40 s | Pause | Let the audience search the water. Leave the shape indistinct. |
| 1.40–2.20 s | అందులో బంగారు చేప | Bring the gold silhouette into focus on the naming phrase. |
| 2.20–3.00 s | ప్రతిబింబం కనిపించింది | Show the inverted chain and gentle surface distortion through the last word. |

**Provisional picture prompt**

> Rama recognizes a golden fish in the water’s reflection. Begin across the pool as his eyes drop from the far rim to the surface. His chin follows a beat later. Within the first 1.1 seconds follow his gaze down to the teal water, keeping the carved far rim at the top. Pause on the wavering dark arcade until 1.4 seconds. As the ripples settle, a gold fish silhouette becomes readable in the reflected arch. From 2.2 seconds to the end, hold the inverted chain and fish together while a fine ripple crosses their edges. The fish stays part of the reflection. Keep the court quiet and mouths relaxed. Leave the overhead view for the next shot.

For a locked recording, replace every estimated interval with the aligned values. If the next line reveals the fish, let this shot end on the indistinct shape instead. Use a separate insert when the generated move loses the pool geometry.

## Reference timing

1. Choose the first reference pose closest to the input. Mark source frame numbers and the desired last usable frame. Convert each beat to local seconds using (frame − start frame) / source fps. Preserve source time and output time separately. If the image starts halfway through an action, use a later interval or change the image.
2. Write what the viewer learns by the end. Describe the lead at the start and peak by silhouette, eyes and weight. Identify the screen area that must become visible. State which objects move with the actor and which landmark stays fixed in the room.
3. Identify the frame where the camera changes speed. Record what clears each edge, which landmark survives the approach, and where the viewer should look on the last frame. Decide whether the next shot needs a stop or continuing motion.
4. Check the image at the submitted resolution. Look for a hidden expression, missing lead room, overlapping limbs, a clue visible too early, or a prop already in the ending state. Repair the still if the prompt would need to invent missing geometry in the first instant.

## Write what changes

Give the generator one continuous view with a clear main action. Start with the action and its order. Use a few shot-local time ranges when a change of speed matters. Describe each camera move by a visible result. Keep the final sentence for identity, light and object relationships that must persist. Put provider options such as duration, aspect ratio, audio and resolution in the actual request. Keep scoring notes, reference IDs and alternate takes outside the prompt.

> [Opening pose and gaze.] [What changes first, then which body shape or object moves.] [What remains still long enough to read.] [Camera acceleration triggered by that change, with a near edge leaving and a distant landmark held.] [Final framing, screen direction and outgoing speed.] [A few identity and continuity anchors.]

### Reject contradictions before submission

| If the draft says… | Ask this before sending |
| --- | --- |
| Keep hands and props steady | Does the reference depend on a changing silhouette? Preserve the relationship between hand and object while allowing them to travel together. |
| Look up or toward the viewer | Where do the pupils actually stay? The Mithila court beat keeps the gaze low even when the framing rises. |
| Add a splash, flutter or blink | Is it the cause of the beat in the source or a requested invention? Unmotivated business can displace the main action. |
| Slow push throughout | Where does the source wait, accelerate and redirect? Name the moment and the edges that move. |
| End on a portrait | What does the next frame need? A continuing upward move needs an upward exit. |
| Match the reference exactly | Which cues can the model actually see? Name the visible changes and verify that the chosen route accepts every supplied input role. |

## Worked three-second court prompt

This is a **silent motion study**. The separate narrated reflection example above has a different ending. Choose the version that serves the spoken beat.

Use the revised [court study](../../references/archive/palace/court-comparison.jpg) for this middle beat. Its composition is closest to F132, so this example starts there and reaches F203, 5.50–8.50 s on the source clock with the end exclusive. The comparison sheet below starts earlier to include the court entrance. The prompt is a revised draft awaiting a generated take.

> One continuous painted animation. Rama kneels at the center of the watching court, eyes lowered toward the pool. From 0 to 0.9 seconds his upper silhouette opens upward as his arm and the curved bow rise together above his forehead, clearing his face. His head stays bowed, his other shoulder settles and the saffron fold follows. The four witnesses remain seated. Keep the wide view quiet so the change reads against the doorway.
>
> From 0.9 to 1.5 seconds surge forward across the pool. The rim drops below frame and the witnesses pass out at the sides. Ease close with his brows and ivory tilak low in frame and the raised silhouette across the top. Keep his gaze down through 2.0 seconds.
>
> At 2.0 seconds sweep rapidly upward past the figure. The court drops away. A streak of warm window light crosses the dark ceiling, then the edge of a gold circle slips in from the upper right around 2.38 seconds. By 2.55 seconds the suspended fish ornament reads as a whole against the ceiling. Keep advancing toward it through the final frame. Preserve the graphic shadow shapes, black waves of hair and coral wall as long as they are visible.

### If the ceiling changes into the courtyard

Split at the fastest upward passage. In the first take, end the prompt after the court drops below the frame. Prepare a ceiling anchor with matching light direction and the small gold ornament in the upper right. Use a second take with the following prompt.

> Already moving upward through a streak of warm lattice light, the view clears into deep indigo ceiling stone. The small gold fish medallion enters from upper right. Continue toward it until the entire circular rim is readable. The chain stays joined to the ceiling and the warm reflection moves across the relief.

Trim on the moving light or architectural edge. Compare the last three outgoing and first three incoming frames for direction, scale and speed. If the room changes while the camera is still readable, move the cut or regenerate the failed side. A new take that starts from rest needs its acceleration trimmed before the edit.

## Review the output

For narration, replay the edited result with the approved recording. Mark the first frame where the evidence becomes clear, compare its timeline time with the intended word, and record the difference. A positive difference means the picture is late. Check the preceding phrase for spoilers and the next cut for a clipped reaction. Repair timing with available trim handles or a new take and repeat the check on the export. Mark narration sync open whenever the recording or audible review is missing.

Play the result muted at 1×. Compare start, peak pose, fastest camera movement, destination and last usable frame side by side. Check each against the intended actor change, gaze, foreground clearance and handoff. Scrub any window where a face changes, a held object doubles or a fixed landmark bends. If the prompt requested the wrong action, rewrite that sentence first. If the start was wrong, replace the image. If the requested change was clear and the model skipped it, isolate it in a shorter take. Keep the other variables fixed when comparing retries.

Save the submitted text, exact input role, generation settings, output file, first failed time and decision. [Prior prompt and observed outcome](../../pilots/mithila-pool/prompt-review.md)
