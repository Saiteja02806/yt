# Rotating palace cast direction

Use the Pre-Panic Lab designs on the right half of the [royal cast sheet](royal-cast-comparison.png) as the working look. The [mirror-room comparison](mirror-room-comparison.png) shows how the pair reads in the palace lighting.

- **King** — Broad shoulders, swept-back dark hair, a square black moustache, and an aubergine coat with a copper sash and pearl necklace. Keep his head bare during the mirror reveal so the crown on the minister reads immediately.
- **Minister** — A leaner silhouette, silver goatee, ivory cap, and a long teal coat. The decoy crown replaces the cap for the mirror reveal. Use the same scalloped silhouette and square red stone from the cast sheet for every crown appearance.
- **Acting** — Preserve the articulated hands and shaped sleeves. In the reveal, the minister shifts his weight back and reaches to steady the crown. The king stays composed and looks at the minister as he opens his palm.
- **Palace** — Carry through the honey sandstone, teal doors, and warm brass from the [set board](palace-set-board.png). Keep the rice visible across the floor seam. In the cutaway, keep the outer wall and locked door stationary as the inner chamber turns. Use the open mirror to reveal the passage behind the minister.

## Three.js assets

- [Royal cast and crown](../../../hidden-hands-video/src/palace/royal-cast.mjs) exports `createRoyalActor` and `createRoyalCrown`. The actor factory supports `king` and `minister` with neutral and reveal poses. The reveal minister carries the crown on a named head attachment.
- [Palace sets](../../../hidden-hands-video/src/palace/palace-sets.mjs) exports `createPalaceSet` for `entry`, `vault`, `cutaway`, `mirror`, and the populated `reveal`. The vault and cutaway accept a rotation in radians. The turntable group owns the curved room segments, pedestal, and attached wheel bogies. The outer door and rail belong to the fixed group.
- [Capture script](capture_palace.py) opens the [review page](../../../hidden-hands-video/src/palace/preview.html) on a local HTTP server, confirms the RTX in WebGL, and writes the [turnarounds](palace-3d-cast.jpg), [set sheet](palace-3d-sets.jpg), [crown](palace-3d-crown.jpg), and [portrait reveal](palace-3d-reveal.jpg).

## Motion preview

The 11.6-second [v7 preview](palace-motion-preview-v7.mp4) keeps the lock and turntable staging. The minister's fingers seat at about 8.53 seconds. The king looks from the crown to the minister's reflected eyes, and the minister swallows at about 9.64 seconds while holding the crown. The [v6 and v7 comparison](palace-motion-v6-vs-v7.mp4) aligns both versions. The previews are silent. The [revised Telugu narration](palace-script-te-v2.txt) is for the complete short and includes the decoy reveal. The [previous narration draft](palace-script-te.txt) is also available.

- [Motion source](../../../hidden-hands-video/src/palace/palace-preview-motion.mjs) controls the cut timing, wheel roll, resting feet, mirrored passage, eye lines, and crown contact.
- [Palace materials](../../../hidden-hands-video/src/palace/palace-materials.mjs) supplies the sandstone, painted wood, brass, and fabric maps used by the set and costumes.
- [Frame probe](../../../hidden-hands-video/src/palace/probe-palace-motion.mjs) checks the portrait timeline with the production camera, including the reflected gaze positions, throat lift and expression release, and fingertip contact. [RTX render script](render_palace_motion.py) streams frames to NVENC and exports the [v7 motion review sheet](palace-motion-review-v7.jpg).
