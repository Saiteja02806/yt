---
name: ricks-character-generator
description: >-
  Use whenever designing, generating, customizing, rigging, animating, or auditing
  Rick's-style 3D cartoon characters (cheek-wide warm-ivory heads, sleek tapered
  360° costumed bean bodies, plum-ink outlines, sculpted 3D hats, expressive 2D-on-3D
  faces, and Hook-rigged plum wire-noodle limbs) in Blender 4.2 for YouTube Shorts
  or narrative explainers. Enforces 360° seamless hair and costumes (zero temple gaps
  or vanishing back belts), plump 3D side profiles, anti-clone cast differentiation,
  native .blend-safe animation controls, and mandatory 360° turnaround + side-by-side QA.
---

# Rick's Character Generator (True-Ricks 3D Cast System)

Generates complete, **360°-seamless, animation-ready Rick's-style 3D characters, hats, expressions, and props** in Blender 4.2 from a clean JSON/dict cast specification.

Full measured ratios, shader node settings, palette hex codes, and past failure fixes live in [references/ricks-geometry-spec.md](./references/ricks-geometry-spec.md).

---

## 1. Quick-Start Workflow (Any New Episode or Story)

> [!IMPORTANT]
> **Disk Safety (`C:` has < 5 GB free):** ALWAYS output textures (`--out` / `--tex`) and raw renders to `D:\<episode>_ricks_cast\`. Copy ONLY compact labeled PNG/JPG review boards to workspace `cmp/` folders on `C:`.

### Step 1 — Define the Cast Spec (Anti-Clone Rule)
Create a JSON spec on `D:\` (or copy [resources/ep14_cast_preset.json](./resources/ep14_cast_preset.json) as your starting template).
Every pair of characters in the same cast **MUST differ in at least 4 of 6 axes**:
1. **Build** (`W`, `bw`, `bh`, `leg`) — mix stocky (`bw=0.80, leg=1.02`), medium (`0.72, 1.16`), and tall/slim (`0.62, 1.28`).
2. **Headwear / Hair** — choose from 6 360° hairstyles (`tufts`, `swoop`, `part_classic`, `spiky`, `sides`, `none`) + 10 3D hats (`none`, `wig`, `peaked`, `police_cap`, `ranger`, `bowler`, `newsboy`, `top_hat`, `beanie`, `bun`).
3. **Eyes & Signature** — vary default eyes (`dot`, `small`, `sleepy`, `happy`, `ring`, `beg`), `glasses`, `tache` (`curly` / `brush`), `blush`.
4. **Costume Template & Palette** — choose from 10 seamless 360° templates (`prison_stripes`, `judicial_robe`, `uniform_belt`, `pinstripe_suit`, `trench_coat`, `sweater_scarf`, `plaid_suspenders`, `vest_suit`, `office_tie`, `casual_tee`).
5. **Expression Bank** — include EVERY emotional beat in the script (plus `"blink"` for every speaking/hero role, and `"smug"`/`"scheme"` for twist reveals!).
6. **Crowd Variants** — whenever a script calls for a crowd/gallery/team, generate **2–3 distinct variants** (different hair, coat color, glasses/hat) so background actors never look like clones.

7. **Role Traits (USER RULE, 1 Dec 2026)** — every role ALSO wears 1–3 traits that show its job at a glance: headwear (court wig, bowler, cap), eyewear (sunglasses, specs), a held item (fan of cards, gavel, clipboard) or a uniform detail (badge, bow tie). Colour alone is not enough, and no two characters may share hair style + headwear + outfit. A trait must read instantly to a normal 18–30 viewer (a dealer's green visor did NOT; a card fan did). Three.js kit: `extras` in `hidden-hands-video/src/robots/castSpec.ts`, built by `RobotsKit.tsx`.

Minimal role entry example:
```json
{
  "roles": {
    "warden": {
      "W": 0.45, "hh": 0.96, "bw": 0.76, "bh": 1.06, "leg": 1.12,
      "coat": [0.16, 0.22, 0.13],
      "costume": "uniform_belt", "suspenders": false,
      "hair_style": "sides", "hair_rgb": [0.05, 0.03, 0.02],
      "hat": "peaked", "hat_col": [0.11, 0.15, 0.09], "band": [0.82, 0.62, 0.16],
      "glasses": false,
      "faces": {
        "calm": {"eyes": "sleepy", "brows": "flat", "mouth": "smile"},
        "angry": {"eyes": "dot", "brows": "angry", "mouth": "gritted"},
        "blink": {"eyes": "blink", "brows": "flat", "mouth": "flat"}
      }
    }
  }
}
```

### Step 2 — Paint 360° Hair, 360° Costumes & Expressions
Run [scripts/ricks_painter.py](./scripts/ricks_painter.py) (uses system Python + Pillow):
```powershell
python .agents\skills\ricks-character-generator\scripts\ricks_painter.py --spec D:\my_ep\cast_spec.json --out D:\my_ep\textures
```
*(Or pass `--preset ep14` to paint the built-in 10-role Episode 14 reference cast.)*

This paints three clean asset sets per role on `D:\`:
- `hair360_<role>.png` (`2048×1024`) — seamless 360° bangs, sideburns, back hairline, plum outline & curved highlights (**zero temple bald gap**).
- `coat360_<role>.png` (`2048×1024`) — seamless 360° belts, suspenders, stoles, hems, stripes, pinstripes & fabric grain (**zero vanishing side/back details**).
- `face_<role>_<expr>.png` (`1536×1536`) — transparent front facial expressions only.

### Step 3 — Build & Animate Characters Inside Any Blender 4.2 Scene
Import [scripts/ricks_builder.py](./scripts/ricks_builder.py) inside your scene or shot script (zero PIL dependency inside Blender!):
```python
import json, sys
from pathlib import Path
SKILL_DIR = Path(r"c:\Users\chund\OneDrive\Desktop\yt\.agents\skills\ricks-character-generator")
sys.path.insert(0, str(SKILL_DIR / "scripts"))

