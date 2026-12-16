# Style #1 — Core Source of Truth Bible (Observed Live Across All 5 Reference Videos)

Audited directly by watching all 5 MP4s with sound + frame telemetry (`03 Dec 2026`):
1. `Unslop` (`38.4s` — 96.1% Deep Blueprint Cobalt `#0D2279`)
2. `BLA` (`30.8s` — 95.1% Deep Obsidian Graphite `#101010`)
3. `FounderSkill` (`43.7s` — 39.1% Cool Clean CAD `#E0ECEF` ↔ 54.0% Pure Obsidian `#040407`)
4. `25Plugins` (`47.6s` — 92.6% Clean Drafting Paper `#EBEBE8`)
5. `3DMotion` (`44.0s` — 33.0% Warm Drafting `#E4E4E1` ↔ 59.1% Deep Dark/Blurred Echo `#201F1E`)

---

## The 12 Non-Negotiable Micro-Craft Truths (Never Violate Again!)

### 1. Hook Speaker Geometry — Full Landscape Shoulders & Uncropped Hair
- **Why vertical clips fail:** A vertical `9:16` speaker video crops off shoulders horizontally and leaves tight hair headroom, creating flat vertical cutoff lines inside the hook box.
- **Exact reference geometry (`Unslop`, `BLA`, `FounderSkill`, `25Plugins`, `3DMotion`):**
  - Source clip MUST be **landscape (`16:9` / `1280×720+`)** showing full shoulders, upper arms, gesturing hands, and generous headroom above hair.
  - Layer 2 (Grey studio Figma box): **`~78–82%` canvas width (`820–880 px`)**, anchored to bottom, starting at **mid-ear / cheekbone height**, with a **SHARP `0px`-radius blue/white Figma border + tiny handles sitting ON the straight border** + cursor resting near top-right corner.
  - Layer 3 (Alpha-matted speaker): scaled so **BOTH full shoulders extend WIDER than the grey box (nearly edge-to-edge on the 1080px canvas)**, **100% of hair & top of head pop cleanly ABOVE the top border** (zero flat top crop!), **soft drop-shadow cast onto the box**, and **both moving hands clearly visible in the lower foreground**.

### 2. Zero Floating Corner Dots — Strict Figma Handle Geometry Law
- **NEVER** place square/circular Figma corner handles on a rounded border (`borderRadius > 2px`). Floating dots detached from a rounded curve look amateur and broken.
- **The ONLY two legal highlight frame patterns:**
  1. **Figma Bounding Box (`Unslop`, `BLA`, `25Plugins`):** Border radius is **STRICTLY `0px`** (sharp 90° rectangle). Every corner square (`8×8` white fill, `2px` blue/white stroke) and midpoint handle sits **EXACTLY ON the straight line**.
  2. **Rounded Card Spotlight (`FounderSkill 0:24/0:31`, `3DMotion`):** **ZERO corner handles.** Dim the surrounding screen (`0.40–0.50` brightness), lift the rounded card gently (`scale 1.0 → 1.05`) with soft drop-shadow or thin `1.5px` clean rounded outline, and sweep a crisp translucent/solid **text highlight bar** directly over the key words.

### 3. Background Color & Depth Harmony (Never Flat Beige For 46 Seconds!)
- **Background MUST match and elevate the UI on screen:**
  - **Dark UI / Modals / Code / Night Screens / Climax Demos** → live on **Deep Obsidian (`#07080C`) or Deep Blueprint Cobalt (`#0B1E6B`) or Soft Blurred Ambient Echo of the hero media**, accented by a **soft matching radial glow** and a **1.5px traveling sapphire/cyan border light beam** along the window perimeter (`FounderSkill 0:06–0:41`, `3DMotion 0:07–0:41`).
  - **Light UI / App Store Reviews / Clean Documents / Opening Hook** → live on **Ultra-Clean Drafting Paper (`#EAEAE6` or `#E4EEF2`)** with **subtle `4%` grid lines**.
