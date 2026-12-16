# LOCKED (user, 15 Nov 2026)
- Voice: Mike, Eleven v4, built section by section with timed pauses (`voice-v2/build.py`), levelled to -14 LUFS.
- Final audio: `narration-final.mp3` (64.3 s), word timings in `narration-final.json` (copy of narration_mike_v2).
- Captions: `captions.json` / `.srt` / `.ass` (71 cues, Binance style), built by `captions.py` from these timings.
- The plan below was the first emotion plan; the user found heavy tags overdone, so the final uses only three light tags and pacing.

# Emotion, voice and captions plan (zombie medicine Short, 15 Nov 2026)

Script: `script-final.md`. Voice is generated **section by section** (as the Binance voice was, in `voice-build/`), so each part gets its own emotion. The sections are then joined with set pauses and levelled to the same loudness.

## 1. The emotional journey (what the viewer should feel)
| # | Section | Viewer feels | Voice | Pace | Sound under it |
|---|---|---|---|---|---|
| 1 | Hook: "Your house is surrounded... medicine is outside." | Dread: "that's bad" | Low, close, serious. Not dramatic: a calm voice telling you something terrible. | Slow, about 150 wpm | Wind, a far groan, low drone starts |
| 2 | Stakes: fever, dropped bag, twenty steps | Worry: "you need it" | Softer, a little tired, like it is your own sick body | 150 wpm | Drone; one weak breath |
| 3 | Rule: "can't see well... they hear everything. One sound, and they all come." | Fear of noise | Drops to a near-whisper on "they hear everything"; "they all come" flat and heavy | Slower, a pause before "One sound" | Everything goes quieter |
| 4 | Question: "So how do you get it?" | Curiosity: "what would I do?" | Lifts slightly, a real question to the viewer | 0.8 s pause after | Clock tick (2 beats) |
| 5 | The idea: phone, timer, throw | A spark of hope: "clever" | Focused and quick, each action a small beat | Faster, about 175 wpm | Phone beeps (timer), throw whoosh |
| 6 | Decoy: lands, rings, every zombie turns, walks away | Relief creeping in | Quiet, almost amazed on "Every zombie turns" | 160 wpm | Ringing far away, shuffling feet moving off |
| 7 | "The yard is empty. Now you go." | Nerves: "go now" | Urgent whisper on "Now you go" | Short pause before "Now" | Soft creak of the door |
| 8 | Steps: "Ten steps. Fifteen. Twenty. You grab the bag." | Held breath | Whispered counting, each number a step; "You grab the bag" a small win | Steps on the beat of footsteps | Soft footsteps on grass, ringing far |
| 9 | "Then the ringing stops." / "Silence." | Shock: the floor drops | Flat, quiet; "Silence." almost no voice | **1.0 s of total silence after "Silence."** | ALL sound cuts out |
| 10 | "Now the only sound out here is you." / "Every zombie turns around." | Cold fear | Barely above a whisper, slow | Slow | One heartbeat, a creak |
| 11 | "And they run." | Panic | Sharp and sudden, a step louder | Fast | Groans burst in, running feet |
| 12 | "You run too... Ten. Five." | Racing, breathless | Out of breath, rushed, getting louder | Fastest, about 190 wpm | Heartbeat fast, feet close behind |
| 13 | "You fall inside and slam the door." | The peak | The loudest line, a gasp in the voice | Fast, then stop | Big door SLAM, then silence |
| 14 | "You made it." | Relief | A long breath out, soft and warm, quiet | Slow, 0.6 s pause before | Calm warm tone, wind fades |

**The shape:** quiet dread, then hope, then hush, then panic, then release. Contrast is what makes emotion: the silence at section 9 makes the run at 11 feel loud, and the slam makes "You made it" feel like a breath.

## 2. Voice script with ElevenLabs v3 tags (one block per generation)
Use light tags only (from the Hidden Hands lesson: heavy tags sound fake). The line breaks and "..." control the pauses.

```
S1  [serious] Your house is surrounded by zombies. And your medicine is outside.
S2  [tired] You have a high fever. You dropped the bag last night, running back in. It's lying in the yard... twenty steps from your door.
S3  [hushed] Zombies can't see well. [whispers] But they hear everything. ... One sound, and they all come.
S4  [curious] So how do you get it?
S5  [focused] You take your phone. You set a timer for ten seconds. And you throw it as far as you can.
S6  [quietly] It lands across the street. Then it starts to ring. Every zombie turns. And they walk toward the sound.
S7  [whispers] The yard is empty. ... Now you go.
S8  [whispers] Ten steps. Fifteen. Twenty. ... You grab the bag.
S9  [flat] Then the ringing stops. ... [whispers] Silence.
S10 [whispers] Now the only sound out here is you. Every zombie turns around.
S11 [urgent] And they run.
S12 [breathless] You run too! Twenty steps back to the door. Ten. Five.
S13 [panicked] You fall inside and slam the door!
S14 [relieved] [exhales] You made it.
```

Join gaps: 0.25 s between most sections; 0.8 s after S4; **1.0 s after S9 (true silence)**; 0.15 s between S11-S13 (no air during the run); 0.6 s before S14.

## 3. Captions (the same as the Binance Short)
The Binance style, copied from `episode-03-binance/ep03-caption-style.json` and `Captions` in `ShortEngine.tsx`:
- Arial Bold, 64 px at 1080 wide, white, with a thick black outline (10 px stroke).
- **Lower-middle: top at y = 1320 of 1920**, centred.
- 1-3 words per caption, timed to each word from the voice's word timings (`captions.json`, like `ep03-captions.json`).
- Burned in for the Short.
- Line breaks follow the voice, and never split a phrase like "twenty steps".
- At "Silence." the caption shows alone and holds for the silent second; no caption while there's no voice.
- Optional from the Panic Lab guide: yellow on key words (MEDICINE, SILENCE, RUN). It's off by default to match Binance; turn it on only if the user wants it.

## 4. Still to decide
- **The voice:** Mike is the Hidden Hands voice only. Panic Lab needs its own narrator. The plan is to test 2-3 ElevenLabs voices on S3, S9 and S12 (the whisper, the silence, the panic) and let the user pick.
