---
name: blender-color-materials-lookdev
description: >-
  Use whenever choosing color palettes, biome lighting moods, AgX color grading,
  or authoring realistic PBR materials and textures (wood planks, muddy/clear/moonlit
  water, layered cutaway soil, weathered asphalt, damp cinderblock/concrete, translucent
  foliage, rippled desert sand, clearcoat car paint, glossy swarm chitin) in Blender 4.2.
  Calibrated from 3 viral "Mildly Elsewhere" references so renders stop viewers scrolling.
---

# Blender Color Science, Viewer-Retention Palettes & Realistic PBR Textures

Synthesized from forensic analysis of **3 viral *Mildly Elsewhere* 3D explainers** (*Flooded Basement*, *Crab Tunnels*, *Desert Oasis*) so every future build nails scroll-stopping color, lighting, and tactile surface textures on pass 1. Pairs directly with `blender-hero-asset-and-environment-craft` (3D geometry/CC0 assets/dressing) and `blender-render-qa-gate`.

---

## 1. The Universal Scroll-Stop Color Law (Measured Across All 3 Biomes)

Viewers scroll past flat, milky, low-contrast 3D in `< 200ms`. Across all 3 biomes, **ONE universal mathematical law** separates studio-grade viral 3D from amateur washed-out CG:
> **Shadows are ALWAYS richly chromatic (`sat_by_brightness[0] = 0.70–0.77`, strictly higher than highlights `0.38–0.55`) — NEVER dead milky grey (`shadow_sat = 0.10`).**

| Biome `--profile` | Measured Ref | Target Brightness | `shadow_val` Max | `shadow_sat` Min | Contrast Min | Colourfulness |
|---|---|---:|---:|---:|---:|---:|
| **`temperate`** *(Suburban / Arch / Basement)* | `v1` (`106.7`) | `88 – 136` | `<= 0.16` *(ref `0.08`)* | `>= 0.22` *(ref `0.45`)* | `>= 5.5 : 1` *(ref `10.4`)* | `>= 12` *(ref `16.3`)* |
| **`tropical`** *(Rainforest / Road / Swarms)* | `v2` (`105.7`) | `86 – 136` | `<= 0.14` *(ref `0.08`)* | `>= 0.35` *(ref `0.58`)* | `>= 6.0 : 1` *(ref `10.6`)* | `>= 19` *(ref `28.7`)* |
| **`high_key_desert`** *(Sahara Dunes / Oasis)* | `v3` (`135.5`) | `110 – 152` | `<= 0.35` *(ref `0.31`)* | **`>= 0.55`** *(ref `0.81`!)* | `>= 2.3 : 1` | **`>= 28`** *(ref `41.9`)* |
| **`night_drama`** *(Midnight Storm / Moonlit Sea)* | `v1/v2 Act 3` | `32 – 92` | `<= 0.09` | `>= 0.25` | `>= 7.5 : 1` | `>= 10` |

*Why High-Key Desert (`shadow_val = 0.31`) looks breathtaking while our old v2 (`shadow_val = 0.32`) looked terrible:* High-key sand shadows are filled with **warm orange multi-bounce GI (`shadow_sat = 0.81`)** + razor-sharp low sun shadows (`1.1°` sun disk). Milky CG happens when unsplit sky fills shadows with **desaturated grey (`shadow_sat < 0.20`)**.

### The 60-30-10 Focal Hierarchy & Story Color Rules
1. **60% Calm Grounded Stage:** Medium-cool weathered asphalt (`#7F888C`, NEVER pitch black!), deep forest grass (`#2E6614`, NEVER neon lime!), crisp off-white clapboard (`#DCE1E6`, linear `<= 0.78`), warm beige CMU (`#B8A890`), or golden ochre dunes (`#CD8E3C`).
2. **30% Supporting Material Anchor:** Aged honey wood (`#9E5624`), slate-blue neighbor house (`#566B82`), terracotta clay (`#A84838`), glossy dark capillary wet earth (`#4B3018`), or olive date palms (`#587629`).
3. **10% Unmistakable Focal Hero Pop (1–2 per shot):** Yellow hose on dark lawn, scarlet crabs (`#C81E1E`) + yellow excavator (`#D89A2B`) on gray road, emerald soda can (`#0B8077`) on warm amber wood (`150°` split-complementary!), crimson clearcoat truck (`#A80E16`), cyan aquifer water (`#85DCF8`) against dark wet desert sand, or neon-green LED (`#44FF6E`).
4. **NEVER paste raw sRGB numbers into Blender!** Linear `0.40` green = blinding neon; linear `0.95` white = brighter than snow. Always pick from [resources/palettes.json](./resources/palettes.json) or call `ml.hex_to_linear("#RRGGBB")`.
5. **Shift Lighting Temperature Across Story Acts:** Act 1 Daylight (`5400K` sun + cool sky) → Act 2 Low-Key Interior (`2900K` warm tungsten carving dark shadows) → Act 3 Night Crisis (deep cobalt-navy `#0F1D36` exterior framing glowing warm interiors or aligned silver moon glitter on dark ocean!).

---

