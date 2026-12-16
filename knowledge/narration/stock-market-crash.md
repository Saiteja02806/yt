# Reference study: "Why the Stock Market Just Crashed" (15:00, 1080p)

The source is a narrated, animated explainer about a one-day market crash (Nvidia, AI data centers, midterms, chips stuck in Hong Kong). It uses one main narrator (a male voice, median pitch about 125-135 Hz) and flat 2D vector cartoon art with soft lighting and shading. Characters are simple bean-shaped people. Companies appear as mascots (a chip with a face, a crowned Apple, a Google ball, a Microsoft cloud, an Amazon box). The art is not 3D.

The raw transcript, contact sheets and measurement files are in the scratch folder only (`scratchpad/kb/v1`). Lines below are paraphrased, and only a few short fragments are quoted.

How it was measured: Whisper transcript; ffmpeg scene scores (threshold 0.15, cuts closer than 0.3 s merged); blackdetect for text cards; frames every 2 s across the whole video plus every 1 s for 2:13-4:43; ebur128 and spectrograms for sound.

---

## Main numbers

| Metric | Value |
|---|---|
| Runtime | 15:00 (899.8 s) |
| Words spoken (Whisper count, includes skit lines) | ~2,290 |
| Speaking rate | **~153 wpm** (narration alone is probably ~145-150) |
| Sentence length | median ~7 words, mean ~8.4; about 37% of sentences are 5 words or fewer; only ~7% are 20 words or more |
| Questions in the script | 14 |
| "you"/"your" | 13, almost all in the "ordinary people" and "who gets hurt" stretches |
| Detected hard cuts | **257 shots**, median **3.0 s**, mean 3.5 s, longest 14.7 s; 18% are under 2 s and 11% are over 6 s |
| Real visual beats (hand count, 2:13-4:43) | ~65 picture changes in 150 s, so **one new picture every ~2.3 s**. The detector misses panel slide-ins and zoom-throughs |
| Black-screen text | **46 black segments, 48 cards**: 7 chapter titles and 41 narration-line cards |
| Time on black screens | **118.7 s = 13% of the runtime** |
| Loudness | -14.6 LUFS integrated, LRA 2.3 LU (heavily compressed and very even) |

---

## 1. Script structure

### Hook (0:00-0:48), line by line (paraphrased)

| Time | Line (paraphrase) | Job |
|---|---|---|
| 0:00 | On Thursday, Nvidia lost more than $400B in one morning. | Huge concrete number plus a time frame, in the very first sentence. |
| 0:06 | It hadn't done anything wrong. Nobody had. | Paradox: a crash with no villain. "Nobody had." is the first black card. |
| 0:08 | No bank failed. No law passed. The economy looked fine. | Three quick negatives rule out the usual explanations. |
| 0:12 | The S&P 500 still lost $2T by mid-morning. | Scale goes up. |
| 0:18 | The Nasdaq gave back a one-day-old rally in six minutes. | A vivid time contrast. This image comes back twice later. |
| 0:23 | So why did the market just crash? | **The title question, said out loud.** |
| 0:25 | And was this the AI bubble popping? | **The second promise.** It is answered only at 13:16 ("Not yet"). |
| 0:29-0:33 | Best day after a midterm since 1982, then a trader asks for a receipt. | First comedy skit: whiplash from Wednesday to Thursday. |
| 0:34 | The short answer: an election, 600,000 chips stuck in Hong Kong, and rich people locking in a good year. | **Gives the answer away at once.** The three causes become chapters 3, 4 and 5. |
| 0:39 | The long answer starts a month earlier, 6 Oct, Santa Clara. | Date and place jump back to start the story in time order. |

The promise is "you will understand why" plus "is the bubble popping?". The hook does not hide the answer. It hands over a three-part answer and promises the mechanism. That three-part answer works as a spoken table of contents.

### Sections (each opens with a title card on black)

