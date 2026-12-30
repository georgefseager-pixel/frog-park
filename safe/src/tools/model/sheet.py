# step 0: small repairs by hand to a bought model sheet, before George sees it: skin and hair towards the approved portrait, and anything too thin or too muddled to turn into a shape
# python3 sheet.py <who> <bought.png> <out.png>
import cv2, numpy as np, sys
who, src, dst = sys.argv[1:4]
im = cv2.imread(src, -1); a = im[..., 3].copy(); b = im[..., :3].astype(np.float32); H, W = a.shape; yy, xx = np.mgrid[:H, :W]
a = np.where(a >= 250, 255, np.where(a < 12, 0, a)).astype(np.uint8)
hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV); h, s, v = [hsv[..., k].astype(float) for k in range(3)]
# where the skin is (front face, back of the neck), and what to multiply its blue, green and red by
SKIN = {'freddie': ([(330, 85, 450, 235), (1115, 140, 1185, 215)], (1.19, 1.13, 1.03), 13), 'robin': ([(362, 135, 465, 256)], (1.24, 1.17, 1.06), 15),
        'gregor': ([(335, 85, 445, 172), (1090, 120, 1110, 150)], (1.05, 1.07, 1.03), 15), 'willow': ([(325, 120, 445, 262), (1105, 195, 1195, 245)], (1.17, 1.11, 1.04), 13),
        'jensen': ([(345, 100, 465, 240)], (.86, .92, .98), 16)}
if who in SKIN:
    boxes, mul, top = SKIN[who]; box = np.zeros((H, W), np.float32)
    for x0, y0, x1, y1 in boxes: box[y0:y1, x0:x1] = 1
    m = (((h <= top) | (h > 176)) & (s > 45) & (s < 178) & (v > 70)).astype(np.float32) * box
    if who == 'freddie': m *= ~((h > 11) & (s > 140) & (yy < 150))
    m = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2))), (0, 0), .9)[..., None]
    b = b * (1 - m) + np.clip(b * np.array(mul, np.float32), 0, 255) * m
if who == 'robin':   # her pink is pale and clean
    m = ((h > 160) & (h < 178) & (s > 60) & (v > 90)).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), .7)[..., None]; k = b * np.array([1.13, 1.15, 1.07], np.float32); b = b * (1 - m) + np.where(k > 235, 235 + (k - 235) * .5, k).clip(0, 255) * m
if who == 'willow':  # her coat is the white of fresh paper, not pink-grey. The grey suit and the metal stay as they are
    m = np.clip((v - 150) / 45, 0, 1) * np.clip((44 - s) / 14, 0, 1) * ~((yy < 265) & (xx > 318) & (xx < 450)); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)[..., None]
    g = b.mean(2, keepdims=True); w = np.clip(g * 1.12 + 2, 0, 250) * np.array([1.006, 1., .997], np.float32); b = b * (1 - m) + w * m
