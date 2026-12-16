---
name: reference-audit-and-qa
description: Index local video at native frame timing and review original generated narrative shots for identity, spatial continuity, action, voice timing, and delivery quality.
---

# Reference indexing and quality review

Run an overview before trying to explain why the shots work. Sample the entire clip at regular intervals. Open native frames around starts, endings, fast motion, occlusion, and suspected edit boundaries. Preserve the frame numbers and timestamps for every observation. See the [native archive](../../references/archive/index.md).

## Reference record

Consult the [six-source audit](../../references/skill-audit.md). Verify each bookmark against the actual frame and check nearby frames before assigning onset. Flag uncovered voice ranges and endpoints beyond picture duration. A visible caption establishes on-screen wording only.

Log `source_id`, native FPS or VFR, native frame interval, shot size, camera direction in screen space, foreground/midground/background landmarks, changing action, fixed identity anchors, what is revealed, and timing relative to the voice. Use an uncertainty value such as `observed`, `plausible`, or `unknown` when evaluating whether movement comes from a camera, animation, editorial crop, or generated transformation.

1. An identical silhouette moving across static set edges suggests actor motion. A near edge moving more than a distant edge is evidence of traveling through depth. Uniform scaling can be a digital crop or a generated approximation. A cut can masquerade as a whip if you skip the adjacent frames.
2. Use RGB/histogram candidates to locate possible boundaries. Check the actual neighboring thumbnails or full-size images. Count structural edits from confirmed boundaries. Count internal reveal changes separately.
3. Preserve the true last encoded frame and the last usable story frame. Check for tail black, holds, and crossfades before selecting an end-frame reference. Align reference sound with decoded timestamps. Treat automatic transcript times as hypotheses until checked with the voice.
4. Borrow shot grammar and lighting relationships. Make original character and environment reference assets. Review an unrelated camera proxy and discard it if a provider begins copying its content into the output.

## Review an authored shot

| Finding | Check | Correction |
| --- | --- | --- |
| Face, eyes or hair drift | Compare face crop and outline at start, midpoint, and cut | Edit the anchor, reduce obstruction or scene complexity, or shorten the take |
| Clothing or accessory changes | Compare seams, patterned regions, and which side carries the accessory | Lock with easy-to-read costume shapes and the approved outfit crop |
| Scene melts during a push | Track two static landmarks and the horizon through the whole move | Remove optional endpoint, shorten shot, or use layered camera staging |
| Hand looks detached | Inspect open hand, first contact, full grip, and release in adjacent native frames | Improve the pose and object placement in stills. If the model fails repeatedly, composite the action independently |
| Reveal appears too early | Play the final phrase and scrub the exact first reveal frame | Move the shot boundary or reveal cue with the voice unchanged |
| Repeated frame, black tail, unintended cut | Inspect native index, first/last light or alpha, and repeated patterns | Trim to the last intended frame and join on matching action or a clean edit |
| Style gets shiny or too flat | Compare edge weight and materials on representative crops | Adjust just the asset or light that is out of lane |
| Voice is rushed or buried | Check voice-only timing and listen to the mixed export at normal speed | Preserve important pauses and duck the music and sustained effects |

For a risky take, view frame 0, midpoint, end, both cut sides, and consecutive frames around the fastest motion, contact, or direction change. Play the final edit at phone size once muted and once with sound when audio review is available. Apply the requested caption version. Use ffprobe to verify dimensions, frame count and duration, and decode the final file. File validity, visual quality, and audio synchronization are distinct checks.

## Reference comparison before full production

Use the supplied visual reference for the selected look. A clip from another visual direction can still help assess a specific edit or action. Label the comparison windows, source times, and playback speeds.

For the first motion test, watch the decoded pictures side by side at equal portrait size. Identify what initiates the move, what becomes visible during the move, and what changes for the character or prop by the end. Compare the actor or prop against a stationary set landmark so a crop or parallax effect cannot pass as performance.

For a physical reveal, review muted and name the trigger, the transfer and the result using only the picture. If the mechanism has two similar ropes, levers, or other connections, the picture must distinguish their roles at the payoff. If a required link or reaction is missing, rate the take as an animatic and retest the hardest beat before extending the sequence. Keep the current narration available for the later timing check.
