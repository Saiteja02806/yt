---
name: video-logic-check
description: BOTH CHANNELS (Hidden Hands and Panic Lab). The "does it make physical sense?" check, run on EVERY rendered version of a video (and on test stills before a full render) so the user never has to point these out. Three automatic tools: flicker.py finds blinking outlines, z-fighting and props passing through props in every frame; contact.py makes big close-up sheets of every shot where a prop touches a person (notes through hands or heads, case lids into bodies, drinks); strips.py makes per-shot motion strips. Plus the questions (doors, stairs, floating, solids, props from nowhere, hinge direction, continuity, glare, backwards text), the clearance rules for held props and hinged lids, and a code audit to run before rendering. Use after every render (v1, v2, patches). Runs alongside hidden-hands-shot-check / panic-lab-shot-check; it does not replace them.
---

# Video logic check

**User rule (17 Nov 2026):** after generating any version of a video, check for logic mistakes like this one. Then the user never has to point them out. The mistake that started this skill: in the D.B. Cooper Short (Ep 5, v2, 0:35-0:40), the agent and the passengers walked onto the plane's **roof**. The stair truck rose above the fuselage, and **no door was open**.

A frame can look good and still be impossible. The viewer notices impossible things at once ("how did he get out?"), even when they can't say why the video feels cheap.

**User rule, round 2 (17 Nov 2026):** v4 still had mistakes the user had to point out.
- The money "lines" blinked as the stacks came out (stacks overlapping = z-fighting).
- The note went through Cooper's head, then through the attendant's hand.
- The case lid swung into Cooper's body.
- The attendant's arm vanished into her coat.

The 8-frame strips were too small and too sparse to see these. **From now on, all three tools run on every render, and every flagged item is looked at before the user sees the video.**

**Round 3 (17 Nov 2026): why the mistakes kept coming back, and the real fix.** v5 still had the glass through the attendant's glove and the notepad through her hand and body. Three root causes:
1. **No grip points.**
   - Every held prop was placed at the hand's CENTRE, from a static pose table, not at the hand that is actually drawn.
   - Anything with volume (glass, notepad, note) is therefore always inside the ball hand (radius 0.135).
   - World-placed props (the notepad) did not know where the hands were at all.
2. **Picture checks depend on the reviewer.**
   - contact.py made the sheets, but I only opened some of them and judged "looks held" in a 360 px frame.
   - Pixar's intersection patent makes the same point: an animator misses penetrations because the camera hides them.
3. **Fixes were local.** Each prop was nudged on its own, so the next prop repeated the mistake.

Studios fix this with **grip sockets** (a prop attaches by its own grip point to a socket on the hand) and **parent switching** for hand-overs (Blender "Child Of", two constraints). They also run **automatic intersection tests** on every frame: Pixar's global intersection analysis, Maya Intersection Marker. We now do both:
- **Grip sockets (Toon4 `gripR` / `gripL`):**
  - The prop follows the drawn, animated hand.
  - Its origin = its grip point, placed on the hand surface, on the chosen side: `front` | `out` | `up` | `down` | `center`.
  - Offset each prop by its own half-size beyond that point (glass: its radius; note: half its width; bag: its full height, hanging).
  - **Never hold a prop without a grip**, and never float a prop where a hand works on it (the notepad is now held in her hand).
- **audit.py, a 3D overlap audit, is the GATE.**
  - It renders the composition in audit mode at quarter size. Every frame measures every prop against every hand (sphere), head (sphere) and body (ellipsoid), and prop against prop.
  - It writes `audit.txt` with the shot, the frames, what hit what, and how deep.
  - **No full render starts until audit.txt says "no overlaps found"**, or every remaining line is an explained, intended contact.

```bash
python .claude/skills/video-logic-check/audit.py hidden-hands-video ShortCooper hidden-hands-video/src/three/ShortCooper.tsx [frames]
```
- **Thresholds:**
  - a prop more than 0.03 units inside a head;
  - more than 35% of a hand's radius inside a hand;
  - inside 85% of a body ellipsoid;
  - more than 5% inside another prop's box.
- **Tagging:**
  - Hands, heads and bodies are tagged in toon3d / toon4 (`userData.part`).
  - Props are everything under a held-prop group or a shot's `extra`.
  - Name props with `userData.name` so the report reads well.
- **New prop or new cast:** tag it, or the audit cannot see it.

