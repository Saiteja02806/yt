# Hidden Hands: character and set design guide

Studied 13 Nov 2026 from Celyxi (court episode) and Ricks Clips ("How One Cart Stopped an Entire Army").
Comparison image: `reference-vs-ours.png` (Celyxi court, Celyxi judge, Ricks soldier, our Jensen).

## Why their characters look cute and well made

| What they do | What we do now (Episode 1) | Rule |
| --- | --- | --- |
| Head is flat cream colour, lit almost evenly, no shine | Glossy beige head with a shiny highlight; glasses throw a dark shadow across the face | Toon shading with 2 tones at most, no specular shine; the face never gets cast shadows |
| Small features grouped in the middle of a big empty face: solid black dot eyes, short thick brows just above, tiny mouth | Big brows and big glasses spread across the whole face; eyes are small white balls lost inside the frames | Eyes = solid black ovals about 7% of head width, about 30% apart, just below the middle; brows short and thick; mouth small. Leave at least half the face empty |
| One clean thick black outline around every part (head, hat, robe, sleeves, hands) | Outline on the head only; jacket and hair have none | The same outline weight on every part of the character |
| Simple body shape (bowling pin or bean) with stick legs and white gloves | Similar body, but a glossy black blob | Keep the shape and make it matte |
| The costume tells the story: bright colours, a pattern (dots, stripes), trims (gold buckle, collar, jade pendant) | Black on black, no pattern, no trims | One strong colour per character plus a pattern and 1–2 trims. Black outfits get a lighter inner layer (Jensen: white T-shirt V, zips and stitching drawn in) and a rim light so they separate from the background |
| Faces act: one brow up, a smirk, a sweat drop, hands up | We have expressions, but the glasses hide the eyes | Eyes and brows stay readable through glasses: thin, smaller frames that sit around the eyes, not over the face |
| Character colours never match the background | Black Jensen on dark sets | The character is always the brightest, most saturated thing in the frame |

Ricks shows the other way to do it: very simple hand-drawn white-face characters (wobbly ink line) inside a realistic world. It works because the character is the simplest and brightest thing in a rich scene.

## Why their backgrounds look well made

**Celyxi (all toon):**
- The background is drawn in the same style as the characters: outlines and painted patterns (diamond carpet, painted beams, lanterns).
- Warm, saturated colours, with glowing lamps (bloom).
- A crowd of the same characters behind, softly blurred.

**Ricks (realistic world):**
- **Stone wall:** each block is a separate stone with its own slight colour change, mortar lines, worn edges and crenellations on top. A banner with an emblem breaks up the wall.
- **Grass:** thousands of long blades in many greens, dark at the root and light at the tip, catching the sun. The camera sits low, so grass fills the foreground and goes blurry close to the lens.
- **Light:** one clear sun direction, soft shadows, shading where objects meet (ambient occlusion).
- **Sky:** blue with clouds, distant mountains and haze. That gives three depth layers: foreground grass, the subject and wall, then sky and mountains.

**Ours:** a flat green gradient with circuit lines. It looks like a slide, not a place.

Rule: every shot is a place with three layers (foreground, subject, far background), one motivated light, and materials with variation (no flat single-colour surfaces).

## How we get there in code (Three.js in Remotion)

