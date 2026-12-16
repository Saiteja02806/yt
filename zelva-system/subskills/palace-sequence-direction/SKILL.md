---
name: palace-sequence-direction
description: Direct palace animation from the supplied notmad42 clip. Use for Rama court stills, character consistency, continuous-looking camera moves, model inputs and review of generated footage.
---

# Direct the ceremony as a sequence

Open the [16-frame camera sequence](../../references/archive/palace/camera-beats.jpg), [four character crops](../../references/archive/palace/character-treatment.jpg), [tested comparison](../../references/archive/palace/court-comparison.jpg), and the **Beat 1 side-by-side diagnostic** [beat1-sbs-diagnostic.jpg](../../references/archive/palace/beat1-sbs-diagnostic.jpg). The [source record](../../references/archive/palace/source.json) identifies the exact MP4. Frame IDs are zero-based, 24 fps, 241 frames. Verify a disputed moment using the [native frame index](../../references/archive/palace/frames.csv). Load [Diegetic audio and performance](../diegetic-audio-and-performance/SKILL.md) alongside this skill whenever dialogue or SFX drive the beats.

## The 45–60° Dual-Keyframe Angular Budget Rule (Zero Hidden Cuts)

In [beat1-sbs-diagnostic.jpg](../../references/archive/palace/beat1-sbs-diagnostic.jpg), feeding `wan3.0-video` a front throne start frame and a 180°-reversed corridor end frame in a single 4-second clip caused **three hidden internal hard cuts** (`0.75→1.50 s`, `2.25→3.00 s`, `3.00→3.80 s`) instead of a continuous camera orbit.

- **Hard limit per dual-keyframe (`[start, end]`) clip:** Keep camera rotation under **`45–60°`** and shot-size change within **2 steps** (e.g., Wide → Medium Close-Up, OR Over-Shoulder → Corridor Wide). Never bridge a full 180° turnaround in one 4 s `[start, end]` pair unless the end frame is a close foreground wipe.
- **Zero-cut 4-Arc Chaining Blueprint for recreating a 10 s `notmad42` oner:**
  1. **Arc 1 (`0.0–2.2 s`, 3–4 s gen trimmed):** Throne Wide → King Medium Close-Up (`0°` rotation, pure dolly-in + rise). King grunts, stands, raises hand, shouts *"Let the swayamvar begin!"*
  2. **Arc 2 (`2.2–3.8 s`, 3–4 s gen trimmed):** Last clean frame of Arc 1 (or King+Princess 2-shot) → Behind Princess's jasmine braid whip-wipe (`end` = braid exiting bottom-left revealing red carpet & round turquoise pool at eye level, NOT bird's-eye!).
  3. **Arc 3 (`3.8–7.6 s`, 4–5 s gen trimmed):** Pool Corridor Wide (last frame of Arc 2) → Slow glide over pool (5 suitors lined up BEHIND the pool facing camera, archer raising bow while looking DOWN into water) → Fast push-in on archer's lowered eyes.
  4. **Arc 4 (`7.6–10.0 s`, 3–4 s gen trimmed):** Whip-tilt blur up into dark indigo ceiling with spinning golden fish wheel & flying arrow → Macro close-up of arrow piercing the fish's eye.
- **Explicit anti-cut prompt lock:** Include *"ONE continuous unbroken camera move with real foreground parallax; ZERO hard cuts, ZERO teleporting angles, ZERO magic glow."*

## Stage what the viewer learns

Draw one plan of the hall before requesting images. At one end place the dais and the standing attendant beside it. Across the aisle put the round pool, the far court and a doorway behind the central figure. Mark the overhead ornament separately. The lens travels past the attendant and looks back across the hall. Reuse the central carpet as the direction cue. The distant court grows out of a small patch of sunlight. Its actor becomes readable after the pool.

