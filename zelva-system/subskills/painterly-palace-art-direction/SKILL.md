---
name: zelva-painterly-palace-art-direction
description: Direct and validate original character design, painted surfaces, light, color, and composition against the supplied 10.04-second palace reference.
---

# Painterly palace art direction

Open [the actual face and fabric crops](../../references/archive/palace/character-treatment.jpg), [the whole-frame comparison](../../references/archive/palace/court-comparison.jpg), and the **live Beat 1 failure diagnostic** [beat1-char-style-diagnostic.jpg](../../references/archive/palace/beat1-char-style-diagnostic.jpg). Choose the role-specific example before describing the style. For the court sequence, follow [the camera and reveal order](../palace-sequence-direction/SKILL.md).

## Non-negotiable style locks (learned from Beat 1 side-by-side audit)

Inspect [beat1-char-style-diagnostic.jpg](../../references/archive/palace/beat1-char-style-diagnostic.jpg) before writing any still or video prompt. Four specific traps ruin the `notmad42` look if left unguarded:

1. **Feature-animation shape language (NEVER "Generic AI Comic Hero"):**
   - `notmad42` uses expressive, non-generic character silhouettes (*Klaus* / *Spider-Verse* / *Prince of Egypt*): e.g., a massive barrel-chested, big-bellied, stubby-necked king with an exaggerated nose and huge mustache — NOT a generic 6-pack golden-armor superhero.
   - Specify **body silhouette, torso-to-head ratio, and facial caricature** explicitly so the model does not default to generic Indian mythological comic art.
2. **Painterly soft-edged skin (NO heavy black comic outlines on muscles/skin):**
   - Characters have crisp graphic eye/brow/hair shapes, **not** thick black comic-book ink outlines around every bicep and rib. Keep dark linework selective (eyes, brows, jaw edge, hair silhouette) and shade skin with broad warm-lit and cool-shadowed painted planes.
3. **Physical unlit props ONLY (ZERO hallucinated "AI magic glow"):**
   - In Beat 1 (`1.50–2.25 s`), prompting *"sun emblem"* caused `wan3.0-video` to hallucinate a giant glowing floating CGI mandala behind the king's head, blowing out the dark indigo hall.
   - Always anchor hero metal/ornaments as **physical, unlit, slightly tarnished sculpted bronze/brass** attached to architecture or furniture, and explicitly add: *"NO glowing energy, NO floating magic halo, NO lens flare."*
4. **Projected jali lattice shadows on skin & cloth + quiet dark backgrounds:**
   - The `notmad42` signature is **crisp diagonal checkered jali lattice shadows** falling directly across the red carpet, steps, AND the character's bare chest/saree — backed by a **dark, quiet cool indigo wall** (never place a blinding bright window directly behind the hero's head).
   - For the princess/attendant, keep the **thick glossy black braid wrapped along its entire length in white jasmine flowers**, not a small floral bun.

## Tested court image recipe

For the test, built-in ImageGen received the character board first and the camera board second. The following condensed prompt captures the working choices. Adapt costume, identity and blocking to the requested episode. The study at right is a middle beat.

> Make one full-bleed vertical animated film frame. Use the bottom row of the first board for graphic character drawing and the court views F124–143 of the second for staging. Across a round turquoise pool, a central kneeling prince is framed by two seated onlookers on each side. The outer figures fall partly outside the frame. Their eyes lead inward. Reserve about the lower third for water reflecting those figures and patches of diamond light. A small red runner and a dark doorway align behind the prince against a coral wall with a broad diagonal slate shadow. Draw center-parted black waves in joined masses with a few cool edge accents, a white U-shaped tilak, angular eyebrows, lowered upper lids, and a warm shadow plane over the face. Use two or three broad painted tones on mustard cloth and ivory folds. Reserve textured brushwork for the architecture. Keep the eyes, nose and mouth readable. Leave the overhead reveal outside this view. Output a single clean image free of captions and board labels.

Check each role independently. The ruler's blocky silhouette, the attendant's glossy segmented braid and the central figure's wavy hair serve different functions. Preserve their distinctions. Watch for a polished illustrated portrait replacing the graphic facial planes, a single actor replacing the court, or a narrow water strip replacing the moving foreground. The source at F132 has roughly a third of its height in water. The earlier Rama wide had about a tenth. Treat these as measurements of this view only.

