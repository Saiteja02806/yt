---
name: teja-chundu-qa-and-growth
description: >-
  TEJA CHUNDU PERSONAL BRAND CHANNEL ONLY. Mandatory pre-render and post-render quality gate
  plus personal-brand multi-platform growth loop (YouTube Shorts, LinkedIn, X/Reels). Verifies
  Shorts safe zones, phone-screen text legibility, 0:03 HeyGen audio/lip-sync seam, motion-every-2s
  density, -14.5 LUFS audio, YouTube authenticity policy compliance, and weekly founder-brand
  metrics. Use BEFORE every full render, AFTER every final MP4 encode, and during weekly
  performance reviews. Not for Hidden Hands or Panic Lab.
---

# Teja Chundu: Quality Gate & Personal Brand Growth Loop

Works with: `teja-chundu-brand-and-ideas` (ideas & pillars), `teja-chundu-heygen-voice-audio` (audio gate), `teja-chundu-motion-design-system` (safe zones), `teja-chundu-remotion-production` (renders), and `.claude/skills/channel-growth/SKILL.md` (general YouTube mechanics).

## 1. Gate 1 / Pre-Render Gate 2 — 3-Part Preflight Audit (MANDATORY Before Full Render!)

Before running ANY full RTX 4050 render, generate **3 mandatory visual proofs** into `D:\teja-chundu\episodes\<slug>\checks\` and inspect via `read_file`:
1. **0–2.0 s 8-Frame Word-Onset Phoneme Lip-Sync Strip** (`f0` + exact spoken word-onset frames from `timings.json` through `f56`): verifies bilabial lip closures (`P/B/M`), open vowels (`A/O`), `<= 1 frame` (`33 ms`) sync, and presenter held **100% solid `>= 1.60 s` (`f48`)**.
2. **200% Bezel-Fit Corner Crop (`<RealAppleDevice>`)**: confirms `0 px` top gap behind Dynamic Island and zero inner-screen corner bleed.
3. **6-Beat Layout + Spotlight Start/End Dual-Frame Sheet**: confirms `0 px` spotlight drift on zoomed UI, zero caption overlap (`Y <= 1375` vs caption `Y = 1468`), and full Shorts/Reels safe-zone compliance.

**Tip (`< 90 s` fixes):** If a post-render tweak touches only 1 beat, NEVER re-render all 1,300+ frames — render only `--frames=a-b` on the RTX 4050 and splice cleanly with FFmpeg!

| Check | Pass Criteria | Instant Fail / Fix |
|---|---|---|
| **1. First-Frame Stop Power (`f0015`)** | Headline + live animated UI card + Teja HeyGen frame all crisp & balanced at second 0.5. | Blank fade-in, tiny text, or empty black frame. |
| **2. YouTube Shorts Safe Zones** | Zero important text/metrics inside `x > 920` (lower right icons) or `y > 1620` (bottom title overlay) or `y < 140`. | Captions sitting at `y: 1750` or UI badges clipped on right edge. |
| **3. Phone Legibility Test** | Shrink image mentally to a 6 cm phone width: every code line, headline, label, and number is effortlessly readable! | Tiny `14px` raw browser text or cramped 30-line code blocks (keep code blocks ≤ 12 focused lines!). |
| **4. Zero Collision Check** | Captions NEVER overlap Teja's face (in split-screen) or overlap key numbers/cards in full-screen beats. | Caption running across HeyGen chin or chart label. |
| **5. Visual Density & Rhythm** | **10–14 distinct visual shots** per 44 s Short (`avg 3.2–3.8 s`/shot); no static state held > 2.5 s; mixes **35–40% real documentary B-roll + 15% full-bleed proof + 45% Swiss math** (Mode B). | 100%-synthetic vector-only animation with zero real-world documentary texture, or 1 static graphic held 8 s. |
| **6. "Does This Look Coded?" Blind Pro-Editor Test (`U + E`, 02 Dec 2026)** | Looks indistinguishable from a senior human editor's Premiere Pro + After Effects timeline (`SpaceX` / `Claude` bar): zero neon glows, zero chunky Tailwind boxes, ultra-light `200–300` hero digits on Mode B, solid `#000`/`#FFF` inverted highlights on full-bleed proof pages, compact `36–42px` captions, hard audio-motivated cuts (zero CSS `filter: blur()` wipes). | **INSTANT REJECT** if ANY shot has neon blue box-shadows, fake `● LIVE` terminal headers, floating mini-browser cards with traffic lights, yellow highlighter bars, oversized `60px+` glowing captions, or cheesy CSS blur transitions! |

## 2. Gate 2 — Post-Render MP4 & Audio QA (NEVER Ship Without Watching!)

After rendering `final_<slug>.mp4`, run automated probes AND **watch the actual MP4 via `read_file`**:

1. **Stream & Decode Probe (FFmpeg):**
   - Resolution `1080×1920`, `30 fps`, `h264 (yuv420p)`, `aac 48 kHz`.
   - Zero decode errors (`ffmpeg -v error -i final.mp4 -f null -`).
