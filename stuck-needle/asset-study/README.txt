THE STUCK NEEDLE
Asset inventory and first motion study
27 November 2026

OPEN FIRST

motion-study.png shows four raw CMU performances, sampled in Blender.
The amber limbs show the actor's right side. The poses are centered individually,
so use the images to study body shape and the source clips to review travel.

FILES AND SOURCES

motion/cmu/ contains 12 source BVH files. All 12 imported into Blender 4.2.3
with 31 bones at approximately 120 frames per second. The eight original
files match their local source copies byte for byte.

  16_08  Run or jog and stop suddenly       Existing
  16_33  Slow walk and stop                 Added for this study
  16_55  Run                                Existing
  17_03  Stealth walk                       Existing
  69_70  Approach, squat, pick up, set down Existing
  77_05  Look around with a flashlight      Existing
  77_34  Creep and pause                    Existing
  79_73  Scared reaction                    Existing
  81_05  Push a heavy object                Added for this study
  81_06  Push a heavy box                   Added for this study
  81_07  Pull a heavy object                Added for this study
  91_32  Scared walk                        Existing

Carnegie Mellon University Graphics Lab Motion Capture Database
https://mocap.cs.cmu.edu/
Terms and capture limits: https://mocap.cs.cmu.edu/faqs.php
CMU permits use in productions, including commercial productions. Raw data
and conversions may not be resold. The hand and finger movement needs authoring.
For acknowledgement, credit Carnegie Mellon University Graphics Lab Motion
Capture Database. The new BVHs came from the una-dinosauria mirror of Bruce
Hahne's MotionBuilder-friendly conversion. CMU links that conversion here:
https://mocap.cs.cmu.edu/resources.php
https://github.com/una-dinosauria/cmu-mocap

lighting/industrial_pipe_and_valve_01_2k.exr
Industrial Pipe & Valve 01, Philip Modin, Poly Haven. CC0.
Indoor environment for lighting and reflections. Decoded as a 2048 x 1024 EXR.
https://polyhaven.com/a/industrial_pipe_and_valve_01

models/power-box/power_box_01_1k.blend
Power Box 01, Poly Haven. CC0. Background prop with four texture maps.
Opened in Blender 4.2.3 and resolved all four image paths. Keep the textures
subfolder with the model.
https://polyhaven.com/a/power_box_01

materials/rusty-painted-metal/
Rusty Painted Metal, Poly Haven. CC0. Includes 2K color, displacement,
OpenGL normal and roughness maps. All files match the publisher checksums.
Blender 4.2.3 resolved all four image paths and flagged the newer .blend file
version. For a 4.2.3 scene, use the supplied maps directly. Material appearance
under the short's lighting still needs to be reviewed.
https://polyhaven.com/a/rusty_painted_metal

materials/Concrete034_1K-JPG.zip
Concrete 034, ambientCG. CC0. Checked the entire archive and its CRCs.
Color, roughness, normal and displacement maps are inside.
https://ambientcg.com/view?id=Concrete034

sound/WWS_Grindingimperfectionsfrombillets.ogg
Grinding imperfections from billets. Boštjan Troha / Work With Sounds.
CC BY 4.0. Decoded the complete 44.05-second stereo recording at 48 kHz.
https://commons.wikimedia.org/wiki/File:WWS_Grindingimperfectionsfrombillets.ogg

sound/WWS_Millingtwoheads.ogg
Milling with two heads. Dušan Oblak / Work With Sounds.
CC BY 4.0. Decoded the complete 70.01-second stereo recording at 48 kHz.
https://commons.wikimedia.org/wiki/File:WWS_Millingtwoheads.ogg

Credit the recording title, recordist, Work With Sounds, source and license,
and indicate edits if a sound is used in a published project.
https://creativecommons.org/licenses/by/4.0/

Use the existing wheel, gauge and operator in ../the-stuck-needle.blend.
Manufacturer product pages serve as visual references for silhouette and
material details. Photos and catalog assets are outside this local kit.
https://www.wika.com/en-gb/232_50_233_50.WIKA
https://www.kitz-valvesearch.com/valve-search/en/detail?pid=EN16FCL

FIRST MOTION STUDY

16_33, 1.25 to 2.25 seconds. The step pattern shortens before the hips settle.
Keep the brake and settle together when trimming the source. A hard stop at the
last long stride would discard the very movement that makes the stop believable.

69_70, 2.25 to 3.85 seconds. The knees and hips go into a deep squat before the
hands reach their lowest position. Study this for pickup and lowering, and retain
its scale of effort only for actions that need that depth.

81_06, 0.75 to 2.65 seconds. The forward torso lean builds before the deeper knee
and pelvis loading. In the sampled source, pelvis height falls from about 0.92
scene units at 1.00 second to 0.85 at 2.25 seconds. The push also travels. For the
fixed wheel, borrow the order and timing of the weight shift, then set the stance
and wheel contact to the actual scene. This is the first candidate to test.

81_07, 0.45 to 3.25 seconds. The body lowers much farther before rising into a
pull. Keep this as an alternative for a low pull. For a chest-height wheel grip,
record a side and front take with a safe mock wheel to see the actual elbow,
wrist and hand sequence. No such recording is in the kit yet.

OPERATOR SHOT ACCEPTANCE

Compare the current wheel shot with the retargeted pass under the same camera,
framing and light. Review the feet, hips and hands in the side view before refining
the close-up. Mark the first planted foot, both grip contacts, the first wheel
movement and the release. At the contact frames, check that the visible feet and
hands stay attached to their surfaces and clear surrounding geometry. Watch the
whole shot at normal speed and phone size with sound and muted.

The local source assets and raw motion are verified. Operator retargeting, exact
wheel contact, material appearance, Foley timing and the shot comparison are open.

STUDY REFERENCES

Blender Studio weight shift and overlapping action
https://studio.blender.org/training/animation-fundamentals/5d69b398c4769bb8cceb0709/

Blender action strips for trimming, scaling and blending
https://docs.blender.org/manual/en/4.2/editors/nla/strips.html

Blender inverse kinematics for planted feet and prop hand placement
https://docs.blender.org/manual/en/4.2/animation/constraints/tracking/ik_solver.html
