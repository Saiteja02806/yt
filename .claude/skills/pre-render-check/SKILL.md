---
name: pre-render-check
description: >-
  MANDATORY before every full video render (Blender or code), both channels. Catches staging, motion, framing,
  glow and story-picture mistakes in minutes BEFORE the 20-40 minute full render, so the user never waits for a render
  and then finds mistakes. Three gates: (1) frame_probe.py reads every frame's geometry without rendering (hops,
  walking backwards, hands inside bodies, cropped heads, hidden or tiny characters, camera looking past the set),
  (2) preview_pass.py renders every frame fast at half size on the RTX and builds half-second contact sheets and a
  preview.mp4 with the voice, (3) a written frame-by-frame review against the checklist built from Episode 14's
  mistakes. Only when all three pass does the full render start. Use whenever shots are built or changed and a render
  is next, and when the user complains about re-render loops or wasted render time.
---

# Pre-render check: find every mistake before the full render

**User, 29 Nov 2026:** "We keep on making mistakes and we keep on rendering the video… we wait 20 minutes, see the
video, and again say there were a few mistakes. Before rendering, we need to check all the frames end to end carefully."

**The rule:** a full render is the LAST step, never the way to find mistakes. Every frame is checked first, with tools
that take seconds (geometry) or a few minutes (fast preview). A full render that reveals a new staging mistake means
this skill was skipped or is missing a check: add the check (section 5).

## 1. The loop

```
build shots  ->  GATE 1 frame_probe (seconds/shot, no render)  ->  fix  ->  re-probe
             ->  GATE 2 preview_pass (all frames, half size, ~5 min on the RTX)
             ->  GATE 3 frame-by-frame review of the sheets + watch preview.mp4 with the voice  ->  fix -> re-preview
             ->  FULL RENDER only the shots that changed (project rule AGENTS.md §1b: RTX, 2-3 workers)
             ->  post-render QA (video_qa.py, flicker.py, video-logic-check) — should find nothing new
```

Costs on this laptop (Ep 14, 21 shots, 2,322 frames): probe ~15 s per shot (CPU, can run while the GPU renders),
preview ~4-6 min for the whole video, full render 25-40 min. One avoided re-render pays for ten previews.

## 2. Gate 1 — frame_probe.py (geometry, every frame, no render)

```bash
for s in s01 s02 ...; do
  blender -b -P .claude/skills/pre-render-check/scripts/frame_probe.py -- "D:/<ep>/blend/$s.blend"
done | grep -E "FIND|PROBE"
```
| Finding | What it catches (each one cost us a full re-render on Ep 14) |
|---|---|
| `JUMP` | head dips/rises > 12 mm and comes back within 6 frames while standing (the beat bounce that made everyone hop) |
| `BACKWARDS` | moving > 0.15 m/s while facing away from the direction of travel (police walked in backwards, wrong rot sign) |
| `HAND_IN` | a hand inside its own torso (arms swinging through the body; stripes flickering through the arm) |
| `CROPPED` | a head cut by the frame edge for ≥ 10 frames while standing still (judge cut off in shot 2; heads out of frame in shot 15) |
| `HIDDEN` | a head blocked by an object for > 30% of its visible frames (prisoner hidden behind a guard in shot 8) |
| `FACE_AWAY` | a character shows the back of its head for > 50% of the shot (mopping away from camera in shot 6) |
| `TINY` | the biggest head is < 4% of frame height (tunnel shot: figures must fill 40-70%) |
| `VOID` | camera rays hit nothing: the camera looks past the set edge (bare grey space at the end of the arrest pan) |
Also run the build-time audits (`video-logic-check/blend_audit.py`: outline, tabletop, sameness). Every FIND is fixed
or written down as intended (e.g. "police enter from frame edge") before Gate 2.

## 3. Gate 2 — preview_pass.py (every frame, fast)

```bash
python .claude/skills/pre-render-check/scripts/preview_pass.py --blends D:/<ep>/blend --order s01,s02,... \
       --out D:/<ep>/preview --audio <episode>/voice/<narration>.mp3 --workers 3
```
Pause heavy apps first (AGENTS.md §1b). Outputs: `sheet_<shot>.jpg` (a frame every 0.5 s), `overview.jpg`, `preview.mp4`.
Measure motion on the preview: `python D:/ep14-render/motion.py <preview.mp4>` — median frame change vs Ricks 15-18;
any second below 3 inside a shot that should act is a "dead" second.

