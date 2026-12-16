# Ricks characters: full-resolution teardown (17 Nov 2026)
Frames: `rick (2).mp4` 14.5 s (bowler boss), 55.5 s (railroad engineer); `rick.mp4` 44 s (top-hat buyer, miner, ranger). User: "come out of this analogy completely… redesign the entire characters… learn how Ricks did it in a detailed way."

## The core finding
**Ricks characters are 2D hand-drawn figures (flat vector drawing, thick ink line, flat fills, very light shading) standing in a fully 3D, lit world.** Our Toon4 cast is 3D geometry (spheres, lathe bells) with toon shading, and no tweak to it can reach that look. That is why every Toon4 version still "looked the same".

## Anatomy (measured on the engineer, full body in frame)
| Part | Ricks | Toon4 (ours) |
|---|---|---|
| Head | flat **squircle** (rounded square), wider than tall, sometimes wider at the top; ~32% of height | 3D sphere |
| Head fill | flat white, a faint soft shade at one side | toon-shaded sphere |
| Outline | thick dark brown-black ink, ~2% of head width, slightly uneven | inverted hull, even |
| Face size | eyes ~18-22% of head width each; face fills the head | small features on a big head |
| Eyes | ring eyes with dot pupils, black ovals, closed happy arcs, half lids; often a white glint | small dots |
| Brows | thick tapered strokes, slanted for mood | uniform curved bars |
| Mouth | wide, **teeth shown** (grin, gritted), small "o", flat line | small line |
| Moustache | a drawn shape (curly handlebar with spiral ends) | short bar |
| Hair | flat brown blobs at the sides under the hat; a fringe | 3D spheres / caps |
| Hats | drawn but solid: striped cloth cap with a band, bowler with shine, top hat with a ribbon, ranger hat with a badge | 3D primitives |
| Torso | small flat garment shape (vest / jacket), ~22% of height, **every detail drawn**: suspenders, brass buckles, polka-dot neckerchief, pockets, buttons, rose, chains | 3D bell with a printed texture |
| Arms / legs | **thick black ink strokes** with round ends; legs long (~45% of height); small black hands or line ends | thin cylinders |
| Shoes | small dark shapes | ellipsoids |
| Identity | every character differs in head shape, eyes, mouth, facial hair, hair, hat AND garment | only hats differed |

## How we build it (new kit, `InkCast.tsx`)
- Each character is **drawn on a canvas** (head squircle, face, hair, hat, garment, arm and leg strokes, props) from a spec + a pose, and shown on an upright plane that turns to face the camera, in our lit 3D sets, with a soft contact shadow.
- A pose = arm angles (shoulder, elbow), leg phase (walk), lean, head tilt, facing (-1..1 shifts the face for 3/4 views), expression.
- Toon4 is not used for new casts.

## Correction (18 Nov 2026, user)
"The characters have to be 3D." The flat billboard build (InkPerson) is rejected. Keep the approved designs (face identity, hats and outfits from INK_BRIDGE) and build them as 3D models: a 3D squircle/egg head with the face drawn crisply on it, 3D hats and garments, and limbs with ink outlines, lit by the scene. Approve each character with a turnaround (front, 3/4, side) before using it in shots.
