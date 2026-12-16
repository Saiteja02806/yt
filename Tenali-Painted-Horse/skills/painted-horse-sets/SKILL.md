---
name: painted-horse-sets
description: Recreate the Tenali Painted Horse royal court, painter's studio, village illustration and hidden horse reveal in Three.js. Use for background design, visual continuity and camera blocking in this story pack.
---

# Recreate the two sets

Open ../../Scenes.jpg, ../../Paintings.jpg and ../../story.js relative to this skill. If the skill has been installed elsewhere, locate the supplied project root first. The source is the master for dimensions and materials. Reuse the local r170 module. Keep the cast skill alongside this one when placing performers.

## Room construction

Use Y up, floor y=0 and positive Z toward the audience. In the existing render() room branch call palace(S,false) for the hall or palace(S,true) for the studio. Start a fresh page for each composition so meshes and lights do not accumulate.

- Hall. Lay a terracotta floor, deep teal back wall at z=-5.51, warm screens and paired columns at x=±3.36. Keep four bays at 2.6 spacing. Add fluting, teal bands and brass studs. Frame the back with gathered crimson curtains. Keep the center aisle open. Set the throne group at z=-3.67. Layer steps, a red cushion, gold studs, teal bolsters and a radial sun crest behind it. Place lamps at x=±2.02. Keep the printed runner at y=.009 and gold inlay slightly above its surface. Check for overlapping planes after every floor change.
- Studio. The true branch calls studioSet() and adds the worktable. Start with wood planks and burnt sienna plaster. Put an illustrated vista on the left behind shutters, shelves of jars and canvas rolls on the right, a teal mat below and a tall brush pot to the side. Use artMap('vista') for the window. Keep its horizon and sun independent of the framed picture. Place painting(S,'village',.52,-.46). Check daylight, shelf edges and easel feet in workshop.jpg.
- Light. Use the shared hemisphere fill, warm key at [-4,7,4], backlight at [3,4,-4] and cool fill at [4,2,4]. Preserve the 2048 shadow map and .009 normal bias when reproducing the current scale. Change one light at a time. Inspect the king's crown, white garments and shaded face together.

## Tell the joke with the frame edge

Generate both pictures on 1080 by 810 canvases. Keep the visible panel 2.16 by 1.62 and its front clear of the border. Use the seeded grain in artMap(). Leave two villagers turned away and the cow's head beyond the right edge. Keep the tail entering from that same edge on the second canvas. The white star is a spoken detail. Never draw the horse or star inside the reveal. In covered mode the red pleated plane must obscure every black and green mark.

## Camera and continuity

Use the 34 degree camera. Read the exact view(position,target) calls in render(). Run the views in order.

| URL suffix | Purpose | Check |
|---|---|---|
| ?court | Empty hall | Clear aisle to the throne |
| ?workshop | Painter's workspace | Village painting easy to distinguish from the window |
| ?arrival | First picture | Painter on right, king on left, cow cropped by artwork |
| ?challenge | Wager | Tenali between king and painter, faces separated |
| ?courtiers | Reaction | Minister and poet laughing, include shoes and scroll |
| ?covered | Return | Cloth hides the joke |
| ?reveal | Tail | Same camera and easel as covered, king's hand clear |
| ?reward | Payoff | Visible gold pouch and coins between two faces |

For a new static composition add a named branch before the fallback in render() and call view() once. Keep all old URLs working. With new angles inspect edges of walls and the back of the easel because these are staged sets. Review ?village and ?tail at full size, then compare the staged props. Follow the README for capture. Preserve prior approved sheets until review is complete.