- **Remove noisy fake drafting clutter:** NEVER stamp fake `// STEP 03 • RECREATION STACK` monospace banners at the top of every beat, and keep any drafting-grid ticks ultra-faint (`<= 6%` opacity) so the real UI owns 100% of visual attention.

### 4. Signature Hero Pop-Out Callout (`Unslop 0:10`, `BLA 0:25`, `3DMotion 0:19 & 0:32`)
- When emphasizing a breakthrough number or CTA (`70%`, `$99.99/yr`, `Comment "TOLAN"`), **blur + slightly dim the real UI window behind it (`blur(6–8px)`)** and pop a **bold electric-blue / frosted glass floating hero card** (`linear-gradient(135deg, #2563EB, #1D4ED8)` + soft blue bloom + crisp odometer roll) right out of the center of the window!

### 5. Living Micro-Actions Every `0.5–1.5` Seconds (Zero Dead Holds!)
- Never show a static card sitting motionless for 3–4 seconds while voice talks. Every beat MUST contain an active physical micro-action:
  - **Smooth scroll + zoom-in** (`1.0× → 1.28×`) directly onto the exact UI detail being spoken.
  - **Animated cursor** moving on eased curved paths to click buttons, drag vertical wipes, or resize sharp Figma boxes.
  - **10×10 Grid Cascade → 3D Card Pop-Out (`FounderSkill 0:28–0:32`):** Fill tiles rapidly with crisp tick SFX, then pop ONE real proof card forward in 3D while the grid dims behind it.
  - **Before/After Live Vertical Wipe (`Unslop 0:01–0:03`, `25Plugins 0:14–0:16`):** Glowing vertical divider + drag handle + cursor physically wiping dead/generic UI into living rich product UI.
  - **Live Multi-Track Studio Assembly (`3DMotion 0:36–0:41`):** Dark studio viewport where each architectural layer (Voice waveform, Memory insight, Animated character) visibly builds/plays live in sync with the narrator.

### 6. Climax & Ending Law (Last 15 Seconds MUST Escalate Visually — ZERO Checklist Fatigue!)
- NEVER stack 3–4 static white bullet-list cards at the end of a video.
- The final 15 seconds MUST escalate in visual richness using **real product screens, live transformations, multi-track animations, and real-world proof**, closing on a **crisp animated verdict / playbook window (`FounderSkill 0:38–0:41`) → blurred backdrop → glowing floating hero CTA pill**!

### 7. Editorial Typography & Restrained Captions
- 1–3 words per beat, dead-centered cleanly below the hero visual (NEVER overlapping card UI).
- Clean Inter SemiBold/Bold (`54–58 px`), pure `#FFFFFF` + soft drop shadow on dark stages, `#111318` on light stages.
- **Restrained Accent Grammar:** Mix subtle **editorial italic serif** (`Instrument Serif` / `Georgia` italic) on 1 key emotional/anchor word per sentence, and reserve the **tight electric-blue pill (`#1E88E5`, `padding: 2px 12px`, `borderRadius: 7px`)** strictly for rare hero numbers/CTA (`$1M`, `70%`, `$99`, `TOLAN`) — NEVER spam blue pills on filler words!

### 8. Crisp Audible Foley Locked To Every Micro-Action
- Keep background groove `-18 to -20 dB` below voice (`LRA 2.2–3.0 LU`, `-14.5 LUFS`).
- Mix tactile micro-SFX (`-5 dB` pre-master: rapid tile ticks, highlighter brush sweeps, cursor clicks, glass pop-outs, wipe whooshes) so `14–20` distinct audible transients/10s physically reinforce every visual move.

### 9. Use 100% of Available Real Assets With Visual Balance
- Audit EVERY real screenshot, commercial clip, and onboarding clip before building; showcase rich untapped real screens (e.g., Voice Mode, Memory Insights, Meal Plan, Journaling, Live Video Advice, Polaroids) instead of building flat text cards.
- Every primary window fills `80–88%` canvas width with generous margins and soft layered Apple-grade shadows (`0 28px 70px rgba(0,0,0,0.22)`).
