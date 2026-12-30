# python3 look.py <out.png> jensen f,-.2,.2,-.1,.2 b,...      a ruler for writing recipes_off.py: a bit of somebody seen square on from one side, three times over: what it's made of, the picture as it's laid on it, and the finished texture. With the shape's own units along the edges. CLOTHES=1 leaves the head off, to see shoulders from above (hair that hangs down stays)
import sys, os, json, numpy as np, cv2; from lib3 import raster; HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'
AX = {'f': lambda p: (p[:, 0], p[:, 1], p[:, 2]), 'b': lambda p: (p[:, 0], p[:, 1], -p[:, 2]), 'r': lambda p: (p[:, 2], p[:, 1], p[:, 0]), 'l': lambda p: (p[:, 2], p[:, 1], -p[:, 0]), 't': lambda p: (p[:, 0], p[:, 2], p[:, 1]), 'u': lambda p: (p[:, 0], p[:, 2], -p[:, 1])}
def views(who, specs, W=620):
    b = np.load(S + who + '-off-baked.npz'); k = np.load(S + who + '-off-kept.npz'); V, F, uv, N = b['V'].astype(float), b['F'], b['uv'], np.nan_to_num(b['N'].astype(float)); F = F[b['made'] < 2] if os.environ.get('CLOTHES') else F; tex = cv2.imread(S + who + '-off-tex.png'); fl = cv2.imread(S + who + '-off-flat.png'); T = tex.shape[0]; pic = np.full((T, T, 3), 200, np.float32); ok = k['I'] >= 0; pic[ok] = np.where(k['rel'][:, None] > .02, k['col'], [200, 120, 200]); rows = []
    for sp in specs:
        v, *r = sp.split(','); x0, x1, y0, y1 = map(float, r); s = W / (x1 - x0); H = int((y1 - y0) * s); X, Y, Z = AX[v](V); P = np.stack([(X - x0) * s, (y1 - Y) * s], 1); D, I, B = raster(P, Z, F, H, W); m = I >= 0; q = (uv[F[I[m]]] * B[m][..., None]).sum(1) * T; q = np.clip(q.astype(int), 0, T - 1); n = (N[F[I[m]]] * B[m][..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; nn = np.zeros((H, W, 3)); nn[m] = n; g = np.abs(np.gradient(nn, axis=0)).sum(2) + np.abs(np.gradient(nn, axis=1)).sum(2); jump = np.maximum(np.abs(D - np.roll(D, 1, 0)), np.abs(D - np.roll(D, 1, 1))) > .006; L = (AX[v](n)[2] * .4 + .6)[:, None]; row = []
        for i, t in enumerate((fl, pic, tex)):
            im = np.full((H, W, 3), 235.); c = t[q[:, 1], q[:, 0]].astype(float); im[m] = c * L if i == 0 else c
            if i == 0: im *= (1 - np.clip(g * 2.2, 0, .8))[..., None]; im[jump & m] = 0
            im = np.ascontiguousarray(np.clip(im, 0, 255).astype(np.uint8)); st = next(q for q in (.01, .02, .05, .1) if (x1 - x0) / q < 26)
            for a in np.arange(np.ceil(x0 / st) * st, x1, st): x = int((a - x0) * s); im[:, x] = im[:, x] * .7 + np.array([255, 255, 0]) * .3; cv2.putText(im, f'{a:.2f}'.replace('0.', '.'), (x + 1, 9), 0, .3, (0, 0, 255), 1)
            for a in np.arange(np.ceil(y0 / st) * st, y1, st): y = int((y1 - a) * s); im[min(y, H - 1)] = im[min(y, H - 1)] * .7 + np.array([255, 255, 0]) * .3; cv2.putText(im, f'{a:.2f}'.replace('0.', '.'), (1, y - 1), 0, .3, (0, 0, 255), 1)
            row.append(im)
        row = np.hstack(row); cv2.putText(row, f'{who} {v}', (W // 2, H - 5), 0, .5, (0, 0, 0), 2); rows.append(row)
    return np.vstack(rows)
if __name__ == '__main__': cv2.imwrite(sys.argv[1], views(sys.argv[2], sys.argv[3:]))