## 2. Cycles OptiX Studio Lighting (`Nishita` + Volumetric Clouds) & 4-Layer Grunge PBR

**Why EEVEE Next + Overcast HDRIs Failed v3:** Screen-space EEVEE lacked true multi-bounce skylight (turning upstairs kitchens into dark grey caves), broke double-`BLENDED` cutaway water, and an overcast HDRI (`median 0.345`) crushed sky fill to twilight levels. **Default to Cycles OptiX (`48` samples + `GPU OIDN ACCURATE`)** via [scripts/cycles_studio.py](./scripts/cycles_studio.py) + [scripts/pbr_fetcher.py](./scripts/pbr_fetcher.py):

```python
import sys
sys.path.insert(0, r"c:\Users\chund\OneDrive\Desktop\yt\.agents\skills\blender-color-materials-lookdev\scripts")
import cycles_studio as cs, pbr_fetcher as pf, material_library as ml

cs.configure_cycles_optix(sc, samples=48, use_gpu_oidn=True, look="AgX - Medium High Contrast", exposure=0.10)
cs.setup_nishita_daylight_world(sc, biome="temperate", sun_elevation_deg=48, sun_rotation_deg=-35)
cs.build_volumetric_cumulus_sky(sc)  # visible_shadow=False -> bright fluffy clouds, zero gloom!
```

