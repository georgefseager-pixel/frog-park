"""Decide what every building in Greater London is, and rate it. Writes buildings.pkl."""
import collections as C, pickle, re, sys, time
from multiprocessing import Pool
import numpy as np, pyarrow.parquet as pq, shapely
from common import K, KINDS, p, to_ll, to_m
from kinds import CLASS, SITES, STRENGTH_KIND, STRENGTH_WHAT, SUBTYPE, kind_of

BOROUGHS = """Barking and Dagenham,Barnet,Bexley,Brent,Bromley,Camden,City of London,Croydon,Ealing,Enfield,Greenwich,Hackney,Hammersmith and Fulham,
Haringey,Harrow,Havering,Hillingdon,Hounslow,Islington,Kensington and Chelsea,Kingston upon Thames,Lambeth,Lewisham,Merton,Newham,Redbridge,
Richmond upon Thames,Southwark,Sutton,Tower Hamlets,Waltham Forest,Wandsworth,Westminster""".replace('\n', '').split(',')
CHAINS = {  # only these are borrowed from Overture's listings, where OpenStreetMap has no branch nearby
    'Tesco': ('food', 'Supermarket'), "Sainsbury's": ('food', 'Supermarket'), 'Lidl': ('food', 'Supermarket'), 'Aldi': ('food', 'Supermarket'),
    'Asda': ('food', 'Supermarket'), 'Waitrose': ('food', 'Supermarket'), 'Morrisons': ('food', 'Supermarket'), 'Iceland': ('food', 'Supermarket'),
    'Boots': ('medicine', 'Chemist'), 'Superdrug': ('medicine', 'Chemist'), 'B&Q': ('tools', 'DIY store'), 'Wickes': ('tools', 'DIY store'),
    'Screwfix': ('tools', 'Trade supplies'), 'Toolstation': ('tools', 'Trade supplies'), 'Travis Perkins': ('tools', "Builders' merchant"),
    'Halfords': ('tools', 'Car parts shop')}
BY_HAND = [(-.2796, 51.5560, 'landmark', 'Stadium', 'Wembley Stadium')]
NOT_BRANCH = re.compile(r'atm|optician|hearing|mobile|caf[eé]|pharmacy|bank|click|collect|funeral|travel|argos|depot|head office|car wash|petrol|photo|locker', re.I)
SUPPLY = ('food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning')
t0 = time.time()
say = lambda *a: print(f'{time.time() - t0:5.0f}s', *a, flush=True)
wkb = lambda col: shapely.from_wkb(col.to_numpy(zero_copy_only=False))


def boundary():
    t = pq.read_table(p('ov', 'division_area.parquet'))
    out = {}
    for n, s, c, g in zip(*[t[x].to_pylist() for x in ('names', 'subtype', 'class', 'geometry')]):
        if n and s == 'county' and c == 'land' and n['primary'] in BOROUGHS: out[n['primary']] = shapely.from_wkb(g)
    assert len(out) == 33, sorted(set(BOROUGHS) - set(out))
    return out


def walls(i):
    """Share of each building's outside wall that isn't against a neighbour, and how many streets run past."""
    n = len(G); a, b = i * n // 8, (i + 1) * n // 8
    g = G[a:b]
    x, y = TREE.query(g, predicate='dwithin', distance=0.6)
    k = (x + a) != y; x, y = x[k], y[k]
    line = shapely.boundary(g)
    hid = shapely.length(shapely.intersection(line[x], shapely.buffer(G[y], 0.7, quad_segs=1)))
    lost = np.bincount(x, hid, len(g))
    openw = np.clip(1 - lost / np.maximum(shapely.length(line), 1), 0, 1)
    x, y = ROADS.query(g, predicate='dwithin', distance=16)
    pairs = np.unique(np.column_stack([x, ROADNAME[y]]), axis=0)
    return a, openw, np.bincount(pairs[:, 0], minlength=len(g))


