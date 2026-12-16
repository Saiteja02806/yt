---
name: viral-3d-realism
description: Compare 3D explainer footage to an intended reference and correct cartoonish geometry, flat surfaces, missing contact, camera drift and premature reveals. Use for realism reviews and before final renders on the separate reference-led 3D channel. Preserve deliberate cartoon styles elsewhere.
---

# Reference-based 3D realism review

Start with the user’s reference and requested excerpt. Distinguish a realistic visual hierarchy from photorealism. Keep the named channel and preserve its baseline. A camera reference does not imply a particular character generator, language or engine.

## Before authoring

- Inspect the real frames and audio. Identify the opening silhouette, vanishing point, direction of travel, surface or landmark kept through the reveal, moving part, and end state at the requested time. Write down when each change happens. A five-second excerpt can end mid-demonstration. Preserve that ending when matching the excerpt.
- Make a table of reference, current output, difference, planned fix and observable acceptance. Compare equal timestamps and then equivalent actions when timing differs. Use [the annotated street example](references/street.md) for a worked comparison.
- At thumbnail size compare the hero’s width, visible sides, headroom, foreground and background scale. Correct lens, camera path and model proportions before altering color. An oversized toy silhouette remains recognizable under realistic lighting.
- Inspect asset previews. Choose a detailed licensed base with separable working parts. Use the supplied assets when suitable. Reject capsule cars, solid dark window stickers, repeating unbroken facades, puffball trees and heavy ink contours when the reference shows natural scale and material response. If the best available asset compromises the result, name the gap before accepting a weaker approach.

## Look and movement pass

1. Put the subject on the ground. Check contact shadows, suspension, wheel radius and distance traveled. Verify light direction on every object. Include foreground and distant scale cues. Leave a clear approach to the focal point.
2. Separate paint, rubber, glass, rough masonry, worn markings, soil and cut metal by reflected environment, surface response and scale. Inspect close and far. Use world-space or physically scaled UVs, multi-scale variation and local roughness. Check under motion for shimmer, visible seams and uniform repeated bands.
3. Keep sections dimensional. Model a front edge, side thickness, recess, dark rear wall, actual connections, fasteners and an identifiable moving part. Retain the outer wall around internal flow. Flow should travel, change speed or texture, and stay inside the housing. Distinguish an illustrative shader from simulation.
4. Animate the reveal with a cause. Synchronize effects with first visible contact, travel and settling. Keep text clear of the proof. Preserve explicit silence. Check first, fastest and last camera poses under final lighting.

## Vehicle close-up check

When a car dominates the opening, inspect a native-resolution crop alongside the reference before approving the wide view. Inspect the moving front quarter, the most side-on frame and the straight approach. Track five features independently.

- Fit grille, lamps and bumper to a single measured body profile. Check for protruding lamp blocks, parallel lines without a recessed surround, or a detached plate.
- Preserve the tire aspect ratio when scaling the body. Apply body changes independently. Check contact at the tread, arch clearance, visible rim depth, hub detailing and rolling distance in world units. Compare visible rim motion against travel rather than counting spokes at a single frame.
- Match glass curvature across welded normals and inspect reflections for seams. Retain edges at the pillars. Align wipers and mirrors with actual contact points. Check for stock geometry left underneath replacements.
- Inspect decals and trim at all angles. Verify a continuous pattern across doors and avoid floating overlays or flicker.
- Compare silhouette, hood light, shadow contact and proportions before judging extra details. For this channel a stylized sedan can be intentional. Report the remaining gap if the model still reads as low-poly.

## Regression review

- Probe all timestamps. Check projected extents and near-plane clearance, plus line of sight to the subject through intervening objects. Screen coordinates alone cannot catch a vehicle blocking the camera. Fail on missing materials, shader compilation errors and page exceptions even if the renderer exits normally.
- For authorized rendering, review the moving preview, not only a still. Look for sliding textures, disappearing connections, transient obstructions and duplicate surfaces. Compare at phone size and inspect critical crops at full size. Render only the revised scope.
- For encoded clips run `python scripts/compare.py reference.mp4 baseline.mp4 revision.mp4 --times 0.33 1.65 3.2 4.84 --out review.jpg`. Requires Python, FFmpeg and ffprobe. Use a fresh path and times shared by all inputs. Rows follow input order, columns follow seconds. Omit the baseline if absent. Inspect audio separately.
- Review decoded frames, timing, sound and delivery checks. Report remaining visible differences and separate technical success from visual acceptance. A viewer’s assessment remains open until received.
