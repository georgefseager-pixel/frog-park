"""Write the map tiles: web/map/t/{z}/{x}/{y}.pbf.gz. Zoom 14 has every building; 10 to 13 are the overview.

    python tools/tiles.py OUT [sample]
"""
import gzip, json, math, os, pickle, random, sys, time
from multiprocessing import Pool
import mapbox_vector_tile as mv
import numpy as np, pyarrow.parquet as pq, shapely
from common import K, p, to_ll, to_m

GREEN = {'park': 'g', 'garden': 'g', 'recreation_ground': 'g', 'common': 'g', 'nature_reserve': 'g', 'grass': 'g', 'meadow': 'g', 'village_green': 'g', 'golf_course': 'g',
         'greenfield': 'g', 'fairway': 'g', 'green': 'g', 'pitch': 'p', 'playground': 'p', 'track': 'p', 'cemetery': 'c', 'grave_yard': 'c', 'forest': 'w', 'wood': 'w',
         'allotments': 'a', 'orchard': 'a', 'plant_nursery': 'a', 'farmland': 'f', 'farmyard': 'f', 'railway': 'r', 'industrial': 'i', 'school': 's', 'hospital': 'h'}
ROAD = {'motorway': 'm', 'trunk': 'a', 'primary': 'a', 'secondary': 'b', 'tertiary': 'c', 'residential': 'd', 'unclassified': 'd', 'living_street': 'd', 'pedestrian': 'p',
        'service': 's', 'footway': 'f', 'path': 'f', 'cycleway': 'f', 'bridleway': 'f', 'steps': 'f', 'track': 'f'}
E = 4096


def tilexy(ll, z):
    n = 2 ** z
    return (ll[:, 0] + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(ll[:, 1]))) / math.pi) / 2 * n


def bounds(z, x, y, pad=0.0):
    n = 2 ** z; lat = lambda v: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * v / n))))
    return ((x - pad) / n * 360 - 180, lat(y + 1 + pad), (x + 1 + pad) / n * 360 - 180, lat(y - pad))


def wkb(t): return shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))


def load():
    """Everything as lon/lat, thinned out, with ready-made attributes."""
    global L, D
    D = pickle.load(open(p('buildings.pkl'), 'rb')); cnt = np.load(p('walk.npz'))['count'].astype(np.int64)
    n = len(D['id']); a = D['area']; r5 = lambda v: np.where(v < 200, np.round(v / 10) * 10, np.where(v < 2000, np.round(v / 50) * 50, np.round(v / 500) * 500)).astype(int)
    steps = np.array([*range(11), 12, 15, 20, 25, 30, 40, 50, 60, 80, 100])           # "about 40" is plenty, and packs smaller
    c = steps[np.searchsorted(steps, np.column_stack([cnt[:, :6], cnt[:, 6] + cnt[:, 7]]), side='right') - 1]; pack = (c * 128 ** np.arange(7)).sum(1)      # food eats medicine tools fuel arms gear
    D['aa'] = r5(a); D['cc'] = pack; D['oo'] = np.round(D['open'] * 10).astype(int); D['rr'] = np.minimum(D['roads'], 5)
    bg = shapely.from_wkb(D['g']); L = {}
    ll = lambda g: shapely.transform(g, to_ll)
    L['bld'] = ll(shapely.simplify(bg, 0.35)); k = np.flatnonzero((a >= 350) | (D['src'] == 1))
    L['bld13'] = ll(shapely.simplify(bg[k], 2.0)); L['bld13i'] = k
    L['poi'] = ll(shapely.points(D['xy'])); L['poii'] = np.flatnonzero(D['src'] == 1)
    t = pq.read_table(p('ov', 'land_use.parquet')); cl = [GREEN.get(x) for x in t['class'].to_pylist()]; g = wkb(t)
    k = np.array([c is not None for c in cl]) & (shapely.get_type_id(g) % 3 == 0); g = shapely.transform(g[k], to_m); ar = shapely.area(g); cl = np.array([c for c in cl if c], object)[k[np.array([c is not None for c in cl])]]
    o = np.argsort(-ar); o = o[ar[o] > 250]; L['land'] = ll(shapely.simplify(g[o], 1.0)); L['landc'] = cl[o]; L['landa'] = ar[o]
    L['land_lo'] = ll(shapely.simplify(g[o], 12.0))
    t = pq.read_table(p('ov', 'water.parquet')); g = shapely.transform(wkb(t), to_m); ty = shapely.get_type_id(g); cl = np.array(t['class'].to_pylist(), object)
    k = ((ty == 3) | (ty == 6)) & (shapely.area(g) > 60) & (cl != 'swimming_pool'); L['water'] = ll(shapely.simplify(g[k], .8)); L['watera'] = shapely.area(g[k]); L['water_lo'] = ll(shapely.simplify(g[k], 10))
    k = ((ty == 1) | (ty == 5)) & np.isin(cl, ['river', 'stream', 'canal']); L['stream'] = ll(shapely.simplify(g[k], 1.5))
    t = pq.read_table(p('ov', 'segment.parquet')); c = t['class'].to_pylist(); s = t['subtype'].to_pylist()
    code = np.array([(ROAD.get(b) if a == 'road' else {'standard_gauge': 'R', 'light_rail': 'R', 'tram': 'T'}.get(b)) or '' for a, b in zip(s, c)], object)
    k = code != ''; g = shapely.transform(wkb(t)[k], to_m); nm = np.array([(x or {}).get('primary') or '' for x in t['names'].to_pylist()], object)[k]
    L['road'] = ll(shapely.simplify(g, .7)); L['roadc'] = code[k]; L['roadn'] = nm; L['road_lo'] = ll(shapely.simplify(g, 8))
    for q in ('bld', 'bld13', 'poi', 'land', 'water', 'stream', 'road'): L['T' + q] = shapely.STRtree(L[q])


