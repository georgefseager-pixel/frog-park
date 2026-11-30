"""Puzzle 021 'Portrait of a Poodle': compose Lady Loftwick's portrait and an 'improved' copy with 5 local edits.
Writes public/assets/puzzles/021a.png, 021b.png and prints the diff rects for content/puzzles.ts."""
import colorsys, json
import numpy as np
from PIL import Image
W, H = 160, 128
bg = Image.open('public/assets/bg/museum_office.png').convert('RGBA').crop((80, 40, 80 + W, 40 + H))
a = Image.new('RGBA', (W, H)); a.alpha_composite(bg)
# gilt frame
px = np.array(a); fr = [(226, 184, 75), (178, 132, 48), (122, 84, 30)]
for i, c in enumerate(fr * 2):
    px[i, :, :3] = c; px[H - 1 - i, :, :3] = c; px[:, i, :3] = c; px[:, W - 1 - i, :3] = c
px[6:H - 6, 6:W - 6, :3] = (px[6:H - 6, 6:W - 6, :3] * 0.55 + np.array([60, 30, 50]) * 0.45).astype(np.uint8)
a = Image.fromarray(px)
lw = Image.open('public/assets/chars/loftwick/neutral.png').convert('RGBA')
bb = lw.getbbox(); lw = lw.crop(bb); s = (H - 10) / lw.height
lw = lw.resize((int(lw.width * s), int(lw.height * s)), Image.NEAREST)
a.alpha_composite(lw, ((W - lw.width) // 2, H - 6 - lw.height))
A = np.array(a).astype(np.int32); B = A.copy()
fig = np.array(Image.new('RGBA', (W, H)))
tmp = Image.new('RGBA', (W, H)); tmp.alpha_composite(lw, ((W - lw.width) // 2, H - 6 - lw.height)); fig = np.array(tmp)[..., 3] > 0
def busy(x, y, w, h): return np.std(A[y:y + h, x:x + w, :3])
def hue(x, y, w, h, d):
    for j in range(y, y + h):
        for i in range(x, x + w):
            r, g, b_ = B[j, i, :3] / 255; hh, ll, ss = colorsys.rgb_to_hls(r, g, b_)
            if ss > 0.15: B[j, i, :3] = [int(v * 255) for v in colorsys.hls_to_rgb((hh + d) % 1, ll, ss)]
def flip(x, y, w, h): B[y:y + h, x:x + w] = B[y:y + h, x:x + w][:, ::-1]
def erase(x, y, w, h):
    edge = np.concatenate([B[y - 1, x:x + w, :3], B[y + h, x:x + w, :3]]); B[y:y + h, x:x + w, :3] = edge.mean(0).astype(int)
# Five hand-placed differences (x, y, w, h in the 160x128 picture).
def whiten(x, y, w, h):
    m = (B[y:y + h, x:x + w, 0] > 200) & (B[y:y + h, x:x + w, 1] < 190)
    B[y:y + h, x:x + w, :3][m] = [246, 243, 240]
def shift(x, y, w, h, dx): B[y:y + h, x:x + w] = A[y:y + h, x + dx:x + dx + w]
rects = [[74, 19, 23, 16], [108, 26, 32, 30], [93, 47, 9, 9], [35, 56, 16, 36], [6, 6, 20, 36]]
hue(*rects[0], 0.55)          # head bow: pink -> blue
hue(*rects[1], 0.75)          # lamp shade: green -> red
whiten(*rects[2])             # one blushing cheek gone
shift(*rects[3], -14)         # the lorgnette has vanished
flip(*rects[4])               # the bust on the shelf faces the other way
a.save('public/assets/puzzles/021a.png'); Image.fromarray(B.astype(np.uint8)).save('public/assets/puzzles/021b.png')
print(json.dumps(rects))
