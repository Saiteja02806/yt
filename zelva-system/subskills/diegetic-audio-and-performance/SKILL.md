---
name: diegetic-audio-and-performance
description: Direct lip-synced character dialogue, vocal anticipation, and layered cinematic SFX choreography for painterly palace and epic animated sequences (modeled on notmad42). Use alongside palace-sequence-direction and video-generation-prompts whenever characters speak or act on screen.
---

# Diegetic audio, speaking, and sound-design choreography

Inspect [beat1-sbs-diagnostic.jpg](../../references/archive/palace/beat1-sbs-diagnostic.jpg) and listen to the source MP4 (`notmad42`, 10.04 s) before designing any epic palace shot. Unlike offscreen-narrated Zelva explainers, the `notmad42` palace format is **sound-first and diegetic**: character voice, body effort, crowd reactions, and metallic impacts drive the emotional rhythm and hide camera handoffs.

## Measured sonic timeline of `notmad42` (10.04 s)

| Time | Sonic layer | Physical / camera lock | Why it works |
| --- | --- | --- | --- |
| `0.00–0.85 s` | Deep royal war-drum hit + heavy cloth rustle | King leans forward and pushes off the throne | Grounds the weight of the body before a single word is spoken. |
| `0.85–1.15 s` | Short vocal anticipation grunt (*"Huh!"*) | King finishes standing and draws breath | Prevents "robotic instant-TTS" feel; signals physical exertion. |
| `1.15–2.40 s` | Booming, theatrical, lip-synced dialogue: *"Let the swayamvar begin!"* | Camera pushes in tight on King's raised hand and mouth | Exact mouth open/close synced to stressed syllables (`Let` / `swa-yam-var` / `be-GIN!`). |
| `2.60–5.00 s` | Epic Indian brass/horn fanfare + swelling strings | Camera whips past the princess's jasmine braid down the red carpet across the pool | Music swell bridges the 180° spatial reveal and sells palace scale. |
| `5.40–6.50 s` | Diegetic rival suitors' mocking snicker (*"Heh-heh-heh"*) + wood/bowstring creak | Slow glide over pool as archer kneels and lifts the bow overhead | Gives background characters life without cutting away from the hero. |
| `7.20–7.70 s` | **Brief sonic dip / held breath** + taut string tension | Fast push-in on archer's intense lowered eyes | Silence right before impact makes the release feel 3× sharper. |
| `7.70–9.50 s` | Sharp bowstring **twang** → arrow **whoosh** → heavy metallic **CLANG/THUD** → court gasp/cheer | Whip-tilt up to dark ceiling → macro arrow piercing golden fish eye | Impact lands cleanly on the macro hit frame; crowd cheer resolves the tension. |

## Rules for character speaking & lip-sync (Wan 3.0 native audio & post-mix)

1. **Always include a pre-line physical beat (`0.3–0.8 s`):** Never start a clip with the mouth already mid-word on frame 0. Have the character lean, inhale, grunt, or turn their head first so the lip-sync locks onto a clear onset.
2. **Keep spoken lines short and percussive (`3–6` words per 4 s clip):** Put the exact spoken line in quotes in the video prompt and name the vocal timbre, age, and emotion (e.g., *"in a deep, gravelly, commanding royal baritone: 'Huh! Let the swayamvar begin!'"*).
3. **Lock mouth visibility during dialogue:** Never whip-pan away from a speaking character mid-word. Finish the last stressed syllable (`be-GIN!`) BEFORE the camera whips past the foreground occluder.
4. **Silence non-speaking characters explicitly:** In ensemble shots (court across the pool), specify *"the hero's lips stay closed in focused silence while the rival prince to his left chuckles mockingly."*
5. **Separate native-audio clips vs. offscreen VO clips:**
   - **Diegetic epic mode (`notmad42`):** Let `wan3.0-video` generate synchronized dialogue + room acoustics + primary SFX natively, then sweeten or bridge music across clip seams in FFmpeg (`loudnorm` target `-14.5 LUFS`, `-1.5 dBTP`).
   - **Offscreen VO mode (Zelva / Telugu explainer):** Mute/strip generated Wan audio (`-an` in FFmpeg) so unsolicited background piano/music never clashes with your recorded narration.

## Pre-generation audio checklist

- [ ] Is every clip's primary sound event (drum, spoken line, snicker, twang, clang) mapped to a specific shot-local timestamp?
- [ ] Does the speaking character have `>= 0.5 s` of physical anticipation before the first word and a full word finish before any whip-pan?
- [ ] Is there a `0.3–0.5 s` sonic dip / breath hold right before the climax impact?
- [ ] If stitching 3–4 clips, is a continuous room-tone or musical bed planned in post to glue the seams?
