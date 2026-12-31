"""Finds everybody's face in their photographs, so the small square ones are cropped round it, chin and all.
python faces.py <out folder> <this folder>/faces.txt  (needs opencv-python-headless 4)"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
OUT, TO = sys.argv[1:3]; cv2.setNumThreads(1)
BY_HAND = {'terry': (112, 100, 250), 'kofi': (112, 88, 254), 'hannah': (68, 111, 231)}         # left, top and size, out of 480 by 576, for the ones it can't make out
def look(f):
    im = cv2.equalizeHist(cv2.cvtColor(cv2.resize(cv2.imread(f), (480, 576), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)); r = []
    for n in ('default', 'alt2', 'alt'):
        c = cv2.CascadeClassifier(f'{cv2.data.haarcascades}haarcascade_frontalface_{n}.xml')
        for x, y, w, _ in c.detectMultiScale(im, 1.06, 5, minSize=(180, 180), maxSize=(320, 320)):
            if 170 < x + w / 2 < 310 and 40 < y < 190: r.append((x + w / 2, y + w / 2, w / (1.03 if n == 'default' else 1)))
    return f, tuple(sorted(v)[len(v) // 2] for v in zip(*r)) if r else None
with ThreadPoolExecutor(3) as pool: got = dict(pool.map(look, sorted(sum((glob.glob(f'{OUT}/{k}/*.png') for k in ('people', 'hurt', 'turned')), []))))
lines = []
for f in sorted(glob.glob(f'{OUT}/people/*.png')):
    n = os.path.basename(f)[:-4]; h = BY_HAND.get(n); well = (h[0] + h[2] / 2, h[1] + h[2] / 2, h[2]) if h else got[f]
    for k in ('people', 'hurt', 'turned'):
        b = got.get(f'{OUT}/{k}/{n}.png'); ok = b and not (h and k == 'people') and (well is None or abs(b[0] - well[0]) < 34 and abs(b[1] - well[1]) < 34 and abs(b[2] / well[2] - 1) < .16); b = b if ok else well
        if b is None: print('nobody in', k, n); continue
        lines.append(f'{k} {n} {b[0]:.0f} {b[1]:.0f} {b[2]:.0f}' + ('' if ok else '  # from the other picture'))
open(TO, 'w').write('# Middle of the face, across and down, and how big it is, out of 480 by 576. Made by faces.py\n' + '\n'.join(lines) + '\n'); print(len(lines), 'faces,', sum('#' in l for l in lines), 'guessed')
