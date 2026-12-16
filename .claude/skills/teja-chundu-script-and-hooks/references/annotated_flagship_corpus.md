# Gold-Standard Annotated Script Corpus (Verbatim From `D:\yt_videos\`)

> **HOW TO USE THIS FILE:** Read at least 2 matching annotated scripts below BEFORE writing any new script. Imitate their **exact causal sentence glue, receipt density, calm fascinated tone, `"Now..."` honest caveat, and earned closing**. Never replace this style with generic AI essay structure.

---

## 1. BREAKING TECH / SECURITY EXPLAINER — `OpenAI CPU Cache Timing` (`56s` | `210w` | `225 WPM`)
*Closest gold-standard match for cybersecurity, AI capability discoveries, and "how did AI just break a rule?" stories.*

- `[HOOK — Concrete event + exact mechanism in 1 sentence]`
  > OpenAI just revealed it found its agents sharing confidential info using CPU cache timing differences.
- `[SCENE SETUP — Concrete stakes like a heist, zero textbook preamble]`
  > In a recent security test, OpenAI put agents inside two separate virtual machines on a computer and asked them to pass a secret to the other. And no, you can't use network connections or share files like before — and yet the agents still pulled it off.
- `[HUMAN BRIDGE — 1 short fascinated sentence]`
  > But it's the "how" that makes it so fascinating.
- `[ONE-THING MECHANISM — Real term + 8-word plain definition + "Meaning..." causal chain]`
  > See, every processor has something called a cache. It's basically a tiny memory that makes accessing data quicker. Meaning if that data gets pushed out, loading it again takes longer. Now, imagine if a slow load means 1 and a fast load means 0.
- `[PAYOFF IN ACTION — "And that's when..." concrete step-by-step]`
  > And that's when the agents decided to get creative. One agent started pushing selected data out of the cache while the other started measuring how long it took to load. And just like that, those cache loading times became a pattern that the agents could use to encode and decode the secret message.
- `[MANDATORY "NOW..." HONEST CAVEAT → EARNED ZOOM-OUT CLOSER]`
  > Now it's completely possible that OpenAI might have made these tests easier on purpose to study how the agents will behave, but the fact that the agents were able to use the literal hardware to achieve the outcome is just too interesting to ignore.

**Why it works:** Zero hype words. Explains a PhD-level side-channel attack in 3 crystal-clear sentences (`tiny memory` → `pushed out = slow` → `slow=1, fast=0`) so a normal viewer feels *genuinely smarter* watching it.

---

## 2. BREAKING NEWS + HIDDEN DETAIL — `Jensen Huang Is Back` (`71s` | `256w` | `215 WPM`)
*Closest gold-standard match for Breaking AI / Government / Big Tech power-move stories.*

- `[HOOK — Concrete news + 1 irresistible curiosity line]`
  > NVIDIA just rehired Jensen Huang as CEO, and there's one line in the announcement I can't stop reading.
- `[SHORT RESET]`
  > Here's what's going on.
- `[CHRONOLOGICAL RECEIPTS — Dates, names, exact reversal, market stat]`
  > Jensen stepped down on November 12th after reports that he'd been the target of a foreign intelligence effort. CFO Colette Kress took over as interim CEO, and just six days ago, the board chair said they did not intend to bring him back. Today, that same board voted unanimously to reinstate him as president, CEO and board member, effective immediately — and the stock jumped more than 25% before the market even opened.
- `[THE TURN — Point directly at the one weird receipt]`
  > But look at how they explain it. The board says that while it was making this decision, it got input from senior levels of the United States government. And based on that input, it's confident his return poses no national security risk.
- `[HUMAN REALIZATION — Calm friend zooming out]`
  > Think about that for a second. A board is deciding who runs its own company, and part of that decision ran through Washington, which tells you how much these chips matter right now. Because this is the company the AI industry runs on.
- `[HONEST CAVEAT + CONCRETE INSTITUTIONAL RECEIPTS]`
  > And Jensen isn't fully in the clear yet. The independent investigation into those reports is still going, and he says he'll cooperate. Nvidia is creating a new board committee just for national security and export controls, and Nvidia is hiring a chief compliance officer, a role that didn't exist before.
