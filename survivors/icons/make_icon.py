# usage: python3 icons/make_icon.py icons
# Build the app icon from the game's own sprites: Rae front and centre, a frog creeping up beside her.
import sys, math
from PIL import Image, ImageDraw, ImageFilter
import os
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art') + '/'
def cell(sheet, size, col, row=0):
    im = Image.open(ART + sheet).convert('RGBA'); c = im.crop((col * size, row * size, (col + 1) * size, (row + 1) * size))
    return c.crop(c.getbbox())
rae = cell('rae.png', 84, 0, 0)          # standing, facing the front
frog = cell(sys.argv[2] + '.png', int(sys.argv[3]), 0) if len(sys.argv) > 3 else cell('tiggle.png', 68, 0)
frog = frog.transpose(Image.FLIP_LEFT_RIGHT)  # facing Rae
def icon(S, pad=0.0, rounded=False):
    W = 512
    bg = Image.new('RGBA', (W, W))
    px = bg.load()
    for y in range(W):
        for x in range(W):
            d = math.hypot(x - W * 0.46, y - W * 0.42) / (W * 0.75)
            t = min(1, d)
            a, b = (74, 112, 52), (18, 30, 14)   # a pool of light on night grass
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)
    g = ImageDraw.Draw(bg)
    # a dashed gold ring, like the Cuddle Zone
    inner = W * (1 - 2 * pad); o = W * pad
    k = max(1, int(inner * 0.66 / rae.height))
    r = rae.resize((rae.width * k, rae.height * k), Image.NEAREST)
    rx, ry = int(o + inner * 0.42 - r.width / 2), int(o + inner * 0.13)
    cx, cy, R = o + inner * 0.42, ry + r.height - k * 3, inner * 0.34
    for q in range(18): # a dashed gold ring round her feet, like the Cuddle Zone
        a0 = q / 18 * 360
        g.arc((cx - R, cy - R * 0.4, cx + R, cy + R * 0.4), a0, a0 + 11, fill=(255, 209, 102, 255), width=max(3, int(inner * 0.016)))
    sh = Image.new('RGBA', (W, W)); ImageDraw.Draw(sh).ellipse((cx - R * 0.55, cy - R * 0.13, cx + R * 0.55, cy + R * 0.13), fill=(0, 0, 0, 110))
    bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    bg.alpha_composite(r, (rx, ry))
    kf = max(1, int(inner * 0.3 / frog.height))
    f = frog.resize((frog.width * kf, frog.height * kf), Image.NEAREST)
    fx, fy = int(o + inner * 0.95 - f.width), int(o + inner * 0.93 - f.height)
    sh = Image.new('RGBA', (W, W)); ImageDraw.Draw(sh).ellipse((fx + f.width * 0.12, fy + f.height * 0.9, fx + f.width * 0.85, fy + f.height * 1.03), fill=(0, 0, 0, 110))
    bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3)))
    bg.alpha_composite(f, (fx, fy))
    if rounded:
        m = Image.new('L', (W, W)); ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, W - 1), radius=W * 0.22, fill=255)
        bg.putalpha(m)
    return bg.resize((S, S), Image.LANCZOS) if S != W else bg
out = sys.argv[1]
icon(512).save(out + '/icon-512.png', optimize=True)
icon(512).resize((192, 192), Image.LANCZOS).save(out + '/icon-192.png', optimize=True)
icon(512).convert('RGB').resize((180, 180), Image.LANCZOS).save(out + '/apple-touch-icon.png', optimize=True)
icon(512, pad=0.19).save(out + '/icon-maskable-512.png', optimize=True)
def face():
    W = 512; bg = icon(512, rounded=True)
    m = bg.getchannel('A'); bg = Image.new('RGBA', (W, W), (0, 0, 0, 0)); g = Image.new('RGBA', (W, W))
    px = g.load()
    for y in range(W):
        for x in range(W):
            d = min(1, math.hypot(x - W / 2, y - W * 0.45) / (W * 0.7)); a, b = (74, 112, 52), (18, 30, 14)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * d) for i in range(3)) + (255,)
    head = rae.crop((0, 0, rae.width, int(rae.height * 0.6)))
    k = W * 0.92 / max(head.width, head.height)
    h = head.resize((int(head.width * k), int(head.height * k)), Image.NEAREST)
    g.alpha_composite(h, ((W - h.width) // 2, int(W * 0.06)))
    g.putalpha(m)
    return g
fav = face()
fav.resize((32, 32), Image.LANCZOS).save(out + '/favicon-32.png', optimize=True)
fav.resize((64, 64), Image.LANCZOS).save(out + '/favicon-64.png', optimize=True)
print('ok')
