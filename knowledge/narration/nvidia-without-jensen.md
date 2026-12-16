# Reference study: "Why Nvidia Would Fail Without Jensen Huang" (Paper-style explainer, 14:20)

Source file: `Downloads/vidssave.com Why Nvidia Would Fail Without Jensen Huang 720P.mp4` (1280x720, 860 s).
Method: whisper transcript (scratch only, not reproduced here), scene-cut detection (ffmpeg scene>0.2 and >0.1, de-duplicated), a frame every 2 s for the whole video (15 contact sheets), a frame at every shot midpoint (294 frames), luma scan for black cards, EBU R128 loudness, silencedetect, spectrogram.
Lines below are PARAPHRASED. Quoted fragments are kept under 15 words.

Important style note: the picture style is flat **2D** cartoon (round heads, stick limbs, thick outlines, warm flat backgrounds), not 3D. Our channel is 3D; copy the decisions, not the look.

Note on accuracy: whisper dropped a few words and the sponsor lead-in; numbers below are close, not exact. Guesses are marked *(guess)*.

---

## Key numbers

| Measure | Value |
|---|---|
| Runtime | 14:20 (story 0:00-13:56, sponsor 5:24-6:36 and 13:56-14:11, end screen 14:11-14:20) |
| Narration words (story only, excl. sponsor) | ~2,000 words in ~12:50 |
| Speaking rate | **~155-160 wpm** (whisper undercounts slightly; true value likely ~160) |
| Sentences | ~270; mean 7.5 words, **median 6 words**; 1 in 3 sentences is 4 words or fewer; only ~1 in 10 is 15+ words |
| Questions | ~26 (about 2 per minute), most answered within 1-2 lines |
| Direct "you/your" | ~14, almost all in one block (4:51-5:24, "your retirement") |
| Shots | **~255-295** depending on threshold (camera moves inside a scene count as shots); call it ~270 |
| Shot length | **median ~2.2-2.6 s**, mean ~2.9-3.4 s; ~40% of shots under 2 s; ~22-26 shots over 6 s (mostly sponsor and split-screen montages) |
| Black-screen text cards | **36 cards** in 35 black segments (4 are chapter titles, 32 are typed narration lines); ~65 s total, ~8% of runtime, one every ~23 s |
| Loudness | -14.4 LUFS integrated, loudness range only 2.3 LU (very compressed, steady) |

---

## 1. Script structure

### Section map

| Time | Section | Opens with | Ends with |
|---|---|---|---|
| 0:00-1:24 | **Cold open / hook** | "This is Jensen" + a huge problem | the big question (can Nvidia survive without him?) -> title |
| 1:24-1:26 | Title reveal | episode title typed over the glowing empty jacket with a "-$2 TRILLION" tag | - |
| 1:26-3:41 | **Ch.1 "The Bets Only He Would Sign"** (founder backstory, ~2:15) | date + place: April 1993, three engineers in a diner | turn: as of this week, the boss is... the finance chief |
| 3:41-5:24 | **Ch.2 "Built Around One Man"** (how the company is wired) | callback to the "name one executive" test | "your retirement rides on Tuesday and you never got a vote" |
| 5:24-6:36 | Sponsor (trading app), bridged from "you have a stake on Tuesday" | | "Now, back to Nvidia" + one-line recap |
| 6:43-9:07 | **Ch.3 "When the Accountant Takes the Wheel"** (the interim boss, two precedents) | date: Thursday, Nov 12, new boss named | sting: the safe answer "would have killed CUDA" |
| 9:07-11:47 | **Ch.4 "Who Can Replace a Founder?"** (Apple twice, the candidate list, politics) | a two-case comparison (Apple without Jobs vs Apple with Cook) | "Nvidia's machine was one man making bets" |
| 11:49-13:56 | **Final act "Tuesday"** (what to watch, bull case, verdict, ending) | one-word card "Tuesday" | "nobody knows who gets to make [the next bet]" |

Each chapter boundary has a near-silent audio gap (music cut) at 1:24, 3:41, 6:43, 9:07, 11:48 and 13:56, plus a black title card. That is how the viewer feels "new chapter" without any branding.

### The hook, line by line (paraphrased)

