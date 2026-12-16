# True-Ricks 3D Character Geometry, Shader & QA Spec

Measured directly from 1080p frames of Rick's reference videos (`rick.mp4`, `rick (2).mp4`, `rick 3.mp4`) across front (`0°`), 3/4 (`42°`), side (`90°`), and back (`180°`) views.

---

## 1. Exact Proportions & 3D Geometry Ratios

| Component | Exact Formula / Value | Visual Reason |
|---|---|---|
| **Head Width (`W`)** | `0.42–0.46 m` | Anchor unit for every dimension |
| **Head Height (`HH`)** | `0.94–1.00 × W` | Cheek-wide pillow-oval (NEVER tall bowling-pin `>1.1W`!) |
| **Head Depth (`D`)** | **`0.88 × W`** | Stays plump & round at `42°`/`90°` side profile (earlier `0.72W` looked biscuit-flat!) |
| **Cheek & Chin Taper** | `cheek = 1 + 0.045 * exp(-((z - 0.16)/0.36)^2)`<br>`chin = 1 - 0.145 * max(0, -z)^1.65` | Classic soft-cheek, subtly tapered Rick's silhouette |
| **Torso Bean Width (`BW`)** | `0.62–0.80 × W` | Slimmer than head; creates distinct builds (stocky `0.80`, medium `0.72`, tall/slim `0.62`) |
| **Torso Bean Height (`BH`)** | `0.96–1.14 × W` | Upright tapered bean widest at `t = 0.64`, flat-rounded U bottom |
| **Torso Bean Depth (`BD`)** | **`0.84 × BW`** | Plump capsule profile at `90°` (earlier `0.64*BW` looked pancake-thin!) |
| **Head-to-Body Seating** | `H.loc = (0, -BD * 0.08, BH + HH * 0.34)` | **Zero neck**, naturally centered over shoulders in side view, overlaps top ~14% of torso |
| **Arm / Leg Noodle Radius** | `limb_r = 0.036 × W` | Sleek dark-plum wire noodles (NOT fat `0.058W` sausages!) |
| **Hand Sphere Radius** | `1.72 × limb_r` | Compact Rick's ball hands matching `rick2/f_009.png` |
| **Leg Length (`LEG`)** | `1.02–1.28 × BH` | Graceful long legs; short (`1.02`) for stocky leads, long (`1.28`) for tall leads |
| **Standing Leg IK Length** | `seg = (LEG + 0.025) × 0.502` | Crisp, nearly straight natural legs at `90°` (earlier `0.515` caused bowed C-curve knees!) |
| **Feet** | Continuous single-curve L-bend (`VECTOR` ankle) + optional `shoes=True` | Crisp bent L-stroke feet on standing characters; chunky brown shoes for seated close-ups |
| **Outline Thickness** | `ink_t = 0.034 × W` (`SOLIDIFY`, `offset=1.0`, `use_flip_normals=True`, `use_rim=False`) | Uniform shadow-free outline around every mesh & prop |

---

## 2. Exact Color Management, Palette & Shading

- **Color Management (MANDATORY):**
  - `view_transform = "Standard"`, `look = "None"`, `exposure = -0.15`
  - **NEVER** render Rick's characters under `AgX` — `AgX` desaturates costumes and drags white heads down to dull grey!
- **Exact Hex / Linear Palette:**
  - **Plum Ink Outline & Limbs:** `#2D1E28` (`(45, 30, 40)` sRGB / `(0.025, 0.013, 0.020)` linear) with `LightPath -> Is Shadow Ray -> Transparent BSDF` bypass so outlines never self-shadow!
  - **Warm Ivory Head Base:** `WARM_WHITE = (1.0, 0.962, 0.915)` linear → renders luminous warm-white `[250, 242, 235]` under `Standard`.
  - **Warm Shadow Ramp:** `ShaderToRGB` ramp floor `(shadow_lo * 1.02, shadow_lo * 0.99, shadow_lo * 0.95)` + `rim_rgb = (0.94, 0.85, 0.79)` → warm peach-ivory shadows (NEVER cool grey chins!).
  - **Lighting Mood:** Dual-tone Rick's rig — warm amber key `SPOT` upper-left `(1.0, 0.86, 0.68)` + soft cool blue `AREA` fill right `(0.64, 0.78, 1.0)` (`use_shadow = False`) + soft top fill.

---

## 3. Seamless 360° Texture Architecture (`UV360`)

