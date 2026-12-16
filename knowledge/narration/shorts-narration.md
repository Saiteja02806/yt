# How the reference Shorts are narrated (transcribed and measured 14 Nov 2026)

Source: `D:\reference videos`, transcribed locally with Whisper (model saved at `C:\Users\chund\.cache\whisper\ggml-small.en.bin`). Lines are paraphrased; only short fragments are quoted. Whisper miscounts a few words, so treat the numbers as plus or minus 5%.

## Measured
| Video | Length | Words | Pace (wpm) | Median sentence | Silences over 0.4 s |
|---|---|---|---|---|---|
| Ricks: railroad gaps | 65 s | ~232 | ~214 | 7 words | 0 |
| Ricks: fired in Japan | 60 s | ~226 | ~224 | 16 words | 0 |
| Ricks: gold mine | 61 s | ~237 | ~233 | 8 words | 0 |
| 2D: rich and poor (chicken) | 73 s | ~254 | ~208 | 8 words | 0 |
| 2D: pirates and cruise ships | 90 s | ~297 | ~197 | longer, explainer style | n/a |
| 2D: Alexander's water | 35 s | ~114 | ~195 | long | n/a |
| **Our Brazil Short** | 95 s | 265 | **170** | 6 words | 0 over 0.8 s |

**We were about 25% slower than every reference.** A Short at their pace would tell the Brazil story in about 72 s, or fit about 350 words in 95 s.

## How a Ricks script is built (all three follow this)
1. **Line 1 is a strange action, already happening.** No date, no place, no "In 2005". Someone cuts gaps into a railroad every 39 feet. Someone fires a shotgun loaded with gold into a mine wall. "It's impossible to get fired in Japan, but companies found something way worse." The viewer must ask "why?" within 3 seconds.
2. **Line 2 or 3 starts the explanation with a plain connector** ("You see, ...") and gives the stakes in one sentence: two companies racing, a buyer coming tomorrow.
3. **One unnamed hero with one clear want.** "He", "his boss", "the rich guy", "the expert". No names, no dates, no place names, almost no numbers (one or two that matter: 39 feet, ten years).
4. **A doubter or rival says he is wrong,** in a short spoken line ("You're wrecking my railroad!"). The rival seems to win in the middle.
5. **Time passes in one line** ("Then summer comes and something weird happens").
6. **The twist is physical and visible,** and it reverses who was right.
7. **The last line is the payoff image and the video ends on it.** No summary, no moral, no "the rest is still out there". The railroad kicks sideways as a train rolls on. Real gold, ten feet past where the last man gave up.
8. **Present tense throughout.** Short dialogue lines are acted, in the narrator's voice or a character voice.
9. **No gaps.** Zero silences over 0.4 s; music and effects fill everything.

The 2D explainers differ: they open with the question as the title ("Why don't pirates attack cruise ships?"), then give numbered reasons ("The first reason is speed"), each shown on a board or gauge in the scene. That shape suits "why" topics; the Ricks shape suits stories.

## What our Brazil script did differently (and why it felt slower)
- Opened with a date and a summary ("In 2005, a gang stole...") instead of a strange action in progress.
- A gang, not one hero. Nobody to follow, nobody doubting him.
- Many numbers and facts (3.5 tonnes, 4 m, 70 cm, 80 m, 1 m, $70M, $400,000, 11 cars, 2008, 115 years, 133 people).
- Ended on a wrap-up (sentences and totals) instead of the payoff image.
- 170 wpm, with 0.18 s gaps between sections.

## Rules for our Shorts scripts
- 200-230 wpm when voiced; 210-240 words for 60-65 s. Generate Mike takes and keep the fastest natural one, then atempo to target if needed.
- Line 1: a strange action in progress, under 15 words, no date or place.
- One hero, one want, one doubter. Roles, not names.
- At most 3 numbers in the whole script.
- 2-3 short spoken lines for characters (Mike voices them, per channel rule).
- The twist must be something we can show.
- Stop on the payoff image. Sources and dates go in the description.
- True stories still need every claim sourced in the case file; simplify the telling, never the facts.


## Reference set 3 (added 17 Nov 2026; transcribed with the ffmpeg 8.1 `whisper` filter + `ggml-small.en.bin`)
How to transcribe again: in `C:/Users/chund/.cache/whisper` run `ffmpeg -i "<video>" -vn -af "whisper=model=ggml-small.en.bin:language=en:destination=out.srt:format=srt" -f null -`. Transcripts stay in scratch.

| Video | Length | Words | wpm | Shape | Numbers |
|---|---|---|---|---|---|
| Napoleon faced an army alone | 58.6 s | ~201 | ~206 | Real history as a Ricks story: action+threat hook, "You see, a year earlier" map, forward in time, a famous quote, the irony payoff, end on the image | 1 |
| The instinct that makes you crash | 59.4 s | ~218 | ~220 | Fix-and-fail ladder (arrow, crashes double, tow-truck man profits, sheriff crashes, chops tree, hits stump), mechanism named at about 75%, end on the mechanism | 2 |
| The prisoner who fed the wall | 65.8 s | ~201 | ~183 | Absurd act + mockers escalating in threes, the hero silent until one line, the antagonist executes the plan, physics reveal at about 90% | 3 |
| What if humans aged backwards | 68.3 s | ~214 | ~188 | What-if with an age counter ticking every 4-6 s, each beat a reversed milestone | ages only |
| What if you caught a shooting star | 98.1 s | ~332 | ~203 | "You" hook on a known thing, numbered problems, a "Not all of them" twist, a real discoverer, a callback ending | several |
| Our Ep 5 (D.B. Cooper) | 70 s | ~229 | ~196 | Facts in time order, the mystery left open, ends on the Cooper Vane callback | about 8 |

Lessons are in skill `hidden-hands-shorts-script`, Part 2, "Reference set 3".