| Time | Chapter card | Content | How it opens | How it ends |
|---|---|---|---|---|
| 0:00 | (none) | Cold open | Number and paradox | Short answer, then "the long answer starts..." |
| 0:48 | **The Top** | Nvidia's peak, index-fund concentration, AI spending | Date and record price | Cliffhanger: "investors were staring at four cracks" |
| 1:58 | **The Cracks** | Four numbered cracks: circular money, chips as collateral, who's paying, the plug (power) | Same chip-on-cliff image with numbered cracks; each crack has its own badge | Wall St bad news, the dot-com comparison, then a one-line pivot: "Then came the election." |
| 5:01 | **The Midterms** | Local data-center votes, Congress, regulation fear | Election-night set piece | A turn: no rule has passed, the fear of a rule did the selling, and the spending list now has "small print" |
| 6:48 | **The One-Day Party** | The Wednesday rally, oil, Iran, 600k H200 chips in Hong Kong | Best day since 1982 | A twist: the chips that did have buyers can't get in |
| 8:06 | **Thursday** | The crash told hour by hour (9:30, 10:35, 11:17, 11:37, 1:38, 2:58, 3:06, 4:00) | Opening bell | A comic button: Goldman names 109 partners that day |
| 10:59 | **Who Gets Hurt** | 401(k)s, pensions, data-center bonds, electricians, diners, a 25-year-old vs a 62-year-old | "You might think only the rich get hurt. It doesn't." | Emotional pair: for the 25-year-old it was a sale, for the 62-year-old a very long day |
| 12:00 | **Did the Bubble Pop?** | No villain, recap of the answer, 1840s railway mania, "not yet", the Microsoft blink, the pin metaphor, open loose ends | "Who do you get angry at?" | A callback ending (below) |

### Callbacks (the strongest structural habit)

- **Six-minute balloon and stopwatch.** It appears at 0:18 (cold open), 8:14 (Thursday, when it actually happens) and 14:38 (the final summary).
- **Electric bill on a kitchen table.** Set up at 4:11-4:29, which ends with "Hold that thought." It pays off at 5:30 (the power bill shows up at the ballot box) and in the last summary line at 14:44.
- **Chip on a cliff over Jensen.** It opens the video, frames each crack (2:00, 3:22, 3:43) and closes it (14:50, with a wide pull-back to night).
- **600,000 chips in Hong Kong.** Named at 0:36, explained at 7:29, and shown with cobwebs at 14:36.
- **Lisa Su's "short-sighted" quote.** Heard at 9:00 and reused as the final ironic line at 14:48.
- **"Is it the AI bubble?"** Asked at 0:25 and answered at 13:16.

### Ending

1. Recap of the short answer in one sentence, now with proof.
2. A short line: nothing broke, the fear did it.
3. A history parallel (1840s railway mania) with a twist on why it differs (a railway can wait, a chip gets older).
4. A direct answer to the hook question ("Not yet").
5. A definition that reframes it: a bubble pops when the money stops, not when prices fall.
6. The overlooked detail ("the part almost nobody noticed": Microsoft trims its spending).
7. The central metaphor lands: the market noticed there's a pin, and voters, Washington and Beijing each have a hand on it.
8. Open loose ends with dates (next report on 17 Nov, chips still in Hong Kong).
9. Callback, then an ironic final line.

There is no outro, no channel plug and no title card at the end.

---

## 2. Sentence craft

- **Speed and length.** About 150 wpm. Short declaratives, with frequent one-to-three-word fragments ("Not one." / "Still waiting." / "Not yet." / "Nothing broke."). A long sentence is almost always followed by a short one that lands it.
- **Rhythm of three.** For example: no bank failed / no law passed / the economy looked fine; land, power, a permit; voters, Washington, Beijing.
- **Questions to the viewer.** Mostly rhetorical setups that the next line answers ("The bigger fear?" then "Washington."). There are 14 in all.
- **"You" address.** Saved for the personal-stakes stretches: you at work checking your phone under the desk; your retirement fund; if you're 25, if you're 62.
- **Jargon gets one plain line, right after the term or just before it.** The VIX is "Wall Street's fear gauge... *think of it as the price of crash insurance*". A correction is "at least 10% below its high". Collateral is shown as borrowing against the chips and then borrowing more. Circular financing is described first, and only then is the CFO's own label shown.
- **Big numbers made relatable.**
  - Share of the whole market: about 8.5 cents of every S&P dollar.
  - Per-person cost: a $250k index fund lost about $990 to Nvidia that morning.
  - Compared with a known budget: $400B is about twice Amazon's building budget.
  - Compared with history: about what the whole dot-com crash erased, but that took 2.5 years and this took four weeks.
  - An everyday analogy: a restaurant where three tables order most of the food, and much of it goes on a tab.
