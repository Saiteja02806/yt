# TELUGU copy (26 Nov 2026): same cues, moved onto the Telugu timeline through the inverse of the video warp
# (hidden-hands-video/src/three/pl_te_warp.json). Output: telugu/narration-mix-te.wav
# Sound mix for Panic Lab Short 1 (15 Nov 2026). Rules: skill panic-lab-voice (effects 10-14 dB under Mike,
# beds duck under every line, ONE true silence on "Silence.", -14 LUFS for Shorts).
# Cues are written on the STORY clock (the first locked voice, pl_captions_v1.json) and converted to the final
# voice's timing by matching captions, the same mapping ShortPL.tsx uses, so each sound lands on its word.
# Output: ../narration-mix.wav (voice + effects, levelled)
import json, os, re, subprocess

TE = os.path.dirname(os.path.abspath(__file__))
HERE = os.path.join(TE, '..', 'sfx')
ROOT = os.path.abspath(os.path.join(TE, '..', '..', '..'))
OLD = json.load(open(os.path.join(ROOT, 'hidden-hands-video', 'src', 'three', 'pl_captions_v1.json'), encoding='utf-8'))
NEW = json.load(open(os.path.join(ROOT, 'hidden-hands-video', 'src', 'three', 'pl_captions.json'), encoding='utf-8'))
VOICE = os.path.join(TE, 'narration_te.wav')
WARP = json.load(open(os.path.join(ROOT, 'hidden-hands-video', 'src', 'three', 'pl_te_warp.json')))
K = WARP['knots']
norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())

# anchors (new, old) exactly like ShortPL.tsx
anchors, j = [], 0
for a, b, t in NEW:
    k = j
    while k < len(OLD) and norm(OLD[k][2]) != norm(t):
        k += 1
    if k < len(OLD):
        anchors += [(a, OLD[k][0]), (b, OLD[k][1])]
        j = k + 1


def to_te(v):
    """video time -> Telugu time (inverse of the knots)"""
    for (ta, ea), (tb, eb) in zip(K, K[1:]):
        if v <= eb:
            return ta + (tb - ta) * max(0.0, (v - ea) / max(eb - ea, 1e-6))
    return K[-1][0]


def to_new(o):
    return to_te(to_video(o))


def to_video(o):
    """story (old) time -> final video time"""
    if o <= anchors[0][1]:
        return o
    for (n0, o0), (n1, o1) in zip(anchors, anchors[1:]):
        if o0 <= o <= o1:
            return n0 if o1 == o0 else n0 + (o - o0) / (o1 - o0) * (n1 - n0)
    nl, ol = anchors[-1]
    return nl + (o - ol)


END = WARP['end']

# (sound, story start, story end or None, gain dB, fade in, fade out, loop, hit)  hit = not ducked under the voice
CUES = [
    ('wind_night', 0.0, 43.3, -26, 1.0, 0.0, True, False),        # cuts dead with the ringing: everything stops
    ('crowd_groans', 0.0, 31.0, -24, 1.0, 1.5, True, False),
    ('sick_breath', 3.3, None, -18, 0, 0.3, False, False),
    ('low_sting', 5.0, None, -12, 0, 0.5, False, True),             # "...medicine is outside."
    ('zombie_growl', 12.5, None, -14, 0, 0.3, False, False),
    ('bird_flap', 16.3, None, -12, 0, 0.2, False, True),
    ('head_snap', 16.62, None, -12, 0, 0.1, False, True),             # every head snaps to the bird
    ('zombie_growl', 17.0, None, -18, 0, 0.3, False, False),
    ('drone_tension', 18.8, 43.3, -22, 3.0, 0.0, True, False),
    ('clock_tick', 19.95, None, -12, 0, 0.1, False, True),           # "So how do you get it?"
    ('phone_beeps', 23.3, None, -12, 0, 0.1, False, True),           # the timer is set
    ('throw_whoosh', 25.4, None, -10, 0, 0.2, False, True),
    ('hedge_land', 27.8, None, -12, 0, 0.2, False, True),
    ('ringtone', 29.76, 43.3, -15, 0.05, 0.0, True, False),          # stops dead on "stops."
    ('head_snap', 31.04, None, -12, 0, 0.1, False, True),             # every zombie turns
    ('zombie_shuffle', 32.6, 43.3, -20, 1.0, 0.0, True, False),
    ('door_creak', 36.4, None, -14, 0, 0.3, False, False),
    ('soft_steps', 37.75, None, -16, 0, 0.3, False, False),
    ('bag_grab', 41.3, None, -12, 0, 0.1, False, True),
    # 43.3 -> 47.1: TRUE SILENCE (only Mike's whisper)
    ('heartbeat', 47.1, 58.4, -14, 0.8, 0.0, True, False),
    ('wind_night', 47.1, None, -28, 1.5, 1.5, True, False),
    ('gravel_crunch', 48.85, None, -10, 0, 0.1, False, True),         # "...is you."
    ('head_snap', 49.97, None, -14, 0, 0.1, False, True),             # every zombie turns around
    ('crowd_groans', 49.97, 51.98, -18, 0.5, 0.2, True, False),
    ('bass_hit', 51.4, None, -8, 0, 0.5, False, True),                # "And they run."
    ('zombie_roar', 51.98, None, -12, 0, 0.6, False, True),
    ('run_steps', 52.3, None, -14, 0, 0.4, False, False),
    ('door_slam', 58.3, None, -4, 0, 0.2, False, True),
    ('door_thuds', 59.25, None, -10, 0, 0.4, False, True),             # "Hands hit the other side."
    ('warm_tone', 62.3, None, -18, 1.0, 1.0, False, False),
    ('relief_exhale', 62.4, None, -14, 0, 0.3, False, False),
]


