# Vertical animated story production system

Use the [six-source skill audit](references/skill-audit.md) to select visual evidence, check transcript exceptions and separate a source match from a scripted adaptation.

Use the attached media to study how visual staging, camera movement, and narration work together. Make a new story with original characters, sets, and composition. The output of this system is a sequence of approved shot frames and editable video clips that can be assembled into a complete vertical short.

## Pick the visual direction

When the user points to the supplied palace MP4, open the [camera sequence](references/archive/palace/camera-beats.jpg) and [character crops](references/archive/palace/character-treatment.jpg) first. Use [Palace sequence direction](subskills/palace-sequence-direction/SKILL.md) for that format. Its moving viewpoint, ensemble staging, graphic character drawing and painted backgrounds belong together. Treat the narrated Zelva episodes as a separate option. The older bell study and its lotus adaptation are project history. Start new work from the user's chosen source and story.

| Direction | Use for | Keep consistent |
| --- | --- | --- |
| Illustrated story | Stories with multiple locations, recurring characters, and a spoken payoff | Ink contour, drawn faces, relatively flat skin planes, painted sets, readable costumes, warm and cool separation |
| Painterly palace | A ceremonial scene where surface, depth, and scale carry much of the story | Brushwork, fabric folds, engraved metal, stone relief, lattice light, clear silhouettes and parallax |

The courtroom image and ten-second palace clip belong to the second direction. The five Zelva Shorts demonstrate the first. Both benefit from motivated motion and consistent design, but they use different face shading, texture density, and lighting. Choose one direction for the episode and attach a one-page palette and material sample. Use the [measured format baseline](references/format-baseline.md) for framing, caption position, edit patterns, and native frame examples. Use [Format calibration](subskills/format-calibration/SKILL.md) when comparing an original sequence against those traits.

For a palace-style video generation brief, use the supplied palace MP4 as the visual and movement reference. Use a still as the first frame of an image-to-video job and obtain the main acting and camera movement from the returned clip. Reserve still sequences and camera proxies for planning and review. If video generation is unavailable, keep the output status open and record the provider error. [Ayodhya palace motion test](pilots/ayodhya-bell/palace-motion-v1.md)

For painterly palace imagery, use [Painterly palace art direction](subskills/painterly-palace-art-direction/SKILL.md) to match character treatment, lighting, cloth and composition before approving image inputs. For a 10–20 second sequence involving a handled prop or a reveal across a reflection, use [Action sequence continuity and image validation](subskills/action-sequence-continuity/SKILL.md) to plan the transitions and validate the images and generated footage separately. [Mithila production skills and handoff](pilots/mithila-pool/skills.md)

## Intelligence needed

| Decision | Needed capability | Evidence the system has it |
| --- | --- | --- |
| Story and hook | Understand causality, stakes, audience knowledge, and when a reveal becomes clear | A one-sentence premise, one readable opening image, and a payoff that answers the opening question |
| Visual analysis | Compare faces and hair across angles, distinguish character motion from camera movement, and detect occlusion or changes in continuity | Timestamped notes on start, middle, and end with the identity and set landmarks marked |
| Generation | Render the locked design across angles and follow a short shot-level action | Head, eyes, clothes, props, set geometry, and end pose survive an inexpensive pilot |
| Editing and audio | Time visual information to actually spoken phrases, use momentum across cuts, and detect unintelligible speech or duplicate sound | A clocked recording, an edit decision list, and a normal-speed check of both the captions-on and clean delivery variants if requested |
| Production judgment | Diagnose whether a failure is in the asset, frame, motion, model mode, or cut | Retry one failed variable and record the evidence for the revised decision |

Use a multimodal reasoning model for shot decomposition and visual consistency checks, an image model for identity and composed stills, a video model for motion, and deterministic tools for timestamping, assembly, and verification. Human judgment matters most at the approved cast, the first-second hook, and the final payoff. A higher model tier is justified only when the same controlled tests show measurably better results.

## Workflow and handoffs

Choose the clock before writing the prompt. For narration, use [Narration and edit](subskills/narration-and-edit/SKILL.md) to map the approved take to visible events, then use [Video generation prompts](subskills/video-generation-prompts/SKILL.md) to express them in shot-local seconds. The reference supplies the visual treatment and rhythm. A script-only draft has provisional timings. A silent motion test can follow source time directly. [Three-second court prompt comparison](pilots/mithila-pool/prompt-review.md)

