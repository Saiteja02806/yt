---
name: everyday-cast
description: Create, extend and dress contemporary Indian cartoon characters in the standalone Everyday Cast Three.js kit. Use for present-day neighbourhood, home, college and workplace stories.
---

# Design a modern character

Open Characters.jpg, Turnaround.jpg and cast.js two directories above this guide. Work in a copy. Start with the person's age, daily activity, silhouette and one readable wardrobe cue. Use ordinary current-day clothing. Choose character identity independently from occupation.

| ID | Query | Identity cues |
|---|---|---|
| 0 | ?young | Swept hair, blue hoodie with cords and pocket, ivory sneaker toes |
| 1 | ?senior | Receding grey hair, round glasses, grey moustache, sage shirt |
| 2 | ?police | Peaked cap, dark moustache, khaki collar, pocket flaps and belt |
| 3 | ?student | Ponytail, coral stripes, crossbody bag |
| 4 | ?courier | Yellow helmet, teal delivery uniform, reflective stripe, box pack |
| 5 | ?doctor | Bun, dark-rim glasses, white coat, teal scrubs, stethoscope |

In profiles, set the key, torso radius, uniform scale, shirt, trim, trousers and skin in that order. Keep the foot origin and local +Z facing direction. In character() position the head at y=1.826, radius about .40. Shape the hair around the skull. Parent eyewear, ears and cap to Head. Keep the eye nodes named Eye-1 and Eye1. Preserve the order of dark rim, white, iris, pupil and highlight inside each eye because faceMotion moves them into separate groups. Keep Brow independent from the blink.

Build the top around the lathed torso from y=.69 to 1.42. Follow chest depth when placing seams, pockets and straps. Keep the hands clear of bags in resting and gesturing poses. Use the shared toon ramp and outline() on the silhouette. Check the back of hats against hair and the upper rim against eyebrows.

For an additional role, extend profiles, the appearance and gesture branches, and the names and board layout in review.py. The current lineup is sized for six people. Reframe it for more roles or add another group. Review a full-height front, side and rear image plus an unlabeled lineup at phone size. Check both the profile and the returning viewer's ability to identify the job.
