"""Build the 30.5 s test-clip soundtrack: temp narration + synthesized placeholder sound design."""
import sys, wave
import numpy as np

SR, TOTAL = 44100, 30.5
N = int(SR * TOTAL)
rng = np.random.default_rng(7)
vo_dir, out = sys.argv[1], sys.argv[2]


def tt(a, b):
    return np.arange(int(a * SR), int(b * SR)) / SR


def put(sig, start, x, gain=1.0):
    i = int(start * SR)
    j = min(N, i + len(x))
    sig[i:j] += x[: j - i] * gain


def env(n, a=0.005, r=0.05):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] = np.minimum(e[-nr:], np.linspace(1, 0, nr))
    return e


def click(dur=0.012, bright=1.0):
    n = int(dur * SR)
    x = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (n * 0.25))
    x = np.diff(x, prepend=0) if bright else x
    return x


def thump(f=60, dur=0.4):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 9)


def lowpass_noise(dur, k=200):
    x = rng.normal(0, 1, int(dur * SR))
    return np.convolve(x, np.ones(k) / k, mode="same")


music, sfx, vo = np.zeros(N), np.zeros(N), np.zeros(N)

# T01 typewriter
for i in range(51):
    put(sfx, 0.2 + i / 28.0, click(0.012) * 0.5, 1.0)
# T02 lamp click + thunk
put(sfx, 4.0, click(0.02) * 1.0, 1.0)
put(sfx, 4.0, thump(120, 0.15) * 0.4, 1.0)
# T03 office ambience
t = tt(6.0, 10.5)
amb = lowpass_noise(4.5, 120)
put(sfx, 6.0, amb * env(len(amb), 0.4, 0.4) * 0.5, 1.0)

# music bed
def pad(start, end, freqs, gain, fade_in=1.2, fade_out=0.3):
    t = tt(start, end)
    x = sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * t)
    put(music, start, x * env(len(x), fade_in, fade_out), gain)

pad(3.0, 10.5, [110, 164.8, 220], 0.16, 1.5, 0.2)
pad(10.5, 12.5, [55], 0.2, 0.2, 0.05)
# pulse 12.5-20.5, rate 1.2 -> 3 Hz
t = tt(12.5, 20.5)
rate = 1.2 + (3.0 - 1.2) * (t - 12.5) / 8.0
phase = 2 * np.pi * np.cumsum(rate) / SR
amp = (0.5 + 0.5 * np.sin(phase)) ** 2
x = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 110 * t)) * amp
put(music, 12.5, x * env(len(x), 0.3, 0.005), 0.34)
# T08 cold tone, T09 tightening tone
pad(25.0, 27.6, [220, 330], 0.09, 0.4, 0.1)
t = tt(27.5, 30.5)
f = 440 + 30 * (t - 27.5) / 3.0
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.7 + 0.3 * np.sin(2 * np.pi * (4 + 3 * (t - 27.5)) * t))
put(music, 27.5, x * env(len(x), 0.4, 0.3), 0.09)

# T05 vault door clunks (+ wheel creak)
for start in (12.9, 13.8, 14.6):
    cr = lowpass_noise(0.3, 30) * np.sin(np.linspace(0, np.pi, int(0.3 * SR)))
    put(sfx, start, cr, 0.5)
    put(sfx, start + 0.32, thump(70, 0.5), 0.9)
    put(sfx, start + 0.32, click(0.02, 1), 0.5)
# T06 door thuds + timer ticks
for i in range(3, 10):
    put(sfx, 15.5 + 0.3 + 0.4 * (i - 3) + 0.2, thump(62 + 3 * i, 0.4), 0.7)
for k in range(int(5.0 * 4)):
    put(sfx, 15.5 + k * 0.25, click(0.01) * (1.4 if k % 4 == 0 else 1.0), 0.6)
# T07 stamp hit
put(sfx, 20.65, thump(48, 0.7), 1.0)
put(sfx, 20.65, click(0.03), 0.9)
# T08 keyboard clicks
kt = 25.2
while kt < 27.4:
    put(sfx, kt, click(0.008) * rng.uniform(0.5, 1.0), 0.25)
    kt += rng.uniform(0.07, 0.3)
# T09 string whine + wood clicks
t = tt(27.7, 29.5)
f = 1800 - 700 * (t - 27.7) / 1.8
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 * np.sin(np.linspace(0, np.pi, len(t)))
put(sfx, 27.7, x, 0.5)
for k, ts in enumerate((29.4, 29.5, 29.6, 29.7)):
    put(sfx, ts, click(0.012) * 0.9, 0.7)
    put(sfx, ts, thump(300, 0.06) * 0.3, 0.7)
# hard cut of music into T07 silence already handled (pulse ends at 20.5)


def load(path):
    w = wave.open(path)
    n, sr, ch = w.getnframes(), w.getframerate(), w.getnchannels()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768
    if ch == 2:
        x = x.reshape(-1, 2).mean(1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)
    x /= max(1e-6, np.abs(x).max())
    return x * env(len(x), 0.01, 0.04)


for fn, start in (("T1", 3.15), ("T2", 6.1), ("T3", 10.6), ("T4f", 12.55), ("T5", 15.55), ("T6", 20.55), ("T7", 25.05), ("T8", 27.55)):
    put(vo, start, load(f"{vo_dir}/{fn}.wav"), 0.9)

mix = music * 0.9 + sfx * 0.55 + vo
mix /= max(1e-6, np.abs(mix).max()) / 0.9
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", len(pcm) / SR)
