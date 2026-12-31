"""Cuts the things you find out of their backgrounds, so each one's its own shape. python cut.py <out folder> <out folder>/cut  (needs opencv-python-headless)"""
import glob, os, sys
import cv2, numpy as np
OUT, TO = sys.argv[1:3]; os.makedirs(TO, exist_ok=True)
# Roughly where each one is, out of 384: left, top, right, bottom
BOX = {'ammo': (80, 66, 298, 322), 'box': (84, 94, 306, 310), 'crowbar': (50, 84, 352, 316), 'dog': (108, 48, 286, 366), 'food': (120, 76, 272, 330), 'fuel': (98, 58, 290, 346), 'materials': (46, 106, 348, 312), 'medicine': (98, 124, 316, 290), 'pack': (72, 40, 326, 348), 'radio': (128, 26, 254, 346), 'scrap': (76, 64, 312, 320), 'vest': (68, 44, 312, 354), 'water': (138, 44, 240, 354)}
BY_HAND = {'crowbar': [(56, 297), (60, 292), (150, 217), (230, 150), (290, 97), (299, 91), (311, 89), (346, 99), (345, 108), (337, 109), (312, 103), (302, 105), (294, 113), (232, 169), (150, 238), (72, 310), (66, 312), (60, 307)]}      # too dark, on too dark a table, to find by itself
for f in sorted(glob.glob(f'{OUT}/things/*.png')):
    k = os.path.basename(f)[:-4]; im = cv2.imread(f); S = im.shape[0]
    if k not in BOX: continue
    x0, y0, x1, y1 = BOX[k]; m = np.zeros((S, S), np.uint8); cv2.grabCut(cv2.convertScaleAbs(im, alpha=1.7, beta=12), m, (x0, y0, x1 - x0, y1 - y0), np.zeros((1, 65)), np.zeros((1, 65)), 9, cv2.GC_INIT_WITH_RECT)
    if k in BY_HAND: m = cv2.fillPoly(np.zeros((S, S), np.uint8), [np.array(BY_HAND[k])], 1)
    a = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); a = a if k in BY_HAND else cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(a); big = max(range(1, n), key=lambda i: st[i][4]); a = np.isin(lab, [i for i in range(1, n) if st[i][4] > st[big][4] * .012]).astype(np.uint8) * 255
    c, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a = cv2.drawContours(np.zeros_like(a), c, -1, 255, -1); a = cv2.GaussianBlur(a, (5, 5), 0)
    cv2.imwrite(f'{TO}/{k}.png', np.dstack([im, a]))
