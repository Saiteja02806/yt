# Three-second court prompt review

[Aligned samples](prompt-review.jpg) · [Original Wan take](rama-court-3s.mp4) · [Revised prompt and alternate transition](../../subskills/video-generation-prompts/SKILL.md)

The comparison samples source F118–189 at 24 fps and output F0–89 at 30 fps. Both windows last three seconds. The generated starting image resembles the later court composition near F132, so this comparison checks the order of events. The revised prompt uses the closer starting pose and shifts the local clock accordingly.

| Local time in the comparison | Reference | Generated result | Prompt decision |
| --- | --- | --- | --- |
| 0.00–0.90 s | The court settles and the central silhouette begins to rise. | A splash appears around 0.43 s. Rama looks forward. | Remove the invented trigger. Keep the gaze on the water. |
| 0.90–1.50 s | The raised silhouette is clear against the doorway. | Rings grow across the pool while the actor stays in much the same pose. | Allow the held object and arm to move together. |
| 1.50–2.55 s | The view moves in quickly, then briefly steadies under the raised arc. | The camera advances toward a front-facing reaction. | Specify the subject's position inside the closer composition. |
| 2.55–3.00 s | The view leaves the figure and reaches ceiling light. | The last frame holds the face. | Carry speed into the overhead reveal. |

The model followed several of the submitted instructions. The prompt itself selected the wrong action and ending. The original take remains useful as a reaction test. The revised prompt still needs a moving comparison.

## Archived request

Wan 3.0, first-frame image-to-video, 3 s, 720p portrait, audio off. The first image was a JPEG derived from `D:/zelva-ramayana-pilot/mithila-court-study-v2.png`.

> Three seconds of cinematic hand-painted Indian epic animation. Single unbroken vertical shot from the supplied frame. Maintain precisely this graphic cel animation, the black sculpted curls, the ivory tilak, yellow drape, coral stone and violet diagonal shadow. At once a ripple crosses the turquoise pool and breaks the court reflections. The central kneeling young prince notices it, his eyes move subtly, then he lifts his chin clear of the foreground arc, his eyebrows draw together and his expression sharpens with quiet recognition. His shoulders rise gently with an intake of breath, hair curls and yellow drape follow and settle. The spectators turn their eyes toward him. Keep the hands and existing ceremonial prop steady. Camera begins low across the pool, glides forward, accelerates into a bold smooth dolly-in from 0.9 to 2.3 seconds, the water rim falls through the bottom edge, outer spectators leave the sides, then brake on a chest-and-face portrait for the last half second. Keep his eyes and tilak clearly visible. Stable facial features, fixed doorway and consistent cast. Silent, no speaking or text, no cuts.