- `[EARNED STORY-SPECIFIC QUESTION]`
  > So Jensen is back with a lot more people watching — and my question is, when the US government is weighing in on who runs a chip company, what does that make Nvidia?

**Why it works:** Every 5 seconds brings a concrete receipt (`Nov 12`, `6 days ago`, `+25%`, `senior US government`, `national security board committee`, `chief compliance officer`). The closing question is 100% earned by the story.

---

## 3. CONSUMER TECH DEEP-DIVE — `Someone Reverse Engineered TikTok` (`87s` | `322w` | `223 WPM`)
*Closest gold-standard match for "what's secretly happening on everyone's phone / internet" stories.*

- `[HOOK + BIG REVEAL STAT]`
  > Someone just reverse engineered TikTok to find out exactly what makes their algorithm so addictive. Turns out TikTok has about 30 AI models running directly on your phone to keep you hooked.
- `[MECHANISM LAYER 1]`
  > Before a video even plays, TikTok servers give each video something called recommend scores. These are TikTok's calculations for how likely you are to skip a video, finish it, like it, open the comments or follow the creator.
- `[CAUSAL BRIDGE + CONCRETE RELATABLE EXAMPLES]`
  > But to get it right consistently, TikTok has to understand you in real time. And that's where these on-device models kick in. For example, one tracks your gyroscope and motion sensors to tell if you're walking, lying down, or sitting in a car. Another tracks your battery percentage, screen brightness, and whether you're on mute. And there are about 50 other variables. Even a message you type and then decide not to send gets collected, meaning every single batch of videos is picked for the state you're in at that exact moment.
- `[ESCALATION — Gets wilder!]`
  > And if TikTok thinks it's losing you, it quickly requests an emergency batch to pull you back in. There's even a model whose only job is to tell if you've dozed off.
- `[PEAK UNSETTLING TURN]`
  > What's particularly unsettling is that TikTok also scores how attractive you are. And when the person tested it, they found there was a significant negative bias against darker skin and older faces.
- `[MANDATORY "NOW..." CAVEAT + HISTORICAL RECEIPT + BALANCED CLOSER]`
  > Now, nobody knows what this data is being used for exactly, but many believe it isn't just for recommending videos. Because just in 2020, reports found that TikTok told its moderators to keep certain people off the For You page. That included anyone they think has ugly facial looks, a beer belly, or too many wrinkles, and even videos shot in slums. TikTok's reasoning was that the app needed to feel aspirational to attract new users, and those rules were just an early attempt to prevent bullying. But who knows what's going on behind the scenes?

---

## 4. SCIENCE FOR NORMAL HUMANS — `Fat-Killing Injection CBL-514` (`77s` | `279w` | `217 WPM`)
*Closest gold-standard match for "explain one complex mechanism to everyday people without sounding like a textbook."*

- `[HOOK + NAME]`
  > There's a new magic injection in Phase 3 trials that kills fat cells right where it goes in. It's called CBL-514.
- `[THE ONE-THING RULE — Instead of lecturing, isolate ONE fact!]`
  > And to see why it's different, you need to know one thing about fat. Which is that the number of fat cells you have stays roughly the same through your adult life, whether you're lean or obese.
- `[CONTRAST AGAINST EXISTING SOLUTIONS — "So when you..." → "does X, but..."]`
  > So when you diet or go on a GLP-1, those cells shrink all over your body, but they stay right there and they can fill back up. Liposuction does take them out, but that's surgery. Another drug, Kybella, is only approved for double chins. It works by bursting fat cells open, which spills their contents, causes inflammation, and carries risks like nerve injury.
- `[THE BREAKTHROUGH + REAL STAT]`
  > CBL-514 is gentler. It makes fat cells self-destruct through a controlled process called apoptosis. And it only acts where it's injected, so you could target your belly and leave everything else alone. In the Phase 2 trial, 69.6% of people lost at least 150ml of belly fat. And the side effects were mostly pain and swelling at the injection site that cleared up in about a week.
- `[MANDATORY "NOW..." CAVEAT → EARNED ZOOM-OUT]`
  > Now this isn't approved yet. The trial was small and nobody knows what happens long term when your body has fewer fat cells to store fat in, and Phase 3 results from a few hundred people aren't expected until 2027. Now GLP-1s shrink you everywhere, which is how you get that deflated skinny look, and the company plans to test CBL-514 alongside them — so after GLP-1s, this could be a new miracle drug that lets you choose your shape.