Both `_ricks_head_mesh` and `_ricks_bean_mesh` write an explicit seam-safe `UV360` layer directly in `bmesh`:
- `u = 0.5 + atan2(x0, -y0) / (2π)` → `u = 0.50` is front (`-Y`), `u = 0.25/0.75` are `90°` sides, `u = 0.00/1.00` is dead-back (`+Y`, seam-resolved per face + `im.extension = "REPEAT"`).
- `v = (z0 + 1.0) * 0.5` → linear bottom (`0.0`) to top (`1.0`), keeping horizontal stripes, belts, hems, and back hairlines ruler-straight.
- **3 Texture Layers per Character (stored on `D:\`):**
  1. `hair360_<role>.png` (`2048×1024`) — unified 360° bangs + sideburns + back nape + plum hairline + back highlight arcs (`UV360`).
  2. `face_<role>_<expr>.png` (`1536×1536`) — transparent front overlay ONLY (eyes, brows, mouth, glasses, mustache, blush, sweat), switched via native keyframable `FaceIndex` Value node (`CONSTANT` keyframes).
  3. `coat360_<role>.png` (`2048×1024`) — complete 360° costume (stripes, belts, suspenders, stoles, hems, pinstripes, fabric weave) mapped on `UV360`.

---

## 4. Built-In Libraries (`ricks_painter.py` + `ricks_builder.py`)

- **Hairstyles (360°):** `tufts`, `swoop`, `part_classic`, `spiky`, `sides` (for hatted characters), `none`
- **3D Hats (10, all scaled by `dy = D / W`):** `none`, `wig`, `peaked`, `police_cap`, `ranger`, `bowler`, `newsboy`, `top_hat`, `beanie`, `bun`
- **360° Costume Templates (10):** `prison_stripes`, `judicial_robe`, `uniform_belt` (+ `suspenders=True/False`), `pinstripe_suit`, `trench_coat`, `sweater_scarf`, `plaid_suspenders`, `vest_suit`, `office_tie`, `casual_tee`
- **Eye / Brow / Mouth Primitives:**
  - Eyes: `dot`, `small`, `sleepy`, `happy`, `ring`, `beg`, `sleep`, `blink`
  - Brows: `flat`, `raised`, `angry` (wedge), `worried`
  - Mouths: `smile`, `flat`, `frown`, `wavy`, `smirk`, `o`, `open`, `grin` (upper teeth band + tongue), `gritted` (rounded tooth grid)
  - Signatures: `glasses=True`, `tache=("curly" | "brush", rgba)`, `blush=True`, `sweat=True`, `multi_sweat=True`
- **3D Outlined Props (15):** `gavel`, `gold_bar`, `mug`, `flashlight`, `magnifier`, `clipboard`, `baton`, `loot_sack`, `lantern`, `mop`, `wrench`, `handcuffs`, `shovel`, `cane`, `key`

---

## 5. Common Failure Modes & Exact Fixes (Never Repeat!)

| Failure Seen in Past Passes | Root Cause | Permanent Fix in This Skill |
|---|---|---|
| White vertical bald stripe on temples at `90°` | Front hair faded at `ny=-0.02`, back shader started at `ny=+0.08` | Single `hair360_<role>.png` on seam-safe `UV360` |
| Pancake-thin side profile at `90°` | `D = 0.72W`, `BD = 0.64BW`, head shifted `-0.24*BD` forward | `D = 0.88W`, `BD = 0.84BW`, head seated at `-0.08*BD` |
| Belts / suspenders / stoles disappear on back | Front-only `-Y` texture projection | Full 360° `coat360_<role>.png` on `UV360` |
| Bowed C-curve knees in side profile | Standing leg `seg = LEG * 0.515` forced 20° forward bend | `seg = (LEG + 0.025) * 0.502` + continuous L-foot curve |
| Dark hair band over hatted characters' foreheads | Back-hair shader threshold too low (`z_thr = 0.54`) | `sides` hairline stays high at `v = 0.84` under hat brim |
| Grey muddy heads & dull colors | `AgX` view transform + cool blue shadow ramp | `Standard` view transform + warm peach-ivory shadow ramp |
| Hook modifier doubles limb offset | Missing `md.matrix_inverse` at bind time | `bpy.context.view_layer.update(); md.matrix_inverse = target.matrix_world.inverted() @ curve.matrix_world` |
| Cloned crowd / spectators | Reusing 1 character spec for a whole crowd | Always define 2–3 spectator/crowd variants differing in hair, coat color & glasses |
