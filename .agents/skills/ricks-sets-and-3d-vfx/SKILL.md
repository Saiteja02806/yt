---
name: ricks-sets-and-3d-vfx
description: >-
  Use whenever designing, building, lighting, or adding 3D visual effects (VFX)
  to Rick's-style 3D cartoon background sets in Blender 4.2. Implements both
  reverse-engineered Rick's world modes (Mode A tactile semi-realistic dioramas
  and Mode B plum-outlined graphic interiors), 5 dual-tone lighting moods,
  glint-gold + tight bloom/star-sparkle compositor, volumetric sunbeam wedges,
  tunnel dust haze & motes, firecracker spark bursts, thermal heat-shift shaders,
  comic rage steam puffs, radiating impact lines, diegetic 3D signs/clocks/panels,
  and shallow-DoF macro focus pulls. Pairs directly with ricks-character-generator.
---

# Rick's Background Sets & 3D VFX Kit

Builds vibrant, depth-rich **Rick's-style 3D environments, lighting moods, and high-retention 3D VFX** in Blender 4.2 with zero external texture dependencies.

Detailed palettes, lighting tables, 3-plane composition rules, and failure-mode fixes live in [references/ricks-sets-vfx-bible.md](./references/ricks-sets-vfx-bible.md).

---

## 1. Choose Your Set Mode First

1. **Mode A — Tactile 3D Diorama (`rick.mp4` & `rick (2).mp4`):**
   - Use for **heists, prisons, tunnels, mines, westerns, outdoors, and historical stories**.
   - **Rule:** Characters get crisp `#2D1E28` plum outlines; terrain & architecture stay richly bumped semi-realistic 3D (**NO outline on rocks, pebbles, dirt, wood planks, or cliffs**).
   - Ready builders in [scripts/ricks_materials_sets.py](./scripts/ricks_materials_sets.py): `mat_sandstone_rock(crack_gold=True)`, `mat_warm_wood()`, `mat_terracotta_canyon()`, `mat_dirt_floor()`, `mat_glint_gold()`, `scatter_3d_pebbles()`, `make_stenciled_crate()`, `make_beveled_gold_stack()`.
2. **Mode B — Outlined Graphic Interior (`rick 3.mp4`):**
   - Use for **modern offices, corridors, banks, courtrooms, workplaces, and comedy beats**.
   - **Rule:** Architectural furniture, clocks, panels, and desks get crisp `add_outline(obj, 0.010..0.014)` plum outlines over clean tiled/colored walls lit by **dramatic single-color isolation** (e.g., deep cobalt hallway + one warm amber sconce; mint tiled room + angled golden sunbeam).
   - Ready builders in [scripts/ricks_materials_sets.py](./scripts/ricks_materials_sets.py): `mat_graphic_cinderblock()`, `mat_graphic_tile_floor()`, `mat_glass_partition()`, `make_wall_clock()`, `make_electrical_panel()`, `make_hazard_button()`, `make_label_3d()`.

---

## 2. Wire Lighting, Glow & 3D VFX in Any Blender 4.2 Scene

Import both modules alongside `ricks-character-generator`:
```python
import sys
from pathlib import Path

SKILLS = Path(r"c:\Users\chund\OneDrive\Desktop\yt\.agents\skills")
sys.path.insert(0, str(SKILLS / "ricks-character-generator" / "scripts"))
sys.path.insert(0, str(SKILLS / "ricks-sets-and-3d-vfx" / "scripts"))

import ricks_builder as RB
import ricks_materials_sets as RMS
import ricks_vfx_lighting as RVL

# 1. Color management + tight Rick's glow & 4-point star sparkles
RB.configure_ricks_color_management(exposure=-0.15)
RVL.setup_ricks_compositor(fog_threshold=1.0, fog_size=7, streak_threshold=10.5, enable_streaks=True)

# 2. Pick a dual-tone mood ("indoor_warm" | "office_sunbeam" | "night_cobalt_sconce" | "tunnel_lantern" | "sunset_canyon")
RVL.setup_mood_lighting("tunnel_lantern", target=(0.0, 0.0, 0.95))
```

### Drop-In 3D VFX Arsenal ([scripts/ricks_vfx_lighting.py](./scripts/ricks_vfx_lighting.py))
| Viewer Effect | Function Call | Best Story Beat |
|---|---|---|
| **Golden Sunbeam Shaft** | `RVL.make_sunbeam_wedge("Sun", loc, rot_deg=(0,20,0))` | Lazy office/cell window beam, morning roll call |
| **Tunnel Dust Haze & Motes** | `RVL.make_tunnel_dust_haze("Dust", center, opacity=0.13)` | Underground cutaway, secret vault/tunnel reveal |
| **Firecracker Sparks & Smoke** | `RVL.make_spark_burst("Sparks", loc, count=22)` | Digging strike, fuse ignition, alarm short-circuit |
| **Thermal / Explainer Heat Glow** | `mat, hv = RVL.mat_thermal_heat_glow(heat=0.95)` | Highlighting invisible physics, expanding rails, secret paths (`hv` keyframable `0..1`!) |
| **Comic Rage Steam + Purple Head** | `RVL.add_comic_rage_steam(actor.head, head_w=0.45)` | Boss/manager fury, guard catching a mistake |
| **Radiating Impact Action Lines** | `RVL.make_impact_burst_lines("Impact", loc)` | Button slam, gavel bang, shock arrest pop |
| **Practical Lantern / Sconce Pool** | `RVL.make_hanging_lantern(...)` / `RVL.make_wall_sconce(...)` | Cozy tunnel glow or focal light pool in cobalt corridor |
| **Macro Shallow DoF Focus Pull** | `RVL.enable_macro_dof(cam, focus_pt, fstop=2.2)` | Glowing alarm button / padlock foreground + blurred character reacting behind |

---

## 3. Mandatory Visual Verification Gate

Whenever creating a new Rick's set or VFX shot, verify it side-by-side against real Rick's frames before rendering full animation!
Run the built-in 4-scene live showcase verifier (outputs scratch renders to `D:\`):
```powershell
& "C:\tools\blender-4.2.3-windows-x64\blender.exe" -b --factory-startup --python-exit-code 1 --python .agents\skills\ricks-sets-and-3d-vfx\scripts\render_vfx_showcase.py -- --tex D:\ep14_ricks_cast\v2_skill_test\textures --out D:\ep14_ricks_cast\vfx_showcase; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; python .agents\skills\ricks-sets-and-3d-vfx\scripts\build_vfx_comparison.py --ours D:\ep14_ricks_cast\vfx_showcase --out c:\Users\chund\OneDrive\Desktop\yt\episode-14-prison-stay\cmp\ricks_sets_vfx_vs_ref.jpg
```

### Pass Checklist (Inspect Rendered Stills via `read_file`):
- [ ] **3 Depth Planes visible:** Foreground anchor + mid hero stage + rich textured/lit background.
- [ ] **Dual-tone contrast:** Warm key vs cool fill/ambient (zero flat single-color grey walls).
- [ ] **Precious gold & emitters pop:** Saturated gold fronts + thin bright bevel glints + tight 2–3% glow halo (zero washed-out cream or milky white room bloom).
- [ ] **Characters pop off the background:** Warm-ivory faces read clearly against darker/richer colored walls and shadows.
- [ ] **Mode discipline:** No outlines cluttering Mode-A terrain; crisp consistent `0.010–0.014` outlines on Mode-B furniture & props.
