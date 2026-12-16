# Unified Micro-Motion Choreography Bible (6-Agent Forensic Synthesis)

Synthesized from **6 parallel simultaneous observer agents** under `teja-chundu-micro-motion-observer` (`03 Dec 2026`):
- **Agent 1 (`Unslop`):** 7 physical corner-anchored cursor drags + `f5–25` speaker box drag + 9-pass morph + redline calipers
- **Agent 2 (`BLA`):** `f3–19` speaker box drag + `7f` pre-drag grab holds + `32f` momentum scroll + center-outward `0px` selection boxes
- **Agent 3 (`FounderSkill`):** `5.06×`/`9.84×` 3D reciprocal Z-axis pull-backs + shared-element tile→modal pop-out + `1 - 0.5^df` half-life sweeps + lifted paragraph veil
- **Agent 4 (`25Plugins`):** `f2–18` speaker box drag + `10–21f` universal browser landing glides + `6f` child-locked `#0F91F4` sweeps + `-1907px` rocket-brake scroll
- **Agent 5 (`3DMotion`):** `44 deg/sec` dual-180° orbiting specular border + `13f` left-anchored pill unroll + `12f` studio vertical viewport expansion into finale
- **Agent 6 (`v4 Auditor`):** 34 exact v4 bugs caught (13 text collisions/run-ons, 6 misaligned/drifting highlights, 11 dead holds/fake static cursors, 10 unused real Tolan assets!)

---

## 1. The #1 Breakthrough — Real Cursor-Driven Background & Window Physics
Verified independently across **`Unslop`**, **`BLA`**, AND **`25Plugins`**:
- **NEVER render a static decorative cursor parked on a corner!**
- **Hook Grey Speaker Box Drag (`f=2..18`, `16 frames = 0.53s`):**
  - Pin Bottom-Left corner `(x=96, bottom=1920)`.
  - Start collapsed at `146×189px` (`f0–2`, 2f grab hold) while the rotoscoped landscape speaker sits already full-scale on top (`zIndex > box`).
  - Cursor grabs the **Top-Right corner handle** and drags diagonally UP & RIGHT to **`887×536px`** over `16 frames` using **`Easing.bezier(0.16, 1, 0.3, 1)`** (zero bounce!), settles `10–12f`, then cleanly fades out in `4f` (`f30–34`) OR detaches to drag the top UI window!
- **Browser / Hero Window Corner Drags (`Unslop` & `BLA`):**
  - Start window compact (`~60%` width), hold **`7 frames (0.23s)`** so the viewer registers the cursor gripping the handle (`pressScale: 1.0 → 0.88 → 1.0`), then drag proportionally to **`82–85%` width** in **`16–17 frames`** with the **OPPOSITE CORNER MATHEMATICALLY PINNED** (`BL`, `TL`, `TR`, or `Bottom-pinned` top-compression!).
  - **1 frame after drag finishes**, launch a **`13–32f` smooth trackpad landing/momentum scroll** (`Easing.bezier(0.19, 1, 0.22, 1)`) so motion NEVER hits a dead wall!
- **Implemented in `DraftingBoardKit.tsx`:** `<CursorDraggedBox />`.

---

## 2. Zero-Drift Highlight & Zero-Shift Typography Laws
1. **Zero-Drift Child-Mounted Highlights (`H1–H6` permanently cured):**
   - Every text highlight (`<FigmaTextSelectBox />` with `0px` sharp corners OR `<SolidBlueSweepHighlight />` with `6–8f` half-life `1 - 0.5^df` curve) MUST be mounted **INSIDE the exact same zooming/scrolling parent container** as the screenshot — NEVER as an un-zoomed sibling!
2. **Zero-Shift Headlines & Captions (`C1 + C2 + C10` permanently cured):**
   - **Headlines (`<ZeroShiftHeadlineLockup />`):** Pre-centered line revealed via `clipPath: inset(0 ${(1-p)*100}% 0 0)` (`9–10f`) + L→R blue pill unroll (`13f`) → **EXACT `0px` left-shift on Frame 0!**
   - **Captions (`<EditorialStyle1Caption />`):**
     - NEVER mount an incoming word with `opacity: 0` inside a centered flex row (`dt < 0` returns `null`, `dt = 0` starts visible at `opacity >= 0.38`!) → kills 1-frame left-shift jitter!
     - Enforce **explicit `sentenceEnd: true` flush** on every sentence boundary (zero `"a month And the"`, `"up Now it"`, `"feels yours Hit"`, `"this popup It"` run-ons!) and enforce **minimum `0.16s` duration** on all Whisper words (rescuing `"memory"`, `"friend"`, `"parents"`, `"weirdest"`).
     - **Strict Non-Collision Vertical Bands (`1080×1920`):** Split Hook caption strictly at `y = 890` (with hero bottom `<= 820`, hair top `>= 1010`); Full-Card caption strictly at `y = 1468` (with EVERY phone/window/zoomed viewport strictly clipped to `bottom <= 1375`!).

