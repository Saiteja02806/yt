"""Stolen-bridge Telugu Short sound mix (2 Dec 2026). Voice (user's Mike take) + spot effects on their action times
+ valley bed + sneaky music (looped, ducked under the voice, cut before the reveal at 53.8 s) + end hit.
Master to -14 LUFS / -1 dBTP and mux into the picture.
usage: python mix_bridge.py <picture.mp4>   ->  <picture stem>_with_sound.mp4
"""
import subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
FX = Path("D:/railway-work/sfx"); E14 = Path("D:/ep14-render/sfx")
VOICE = Path("D:/railway-work/public/audio/voice.mp3")
PIC = Path(sys.argv[1] if len(sys.argv) > 1 else "D:/railway-work/final_picture.mp4")
OUT = PIC.with_name(PIC.stem.replace("_picture", "") + "_with_sound.mp4")
END = 59.5


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
def rms_norm(x, r): return x * db(r) / (np.sqrt(np.mean(x ** 2)) + 1e-9)
def fade(x, fi=0.01, fo=0.1):
    a, b = min(len(x), int(fi * SR)), min(len(x), int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x

N = int(END * SR)
mix = np.zeros((N, 2), np.float32)
voice = load(VOICE)[:N]
voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
sp = np.abs(voice).max(1) > 0.02
voice *= db(-17) / (np.sqrt(np.mean(voice[sp] ** 2)) + 1e-9)

def put(name, t, gain, src=FX, dur=None):
    x = load(src / f"{name}.mp3")
    if dur: x = x[:int(dur * SR)]
    x = fade(rms_norm(x, -20) * db(gain))
    i = int(t * SR); j = min(N, i + len(x))
    if i < N: mix[i:j] += x[:j - i]

# spot effects (time, gain dB relative to a -20 dB RMS hit)
for name, t, g in [
    ("steel_groan", 0.0, -13), ("crane_engine", 0.3, -21), ("crane_engine", 2.18, -18),  # user 2 Dec: quieter opening
    ("whoosh", 6.05, -12), ("trucks_arrive", 10.76, -6), ("torch_ignite", 13.85, -5), ("torch_cut", 14.54, -5),
    ("metal_clang", 15.5, -2), ("rail_pop", 17.08, -5), ("rail_clang", 17.7, -5), ("rail_clang", 18.64, -5),
    ("metal_clang", 19.55, -10), ("siren_whoop", 23.22, -3), ("car_skid", 24.2, -5), ("paper_rustle", 29.6, -7),
    ("page_flip", 31.44, -8), ("stamp_thump", 34.25, -5), ("bike_bell", 36.54, -8),
    ("page_flip", 38.08, -9), ("page_flip", 38.72, -9), ("page_flip", 39.36, -9), ("page_flip", 40.0, -9),
    ("car_leave", 43.18, -7), ("whoosh", 46.35, -9), ("whistle", 47.3, -10), ("sting", 49.5, -6),
    ("page_flip", 50.8, -9), ("stamp_thump", 55.08, 0), ("wind_gust", 55.98, -6),
]:
    put(name, t, g)
put("hit_deep", 58.85, -2, src=E14)

# beds: valley ambience all the way (lower in the doc inserts)
bed = load(FX / "valley_bed.mp3"); bed = np.concatenate([bed] * (N // len(bed) + 1))[:N]
bed = rms_norm(bed, -20) * db(-17)
# mix += bed  # user 2 Dec 2026: no water/valley background bed, effects only

# music: sneaky cue looped to 53.8 s, ducked under the voice; silence for the reveal; voice carries the end
mus = load(E14 / "music_sneaky.mp3"); L = len(mus); xf = int(0.5 * SR); body = []
need = int(53.8 * SR); out = np.zeros((need + L, 2), np.float32); pos = 0
while pos < need:
    seg = mus.copy(); seg[:xf] *= np.linspace(0, 1, xf)[:, None]; seg[-xf:] *= np.linspace(1, 0, xf)[:, None]
    out[pos:pos + L] += seg; pos += L - xf
mus = rms_norm(out[:need], -20) * db(-8)
mus[-int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))[:, None]
env = np.abs(voice[:need]).max(1); k = int(0.12 * SR)
env = np.convolve(env, np.ones(k) / k, "same"); duck = np.where(env > 0.03, db(-9), 1.0).astype(np.float32)
duck = np.convolve(duck, np.ones(k) / k, "same")[:, None]
# mix[:need] += mus * duck  # user 2 Dec 2026: no music, voice + effects only

mix += voice
pre = Path("D:/railway-work/mix_pre.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(pre)], input=mix.astype(np.float32).tobytes(), check=True)
master = Path("D:/railway-work/mix.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7,aresample=176400,alimiter=limit=0.84:attack=1:release=60:level=disabled,aresample=44100","-ar", str(SR), str(master)], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(PIC), "-i", str(master), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(OUT)], check=True)
print("wrote", OUT)