## 0. The automatic pipeline (run all three, every render)
```bash
python .claude/skills/video-logic-check/flicker.py  <video.mp4> <Short.tsx>   # blinking / z-fighting, every frame
python .claude/skills/video-logic-check/contact.py  <video.mp4> <Short.tsx>   # big close-ups of every prop-touches-person shot
python .claude/skills/video-logic-check/strips.py   <video.mp4> <Short.tsx>   # 8-frame motion strip per shot
python .claude/skills/video-logic-check/looks.py    <video.mp4> <Short.tsx>   # burnt white, brightness, flat area, contrast per shot vs the references
```
1. **flicker.py**
   - It reads every frame and finds pixels that blink (on, off, on) in the same place 4 or more times in 0.5 s.
   - It writes `logic-check/flicker/flicker.txt` and a picture per window: red = dense cluster (a real blinking edge), orange = scattered dots.
   - **Open every FLICKER picture.**
     - Real causes so far: overlapping props (money stacks), coplanar caps (log end), intersecting outline hulls (curly hair), a fast tremble (sin(f*0.9)).
     - Known noise: rain streaks in static-camera rain shots, far tree tops, thin railings and stripes during camera moves.
     - Also noise: **strobing**. A fast-moving repeated pattern (a jet's window row passing at landing speed, railings in a fast crane) jumps a whole pattern-width per frame. Supersampling and the near plane do NOT change it (tested Ep 5 v5). Accept it, or slow the move or the camera pan.
     - Noise is fine. Anything on a prop, a face, hair, hands or a near object is a bug.
2. **contact.py**
   - With no shot list, it picks every shot whose code puts a prop on or near a person.
   - It writes one sheet per shot: up to 24 frames at 360x640, 0.1 s apart.
   - **Look at the prop in every frame** against the section 1J questions.
3. **strips.py**: the motion and story questions (section 1, A-I).
4. **Write a findings list** (shot, time, tool, what is wrong), fix it, re-render the affected frames, run the tools again on the patch, and only then show the user.

## When to run it
1. **Before a full render, in code** (§3): any shot where a person or object moves between places, or where something opens, closes, lands or attaches.
2. **On test stills**: the stills of those shots at the start, middle and end of the move (not only 60%).
3. **On every finished render** (§4, always): run `strips.py` and read every strip. No version goes to the user before this.

## 1. The questions (ask them of every moving thing)
**A. Ways in and out (doors)**
- Does every person who enters or leaves a plane, car, building or room pass through a visibly **open** opening (door open, hatch down, gate up)?
- Is the door shown open **before** they reach it, and does it stay open while they pass?
- Does anyone appear from, or vanish into, a solid wall, roof or floor?

**B. Contact (support)**
- Are feet always on something: the ground, a floor, a step, a seat?
- Do stairs, ladders and ramps touch **both ends**: the ground or deck at the bottom, the door sill at the top (not above the roof, not hanging short)?
- Is the sill height plausible (airliner door sill about 2.6 m; car seat about 0.45 m)?
- Is anyone floating above the surface, or sunk into it?
- **Seated people:** are they on the seat cushion, not hovering or inside the seat back?

**C. Solids**
- Does anyone or anything pass through another solid: a body, a car, a seat, a fuselage, a wall?
- Does a head or limb poke into a ceiling or fuselage? Allowed only on purpose, e.g. "emerging" from a hatch.
- Is the camera inside an object or a head?

**D. Things appearing**
- Does every prop come from somewhere we can see: a hand, a bag, a door, an arrival?
- Money, notes and drinks do not pop into existence or vanish mid-shot.

**E. Direction and moving parts**
- Do hinged parts move the right way? Stairs swing **down**, doors swing **out**, lids open **away** from the camera unless the contents should face it.
- Does the vehicle move nose-first? Do wheels and propellers turn? Does a plane's rear airstair hang under the tail, not up into the body?

**F. State between shots (continuity)**
- If a door was opened, is it still open in the next shot of the same place?
- Does the money in a hand stay in that hand?
- Is the time of day the same? Is the weather the same (rain in one shot, dry the next)?
- Are people in the same seats?

**G. Can the action be seen?**
- Is the important action ever hidden behind a seat back, a glare, a foreground object, or the edge of the frame?
- **Lights:** a light placed against a surface makes a blown-out hot spot that hides the action. Keep lights at least about 1 m from any surface the camera sees.

**H. Text and signs**
- Read every word on screen: signs, liveries, tickets, notes. Is it upright, not mirrored or upside down, and spelled right?
- Check **both sides** of a vehicle.

**J. Contact and clearance: props held, handed over or opened next to a body**
- Does a held flat prop (note, ticket, card, money) sit **outside** the head and the body in every frame? It must not cut through the face, hair, chest or arm.
- Is it **pinched at its edge** by the hand, not pierced through the middle of the glove?
- During a hand-over, does the prop leave one hand and arrive in the other without passing through either?
- **Hinged lids** (case, box, door, laptop): does the lid's sweep stay clear of the person? A lid that opens toward a person must stop upright, or the object sits far enough out (section 2b).
- **Arms:** is the arm visible as an arm? A sleeve the same colour as the coat, posed across the body, vanishes. Choose a pose where the arm reads against a different background.
- **Stacks and piles** (money, boxes, books): do any two items overlap? Overlap is guaranteed blinking.
- Is anything **coplanar**: a decal, cap, label or sign lying exactly on another surface? Lift it 2-12 mm.

**I. Scale**
- Do people fit the doors, seats and stairs?
- Is the prop size right in the hand (an ATM taller than the thief, a bag the size of a torso)?

## 2. Known failures (add every new one here)
| Episode | Time | What was wrong | Root cause | Fix |
|---|---|---|---|---|
| Ep 5 Cooper v2 | 0:35-0:40 | Agent and passengers walked onto the fuselage roof; no door open | Stair truck flight rose to 4.2 m (above the 3.1 m fuselage centre); the walk path ended at the stair top, not at a door | Flight angle computed from the door sill height (2.62 m); a curved dark door opening plus the door panel swung open; path = inside, sill, flight, deck, side steps, apron |
| Ep 5 Cooper v2 | 0:46-0:49 | Back stairs never visible; Cooper hanging in mid-air | Stair rotation sign wrong (rotated up into the body); stair maths ignored the jet's 3.1 m inner offset | Rotation +stairs·0.66; hinge y = ALT - 1.45; walk him down the visible stairs |
| Ep 5 Cooper v2 | 0:46 | White glare hid the hatch | Point light placed on the belly skin | Light moved about 1.5 m below the hatch at a low intensity |
| Ep 5 Cooper v2 | 0:01-0:03 | Money stacks fell from nowhere | No source object | Stacks slide out of his money bag |
| Ep 5 Cooper v2 | many | Airline name upside down | Lathe UVs turn the canvas half a turn | Draw the text rotated 180° |
| Ep 5 Cooper v4 | 0:01-0:04 | Lines on the money "blinked" as stacks came out | Stacks overlapped each other at rest and while sliding from the same spawn point | Grid spacing 0.085 m, layer step 0.052 m, one stack at a time (found by flicker.py) |
| Ep 5 Cooper v4 | 0:15 | Note cut through Cooper's head | Note centred on the hand of an `up` arm, next to the head | Note offset [0.42, 0.18, 0.2]: held by its edge, outside the head |
| Ep 5 Cooper v4 | 0:16 | Note passed through the attendant's glove | Same: centred on the hand | Offset [-0.4, 0.22, 0.25] |
| Ep 5 Cooper v4 | 0:19-0:20 | Briefcase lid swung into Cooper's chest | Case too close (hinge inside his torso), lid opened 103 deg toward him | Case 0.22 m forward on his knees, lid stops at 86 deg |
| Ep 5 Cooper v4 | 0:14 | Attendant's serving arm vanished into her coat | `present` arm in the same red as the coat | `hold` pose, glass raised, larger |
| Ep 5 Cooper v4 | 0:54, 0:58 | Log end caps blinked | Cap disc exactly on the cylinder's cap | Disc lifted 12 mm (found by flicker.py) |
| Ep 5 Cooper v4 | 0:32, 0:57 | Curly hair blinked | Outline hulls of overlapping balls fighting | Outlines use polygonOffset (pushed back) in toon3d `outlineMaterial` (found by flicker.py) |
| Ep 5 Cooper v4 | 0:17-0:19 | Attendant's face outline buzzed | Tremble sin(f*0.9) | sin(f*0.35), smaller amplitude (found by flicker.py) |
| Ep 5 Cooper v5 | 0:14, 0:15-0:17 | Glass through the attendant's glove and Cooper's hand | Props placed at the hand CENTRE from a static table | Grip sockets (`gripR`/`gripL`); found by audit.py at 85-88% of hand radius |
| Ep 5 Cooper v5 | 0:24 | Notepad floating, her hands through it | World-placed prop that a hand works on | Held in her raised left hand (custom arm pose), insert camera aimed at the pad |
| Ep 5 Cooper v6 | 0:24 | Notepad dipped into the seat-back top | **Gap: audit.py checks props vs people only, not vs the set** | Hand raised above the seats; until set pieces are tagged as solids, check set contact on the contact.py sheets |
| Ep 5 Cooper v6 | 0:05-0:40 | Suitcases inside hands and legs | Carried by the case's middle | `CarryCase`: hangs by the handle, edge-on, 0.15 out from the body |
| Ep 5 Cooper v6 | 0:49 | Half-open canopy inside his head | Canopy scaled from his feet | Scaled from his raised hands (pivot y 2.05 m) |
| Ep 5 Cooper v6 | -- | The audit "passed" with 0 frames measured after a crash | No sanity check | audit.py now fails loudly when frames are missing |
| Ep 5 Cooper v6 | 0:15-0:17 | The attendant's dress went into the seat back | (1) audit had no people-vs-set check; (2) the body was modelled as an ellipsoid, which misses a bell's wide skirt | Seats tagged `userData.solid`; standing bodies measured with the REAL bell profile from their geometry; she stands mid-aisle at scale 0.86. Negative test: the old spot is flagged ('seat row 18 vs attendant'), the new one is clean |
| Rule | -- | **Every new check gets a negative test:** put the known bug back, confirm the check flags it, then remove it | A check that cannot see the bug passes everything | -- |
| Ep 5 Cooper v7 | 0:24-0:26 | Notepad inside a seat back; her other hand (a white blob) through the seat; the caption covered the pad's text | Audit had no prop-vs-set or hand-vs-set check; 'desk' arm reaches forward into the row in front; story text sat in the caption band (y 1320-1400 of 1920) | Audit now checks props vs solids and hands vs solids (both negative-tested); free arm 'down'; pad raised and the camera aimed so the text sits above the caption band |
| Rule | -- | **Story text must never sit in the caption band** (y about 1300-1420 of 1920 in Shorts) | Captions are burned in on top | Check every text insert still against the band |
| Ep 9 Oil v3-v5 | 0:15-0:17, 0:20, 0:29-0:31 | The dipstick went down BESIDE the hatch, outside the rim (user circled it) | (1) A held prop rides the body's lean, so a forward lean swung the stick's bottom back under his feet; (2) the body was centred behind the hatch, but the stick is in the RIGHT hand, about 0.19 m to the side | Counter-rotate the prop by -lean so it stays vertical; place the person so the HAND (not the body) is over the target: shift by the hand offset turned by his rot. **Check every "into the hole" moment from the side and from the front**: a front view hides a miss in depth |
| Ep 9 Oil v3 | 0:00-0:02 | The hose did not join the nozzle; a red hose read as part of his red coat | Hose curve started at a different point from the nozzle's back end | Hose starts exactly at the nozzle's back end; a colour that contrasts with the costume; route it away from the body |
| Ep 11 Casino v9 | 0:09 (and every salon shot) | "The screen shatters": hard straight and curved edges of light across the wallpaper (user circled it) | A see-through light cone and glow SPHERES cut into the wall and floor; where a glow mesh meets a surface it leaves a hard edge | Never use glow meshes that can touch a surface. Use camera-facing soft sprites with a radial fade (`Glow` in casinosets11.tsx), placed in front of the lamp, away from walls |
| Ep 11 Casino v9 | 0:55-1:05 (court) | The judge looked sunk into the bench, like a bean in the ground; later the same with you and the boss behind the court desk (user circled it) | Counters were built at real-world height (bench 1.28 m, desk 0.8 m) for a cast only 1.3 m tall, so only heads showed | **Scale every counter, table and desk to the cast** (tables about 0.6 m); seat a judge on a raised seat with a tall chair so the chest shows. Check: in every shot with someone behind furniture, the chest must show |
| Ep 11 Casino v10 | 0:24, 0:56, 1:04 | No legs: the judge's body grew out of the bench top; the boss at the end and the dealer stood INSIDE the court desk and the baccarat table | Positions were picked by eye without checking the furniture's footprint | **Before framing, check each person's position against every footprint** (table x -0.7..1.9, y 1.55..3.05; bench y 2.7..3.7; court desk y 0.85..1.55). A person behind a counter sits low enough that the counter hides the waist; a person in front of it stands clear with legs visible |
| Ep 11 Casino v8 | 0:36, 0:01 | You walked backwards out of the casino, arms pushing away from the trolley; the walk-in faced the wrong side too | The walk path and the `rot` were set separately; facing is (sin rot, -cos rot) | For every walking shot, compute rot from the path direction; check the strip: the face leads the way |
| Ep 11 Casino v7 | 0:05 | Black balls by the feet looked like extra feet; the shoes floated off the legs on a bow | The bow pose hung the hands at knee height; the kit tips the legs with the body's lean, but the shoes stay on the floor | Bow with a hand on the chest; keep any lean on a standing person at 12 deg or less while the feet show |
| Ep 11 Casino v4-v6 | -- | Shots looking back across a room showed an empty brown or purple void | Only the walls behind the action were built | Close every set on all four sides plus a ceiling before framing any reverse shot |
| Heist TE v1 (7 Dec 2026) | 0:09 + street shots | Wall edges, lawns, dig patch and the CARS FOR SALE text blinked (user circled 0:09) | Coplanar or near-coplanar surfaces (lawn 5 mm under the road, cover patch 4 mm off the face, closed front wall face exactly on the cut caps, sign 1 cm off its box) AND camera near = 0.05, which wastes depth precision | near 0.12; separate stacked surfaces by >= 1-3 cm (lawns -0.03/-0.06, markings +0.012, cover +0.015); run flicker.py on EVERY final render before sending |
| Heist TE v1 | 0:09 | Tree canopy inside the building wall; a moved street lamp ended up inside a tree | Tree canopy reach (~1 m) not checked against the facade 0.6 m away; lamp moved without checking what else stood there | Trees at the curb side, scale 0.72; before moving any prop, list what already stands within 1 m |
| Heist TE v1 | 0:15-0:22 | The thin digger moonwalked: faced -x while sliding +x; walked on the spot while standing still | `walk` and `rotY` set independently of the path; `walk` left on for a static position | Rule: walk only when position changes; rotY from the path direction (facing = (sin r, cos r)); check every walking person in strips.py |
| Heist TE v1 | 1:00 | Falling cash bundles landed inside each other (blinking) | Random landing spots | Landing grid spaced by bundle size + 3 cm |
| Heist TE v1 | 0:59-1:00 | "The money was coming out of the tyre": bundles spawned in mid-air beside the car carrier's wheel (user screenshot) | Props given a fall path with no source object (rule D) | Cash spills from an open car door (dark gap + door hinged on the far side so it never hides the cash); framed with a top-down debug still first (cam high above, fov 60) to see where car, door, cash and cop really are |
| Heist TE v1 | 0:05 / 0:41 | Grass roll held across the shopman's face; the cop walked into a camera placed inside the doorway, so the door opened by itself | Held prop tilted toward the head in a `show` pose; camera placed without checking what was between it and the actor | Lower `hold` pose; camera outside the door, door opens only when the cop's hand reaches it |
| Ep 4 ATM | -- | Officer walked through the parked car | Straight-line path | Waypoint path around the car |
| Ep 4 ATM | -- | ATM poked through the car roof | Wrong orientation | Laid on its back |

## 2b. Clearance rules in numbers (Toon4 cast; world units, 1 m = 2.4 units)
- **Head:** a sphere of radius 0.72 units (0.30 m), centre about 0.5 units above the body top.
  - A prop held near the head must keep its nearest edge 0.15 units or more outside that sphere.
- **Hand positions** come from `ARM` in toon3d.tsx: `up` (0.86, 1.72, 0.24), `present` (1.16, 0.84, 0.36), `hold` (0.42, 0.86, 0.66), `desk` (0.34, 0.6, 0.8). These are body units x the character's scale.
  - A flat prop of width w is centred **w/2 + 0.05** out from the hand, away from the body, so the hand holds its edge.
  - Ep 5 note: 0.69 units wide, offset [+-0.42, 0.18, 0.2].
- **Hinged lid of depth d**, with its hinge a distance g from the person's front:
  - if it opens toward them, the open angle must stay at or below 90 deg (or g > d);
  - the Ep 5 case moved 0.22 m forward onto his knees, and the lid stops at 86 deg.
- **Stacks:** spacing at least the item size + 1 cm in every direction; layer step = height + 3 mm.
  - Every moving copy starts only after the previous one has left the spawn point.
- **Seated people** (Toon4 `seated`, scale 0.92 in the cabin): head centre about 1.2-1.3 m; torso front about 0.25 m in front of the seat centre.
  - A prop on the lap sits 0.45 m or more in front of the seat centre.
- **Tremble and shiver:** use slow sines (frequency 0.3-0.4 per frame) with an amplitude of 0.01-0.02. A fast sin(f*0.9) makes the outline buzz.

## 3. Code audit (before rendering)
For every shot with movement, write down and check:
1. **The path:** list the waypoints (start, each corner, end). For every segment ask: what is under the feet, and what solids does it pass? Draw it mentally on the set's top view, with the car and truck boxes and the fuselage circle.
2. **Every endpoint:** where does the person come from at u = 0 and go at u = 1? It must be off-screen, behind something, or through an open opening. **Never through a closed surface.**
3. **Heights:** compute the actual surface height at each waypoint (stair maths, sill, deck, terrain `hillH`). Never type a y by eye. Re-check whenever a set's group offset changes (e.g. Jet `Y = 3.1`).
4. **Hinged parts:** test the angle sign with one still at 50% open before using it in a shot.
5. **Props:** list each prop's source (hand, bag, door) and its end (hand, seat, floor).
6. **Contact:** for every prop next to a body, check the section 2b numbers (head sphere, hand offset, lid sweep, stack spacing) in code before the first still.
7. **Test stills:** render the start, the hand-over moment and the end of every contact shot, and zoom in on the prop.

## 4. Render check (after every render): see section 0 for the three tools; strips.py details below
```bash
python .claude/skills/video-logic-check/strips.py <video.mp4> <Short.tsx>
```
- This writes `<video folder>/logic-check/shotNN.jpg`, 8 frames evenly spread across each shot, plus `all.jpg`.
- It reads the shot starts from `const STARTS = [...]` in the Short's source file. If there is no source file, pass the starts as a comma list instead.
- Read every strip with the questions in §1. Look hardest at shots where someone changes place: boarding, leaving, climbing, jumping, sitting down, handing things over.
- Write the findings (shot, time, question letter, what is wrong) before telling the user the video is ready.
- Fix them, and add new kinds of mistake to §2.
- Only then show the user, and say what the logic check found and fixed.

## Physical plausibility (user, 18 Nov 2026, Ep 6)
- **Footing:** a person must stand on something that exists in that shot. When parts of a set are removed (cut bridge bays, demolished floors), check every person's feet against what is left. `ShortBridge.tsx` `checkFooting` throws during the render if anyone stands on a missing bay. Copy that guard for any set with removable parts.
- **Weight:** nobody lifts what a person can't lift. A 6 m rail weighs about 300 kg, and a steel beam is far heavier. Heavy things move on a crane, a magnet or a forklift, with chains; people only guide them with a hand. Before animating any "carry", ask what the object really weighs.

## People and furniture (U circled the courtroom crowd, 20 Nov 2026)
Never stand a person where a bench, chair or desk is: the furniture cuts through the body. Seat them with the Ink3D sitting pose (`pose.sit = seat height`, hips on the seat, thighs forward, hands on the lap with `reachL/R`), facing away from the backrest. Check every still for bodies passing through furniture before showing it.

## Lesson 28 Nov 2026 (Ep 14 s07): handheld shake + near foreground = jitter
A low-amplitude per-frame sine shake (0.25 deg, sin(f*2.7)) looks calm on far subjects but made cell bars 10-30 cm from the lens jump 5-8 px back and forth every frame. flicker.py flagged the whole frame. Rule: no handheld shake in shots with foreground objects close to the lens (bars, rails, glass); shake only for short impacts. Check: track a foreground edge x-position over frames - it must move monotonically.

## blend_audit.py (28 Nov 2026): checks that run inside Blender at BUILD time, before any render
User: "I already said these issues wouldn't appear. These issues need to be found automatically."
- `outline_check`: every character head/body/hat has the kit ink outline (>= 80% of K.OUTLINE). Proven on the old Ep 14 cast (FAIL 0.0046).
- `tabletop_check`: a body that enters a desk/table top the camera looks DOWN onto reads as a bust standing on the table
  (Ep 14 0:09, the judge). Fix by staging: the person stands BEHIND the furniture (shallower desk, riser), or the camera goes below the top.
  Proven on the old s04 (FAIL), passes after the bench was made shallow.
- `sameness_check`: no two people share 3+ of headwear, build, eyes, coat colour, signature. Proven on the uniform cast (66 FAILs).
Wire it into the shot build (Ep 14: shots.build prints `AUDIT <shot> ...`); a FAIL is fixed before rendering.
