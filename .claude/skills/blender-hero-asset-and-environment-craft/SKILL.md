---
name: blender-hero-asset-and-environment-craft
description: >-
  Use whenever modeling, importing, or dressing 3D vehicles, machines, buildings,
  hollow-core architectural cutaways, terrain, foliage, ground clutter, or room
  interiors in Blender 4.2 ("Mildly Elsewhere" quality standard). Enforces
  multi-part silhouettes, CC0-first sourcing for hero vehicles/foliage, true
  anatomical cutaways (hollow CMU, waterproofing membrane, gravel pocket, 3D roots),
  Geometry Nodes micro-dressing, and bans toy-box placeholders, lollipop trees,
  metaball clouds, and empty rooms.
---

# Blender Hero Asset, Cutaway Anatomy & Environment Craft

Distilled from forensic inspection of 3 viral *Mildly Elsewhere* Shorts (*Flooded Basement*, *Crab Tunnels*, *Desert Oasis*). **One weak placeholder drags the entire frame down to amateur.** Pairs with `blender-color-materials-lookdev` (materials/lighting) and `blender-render-qa-gate`.

---

## 1. The 4-Tier Asset Craft Floor & CC0-vs-Procedural Decision Matrix

Maintain a persistent CC0 asset & 1K PBR library on **`D:\assets_library\`** (NEVER `C:`), strip rig widgets (`wdg_`, `icosphere`, `no_key`) on import, and cap image textures at `1024px`.

| Tier | Non-Negotiable Craft Floor | **IMPORT CC0 (Default)** | **BUILD PROCEDURALLY** |
|---|---|---|---|
| **1. Hero Assets** *(vehicles, machines, humans, close-up props)* | **>= 12–25 sub-parts** (or real CC0 mesh), curved/beveled profiles, **>= 4 contrasting PBR finishes** per prop (e.g. `Coat 1.0` paint next to `Rough 0.60` matte ABS, physically lugged tires, gunmetal rims, mirror chrome hubs), recessed panel gaps, lower dirt/grime, grounding cables/clamps. | Vehicles (pickups, buses, excavators, SUVs), Avaturn/Mixamo humans, complex furniture/tools/appliances via Poly Haven / Sketchfab CC0. | Custom deforming props (asymmetrically buckled soda can, shaduf lever, sensor boxes, force arrows) and clean `~800-tri` swarm meshes (crabs) instanced `1,000–10,000×`. |
| **2. Architectural & Civil** *(houses, roads, culverts, bridges, fences)* | Real **3D arrayed clapboard siding** (15 cm pitch, 1.5 cm lip), corner trim, recessed muntin windows + louvered shutters, roof fascia/overhangs; weathered medium-gray roads with chipped markings; organic tilt/scale jitter (`±4°`, `±8%`) on fences/reeds. | 1K CC0 PBR textures (`Color + Roughness + Normal`), hero trim props (fire hydrants, sandbags, doors, electrical panels, street signs). | Structural shells, rooms, roads, beveled precast box culverts + steel bar grates, galvanized funnel walls, truss bridges, open-riser timber stairs & `2×10` floor joists. |
| **3. Anatomical 3D Cutaways** *(zero paper-thin planes!)* | **Walls:** True **hollow 2-core CMU blocks** along cut edge + `1.5 cm` satin black exterior waterproofing membrane + stepped strip footing + vapor barrier + L-shaped crushed gravel drainage pocket; cut stud walls expose studs + pink fiberglass insulation.<br>**Earth:** `>= 4` perturbed strata down to `z <= -3.5 m` + **3D branching curve-mesh roots**, sliced half-cylinder wells/pipes, and **4 mm beveled water meniscus rim** (`IOR 1.03` front slice face). | 1K PBR dirt/gravel maps blended into Z-strata; 3–5 small rock/pebble meshes for cut-plane scatter. | **100% procedural geometry** via `scripts/asset_kit.py` so walls bow/hinge/crack cleanly and water/roots animate with story beats. |
| **4. Environment Dressing & 3-Layer Depth** | **3 Depth Layers:** Foreground clutter/frame + Midground action + Continuous Horizon backdrop (treeline / ocean / rolling dunes / distant town — zero floating diorama edges).<br>**3 Clutter Scales:** Macro (`30–120+` instanced branched trees/palms) + Mid (grass clumps along shorelines/fences, shrubs, moss-capped boulders) + Micro (`200–2,000` GeoNodes curled fallen leaves/pebbles).<br>**Interiors:** `>= 8` lived-in props per visible room (stairs + handrail, electrical panel + conduits, shelving with boxes/blue totes, rolled rug, appliances, pegboard with tools, floor worklight). | Real CC0 branched alpha-leaf trees, pinnate feather-palms, ferns, fallen-leaf alpha cards, and **2K CC0 Poly Haven Sky HDRI** (split via `Light Path`). | **Geometry Nodes Instancing (`scatter_gn_instances()`):** scatter hundreds/thousands of linked trees, grass tufts, fallen leaves, cobbles, reed fences, or flow-spline swarms at `~0 MB` extra RAM! |

---

## 2. Hard Banned Placeholders (Automatic Reject)
NEVER ship any of these in a production scene:
1. **Box-wedge vehicles or smooth-cylinder tires** (use real CC0 GLBs or `asset_kit.build_treaded_wheel()` + multi-part curved profiles with >= 4 contrasting materials).
2. **Sphere/icosphere lollipop trees or cone pine trees** (always use branched trunks + alpha-clipped leaf cards or pinnate feather-palms with translucent yellow-shift).
3. **Metaball / icosphere cartoon clouds** (use a 2K CC0 Sky HDRI or photoreal alpha cloud cards).
4. **Solid flat ribbon cutaway walls or single-color flat dirt cubes** (always use hollow 2-core CMU cross-sections + waterproofing membrane + gravel pocket + >= 4 geological strata + 3D roots/inclusions).
5. **Unanchored pipes/conduits** (every pipe MUST terminate into a floor pit lid/panel knockout and ceiling joists, dressed with rubber sleeve + steel clamps + parallel black power cord).
6. **Empty showroom rooms** (every visible interior MUST contain >= 6–8 lived-in storytelling props) or **symmetric hourglass prop crush** (always deform crumpled metal asymmetrically via `deform_asym_crumple()`).

---

## 3. Reusable Geometry Kit (`scripts/asset_kit.py`) & Open-Source Ecosystem

Import directly in any Blender 4.2 build script:
```python
import sys
sys.path.insert(0, r"c:\Users\chund\OneDrive\Desktop\yt\.agents\skills\blender-hero-asset-and-environment-craft\scripts")
import asset_kit as ak
```
- **Architecture & Cutaways:** `ak.build_front_gable_roof()` (ridge along `+Y`, 40° pitch, overhangs, raking white bargeboards & soffits), `ak.build_clapboard_facade_with_openings()` (analytical window-cut 3D clapboards), `ak.build_recessed_window_unit()` (true 0.18m-deep 6-over-6 sashes + 3D louvered shutters), `ak.build_two_slab_cmu_wall()` + `ak.set_cmu_wall_bow()` (exact **two rigid monolithic slabs** hinging cleanly at one mid-height horizontal shear crack — ZERO accordion stepping!), `ak.build_pressurized_water_jets()` (ballistic parabolic water streams).
- **Organic Terrain, 3D Grass & Shorelines:** `ak.build_grass_clump_collection()` + `ak.attach_gn_3d_grass()` (**50,000+ real arched backlit 3D grass blades at `<15 MB` RAM** via Poisson-disc clump instancing), `ak.attach_gn_shore_proximity()` (stores `shore_dist` for scalloped frothy flood shoreline!), `ak.scatter_gn_instances()` (uses `_sock()` for Blender 4.2 safe `RandomValue` sockets).
- **Hero Props & Imports:** `ak.build_faceted_crush_soda_can()` (tapered 211→202 neck, rolled lip, pull-tab, Yoshimura diamond-grid metallic creases + `EDGE_SPLIT 19°`), `ak.import_clean_glb()`, `ak.build_pvc_pipe_with_clamps_and_cord()`.

### Installed & Verified Tier-1 Open-Source Tools (Ready Live in Blender 4.2.3 + `D:\`)
NEVER code cars, kitchen appliances, furniture, or complex trees from raw Python cubes — use these **installed & verified** tools first:
- **Zero-Login 3D GLB Fetcher ([scripts/asset_fetcher.py](./scripts/asset_fetcher.py)):** Searches **6,015 curated `codepawl/objaverse-clean-glb` assets** locally (`D:\assets_library\models\objaverse\metadata.jsonl` cached — `432` cars/vehicles, `347` furniture/home, `887` architecture, `249` nature/plants) + Poly Haven CC0 3D models, downloads `engine`/`web`/`lod1` `.glb`s to `D:\assets_library\models\objaverse\`, and imports cleanly via `ak.import_clean_glb()`:
  ```powershell
  python ".agents\skills\blender-hero-asset-and-environment-craft\scripts\asset_fetcher.py" search "sofa" --limit 8
  python ".agents\skills\blender-hero-asset-and-environment-craft\scripts\asset_fetcher.py" fetch <asset_id> --tier engine
  ```
- **Installed Blender 4.2.3 Extensions & Add-ons (Enabled in `userpref.blend`):**
  - `bl_ext.blender_org.archimesh` — `bpy.ops.mesh.archimesh_room()`, doors, windows, kitchen cabinets, stairs, blinds
  - `bl_ext.blender_org.sapling_tree_gen` — `bpy.ops.curve.tree_add()` parametric branched trees
  - `bl_ext.blender_org.cell_fracture` — `bpy.ops.object.add_fracture_cell_objects()` rigid-body concrete/masonry fracture chunks
  - `bl_ext.blender_org.antlandscape` — `bpy.ops.mesh.landscape_add()` eroded terrain, dunes, riverbeds
  - `bl_ext.blender_org.extra_mesh_objects` + `bl_ext.blender_org.extra_curve_objectes` — round cubes, masonry, pipes, spirals (`bpy.ops.curve.spirals()`)
  - `rigacar` (`v8.3.0`, `webbertakken/rigacar`) — `bpy.ops.object.armature_car_deformation_rig()`, `bpy.ops.pose.car_animation_rig_generate()`, `bpy.ops.anim.car_wheels_rotation_bake()`
  - `blosm` (`v2.7.26`, Blender 4.2-native `vvoovv/blosm`) — `bpy.ops.blosm.import_data()` for real OpenStreetMap roads, buildings & terrain
- **Installed Headless PBR Map Generator (`HugoTini/DeepBump` on `D:\tools\DeepBump\`):** Isolated `D:\tools\DeepBump\.venv\` (zero `C:` footprint) converts any albedo/photo into Normal, Height, Curvature, or 2× upscaled maps:
  ```powershell
  & 'D:\tools\DeepBump\.venv\Scripts\python.exe' 'D:\tools\DeepBump\cli.py' input.jpg normal.png color_to_normals
  ```
- **Tier 2 Optional Free-Account Multipliers:** **BlenderKit** free API key (7,500+ sculpted `.blend` interiors/appliances), **Sketchfab Data API v3** free token (CC0 vehicles/houses), **GScatter** / **Geo-Scatter Biome-Reader**, **BagaPie V11+**.
- **Traps to Skip:** Local AI 3D on 6GB VRAM (`TRELLIS`/`Hunyuan3D` OOM; `TripoSR` unusable vertex-color soup), abandoned `modular_tree`/`building_tools`/upstream `rigacar`, `FLIP Fluids` demo watermarks, `Kenney`/`Quaternius` flat-toon models in photoreal sets.

---

## 4. Mandatory Isolated Hero Check & Pre-Render `asset_audit.py`

1. **Isolated 3/4 Hero Check:** Before placing a new hero vehicle, building facade, or cutaway assembly into a full Short, render a quick `720×720` 3/4 close-up next to the reference crop — verify silhouette, bevels, >= 4 material breakup, and zero floating parts.
2. **Automated Geometry & Density Gate (run before EVERY full render):**
```powershell
& 'C:\tools\blender-4.2.3-windows-x64\blender.exe' --background --python ".agents\skills\blender-hero-asset-and-environment-craft\scripts\asset_audit.py" -- --blend D:\my-short\scene.blend --out D:\my-short\asset_audit.json
```
Automatically flags: low-poly box vehicles (`< 350` faces), banned lollipop sphere/cone trees, banned mesh cloud balls, smooth-cylinder tires, solid low-detail cutaway walls, and single-material hero props.
