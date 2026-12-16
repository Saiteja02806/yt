# Colour / light / glow probe (28 Nov 2026). Compares OUR render(s) with REFERENCE frame(s) on the things that make
# a cartoon 3D frame look rich or look grey, measured from the Episode 14 reference and the Ricks Shorts:
#   1. saturation-vs-brightness curve: does colour stay saturated as it gets brighter? (AgX kills this; the #1 failure)
#   2. shadow colour (darkest 10%) and highlight colour (brightest 10%): hue / saturation / value
#   3. colourfulness (mean saturation x value) and brightness
#   4. glow profile around the brightest spot: white core, tinted halo width, return to object colour
# Usage:
#   python color_probe.py --ref ref1.png [ref2.png ...] --ours ours1.png [ours2.png ...]
#   python color_probe.py --ref video.mp4 --ours render.mp4          (samples 12 frames from each video)
#   python color_probe.py --swatch img.png x y [x y ...]             (hue/sat/value at points, 9x9 average)
import sys, os, subprocess, tempfile, colorsys
import numpy as np
from PIL import Image

def frames(paths):
    out = []
    for p in paths:
        if p.lower().endswith(('.mp4', '.mov', '.mkv', '.webm')):
            d = tempfile.mkdtemp()
            dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
            for k in range(12):
                f = os.path.join(d, f'f{k}.png')
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(dur * (k + 0.5) / 12), '-i', p, '-frames:v', '1', '-vf', 'scale=540:960', f])
                if os.path.exists(f): out.append(f)
        else:
            out.append(p)
    return out

def load(f):
    return np.asarray(Image.open(f).convert('RGB').resize((270, 480)), dtype=float) / 255

def hsv_arr(a):
    mx = a.max(-1); mn = a.min(-1); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return s, mx

def hue(p):
    return colorsys.rgb_to_hsv(*p)[0] * 360

def report(files):
    A = np.concatenate([load(f).reshape(-1, 3) for f in files])
    s, v = hsv_arr(A); lum = A @ [0.299, 0.587, 0.114]
    colourful = (s * v).mean() * 100
    # saturation of COLOURED pixels (sat > 0.15) in brightness bands
    bands = [(0.0, 0.3), (0.3, 0.5), (0.5, 0.7), (0.7, 0.85), (0.85, 1.01)]
    curve = []
    for lo, hi in bands:
        m = (v >= lo) & (v < hi) & (s > 0.15)
        curve.append(s[m].mean() if m.sum() > 50 else float('nan'))
    dark = A[lum < np.percentile(lum, 10)].mean(0); light = A[lum > np.percentile(lum, 90)].mean(0)
    return dict(n=len(files), bright=lum.mean() * 255, colourful=colourful, curve=curve,
                shadow=(hue(dark), *hsv_arr(dark[None])[0], dark.max()), highlight=(hue(light), *hsv_arr(light[None])[0], light.max()),
                clip=(A.max(-1) > 0.985).mean() * 100)

def glow(f):
    a = np.asarray(Image.open(f).convert('RGB'), dtype=float); lum = a @ [0.299, 0.587, 0.114]
    h, w = lum.shape; m = lum[h // 10: 9 * h // 10, w // 10: 9 * w // 10]
    y, x = np.unravel_index(np.argmax(m), m.shape); y += h // 10; x += w // 10
    prof = []
    for d in (0, 0.005, 0.01, 0.02, 0.03, 0.05):
        dd = int(d * w); ring = []
        for ang in np.linspace(0, 2 * np.pi, 16, endpoint=False):
            yy = int(np.clip(y + dd * np.sin(ang), 0, h - 1)); xx = int(np.clip(x + dd * np.cos(ang), 0, w - 1)); ring.append(a[yy, xx])
        p = np.mean(ring, 0) / 255; s, v = hsv_arr(p[None]); prof.append((d, hue(p), s[0], v[0]))
    return (x, y), prof

def show(name, r):
    print(f"\n== {name} ({r['n']} frames)")
    print(f"brightness {r['bright']:.0f}   colourfulness {r['colourful']:.1f}   clipped {r['clip']:.1f}%")
    print('saturation by brightness band  0-.3 / .3-.5 / .5-.7 / .7-.85 / .85-1 :  ' + '  '.join('%.2f' % c for c in r['curve']))
    print('shadows    hue %3.0f  sat %.2f  val %.2f' % r['shadow'][:3])
    print('highlights hue %3.0f  sat %.2f  val %.2f' % r['highlight'][:3])

if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--swatch':
        im = Image.open(args[1]).convert('RGB'); pts = list(map(int, args[2:]))
        for i in range(0, len(pts), 2):
            x, y = pts[i], pts[i + 1]
            p = np.mean([im.getpixel((x + a, y + b)) for a in range(-4, 5) for b in range(-4, 5)], 0) / 255
            h, s, v = colorsys.rgb_to_hsv(*p); print(f'({x},{y}) rgb {tuple((p * 255).astype(int))}  hue {h * 360:.0f} sat {s:.2f} val {v:.2f}')
        sys.exit()
    ref = frames(args[args.index('--ref') + 1: args.index('--ours')] if '--ours' in args else args[args.index('--ref') + 1:])
    ours = frames(args[args.index('--ours') + 1:]) if '--ours' in args else []
    R = report(ref); show('REFERENCE', R)
    if ours:
        O = report(ours); show('OURS', O)
        print('\n== verdict')
        bad = []
        if O['colourful'] < R['colourful'] * 0.85: bad.append(f"colour too weak ({O['colourful']:.1f} vs {R['colourful']:.1f})")
        if abs(O['bright'] - R['bright']) > 18: bad.append(f"brightness off ({O['bright']:.0f} vs {R['bright']:.0f})")
        for i, lab in enumerate(['.5-.7', '.7-.85', '.85-1']):
            ro, oo = R['curve'][i + 2], O['curve'][i + 2]
            if not np.isnan(ro) and not np.isnan(oo) and oo < ro - 0.10: bad.append(f'bright colours wash out in band {lab} (sat {oo:.2f} vs {ro:.2f}): grade is desaturating highlights')
        if O['shadow'][1] < R['shadow'][1] - 0.15: bad.append(f"shadows too grey (sat {O['shadow'][1]:.2f} vs {R['shadow'][1]:.2f})")
        if O['clip'] > R['clip'] + 3: bad.append(f"too much clipped white ({O['clip']:.1f}% vs {R['clip']:.1f}%)")
        print('OK' if not bad else '\n'.join('- ' + b for b in bad))
        f = ours[0]; c, prof = glow(f)
        print(f'\nglow around brightest spot of {os.path.basename(f)} at {c}  (distance as % of width: hue/sat/val)')
        for d, h, s, v in prof: print(f'  {d * 100:4.1f}%  hue {h:3.0f}  sat {s:.2f}  val {v:.2f}')
