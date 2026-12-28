# step 4b, Rae only: python3 trim-rae.py      the red edges of her armour, after bake.py and before pack.py.
# The picture sees her front and her back. Round the sides the red ended in blots: her thigh plates get their edge painted again by hand, the same width all the way round, and it's cleaned off everything else that caught some. Nothing above her collar is touched
import os, sys, numpy as np, cv2; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from lib3 import raster; from joint import plates
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'; d = np.load(S + 'rae-baked.npz'); V, F, uv, part = d['V'].astype(float), d['F'], d['uv'], d['part'][d['F'][:, 0]]; tex = cv2.imread(S + 'rae-tex.png').astype(np.float32); T = tex.shape[0]
c = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); area = np.linalg.norm(n, axis=1); n /= area[:, None] + 1e-15; G = np.unique(np.round(V, 5), axis=0, return_inverse=True)[1].reshape(-1)[F]; W = np.zeros((G.max() + 1, 3)); W[G.reshape(-1)] = V[F.reshape(-1)]
whole = plates(V, F, G, c[:, 1] < .235)
# where each plate is, as (a spot on it, how sharp a corner its face stops at, how wide the red is, how much of the plate it goes round: a test)
SPOTS = dict(thighR=((-.115, -.1, .02), 40, .0068), thighL=((.155, -.1, .02), 40, .0068))
E = {}
for f in range(len(F)):
    for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault((min(G[f, a], G[f, b]), max(G[f, a], G[f, b])), []).append(f)
def face_of(spot, deg):   # the top of a plate: from there until a sharp corner
    k = np.where(area > np.median(area))[0]; f0 = k[np.linalg.norm(c[k] - spot, axis=1).argmin()]; on = {f0}; todo = [f0]; lim = np.cos(np.radians(deg))
    while todo:
        f = todo.pop()
        for a, b in ((0, 1), (1, 2), (2, 0)):
            for g in E[(min(G[f, a], G[f, b]), max(G[f, a], G[f, b]))]:
                if g not in on and n[f] @ n[g] > lim and whole[g] == whole[f0]: on.add(g); todo.append(g)
    m = np.zeros(len(F), bool); m[list(on)] = True; return m
