# Tileable ballast and a track-bed tile (ballast + one concrete sleeper with clips), colours taken from George's photo.
import random, math
from PIL import Image, ImageDraw, ImageFilter
random.seed(7)
PAL = [(186,187,182),(158,158,158),(151,147,138),(129,139,141),(159,149,139),(110,112,110),(92,96,95),(72,82,81),(140,128,122),(170,160,150)]
def stones(W, H, n, rmin, rmax, bg=(38,40,40)):
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    for _ in range(n):
        cx, cy, r = random.uniform(0, W), random.uniform(0, H), random.uniform(rmin, rmax)
        col = random.choice(PAL); k = random.uniform(0.75, 1.1); col = tuple(min(255, int(c * k)) for c in col)
        m = random.randint(5, 8); a0 = random.uniform(0, 6.28)
        pts = [(math.cos(a0 + i * 6.283 / m) * r * random.uniform(0.6, 1.1), math.sin(a0 + i * 6.283 / m) * r * random.uniform(0.6, 1.1)) for i in range(m)]
        for ox in (-W, 0, W):
            for oy in (-H, 0, H):
                P = [(cx + x + ox, cy + y + oy) for x, y in pts]
                d.polygon([(x + r * 0.15, y + r * 0.2) for x, y in P], fill=(20, 20, 22))          # shadow
                d.polygon(P, fill=col)
                d.polygon([(cx + ox + x * 0.55 - r * 0.15, cy + oy + y * 0.55 - r * 0.2) for x, y in pts], fill=tuple(min(255, int(c * 1.12)) for c in col))   # lit top
    return im.filter(ImageFilter.GaussianBlur(0.6))
# 512 px = 2.5 m of ballast
b = stones(512, 512, 5200, 4, 9)
b.save('/home/user/frog-park/rae/img/floor_ballast.jpg', quality=86)
# track bed: 512 across = 3.2 m, 128 along = 0.65 m (one sleeper)
W, H = 512, 128
t = stones(W, H, 1500, 4, 9)
d = ImageDraw.Draw(t)
s0, s1 = int(W * (0.5 - 1.25 / 3.2)), int(W * (0.5 + 1.25 / 3.2)); y0, y1 = int(H * 0.3), int(H * 0.7)
d.rectangle((s0 - 2, y0 + 4, s1 + 3, y1 + 5), fill=(22, 22, 24))                                    # its shadow
for y in range(y0, y1):
    for x in range(s0, s1):
        g = 178 + random.randint(-14, 10) + int(8 * math.sin(x * 0.05))
        t.putpixel((x, y), (g, g - 2, g - 8))
d.line((s0, y0, s1, y0), fill=(205, 203, 196), width=2); d.line((s0, y1, s1, y1), fill=(120, 118, 112), width=2)
for k in range(30):                                                                                  # grime and odd stones on top
    x, y = random.randint(s0, s1), random.randint(y0, y1); d.ellipse((x, y, x + random.randint(2, 6), y + random.randint(2, 5)), fill=random.choice(PAL[5:8]))
for u in (0.5 - 0.7175 / 3.2, 0.5 + 0.7175 / 3.2):                                                    # baseplates and Pandrol clips
    x = int(W * u); d.rectangle((x - 16, y0 + 6, x + 16, y1 - 6), fill=(70, 66, 62))
    for sx in (-1, 1):
        cx = x + sx * 12; d.arc((cx - 7, int(H * 0.5) - 9, cx + 7, int(H * 0.5) + 9), 0, 360, fill=(48, 44, 42), width=3)
t = t.filter(ImageFilter.GaussianBlur(0.5))
t.save('/home/user/frog-park/rae/img/track_bed.jpg', quality=86)
print('ok')
