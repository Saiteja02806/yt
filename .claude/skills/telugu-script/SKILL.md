---
name: telugu-script
description: Write, adapt or review a TELUGU narration script for a Short or long-form video (Hidden Hands or Panic Lab) so it STOPS the scroll in the first 3 seconds and KEEPS Telugu viewers to the last word. Covers the 3-second Telugu hook (front-loaded image, 20 aksharas max), transcreating instead of translating, line length in aksharas, re-hooks and open loops in Telugu, rhythm devices (fragments, triplets, sound words), the reveal and the ending punch, spoken Telugu (vyavaharika) vs bookish, Tenglish, numbers and rupees, writing for the ElevenLabs Telugu voice, line-to-shot timing, and a mandatory timing check with te_count.py. Use whenever a video is made or re-released in Telugu, or the user asks for a Telugu script, title or description. Works with SECRET-SAUCE.md and hidden-hands-shorts-script.
---

# Telugu script: stop them in 3 seconds, keep them to the last word
**History:**
- v1 (25 Nov 2026) was a translation guide.
- The user rejected the lightning Telugu script it produced as "really bad". Their question was: can it stop a viewer in the first 3 seconds and keep them to the end? It could not. Measured with `te_count.py`:
  - the hook took 5.8 s;
  - the explanation line took 12 s;
  - 9 of 15 lines were too long;
  - the script ran about 80 s against a 64 s video.
- v2 (this file) puts **retention first** and language second.

**The story engine is unchanged:** the secret sauce (`knowledge/narration/secret-sauce/SECRET-SAUCE.md`) supplies the idea, the hook that sounds wrong, the spoken doubt, the clue, the reversal, the single reveal and the callback ending. This skill makes those moves **work in Telugu ears, at Telugu speed**.

**The user is a native speaker and approves every Telugu script before voicing.** Show the English meaning and the timing beside every line.

---
## PART A. Stop them in 3 seconds

### A1. Measure in aksharas, not words
- Our Telugu voice speaks at **6.6 aksharas per second**. This is measured on Mike's Telugu oil tanks voice: 520 aksharas, median 5.6/s raw, then ×1.18 after tightening.
- Telugu words are long (suffixes stick on), so word counts lie. Count aksharas with:
  `python .claude/skills/telugu-script/te_count.py <script.md> "## Script vN" <budget_s>`
- **The hook: 20 aksharas or fewer (about 3.0 s).** The 3-second window is about 20 aksharas, not a sentence.
- **Any other line: 30 aksharas or fewer (about 4.5 s)**, and most lines 12-25.
- **The whole Short: 360-400 aksharas** for 55-62 s. For a re-release, the total must fit the video length: the timing tool's budget.

### A2. Front-load the picture: the first 2-3 words must already be strange
Telugu puts the verb last. An English-style sentence ("In the middle of a storm, you…") makes the viewer wait through filler before anything happens. The fix:
- **Open on a noun fragment that is a picture:** "పిడుగుల వాన." (A storm of lightning strikes.) "నీళ్లు నింపిన ట్యాంకులు." (Tanks filled with water.)
- **Then the wrong action, ending on its verb:** "మీరు… ఇనుప కారు వైపే పరిగెడతారు." (You… run straight for the iron car.)
- **Fragments are allowed and good in hooks.** Telugu storytellers talk in fragments: "పిడుగుల వాన. మీరు ఇనుప కారు వైపే పరిగెడతారు."
- **Never start with:** ఒక రోజు (one day), ఒకప్పుడు (once upon a time), మీకు తెలుసా (do you know), "ఈ వీడియోలో" (in this video), a year, or a place name.

### A3. Use the strongest Telugu word for the shock
Pick the word a Telugu person uses when they are scared or amazed, not the textbook word:
- **పిడుగు** (a lightning strike that hits), not మెరుపు (a flash);
- **డబ్బులు** (money), not ధనం;
- **కోట్లు** (crores);
- **జైలు** (jail);
- **పేలిపోయింది** (blew up).

The hook's key noun must be one that makes a Telugu viewer picture it instantly.

