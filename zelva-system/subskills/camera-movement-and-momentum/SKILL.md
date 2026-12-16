---
name: zelva-camera-movement-and-momentum
description: Plan camera-ready stills and direct momentum in generated Zelva-style illustrated stories and painterly palace videos. Use for camera paths, parallax, focus changes, reveals, transitions, motion prompts, and frame-level verification.
---

# Camera movement and momentum

Use this before composing a shot still or requesting video. Decide where the audience looks first, which new information the camera reveals, and where their eyes should land. For a standalone still, capture that beat in a single composition. For animation, specify the camera's starting position, travel, and exit speed before generating the starting image.

## Look up the move

For the palace MP4, use the [native beat table](../palace-sequence-direction/SKILL.md) and [camera board](../../references/archive/palace/camera-beats.jpg). The three ranges below are broad navigation aids. The source alternates a fast pass, quieter group acting, rapid tightening and a second acceleration. Median inter-frame optical flow in the [archive](../../references/archive/palace/frames.csv) drops from 1.85 analysis pixels over F69–84 to 0.12 over F118–153, then rises to 2.13 over F154–167. These values describe total image movement at the archive's analysis scale. Compare the rhythm visually using stationary room landmarks before judging camera travel.

Use the [observations](../../references/observations.md), [frame bookmarks](../../references/bookmarks.csv), and [native archive](../../references/archive/index.md). Choose the reference interval that has the right visual job. Translate it into an original composition with our characters, room geometry, and props.

| Reference | What changes in the picture | Application |
| --- | --- | --- |
| `palace` frames 00000–00055 | Throne, cool stone and warm light establish depth. The rising figure takes more of the portrait frame. | Keep a face, a stage landmark, and a clear gesture path during a push. Use the change in scale to emphasize the action. |
| `palace` frames 00056–00118 | A closer figure crosses the view. The carpet leads toward the pool, which advances into the foreground. | Start with a near edge that has room to clear. Keep a receding line or landmark in view so the viewer understands the new angle. |
| `palace` frames 00119–00240 | The court reads across the pool, then framing closes in and rises toward a circular detail that fills the ending. | Give the wide time to register. Let a rise reveal the object in the architecture, then reserve the close detail for the payoff. Use an editorial insert if the path cannot stay coherent in generation. |
| `spy` around 2.6–7.5 s | A wider aisle gives context and tighter framing returns attention to the main character. | Increase scale when the story moves from geography to reaction. Keep costume color, eyeline, and a spatial landmark recognizable across the change. |
| `gold` around 47–50.5 s | The prop and the receiving hand become the frame's information. | Settle the camera or cut to an insert so the audience sees contact. Resume movement once the proof reads. |

The references show changes in projection and framing. Record the intended move in our plan. Treat the creator's camera rig, edit seams, and provider settings as unknown unless independently documented.

## Select the move by its job

| Move | Signal to specify | Preserve |
| --- | --- | --- |
| Truck or lateral track | Camera travels left or right along the set. Near shapes cross the screen faster than far shapes. | Direction of travel, room layout, subject size unless a combined move is intentional |
| Dolly or push | Camera travels forward. A foreground edge separates from a distant edge as the subject grows. | One focal target, safe head and hand space, existing scale relationships in the room |
| Pan or tilt | Camera turns from one target to another around a fixed position. | Clear starting and ending targets and an understandable direction |
| Rise or drop | Camera changes height. A handrail, doorway, or table edge gives way to a newly visible surface. | Vertical geometry and a clear difference between camera height and subject height |
| Arc | Camera moves around a stable subject to show a previously hidden side or relationship. | Axis, left/right layout, newly visible surfaces, and character facing |
| Whip or foreground wipe | Exit quickly in a specified direction, then continue that movement or disclose a clear new geography. | Matching screen direction, comparable edge speeds, and a readable landing |
| Hold | Camera lands and the actor, light, or object supplies the remaining motion. | Readability of the clue, expression, or result through the voiced beat |

A digital crop changes size without producing meaningful parallax. It is fine for a detail accent when depth is unnecessary. Start with one principal camera move. Split the shot if adding a second move makes the subject impossible to track or leaves the generator guessing which surface comes next.

