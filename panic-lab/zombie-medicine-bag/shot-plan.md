# Zombie medicine Short: shot plan v1 (9:16, 64.4 s, 15 Nov 2026)

Built with skills `panic-lab-storyboard`, `panic-lab-3d-visuals`, `panic-lab-voice`, `render-tool-choice`.
Times are cue starts from `captions.json` (Mike, `narration-final.mp3`). Every cut lands on its word.
Captions: Binance style, burned in at y = 1320. No black cards in a Short; the one time label is on the picture.

**Render path: code (Remotion + three.js), not Blender.** The cast already exists in code (`PanicCast.tsx`), and the
Binance test showed the per-frame Blender bridge gives almost the same picture at about 8x the time
(about 10-15 min vs 1.5-2 h). The set gets its richness from props and light in code (see "Set").

## Cast (`PanicCast.tsx`, the lineup the user chose)
- Hero: `PL_LOOKS.fever` (blanket) indoors; `PL_LOOKS.hero` (hoodie, no blanket) for the run, so arms and legs can act. The blanket comes off at the door (shot 9).
- Zombies: zOffice, zTee, zOveralls, plus about 6 recoloured background zombies (same kit, different shirts) for the crowd.

## Set: one house and yard at dusk (built once, reused in every shot)
- **House:** a small two-storey with siding, a porch with three steps, a front door with a window and a brass handle, a front window with curtains (the hero's lookout).
- **Yard:** about 12 m deep, tufted grass, a stone path from the porch to a low picket fence with a gate, a mailbox, one tree, garden clutter (a hose, a tipped bin).
- **The red medical bag:** lying on the grass halfway to the gate, 20 steps from the door.
- **Across the street:** a hedge (where the phone lands), a parked car, a street lamp, other houses' dark windows.
- **Light:** dusk. The sky is navy to orange at the horizon, the street lamp is warm, and the inside of the house is warm through the windows (story light, `panic-lab-3d-visuals` §4). Fog far away.

**Set built (15 Nov 2026):** `hidden-hands-video/src/three/PanicYard.tsx` (`YardSet`, `MedBag`, `Crowd`), checked with the composition `YardPL` (props `shot`: colony, wide, door, window, street). Stills are in `panic-lab/set/`.
User additions: natural short grass (blade clumps, not cones), and a whole neighbourhood (houses on both sides of the street plus a back row, about 120 zombies in the yards and the street) for the opener.

## Shots
| # | Time | Words | Picture | Camera | Motion | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.00 | Your house is surrounded by zombies. | Wide from above the street: the house, zombies all round the fence and yard, shuffling | Slow push down toward the house | Zombies sway and shuffle; heads loll | Wind, distant groans, low drone starts |
| 2 | 2.60 | You have a high fever. | Inside at the window: the hero in the blanket, fever face, sweat drop | Medium close through the window glass, from outside | Hero shivers (small sway), swallows | Muffled room tone |
| 3 | 4.28 | And your medicine is outside. | POV over her shoulder through the window: the red bag on the grass, zombies passing it | Rack focus from the glass to the bag | One zombie steps right past the bag | A low sting on "outside" |
| 4 | 6.38 | You dropped the bag last night, running back in. | Flashback, night: the hero runs up the path, the bag slips from her hand, the door shuts | Low side tracking | Fast run; the bag bounces on the grass | Running feet, a door thud (softened, cooler colour for the flashback) |
| 5 | 9.18 | It's lying in the yard, twenty steps from your door. | Back to dusk: a ground-level shot from the doorstep to the bag; a dotted line of 20 footprints appears on the grass | Low dolly along the path | The footprints pop on one by one, in time with the words | A soft tick per footprint |
| 6 | 12.44 | Zombies can't see well. But they hear everything. | Close on zombie zOffice's face, ring eyes unfocused; then it tilts its head, listening | Close-up, slow push | Head tilt on "hear" | Quiet; one breath |
| 7 | 16.37 | One sound, and they all come. | Demonstration: a bird lands on the fence and flaps; every zombie's head snaps to it, and they lurch toward it | Wide | All heads snap on "sound"; they step toward it | The flap, then a group groan |
| 8 | 19.14 | So how do you get it? | Back on the hero at the window, thinking; her eyes move to the phone on the sill | Slow push on her face | Eyes shift; blanket pulled tighter | Clock ticks (2) under the 0.5 s pause |
| 9 | 21.27 | You take your phone. You set a timer for ten seconds. | Her hands with the phone; screen close-up: a timer set to 0:10 | Insert close-up | Thumb taps; the timer starts | Two soft beeps |
| 10 | 24.76 | And you throw it as far as you can. | She opens the upstairs window (blanket off now: hoodie) and throws; the phone arcs over the zombies' heads | Slow motion, low angle from the yard looking up | Throw with anticipation and follow-through; phone spins | A whoosh |
| 11 | 27.28 | It lands across the street. Then it starts to ring. | The phone lands in the hedge across the street; the screen lights up and it rings | Medium on the hedge | Phone bounces once; the screen glows | A thud, then the ringtone (loud, then under the voice) |
| 12 | 31.04 | Every zombie turns. And they walk toward the sound. | Wide from behind the house: every zombie turns and shuffles out of the gate toward the hedge | Wide crane up | All turn on "turns"; a slow shamble, one drags a foot | Ringing far away, feet scraping |
| 13 | 34.62 | The yard is empty. Now you go. | The empty yard; then the front door opens a crack, and the hero's face appears | Wide, then a cut to the door | The door eases open on "go" | A door creak (soft) |
| 14 | 37.75 | Ten steps. Fifteen. Twenty. You grab the bag. | The hero tiptoes low along the path; the counted footprints from shot 5 light up as she steps on them; she grabs the bag | Low tracking beside her | A sneaking walk (crouched, slow); a ball hand grips the strap on "grab" | Soft steps on each number, ringing far |
| 15 | 42.50 | Then the ringing stops. | Across the street: the phone screen goes dark | Close on the phone in the hedge | Screen off on "stops" | The ringing cuts mid-ring |
| 16 | 44.99 | Silence. | Wide: the hero frozen in the middle of the yard with the bag; the zombies frozen by the hedge, backs to her | Very wide, locked off | Nothing moves for 1 s | TRUE SILENCE: no music, no wind |
| 17 | 47.09 | Now the only sound out here is you. | Close on her face: scared; her foot shifts on the gravel | Close-up, then an insert of the foot | The gravel crunch on "you" | One gravel crunch, a heartbeat |
| 18 | 49.97 | Every zombie turns around. | Over the zombies' shoulders: heads turn, one after another, toward her | Medium from behind the zombies | Staggered head turns (0.15 s apart) | Creaks, groans rising |
| 19 | 51.98 | And they run. You run too. | Cut between the zombies breaking into a run and her sprinting for the porch | Fast cuts (1 s), handheld feel | A fast run cycle; zombies lurching fast | Music hits, feet pounding |
| 20 | 53.97 | Twenty steps back to the door. Ten. Five. | Tracking in front of her running at camera, zombies closing behind; the footprints count down | Backward tracking | Arms pumping, ponytail swinging | A heartbeat speeding up |
| 21 | 56.97 | You fall inside and slam the door. | She dives through the door; the door slams in the first zombie's face | Wide from inside the hall toward the door | A dive and the slam, with a camera shake on the slam | A big SLAM |
| 22 | 59.20 | Hands hit the other side. | Inside: the door shudders under thuds; dark hand shadows in the door window | Medium on the door | Three thuds | Thud thud thud |
| 23 | 62.31 | You made it. Just. | She slides down against the door, hugging the bag, eyes closed; she breathes out | Slow pull back | A breath; a small relieved face (expression `relieved`) | Thuds stop; a warm tone; wind |

## Gates before rendering the whole Short
- One still per shot; check each against its line and the reference frames (`knowledge/panic-lab/img`).
- Movement: anticipation, action and follow-through on the throw, grab, dive and slam; zombies never fully still except in shot 16.
- The silence in shot 16 is silent in the mix.
- Loudness -14 LUFS after music and effects; voice 10 dB or more over the music.
- Disk: C: needs at least 3 GB free before the render (Remotion writes frames to the temp folder); or point TEMP at D:.