### A4. Action + consequence, but inside 20 aksharas
- The secret sauce's two halves (the action, then the jolt) still apply. In Telugu, the jolt often works best as a separate fragment right after the hook. It's then the second beat, at 3-5 s:
  "పిడుగుల వాన. మీరు ఇనుప కారు వైపే పరిగెడతారు." → "మీ ఫ్రెండ్ నవ్వుతాడు." (Your friend laughs.)

### A5. The hook test (all must be yes)
- [ ] 20 aksharas or fewer (`te_count.py`).
- [ ] The first 2-3 words are already a picture or something strange.
- [ ] A Telugu 12-year-old would say "ఏంటి?!" (what?!). No special knowledge needed.
- [ ] It ends on the verb or noun that carries the shock.
- [ ] Written fresh in Telugu, not translated from the English line.

---
## PART B. Keep them to the last word

### B1. Transcreate, don't translate
- Start from the **beats** of the English script (hook, doubt, clue, reversal, reveal, ending), not its sentences.
- Write each beat fresh in spoken Telugu, as short as Telugu can say it.
- For a re-release, keep one Telugu line per English beat: a shot can be shortened or stretched to fit, but the beats must line up.
- **Translation smell test:** if a Telugu line has the same word order and the same number of clauses as the English, rewrite it.

### B2. Every line moves the story, in under 4.5 s
- One event per line. If a line has "…, …, మరియు …" (…, … and …), split it into fragments.
- Cut connective filler that the picture already shows: అప్పుడే (just then), ఆ తర్వాత (after that), అయితే (but), సరిగ్గా అప్పుడే (right then). **Use అప్పుడే at most twice per script.**
- Setup lines are the biggest retention killers. A scene-setting line over 30 aksharas must be cut to its picture: "పొలం మధ్యలో ఆకాశం నల్లబడుతుంది." (In the middle of the field, the sky turns black.)

### B3. Open loops and re-hooks every 8-12 seconds
Telugu viewers respond to the storyteller talking to them. Use **one or two** spoken loops, never more:
- the doubt line (by about 10 s): "కానీ… ఎందుకు?" / "ఇదెలా సాధ్యం?" / a mocker: "పిచ్చా నీకు?" (are you mad?)
- a mid-story push: "కానీ అసలు ట్విస్ట్ ఇప్పుడే మొదలవుతుంది." (But the real twist starts now.) / "ఇక్కడే కథ మారుతుంది." (This is where the story turns.)
- right before the reveal, the question: "ఎలా?" (How?)
Each must be **true to the story**. Never promise a shock that doesn't come.

### B4. Rhythm devices that hold the ear
- **Triplets of fragments:** "రేడియో ఆగిపోతుంది. లైట్లు పేలిపోతాయి. టైర్… ఢామ్!" (The radio dies. The lights burst. The tyre… bang!)
- **Sound words** (Telugu onomatopoeia): ఢామ్ (bang), గుయ్ (hum), కిర్రు (creak), చిటపట (crackle), సర్రున (swoosh), ధబ్బున (thud). One per beat at most.
- **Repetition for build:** "ట్యాంక్ తర్వాత ట్యాంక్… తర్వాత ట్యాంక్." (Tank after tank… after tank.)
- **Pause marks (…) right before the punch word.** The voice breathes there and the word lands.

### B5. The reveal: one or two short lines, with a Telugu daily-life comparison
- Open with "అసలు విషయం ఏంటంటే…" (the real thing is…) or "అసలు రహస్యం ఏంటంటే…" (the real secret is…).
- At most **two short sentences**, each 30 aksharas or fewer.
- Use one comparison from Telugu daily life: rain sliding off an umbrella (గొడుగు మీద వాన), a pressure cooker whistle, steam on glasses, an auto meter, a chit fund.

