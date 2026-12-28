# step 3b, only for a shape that arrives with far too many corners (Freddie's, which came from Meshy's other model): python3 lighten.py freddie-fine.glb freddie-mesh.glb 17000
# smooths the serrated creases, halves the size so it matches everybody else, and throws corners away. The head is swollen while it does it, so it keeps more of them. pip install fast-simplification
import sys, os, numpy as np, trimesh, fast_simplification as fs; from scipy.sparse import coo_matrix
S = os.path.dirname(os.path.abspath(__file__)) + '/../../../art/models/'; a, b, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
m = trimesh.load(S + a, force='mesh', process=False); m.merge_vertices(merge_tex=True, merge_norm=True); V = np.array(m.vertices) * (.95 / np.ptp(m.vertices[:, 1])); F = np.array(m.faces)
e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); W = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(V),) * 2).tocsr(); W = W + W.T; W.data[:] = 1; d = np.asarray(W.sum(1)).ravel()
for i in range(6): V = V + .5 * (W @ V / d[:, None] - V); V = V - .53 * (W @ V / d[:, None] - V)     # out and back again, so nothing shrinks
yy = np.linspace(-.6, .6, 4001); s = 1 + 1.1 * np.clip((yy - .20) / .05, 0, 1); Y = np.cumsum(s) * (yy[1] - yy[0]); k = np.interp(V[:, 1], yy, s); U = np.stack([V[:, 0] * k, np.interp(V[:, 1], yy, Y), V[:, 2] * k], 1)
U, G = fs.simplify(U.astype(np.float32), F.astype(np.int32), target_count=n, agg=2); y = np.interp(U[:, 1], Y, yy); k = np.interp(y, yy, s); V = np.stack([U[:, 0] / k, y, U[:, 2] / k], 1).astype(np.float64); print(len(V), len(G), 'head', (V[G][:, :, 1].min(1) > .24).sum(), np.ptp(V, 0))
trimesh.Trimesh(V, G, process=False).export(S + b)
