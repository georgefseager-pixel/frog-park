# step 1: python3 tidy.py freddie     cuts an approved model sheet into a front and a back, both the same size, on see-through for us and on plain grey for Meshy
import cv2, numpy as np, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'; who = sys.argv[1]; im = cv2.imread(S + f'../masters/{who}-model.png', -1); a = im[..., 3]; a[:] = np.where(a >= 250, 255, np.where(a < 12, 0, a))
n, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8)); keep = sorted([k for k in range(1, n) if st[k, 4] > 20000], key=lambda k: st[k, 0]); assert len(keep) == 2, [list(st[k]) for k in keep]; side = int(max(st[k, 2:4].max() for k in keep) * 1.06); P = []
for nme, k in zip(('front', 'back'), keep):
    x, y, w, h, _ = st[k]; c = np.zeros((side, side, 4), np.uint8); ox, oy = (side - w) // 2, (side - h) // 2; p = im[y:y + h, x:x + w].copy(); p[lab[y:y + h, x:x + w] != k] = 0; c[oy:oy + h, ox:ox + w] = p; cv2.imwrite(S + f'{who}-{nme}.png', c)
    f = c[..., 3:].astype(float) / 255; g = (c[..., :3] * f + 236 * (1 - f)).astype(np.uint8); g = cv2.resize(g, (1536, 1536), interpolation=cv2.INTER_LANCZOS4); cv2.imwrite(S + f'{who}-{nme}-send.png', g); P.append(g); print(who, nme, side, 'body', w, h)