2. **Loudness Gate (`ebur128`):**
   - Integrated loudness: **`-14.5 LUFS ± 0.5`** (`-14.0` to `-15.0`).
   - True peak: **`<= -1.0 dBTP`**.
   - LRA: **`2.0–5.5 LU`**.
3. **The 0:00–0:03 Lip-Sync & Presenter Hold Audit (Watch MP4 directly — HARD GATE `U`, 03 Dec 2026!):**
   - **Audio-vs-Video Speed Lock Check:** Verify the presenter clip's playback speed matches the final VO speed word-for-word (`<= 33 ms` / `±1 frame` drift across `"word 1 → word 6"`). If VO was sped up or re-paced after presenter generation, confirm piecewise word-anchor frame warping (`hookLipSyncFrame`) is active — **INSTANT FAIL** if `localFrame={frame}` is played over a re-paced VO!
   - **Presenter Hold Duration:** Keep the presenter 100% solid at least through **`1.50–1.60 s`** (never start fading out early at `1.3–1.4 s`!), followed by a smooth `9–10 frame` glide-out.
   - Check teeth/eyes/hands for naturalness (zero warping or sudden jumps).
4. **Caption Sync & Spelling Audit:**
   - Spot-check start, middle, and ending words: captions land within `±1 frame` of speech, zero split numbers (`$10.5B`), zero misspellings of technical terms (`PostgreSQL`, `JWT`, `MRR`, `B-tree`).
5. **Authenticity / Monetization Policy Check:**
   - Confirm this video has **original script, original visual flow, and Teja's own builder thesis** — NOT a near-duplicate recycled template (keeps the channel 100% clear of YouTube's July 2025 "inauthentic content" policy).

---

## 3. Personal Brand Distribution Engine (1 Video → 4 Platforms!)

Unlike faceless entertainment channels (which rely only on YouTube Shorts ad RPM), **a Founder & Developer personal brand monetizes through authority, network, inbound opportunities, products/SaaS users, and high-RPM tech sponsorships.**

Publish EVERY approved 1080×1920 Short natively (zero watermarks!) across:
1. **YouTube Shorts** (Primary discovery & evergreen library — schedule **Tue/Wed/Thu 12–4 PM US Eastern / 9:30 PM–1:30 AM IST** for global Tier-1 tech reach).
2. **LinkedIn Native Video** (HUGE ROI for founders & engineers — attach a 4-line crisp text takeaway + 1 question in the post body; upload MP4 natively, never paste a YouTube link!).
3. **X (Twitter) Native Video** (Builders, indie hackers, VCs live here — pair with a 2-sentence hook tweet + optional follow-up reply linking code/diagram).
4. **Instagram Reels** (Secondary founder/tech audience — zero extra work, same file).

## 4. Packaging Rules (Title, Description, Pinned Comment)
- **Title:** Plain, sharp, specific curiosity — state the system/number clearly (`"Why 1 Missing Index Makes Your DB 100x Slower"`, `"200-User SaaS vs 50,000-User Startup (The Math)"`). No ALL-CAPS clickbait spam.
- **Description:** 2-sentence summary + exact technical sources / engineering blog links (builds instant developer credibility!).
- **Pinned Comment (Personal Brand Flywheel):** Pin ONE sharp builder question (e.g., *"What's the nastiest production bottleneck you've hit?"* or *"Would you take $20K MRR solo or raise $2M?"*) — reply to EVERY real comment in the first 24 hours!

## 5. Personal Brand Growth Roadmap & Weekly Log

Track every post in `knowledge/growth/teja-chundu-log.md`:

| Stage | Videos | Target Cadence | Key Metrics to Watch | Goal to Level Up |
|---|---|---|---|---|
| **Stage 0: Lock Signature Style** | Videos 1–10 | 2–3 Shorts/week | Viewed % (`> 70%`), Avg % Viewed (`> 85%`), **Saves & Shares per 1K views**, LinkedIn/X replies from real builders | Reusable Remotion kit complete; clear top-performing pillar identified. |
| **Stage 1: Franchise & Series** | Videos 11–30 | 3 Shorts/week | Median views rising; repeat commenters recognizing Teja by name; inbound DMs from founders/devs | Double down on top 2 series (e.g., *Startup Math* + *Under The Hood*); first viral breakout (`50K+` views). |
| **Stage 2: Deep-Dive Authority** | 30+ Shorts / 1K+ core audience | 2 Shorts + 1 Long-Form (6–8 min 16:9) every 2 weeks | Long-form AVD (`> 45%`), returning viewers, newsletter/product/GitHub clicks | Turn top-performing Shorts into deep animated 16:9 breakdowns; compound personal brand equity. |

### Weekly Log Table Template (`knowledge/growth/teja-chundu-log.md`)
```markdown
| Date | Slug | Pillar | Mode | Duration | YT Views (7d) | Viewed % | Avg % | Saves/Shares | LinkedIn/X Signal | Verdict | Lesson |
|---|---|---|---|---|---|---|---|---|---|---|---|
```
