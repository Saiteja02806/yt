"""Tungsten fake gold Short, TELUGU sound mix (user voice sai, script v4). Adapted from Ep 11 mix_te.py: (user voice sai, script v8). Built from robots mix_robots.py. (same method as Ep 14 mix_ep14_audio.py, user-approved):
voice + spot effects on their action frames (3 tiers: hero hits, story foley, textures) + room beds + music,
ducked under Mike's Telugu voice, two-pass master to -14 LUFS / -1 dBTP, muxed into the picture.
No laugh / comedy sounds (user, 29 Nov 2026). Effects: D:/robots-work/sfx (gen_sfx.py + proven Ep 8/11/14 hits).
usage: python mix_robots.py [picture.mp4] [--audit]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
SFX = Path("D:/tungsten-work/sfx")
E11 = Path("C:/Users/chund/OneDrive/Desktop/yt/episode-11-casino/sfx")
E14 = Path("D:/ep14-render/sfx"); RB = Path("D:/robots-work/sfx")
VOICE = Path("D:/tungsten-work/public/audio/vo_te.mp3")
WORDS = Path("D:/tungsten-work/voice/stt_final.json")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
PIC = Path(args[0] if args else "D:/tungsten-work/final_picture.mp4")
OUT_WAV = Path("D:/tungsten-work/mix_pre.wav")
MASTER = Path("D:/tungsten-work/mix.wav")
OUT_MP4 = PIC.with_name(PIC.stem.replace("_picture", "") + "_with_sound.mp4")
LIB = {  # proven cinematic hits + music cues from earlier episodes
    "hit_deep": Path("D:/ep14-render/sfx/hit_deep.mp3"), "swell_rev": Path("D:/ep14-render/sfx/swell_rev.mp3"),
    "music_act1": Path("D:/ep14-render/sfx/music_sneaky.mp3"), "music_act2": Path("D:/robots-work/sfx/music_act2.mp3"),
}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def db(x): return 10 ** (x / 20)
def norm_peak(x, p=-1.0): return x * db(p) / (np.abs(x).max() or 1.0)
def norm_rms(x, r=-20.0): return x * db(r) / (np.sqrt(np.mean(x ** 2)) or 1e-6)


def onset(x, thr_db=-24.0):
    m = np.abs(x).max(1); p = m.max() or 1.0
    return np.argmax(m > p * db(thr_db)) / SR


def fade(x, fi=0.01, fo=0.08):
    n = len(x); a = min(n, int(fi * SR)); b = min(n, int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def lowpass(x, hz=4000):
    from scipy.signal import butter, sosfiltfilt
    return sosfiltfilt(butter(4, hz, btype="low", fs=SR, output="sos"), x, axis=0).astype(np.float32)


voice = load(VOICE)
_sp = np.abs(voice).max(1) > 0.02
voice *= db(-17.0) / (np.sqrt(np.mean(voice[_sp] ** 2)) + 1e-9)   # bring the speech to a standard level first (raw take is quiet)
voice = np.clip(voice, -0.99, 0.99)
N = int(62.6 * SR)
vo = np.zeros((N, 2), np.float32); vo[:min(N, len(voice))] = voice[:N]

# speech envelope -> ducking (80 ms attack / 300 ms release)
mono = np.abs(vo).mean(1); win = int(0.05 * SR)
env = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, mode="same"))
active = (env > db(-38) * (np.abs(vo).max() or 1)).astype(np.float32)
hop = SR // 1000; act_ms = active[: N // hop * hop].reshape(-1, hop).max(1)
sm = np.zeros_like(act_ms); v = 0.0
for i, t in enumerate(act_ms):
    v += (t - v) * (1 / 80 if t > v else 1 / 300); sm[i] = v
speech = np.pad(np.clip(np.repeat(sm, hop), 0, 1), (0, N - len(sm) * hop), mode="edge")[:, None]
def duck(p, s): return db(p) * (1 - speech) + db(s) * speech

# ------------------------------------------------------------------ spot effects, timed to the shot plan / voice words
LIB.update({"whoosh_soft": E11 / "whoosh_soft.mp3", "mystery_hit": E11 / "mystery_hit.mp3", "dun_hit": E11 / "dun_hit.mp3",
            "steps": E14 / "boots_walk.mp3", "shine_ting": E14 / "shine_ting.mp3", "twist_boom": E14 / "twist_boom.mp3",
            "cash_ching": RB / "cash_ching.mp3", "bed_factory": RB / "bed_factory.mp3", "music_act1": E14 / "music_sneaky.mp3"})
HERO = {"hit_deep", "dun_hit", "drill_screech", "twist_boom"}
REL = dict(hit_deep=1, swell_rev=-8, dun_hit=0, drill_screech=-3, twist_boom=0, drill_whir=-7, scale_beep=-8, xrf_beep=-3, magnet_clack=-7,
           bar_set=-6, briefcase_open=-9, ultra_ping=-6, echo_alarm=-5, mystery_hit=-5, steps=-13, shine_ting=-8, cash_ching=-7, whoosh_soft=-10)
SPOTS = [
    ("xrf_beep", 0.15, "onset"), ("scale_beep", 0.75, "onset"), ("drill_screech", 1.5, "start"), ("hit_deep", 1.54, "onset"),
    ("steps", 5.25, "start"), ("briefcase_open", 7.3, "onset"),
    ("bar_set", 8.35, "onset"), ("scale_beep", 10.2, "onset"), ("magnet_clack", 12.2, "onset"),
    ("xrf_beep", 13.75, "onset"), ("shine_ting", 15.1, "onset"), ("cash_ching", 17.7, "onset"),
    ("bar_set", 19.55, "onset"), ("bar_set", 20.1, "onset"), ("bar_set", 20.65, "onset"), ("bar_set", 21.2, "onset"), ("bar_set", 21.75, "onset"), ("bar_set", 22.3, "onset"),
    ("mystery_hit", 24.85, "onset"), ("drill_whir", 29.9, "start"), ("drill_whir", 32.0, "start"),
    ("drill_screech", 33.6, "start"), ("hit_deep", 33.7, "onset"), ("twist_boom", 36.6, "onset"),
    ("bar_set", 42.3, "onset"), ("xrf_beep", 46.45, "onset"), ("dun_hit", 54.3, "onset"),
    ("ultra_ping", 56.1, "onset"), ("ultra_ping", 57.2, "onset"), ("ultra_ping", 58.3, "onset"), ("ultra_ping", 59.4, "onset"),
    ("echo_alarm", 60.55, "onset"), ("dun_hit", 61.62, "onset"),
]
WHOOSH = [3.3, 22.7, 26.6, 36.6, 55.3]
SILENCE = [(33.55, 34.6)]   # music + beds drop under the screech

cache = {}
def get(name):
    if name not in cache:
        src = LIB.get(name) or SFX / f"{name}.mp3"
        cache[name] = norm_peak(load(src))
    return cache[name]

VOICE_DB = 20 * np.log10(np.sqrt(np.mean(voice[np.abs(voice).max(1) > 0.02] ** 2)) + 1e-9)
def level(x, rel):
    w = int(0.25 * SR); e = (x ** 2).mean(1)
    r = np.sqrt(np.convolve(e, np.ones(w) / w, mode="valid").max()) if len(x) > w else np.sqrt(e.mean())
    return x * db(VOICE_DB + rel) / (r + 1e-9)
def place(buf, x, t, g=0.0):
    i = int(max(0.0, t) * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[: j - i] * db(g)

spot = np.zeros((N, 2), np.float32); hero = np.zeros((N, 2), np.float32)
LEN = {"drill_screech": 1.0, "drill_whir": 2.1, "steps": 2.6}
for name, t, al in SPOTS:
    x = get(name).copy()
    if name in LEN: x = x[: int(LEN[name] * SR)]
    if name == "drill_screech" and t > 30: x = get(name).copy()[: int(1.05 * SR)]
    x = level(fade(x, 0.005, 0.12), REL.get(name, -9))
    if al == "onset": t -= onset(x)
    place(hero if name in HERO else spot, x, t)
for t in WHOOSH:
    place(spot, level(fade(get("whoosh_soft").copy()), REL["whoosh_soft"]), t - 0.12)

# ------------------------------------------------------------------ room beds
BEDS = [("shop_bed", 0.0, 22.7), ("street_bed", 22.7, 26.6), ("bed_factory", 26.6, 36.6), ("vault_bed", 36.6, 62.6)]
BED_GAIN = {"vault_bed": -4.0}
beds = np.zeros((N, 2), np.float32)
for name, t0, t1 in BEDS:
    x = lowpass(norm_rms(load(LIB.get(name, SFX / f"{name}.mp3")), -22.0), 5000)
    L = int((t1 - t0) * SR); seg = np.tile(x, (int(np.ceil(L / len(x))) + 1, 1))[:L].copy()
    place(beds, fade(seg, 0.25, 0.25), t0, BED_GAIN.get(name, 0.0))

# ------------------------------------------------------------------ music: act 1 up to the drill, act 2 after the reveal
def loop_cue(name):
    m = norm_rms(load(LIB.get(name, SFX / f"{name}.mp3")), -20.0); xf = int(1.5 * SR); tt = np.linspace(0, np.pi / 2, xf)[:, None]
    return np.concatenate([m[xf:-xf], m[-xf:] * np.cos(tt) + m[:xf] * np.sin(tt)])
music = np.zeros((N, 2), np.float32)
a1 = loop_cue("music_act1"); a2 = loop_cue("music_act2")
L = int(33.55 * SR); seg = np.tile(a1, (int(np.ceil(L / len(a1))) + 1, 1))[:L].copy(); place(music, fade(seg, 0.6, 0.05), 0.0)
L = int((62.6 - 34.6) * SR); seg = np.tile(a2, (int(np.ceil(L / len(a2))) + 1, 1))[:L].copy(); place(music, fade(seg, 0.8, 1.2), 34.6)

gate = np.ones((N, 1), np.float32); ramp = int(0.02 * SR)
for s0, s1 in SILENCE:
    g0, g1 = int(s0 * SR), int(s1 * SR); gate[g0:g1] = 0.0
    gate[g0 - ramp:g0, 0] = np.linspace(1, 0, ramp); gate[g1:g1 + ramp, 0] = np.linspace(0, 1, ramp)
MUS = music * duck(-13.0, -24.0) * gate
BED = beds * duck(-15.0, -25.0) * gate
premix = vo + spot * duck(0.0, -4.5) + hero + BED + MUS
knee = 0.86; a_ = np.abs(premix); over = a_ > knee
premix[over] = np.sign(premix[over]) * (knee + (1 - knee) * np.tanh((a_[over] - knee) / (1 - knee)))
premix *= 0.96 / max(1.0, float(np.abs(premix).max()))
with wave.open(str(OUT_WAV), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(premix, -1, 1) * 32767).astype(np.int16).tobytes())

r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(OUT_WAV), "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rindex("{"): r.stderr.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.79:level=false")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT_WAV), "-af", af, "-ar", "48000", str(MASTER)], check=True)
if PIC.exists():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(PIC), "-i", str(MASTER), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(OUT_MP4)], check=True)
    print("MIX DONE", OUT_MP4)

# voice clarity: in every 0.5 s window with speech, voice >= 12 dB above music + beds
words = [w for w in json.load(open(WORDS, encoding="utf-8"))["words"] if w["type"] == "word"]
rest = MUS + BED; bad = []
for k in range(0, N - SR // 2, SR // 2):
    t0_, t1_ = k / SR, k / SR + 0.5
    if sum(max(0.0, min(t1_, w_["end"]) - max(t0_, w_["start"])) for w_ in words) < 0.3: continue
    v_ = np.sqrt(np.mean(vo[k:k + SR // 2] ** 2)) + 1e-9; r_ = np.sqrt(np.mean(rest[k:k + SR // 2] ** 2)) + 1e-9
    if 20 * np.log10(v_ / r_) < 12: bad.append((round(t0_, 1), round(20 * np.log10(v_ / r_), 1)))
print("VOICE CLARITY", "pass" if not bad else f"{len(bad)} windows below 12 dB: {bad[:12]}")
if "--audit" in sys.argv:
    fin = spot * duck(0.0, -4.5) + hero; TEX = {"steps", "drill_whir"}
    nbad = 0
    for name, t, al in SPOTS:
        L = len(get(name)); k0 = int(max(0, t - 0.1) * SR); k1 = min(N, k0 + L); w = int(0.25 * SR); best = (-180, k0)
        for k in range(k0, max(k0 + 1, k1 - w), int(0.05 * SR)):
            e = 20 * np.log10(np.sqrt(np.mean(fin[k:k + w] ** 2)) + 1e-9)
            if e > best[0]: best = (e, k)
        e, k = best; vv = 20 * np.log10(np.sqrt(np.mean(vo[k:k + w] ** 2)) + 1e-9)
        need = vv - (20 if name in TEX else (6 if name in HERO else 14)); ok = e >= need; nbad += 0 if ok else 1
        print(f"{name:15s} t={t:6.2f} effect {e:6.1f} voice {vv:6.1f} {'ok' if ok else 'TOO QUIET'}")
    print("EFFECTS AUDIBLE", "pass" if nbad == 0 else f"{nbad} too quiet")
