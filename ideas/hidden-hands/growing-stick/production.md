# రాత్రికి పెరిగే కర్ర

The current Short uses the [supplied Telugu script](script-te.txt) and Mike narration. The new [9:16 composition](../../../hidden-hands-video/src/growing_stick_index.tsx) has its own entry point and reuses the village kit.

## Voice and timing

- `C:/Users/chund/Downloads/ElevenLabs_2026-12-11T12_36_04_Mike - 2D & 3D POV_Storytime _pvc_s50_sim50_v4.mp3` is the original 50.364-second recording. Playback at 1.125× gives a 44.8-second composition at 30 fps with the full take.
- The dedicated audio root for the composition is `D:/growing-stick/public`. The copy named `growing-stick-vo.mp3` matches the original file's checksum. The player consumes it at the configured playback rate.
- [Shot timing, Telugu captions, and the five sticks](../../../hidden-hands-video/src/village/growing-stick-timing.mjs) start from silence boundaries detected in the MP3 and matched to the provided script. The elder's mouth opening follows the recorded level during his lines.

## Picture beats

| Approx. output time | Picture beat |
| --- | --- |
| 0:00–0:06.7 | The elder introduces the threat, then one upright stick appears in each of five hands. |
| 0:06.7–0:09.8 | Establish the temple garlands, show the gold bangle at the mouth of the pouch in close-up, then show the empty spot. |
| 0:09.8–0:16.6 | Five distinct denials, then Veerayya takes two steps and bends to search before the others. |
| 0:16.6–0:23.4 | Five equal sticks are handed out and the elder gives the rule. |
| 0:23.4–0:33.4 | Village night and a close view of the anonymous hand. The severed end separates at the sickle's cut point. |
| 0:33.4–0:39.4 | The five sticks share a common baseline. Four top edges align, with one edge lower by the length lost at night. |
| 0:39.4–0:44.8 | Reveal Veerayya (`villagerB`) only after the audience has seen the short stick. Hold on the elder for his last line. |

The cast is the elder, Ramayya, Lakshmi, Veerayya, the labourer, and Subbayya. The temple and banyan sets, pouch, sickle, and character rigs come from the village kit. The stick row has one reusable stick shape and two lengths. The night insert uses a generic hand with no face, jewellery, or matching sleeve visible.

## Local verification

The [source probe](../../../hidden-hands-video/src/village/probe-growing-stick.mjs) checks all 1,344 frames of timing and projects the row landmarks into the portrait camera. The baseline and all five tips clear the caption area. The probe checks every search frame for a planted foot and tests that its position stays fixed through the two steps. The [capture runner](capture_growing_stick.py) reads the authorized bundle from `D:/growing-stick/bundle` and verifies the RTX renderer and the encoded streams.

### Full-length RTX preview review

Reviewed the first, middle, and last frame of each shot, sampled the corrected encoded preview every half second during 1× playback, and inspected the individual sickle contact frames. Chrome played to 44.8 seconds, decoded audio, and reached the last picture frame.

| Shot | Check |
| --- | --- |
| Hook | Elder's speaking face and upright stick remain in view. The free hand gestures as the line lands. |
| Five hands | All five faces and raised sticks fit on screen. |
| Festival | The temple entrance, garland, and pouch establish the location. |
| Bangle | Close-up shows the gold ring at the opening of the pouch. |
| Empty spot | Matching tile stays visible as Lakshmi looks down and reaches. |
| Denials | All five faces fit and react in succession as the denial caption appears. |
| Search | Veerayya faces his travel direction, takes two steps, and bends to look down. |
| Handout | The elder brings the upright stick forward and Ramayya reaches toward it before the cut. |
| Recipients | Each suspect holds an equal stick with both outer faces in frame. |
| Rule | The elder gestures and the mouth changes with the recorded voice level. |
| Night | Empty courtyard and cool exterior establish the change from day. |
| Sickle pickup | The anonymous hand enters and raises the tool. The blade stays inside the frame. |
| Cut | Blade reaches the stick at 32.17 seconds. The offcut separates and stays visible. |
| Morning row | Five sticks share their baseline and are readable above captions. |
| Short stick | One tip is lower while the other four remain visible. |
| Owner | The camera shows Veerayya reacting as his name caption appears at 39.40 seconds. |
| Payoff | Close view retains the elder's face, his gesture, and the short stick. |

The preview's 44 sampled speech windows showed no measurable offset against the supplied recording at the chosen 1.125× playback rate. The frame flicker scan highlighted the moving blade edge at impact and the elder's moving lip edge during speech. Frame review traced both to their animated action.

### Final MP4

[growing-stick-te.mp4](growing-stick-te.mp4) uses 1080 × 1920 H.264 video, 30 fps, and AAC audio. Both streams run 44.8 seconds and the picture contains 1,344 frames. Chrome reported RTX 4050 WebGL and ffmpeg encoded with NVENC. The delivered copy matches the verified D: master by SHA-256. The encode passed full decode with no errors, measured −14.9 LUFS and a −1.4 dBFS true peak, and had no measurable narration shift across the 44 sampled speech windows. The frame detector marked the planned blade motion at 32.0–32.5 seconds. Visual review confirmed that cluster was on the tool's path.

Normal-speed playback of the final MP4 reached 44.8 seconds and the last picture at 44.767 seconds with audio decoding active. Chrome reported two presentation drops during the review while the file-level decoder found no missing or broken frames.

[Caption-free MP4](growing-stick-te-no-captions.mp4) was exported on the RTX 4050 from the same bundle with the caption layer disabled. The shot review and complete playback passed. The second MP4 contains 1,344 frames without decode errors and copies all 2,101 AAC packets from the captioned master with identical payloads and timestamps.

### Revised cast and sets

The visual revision gives the village cast individually tuned eyes and clothing colors. Temple shots add hung pennants, marigold garlands, and flower pots. Day and morning shots use warmer directional light and cooler fill. The night courtyard adds a lamp and a planked door, and the worktable has rounded edges and visible wood grain. The pale cloth under the shortened stick improves its visibility during the final exchange.

The revised sickle shot uses the handle's axis for finger curl and the hand's wrist transform for the forearm. The tool starts on the table, is picked up by the anonymous hand, and cuts at the original 32.17-second cue. The source probe verifies 183 closed-grip frames with zero modeled slip and checks the deformed fingers against the tabletop through the entire pickup and cut. The nearest checked hand vertex clears the tabletop by 9.0 model millimetres.

The 540 × 960 RTX preview reached the final picture at normal speed with no reported presentation drops. Opening and handout faces and props, festival and bangle framing, search steps, night pickup and impact, the five-stick row, and the final exchange were reviewed at start, middle, and end of their shots. The two highlighted frame differences were at Lakshmi's animated eye and the moving blade and grip during lift. All 2,101 original audio packets matched in payload and timestamps.

[Revised caption-free master](growing-stick-te-look-v2-no-captions.mp4) is 44.8 seconds at 1080 × 1920 and 30 fps. The RTX 4050 render and NVENC encode passed full decode with zero errors. Chrome played through the last picture at 1× with zero reported drops. The original Telugu mix matches all 2,101 audio packets and their timestamps. The final flicker scan identified one small region at the moving hand and ferrule during pickup at 27.5 seconds.
