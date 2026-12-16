---
name: panic-lab-world-design
description: "PANIC LAB ONLY. How to design and build the sets (houses, yards, streets, rooftops, basements, shops, cities) at reference quality: textures and materials, prop density, story text in props, light and mood per beat, depth layers, natural ground and plants, the empty-world trap, and a set check against reference frames. Built from the Ricks and Zombie Outbreak study and the zombie Short set. Use before building or changing any Panic Lab set and when reviewing one. Not for Hidden Hands."
---

# Panic Lab: world design

Experience to respect: `panic-lab-shot-check` §3 (camera inside walls, triangle grass, camouflage lawn, the empty world), `panic-lab-3d-visuals` (kit files, scale, rendering limits). Map: `.claude/skills/README.md`.

Read first: `knowledge/craft/README.md` §2, `knowledge/panic-lab/visuals.md`. Example set: `hidden-hands-video/src/three/PanicYard.tsx` (`YardSet`).
**The world carries the danger.** The characters stay simple; the world is where the detail, the mood and the story clues live.

## 1. Materials and textures (the biggest gap)
- Every large surface gets a **real texture**, never a flat colour: siding, brick, roof shingles, wood planks, concrete with cracks, asphalt, gravel, tiles, carpet.
- **Sources, in order of preference:**
  1. free CC0 texture libraries (ambientCG, Poly Haven). Downloading needs the user's OK each time; keep them on D:.
  2. canvas-drawn textures in code (`canvasTex`), which is what we use now: fine for siding, plaid and simple patterns, weak for rock, wood grain and dirt.
  3. generated texture images.
- Keep the **toon** look: textures are slightly simplified and toon-shaded, with inked edges on hard shapes. Not photoreal.
- **Wear and story:** stains, cracks, dirt at wall bases, scratches on doors. A world under siege looks used.

## 2. Props: density and story
- **At least 8-12 props per set,** in three sizes: big (car, shed, tank), medium (bin, bench, mailbox, crates) and small (mugs, cans, papers, toys, tools).
- **3 or more story-text props per set**, readable at phone size and written for this story: a painted warning on a wall, a "BACK IN 5 MIN" sign, a calendar with the day circled, a note on the fridge, the supplies tally chalked on the wall, the street name.
- **Props that change over time** show progress: barricades go up, cans run out, chalk tallies grow, windows get boarded.
- No floating props: everything sits on something, with a contact shadow.

## 3. Light and mood
- **One mood per scene,** written in the shot plan: dusk (navy to orange), night (blue with warm windows), dawn (pink), storm (grey, rain), alarm (red pulses), blackout (torch cones only).
- **Story light:** warm windows, street lamps, torches, phone screens, fires. Put **a warm source near every important face**.
- **Mood changes on a story beat:** the lights go out, the ringing stops and the world cools down, the door slams and warm light returns.
- Brightness: night scenes at 60-80, never murky; the faces always readable.

## 4. Depth: three layers in every shot
- **Foreground framing** in about half the shots: a doorframe, a window frame, a fence post, a plant, a car mirror.
- **The mid-ground** holds the character and the key prop.
- **The background is never empty:** rows of houses, trees, lit windows, a skyline, fog. (The yard opener first had an empty field behind the houses; we fixed it with a back row of houses.)

## 5. Ground and nature
- Grass is **clumps of thin bent blades,** short and in many shades, with soft lawn patches. Never cones (they read as "pokey triangles").
- Paths, stones and gravel get variation in size, colour and angle.
- Trees have trunks with bark texture and layered leaf masses, at varied sizes.

## 6. Scale and the neighbourhood
- An establishing shot shows **the whole situation:** the street, the neighbours and the crowd (the user asked for this: "colonies... zombies in the entire colony").
- Build the set once as a reusable kit: house, yard, street, neighbourhood, interiors with real doorways and windows, so shots can look in and out.

## 7. Set check (before animating)
Render 4-6 views (`YardPL`-style composition): wide, ground level, interior, top-down, plus the key prop close-up. Compare with one reference frame at the same size.
- [ ] No flat-colour surface over 10% of the frame.
- [ ] 8 or more props visible in the wide shot; 3 or more readable story-text props in the set.
- [ ] The mood light is clear; faces will be lit.
- [ ] Three depth layers in at least the wide and the medium views.
- [ ] Ground and plants look natural from low and high cameras (no triangles, no camouflage blotches).
- [ ] The background is filled in every direction the camera looks.
- [ ] Nothing floats, clips or blocks the cameras the shot plan needs (`panic-lab-shot-check`).