def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)


_LOUD = {}
def loud(f):
    # integrated loudness of one effect file (short files fall back to the loudest momentary level)
    if f not in _LOUD:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
        M = [float(m) for m in re.findall(r'M:\s*(-?[\d.]+)', r)]
        _LOUD[f] = I if I > -60 else (max(M) if M else -30)
    return _LOUD[f]


inputs, filters, beds, hits = ['-i', VOICE], [], [], []
for i, (name, s0, s1, gain, fin, fout, loop, hit) in enumerate(CUES, start=1):
    f = os.path.join(HERE, name + '.mp3')
    start = to_new(s0)
    end = min(END, to_new(s1)) if s1 is not None else min(END, start + dur(f))
    length = max(0.05, end - start)
    inputs += (['-stream_loop', '-1'] if loop else []) + ['-i', f]
    chain = f'[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{length:.3f},asetpts=PTS-STARTPTS'
    if fin:
        chain += f',afade=t=in:d={fin}'
    if fout:
        chain += f',afade=t=out:st={max(0, length - fout):.3f}:d={fout}'
    ms = int(start * 1000)
    # every sound is first measured, so `gain` means "dB relative to Mike" (the voice sits at -14 LUFS)
    rel = round(gain * 0.55, 1) + 4.0   # +4 dB: v1 of this mix was too polite for a Short (effects lifted the mix only 1.5-2 dB)
    chain += f',volume={(-14 + rel) - loud(f):.2f}dB,adelay={ms}|{ms},apad=whole_dur={END:.3f}[c{i}]'
    filters.append(chain)
    (hits if hit else beds).append(f'[c{i}]')

filters.append('[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[v][key]')
filters.append(''.join(beds) + f'amix=inputs={len(beds)}:normalize=0:duration=longest[beds]')
filters.append(''.join(hits) + f'amix=inputs={len(hits)}:normalize=0:duration=longest[hits]')
# beds duck about 8-10 dB under every spoken line, and come back up in the pauses
filters.append('[beds][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350:makeup=1[ducked]')
filters.append('[ducked][hits]amix=inputs=2:normalize=0:duration=longest,asplit=2[fx][fxstem]')
filters.append(f'[v][fx]amix=inputs=2:normalize=0:duration=first,atrim=0:{END:.3f}[mix]')
raw = os.path.join(TE, 'mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(filters), '-map', '[mix]', '-ar', '44100', raw, '-map', '[fxstem]', '-ar', '44100', os.path.join(TE, 'fx_stem_te.wav')], check=True)   # fx_stem.wav = the effects alone (for level checks)
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', meas)[-1])
out = os.path.join(TE, 'narration-mix-te.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', f'volume={-14 - I:.2f}dB,alimiter=limit=0.89', '-ar', '44100', out], check=True)
os.remove(raw)
print('mixed', len(CUES), 'cues; loudness', I, '-> -14 LUFS; length', END)
for name, s0, *_ in CUES[:0]:
    pass
