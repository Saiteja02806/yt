# Reference study: "How a Chinese Spy Got Inside Nvidia" (19:48, 1080p)

Source file: `Downloads/vidssave.com How a Chinese Spy Got Inside Nvidia 1080P.mp4`
Method: whisper transcript (kept in scratch only), scene-cut detection (ffmpeg scene > 0.25, merged cuts < 0.4 s apart), black-frame detection, 14 full-length contact sheets (one frame every 2.5 s, whole video), midpoint frames for every shot from 0:00 to 5:00, a 2 fps strip for 3:00 to 3:36, and loudness, pitch and silence checks.
Lines in the tables are paraphrased. Direct quotes are short fragments only.

## Key numbers

| Measure | Value |
|---|---|
| Runtime | 19:48 (1188 s) |
| Spoken words | about 3,200 (whisper missed about 10 short windows; I filled them by re-transcribing) |
| Pace | **about 160-165 wpm** overall, counting the character dialogue |
| Sentence length | median **6 words**, mean 8.4; **42 %** of sentences are 5 words or fewer |
| Questions in the audio | about 49, most of them in character dialogue. The narrator asks about 6 to the viewer. |
| Hard cuts detected | **about 363 (364 shots)**. Median shot **2.5 s**, mean 3.3 s. |
| Visual beats | More than the cuts. Split-screen slide-ins, iris wipes, torn-paper wipes and props that change inside a shot are not counted as cuts. |
| Text cards on a black screen | **52**: 8 chapter titles and 44 sentence cards, about one every 23 s. There is also 1 quote overlaid on a dark scene. |
| Loudness | **-17.4 LUFS integrated**. Very flat: every 10 s window sits between -16 and -19 dBFS RMS. |
| Silence | **none** over 0.4 s below -45 dB, apart from 0.5-0.9 s drops at chapter titles |
| Voices | **Several.** The narrator is a male voice at about 140 Hz. The skit lines come from other voices at about 160-240 Hz (female and child pitches). See section 6. |

---

## 1. Script structure

### Hook (0:00-0:42), beat by beat (paraphrased)

| Time | Line (paraphrased) | Job |
|---|---|---|
| 0:00 | In Singapore, the boss of the world's most valuable company is having dinner with a Chinese spy. | The whole premise in one sentence. The last words land on a **black text card** ("having dinner with a Chinese spy."). |
| 0:06 | He is Jensen Huang, who runs Nvidia. | Who. A name tag appears. |
| 0:08 | She is Alice Huang. "No relation." | Who, plus a small joke that heads off the viewer's obvious question. |
| 0:10 | She runs one of his biggest customers. | The link between them. |
| 0:13 | "But here's the strange part." | A turn signal. |
| 0:14 | American agents nearby are taking photos. They know who she is. | Dramatic irony: a third party is watching. |
| 0:20 | Jensen has no idea. | Black card. This is the emotional hook: the viewer knows more than the hero. |
| 0:22 | Toasts: "to our customers… to friends". | A short skit in the scene. "Friends" pays off at the end. |
| 0:25 | Under the table her company is buying billions of his chips, the kind China isn't allowed to have. | The stakes, with a black card on the second half. |
| 0:32 | This is the story of how China got a spy into that seat, and who was watching. | **The explicit promise.** Two questions: how, and who watched. |
| 0:37 | It starts with a phone call from Washington. | A forward hook. |
| 0:42 | Title card: "The Man With the Key". | Chapter 1 starts. |

The hook makes three promises: how the spy got in, who was watching, and an unexplained phone call. It never mentions the outcome (the affair, the leak, the stock). The video opens **in a scene**, not with a headline.

### Chapters (titles on black, white handwritten font)

| # | Start | Title | Length | Content | How it ends |
|---|---|---|---|---|---|
| 0 | 0:00 | (cold open) | 0:42 | Dinner, the spy, the watchers | "It starts with a phone call…" |
| 1 | 0:42 | The Man With the Key | 3:50 | **Backstory**: Taiwan, reform school, Denny's, Nvidia nearly dying, the GPU explained, the AI boom, $5T | Card: "That made him the one man China needed most." |
| 2 | 4:32 | The Locked Door | 1:30 | Oct 2022 export ban, 95 % to zero, the MSS, the recruitment skit | Card: "And that man likes everybody." |
| 3 | 6:02 | The Cover | 1:15 | Seven Road becomes Megaspeed, the cover story, the renting trick, $33M | Card: "So she went and found him." |
| 4 | 7:17 | The Approach | 3:04 | Whiskey in Taipei, photos, the loan, $2B of chips, 90x growth, the empty data center, the unmasking | Card: "What almost nobody knew… American spies were already listening." |
| 5 | 10:21 | The Pipeline | 1:29 | Aivres/Inspur, $4.8B, the cousin who buys beer, lobsters | The seat mattered more than the chips. |
| 6 | 11:50 | What She Was After | 3:50 | Washington flip-flopping, Jensen's lobbying, approved buyers that were shells, Megaspeed goes quiet, Senate and Commerce steps | Card: "the Commerce case moved to the Justice Department" |
| 7 | 15:40 | The Memo | 0:50 | Surveillance video, the Rubio memo, Trump's trip, Jensen left off the plane | Card: "Jensen had been left off the list for that plane." |
| 8 | 16:30 | The Empty Chair | 3:18 | The NYT story breaks, reactions, the leak, "Why did nobody tell Jensen?", the affair letter, the wallet angle, dates ahead, the empty chair | Question to the viewer, then Jensen's own sign-off |

