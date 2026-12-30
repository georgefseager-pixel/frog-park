"""Search index, postcodes and map labels. Writes search.json.gz, postcodes.json.gz and labels.json.gz into OUT."""
import collections as C, gzip, json, os, pickle, sys
import numpy as np, pyarrow.parquet as pq, shapely
from scipy.spatial import cKDTree
from common import KINDS, p, to_m

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
D = pickle.load(open(p('buildings.pkl'), 'rb')); O = pickle.load(open(p('osm.pkl'), 'rb'))
gl = shapely.transform(shapely.from_wkb(D['gl']), to_m); shapely.prepare(gl)
inside = lambda q: shapely.contains_xy(gl, q[:, 0], q[:, 1])


def save(name, v):
    b = gzip.compress(json.dumps(v, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0)
    open(os.path.join(OUT, name + '.json.gz'), 'wb').write(b); print(name, len(b) // 1000, 'KB')


# Areas: the names people use for bits of London
RANK = {'town': 1, 'suburb': 1, 'village': 2, 'quarter': 2, 'neighbourhood': 3, 'hamlet': 3, 'island': 3, 'locality': 4}
q = to_m(np.array([(x, y) for _, _, x, y in O['areas']])); k = inside(q); areas = {}
for (n, t, _, _), m, ok in zip(O['areas'], q, k):
    if not ok: continue
    old = areas.get(n)
    if old and np.hypot(*(old[1] - m)) < 1500 and old[0] <= RANK[t]: continue
    areas[n if not old or np.hypot(*(old[1] - m)) < 1500 else n + ' '] = (RANK[t], m)
A = [(n.strip(), r, int(m[0]), int(m[1])) for n, (r, m) in areas.items() if r < 4]
big = [a for a in A if a[1] <= 2]; AT = cKDTree([a[2:] for a in big]); locality = lambda xy: [big[i][0] for i in np.atleast_1d(AT.query(xy)[1])]

# Streets: one entry for each stretch of a name that hangs together
t = pq.read_table(p('ov', 'segment.parquet'), columns=['geometry', 'subtype', 'class', 'names'])
nm = np.array([(x or {}).get('primary') or '' for x in t['names'].to_pylist()], object)
k = (nm != '') & np.array([s == 'road' and c not in ('footway', 'path', 'cycleway', 'steps', 'bridleway', 'track') for s, c in zip(t['subtype'].to_pylist(), t['class'].to_pylist())])
g = shapely.transform(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)[k]), to_m); nm = nm[k]
mid = shapely.get_coordinates(shapely.line_interpolate_point(g, .5, normalized=True)); ln = shapely.length(g); k = inside(mid); mid, ln, nm = mid[k], ln[k], nm[k]
by = C.defaultdict(list)
for i, n in enumerate(nm): by[n].append(i)
S = []
for n, L in by.items():
    L = np.array(L); left = np.ones(len(L), bool)
    while left.any():
        grp = np.zeros(len(L), bool); grp[np.flatnonzero(left)[0]] = True
        while True:
            T = cKDTree(mid[L[grp]]); near = left & (T.query(mid[L])[0] < 450); new = near | grp
            if (new == grp).all(): break
            grp = new
        left &= ~grp; j = L[grp]; c = mid[j].mean(0); S.append((n, *mid[j[np.argmin(np.hypot(*(mid[j] - c).T))]].astype(int).tolist(), int(ln[j].sum())))
loc = locality(np.array([s[1:3] for s in S])); names = sorted({*loc}); at = {n: i for i, n in enumerate(names)}
# Places: every building with a name of its own
j = [i for i in range(len(D['id'])) if D['name'][i] and D['src'][i] in (1, 2)]
#    and the biggest building of each hospital, school and so on that was filled in from its boundary
have = {D['name'][i] for i in j}; site = {}
for i in np.flatnonzero(D['src'] == 4):
    n = D['name'][i]
    if n and n not in have and (n not in site or D['area'][i] > D['area'][site[n]]): site[n] = i
print(len(site), 'sites added'); j += [int(i) for i in site.values()]
pl = locality(D['xy'][j]); names += [n for n in sorted({*pl}) if n not in at]; at = {n: i for i, n in enumerate(names)}
whats = sorted({D['what'][i] for i in j}); wa = {w: i for i, w in enumerate(whats)}
P = [[D['name'][i], int(D['id'][i]), wa[D['what'][i]], at[l]] for i, l in zip(j, pl)]
stations = {}
for tags, x, y, _ in O['places'] + O['sites']:
    if tags.get('railway') in ('station', 'halt') and tags.get('name'):
        m = to_m(np.array([[x, y]])); n = tags['name']
        if inside(m)[0] and not (n in stations and np.hypot(*(stations[n] - m[0])) < 600): stations[n] = m[0]
ST = [(n, int(m[0]), int(m[1])) for n, m in stations.items()]
kinds = {D['what'][i]: int(D['kind'][i]) for i in j}
save('search-2', {'where': names, 'what': whats, 'kind': [kinds[w] for w in whats], 'areas': A, 'stations': ST, 'streets': [[n, x, y, at[l]] for (n, x, y, _), l in zip(S, loc)], 'places': P})
print(len(A), 'areas', len(ST), 'stations', len(S), 'streets', len(P), 'places')

# Postcodes: the middle of everything tagged with each one, to 10 m
q = to_m(np.array([(x, y) for _, x, y in O['posts']])); k = inside(q); by = C.defaultdict(list)
for (c, _, _), m, ok in zip(O['posts'], q, k):
    if ok: by[c].append(m)
pc = C.defaultdict(dict)
for c in sorted(by):
    m = np.median(by[c], 0) / 10; o, i = c.split(' '); pc[o][i] = [round(m[0]), round(m[1])]
sizes = {o: len(v) for o, v in pc.items()}; pc = {o: v for o, v in pc.items() if len(v) >= 3}
save('postcodes', {o: ''.join(i for i in v) + '|' + ','.join(f'{a},{b}' for a, b in v.values()) for o, v in pc.items()})
print(sum(sizes.values()), 'postcodes in', len(pc), 'districts')

# Labels on the map: areas, stations, larger parks
parks = {}
for tags, x, y, g in O['sites']:
    if tags.get('leisure') == 'park' and tags.get('name') and g:
        s = shapely.transform(shapely.from_wkb(g), to_m); a = shapely.area(s)
        if a > 30000:
            c = shapely.get_coordinates(shapely.point_on_surface(s))[0]
            if inside(np.array([c]))[0]: parks[tags['name']] = (int(c[0]), int(c[1]), int(a / 10000))
save('labels', {'areas': A, 'stations': ST, 'parks': [(n, *v) for n, v in parks.items()], 'boroughs': [
    (n, [[round(v) for v in c] for c in shapely.get_coordinates(shapely.simplify(max(shapely.get_parts(shapely.transform(shapely.from_wkb(b), to_m)), key=shapely.area), 8)).tolist()])
    for n, b in zip(D['boroughs'], D['bor'])],
    'outline': [[round(v) for v in c] for c in shapely.get_coordinates(shapely.simplify(max(shapely.get_parts(gl), key=shapely.area), 4).exterior).tolist()]})
print(len(parks), 'parks')
