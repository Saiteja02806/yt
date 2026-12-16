---
name: panic-lab-shot-check
description: PANIC LAB ONLY. Check every generated shot and every finished video before showing the user. A three-pass review (stills per shot, the emotion beats, then a frame every 2 s of the final file), a catalogue of the failures we have actually hit (camera inside a wall or hair or a roof, subject out of frame or too small, props hidden or misread, objects floating or clipping, triangle-looking grass, camouflage lawns, cute zombies, wrong captions), how to spot each one and how to fix it, plus the sound and length checks. Use after building or changing any set, character, camera or shot, before every full render, and on every finished render. Built from the zombie medicine Short (15 Nov 2026). Not for Hidden Hands.
---

# Panic Lab: shot check

**User rule (15 Nov 2026):** "Every shot might not be perfect. We need to look at the generated shot: good-looking, broken, or any issue... so we can solve it before I say." Find the problems before the user does. The user should never be the first to spot a broken shot.

Related skills: `panic-lab-character-emotion` (the face check), `panic-lab-storyboard` (what each shot should show), `panic-lab-3d-visuals` (the look), `panic-lab-voice` (sound targets).

## 1. The three passes (always, in this order)
| Pass | When | What to render | Cost |
|---|---|---|---|
| **A. Shot stills** | after any change to a set, character, camera or timing | one frame from the **middle** of every shot (add the **first and last** frame for shots that move a lot) | about 1 min per 25 frames |
| **B. Emotion beats** | with pass A | one frame at every emotion beat in the timeline (`panic-lab-character-emotion` §4) | in the same run |
| **C. Final file** | after every full render, before sending | a contact sheet of **one frame every 2 s** of the actual mp4 (captions included), plus a loudness reading | about 1 min |

Fix everything found in A and B **before** the full render; it costs about 13 minutes per render. Pass C still catches things the stills miss: moving cameras between the checked frames, cuts, and captions over faces.

### Commands (Short 1 as the example)
```bash
# A + B: check frames (ShortPLCheck renders PL_CHECK_TIMES: shot middles + emotion beats). Temp files on D: (C: is nearly full)
export TEMP='D:\panic-lab-work\tmp' TMP='D:\panic-lab-work\tmp'
npx remotion render src/index.ts ShortPLCheck "D:/panic-lab-work/check" --sequence --image-format=jpeg --jpeg-quality=80 --gl=angle --concurrency=1
# tile them (copy arial.ttf into the folder first; Windows font paths break ffmpeg's drawtext)
ffmpeg -framerate 1 -i element-%02d.jpeg -vf "scale=270:480,drawtext=text='%{n}':x=6:y=6:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.6:fontfile=arial.ttf,tile=6x4" -frames:v 1 sheet.jpg
# C: the final file, every 2 s, and loudness
ffmpeg -i final.mp4 -vf "fps=1/2,scale=216:384,tile=8x4" -frames:v 1 final-sheet.jpg
ffmpeg -i final.mp4 -vn -af ebur128 -f null -
```
Look at every tile. Then open single frames at full size for anything doubtful: a tile at 270 px hides small breaks.

## 2. What to check in every frame
For each frame, ask these questions in order. One "no" means the shot fails.
1. **Is the subject in frame?** The character or object the narration is talking about is visible and recognisable.
2. **Is the subject big enough?** Close-up: head 35% or more of the frame width. Medium: body 30% or more of the height. Wide or establishing: the subject still findable in 1 s (lit, contrasted, or centred).
3. **Is the camera in a legal place?** Not inside a wall, roof, hair, a tree or a character. No frame filled by one flat colour or a texture.
4. **Is nothing blocking the subject?** No post, roof edge, lamp, hand or hair in front of the face or the key prop.
5. **Do the props read?** The key prop is readable at phone size (the phone timer digits, the red cross on the bag) and doesn't read as something else.
6. **Is everything grounded?** Feet and objects touch the floor (contact shadow); nothing floats, nothing sinks, nothing passes through a fence, car, wall or another character.
7. **Does the set look natural?** No geometric primitives that read as shapes (pointy triangle grass, spiky cones, cube trees); no pattern that reads as camouflage, cheese or leopard spots; no empty void behind the set (fill it with houses, trees, sky).
8. **Do the face and body show the right emotion?** See `panic-lab-character-emotion` §5.
9. **Does the picture match the words?** The frame shows what the narration says at that moment (`panic-lab-storyboard`).
10. **Captions** (pass C): white Arial Bold 64 px with a black outline, top at y = 1320; 1-3 words; not covering a face or the key prop; in sync with the voice.

