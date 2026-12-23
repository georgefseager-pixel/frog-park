"""Cuts the two later sheets of twist art (both on flat magenta) into the files the game uses.
Makes no network calls. Run from pixel-clear/tools: python3 cut_fx.py
  tools/art-src/fx-objects-source.png  4 x 2: dish cover, top hat, helmet, quilt mound / bubble, ice block, jelly, shield
  tools/art-src/fx-walls-source.png    3 x 2: ice, cloud, fog / quilt, jelly, shield wall
  art/covers2.png      three frog-sized frames in a row: cloche, tophat, helmet (where a mystery frog hides)
  art/traps.png        four square frames in a row: bubble, ice, jelly, blanket (what holds a frog that is counting down)
  art/wall-<look>.webp what hides part of the picture: ice, cloud, fog and jelly are stretched by their middles
                       (border-image), blanket and shield are tiles"""
import os
import numpy as np
from PIL import Image, ImageFilter
from cut_extras import cut_out, fit, FW, FH

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'art-src'), os.path.join(HERE, '..', 'art')
SQ = 200

def items(name, cols, rows):
    """The sheet's items, keyed out of the magenta, row by row and left to right. A row is split where the
    magenta shows from top to bottom, not on a fixed grid: an item that leans over into its neighbour's cell
    stays whole."""
    src = Image.open(os.path.join(SRC, name)).convert('RGB')
    h, out = src.height // rows, []
    for y in range(rows):
        band = cut_out(src.crop((0, y * h, src.width, y * h + h)))
        used = np.concatenate([[False], np.asarray(band)[..., 3].max(0) > 40, [False]])
        runs = [r for r in np.flatnonzero(used[1:] != used[:-1]).reshape(-1, 2) if r[1] - r[0] > 40]
        assert len(runs) == cols, (name, y, runs)
        out += [band.crop((x0, 0, x1, h)) for x0, x1 in runs]
    return out

def see_through(frame, top, bottom):
    """A frog has to show through what holds it: the body of the thing is thinned (less at the bottom than at the
    top, where the frog's face is), while its dark outline and its white shine stay solid."""
    a = np.asarray(frame).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3] / 255
    lum = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    dark = np.clip((95 - lum) / 55, 0, 1)                    # the outline
    shine = np.clip((rgb.min(-1) - 236) / 14, 0, 1) * 0.9    # white highlights and frost
    rows = np.where(alpha.max(1) > 0.5)[0]
    y = np.clip((np.arange(a.shape[0]) - rows[0]) / max(1, rows[-1] - rows[0]), 0, 1)[:, None]
    body = top + (bottom - top) * y
    a[..., 3] = alpha * np.maximum(body, np.maximum(dark, shine)) * 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def misty(frame):
    """Fog has no hard edge: its dark outline is painted over with the fog's own colour, and its edge fades out."""
    a = np.asarray(frame).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3]
    lum = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    own = np.median(rgb[(alpha > 200) & (lum > 120)], axis=0)
    dark = np.clip((125 - lum) / 45, 0, 1)[..., None]
    a[..., :3] = rgb * (1 - dark) + own * dark
    edge = Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.MinFilter(13)).filter(ImageFilter.GaussianBlur(5))
    a[..., 3] = np.asarray(edge, np.float32) * 0.96
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def square(item, size, inset=0):
    """An opaque tile: the item's own box (less `inset` of its edge, where the magenta has bitten into it)."""
    box = item.split()[3].point(lambda v: 255 if v > 200 else 0).getbbox()
    k = round(inset * (box[2] - box[0]))
    flat = Image.new('RGBA', item.size, (0, 0, 0, 255))
    flat.alpha_composite(item)
    return flat.convert('RGB').crop((box[0] + k, box[1] + k, box[2] - k, box[3] - k)).resize((size, size), Image.LANCZOS)

if __name__ == '__main__':
    obj = items('fx-objects-source.png', 4, 2)
    covers = Image.new('RGBA', (FW * 3, FH))
    for i in range(3):
        covers.alpha_composite(fit(obj[i], FW, FH, stand=True), (i * FW, 0))
    covers.save(os.path.join(OUT, 'covers2.png'), optimize=True)
    traps = Image.new('RGBA', (SQ * 4, SQ))
    for i, (n, thin) in enumerate([(4, (0.2, 0.34)), (5, (0.15, 0.3)), (6, (0.1, 0.42)), (3, None)]):
        frame = fit(obj[n], SQ, SQ, fill=0.98)
        traps.alpha_composite(see_through(frame, *thin) if thin else frame, (i * SQ, 0))
    traps.save(os.path.join(OUT, 'traps.png'), optimize=True)
    wall = items('fx-walls-source.png', 3, 2)
    for n, name in [(0, 'ice'), (1, 'cloud'), (2, 'fog'), (4, 'jelly')]:
        tile = fit(wall[n], 240, 240, fill=1)
        (misty(tile) if name == 'fog' else tile).save(os.path.join(OUT, 'wall-%s.webp' % name), quality=90, method=6)
    square(wall[3], 192, inset=0.02).save(os.path.join(OUT, 'wall-blanket.webp'), quality=90, method=6)
    square(wall[5], 192, inset=0.012).save(os.path.join(OUT, 'wall-shield.webp'), quality=90, method=6)
    print('covers2', covers.size, 'traps', traps.size, 'walls', sorted(f for f in os.listdir(OUT) if f.startswith('wall-')))
