# Panic Lab zombie medicine Short: Telugu version (26 Nov 2026)
Source: the locked English narration (`../script-final.md`, 61.5 s, 22 shots). This version is written fresh with
skill telugu-script v2: one Telugu line per shot, so every shot can be re-timed to its line (like `ShortOilTe`).
Video to re-release: `D:\panic-lab-work\zombie-short-v5-sfx.mp4` (61.5 s). The re-release needs the clean picture
without captions and voice.

## Script v1
1. మీ ఇంటి చుట్టూ… జాంబీలు!
2. మీకు ఒళ్లు కాలిపోయే జ్వరం.
3. మందుల బ్యాగ్ మాత్రం… బయట!
4. ఇంటి ముందు గడ్డిలో పడి ఉంది. డోర్ నుంచి… ఇరవై అడుగులు.
5. జాంబీలకి కళ్లు సరిగ్గా కనబడవు. కానీ… చీమ చిటుక్కుమన్నా వినబడుతుంది.
6. ఒక్క శబ్దం… అన్నీ అటే వస్తాయి.
7. మరి… మందులు ఎలా తెస్తారు?
8. ఫోన్ తీస్తారు. పది సెకండ్ల టైమర్ పెడతారు.
9. వీలైనంత దూరం… విసిరేస్తారు!
10. రోడ్డు అవతల పడుతుంది. ట్రింగ్… ట్రింగ్…
11. ప్రతి జాంబీ తల తిప్పుతుంది. అన్నీ… శబ్దం వైపు నడుస్తాయి.
12. ఇంటి ముందు ఖాళీ. ఇప్పుడే… వెళ్లండి!
13. పది అడుగులు. పదిహేను. ఇరవై. బ్యాగ్ చేతికి వచ్చింది!
14. అప్పుడే… రింగ్ ఆగిపోతుంది.
15. నిశ్శబ్దం.
16. ఇప్పుడు ఇక్కడ వినిపించే ఒకే శబ్దం… మీరే.
17. ప్రతి జాంబీ… వెనక్కి తిరుగుతుంది.
18. అవి పరిగెడతాయి. మీరూ పరిగెడతారు!
19. డోర్ వరకు ఇరవై అడుగులు. పది. ఐదు.
20. లోపల పడి… డోర్ ధడేల్‌మని వేసేస్తారు!
21. డోర్ అవతల… దబ దబ దబ!
22. బతికిపోయారు. తృటిలో.

| Line | Shot (English line) | Seconds | Meaning |
|---|---|---|---|
| 1 | Your house is surrounded by zombies. | 1.2 | Around your house… zombies! |
| 2 | You have a high fever. | 1.5 | You have a body-burning fever. |
| 3 | And your medicine is outside. | 1.4 | But the medicine bag… is outside! |
| 4 | It's lying in the yard, twenty steps from your door. | 3.2 | It's lying in the grass in front of the house. From the door… twenty steps. |
| 5 | Zombies can't see well. But they hear everything. | 4.4 | Zombies can't see properly. But… they hear even an ant's tiny click. (Telugu idiom: చీమ చిటుక్కుమన్నా) |
| 6 | One sound, and they all come. | 1.7 | One sound… they all come that way. |
| 7 | So how do you get it? | 1.5 | So… how do you get the medicine? (THINK PAUSE after it) |
| 8 | You take your phone. You set a timer for ten seconds. | 2.3 | You take your phone. You set a ten-second timer. |
| 9 | And you throw it as far as you can. | 1.7 | As far as you can… you throw it! |
| 10 | It lands across the street. Then it starts to ring. | 1.8 | It lands across the road. Tring… tring… |
| 11 | Every zombie turns. And they walk toward the sound. | 3.0 | Every zombie turns its head. They all… walk toward the sound. |
| 12 | The yard is empty. Now you go. | 1.7 | The front is empty. Right now… go! |
| 13 | Ten steps. Fifteen. Twenty. You grab the bag. | 3.0 | Ten steps. Fifteen. Twenty. The bag is in your hand! |
| 14 | Then the ringing stops. (whispered) | 1.4 | Just then… the ringing stops. (whispered) |
| 15 | Silence. (whispered) | 0.5 | Silence. (whispered, then ~1 s of nothing) |
| 16 | Now the only sound out here is you. | 2.4 | Now the only sound you can hear here… is you. |
| 17 | Every zombie turns around. | 1.8 | Every zombie… turns back. |
| 18 | And they run. You run too. | 2.4 | They run. You run too! |
| 19 | Twenty steps back to the door. Ten. Five. | 2.3 | Twenty steps to the door. Ten. Five. |
| 20 | You fall inside and slam the door. | 2.1 | You fall inside… and slam the door, bang! (ధడేల్: the slam sound) |
| 21 | Hands hit the other side. | 1.7 | Behind the door… thud thud thud! |
| 22 | You made it. Just. | 1.4 | You survived. By a whisker. (తృటిలో: "in a blink", lands on the twist word) |

## Checks (telugu-script Part D)
- **te_count.py:** 0 flags. Hook 1.2 s (8 aksharas). Longest sentence 2.6 s. Speech 44.4 s + 5.2 s of pauses ≈ 50 s.
- **Length:** the video is 61.5 s. Build the voice like the locked English one (section by section, real pauses: about
  1 s on the think pause after line 7 and after "నిశ్శబ్దం"), which lands near 54-56 s; the shots are then re-timed to
  the Telugu lines, so the Short gets a little shorter and tighter (good for retention).
- **Hook test:** 8 aksharas; the first words are already the picture (your house, surrounded); ends on the shock noun
  జాంబీలు; written fresh, not translated.
- **Loops:** the doubt "కానీ…" at line 5, the think question "మరి… ఎలా?" at line 7 (Panic Lab's pause beat), the
  silence twist at 14-16. No promise that doesn't come.
- **Rhythm:** counts (పది. పదిహేను. ఇరవై. / పది. ఐదు.), sound words (ట్రింగ్ ట్రింగ్, ధడేల్, దబ దబ దబ: one per beat),
  pauses (…) before every punch word.
- **Spoken Telugu:** మీరు for you; zombies are అవి; Tenglish only for words people say (జాంబీ, ఫోన్, టైమర్, డోర్, బ్యాగ్, రింగ్).

## Voice notes
- Mike, `language_code: "te"`, same settings as the oil tanks Telugu take. Whisper lines 14-15 with a light tag, as in English.
- Description line in Telugu: "ఇది కల్పిత కథ, వినోదం కోసం మాత్రమే. నిజమైన ప్రమాదంలో స్థానిక అధికారుల సూచనలు పాటించండి."
