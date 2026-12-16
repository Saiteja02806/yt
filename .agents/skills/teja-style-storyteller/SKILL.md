---
name: teja-style-storyteller
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL — CREATOR STYLE #5 ("Storyteller — Tactile 2.5D Cinema
  Documentary"). Pixel-measured directly from Angelo Manalo's reference Short
  (angelomanalo_-2128526223823536185-01.mp4, 67.2s). Hybrid personal-brand structure: Teja
  delivers the 0:00-0:03.2 opening hook live on camera (DSLR studio look), then cuts cleanly
  into an immersive tactile 2.5D documentary world featuring alpha-cutout subject portraits with
  rack-focus Z-depth, physical bordered photo prints on 3D tilted desks/maps, museum hairline
  leader pins + monospace name labels, manila price tags & red-string pinned maps, giant crimson
  background year/stat stamps, physical aperture/door transitions, and selective condensed
  emphasis captions (zero karaoke word-spam). Use whenever telling founder stories, builder
  shifts, product origins, or 23-year-old freedom narratives visually. Do NOT mix with Style #1
  CAD boxes inside the same video.
---

# Teja Style #5: Storyteller (Tactile 2.5D Cinema Documentary)

**Reference Proof Archive:** `C:\Users\chund\.gemini\antigravity\brain\6440f66d-f41e-4c52-ac0b-1d498b723a5b\angelo_storyteller_16frames.jpg` & `D:\teja-chundu\ref_forensics\storyteller_angelo\transcript.json`.
Works with: `teja-chundu-brand-and-ideas` (23-year-old builder freedom lane), `teja-chundu-script-and-hooks`, `teja-chundu-remotion-production` (Remotion 4 + CSS 3D `perspective()` + RVM alpha cutouts).

---

## 1. The Hybrid Personal-Brand Architecture (Teja Hook → Storyteller World)

Unlike anonymous documentary channels, Teja builds a **personal brand**:
- **Act 0 · Personal-Brand Hook (`0:00 – 0:03.2`):**
  - **Teja on real camera** (clean DSLR studio background, full shoulders + gesturing hands, subtle warm-neutral cinema grade matching the documentary body) speaks the opening **1-sentence hook** directly to the viewer.
  - Optional `50/50` split (`Top`: atmospheric tactile visual / cutout teaser; `Bottom`: Teja live on camera) OR clean **full-frame studio Teja** pushing smoothly into the first documentary visual at `~3.0s`.
- **Acts 1–4 · Full Tactile 2.5D Storyteller World (`0:03.2 – End`):**
  - Hard whip-pan, push-through aperture, or physical slide transition straight into a continuous, richly lit 2.5D documentary space where **photographs, blueprints, price tags, maps, and giant numbers tell the story visually**!
  - Optional 1 brief `1.5–2.0s` return to Teja at the final personal-brand takeaway OR end on a **full-circle visual callback** to the opening hero frame.

---

## 2. Color Palette, Atmosphere & Lighting System (ZERO Flat White / ZERO Neon Blue!)

Every single frame must feel photographed inside **one cohesive cinema darkroom**:

| Token | Hex / Value | Exact Usage |
|---|---|---|
| **Noir Charcoal Void** | `#0B0A09` → `#161310` | Deep backdrop behind cutout portraits, blueprint stages, and dramatic dialogue rack-focus shots |
| **Archival Parchment / Paper** | `#E8DFCE` / `#DDD2BC` / `#EFECE6` | Physical photo print borders (`10–14px`), manila string price tags, vintage maps, paper name strips, drafting blueprints |
| **Warm Sepia / Tungsten Wash** | `#D99442` (15–30% glow) | Backlit studio window grids, warm overhead desk spotlight beams, golden-hour film tint on archival photos |
| **Single Signature Dramatic Accent** | **`#DC2626` (Crimson Red)** | Used **SPARINGLY** for maximum punch: giant background year/stat stamps (`1963`, `5 YEARS AGO`, `$100K`), failure/alert rings (`[ CLUTCH SLIPPING ]`), map push-pins & taut connecting string, highlighted cost numbers (`1000`) |
| **Ink / Typography** | `#F7F4EE` (warm off-white) & `#1A1714` (typewriter black on paper) | Never harsh sterile `#0000FF` or rainbow gradients! |
| **Unified Film Texture** | `35mm` fine monochrome grain (`~3.5%` opacity) + soft radial dark vignette + gentle directional light beam | Applied globally so cutouts, maps, tags, and photos live inside ONE physical lens |

---

