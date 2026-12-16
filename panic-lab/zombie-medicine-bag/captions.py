# Panic Lab zombie Short: captions from Mike's word timings, the Binance way
# (1-3 words per cue, break at punctuation and pauses, never end a cue on a small word).
# Input: narration_mike.json (ElevenLabs character alignment). Output: captions.json + captions.srt
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
import sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "narration_mike_v2.json"   # v2 = the timed, section-built read
al = json.load(open(os.path.join(HERE, SRC)))
ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]

# characters -> words with start/end times
W, cur, a = [], "", None
for c, s, e in zip(ch, st, en):
    if c.isspace():
        if cur:
            W.append((a, b, cur))
        cur, a = "", None
        continue
    if a is None:
        a = s
    cur += c
    b = e
if cur:
    W.append((a, b, cur))
W = [w for w in W if not (w[2].startswith('[') or w[2].endswith(']'))]   # drop audio tags like [whispers]

# Caption breaks set by hand at natural phrase points (1-3 words each), mapped onto the word timings in order.
# (The automatic splitter made cues like "the bag last / night," and "You run / too.")
CHUNKS = """Your house | is surrounded | by zombies. | You have | a high fever. | And your medicine | is outside. |
It's lying | in the yard, | twenty steps | from your door. |
Zombies | can't see well. | But they hear | everything. | One sound, | and they | all come. |
So how do | you get it? | You take | your phone. | You set | a timer | for ten seconds. | And you | throw it | as far as | you can. |
It lands | across the street. | Then it | starts to ring. | Every zombie | turns. | And they walk | toward the sound. |
The yard | is empty. | Now you go. | Ten steps. | Fifteen. | Twenty. | You grab | the bag. |
Then the ringing | stops. | Silence. | Now the only | sound out here | is you. | Every zombie | turns around. | And they run. |
You run too. | Twenty steps | back to | the door. | Ten. | Five. | You fall inside | and slam | the door. | Hands hit | the other side. |
You made it. | Just."""
chunks = [c.strip() for c in CHUNKS.replace(chr(10), " ").split("|") if c.strip()]
norm = lambda x: "".join(ch for ch in x.lower() if ch.isalnum())
cues, k = [], 0
for c in chunks:
    n = len(c.split())
    ws = W[k:k + n]
    assert norm(" ".join(w[2] for w in ws)) == norm(c), (c, [w[2] for w in ws])
    cues.append([ws[0][0], ws[-1][1], c])
    k += n
assert k == len(W), "chunks do not cover every spoken word"
for i in range(len(cues) - 1):
    if cues[i + 1][0] - cues[i][1] < 0.3:
        cues[i][1] = max(cues[i][1], cues[i + 1][0] - 0.01)
# "Silence." stays on screen through the pause that follows it
for i, c in enumerate(cues):
    if c[2].lower().startswith("silence") and i + 1 < len(cues):
        c[1] = cues[i + 1][0] - 0.01


def ts(t):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"


open(os.path.join(HERE, "captions.srt"), "w", encoding="utf-8").write("\n".join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n" for i, (a, b, t) in enumerate(cues)))
json.dump([[round(a, 3), round(b, 3), t] for a, b, t in cues], open(os.path.join(HERE, "captions.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
print(len(W), "words,", len(cues), "cues; longest", max(len(c[2].split()) for c in cues), "words")
for c in cues:
    print(f"{c[0]:6.2f} {c[1]:6.2f}  {c[2]}")

# .ass version with the exact 1080x1920 canvas (Binance style: Arial Bold 64 px, white, black outline, top at y = 1320)
def ats(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Arial,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0.5,0,1,5,0,8,40,40,1320,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "".join(f"Dialogue: 0,{ats(a)},{ats(b)},Cap,,0,0,0,,{t}\n" for a, b, t in cues)
open(os.path.join(HERE, "captions.ass"), "w", encoding="utf-8").write(ass)
print("captions.ass written")