---

## 3. Master v5 One-Shot Fix & Asset-Upgrade Blueprint (All 34 v4 Bugs Eliminated!)

### A. All 13 Text Collisions & 6 Highlight Bugs Fixed
- **C1 / C4 / C5 / C13 (Beat 1 Hook):** Use `<ZeroShiftHeadlineLockup />` (`0px` shift, complete & centered from `f0`), remove corner bookends off Figma handles, shift hero bottom to `Y <= 812`, use `<CursorDraggedBox pinAnchor="BL" />` for the real `f2..18` grey studio box drag + clean cursor exit at `f30..34`!
- **C6 (Beat 1b):** Frame `tolan_shot_02.jpg` at `objectPosition: '50% 0%'` (zero chopped `"This app has literally"`).
- **C2 / C10 (Global Captions):** Fixed in `timingsV3Data.ts` (`48` short/zero-duration words rescued + `16/16` `sentenceEnd` boundaries + `"ninety nine"` → `"$99"`) and `EditorialStyle1Caption` (strict sentence flush + zero-shift `opacity: 0.4 → 1`).
- **C3 / H3 / H4 / C12 (Beat 7 Guilt Popup):** Clip the zoomed phone inside a clean viewport ending at `Y <= 1365` (ZERO caption collision with `"View more options"`!), calibrate red `HandleFreeSpotlight` to exact white modal (`x:46, y:458, w:422, h:232, radius:34` — ZERO chopped quote text above!), move amber sweeps `+26px` down directly onto `"Sylvain will be less intelligent and"` (`y:552`) + `"have limited memory."` (`y:578`) synced to `f822`, and cleanly mask the garbled `"StaTry for $0.0000"` button!
- **H2 (Beat 4 Paywall):** Shift `Yearly` spotlight down `+8px` (`x:40, y:660, w:434, h:100`) & `$99.99/year` sweep down `+12px` (`x:58, y:724, w:122, h:22`); use real **`ONB.pay5x`** (`"5x more intelligence & permanent memory"`) as crisp real proof!
- **C7 (Beat 5 3-Step Strip):** Keep all 3 phones mounted cleanly (inactive dimmed `0.28`, active pops `1.05` + blue cursor/arrow sweep) + animate live frames inside `ChapterFlashSnap` (zero frozen stills!).
- **Beat 6 Sync Fix:** Lock exact Whisper word boundaries (`Name f575–626`, `Voice f626–647`, `Hold f647–669`, `Sunrise f669–707` using frames `f20–55` BEFORE truncated `"Love the name, by"`!) + add animated tap/hold rings!
- **C11 (Beat 8 3-Track Studio):** Replace static `tolan_shot_03` with **real animated `c05_video_call`** (Track 1 Voice), use **real `o10_polaroids`** (Track 2 Memory), and **clean `c01_pink_wave`** (Track 3 Character — zero truncated text!), cut dead `2.3s` intro down to `1.2s`, and finish with `3DMotion`'s **`12f` vertical viewport expansion**!
- **C8 (Beat 9 Unslop Wipe):** Fix inverted top badges (single morphing state pill!), start wipe cleanly at **`0%`** (un-chopped Blank Chat) on `"make money with AI"` and sweep all the way to **`100%`** on `"stop building blank chat boxes"` (zero amputated right phone edge!) inside a `<CursorDraggedBox>`!
- **H5 / H6 (Beat 10 Daily-Problem Showcase):** Frame real `tolan_shot_06` (Meal Plan), `tolan_shot_07` (Journal), `tolan_shot_04` (Memory Insight) cleanly inside `StudioIPhone` with smooth vertical scroll inertia + **child-locked highlights** (zero zoom-drift!) + deploy untapped real `c07_pink_closet` (woman's clothes rack!) & `c04_teal_laptop`!
- **C9 (Beat 11 Playbook Verdict & CTA):** Give Item #4 full `1.1s` read time, land cursor cleanly on open blue button padding `(790, 690)` (ZERO overlap over `"build"`!), and add subtle continuous shimmer/ripple pulse through `f1390` (zero `1.5s` freeze!).

### B. 10 Previously Unused Real Assets Deployed in v5
`o07_paywall_5x`, `c07_pink_closet`, `c04_teal_laptop`, `c05_video_call`, `o10_polaroids`, `c09_social_collage`, `c01_pink_wave`, `tolan_shot_01.jpg`, `tolan_shot_05.jpg`, `tolan_planet_world.jpg` — reducing `ONB.sunrise` from 8 repeats down to 2 crisp appearances!
