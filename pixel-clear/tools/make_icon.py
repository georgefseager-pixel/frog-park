"""Makes the app icon, in all its sizes. Makes no network calls.

  python3 pixel-clear/tools/make_icon.py            draws the two that are waiting into tools/icons/<who>/ (nothing in the game changes)
  python3 pixel-clear/tools/make_icon.py use <who>  makes that one the game's icon: copies it to art/ and points index.html
                                                    and the manifest at it. Then publish.

friggle: the icon since the start. froglien: for when Exotic Frogs goes live. pengin: for Life in the Corner.

Phones cut icons to their own shape (a circle, a rounded square), so the face stays inside the middle of the square and only
the background and the body reach the edges. Android gets a second one, "maskable", with more room all round.

A new picture always gets a new file name: browsers keep an icon for as long as its address stays the same, and Chrome on
Android only looks for a changed icon when the manifest names another file. Android then updates the icon on the home screen by
itself, some time later (Chrome may ask first). An iPhone never does: it keeps the icon the game was added with."""
import json
import os
import random
import re
import shutil
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cut_chars

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'art')
READY = os.path.join(HERE, 'icons')
BIG = 1024  # drawn at this size, then shrunk

def sticker(sheet, cols, rows, col, row):
    """A sticker at full size: the biggest piece in that cell of its sheet."""
    im = Image.open(os.path.join(cut_chars.SRC, sheet + '.webp')).convert('RGBA')
    w, h = im.size
    cell = [(int(m.sum()), box, m) for box, m in cut_chars.stickers(im)
            if int((box[0] + box[2]) / 2 * cols / w) == col and int((box[1] + box[3]) / 2 * rows / h) == row]
    _, box, mask = max(cell, key=lambda c: c[0])
    rgba = np.asarray(im).copy(); rgba[..., 3] = np.where(mask, 255, 0)
    return Image.fromarray(rgba).crop(box)

def pond():
    im = Image.open(os.path.join(OUT, 'pond.jpg')).convert('RGB')
    side = im.width
    return im.crop((0, im.height - side - 30, side, im.height - 30)).resize((BIG, BIG), Image.LANCZOS).convert('RGBA')

