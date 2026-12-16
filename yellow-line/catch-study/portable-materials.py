"""Make tiled roughness-like albedo variation for non-portable procedural materials."""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image


here=Path(__file__).resolve().parent
rng=np.random.default_rng(167)
size=512


def grain(w,h):
    coarse=rng.normal(size=(h,w)).astype(np.float32)
    return cv2.resize(coarse,(size,size),interpolation=cv2.INTER_CUBIC)


cloth=.86+.064*grain(16,16)+.047*grain(91,91)+.022*grain(232,232)
board=.87+.073*grain(14,53)+.058*grain(105,198)+.026*grain(8,133)
for name, pixels in [("aggregate",cloth),("grain",board)]:
    Image.fromarray((np.clip(pixels,.52,.99)*255).astype(np.uint8),"L").save(here/(name+".jpg"),quality=91)