## 3. Failure catalogue (everything we have actually hit, and the fix)
| Failure | How it looked | Cause | Fix |
|---|---|---|---|
| Camera inside a wall | A frame of plain beige or siding ("Five." at 0:56 in v1) | A tracking camera followed the hero into the house | Clamp tracking cameras to the open side of walls, or cut to a new angle before the subject reaches a wall |
| Camera inside a roof | A dark brown slab across the frame (crane, shot 11) | The camera sat below the roof line | Raise it until the line of sight clears the ridge (check: camera height at the ridge's distance is above the ridge) |
| Camera inside hair | A yellow frame (POV over her shoulder) | The camera was placed behind the head on the ponytail side | Put it beside the head on the other side, above the hair |
| Subject out of frame | Grass and a tree, no hero (sneak tracking) | Look point offset from the character | Aim at the chest (pos + 2.2 up), and recompute per frame for tracking shots |
| Subject too small | A tiny hero in a huge wide (the silence shot) | Too wide a lens from too far away | Frame from behind her, high: her large in the foreground, the threat far away |
| Face cut off | Torso and hands only, in the last shot | The look point was fixed while she slid down | The look point follows the head height |
| Prop covered | The black ball hand over the timer digits | The phone sat at the wrist | Place it above the hand, toward the camera |
| Prop hidden | The phone lost in the hedge | Small, flat, the same colour as the hedge | Put it on top, scale it up (1.7), lit screen, sound rings |
| Prop misread | A thermometer read as a cigarette; hands on the blanket as buttons or googly eyes; a tear as a black star | The shape or colour matched another object | Change the shape or remove it; run the blind read test |
| Following into nothing | 0.7 s of empty sky after the throw | The camera kept tracking the phone after it left | Cut to the landing shot as the object arrives |
| Floating feet | A gap between the shoes and the floor (test 1) | The ankle height was not tied to the floor | The shoe bottom is at y = 0; check the contact shadow |
| Hidden by the backdrop | One zombie leg missing | The leg stood behind the curved backdrop | Push backdrops and set walls back; check silhouettes |
| Standing on objects | A zombie on the car roof | A random crowd placement | Exclusion zones for cars, fences, houses and paths |
| Through the fence | Zombies walk through pickets | Straight-line paths | Route paths through the gate (polyline) |
| Triangle grass | Dark spikes, "pokey" (the user's catch) | Cone tufts 0.55 high | Clumps of thin bent blades 0.14-0.23 high, 5 shades, dense |
| Camouflage lawn | Blotches seen from the high camera | Colour patches at 35% opacity | Patches at 14% or less, large and soft |
| Empty world | A flat green field behind the houses | Nothing modelled past the street | Back rows of houses and trees; fog and sky to close the distance |
| Toy look | Glossy clay figures | PBR shading | Toon ramps and bold ink outlines (`panic-lab-3d-visuals`) |
| Captions far too big | Each word filled the screen | `.srt` burned with libass scaled to a 288 px canvas | `.ass` with PlayResX 1080 and PlayResY 1920 (`captions.py`), or Remotion `Captions` |
| Caption over the face | "is you." printed across her mouth in the terrified close-up | The face was framed at the centre, and the captions sit at y = 1320 | In close-ups, aim the camera below the face so the eyes sit in the upper third |
| Tracking camera grazing a wall | The flashback frame filled by the house wall ("running back in") | The camera followed the hero to the door at a fixed offset | Clamp the camera to stay in the open yard (z ≥ 7.5 here) and aim no closer than the doorway |
| Out of memory on encode | ffmpeg "Cannot allocate memory" | C: full (245 MB free) | Temp and output on D:, `-threads 2` |

Add every new failure to this table the day it is found.

## 4. Sound and length (pass C)
- Duration equals the narration length +0.1 s, or less (Short 1: 64.45 s).
- Loudness: Shorts -14 ±0.5 LUFS integrated (`panic-lab-voice`). Short 1 v1 measured -14.1.
- Captions are in sync at three points: the first word, the big silence, the last word.
- The one big silence really is silent (no music or effects bed under it).

## 5. How to report
- Before sending any video or still to the user: list what pass C found and what was fixed. If something is knowingly left, say so in one line (e.g. "no sound effects yet").
- Send the contact sheet with the video when it helps the user see the check.
