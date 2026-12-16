---
name: painted-horse-motion
description: Pose and animate walking, weight transfer, cloth and grounded limbs for the Three.js Painted Horse cast. Use with the motion stage and movement tests in the supplied pack.
---

# Animate a walk

Read ../../story.js, README.md and MotionChecks.jpg from the project root. Preserve the static actor() and everyday() entry points. The live variant omits their fixed arms, legs, shoes, expression and props. Use the shared rig instead of stacking new meshes on a still pose.

## Place and sample

Inside the module create a performer once with const update = rig(S, 2, -1, 0, .3). This places the painter with a finishing mark at X=-1 and Z=0. Call update(seconds) before each render. Each performer has a separate time origin. Use seconds from an absolute clock to allow repeatable scrubbing. The return value contains the two ankles and arm reaches. Add the performer once, outside the frame loop.

Indices 0–4 are court roles, 5–9 the same roles in everyday dress, 10–14 farmer, flower seller, potter, grandmother and boy. Inspect ?move2 from an angle and ?walk in the group. Use ?move2#manual and call window.motion.draw(1.4) in the browser console to inspect one instant.

## Set stride and weight

- Local +Z is forward. Root yaw rotates the entire path. The ending mark is fixed. At start the performer stands four stride units behind it, multiplied by root scale. Leave that path clear of the easel or steps.
- gait() takes five alternating foot swings. The opening and closing moves cover half the middle swing distance. Alter step duration for cadence, stride for distance and lift for ground clearance. Keep the planted foot's coordinates constant. Recompute the center curve when changing step count.
- Test landing, passing and toe clearance. The supporting side receives the lateral shift. The opposite arm moves forward, followed by a smaller shoulder turn. Keep the movement small for a staff or load. Let the pelvis settle before a separate gesture.
- chain() solves two fixed lengths and a bend direction. Keep knee poles forward and elbow poles down and out. The arm length budget is .631 local units. Bring targets nearer when beyond reach. Retain the reach assertion. Shorten the stride for shorter legs.
- The boy exposes both leg segments. Under long garments, retain the knee solution but show only a calf rising inside the hem. Update hem together with any costume change. The Cloth group sways and expands slightly in depth. This is a stylized clothing approximation with no fabric simulation. Watch both edges of the hem throughout the step.

## Validate

Run python motion_review.py --all on the documented review setup. It checks three lineups at 60 samples per second, verifies finite reach and local forward displacement during consecutive planted samples, and captures the individual views. Check shoes and hands in Poses.jpg and the approaching figures in MotionChecks.jpg. The test does not identify all visual intersections, floor slope or sliding from external transforms. Inspect the finished camera after changing parent motion. Run python review.py in a copy and compare the still boards before replacing an approved pack.
