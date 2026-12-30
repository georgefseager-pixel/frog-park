# python3 heads.py <out.png> rae doug ...     does the sculpted face line up with the approved picture? The picture, the bare shape seen from exactly the same place, and one over the other. Nothing's bent. The numbers are the front picture's own pixels
import sys, os, json, cv2, numpy as np; from wear import cam, S, norms; from lib3 import raster
OUT = json.load(open(S + 'faces.json')); rows = []; R = int(os.environ.get('BIG', 460)); two = 'BIG' in os.environ
for n in sys.argv[2:]:
    w = n + '-off'; d = np.load(S + w + '-mid.npz'); V, F = d['V'], d['F'].astype(int); N = norms(V, F); C = json.load(open(S + w + '-cam.json'))['front']; im = cv2.imread(S + w + '-front.png', -1); H = im.shape[0]; x, y, k = OUT[w]; x -= 14; y -= 14; k += 28; u, z = cam(V, C, 1); D, I, B = raster((u * H - [x, y]) / k * R, z, F, R, R); m = I >= 0; nn = np.zeros((R, R, 3)); nn[m] = (N[F[I[m]]] * B[m][..., None]).sum(1)
    cl = np.where(m, np.clip(.55 + .35 * nn[..., 1] + .32 * nn[..., 0] + .15 * nn[..., 2], 0, 1) * 235, 60); g = np.abs(np.gradient(nn, axis=0)).sum(2) + np.abs(np.gradient(nn, axis=1)).sum(2); cl = cl * (1 - np.clip(g * 2.5, 0, .7)); cl = np.dstack([cl] * 3); a = im[..., 3:] / 255.; p = im[..., :3] * a + 120 * (1 - a); M = np.float32([[k / R, 0, x], [0, k / R, y]]); p = cv2.warpAffine(p.astype(np.float32), M, (R, R), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP); mix = p * .5 + cl * .5; row = []
    for q in (p, cl, mix)[:2 if two else 3]:
        q = np.ascontiguousarray(np.clip(q, 0, 255).astype(np.uint8))
        for i in range(k + 1):
            if (x + i) % 10 == 0: X = min(int(i * R / k), R - 1); q[:, X] = q[:, X] * .7 + np.array([255, 255, 0]) * .3; cv2.putText(q, str(x + i), (X + 1, 9), 0, .3 if not two else .4, (0, 0, 255), 1)
            if (y + i) % 10 == 0: Y = int(i * R / k); q[min(Y, R - 1)] = q[min(Y, R - 1)] * .7 + np.array([255, 255, 0]) * .3; cv2.putText(q, str(y + i), (1, Y - 1), 0, .3 if not two else .4, (0, 0, 255), 1)
        row.append(q)
    rows.append(np.hstack(row))
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(rows[i:i + 1]) for i in range(len(rows))]))