## 4. Gate 3 — the frame-by-frame review (read every sheet, write the answers)

Open every `sheet_<shot>.jpg` at full size and answer each line **for every shot**, in writing, in the chat or a
`review_<date>.md`. "Looks fine" without the list is not a review.

**Staging and acting**
- [ ] Every character faces where it walks; faces are visible in the moments the line is about them.
- [ ] Nobody hops, pops, snaps or slides; poses ease in; nobody stands frozen (breathing, blinks, a gesture per line).
- [ ] Hands touch what they hold, at the right place: a gavel by the end of the handle, striking flat onto the block and
      in frame; a mop beside the body with its head on the floor; cuffs held out. No prop through a face or body.
- [ ] Characters who speak move their mouths on their words.
- [ ] Interactions really happen on screen (police take his arm; the guard flips the mattress; the stone lifts aside).

**Framing**
- [ ] Heads never cut by the frame edge while still; the main character fills 40-70% of the frame height.
- [ ] No camera sees past the set (bare grey/white space), no set edge in frame.
- [ ] Foreground objects never cover a face (bars, rails, other characters).
- [ ] The hook (first 3 s) moves: a push-in or snap zoom, the face readable on frame 1.

**Story picture**
- [ ] Each line's picture shows exactly what the words say (no-branding / every-shot-matches rule).
- [ ] The twist / payoff beat is the clearest picture in the video (Ep 14: the cutaway linking prison, tunnel, vault).

**Light and colour** (preview at 4 samples is darker/noisier; judge shapes, not grain)
- [ ] No over-glow on metal, nameplates, rails, heads (glow only on lamps and gold glints).
- [ ] Heads warm white, never grey; gold glows; nothing burnt to pure white over large areas.

**Sound mix** (after mixing; numbers, because I cannot hear)
- [ ] `mix_*.py --audit`: every effect at its loudest moment is >= voice-6 dB (hits) / voice-12 dB (textures).
      Ep 14 v3-v6 shipped 29 of 31 effects 10-40 dB under the voice: a "voice 8 dB above everything" rule was met by
      ducking effects 11 dB under a narration that never stops. The clarity rule applies to MUSIC and BEDS only;
      short hits (gavel, knocks, cuffs, clang) sit at voice level and are not ducked.
- [ ] Effects are levelled by the loudness of their hit, not their peak.

**Sound plan** (when effects are planned)
- [ ] Every effect is tied to an action frame from the animation keys, not guessed from the voice.
- [ ] Nothing loud sits under a spoken word (voice-clarity check in the mix script).

## 5. When a mistake still reaches the full render
1. Name it in one line.
2. Add a detector: a new FIND in `frame_probe.py`, or a checklist line in section 4.
3. Prove it: run the new check on the broken shot and show it flags (negative test), then on the fixed shot.
4. Log it in section 6.

## 6. Mistakes this skill exists to stop (Episode 14, 28-29 Nov 2026)
| Mistake | Now caught by |
|---|---|
| Characters hopping on every stressed word (3 cm dip + pop in 3 frames) | Gate 1 JUMP |
| Police walking in and marching off backwards (rot sign from the old kit) | Gate 1 BACKWARDS |
| Arm swinging through the torso; arm grazing the body (stripes flicker) | Gate 1 HAND_IN + flicker |
| Judge's head cut at the frame edge (shot 2); prisoner's head out of frame while crouching (shot 15) | Gate 1 CROPPED |
| Prisoner a white sliver at the edge, then hidden behind a guard (shot 8) | Gate 1 HIDDEN + Gate 3 framing |
| Mopping away from camera, back of head only (shot 6) | Gate 1 FACE_AWAY |
| Tiny prisoner in the tunnel | Gate 1 TINY |
| Camera panning past the set edge | Gate 1 VOID |
| Gavel held at the ear, then in front of the face, strike below the bench | Gate 3 hands/props |
| Mop handle through the face, mop head floating | Gate 3 hands/props |
| Nameplate/rail over-glow | Gate 3 light |
| Dialogue with closed mouths | Gate 3 acting |
| Twist beat shown as an empty street pan | Gate 3 story picture |
| Static, low-motion shots (median 6 vs Ricks 15) | Gate 2 motion measure |
