"""Cuts the DLC announcement's crate sheet (five items on flat magenta) into the files the pop-up uses.
Makes no network calls. Run from pixel-clear/tools: python3 cut_crate.py
  tools/art-src/crate-source.png -> art/dlc/crate.webp, lid.webp, straw.webp, leaves.webp, vines.webp"""
import os
import numpy as np
from PIL import Image
from cut_extras import cut_out

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'art', 'dlc')
# name: (the part of the sheet it lies in, how wide it is saved)
ITEMS = {'crate': ((60, 30, 770, 490), 634), 'lid': ((790, 180, 1470, 380), 612), 'straw': ((30, 690, 556, 890), 480),
         'leaves': ((556, 490, 1060, 980), 400), 'vines': ((1090, 480, 1500, 970), 300)}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    src = Image.open(os.path.join(HERE, 'art-src', 'crate-source.png')).convert('RGB')
    for name, (box, wide) in ITEMS.items():
        im = cut_out(src.crop(box))
        ys, xs = np.where(np.asarray(im)[..., 3] > 40)
        im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
        im.save(os.path.join(OUT, name + '.webp'), quality=88, method=6)
        print(name, im.size, os.path.getsize(os.path.join(OUT, name + '.webp')))
