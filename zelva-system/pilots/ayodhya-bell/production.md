# The bell of Ayodhya

An original vignette with Ramayana-inspired art direction. Nalin is an invented messenger. The palace bell sequence is fictional.

## Telugu narration and shot plan

| Frame range at 24 fps | Picture | Cue |
| --- | --- | --- |
| 0–52 | Push toward the engraved bell and messenger. Hold the tied red rope in view. | అయోధ్యలో గంట మోగింది. |
| 53–92 | Cut closer to the knot. | తాడు మాత్రం కట్టే ఉంది. |
| 93–172 | Track right over Nalin’s shoulder. The sandstone pillar and far hall move differently as the water channel comes into view. | నలిన్ కిందికి చూశాడు. నీరు పైకి వస్తోంది. |
| 173–243 | Show the float rise and the attached line in a close insert. | నీటితో పాటు కుండ లేచింది. |
| 244–281 | Cut back to the bell and sound the second strike. | దానికున్న తీగ గంటను లాగింది. |
| 282–359 | Return to Nalin, with the bell and water visible. Let the last line land. | అది పూజ గంట కాదు. వరద హెచ్చరిక. |

Mohan Neural supplied the temporary Telugu voice. The four clauses were laid on the 24 fps edit clock. Sentence pauses were shortened at quiet regions between words. No text overlay was applied. The two bell sounds and low background texture were synthesized for this draft.

## Image inputs and animation

Built-in image generation produced four original portrait plates. Stage assets, timed speech, and working files are in `D:/zelva-ramayana-pilot`. [Renderer source](pilot.html) · [Capture and edit](render_pilot.py)

| Plate | Prompt intent and inputs | Saved working asset |
| --- | --- | --- |
| Opening | Ayodhya-inspired water pavilion in amber and indigo. Original messenger with saffron dhoti, red double-gold sash, small tilak, dark low knot, and cloth wrap. Engraved bronze bell and stationary thick tied rope. | `opening.png` |
| Reveal | Same messenger and pavilion from his shoulder. Near carved pillar, receding teal channel, cylindrical clay float with a cream band and a fine line leading up to a guide wheel. Opening plate supplies identity and art direction. | `reveal.png` |
| Mechanism | Tighter view of the exact cylindrical clay float, cream band, eye and taut thin vertical line. Use the reveal plate as the conditioning image for prop continuity. | `mechanism.png` |
| Ending | Same face, sash, earring, tilak and ribbon in close-up. A lowered gaze, cool water, the red water mark and the bell identify the room. Opening plate supplies identity. | `ending.png` |

The connected hosted motion service did not authenticate. The video is a local WebGL 2.5D pilot. It combines depth-weighted lateral travel, framing changes, moving water, a localized float rise, and subtle clapper movement. Full-body acting, a physically continuous view of the linkage, and new views generated from a complete 3D set remain unresolved in this pilot.

## Comparison plan

The right side uses selected excerpts from Zelva’s *How He Became California’s First Millionaire*, the local `gold` reference. These match the functions of the pilot shots rather than the story content. The right side is shown with the pilot’s audio only. The separate palace reference supplied a visual bar for lighting and the foreground-to-depth move. [Reference archive](../../references/archive/index.md)

## Export and comparison checks

- The portrait master and side-by-side both decode to 360 frames at 24 fps and run 15 seconds. The portrait master is 1080 × 1920. The local render used RTX 4050 WebGL and NVENC encoding.
- Across the measured lateral move, the foreground pillar traveled about 7.1% of the frame width while the distant arches traveled about 3.3%. Zelva changes scale more quickly and uses more of the frame for character and prop action.
- Nalin’s tilak, sash, and bow carry across the edit. His final close-up changes his face shape and hair volume. Eye and body movement within a single shot are still limited. The corrected float retains its cylinder and cream band across the cut. A continuous view of the float pulling the bell remains open.
- Six sampled Telugu narration cues survived the export at their edit positions. The first bell lands with the opening cue, the float rises on its line, and the last frame holds through the flood warning. The master measures −15.0 LUFS with a −1.5 dBFS peak.

## Side-by-side review after the first delivery

**Verdict.** This is a look-development animatic. It fails the reference motion and visual proof checks. Compare acting and edit timing with the original Zelva excerpts, and compare volume, motivated camera travel and lighting with the supplied palace clip. The comparison export uses the pilot soundtrack throughout.

| Pilot time | What the two references expose | Acceptance target for the next test |
| --- | --- | --- |
| 0:00–0:02.21 | Nalin starts with his eyes up and barely changes. The bell’s small clapper movement and the camera crop carry the hook. In the palace clip at 0:00–0:02.1, the king gets up and lifts his arm, with a clear change of silhouette and framing. | Open with the rope and bell legible. Show Nalin hearing the strike, turning his head, and shifting his weight toward the knot. |
| 0:02.21–0:07.21 | The knot cut reuses the opening plate. The channel cut starts with the float fully visible and Nalin already leaning over it. In the palace clip at 0:02.4–0:05.0, the foreground figure clears and the carpet and pool lead into a newly revealed space. In the Zelva comparison at 0:04.38–0:06.25, the hand moves to the pocket as the framing gets tighter. | Start with the pillar covering the float. Follow Nalin’s eyeline as he leans and clears the obstruction. Let the camera settle on the clue. |
| 0:07.21–0:11.75 | The float lifts within the illustrated water and the line looks taut from the start. The cut back to the bell shows the thick red rope again and leaves the thin trigger line outside the frame. The Zelva bottle insert shows tilt, stream and gold landing in the palm. The palace clip follows an arrow to impact at 0:08.25–0:09.5. | Show the water raising the float, the thin line tightening, and the clapper striking as one visible chain. Keep the tied red rope distinguishable from the trigger line. |
| 0:11.75–0:15.00 | The closing portrait changes hair and face shape and stays in a lowered gaze. The water mark sits near the edge. The Zelva actor gives a visible wink while still holding the pan. | Keep the same face and show Nalin’s eyes find the water mark as the flood warning lands. Give the viewer a clear view of the water reaching the mark. |

For the painterly lane, the pilot’s flat character shading sits against densely detailed, warmly lit stone. The palace clip carries the warm key and cool shadow across the actor, fabric and room together. Use the same shadow direction and edge treatment on the character and set before adding effects.

First test the float-to-clapper beat in one short moving shot. Review it muted for a readable cause and effect, then against the Telugu cue. The complete motion and the revised pilot remain open.