1. **Style choice:** Celyxi-style toon worlds (characters and sets both outlined and painted). It fits offices, trading floors and courtrooms. It is fully codeable and stays consistent. The Ricks style needs photo textures and a game engine for each place.
2. **Toon material:** MeshToonMaterial with a 2–3 step gradient, or an unlit base plus one soft light band. No specular. Faces don't receive shadows.
3. **Outlines on everything:** a screen-space edge pass (depth + normals) so every object, including sets, gets the same ink line. Keep the inverted-hull outline for characters.
4. **Face rig v2:** dot eyes, brow strokes, small mouth on a decal, using the proportions above. Glasses redrawn smaller.
5. **Costumes:** painted canvas textures with pattern, trims and seams. One signature colour per character.
6. **Walls:** per-brick instanced boxes with colour jitter, bevel and mortar. Or CC0 Poly Haven textures (download only with the user's OK).
7. **Grass:** an instanced mesh of 50–100k blades with root-to-tip colour and wind sway in the vertex shader. Low camera so grass fills the foreground.
8. **Light and depth:** warm key light, sky fill, ambient occlusion (N8AO), fog, depth of field, bloom on practical lamps.
9. **Crowds:** the same toon character instanced with colour and expression changes, blurred behind the subject.

## Lesson 1: how a good cartoon hand is designed (built 13 Nov 2026)

Compare: `hands-reference-old-new.png` (Celyxi | our old glove | our new hand | new poses).
All poses: `hands-new-poses.png`.

**What was wrong with the old glove:**
- A puffy ball palm with three sausage fingers and a thumb.
- A Mickey-style cuff.
- Shiny plastic, and the outline only around each blob.
- It read as a toy, not a hand.

**The five rules the reference follows:**
1. **Five digits.** Four fingers plus a thumb, like a real hand. The cartoon simplifies the shape, not the count.
2. **Real proportions.** The fingers are about as long as the palm. They're slim, with rounded tips. The middle finger is longest, the pinky shortest, and they fan out slightly.
3. **The thumb comes off the lower side of the palm** at about 45°, with a clear V between it and the index finger.
4. **One silhouette, one ink line.**
   - The hand is a flat cut-out shape with an even black outline.
   - Ink fills the small gaps between the fingers.
   - The wrist is narrow and disappears into the sleeve, with no glove cuff.
5. **A little detail, not a lot.** Two or three faint palm creases. Flat matte white, no shine. The palm turns toward the camera so the shape reads instantly.

**How ours is built now (`toon3d.tsx`, `Hand`):**
- **One 2D outline drawn in code.** Each finger is a capsule (a straight side, a round tip, a straight side), and the curves between fingers are the webbing. The outline is extruded thin, like a cookie, with a soft bevel.
- **Outline:** a fatter copy of the same capsules, flat and in black, placed just behind the hand. That gives the even line and the ink between the fingers.
- **Palm creases:** drawn on a canvas texture that maps one-to-one onto the shape.
- **Four hand shapes, picked by the arm pose automatically:** open (wave, hands up, present), relaxed (arms down, desk, chin), point, and fist (hold, fold, hips).
- **The old glove** is still available as `hands="v1"`.

## Lesson 2: how a background is built (how game and animation artists do it)

Artists build a place in layers. Each layer fixes one reason a scene looks cheap.

1. **Blockout.** Grey boxes for the main shapes, checked from the actual camera. The camera decides what gets detail; anything the camera never sees stays a box.
2. **Modular kit.** A few pieces that repeat: wall segment, corner, crenellation, pillar, door arch, floor tile. Ricks' castle is the same stone wall module repeated and rotated. One good module beats many rough ones.
3. **Materials with variation.** This is the main reason the reference walls look real:
   - Each stone gets a slightly different colour and brightness.
   - Mortar lines sit in between, and edges are worn and rounded.
   - Grime is darker near the ground and where surfaces meet; edges are lighter where light catches them.
   - Never one flat colour over a large surface.
4. **Breaking the repetition.** Banners, cracks, moss, a lantern, a poster, a stain. Every big flat area gets one thing that interrupts it.
5. **Foliage scattering.** Grass is thousands of copies of one blade, each with a random height, lean and shade (dark at the root, light at the tip). They're denser at the edges of paths and walls, and move gently in the wind. A low camera puts grass across the foreground; close to the lens it goes soft and blurry.
6. **Light: one story.**
   - A sun or main lamp from one side.
   - Soft sky light filling the shadows.
   - Darker shading where objects meet (ambient occlusion).
   - Warm light against cool shadow.
7. **Atmosphere and depth.**
   - Haze that fades distant things toward the sky colour.
   - Clouds and far mountains as the last layer.
   - Depth of field so the subject is sharp.
   - That gives three layers: foreground (grass, props), middle (character, wall), far (sky, hills).
8. **Colour script.** Each scene picks a palette that serves the moment (warm and saturated for calm, cold and dark for danger). The character always contrasts with it.

**How we do each layer in our code:**
- **Walls:** stones as instanced boxes with random size, colour jitter and a bevel, over a mortar-coloured backing.
- **Grass:** one blade shape instanced 50–100k times, with a wind shader and a root-to-tip colour.
- **Sky:** a gradient with cloud shapes, plus fog for the haze.
- **Light and depth:** a warm directional light with soft shadows, a hemisphere fill, an ambient-occlusion pass, and depth of field.
- **Toon look (Celyxi style):** the same ink outline on set pieces as on characters, plus painted patterns on surfaces.

## Check before any new character or set ships
- [ ] No shine on skin; no shadow across the face
- [ ] Features small and central, half the face empty, eyes readable
- [ ] Same outline on every part
- [ ] Brightest, most saturated thing in frame is the character
- [ ] Costume has a colour, a pattern and a trim
- [ ] The place has foreground, subject and far background, one clear light, and textured surfaces
- [ ] Side-by-side with a reference frame at the same size before approval
