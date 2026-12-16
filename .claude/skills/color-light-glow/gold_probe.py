# Gold check: on our frame and the reference frame, find the gold pixels and report their colour, how many reach
# near-white (glints), and whether there is a glow halo around them (brightness just outside the bars).
import sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage

def gold_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 120) & (r - b > 90) & (g > 70) & (g < r)

for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB').resize((540, 960)), dtype=float)
    m = gold_mask(a)
    lum = a @ [0.299, 0.587, 0.114]
    g = a[m]
    if len(g) == 0:
        print(f, 'no gold pixels'); continue
    med = np.median(g, 0); h, s, v = colorsys.rgb_to_hsv(*(med / 255))
    hi = (lum >= 225) & ndimage.binary_dilation(m, iterations=3) & ~m
    ring = ndimage.binary_dilation(m, iterations=6) & ~ndimage.binary_dilation(m, iterations=2) & ~m
    far = ndimage.binary_dilation(m, iterations=30) & ~ndimage.binary_dilation(m, iterations=18) & ~m
    halo = lum[ring].mean() - lum[far].mean() if ring.any() and far.any() else 0
    print(f"{f.replace(chr(92), chr(47)).split(chr(47))[-1]:28s} gold {m.mean()*100:5.1f}% of frame | median {tuple(med.astype(int))} hue {h*360:.0f} sat {s:.2f} val {v:.2f}"
          f" | glints {hi.sum()/max(m.sum(),1)*100:4.1f}% of gold | halo +{halo:.0f} brighter just outside the bars")
