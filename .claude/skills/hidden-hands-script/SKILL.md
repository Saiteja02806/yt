---
name: hidden-hands-script
description: HIDDEN HANDS LONG-FORM ONLY (pivoted 01 Dec 2026 to Telugu Indian Mythology & Classical Indian Past, 8-12 min, 16:9). Rules and pre-voice checklist for writing or revising a Hidden Hands Telugu long-form episode script (Tenali Ramakrishna, Vijayanagara court, Mahabharata/Ramayana/Puranas, Vikram-Betaal, Chanakya). Pairs with telugu-script (akshara timing, spoken vyavaharika Telugu), hidden-hands-longform-narration (short-film pacing & open loops), hidden-hands-ideas and hidden-hands-indian-cast. Never use for Panic Lab.
---

# Hidden Hands: Telugu Long-Form Mythology & Classical Past Script

Works with:
- `hidden-hands-ideas`: idea must score `14+/20` with verified epic/folklore lineage first.
- `telugu-script`: **mandatory** for spoken *vyavaharika* Telugu craft, front-loaded hooks (`≤ 20` aksharas), and timing checks (`te_count.py`).
- `hidden-hands-longform-narration`: short-film dramatic irony, plant-and-payoff threads, wordless sound beats, and chapter hooks.
- `hidden-hands-indian-cast`: every character's exact attire, traits, and emotion timeline written beside the script.

---

## 1. Runtime, Pace & Telugu Timing Targets (Long-Form 16:9)
- **Target Runtime:** **8 to 11 minutes** (clears YouTube `8:00+` mid-roll monetization with zero filler).
- **Spoken Telugu Pace:** ~`130–145` words/min (`~6.0–6.6` aksharas/sec including dramatic beats, character dialogue pauses, and SFX).
- **Word Budget:** `~1,100–1,450` spoken Telugu words (`~4,800–6,400` aksharas).
- **Chapter Structure (5–6 Acts):**
  - **Cold Open (`25–40 s`, `75–100` words):** Open *inside* the strangest visual moment in present tense. Zero spoilers about the final twist! Zero *"ఒకప్పుడు..."* (once upon a time) or *"ఈ వీడియోలో..."* filler!
  - **Act 1 — World, Hero & Stakes (`1.5–2 min`):** Establish the royal court / village, the hero's wit or vow, and the arrogant rival or impossible royal decree.
  - **Act 2 — The Rising Challenge / First Trap (`2 min`):** The rival sets a trap or mocks the hero publicly; the hero appears cornered.
  - **Act 3 — The Strange Move (`2–2.5 min`):** Hero executes an apparently foolish or mysterious plan; doubters laugh and think they've won (dramatic irony!).
  - **Act 4 — The Climax & Reversal (`1.5–2 min`):** The court / king confronts the hero; the hidden logic snaps into place and humbles the rival completely!
  - **Act 5 — Payoff Image & Sharp Closer (`30–45 s`):** Land on the ironic reversal, royal applause/smile, or a sharp single-line wisdom punch + optional viewer riddle. Never end with a preachy textbook sermon.

---

## 2. Period-Authentic Spoken Telugu Rules (Critical Upgrade!)
Follow `telugu-script` (Parts A–C), with **3 special rules for Indian Mythology & Classical Past**:
1. **Zero Modern English Anachronisms inside Ancient Scenes:**
   - Do **NOT** use modern English words like `ATM`, `account`, `plan`, `tension`, `shock`, `challenge`, `smart`, `boss`, `court case` inside 16th-century Vijayanagara or Mahabharata storytelling!
   - Use natural, vivid, **everyday spoken Telugu** that sounds timeless and effortless to 18–45 ears:
     - *plan* → ఎత్తుగడ / ఉపాయం
     - *tension / panic* → కంగారు / గుండె దడ
     - *shock* → దిమ్మతిరిగిపోయింది / నోట మాట రాలేదు
     - *challenge* → పందెం / సవాల్
     - *arrogant scholar* → గర్వంతో విర్రవీగే పండితుడు
     - *court / king* → ఆస్థానం / మహారాజు / సభ
     - *wisdom / wit* → తెలివి / సమయస్ఫూర్తి / చతురత
2. **Avoid Heavy Archaic Grandhika (Bookish) Monologues:**
   - Even in mythological/historical tales, the **narrator speaks warm, crisp, conversational Telugu** (*vyavaharika*): `చేశాడు`, `వెళ్ళాడు`, `నవ్వాడు`, `చెప్పాడు` — NEVER stiff `చేయుచున్నాడు / పలికెను / గావించెను` (except tiny 3–4 word authentic royal greetings like *"మహారాజా, జయమగుగాక!"* in character dialogue for flavor!).
3. **Short Character Dialogue Lines Bring the Court Alive:**
   - Include `4–8` crisp, punchy spoken dialogue beats per episode (Tenali's deadpan wit, Tatacharya's smug scoff, Krishnadevaraya's booming royal decree) — max 10–14 words each, paired directly with facial expression swaps (`wit_smirk`, `royal_stern`, `smug_scoff`, `shock`).

---

## 3. Source Accuracy & Cultural Dignity Rules
- **Distinguish Scripture vs Folklore Clearly:**
  - **Epics/Puranas (Mahabharata, Ramayana, Bhagavatam):** Verify exact Parva/Kanda/characters before scripting. Never invent fake verses or swap characters.
  - **Folklore (Tenali Ramakrishna, Vikram-Betaal, Birbal):** Stay faithful to the beloved classic Telugu version; frame honestly as cherished *తెలుగు జానపద / ఆస్థాన కథలు* (classic court tales), never fabricate fake historical dates.
- **Sacred Dignity Rule:** Deities are spoken of and staged with warmth, grace, and awe — never slapstick mockery.
- **No Unnecessary Year Labels:** Follow the channel rule — show the 16th-century Vijayanagara / ancient epic era through architecture, silk garments, oil lamps, and palanquins rather than lecturing dates in the opening.

---

## 4. Visual & Emotion Script Markup (Mandatory Before Voicing)
Every beat in the script MUST include:
- `[SCENE · Set | Cast & Expressions | Key Action/Prop]` — one clear visual action per beat so the 3D animator never guesses what is on screen.
- `[BEAT: sound]` — `3–5` wordless 1–2s sound peaks per long-form episode (royal trumpet *kommu*, temple bell, water splash, court gasp, laugh!).
- **Emotion Timeline Table** beside the script (`hidden-hands-indian-cast` §5): every character on screen changes expression on the triggering Telugu word!

---

## 5. Pre-Voice Checklist (Run Every Time)
- [ ] Idea scored `14+/20` in `ideas/hidden-hands/` with verified epic/folklore lineage.
- [ ] Cold open `≤ 40 s` (`≤ 100` words), drops straight into a strange visual moment, **zero twist spoilers**.
- [ ] Measured spoken length fits `8–11 min` (`~1,100–1,450` Telugu words; hook `≤ 20` aksharas via `te_count.py`).
- [ ] **Period-language check:** Zero modern English slang (`shock/plan/tension/boss`) AND zero stiff textbook *grandhika* narration.
- [ ] Every act ends on an open curiosity hook pulling cleanly into the next act.
- [ ] **Dignity check:** Deities portrayed serenely/respectfully; comic shock/greed kept on rivals/mortals.
- [ ] Every scene maps to concrete 3D Indian sets, authentic attire (`hidden-hands-indian-cast`), and physical props.
- [ ] User approves the full Telugu script text before generating voiceover.
