---
name: hidden-hands-shot-check
description: HIDDEN HANDS ONLY. Check every generated shot and every finished video (long-form 16:9 and Shorts 9:16) before showing the user. Three passes (a still per shot, the emotion and turning-point beats, then a frame every 2 s of the final file), the questions to ask of every frame, the brightness, screen-share and face gates, and a catalogue of the failures this channel has actually hit (Episode 1, Brazil, Binance), with how to spot and fix each one, plus the voice, caption, card and file checks. Use after any change to a set, character, camera or timing, before every full render, and on every finished render. Not for Panic Lab (use panic-lab-shot-check).
---

# Hidden Hands: shot check

**User rule (15 Nov 2026):** look at every generated shot ("good-looking, broken, or any issue") and fix it before the user has to point it out.
Related: `hidden-hands-3d-visuals` (frame review gates), `hidden-hands-storyboard` (what each line shows), `hidden-hands-camera`, `hidden-hands-character-emotion`, `hidden-hands-quality`, `render-tool-choice`.

## 1. Three passes (always)
| Pass | When | What |
|---|---|---|
| **A. Shot stills** | after any change, before a full render | one frame from the middle of every shot, plus the first and last of moving shots and of every fly-through |
| **B. Beats** | with A | stills at each emotion beat and at the **turning point** (`hidden-hands-character-emotion` §5) |
| **C. Final file** | after every full render, before sending | a contact sheet of one frame every 2 s of the actual file, with captions or cards; the loudness; that every frame decodes |

Render check stills with `npx remotion still` (or a check composition that maps frame i → shot i) and **`--gl=angle`** (NVIDIA). Point `TEMP` at D: while C: is nearly full. Final-file sheet:
```bash
ffmpeg -i final.mp4 -vf "fps=1/2,scale=216:-1,tile=8x4" -frames:v 1 final-sheet.jpg
ffmpeg -i final.mp4 -vn -af ebur128 -f null -
```

## 2. Every frame: the questions
- **Approved look (U, 17 Nov 2026):** set the still beside `knowledge/visuals/img/approved-lit-world-cabin.png` at the same size. Check: heads cream and shaded (not glowing), no ink on props or sets, no small white or black blobs, light falloff on walls, shadows under props, brightness 100-115. Recipe: `hidden-hands-asset-design` §0. Main characters wear layered outfits (inner layer showing, lapels or trims, 3D tie or accessories, no white blobs) like `knowledge/visuals/img/approved-cooper-outfit-front.png` (`hidden-hands-character-design` §6).

1. **The subject the narration names is in frame and readable** (a face is in frame in 75% or more of shots).
2. **It's big enough, not too big:** default Shorts framing is medium (head about 25-35% of the width, the set around the person). A close-up (head 35%+) only on an emotional turn, at most one per beat (17 Nov 2026 reference comparison, `hidden-hands-character-design` §5b). Long-form medium 12% or more.
3. **The camera is legal:** not inside a wall, desk, screen or character; no frame of one flat colour; no empty move (every move starts and ends on a subject).
4. **Nothing blocks the face or the key prop** (a laptop lid, shades, a monitor edge, a hand).
5. **Props and text are right:** every number, name and date on screen matches the case file and the script; the money is in US dollars; no misspellings; **no channel name or branding inside the video**.
6. **Grounded and solid:** no floating feet or props; no furniture merged into other furniture (the Brazil lobby chairs); no z-fighting flicker (two surfaces on one plane); no props popping in or out at word cuts.
7. **The light is good:** run `python .claude/skills/video-logic-check/looks.py <video> <Short.tsx>`. Every shot passes the gate (no burnt white, brightness 50-152, flat area 46% or less). The whole video lands near the reference medians: brightness about 110, clipped white about 2%, flat about 20%, contrast 55-65. Villain-world faces lit with a coloured key light; no 3+ shots in a row with a brown or orange cast.
8. **The world is rich:** at least 6 props per set; no flat area over 10%; no primitive box buildings (the Episode 1 failure).
9. **People act:** the emotion reads in the blind test; hands grip what they use; an action lands on its verb.
10. **Picture matches words;** **screens and laptop UIs under 20% of shots** (Binance was about a third).
11. **Format:**
    - **Long-form:** black text cards are allowed (about 8-13% of runtime, typed in sync with Mike), captions go in an `.srt`, not burned in.
    - **Shorts:** no black cards; captions burned in (Arial Bold 64 px, white with a black outline, top at y = 1320, 1-3 words).