## When generating images

1. Choose the first, most exposed midpoint, and desired last composition. Check that the same landmarks still work at all three positions. Use a wider original clean plate or aligned layers when the planned move reveals material outside the initial 9:16 crop.
2. In the start image, name the camera position, camera side, horizon, readable subject, lead room, near occluder, and known destination. Frame the full hand or prop trajectory where the audience needs to see contact. For a static poster, compose for the intended result and omit motion instructions to the image model.
3. Derive later stills from the approved set and characters. Keep floor edges, architecture, light direction, accessory side, heights, and prop placements consistent. If a new angle exposes a wall or the back of a garment, use an approved alternate view. Keep the initial shot image sharp. Create speed and blur in the video or edit when the beat needs them.

**Original still prompt**

> 9:16 start still from chest height inside the canal archive. An archivist stands just right of center, face and both hands readable. The blue-painted near post occupies the leftmost part of the frame. The rim of a brass gauge is partly hidden behind it. Keep clear space around the archivist's reaching side. Window light enters from upper right. A stone arch in the far plane establishes the same room as the approved location plate. Use the approved face, bob, coat clasp and gauge. Still image with crisp edges and stable architectural lines.

## When generating video

Write the path as **entry → travel → reveal → exit**. Set motion timing from the chosen narration or edit cue, using shot-local seconds. If a clip starts at full speed because it continues a previous move, supply the incoming direction and match outgoing and incoming motion as seen on screen. When a revelation needs a hold, brake into the shot's result and let it be seen. When the next shot is a directional transition, preserve movement into the cut and settle on the incoming beat.

```yaml
shot: canal-reveal-04
use: starting still and 4.2 s video draft
reference_study: palace frames 56-118
camera: chest-height truck left with a fixed lens
entry: 0.0-0.4 s, start nearly still and build speed
travel: 0.4-2.5 s, the near post slides right faster than the arch
reveal: 2.1 s, the post clears the gauge face on the spoken noun
exit: 2.5-3.4 s, ease to a stop with gauge and eyes readable
result_hold: 3.4-4.2 s, gaze settles on the gauge
protected: character remains clear, same arch and lighting, no early full reveal
next_edit: cut after the result has read
```

**Original video prompt**

> Use the approved portrait still for the opening on the selected frame-anchored route. The camera moves left at chest height. Speed builds gently, then the near blue post slides right faster than the far stone arch. As the post clears, the brass gauge becomes fully visible and the archivist's eyes find it. Ease the camera to a stop and hold with the gauge and her face clear. Keep the same room, floor, window light, coat clasp and gauge. One continuous take with a fixed lens.

Check the [model and input-role guide](../../references/model-and-trend.md) before attaching a start still, end still, or motion proxy. Keep an approved opening frame in a dedicated start role where available. If the reference route has no exact opening anchor, test its first frame and reject identity or layout drift. Use an original motion proxy with neutral graphics, stable landmarks, and no competing character or text. An internally approved midpoint can remain a review reference when the provider lacks that input.

## Review the momentum

1. At native playback speed, identify the first movement, the highest speed, the moment the clue clears, and the final readable frame. Then review the same beat muted and against its intended spoken line. Watch both sides of any cut.
2. Track one near and one far static landmark in decoded frames. For a horizontal move, record signed `x / frame_width` at the start, midpoint, reveal, and end. Use the difference per elapsed second to compare speeds. A translated camera should produce a depth-dependent difference in the planned direction. If everything scales together, check for a crop. If the landmarks change shape or position relative to the room, check for scene drift. Use `y / frame_height` for a rise or drop. Compare speeds at edit boundaries in the same screen coordinate system.
3. Verify that the face, hands, and prop stay visible at the critical frame. Check for overshoot, abrupt ease resets, drift during a hold, or a bright blur band hiding the story information. Fix the first failed variable. Shorten or split the motion, recompose the still, or use a controlled layer or 3D camera when the generator cannot hold the required geometry.

Record the source frame range, approved still IDs, camera prompt, observed reveal time, and the correction or acceptance decision. For action that must happen at the same time as the move, use [Motion and momentum](../motion-and-momentum/SKILL.md) for body, hands, props, and physical continuity.
