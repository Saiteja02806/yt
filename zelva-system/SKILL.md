---
name: zelva-video-production
description: Develop original vertical story videos using the Zelva narrative and painterly palace references. Use for character identity, approved shot frames, camera-led generation, Telugu narration, and clip-level quality review.
---

## Mandatory Stills-First & Zero-Paid-Spend Gate (User Rule, 15–16 Dec 2026)

- **NEVER jump straight into video generation.** Always generate ALL required starting frames (and landing/end frames where needed) FIRST, inspect them at 100% for artifacts/trajectories, and get explicit user approval on the stills BEFORE generating any video clips.
- **SEPARATE APPROVAL REQUIRED FOR IMAGES vs. VIDEO:** Approving a paid **image** model (e.g., Seedream 5.5) NEVER grants permission to run paid **video** generation (`wan3.0-video`, `reapi.ai`, etc.).
- **HARD FREEZE ON PAID `reapi.ai` VIDEO GENERATION:** Do NOT call `reapi.ai` (or any paid video API) for video generation until the user explicitly approves paid video spend again.
- **Default Quota First (No Unrequested Browser Sidebar):** Generate all starting/ending keyframes directly with the built-in **`image-generator` subagent** (default Nano Banana quota, `$0.00`). Do **NOT** open Google Flow in the browser sidebar unless the user explicitly asks to open the browser.
- **Zero-Artifact Still Gate:** Never pass a still with stray artifacts (e.g., floating debris/lines in water, overlapping props) or misaligned projectile vectors into video generation — regenerate the still via `image-generator` first.

For a narrated shot, read [Narration and edit](subskills/narration-and-edit/SKILL.md) first. Carry the exact spoken clause, its meaning, and the timed visual cue into [Video generation prompts](subskills/video-generation-prompts/SKILL.md). For a silent motion test, use the chosen reference interval and label it silent.

Start with [system.md](system.md). Before writing an image or video generation prompt for this style, load [Camera movement and momentum](subskills/camera-movement-and-momentum/SKILL.md) and use the [local archive index](references/archive/index.md) to select a reference for the shot's visual job. For close format matching, load [Format calibration](subskills/format-calibration/SKILL.md) and its measured baseline before choosing the pilot. Load the other production subskills as needed.

For the supplied palace reference, start with [Palace sequence direction](subskills/palace-sequence-direction/SKILL.md) and its diagnostic boards ([camera-beats.jpg](references/archive/palace/camera-beats.jpg), [beat1-sbs-diagnostic.jpg](references/archive/palace/beat1-sbs-diagnostic.jpg), [beat1-char-style-diagnostic.jpg](references/archive/palace/beat1-char-style-diagnostic.jpg)). Apply [Painterly palace art direction](subskills/painterly-palace-art-direction/SKILL.md) to shot images, [Diegetic audio and performance](subskills/diegetic-audio-and-performance/SKILL.md) to lip-synced character dialogue and layered SFX, and [Action sequence continuity and image validation](subskills/action-sequence-continuity/SKILL.md) to the moving take.
