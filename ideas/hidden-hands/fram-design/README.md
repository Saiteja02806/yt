# Fram design package

## Three.js bow pressure study

[Silent nine-second sample](threejs/fram-ice-pressure.mp4) · [Four frames from the exported video](threejs/phone-check.jpg) · [Editable ship, ice and animation](threejs/fram.js)

The first shot shows the three-masted Fram and the ice field. At 2.4 seconds the camera cuts close to the bow and stays fixed. Watch the dark water between the wood and the broken floe. As the gap closes, small pieces tip at the point of contact. Then the iron ring on the hull climbs above the ice. The last second holds the result.

Phone check on the exported MP4 at 360 × 640. The ring stays in place while the gap closes, then moves 43 pixels upward and one pixel to the right. The four stills above are decoded frames at 0.75, 2.54, 5.29 and 8.33 seconds. The [railroad reference](../../../knowledge/visuals/ricks-fresh/sheet_v2.jpg) was the comparison for how much screen space to give a small mechanical change. First-time viewer comprehension has yet to be tested.

The hull, rigging and deck fittings are a reconstruction of the first-expedition ship. The lift is animated to about one foot at the bow and six inches at the stern. The timing is compressed. The [expedition visual plan](../fram-ice-ship-visual-plan.md) links the account of the pressure event and the [Fram Museum](https://frammuseum.no/en/polar-history/vessels/the-polar-ship-fram/) documents the ship’s proportions.

## Revised Blender designs

[Four rendered designs](v2/fram-stills.jpg) · [Equal-size reference comparison](v2/reference-comparison.jpg)

The editable scenes are [the oilskin clue](v2/clue.blend), [the explorer and captain in the cabin](v2/cabin.blend), [the deckhands moving provisions](v2/deck.blend), and [the bow among fractured ice](v2/ice.blend). Each has a matching 720 × 1280 PNG. The bow is a section model for this camera. These are static reconstructions. The physical lift and crew movement still need a motion test.

The three illustrated sheets establish the cast silhouettes, staging, materials and key object shapes for the first Fram expedition. The SVGs are editable design sources. PNGs are review copies. Use the [character and visual plan](../fram-ice-ship-visual-plan.md) for story beats and historical references.

| Sheet | What it specifies |
| --- | --- |
| [The crew](01-cast.svg) | Nansen, Sverdrup and two representative deckhands, including costume colours, silhouette, prop grip and expression changes. |
| [Inside the ice](02-sets.svg) | Chart cabin, escape deck and pack ice at the bow, framed in 9:16. |
| [Ship and story props](03-assets.svg) | First-expedition ship profile, the hull section in two pressure states, oilskins, provisions crate, lantern and working door. The hull section illustrates direction of motion. The drawing’s displacement is schematic. |

## Production asset inventory

| Asset | Design details and required states |
| --- | --- |
| Nansen and Sverdrup | Separate cap and face shapes, UV-painted coat seams and pocket flaps, mitten and boot grips. Nansen needs chart-pointing, rail-bracing and reaction poses. Sverdrup needs directing, bracing and a pose at the rail for the ending. |
| Two featured deckhands | Tall moss hood with scarf and low burgundy ribbed cap. Hands must seat on crate edges and door hardware. Allow independent grips, stepping and bracing. Reuse base rig proportions for background crew with distinct headwear and coats. |
| Fram exterior and shared deck | Block out the first expedition’s three-masted silhouette using the museum’s 39 m length, 11 m beam and 5 m draught as proportion references. Distinguish hull shell, railings, deck boards, cabin opening, masts, spars, ropes and fittings. Parent the deck, doorway frame and lantern mount to the hull so they move together. |
| Bow close-up and section | One visible plank seam and a recognizable hardware detail. Preserve them through the lift. Derive the section from the same hull surface. Stage moving local ice independently from the level horizon and distant floes. |
| Pack ice and open water | Broad floes with pale rims and layered blue sides, pressure-ridge pieces and a dark water lead. Reuse the bow silhouette for closure, squeeze and release. Permit sideways ice movement and localized overlaps along the hull. |
| Chart cabin kit | Chart table, wood-panelled bulkhead, window frame, chart and ship drawing, and a warm practical lantern. Mark the clue’s endpoints on the chart. Treat any path between them as illustrative. |
| Escape props | Crates with slats and side grips, lashings, loose stores, working door with a pivot, hinges, handle, and separate jamb. Carry and set-down poses need stable contact with the crate. |
| Oilskin trousers | A clean two-legged silhouette, waistband, creases and ice around the hems. The name marking on the sheet is a reconstruction. Keep both legs recognizable in the wide and tight views. |
| Jeannette wreck insert | If used in the final visual sequence, use a distinct silhouette based on period imagery. A close fragment or listing silhouette can serve the flashback without a second full ship asset. |

## First visual review

The [equal-size comparison](04-reference-comparison.png) shows the doorway and crate reading together, and the green hood and burgundy knit cap remaining distinct at 279 pixels wide. The office reference still has stronger local light and contact shadows. The railroad reference fills more of its frame with the small feature that matters. The bow drawing establishes the location. The eventual lift shot needs to frame the plank seam considerably tighter. Three-dimensional lighting, contact, motion and the visibility of the one-foot lift remain open for the rendered test.

[Office reference](../../../knowledge/visuals/ricks-fresh/sheet_v3.jpg) · [Railroad reference](../../../knowledge/visuals/ricks-fresh/sheet_v2.jpg) · [Fram Museum ship history](https://frammuseum.no/en/polar-history/vessels/the-polar-ship-fram/) · [Expedition photographs](https://nettarkiv.npolar.no/www.nansenamundsen.no/en/galleries/nansen/fram-expedition/index.html)
