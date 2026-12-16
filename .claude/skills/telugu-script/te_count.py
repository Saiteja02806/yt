# Telugu script timer (25 Nov 2026). Counts aksharas (Telugu syllables) per numbered line and estimates the
# spoken time at our measured pace: 6.6 aksharas/s (Mike, Telugu, gaps capped at 0.25 s, x1.18; measured on the
# oil tanks Telugu voice: 520 aksharas, median 5.6/s raw).
# Flags: the hook over 3.0 s, any SENTENCE over 4.5 s (a line may hold several short fragments), any line over 7 s,
# a story over the time budget.
# Usage: python te_count.py <script.md> ["## Section header"] [budget_seconds]
import re, sys
sys.stdout.reconfigure(encoding="utf-8")
RATE = 6.6
def aksharas(s):
    n = 0
    for i, c in enumerate(s):
        o = ord(c)
        if 0x0C05 <= o <= 0x0C14: n += 1                                    # independent vowels
        elif 0x0C15 <= o <= 0x0C39 and (s[i + 1] if i + 1 < len(s) else "") != "్": n += 1   # consonants not joined by a virama
    return n
path = sys.argv[1]; head = sys.argv[2] if len(sys.argv) > 2 else None; budget = float(sys.argv[3]) if len(sys.argv) > 3 else 62
md = open(path, encoding="utf-8").read()
if head: md = md.split(head, 1)[1]
lines = []
for l in md.splitlines():
    m = re.match(r"^(\d+)\.\s+(.*)", l)
    if m: lines.append((int(m.group(1)), m.group(2)))
    elif lines and l.startswith("## "): break
total = 0; bad = 0
for n, l in lines:
    a = aksharas(l); s = a / RATE; total += s
    flag = ""
    sents = [x for x in re.split(r"[.!?]", l) if x.strip()]
    longest = max(aksharas(x) for x in sents) / RATE if sents else 0
    if n == 1 and s > 3.0: flag = "  <-- HOOK OVER 3 s: cut it"; bad += 1
    elif longest > 4.5: flag = f"  <-- a sentence runs {longest:.1f} s: split into fragments"; bad += 1
    elif s > 7.0: flag = "  <-- the line runs over 7 s: cut words"; bad += 1
    print(f"{n:2d}. {a:3d} aks  {s:4.1f} s{flag}   {l[:48]}")
print(f"TOTAL {total:.1f} s (+{0.25 * (len(lines) - 1):.1f} s pauses) vs budget {budget} s  |  {bad} line(s) flagged")
if total + 0.25 * (len(lines) - 1) > budget: print("OVER BUDGET: cut words, not beats")
