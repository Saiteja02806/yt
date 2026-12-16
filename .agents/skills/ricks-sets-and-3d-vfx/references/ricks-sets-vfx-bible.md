# True-Ricks Background Sets, Lighting & 3D VFX Bible

Measured directly from full-HD frames of `rick.mp4`, `rick (2).mp4`, and `rick 3.mp4` + calibrated color/glow measurements.

---

## 1. The Two Rick's Visual World Modes (Never Mix Randomly!)

| Dimension | **Mode A: Tactile 3D Diorama** (`rick.mp4`, `rick (2).mp4`) | **Mode B: Outlined Graphic World** (`rick 3.mp4`) |
|---|---|---|
| **Best Genres** | Heist, Prison, Western, Mine, Historical, Adventure, Outdoor | Modern Office, City, Comedy, Workplace, Tech, Courtroom |
| **Environment Outlines** | **OFF on terrain & architecture** (rocks, wood, pebbles, rails, cliffs stay rich semi-realistic 3D!). Only characters & comic VFX get plum outlines. | **ON on architecture & hero furniture** (`add_outline(obj, 0.010..0.014)`) over crisp graphic walls & floors. |
| **Surface Craft** | Multi-scale bump + Voronoi cracks (`mat_sandstone_rock`), wood fiber grain (`mat_warm_wood`), scattered faceted 3D pebbles (`scatter_3d_pebbles`), stratified cliffs (`mat_terracotta_canyon`). | Clean tiled walls (`mat_graphic_cinderblock`), square floor tiles (`mat_graphic_tile_floor`), clean specular glass (`mat_glass_partition`), bold 3D wall signs & clocks. |
| **Why It Stops Scrolls** | Pixar-diorama depth contrasting with crisp 2D-on-3D white cartoon leads. | Dramatic color isolation (deep cobalt corridor + one hot amber sconce; mint wall + angled yellow sunbeam). |

---

## 2. The 5 Signature Rick's Dual-Tone Lighting Moods (`setup_mood_lighting`)

> **Golden Rule:** NEVER light a Rick's set with a single flat neutral lamp. Every frame needs a **warm-vs-cool hue split** so shadows stay saturated (≥0.4) and walls shift HUE away from the key light (yellow → orange-brown or warm amber → deep cobalt).

| Mood Preset | Sky / Ambient | Key Light | Secondary / Contrast | Reference Frame |
|---|---|---|---|---|
| `indoor_warm` | Cool slate top `(0.12, 0.16, 0.28)` / warm horizon | Warm amber `SPOT` upper-left `(1.0, 0.84, 0.62)` | Cool blue shadowless `AREA` fill right + warm wall patch | `rick1/f_016`, `f_017` |
| `office_sunbeam` | Bright blue daylight sky | Crisp warm-white key `AREA` | Hard angled golden `SPOT` `(1.0, 0.82, 0.22)` + `make_sunbeam_wedge()` | `rick3/f_005`, `f_006` |
| `night_cobalt_sconce` | Deep sapphire night `(0.03, 0.07, 0.34)` | Saturated cobalt blue wash `(0.12, 0.34, 1.0)` | ONE hot amber `make_wall_sconce()` focal pool over hero | `rick3/f_022`, `f_016` |
| `tunnel_lantern` | Cool dark slate `(0.04, 0.06, 0.12)` | Real `make_hanging_lantern()` amber `POINT` | Cool blue rim fill + warm candle bounce + `make_tunnel_dust_haze()` | `rick1/f_004`, `f_023` |
| `sunset_canyon` | Deep blue zenith → glowing peach-orange horizon | Low warm golden `SUN` `(1.0, 0.78, 0.48)` | Cool blue sky bounce opposite sun | `rick2/f_008`, `f_025` |

---

## 3. The 10 Signature 3D Viewer Effects (`ricks_vfx_lighting.py`)