---

## 5. HARD ENGINEERING CHAIN — `SpaceX Starship Orbit Catch` (`83s` | `324w` | `234 WPM`)
*Gold-standard lesson in causal `"Because / Which is why"` glue — ZERO disconnected sentences.*

- `[HOOK + CONTRAST + 4-WORD PUNCH]`
  > SpaceX just caught a Starship returning from orbit. You've seen them catch the booster before, but this was the ship. And that's a much harder problem. The reason is speed.
- `[CAUSAL CHAIN — Every sentence flows out of the previous sentence's ending]`
  > The booster only goes part of the way up, so it comes back at around 5,000 kilometers per hour. The ship returns from orbit at around 27,000 kilometers per hour. And because energy increases with the square of speed, it has more than 20 times as much energy to get rid of. It gets rid of that energy by falling belly first, letting the air do the braking. That braking generates intense heat, which is why the belly is covered in thousands of ceramic tiles that withstand temperatures of over 1,000 degrees Celsius. On this flight, many of those tiles had a new curved shape designed to keep heat out of the gaps between them.
- `[CHAPTER PIVOT + STEP-BY-STEP RECEIPTS]`
  > Surviving the heat is only half the job, because the ship also has to reach one exact tower in Texas. That's why it stayed in orbit for 22 and a half hours. As Earth rotated beneath it, the ship had to wait until the launch site lined up with its return path. Then a 10-second engine burn dropped it out of orbit and four flaps steered it across northern Mexico, making this the first Starship to re-enter over land. In the final 20 seconds or so, it fired its engines, flipped upright, and the tower's arms closed around two small fittings just below its front flaps.
- `[HONEST CAVEAT → CALM AWE CLOSER]`
  > Until now, every ship that survived re-entry had ended up in the ocean. The booster on this flight did too after running short on fuel, so catching both halves on the same flight is still a milestone to come. But a spaceship just returned from orbit and was caught by the same tower it launched from. And somehow Elon Musk and SpaceX make this astronomically difficult engineering challenge look effortless.

---

## 6. SCALE MATH BREAKDOWN — `SpaceX Shares` (`45s` | `161w` | `216 WPM`)
- `[HOOK + BRIDGE]` Elon Musk just promised to give SpaceX shares to every kid in America. So let's do the math.
- `[STEP-BY-STEP NUMBERS]` There are about 72 million kids under 18 in the US. One share each is 72 million shares. SpaceX closed at $146 on Friday. So that's roughly $10.5 billion.
- `[THE TURN]` That sounds enormous. But Elon owns about 4.8 billion SpaceX shares. So this whole giveaway is around 1.5% of his stake.
- `[STRATEGIC MEANING]` And it's also a really smart marketing move. 72 million kids means millions of American families with a real stake in Elon's success. When SpaceX wins, their kids win. That buys a lot of goodwill, a lot of belief in him, and a lot of people who want him to keep winning.
- `[EARNED CLOSER]` For about 1.5% of his shares, that's a lot of power. If he actually follows through, this would be one of the first times anyone handed real company ownership to tens of millions of children at once.

---

## 7. FAST DEV TOOL SHOWCASE (`Mode C`) — `Unslop` (`38s` | `149w` | `233 WPM`)
- `[OUTCOME HOOK]` Claude can now turn your ugly, vibe-coded apps into something that looks like a real designer made it with just one command.
- `[IDENTITY + SOCIAL PROOF]` This is Unslop, and it's a free, anti-AI-slop design skill built for Claude Code and Codex that already has crossed 13,000 stars on GitHub.
- `[2ND-PERSON STEPS]` You just install it and point it at your app or website, and it'll catch every tell-tale sign of AI design, from glowing purple gradients to emojis and uneven spacing. Then it'll pitch you a premium design direction that actually fits your product. Once you approve it, it'll rebuild every screen in nine steps just like a real designer would, fixing the spacing and colors first, then the fonts, icons, layout, and even animations.
- `[BONUS + POINTER]` Plus it can even generate hero images and visuals for your page through tools like the Higgsfield MCP. It's free down below, just check the pinned comment.