| Source frames | What the picture does | Where a new take should begin and land |
| --- | --- | --- |
| 0–28 · 0.00–1.17 s | Brief seated anticipation. The lean is visible by F10. He rises through F14–18 and stands by F20, before the palm lifts. The throne remains easy to locate. | Start with weight resting on the seat, full feet and space above. Let the actor lead the change. |
| 29–52 · 1.21–2.17 s | A raised palm and face grow rapidly against the sun emblem. The red sash changes shape under a patterned shadow. | Follow the gesture into a closer pose. Keep the attendant available off the right edge. |
| 53–84 · 2.21–3.50 s | The ruler leaves left. We see the attendant’s front, profile and back in succession. Her dark braid and white garland sweep across the foreground. | Travel around her. Preserve the side of her hair ornaments and the direction of the departing shoulder. By the exit the aisle is visible. |
| 85–117 · 3.54–4.88 s | The red runner points into depth, then passes below frame. The round pool rim expands and clears the lower edge. | Advance along the same aisle. Begin with a distant group, land with water beneath the court. Keep the doorway behind the central figure. |
| 118–153 · 4.92–6.38 s | Travel slows. Five people read across the pool. Flanking figures lean, look or hold still while the center silhouette changes. | Give the audience time to see the lowered gaze and the reflection. The surrounding faces direct attention inward. |
| 154–179 · 6.42–7.46 s | A short, strong approach crops out most of the court, then the framing steadies near the face. | Start wide enough to see the group. Land with the brow, tilak and raised silhouette legible together. |
| 180–191 · 7.50–7.96 s | The viewpoint sweeps upward. The face clears during the sweep. A sliver of gold is already visible at the right edge by F189 and the circle enters by F191. | Let the movement carry the eye from below toward the upper right. Allow blur only in transit. |
| 192–240 · 8.00–10.00 s | The whole gold fish ornament becomes readable against dark ceiling stone, then the view closes on the eye. The result stays readable as the framing continues to change. | Show the whole ornament before the detail. End on the visible result and hold it through the last usable frame. |

The scene changes its dominant color with the viewpoint. The dais has indigo height, red floor and a single amber shaft. Across the water a coral wall and large diagonal shadow frame the group. Overhead, dark blue makes hammered gold legible. Keep the light source coherent as the visible wall changes.

## Adapt the user’s Rama brief

Preserve the requested Rama identity and the fish motif. The older lotus was an invented alternative. The reference already has the court figure holding the bow when he becomes legible. A pickup and a dedicated reflection insert need extra coverage. Treat those as additions to this imagined retelling. The source clearly shows the court in the water. A clean reflected fish close-up is an editorial choice.

For a 10-second adaptation keep the source's change of attention. If the pickup and reflection both need independent screen time, give the court more of the opening or use the 20-second version. For 20 seconds, budget 0–4 s for the royal gesture and pass, 4–7 s for travel across the pool, 7–11 s for the pickup and change of expression, 11–14 s for the water clue, 14–17 s for the return and release, and 17–20 s for the overhead reveal and response. Preserve the speed of the foreground pass and upward sweep. Put the extra time into acting and recognition.

## Prepare image inputs

1. Choose the frame's job. For a court view use frames 124–143 for composition and 167 for face treatment. Supply those observed images as visual guidance when the image service supports it. Label each role. A previously generated fantasy illustration carries its own style drift. Reuse only its separately verified features.
2. Create an original Rama portrait and approve the treatment at the same face height as frame 167. Then make a group view and check it against frame 132 at equal portrait width. Save a plain full-bleed first image for each take. Keep the numbered boards out of the video model’s first-frame field.
3. Record which information each frame withholds. A pre-pickup image needs a visible starting state. A mid-action frame belongs later. The ceiling detail stays outside the court wide. A reflection insert has a matching silhouette and water surface, with its physical landmarks on the correct side.
4. For each move save the intended first, most exposed and landing compositions. Generate moving footage from an approved single start frame where the action can land freely. Use an end input only on a supported route with compatible geometry. Split a large viewpoint change at a passing foreground edge if a generated take distorts the room.

## Direct and review motion

Use [Video generation prompts](../video-generation-prompts/SKILL.md) to convert the selected frame interval into local timing. The court example begins at F132. Check the [previous take](../../pilots/mithila-pool/prompt-review.jpg) for the difference between a reaction ending and a continuing move.

Example for the foreground pass, with the first image already showing the attendant at the edge of the dais.

> The ruler finishes his gesture. The camera glides past the attendant on the right, revealing her profile and then her flower-wrapped braid. The white flowers and shoulder sweep left across the foreground as the red aisle opens ahead. Continue moving forward along the carpet, bringing the pool rim into the foreground. The distant seated court stays centered under the warm diagonal patch. The attendant keeps her place beside the throne. Preserve the architecture and the direction of travel.

Review at native speed, muted first. Locate the seated-to-standing change, front-to-back foreground pass, rim crossing, moment of relative stillness, approach, upward sweep and final readable hold. Match the exit direction and approximate speed on both sides of each seam. Cut at the actual matching poses. Avoid restarting every clip from a dead stop. Inspect face and prop continuity on both sides of any blur. A frame that is sharp but reveals the ending early fails staging. A strong still remains a still until the returned video passes these checks.

Review the reference and the result at equal width. Record the first failed beat and its actual time. Correct that input before commissioning the rest. [Image review](../painterly-palace-art-direction/SKILL.md) · [Continuity](../action-sequence-continuity/SKILL.md)
