# step 2b for somebody off duty: python3 thin.py rae 20000      Meshy's newer model gives a very fine shape (<who>-off-fine.glb), which is what the colours are worked out on. This makes
#   <who>-off-mid0.npz  for deciding what everything is made of (60,000 faces, serrated creases smoothed)
#   <who>-off-mesh0.glb what the game gets (about 20,000). The head and the hands are swollen while it throws corners away, so they keep more of them
import sys, os, numpy as np, trimesh, fast_simplification as fs; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
S = os.path.dirname(os.path.abspath(__file__)) + '/../../../art/models/'
def smooth(V, F, n=6):
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(V),) * 2).tocsr(); W = W + W.T; W.data[:] = 1; d = np.maximum(np.asarray(W.sum(1)).ravel(), 1)
    for _ in range(n): V = V + .5 * (W @ V / d[:, None] - V); V = V - .53 * (W @ V / d[:, None] - V)     # out and back again, so nothing shrinks
    return V
def load(who):
    m = trimesh.load(S + who + '-off-fine.glb', force='mesh', process=False); m.merge_vertices(merge_tex=True, merge_norm=True); V = np.array(m.vertices); F = np.array(m.faces); V = V * (.95 / np.ptp(V[:, 1])); V[:, 1] -= V[:, 1].min() + .475
    c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (len(V),) * 2), False)[1]; n = np.bincount(c); keep = n[c] >= 60; print('bits', len(n), 'dropped', (n < 60).sum(), 'corners', (~keep).sum()); F = F[keep[F].all(1)]; u, i = np.unique(F, return_inverse=True); return V[u], i.reshape(-1, 3)
if __name__ == '__main__':
    who, n = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 20000; V, F = load(who); V = smooth(V, F, 10); print(who, len(V), len(F), 'arms', np.abs(V[:, 0]).max().round(3))
    U, G = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=min(len(F), 60000), agg=1); np.savez(S + who + '-off-mid0.npz', V=U.astype(float), F=G)
    ax = np.abs(V[:, 0]); wr = ax.max() - .075; yy = np.linspace(-.6, .6, 4001); s = 1 + .75 * np.clip((yy - .20) / .05, 0, 1); Y = np.cumsum(s) * (yy[1] - yy[0]); xx = np.linspace(0, .6, 4001); g = 1 + 1.1 * np.clip((xx - wr + .02) / .02, 0, 1); X = np.cumsum(g) * (xx[1] - xx[0]); c = V[ax > wr].mean(0)
    h = np.interp(ax, xx, g); y = c[1] + (V[:, 1] - c[1]) * h; k = np.interp(y, yy, s); P = np.stack([np.sign(V[:, 0]) * np.interp(ax, xx, X) * k, np.interp(y, yy, Y), (c[2] + (V[:, 2] - c[2]) * h) * k], 1)
    U, G = fs.simplify(P.astype(np.float32), F.astype(np.int32), target_count=n, agg=4)
    y = np.interp(U[:, 1], Y, yy); k = np.interp(y, yy, s); q = np.interp(np.abs(U[:, 0]) / k, X, xx); h = np.interp(q, xx, g); Q = np.stack([np.sign(U[:, 0]) * q, c[1] + (y - c[1]) / h, c[2] + (U[:, 2] / k - c[2]) / h], 1); from scipy.spatial import cKDTree      # and back to its own size
    a, b = V[F], Q[G]; print('thin', len(Q), len(G), 'head', (Q[G][:, :, 1].min(1) > .24).sum(), 'hands', (np.abs(Q[G][:, :, 0]).min(1) > wr).sum(), 'size', np.ptp(Q, 0).round(3)); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, j], fn) for j in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    gn = np.cross(b[:, 1] - b[:, 0], b[:, 2] - b[:, 0]); M = np.zeros_like(Q); [np.add.at(M, G[:, j], gn) for j in range(3)]; M /= np.linalg.norm(M, axis=1, keepdims=True) + 1e-12     # light falls on it as it does on the fine shape: that's where its corners get their directions from
    d, i = cKDTree(V).query(Q, k=12); ok = (N[i] * M[:, None]).sum(-1) > .2; w = np.where(ok, 1 / (d + 2e-4) ** 2, 0); nn = (N[i] * w[..., None]).sum(1); L = np.linalg.norm(nn, axis=1); nn = np.where(L[:, None] > 1e-6, nn / np.maximum(L, 1e-9)[:, None], M); trimesh.Trimesh(Q, G, vertex_normals=nn, process=False).export(S + who + '-off-mesh0.glb')