| Time | Line (paraphrase) | Job |
|---|---|---|
| 0:00 | Meet Jensen. He has a huge problem. | name + stakes in 5 words |
| 0:04 | For 33 years he built one company. | scale of what is at risk |
| 0:06 | It almost went broke; he saved it. | first mini-arc (backstory teased, not told) |
| 0:09 | He bet profits on software nobody wanted and waited 10 years. | plants CUDA (paid off in Ch.1 and Ch.3) |
| 0:13 | He turned a video-game chip maker into the most valuable company on earth. | the "what the company is" in one plain sentence |
| 0:19 | This week he lost it, because of a personal scandal (one cheeky euphemism). | the inciting event; scandal handled in one joke, not dwelt on |
| 0:24 | Dialogue: board accepts resignation; he asks to keep the jacket; "No." | humor + the recurring prop (jacket = his power) |
| 0:28 | "That's Jensen's problem. Here's Nvidia's." | **the pivot**: the video is not about the scandal, it's about the company |
| 0:31 | Nobody thought he'd go: betting markets said 18% two days before. | a hard number to prove surprise |
| 0:37 | Nobody could picture Nvidia without him; never had a number two; 60 direct reports; no plan B. | the thesis, stated as facts |
| 0:46 | Joke: the "other guy in the leather jacket" is also Jensen. | proves "no one else is known" with a gag |
| 0:54 | Wall Street priced it: $300 a share with him, $225 without; the gap is almost $2 trillion. | puts a dollar value on the question |
| 1:05 | Right now the finance chief holds the jacket; the president wants to hand it to Tim Cook; Tuesday is the first earnings without him. | three live threads + a **deadline** |
| 1:14 | How do you throw away 33 years? We've told that story already. The bigger question is... can Nvidia survive without him? | explicitly drops the gossip angle, states the promise |

**The promise:** "you will understand whether this company can survive without its founder, before Tuesday's numbers." The hook gives the backstory beats (near-bankruptcy, CUDA bet) as one-liners so the viewer *wants* the full versions, which Ch.1 then delivers in date order.

### How sections open and close
- **Opens:** a date and place (April 1993; Thursday Nov 12; August 2010; June 2018; 1985) or a direct callback ("Back to that test").
- **Closes:** a turn or sting line, usually set as a black text card: "He was right." (the CFO who opposed CUDA), "It also meant this.", "Too late.", "the chef just walked out", "would have killed CUDA".
- Mid-section "Worse." / "Guess." / "So who...?" one-word hinges keep momentum.

### Founder backstory (Ch.1, ~2:15)
Told strictly in date order 1993 -> 1997 -> 2006 -> 2012 -> today, as **four bets**: (1) the wrong chip and the Sega trip, (2) "30 days from going out of business" as a motto, (3) CUDA (cost a large share of profits, flat for years), (4) the 2012 image-recognition win that made CUDA pay. Every bet is shown as a choice + a cost + a payoff, and the chapter ends by asking who will sign the next one ("year three"). The backstory exists to prove the thesis, never as biography for its own sake.

### Callbacks (planted -> paid off)
| Planted | Paid off |
|---|---|
| Jacket (0:19, board says "no" to keeping it) | Jacket on a museum stand, in a glowing case, held by the CFO, handed to Tim Cook, on a ship's wheel, under a spotlight at the end |
| "30 days" calendar (0:06) | 2:21 the motto; same calendar prop |
| CUDA "nobody wanted" (0:09) | Ch.1 full story; 9:04 "would have killed CUDA"; 13:18 "never makes the next CUDA" |
| 18% betting market (0:33) | 13:46 same chalkboard showing 100% |
| $300 vs $225, "$2 trillion gap" (0:56) | 13:46 the gap is Wall Street betting his knowledge transfer worked |
| "No number two / no plan B" (0:40) | 4:25 parking lot; 10:08 "there was no plan B" |
| Tuesday (1:10) | 5:19, 11:49 card, 13:03, 13:50 last line |
| "Huge share of profits" (0:09, 2:51) | 8:51 a manager asks the new boss the same bet; she says no |
| Jensen's idea "pass on what he knew" (10:15) | 13:41 that was his plan for this exact day |
| HP: "Me, temporarily." | Intel: same line repeated word for word (parallel structure) |

