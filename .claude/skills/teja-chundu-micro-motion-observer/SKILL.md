---
name: teja-chundu-micro-motion-observer
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL — MULTI-AGENT MICRO-MOTION & EDIT FORENSICS SKILL.
  Teaches agents to observe reference videos and draft renders at frame-by-frame micro-action
  resolution (6 fps strips + full audio/video playback), spawning parallel subagents (1 per
  reference video + 1 draft collision auditor) simultaneously to extract EVERY tiny physical
  action: cursor-driven box drags & corner resizes, background element pulls, text entrance
  anchoring, exact highlight mechanics, scroll inertia, optical momentum, and zero-collision
  layout checks. Activate whenever analyzing reference videos, diagnosing why an edit feels
  less alive than references, or planning micro-motion choreography before coding Remotion.
---

# Teja Chundu: Micro-Motion & Edit Forensics Observer (Multi-Agent Protocol)

Works with: `teja-style-drafting-board-studio`, `teja-chundu-motion-design-system`, `teja-chundu-remotion-production`, `teja-chundu-video-critic-and-improver`.
Output archive: `knowledge/teja-chundu/micro-motion-choreography-spec.md`.

---

## 1. Core Philosophy — "Small Actions Create The Big Result" (`U`, 03 Dec 2026)

High-level summaries (*"it has a blue box and a cursor"*) **ALWAYS fail** because they miss the tiny physical behaviors that make a video feel handcrafted by a master editor:
- **A static decorative cursor glued to a corner is NOT a Figma drag!** In the references (`Unslop`, `BLA`, `25Plugins`), the cursor **physically arrives at a corner handle, grabs it, pulls the grey speaker box or top hero window open/wider/taller in real time, releases, and moves to the next interactive target**!
- **A faded-in box is NOT living motion!** Real pro edits chain continuous micro-actions every `0.3–1.2 s`: corner resize drags, subtle spring overshoot, smooth inside-window webpage scrolling with inertia, synchronized text-selection box snaps, cursor-driven before/after wipes, blurred-backdrop hero pop-outs, and zero-shift centered typography.
- **Never observe superficially at 1 frame per 2 seconds.** At 0.5 fps, a `0.45 s` cursor drag or `0.25 s` text highlight sweep is literally invisible! You MUST inspect **both the live MP4 with audio AND 5–6 fps micro-action filmstrips** across transitions and interactive moments.

---

## 2. Mandatory Multi-Agent Parallel Observation Architecture

Whenever Teja supplies reference videos (3–7 MP4s) or asks to diagnose why our draft lags behind references, **NEVER inspect all videos sequentially in one shallow pass.** Fan out **N+1 parallel specialist subagents simultaneously**:

1. **Pre-Pass (Main Agent, ~10 seconds):**
   - Run a single Python script to extract **6 fps micro-action strips** (`0.0–5.5 s` hook + key transition/interaction windows) for every reference MP4 AND a **2 fps full-video audit strip** of our latest draft MP4 into `D:\teja-chundu\tmp\micro_obs\`.
2. **Parallel Fan-Out (Spawn ALL Subagents in ONE Turn!):**
   - **Agents 1..N (`research` or `self` subagents — 1 per Reference Video):** Each agent owns **EXACTLY ONE** reference MP4 + its 6 fps strips and extracts the **8-Point Micro-Action Forensic Report** below.
   - **Agent N+1 (`Draft Collision & Motion Auditor`):** Owns ONLY our latest draft MP4 + its 2 fps strip, ruthlessly cataloging **every single text collision, left-shift/wrap bug, misaligned highlight, static cursor/box, and dead visual hold** with exact timestamps (`mm:ss.s`).
3. **Synthesis & Code-Ready Spec (Main Agent):**
   - Merge all subagent reports into `knowledge/teja-chundu/micro-motion-choreography-spec.md` as **exact reusable Remotion motion primitives** (pixel curves, cubic-beziers, durations in frames at 30 fps, cursor trajectories, and zero-collision invariants).

---

## 3. The 8-Point Micro-Action Observation Checklist (Mandatory For Every Reference Agent!)

Every reference observer subagent MUST report exact timestamps (`00:00.0–00:00.0`), pixel behavior, and frame durations (`@ 30 fps`) for ALL 8 lenses:

1. **Cursor Physics & Element Dragging (`THE #1 PRIORITY`):**
   - Where does the cursor start, travel, click, grab, and release?
   - Which **background or foreground elements physically resize, stretch, slide, or scale** while the cursor drags a corner or edge handle? (e.g., speaker studio box growing/shrinking as cursor pulls top-right handle; browser window expanding from `420px → 880px`; vertical wipe handle dragged across UI).
   - What easing curve does the cursor + dragged box follow (`easeOutExpo`, `backOut` slight overshoot, click scale dip `1.0 → 0.85 → 1.0`)?