## 3. The 5 Photography Placement & 2.5D Staging Rules (CORE VISUAL DNA!)

**HARD BAN:** NEVER slap a bare flat JPEG rectangle centered on a plain black background! Every photograph MUST use one of these **5 tactile 2.5D staging systems**:

### Placement 1 · Multi-Plane Alpha Cutouts + Rack-Focus Depth (`t=31s → 44s`)
- Strip backgrounds from real people/objects using `rvm_mobilenetv3_fp32.onnx` or clean alpha masking.
- Grade cutouts with unified cinema contrast (`contrast(1.22) saturate(0.75) sepia(0.18)`) + subtle rim light matching the scene's accent/tungsten source.
- Stage **3 separate Z-depth layers** inside a CSS `perspective(1100px)` stage:
  - **Front Layer (`Z = +100px`, bottom-left or bottom-right):** Subject A (crisp focus when featured).
  - **Mid Layer (`Z = -60px`, opposite side):** Subject B (or rival/institution/tool).
  - **Far Back Layer (`Z = -260px`):** Out-of-focus glowing sign, city skyline, office window grid, or architectural texture (`blur(10px)`).
- **Rack-Focus Animation:** When the narrative shifts from Subject A to Subject B, smoothly interpolate `blur(0px → 6px)` + `brightness(1.0 → 0.32)` on Subject A while bringing Subject B from `blur(6px)` / `brightness(0.32)` into razor-sharp `blur(0px)` / `brightness(1.0)` over `12–16 frames` (`Easing.bezier(0.22, 1, 0.36, 1)`).

### Placement 2 · Physical Bordered Photo Prints on a 3D Tilted Tabletop (`t=2s`, `t=23s`, `t=27s`)
- Frame real photos as **physical archival prints**:
  - `12px` off-white matte paper border (`#EFECE6`), subtle inner photographic shadow, realistic elevated cast shadow (`0 24px 48px rgba(0,0,0,0.62)`), organic tilt (`-7deg` to `+8deg`).
- Place prints directly onto a **3D perspective-tilted surface** (`perspective(1000px) rotateX(26deg)`) — a vintage map, dark walnut desk, or schematic blueprint — illuminated by a moving warm window-grid light shaft.
- **Camera Motion:** Glide the camera smoothly across the tabletop (`translate3d` + subtle `rotateZ`), letting prints slide in organically or get revealed as the lens drifts from Print A → Central Diagram → Print B.

### Placement 3 · 3-Layer Split Backdrop + Giant Crimson Year/Stat Behind Cutout (`t=4s`, `t=48s`)
- **Bottom 42–50%:** Sharp alpha-cutout subject/team/product photograph anchored flush to the bottom edge.
- **Mid-Back Layer:** Warm architectural horizontal light-bar strip (`6–10` muted amber window panes) + subtle cracked dark wall texture.
- **Behind-Subject Hero Type (`Z` behind the cutout!):** Giant ultra-bold condensed crimson (`#DC2626`) year or anchor stat (`1963`, `2021`, `5 PEOPLE`, `$100K`, `23`) at `190–240px` height with subtle dark drop glow — **partially occluded by the foreground cutout's head/shoulders** for unmistakable 3D depth!

### Placement 4 · Blueprint / Technical Diagram Tabletop (`t=7s`, `t=13s`, `t=56s`)
- For explaining **how a system, product, or cost structure works**, NEVER use boxy SaaS UI cards!
- Render crisp **ink-line schematic drawings on warm drafting paper** (`#E8DFCE` + `#1E1B18` thin lines, tilted in 3D perspective under a spotlight) OR **dark exploded-view technical plates** with a single **glowing crimson highlight ring (`#DC2626`)** pulsing around the exact bottleneck/failure point (`[ CLUTCH SLIPPING ]`, `[ DISTRIBUTION GAP ]`, `[ $0 COST ]`).

### Placement 5 · Physical Aperture / Door / Keyhole Framing (`t=10.5s`, `t=18.9s`, `t=65s`)
- Use real foreground occluders to reveal or close a shot:
  - Heavy matte doors sliding open/shut over a warm backlit archival scene,
  - Looking through a blurred foreground metallic cutout/frame onto a sharp portrait behind it,
  - **Full-Circle Loop:** Match the final shot's composition/portrait right back to Frame 0!

---

## 4. Names, Labels, Tags & Selective Captions (Exact Typography Specs)

