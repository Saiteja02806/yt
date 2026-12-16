"""Assemble Mike's segments into one narration track, plus .srt captions and a cue sheet."""
import csv, json, re, subprocess, wave
import numpy as np

SR = 44100
GAP = 0.35
segs = json.load(open("segments.json", encoding="utf-8"))

for k in range(1, 1 + sum(1 for s in segs if s[0] == "speech")):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"S{k:02d}.mp3", "-ac", "1", "-ar", str(SR), f"S{k:02d}.wav"], check=True)


def load(p):
    w = wave.open(p)
    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768


PHRASES = [
    ("six point three billion dollars", "$6.3 billion"), ("about eighteen dollars", "about $18"),
    ("twenty minutes", "20 minutes"), ("one and a half billion dollars", "$1.5 billion"),
    ("one and a half billion", "$1.5 billion"), ("close to a billion dollars", "close to $1 billion"),
    ("eighty-one million dollars", "$81 million"), ("twenty-million-dollar", "$20 million"),
    ("e-i-p seventy-seven oh two", "EIP-7702"), ("x-r-p", "XRP"), ("u-s-d-c", "USDC"),
    ("fifty", "50"), ("three minutes and twenty-four seconds", "3 minutes and 24 seconds"),
    ("three point eight billion dollars", "$3.8 billion"),
    ("three hundred and twenty-five million dollars", "$325 million"),
    ("two hundred and eighty-five million", "$285 million"), ("forty million dollars", "$40 million"),
    ("one point seven seven billion dollars", "$1.77 billion"),
    ("eight hundred and twenty-five million", "$825 million"), ("two point eight billion", "$2.8 billion"),
    ("two point four billion dollars", "$2.4 billion"), ("ninety-eight percent", "98%"),
    ("october twentieth", "October 20"), ("the twenty-eighth", "the 28th"), ("the twenty-ninth", "the 29th"),
    ("five past four", "4:05"), ("four-twenty", "4:20"), ("fourteen minutes past five", "5:14"),
    ("november first", "November 1"), ("november third", "November 3"),
    ("sri lankan", "Sri Lankan"), ("new york", "New York"), ("deutsche bank", "Deutsche Bank"),
    ("tornado cash", "Tornado Cash"), ("trm labs", "TRM Labs"), ("kim yo jong", "Kim Yo Jong"),
    ("richard teng", "Richard Teng"), ("secret service", "Secret Service"), ("sky mavis", "Sky Mavis"),
    ("axie infinity", "Axie Infinity"), ("north korean", "North Korean"), ("north korea", "North Korea"),
    ("ronin bridge", "Ronin bridge"),
]
norm = lambda w: re.sub(r"[^\w'-]", "", w).lower()
PH = sorted([([norm(t) for t in sp.split()], sh) for sp, sh in PHRASES], key=lambda x: -len(x[0]))


def merge(words):
    out, k = [], 0
    while k < len(words):
        for toks, shown in PH:
            seg = words[k:k + len(toks)]
            if len(seg) == len(toks) and [norm(w[0]) for w in seg] == toks:
                last = seg[-1][0]
                tail = last[len(last.rstrip(".,!?:;")):]
                lead = "" if not seg[0][0][:1].isupper() or shown[:1] in "$0123456789" else ""
                text = shown[:1].upper() + shown[1:] if seg[0][0][:1].isupper() and shown[:1].isalpha() else shown
                out.append((text + tail, seg[0][1], seg[-1][2])); k += len(toks); break
        else:
            out.append(words[k]); k += 1
    return out


def words_of(al, offset, s0):
    words, cur, ws, last = [], "", None, None
    for c, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace():
            if cur:
                words.append((cur, ws, last)); cur = ""
        else:
            if not cur:
                ws = a
            cur += c; last = b
    if cur:
        words.append((cur, ws, last))
    return [(w, a - s0 + offset, b - s0 + offset) for w, a, b in words]


pieces, allwords, cues, t, k = [], [], [], 0.4, 0
for i, s in enumerate(segs):
    if s[0] == "speech":
        k += 1
        x = load(f"S{k:02d}.wav"); al = json.load(open(f"S{k:02d}.json"))
        s0, s1 = al["character_start_times_seconds"][0], al["character_end_times_seconds"][-1]
        pieces.append((t, x[int(s0 * SR): int(s1 * SR) + int(0.1 * SR)]))
        ws = words_of(al, t, s0)
        allwords.append(ws)
        cues.append(("narration", f"S{k:02d}", t, t + (s1 - s0), s[1][:70]))
        t += (s1 - s0)
        nxt = segs[i + 1][0] if i + 1 < len(segs) else None
        if nxt == "speech":
            t += GAP
    elif s[0] == "pause":
        t += s[1]
    elif s[0] == "card":
        t += 0.3
        cues.append(("card", "-", t, t + s[2], s[1]))
        t += s[2] + 0.3
total = t + 0.5

mix = np.zeros(int(total * SR) + SR)
for t0, seg in pieces:
    i = int(t0 * SR); mix[i:i + len(seg)] += seg
mix = mix[: int(total * SR)]
mix *= 0.89 / np.abs(mix).max()
with wave.open("narration.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())


def fmt(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def wrap(ws, width=32):
    out, line = [], ""
    for w in ws:
        if line and len(line) + 1 + len(w) > width:
            out.append(line); line = w
        else:
            line = (line + " " + w).strip()
    out.append(line)
    return out


subs = []
for words in allwords:
    words = merge(words)
    chunks, cur = [], []
    for w in words:
        if cur and len(" ".join(x[0] for x in cur + [w])) > 62:
            cut = None
            for j in range(len(cur) - 1, 0, -1):
                if re.search(r"[,.!?:]$", cur[j - 1][0]) and len(" ".join(x[0] for x in cur[:j])) >= 15:
                    cut = j; break
            if cut is None:
                cut = len(cur)
                while cut > 1 and len(" ".join(x[0] for x in cur[cut:] + [w])) < 16:
                    cut -= 1
            chunks.append(cur[:cut]); cur = cur[cut:]
        cur.append(w)
        if re.search(r"[.!?]$", w[0]) and len(" ".join(x[0] for x in cur)) >= 18:
            chunks.append(cur); cur = []
    if cur:
        if chunks and len(" ".join(x[0] for x in cur)) < 14 and len(" ".join(x[0] for x in chunks[-1] + cur)) <= 66:
            chunks[-1] += cur
        else:
            chunks.append(cur)
    for ch in chunks:
        subs.append([ch[0][1], max(ch[-1][2] + 0.2, ch[0][1] + 1.0), "\n".join(wrap([x[0] for x in ch]))])
for i in range(len(subs) - 1):
    subs[i][1] = min(subs[i][1], subs[i + 1][0] - 0.04)
open("captions.srt", "w", encoding="utf-8").write(
    "\n".join(f"{i + 1}\n{fmt(a)} --> {fmt(b)}\n{body}\n" for i, (a, b, body) in enumerate(subs)))

with open("cue-sheet.csv", "w", newline="", encoding="utf-8") as f:
    wr = csv.writer(f)
    wr.writerow(["type", "segment", "start", "end", "seconds", "text (first 70 characters)"])
    for typ, sid, a, b, txt in cues:
        wr.writerow([typ, sid, fmt(a)[:-4], fmt(b)[:-4], f"{b - a:.1f}", txt])

nwords = sum(len(w) for w in allwords)
print(json.dumps({"total": f"{int(total // 60)}:{int(total % 60):02d}", "seconds": round(total, 1), "words": nwords,
                  "wpm": round(nwords / (total / 60), 1), "captions": len(subs)}))