Pattern: **every chapter ends on a short punchline sentence typed onto a black card**, followed straight away by the next title. The punchline is either a reframe ("the one man China needed most") or a forward hook ("So she went and found him").

### Backstory
- It starts at 0:47 with a contrast line: he did not start at the top, he started in a bathroom in Kentucky (black card). The backstory is introduced as **the answer to "why does this man matter"**, not as a biography.
- It runs **about 3:45 (0:47-4:32), about 19 % of the video**. It is told in strict date order: age 9, school, age 15 at Denny's, 1993, 1997, ChatGPT, 2023, then "two years later".
- Every backstory beat is chosen to **pay off later**: the bathrooms (callback at 4:14, "the kid who scrubbed the toilets now holds the key"), Denny's "dishes first" (at 2:00, called back at 4:03), the Denny's booth (it becomes "the booth that launched a $1 trillion company"). The fact that he likes everybody is set up by the gift to his old school and the waiter-at-the-party scene. Alice's method later exploits that trait.

### Callbacks and motifs
- **The key**: chapter 1 title. The MSS "doesn't crack the safe, it befriends the man with the key". "The key belonged to one man."
- **"We make friends"**: the recruitment skit (5:56), the Pipeline end, and the final line before the last question (19:29). The opening toast "to friends" also seeds it.
- **"He has no idea"**: 0:20 card, then 17:48 card.
- **The photos**: "Nobody looks at those photos twice. Later, someone will." (8:04). The payoff comes at 10:15, when the spies trace the contact back to the Taipei whiskey bar.
- **"On paper"**: repeated three times (the empty data center, the shell buyer, Megaspeed).
- **"Washington listens"**: appears roughly every 2-3 minutes.
- **The dinner and the chair**: the opening scene is replayed at 19:22 with a rewind effect, then the chair is empty.

### Ending (18:24-19:48)
1. **Relevance turn**: "And here's where his story reaches your wallet." Nvidia is about 8 of every $100 in an S&P 500 fund, so a retirement account probably owns it, and DeepSeek day cost about $1,700 per American.
2. **What happens next**: dated events (earnings Nov 17, briefing the next day, a Washington stage two weeks later).
3. **The open thread**: Alice is gone, her name is removed from the filings, "Nobody has said where she is." (card)
4. **Return to the cold open**: the dinner again, the chair next to Jensen is empty (card).
5. **A question to the viewer** (card): who is pulling up a chair next to America's AI builders tonight?
6. Close on Jensen's own words from his letter (patriotic sign-off) over US map lights.

### How this differs from a plain news summary (and from our Episode 1)
- A news piece would lead with the allegation or the outcome. This one **opens inside the dinner, with dramatic irony** (agents watching, the hero unaware), and saves the outcome (NYT story, memo leak, affair letter) for the last 4 minutes.
- **The investigative spine is a question, not an event**: "Why did nobody tell Jensen?" (17:20). The defensive-briefing explainer and the 2015 example then make that silence feel deliberate.
- The protagonist is Jensen as a **sympathetic, unknowing target** (dishwasher to king, "likes everybody"). Alice is a quiet, faceless operator in sunglasses. The spies are a third party. That is three points of view, not a two-sided scandal.
- **About a fifth of the runtime is backstory** that makes the target matter before the plot starts. A news summary would give it one line.
- Mechanisms (renting compute, unmasking, the shell buyers) get **skits and analogies**, so the viewer understands *how* the spy plot worked, not only *that* it was alleged.
- **Fact difference to check against our Episode 1:** in this video **Jensen stays CEO** ("Jensen is still CEO", about 18:22). The board set up an independent committee, and the closing letter is an apology for infidelity, not a resignation. Our Episode 1 premise has him resigning. Verify which version the sources support before reusing anything.

---

## 2. Sentence craft