### The ending
Verdict stated plainly ("That's how Nvidia fails: not a crash on Tuesday, but never making the next CUDA"), then one quiet anecdote (2013: TSMC's founder offered Jensen the top job, he said no in 10 minutes, "He already had a job"), then the open question that loops to the title. Last visual: the empty jacket under a spotlight.

---

## 2. Sentence craft

- **Speed and length:** ~160 wpm, median 6-word sentences. Long sentences are only used to carry a fact chain (who, when, what, number) and are followed by a 1-3 word sentence.
- **Fragments are the rhythm engine:** "Worse." "Guess." "No." "Too late." "Only curves." "The reason?" "So it's fine." "For two years." About a third of all sentences are 4 words or fewer.
- **Questions to the viewer:** about 2/minute, posed then answered almost at once ("Who buys all these chips? Three direct buyers."). Sometimes a character asks the question on our behalf ("So who runs HP now?").
- **"You":** saved for one block (4:51-5:24) that turns the story personal: if you have a $10,000 index fund, $600-700 of it is Nvidia; your retirement rides on one company which rode on one man. Outside that block, the narrator never says "you".
- **Humor:** dry, short, from situation not jokes: the "other guy in the leather jacket", "You flew here to fire yourself?", the finance chief "reports to herself", "the pick to replace a CEO who just left is a CEO who just left", "She's also his cousin." Humor always carries a fact.
- **Explaining business ideas (the key lesson for us):**
  1. **Literal first, in one sentence.** "Jensen and two engineers start a graphics chip company." "He spent the money on something gamers would never see. He called it CUDA." "Nine of every ten chips that run AI are Nvidia's." No metaphor before the literal fact.
  2. **Then a concrete mechanism, often via dialogue.** The 1995 chip problem is explained as a two-line exchange: Microsoft's rules say everything is triangles; our chip only does curves. A child understands that.
  3. **A comparison only when it maps the mechanism one-to-one, and only in one sentence, always as a contrast pair:**
     - "a beautiful key for a lock that just got changed" (product built for a standard that moved),
     - office tower vs **bicycle wheel** (layers of managers vs one hub with 60 spokes; then the hub "holds" customers, pay decisions, politics),
     - burger chain that runs on a spreadsheet vs a three-star kitchen whose best dish came from the chef trying something weird (process business vs creative-bet business),
     - "steady the ship" (interim boss's job).
     Each is an everyday object whose *structure* is the point, it's drawn literally on screen, and the next line returns to a hard fact ("60 people reported straight to Jensen"). Compare our failures: "shovels in a gold rush" is a cliché that hides the mechanism; "a gym" needed explaining. Test: if the comparison needs a second sentence to explain it, cut it.
  4. **Never explain the technology itself.** CUDA is "software that let the chips do other work"; AI is shown as a contest where a program recognises cats, cars and dogs. No jargon is introduced that is not used again.
- **Big numbers made relatable:**
  - per-share price instead of market cap first ($300 vs $225), then the gap ("almost $2 trillion");
  - money per dollar: "about 44 cents of every dollar" from three buyers;
  - money per person: "$10,000 in an index fund, $600-700 of it is Nvidia";
  - money per day: "$108 billion a quarter, more than a billion a day";
  - time: "30 days from going out of business", "a decade to pay off", "two years" of pipeline.
- **Sources:** named, with a role, in one clause: "One investor, Thomas Ferguson, said...", "Analyst Jay Goldberg says...", "Fund manager Jeremiah Buckley says...", "One study looked at six big CEO scandal exits." No URLs, no "according to reports". Real quotes are kept short and shown on screen as a text bar.
- **Character dialogue:** dramatized mini-scenes (board, Sega boss, CFO vs Jensen, a manager pitching the new CEO) of 2-6 short lines each, written like a sketch, always ending on a punchline that restates the point. *(guess: lines appear to be acted in separate character voices; for us Mike reads everything, so write these as reported speech or one-line quotes Mike can deliver.)*
- **Recurring phrases / transitions:** "Here's..."/"That's...", "So who...?", "Back to...", "Worse.", "As of this week...", "Now...", date stamps ("August 2010.", "Twenty eleven"), "That's the trap.", "That's how Nvidia fails."
- **Structure of almost every paragraph:** claim -> number -> tiny scene or joke -> one-line sting.

---

## 3. Line-to-picture matching

### A. 70 consecutive shots, 1:21-4:52 (end of hook, all of Ch.1, start of Ch.2)

Type key: LIT = literal object/scene, ACT = character acting the verb, REACT = reaction face, MAP, CHART, DOC = document/sign/screen, META = metaphor prop drawn literally, CARD = text on black, EST = establishing shot, NUM = number as in-world prop.

| # | Time | Spoken (paraphrase) | On screen | Type | Why it works |
|---|---|---|---|---|---|
| 1 | 1:21 | The bigger question is what he left behind | Dark office, empty jacket on a hanger glowing, "-$2 TRILLION" tag | META+NUM | Jacket = Jensen; empty = absence; tag = the cost |
| 2 | 1:23 | Can Nvidia survive without him? | Push-in on jacket, title text types on | LIT+text | Title lands on the question |
| 3 | 1:26 | (chapter) | "The Bets Only He Would Sign" | CARD | Chapter break, music gap |
| 4 | 1:28 | April 1993 | Diner at night, car parked, tag "APR 1993" | EST+date | Date + place as a picture |
| 5 | 1:30 | Jensen and two engineers start a chip company | Three men in a booth | ACT | Literal |
| 6 | 1:33 | They call it Nvidia | Overhead: hand sketches a chip on paper, coffee cups, name scribbled | LIT | Shows the founding act |
| 7 | 1:36 | Microsoft just set the rules for PC games | Office, worker hurries in holding a "PC GAMES" box with a triangle | ACT+DOC | The rule is a printed box |
| 8 | 1:40 | Everything's triangles | Same, triangle box pushed forward | LIT | The word = the shape |
| 9 | 1:41 | Our chip does curves | Jensen holds a glowing chip with curve shapes | LIT | The word = the shape |
| 10 | 1:43 | Only curves | Triangle box next to the curvy chip | LIT (contrast) | Mismatch visible at a glance |
| 11 | 1:45 | A beautiful key for a lock that just changed | Jensen with ornate gold key at a door, keyhole doesn't fit | META | Metaphor drawn literally, 4 s, then gone |
| 12 | 1:49 | Worse: Sega is paying for the next chip built the same wrong way | Key-cutting shop "KEYS CUT", Sega crate on a dolly | META+DOC | Extends the same metaphor one beat, adds the customer label |
| 13 | 1:55 | So Jensen flies to Japan | Map, flight arc to Japan | MAP | Movement = map |
| 14 | 1:57 | Our chip is a dead end, cancel the contract | Sega office (sign "SEGA"), Jensen before the boss's desk | EST+ACT | Location named by sign |
| 15 | 2:01 | You flew here to fire yourself? | Sega boss close-up talking | REACT | Face on the punchline |
| 16 | 2:03 | Yes | Same, reverse | REACT | |
| 17 | 2:04 | Keep what you owe us inside Nvidia as an investment | Jensen at desk; cash box tagged "OWED" | ACT+DOC | Abstract (debt) becomes a labeled box |
| 18 | 2:08 | You'll probably lose it | Boss holds up a "SHARES" certificate | DOC | Investment = a certificate |
| 19 | 2:10 | (beat) | Certificate on desk, Nvidia box | LIT | |
| 20 | 2:12 | Sega said yes | "Sega said yes." | CARD | Turning point as a card |
| 21 | 2:13 | Five million dollars | Storm at sea, Sega ship lowers a cheque "$5,000,000" to Nvidia rowboat | META+NUM | Rescue = literal rescue at sea |
| 22 | 2:15 | It kept Nvidia alive | Same, lifebuoy | META | |
| 23 | 2:17 | Sega's boss simply believed in him | Handshake on deck at sunset | ACT | Emotion = handshake |
| 24 | 2:20 | How long have we got? | Night office, wall calendar "30" | ACT+NUM | |
| 25 | 2:21 | 30 days, same as always | Engineer and Jensen, calendar | NUM | Number as prop |
| 26 | 2:23 | That was the company's motto | Banner "GOING OUT OF BUSINESS" above office | DOC | Motto written on wall |
| 27 | 2:25 | thirty days from going out of business | text card | CARD | Sting |
| 28 | 2:27 | In 1997 its next chips sold | Factory, robot arms, green cards on conveyor, "1997" tag | EST+date | |
| 29 | 2:32 | A million in four months; king of gaming chips; 2006... | Three-panel split: SOLD OUT queue with "1,000,000 IN 4 MONTHS" / Jensen crowned on a throne of chips / "2006" panel slides in | NUM+META | "King" drawn literally; split carries a list |
| 30 | 2:39 | spent money on something gamers would never see | Gamers at a TV; Jensen pushes wheelbarrow of cash into a box "CUDA" | META+DOC | Invisible software = a labeled box |
| 31 | 2:43 | He called it CUDA | Dark lab, Jensen with glowing chip, math floating around it | LIT | "chips doing math" in one picture |
| 32 | 2:48 | Nobody used it yet | Finance chief walks in, frowning | REACT | Sets the opponent |
| 33 | 2:51 | It cost a huge share of profits | Wall of green bars with a bite taken, labeled CUDA | CHART-as-object | Cost = bite |
| 34 | 2:54 | and for years it earned almost nothing | text card | CARD | |
| 35 | 2:57 | Three years, still flat | CFO points at flat line on "CUDA, what it earned" whiteboard, "3 YEARS" | CHART | Flat = flat line |
| 36 | 3:01 | It's eating our margins / it's early | Jensen at desk vs CFO | ACT (dialogue) | Argument as a scene |
| 37 | 3:04 | Can't put early in a forecast / then leave it out | CFO slams chart, walks out | ACT | |
| 38 | 3:07 | 2012, a Toronto team won an image contest | Lecture hall, screen shows a cat, crowd | EST+LIT | Plain picture of "image recognition" |
| 39 | 3:12 | by a mile, trained on two gaming cards | Car/dog with checkmarks, gaming card on podium wins a medal, "x2" | LIT+NUM | Win = medal |
| 40 | 3:15 | Every AI lab noticed | Jensen's office, phones ringing | ACT | |
| 41 | 3:19 | CUDA took a decade to pay off | Whiteboard line shoots up, "10 YEARS" | CHART+NUM | |
| 42 | 3:20 | 9 of every 10 AI chips are Nvidia's | Server hall, neon sign "9 OF EVERY 10" | NUM | Stat as neon sign |
| 43 | 3:26 | And that finance chief? He was right | "He was right." | CARD | Twist |
| 44 | 3:27 | Every year CUDA lost money; cutting it was sensible | CFO by fireplace, forecast with line crossed out | DOC+REACT | |
| 45 | 3:30 | Investors give the pipeline two years | Engineers ride a train of crates to a "2 YEARS" sign at end of track | META+NUM | Pipeline = train with an end |
| 46 | 3:36 | So who signs year three? | Boardroom, nameplate "YEAR 3", empty chair | DOC | Question as a nameplate |
| 47 | 3:38 | As of this week, the boss is the finance chief | Kress with calculator next to the jacket | ACT+META | Finance = calculator |
| 48 | 3:41 | (chapter) | "Built Around One Man" | CARD | Chapter + music gap |
| 49 | 3:43 | Back to that test | Police lineup of 5 men, numbers above | META | "Test" = identify the suspect |
| 50 | 3:45 | Name one exec who isn't Jensen | Spotlight moves across faces; all anonymous except Jensen | META | |
| 51 | 3:48 | You can't | "You can't." | CARD | Punchline |
| 52 | 3:49 | Jensen was the only face, inside and out | Wall of magazine covers, all Jensen; shopper browsing | LIT | "only face" = literal faces |
| 53 | 3:55 | Most companies are built like an office tower; Nvidia like a bicycle wheel; 60 people straight to him | Split: tower cross-section with floors / wheel with hub and "60" / | META+NUM | Two structures side by side, number on the wheel |
| 54 | 4:03 | No chief operating officer | Office door "CHIEF OPERATING OFFICER" covered in cobweb | DOC | Missing role = dusty door |
| 55 | 4:05 | Quote: no one-on-ones, it's impossible | Podcast studio "ON AIR", Jensen at mic, quote bar on top | DOC+ACT | Real quote = text bar + where he said it |
| 56 | 4:09 | He reviewed every employee's pay | Jensen on hub of glowing wheel, cash along spokes | META | Wheel reused |
| 57 | 4:12 | Who needs a decision? | POV from rim: 60 people around | META | |
| 58 | 4:13 | Yes. Yes. No. Yes. Next. | Jensen at hub, "YES" flashes left/right | ACT | Fast cuts match fast decisions |
| 59 | 4:17 | It made Nvidia fast | Wheel becomes a rocket unicycle | META | Speed made literal |
| 60 | 4:18 | Quote: my style made the growth possible | Rocket unicycle racing through a city, quote bar | META+DOC | |
| 61 | 4:23 | It also meant this | "It also meant this." | CARD | Turn |
| 62 | 4:25 | So who's number two? | Parking lot, signs "CEO" and "NO. 2" | DOC | Rank = parking spot |
| 63 | 4:27 | There isn't one | Close: "NO NUMBER TWO" sign | DOC | |
| 64 | 4:28 | No succession plan either | Sign adds "NO SUCCESSION PLAN" | DOC | |
| 65 | 4:29 | What was the hub holding? First, customers | Hub with ropes to trucks of chip crates | META | Wheel reused again |
| 66 | 4:33 | Who buys all these chips? Three buyers | Warehouse store aisle stacked with chip boxes, shopper | LIT | |
| 67 | 4:36 | 44 cents of every dollar | Big coin with a slice cut out, "44c" | NUM | Share = slice of a coin |
| 68 | 4:40 | Who did they deal with? Guess | Checkout "BEEP!", Jensen at the register | ACT (gag) | Answer shown, not said |
| 69 | 4:41 | One investor, Thomas Ferguson, said | Theater stage, podium nameplate "THOMAS FERGUSON / INVESTOR" | DOC | Source = name tag |
| 70 | 4:44 | Student of economic history... | Open history book: trains, factories, derricks | LIT | "history" drawn as a history book |
| 71 | 4:48 | ...such a key man holding up the industry | City arch, keystone is Jensen, quote bar | META | Key man = keystone, drawn literally |
| 72 | 4:51 | and that industry includes your money | text card | CARD | Turn to "you" |

### B. 20 shots from elsewhere

| Time | Spoken (paraphrase) | On screen | Type | Why it works |
|---|---|---|---|---|
| 0:06 | Almost went broke, he saved it | Calendar "DAYS LEFT 30" tearing, a hand stops it | NUM+ACT | Near-death = countdown; saving = hand |
| 0:31 | Betting markets gave it 18% | Bookie chalkboard "JENSEN OUT THIS YEAR? YES 18%" | NUM+DOC | Odds as a real betting board |
| 0:54 | $300 a share with him, $225 empty | Museum: jacket on stand with "$300" tag; split to empty jacket "$225"; chasm sign "ALMOST $2 TRILLION" | NUM+META | Gap = literal chasm between two tags |
| 1:05 | The finance chief is holding it | Kress holding the jacket, "CFO" desk | META | Power = holding the jacket |
| 8:05 | Intel's next manufacturing steps slipped | Man climbing a staircase of blue blocks that crumbles | META | "Steps" drawn as steps |
| 8:12 | Replaced him with an engineer, 2021 | Hard-hat engineer jumps onto broken stairs | ACT | |
| 8:14 | Too late | "Too late." | CARD | |
| 8:15 | Nvidia, which passed it, put $5B in | Tall green staircase with the Nvidia eye; cheque handed down | META+NUM | Callback to staircase |
| 8:21 | A burger chain runs on a spreadsheet | Burger conveyor, checklist screen | META | |
| 8:23 | A three-star kitchen can't | Chefs under red lamps, 3 stars sign | META | |
| 8:26 | Best dish because the chef tried something weird | Head chef (Jensen's face) tasting | META | Metaphor still uses the real person |
| 8:32 | the chef just walked out | text card | CARD | |
| 8:36 | First morning after, Google unveiled a chip | Google-style campus at sunrise | EST | Morning = sunrise |
| 8:38 | built for governments | Unveiling, sign "GOVERNMENTS" | DOC | |
| 8:42 | Every month without a boss, rivals' pitch gets easier | Trade-show booths, calendar flips DEC-FEB-MAR, buyers drift to rival | NUM+ACT | Time passing = calendar flip |
| 8:48 | Steadying the ship is the job | Kress at a ship's wheel, jacket hung on it | META | Idiom drawn literally |
| 8:50 | Look at what calm costs | text card | CARD | |
| 8:51 | Would you bet profits on something with no customers? No. | Boardroom "NOV 2026", Kress stamps the CUDA chart | ACT+DOC | Rejection = stamp |
| 9:03 | It is (the perfect answer) | CUDA box goes into a shredder | META | Consequence made physical |
| 11:13 | The president: only one man can take his place, Tim Cook | Phone showing a social post with avatar and text | DOC | Real post = in-world phone screen |

### Rules inferred

1. **Picture the noun or the verb of the line, literally, every time.** Triangles -> triangle box; curves -> curvy chip; flies to Japan -> map arc; "steps slipped" -> crumbling steps; "king" -> crown.
2. **Abstract ideas become a labeled physical object.** Debt = box marked OWED; investment = SHARES certificate; software = a crate marked CUDA; succession = parking spot "NO. 2"; missing COO = cobwebbed door; pipeline = train ending at a "2 YEARS" sign; market share = a coin with a slice cut out.
3. **A metaphor is allowed only if the narration says it, and then it's drawn literally** (key/lock, tower/wheel, burger chain/kitchen, ship's wheel, keystone). It returns to literal pictures as soon as the narration returns to facts. Strong metaphors are **reused** as a visual set (the wheel appears 6 times in Ch.2; the staircase twice; the jacket all video).
4. **One recurring symbol for the main person:** the leather jacket. When he's gone, the empty jacket stands in (in a vault, on a mannequin, on a hanger, under a spotlight). This lets the video show "absence" for 14 minutes.
5. **Faces:** a character face is on screen in roughly 3 of 4 shots, but the close-up reaction face is reserved for punchlines and questions (Sega boss "fire yourself?", the confused NVIDIA staffer in the museum).
6. **Real people as simple caricatures with one or two traits:** Jensen = grey hair, glasses, black leather jacket; the president = yellow hair; Cook = white hair, glasses; Kress = blond bob, calculator. Names come from in-world text: podium nameplates, door name plates ("MARK HURD"), desk signs ("CEO (INTERIM)", "CFO"), quote cards with avatar and name, social-media posts on a phone.
7. **Numbers are always props inside the world**, never a floating chart: calendar pages, price tags, betting chalkboard, neon signs, split-flap trading board ("$108"), statement papers ($48,210 401(k)), cheques, nameplates, scale with "-$15B". The only "charts" are whiteboards a character points at.
8. **Dates:** a small tag or a tear-off calendar in a corner (APR 1993, 2006, JUN 2018, NOV 2026) on the first shot of a new time; never a full-screen date card except as narrated words.
9. **Lists use split screens:** 2-3 panels slide in as each item is named (Sega rescue -> sales -> 2006; tower / wheel / city).
10. **Locations get one establishing shot with a sign** (SEGA, INTEL, HP, NVIDIA banner, Capitol), then the scene plays in that room.

---

## 4. Text on screen

### Black-screen cards (all of them)
Style: plain black, white handwritten-style font (marker/comic script), centred or left-of-centre. Narration cards **type on word by word in sync with the voice** (visible half-typed in frames: "And Jensen has a h..."), then hard cut out. Chapter titles appear whole, Title Case, slightly larger, ~2 s, with a music gap. No logo, no channel name.

| Time | Words (first words / paraphrase) | Dur | Job |
|---|---|---|---|
| 0:01 | "And Jensen has a huge [problem]" | 2.7 s | hook stake |
| 0:22 | "because he couldn't keep his..." | 1.8 s | punchline (scandal joke) |
| 0:31 | "Nobody thought he would actually go." | 2.0 s | turn into Nvidia's problem |
| 0:45 | "No" (no backup) | 1.6 s | blunt fact |
| 0:54 | "Wall Street has even put [a price on it]" | 2.1 s | setup for numbers |
| 1:26 | **The Bets Only He Would Sign** | 2.1 s | chapter title |
| 2:12 | "Sega said yes." | 1.5 s | turning point |
| 2:25 | "thirty days from going out of business" | 2.1 s | motto / sting |
| 2:54 | "and for years it earned [almost nothing]" | 2.6 s | cost beat |
| 3:26 | "He was right." | 0.8 s | twist |
| 3:41 | **Built Around One Man** | 2.1 s | chapter title |
| 3:48 | "You can't." | 0.9 s | punchline to viewer test |
| 4:23 | "It also meant this." | 1.5 s | turn |
| 4:51 | "And that industry includes [your money]" | 2.4 s | pivot to "you" |
| 5:11 | "And that company was riding on [one man]" | 2.6 s | thesis restated |
| 6:43 | **When the Accountant Takes the Wheel** | 2.1 s | chapter title |
| 7:01 | "so the finance chief reports [to herself]" | 2.5 s | ironic punchline |
| 7:24 | "We've seen this exact [move before]" | 2.1 s | bridge to precedent |
| 7:55 | "Intel tried [it too]" | 1.3 s | second precedent |
| 8:14 | "Too late." | 0.8 s | sting |
| 8:32 | "the chef just [walked out]" | 1.6 s | metaphor payoff |
| 8:50 | "Look at what calm [costs]" | 1.8 s | setup for scene |
| 9:04 | "It's also the answer that would [have killed CUDA]" | ~2.5 s | chapter sting |
| 9:07 | **Who Can Replace a Founder?** | ~2.4 s | chapter title (same black segment) |
| 9:46 | "Twenty eleven" | 1.9 s | date beat |
| 10:05 | "[Nvidia, this week,] is..." | 3.2 s | contrast setup |
| 10:40 | "The real list [does]..." | 2.2 s | turn |
| 11:34 | "Cook is a great [operator]" | 1.8 s | concession before the but |
| 11:49 | "Tuesday" | 2.1 s | final-act opener (music gap before it) |
| 11:59 | "That's the [trap]" | 1.2 s | twist |
| 12:28 | "The bulls have a re[al case]" | 1.8 s | fairness turn |
| 12:55 | "Apple's stock [went up]" | 1.4 s | evidence beat |
| 13:14 | "That's how Nvidia [fails]" | 1.8 s | verdict |
| 13:37 | "He already [had a job]" | 1.1 s | ending anecdote sting |
| 13:53 | "nobody knows who gets to make it." | 2.0 s | final line |

Pattern: a card every ~23 s; durations 0.8-3.2 s (avg ~1.9 s). Cards carry **the line that the picture can't improve**: a punchline, a twist, a verdict, a short date, or the sentence that turns the section. They are never used for long sentences.

### Text inside the world
- Signs and labels: "KEYS CUT", "GOING OUT OF BUSINESS", "SOLD OUT", "NO NUMBER TWO / NO SUCCESSION PLAN", "CHIEF OPERATING OFFICER", "GOVERNMENTS", "HEARINGS" box, "CHINA CHIP SALES" pie, "REPORT CARD: GOOD, NOBODY CARES".
- Price tags and stat props: $300 / $225, "ALMOST $2 TRILLION", "9 OF EVERY 10", "1,000,000 IN 4 MONTHS", "44c", "$5,000,000" cheque, "-$15B", "$347B -> $4.7T", "$108" split-flap.
- Date tags: yellow sticky labels or tear-off calendars in a corner.
- Name tags: podium plates (THOMAS FERGUSON INVESTOR), door plates (MARK HURD), desk plates (CEO / CFO / CEO (INTERIM)), lower-left name card (J. BUCKLEY FUND MANAGER).
- Quotes: a white text bar across the top of the frame while the speaker is shown (podcast "ON AIR", investor), or a phone showing a social post with avatar.
- Captions: none burned in (consistent with our .srt rule).

---

## 5. Editing rhythm

| Section | Shots | Median shot | Mean shot |
|---|---|---|---|
| Hook 0:00-1:26 | ~53 | **1.2 s** | 1.7 s |
| Ch.1 bets | ~47 | 2.6 s | 2.8 s |
| Ch.2 one man + "you" | ~37 | 2.2 s | 3.0 s |
| Sponsor | ~10 | 5.2 s | 7.2 s |
| Ch.3 accountant | ~54 | 2.3 s | 2.7 s |
| Ch.4 founder | ~48 | 2.9 s | 3.4 s |
| Final act / ending | ~33 | **3.2 s** | 3.9 s |

(Counts from the 0.2 threshold; the 0.1 threshold gives ~10-15% more shots.)

- **Fastest in the hook** (bursts of 0.2-0.5 s cuts at 0:07-0:09 as the calendar flips, and around the zipper gag), slowest at the ending, where shots hold 4-10 s on the reflective verdict. Tension inside a section = quicker cuts on dialogue exchanges ("Yes. Yes. No. Yes. Next." = one cut per word).
- **Transitions:** mostly hard cuts; hard cut to and from black cards; sliding split-screen panels for lists; occasional zoom-through (into a phone, a telescope circle "2027", a book). No crossfades seen.
- **Camera moves:** slow push-ins on key props (jacket, title), lateral pans across rooms (boardroom, Sega office), occasional character "walk-in" from frame edge. Many scenes are held wides with only the character animating.
- Scenes typically run 2-5 shots in one location before moving; the wheel/jacket/staircase sets are re-entered later rather than new ones built.

---

## 6. Sound

- **Music:** a continuous bed under all narration (no true silence anywhere at -40 dB). Loudness is very steady: every 30-s window averages -14 to -15.5 LUFS; LRA 2.3 LU.
- **Music stops at chapter breaks:** near-silent gaps / dips at 1:24 (title), 3:41, 5:19 (into sponsor), 6:43, 9:07, 11:48 and 13:56. The spectrogram shows clean vertical gaps exactly there: music cuts out under the chapter card, then a new cue starts. *(guess: each chapter has its own cue; genre sounds like light lo-fi/quirky underscore, not verified by ear.)*
- **Sound effects:** the spectrogram has dense short broadband streaks matching cuts and visual hits (whooshes on split panels, pops on tags, a "BEEP" at the checkout gag, typing on cards). *(guess: one SFX per visual hit, mixed under the voice.)*
- **Pauses:** the narration itself has almost no dead air; the black cards do the pausing (the voice speaks the card line, then a short beat).

---

## 7. The 10 most reusable techniques (as rules)

1. **Pivot from gossip to the business question inside 30 seconds.** Example: scandal in one joke, then "That's Jensen's problem. Here's Nvidia's." Rule: the hook names the event, then states the real question and a deadline (Tuesday's earnings).
2. **Say what the company does in one literal sentence before any comparison.** Example: "turned a video-game chip maker into the most valuable company on earth." Rule: no metaphor until the plain fact is on record.
3. **Only use a comparison whose structure IS the point, in one sentence, as a contrast pair, and draw it literally.** Examples: office tower vs bicycle wheel; burger chain vs three-star kitchen; key for a changed lock. Rule: if it needs a second sentence of explanation, cut it (this is why "shovels in a gold rush" and "a gym" failed).
4. **Explain a business problem as a two-line dialogue.** Example: "Everything's triangles." / "Our chip does curves." Rule: let two characters state the conflict in under 10 words.
5. **Give the main person one prop that can stand in for them, then use the empty prop for absence.** Example: the leather jacket, empty on a hanger with "-$2 TRILLION". Rule: pick the prop in the hook and keep it to the last shot.
6. **Make every number an object in the world, scaled to a person.** Examples: $300 vs $225 price tags; 44 cents of every dollar on a cut coin; $600-700 of a $10,000 fund; "more than a billion a day". Rule: per share, per dollar, per person, or per day; never a bare market cap.
7. **Picture the literal noun or verb of each line; turn abstractions into labeled boxes, signs and doors.** Examples: "OWED" box, "SHARES" certificate, "NO. 2" parking spot, cobwebbed COO door. Rule: every shot must be readable with the sound off.
8. **Use a black card about every 20-25 s for the line that the picture can't improve,** typed word by word in sync with the voice, 1-3 s, then hard cut. Examples: "Sega said yes.", "He was right.", "Too late." Rule: cards carry twists, stings and verdicts, never long sentences.
9. **Plant every major beat in the hook and pay it off later,** including a closing number callback. Examples: 18% -> 100% chalkboard; "$2 trillion gap" returns in the last minute; CUDA "would have been killed" by the safe answer. Rule: keep a plant/payoff list in the script.
10. **Chapter = date or callback opener + a music cut + a sting closer.** Examples: "April 1993." opens Ch.1; "Back to that test" opens Ch.2; each chapter title sits on black with the music gap. Rule: tell the backstory strictly in date order as a chain of bets (choice -> cost -> payoff), and end each chapter on a one-line turn.

Also worth copying: name sources with role in one clause ("Fund manager X says..."), keep sentences around 6 words with frequent one-word fragments, and save "you" for one personal-stakes block.
