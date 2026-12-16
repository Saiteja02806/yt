"""8-billion-robots Short sound mix (same method as Ep 14 mix_ep14_audio.py, user-approved):
voice + spot effects on their action frames (3 tiers: hero hits, story foley, textures) + room beds + music,
ducked under Mike's Telugu voice, two-pass master to -14 LUFS / -1 dBTP, muxed into the picture.
No laugh / comedy sounds (user, 29 Nov 2026). Effects: D:/robots-work/sfx (gen_sfx.py + proven Ep 8/11/14 hits).
usage: python mix_robots.py [picture.mp4] [--audit]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
SFX = Path("D:/robots-work/sfx")
VOICE = Path("D:/robots-work/audio/robots_vo.mp3")
WORDS = Path("D:/robots-work/audio/stt.json")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
PIC = Path(args[0] if args else "D:/robots-work/three/final_picture.mp4")
OUT_WAV = Path("D:/robots-work/sfx/mix_pre.wav")
MASTER = Path("D:/robots-work/sfx/mix.wav")
OUT_MP4 = PIC.with_name(PIC.stem.replace("_picture", "") + "_with_sound.mp4")
YT = Path(r"C:\Users\chund\OneDrive\Desktop\yt")
LIB = {  # proven cinematic hits from earlier episodes
    "hit_deep": Path("D:/ep14-render/sfx/hit_deep.mp3"), "swell_rev": Path("D:/ep14-render/sfx/swell_rev.mp3"),
    "riser_long": Path("D:/ep14-render/sfx/riser_long.mp3"), "twist_boom": Path("D:/ep14-render/sfx/twist_boom.mp3"),
    "bass_hit": YT / "episode-08-wallace/sfx/bass_hit.mp3", "whoosh_soft": YT / "episode-11-casino/sfx/whoosh_soft.mp3",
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
N = int(44.5 * SR)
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
HERO = {"hit_deep", "meter_slam", "twist_boom", "power_down_big", "bass_hit"}
REL = dict(hit_deep=2, swell_rev=-8, servo_sync=-2, screens_on=-4, whoosh_soft=-10, counter_roll=-12, counter_lock=-6,
           meter_slam=2, bass_hit=-3, spark_crackle=-8, charge_rise=-13, warning_beep=-7, power_down=-6, power_down_big=1,
           riser_long=-9, twist_boom=2, robot_happy=-6, clock_fast=-11, paper_slide=-5, paper_flutter=-8, cash_ching=-4,
           shoulder_tap=-3, sizzle=-11, chair_spin=-8, book_close=-2)
SPOTS = [
    ("swell_rev", 1.2, "start"), ("hit_deep", 2.38, "onset"), ("servo_sync", 2.36, "onset"), ("screens_on", 2.45, "onset"),
    ("counter_roll", 4.1, "start"), ("counter_lock", 5.12, "onset"), ("counter_lock", 6.32, "onset"),
    ("meter_slam", 10.70, "onset"), ("bass_hit", 10.70, "onset"), ("spark_crackle", 11.5, "start"),
    ("charge_rise", 12.4, "start"), ("warning_beep", 15.42, "onset"),
    ("power_down", 18.54, "onset"), ("power_down", 18.88, "onset"), ("power_down", 19.22, "onset"),
    ("power_down_big", 19.56, "onset"), ("bass_hit", 19.56, "onset"),
    ("riser_long", 21.5, "start"), ("twist_boom", 23.72, "onset"), ("robot_happy", 23.95, "onset"),
    ("clock_fast", 24.5, "start"), ("paper_slide", 27.35, "start"), ("paper_flutter", 28.1, "start"),
    ("cash_ching", 29.18, "onset"), ("cash_ching", 29.92, "onset"), ("cash_ching", 30.62, "onset"),
    ("hit_deep", 32.68, "onset"), ("shoulder_tap", 33.05, "onset"),
    ("sizzle", 40.45, "start"), ("chair_spin", 41.5, "start"), ("book_close", 42.95, "onset"),
]
WHOOSH = [3.4, 7.2, 10.2, 16.3, 20.3, 29.0, 37.6, 40.4, 41.5, 42.4]
SILENCE = [(19.62, 20.3), (32.4, 32.68)]   # music + beds cut for the blackout and the twist

cache = {}
def get(name):
    if name not in cache:
        src = LIB.get(name) or SFX / f"{('power_down' if name == 'power_down_big' else name)}.mp3"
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
for name, t, al in SPOTS:
    x = get(name).copy()
    if name == "riser_long": x = x[: int((23.70 - t) * SR)]
    x = level(fade(x, 0.005, 0.04 if name == "riser_long" else 0.12), REL.get(name, -9))
    if name in ("cash_ching", "screens_on", "warning_beep", "counter_lock", "robot_happy"): x = lowpass(x, 8000)
    if al == "onset": t -= onset(x)
    place(hero if name in HERO else spot, x, t)
for t in WHOOSH:
    place(spot, level(fade(get("whoosh_soft").copy()), REL["whoosh_soft"]), t - 0.12)

# ------------------------------------------------------------------ room beds
BEDS = [("bed_city", 0.0, 3.4), ("crowd_murmur", 3.4, 7.2), ("bed_city", 7.2, 10.2), ("bed_hum", 10.2, 16.3),
        ("bed_night_city", 16.3, 20.3), ("bed_factory", 20.3, 29.0), ("bed_shop", 29.0, 32.4), ("bed_office", 32.4, 37.6),
        ("bed_idle", 37.6, 40.4), ("bed_office", 41.5, 42.4), ("bed_idle", 42.4, 44.5)]
beds = np.zeros((N, 2), np.float32)
for name, t0, t1 in BEDS:
    x = lowpass(norm_rms(load(SFX / f"{name}.mp3"), {"bed_idle": -29.0, "crowd_murmur": -26.0, "bed_night_city": -24.0}.get(name, -20.0)), 5000)
    L = int((t1 - t0) * SR); seg = np.tile(x, (int(np.ceil(L / len(x))) + 1, 1))[:L].copy()
    place(beds, fade(seg, 0.25, 0.25), t0)

# ------------------------------------------------------------------ music (seamless loops), act 1 after the hook, act 2 after the twist
def loop_cue(name):
    m = norm_rms(load(SFX / f"{name}.mp3"), -20.0); xf = int(1.5 * SR); tt = np.linspace(0, np.pi / 2, xf)[:, None]
    return np.concatenate([m[xf:-xf], m[-xf:] * np.cos(tt) + m[:xf] * np.sin(tt)])
music = np.zeros((N, 2), np.float32)
a1 = loop_cue("music_act1"); a2 = loop_cue("music_act2")
L = int((32.4 - 3.4) * SR); seg = np.tile(a1, (int(np.ceil(L / len(a1))) + 1, 1))[:L].copy(); place(music, fade(seg, 0.4, 0.05), 3.4)
L = int((44.5 - 33.6) * SR); seg = np.tile(a2, (int(np.ceil(L / len(a2))) + 1, 1))[:L].copy(); place(music, fade(seg, 1.2, 1.5), 33.6)

gate = np.ones((N, 1), np.float32); ramp = int(0.02 * SR)
for s0, s1 in SILENCE:
    g0, g1 = int(s0 * SR), int(s1 * SR); gate[g0:g1] = 0.0
    gate[g0 - ramp:g0, 0] = np.linspace(1, 0, ramp); gate[g1:g1 + ramp, 0] = np.linspace(0, 1, ramp)
MUS = music * duck(-13.0, -21.0) * gate
BED = beds * duck(-15.0, -22.0) * gate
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
    fin = spot * duck(0.0, -4.5) + hero; TEX = {"counter_roll", "charge_rise", "clock_fast", "sizzle", "swell_rev", "riser_long", "paper_flutter", "chair_spin"}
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