- **Pace**: about 160-165 wpm, delivered calmly, with no shouting. The short sentences make it feel fast.
- **Length**: median 6 words. Typical rhythm: one medium sentence of 12-18 words carrying the fact, then a 2-5 word fragment carrying the meaning. Fragment examples: "No relation.", "It nearly died.", "It sold.", "Him.", "Fifty billion.", "Nobody told the man at the table."
- **Fragments as stand-alone beats**: a number repeated on its own ("$50 billion.") right after the sentence that contains it, so it sinks in.
- **Viewer address**: "you need to know who picked it up", "Picture the FBI and the CIA…", "Imagine a country that isn't allowed to buy cars", "Now look at it from Beijing", "Which one would you rather have a seat next to?", "your wallet", "If you have a retirement account". About 28 uses of *you/your*, about half from the narrator.
- **Turn phrases**: "But here's the strange part." / "And here's the trick that later made it a giant." / "But here's the part that still has no answer." / "That was the whole trick." / "Hold that thought." / "Now look at it from Beijing." The "here's…" construction appears about 7 times. "Then…" and "And…" open many sentences (12 and 23 times).
- **Humor**: dry and situational, almost always inside the skits. Examples: the waitress offering pancakes, the "30 days!… 29!" countdown, "Very advanced boxes!", "I'm going to need a bigger whiteboard", "Wait, I own Nvidia? / Everybody." It never mocks victims, and the jokes stop at the affair and the questions about her disappearance.
- **Jargon = one plain line or one analogy, then move on**:
  - GPU: one brilliant chef cooking a whole wedding dinner plate by plate, versus 10,000 line cooks each flipping one pancake at once. AI needs "millions of tiny sums, all at once."
  - MSS: "Picture the FBI and the CIA in one building." Then "It doesn't crack the safe. It befriends the man with the key."
  - Renting chips: a country that can't buy cars, so you park cars over the border and rent out the keys by the hour.
  - The Malaysian sister firm: the older cousin who buys beer for kids, but lets you drink it at his place.
  - Unmasking: a two-sentence rule (reports hide the American's name), then a skit asking for the name.
  - Defensive briefing: "It's called a defensive briefing", then a real 2015 example in two skit lines.
- **Big numbers made relatable**, almost always with "about" and a person-sized comparison:
  - $600 founding money: "about the price of a used couch"
  - $30,000 per chip: "A new car." 60,000 chips: "a parking lot of 60,000 new cars"
  - $33M to $3B: "about 90 times bigger", then a lemonade stand going from $33 to $3,000, "its parents would have questions"
  - $4.5B lost: "about $13 from every person in America, gone, in one phone call"
  - $50B market: "about $150 for every American left on the table" (the table is shown literally)
  - $589B DeepSeek loss: "about $1,700 for every person in America"
  - The $160M smuggling bust: "about 3 % of Megaspeed's haul" (scale by comparison)
  - Every founding dollar became about $8 billion. Index fund: "about 8 of every hundred".
- **Attribution and hedging patterns** (the exact moves):
  - Name the source in the clause: "By Jensen's own account…", "As his spokesman later put it…", "According to The New York Times…", "The New York Times found…", "Trade records later counted at least…", "Jensen told Bloomberg…", "Their letter warned of…", "Beijing answered too…"
  - Say what is **unknown**: "Nobody outside Beijing has said when Alice Huang was recruited", "Nobody has said where she is."
  - Present the spy claim as **what a document says**: "an American memo later wrote down her job", "the memo says the friendship became more than a friendship."
  - Give the **other side right after the charge**: Nvidia says customers get no national-security information, Nvidia says Megaspeed had no China shareholders, Beijing calls it a smear, the board committee so far sees no reason to believe secrets were compromised.
  - Use "at least" and "about" for every number.
  - The intelligence view appears as a skit line ("Our read? No.") rather than as narrator fact.
- **Characters' words**: real public quotes are read in the narrator's sentence ("He put it bluntly: …") and shown on screen as a statement card or phone post. Private or imagined exchanges are **short skits** of 2-6 lines, each 1-6 words long. They dramatize a documented fact and are never presented as transcripts. The real letter at the end is quoted at length; it is the one long quote.

---

## 3. Line-to-picture matching

### Stretch A: 88 consecutive shots, 0:00-5:00 (paraphrased lines)

Types: **ACT** = a character performs the verb; **FACE** = reaction close-up; **TXT** = text card on black; **DOC** = document, file, whiteboard or screen; **MAP**; **NUM** = number graphic or counter; **LOC** = establishing shot; **META** = metaphor prop or analogy scene; **POV** = surveillance or camera framing.

| # | Time | Spoken (paraphrase) | On screen | Type | Why it works |
|---|---|---|---|---|---|
| 1 | 0:00 | In Singapore, the boss of the top company is dining with… | Whip-pan blur into the dinner. SINGAPORE tag at bottom left, a glowing green chip under the table. | LOC/ACT | Motion starts on frame 1. The place is labeled in-world. |
| 2 | 0:04 | …a Chinese spy. | Black card typing the same words | TXT | The scariest words get the whole screen. |
| 3 | 0:06 | He's Jensen Huang, runs Nvidia | Close-up of a laughing Jensen, lower-third JENSEN HUANG / NVIDIA | FACE | A name tag on the first appearance. |
| 4 | 0:10 | She runs a big customer; waiter | Two-shot at the table, NVIDIA boxes stacked at the side | ACT | "Customer" is shown with product boxes. |
| 5 | 0:13 | But here's the strange part | Hotel facade at night, rain | LOC | A tonal reset before the reveal. |
| 6 | 0:17 | Agents nearby taking pictures | Two agents with a long lens, Polaroids of the pair flying out | ACT | The literal verb ("taking pictures"). |
| 7 | 0:18 | They know exactly who she is | Corkboard: SINGAPORE note, ALICE HUANG file, MSS tag, red string | DOC | "Know who she is" equals a dossier. |
| 8 | 0:20 | Jensen has no idea. | Black card | TXT | The irony beat isolated. |
| 9 | 0:22 | "To our customers" | Wide two-shot raising glasses | ACT | Dialogue acted out. |
| 10 | 0:24 | "To friends" | Tighter, Jensen laughing, Alice smiling | FACE | The key word "friends" gets a warm close-up. |
| 11 | 0:26 | Under the table, buying billions of his chips | Under-table view, a hand passing a green chip, "$ BILLIONS" | META/NUM | "Under the table" made literal. |
| 12 | 0:29-0:32 | the kind China isn't allowed to have | Black card, then a top-down table with a CHINA stamp and her place circled | TXT/DOC | The rule, then who it targets. |
| 13 | 0:35 | how China got a spy into that seat, who was watching | Camera viewfinder (REC, crosshair) framing the window | POV | "Who was watching" is shown as a lens. |
| 14 | 0:37 | A phone call from Washington | Desk at night, Capitol in the window, rotary phone, TOP SECRET folder | LOC/DOC | Washington plus "phone call" in one frame. |
| 15 | 0:41 | (transition) | FILE 0417 photo of the two on the desk | DOC | Seeds the file number used later. |
| 16 | 0:42 | The Man With the Key | Title card | TXT | Chapter. |
| 17 | 0:44 | To see why the call mattered… | Santa Clara office tower at night, tag | LOC | Place tag. |
| 18 | 0:46 | …who picked it up | Desk phone ringing | ACT | Literal. |
| 19 | 0:47 | The man in the leather jacket didn't start at the top | Jensen from behind on a balcony overlooking the city | ACT | "Top" is shown as height. |
| 20 | 0:50 | He started in a bathroom in Kentucky. | Black card | TXT | Contrast punchline. |
| 21 | 0:53 | His story begins in Taiwan; at nine… | Map of Taiwan, child with a suitcase, AGE 9 tag | MAP | Place and age on one picture. |
| 22 | 1:00 | Parents sold almost everything | Living room, TV labelled BREAKING NEWS, items sold | ACT | Possessions leave. |
| 23 | 1:04 | Oneida Baptist Institute, Kentucky | Porch, school poster, two boys on suitcases | LOC/DOC | Name on an in-world poster. |
| 24 | 1:08 | Very strict | Adult points at a rules sheet with a scowling photo | ACT/DOC | "Strict" equals a pointing finger and rules. |
| 25 | 1:09 | "Strict?" | Boy holding the brochure | FACE | Skit beat. |
| 26 | 1:11 | Not fancy… | Magnifier over the brochure: "FOR TROUBLED BOYS" | DOC | Reveal by zooming into fine print. |
| 27 | 1:13 | It was a reform school for troubled kids | Black card | TXT | Twist line. |
| 28 | 1:15 | Signed up by mistake | Relative at a desk with an enrolment form | ACT | Literal. |
| 29 | 1:17 | Brother sent to tobacco fields | Field and barn, KENTUCKY tag, child carrying a crate | LOC/ACT | Literal. |
| 30 | 1:20 | Jensen got the bathrooms, 100 boys | Long toilet row, mop, "100 BOYS" sign | ACT/NUM | The number becomes a sign. |
| 31 | 1:25 | (Jensen's later quote on air) | Older Jensen in a studio, ON AIR, YEARS LATER tag | ACT | A time jump labeled. |
| 32 | 1:28 | Roommate was 17, tattoos, scars | Dorm, big bandaged roommate, tiny Jensen | ACT | Size contrast. |
| 33 | 1:34 | Toughest kid, couldn't read | Hallway, NO RUNNING / LIGHTS OUT sign | LOC | In-world text adds texture. |
| 34-36 | 1:37-1:41 | "What's this say?" / "I teach you" / bench press / "Deal" | Dorm skit: book, then bench press | ACT | A four-line skit, one picture per line. |
| 37 | 1:42 | (bench press) | Top-down bench press, "POW!" | ACT | Payoff gag. |
| 38 | 1:43 | Decades later, $2M for a building | Ceremony with a big cheque, "$2,000,000" | NUM/ACT | The number appears on a prop. |
| 39 | 1:49 | The boy who cleaned its bathrooms put his name on the door | Black card | TXT | Callback punchline. |
| 40 | 1:52 | At 15, graveyard shift at Denny's | Night diner, 1978 calendar | LOC | The year is on a calendar. |
| 41 | 1:55 | Dishes first… busboy | Sink, BUSBOY tag | ACT | A tag changes with each promotion. |
| 42-43 | 2:01-2:03 | waiter… and then more dishes | Waiter tag, then a tower of plates | ACT | Gag: the plate stack. |
| 44 | 2:04 | In 1993 he went back to Denny's | Diner again, 1993 calendar and sign | LOC | Same set, new year: shows time passing. |
| 45 | 2:08 | …to start a company | Black card | TXT | Twist. |
| 46 | 2:09 | Corner booth, East San Jose, two friends | Booth exterior, street signs BERRYESSA RD, name tags for the founders | LOC | Real place details. |
| 47 | 2:16 | Sketched a 3D chip | Top-down napkin sketch of a 3D cube, coffee cups | ACT | Literal. |
| 48 | 2:18 | Quieter than home, cheap coffee | "BOTTOMLESS COFFEE 49¢" sign, thought bubble | DOC | The reason shown as a sign. |
| 49-52 | 2:22-2:27 | Waitress skit (pancakes, more coffees) | Waitress with notepad and pancake menu | ACT | Comic beat. |
| 53 | 2:28 | $200 each, $600, used couch | Bills dropping in, "$600", then the couch with a $600 tag | NUM/META | Number, then analogy, each pictured. |
| 54 | 2:37 | It nearly died | Dark office, calendar JUL 1997 crossed off | LOC | Mood carries "nearly died". |
| 55 | 2:42 | One month of payroll left | Black card | TXT | Stakes. |
| 56-57 | 2:45-2:47 | Motto: 30 days from going out of business | Banner "OUR COMPANY IS 30 DAYS FROM GOING OUT OF BUSINESS" | DOC | The motto as an office banner. |
| 58-60 | 2:52-2:56 | "How long?" "30 days!" … "29!" | Tear-off "DAYS LEFT 30", then 29 | NUM/ACT | A countdown prop for the joke. |
| 61 | 2:58 | It sold, about a million in four months | Conveyor of boxes, counter ticking to 1,000,000 | NUM | The counter runs during the line. |
| 62 | 3:00 | The trick that made it a giant | Stage, curtains, magician-Jensen reveals a chip | META | "Trick" equals a magic act. |
| 63 | 3:05-3:15 | One chef vs 10,000 line cooks | Split screen: one chef / chip ×1, then ×4,441, ×9,999, then rows of cooks | META/NUM | The analogy and the real object side by side, with live counters. |
| 64 | 3:15 | For games that meant explosions | Kid at an arcade TV, explosion | ACT | Literal. |
| 65 | 3:18 | Researchers noticed AI needs that | Two scientists peeking in | FACE | Discovery. |
| 66 | 3:25 | ChatGPT trained on tens of thousands of chips | Iris wipe through the TV into a server hall, counter ticking to 9,948 | NUM/LOC | The transition moves from scale to scale. |
| 67 | 3:32 | every AI company on Earth in the same line | Black card, then a queue outside an NVIDIA storefront | TXT/META | The "line" is literal. |
| 68 | 3:37 | "One of everything" "Take a number" "40,000?" | Deli counter, ticket "40,000" | ACT/NUM | A deli queue joke. |
| 69 | 3:42 | By 2025, 86 of every $100 on AI chips | Green till, "86 OF EVERY $100" grid | NUM | The share drawn as a grid. |
| 70 | 3:48 | 2023: Denny's plaque on the booth | Plaque "THE BOOTH THAT LAUNCHED A $1 TRILLION COMPANY" | DOC | The real text shown. |
| 71 | 3:56 | At the party he balanced 10 plates | Crowded diner, Jensen in an apron, "10 PLATES" | ACT/NUM | Literal. |
| 72 | 4:02 | "Still remember how?" "Dishes first." | Old cook and Jensen at the sink | ACT | Callback skit. |
| 73 | 4:04 | Two years later, first to $5T | Black card | TXT | A milestone as a card. |
| 74-75 | 4:09 | Every $1 became about $8B | The booth with a dollar, "$2 → $324M → … FROM EVERY $1" counter growing | NUM | A counter grows on the booth. |
| 76 | 4:14 | The kid who scrubbed toilets… | Torn-paper wipe: a money tower tears open to the boy mopping | META | A callback transition. |
| 77 | 4:17 | …now holds the key to AI | Black card, then a golden key glowing | TXT/META | The motif object. |
| 78-79 | 4:22-4:27 | Washington listens; China needs him | Capitol podium, then an official pinning Jensen's photo on a wall | ACT | "Needs this man" equals a photo on a target wall. |
| 80 | 4:28 | One man China needed most | Black card | TXT | Chapter punchline. |
| 81 | 4:32 | (The Locked Door) / Oct 2022 | Title, then a calendar flipping to OCT 2022 | TXT/DOC | The date as a calendar. |
| 82 | 4:35 | Washington calls Nvidia | US map, line from Santa Clara to Washington | MAP | A call as a route. |
| 83 | 4:37 | Best chips can't be sold to China | Split screen: official with a red phone / Nvidia exec with a whiteboard "BEST CHIPS: BLOCKED" | DOC/ACT | Both ends of the call. |
| 84 | 4:42 | China chips too… $17B/yr, 13 % of everything | Whiteboard written live as he speaks | DOC/NUM | Text appears word-synced. |
| 85 | 4:49 | (call ends) | Lightning split, "WAS" crossed in | DOC | Shock beat. |
| 86-87 | 4:52-4:55 | How many chips do we need? Tens of thousands | Chinese officials in a dark archive, clipboard "CHIPS 10,000 / EACH $30,000 / CAN BUY:" | ACT/DOC | The skit fills in a form. |
| 88 | 4:57 | One costs about $30,000, a new car | Scale: one chip against a car | META/NUM | The analogy shown as a balance. |

### Stretch B: 22 shots from later in the video

| Time | Spoken (paraphrase) | On screen | Type |
|---|---|---|---|
| 5:07 | Share went from 95 % to zero | Two plates: a pie slice "95 %", then an empty plate | META/NUM |
| 5:28 | The MSS: FBI plus CIA in one building | Two buildings at night merging, labelled MINISTRY OF STATE SECURITY / FBI | META/LOC |
| 5:30 | Doesn't crack the safe | Figure at a vault dial | META |
| 5:35 | Recruited… the memo wrote down her job | File cabinet "FILE NO. K-417 ALICE HUANG RECRUITED" | DOC |
| 6:07 | Split off its business, moved it to Singapore | Map: a box labelled ROAD cut with scissors from China and slid to Singapore | MAP/META |
| 6:25 | Address? Singapore. Business? Cloud. | Clipboard "COVER STORY" ticked off line by line | DOC |
| 6:37 | Not one chip goes to China | Map, Malaysia and Indonesia pins, NOT ONE stamp | MAP |
| 6:45 | Can't buy cars, so rent the keys by the hour | Split: NO ENTRY cars, a fence, a key board "KEYS: BY THE HOUR" | META |
| 6:55 | Rented time over the internet | A green beam from the data center crossing the border | META |
| 7:32 | Spokesman: meetings with customers are the job | Podium with a photo wall, lower-third JOHN RIZZO / NVIDIA SPOKESMAN | ACT/DOC |
| 8:35-8:42 | Nearly $2B… ÷ $30,000 = 60,000 chips… a parking lot | Container "$2 BILLION", whiteboard sum, aerial car lot "60,000" | NUM/META |
| 9:03 | Lemonade stand from $33 to $3,000 | A lemonade stand next to a $3,000 tower, parents staring | META/NUM |
| 9:20 | Data center, "very advanced boxes" | An inspector's flashlight on stacked NVIDIA boxes, a grinning worker | ACT |
| 10:00-10:12 | Report hides the US name, "request the name" | SIGNALS REPORT screen "US PERSON", then the redaction reveals JENSEN HUANG | DOC |
| 10:30 | Server giant partly owned by the Chinese state | A giant red robot INSPUR, "PARTY STATE-OWNED" | META |
| 10:37 | On the blacklist / not on here | A bouncer with a clipboard BLACKLIST: HUAWEI, INSPUR, SMIC… The small AIVRES robot walks in | META/DOC |
| 11:13 | Smugglers hid chips with lobsters | A crate of lobsters with chips | ACT |
| 11:22-11:25 | $160M bust vs. Megaspeed's haul | A small pile "$160M", then a pyramid of boxes | NUM/META |
| 11:30 | Cost: dinners, whiskey. Return: $4.8B | A ledger with two columns written live | DOC/NUM |
| 12:07-12:20 | Blocked, then 15 %, then 25 %; "bigger whiteboard" | The whiteboard grows messier until it spills onto the walls | DOC/META |
| 13:15 | $150 for every American left on the table | A long banquet table with "$150 EACH" plates | META/NUM |
| 17:50 | Friendship became more than a friendship | Two silhouettes in a lit restaurant window, LE JARDIN sign | META (discreet) |
| 18:02 | Letter to staff: apology | A laptop email "To: ALL STAFF", a SEND button | DOC |
| 19:17 | Name taken off company papers | A filing with ALICE H… being blacked out | DOC |
| 19:22-19:32 | Back to the dinner; the chair is empty | A rewind effect, then Jensen alone, "~2 YEARS" tag | ACT/META |

### Rules inferred for line-to-picture
1. **One spoken clause, one picture.** A new picture arrives roughly every 2-3 s, timed to the clause, not the sentence. Long sentences are split across 2-4 shots.
2. **Literal first.** If the line has a concrete verb or noun (taking pictures, phone call, bathrooms, dishes, plaque, lobsters), show exactly that thing being done. Metaphor is used only when the line itself is a metaphor or an abstraction.
3. **Make spoken idioms literal**: "under the table" is a chip passed under the table, "left on the table" is money on a banquet table, "in the same line" is a physical queue, "the key" is a golden key, "trick" is a magic act. This is the channel's signature joke engine.
4. **Every analogy gets its own scene in the same art style**: chef vs cooks, cars and keys, cousin with beer, lemonade stand, used couch. When possible it is split-screened against the real object (chef | chip) so the mapping is explicit.
5. **Abstract institutions become buildings or props**: the MSS is a merged building, a vault and a file cabinet; Washington is the Capitol through a window plus a red phone; the law and rules are a whiteboard that keeps being rewritten; spying is a long lens, a REC viewfinder, headphones with waveforms and a red-string corkboard; money is green bills, counters and price tags.
6. **Numbers always appear on screen** as part of the world: a sign ("100 BOYS"), a cheque ($2,000,000), a ticket (40,000), a tear-off calendar (30→29), a ticking counter (998,867→1,000,000), a whiteboard sum ($2B ÷ $30,000 ≈ 60,000), a bar chart (×90), a red loss figure (-$589B), "$13 EACH" or "$150 EACH" tags. Comparisons are shown as two sizes side by side.
7. **Dates and places are stamped in-world**: a calendar page (OCT 2022, JUL 1997), a small top-left tag ("JUNE 2024 · TAIPEI", "LATE 2024 · MALAYSIA", "KENTUCKY", "SANTA CLARA, CALIF."), or a sign in the scene (1978/1993 calendars at Denny's).
8. **Faces**: the main character is on screen in roughly 40-50 % of shots in the story sections. Close-up reaction faces are saved for emotional words ("friends", "no idea", surprise in skits).
9. **Real people**: simple round-head caricatures with one or two fixed traits (Jensen has swept gray hair, round glasses and a black leather jacket; Alice has a black bob, sunglasses and a red top; officials are generic suits). Each gets a **lower-third name tag on first appearance** (JENSEN HUANG / NVIDIA; JOHN RIZZO / NVIDIA SPOKESMAN; SEN. TOM COTTON; SECRETARY OF STATE / MARCO RUBIO; the cofounders' names). Presidents are kept small or seen from behind (guess: to avoid likeness issues).
10. **Sensitive material is shown discreetly**: the affair is two silhouettes in a window, then the real letter on a laptop. There is no explicit imagery.
11. **Quotes from documents and statements** are shown as a document or statement card (NVIDIA STATEMENT with key words highlighted, a memo with a red underline, a newspaper headline, a phone post). The highlighted words are the ones the narrator says.
12. **Never a dead frame**: even holds have motion (counters ticking, text being written, rain, slow push-ins).

---

## 4. Text on screen

### Black-screen cards
- **Style**: white handwritten font (a Caveat/Kalam-like hand) on pure black, centered or slightly left. The text **types on word by word in sync with the narrator** saying those words, then holds about 0.5-1.5 s. Sentence cards are smaller; chapter titles are larger and appear whole.
- **Duration**: detected black spans run 0.4-6.0 s, typically 1.5-3.5 s. Chapter titles hold about 2-2.5 s.
- **Rule**: the card carries **the second half of a spoken sentence**, the punch words, not a summary. The sentence starts over a picture, cuts to black for the payoff, and the next picture starts on the next sentence.
- **Audio**: before chapter titles the audio dips to near silence for 0.5-0.9 s (measured at 4:33, 6:03, 7:18, 15:40, 16:31, 19:47).

| Time | Card text (fragment) | Job |
|---|---|---|
| 0:04 | "having dinner with a Chinese spy." | Hook premise |
| 0:20 | "Jensen has no idea." | Dramatic irony |
| 0:30 | the kind China isn't allowed to have | Stakes |
| 0:42 | **The Man With the Key** | Chapter title |
| 0:51 | He started in a bathroom in Kentucky. | Contrast punchline |
| 1:13 | It was a reform school for troubled kids, | Twist |
| 1:49 | The boy who cleaned its bathrooms put his name on the front door. | Payoff |
| 2:09 | To start a company | Twist |
| 2:43 | Nvidia had about one month of payroll left | Stakes and number |
| 3:32 | every AI company on Earth was standing in the same line | Scale |
| 4:05 | Two years later, Nvidia became first company worth five trillion | Milestone |
| 4:17 | now holds the key to artificial intelligence. | Motif |
| 4:29 | That made him the one man China needed most. | Chapter end |
| 4:32 | **The Locked Door** | Chapter title |
| 5:17 | But it could get close to the man who makes them | Turn |
| 5:33 | It befriends the man with the key. | Motif |
| 5:39 | But an American memo later wrote down her job. | Attribution beat |
| 6:00 | And that man likes everybody. | Chapter end |
| 6:02 | **The Cover** | Chapter title |
| 6:12 | and renamed it Megaspeed. | Name reveal |
| 7:08 | about thirty-three million | Number |
| 7:15 | So she went and found him. | Chapter end |
| 7:17 | **The Approach** | Chapter title |
| 7:51 | right beside him, is Alice Huang. | Reveal in a photo |
| 8:06 | Later, someone will. | Foreshadow |
| 8:24 | And the buying began. | Act turn |
| 9:17 | It's supposed to be full of humming AI servers. | Setup for the gag |
| 9:30 | And nothing happened | Anticlimax |
| 9:51 | What almost nobody knew was that American spies… | Reveal |
| 10:21 | **The Pipeline** | Chapter title |
| 11:08 | Nearly five billion | Number |
| 11:50 | **What She Was After** | Chapter title |
| 12:02 | The prize was the man, | Thesis |
| 12:35 | four and a half billion | Number |
| 13:13 | Fifty billion | Number |
| 13:36 | He wants America to win, | Character |
| 13:43 | One chip is worth about thirty thousand | Number (Beijing's math) |
| 14:33 | Even the approved buyers weren't always what they seemed | Turn |
| 14:47 | (NYT quote typed over a dark scene) | Source quote |
| 15:01 | walked away from an order worth three point two billion | Number |
| 15:32 | And the Commerce case moved to the Justice Department | Chapter end |
| 15:40 | **The Memo** | Chapter title |
| 15:54 | In the spring of twenty twenty-six, America wrote it down… | Date beat |
| 16:21 | Jensen had been left off the list for that plane. | Chapter end |
| 16:29 | **The Empty Chair** | Chapter title |
| 17:20 | Why did nobody tell Jensen? | Central question |
| 17:48 | He had no idea. | Callback |
| 17:55 | she got closer than anyone was ever meant to | Discreet reveal |
| 18:24 | And here's where his story reaches your wallet. | Viewer turn |
| 18:59 | It was the biggest one-day loss in market history. | Number punch |
| 19:20 | Nobody has said where she is. | Open thread |
| 19:27 | The chair next to Jensen is empty now. | Callback image |
| 19:35 | (question to the viewer about who sits next to America's AI builders) | Final question |

Every number card spells the number out in words ("Fifty billion", "four and a half billion").

### Text inside the world
- **Lower-thirds**: a dark box with a colored edge and the name in caps, plus a role line. They appear on first appearance only.
- **Place and date tags**: small caps at the top left (or bottom left), e.g. "SINGAPORE", "JUNE 2024 · TAIPEI", "DECEMBER 2025", "YEARS LATER", "~2 YEARS".
- **Props carrying text**: whiteboards written live, clipboards, file folders (FILE 0417, K-417), signs (BOTTOMLESS COFFEE 49¢, NO RUNNING), plaques, newspaper headlines ("$2 BILLION OF CHIPS IN MALAYSIA", "A SPY AT NVIDIA'S TABLE"), statement cards (NVIDIA STATEMENT), phone posts, calendars, stock tickers (NVDA +2.78 % / -0.01 %), number tags.
- **No channel branding** appears inside the video.

---

## 5. Editing rhythm

| Section | Shots | Median | Mean |
|---|---|---|---|
| Cold open 0:00-0:42 | 16 | 2.3 s | 2.7 s |
| Man With the Key (backstory) | 64 | 2.6 s | 3.6 s |
| Locked Door | 26 | 2.4 s | 3.5 s |
| The Cover (skits, mechanism) | 30 | **2.0 s** | 2.6 s |
| The Approach | 51 | 2.7 s | 3.6 s |
| The Pipeline | 33 | 2.2 s | 2.7 s |
| What She Was After | 63 | 2.7 s | 3.6 s |
| The Memo | 16 | 2.7 s | 3.1 s |
| Empty Chair | 65 | 2.7 s | 3.0 s |

- **The fastest cutting comes in skit and mechanism stretches** (the Cover dialogue, the Pipeline). Tension does not speed up the cutting; jokes and explanations do. Reveals are handled with **text cards and audio dips, not faster cuts**.
- The longest single shots are explanatory set pieces: the chef split-screen (about 15 s, 3:00-3:15) and the server-hall push-in (about 16 s). They stay alive through internal motion (counters, more cooks appearing).
- **Transitions**: mostly hard cuts. Also whip-pan blurs (opening), split-screen slide-ins, an iris wipe through a TV screen, a torn-paper wipe used as a callback (4:14), a lightning or zigzag split for a call ending, a camera-viewfinder overlay for surveillance, and a rewind effect (19:22) to return to the opening.
- **Camera moves**: slow push-ins on almost every hold, pans across wide sets (diner, office), top-down shots for "documents on a desk" beats, and a dolly through a server hall.
- **Black cards** take about 52 × 2.5 s ≈ 2 minutes, or **about 10 % of the runtime**.

---

## 6. Sound

- **Music**: a continuous low bed under the whole video. Its level is about 10-12 dB below the voice (the 10th-percentile window per minute sits at -28 to -33 dB against about -17 dB overall). Light instrumental (whisper tagged "light music" at 0:39). I could not reliably separate music changes by section from the spectrogram; the mix is flat throughout (guess: the cue changes per chapter, at the title cards).
- **Where it stops**: near-silent drops of 0.5-0.9 s right at the chapter title cards (4:33, 6:03, 7:18, 15:40, 16:31) and at the very end. These are the only silences.
- **Sound effects**: the spectrogram shows dense broadband transients matching visual hits (whooshes on whip-pans, pops on stamps and tags, typing on the cards). This is a guess from the spectrogram; individual effects were not isolated.
- **Pauses**: the voice has almost no pauses longer than a breath. The rhythm comes from the cut to black, not from silence.
- **Voices**: the pitch analysis shows the narrator at about 140 Hz. Skit lines measure 160-240 Hz: the waitress about 187 Hz, the kid "What's this say?" about 222 Hz, the woman recruit about 237 Hz, staff about 225 Hz. The reference channel **uses separate character voices for the skits**. **For Hidden Hands (Mike is the only voice), adapt this**: keep the skits but have Mike voice them as reported speech ("The waitress asks if they want pancakes. They want more coffee."), or carry the line as on-screen speech or a statement card while Mike narrates around it.
- **Loudness**: -17.4 LUFS integrated, very tight range. The voice is always on top.

---

## 7. The 10 most reusable techniques (rules)

1. **Open inside the scene, with dramatic irony.** The first sentence puts the hero, the villain and the place in one frame, and the viewer learns something the hero does not. (0:00-0:20: dinner, the spy, the agents photographing, "Jensen has no idea.")
2. **State the promise as two questions in one line by 0:35**, then end the hook with a forward event. ("how China got a spy into that seat, and who was watching", then "It starts with a phone call from Washington.")
3. **Every chapter ends on a 4-10 word punchline typed onto black**, followed straight away by the next chapter title on black. (4:29 "…the one man China needed most." then "The Locked Door".)
4. **Backstory is a set of setups, not a biography.** Pick 4-6 childhood or early beats that each pay off later, keep them in date order, and spend no more than about 20 % of the runtime on them. (Bathrooms, then "now holds the key"; "dishes first" said twice.)
5. **One plain analogy per piece of jargon, given its own scene**, split-screened against the real object when possible. (GPU = 10,000 line cooks vs one chef; renting chips = renting car keys across a border.)
6. **Every big number gets "about", a per-person or everyday conversion, and an on-screen prop.** ($50B = "about $150 for every American left on the table", shown as a banquet table with "$150 EACH" plates.)
7. **Literalize idioms in the picture.** "Under the table", "in the same line", "left on the table", "the key", "trick" become physical gags. This makes the picture match the words exactly and adds humor without extra script.
8. **Attribute every claim in the same clause, say what is unknown, and give the denial right after the charge.** ("an American memo later wrote down her job" / "Nobody outside Beijing has said when…" / Nvidia's "zero information relevant to national security" shown on a statement card.)
9. **Build the second half around one unanswered question** and say it on a black card. ("Why did nobody tell Jensen?" at 17:20, explained with one concept, defensive briefing, and one precedent.)
10. **End by returning to the opening image, changed, then turn to the viewer.** Include a "here's where this reaches your wallet" beat before the end. (Rewind to the Singapore dinner, the chair is now empty, then the question about who sits next to America's AI builders tonight.)

Supporting craft rules:
- **Stay near 160 wpm with a median of 6 words per sentence**: a fact sentence, then a short fragment.
- **Change the picture every 2-3 s, on the clause.** Speed up in explainer skits, not in reveals.
- **Type the punch words onto black about every 20-25 s**, word-synced to the voice. Dip the music to silence for under a second before each chapter title.
- **Tag real people with a lower-third the first time they appear.** Stamp every date and place in-world (calendar, top-left tag).
