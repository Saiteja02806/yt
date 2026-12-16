---
name: panic-lab-voice
description: PANIC LAB ONLY. How the narration should SOUND (voice, pace, pauses, loudness, emotion) and how to build it with ElevenLabs, for Shorts and long-form. Measured from the user's reference videos (the three "Zombie Outbreak" episodes and the three Ricks Shorts) and from the zombie Short voice the user locked on 15 Nov 2026. Use after panic-lab-script, before generating or changing any narration, and when the user says the voice feels flat, slow, rushed or overacted. Not for Hidden Hands.
---

# Panic Lab voice: pace, pauses, loudness, emotion

Works with: `panic-lab-script` (the words), `panic-lab-storyboard` (sound hits per shot), `panic-lab-shot-check` (pass C: loudness, silence, sync). Map: `.claude/skills/README.md`.

Read first: `panic-lab/zombie-medicine-bag/voice-and-captions.md` (the locked example) and `voice-v2/build.py` (the build script to copy).

## 1. What the references do (measured 15 Nov 2026)
Loudness by EBU R128; pace from Whisper word counts; pauses = runs of 0.3 s or more where the sound drops 10 dB under the voice level.

| | Length | Pace | Pauses per minute | Typical pause | Longest pause | Loudness | Loudness range |
|---|---|---|---|---|---|---|---|
| Zombie Outbreak R1 (long-form) | 8:12 | 168 wpm | 10 | 0.4 s | 1.9 s | -25 LUFS | 5.4 LU |
| Zombie Outbreak R2 | 7:41 | 167 wpm | 18 | 0.4 s | 1.9 s | -25 LUFS | 6.3 LU |
| Zombie Outbreak R3 | 10:02 | 159 wpm | 14 | 0.4 s | 1.8 s | -26 LUFS | 5.8 LU |
| Ricks railroad (Short) | 1:05 | 214 wpm | about 1 | 0.3 s | 0.3 s | -14 LUFS | 3.2 LU |
| Ricks Japan (Short) | 1:00 | 222 wpm | about 1 | 0.3 s | 0.3 s | -14 LUFS | 1.8 LU |
| Ricks gold mine (Short) | 1:01 | 231 wpm | about 1 | 0.3 s | 0.3 s | -14 LUFS | 2.7 LU |
| **Ours, zombie Short v1 (one take)** | 0:56 | 167 wpm | 14 | 0.3 s | 0.6 s | -19 LUFS | 6.1 LU |
| **Ours, zombie Short v2 (LOCKED)** | 1:04 | 146 wpm | 23 | 0.3 s | 0.9 s | -14 LUFS | 4.3 LU |

**What it means:**
- **Long-form references breathe.** A steady 160-170 wpm for the whole video (no speeding up at the end), a short breath (about 0.4 s) every few sentences, and a few long pauses (1.5-2 s) only at scare lines and time jumps. The voice is calm; the music and the silences carry the tension.
- **Shorts references never stop.** 215-230 wpm, no pause longer than 0.3 s, and the sound held flat and loud (-14 LUFS, range about 2-3 LU). The first 2-3 seconds sit slightly quieter (-17) and then the level stays up. They hold attention with speed, not with silence.
- **Ours sits between the two:** the user chose a slower Short with real pauses for emotion. That works for this channel's dread, but **keep the pauses few and deliberate**. v2 has 23 per minute, so on the next Short aim for about 175-190 wpm and 3-5 deliberate pauses in the whole Short.

## 2. The rules
### Voice and delivery
- **Voice: Mike** (ElevenLabs `zfc8CJQpe8Kqyl0vvCzo`), Eleven v4, stability 0.35, similarity 0.8. The user tried Callum (too slow) and Brian, Jessica and Lily; Sarah is not on the account.
- **Calm, flat, close.** Horror is stated, not performed (`panic-lab-script` §1).
- **Emotion comes from timing, not acting.** The user rejected heavily tagged takes as overdone. Use **at most three light tags per Short** (e.g. `[whispers]` on the one silence word, `[urgent]` on the chase, `[exhales]` before relief). Never one on every line.