- **Attribution is always named and specific.** "Reuters reported...", "Goldman Sachs figured...", "an estimated $25-30 a month", "the grid's own watchdog blamed...". Credentials go on the same line (Michael Burry, "who called the housing crash", says...). An allegation is attributed and kept as the source's claim, not stated as fact.
- **Quotes from real people** are short. They are shown as a document, tweet or newspaper card with the key words highlighted (CFO earnings-call transcript, JD Vance post, Elon Musk post, a congressman's two words, a research note). Some appear to be real archival audio clips (Lisa Su, a Nomura strategist, Bernie Sanders). That is a guess: their pitch differs from the narrator's.
- **Character dialogue (mini-skits).** About 15 tiny exchanges of 1-3 lines in different, higher, cartoonish voices (measured pitch 170-340 Hz against the narrator's ~130). They always come *after* an explanation, as a comic button. Examples: Nvidia hands a customer billions, the customer asks what to buy, Jensen answers "funny you should ask"; a data center waves "hi, neighbor"; traders hesitate between buy the dip and sell the dip.
- **Humor.** Dry and understated. It comes from deadpan juxtaposition (Goldman promoting 109 partners on the crash day; Musk tweeting that data centers in space look appealing).
- **Recurring transitions and signposts.**
  - "The short answer... The long answer..."
  - "Crack one / two / 3 / 4" (numbered)
  - "Here's why..."
  - "Here's the catch."
  - "But here's the part almost nobody noticed."
  - "Hold that thought."
  - "And this is where ordinary people come in."
  - "So..."
  - Clock times read aloud as section anchors in the Thursday chapter.

---

## 3. Line-to-picture matching

### A. 70 consecutive beats, 1:58-4:59 ("The Cracks")

Picture types: LIT = literal object; ACT = a character acting out the verb; REACT = reaction face; MAP; CHART; DOC = document, tweet or screenshot; META = metaphor prop; CARD = text on black; EST = establishing shot; SKIT = character dialogue.

| Time | Spoken line (paraphrase) | On screen | Type | Why it works |
|---|---|---|---|---|
| 1:58 | (chapter) | "The Cracks" on black | CARD | Resets attention and names the section |
| 2:00 | By late October investors stared at four cracks | Jensen under the giant glowing chip on a cliff, calendar "Oct 30", investors on the clifftop with binoculars | META + EST | Reuses the opening image; the date is on screen |
| 2:05 | (four cracks) | Cracks split the chip, numbered badges 1-4 pop on | META | "Four" becomes four visible numbered things |
| 2:06 | Crack one: the money goes in a circle | Camera zooms through crack #1 into a toy train circling a track | META | Zoom-through ties the sub-topic to the master image |
| 2:07 | Nvidia invests in its own customers | Train leaves the Nvidia HQ carrying money | ACT | The money visibly leaves Nvidia |
| 2:10 | ...AI labs and chip-rental firms | Train stops at "AI Lab" and "Chip Rental" buildings and coins spill off | LIT + labels | Each noun gets a labeled building |
| 2:12 | ...who then buy Nvidia chips | Train loops back to Nvidia | META | The circle is literally closed |
| 2:13 | It owns a stake in CoreWeave | Warehouse labeled CoreWeave with a little Nvidia flag planted on top | LIT | "Stake" shown as a planted flag |
| 2:15 | ...which rents those chips out | A "Chips for rent" sign arrives on a forklift | LIT | Verb plus label |
| 2:17 | ...and agreed to buy up to $6.3B | Jensen signs an easel contract: "We'll buy what you can't sell", figure counts up to $6.3B | DOC + ACT | The agreement is shown as a document being signed, with the number animating |
| 2:22 | ...of the computing CoreWeave can't sell | Jensen glances back; the warehouse door is open and empty | REACT | The awkwardness reads in the face |
| 2:23 | Nvidia's own finance chief knows how that sounds | Typed on black | CARD | Sets up the quote as a dramatic beat |
| 2:26 | (CFO quote about "circular financing") | Earnings-call transcript card, CFO name, quote highlighted | DOC | The source is visible, so it's credible |
| 2:28 | (same) | The key words are circled in red and "?!" pops | DOC + accent | Tells the eye which words matter |
| 2:29 | Skit: here's a few billion | Jensen hands a money bag to a customer, "$ BILLIONS" | SKIT | The joke restates the mechanism |
| 2:32 | Skit: what should I spend it on? | Close-up of the customer with starry eyes and the bag | REACT | Big face for the punch |
| 2:34 | Skit: funny you should ask | Jensen at a desk with a chip order form | SKIT | The payoff object is the order form |
| 2:36 | Crack two: the chips are the collateral | Typed on black | CARD | Numbered sub-chapter |
| 2:38 | Firms like CoreWeave borrowed huge sums | Street of banks (City Bank, Liberty Trust, Granite Savings); a borrower with crates | EST + LIT | "Banks" = a row of labeled banks |
| 2:40 | ...bought chips, rented them out | Split screen: a tall stack of chips and a "Chips for rent" shelf | LIT | Two clauses, two panels |
| 2:43 | ...and pledged the same chips to borrow more | A third panel slides in: a collateral vault, a lender stamping | LIT | Each clause adds a panel |
| 2:46 | At one point it owed $5+ per $1 of equity | Balance scale: "$1 equity" floats up, red "$1 DEBT" blocks pile on the other side, "OVER $5" tag | META + number | A ratio as a physical imbalance |
| 2:51 | Fine while a used chip holds its value | A "We Buy Gold" pawn shop: the borrower sells a chip, $$$$ tag | META | "Used value" = a pawn shop |
| 2:53 | But Nvidia launches a new generation every year or two | Factory conveyor, robot arms, banner "New every 1-2 years", chips stamped 2024/2025/2026 | LIT + label | The cadence is on a banner |
| 2:57 | ...each one makes the last worth less | The older chip's price tag shrinks from $$$$ to $ and it falls off the belt | META | Depreciation as a shrinking tag |
| 2:59 | Michael Burry, who called the housing crash, says... | Dark office, silhouette, lower third with name and "called the 2008 crash", framed 2008 headline | EST + lower third | Attribution plus credential on screen |
| 3:03 | ...giants book servers as lasting longer than they do | A paper "The Giants' Books: server life LONG"; "LONG" is crossed out to "2-3 yrs?" | DOC + edit | The accusation is shown as a correction mark |
| 3:06 | ...which flatters profits | Notebook chart: a smiling green "Profit" bar towers over "Costs" | CHART + face | "Flatters" = a smug bar |
| 3:08 | The nightmare: | White flash, the bank street at night | EST (mood) | Lighting changes to night for the scary hypothetical |
| 3:09 | the borrower misses one payment | A "MISSED" notice stamped in the bank window | DOC | The verb is a stamp |
| 3:11 | the lender grabs the chips to sell | Banker wheels the chip crates away on a hand truck | ACT | Literal action |
| 3:13 | ...and everyone learns what a used chip fetches in a hurry | Pawn shop again, clock ticking, Jensen watching the price tag | META + callback | Reuses the pawn-shop set |
| 3:18 | It hasn't happened. | Typed on black | CARD | A deflating beat after the scary scenario |
| 3:19 | But every chip investor has thought about it | A row of investors in bed at night with thought bubbles of a chip | ACT | "Thought about it" = thought bubbles |
| 3:22 | Crack 3: who's paying? | Chip on the cliff, crack 3 badge glows, zoom-through | META | Master image again |
| 3:24 | By end of July Nvidia was owed ~$63B | Jensen at an easel "IOU – owed to Nvidia", counter $0 to $61.6B to $63B, calendar "Jul 26", "Paid" box unchecked | DOC + number | The number counts up live and the unchecked box carries the meaning |
| 3:29 | ...for chips shipped but not paid for | Whip-pan blur to the same easel, a truck leaving | ACT | Motion = shipped |
| 3:31 | Three buyers made up over two-fifths of sales | Three silhouettes around a green pie "Nvidia sales this year"; slices pull out; tag "Three buyers: 44%" | CHART | Fraction made physical; anonymous buyers stay silhouettes |
| 3:36 | Picture a restaurant where three tables order most plates | "Nvidia Diner": stacks of plates on three tables, Jensen at the hatch | META (analogy) | The narrator says "picture" and the picture is that analogy |
| 3:41 | ...and much of the food goes on a tab | Cash register, Jensen writes a tab | META | Tab = credit |
| 3:43 | Crack 4: the plug | Chip on the cliff at night, crack 4; a power cord pulled out | META | Literal plug |
| 3:46 | You can buy a chip, not electricity that doesn't exist | Typed on black word by word | CARD | Aphorism gets its own card |
| 3:48 | In Northern Virginia, | US map, pin drops, label | MAP | Place = map |
| 3:50 | ...the data-center capital of the world | Tooltip "Data-center capital" | MAP + label | Epithet as a label |
| 3:52 | Hooking a new building to the grid had stretched to ~7 years | A worker with a truck of servers waits at a "Now serving" ticket pole; sign "Wait: about 7 years" | META + number | Waiting = a deli-ticket queue |
| 3:57 | The power that does exist, somebody pays for | Sunset: power plant, pylons, wires to houses | EST | Establishes the grid |
| 4:00 | On America's biggest grid, 13 states | Map lines connect pins; red counter badge counts the states | MAP + counter | Count animates |
| 4:04 | Plants get paid just to stand ready | A giant hand drops coins into a row of smiling factories, "Paid to stand ready" | META | Literal payment to idle plants |
| 4:06 | ...and families cover that in their bills | A family at a kitchen counter with a jar labeled "Bills" | ACT | The cost lands on people |
| 4:09 | Then data centers piled in | A data center lands among the houses in a puff of dust | ACT | "Piled in" = lands |
| 4:11 | Households paid an estimated $25-30 a month more than 2024 | Electric bill on a fridge, a pen writes "+$25-30 a month", a 2024 bill pinned beside it | DOC + number | Before/after documents |
| 4:17 | ...and the grid's own watchdog blamed data centers | Typed on black | CARD | Attribution beat |
| 4:20 | (watchdog) | A dog labeled "Independent Market Monitor" barks "WOOF" at the data center | META (pun) | Visual pun on "watchdog" |
| 4:20 | Skit: why is the bill up again? | Woman at the kitchen table at night, data center out the window | SKIT | The human face of the stat |
| 4:23 | Skit: "Hi, neighbor." | The data center window grows eyes and waves | SKIT + REACT | Building-as-character joke |
| 4:25 | Nobody reads a spending report | Woman walks past a cobwebbed "Spending Report" box | META | Cobwebs = ignored |
| 4:27 | Everybody reads their power bill. | Typed on black | CARD | Aphorism |
| 4:29 | Hold that thought. | Woman walks off holding the bill | ACT | A visible setup for the ballot-box payoff |
| 4:30 | Wall St had its own bad news | Red trading floor, calendar flips 22, 25, 29 | EST + date | Calendar = time passing |
| 4:33 | Oct 29: Google's worst trading day ever | Google mascot sweating, then sick with an ice pack and thermometer, "Worst trading day ever" note | META + mascot | A company is a sick character |
| 4:37 | Next day Intel fell by a quarter | Panel slides in: Intel cake, a quarter slice cut "-25%" | META + number | "A quarter" = a slice |
| 4:39 | Chip stocks slid into a bear market | Third panel: chip-stocks board with a teddy bear | META (pun) | Visual pun |
| 4:42 | ...and Apple, the boring one, passed Nvidia | Podium: crowned Apple on #1, Jensen on #2 | META | Ranking = a podium |
| 4:45 | By 2 Nov the 47 biggest AI/chip stocks | Bar-skyline chart, "AI + chip stocks", calendar "Nov 2" | CHART | Recurring chart style |
| 4:49 | ...had lost ~$5T since the top | Red line falls from a flag at the top; counter -$3.8T to -$5 trillion | CHART + number | Counter ends on the spoken number |
| 4:53 | About what the whole dot-com crash wiped out | Typed on black | CARD | Comparison beat |
| 4:55 | ...which took 2.5 years | Chart "Dot-com 2000-2002": a snail crawls down the line, "2.5 years" | CHART + META | Snail = slow |
| 4:57 | This took four weeks | "AI 2026" line drops almost vertically | CHART | Slope contrast |
| 4:59 | Then came the election. | A ballot box slides in on a plain grid | LIT | Bridge object into the next chapter |
| 5:01 | (chapter) | "The Midterms" | CARD | |

### B. 22 beats from elsewhere

| Time | Line (paraphrase) | On screen | Type | Why |
|---|---|---|---|---|
| 0:00 | Nvidia lost $400B+ in a morning | Jensen holds a huge glowing chip on a cliff; "NVIDIA" label; counter -$242B to -$400B; the chip sags onto him and he sweats | META + number + REACT | The thesis image in one frame |
| 0:08 | No bank failed / no law / economy fine | A calm street: bank with "Business as usual" sign, the Capitol, a taxi, pigeons | EST | Normality shown so the crash contrasts |
| 0:12 | S&P lost $2T | Skyline made of bars labeled S&P 500 crumbling; red line, counter to -$2 trillion | CHART | Market = a city |
| 0:18 | Nasdaq gave back the rally in six minutes | Green balloon "Wednesday's rally" tied to the Nasdaq line, stopwatch 0:00 to 6:00, balloon shrivels | META + timer | Rally = balloon, time = stopwatch |
| 0:25 | Was it the AI bubble popping? | Jensen inside a green bubble, a hand brings a pin | META | Literalizes "bubble" (the payoff is at 14:20) |
| 0:36 | 600,000 chips stuck in Hong Kong | Map, China red, Hong Kong pin "600,000 H200 chips" | MAP + label | |
| 0:38 | Rich people locking in a good year | Penthouse, rich men, vault door "2026 gains" swings shut | META | "Locking in" = a vault |
| 0:42 | The long answer starts a month earlier | Desk calendar pages fly back from Nov 5 to Oct | LIT | Flashback device |
| 0:59 | 8.5 cents of every S&P dollar | A dollar bill "The whole market"; scissors cut an 8¢ "Nvidia" strip | META + number | Share of a whole made physical |
| 1:03 | A plain, safe, boring index fund | Office worker with a box "S&P 500 index fund" and sticky notes "safe", "boring", "set it & forget it" | LIT + labels | The adjectives become sticky notes |
| 1:10 | ...sits on seven companies | Seven mascots hold hands in a desert western town | META | Companies as a gang |
| 1:38 | Big four clouds will spend $700B | Cloud mascots push wheelbarrows of cash into a construction site; billboard counts to $700B | ACT + number | Spending = cash going into construction |
| 1:49 | The biggest line on the shopping list: Nvidia | Paper list: concrete $$, steel $$, power lines $$$, cooling $$$, NVIDIA CHIPS $$$$ | DOC | Cost ranking by dollar signs |
| 8:12 | 9:30, the bell rings | "OPEN" board, bell, a corner clock overlay that stays on through the whole Thursday chapter | LIT + clock | Clock = the chapter's spine |
| 8:36 | VIX up 65%, the price of crash insurance | VIX dial swings to "Panic"; booth "Crash insurance – today's price 16 to 27" with a queue | META + number | The plain-English gloss becomes the picture |
| 8:55 | AMD's Lisa Su speaks | TV news set, "LIVE", lower third "Lisa Su, AMD CEO", ticker | DOC (TV) | News framing for a real quote |
| 9:11 | Maybe you're at work, checking your phone under the desk | A worker sneaks a look at a phone under the desk; red glow | ACT ("you") | The viewer stand-in |
| 9:19 | Nvidia took ~$990 out of a $250k fund | Phone screen, index-fund pie; a slice flies out "-$990" | CHART + number | Personal-scale loss |
| 9:52 | They're shooting the generals | Card, then a war table: toy generals (the year's winners) get knocked over | META | Wall St slang made literal |
| 12:06 | Every crash wants a villain; 2008 had banks | Wanted posters; a mob with torches before a "2008" banker poster | META | Villain = wanted poster |
| 12:47 | 1840s Britain went mad for railways | Sepia palette, calendar "1845", top-hat investors, steam train | EST (period) | A palette change marks history |
| 14:20 | The market noticed there's a pin; voters, Washington and Beijing hold it | The bubble from 0:25; three hands labeled Voters / Washington / Beijing hold the pin | META (payoff) | The central metaphor closes |

### Rules they follow

1. **Every noun that matters gets a labeled object.** Companies, agencies, funds and documents all carry readable labels (CoreWeave warehouse, "Independent Market Monitor" dog, "S&P 500 index fund" box). If the narrator names it, it is on screen with its name written on it.
2. **The verb drives the action.** "Invests" = a train carrying money out; "pledged" = a lender stamping; "grabs" = a hand truck; "piled in" = a building landing. The character does exactly what the sentence says.
3. **Abstract ideas become a single physical metaphor, held for the whole video.** Market = a skyline of bars. Rally = a balloon. Bubble = a glass bubble plus a pin. Debt ratio = a balance scale. Depreciation = a shrinking price tag in a pawn shop. Risk = cracks in the chip on the cliff. Fear = a gauge dial. Insurance = a booth with a price board. Money is always green cash or coins, and it physically moves.
4. **Puns are allowed when the word suggests one** (watchdog = dog, bear market = teddy bear, "a quarter" = cake slice). They take one beat and the line carries on.
5. **Numbers are always on screen**, as an animated counter that ends exactly on the spoken figure (-$400B, $63B, $700B, -$5T), usually in red for losses and green for gains, in the handwritten font. Percentages get a cut, slice or podium.
6. **Dates and places are on screen too.** Calendars flip, maps drop pins, and the Thursday chapter has a constant clock overlay.
7. **One master image ties the structure together** (chip on the cliff). Every numbered sub-section zooms out of or into it.
8. **Faces.** Jensen is the recurring "face" of the story and appears in roughly a quarter to a third of beats (estimate). Other people appear mostly as generic bean-people acting out a line. Real people are shown as name + credential lower thirds or as silhouettes (Burry, Nomura strategist). A reaction close-up comes after a joke or a shock line, usually for 1-2 s.
9. **Anonymous groups are silhouettes or crowds** (the three biggest buyers are faceless silhouettes).
10. **Analogies are announced and then shown literally.** The narrator says "picture a restaurant..." and the restaurant appears.
11. **Literal vs metaphor ratio** (estimate from the table): about 40% literal or labeled objects, 35% metaphor props, 10% charts and maps, 10% text cards, 5% documents.

---

## 4. Text on screen

### Black cards (48 cards in 46 black segments)

**Style.** White, handwritten, brush-pen style font, centered, on pure black, one line at a time. Narration cards **type on word by word in sync with the voice** (mid-card frames show partial words such as "Nvidia's own finance chie"). A long sentence replaces its line rather than wrapping. Chapter titles are slightly larger and appear whole, with no typing. The voice continues over the card. The cards are not silent pauses.

**How long.** Usually 2-3 s; range 0.8-5.3 s. The longest cards hold two beats (a narration line, then a chapter title).

**Chapter title cards (7).**

| Time | Title |
|---|---|
| 0:48.5 | The Top |
| 1:57.8 | The Cracks |
| 5:01.7 | The Midterms |
| 6:48.3 | The One-Day Party |
| 8:10 | Thursday |
| 10:59.4 | Who Gets Hurt |
| 12:02 | Did the Bubble Pop? |

**Narration-line cards (41), by job, paraphrased, with times:**

| Job | Times | Examples (paraphrase) |
|---|---|---|
| Title question / thesis | 0:23 | why did the market just crash? |
| Short answer / verdict | 0:34, 12:43, 13:17, 13:45 | the short answer is an election; the fear did it; not yet; a bubble pops when the money stops |
| Punchline after a build | 0:07, 3:18, 4:27, 6:38, 7:48, 8:18 | nobody had; it hasn't happened; everybody reads their power bill; not one; still waiting; so much for Wednesday |
| Shocking number | 1:47, 8:29, 8:52, 9:31, 10:39 | next year over a trillion; $400B is Nvidia alone; records back to 1896; most since March 2020; down over 9% |
| Attribution beat | 2:23, 4:17 | the finance chief knows how it sounds; the watchdog blamed data centers |
| Numbered sub-chapter | 2:36 (crack two), 3:46 (the plug's aphorism) | |
| Turn / pivot | 6:08, 9:09, 11:51 | the bigger fear was Washington; where ordinary people come in; it lands there first |
| Personal stakes | 11:34, 12:00 | your retirement lending to a half-built building; a very long day |
| Final image | 14:21, 14:46 | the market noticed a pin; a bill on a kitchen table |

**Rule inferred.** About one card every 19 s. A card is used for the single most quotable sentence of a paragraph: usually the shortest one, the one that lands the point. It is never used for a setup line. Each chapter has 3-8 cards.

### Text inside the world

- **Labels on everything:** buildings (NVIDIA, CoreWeave, City Bank, Liberty Trust), boxes, signs ("Chips for rent", "We buy gold", "Spending report", "Paid to stand ready").
- **Animated counters and price tags** for every figure.
- **Calendars** (flipping pages, dates in the corner) and **clocks** (a persistent corner clock reading "9:30 AM ET" etc. for the whole Thursday chapter).
- **Day tags** "WEDNESDAY" / "THURSDAY" in the bottom-left corner of trading-floor shots.
- **Lower thirds:** name in caps plus credential (MICHAEL BURRY "called the 2008 crash"; LISA SU "AMD CEO"; CHARLIE McELLIGOTT "strategist, Nomura"; JD VANCE "Vice President").
- **Recreated documents:** earnings-call transcript, research note, tweets/X posts, a newspaper front page ("Capitol Ledger") with a two-word quote headline. Key words are highlighted yellow, then circled in red.
- **Chart titles** in caps: "S&P 500 one-day falls", "Microsoft's spending plan", "Nvidia sales this year".
- **Crack badges** "CRACK 3 – WHO'S PAYING?" in the top-left corner during crack scenes.

---

## 5. Editing rhythm

- **Detected hard cuts:** 257 shots, median 3.0 s, mean 3.5 s. Counting panel slides and zoom-throughs, the picture changes about every 2-2.5 s.
- **Median shot length by chapter:**

| Chapter | Shots | Median | Mean |
|---|---|---|---|
| Cold open | 18 | 2.75 s | 2.7 s |
| The Top | 17 | 3.2 s | 4.1 s |
| The Cracks | 52 | 2.7 s | 3.5 s |
| The Midterms | 32 | 2.8 s | 3.3 s |
| One-Day Party | 22 | 4.1 s | 3.5 s |
| Thursday | 41 | 3.3 s | 4.2 s |
| Who Gets Hurt | 18 | 2.9 s | 3.4 s |
| Did the Bubble Pop? | 57 | 2.9 s | 3.2 s |

  The cold open and the dense explanation chapters cut fastest. Thursday has slightly *longer* shots, but tension comes from things moving inside the shot (the clock overlay, counters running, dials swinging, red lighting) rather than from faster cutting. That is an inference.
- **Long holds (6-15 s)** are used for scenes that build in steps within one frame. Examples: the 14 s circular train loop, the 10 s three-panel company row, the 9.6 s IOU counter, the 9 s wheelbarrow spending scene.
- **Transitions:**
  - Mostly hard cuts.
  - **Zoom-through** into a numbered crack on the master chip (2:06, 3:22).
  - **Panel slide-ins**: split screen grows to 2-3 panels, one per clause (1:14, 2:40, 4:37).
  - **White flash** before a hypothetical or a nightmare (2:48, 3:08).
  - **Whip-pan / motion blur** between related shots (3:29, 3:42, 7:56, 10:30).
  - **Cut to black** for cards.
- **Camera moves:** slow push-ins on nearly every held shot; pans across wide sets (the bank street, the diner); a pull-back to a wide night shot for the final image. No shaky camera.
- **Colour tells the mood:**
  - Green glow = AI and the rally.
  - Red = the crash.
  - Night = threat or hypothetical.
  - Sepia = history.
  - Warm sunset = the peak and the top.

---

## 6. Sound

- **Loudness:** -14.6 LUFS integrated with a loudness range of only 2.3 LU, so it is heavily compressed and very even. No silence below -40 dB longer than 0.4 s anywhere: a continuous bed runs under the whole video.
- **Music.** The spectrogram shows a constant low-frequency bed with rhythmic hits under the voice. The likely reading is a steady, low-key music track ducked under narration. Exact tracks can't be identified from analysis (guess).
  - Band levels are almost identical per chapter (-17.5 to -18 dB overall). Music does not swell much between sections.
  - Thursday and the One-Day Party have slightly more bass and high-frequency energy (+0.5-1 dB). This is a guess that they use a busier or more tense cue.
- **Chapter breaks.** Full-spectrum dips of about 0.1-0.3 s line up with the chapter cards (47-50 s, 117-119 s, 301 s, 408 s, 490 s, 660 s, 720 s). This reads as a cut-to-silence or music reset at each chapter title, then a new cue. At 5:02 (The Midterms) the voice pauses about 2 s over a sustained tonal swell. Inference from spectrogram.
- **Pauses.** Narration rarely stops. The only real gaps are the chapter cards (about 1.5-2 s). Black narration cards keep the voice running.
- **Effects** (inferred from picture and spectrogram transients, not separately verified): pops for counters and badges, a whoosh for panel slides and whip-pans, an impact for the white flash, a bell at 9:30, crowd and trading-floor ambience, a dog bark ("WOOF" written on screen).
- **Other voices:** skit voices are pitched higher and more cartoonish (170-340 Hz against the narrator's ~130 Hz). Short real-person audio clips appear to be included (guess).

---

## 7. Ten reusable techniques (rules for Hidden Hands)

1. **Open with the number, then the paradox.** The first sentence carries a huge, dated loss. The next lines remove the obvious explanations. *Example:* $400B gone in a morning, and "nobody had" done anything wrong.
2. **Say the title question out loud by ~0:25 and give the short answer right away.** Its parts become the chapters. *Example:* the short answer names three causes, and three chapters follow in that order.
3. **Chapter titles on black.** Narration continues over them, and there is a brief music reset at each one. *Example:* 7 titles, from The Top to Did the Bubble Pop?
4. **Put the paragraph's shortest, sharpest sentence on a black card**, typed word by word in sync with the voice. Use about one per 20 s. Never use one for a setup line. *Example:* the "everybody reads their power bill" line after the spending-report setup.
5. **Build one master metaphor image and come back to it for every sub-point.** *Example:* the chip on a cliff over Jensen, cracked and numbered 1-4, zoomed into for each crack, and pulled back from for the ending.
6. **Every spoken number appears on screen as a counter that lands on the spoken figure.** Then make it relatable once: share of a dollar, cost per viewer, comparison to a known budget, or comparison to history. *Example:* $250k fund minus $990; dot-com took 2.5 years, this took 4 weeks.
7. **Show the verb, label the noun.** Each clause gets its own picture or panel; a three-clause sentence becomes three slide-in panels. *Example:* borrowed, then rented out, then pledged, as three panels at 2:38-2:46.
8. **Explain jargon in one plain line, then turn the plain line into the picture.** *Example:* VIX becomes the price of crash insurance, shown as an insurance booth with a rising price board.
9. **Plant and pay off.** Set up an image with "hold that thought" and return to it 1-10 minutes later; reuse the cold-open images in the climax and the ending. *Example:* the kitchen-table electric bill (4:11, 5:30, 14:44); the six-minute balloon (0:18, 8:14, 14:38).
10. **Credible, named attribution shown as a document.** Name plus credential in the same breath, the source's words highlighted on a recreated document, and a short comic skit after (never instead of) the explanation. *Example:* the CFO "circular financing" transcript, then the "funny you should ask" skit.

Two habits that support all ten:

- Tell the crash day **by the clock**, with a corner clock overlay and times read aloud.
- End with **a direct answer to the hook question, a reframing definition, the open loose ends with dates, and a callback line**. No outro.