if __name__ == '__main__':
    bor = boundary(); gl = shapely.transform(shapely.union_all(list(bor.values())), to_m)
    # The borough shapes stop at the river bank, so close the gap: the tidal Thames is London too
    gl = shapely.transform(shapely.buffer(shapely.buffer(gl, 900), -900), to_ll); gl = shapely.Polygon(max(shapely.get_parts(gl), key=shapely.area).exterior); shapely.prepare(gl)
    t = pq.read_table(p('ov', 'building.parquet'), columns=['geometry', 'subtype', 'class', 'height', 'num_floors', 'names'])
    G = wkb(t['geometry']); c = shapely.get_coordinates(shapely.centroid(G))
    k = shapely.contains_xy(gl, c[:, 0], c[:, 1]); t = t.filter(k); G = shapely.transform(G[k], to_m)
    ar = shapely.area(G); k = ar >= 25; t = t.filter(k); G = G[k]; ar = ar[k]; n = len(G)
    cxy = shapely.get_coordinates(shapely.centroid(G)); TREE = shapely.STRtree(G)
    cls = t['class'].to_pylist(); sub = t['subtype'].to_pylist(); own = [(x or {}).get('primary') for x in t['names'].to_pylist()]
    say(n, 'buildings')

    # 1. Places from OpenStreetMap
    o = pickle.load(open(p('osm.pkl'), 'rb'))
    P = []                                           # x, y, kind, what, weight, name, brand
    def add(tags, x, y, g, isbuilding):
        r = kind_of(tags)
        if r: P.append((x, y, r[0], r[1], r[2] + (100 if isbuilding else 0), tags.get('name') or tags.get('brand') or '', g))
    fill = []
    for tags, x, y, g in o['places']: add(tags, x, y, g, g is not None)
    for tags, x, y, g in o['sites']:
        r = kind_of(tags)
        if not r: continue
        if tags.get('amenity') in SITES or r[1] in ('Barracks', 'Stadium', 'Castle', 'Zoo', 'Shopping centre'): fill.append((r, tags.get('name') or '', g))
        else: add(tags, x, y, g, False)
    geo = np.array([shapely.point_on_surface(shapely.from_wkb(q[6])) if q[6] else shapely.Point(q[0], q[1]) for q in P])
    geo = shapely.transform(geo, to_m); say(len(P), 'places,', len(fill), 'sites')
    hit = np.full(len(P), -1); a, b = TREE.query(geo, predicate='intersects')
    # the smallest building that contains the point wins where shapes overlap
    for i in np.argsort(-ar[b], kind='stable'): hit[a[i]] = b[i]
    out = np.flatnonzero(hit < 0); a, b = TREE.query_nearest(geo[out], max_distance=12, all_matches=False); hit[out[a]] = b
    say(f'{(hit >= 0).mean():.0%} of places on a building')

    # 2. Branches of known chains that OpenStreetMap is missing
    q = pq.read_table(p('ov', 'place.parquet')); nm = [(x or {}).get('primary') or '' for x in q['names'].to_pylist()]
    conf = q['confidence'].to_numpy(); st = q['operating_status'].to_pylist()
    have = {c_: [] for c_ in CHAINS}
    low = {c_: c_.lower().rstrip("'s") for c_ in CHAINS}
    for i, r in enumerate(P):
        z = r[5].lower()
        for c_ in CHAINS:
            if z.startswith(low[c_]): have[c_].append(geo[i])
    cand = []
    for i, s in enumerate(nm):
        z = s.lower()
        for c_ in CHAINS:
            if z.startswith(low[c_]) and conf[i] >= .9 and st[i] != 'permanently_closed' and not NOT_BRANCH.search(s): cand.append((i, c_))
    pg = shapely.transform(shapely.from_wkb(q['geometry'].take([i for i, _ in cand]).to_numpy(zero_copy_only=False)), to_m)
    busy = set(hit[hit >= 0].tolist()); added = C.Counter()
    for (i, c_), g in zip(cand, pg):
        if have[c_] and shapely.distance(np.array(have[c_]), g).min() < 120: continue
        j = TREE.query_nearest(g, max_distance=15, all_matches=False)
        if len(j) and int(j[0]) not in busy:
            P.append((0, 0, *CHAINS[c_], 65, c_, None)); hit = np.append(hit, j[0]); have[c_].append(g); busy.add(int(j[0])); added[c_] += 1
    say('added from Overture', dict(added))

    # 3. Settle each building
    kind = np.zeros(n, np.uint8); what = [''] * n; name = [''] * n; also = [''] * n; mask = np.zeros(n, np.uint16); fort = np.zeros(n, bool); repeat = np.zeros(n, bool); weight = np.zeros(n); src = np.zeros(n, np.uint8)
    inside = C.defaultdict(list)
    for i, j in enumerate(hit):
        if j >= 0: inside[int(j)].append(P[i])
    for j, L in inside.items():
        L.sort(key=lambda r: -r[4]); top = L[0]
        kc = CLASS.get(cls[j])
        if kc and kc[0] in ('worship', 'learning', 'medicine', 'station', 'landmark', 'arms') and top[4] < 60 and kc[0] != top[2]:
            top = (0, 0, kc[0], kc[1], 0, own[j] or '')       # a shop inside a church doesn't make it a shop
        kind[j] = K[top[2]]; what[j] = top[3]; name[j] = top[5]; src[j] = 1; weight[j] = top[4]
        shops = [r for r in L if r[2] not in ('office', 'civic', 'home')]
        if top[4] < 80 or top[3] in ('Shopping centre', 'Market'):
            if len(shops) >= 8 or (len(shops) >= 4 and ar[j] > 2500):   # one roof, many shops
                market = next((r for r in L if r[3] == 'Market'), None); centre = next((r for r in L if r[3] == 'Shopping centre'), None)
                kind[j] = K['shop']; what[j] = 'Market' if market and not centre else 'Shopping centre' if centre or (own[j] and ar[j] > 2500) else 'Row of shops'
                name[j] = (centre and centre[5]) or (market and market[5]) or own[j] or ''
        flight = next((x for x in [own[j]] + [r[5] for r in L] if x and re.search(r'\bTerminal \d', x) and not re.search('car park|station|stop', x, re.I)), None)
        if flight and ar[j] > 5000: kind[j] = K['station']; what[j] = 'Airport terminal'; name[j] = flight
        for r in L:
            if r[2] in SUPPLY: mask[j] |= 1 << SUPPLY.index(r[2])
        rest = []
        for r in L:
            if r[5] and r[5] != name[j] and r[5] not in rest: rest.append(r[5])
        also[j] = ', '.join(rest[:3]) + (f' and {len(rest) - 3} more' if len(rest) > 3 else '')
    say((src == 1).sum(), 'buildings with a place')

    #    Sites: a hospital's boundary marks all of its buildings, smaller sites overriding larger ones
    fg = shapely.transform(shapely.make_valid(shapely.from_wkb([f[2] for f in fill])), to_m); fa = shapely.area(fg)
    pt = shapely.points(cxy); PT = shapely.STRtree(pt); nf = 0
    for i in np.argsort(-fa):
        if fa[i] > 6e6: continue
        (kd, wh, _), nme, _g = fill[i]
        within = PT.query(fg[i], predicate='contains')
        if wh == 'Castle': fort[within] = True
        placed = any(src[j] == 1 and K[kd] == kind[j] for j in within)
        for j in within[np.argsort(-ar[within])]:
            corner = src[j] == 1 and weight[j] < 62 and ar[j] > 700 and kd in ('medicine', 'learning', 'arms') and kind[j] != K[kd]    # a shop in a hospital lobby
            if (src[j] == 1 and not corner) or (kind[j] == K['home'] and src[j]): continue
            kc = CLASS.get(cls[j])
            if kc and kc[0] in ('home', 'worship', 'hotel'): continue
            if kc and kc[0] == 'outbuilding' and kd != 'fuel': continue
            if corner: also[j] = name[j] + (', ' + also[j] if also[j] else '') if name[j] else also[j]
            kind[j] = K[kd]; what[j] = wh; name[j] = nme or own[j] or ''; src[j] = 4; nf += 1
            if kd in SUPPLY: mask[j] |= 1 << SUPPLY.index(kd)
            repeat[j] = placed; placed = True                 # one hospital counts once, however many blocks it has
    say(nf, 'filled from sites')

    #    Building type, then the zone it stands in, then a guess from size
    l = pq.read_table(p('ov', 'land_use.parquet')); lc = np.array([x or '' for x in l['class'].to_pylist()])
    Z = {'residential': 'home', 'retail': 'shop', 'industrial': 'industry', 'commercial': 'office', 'school': 'learning', 'hospital': 'medicine', 'farmyard': 'farm',
         'farmland': 'farm', 'allotments': 'farm', 'military': 'arms', 'railway': 'station', 'university': 'learning', 'college': 'learning'}
    k = np.isin(lc, list(Z)); lg = shapely.transform(wkb(l['geometry'])[k], to_m); lc = lc[k]; la = shapely.area(lg)
    a, b = shapely.STRtree(lg).query(pt, predicate='intersects'); zone = np.full(n, -1)
    for i in np.argsort(-la[b], kind='stable'): zone[a[i]] = b[i]
    ZW = {'shop': 'Shop', 'industry': 'Industrial unit', 'office': 'Offices', 'learning': 'School building', 'medicine': 'Hospital building', 'farm': 'Farm building',
          'arms': 'Military building', 'station': 'Railway building'}
    for j in range(n):
        if src[j]: continue
        kc = CLASS.get(cls[j]) or SUBTYPE.get(sub[j])
        name[j] = own[j] or ''
        if kc: kind[j] = K[kc[0]]; what[j] = kc[1]; src[j] = 2
        else:
            z = Z[lc[zone[j]]] if zone[j] >= 0 else None
            src[j] = 3 if z else 5
            if ar[j] < 40: kd, wh = 'outbuilding', 'Shed'
            elif z in (None, 'home'): kd, wh = ('home', 'House' if ar[j] < 160 else 'Homes') if z or ar[j] < 160 else ('unknown', 'Building')
            else: kd, wh = z, ZW[z]
            kind[j] = K[kd]; what[j] = wh
        if KINDS[kind[j]] in SUPPLY and KINDS[kind[j]] in ('medicine', 'arms', 'learning'): mask[j] |= 1 << SUPPLY.index(KINDS[kind[j]])
    say('kinds', C.Counter(KINDS[x] for x in kind).most_common())

    for lon, lat, kd, wh, nme in BY_HAND:                    # the few that no rule catches
        j = TREE.query(shapely.Point(to_m(np.array([[lon, lat]]))[0]), predicate='dwithin', distance=130); j = j[np.argmax(ar[j])]
        kind[j] = K[kd]; what[j] = wh; name[j] = nme; src[j] = 1

    # 4. Floors: known, or from height, or typical for that sort of building round there
    fl = t['num_floors'].to_numpy(zero_copy_only=False).astype(float); h = t['height'].to_numpy(zero_copy_only=False).astype(float)
    fl = np.where(np.isnan(fl), np.round(np.where(h > 2.2, h, np.nan) / 3.3), fl); known = ~np.isnan(fl); fl[known] = np.clip(fl[known], 1, 95)
    tall = known & t['num_floors'].is_null().to_numpy(zero_copy_only=False)      # high ceilings, not many storeys
    for kd, cap in (('worship', 2), ('landmark', 6), ('station', 3), ('industry', 3), ('civic', 6)): fl[tall & (kind == K[kd])] = np.minimum(fl[tall & (kind == K[kd])], cap)
    big = ar >= 160; cell = (cxy // 500).astype(int); key = (cell[:, 0] * 1000 + cell[:, 1]) * 64 + kind.astype(int) * 2 + big
    od = np.argsort(key[known], kind='stable'); kk = key[known][od]; vv = fl[known][od]; cut = np.r_[0, np.flatnonzero(np.diff(kk)) + 1, len(kk)]
    med = {kk[a]: np.median(vv[a:b]) for a, b in zip(cut[:-1], cut[1:]) if b - a >= 5}
    base = {'home': (2, 3), 'office': (3, 5), 'outbuilding': (1, 1), 'industry': (1, 1), 'fuel': (1, 1), 'farm': (1, 1), 'hotel': (3, 5), 'medicine': (2, 3)}
    for j in np.flatnonzero(~known): fl[j] = 1 if KINDS[kind[j]] == 'outbuilding' else med.get(key[j]) or base.get(KINDS[kind[j]], (2, 2))[int(big[j])]
    fl = np.clip(np.round(fl), 1, 95).astype(np.uint8)
    strong = np.array([STRENGTH_WHAT.get(w) or STRENGTH_KIND[KINDS[kd]] for w, kd in zip(what, kind)], np.uint8)
    strong = np.where((fl >= 6) & (strong < 4), strong + 1, strong); strong[fort] = 5

    # 5. Streets
    r = pq.read_table(p('ov', 'segment.parquet'), columns=['geometry', 'subtype', 'class', 'names']); rc = r['class'].to_pylist()
    ok = np.array([s == 'road' and c_ not in ('footway', 'steps', 'path', 'cycleway', 'bridleway', 'track', 'service', 'motorway', 'unknown', None) for s, c_ in zip(r['subtype'].to_pylist(), rc)])
    rn = np.array([(x or {}).get('primary') or '' for x in r['names'].to_pylist()], object); rg = shapely.transform(wkb(r['geometry'])[ok], to_m); rn = rn[ok]
    ROADS = shapely.STRtree(rg); _, ROADNAME = np.unique(np.where(rn == '', [f'#{i}' for i in range(len(rn))], rn).astype(str), return_inverse=True)
    nk = rn != ''; NT = shapely.STRtree(rg[nk]); a, b = NT.query_nearest(G, max_distance=70, all_matches=False)
    street = np.full(n, '', object); street[a] = rn[nk][b]; say(f'{(street != "").mean():.0%} have a street')
    openw = np.zeros(n); roads = np.zeros(n, int)
    with Pool(4) as pool:
        for a, w, s in pool.imap_unordered(walls, range(8)): openw[a:a + len(w)] = w; roads[a:a + len(s)] = s
    say('walls done; open share', np.quantile(openw, [.1, .5, .9]).round(2), 'streets', np.bincount(roads)[:6])

    # 6. A lasting number for each building: its centre, to the metre
    ids = np.zeros(n, np.int64); used = set(); xy = np.round(cxy).astype(np.int64)
    for j in np.argsort(-ar):
        i = int(xy[j, 0]) * 65536 + int(xy[j, 1])
        while i in used: i += 1
        used.add(i); ids[j] = i
    borough = np.full(n, 255, np.uint8); names33 = sorted(bor)
    for i, b_ in enumerate(names33):
        g = shapely.transform(bor[b_], to_m); shapely.prepare(g); borough[shapely.contains_xy(g, cxy[:, 0], cxy[:, 1])] = i
    pickle.dump(dict(g=shapely.to_wkb(G), id=ids, area=ar, kind=kind, what=what, name=name, also=also, mask=mask, repeat=repeat, floors=fl, known=known, strong=strong, open=openw,
                     roads=roads, street=street, src=src, xy=cxy, borough=borough, boroughs=names33, gl=shapely.to_wkb(gl),
                     bor=[shapely.to_wkb(bor[b_]) for b_ in names33]), open(p('buildings.pkl'), 'wb'), protocol=5)
    say('saved')
