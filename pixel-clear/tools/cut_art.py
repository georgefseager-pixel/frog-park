"""Cuts the generated source art in tools/art-src into the files the game uses.
Makes no network calls. Run: python3 pixel-clear/tools/cut_art.py
  frogs-source.png   -> art/frogs.png   (4 frames in a row: idle, eating, asleep, happy)
  rabbits-source.png -> art/rabbits.png (the same four, a little taller for the ears, on the same scale as the frogs)
The app icons are made by make_icon.py."""
import os
from collections import deque
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'art-src'), os.path.join(HERE, '..', 'art')
FW, FH = 208, 200  # one frame

def magenta(p):  # 0..1: how close a pixel is to the flat magenta background
    r, g, b = p[:3]
    return max(0.0, min(1.0, (min(r, b) - g) / 200))

def cut_out(im):
    """Clears the magenta that is joined to the edge; inner pinks (cheeks, mouth) are untouched."""
    im = im.convert('RGBA'); w, h = im.size; px = im.load()
    seen = [[False] * w for _ in range(h)]
    q = deque((x, y) for x in range(w) for y in (0, h - 1)); q.extend((x, y) for y in range(h) for x in (0, w - 1))
    while q:
        x, y = q.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[y][x]: continue
        m = magenta(px[x, y])
        if m < 0.12: continue
        seen[y][x] = True
        r, g, b, _ = px[x, y]
        px[x, y] = (g // 3, g, g // 6, int(255 * (1 - m) ** 2)) if m < 0.9 else (0, 0, 0, 0)  # fringe: keep only the outline's green
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im

def frames():
    src = Image.open(os.path.join(SRC, 'frogs-source.png'))
    h = src.width // 2
    cells = [cut_out(src.crop((x, y, x + h, y + h))) for y in (0, h) for x in (0, h)]  # idle, eating, asleep, happy
    boxes = [c.getbbox() for c in cells]
    bw, bh = max(b[2] - b[0] for b in boxes), max(b[3] - b[1] for b in boxes)
    scale = min((FW - 4) / bw, (FH - 4) / bh)
    out = []
    for c, b in zip(cells, boxes):
        f = c.crop(b); f = f.resize((round(f.width * scale), round(f.height * scale)), Image.LANCZOS)
        cell = Image.new('RGBA', (FW, FH)); cell.alpha_composite(f, ((FW - f.width) // 2, FH - 2 - f.height))  # stand on the bottom edge
        if len(out) == 1:  # eating: paint out the drawn tongue, the game draws its own
            px = cell.load()
            for y in range(int(FH * .22), int(FH * .5)):
                for x in range(int(FW * .38), int(FW * .62)):
                    r, g, b, a = px[x, y]
                    if a and r > g + 30: px[x, y] = (117, 40, 44, a)
        out.append(cell)
    return out

RH = 238  # a rabbit's frame: as wide as a frog's, and taller by its ears

def rabbits():
    src = Image.open(os.path.join(SRC, 'rabbits-source.png'))
    h, scale, out = src.width // 2, 0.537, []  # (the scale the frogs are cut at)
    for y in (0, h):
        for x in (0, h):
            c = cut_out(src.crop((x, y, x + h, y + h))); b = c.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
            xs = [i for i in range(h) if sum(c.getpixel((i, b[3] - k))[3] > 128 for k in range(4, 20)) > 8]; mid = (xs[0] + xs[-1]) / 2  # the feet stay put from frame to frame
            f = c.resize((round(h * scale), round(h * scale)), Image.LANCZOS)
            cell = Image.new('RGBA', (FW, RH)); cell.paste(f, (FW // 2 - round(mid * scale), RH - 2 - round(b[3] * scale)), f)
            out.append(cell)
    return out

if __name__ == '__main__':
    rs = rabbits()
    sheet = Image.new('RGBA', (FW * 4, RH))
    for i, f in enumerate(rs): sheet.alpha_composite(f, (i * FW, 0))
    sheet.save(os.path.join(OUT, 'rabbits.png'), optimize=True)
    print('rabbits.png', sheet.size, os.path.getsize(os.path.join(OUT, 'rabbits.png')))
    fs = frames()
    sheet = Image.new('RGBA', (FW * 4, FH))
    for i, f in enumerate(fs): sheet.alpha_composite(f, (i * FW, 0))
    sheet.save(os.path.join(OUT, 'frogs.png'), optimize=True)
    print('frogs.png', sheet.size, os.path.getsize(os.path.join(OUT, 'frogs.png')))
