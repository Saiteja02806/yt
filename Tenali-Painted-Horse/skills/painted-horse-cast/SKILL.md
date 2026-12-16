---
name: painted-horse-cast
description: Recreate or extend the five painted wooden court characters in the Tenali Painted Horse Three.js pack. Use for portraits, costume changes, prop poses and story staging in this channel.
---

# Recreate the cast

Locate the pack root two levels above this file. If installed separately, locate the supplied folder containing story.js and Characters.jpg. Read those two files together. Use 0.jpg through 4.jpg for close checks and cast.jpg for relative height. Keep the original scene module and local Three.js r170 import together. Work in a copy for variants.

## Assemble a portrait

1. In render(), use the portrait branch. The call actor(S,0,0,0,.24) places Tenali on the floor. Arguments are parent, role index, horizontal offset, depth, yaw in radians and optional mood. The head faces +Z before yaw. The root sits at the soles. Preserve the existing camera at [0,1.62,5.02] looking at [0,1.355,0] with 34 degree vertical field of view. Change the URL to ?0 and reload.
2. Keep the role table synchronized with the arrays at the top of actor(). Width is the local torso radius. Scale multiplies the whole figure. The palette reads as hand-painted wood under warm light. Distinguish each role in silhouette before adding jewelry.

| Index | Role | Width / scale | Essential recognition cues |
|---|---|---|---|
| 0 | Tenali | .310 / .98 | Bare topknot, uneven brows, crooked smile, saffron, teal diagonal sash, cream pleats and open palm |
| 1 | King | .406 / 1.06 | Broad cheeks, curled moustache, pearl crown rim, gold shoulder caps, ruby coat and teal pendant |
| 2 | Painter | .330 / 1 | Tilted orange wrap with hanging knot, curls, blue floral tunic and brush |
| 3 | Minister | .360 / .97 | Tall sage wrap, narrow eyes, tapered white beard, plum robe and staff |
| 4 | Poet | .315 / .91 | Shorter silhouette, feather, dark teal, saffron sash and tied manuscript |

3. Build from the ground up. Keep separate shoes, trouser legs, lathed lower garment, torso, belt and neck. Match the shoulder slope from y=1.35 to 1.421. For a fuller belly, gradually move the lower front vertices toward +Z, taper back into the belt and refit sash and necklace. Check a side render for sharp changes. Keep the lathe seam behind the performer. Use print() for small repeating motifs and shade() for floor contact.
4. Pose the arm using A, E and H for shoulder, elbow and wrist. Use limb() with numeric D.length(). Parent a held prop and its gripping fingers to the hand when changing poses. The painter's brush runs along hand-local X at y=.068 and z=.05. Curve the knuckles across it and oppose the thumb. The poet's scroll and minister's staff are currently body-local static props. Refit or reparent these before moving their wrists.
5. Keep eyes and brow arcs in the Head group. Use rest for the wager, anger for the king seeing the tail, laugh for the final reversal. Preserve eyelid highlights in open eyes. Inspect the brow line under the crown and each turban. These are discrete poses with no interpolated motion.

## Everyday clothes and villagers

Open Everyday.jpg and VillagerPortraits.jpg. Use ?daily and ?villagers to compare true relative heights. Portraits deliberately frame the boy more tightly.

Call everyday(S,0,0,0,.24) for Tenali at home. Its arguments are parent, wardrobe index, X, Z and yaw. Keep the first five indices aligned with the court roles. Indices 5 to 9 are farmer, flower seller, potter, grandmother and boy. The locals rows contain name, face ID, torso width, body scale, shirt, trim, lower garment and skin colors. Use face() for consistent features across costumes. The last parameter selects everyday hair and removes ceremonial jewelry.

Keep the sandals on the floor and stop front pleats above the hem stripes. The drape helper projects the front of the cloth over the torso. Refit its height profile after any chest change. Inspect the king and both women first. For carrying poses, check the flower basket or clay pot base against the upturned palm from the front and side. These are static, body-local props. Reparent them to a hand anchor before animating.

To stage a mixed scene, use actor(S,1,-.9,0,.38) for the crowned king and everyday(S,5,.9,0,-.38) for the farmer inside a new room branch. Keep the original story branches and portraits available.

## Check the result

Inspect ?cast, each portrait and ?challenge. Then inspect ?courtiers, ?arrival, ?covered, ?reveal and ?reward. At full size check both arm segments, thumb contact, grounded footwear, sash intersections and the painter's brush tip. At phone size hide labels and identify each role by outline and dominant cloth color. Restore a clean outline if any two become interchangeable. Compare against the saved boards before replacing them. Follow the pack README for capture instructions.
