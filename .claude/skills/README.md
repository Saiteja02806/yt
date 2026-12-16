# Skills map: what each skill gives us, and the order to use them (updated 15 Nov 2026)

> **01 Dec 2026: Hidden Hands pivoted to Telugu Long-Form Indian Mythology & Classical Past** (Tenali Ramakrishna, Vijayanagara court, Mahabharata/Ramayana/Puranas, Vikram-Betaal, Chanakya) with its **own standalone Soulful Torchlit 3D Jewel-Eye visual style** (warm Indian skin tones, giant radial-spoke jewel eyes w/ glossy catchlights & tear-shimmer, golden Fresnel rim lighting, bold jet-black ink outlines, and solid outlined robed torsos + chunky outlined 3D arms — **100% distinct from Panic Lab's white-pill dot-eye stick-noodle look**). Updated owners: `hidden-hands-ideas`, `hidden-hands-script`, `hidden-hands-indian-cast` (standalone character + emotion + look owner), paired with `telugu-script`. **Panic Lab skills, characters, and sheets are 100% untouched.**
>
> **22 Nov 2026 (Legacy Note):** The older Hidden Hands visual skills moved to `yt/old/skills/` are kept for reference only. For current Telugu Indian Mythology long-form production, **`hidden-hands-indian-cast`** is the sole character design, shading, and emotion owner (replacing `hidden-hands-ricks-look` for Hidden Hands characters so Hidden Hands never looks like Panic Lab). Panic Lab skills are unchanged.


We have two kinds of knowledge, and **we need both**:
- **E = Experience:** what we built, what broke, what the user rejected or approved, and the fixes we measured. It tells us what *not* to do and what already works on this machine.
- **R = Reference study:** what we measured in the reference videos (Ricks, Celyxi, Zombie Outbreak, the long-form explainers). It tells us the *quality bar* and *how the best channels do it*.
- **U = User rules:** direct decisions by the user (voice, cast, pipeline, no branding, simplicity, emotion). They win over everything.

**If two skills disagree: U > E > R.** A user decision beats a measured mistake, which beats a reference measurement. Then fix the losing skill so they agree again (that's how `panic-lab-3d-visuals` and rule 4 of `render-tool-choice` were corrected on 15 Nov 2026).

**Each topic has one owner skill.** Other skills point to it instead of repeating it, so numbers never drift.

## The production line (both channels)
| Step | Hidden Hands | Panic Lab | Shared |
|---|---|---|---|
| 0. What to make | `hidden-hands-ideas` (R+E) | `panic-lab-ideas` (R+E) | `channel-growth` (R: research; E: our numbers) |
| 1. Words | `hidden-hands-shorts-script` (R: Ricks hooks; E: Brazil, Binance), `hidden-hands-script` (long-form facts and rules; E: Nvidia), `hidden-hands-longform-narration` (long-form storytelling like a short film; R: 3 explainers + Zombie Outbreak; U: Mona Lisa notes) | `panic-lab-script` (R: Zombie Outbreak; E+U: v1-v5 rejections, simplicity first) | |
| 2. Voice and sound | inside `hidden-hands-quality` (U: Mike only) | `panic-lab-voice` (R: pace, pause and loudness measured; E: the dropout fix, the effects mix; U: Mike, no heavy tags) | |
| 3. Shot plan | `hidden-hands-storyboard` (R: long-form study; E: no stop-then-whip) | `panic-lab-storyboard` (R) | |
| 4. Camera | `hidden-hands-camera` (R+E) | `panic-lab-camera` (R+E: Short 1 audit) | |
| 5. Characters: design | `old/hidden-hands-character-design` (R: process) using numbers from `old/hidden-hands-3d-visuals` (R measured + E redesign) | `panic-lab-character-design` (R: process) using the kit in `panic-lab-3d-visuals` (E) | |
| 6. Characters: feeling and movement | `old/hidden-hands-character-emotion` (E+R), `old/hidden-hands-motion` (E: the pickaxe; U: movement is critical) | `panic-lab-character-emotion` (E+U: emotion keeps viewers), `panic-lab-human-motion` (E+U: ModernPerson rig poses, 5 Dec 2026) | |
| 7. Worlds | `old/hidden-hands-world-design` (R: Ricks) with palettes and brightness in `old/hidden-hands-3d-visuals`; props, vehicles, furniture and materials in `old/hidden-hands-asset-design` (R: 17 Nov look study; E+U: LookLab, drawn people in a lit world) | `panic-lab-world-design` (R+E: the neighbourhood, the grass) | |
| 8. Build route | | | `render-tool-choice` (E: Binance cost) |
| 9. Build and render | `old/hidden-hands-3d-visuals` (E: kit, Blender pipeline) | `panic-lab-3d-visuals` (E: kit files, D: temp, memory) | |
| 10. Check | `old/hidden-hands-shot-check` (E: failure catalogue) | `panic-lab-shot-check` (E: failure catalogue) | |
| 9a. Assets: vehicles, furniture, props (every asset) | | | `asset-quality` (U: "assets add up in value"; R: Ep 14 reference cars measured; E: the box cars; vehicles.py, street kit) |
| 9b. Colour, light, glow (every set and still) | | | `color-light-glow` (R: Ricks + Ep 14 reference measured; E: the gold problem, AgX vs Standard; tool color_probe.py) |
| 10b. Logic check (every render) | | | `video-logic-check` (U+E: audit.py 3D overlaps and the render gate; flicker.py; contact.py; strips.py; looks.py colour and light vs the references) |
| Overall bar | `hidden-hands-quality` (R+E+U) | (the panic-lab-* set together) | |

## Who owns what (look here before adding a rule anywhere)
| Topic | Owner (Hidden Hands) | Owner (Panic Lab) |
|---|---|---|
| Idea scoring | hidden-hands-ideas | panic-lab-ideas |
| Hook rules, words, pace on paper | hidden-hands-shorts-script / hidden-hands-script + hidden-hands-longform-narration | panic-lab-script |
| Telugu scripts (any channel: re-releases and new Telugu videos) | telugu-script (U: 25 Nov 2026; works with SECRET-SAUCE.md) | telugu-script |
| Voice ID, delivery, loudness, effects mix | hidden-hands-quality | panic-lab-voice |
| What picture goes with each line, cards, captions | hidden-hands-storyboard | panic-lab-storyboard |
| Camera moves and momentum | hidden-hands-camera | panic-lab-camera |
| Measured proportions, palettes, brightness | `old/hidden-hands-3d-visuals` | panic-lab-3d-visuals (kit numbers) |
| How to design a new character | `hidden-hands-indian-cast` (modular wearable Indian Mythology kit) | panic-lab-character-design |
| Faces and body acting | `hidden-hands-indian-emotion` (jewel-eye acting & dark key lighting) | panic-lab-character-emotion, panic-lab-human-motion |
| How to design a set | `old/hidden-hands-world-design` | panic-lab-world-design |
| How to design a prop, vehicle or furniture; materials; the lit-world look | `old/hidden-hands-asset-design` | (panic-lab-world-design) |
| Code vs Blender | render-tool-choice | render-tool-choice |
| Kit files, render commands, machine limits | `old/hidden-hands-3d-visuals` | panic-lab-3d-visuals |
| Failure catalogue and checks | `old/hidden-hands-shot-check` | panic-lab-shot-check |
| Growth rules, posting, numbers | channel-growth | channel-growth |

## How to use both kinds of knowledge on every video
1. **Before designing:** read the R skill for the quality bar (e.g. `panic-lab-world-design`), then the E skill's catalogue for that topic (e.g. `panic-lab-shot-check` §3, `panic-lab-3d-visuals` §5) so we don't repeat a mistake.
2. **While building:** use the measured numbers from the owner skill, not new guesses.
3. **After every render:** run the check skill. Every new mistake goes into its catalogue that day (E grows). Every new reference lesson goes into the R skill and `knowledge/` (R grows).
4. **When the user decides something:** write it into the owner skill as a **U** rule, and fix any skill that now disagrees.

## Teja Chundu (Personal Brand — Developer & Founder Channel, pivoted 02 Dec 2026)
**Pipeline:** ElevenLabs personal Indian English voice clone (master audio + word timings) → HeyGen Avatar IV audio-driven 3 s clean-wall split hook (zero camera/studio needed) → Remotion 4 + React 18 Drafting-Board / Figma-Canvas UI & live app screen motion graphics (85–95% of video, RTX 4050). **Locked 70/20/10 Pillars (`U`, 02 Dec 2026):** **70% Mobile App & Micro-SaaS Reverse-Engineering Teardowns** (verified revenue + paywall psychology + real developer stack + real distribution), **20% Real Personal Build & Distribution Experiments**, **10% High-Impact Builder Shifts** — NEVER generic "Top 15 AI tools" hype or tired macro commentary.

| Step | Owner Skill | Knowledge Basis |
|---|---|---|
| 0. Brand positioning & idea scoring | `teja-chundu-brand-and-ideas` | U (70/20/10 Mobile App & Micro-SaaS Reverse-Engineering, 3-Layer Developer Teardown) + R |
| 1. Visual-first high-retention scripts & hooks | `teja-chundu-script-and-hooks` | U + R (6 transcribed refs in `viral-script-forensics.md`: 2nd-person live screen walkthrough, `"Therefore/But"` momentum, visual-deictic eye-locks `"Watch/Look at"`, mandatory 2-col Line→Real-Asset lock, 120–142 words, save-worthy reframe closer) |
| 1b. Dynamic human voice pacing & restrained emotion | `teja-chundu-voice-pacing-and-emotion` | U + E + R (Acoustic forensics of all 5 core refs vs Ep 01: kills flat normal-pace TTS via 5-zone speed curve `4.5–5.0 syl/s` Sprint Hook → Slow Twist → Crisp CTA, max 3–4 restrained emotion tags, intentional pause contrast & `shape_voice_pacing.py` audit gate) |
| 2a. Natural presenter, real skin & moving hands | `teja-chundu-avatar-identity-studio` | U (normal human skin, ZERO AI face redraws, mandatory moving hands, 3-layer head-pop-out cutout, **NO full-screen AI close-up**, plain wall + black tee, manual Pre-Video-Gen gate) + R |
| 2b. ElevenLabs clone, audio & SFX mix | `teja-chundu-heygen-voice-audio` | U (Indian English clone `OJfgIS9kKMLqC7qEVxAA`, <= 5 s test rule) + R (120–128 BPM groove, `16–22` tactile SFX hits/10 s, -14.5 LUFS) |
| 2c. Multi-ref video gen (`Seedream 5.5` → `Seedance 2.5 Face` via reAPI) | `teja-chundu-reapi-magi2-video` | U + E (`reapi.ai` `doubao-seedream-5-5` dynamic half-body starting frame + `doubao-seedance-2.5-face` preferred over MAGI-2, sending start frame + 4 real face refs + ElevenLabs audio; **NEVER full-screen close-up**) |
| 3. Master visual style router & global laws | `teja-chundu-motion-design-system` | R + U (routes 1 creator style per video across all 16 refs; 13 banned AI-slop tells: **NO fake CSS app UI, NO full-screen AI zoom, NO weak asset reuse, Ask Teja before building**, snappy exponential curves, safe zones) |
| 3a. Creator Style #1: Drafting-Board CAD Studio | `teja-style-drafting-board-studio` | R + U (`BLA`, `Founder Skill`, `25 Claude Plugins`, `3D Motion Studio`, `MAGI-2`, `Unslop`, `Private LLM` — 5 CAD themes, 3-layer pop-out speaker box w/ NO full-screen AI zoom, 100% real high-density UI `EDGE% >= 7.5%`, snappy curves, 9 after-face motion systems) |
| 3b. Creator Style #2: Swiss Documentary Math | `teja-style-swiss-documentary-math` | R (`SpaceX`, `Jensen Huang`, `Tesla FSD`, `Claude One-Click` — edge-to-edge 50/50 hook, 40/15/45 B-roll/proof/200-wt monochrome math, 16:9 inset blur, macOS Dock) |
| 3c. Creator Style #3: Creator Story & PIP | `teja-style-creator-story-pip` | R (`Nvidia Employees`, `15 Google Tools`, `Slow Wi-Fi`, `GTA 6` — serif bridge beats, wrinkled-paper clippings w/ lime sweeps, bottom-left PIP + `#01` numbers) |
| 3d. Creator Style #4: Apple-Keynote Teardown | `teja-style-apple-keynote-teardown` | R (`I Rebuilt Tolan` 9:16-adapted — tinted aura halos + 50/50 dark app-video intercuts, `Decision 1` slide-offs, 1.0×→1.75× iPhone scroll zooms, 3D cards & drawn rings) |
| 4. Code-first Remotion build & RTX 4050 render | `teja-chundu-remotion-production` | E + U (Step 0 Real-Asset Gap Audit — ask Teja first, zero fake CSS UI; RTX 4050 Chrome GPU, `D:\teja-chundu\` disk safety, `<FastClip>` 45× speedup, snappy curves & `54–62 px` word-pop captions) |
| 0 / 6. Reusable resource vault & asset promotion | `teja-chundu-reusable-resources` | U (Central vault `resuable_resources/`: Step-0 lookup before creating/downloading duplicates, real Apple PNG mockups `<RealAppleDevice>`, avatar refs, music/SFX, fonts, kit, `C:` disk ceiling & end-of-episode promotion) |
| 4b. High-CTR Thumbnail & Cover Studio | `teja-chundu-thumbnail-cover` | U + R (3-Element Thumbnail Law, 9:16 + 4:5 profile-grid safe zone, 16:9 YT thumbnail, real app proof + `Seedream 5.5` natural face + crisp vector type, 160 px mobile-squint test, manual approval gate) |
| 5. Pre/post-render QA & YT/LinkedIn/X growth | `teja-chundu-qa-and-growth` | U + E (safe zones, 0:03 seam audit, multi-platform personal brand loop) |
| 5b. Multi-agent micro-motion & edit forensics observer | `teja-chundu-micro-motion-observer` | U + R (6 fps micro-action filmstrips + parallel subagents per reference video + draft collision/highlight auditor: cursor-driven box drags/resizes, background pulls, scroll inertia, zero-collision & highlight precision) |
| 6. Daily video critic & continuous improvement | `teja-chundu-video-critic-and-improver` | U + E (80-pt blind reference scorecard, **10 Hard Auto-Rejection Vetoes** incl. floating corner dots, clipped hook shoulders, static checklist endings; min 68/80 to ship, compounding `improvement-log.md`) |
| 7. Fastest-growth & niche-pivot playbook | `teja-chundu-growth-engine` | U + R + E (retention-graph diagnostics, 10/20/30-video Kill-or-Scale & Niche Pivot protocol, weekly outlier mining) |

## Shared knowledge folders
- `knowledge/teja-chundu/`: reference study (`reference-study.md`), viral transcript forensics (`viral-script-forensics.md`), pixel-level forensics (`frame-by-frame-forensics.md`), 3-fps after-face motion playbook (`after-face-effects-playbook.md`), end-to-end v2 vs refs audit (`v2-vs-refs-forensic-audit.md`), and compounding mistake/upgrade log (`improvement-log.md`).
- `knowledge/visuals/`: the Ricks and Celyxi measurements (Hidden Hands).
- `knowledge/narration/`: the long-form and Shorts narration studies.
- `knowledge/panic-lab/`: the Zombie Outbreak study.
- `knowledge/craft/`: how the references are made (characters, worlds, voice, captions, sound), compared with ours.
- `knowledge/growth/`: growth research and the weekly logs (`log.md`, `teja-chundu-log.md`).
