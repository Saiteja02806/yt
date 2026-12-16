# Format baseline from the supplied clips

Use this profile when choosing and reviewing production settings. The samples describe the finished pictures and sound. They leave the original font, render stack, camera rig, prompt, and exact edit timeline unknown. Treat numbers as measured local samples unless marked as a proposed production setting.

## Two sets of visual evidence

| Feature | Illustrated story | Painterly palace |
| --- | --- | --- |
| Source format | Five 9:16 clips, 100.17–114.95 seconds, at 24 or 24000/1001 fps | One 9:16 clip, 10.04 seconds, at 24 fps |
| Faces and edge hierarchy | Dark, legible outer contour, thinner internal features, flat color and directional shadow. Recognizable hair and clothes carry shape across scale changes. | Softer internal edge, fuller face and body shading, distinctive gold and fabric silhouette against dim blue architecture. Reserve sharp edges for the principal figure and near detail. |
| Environment | Painted set with fixed architectural cues. Prioritize an identifiable doorway, window, post, sign, or counter over small detail everywhere. | Near objects and carpet, room depth across the pool, recessed arches and lattice. The light pattern and surface response help the viewer read distance. |
| Editorial grammar | Establish person or place, then push, cut, or use an insert to show physical evidence. Return to a recognizable motif at the payoff. | Establish the gesture, use occlusion and a path through the room to change focus, then finish at a concentrated material detail. |
| Audio and graphics | Voice carries the story. Brief yellow English caption groups appear in all five samples. The measured complete source mixes vary from −17.38 to −9.27 LUFS. | The reference contains an audio stream. No captions are visible in the reviewed native frames. Its usefulness here is visual. |

Keep depth cues and the light source playable across shots. Hold off on heavy sharpen, full-frame texture, large bloom, and indiscriminate camera shake. Judge texture at delivery size. The small screen should retain the face, clue, direction of motion, and near/far separation.

## Caption geometry

Measured from two exact decoded frames per narrative clip, scaled to 360 × 640. Each caption was checked visually. The approximate center and median fill were estimated from a yellow-pixel mask in the caption band. Compression, moving scenery and mask edges influence the swatches. The percentage is vertical distance from the top. These are observed examples, not font metrics.

| Clip | Native frame IDs | Approx. center | Example fill |
| --- | --- | ---: | --- |
| `arena` | 1187, 1978 | 79% | `#DDA80A` |
| `spy` | 779, 1475 | 80% | `#D6A604` |
| `gold` | 48, 2076 | 83% | `#D3B31C` |
| `garage` | 1067, 1499 | 79% | `#DEA705` |
| `western` | 1080, 2436 | 80% | `#D8A604` |

For a captioned draft, start around **80% of frame height**, use a bold warm-yellow fill and dark edge, and fit one short phrase at a time. Choose the outline and text size on a phone-size preview over light and dark footage. Move a cue when it covers the clue or collides with interface overlays. For Telugu, shape a complete phrase and preserve word and grapheme clusters. Keep a clean master and a separate editable caption track when the brief wants captions. The workspace's earlier caption-free delivery is a distinct export choice.

## Reference moments to calibrate against

| Native evidence | What to compare on a new sample |
| --- | --- |
| `spy` frames 62 and 168 | Scale of the lead in the aisle versus the closer view. Same hair and color cues. Stable architectural rhythm through the scale change. Frame 204 shows a different character, so stop the comparison before that boundary. |
| `gold` frames 312, 324, 360 | Medium at the counter, hand/pocket detail, and bottle in the foreground. Compare story clarity across a sequence of shot sizes. |
| `gold` frames 1140, 1176, 1188 | Bottle tipped toward a hand, visible stream, and material held in the palm. Both the motion path and destination remain readable. |
| `gold` frames 2076 and 2100 | Selling price and purchase cost shown at different scales. Each clue gets enough screen space to read. |
| `garage` frames 1451 and 1499 | Phone emphasis and a new setting. The recurring object helps establish the relationship across the change. |
| `palace` frames 56–118 | Foreground figure clears, then the carpet and pool lead toward the new focal point. Watch relative movement of near and far shapes and keep the floor coherent. |
| `palace` frames 224–240 | The result holds at macro scale. Inspect the finish on metal and which areas retain a sharp edge. |

Use the [archive](archive/index.md) to resolve those frame IDs and inspect neighboring frames. The frame inventory and candidate transitions cannot separate hard cuts, reframing, in-shot story beats, and caption changes automatically. When timing a new episode, log changes in those categories separately. The supplied PDF's motion proportions and average picture-change rate are author claims, so they should not drive the edit as fixed rules. For audio source-level numbers and production mixing, see [Narration and editing](../subskills/narration-and-edit/SKILL.md).