def night_pond():
    """The same pond by starlight."""
    lum = np.asarray(pond().convert('L')).astype(float)[..., None] / 255
    lo, mid, hi = (np.array(c, float) for c in ((26, 20, 74), (84, 62, 176), (190, 150, 240)))
    t = np.clip((lum - 0.25) / 0.7, 0, 1)
    im = Image.fromarray(np.where(t < 0.6, lo + (mid - lo) * t / 0.6, mid + (hi - mid) * (t - 0.6) / 0.4).astype(np.uint8)).convert('RGBA')
    d = ImageDraw.Draw(im); dice = random.Random(4)
    for x, y, r in [(150, 170, 26), (872, 150, 32), (905, 420, 20), (110, 430, 20), (512, 70, 20)] + [(dice.randrange(BIG), dice.randrange(BIG // 2), 5) for _ in range(26)]:
        if r < 10: d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 246, 200, 255))
        else: d.polygon([(x, y - r), (x + r * 0.24, y - r * 0.24), (x + r, y), (x + r * 0.24, y + r * 0.24), (x, y + r), (x - r * 0.24, y + r * 0.24), (x - r, y), (x - r * 0.24, y - r * 0.24)], fill=(255, 236, 140, 255))
    return im

def bookcase():
    """The shelf from the announcement, close to."""
    im = Image.new('RGBA', (BIG, BIG), (122, 76, 64, 255)); d = ImageDraw.Draw(im); ink = (75, 47, 42, 255)
    x = -30
    for k, (w, h) in enumerate([(120, 780), (96, 690), (132, 830), (110, 740), (120, 800), (104, 700), (128, 820), (112, 730), (124, 810), (110, 760)]):
        c = [(207, 106, 85), (127, 165, 138), (229, 180, 95), (109, 143, 176), (185, 138, 168), (239, 224, 194)][(k * 5 + 1) % 6]
        y = 900 - h
        d.rounded_rectangle((x, y, x + w, 930), 16, fill=c, outline=ink, width=9)
        d.rectangle((x + 12, y + 20, x + 30, 900), fill=tuple(int(v + (255 - v) * 0.35) for v in c))
        for a, b in ((90, 118), (h - 200, h - 150)): d.rectangle((x + 9, y + a, x + w - 9, y + b), fill=(255, 244, 214))
        x += w
    d.rectangle((0, 896, BIG, BIG), fill=(189, 130, 85, 255)); d.rectangle((0, 896, BIG, 906), fill=ink)
    return im.filter(ImageFilter.GaussianBlur(2.5))

# who: the sticker, what is behind it, the light round it, its width, where its middle is (both in parts of the icon, and of the sticker), its top
ICONS = {
    'friggle': (('yours-friggle', 3, 2, 0, 0), pond, (255, 250, 214, 0.62), 0.86, 0.5, 0.15),
    'froglien': (('made-exotic', 3, 4, 0, 1), night_pond, (150, 255, 170, 0.55), 1.0, 0.59, 0.15),
    'pengin': (('yours-corner', 2, 2, 0, 0), bookcase, (255, 236, 180, 0.72), 0.84, 0.5, 0.15),
}

def icon(who, room=1.0):
    """`room`: how big the character is beside the usual."""
    where, backdrop, (r, g, b, strength), width, middle, top = ICONS[who]
    back = backdrop()
    # a soft pool of light behind the character, so the face stands out
    glow = Image.new('L', (BIG, BIG), 0)
    ImageDraw.Draw(glow).ellipse((BIG * 0.08, BIG * 0.02, BIG * 0.92, BIG * 0.86), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(BIG * 0.09))
    light = Image.new('RGBA', (BIG, BIG), (r, g, b, 255)); light.putalpha(glow.point(lambda v: v * strength))
    back.alpha_composite(light)
    frog = sticker(*where)
    k = BIG * width * room / frog.width
    frog = frog.resize((round(frog.width * k), round(frog.height * k)), Image.LANCZOS)
    layer = Image.new('RGBA', (BIG, BIG)); shade = Image.new('RGBA', (BIG, BIG))
    x, y = round(BIG * 0.5 - frog.width * middle), round(BIG * (0.5 - (0.5 - top) * room))
    layer.paste(frog, (x, y), frog)
    shade.paste((30, 40, 60, 110), (x, y + round(BIG * 0.016)), frog.getchannel('A'))
    back.alpha_composite(shade.filter(ImageFilter.GaussianBlur(BIG * 0.012)))
    back.alpha_composite(layer)
    return back.convert('RGB')

def draw(who):
    folder = os.path.join(READY, who); os.makedirs(folder, exist_ok=True)
    big = icon(who)
    for size in (512, 192, 180, 64): big.resize((size, size), Image.LANCZOS).save(os.path.join(folder, f'app-{who}-{size}.png'), optimize=True)
    icon(who, 0.84).resize((512, 512), Image.LANCZOS).save(os.path.join(folder, f'app-{who}-maskable.png'), optimize=True)

def use(who, game=os.path.join(HERE, '..')):
    """Makes this the icon of the game in that folder. The older files stay, for whoever still has their address."""
    for f in os.listdir(os.path.join(READY, who)): shutil.copy(os.path.join(READY, who, f), os.path.join(game, 'art'))
    p = os.path.join(game, 'index.html'); s = open(p).read()
    s, n = re.subn(r'(<link rel="(?:apple-touch-)?icon"[^>]*href="art/)app-(?:[a-z]+-)?(\d+\.png)"', rf'\1app-{who}-\2"', s)
    assert n == 3, n
    open(p, 'w').write(s)
    p = os.path.join(game, 'manifest.webmanifest'); m = json.load(open(p))
    m['icons'] = [{'src': f'art/app-{who}-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)] + \
        [{'src': f'art/app-{who}-maskable.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]
    open(p, 'w').write(json.dumps(m, indent=1) + '\n')

if __name__ == '__main__':
    if sys.argv[1:2] == ['use']: use(sys.argv[2])
    else:
        for name in ('froglien', 'pengin'): draw(name)