### Verified Hardware & Quality Invariants (Blender 4.2.3 on RTX 4050 6 GB / 15.2 GB RAM)
- **Strict OptiX-Only Device Lock (+ Mandatory Process-2 Re-Lock!):** Explicitly disable integrated AMD `HIP` and `CPU` so only RTX 4050 `OPTIX` renders. **CRITICAL TRAP:** `bpy.context.preferences` is **NOT saved inside `.blend` files!** Every separate render script MUST call `cs.enable_optix_gpu(sc)` immediately after `open_mainfile()`, or Cycles silently falls back to CPU (`105s/frame` vs `~6s/frame` on RTX 4050!).
- **MANDATORY `sc.render.use_simplify = True`:** In Blender 4.2.3, `texture_limit_render = "1024"` is silently ignored unless `use_simplify = True`!
- **GPU OpenImageDenoise (`OPENIMAGEDENOISE`, `denoising_use_gpu=True`, `RGB_ALBEDO_NORMAL`, `ACCURATE`):** Preserves crisp clapboard grooves, wood grain, and skin pores without OptiX waxiness (`~3.5–8.0s/frame` at `48–64` samples).
- **Gentle Cycles Sky Split (`0.25` Camera/Glossy/Transmission vs `0.20` Diffuse + `diffuse_bounces = 4`):** Keeps sunlit white siding gleaming (`sRGB 235–245`), upstairs rooms bright via real multi-bounce GI, and shadows cool-blue (`sat >= 0.35`).
- **Closed-Prism Cycles Cutaway Water (`cs.make_cycles_cutaway_water_mats()`):** ONE solid closed water volume (`Top IOR=1.333`, `Front cut slice IOR=1.025`, shared `VolumeAbsorption`, `Light Path → Is Shadow Ray` procedural Voronoi caustics, and a 6mm physical dielectric meniscus rim).
- **Zero-Login Photographic CC0 PBR Stack (`pf.fetch_pbr()` + `ml.make_cycles_grunged_pbr()`):** Pre-fetch real 1K Poly Haven fast-CDN maps (`wood_table_worn`, `plywood`, `brown_mud_02`, `bicolour_gravel`, `grey_roof_tiles`, `concrete_floor_worn_001`, `concrete_block_wall`, `brushed_concrete`, `leafy_grass` — `10×` faster/smaller than multi-MB zips & native `1024px` match for `texture_limit_render='1024'`) + `ambientCG` (`Ground109`, `WoodSiding009`) to `D:\assets_library\pbr\`, then layer **(1) baked AO + anti-tiling macro noise + (2) raytraced crevice AO + (3) Cycles `ShaderNodeBevel` edge wear / workshop dust & oil + (4) 4-channel physical wetness** (`darken + mirror rough 0.06 + coat 0.85 + normal flatten`).

---

## 3. The 4-Channel Material Realism Law & Ready-Made Shaders

Every hero material MUST combine: **(1) Multi-scale Albedo Variation** + **(2) Spatially Varying Roughness Map** + **(3) Dual-scale Bump/Normal Relief** + **(4) `ShaderNodeAmbientOcclusion` Cavity Darkening**. For large hero surfaces, **prefer real 1K CC0 PBR photo maps** (ambientCG / Poly Haven via `ml.make_pbr_image_material()`), or use our calibrated procedural builders below:

| Surface / Material | `material_library.py` Call | Visual Secret Learned From the 3 Reference Videos |
|---|---|---|
| **Real 1K CC0 PBR Maps** | `ml.make_pbr_image_material(name, col, rgh, nrm)` | Wires CC0 `Color + Roughness + Normal` + AO cavity darkening (`use_box_projection=True` for UV-free cutaways). |
| **Aged Plank Wood** | `ml.make_plank_wood()` | **18:1 stretched directional Noise fibers (zero zebra sine-waves!)**, dark beveled plank seams, glossy dark oil blotches, matte pale dust scuffs, varnish-vs-pore roughness (`0.26–0.74`). |
| **Silty Muddy Floodwater** | `ml.make_muddy_water(frame_end=NF)` | **Opaque silt-brown (`Transmission = 0`)** + `IOR 1.333, Rough 0.04, Coat 0.85` + flow-stretched swell & chop bump + faint current foam streaks so Fresnel mirrors sky & trees. |
| **Clean Cutaway Water** | `ml.make_clear_water(cutaway_front_face=False/True)` | Top/volume: `Transmission 0.88`, `IOR 1.333`, emerald-slate `VolumeAbsorption`. **Front slice face: `cutaway_front_face=True` (`IOR 1.03` prevents black TIR!)** + 4mm beveled meniscus edge. |
| **Moonlit Night Ocean** | `ml.make_moonlit_ocean(frame_end=NF)` | Deep indigo (`#0E1D29`→`#1E384E`), horizontal parallel swell bands aligned to catch silver moonlight shimmer track. |
| **5-Band Cutaway Soil** | `ml.make_layered_soil(z_top, z_bottom)` | Clean geological strata (**zero uniform corduroy waves!**): dark topsoil → ochre sand → **glossy wet capillary band (`R=0.18, Coat=0.72`)** → pitted deep clay + bright white quartz specks + vertical seepage drips. |
| **Crushed Drainage Gravel** | `ml.make_gravel_bed(scale=55)` | High-contrast salt-and-pepper Voronoi aggregate (`#262523`→`#B8B2A6`), sharp pebble bump (`0.72`) + crevice AO. |
| **Auto-Triplanar CMU + Seepage** | `ml.make_cinderblock(plane="AUTO")` | Auto-switches `(X,Z)` vs `(Y,Z)` by surface normal (zero side-wall stretching!), recessed mortar + **vertical wet streaks darkening albedo ×0.56 AND dropping roughness `0.86 → 0.16`**. |
| **Damp Basement Concrete** | `ml.make_damp_concrete(puddle_amount=0.58)` | Warm mottled slab where wet zones darken AND drop to mirror **`Rough 0.10, Coat 0.82`** reflecting ceiling lights/worklights. |
| **Weathered Asphalt Road** | `ml.make_chipped_asphalt()` | **Sun-bleached medium-cool gray (`#7F888C`, never pitch black)** + tire-wear darkening + aggressive crushed-stone aggregate bump that survives 4cm worm's-eye macro shots. |
| **Rippled Desert Sand** | `ml.make_rippled_desert_sand()` | Golden ochre (`#CD8E3C`→`#DFA365`) with tight windward `Wave` ripples catching low-angle raking sun. |
| **Translucent Canopy Foliage** | `ml.make_translucent_foliage()` | Glossy leaf wax (`R=0.34–0.52`) + **`22% Translucent BSDF` warm chartreuse-gold shift (`#96C768`)** over deep `#224212` shadows + per-instance random green tint. |
| **Glossy Swarm Chitin** | `ml.make_glossy_swarm_chitin()` | `Object Info → Random` 4-band hue jitter (55% scarlet, 30% vermilion, 12% ruby, 3% plum) + waxy `R=0.26, Coat=0.45` highlight dots so dense crowds stay crisp. |
| **Automotive Clearcoat** | `ml.make_automotive_paint("#A80E16")` | Deep metallic cherry (`Metallic 0.32`), grazing falloff, flake micro-bump, **`Coat Weight 1.0, Coat Roughness 0.035`** paired next to `ml.make_rubber_trim("#35383B")` matte ABS flares. |
| **Black Waterproof Membrane** | `ml.make_waterproof_membrane()` | Jet-black satin tar sheet (`#101215, R=0.20–0.34, Coat=0.45`) adhered to exterior CMU walls. |
| **Flowing Pipe Water & Rising Gas** | *Shader-scrolled continuous ribbon* | **NEVER fake flowing water or gas with big spheres/beads!** Animate **UV/Noise-scrolled foam streaks + wave bump** along a continuous ribbon (`Emission <= 0.55` under AgX; micro-bubbles `<= 6mm` only); drive curved rising liquid via World-Z shader clip + glossy horizontal meniscus cap; build gas/smoke as a continuous noise-scrolled translucent ribbon (`LayerWeight` edge fade + scrolling 3D Noise alpha). |

---

## 4. Mandatory Automated Look-Dev Gate (`scripts/look_audit.py`)

Run BOTH modes alongside `scene_audit.py` and `asset_audit.py` before any full animation render:
```powershell
# A. Pre-render .blend shader & lighting audit
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-color-materials-lookdev\scripts\look_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\look_audit.json

# B. Post-still / post-render biome color & contrast audit
python ".agents\skills\blender-color-materials-lookdev\scripts\look_audit.py" --img D:\my-short\qa\still.png --profile temperate --ref D:\my-short\ref.mp4 --out D:\my-short\color_audit.json
```
*(Choose `--profile temperate | tropical | high_key_desert | night_drama` to match the scene's biome!)*