Before prompting an image or video model for this style, read [Camera movement and momentum](subskills/camera-movement-and-momentum/SKILL.md) and select a relevant interval from the [local reference archive](references/archive/index.md). Record what to borrow from its framing or movement. For standalone artwork, use the still composition guidance. For animated shots, author a path with entry, travel, reveal, and exit before generating the start still.

1. **Story and sound.** Draft a hook, setup, escalating evidence, reversal, and a final image. Mark factual claims when the video is presented as true. Record or obtain the approved voiceover, fix the final take and language, and mark actual phrase starts, evidence words, and pauses. Load [Narration and edit](subskills/narration-and-edit/SKILL.md).
2. **Cast.** Generate approved full-body, three-quarter, profile, and facial expression references. Lock head shape, hairline and part, brows, pupil behavior, garments, jewelry, handedness, and change states. Keep the face identity consistent across expressions. Load [Character identity](subskills/character-identity/SKILL.md).
3. **Sets and props.** Build a clean plate or mapped set for each recurring location. Keep identifiable points, a stable floor plane, doors/windows, lighting direction, and camera-side geography. Add foreground objects that can provide parallax without hiding the story clue. Load [Visual world](subskills/visual-world/SKILL.md).
4. **Shot stills.** Create the precise opening image of each generated take from the approved references. Use a midpoint to verify a complicated trajectory. Set an end image only when the next shot requires an exact pose, continuity seam, position, or area of negative space. Load [Keyframes](subskills/keyframes/SKILL.md).
5. **Generate motion at pilot quality.** Prompt one main action and carry the camera path drafted for the still into the video prompt. Specify whether the move settles or carries speed into the cut. Use lower-resolution drafts. Keep the best usable portion, stage a fresh anchor for a change in layout, and use a cut for a discontinuous event. Load [Motion and momentum](subskills/motion-and-momentum/SKILL.md) for acting and prop contact and [Model selection](references/model-and-trend.md) for input roles.
6. **Assemble against the voice.** Preserve the narration clock and original clip timestamps. Keep editable narration, music, ambience, foley, and caption layers. Color-match character and set across consecutive clips. Add captions when requested, using the [measured profile](references/format-baseline.md#caption-geometry) as a starting point and checking that the text clears the clue. Build exact numbers or signs in post when the model redraws them.
7. **Verify and export.** Use [Reference audit and quality review](subskills/reference-audit-and-qa/SKILL.md). Check the delivered encode from start to end. Record what was verified and where a limitation remains.

## Model and mode choice

- **Images.** Test Nano Banana 3 for original character sheets, plates, and targeted revisions. Save approved stills as immutable assets. Use a consistent identity reference and edit just the element that failed. [Google DeepMind image model family](https://deepmind.google/models/nano-banana/)
- **Default video pilot.** Use HappyWan **Frames** with the approved first still. Choose 9:16 with the source still and check the returned frame dimensions. Pilot an original 4–6 second take at the lowest useful resolution for the face and hands. Add the end still only if its exact landing matters. [HappyWan Frames API](https://open.higgsfield.ai/models/alibaba/happy-wan/image-to-video/api-reference)
- **Camera example.** HappyWan **References** is a separate route and can accept video guidance. Test an original proxy with different characters and surroundings. Check actual first-frame similarity before using the route on continuity-critical shots. [HappyWan References API](https://open.higgsfield.ai/models/alibaba/happy-wan/reference-to-video/api-reference)
- **If endpoint fidelity fails.** Compare against a documented first-and-last-frame mode such as Veo 3.1, or compose the critical hand/prop interaction and camera with original layered art on a deterministic stage. Check the selected provider's supported input combinations and repeat the same pilot. [Google Cloud Veo 3.1](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/veo/3-1-generate)

The attached PDF reports the author's experiments. Its recommendation to combine an exact opening frame with a motion-reference clip has to be checked against the specific route because the public HappyWan Frames and References contracts differ. The samples provide no conclusive model provenance for each original edit. [Higgsfield product guide](https://higgsfield.ai/blog/happy-wan-on-higgsfield)

## Required shot record

Use a row in the shot ledger per take or keep the same fields in JSON. Link to the actual saved assets so another editor can reproduce the decision.

```yaml
id: S04
clock_seconds: [10.20, 14.70]
narration_cue: 'The bell rang before anyone touched the rope.'
voice_mode: offscreen_narrator
timing_status: illustrative
cue_on_timeline_s: 11.10
cue_word: rang
cue_in_generated_take_s: 0.90
change_the_viewer_must_see: 'The bell moves while the tied rope and the keeper’s empty hands stay visible. A petal jumps on the rim.'
mode: illustrated-story
asset_ids: [bellkeeper-v2, courtyard-day-v1, bell-v3]
placement: 'Face in upper right; bell and petal in central third.'
start_frame: S04-start-v2.png
midpoint_target: 'Near post passes camera; petal lifts; face stays unblocked.'
end_state: 'Petal settles and keeper looks at the rim.'
end_frame: optional
continuity: 'Same hinge, bell rim, light direction, left-to-right screen direction.'
state_before: {bell: still, rope: tied, petal: on_rim}
state_after: {bell: ringing, rope: tied, petal: settled_on_rim}
continuity_link: 'Carry the tied rope and location into the next insert.'
camera:
  path: 'Truck right at chest height. Near post drifts left faster than the arch.'
  entry: 'Build speed gently from a near-hold.'
  reveal: 'Post clears bell on the spoken cue.'
  exit: 'Settle on the bell and hold through the reaction.'
camera_study: 'palace frames 56–118, foreground clearance and depth only'
audio: 'Narration from approved mix; one bell tail under the short pause.'
provider: 'Record exact model version, resolution, mode and seed if returned.'
input_roles: {start: S04-start-v2.png, end: null, motion_reference: null}
acceptance: 'Rim silhouette, eye line and petal behavior survive at 1×.'
```

## First validation run

Make two small pilots before budgeting a whole episode. One uses an original character and fixed room with a lateral reveal, with and without a camera proxy on supported routes. One uses an original hand and an object with a specific last position, comparing start-only against paired anchors. Keep pose, duration, action, and framing as comparable as the mode allows. On each run compare the opening and final frames, inspect at least one midpoint, watch at 1×, and save the result and reason for acceptance.

After the control tests, run the [15-second original sequence pilot](subskills/format-calibration/SKILL.md#run-a-sequence-pilot) to test continuity, pace, finishing, and how the proof reads across cuts. Score identity, set stability, action/contact, camera path, visual clarity, and boundary match on a simple 0–2 scale. Zero means broken, one means useful after repair, two means accepted. A missing character, doubled hero prop, hidden clue, reversed screen direction, or unintended cut is a failed take regardless of average. Prefer cost per accepted second over price per generated second. The system records options and acceptance criteria. It has yet to be benchmarked with paid generations.

## Assets and tools to assemble

| Asset or tool | Minimum usable item |
| --- | --- |
| Story package | Script, voice authorization or owned recording, factual sources when relevant, beat sheet, and approved timing |
| Design package | Character and expression sheets, isolated head/hair detail, costume swatches, hand and prop turnaround, and set plates |
| Camera package | Three reproducible original proxies for lateral track, push, and rise, plus a saved screen-direction map |
| Model inputs | Approved first still, optional approved end still, labelled reference images, precise duration, and access to the chosen endpoint |
| Post-production | FFmpeg and ffprobe, local Whisper or reviewed alignment, a timeline editor, licensed music and foley, a portrait monitor or phone |
| Archive | Versioned assets, provider input roles, job IDs, output files, rejection reasons, and editable project files |

## Evidence and lookup

- [Local reference archive](references/archive/index.md) maps each decoded frame to a source PTS and contact-sheet tile. The archive is for study and lookup. Generate original production inputs.
- [Reference observations](references/observations.md) describes scene progression, concrete visual landmarks, and discrepancies with the PDF.
- [Model and trend research](references/model-and-trend.md) separates documented provider features, local observations, public channel reach, and playbook hypotheses.
- [Measured format baseline](references/format-baseline.md) preserves verified source settings, caption measurements, and exact frame examples for comparing new outputs.