Use [the exact palace clip](../../references/archive/palace/source.json) as the source. Inspect from the opening to the last frame before writing prompts. For this reference, compare the court at frame 0, the water and cast at 107, the archer at 143 and 167, and the brass payoff at 232. A good-looking fantasy still can reproduce the two main colors and miss the character style.

## Translate the visible traits into original designs

| Skill | Reference evidence | Direct the new shot |
| --- | --- | --- |
| Face and eyes | At frame 167, thick angled brows, distinct lid shapes, a clear tilak and a hard cheek shadow carry the expression. | Design a new Rama face with a deliberate brow angle, jaw silhouette, nose shape and lid shape. Keep them legible at a portrait crop and from the planned camera angles. Use distinct painted value planes across the cheek, nose and neck. |
| Hair | Frames 143 and 167 read as large black wave groups with small cool blue accents. The silhouette carries most of the information. | Approve a small number of readable wave masses for Rama's hair and an exact tie position. Put a few edge highlights on the lit side. Check that the same silhouette survives the head turn. |
| Anatomy and posing | The ruler in the opening has a broad graphic silhouette. The archer has a leaner, compact figure whose gaze, bow and arms stay separately readable. | Give the actors distinct proportions and a readable preparation pose. Reserve space for the moving silhouette. In the first frame, make stance and gaze clear even if the viewer has no dialogue. |
| Cloth and ornaments | Red and saffron appear as broad saturated shapes. Relief comes from a few wide fold shadows and patterned borders. The edges of gold cuffs and ornaments carry bright small highlights. | Build the sash and dhoti out of long graphic folds, sparse crease marks, and readable border placement. Give polished gold fewer, firmer highlights than cloth and sandstone. Preserve the fabric layer order as the actor turns. |
| Surface treatment | The character uses defined local color and selective animated linework. The architecture and brass use different textured finish, with background shadow still showing masonry shapes. | Match facial planes and cloth blocks first. Limit individual hair strands, pore detail, diffuse skin sheen, fabric micro-wrinkles, and identical pore-level detail across the set. Bring texture forward on hero stone and metal only. |
| Composition and color | At 0.00 s the actor occupies the lower scene with tall blue stone above. Around 4.46 s the pool fills the lower frame and the far court is still readable. The red carpet and turquoise water carry depth. | Create three planes with a physical foreground edge. Keep open space for the moving actor and the camera's destination. Give the water enough screen space to support a later clue. Pick one broad saturated fabric accent and let the blue-violet architecture and water carry separate value ranges. |
| Motivated lighting | The diagonal warm shaft and lattice pattern are visible across characters, stone and fabric. The same environment has cool fill and readable carved forms in shadow. | Choose the window and key direction first. Show that it casts the same kind of shadow on skin, clothing and the floor. Keep complex light and texture away from the eyes, hands and important prop state. |

## Generate and validate the images in order

1. Create an original front or three-quarter portrait and an action-angle portrait, along with one short outfit strip. Approve the actor's likeness as a set of named features. Confirm silhouette at a 160-pixel portrait width. At native size verify eyes, face planes, hand anatomy, cloth joins and repeated trim. Prefer consistent anchor images for later edits.
2. Create an uncluttered wide with the necessary action space, three depth planes and chosen landmarks. Approve the location and its lighting before placing close-ups. Keep the near and far pool edges identified as different physical surfaces, even if both have a similar decoration.
3. Compose the first shot frame from the approved face, outfit and location. Approve a visual objective for the picture and a distinct action for the video. Check the intended beginning, most exposed point and ending for camera headroom with the actor and prop in frame.
4. Grade the image using equal-size reference and candidate crops. Record separate verdicts for composition and pose, character treatment, lighting and materials, and physical continuity. A pass on composition alone cannot approve the style. For this case, compare the archer at native frame 167 with the Rama portrait crop, and compare the pool at native frame 107 with the Rama wide.
5. If the style drifts, make a targeted change to the first failed trait. Use the approved face as identity input and the supplied reference for visual treatment. Keep pose, setting and prop unchanged while testing just silhouette, edge handling or cloth. Store both versions and the verdict.

Continue to [Action sequence continuity and image validation](../action-sequence-continuity/SKILL.md) for the pool reflection and cut, and [Camera movement and momentum](../camera-movement-and-momentum/SKILL.md) to check whether a moving take carries these traits through all poses.
