# Six-source skill audit · 12 December 2026

All six original MP4 hashes matched their manifests. All 13,015 frames decoded in sequence. Each frame index and archived time agreed with the source rate within 1 ms, and the listed sheet existed. Visual review sampled the full span of each clip, all 61 bookmarks and additional frames around disputed cues. Audio streams were decoded and rough subtitle coverage was checked. A complete listening pass and word-level transcription remain open.

Frame IDs start at zero. See the [archive](archive/index.md), [bookmarks](bookmarks.csv) and [timing exceptions](transcripts/index.md#timing-exceptions). Use the test in each row when reviewing a new take.

| Skill | Reference evidence | What to test |
|---|---|---|
| [Format](../subskills/format-calibration/SKILL.md) | Spy F0/84/168 uses yellow words and graphic silhouettes. Palace F0/84/168 uses patterned light and caption-free depth. | Choose the visual treatment separately from storytelling pace. A Telugu palace voiceover does not imply yellow captions. |
| [Identity](../subskills/character-identity/SKILL.md) | Spy F0/168/2511 retains a sharp black fringe. Western F120/960/2270/2436 changes age and then medium. | Compare fixed hairline and face landmarks within a scene. Mark deliberate age jumps and mascot substitutions before judging drift. |
| [World](../subskills/visual-world/SKILL.md) | Gold F84/276/792/1988 returns to the pink storefront. Garage F72/1416/1451 repeats the lit door. | Match the sign, opening and shadow side across returns. Keep the location recognizable with the lead masked. |
| [Palace art](../subskills/painterly-palace-art-direction/SKILL.md) | Palace F0/48/69 separates warm cloth, cool stone and white flowers. F166 retains hard brow shadows against softer architecture. | Inspect the face crop and phone-sized silhouette. Keep broad shadow shapes and reserve tiny highlights for metal and flowers. |
| [Keyframes](../subskills/keyframes/SKILL.md) | Palace F10/20/32 separates lean, stand and raised palm. Arena F2754 still shows the pair, F2755 is black. | Reject an opening that already shows the climax. Select the last useful image independently of file duration. |
| [Body motion](../subskills/motion-and-momentum/SKILL.md) | Gold F1160/1176 shows a continuous stream accumulating in the palm. Arena F720/767/850 shows approach, shared effort and changed space. | Show how the action changes the object or the setting. Check the halfway state and final result. |
| [Camera](../subskills/camera-movement-and-momentum/SKILL.md) | Palace F59/65/76 changes front to profile to back. F84/103/116 enlarges the pool. F132/145 holds the room while the central pose changes. | Track the braid against the throne, then the pool against the doorway. Keep the quiet acting beat between accelerations. |
| [Palace sequence](../subskills/palace-sequence-direction/SKILL.md) | F186 is in transit, F189 shows partial gold, F192 shows the circle, F203 shows the fish, F228 isolates the eye. | Check that viewers see the whole design before the close detail. Preserve the upper-right entry. |
| [Action continuity](../subskills/action-sequence-continuity/SKILL.md) | F132 shows court reflections. F192–203 shows the ceiling. | Keep the pool plane and overhead plane distinct. A fish reflection insert requires a separate authored view. |
| [Narration](../subskills/narration-and-edit/SKILL.md) | Garage F1451/1470/1534 transfers attention between people via a photo. Gold F2076/2100/2154 shows price, cost, ratio. | Time the evidence to the relevant spoken clause. Keep the ratio hidden until both numbers can be compared. |
| [Prompts](../subskills/video-generation-prompts/SKILL.md) | For a silent extract starting at palace F132, F154 is +0.92 s, F180 +2.00 s, F189 +2.38 s, F192 +2.50 s. | Give each change a visible starting condition and destination. With narration, remap the event order to the recording and check the result at playback speed. |
| [QA](../subskills/reference-audit-and-qa/SKILL.md) | Spy F611 and Garage F1310 show captioned events within gaps in the rough transcripts. | Never infer silence from missing text. Inspect the neighboring frames, review sound and mark unknown wording explicitly. |

## Acceptance record for the next take

Record the source range, approved start image, intended change, exact spoken phrase, intended cue, first visible clue, first understandable clue, reaction end and handoff into the next shot. Measure the difference between the chosen cue and the corresponding event in the final edit. Review once muted for causality and once with the recording for timing. A silent study can pass visual review only.