| Device | Visual Design Spec | When to Use |
|---|---|---|
| **1. Hairline Leader Pin + Monospace Label** | `6px` hollow `#FFFFFF` circle → `1.5px` straight vertical/angled line (`70–120px`) → crisp uppercase `JetBrains Mono` (`22–26px`, letter-spacing `0.12em`, `#F5F1E8`): e.g., `[ CLUTCH SLIPPING ]` or `VALENTINO BALBONI,` / `HIS TEST DRIVER` | Identifying **people's names & roles**, specific components, or hidden bottlenecks without cluttering the photo! |
| **2. Physical Manila Price Tag / Paper Strip** | Cream cardstock tag (`#DDD2BC`) with punched hole + tiny twine/string + bold crimson stamp (`$100,000` vs `$20`) OR torn typewriter paper strips pinned with red push-pins + taut `#DC2626` string connecting two points (`[ IDEA ] ──── [ 100K USERS ]`) | Comparing **costs, timelines, distances, or old-vs-new math** tangibly! |
| **3. Giant Perspective Floor/Wall Numbers** | Condensed heavy uppercase (`140–240px`, `#E9DFCE` or `#DC2626`) ticking cleanly on a 3D surface (`2021` → `2026`, `5 PEOPLE` → `1 LAPTOP`) | Major timeline jumps, years, or scale shifts |
| **4. Selective Condensed Emphasis Captions** | **NO continuous karaoke word-spam!** Place **ONLY punch phrases** (`2–5 words` max) in tall condensed bold uppercase `#FFFFFF` (`48–56px`, `-0.02em` tracking, clean dark shadow, **ZERO background pill box**) at `Y = 76%–82%` **ONLY on dramatic emphasis beats** (~35–45% of runtime). Let pure visual moments breathe caption-free! | Dramatic turns, quotes, contrasts, and payoff lines |

---

## 5. Storyteller Script & Audio Rhythm (Distinct From Fast Tool Demos!)

- **Script Economy (`150–195 words` for `~55–68 s`, `~155–185 WPM`):**
  - Slower, deeper, **more cinematic breathing room** than fast tool lists (`250 WPM`)! Let sound effects, visual reveals, and pauses do half the storytelling!
  - **Ultra-crisp short sentences (`7–13 words` avg):**
    - `"Driven hard, it slipped."`
    - `"But it still slipped."`
    - `"Ten lire for a tractor. A thousand from Ferrari."`
    - `"Twelve cylinders, sideways, behind your head."`
  - **Show, Don't Narrate:** When a label names someone (`VALENTINO BALBONI, HIS TEST DRIVER`) or a tag stamps a number (`$100,000` → `$20`), **let the screen show the detail** while the voice delivers the lean emotional punch!
- **Transitions & Camera Continuity:**
  - Whip-pan horizontal/vertical pushes (`6–8 frames` with directional motion blur), physical door closes, camera glides across one 3D tabletop, and zoom-through-aperture cuts. **Zero generic digital fade-to-white or CSS scale-blur transitions.**
- **Sound Design (Crucial for Cinema Feel!):**
  - Low brooding cinematic pulse / cello-percussion build (`100–116 BPM`, rising gently into Act 3 triumph, never hyperactive arcade synth!)
  - Grounded tactile foley timed to every physical move: heavy paper slide, camera shutter / metal click, low sub-thump on giant crimson numbers, crisp mechanical lock/clunk on transitions.

---

## 6. Remotion 4 Implementation Blueprint (100% Buildable Locally on RTX 4050!)

Build every Storyteller episode using a dedicated reusable kit (`D:\teja-chundu\studio\src\kit\StorytellerKit.tsx`):
- `<CinemaGrainVignette />` — unified 35mm fine grain + warm darkroom vignette + drifting window light shaft.
- `<RackFocusStage frontImg backImg bgPlate focusTarget />` — 3-plane Z-depth alpha cutouts with smooth lens rack-focus blur & exposure shift.
- `<TabletopPrint src rotation x y label />` — physical bordered archival photo print (`12px #EFECE6` border + deep cast shadow) resting on a 3D `perspective(1100px) rotateX(26deg)` desk/blueprint.
- `<LeaderPinLabel x y lineHeight text subtext />` — museum hairline leader pin (`o` + `1.5px` line + uppercase `JetBrains Mono`).
- `<ManilaPriceTag value accentColor rotation />` & `<PinnedMapStrip labelA labelB distance />` — physical cardstock tag & red-string pinned strip props.
- `<CrimsonHeroStamp text />` — `210px` condensed crimson `#DC2626` background stamp placed strictly **behind** foreground alpha cutouts.
- `<SelectiveEmphasisCaption text />` — tall condensed uppercase white caption with zero pill box, rendered ONLY on marked emphasis beats.
