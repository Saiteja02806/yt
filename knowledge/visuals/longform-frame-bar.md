# The long-form frame bar (21 Nov 2026)
User: "the visuals are really important… identify the flaws… in order to get a million views, how the frame quality should be… focus on detailing the frames."

Studied: the three **Zombie Outbreak** episodes (8-10 min, 16:9, 1080p) and **1 MINUTE** (5 min short film), sampled every 8 s (231 frames; contact sheets in `longform-study/`), against our eight Episode 7 set stills. Measured with the same script (`longform-study/metrics_*.json`).

## 1. The numbers

| | Zombie Outbreak (median of 3) | 1 MINUTE | Our 8 sets (before) | Salon Carré v2 (after) |
|---|---|---|---|---|
| Brightness (0-255) | 138 | 85 (night film) | 90 (Mona Lisa room: 67) | 102-116 |
| Saturation | 21 | 16 | 34 (Mona Lisa room: 47) | 31-34 |
| Contrast (luma std) | 44 | 43 | 43 (Mona Lisa room: 31) | 47-49 |
| Detail (edge density) | 0.175 | 0.045 (silhouettes, soft backgrounds) | 0.093 | 0.115-0.152 |
| Cuts per minute | 10-15 | 12 | – | – |
| Median shot length | 3.7-5.4 s | 3.1 s | – | – |

## 2. What the reference frames do (and ours did not)
1. **Every room is fully dressed.** The bathroom frame alone has about 25 props (bottles with labels, towels, soap, a note, a plant, a cup, a mat). Shelves are full, nothing is a bare wall. *Ours: 3-6 props per room, big empty walls (attic, courtroom, hotel).*
2. **Something in the foreground.** A sofa arm, a counter edge, a door frame or a bottle cut off by the frame edge, in most shots. *Ours: none; everything sits in the middle distance.*
3. **Two kinds of light in one frame:** a warm practical (lamp, candle, torch) against a cool room, which gives pools of light and dark corners. *Ours: even, flat light; windows are plain white rectangles.*
4. **Light you can see:** shafts in the stairwell, glow round lamps, light falling down stairs. *Ours: none.*
5. **Cameras that tell the story:** a peephole fisheye, top-down onto a stairwell, low and high angles, a hand close-up, an over-the-shoulder with faces. Wide-angle interiors that show two walls, floor and ceiling. *Ours: one eye-level, front-on view per set.*
6. **People do something.** Filling a bath, pushing a bookcase, kneeling over supplies. Small in the frame (25-40% of the height) in wides, big in close-ups. *Ours: people stand in a row, arms down, facing the camera.*
7. **Surfaces show age and story:** grime gradients, water stains, scuffs, labels, handwriting. *Ours: clean CG surfaces and visibly repeating textures (the polka-dot wallpaper, the drawer wall).*
8. **A muted palette with one accent** (the yellow beanie, a red flag), and warm-cool contrast. *Ours: saturated orange tiles, yellow wallpaper, hot red walls.*
9. **One location, many camera positions:** the flat appears in about 20 shots from about 10 positions, and it changes as the story moves (the barricade grows). *Ours: one still per set.*
10. **Inserts and object close-ups with a soft background** (1 MINUTE: the phone alarm, the calendar, the shoe), timed to the line. *Ours: none.*
11. **Clean info cards** for numbers (supplies, rules) on a cream background with icons, about 1 in 5 shots. *Ours: planned only as text cards.*
12. **Line-drawn ink look** on every object (Zombie Outbreak). This is a style choice: our approved lit-world look has ink on the people only. Keep ours; the other eleven points do not depend on it.

## 3. The bar every frame must pass (check before showing)
- [ ] **Brightness 100-140** for day interiors (night 60-90 with a warm practical); **saturation 18-30**; contrast 40-50; detail 0.13 or more on wides (measure with `longform-study/` script).
- [ ] **No empty wall or floor bigger than about a sixth of the frame.** Dress it: art, shelves, notices, wear, furniture.
- [ ] **No visibly repeating texture.** Every tiling texture is drawn seamless and broken up (stains, wear, a darker base).
- [ ] **A foreground layer** in at least 60% of shots (a frame edge, a rope, a chair, a shoulder), soft with depth of field in close shots.
- [ ] **Motivated light:** a named key (skylight, lamp, window) with a warm-cool contrast; at least one visible light effect per set (shafts, glow, dust).
- [ ] **Every person is doing the action of the line** and faces or three-quarters the camera on their emotion beat. No line-ups.
- [ ] **8-12 camera positions per set**, including one establishing wide (low, two walls and the ceiling), one over-the-shoulder, and one insert of the story object.
- [ ] **Real things are real:** famous artworks, documents and places use the real public-domain image or the real layout (see the memory note on real artworks).
- [ ] **Period and place details** that a viewer can read: the courtroom motto, brass name plates, the paint box in Béroud's painting.

## 4. Worked example: the Salon Carré v2 (`hidden-hands-video/src/three/MonaSalon.tsx`, stills in `episode-07-mona-lisa/sets/v2/`)
- Built from the 1911 photos: Castiglione's view of the room, and Béroud's painting of her wall made days before the theft (her wall now in his order: Titian's *Allegory*, her, Correggio).
- 19 real public-domain paintings hung three rows deep in **deep carved gilt frames** (bevelled moulding, carved band with beads, leaves and egg-and-dart, corner shells, a crest, brass name plates).
- A **gilded cove and coffered ceiling with a skylight** and iron glazing bars; **light shafts with dust**; the **doorway into the Grand Gallery** for depth; a **round velvet seat**, a **rope barrier**, a **copyist's easel** with the copy in progress, Béroud's **open paint box** on the wainscot ledge.
- Four camera positions so far: the low wide, her wall, the empty wall (the artist's shock and the guard), and an insert of the four hooks with the soft mark she left.
- Grade: saturation pulled back 30%; brightness up from 67 to about 110.

## 5. Next, in order
1. Apply the bar to the other seven sets (attic, hotel, courtroom and stairs are furthest from it).
2. Write the shot plan with 8-12 positions per set and the inserts (the glass with the thumbprint, the trunk lid, the letter signed "Leonardo", the newspaper front page).
3. Info cards for the numbers (two days unnoticed, two years missing, 120,000 people in two days, the $100M valuation).
