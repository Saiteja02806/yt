---
name: teja-chundu-reusable-resources
description: Mandatory central reusable-asset vault manager (`c:\Users\chund\OneDrive\Desktop\yt\resuable_resources`). Enforces Step-0 resource lookup before creating/downloading duplicates, exact pixel-hole specs for Teja's transparent Apple hardware mockups (`<RealAppleDevice>`), compact C:-safe storage rules, and automatic end-of-episode asset promotion. Activate before every Teja Chundu episode/thumbnail build and after every completed render.
---

# Teja Chundu Reusable Resources Vault (`resuable_resources`)

> **Golden Rule:** NEVER rebuild, re-download, or fake what already lives in `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\`! Check `CATALOG.md` **first** at Step 0 of every video or thumbnail, and **promote** every newly battle-tested reusable asset into this vault at the end of every episode.

---

## 0. Canonical Vault Path & Index

- **Vault Root:** `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\` *(exact spelling `resuable_resources` — NEVER rename or create a second competing folder)*
- **Master Index:** `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\CATALOG.md`
- **Remotion Mirror Targets:** `D:\teja-chundu\studio\public\` (runtime static assets) and `D:\teja-chundu\studio\src\kit\` (React kit code)

---

## 1. Mandatory Step-0 Vault Lookup (Before Any Episode Starts)

Before generating prompts, downloading B-roll/SFX, drawing CSS device bezels, or building custom React animations:

1. **Read `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\CATALOG.md`.**
2. **Real Apple Hardware Overlays First (ZERO Fake CSS Phone Borders!):**
   - Teja provided 3 studio-grade transparent-screen Apple PNG overlays right inside `resuable_resources/` (mirrored at `D:\teja-chundu\studio\public\devices\`):
     - `apple-iphone-15-black-portrait.png` (`1419 × 2796` RGBA — Dynamic Island pill hardware bezel)
     - `apple-iphone14-blue-portrait.png` (`1370 × 2732` RGBA — Sierra-blue notch hardware bezel)
     - `apple-macbookpro16-front.png` (`4340 × 2860` RGBA — straight-on 16-inch MacBook Pro bezel)
   - **Always render app screenshots/UI demos inside `<RealAppleDevice device="iphone15black" | "iphone14blue" | "macbookpro16" />` from `DraftingBoardKit.tsx`** instead of drawing fake CSS boxes (`StudioIPhone`), unless a close-up flat screen crop is explicitly needed.
   - Exact transparent inner-screen alignment percentages (`REAL_APPLE_DEVICES` in `DraftingBoardKit.tsx`, measured from non-zero alpha contours with subtle `~0.25%` bezel-underlap bleed to eliminate hairline seams):

| Variant | PNG File | Canvas Size | Aspect | Inner Screen Hole (`left / top / width / height / borderRadius`) |
|---|---|---|---|---|
| `iphone15black` | `apple-iphone-15-black-portrait.png` | `1419 × 2796` | `0.50751` | `8.15%` / `4.05%` / `83.7%` / `91.9%` / `'11% / 5.2%'` |
| `iphone14blue` | `apple-iphone14-blue-portrait.png` | `1370 × 2732` | `0.50146` | `7.0%` / `3.4%` / `86.0%` / `93.2%` / `'11% / 5.2%'` |
| `macbookpro16` | `apple-macbookpro16-front.png` | `4340 × 2860` | `1.51748` | `9.95%` / `10.7%` / `80.1%` / `78.6%` / `'1.6% / 2.4%'` |

3. **Avatar & Natural Start Frames (`avatar/` + `hooks_16x9/`):**
   - Always pass the 4 verified natural photos in `avatar/identity_refs/` + `reapi_ref_urls.json` when calling Seedream 5.5 / `doubao-seedance-2.5-face` (NEVER invent synthetic face descriptors).
   - Reuse approved neutral start frames (`avatar/start_frames/SF01_relaxed_hands_poised_seedream55.jpg`, `SF02_direct_mid_gesture_seedream55.jpg`) or clean cutouts (`avatar/looks/teja_real_halfbody_alpha.png`) when matching posture fits the script hook.
   - Reference clean speaker studio crops (`avatar/ref_backgrounds/ref_speakers_sheet.jpg`) before styling lower-half speaker framing.

4. **Music & Micro-Action SFX (`audio/music/` + `audio/sfx/`):**
   - Check `audio/sfx/` first for UI clicks, card pops, highlight swipes, ruler ticks, sub impacts, and clean transitions (`16–22` hits/10s density rule in `teja-chundu-heygen-voice-audio`).
   - Check `audio/music/` first before generating or downloading new background beds, and duck `-18 dB` to `-22 dB` under voiceover (`ElevenLabs Voice ID: OJfgIS9kKMLqC7qEVxAA`, master `-14.5 LUFS`).

5. **Brand Fonts & Tested Remotion Kit (`fonts/` + `kit/`):**
   - Always sync `fonts/` (`brand-fonts.css` + `.woff2` `Inter` / `Instrument Serif` / `JetBrains Mono`) into any new Remotion project's `public/fonts/`.
   - Always import shared layouts, cursors, paper cutouts, 3-layer head-pop speaker boxes, `<RealAppleDevice>`, and `<FastSeqClip>` from `kit/DraftingBoardKit.tsx` (and peer `*Kit.tsx` files) instead of rewriting boilerplate per episode.

---

## 2. Two-Tier `C:` Disk Safety Boundary (Hard Invariant)

Because workspace `C:` has limited free headroom (`AGENTS.md` Rule 1 requires staying cleanly above the `< 5 GB` danger threshold):

### ALLOWED in `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\`
- **Target total vault ceiling:** `< 150 MB` total; **max single file:** `<= 15 MB`.
- Hardware transparent PNG bezels (`apple-*.png` and future device mockups).
- Clean PNG/SVG UI overlays, pointers/cursors, paper grain / surface textures, brand icons.
- Compact JPEG/PNG avatar identity refs, approved Seedream start frames (prefer `< 1.5 MB` `.jpg` over `5 MB` `.png` when lossless alpha isn't needed!), and clean alpha cutouts.
- Compact neutral 16:9 reusable speaker hook clips (`<= 8 MB`, max 2–3 master reference takes).
- Discrete SFX `.wav` clips (`< 500 KB` each) and approved music loop beds (`<= 12 MB` each).
- Local fonts (`fonts/`), Remotion component kits (`kit/*.tsx`), and reusable audio-mix/QA templates (`kit/*.py`).
- `CATALOG.md` inventory.

### STRICTLY FORBIDDEN on `C:` inside `resuable_resources\`
- **NEVER** store extracted PNG/JPG video frame sequences (`frames_v2/`, `frames_v5/` — hundreds of files / hundreds of MB). Keep frame sequences only in `D:\teja-chundu\studio\public\<episode>\`.
- **NEVER** store full episode-specific screen recordings, full downloaded YouTube reference libraries (`D:\yt_videos\`), full rendered episode MP4s, `.blend` project files, or `node_modules` / `.remotion` bundles on `C:`.
- Keep those heavy/episode-specific files in `D:\teja-chundu\episodes\<ep>\` or `D:\assets_library\` and index external heavy references in `CATALOG.md` only if needed.

---

## 3. Mandatory End-of-Episode Promotion Protocol

Run this 4-step promotion checklist **immediately after every episode passes Gate 3 (`video_qa.py` + manual inspection)** and BEFORE wrapping up a session:

1. **Audit New Episode Deliverables for Reusability:**
   Did this episode create or refine any cross-episode asset? Look specifically for:
   - Upgraded or newly verified `<KitComponent>` changes in `D:\teja-chundu\studio\src\kit\*.tsx`
   - New generic micro-action SFX `.wav` files (click, drag, tick, swoosh, pop, thump) or approved new music loops
   - New transparent device mockup PNGs (measured for exact transparent inner-screen `%` hole rect!)
   - New approved Seedream 5.5 start frame or neutral 16:9 half-body green/grey-screen speaker clip
   - Upgraded Python audio-mixing or QA templates (e.g., `mix_audio_template.py`)
2. **Filter Against Size & Generality Gates:**
   Confirm each candidate has **zero** episode-specific branding baked into it (no Tolan logo inside a generic button!), uses clean descriptive lowercase filenames, and is `<= 15 MB`.
3. **Copy to Canonical Vault Subfolder:**
   - Hardware mockups: root `resuable_resources\` (matching `apple-*.png`) or `devices\` if sub-grouped (never move existing root `apple-*.png`!).
   - Avatar refs / start frames: `avatar\` / `avatar\start_frames\`
   - Reusable 16:9 speaker hooks: `hooks_16x9\`
   - Music beds: `audio\music\`
   - Discrete SFX: `audio\sfx\`
   - Fonts: `fonts\`
   - Remotion kits & Python audio/QA templates: `kit\`
   - Textures / Cursors / Badges (when added): `textures\`, `cursors\`
4. **Update `CATALOG.md` Immediately:**
   Add every promoted item (filename, pixel/sample specs, export/component name, usage notes) to `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\CATALOG.md` so future episodes discover it at Step 0.

---

## 4. Mirroring & Maintenance Checklist

- Keep a curated `DraftingBoardKit.tsx` synced between `D:\teja-chundu\studio\src\kit\DraftingBoardKit.tsx` and `c:\Users\chund\OneDrive\Desktop\yt\resuable_resources\kit\DraftingBoardKit.tsx` after any reusable kit upgrade.
- Keep `C:` free space cleanly checked whenever promoting batches of assets (`Get-PSDrive C`).
