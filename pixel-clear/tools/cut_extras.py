"""Cuts tools/art-src/extras-source.png (a 3 x 3 sheet on flat magenta) into the art for the twists.
Makes no network calls. Run: python3 pixel-clear/tools/cut_extras.py
  art/covers.png  three frog-sized frames in a row: disguise, present, leaf (where a mystery frog hides)
  art/extras.png  six square frames in a row: web, cage, nightcap, padlock, key, bud"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'art-src', 'extras-source.png'), os.path.join(HERE, '..', 'art')
FW, FH = 208, 200   # a frog frame, as in art/frogs.png
SQ = 144            # a square frame

def cut_out(im):
    """Clears the magenta, wherever it is (also between the bars of the cage), and cleans the fringe it leaves."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    key = a[2:10, 2:10].reshape(-1, 3).mean(0)                       # the background, from a corner
    m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / (min(key[0], key[2]) - key[1]), 0, 1)
    core = m > 0.8
    near = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    fringe = near & ~core
    alpha = np.where(core, 0, np.where(fringe, 1 - m, 1))
    # a fringe pixel is part background: take the background's share back out of its colour
    share = np.clip(1 - m, 0.15, 1)[..., None]
    rgb = np.where(fringe[..., None], np.clip((a - m[..., None] * key) / share, 0, 255), a)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')

def fit(cell, w, h, stand=False, fill=0.94):
    """The item, trimmed and scaled into a w x h frame: standing on the bottom edge, or centred."""
    box = cell.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
    item = cell.crop(box)
    k = min(w * fill / item.width, (h - 4 if stand else h * fill) / item.height)
    item = item.resize((round(item.width * k), round(item.height * k)), Image.LANCZOS)
    frame = Image.new('RGBA', (w, h))
    frame.alpha_composite(item, ((w - item.width) // 2, h - 2 - item.height if stand else (h - item.height) // 2))
    return frame

def no_green(frame):
    """The frog peeking out of the present must not give its colour away: its skin goes into shadow."""
    a = np.asarray(frame).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > r + 25) & (g > b + 25)
    dark = np.stack([g * 0.28 + 20, g * 0.2 + 12, g * 0.34 + 30], -1)
    a[..., :3] = np.where(green[..., None], dark, a[..., :3])
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

if __name__ == '__main__':
    src = Image.open(SRC)
    n = src.width // 3
    cells = [cut_out(src.crop((x * n, y * n, x * n + n, y * n + n))) for y in range(3) for x in range(3)]
    covers = Image.new('RGBA', (FW * 3, FH))
    for i, cell in enumerate(cells[:3]):
        frame = fit(cell, FW, FH, stand=True)
        covers.alpha_composite(no_green(frame) if i == 1 else frame, (i * FW, 0))
    covers.save(os.path.join(OUT, 'covers.png'), optimize=True)
    extras = Image.new('RGBA', (SQ * 6, SQ))
    for i, cell in enumerate(cells[3:]):
        extras.alpha_composite(fit(cell, SQ, SQ), (i * SQ, 0))
    extras.save(os.path.join(OUT, 'extras.png'), optimize=True)
    print('covers', covers.size, 'extras', extras.size)