if who == 'doug':    # one clear row of interlocking points, like the portrait
    k = 12; x0, y0, x1, y1 = 360, 212, 422, 246; big = cv2.resize(b[y0:y1, x0:x1], None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); P = lambda pts: (np.array([[(x - x0) * k, (y - y0) * k] for x, y in pts])).astype(np.int32)
    X = np.linspace(369.5, 411.5, 60); up = 226.3 - 4.6 * np.abs((X - 390.5) / 21) ** 2.2; lo = 237.0 - 12.6 * np.abs((X - 390.5) / 21) ** 2.1; ring = P(list(zip(X, up)) + list(zip(X[::-1], lo[::-1])))
    cv2.fillPoly(big, [ring], (238, 243, 246), cv2.LINE_AA); inside = np.zeros(big.shape[:2], np.uint8); cv2.fillPoly(inside, [ring], 255); draw = big.copy(); n = 15; zx = np.linspace(371, 410, n)
    f = lambda x, t: (226.3 - 4.6 * abs((x - 390.5) / 21) ** 2.2) * (1 - t) + (237.0 - 12.6 * abs((x - 390.5) / 21) ** 2.1) * t
    cv2.polylines(draw, [P([(x, f(x, .1 if i % 2 else .9)) for i, x in enumerate(zx)])], False, (52, 50, 74), 9, cv2.LINE_AA)
    big = np.where(inside[..., None] > 0, draw, big); cv2.polylines(big, [P(list(zip(X, up)))], False, (38, 40, 74), 13, cv2.LINE_AA); cv2.polylines(big, [P(list(zip(X, lo)))], False, (52, 66, 128), 9, cv2.LINE_AA)
    b[y0:y1, x0:x1] = cv2.resize(cv2.GaussianBlur(big, (0, 0), 3), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
if who == 'beatrix': # wire-thin curls and the microphone's arm would come out as splinters
    fill = np.zeros((H, W), np.float32); fill[224:246, 417:450] = 1; fill = cv2.GaussianBlur(fill, (0, 0), 1.2)[..., None]; mir = 785 - xx
    soft = np.zeros((H, W), np.float32); soft[227:246, 416:430] = 1; soft[222:246, 430:452] = 1; soft = np.maximum(fill * (xx > 434)[..., None], cv2.GaussianBlur(soft, (0, 0), 2.6)[..., None])
    b = b * (1 - soft) + b[yy, np.clip(mir, 0, W - 1)] * soft; am = a[yy, np.clip(mir, 0, W - 1)].astype(np.float32); f1 = fill[..., 0]; a = (a * (1 - f1) + am * f1)
    poly = lambda pts: cv2.fillPoly(np.zeros((H * 8, W * 8 // 2), np.uint8), [(np.array(pts) * 8).astype(np.int32)], 255, cv2.LINE_AA)
    cut = np.zeros((H, W), np.float32)
    for pts in ([(290, 191), (297, 196), (304, 196), (309, 193), (312, 189), (313, 202), (315.5, 206), (318, 213), (323, 218), (327, 222), (326, 226), (331, 230.5), (337, 230.5), (340, 227), (343, 226), (344.5, 231), (347, 238), (347.5, 247), (344, 257), (342, 262), (290, 262)], [(443.5, 221), (446, 222.5), (449, 222), (451.5, 219), (453.5, 221), (456, 226), (449, 236), (441, 232)]):
        k = poly(pts); cut[:, :W // 2] = np.maximum(cut[:, :W // 2], cv2.resize(k, (W // 2, H), interpolation=cv2.INTER_AREA) / 255.)
    k = cv2.GaussianBlur(((s < 60) & (v > 60) & (xx > 442) & (xx < 454) & (yy > 185) & (yy < 226)).astype(np.float32), (0, 0), .8)[..., None]; b = b * (1 - k) + (b * .45 + np.array([18, 16, 18])) * k   # what's left of its arm is a curl by her ear
    c = cv2.GaussianBlur(cut, (0, 0), .5); a = np.clip(a * (1 - c), 0, 255).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8)); a[~np.isin(lab, [k for k in range(1, n) if st[k, 4] > 20000])] = 0
if who == 'rae-off':   # rings through her nose are too thin to be a shape
    m = np.zeros((H, W), np.uint8)
    for x0, x1 in ((396, 403), (415, 422)): m[173:188, x0:x1] = 255
    k = cv2.inpaint(b.clip(0, 255).astype(np.uint8), m, 4, cv2.INPAINT_TELEA).astype(np.float32); f = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1)[..., None]; b = b * (1 - f) + k * f
if who == 'beatrix-off':   # and so are the curls that hang below her ears: they stop level with them
    dark = ((v < 95) & (s < 90)).astype(np.float32); cut = np.zeros((H, W), np.float32)
    for x0, x1, tip in ((312, 344, 334), (440, 468, 444)): box = np.zeros((H, W), np.float32); box[216:266, x0:x1] = 1; cut = np.maximum(cut, box * dark * (yy > 224.5 - ((xx - tip) / 7.) ** 2 * 4))
    cut = cv2.GaussianBlur(cv2.dilate(cut, np.ones((3, 3))) * (yy > 217), (0, 0), .6); cut[226:266, 312:342] = 1; cut[226:266, 443:468] = 1; a = np.clip(a * (1 - cut), 0, 255); a[a < 40] = 0; a = a.astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8)); a[~np.isin(lab, [k for k in range(1, n) if st[k, 4] > 20000])] = 0
cv2.imwrite(dst, np.dstack([b.clip(0, 255).astype(np.uint8), a]))
