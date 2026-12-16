---
name: everyday-motion
description: Animate walking, gestures, blinks and reactions in the contemporary Everyday Cast Three.js library. Use for movement changes, timing and motion review.
---

# Direct everyday acting

Open cast.js and Everyday.mp4 in the supplied pack. Start with the person's intention. Use the young man's greeting for an easy wave, the senior's slower pace for a cautious approach, or the officer's raised palm for a stop gesture.

Create each rig once with rig(S, roleIndex, x, z, yaw) in the module. Call the returned function with absolute seconds before drawing. X and Z are the finishing mark. Turn the parent for direction. Each unit of forward motion goes along local +Z.

- In gait(), tune step duration, distance and lift together. Each planted shoe needs a constant ground position. Keep the body between the feet, alternate shoulder and hip movement and let the torso settle after the last footfall.
- chain() uses fixed segment lengths. Keep arm targets inside .631 units from the shoulder. Rotate the wrist after locating the hand. Adjust palm() for finger spread, curl and thumb opposition. Check fingers at the hip and around sleeves and bags. Use a hand-local attachment for any new held prop and check grip throughout the gesture.
- In faceMotion(), shift pupils first, turn the head a fraction later, then lift the eyebrows. Separate the eyelid scale from the brow. Preserve gaze through blinks. Stagger cues between neighbours. The demo shows a curious reaction and a smile with no dialogue track.
- In the viewer open ?police#manual and call window.cast.draw(3.6,0) in the console. The arguments are seconds and camera orbit in radians. Sample 0, .65, 1.4, 2.4, 3.6 and 5.5. For a profile try 1.77 radians, for the rear 3.33. Reload without #manual to watch at normal speed.

On the documented capture machine run python review.py --preview in a copy. Check the six portraits, both three-person shots, helmet silhouette and shoe contact. The scripted check samples forward foot drift and numeric reach. It cannot certify hand contact or screen space collisions.
