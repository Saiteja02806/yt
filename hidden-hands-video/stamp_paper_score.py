"""Mixes user's Telugu voiceover (vo_raw.mp3) + subtle ducked village music + SFX at -14.5 LUFS."""
from pathlib import Path
import numpy as np, subprocess as sp, os, json
from scipy.signal import butter, sosfilt

os.chdir(Path(__file__).parent)
d = Path('../panic-lab/stamp-paper')
sr = 48000
dur_total = 89.5
N = round(sr * dur_total)
rng = np.random.default_rng(311)

vo_raw = sp.check_output([
    'ffmpeg', '-hide_banner', '-loglevel', 'error',
    '-i', str(d / 'vo_raw.mp3'),
    '-ar', str(sr), '-ac', '2', '-f', 'f32le', 'pipe:1',
])
vo = np.frombuffer(vo_raw, dtype='<f4').reshape(-1, 2).copy()
if len(vo) < N:
    vo = np.vstack([vo, np.zeros((N - len(vo), 2), dtype=np.float32)])
else:
    vo = vo[:N]

vo_rms = np.sqrt(np.mean(vo ** 2)) + 1e-9
vo *= 0.20 / vo_rms

bed = np.zeros((N, 2), dtype=np.float64)


def sound(a, dur, f, level, mode='pluck', pan=0.0, bend=0.0):
    t = np.arange(int(sr * dur)) / sr
    if len(t) == 0:
        return
    phase = 2 * np.pi * (f * t + bend * t * t / (2 * dur))
    sine = np.sin
    if mode == 'pluck':
        phase += 0.10 * sine(28 * t)
        y = (sine(phase) + 0.40 * sine(phase * 2.002) + 0.25 * sine(phase * 3.01)) * np.exp(-5.2 * t / dur)
    elif mode == 'drum':
        y = (sine(phase + 3.8 * (1 - np.exp(-62 * t))) + 0.30 * sine(phase * 2.01)) * np.exp(-6.2 * t / dur)
    elif mode == 'ring':
        y = (sine(phase) + 0.45 * sine(phase * 1.52) + 0.28 * sine(phase * 2.31)) * np.exp(-7.5 * t / dur)
    else:
        y = sosfilt(butter(2, [f, min(f * 4, 18000)], fs=sr, btype='bandpass', output='sos'), rng.normal(size=len(t)))
        y *= np.sin(np.pi * t / dur) ** 1.4 if mode == 'swish' else np.exp(-9 * t / dur)
    y *= np.minimum(1, t * 800) * np.minimum(1, (dur - t) * 80) * level
    i = round(a * sr)
    k = min(len(t), N - i)
    if k > 0 and i >= 0:
        bed[i:i + k] += y[:k, None] * np.array([1 - pan, 1 + pan]) * 0.75


def note(t, pitch, dur, vol, mode='pluck', pan=0.0):
    sound(t, dur, 220 * 2 ** (pitch / 12), vol, mode, pan)


patterns = [
    [0, 3, 5, 7, 10, 7, 5, 3],
    [0, 3, 7, 5, 3, 0, -2, 0],
    [5, 7, 10, 12, 10, 7, 5, 7],
    [12, 10, 7, 5, 3, 5, 7, 0],
]
for bar in range(44):
    a = bar * 2.0
    for j in range(8):
        at = a + j * 0.25
        if at >= dur_total - 0.5:
            continue
        if (58.0 < at < 60.4):
            continue  # dramatic silence right before 2026 reveal!
        pitch = patterns[bar % 4][j]
        if j % 2 == 0:
            note(at, pitch, 0.52, 0.035, 'pluck', -0.22)
        if j in (0, 4):
            note(at, -12 if j == 0 else -17, 0.72, 0.042, 'pluck', 0.0)
            sound(at, 0.24, 92, 0.064, 'drum', -0.08)
        elif j in (3, 6):
            sound(at, 0.11, 210, 0.030, 'drum', 0.18)

# Crisp picture-synced SFX!
sound(3.15, 0.35, 160, 0.20, 'drum', 0.0, -70)            # Fake bond reveal
sound(21.5, 0.18, 720, 0.12, 'tap', 0.0)                  # Thumbprint stamp press
sound(27.0, 0.36, 150, 0.18, 'drum', 0.0, -60)            # Panchayat tension
sound(53.4, 0.32, 480, 0.14, 'swish', 0.1)                # Daughter flips stamp paper
# 2026 Seal Reveal Chime!
for j, p in enumerate([12, 15, 19, 24]):
    note(60.55 + j * 0.085, p, 0.65, 0.095, 'ring', 0.15)
sound(73.1, 0.32, 520, 0.12, 'swish', -0.1)               # Coffee dip flashback
sound(81.65, 0.34, 620, 0.22, 'swish', 0.0)               # Bond torn in two!
for p in [-12, 0, 7, 12, 19]:
    note(86.2, p, 0.95, 0.085, 'pluck', 0.1)

for sec, g in [(0.083, 0.10), (0.161, 0.06)]:
    n = int(sr * sec)
    bed[n:] += bed[:-n, ::-1] * g

mix = vo + bed.astype(np.float32)
mix[-12000:] *= np.linspace(1, 0, 12000)[:, None]
raw = mix.astype('<f4').tobytes()

base = ['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', 'pipe:0']
meter = 'loudnorm=I=-14.5:TP=-1.8:LRA=8'
stats = sp.run(base + ['-af', meter + ':print_format=json', '-f', 'null', '-'], input=raw, capture_output=True, check=True).stderr.decode()
m = json.loads(stats[stats.rindex('{'):stats.rindex('}') + 1])
print('Loudnorm:', m)
norm = (
    f"{meter}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
    f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
)

sp.run(
    base + [
        '-loglevel', 'error', '-y',
        '-i', str(d / 'picture.mp4'),
        '-map', '1:v', '-map', '0:a',
        '-c:v', 'copy',
        '-af', norm, '-ar', str(sr), '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart',
        str(d / 'Backdated-Stamp-Paper.mp4'),
    ],
    input=raw,
    check=True,
)
print('Muxed:', d / 'Backdated-Stamp-Paper.mp4')
