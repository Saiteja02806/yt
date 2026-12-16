# Casino sample mistake log

## YT-20261125-CASINO-SAMPLE-01 — 25 November 2026

- Observed in the first 14.3-second export. The temporal check flagged a dense repeating pattern across the new turning card from 7.0 to 8.5 seconds. The two reused security shots exceeded the project highlight limit, and the reused shuffler shot exceeded the flat-area limit. The expected result was a readable rotating edge and a consistent grade across the insert and retained shots.
- Impact. The card print could shimmer at smaller playback sizes. The source monitor highlights and flat shuffler background reduced visual consistency.
- Evidence. The first export's seven-shot review and flicker maps place the largest new motion flags within the printed pattern. The frame metrics measured 28.27% and 28.45% clipped white in the two security shots and 48.1% flat area in the shuffler shot. The three new shots passed the static look gate.
- Cause. The new card uses a high-contrast repeating print that slides across screen sampling positions during its turn. The source video already contains bright monitor panels and broad, uniform table colors. The detector also flags intentional motion in other retained shots, so its results require visual review.
- Correction and status. Adjust the rotating material's high-frequency contrast, soften it through the shutter interval, and keep the edge guide sharp. Grade the retained shots for the export and rerun the decode, temporal and visual checks. Final verification pending.
- Prevention. Review animated fine print at native and reduced sizes, including the peak speed of the turn. Compare source and final exports shot by shot to identify inherited issues. Inspect the temporal maps in context before classifying a flag as a rendering defect.

### Local verification, 25 November 2026

- The corrected export applies a simulated shutter to the moving print and retains a sharp edge guide. The largest detected cluster in the turn fell from 2,562 to 235 dense pixels. Residual motion flags remain in the print and in the reused shots. The frame strips show the thin edge moving from the right to the left with the card fully in frame.
- Highlight compression eliminated the security shots' clipped-white threshold failures. The first security shot and the shuffler still exceed the flat-area threshold. Those reused backgrounds are OPEN for final production quality. All three new shots passed the local shot-level color and light checks.
- The exact delivered export decoded end to end. It is 429 frames at 30 fps, 1080 × 1920, with stereo AAC at −14.0 LUFS and a −1.8 dBFS measured true peak. Full-reference quality comparison remains OPEN until the source reference is identified.

## YT-20261125-CASINO-SCRIPT-PRIORITY — 25 November 2026

- User clarification. The user wanted to understand the references' story ideas, script and delivery, with visuals serving those choices. The sample focused on improving the explanation shots within an existing script and reused its delivery. The user clarified the priority and supplied the reference library location after receiving the sample.
- Impact and cause. The earlier sample demonstrated an animation and editing technique while leaving the intended idea and script comparison open. The decision to reuse the script treated the earlier request for a quality sample as a visual production benchmark. The exact comparison reference was unidentified at that point.
- Correction and status. Reviewed the supplied library and documented examples of premise, doubt, clue, reveal, delivery and visual payoff in [the library cross-check](../knowledge/narration/secret-sauce/SECRET-SAUCE.md#library-cross-check--25-november-2026). A new recorded script and its audience response remain untested.
- Prevention. Establish the idea, the audience's question, the payoff and the narration beats before selecting visual work for a quality demonstration.

## YT-20261127-CASINO-TELUGU-CLARITY · 27 November 2026

The owner reported that the Telugu v2 script was confusing. Review found that the dialogue did not tell a new listener why the accomplice selected some cards, and the London detour introduced a second casino while the first puzzle was open. V3 states why those cards matter, repeats the same-card request at its payoff, follows the clipped pattern through the shuffle, and limits the narration to one casino. The court ending distinguishes returning winnings from the possible card-price refund. Script timing verified at about 65 seconds with pauses and zero line flags. First-listen audience comprehension remains open. For future rewrites, check that a listener can answer which cards were turned, why the clue survived, and who could pay the amount in the ending.
