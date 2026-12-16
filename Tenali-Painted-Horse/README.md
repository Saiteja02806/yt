# The Painted Horse | తెనాలి రామకృష్ణుడి గుర్రం

Open Characters.jpg, Scenes.jpg and Paintings.jpg for the art boards. Individual JPGs can be viewed offline.

## View the editable 3D scenes
From this directory run `python -m http.server 8048 --bind 127.0.0.1` and open http://127.0.0.1:8048/index.html?cast in a WebGL2 browser. Replace cast with one of these view names.

- 0 through 4 select Tenali, Krishnadevaraya, the painter, the minister and the court poet.
- daily and villagers show two full lineups at relative scale. See Everyday.jpg and VillagerPortraits.jpg for individually framed portraits.
- day0 through day4 show the original five in simple cotton clothing. day5 through day9 show the farmer, flower seller, potter, grandmother and boy respectively.
- court and workshop show the two environments.
- arrival, challenge, courtiers, covered, reveal and reward show story staging.
- village and tail are the paintings.

## Motion library

Watch Motion.mp4 for a silent 24-second preview. Court looks start at 0 seconds, everyday at 6, villagers at 12, Tenali at 18 and the potter at 21.

Use the same local server with ?walk, ?walk-daily or ?walk-village. Open ?move0 through ?move14 for individual performances in cast order. Add #detail to move0 or move12 for the close-up cameras. The walk and gesture play once, then the performer idles. Reload to replay. For manual scrubbing open ?move0#manual and call window.motion.draw(3.84) in the browser console.

- [Walking and rigging](skills/painted-horse-motion/SKILL.md)
- [Facial acting, hands and props](skills/painted-horse-acting/SKILL.md)

The rigs are procedural Three.js parts. The story stills retain their original poses. For the optional RTX review use Python, Pillow, Playwright, Chrome, nvidia-smi and FFmpeg with h264_nvenc on PATH. Run `python motion_review.py --all --preview` in a copy to recreate MotionChecks.jpg, Poses.jpg and Motion.mp4. This replaces those files.

## Recreate the project

Keep the folder together. Give the next artist or AI the complete folder and point them to the relevant guides.

- [Character guide](skills/painted-horse-cast/SKILL.md) covers body dimensions, costume, poses, hands, facial expressions and reference views.
- [Set guide](skills/painted-horse-sets/SKILL.md) covers the two room layouts, artwork, lights, camera placement and shot checks.

For example, ask an AI to read both guides and story.js, reproduce the reveal in a working copy and compare it to reveal.jpg before making any requested changes. The guide files can be read directly without installing them.

To regenerate the boards on the original Windows setup, first copy this folder so the original images stay intact. In PowerShell inside the copy, run `Get-Content -Raw story.js | node --input-type=module --check` to check syntax. Then run `python review.py` to overwrite the 28 individual JPG views and five boards in the copy. Chrome is driven locally through Playwright. The capture script requires an RTX 4050 and Georgia Bold on Windows. Viewing the scenes through the local HTTP server does not require that specific GPU, font or capture script.

## Art direction
A painted wooden court theatre with warm sandstone, dark teal, lacquer red, pleated costumes and gold details. A stylized interpretation of Vijayanagara court life. Tenali's raised brow sets up the joke. Keep the cow's face beyond the first picture's edge. The horse's white star belongs in the dialogue only. Leave the horse outside the second painting.

All original Three.js scene code lives in story.js. actor constructs the cast, palace creates the sets, painting and artMap create the framed props, and render selects the camera. The included Three.js r170 library is distributed under the accompanying MIT license. No remote assets or package installation needed for viewing.

The motion stage demonstrates the rigs. The pack does not include recorded narration, phoneme lip sync, a finished story edit or exported skeletal files.