def tile(job):
    z, x, y = job; box = shapely.box(*bounds(z, x, y, 96 / E)); n = 2 ** z; layers = []
    def T(c):
        a, b = tilexy(c, z); return np.column_stack([(a - x) * E, E - (b - y) * E])
    def cut(g, solid):
        w = ~shapely.covered_by(g, box)
        if w.any():
            q = shapely.make_valid(g[w]) if solid else g[w]; g = g.copy(); g[w] = shapely.intersection(q, box)
        return shapely.transform(g, T)
    def layer(name, g, props, ids=None, solid=True):
        f = []; ty = shapely.get_type_id(g); empty = shapely.is_empty(g)
        for i in range(len(g)):
            if empty[i]: continue
            q = g[i]
            if solid and ty[i] == 7: q = shapely.multipolygons([h for h in q.geoms if h.geom_type == 'Polygon'])
            if q.is_empty: continue
            d = {'geometry': q, 'properties': props[i]}
            if ids is not None: d['id'] = int(ids[i])
            f.append(d)
        if f: layers.append({'name': name, 'features': f})
    lo = z < 13; sfx = '_lo' if lo else ''
    i = np.sort(L['Tland'].query(box, predicate='intersects')); i = i[L['landa'][i] > {10: 60000, 11: 25000, 12: 8000, 13: 1500}.get(z, 0)]
    if lo: i = i[np.isin(L['landc'][i], ['g', 'c', 'w', 'a', 'f'])]
    layer('land', cut(L['land' + sfx][i], True), [{'c': L['landc'][j]} for j in i])
    i = L['Twater'].query(box, predicate='intersects'); i = i[L['watera'][i] > {10: 20000, 11: 8000, 12: 3000, 13: 800}.get(z, 0)]
    layer('water', cut(L['water' + sfx][i], True), [{} for _ in i])
    if z >= 12: i = L['Tstream'].query(box, predicate='intersects'); layer('stream', cut(L['stream'][i], False), [{} for _ in i], solid=False)
    i = L['Troad'].query(box, predicate='intersects'); want = {10: 'ma', 11: 'mabR', 12: 'mabcR', 13: 'mabcdpRT'}.get(z)
    if want: i = i[np.isin(L['roadc'][i], list(want))]
    g = cut(L['road' + sfx][i], False); c, nm = L['roadc'][i], L['roadn'][i]
    if z < 14:                                             # join up streets of the same sort: far fewer pieces
        G, P = [], []
        for q in sorted(set(c)):
            G.append(shapely.line_merge(shapely.union_all(g[c == q])) if z < 13 else shapely.multilinestrings([h for w in g[c == q] for h in (w.geoms if hasattr(w, 'geoms') else [w]) if h.geom_type == 'LineString' and not h.is_empty])); P.append({'c': q})
        layer('road', np.array(G), P, solid=False)
    else:                                                  # one line for each stretch of a street, so there's room for its name
        G, P = [], []; key = np.array([f'{a}|{b}' for a, b in zip(c, nm)]); od = np.argsort(key, kind='stable')
        for part in np.split(od, np.flatnonzero(key[od][1:] != key[od][:-1]) + 1) if len(od) else []:
            q = shapely.line_merge(shapely.multilinestrings([h for w in g[part] for h in (w.geoms if hasattr(w, 'geoms') else [w]) if h.geom_type == 'LineString' and not h.is_empty]))
            G.append(q); P.append({'c': c[part[0]], 'n': nm[part[0]]} if nm[part[0]] else {'c': c[part[0]]})
        layer('road', np.array(G), P, solid=False)
    if z == 13:
        i = L['Tbld13'].query(box, predicate='intersects'); j = L['bld13i'][i]
        layer('bld', cut(L['bld13'][i], True), [{'k': int(D['kind'][q])} for q in j], D['id'][j])
    if z == 14:
        i = np.sort(L['Tbld'].query(box, predicate='intersects')); P = []
        for q in i:
            d = {'k': int(D['kind'][q]), 't': D['what'][q], 'a': int(D['aa'][q]), 'f': int(D['floors'][q]), 's': int(D['strong'][q]), 'o': int(D['oo'][q]), 'r': int(D['rr'][q]),
                 'c': int(D['cc'][q]), 'b': int(D['borough'][q]), 'q': int(D['src'][q])}
            if D['street'][q]: d['d'] = D['street'][q]
            if D['name'][q]: d['n'] = D['name'][q]
            if D['also'][q]: d['m'] = D['also'][q]
            if D['mask'][q]: d['w'] = int(D['mask'][q])
            P.append(d)
        layer('bld', cut(L['bld'][i], True), P, D['id'][i])
        j = L['Tpoi'].query(shapely.box(*bounds(z, x, y)), predicate='intersects'); j = j[D['src'][j] == 1]
        P = [{'k': int(D['kind'][q]), 'n': D['name'][q] or D['what'][q], 'a': int(D['aa'][q])} for q in j]; layer('poi', shapely.transform(L['poi'][j], T), P, D['id'][j], solid=False)
    if not layers: return job, 0
    b = gzip.compress(mv.encode(layers, default_options={'extents': E, 'on_invalid_geometry': mv.encoder.on_invalid_geometry_make_valid}), 9, mtime=0)
    f = os.path.join(OUT, 't', str(z), str(x)); os.makedirs(f, exist_ok=True); open(os.path.join(f, f'{y}.pbf.gz'), 'wb').write(b)
    return job, len(b)


