"""Mixes user's Telugu voiceover (vo_raw.mp3) + subtle ducked village music + picture-synced SFX at -14.5 LUFS."""
from pathlib import Path
import numpy as np, subprocess as sp, os, json
from scipy.signal import butter, sosfilt

os.chdir(Path(__file__).parent)
d = Path('../panic-lab/stolen-coins')
sr = 48000
dur_total = 66.5
N = round(sr * dur_total)
rng = np.random.default_rng(209)

# 1. Decode user's Telugu voiceover to stereo 48 kHz float32 in memory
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

# Normalize VO peak cleanly so narration stays crystal clear in front
vo_rms = np.sqrt(np.mean(vo ** 2)) + 1e-9
vo *= 0.20 / vo_rms

# 2. Synthesize subtle ducked village pluck/percussion bed + crisp picture-synced SFX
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
    elif mode == 'reed':
        phase += 0.30 * sine(30 * t) - 0.5 * np.exp(-60 * t)
        y = (sine(phase) + 0.16 * sine(phase * 2)) * (1 - np.exp(-42 * t)) * np.sin(np.pi * t / dur) ** 0.5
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


# Light playful mystery folk groove (ducked gently under Telugu VO)
patterns = [
    [0, 3, 5, 7, 10, 7, 5, 3],
    [0, 3, 7, 5, 3, 0, -2, 0],
    [5, 7, 10, 12, 10, 7, 5, 7],
    [12, 10, 7, 5, 3, 5, 7, 0],
]
for bar in range(33):
    a = bar * 2.0
    # Leave brief dramatic breath right before the mirror reveal & final punchline
    for j in range(8):
        at = a + j * 0.25
        if at >= dur_total - 0.5:
            continue
        if (48.2 < at < 49.4) or (61.2 < at < 62.6):
            continue
        pitch = patterns[bar % 4][j]
        if j % 2 == 0:
            note(at, pitch, 0.52, 0.036, 'pluck', -0.22)
        if j in (0, 4):
            note(at, -12 if j == 0 else -17, 0.72, 0.045, 'pluck', 0.0)
            sound(at, 0.24, 92, 0.068, 'drum', -0.08)
        elif j in (3, 6):
            sound(at, 0.11, 210, 0.032, 'drum', 0.18)

# Crisp picture-synced SFX!
sound(1.85, 0.36, 480, 0.16, 'swish', 0.1)               # Hook pouch vanishes!
sound(4.35, 0.14, 920, 0.16, 'tap', -0.15)               # Door bolt clack (గడియ)
sound(16.45, 0.42, 150, 0.22, 'drum', 0.0, -75)          # Shock beat: 1 pouch left!
sound(19.25, 0.35, 165, 0.20, 'drum', 0.0, -60)          # Landlord furious sting
sound(34.20, 0.32, 880, 0.10, 'ring', 0.18)              # Clever boy lightbulb chime
sound(43.25, 0.40, 145, 0.18, 'drum', 0.0, -85)          # Landlord turns pale!
# Mirror reveal dramatic chime at 49.5s!
for j, p in enumerate([12, 15, 19, 24]):
    note(49.55 + j * 0.085, p, 0.65, 0.095, 'ring', 0.15)
# 4 Gold Coin Pouches thumping onto the table (53.45, 54.45, 55.05s)!
for a in [53.45, 54.45, 55.05]:
    sound(a, 0.20, 118, 0.22, 'drum', 0.0)
    for k in range(3):
        sound(a + k * 0.045, 0.24, 1240 + k * 310, 0.10, 'ring', 0.14)
# Mic-drop finale grin chord (65.4s)!
for p in [-12, 0, 7, 12, 19]:
    note(65.45, p, 0.95, 0.085, 'pluck', 0.1)

# Subtle stereo room warmth on music bed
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
        str(d / 'Stolen-Coin-Pouch.mp4'),
    ],
    input=raw,
    check=True,
)
print('Muxed:', d / 'Stolen-Coin-Pouch.mp4')
