---
name: narration-and-edit
description: Write, time, and finish an original narration-led illustrated short. Use for English or Telugu scripts, voice alignment, picture beats, sound, optional captions, and release review.
---

# Narration and edit

Write one question the opening image makes the viewer want answered. Choose the object, change, or reaction that answers it. Plan a middle beat that changes the viewer's understanding. Record the audio clock before committing render durations. Produce a complete narration-led animatic from stills or rough clips and use it to identify the expensive shots that truly need generation.

## What the references show

Review notes here come from burned-in English cues and sampled frames unless an audio transcript is separately marked verified in the reference archive. A subtitle can approximate a spoken line and can also be abbreviated. Count pacing from the aligned narration. The palace clip has an audio stream and no visible caption in the sampled pictures. Its presence alone does not identify the audio as narration.

| Reference and time | Editorial pattern | Transfer to an original story |
| --- | --- | --- |
| `arena`, 0:00–0:08 | Several short caption units carry one unexpected premise. The picture alternates subject scale and gives the rival subject a distinct image. | Present the contradiction across one or two breaths. Establish only the people or objects needed to read it. |
| `spy`, 0:00–0:07.5 | The caption advances through contrasting clauses while the center figure moves from a medium view to the aisle wide and returns to tighter framing. | Maintain sentence momentum across changing picture scale. With a strong visual hold, several caption units can pass before an edit. |
| `gold`, 0:12–0:17 and 1:23–1:35 | Curiosity shifts to a bottle and the face holding it, then later onto legible price figures and their ratio. | Show the receipt when the voice mentions it. Give a fast pair of numbers enough time to compare and build exact numerals in the editor. |
| `garage`, 0:57–1:05 | The attention shifts from a feeling to a photo, a receiver, then back to the original image. | Turn an abstract feeling into a visible decision. Leave an identification cue, such as color or an image, across the location change. |
| `western`, 1:35–1:45 | A jump to a contemporary crowd changes the meaning of the recurring character silhouette. The later lines explain that connection. | If the ending jumps in time, show the visual link early and use the last line to close the opening question. |
| `palace`, 0:00–0:10.04 | The viewer's attention moves from the seated figure through the hall to a metallic detail without readable caption text in the sampled pictures. | A purely visual hook can work if composition, movement, and a clear result are enough to explain the beat. Use the muted pass to check it. |

The supplied PDF's approximately 160 WPM, 1–4 word captions, and approximately 1.8 seconds per visual change are claims to test, with English language and the reported corpus in mind. They can seed an initial edit. In the observed `spy` aisle passage, for example, several clauses animate over a sustained setup. Caption changes and scene cuts are separate timestamps.

The downloaded mixes varied materially in an FFmpeg `loudnorm` analysis. Figures below are integrated loudness and true peak for the complete files, including any music and effects. They do not isolate the voice. The high peaks in the `spy` and `gold` copies are a reason to meter the new output separately.

| Source | Integrated LUFS | True peak dBTP |
| --- | ---: | ---: |
| `arena` | −16.78 | −1.96 |
| `spy` | −9.27 | +2.58 |
| `gold` | −15.81 | +0.98 |
| `garage` | −17.33 | −0.67 |
| `western` | −17.38 | −1.29 |
| `palace` | −16.63 | −0.62 |

## Script and voice