1. **Volumetric Sunbeam Wedge (`make_sunbeam_wedge`):** Translucent angled golden plane with soft horizontal X-fade + sharp window top/bottom edges (`opacity=0.30..0.36`), paired with a matching warm `SPOT` wall patch (`rick3/f_005`).
2. **Tunnel Dust Haze & Floating Motes (`make_tunnel_dust_haze`):** 3 soft procedural noise translucent depth planes (`opacity=0.12..0.16`, zero noisy EEVEE volumetric flicker!) + 30–50 glowing golden 3D dust motes (`rick1/f_023`).
3. **Glint Gold + Tight Compositor Halo & 4-Point Star Sparkles (`mat_glint_gold` + `setup_ricks_compositor`):**
   - Gold body stays saturated (`(0.86, 0.44, 0.022)`), NEVER flat white on top!
   - Narrow `normal.z` top-bevel glint band (`0.56..0.88`, `glint_mult=7.5`) pushes ONLY rounded edges over the Compositor `FOG_GLOW` (`threshold=1.0, size=7`) & `STREAKS` (`4 streaks @ 45°, threshold=9.5..12`) thresholds — producing crisp tight golden halos + 4-point sparkles without milky room bloom!
4. **Firecracker / Fuse Spark Burst & Smoke (`make_spark_burst`):** 18–26 radiating thin emissive golden-white spark cones (`Strength=9.0`) + translucent rising smoke sphere + warm flickering `POINT` light (`rick1/f_022`).
5. **Thermal / Explainer Heat-Glow Color Shift (`mat_thermal_heat_glow`):** Animated `HeatLevel` (`0.0` neon violet → `0.45` hot orange → `1.0` bright yellow) turning solid mechanical parts (rails, locks, pipes, gold trails) into instant visual explainers (`rick2/f_016`, `f_017`).
6. **3D Comic Rage Steam & Purple Face (`add_comic_rage_steam`):** Tints the character's skull furious violet `(0.52, 0.14, 0.86)` while popping twin clusters of plum-outlined 3D cartoon white steam puffs from both temples (`rick2/f_008`).
7. **3D Radiating Impact Action Lines (`make_impact_burst_lines`):** 5–9 crisp dark-plum 3D poly-curve strokes fanning out around button slams, gavel hits, or shock pops (`rick3/f_001`).
8. **Macro Shallow DoF Focus Pull (`enable_macro_dof`):** `f/2.0–3.2` focus locked on a glowing foreground trigger (`make_hazard_button`, padlock, dynamite fuse, gauge) so the reacting character behind stays readable yet cinematically blurred (`rick3/f_001`).
9. **3D Diegetic Visual Props (`make_stenciled_crate`, `make_wall_clock`, `make_electrical_panel`, `make_label_3d`):** Tell time, danger, and setting inside the 3D world (`CANDLES 40 LBS`, `ELECTRICAL PANEL`, `MAY 1880`, ticking clocks, `VAULT WEIGHT` gauges) instead of cheap flat screen text!
10. **Color-Isolated Focal Window & Glass Reflections (`mat_glass_partition`):** Keep 85% of night/interior shots cool cobalt so ONE glowing warm window, sconce, or red emergency button pulls the viewer's eyes instantly (`rick3/f_016`, `f_022`).

---

## 4. Three-Plane 9:16 Composition Formula (Always Apply!)

Every Rick's 9:16 shot stacks **3 depth planes** so it never feels like an empty box:
1. **Foreground Edge Anchor (`0.5–1.2 m` from camera):** Stenciled crate, scattered 3D pebbles, wooden desk corner, glowing red button, or railroad tie framing the bottom third.
2. **Hero Stage (`2.0–2.8 m`):** Rick's character grounded cleanly with real contact shadow + hero interactive prop + local VFX (steam/sparks/sunbeam).
3. **Rich Storytelling Background (`3.2–12 m+`):** Textured sandstone wall + lantern + gold vein, tiled wall + clock + electrical panel, or sweeping terracotta canyon cliff + twilight sky gradient.

---

## 5. Common Mistakes to Never Repeat

- **Flat grey walls under single white light:** Always pick one of the 5 dual-tone lighting moods (`setup_mood_lighting`).
- **Washed-out cream gold:** Always use `mat_glint_gold()` + rounded bevels (`segments=4`) + `Standard` view transform (`exposure=-0.15`), never plain metallic yellow under `AgX`.
- **Milky white bloom over whole frame:** Keep `FOG_GLOW` `threshold >= 1.0`, `mix <= -0.25`, and only push true emitters (bulb cores, sparks, narrow gold bevel glints) above `1.0`.
- **Outlining terrain in Mode A:** Outlining rocks/pebbles/ground turns a tactile diorama into visual noise — outline ONLY characters, held props, and Mode-B architectural pieces!