### Pace (shape it per section, using the `speed` voice setting)
| Part | Speed setting | Target pace |
|---|---|---|
| Hook and setup | 1.0 | about 165-180 wpm, steady and clear |
| Rule / dread lines | 0.95-0.97 | slightly slower |
| The plan (the clever move) | 1.0 (never rushed: v1 sped up here to 193 wpm) | about 170 wpm |
| Counting steps, quiet sneaking | 0.95 | slow, each word a step |
| The chase | 1.1-1.12 | the fastest part, about 185 wpm or more |
| Relief line | 0.95 | slow, soft |

### Pauses (placed by hand, never left to the model)
- **Between ordinary sentences:** 0.25-0.35 s.
- **After a rule line** ("One sound, and they all come."): about 0.45 s.
- **After the viewer question** ("So how do you get it?"): about 0.5 s, so they can think.
- **The one big silence** (the moment everything stops): 0.9-1.2 s of TRUE silence, with no music or sound effects. **One per Short.**
- **Before the relief line:** about 0.6 s.
- **Inside the chase:** 0.15-0.2 s at most. No air.
- Long-form: also 1.5-2 s at every time jump (DAY N card) and after the biggest scare line in each act.

### Loudness
- **Shorts: -14 LUFS** integrated, true peak -1 dBTP, loudness range 3-5 LU (a little more range than Ricks is fine because of the silence moment).
- **Long-form: -16 to -14 LUFS**, range 5-7 LU. (The references sit at -25, which is too quiet for phones. Copy their range, not their level.)
- Level the joined voice with one measured gain plus a limiter (as `build.py` does), not by levelling each section separately (that flattens the build-up).
- Music and effects sit 10-14 dB under the voice. They duck under every line and come up only in pauses. They cut to nothing for the big silence.

## 3. How to build it (copy `panic-lab/zombie-medicine-bag/voice-v2/build.py`)
1. Split the locked script into sections at every change of feeling (12-16 for a Short).
2. One ElevenLabs request per section **with `previous_text` and `next_text`** so it flows like one read, and a `speed` per section (table above).
3. Trim each section to its spoken words (20 ms before, 80 ms after).
4. Join them with the hand-set pauses.
5. Level to target loudness.
6. Write the merged word timings, and rebuild captions from them (`captions.py`, Binance style).
7. **Check before sending:**
   - total length (a 150-word Short should land at 52-60 s);
   - pace per section;
   - the silence really is silent;
   - loudness reads -14 ± 0.5;
   - the captions are in sync at three points (start, the silence, the end).
8. The key comes from the `XI_KEY` environment variable for the run only. **Never write it into a file.**

## 4. When the user says...
| The user says | Fix |
|---|---|
| "It's flat" | Add the hand-set pauses and the per-section speed shape. Don't add tags. |
| "Too much emotion" / "overacted" | Remove tags, keep the timing. |
| "Too slow" | Raise the speed to 1.0-1.05 on the setup and plan; cut ordinary pauses to 0.2 s; keep the one big silence. |
| "Too fast" / "rushed" | Lower the speed on the plan and dread sections to 0.95; add a 0.3 s breath after each sentence there. |
| "Can't hear it on the phone" | Check -14 LUFS and that the music is 10 dB or more under the voice. |

## 5. Sound effects (learned on Short 1, 15 Nov 2026)
- Generate the effects with ElevenLabs sound generation (prompts in `zombie-medicine-bag/sfx/sfx.json`, script `gen_sfx.py`). Mix them with `sfx/build_mix.py`.
- **Place cues on the story clock** and convert them to the final voice timing by matching captions, so each sound lands on its word after any re-voice.
- **Measure every effect file first.** Raw levels ranged from -54 LUFS (wind) to -6 (ringtone), so a fixed dB gain made most effects inaudible in mix v1. Set each cue relative to Mike: hits about 3-7 dB under, beds about 12-16 dB under. Then duck the beds (not the hits) under the voice with sidechain compression.
- **Check with an effects-only stem** (`fx_stem.wav`), not the full mix. Levelling the full mix hides what the effects add. Target: the effects stem 4-6 dB under the voice (Short 1: -18.4 against -14.2).
- **The big silence is enforced:** every bed ends where the story stops (the ringing), so the stem reads about -50 there.