if __name__ == '__main__':
    OUT = sys.argv[1]; t0 = time.time(); load(); print(round(time.time() - t0), 's to load', flush=True)
    gl = shapely.from_wkb(D['gl']); shapely.prepare(gl); jobs = []
    for z in range(10, 15):
        (x0, x1), (y1, y0) = [tuple(v) for v in tilexy(np.array([[gl.bounds[0], gl.bounds[1]], [gl.bounds[2], gl.bounds[3]]]), z)]
        jobs += [(z, x, y) for x in range(int(x0), int(x1) + 1) for y in range(int(y0), int(y1) + 1) if gl.intersects(shapely.box(*bounds(z, x, y)))]
    if len(sys.argv) > 2:
        random.seed(2); a, b = tilexy(np.array([[-0.0885, 51.5045]]), 14); a, b = int(a[0]), int(b[0])
        jobs = [(14, a + i, b + j) for i in (-1, 0, 1) for j in (-1, 0, 1)] + random.sample([j for j in jobs if j[0] == 14], 12) + [(z, a >> (14 - z), b >> (14 - z)) for z in range(10, 14)]
    random.shuffle(jobs); size = {}; done = 0
    with Pool(4) as pool:
        for (z, x, y), s in pool.imap_unordered(tile, jobs):
            size.setdefault(z, []).append(s); done += 1
            if done % 100 == 0: print(round(time.time() - t0), 's', done, '/', len(jobs), flush=True)
    for z in sorted(size): print(f'z{z}: {len(size[z])} tiles, {sum(size[z]) / 1e6:.1f} MB, middle {np.median(size[z]) / 1e3:.0f} KB, biggest {max(size[z]) / 1e3:.0f} KB')
    print(round(time.time() - t0), 's')
