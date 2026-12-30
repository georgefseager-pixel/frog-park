"""For every building: how many places of each sort are within ten minutes' walk, along real streets. Writes walk.npz."""
import heapq, pickle, time
import numba as nb, numpy as np, pyarrow.parquet as pq, shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from common import p, to_m

REACH = 800.0        # metres: about ten minutes on foot
t0 = time.time()
say = lambda *a: print(f'{time.time() - t0:5.0f}s', *a, flush=True)
r = pq.read_table(p('ov', 'segment.parquet'), columns=['geometry', 'subtype', 'class'])
ok = np.array([s == 'road' and c != 'motorway' for s, c in zip(r['subtype'].to_pylist(), r['class'].to_pylist())])
g = shapely.from_wkb(r['geometry'].to_numpy(zero_copy_only=False))[ok]
ll, seg = shapely.get_coordinates(g, return_index=True); m = to_m(ll)
key = np.round(ll[:, 0] * 1e7).astype(np.int64) * 10 ** 10 + np.round(ll[:, 1] * 1e7).astype(np.int64)
_, v, cnt = np.unique(key, return_inverse=True, return_counts=True)
end = np.r_[True, np.diff(seg) != 0]; last = np.r_[end[1:], True]
isnode = (cnt[v] > 1) | end | last
num = np.full(cnt.size, -1); num[np.unique(v[isnode])] = np.arange(len(np.unique(v[isnode])))
step = np.r_[0, np.hypot(*np.diff(m, axis=0).T)]; step[end] = 0; cum = np.cumsum(step)
i = np.flatnonzero(isnode); a, b = i[:-1], i[1:]; same = seg[a] == seg[b]; a, b = a[same], b[same]
A, B, W = num[v[a]], num[v[b]], (cum[b] - cum[a])
N = num.max() + 1; pos = np.zeros((N, 2)); pos[num[v[i]]] = m[i]
src, dst, w = np.r_[A, B], np.r_[B, A], np.r_[W, W].astype(np.float32)
o = np.argsort(src, kind='stable'); dst = dst[o].astype(np.int32); w = w[o]; ptr = np.r_[0, np.cumsum(np.bincount(src, minlength=N))]
say(N, 'junctions', len(A), 'stretches of street')


@nb.njit(parallel=True)
def spread(start, off, types, ptr, dst, w, N, T, reach):
    parts = nb.get_num_threads(); out = np.zeros((parts, N, T), np.uint16)
    for part in nb.prange(parts):
        dist = np.full(N, np.inf, np.float32)
        for s in range(part, len(start), parts):
            h = [(off[s], start[s])]; seen = [start[s]]; dist[start[s]] = off[s]
            while h:
                d, u = heapq.heappop(h)
                if d > dist[u]: continue
                for t in range(T):
                    if types[s] >> t & 1: out[part, u, t] += 1
                for e in range(ptr[u], ptr[u + 1]):
                    nd = np.float32(d + w[e]); x = dst[e]
                    if nd <= reach and nd < dist[x]:
                        if dist[x] == np.inf: seen.append(x)
                        dist[x] = nd; heapq.heappush(h, (nd, x))
            for u in seen: dist[u] = np.inf
    return out


# Only streets that join up with the rest of London: a museum courtyard's own paths lead nowhere
_, part = connected_components(coo_matrix((np.ones(len(A)), (A, B)), (N, N)), directed=False)
joined = np.flatnonzero(np.bincount(part)[part] > 5000); say(len(joined) / N, 'of junctions join up')
D = pickle.load(open(p('buildings.pkl'), 'rb'))
near, node = cKDTree(pos[joined]).query(D['xy'], workers=4); node = joined[node]; near = near.astype(np.float32)
j = np.flatnonzero((D['mask'] > 0) & ~D['repeat']); say(len(j), 'places to raid')
c = spread(node[j].astype(np.int32), np.minimum(near[j], 60).astype(np.float32), D['mask'][j].astype(np.int64), ptr, dst, w, N, 9, np.float32(REACH)).sum(0)
own = ((D['mask'] * ~D['repeat'])[:, None] >> np.arange(9)) & 1
cnt = np.maximum(c[node].astype(int) - own, 0)
np.savez_compressed(p('walk.npz'), count=np.minimum(cnt, 255).astype(np.uint8))
say('done', {n: np.quantile(cnt[:, k], [.05, .25, .5, .75, .95]).astype(int).tolist() for k, n in enumerate(('food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning'))})
