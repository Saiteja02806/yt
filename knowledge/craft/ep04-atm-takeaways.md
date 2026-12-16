# Episode 4 (the empty ATM): what made it work. Reuse these. (16 Nov 2026)
The user called the narration and assets "really good" and the quality "impressive". This is the recipe to repeat.
Files: `episode-04-atm/` (script v4, voice-build, sfx, `ep04-assets-and-shots.md`, final `ep04-atm-short-v5.mp4`); code `hidden-hands-video/src/three/` `ATMProps.tsx`, `ATMSets.tsx`, `ShortATM.tsx`.

## 1. Narration
- **The hook is a clear strange action plus a shocking result, in one breath:** "Three thieves stole an entire ATM. And didn't get a single dollar."
  - It took four drafts. The user rejected a date opener ("In 2002…") and a riddle ("Nobody told them what was inside").
  - The hook has to be understood on first hearing, with every noun drawable.
- **Story voice, not documentary.** Present tense, short lines, and actions you can picture ("They pull. They rock it. They pull again…").
- **Give the characters their own logic** so the failure is funnier: "Why break an ATM open, when you can take the whole thing home?"
- **One deadpan doubt line** after a pause: "And that's when they realize… nobody measured the car."
- **A turn about every 10 s:** "One problem", "So what do they do?", "And at that exact moment…", "But here's the funny part."
- **End on the irony, in plain words** (the user's choice): it hadn't worked in two years; the owner wanted it gone. Not a clever closing line.
- **Facts check against the sources line by line before voicing.** Dates and sources go in the description.

## 2. Voice
- Mike (Eleven v4), voiced in 6 sections, each with one tone tag:
  - matter-of-fact hook;
  - amused plan;
  - effortful bolts;
  - deadpan "nobody measured";
  - tense police;
  - playful ending.
- Result: 60.6 s at 198 wpm. Pipeline: `voice-build/` (gen.py, build.py, captions.py). Punctuation-only words such as "..." are filtered out of the captions.

## 3. Assets: spec first, then build to it
- **Write the asset spec before any code** (`ep04-assets-and-shots.md`): what makes each hero object recognisable, its colours, its story details, its moving parts, and a pass bar.
- **Recognisable shape comes from a few signature features.** For the 1993 DeVille:
  - a tall narrow chrome waterfall grille with a crest;
  - wide headlamps and a wreath ornament;
  - an upright roof with a cream padded half-roof and opera lamps;
  - small rear fins with thin vertical tail lamps;
  - chrome window frames, whitewalls.
- **Story details in the props:**
  - a Tennessee plate (the car was stolen in Nashville);
  - the ATM's unplugged cord and its dead screen and sign;
  - an "ATM INSIDE" window sticker;
  - an "AUGUST 2002" calendar;
  - a CLOSED sign, and chairs up on the tables.
- **Thieves:**
  - three-hole ski masks, so faces still act;
  - brows drawn on the mask, in the accent colour on a black mask;
  - one build, mask colour and outfit each: tall Leader, wide Muscle, lanky Lookout;
  - black gloves;
  - props in the hand slot (crowbar, flashlight, tape measure).
- **Scale:** props are built in real metres and placed at `PROP_SCALE` 2.4 next to the cast. A 4.5-unit character is a 1.75 m adult.
- **Flashlight:** the beam fades away from the lens, stops at the first surface it hits (ray test), and has a real spotlight inside. Each shot gives it an `aim` point.

## 4. World: one rich location
- **One night street** with the hero building, shops on both sides and across the road, and a back-row skyline.
- **Lit shop windows** with shelves, half-down shutters, fire escapes and water tanks.
- **Parked cars, sodium streetlights,** wires, a hydrant, a bench and a street sign.
- **A steel mill with an orange glow,** and a big moon.
- **A detailed interior** for the same building:
  - checker floor, booths and a counter with stools;
  - a tiled ceiling, pendant lamps and a fan;
  - a drinks fridge glow and an EXIT sign.
- **Made-up business names only:** SOUTHSIDE GRILL, LUCKY'S BOWL, CURRENCY EXCHANGE.
- **Dawn lighting mode** for the ending.

## 5. Process that caught the problems
1. Asset stills before the scene: turntables and a lineup, compared at the same size. The user OKs them before moving on.
2. One still per shot (26) before the full render. This caught cameras inside the diner, inside the car and behind heads.
3. A 1 fps sheet of the finished video. This caught flat panels and blocked views.
4. **GPU check before every render** (must say RTX 4050). A full Short renders in about 13–16 min on NVIDIA, about 45 min on AMD.
5. **Sound:**
   - about 30 ElevenLabs effects with no voices, placed with a 44-cue sheet;
   - background beds looped and faded;
   - mixed to -14 LUFS;
   - a speech-to-text check that Mike stays clear.

## 6. Mistakes the user caught (check for these every time)
| Mistake | Cause | Rule |
|---|---|---|
| ATM tiny next to the people | props in metres, cast in units | always place props at `PROP_SCALE`; check a still with the cast |
| Car roof vanished during loading | ATM on its side (0.95 m) taller than the cabin, so it poked through and covered the roof | check that anything placed inside or through another object fits its space; lay it the way that fits |
| Officer walked through the car | straight-line path from A to B | moving characters follow waypoints around every object; check the path from above |
| Beam rings on the ATM | beam passed in front of the target, not at it | aim at a point; stop the beam at the first hit |
| Cameras inside walls, cars or the diner | camera positions guessed | write the set layout (coordinates of every big object) at the top of the shot file and place cameras against it |