### B6. The ending: short, a callback, and land on the twist word
- 12-20 aksharas, ending on the twist noun or verb. Then stop. No moral, no "subscribe", no "ఇదీ కథ" (that's the story).
- If the English ending is a picture (the buddy climbs into the back seat), keep it as a picture with a tiny punch: "…మీ కారు వెనక సీట్లో." (…in your car's back seat.)

---
## PART C. The language (how it must sound)

### C1. Spoken Telugu (వ్యావహారిక), never bookish (గ్రాంథిక)
The standard spoken Telugu of news anchors and YouTube storytellers, understood in Andhra and Telangana.

| Bookish (avoid) | Spoken (use) | Meaning |
|---|---|---|
| ఆర్థిక సంస్థ | బ్యాంక్ | bank |
| ధనం | డబ్బులు | money |
| నివాసం | ఇల్లు | house |
| ప్రారంభించాడు | మొదలుపెట్టాడు | started |
| అనంతరం | తర్వాత | after that |
| కారాగారం | జైలు | jail |
| ఉపరితలం | (drop it: "సూర్యుడి కన్నా") | surface ("hotter than the sun") |
| విడుదల | వదిలేస్తాం / బయటికి పంపిస్తాం | release (from jail) |
| మంచి ప్రవర్తన | బుద్ధిగా ఉండటం | good behaviour |
| (హ్యాపీ) | ఆనందం / ఖుషీ | happy |
| శబ్దం / (సౌండ్) | చప్పుడు | sound |
| అదే సమయంలో / (అదే టైంలో) | ఇదిలా ఉంటే… / అప్పుడే | meanwhile |
| (ఫింగర్‌ప్రింట్) | వేలిముద్ర | fingerprint |
| రహస్యం | విషయం | secret / the real thing |
| హాజరు / (కౌంటింగ్) | పొద్దున్న గార్డులు వచ్చేసరికి | roll call (say what happens) |
| దృష్టిలో | ...కి మాత్రం | in (someone's) eyes |
| -వడానికి | -డానికి (పారిపోడానికి) | to (do): spoken contraction |

**The talk test (user, 28 Nov 2026: "విడుదల is too old… write how people really communicate"):** for every noun and
verb ask "would a friend say this word on the phone?" News, court, textbook and subtitle words fail even when they
are correct Telugu. Then the ACCENT test (C4): an English word switches the voice's accent, so pick the everyday TELUGU word.

Spoken verb endings: చేస్తాడు, వెళ్ళాడు, ఉంది (not చేయుచున్నాడు, ఉన్నది).

### C2. Tense
Present-future for the action (పరిగెడతారు, run; నింపుతాడు, fills). Past only for the reveal ("…జారిపోయింది", it slid).

### C3. Address and dialogue
- **మీరు** for "you". Dialogue between friends is casual and sharp: రా, ఏంట్రా, పిచ్చోడా, ఓరి మేధావి.
- At most **one** direct question to the viewer ("నమ్ముతారా?", can you believe it?).

### C4. English words: they switch the voice's accent (user, 28 Nov 2026: "please… the accent was completely changing")
In a Telugu ElevenLabs take, any English word (ప్లీజ్, హ్యాపీ, సౌండ్, బెస్ట్, ఫింగర్‌ప్రింట్, రిపేర్, అరెస్ట్…) makes Mike jump
into an English accent mid-line, and the line stops sounding like one Telugu storyteller.
- **Keep only loanwords that already sound fully Telugu**, and write them with Telugu endings so they are read the Telugu
  way: జైలు, బ్యాంకు, పోలీసులు, జడ్జి, కాఫీ, గార్డులు, లాకరు, మేనేజరు, టాయిలెట్, మిషను, ట్యాంకు, ఫోను, కారు, రేడియో.
- **Everything else: the everyday spoken Telugu word** (not the bookish one, see C1): ప్లీజ్ -> "-అయ్యా" plea form
  (ఉంచండయ్యా), హ్యాపీ -> ఆనందం, సౌండ్ -> చప్పుడు, రిపేర్ చేస్తాడు -> బాగుచేస్తాడు, అరెస్ట్ చేస్తారు -> పట్టుకెళ్తారు,
  బెస్ట్ -> వాడంత మంచోడు లేడు, సెల్ -> గది, టైం -> ఇదిలా ఉంటే / అప్పుడే.
- Two traps at once: not bookish (విడుదల, ప్రవర్తన) AND not English (ప్లీజ్, హ్యాపీ). The target is how a Telugu
  friend tells the story aloud.
- Never keep a whole English phrase.

### C5. Numbers and money
- Money in లక్షలు / కోట్లు (lakhs / crores). Write the conversion in the notes.
- **Write numbers as words** in the voice text (పదిహేను వందల కోట్లు, fifteen hundred crore; ఐదు రెట్లు, five times).
- One money figure per Short.
- Name a foreign country when it matters ("మొత్తం అమెరికాలో కన్నా…", more than all of America); otherwise viewers assume India.

### C6. For the ElevenLabs voice
- `language_code: "te"`, eleven_v3 or newer.
- Ricks rules after generation: gaps capped at 0.25 s, about ×1.18 speed, -14 LUFS (see `episode-09-oil-tanks/telugu/build_telugu_voice.py`).
- Use ElevenLabs forced alignment to get each line's timing, then re-time each shot to its line (the `ShortOilTe` warp).

---
## PART D. Before showing the user (mandatory)
1. Run `te_count.py`. **No flags**, and the total fits the budget.
2. The hook test (A5): all yes.
3. Count the loops (B3): a doubt by about 10 s, a push mid-story, "ఎలా?" before the reveal. No more than three spoken loops.
4. Read it aloud at speed (or have the user do it). Any line that trips the tongue gets rewritten.
5. Show the English meaning and the seconds beside every line.

## PART E. Lessons from the user (add every correction here)
- **29 Nov 2026, Dan Saunders v5: "remove these examples (the kirana-shop notebook, the hole), confusing and overkill":** when the story itself is understandable, do NOT add an analogy; say directly what happened in everyday words ("రాత్రి ఒంటి గంట తర్వాత ఏటీఎంలు మెయిన్ బ్యాంకుతో కనెక్షన్ కట్… ఫెయిల్ అని చూపిస్తాయి, కానీ డబ్బు వెనక్కి తీయవు"). B5's daily-life comparison is a LAST resort for a mechanism viewers truly cannot picture, and then one line only.
- **29 Nov 2026, Dan Saunders v5 "అప్పు ఖాతా, ఖాతా, తెర are old; our viewers are 18-30":** correct Telugu that young people never say is as bad as bookish. Use the everyday words 18-30 year-olds use, even English-born ones that are fully part of daily Telugu (అకౌంట్, క్రెడిట్ కార్డు, స్క్రీను, ఏటీఎం, బ్యాంకు, ఫోను), written with Telugu endings. Still avoid full English phrases and rarer English words (rule C4). Test: "would a 22-year-old say this word to a friend?"
- **29 Nov 2026, Dan Saunders cold open "laggy, confusing, not interesting":** it opened on abstract words ("రెండు బటన్లు… తొమ్మిది కోట్లు", no person or picture), listed what did NOT happen (no gun, no mask), summarised the whole story like a trailer (jet, island, bag), and asked the viewer two questions. Rule: the hook is ONE impossible moment you can SEE, in the present ("ఖాతాలో నూట అరవై… ఏటీఎం పదకొండు వేలు ఇచ్చేసింది"), one escalation line, then the story starts at once. No spoken questions in the hook (a good hook makes the viewer ask), no "no X, no Y" lists, no montage of later beats (save them as reveals).
- **25 Nov 2026, lightning v1 "really bad":**
  - translated sentence by sentence;
  - the hook took 5.8 s, opened on filler ("ఉరుములు మెరుపుల తుఫానులో…", in a thunder-and-lightning storm…) and used the weak word మెరుపు instead of పిడుగు;
  - the setup line took 8.8 s and the reveal line 12 s;
  - it had no re-hooks.

  Fixed by Parts A and B.
- **28 Nov 2026, prison v6:** ప్లీజ్ (English) switched the voice's accent. Rule C4 rewritten: only fully Telugu-ized loanwords with Telugu endings; otherwise the everyday Telugu word.
- **28 Nov 2026, prison v4:** విడుదల, ప్రవర్తన, శబ్దం, వేలిముద్ర, హాజరు, దృష్టిలో were correct but bookish; the user wants the words people actually say. Fixed by the talk test (C1).
- **25 Nov 2026, oil tanks v2:** the hook took 7.5 s (50 aksharas). Same lesson: count aksharas before anything else.