2. **Background & Canvas Micro-Life:**
   - Exact background colors (hex), dark↔light rhythm, subtle grid drift/zoom/vignette, soft radial light bloom, and traveling specular border glints (`deg/sec`).
3. **Text Entrance & Zero-Shift Layout Grammar:**
   - How do hook headline words enter WITHOUT awkward left-shifting? (e.g., render ONLY spoken words in a centered flex container so 2 words stay dead-centered, OR fade opacity in-place on a locked centered line — NEVER leave invisible future spans pushing current words to the far left!)
   - Exact caption vertical anchor, spacing from visuals, font weight/size, italic serif accent frequency, and blue-pill restraint.
4. **Highlighting & Selection Precision:**
   - Exact mechanism used when highlighting words, numbers, buttons, or cards:
     - Sharp `0px`-radius thin blue Figma text-selection box (`borderRadius: 0`, tiny handles ON corners, subtle blue tint)?
     - Smooth left→right text-highlight bar sweeping cleanly behind/over the exact line baseline?
     - Dimmed surround + lifted card + ZERO floating corner dots?
     - Blurred UI + floating electric-blue pop-out stat card?
5. **Inside-Window Motion (Scrolling, Typing, Clicking, Progress):**
   - How fast does a webpage/app scroll (`px/sec`, smooth ease-in-out)?
   - How do terminal lines type, grids light up tile-by-tile, playheads sweep waveforms, or step counters (`Pass 1..9`) tick forward?
6. **Cut Rhythm & Transition Continuity:**
   - Exact duration of each shot (`s`), match-cuts, optical zoom-in bridges, whip-slides, and chapter flash durations (`frames`).
7. **Micro-Foley Audio Lock:**
   - Which exact micro-action triggers which subtle sound (cursor click, handle drag tick, highlight brush swipe, tile cascade tick, glass pop-out, air wipe whoosh)?
8. **Asset Usage & Visual Balance:**
   - Ratio of real product UI/video vs graphic callouts, screen fill width (`78–88%`), shadow layering, and negative-space balance.

---

## 4. Draft Collision & Highlight Zero-Tolerance Audit Checklist (Mandatory For Auditor Agent!)

Before ANY draft ships, the dedicated auditor checks EVERY frame at 2 fps for:
1. **Text Collisions:** Any caption touching a phone bezel/button, any badge touching a card border, any cropped App Store headline, any overlapping labels.
2. **Left-Shift / Centering Glitches:** Hidden/zero-opacity word spans breaking flex centering on Frame `0` (e.g., `"This Pink"` shoved to the left before `"Alien App Makes"` appears!).
3. **Highlight Accuracy:** Every highlight box/sweep MUST cover the EXACT spoken phrase (`±3 px` vertical alignment) — never hitting blank margin, never cutting across neighboring lines, never showing floating dots on rounded corners.
4. **Decorative-Only Static Elements:** Flag ANY cursor that just sits still instead of dragging/clicking/resizing, ANY Figma box that never dynamically resizes or reacts, and ANY visual beat that holds still for `> 1.5 s` without an active physical micro-action!
5. **Underused Real Assets:** Flag any available real video clip or real screenshot in `assets/` that could replace a weaker graphic beat.

---

## 5. Standard Multi-Agent Invocation Pattern

```text
1. Run D:\teja-chundu\tools\extract_micro_obs_strips.py  (extracts 6 fps strips for all refs + 2 fps strip for draft)
2. Call invoke_subagent in PARALLEL (all in one turn):
   - TypeName: "research", Role: "Unslop Micro-Motion Observer", Prompt: ...
   - TypeName: "research", Role: "BLA Micro-Motion Observer", Prompt: ...
   - TypeName: "research", Role: "FounderSkill Micro-Motion Observer", Prompt: ...
   - TypeName: "research", Role: "25Plugins Micro-Motion Observer", Prompt: ...
   - TypeName: "research", Role: "3DMotion Micro-Motion Observer", Prompt: ...
   - TypeName: "research", Role: "Draft Collision & Highlight Auditor", Prompt: ...
3. Wait for automatic reactive wakeups (zero polling!) -> merge findings into
   knowledge/teja-chundu/micro-motion-choreography-spec.md -> implement real interactive motion in Remotion!
```
