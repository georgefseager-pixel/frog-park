# somebody's head as plain clay from five sides, skin in one colour and hair in another: python3 heads3.py out.png "" rae robin ...      (or 0, 1 for the shape before each step of the work: "1" is before bend.py)
import sys, os, numpy as np, cv2; from lib3 import raster; S = os.path.dirname(os.path.abspath(__file__)) + '/../../../art/models/'
def norms(V, F): fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, j], fn) for j in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def view(V, F, N, col, a, up=0, W=420, mid=(0, .335, .0), size=.27, wire=False):
    c, s = np.cos(a), np.sin(a); P = V - mid; X = c * P[:, 0] - s * P[:, 2]; Z = s * P[:, 0] + c * P[:, 2]; c, s = np.cos(up), np.sin(up); Y = c * P[:, 1] - s * Z; Z = s * P[:, 1] + c * Z; q = np.stack([(X / size + .5) * W, (.5 - Y / size) * W], -1); D, I, B = raster(q, Z, F, W, W); m = I >= 0; n = (N[F[I[m]]] * B[m][..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    c, s = np.cos(a), np.sin(a); nx = c * n[:, 0] - s * n[:, 2]; nz = s * n[:, 0] + c * n[:, 2]; l = np.clip(.35 * -nx + .5 * n[:, 1] + .75 * nz, -.2, 1) * .62 + .36; im = np.full((W, W, 3), 60, np.uint8); im[m] = np.clip(col[I[m]] * l[:, None], 0, 255); d = np.where(m, D, -1); e = np.abs(cv2.Laplacian(d.astype(np.float32), cv2.CV_32F)) > .012; im[e & m] = im[e & m] * .4
    if wire: g = np.zeros_like(I, bool); g[:, 1:] |= I[:, 1:] != I[:, :-1]; g[1:] |= I[1:] != I[:-1]; im[g] = im[g] * .75
    return im
SK, HA = np.array([170, 195, 240.]), np.array([190, 130, 110.])
if __name__ == '__main__':
    out, v, names = sys.argv[1], sys.argv[2], sys.argv[3:]; rows = []
    for n in names:
        d = np.load(f'{S}{n}-off-mid{v}.npz'); V, F = d['V'], d['F']; N = norms(V, F); sk = d['skin'] if 'skin' in d else np.zeros(len(F), bool); col = np.where(sk[:, None], SK, HA); top = {'freddie': .35, 'doug': .34, 'gregor': .36, 'jensen': .345}.get(n, .325); r = [view(V, F, N, col, a, mid=(0, top, 0)) for a in (0, .7, 1.45, -.7, -1.45)]; r[0] = r[0].copy(); cv2.putText(r[0], n, (5, 20), 0, .6, (255, 255, 255), 2); rows.append(np.hstack(r))
    cv2.imwrite(out, np.vstack(rows))