Check the [known transcript gaps](../../references/transcripts/index.md#timing-exceptions) before spotting. Log three separate times for every reveal — movement begins, clue first enters, clue becomes identifiable. Choose which of these the spoken word cues. A reveal may start before the noun if its meaning stays hidden. When a line deliberately promises a later answer, record the delay and the intervening visual question.

1. Build the beat sheet with the contradiction, necessary context, first proof, escalation, and payoff. Give each line one main clause or image. Move a line forward if the next shot already explains its meaning. Replace an abstract claim with something the picture can show. If a title calls a story factual, trace claims back to evidence. Mark original folklore or fiction according to the episode's context.
2. Silence-test the script. Check whether an unfamiliar listener could name the subject, say what happened, and explain why the reveal matters. Check whether the first line offers an image plus an open question. Place a genuine action, clue, or consequence in a flat middle passage. Keep the final line focused on the inference the last image supports.
3. Use an owned or cleared narrator. For voice generation use direction attached to short passages, with a readable hook, a quieter setup, a deliberate reveal word, and a short result hold. Dialogue can use the same narrator or an explicitly approved voice for each speaker. Retain the clean source, revised take, and exact final mix. Use WAV or lossless intermediate audio where useful, with 48 kHz practical for video editing.
4. Lock the chosen take first. Align words or clause boundaries from the actual audio via a local transcriber, waveform, and manual correction. Record start and end values on the audio clock. The first voiced syllable, decisive verb, noun reveal, and line end need separate markers. Music spikes and ambience can fool a silence detector.
5. Assemble picture around the words. For an action, allow anticipation under the earlier words, place visible contact by the important verb when that helps comprehension, and leave the result on screen. For an identity reveal, align the naming word and visual reveal, or reveal the clue first to let the viewer infer the identity. Do a normal-speed watch to decide which reads.

## Telugu adaptation

- Write how a fluent Telugu narrator speaks. Start with the physical object and its odd behavior. Prefer short clauses, ordinary words, and subject repetition where the cut changes people. Translate meaning and timing locally. English WPM is a rough planning aid only because word boundaries, syllable density, and name length differ.
- Speak the intended form of numbers, kinship terms, honorifics, names, and place names before finalizing the script. Add pronunciation hints in the voice or alignment sheet. Correct transliterated names using the supplied script and playback. Keep each line understandable without needing the English reference.
- Example original three-beat progression. “దీపం వెలిగించగానే… చినిగిన పటం వెనకో గుర్తు కనిపించింది.” Then “ఆ గుర్తు గదిలోని పాత తలుపు మీద కూడా ఉంది.” Close with “ఆ పటం దారి చూపించలేదు. ఏ తలుపు తెరవాలో చూపించింది.” Check the voice against the first appearance of the mark and the matching mark on the door.
- Fit the take to the approved pacing by editing picture or recording a tighter read. Tempo adjustment is a controlled option if a small change keeps a natural cadence. Record the factor and apply it to the alignment clock. Check breath, consonants, and final vowels before approving the mix.

## Reusable beat sheet

### Send the meaning to the video prompt

Before choosing a starting image, write one row per spoken idea. Keep the original words in script order. Attach the verified recording and its edit revision. For a draft, mark all estimated times provisional. When the recording differs from the script, use the actual spoken order and flag any change in meaning.

| Record | What the prompt writer needs |
| --- | --- |
| Voice | Offscreen narrator, on-screen speaker, or silent study. Name the person who speaks separately from the person in view. |
| Meaning | Exact clause, plain-language paraphrase, who acts, what changes, where they look, and what must stay hidden. Preserve negation, uncertainty and contrast. |
| Timing | Take ID, timeline in/out, decisive word and onset, pause or emphasis, earliest allowed reveal and result hold. Include any lead-in trimmed from the generated clip. |
| Picture | Opening state, visible proof at the cue, reaction after it, and the transition into the next clause. Allow a sentence to span shots and a shot to carry several phrases. |

For Telugu, read the entire clause before committing to a visual. A late verb or negative ending can change the meaning of the preceding words. For “తాడు మాత్రం కట్టే ఉంది” keep the knot visible and untouched through the ending. A close-up of a hand tying the rope would change an existing condition into a new action.

Pass the row to [Video generation prompts](../video-generation-prompts/SKILL.md#translate-narration-into-action). Reuse the same row at final review. Check that the first readable evidence falls on the intended phrase, that pauses have room, and that a later cue stays hidden until its intended reveal. When voice spacing changes, update the affected rows and recalculate local timing before reuse.

| Delivery time | Spoken cue | Picture starts on | Visible proof and hold | Track notes |
| --- | --- | --- | --- | --- |
| Example 0:00–0:02.6 | The light reveals a mark | Apprentice and lantern, then the map lifts | The tear lights up on the word for the mark, then holds | Voice first with soft room tone |
| Example 0:02.6–0:05.0 | The same mark is on the old door | Cut from map tear to same shape on a fixed door | Repeat silhouette and scale long enough to compare | Place touch sound on contact |
| Example 0:05.0–0:08.2 | The map shows which door | Tilt from mark to apprentice's recognition | Let the reaction finish after the last word | Small musical resolution under voice |

Use one row per story beat with shot IDs, approved audio take, displayed speaker, transition handles, captions when requested, and file path. Maintain editable sound, voice, and picture tracks so localized or caption-free variants can reuse the approved picture timing.

## Finish and check

- Source fits the use. Confirm the narrator, music, ambience, and effects are cleared for the planned release. Place effects on physical events and keep beds low during speech. For a first compact social master, test near −14 LUFS integrated and keep a sensible true-peak margin such as −1.5 dBTP, then listen on a phone. Verify actual output values with a meter.
- Caption options follow the brief. For a clean version, keep the text overlay separate and switch it off at export. For captioned Telugu, use a tested font with complex-script shaping, check ligatures, wrap at phrase boundaries, and check on a phone including the platform overlay safe area. Use short phrase units and keep the caption clear of the proof. Compare the first frame after each caption transition against the voiced text.
- Run with audio on and off once. Confirm the first and last narration words survive the encode, the key nouns and action match the frame, voices remain intelligible during effects, and the reveal has time to register. Confirm duration, full decode, caption presence or absence, and audio timing in the final file. Reuse the approved audio stream as-is where practical if a picture-only revision keeps the same clock. Label any unreviewed output or unresolved timing issue.