## 3. Failure catalogue (this channel's real mistakes)
| Failure | Where | Fix |
|---|---|---|
| Primitive backgrounds, loose characters | Episode 1 | Build from the reference frames (`knowledge/visuals/`, memory note hidden-hands-visual-references); dense sets |
| An empty camera move through pavement, wall and grass | Brazil v5, 0:07 | Cut instead; every move starts and ends on a subject |
| Merged furniture (chairs through the desk) | Brazil lobby | Check the silhouettes of every prop group; offset or remove |
| A thin world, box buildings, floating yellow tags | Brazil | Story text lives in props (newspapers, signs, screens) |
| A same-looking cast, small in frame | Brazil | Distinct hats and colours; characters 30-60% of the frame height |
| No on-screen captions | Brazil Short | Burn in Binance-style captions |
| Shaking from timed bounces; a stop-then-whip camera; props popping | Brazil drafts | One spline per run (`hidden-hands-camera`); persistent world state |
| Z-fighting flicker | Brazil | Offset surfaces by 0.05-0.1; supersample 1.5x |
| A floating tool beside an open glove | Brazil pickaxe | Ball hand gripping the tool, parented to the hand |
| Screens in a third of the shots | Binance | Act the moment out with people; screens under 20% |
| Villain world too dark (74) | Binance | Coloured key light, more props, brightness 100 |
| Characters barely act | Binance | Walk-ins, reactions, an expression change every 2 s |
| The turning point undersold | Binance | Close-up, reaction cut, punch-in and sound hit on the stressed word |
| One metaphor repeated (vault coins four times) | Binance | Vary it or cut it |
| Corrupt frames 912-934 | Binance Blender run (OneDrive sync) | Render outside OneDrive; check every PNG decodes before assembling |
| A whole video re-rendered in Blender for almost no gain (about 2 h) | Binance | Choose the tool first (`render-tool-choice`) |
| Captions far too big when burned with ffmpeg | (Panic Lab, same pipeline) | Use `.ass` with PlayRes 1080x1920, or Remotion `Captions` |

Add each new failure to this table the day it's found.

### From the ATM Short (Episode 4, 16 Nov 2026), all caught by the user or the check
- **Object poking through another object** (the ATM on its side covered the car roof): check that anything placed inside or through something fits its space.
- **Character walking through an object** (the officer went through the parked car): every walk follows waypoints around objects; check from a top view.
- **Prop scale mismatch** (the ATM was knee-high): props in metres need `PROP_SCALE`; check a still next to the cast.
- **Camera inside a wall, a car or the diner, or behind a head:** place cameras against the written set layout and look at one still per shot before the full render.
- **Flat close-up panels** (the camera so close to the ATM it read as a beige wall): keep enough of the object in frame to recognise it.
- Full recipe and what worked: `knowledge/craft/ep04-atm-takeaways.md`.

## 4. Sound, voice, file (pass C)
- **Voice:** Mike only, levelled per section; Shorts -14 LUFS; long-form about -16 to -14.
- **Music** 10-12 dB under the voice; one sound effect per visual hit; the music drops out just before the biggest reveal.
- **Length** matches the voice; no black frame at the start or end.
- **Captions** in sync at the first word, the turning point and the last word.
- **The file plays,** the right size (1080x1920 Shorts; 1920x1080 or 2560x1440 long-form), every frame decodes.

## 5. Report
Before sending: say what pass C found and what was fixed, plus anything knowingly left (e.g. "music not mixed yet").

## Episode 5 (D.B. Cooper) failures, 16 Nov 2026
- **Seat backs hide seated people.** In a plane cabin, a low camera sees only the seat back of the row in front. Put the camera above the seat backs at the aisle, about 1.5-2 m in front of the face (3/4 front), or just behind the front row's seat back looking down. Toon heads are 0.6 m wide, so the camera must stay at least 1.5 m away for a face shot.
- **Hand actions below seat-back height are invisible.** Raise the hand (arm 'up') so the prop (a note) shows above the seats, and scale story props up so the text reads.
- **Straight-down cameras flip.** A camera looking almost straight down at a ticket or paper can spin the picture upside down. Offset the camera 0.2 m to one side so "up" stays fixed.
- **Painted text on lathe UVs (the airline name on the fuselage) came out rotated 180°.** Always crop and read the name on both sides of the plane.
- **Portrait framing is narrow.** Two people 1 m apart do not fit a close shot; frame one, or pull back.
- **Check every still at 60% of the shot, and recompute frame numbers from the start times; never type them by hand** (one still landed in the wrong shot).
