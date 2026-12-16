# 3D visuals knowledge base

Built 13 Nov 2026 from three Shorts:
- "How One Cart Stopped an Entire Army" (RicksClips)
- "The Bell That Caught A Thief" (Celyxi)
- "Claude Fable 5.2 vs Opus 5.5 Makes RicksClips Short", a comparison of Claude-made versions against the originals. It is an advert for the maker's app, so its process claims are theirs.

Earlier studies: `../../design-study/design-guide.md` and `../../design-study/learning-notes.md`.

| File | What it covers |
| --- | --- |
| [characters.md](characters.md) | Measured proportions, face construction, expression set, hands, outlines, shading, costumes, crowds, 18 rules |
| [backgrounds.md](backgrounds.md) | Materials, palettes (hex), lighting, depth, measured brightness and saturation, 15 rules |
| [shots-and-editing.md](shots-and-editing.md) | Shot lists, camera travel instead of cuts, literal pictures, captions, sound, 14 rules |
| [claude-made-shorts.md](claude-made-shorts.md) | How the Claude versions were made, where they fall short, 12 rules |
| [look-upgrade-2026-11.md](look-upgrade-2026-11.md) | 17 Nov 2026 ranked plan to reach Ricks look (light, textures, framing, outfits, faces, props); sheets in look-upgrade/ |
| [longform-frame-bar.md](longform-frame-bar.md) | 21 Nov 2026 long-form study (Zombie Outbreak, 1 MINUTE): measured frame bar, 12 things the references do, the checklist every frame must pass; frames in longform-study/ |
| [img/](img/) | 10 reference sheets (proportions with measurement lines, expressions, hands, contact sheets, fly-through transitions) |

## The ten things that matter most
1. **Brightness 100–115 and saturation 23–27** on average (ours: 51 and 12). Night shots stay at 60–80, with coloured rim light on faces.
2. **Character build** (Celyxi):
   - about 3.6 heads tall; head as wide as the body;
   - eye dots 8–10% of head width, 25% apart, halfway down the head;
   - brows high; small mouth; no nose;
   - outline 3% of head width on the head, 2% on clothes and inner lines.
3. **Matte two-tone skin.** No shiny hotspots, no shadows across the face.
4. **Expressions swap per shot, on the word.** Dots for deadpan, arcs for happy or smug, ring eyes with sweat for shock. Mouths move only on quoted lines.
5. **Costume:** one saturated colour, one pattern and 1–2 trims. Colour-code the two sides of the story. Each recurring person keeps one signature mark.
6. **Sets:**
   - No flat fill over 10% of the frame.
   - Break up a wall every 3–4 m.
   - One landmark per location.
   - Practical lights with bloom.
   - A foreground element in about 60% of shots.
   - Depth of field behind close-ups.
   - Haze only on far layers, never a brown wash over everything.
7. **One rich location can carry a lot:** 1–2 sets with 8–12 camera positions each beats 10 thin sets.
8. **A new picture every 1.7–2.5 s,** changing on the stressed word (±0.1 s). Inside one place, move the camera there (0.3–0.7 s fly-through) instead of cutting. Every held shot moves.
9. **Animation timed from word timestamps,** never hard-coded seconds. Mechanisms become colour-coded diagrams inside the set (green = safe, red = danger).
10. **Sound:** a music bed under 100% of the runtime, an effect on every visual hit, −14 LUFS.

## Channel rules that override the references
- **No AI image or video generation.** The comparison video used bought or generated images; we build everything in code, or use licensed or CC0 assets with the user's OK.
- **Captions only as `.srt`.** No burned-in word captions in long-form.
- **Mike is the only voice.**

Skill that uses this: `hidden-hands-3d-visuals`.
