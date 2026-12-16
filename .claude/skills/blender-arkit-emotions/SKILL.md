---
name: blender-arkit-emotions
description: >-
  Use whenever directing facial acting, close-ups, or emotional reactions on
  3D humans with Apple ARKit 52 blendshapes (Avaturn V2, Daz Genesis 9, CC4,
  MetaHuman) in Blender 4.2. Provides the reusable 10-emotion preset bank,
  automatic natural blinks, eye darts, breathing/panting, grounded Cycles skin
  shading, and close-up camera framing rules.
---

# Blender ARKit 52 Facial Emotion Presets & Micro-Life

Replaces frozen "mannequin faces" with reusable studio emotion presets synced across Head, Eyes, Eyelashes, EyeAO, Teeth, and Tongue.

## 1. Reusable Emotion Preset Bank
All 10 presets live in [resources/emotions.json](./resources/emotions.json) and use standard Apple ARKit 52 shape-key names (`neutral`, `focused_curious`, `shock_impact`, `fear_panic`, `pain_wince`, `anger_yell`, `breathless_relief`, `sad_defeated`, `suspicious`, `happy_smile`).

Use [scripts/emotion_driver.py](./scripts/emotion_driver.py) instead of manually keyframing individual shape keys:
- `apply_emotion_pose(face_meshes, preset_name, strength=1.0)` — static pose / still check.
- `bake_emotion_timeline(face_meshes, nf, fps, timeline_fn, blink_frames=None)` — animates smooth preset transitions + auto-blinks + eye darts + jaw breathing across **all synced facial meshes** at once.

## 2. Mandatory Facial Performance Rules
1. **Drive ALL facial meshes together:** Always collect `[o for o in char_meshes if o.data.shape_keys]` (`Head_Mesh`, `Eye_Mesh`, `EyeAO_Mesh`, `Eyelash_Mesh`, `Teeth_Mesh`, `Tongue_Mesh`). Keyframing only `Head_Mesh` leaves eyelashes, teeth, and tongue detached.
2. **Change emotion on the causal spoken word (±3 frames):** Never hold one flat expression for more than `3–4s` in a close-up or medium shot. Build contrast right before impact (`focused_curious → micro-blink → wide-eyed realization → shock_impact → pain_wince → fear_panic → breathless_relief`).
3. **Always layer micro-life:**
   - **Natural blinks:** `3.5-frame` smooth bell every `2.5–4.0s` (reduce amplitude to `0.35` during peak wide-eyed shock so eyes don't close on impact).
   - **Eye darts:** Shift `eyeLookDown` / `eyeLookIn` / `eyeLookOut` `0.15–0.3s` *before* head turns.
   - **Breathing / panting:** Subtle sinusoidal `jawOpen` (`0.14–0.22`) during sprints and post-danger settle.
4. **Skin & eye shader calibration (prevents pale/plastic faces):**
   - Ground 1K/2K diffuse skin through `Hue/Saturation/Value` (`Value = 0.76`, `Saturation = 1.12`).
   - Enable `RANDOM_WALK_SKIN` SSS (`Weight = 0.14–0.16`, `Scale = 0.0065`, `Radius = (1.0, 0.35, 0.18)`).
   - Layer subtle procedural micro-pore bump (`Noise Scale = 320`, `Detail = 8`, `Bump Strength = 0.065`, `Distance = 0.0005`).
   - Keep `Eyes` on an independent glossy cornea shader (`Roughness = 0.02`, `Coat Weight = 1.0`, `Coat Roughness = 0.01`).

## 3. Face Close-Up Framing & Lighting Rules
- **Lens & focus:** Use `55–65 mm` at `f/4.0–5.6` locked to exact-frame `HEAD[k]` (never `75mm f/2.0`, which blurs the eyes or crops the chin).
- **Center point:** Aim at `hd + fwd * 0.12 + Vector((0, 0, 0.03))` (between eyes and jaw) so **both eyebrows and open mouth/teeth stay cleanly inside the frame** with headroom.
- **Caption safe zone (9:16 Shorts):** Keep eyes/mouth in the upper-middle third—never let burned subtitles (`MarginV = 215` on `720×1280`) cover the character's mouth.
- **Keep props clear of the lens:** Never place crates, pipes, or walls within `0.8 m` of the hero's face line-of-sight. Always run `scene_audit.py` sightline check.

## 4. Common Mistakes (Never Repeat)
- Relying on Mixamo built-in characters (`Remy`) for emotional close-ups (`0` blendshapes → frozen half-smile after an explosion).
- Leaving Avaturn 1K skin un-darkened under bright studio area lights (reads pale/smooth).
- Placing a Face Close-Up camera above a crouched/bowed head (shows top of hair instead of face — always position camera slightly *below* eye level looking up `8–12°`).
