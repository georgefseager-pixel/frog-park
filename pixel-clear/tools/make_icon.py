"""Makes the app icons (art/app-512.png, -192, -180 and -64): Friggle Fraggle's face in front of the pond.
Makes no network calls. Run: python3 pixel-clear/tools/make_icon.py

Phones cut icons to their own shape (a circle, a rounded square), so the face stays inside the
middle of the square and only the pond and his suit reach the edges.

If the picture ever changes, change the files' names too (and index.html and the manifest with them):
Safari keeps an icon it has once fetched for as long as its address stays the same."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cut_chars

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'art')
BIG = 1024  # drawn at this size, then shrunk

def friggle():
    """Friggle's calm sticker at full size, cut from the sheet: the biggest piece in its top left cell."""
    im = Image.open(os.path.join(cut_chars.SRC, 'yours-friggle.webp')).convert('RGBA')
    w, h = im.size
    cell = [(int(m.sum()), box, m) for box, m in cut_chars.stickers(im)
            if (box[0] + box[2]) / 2 < w / 3 and (box[1] + box[3]) / 2 < h / 2]
    _, box, mask = max(cell, key=lambda c: c[0])
    rgba = np.asarray(im).copy(); rgba[..., 3] = np.where(mask, 255, 0)
    return Image.fromarray(rgba).crop(box)

def icon():
    pond = Image.open(os.path.join(OUT, 'pond.jpg')).convert('RGB')
    side = pond.width
    back = pond.crop((0, pond.height - side - 30, side, pond.height - 30)).resize((BIG, BIG), Image.LANCZOS).convert('RGBA')
    # a soft pool of sunlight behind him, so the face stands out from the water
    glow = Image.new('L', (BIG, BIG), 0)
    ImageDraw.Draw(glow).ellipse((BIG * 0.08, BIG * 0.02, BIG * 0.92, BIG * 0.86), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(BIG * 0.09))
    light = Image.new('RGBA', (BIG, BIG), (255, 250, 214, 255)); light.putalpha(glow.point(lambda v: v * 0.62))
    back.alpha_composite(light)
    frog = friggle()
    k = BIG * 0.86 / frog.width
    frog = frog.resize((round(frog.width * k), round(frog.height * k)), Image.LANCZOS)
    x, y = (BIG - frog.width) // 2, round(BIG * 0.15)
    shade = Image.new('RGBA', (BIG, BIG)); shade.paste((40, 90, 110, 110), (x, y + round(BIG * 0.016)), frog.getchannel('A'))
    back.alpha_composite(shade.filter(ImageFilter.GaussianBlur(BIG * 0.012)))
    back.alpha_composite(frog, (x, y))
    return back.convert('RGB')

if __name__ == '__main__':
    big = icon()
    for size in (512, 192, 180, 64):
        big.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, f'app-{size}.png'), optimize=True)
        print(f'app-{size}.png', os.path.getsize(os.path.join(OUT, f'app-{size}.png')))
