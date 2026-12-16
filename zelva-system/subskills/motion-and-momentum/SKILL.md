---
name: motion-and-momentum
description: Design shot-scale motion for original illustrated narrative shorts from approved keyframes. Use for camera direction, acting, contact, staging, continuity, transitions, and frame-level review.
---

# Motion and momentum

Start with the event the audience needs to see. Define the first point of attention, the visible change, and the image that demonstrates its result. Assign one lead motion to the shot. Actor, prop, camera, and atmosphere can all move, with the other channels supporting the lead. A quiet face with a single blink can carry a spoken line when the preceding shot has already set up the action.

Use [Camera movement and momentum](../camera-movement-and-momentum/SKILL.md) for the detailed path, speed, parallax, reveal timing, and motion across cuts. Use this guide to stage the actor and prop within that path.

## What the references show

These visual observations come from whole-clip grids sampled at 1 fps and selected passages sampled at 4 fps. They describe apparent movement in the finished picture. Camera paths, generation boundaries, and compositing choices remain interpretations. Time ranges are approximate. Use the reference archive for native frame IDs and context.

| Reference and time | What changes on screen | Reusable production decision |
| --- | --- | --- |
| `arena`, 0:24–0:36 | A two-character introduction gives way to an approach toward a gate, a closer shared action, and a wide release. The gate stays recognizable across changes in angle. | Set a geographic landmark in the wide, return to it in the insert, and let the result occupy its own shot. Give each performer one distinct task. |
| `spy`, 0:00–0:07.5 | The red figure is centered at first. Around 2–3 s the frame widens and rises through the aisle. Around 6–7.5 s the figure grows rapidly in frame, before the cut to a different character. | Widen when the world supplies context. Move closer when the viewer needs a reaction. Keep the focal character identifiable at both scales. |
| `gold`, 0:12–0:17 and 0:47–0:50.5 | The figure behind the counter, the hand at the pocket, and the bottle held up become the successive focus. Later, a close-up shows material falling into a palm. | Use the physical prop as proof. Give the hand an approach, contact, and stable lift. Make the destination of moving material visible in the same frame. |
| `garage`, 0:58.9–1:04.6 | The phone becomes the focal point through a move into its display. The cool exterior at F1451 gives way to the warm recipient portrait at F1470. F1534 looks past the recipient at the phone again. Keep the photo recognizable as the viewpoint changes. | Carry a shared object, image, or silhouette across a scene transition. Insert readable screen content in post if the generator changes it. |
| `western`, 1:35–1:45 | A large foreground shape gives way to the modern mascot, stadium, and spectators. The sequence returns to the recognizable hat and face as the closing lines land. | A motif can orient viewers after a time jump. Use one decisive wide for the new location and a smaller number of legible reaction shots. |
| `palace`, 0:00–0:10.04 | A seated figure rises into a large gesture, then a foreground figure passes as the red carpet leads to the depth of the hall. The turquoise pool, the court, and a metallic circular detail become focal points in succession. | Establish the first character, let a foreground form redirect the eye, preserve a path through the layout, and land on the object that answers the shot. The final source image preserves the difference between foreground material and distant architecture. |

## Write the shot as production data

```yaml
shot: original-archive-03
duration_s: 3.2
beat: the apprentice sees the lantern light through the torn map
start: girl holds the map level with her chest, lantern already burning at screen right
change: eyes find the tear, left hand lifts the map toward the lantern, lantern glow crosses the torn edge
end: the tear is in focus with the glow behind it, the girl's silhouette stays readable
lead_motion: left hand and map
camera: restrained diagonal push, starts at chest height, stops before the reveal hold
screen_direction: map travels up and slightly right, camera stays on the same side
contact: left thumb and index stay on the same lower corner after they close
landmarks: lantern right, apprentice center, stone arch left rear
locks: braid pin on character's right, indigo sleeve, map tear on upper right, fixed lantern
environment: brief sleeve follow-through, dust only inside the lantern beam
end_hold_s: 0.55
```

Derive durations from the narration waveform and the actual action. For an initial 3-second prompt, use roughly 0–0.5 seconds for orientation, 0.5–2.3 for the change, and the remainder for the result. Change the split when a handoff or reaction demands more time. Generate handles at both ends when the service and edit allow. Keep a restrained camera within a detail shot when a gesture itself supplies the motion.

## Block and generate

1. Set the horizon, travel axis, landmark placement, subject scale, and foreground occluder. At least one stationary cue should make a planned camera move distinguishable from a character sliding. A dolly changes the relative projection of near and far elements. A crop zoom keeps the vanishing and parallax relationships approximately fixed.
2. Define hand and foot beats. For a carry, a closed hand and prop maintain the same relative position. For a walk or weight shift, load the planted foot before moving the torso past it. Keep the secondary actor reacting after the trigger. Give loose cloth and hair a brief follow-through after the larger body motion. Specify who initiates and who watches.
3. Use a literal start frame where opening composition is critical. Use a literal end frame for a visible resulting state if the provider supports that role. Add a midpoint only if the route can actually consume it, or split the shot at a motivated cut. A gaze shift, hand change, and major camera move are separate risks. Split an unstable long take into wide, detail, and reaction coverage.
4. Describe the order of events and the relative movement in plain language. Example prompt. “The apprentice looks down at the torn map, then gently raises it with her left hand until lantern light passes through the tear. Her right hand stays on the table. The camera slowly moves diagonally forward, then settles. Hold the result. Keep the doorway, lantern, braid pin, hand orientation, and torn corner in place.” A broad instruction such as “cinematic dynamic motion” gives the model no action test.
5. Inspect where the generation provider actually routed the input images. Match approved plate, opening pose, and resulting pose against decoded frames. Keep a logged request with camera intent, reference roles, settings, revision, and exit frame. When generation fails twice in the same way, simplify the action, change the framing, or composite the exact detail. Repeat a shot render selectively when the rest already passes.

## Editorial motion

- Cut on a change of information, motivated direction, or sound. A picture beat can occur inside a continuous shot. `spy` holds approximately the same aisle view from 2.6–5.9 seconds with several caption beats before closing in. Use holds and shot changes where each helps the viewer read.
- Preserve left/right travel through consecutive views. Use a visible turn, head-on bridge, or stable location landmark to re-establish direction when crossing the axis. Test at phone size with the sound off.
- Use foreground occlusion for a motivated transition where it passes cleanly. Keep the outgoing and incoming shapes moving in the same direction. Control soft focus, color shifts, and visual continuity in the edit when a generated bridge introduces drift.
- Let the proof linger after contact or a reveal. Small clean moves often work better than adding speed to every layer. Distinguish source time, generated clip time, and timeline time in the shot sheet.

## Verification

Review beginning, first motion, fastest frame, contact, release, and end within each generated shot. Watch both sides of every cut at normal speed and step across failed moments at native fps. Validate body and limb count, gaze target, hair silhouette, costume and jewellery, hand-to-prop grip, ground contact, screen direction, camera clearance, palette, and final story information. For uncertain contact, look at consecutive frames before marking it passed. Compare original and revised candidates at the same beat. If the end frame is convincing but the middle shows stretching, clipping, or an unmotivated direction change, replace or shorten that shot. Record the exact faulty timestamp and the chosen correction for the next use.