if __name__ == '__main__':
    got = {k: face_of(np.array(s), dg) for k, (s, dg, w) in SPOTS.items()}; RC = .02; flip = lambda p: p * [-1, 1, 1] + [2 * RC, 0, 0]
    # her right thigh plate has the end of a strap lying on it, and it runs smoothly into the plate. The left one stops where it should, so copy that
    tongue = whole == whole[np.linalg.norm(c - (.155, -.072, .012), axis=1).argmin()]; q = np.where(got['thighR'])[0]; got['thighR'][q[cKDTree(c[tongue]).query(flip(c[q]))[0] < cKDTree(c[got['thighL']]).query(flip(c[q]))[0]]] = False
    if len(sys.argv) > 1:
        out = []; pal = dict(zip(got, np.random.RandomState(5).randint(80, 255, (len(got), 3)).astype(float)))
        for an, cx, cy, r in ((0, 0, .02, .27), (1.3, 0, .02, .27), (-1.3, 0, .02, .27), (3.14, 0, .02, .27)):
            cs, s = np.cos(an), np.sin(an); X = cs * V[:, 0] - s * V[:, 2] - cx; Z = s * V[:, 0] + cs * V[:, 2]; R = 760; P = np.stack([(X / r + 1) * R / 2, (1 - (V[:, 1] - cy) / r) * R / 2], -1); D, I, B = raster(P, Z, F, R, R); m = I >= 0; col = np.full((len(F), 3), 70.)
            for k, q in got.items(): col[q] = pal[k]
            im = np.zeros((R, R, 3)); im[m] = col[I[m]] * (.5 + .5 * np.clip(s * n[I[m]][:, 0] + cs * n[I[m]][:, 2], 0, 1))[:, None]; e = np.zeros((R, R), bool); e[:, 1:] |= I[:, 1:] != I[:, :-1]; e[1:] |= I[1:] != I[:-1]; im[e] *= .7; out.append(im)
        cv2.imwrite(sys.argv[1], np.hstack(out)); print({k: int(v.sum()) for k, v in got.items()}); sys.exit()
    D, I, B = raster(uv * T, np.zeros(len(V)), F, T, T); m = I >= 0; f = I[m]; p = (V[F[f]] * B[m][..., None]).sum(1); col = tex[m]; hsv = cv2.cvtColor(np.clip(col, 0, 255).astype(np.uint8)[None], cv2.COLOR_BGR2HSV)[0].astype(int); red = ((hsv[:, 0] < 9) | (hsv[:, 0] > 170)) & (hsv[:, 1] > 75) & (hsv[:, 2] > 50); ax = np.abs(p[:, 0] - RC); y = p[:, 1]
    def plain(q, src):   # the red there turns into whatever's round it
        k = np.where(q & red)[0]; s_ = np.where(src & ~near)[0]
        if len(k) and len(s_): i = cKDTree(p[s_]).query(p[k], k=24)[1]; col[k] = np.median(col[s_][i], 1)
    halo = np.zeros((T, T), np.uint8); halo[m] = red; near = cv2.dilate(halo, np.ones((7, 7)))[m] > 0; smooth = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); RED = np.array([49, 62, 203], np.float32)
    def paint(q, a): lum = col[q].mean(1); g = np.clip(lum / np.median(lum), .72, 1.25)[:, None]; col[q] = col[q] * (1 - a[:, None]) + RED * g * a[:, None]
    for k, fs in got.items():
        w = SPOTS[k][2]; mine = np.isin(whole, np.unique(whole[fs])) & (np.abs(c[:, 0] - c[fs][:, 0].mean()) < .09) & (np.abs(c[:, 1] - c[fs][:, 1].mean()) < .09); q = fs[f]; plain(mine[f] & ~q, mine[f] & ~q); plain(q, q)
        es = {}
        for t in np.where(fs)[0]:
            for a, b in ((0, 1), (1, 2), (2, 0)): e = (min(G[t, a], G[t, b]), max(G[t, a], G[t, b])); es[e] = es.get(e, 0) + 1
        es = np.array([e for e, v in es.items() if v == 1]); l = connected_components(coo_matrix((np.ones(len(es)), (es[:, 0], es[:, 1])), (len(W),) * 2), False)[1][es[:, 0]]; long = max(np.unique(l), key=lambda i: np.linalg.norm(W[es[l == i, 0]] - W[es[l == i, 1]], axis=1).sum()); es = es[l == long]; pts = np.concatenate([W[a] + (W[b] - W[a]) * np.linspace(0, 1, 40)[:, None] for a, b in es])
        dist = cKDTree(pts).query(p[q])[0]; paint(q, smooth((w - dist) / .0012 + .5) * smooth((n[f[q]][:, 2] + .72) / .1)); print(k, int(fs.sum()), 'faces')
    # straps and trousers that caught some of it, and the sides of her pouches
    knees = [whole[np.linalg.norm(c - spot, axis=1).argmin()] for spot in ((-.058, -.215, .07), (.105, -.215, .07))]; legs = (y < -.03) & (y > -.29) & ~np.isin(f, np.where(np.any(list(got.values()), 0))[0]) & ~np.isin(whole[f], knees); plain(legs, legs)
    for spot in ((.09, .0, .06), (-.05, .0, .06)): q = whole[f] == whole[np.linalg.norm(c - spot, axis=1).argmin()]; plain(q, q)
    # her knee pads: red round the front only
    for k in knees: q = whole[f] == k; plain(q & (n[f][:, 2] < .12), q)
    tex[m] = col; miss = (~m).astype(np.uint8); d_, i_ = cv2.distanceTransformWithLabels(miss, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros((i_.max() + 1, 3), np.float32); lut[i_[m]] = tex[m]; low = np.zeros(i_.max() + 1, bool); low[i_[m]] = y < .235; g = (~m) & (d_ < 9) & low[i_]; tex[g] = lut[i_[g]]
    cv2.imwrite(S + 'rae-tex.png', np.clip(tex, 0, 255).astype(np.uint8))
