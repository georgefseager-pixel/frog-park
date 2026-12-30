"""The walkable street network, in 2 km squares: web/map/streets-1/{col}-{row}.bin.gz.

Each file is a list of stretches of street between junctions. Where two stretches share an end point, they join.
All numbers are varints. Coordinates are in half metres from the corner in common.py.
    file    = names, count of names, each as length + UTF-8; then stretches until the end
    stretch = name index (0 = none), class * 64 + points (or class * 64 then points, if 63 or more), x, y, then dx, dy (zigzag)
    class   = 0 path, 1 side street, 2 through road, 3 main road
"""
import collections as C, gzip, os, sys, time
import numpy as np, pyarrow.parquet as pq, shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from common import p, to_m

OUT = sys.argv[1]; CELL = 4000; t0 = time.time()
CLASS = {**dict.fromkeys(['footway', 'path', 'cycleway', 'bridleway', 'steps', 'track'], 0), **dict.fromkeys(['residential', 'service', 'living_street', 'pedestrian', 'unclassified', 'unknown'], 1),
         'tertiary': 2, 'secondary': 2, 'primary': 3, 'trunk': 3}
say = lambda *a: print(f'{time.time() - t0:5.0f}s', *a, flush=True)
t = pq.read_table(p('ov', 'segment.parquet'), columns=['geometry', 'subtype', 'class', 'names'])
cl = np.array([CLASS.get(c, -1) if s == 'road' else -1 for s, c in zip(t['subtype'].to_pylist(), t['class'].to_pylist())]); ok = cl >= 0
g = shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)[ok]); cl = cl[ok]; nm = [(x or {}).get('primary') or '' for x in np.array(t['names'].to_pylist(), object)[ok]]
ll, seg = shapely.get_coordinates(g, return_index=True); q = np.round(to_m(ll) * 2).astype(np.int64); key = q[:, 0] * (1 << 20) + q[:, 1]
first = np.r_[True, np.diff(seg) != 0]; last = np.r_[first[1:], True]
_, v, cnt = np.unique(key, return_inverse=True, return_counts=True)
node = (cnt[v] > 1) | first | last
idx = np.flatnonzero(node); a, b = idx[:-1], idx[1:]; k = (seg[a] == seg[b]) & (key[a] != key[b]); a, b = a[k], b[k]
say(len(a), 'pieces')
# Drop anything not joined to the main network, then short dead-end paths
n = v.max() + 1; _, part = connected_components(coo_matrix((np.ones(len(a)), (v[a], v[b])), (n, n)), directed=False)
k = np.bincount(part)[part[v[a]]] > 3000; a, b = a[k], b[k]
for _ in range(2):
    deg = np.bincount(np.r_[v[a], v[b]], minlength=n); ln = np.hypot(*(q[b] - q[a]).T) / 2
    k = ~((cl[seg[a]] <= 1) & (ln < 30) & ((deg[v[a]] == 1) | (deg[v[b]] == 1))); a, b = a[k], b[k]
# Join pieces end to end wherever nothing else meets and the street doesn't change
deg = np.bincount(np.r_[v[a], v[b]], minlength=n); at = C.defaultdict(list)
for i, (x, y) in enumerate(zip(v[a].tolist(), v[b].tolist())): at[x].append(i); at[y].append(i)
va, vb = v[a].tolist(), v[b].tolist(); sg = seg[a].tolist(); used = bytearray(len(a)); lines = []
same = lambda i, j: cl[sg[i]] == cl[sg[j]] and nm[sg[i]] == nm[sg[j]]
pts = lambda i, back: q[a[i]:b[i] + 1][::-1] if back else q[a[i]:b[i] + 1]
def grow(i, end):                                  # follow the street from piece i, leaving by node `end`
    out = []
    while len(at[end]) == 2:
        j = at[end][0] if at[end][1] == i else at[end][1]
        if used[j] or not same(i, j): break
        used[j] = 1; back = vb[j] == end; out.append(pts(j, back)); end = va[j] if back else vb[j]; i = j
    return out
for i in range(len(a)):
    if used[i]: continue
    used[i] = 1; fwd = grow(i, vb[i]); rev = grow(i, va[i])
    w = [x[::-1] for x in rev[::-1]] + [pts(i, False)] + fwd
    lines.append((sg[i], np.vstack([w[0]] + [x[1:] for x in w[1:]])))
say(len(lines), 'stretches between junctions')
sh = shapely.simplify(shapely.linestrings(np.vstack([l for _, l in lines]), indices=np.repeat(np.arange(len(lines)), [len(l) for _, l in lines])), 3.0)
co, ix = shapely.get_coordinates(sh, return_index=True); co = np.round(co).astype(np.int64); cut = np.flatnonzero(np.diff(ix)) + 1; co = np.split(co, cut)
def vi(n, o):
    while n > 127: o.append(n & 127 | 128); n >>= 7
    o.append(n)
zz = lambda n: (n << 1) ^ (n >> 63)
cells = C.defaultdict(lambda: ({'': 0}, bytearray()))
for (s, _), c in zip(lines, co):
    x, y = c[0].tolist(); names, o = cells[x // CELL, y // CELL]; m = nm[s]
    vi(names.setdefault(m, len(names)), o); k = int(cl[s]); L = len(c)
    if L < 63: vi(k * 64 + L, o)
    else: vi(k * 64, o); vi(L, o)
    vi(x, o); vi(y, o)
    for dx, dy in np.diff(c, axis=0).tolist(): vi(zz(dx), o); vi(zz(dy), o)
os.makedirs(OUT, exist_ok=True); tot = []
for (x, y), (names, o) in cells.items():
    h = bytearray(); vi(len(names) - 1, h)
    for m in list(names)[1:]: b_ = m.encode(); vi(len(b_), h); h += b_
    d = gzip.compress(bytes(h + o), 9, mtime=0); tot.append(len(d)); open(os.path.join(OUT, f'{x}-{y}.bin.gz'), 'wb').write(d)
say(len(tot), 'files', round(sum(tot) / 1e6, 1), 'MB, middle', int(np.median(tot)) // 1000, 'KB, biggest', max(tot) // 1000, 'KB')
