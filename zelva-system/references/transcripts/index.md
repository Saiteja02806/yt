# Local reference audio index

## Timing exceptions

- Spy 22.968–39.937 s and Garage 49.937–59.907 s have no rough SRT coverage. Both contain sound and changing captions. Treat them as missing text. Recheck actual words on the soundtrack before reuse.
- Arena ends its last cue at 115.845 s beyond 114.948 s of picture. Garage ends at 108.925 s beyond 107.149 s. Arena also overlaps at 59.907–60.057 s. Keep the raw files intact. Re-spot on the production recording before export.
- Raw word counts underestimate coverage where text is missing. Never use these averages as Telugu speed targets.

## Rough transcripts

The five narrative Shorts have rough, locally generated English speech transcripts. These SRTs are research aids for finding phrases in the supplied videos. They are not approved captions or scripts. Whisper.cpp ran through FFmpeg with the local `small.en` checkpoint. Counts include recognition errors and the clock includes any pauses, music-only gaps, or tail.

| Clip | Raw SRT | Detected words | Words per minute across clip |
| --- | --- | ---: | ---: |
| `arena` | [arena.srt](arena.srt) | 342 | 179 |
| `spy` | [spy.srt](spy.srt) | 246 | 141 |
| `gold` | [gold.srt](gold.srt) | 260 | 156 |
| `garage` | [garage.srt](garage.srt) | 283 | 158 |
| `western` | [western.srt](western.srt) | 285 | 162 |

The five estimates span about 141–179 words per source minute. That breadth is more useful than targeting a single speed. Count syllables and mark spoken stresses separately for Telugu. Check names, dates, and words near SFX against the source. Some ASR endpoints overshoot the true container end by up to 1.8 seconds. Use the source clock and a human timing pass for production edits.

The separate `palace` file has an audio stream. Its main contribution to this study is visual. See [narration and edit](../../subskills/narration-and-edit/SKILL.md) for measured loudness of the six complete source mixes and the voice workflow.