import ricks_builder as RB

RB.configure_ricks_color_management(exposure=-0.15)  # MANDATORY: Standard view transform!
cast = json.loads((SKILL_DIR / "resources" / "ep14_cast_preset.json").read_text(encoding="utf-8"))["roles"]

actor = RB.build_ricks_actor(
    role="prisoner",
    role_spec=cast["prisoner"],
    tex_dir=Path(r"D:\ep14_ricks_cast\textures"),
    face="beg",
    pos=(0.0, 0.0, 0.0),
    rot=12.0,
    armL="hips",
    armR="hold",
    legs="stand",
    propR="gold_bar",       # Auto-parented to live animated handR Empty!
    shoes=False,            # Set True for Rick's-style seated feet-up close-ups
)
```

#### Native `.blend`-Safe Animation Rig API (`RicksActor`)
All controls write standard Blender keyframes (zero Python render callbacks needed in Process 2!):
- `actor.set_face("scheme", frame=45)` — crisp `CONSTANT`-keyframed swap on the head material's `FaceIndex` node.
- `actor.blink(frame=60, dur=4)` — automatic 4-frame eye blink that restores the active expression.
- `actor.set_pose(armL="wave", armR="up", legs="wide", lean=-4, head_tilt=-6, head_turn=10, frame=45)` — smoothly moves & keyframes Hook-rigged arms, legs, ball hands, and attached props together.
- `actor.bounce_beat(frame=48, amp=0.04, tilt=6.0)` — Rick's lively beat/syllable bounce + playful head tilt.
- `actor.walk_cycle(start_frame=1, end_frame=60, stride_frames=16, step_len=0.16)` — alternating leg stride + hip bob.
- `actor.attach_prop("R", "gavel", scale=0.88)` — binds any of the 15 outlined 3D props (`gavel`, `gold_bar`, `mug`, `flashlight`, `magnifier`, `clipboard`, `baton`, `loot_sack`, `lantern`, `mop`, `wrench`, `handcuffs`, `shovel`, `cane`, `key`) to `handL`/`handR`.

---

## 2. Mandatory Verification & Visual QA Gates (Run Before Shipping Any Cast!)

Never assume a newly generated cast is production-ready from a front-only render. Always run [scripts/render_cast_sheets.py](./scripts/render_cast_sheets.py) via a single sequential Blender process and visually inspect EVERY output via `read_file`:

```powershell
& "C:\tools\blender-4.2.3-windows-x64\blender.exe" -b --factory-startup --python-exit-code 1 --python .agents\skills\ricks-character-generator\scripts\render_cast_sheets.py -- --preset ep14 --tex D:\my_ep\textures --out D:\my_ep\renders --cmp c:\Users\chund\OneDrive\Desktop\yt\my-ep\cmp; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; python .agents\skills\ricks-character-generator\scripts\assemble_sheets.py --manifest D:\my_ep\renders\sheets_manifest.json --prefix my_ep_ricks
```

### Checklist Every Cast Must Pass Before Wiring Into Shots:
1. **Lineup Check (`lineup_raw.png`):** Distinct builds/silhouettes across all roles, zero arm/prop overlap, luminous warm-ivory heads (never dull grey), crisp `#2D1E28` plum outlines, snugly seated 3D hats with clean open foreheads above eyebrows.
2. **360° Turnaround Check (`turn360_1.png`, `turn360_2.png` at `0° / 42° / 90° / 180°`):**
   - **Zero** white vertical temple bald gaps at `90°`.
   - **Plump** 3D head (`D=0.88W`) and torso (`BD=0.84BW`) at `90°` (no pancake/biscuit side profiles, no forward turtle jut).
   - **Full 360°** belts, suspenders, stoles, hems, stripes & pinstripes visible on sides and back (`90°` & `180°`).
   - **Clean, nearly straight legs** at `90°` (zero hyper-bowed C-curve knees) flowing smoothly into bent L-stroke feet.
   - **Back of hats & wigs** cover the skull cleanly at `180°`.
3. **Live Rig Check (`rig_f01.png`, `rig_f12.png`, `rig_f24.png`):**
   - Arm curves stay smoothly attached to shoulders and hands across `hold → wave/up → show`.
   - Held prop tracks the animated hand accurately with zero detachment or offset doubling.
   - Facial expression swaps cleanly (`innocent → scheme → happy`) across frames via `FaceIndex`.
   - Legs articulate cleanly through the `walk_cycle` stride.
4. **Side-by-Side Parity Check (Recommended):** Compare 2-character 9:16 renders directly against real 1080p Rick's frames (`D:\reference videos\rick*.mp4`) to verify outline weight, brightness, and charm.

---

## 3. Hard Guardrails (PowerShell 5.1 & Hardware Rules)
- **Never** use `&&` in Windows PowerShell 5.1 — chain with `; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE };`.
- **Never** run two Blender instances simultaneously on 15.2 GB RAM laptops.
- **Never** switch to `AgX` when rendering Rick's characters — always call `RB.configure_ricks_color_management()`.
- **Never** paint costume belts/hems/stoles with front-only projection — always use `WrapCanvas` (`coat360_*.png`) and `UV360`.
