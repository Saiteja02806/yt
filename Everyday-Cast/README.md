# Everyday Cast

Start with Characters.jpg, Turnaround.jpg and the silent Everyday.mp4. The first six seconds show the young man, older man and police officer. The student, courier and doctor follow.

For the editable viewer, open a terminal in this folder and run `python -m http.server 8048 --bind 127.0.0.1`. Visit http://127.0.0.1:8048/?cast in a WebGL2 browser. Replace cast with street, work, young, senior, police, student, courier or doctor. Reload to replay the six-second performance. Add #manual to select time using window.cast.draw(3.6,0) in the browser console.

All scene and rig code is in cast.js. Keep the included Three.js module and its license with the folder. The character stage is a neutral studio. There is no dialogue or finished story.

- [Design another contemporary character](skills/everyday-cast/SKILL.md)
- [Adjust walking and acting](skills/everyday-motion/SKILL.md)

Optional capture on Windows uses Python with Pillow and Playwright, installed Chrome, Arial Bold, RTX 4050, nvidia-smi and FFmpeg with NVENC. Run `python review.py --preview` in a copy to update images and video. Viewing the pack does not depend on those capture tools.
