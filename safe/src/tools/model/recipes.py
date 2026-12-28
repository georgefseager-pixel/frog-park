# What each person is made of, for paint.py.
# colours: name -> how it looks in full light. face: where the face is in <who>-front.png (left, top, how wide). only: where a material may be at all. pieces(E), spots(E): corrections by hand
import numpy as np
head = lambda y: lambda p, part: p[:, 1] > y
WHO = {
  'beatrix': dict(sees=dict(suit=['#3f3b40', '#59565c', '#2a272b'], hair=['#2c2628', '#1c181a'], skin=['#c0745a', '#8a4c38', '#d98f74'], yellow=['#f2dc1c', '#a8920c'], metal=['#b4b1b6']), face=[475, 150, 122], colours=dict(suit='#46454f', hair='#33303a', skin='#ad6c4e', yellow='#f0d014', white='#f4f2f0', metal='#b4b2ba'), only=dict(hair=head(.25), skin=head(.232), white=lambda p, _: p[:, 1] < .22)),
  'doug': dict(sees=dict(suit=['#3c363a', '#2a262a'], steel=['#86868c', '#65646a', '#a5a5ab', '#58575d'], hair=['#b4b4ba', '#d0d0d4'], skin=['#d88e66', '#a05c3c'], orange=['#e87410', '#b04c08'], dark=['#1c1a1e']), face=[455, 150, 96], colours=dict(suit='#45434c', steel='#6d7280', hair='#878c9c', skin='#c4865f', orange='#ee7a16', white='#f4f0ec', dark='#23222a'), only=dict(hair=head(.31), skin=head(.2), white=lambda p, _: p[:, 1] < .28, dark=head(.3))),
  'robin': dict(sees=dict(suit=['#3f3c42', '#5a575e', '#29272b'], pink=['#ec86ac', '#b85a80', '#f6b0cc'], skin=['#f6cdbd', '#d89a86'], metal=['#9a9096']), face=[502, 165, 108], colours=dict(suit='#484754', pink='#e681a8', skin='#f6cdba', metal='#8d8a98', white='#f4f0f2'), only=dict(skin=head(.24), white=lambda p, _: p[:, 1] < .24)),
  'jensen': dict(sees=dict(suit=['#38353a', '#504d53', '#242226'], violet=['#62349a', '#3e1f66', '#7a48b4'], bright=['#8440d8'], deep=['#3c2c58'], skin=['#dd9a70', '#9a6040']), face=[484, 135, 122], colours=dict(suit='#424049', violet='#51308a', bright='#7f43cc', deep='#3a2b56', skin='#cf8a5e', white='#f0ecf0', metal='#aaa8b2'), only=dict(skin=head(.24), white=lambda p, _: (p[:, 1] < .24) | (p[:, 1] < .31))),
  'gregor': dict(sees=dict(suit=['#3f3b42', '#57535a', '#29272c'], blue=['#1f3fb4', '#12267a', '#2c54d0'], edge=['#4a90ee', '#3470c4'], purple=['#8a45c0', '#5a2888'], mint=['#9ce0b4'], skin=['#f0b89c', '#b87c60']), face=[466, 92, 100], colours=dict(suit='#474650', blue='#2344bd', edge='#4f97f0', purple='#8f49c8', mint='#9ce2b6', skin='#efb594', metal='#a8a6b0', white='#eff0f4'), only=dict(skin=head(.3), purple=lambda p, _: (p[:, 1] > .2), mint=lambda p, _: p[:, 1] < .36)),
  'willow': dict(sees=dict(suit=['#5c5a60', '#38363c', '#77757b'], white=['#ecebec', '#c4c3c6'], peach=['#f0b094', '#d08e72'], hair=['#5c3224', '#3a1e14', '#7a4a36'], skin=['#f6c8b0', '#d8a48a'], metal=['#8e8c92']), face=[470, 150, 124], colours=dict(suit='#5a5a66', white='#c9cad4', peach='#de9c82', hair='#63392a', skin='#f4c4a6', yellow='#eeb030', metal='#92929c', red='#e8626a'), only=dict(hair=head(.24), skin=head(.23), yellow=head(.37), red=head(.37))),
}

I = lambda E, n: E.names.index(n)
def shield(size=256, fill='#4a4954', line='#f2f0ee', rim=None, inner=None):   # the squad's badge: a shield with a dashed stitch inside its edge
    import cv2; bgr = lambda h: [int(h[i:i + 2], 16) for i in (5, 3, 1)]; s = size * 2; a = np.zeros((s, s, 4), np.uint8)
    top = [(.08, .14), (.5, .05), (.92, .14)]; right = [(.92, .14), (.92, .42), (.86, .64), (.70, .82), (.5, .95)]; P = lambda k: np.array([[.5 + (x - .5) * k, .5 + (y - .5) * k] for x, y in top + right[1:] + [(1 - x, y) for x, y in right[1:-1][::-1]]]); from scipy.interpolate import interp1d
    def curve(p):
        p = np.vstack([p, p[:1]]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, d[-1], 400); return np.stack([np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1])], 1)
    if rim: cv2.fillPoly(a, [np.int32(curve(P(1.0)) * s)], bgr(rim) + [255], cv2.LINE_AA)
    cv2.fillPoly(a, [np.int32(curve(P(.86 if rim else 1.0)) * s)], bgr(fill) + [255], cv2.LINE_AA)
    if line:
        c = curve(P(.80 if not rim else .7)) * s
        for i in range(0, 400, 20): cv2.polylines(a, [np.int32(c[i:i + 12])], False, bgr(line) + [255], max(2, s // 34), cv2.LINE_AA)
    return cv2.resize(a, (size, size), interpolation=cv2.INTER_AREA).astype(np.float32)
def spread(E, names, m, to=None):   # whatever isn't one of these, inside m, becomes the nearest thing that is
    from scipy.spatial import cKDTree; good = np.isin(E.lab, [I(E, n) for n in names]); bad = m & ~good; src = np.where(m & good)[0]
    if to is not None: E.lab[bad] = I(E, to)
    elif bad.any() and len(src): E.lab[bad] = E.lab[src[cKDTree(E.fc[src]).query(E.fc[bad])[1]]]


def ax_(E): return E.fc.T
def doug_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == E.main; skin0 = (L == n('skin')).copy(); rad = np.hypot(x, z + .01)
    H = (y > .318) & (ax < .14) & (z > -.13) | (y > .305) & (ax > .05) & (ax < .1) & (rad < .1) & (y > .31) & (z < .055); E.set(H & ~skin0, 'hair')
    # nape and neck
    back = (y > .28) & (y < .345) & (ax < .062) & (z < .0) & (z > -.075) & m0 & (rad < .07); E.set(back, 'hair'); nk = E.bucket('b', 0, .306, box=(-.06, .06, .27, .335, -.08, .02), deg=30); E.set(nk, 'skin'); E.set((y > .27) & (y < .318) & (z < .02) & (rad < .058) & (ax < .056) & m0, 'skin')
    for sx, v in ((1, 'r'), (-1, 'l')):
        E.set(E.lasso(v, [(.066, .362), (.052, .345), (.047, .326), (.040, .306), (.030, .318), (.028, .345), (.028, .366)], E.fc) & (ax > .034) & (x * sx > 0), 'hair')   # sideburns
        E.bucket(v, .03, .385, 'steel', box=(None, None, .35, .42, -.03, .09)); E.set((x * sx > .04) & (ax < .12) & (y > .35) & (y < .415) & (z > .05) & (np.hypot(ax - .084, y - .384) < .034), 'steel'); E.set((x * sx > .05) & (np.hypot(ax - .0835, y - .3845) < .0172) & (z > .03) & (E.fn[:, 2] > .3), 'dark')
    E.set((y > .364) & (y < .404) & (ax < .085) & (z > .05) & ((E.part != E.main) | (z > .058)) & (np.hypot(ax - .0835, y - .3845) > .0172), 'steel')
    E.set((y > .3625) & (y < .379) & (ax < .05) & (z > .035) & (z < .075) & m0 & (L != n('steel')), 'dark')     # the strap under the visor
    E.set(E.lasso('f', [(-.05, .3625), (-.03, .345), (-.012, .328), (-.008, .345), (.012, .352), (.024, .3605), (.024, .3632)], E.fc) & (E.fn[:, 1] < 2) & (z > .06) & ~((z < .075) & (y < .345)), 'hair'); E.set((y > .352) & (y < .3635) & (ax < .045) & (z > .045) & (L != n('steel')), 'hair')
    # collar: steel outside, orange inside, his neck in it
    inw = (E.fn[:, 0] * x + E.fn[:, 2] * (z + .01)) < 0; col = (y > .2) & (y < .31) & (ax < .09); E.set(col & inw & (rad > .05) & (y > .25) & (L == n('skin')), 'orange'); E.set((y > .23) & (y < .31) & (ax < .09) & ~inw & (rad > .06) & (L != n('orange')) & (z < .06), 'steel')
def doug_s(E):
    p = E.pos
WHO['doug'].update(pieces=doug_p, spots=doug_s)

def beatrix_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; ax = np.abs(x); H = y > .262; rn = np.hypot(x, z - .012)
    E.set(H & np.isin(L, [n('suit'), n('yellow'), n('metal'), n('white')]), 'hair')
    E.set((ax < .0475) & (y > .285) & (y < .3165) & (z > .055) & (E.fn[:, 2] > .2), 'skin')                       # the face under the eyes, which are drawn later
    E.set((ax > .035) & (ax < .062) & (y > .311) & (y < .35) & (z > .066), 'hair')                                 # the two front curls
    E.set((ax > .049) & (y > .262) & (y < .3155) & (z > -.014) & (z < .042) & ~((z > .036) & (y > .30)), 'skin')     # ears
    E.set((y > .2385) & (y < .268) & (rn < .034) & (L != n('hair')), 'skin'); E.set((y > .2385) & (y < .2585) & (rn < .034), 'skin')
def beatrix_s(E):
    p = E.pos; h = I(E, 'hair'); E.paint((E.cls == h) & (np.abs(p[:, 0]) < .0024) & (((p[:, 2] > .0) & (p[:, 1] > .366)) | ((p[:, 2] <= .0) & (p[:, 1] > .335))), 'skin')   # parting
WHO['beatrix'].update(pieces=beatrix_p, spots=beatrix_s)

def robin_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; dx = x - .018; ad = np.abs(dx); hd = E.part == E.part[E.at('f', .018, .42)]; helm = E.pat == E.pat[E.at('b', .018, .40)]
    disc = ((np.hypot(z - .0165, y - .349) < .0345) | (np.hypot(z - .024, y - .306) < .0295)) & (ad > .058); keep = disc | (y > .378) & ~helm & (np.abs(z) < .03) | (E.pat == E.pat[E.at('f', .018, .385)])
    for sx in (1, -1): keep |= (ad > .05) & (y > .345) & (y < .385) & (z > .035) & (z < .06) & (dx * sx > 0) & (L == n('suit'))      # where the front band meets the headset
    E.set(hd & ~keep & (y > .225) & (L != n('skin')), 'pink'); E.set(keep & hd, 'suit'); E.set(hd & (y > .4315) & ~helm & (np.minimum(np.hypot(x + .110, y - .4535), np.hypot(x - .146, y - .4535)) < .0235), 'pink')
    face = (ad < .042) & (y > .262) & (y < .336) & (z > .045) & (E.fn[:, 2] > .15) & (L != n('pink')); E.set(face, 'skin'); E.set((ad < .041) & (y > .284) & (y < .325) & (z > .05) & (E.fn[:, 2] > .35) & (L == n('suit')), 'skin')
    E.set(~hd & (np.hypot(dx, z - .0) < .042) & (y > .252) & (y < .29), 'skin')
def robin_s(E):
    p = E.pos; dx = np.abs(p[:, 0] - .018); helm = E.pat[E.fid] == E.pat[E.at('b', .018, .40)]; E.paint(helm & (p[:, 2] < -.02), 'pink'); yc = .352 - .0235 * (dx / .07) ** 2; band = helm & (p[:, 2] < -.055) & (np.abs(p[:, 1] - yc) < .0125); E.paint(band, 'suit')
    for v in 'rl': E.paint(E.lasso(v, [(-.008, .362), (-.028, .364), (-.040, .353), (-.052, .3455), (-.0615, .3445), (-.0615, .322), (-.040, .325), (-.008, .335)]) & helm, 'suit')
WHO['robin'].update(pieces=robin_p, spots=robin_s)

def jensen_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; ax = np.abs(x); r0 = np.hypot(x, z)
    E.set((ax < .046) & (y > .318) & (y < .378) & (z > .03) & (z < .072) & (E.fn[:, 2] > .25) & (L != n('hair')) & ~((x < .0) & (z > .066)), 'skin')
    for q in ([(.0, .388), (.02, .378), (.045, .387), (.063, .374), (.059, .358), (.035, .350), (.016, .358)], [(-.014, .449), (.012, .437), (.035, .421), (.041, .409), (.02, .396), (.003, .42)]): E.set(E.lasso('l', q, E.fc) & (L != n('skin')), 'bright')
    E.set((r0 < .043) & (y > .2535) & (y < .287) & (z < .05), 'skin')
def jensen_s(E):
    p = E.pos; h = E.cls == I(E, 'hair'); t = np.maximum(np.clip((-.050 - p[:, 0]) / .024, 0, 1), np.clip((p[:, 0] - .070) / .02, 0, 1)) * (p[:, 1] > .335) * (p[:, 2] > -.02); t = np.maximum(t, np.clip((-.066 - p[:, 0]) / .014, 0, 1) * (p[:, 2] > .02) * (p[:, 1] > .31)); m = h & (t > 0); t = t[m, None]; t = t * t * (3 - 2 * t); E.colour[m] = np.array([63, 54, 56.]) * (1 - t) + np.array([214, 70, 134.]) * t
WHO['jensen'].update(pieces=jensen_p, spots=jensen_s)

def gregor_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; ax = np.abs(x); r0 = np.hypot(x, z + .015); H = (y > .333) & (r0 < .078) & (z < .072) | (y > .366) & (r0 < .13); sk = (L == n('skin')).copy(); du = (L == n('suit')) | (L == n('metal'))
    E.set(H & ~sk, 'hair'); E.set(H & du & (z > -.012) & (y < .392) & (ax < .052), 'skin'); E.set(H & (ax < .034) & (y > .33) & (y < .3565) & (z > .03), 'skin'); E.set(H & (x > .003) & (x < .031) & (y > .382) & (y < .402) & (z > .02) & (E.fn[:, 2] > .4) & (z < .052), 'skin')
    for sx, v in ((1, 'r'), (-1, 'l')): E.set((x * sx > .036) & (np.abs(z + .008) < .0145) & (y > .342) & (y < .379) & (ax < .062), 'skin')
def gregor_s(E):
    p = E.pos; h = I(E, 'hair'); m = E.cls == h; t = np.clip((.398 - p[m, 1]) / .034, 0, 1); t = t * t * (3 - 2 * t); c0, c1 = np.array([196, 74, 40.]), np.array([180, 72, 140.]); E.colour[m] = c0 * (1 - t[:, None]) + c1 * t[:, None]
WHO['gregor'].update(pieces=gregor_p, spots=gregor_s); WHO['jensen']['colours']['hair'] = '#38363f'; WHO['jensen']['sees']['hair'] = ['#00ff00']; WHO['gregor']['colours']['hair'] = '#2e52d6'; WHO['gregor']['sees']['hair'] = ['#00ff00']

def willow_p(E):
    L, n = E.lab, lambda s: I(E, s); x, y, z = E.fc.T; ax = np.abs(x); r0 = np.hypot(x, z - .015); m0 = E.part == 0
    E.set(E.part == 1, 'dark'); cup = (np.hypot(z - .027, y - .306) < .0365) & (ax > .052) & (ax < .085); H = m0 & (y > .262); E.set(H & (L == n('suit')) & (y < .348) & ~cup & (ax < .08), 'hair'); E.set(H & cup & (L != n('hair')), 'suit')
    E.set(m0 & (ax < .046) & (y > .25) & (y < .362) & (z > .05) & np.isin(L, [n(k) for k in ('peach', 'yellow', 'red', 'suit', 'metal', 'white')]), 'skin'); E.set(m0 & E.inside((x, y), [(-.040, .285), (-.030, .262), (-.012, .249), (.02, .249), (.037, .268), (.042, .30), (-.040, .30)]) & (z > .045) & (E.fn[:, 1] > -.97), 'skin'); E.set(m0 & (np.abs(x + .018) < .012) & (y > .322) & (y < .342) & (z > .06) & (E.fn[:, 2] > .5), 'skin')
    E.set(m0 & (L == n('hair')) & (r0 < .038) & (y > .236) & (y < .264) & (z > -.03), 'skin')
def willow_s(E): pass
WHO['willow'].update(pieces=willow_p, spots=willow_s); WHO['willow']['colours']['dark'] = '#2f2e38'; WHO['willow']['sees']['dark'] = ['#00ff00']

# ---- exact corrections, by patch: pats(E, a list of points on them) ----
def pt(E, name, *pts, view='f'):
    for q in pts: f = E.at(view, *q); f >= 0 and E.set(E.pat == E.pat[f], name)
def within(E, box, share=.75):   # whole patches that lie (nearly) all inside box
    w = np.bincount(E.pat, E.area * box) / np.maximum(np.bincount(E.pat, E.area), 1e-12); return w[E.pat] > share
def armour(E, body, edge, width, *spots, deg=30, lip=7, reach=.011, rivet='metal', big=.0046):   # plates. Each spot (view, x, y, [deg], [box]) is somewhere on the flat of one: it gets the flat, the walls down to the crease round it, an even edge, and its rivets
    from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; tops, walls = [], []; nf = len(E.F)
    for group in spots:      # a list of spots is one plate with a fold in it
        group = group if isinstance(group, list) else [group]; q = group[0]; v, x, y = q[:3]; box = q[4] if len(q) > 4 else None; top = np.zeros(nf, bool)
        for g in group: top |= E.bucket(*g[:3], deg=g[3] if len(g) > 3 else deg, box=box)
        if not top.any(): continue
        ti = np.where(top)[0]; tr = cKDTree(np.vstack([E.fc[ti]] + [E.V[E.F[ti, k]] for k in range(3)])); far, near_i = tr.query(E.fc); own = ti[near_i % len(ti)]; h = ((E.fc - E.fc[own]) * E.fn[own]).sum(1); bump = ~top & (far < .012) & (h > .0003); k = np.where(bump)[0]
        same = bump[E.a] & bump[E.b]; cc = connected_components(coo_matrix((np.ones(same.sum()), (E.a[same], E.b[same])), shape=(nf, nf)), directed=False)[1]
        for c in np.unique(cc[k]):
            m = cc == c; P = E.V[E.F[m]].reshape(-1, 3)
            ea, eb = m[E.a] & ~m[E.b], m[E.b] & ~m[E.a]; out = np.r_[top[E.b[ea]], top[E.a[eb]]]
            if np.linalg.norm(np.ptp(P, 0)) < .026 and len(out) and out.mean() > .6: top |= m; g = k[cc[k] == c]; g = g[h[g].argmax()]; rivet and h[g] > .0009 and E.studs.append((E.fc[g], E.fn[own[g]], big, rivet))
        o = E.outline(top); edge_ = cKDTree(E.along(o[0][0])); d0 = edge_.query(E.fc)[0]
        for es, L in o[1:]:      # dents and leftovers inside the plate belong to it
            if L < .4 * o[0][1]: p = E.along(es); c = p.mean(0); rd = np.linalg.norm(p - c, axis=1).max(); top |= ~top & (np.linalg.norm(E.fc - c, axis=1) < rd * 1.05) & (cKDTree(p).query(E.fc)[0] < d0 + .002)
        dv = edge_.query(E.V)[0]; wall = np.any([E.bucket(*g[:3], deg=lip, lip=1, box=box) for g in group], 0) & ~top & (dv[E.F].max(1) < reach * 1.35) & (h < .001); tops.append(top); walls.append(wall); print('  plate', q[:3], 'flat', top.sum(), f'{E.area[top].sum() * 1e4:.1f}', 'walls', wall.sum(), 'holes', len(o) - 1, E.fc[top].min(0).round(3), E.fc[top].max(0).round(3))
    for w in walls: E.set(w, edge or body)
    for t in tops: E.set(t, body); edge and E.rims.append((t, width, edge))
    return tops
def mirror(E, sel, x0):   # copy what the other side is made of. sel: the faces that get it
    from scipy.spatial import cKDTree; q = E.fc[sel].copy(); q[:, 0] = 2 * x0 - q[:, 0]; n = E.fn[sel] * [-1, 1, 1]; d, i = cKDTree(np.hstack([E.fc, E.fn * .01])).query(np.hstack([q, n * .01])); l = E.lab[i].copy(); [E.set(np.isin(np.arange(len(E.lab)), np.where(sel)[0][l == k]), E.names[k]) for k in np.unique(l)]
def twin(E, sel, x0=0., flip=False):   # texel by texel, the side sel(p) is true for is made the same as the other one, seen in a mirror
    from scipy.spatial import cKDTree; p = E.pos * [-1, 1, 1] + [2 * x0, 0, 0]; b = E.prt == E.main; to = np.where(b & sel(E.pos))[0]; fr = np.where(b & sel(p))[0]; k = .02
    near = E.cls[fr[cKDTree(np.hstack([p[fr], E.nor[fr] * [-k, k, k]])).query(np.hstack([E.pos[to], E.nor[to] * k]), k=7, workers=4)[1]]]; n = len(E.names); votes = np.stack([(near == i).sum(1) for i in range(n)], 1); E.cls[to] = votes.argmax(1)
def ring(E, lo, hi, name, sel=None, axis=0):   # a band straight round an arm (axis 0) or a leg (axis 1)
    p = E.pos[:, axis]; m = (p > lo) & (p < hi); E.paint(m if sel is None else m & sel, name)
def ids(E, name, *k): E.set(np.isin(E.pat, k), name)
def studs(E, name='metal', size=.022):   # rivets are little separate pieces
    for p in range(E.part.max() + 1):
        q = E.part == p
        if q.any() and p != E.main and np.ptp(E.V[E.F[q]].reshape(-1, 3), 0).max() < size: E.set(q, name)

def beatrix_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 43, 7, 61); E.bucket('f', .022, .2475, 'skin', box=(-.04, .04, .22, .265, -.04, .07), deg=40); E.bucket('b', 0, .25, 'skin', box=(-.04, .04, .22, .262, -.04, .07), deg=35)
    E.bucket('l', .015, .2475, 'skin', box=(-.04, .04, .22, .262, -.04, .05), deg=40); k = (np.hypot(x, z - .012) > .0345) & (y < .2475) & (y > .2) & (E.lab == I(E, 'skin')) & (z < .045) & (E.fn[:, 1] > -.3); E.set(k, 'suit'); E.crumbs(9e-5, where=(np.abs(x) < .05) & (y > .28) & (y < .33) & (z > .045)); E.set((np.abs(x) < .05) & (y > .24) & (y < .30) & (z > .05) & np.isin(E.lab, [I(E, 'yellow'), I(E, 'suit')]) & (y > .27), 'skin')
WHO['beatrix']['fix'] = beatrix_f

def robin_f(E):
    x, y, z = E.fc.T; dx = x - .018; ad = np.abs(dx); hd = E.part == E.part[E.at('f', .018, .42)]; helm = E.pat == E.pat[E.at('b', .018, .40)]; ridge = E.pat == E.pat[E.at('f', .018, .385)]
    disc = within(E, ((np.hypot(z - .0165, y - .349) < .037) | (np.hypot(z - .024, y - .306) < .032)) & (ad > .052)); arm = within(E, (z < .0) & (z > -.07) & (y > .320) & (y < .37) & (ad > .05), .8); stalk = within(E, (y > .368) & (np.abs(z) < .024) & (ad > .055) & (y < .452)); hook = within(E, (y > .342) & (y < .388) & (z > .03) & (z < .066) & (ad > .044), .9)
    E.set(hd & (y > .225) & (E.lab != I(E, 'skin')), 'pink'); E.set(hd & ~helm & (disc | arm | stalk | ridge | hook), 'suit')
    ids(E, 'skin', 18, 149, 119, 349, 156, 622, 1649, 350, 836, 224, 1041, 1638, 19, 20, 1521, 459, 409, 161, 1160)
    E.set((np.abs(dx) < .036) & (y > .24) & (y < .272) & (z > -.01) & (np.hypot(dx, z - .01) < .047) & (E.fn[:, 1] < .2) & (E.lab != I(E, 'suit')), 'skin')
WHO['robin']['fix'] = robin_f

def doug_f(E):
    x, y, z = E.fc.T; ax = np.abs(x); fr = [(-.0197, .3543), (-.005, .349), (-.0083, .3557), (-.007, .361), (-.0137, .3483), (.0077, .357), (-.037, .347), (-.0297, .3463), (.045, .3357), (.0397, .323), (.0403, .3377), (.017, .3543)]; pt(E, 'skin', (.0177, .3297)); pt(E, 'hair', *fr); side = np.isin(E.pat, [E.pat[E.at('f', *q)] for q in fr[6:11]])
    E.set((ax < .05) & (y > .255) & (y < .318) & (z > -.01) & np.isin(E.lab, [I(E, 'hair'), I(E, 'steel'), I(E, 'suit')]) & ~side, 'skin'); E.set((y > .27) & (y < .312) & (ax > .035) & (ax < .056) & (z > -.02) & (z < .06) & ~side & (E.lab == I(E, 'steel')), 'skin')
WHO['doug']['fix'] = doug_f

def jensen_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 118, 48, 192, 430, 480, 577, 909, 168, 290); ids(E, 'suit', 69)
    E.set((y > .30) & (y < .345) & (np.abs(x) < .1) & (E.lab == I(E, 'skin')) & (np.abs(x) > .078), 'hair'); E.set((np.hypot(x, z) < .043) & (y > .2545) & (y < .287) & (z < .05), 'skin')
    E.set((E.lab == I(E, 'bright')) & (y > .34) & (x < -.03) & (z > -.02), 'hair')
WHO['jensen']['fix'] = jensen_f

def gregor_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 5, 271, 515, 241, 417, 416); ids(E, 'hair', 1231, 1232, 295, 293, 294, 44, 2491, 1244, 1245, 1060, 2133, 726, 1895, 728, 1322, 2151, 995, 1015, 629)
    for sx in (1, -1): E.bucket('t', .087 * sx, .0, 'mint', deg=30, box=(None, None, .29, .37, None, None))
    studs(E); E.set((y > .333) & (y < .385) & (np.abs(x) < .05) & (z > .0) & (E.lab == I(E, 'hair')) & (np.abs(x) > .02) & (y < .345), 'skin')
WHO['gregor']['fix'] = gregor_f

def willow_f(E):
    x, y, z = E.fc.T; ax = np.abs(x); ids(E, 'skin', 41); clip = within(E, (x > .045) & (y > .325) & (y < .372) & (z > -.02) & (z < .068), .85) & (E.part == 0); E.set((E.part == 0) & (x > .045) & (y > .325) & (y < .372) & (E.lab == I(E, 'suit')) & (x < .1), 'hair'); E.set(clip, 'suit')
    E.set((E.part == 0) & (y > .2) & (y < .285) & (ax < .062) & (z < .0) & (z > -.06) & ((E.lab == I(E, 'peach')) | ((E.lab == I(E, 'hair')) & (y < .245))) & (np.hypot(x, z - .01) > .040) & (E.fn[:, 1] > -2) & ((y < .262) | (z < -.028)), 'white')
WHO['willow']['fix'] = willow_f

# ================= bodies =================
def also(who, key, fn): old = WHO[who].get(key); WHO[who][key] = (lambda E: (old(E), fn(E))) if old else fn
def curve(pts, mirror=None, k=10):   # a smooth closed line through some points. mirror: the points are one half, x about there
    p = np.array(pts, float)
    if mirror is not None: q = p[::-1].copy(); q[:, 0] = 2 * mirror - q[:, 0]; q = q[(np.abs(q[:, None] - p[None]).sum(-1) > 1e-4).all(1)]; p = np.vstack([p, q])
    n = len(p); o = []
    for i in range(n):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        for t in np.linspace(0, 1, k, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
def inset(poly, k): c = np.mean(poly, 0); return c + (np.array(poly, float) - c) * k
def dot(E, v, x, y, r, name, sel=None):
    a = np.linspace(0, 2 * np.pi, 24, endpoint=False); m = E.lasso(v, np.stack([x + r * np.cos(a), y + r * np.sin(a)], 1)); m = m if sel is None else m & sel
    if m.any(): u = E.pos[m][:, [2 if v in 'rl' else 0, 2 if v in 'tu' else 1]]; c = E.pos[m][np.hypot(u[:, 0] - x, u[:, 1] - y).argmin()]; m = np.linalg.norm(E.pos - c, axis=1) < r; m = m if sel is None else m & sel   # round on the surface itself, not only from straight in front
    E.paint(m, name)
def line(E, v, pts, w, name, sel=None):   # a stroke of that width along some points
    from scipy.spatial import cKDTree; p = np.array(pts, float); q = np.vstack([p[i] + (p[i + 1] - p[i]) * np.linspace(0, 1, 60)[:, None] for i in range(len(p) - 1)]); P = E.pos; u = np.stack([P[:, 2] if v in 'rl' else P[:, 0], P[:, 2] if v in 'tu' else P[:, 1]], 1); m = cKDTree(q).query(u, distance_upper_bound=w / 2)[0] < w / 2; m[m] = E.visible(v, P[m]); E.paint(m if sel is None else m & sel, name)
def hexagon(x, y, r, turn=0): a = np.radians(turn) + np.arange(6) * np.pi / 3; return np.stack([x + r * np.cos(a), y + r * np.sin(a)], 1)
def frame(E, v, x, y, w, h, turn, name, t=.0042, fill=None, flat=.35):   # a buckle
    c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn)); R = lambda w, h: [(x + c * a * w / 2 - s * b * h / 2, y + s * a * w / 2 + c * b * h / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; face = E.nor[:, {'f': 2, 'b': 2, 'r': 0, 'l': 0, 't': 1, 'u': 1}[v]] * (1 if v in 'frt' else -1) > flat; o, i = E.lasso(v, R(w, h)) & face, E.lasso(v, R(w - 2 * t, h - 2 * t)) & face; E.paint(o, name); E.paint(i, fill or 'suit')
def solid(E, p, up=.03):   # the outside of a separate plate
    m = E.part == p; c = E.V[E.F[m]].reshape(-1, 3); c = (c.min(0) + c.max(0)) / 2 - [0, up, 0]; return m & (((E.fc - c) * E.fn).sum(1) > 0)
def iron(V, F, part, box, view=-1):   # Meshy put something there that isn't in the picture: press it flat, level with what's round it
    from lib3 import raster; import cv2; x0, x1, y0, y1, zmin = box; k = 500; to = lambda P: np.stack([(P[:, 0] + .25) / .5 * k, (P[:, 1] + .1) / .5 * k], -1); D, J, _ = raster(to(V), V[:, 2] * view, F, k, k); m = J >= 0; Z = np.where(m, D, 0).astype(np.float32); gy, gx = np.mgrid[:k, :k]; X, Y = (gx + .5) / k * .5 - .25, (gy + .5) / k * .5 - .1; hole = (X > x0) & (X < x1) & (Y > y0) & (Y < y1); W = Z.copy(); W[hole & m] = np.mean(Z[cv2.dilate(hole.astype(np.uint8), np.ones((9, 9))).astype(bool) & ~hole & m])
    for i in range(4000): A = (np.roll(W, 1, 0) + np.roll(W, -1, 0) + np.roll(W, 1, 1) + np.roll(W, -1, 1)) / 4; W = np.where(hole, A, W)
    V = V.copy(); q = (V[:, 0] > x0) & (V[:, 0] < x1) & (V[:, 1] > y0) & (V[:, 1] < y1) & (V[:, 2] * view > zmin); p = to(V[q]); V[q, 2] = view * (cv2.remap(W.astype(np.float32), p[:, 0].astype(np.float32)[None], p[:, 1].astype(np.float32)[None], cv2.INTER_LINEAR)[0])
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-15; gone = q[F].all(1) & (n[:, 2] * view < .25); print('ironed', q.sum(), 'folds out', gone.sum()); F = F[~gone]; us, iv = np.unique(F, return_inverse=True); return V[us], iv.reshape(-1, 3), part[us], np.zeros(len(F), int)

# ---- robin ----
def robin_f2(E):
    x, y, z = E.fc.T; dx = x - .018; ad = np.abs(dx); b = E.part == E.main; pk = E.lab == I(E, 'pink'); E.set(b & (y > .09) & (y < .205) & (ad < .1) & pk, 'suit'); E.set(b & (y > .0) & (y < .08) & (ad < .06) & pk, 'suit')
    for p in (3, 5):
        m = E.part == p; c = E.V[E.F[m]].reshape(-1, 3).mean(0) - [0, .02, 0]; big = np.bincount(E.pat[m], E.area[m]).argmax(); lipp = [q for q in np.unique(E.pat[m]) if q != big and np.ptp(E.fc[E.pat == q], 0).max() > .035 and E.fc[E.pat == q][:, 1].mean() < E.fc[E.pat == big][:, 1].mean()]; E.set(m, 'suit'); dome = m & ~np.isin(E.pat, lipp) & (((E.fc - c) * E.fn).sum(1) > 0); E.set(dome, 'pink'); E.rims.append((dome, .0075, 'suit'))
    th = (y > -.19) & (y < -.03) & (z > -.05); E.crumbs(4e-4, where=th & (dx < 0)); E.crumbs(4e-4, where=(y < -.18) & (y > -.25)); mirror(E, th & (dx > .012) & b, .018); E.set((y > -.394) & (y < -.364) & b & (E.lab == I(E, 'suit')) & (z > -.04) & (ad > .04) & within(E, (y > -.396) & (y < -.361)), 'pink')
    E.set((ad < .029) & (y > -.022) & (y < .0165) & (z > .075) & b, 'metal')
def robin_s2(E):
    x, y, z = E.pos.T; b = E.prt == E.main; a = shield()
    E.paint(E.lasso('f', curve([(.018, .199), (.05, .197), (.074, .188), (.0885, .168), (.0885, .146), (.080, .126), (.064, .112), (.040, .1125), (.018, .1145)], .018)) & b & (z > .02) & (E.nor[:, 2] > .05), 'pink')
    E.paint(E.lasso('f', curve([(.018, .0565), (.040, .0595), (.056, .0585), (.0615, .047), (.054, .032), (.038, .0225), (.018, .0205)], .018)) & b, 'pink'); E.paint(E.lasso('b', curve([(.018, .1985), (.046, .1955), (.067, .185), (.081, .167), (.0825, .148), (.077, .128), (.064, .1135), (.043, .1075), (.018, .106)], .018)) & b & (E.nor[:, 2] < -.12) & (z < -.02), 'pink')
    for v, X, Y in (('f', -.0285, .139), ('f', .0655, .139), ('f', -.014, .0445), ('f', .0505, .0445), ('f', -.0465, .2035), ('f', .090, .2095), ('b', -.032, .139), ('b', .0685, .139), ('b', .0995, .209), ('b', -.0575, .201)): dot(E, v, X, Y, .0046, 'metal')
    E.decal('f', .1215, .2215, .036, a, turn=-14, sel=E.prt == E.part[E.at('f', .1215, .2215)]); E.decal('b', .018, .154, .044, a, sel=b)
also('robin', 'fix', robin_f2); also('robin', 'spots', robin_s2)

# ---- beatrix ----
TOP, LOW = [(-.0199, .1669), (-.0128, .1819), (.0131, .1819), (.0255, .1688), (.0217, .1481), (.0045, .1406), (-.0169, .1519)], [(-.0439, .1388), (-.0206, .1526), (.0056, .1388), (.0038, .1181), (-.0083, .1061), (-.0308, .1076), (-.0439, .12)]
def beatrix_f2(E):
    x, y, z = E.fc.T; E.set((E.lab == I(E, 'white')) & (np.hypot(x - .0505, y - .160) > .0215), 'suit'); E.set((np.hypot(x - .0505, y - .160) < .0135) & (z > .05) & (E.fn[:, 2] > .3), 'white'); E.set((np.abs(x) < .0235) & (y > -.0065) & (y < .0215) & (z > .082), 'metal')
def beatrix_s2(E):
    x, y, z = E.pos.T; b = E.prt == E.main; f = z > .04
    E.paint(b & (y > .03) & (y < .2) & (np.abs(x) < .065) & (E.cls == I(E, 'yellow')) & f, 'suit')
    for h in (TOP, LOW): E.paint(E.inside((x, y), h) & (z > .055) & b, 'yellow'); E.paint(E.lasso('f', inset(h, .77)) & f, 'suit'); [dot(E, 'f', *q, .0017, 'metal') for q in inset(h, .58)[::2]]
    for hx, hy in ((0, .152), (.0325, .1335), (-.0325, .1335)): h = hexagon(hx, hy, .0212); E.paint(E.inside((x, y), h) & b & (z < 0), 'yellow'); E.paint(E.lasso('b', inset(h, .78)) & (z < 0), 'suit'); [dot(E, 'b', *q, .0017, 'metal') for q in inset(h, .55)]
    fl = b & (np.hypot(x - .0505, y - .160) < .021) & (z > .045); E.paint(fl & (E.cls == I(E, 'yellow')), 'white'); dot(E, 'f', .0498, .1595, .0062, 'yellow')
    for v, X, Y, w, h, t in (('f', -.052, .1875, .020, .017, 20), ('f', .0525, .1875, .020, .017, -12), ('f', .0095, .0855, .024, .021, -36), ('f', -.0305, .0365, .021, .021, -14), ('b', .0545, .1965, .020, .017, -8), ('b', -.0500, .1965, .020, .017, 8)): frame(E, v, X, Y, w, h, t, 'metal')
also('beatrix', 'fix', beatrix_f2); also('beatrix', 'spots', beatrix_s2)

# ---- doug ----
def doug_h(V, F, part): return iron(V, F, part, (-.047, .047, .086, .236, .05))
def doug_f2(E):
    x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == E.main
    E.set((ax > .064) & (ax < .125) & (y > .085) & (y < .19) & (z > -.038) & (z < .048) & m0, 'suit'); E.set((ax > .074) & (y > .078) & (y < .118) & (z > -.02) & (z < .075) & m0, 'suit'); E.set((y < .0655) & (y > .0) & (z < -.02) & (ax < .09), 'suit'); E.set((y > .066) & (y < .10) & (ax < .075) & (z < -.05) & m0, 'steel'); E.set((y > .10) & (y < .23) & (ax < .083) & (z < -.05) & m0, 'steel')
    for sx in (1, -1): E.bucket('b', .078 * sx, -.003, 'orange'); E.bucket('f', .0955 * sx, -.007, 'orange')
    E.set((ax < .029) & (y > -.024) & (y < .0265) & (z > .09) & m0, 'steel')
def doug_s2(E):
    x, y, z = E.pos.T; b = E.prt == E.main; a = shield(); ax = np.abs(x); su, st = E.cls == I(E, 'suit'), E.cls == I(E, 'steel'); cuff = b & (y > .12) & (y < .235); E.paint(cuff & st & (ax > .15) & (ax < .2195), 'suit'); E.paint(cuff & su & (ax > .2195) & (ax < .245), 'steel'); E.paint(b & su & (z < -.045) & (y > .067) & (y < .23) & (ax < .1), 'steel'); E.paint(b & su & (z > .05) & (y > .098) & (y < .135) & (ax > .055), 'steel')
    for s in (1, -1):
        for q in ([(-.0813, .1718), (-.0394, .1500), (-.0394, .1444), (-.0799, .1639)], [(-.0862, .1575), (-.0412, .1350), (-.0412, .1290), (-.0855, .1500)], [(-.0900, .1406), (-.0450, .1180), (-.0450, .1120), (-.0880, .1330)]): E.paint(E.lasso('f', [(a_ * s, c) for a_, c in q]) & (z > .03), 'orange')
        line(E, 'b', [(.050 * s, .222), (.0835 * s, .190), (.0835 * s, .148), (.052 * s, .101), (0, .101)] if s > 0 else [(-.050, .222), (-.0835, .190), (-.0835, .148), (-.052, .101), (0, .101)], .0085, 'orange', (z < -.02) & b); dot(E, 'f', .0835 * s - .0055, .3905, .0052, 'white')
    line(E, 'b', [(-.05, .222), (.05, .222)], .0085, 'orange', (z < -.02) & b); E.paint(b & (np.abs(x) < .2185) & (np.abs(x) > .15) & (y > .12) & (y < .24) & (E.cls == I(E, 'steel')), 'suit')
    E.decal('b', 0, .163, .052, a, sel=b); E.decal('f', .128, .2335, .046, a, turn=-10, sel=E.prt == E.part[E.at('f', .128, .2335)])
WHO['doug']['shape'] = doug_h; also('doug', 'fix', doug_f2); also('doug', 'spots', doug_s2)
def robin_s3(E):
    q_ = E.pos; E.paint((q_[:, 0] > .073) & (q_[:, 2] > -.0042) & (q_[:, 2] < .0036) & (q_[:, 1] > .374) & (q_[:, 1] < .42), 'suit')
    from scipy.spatial import cKDTree; p = E.pos; mb = E.prt == E.main; th = mb & (p[:, 1] > -.19) & (p[:, 1] < -.025) & (p[:, 2] > -.06); L_, R_ = np.where(th & (p[:, 0] < .018))[0], np.where(th & (p[:, 0] >= .018))[0]; q = p[R_] * [-1, 1, 1] + [.036, 0, 0]; near = E.cls[L_[cKDTree(p[L_]).query(q, k=15, workers=4)[1]]]; pk = I(E, 'pink'); E.cls[R_] = np.where((near == pk).mean(1) > .5, pk, I(E, 'suit'))     # the right thigh is the left one seen in a mirror
    leg = mb & (np.abs(p[:, 0] - .018) > .02); E.paint(leg & (p[:, 1] < -.34) & (p[:, 1] > -.41), 'suit'); E.paint(leg & (p[:, 1] < -.3655) & (p[:, 1] > -.3925), 'pink')
    for s in (1, -1): X = .018 + s * .0645; E.paint(mb & (np.abs(p[:, 0] - X) < .045) & (p[:, 1] > -.25) & (p[:, 1] < -.178) & (p[:, 2] > .02), 'suit'); dot(E, 'f', X, -.2125, .0272, 'pink', mb)
    b = E.prt == E.main; y = E.pos[:, 1]; arm = b & (y > .12) & (y < .22); ring(E, .15, .30, 'suit', arm); ring(E, .2065, .2645, 'pink', arm); E.paint(arm & (E.pos[:, 0] > -.1725) & (E.pos[:, 0] < -.1) & (E.cls == I(E, 'pink')) & (E.pat[E.fid] != E.pat[E.at('f', .018, .15)]) & (E.pos[:, 0] < -.09), 'suit'); w = arm & (E.pos[:, 0] < -.165) & (E.pos[:, 0] > -.215) & (E.cls == I(E, 'pink')); ring(E, -.215, -.15, 'suit', w & (E.pos[:, 0] > -.1725)); ring(E, -.21, -.1725, 'pink', arm & (E.lab[E.fid] == I(E, 'pink')))
also('robin', 'spots', robin_s3); WHO['robin']['draw'] = lambda p: (p[:, 0] < .018) & (p[:, 1] > -.2) & (p[:, 1] < -.02)
def beatrix_f3(E):
    x, y, z = E.fc.T; yl = E.lab == I(E, 'yellow'); E.set(yl & (y > .13) & (x < -.07), 'suit'); E.set((E.lab == I(E, 'skin')) & (y < .2476) & (y > .2) & (z < -.004), 'suit'); E.set(yl & (y > -.21) & (y < -.095) & (x < -.01), 'suit'); E.set(yl & (np.abs(x) > .06) & (y > .18), 'suit')
    from scipy.spatial import cKDTree
    for s in (1, -1):   # the shoulder plates are a raised frame with a panel let into it, front and back
        fr = np.zeros(len(x), bool)
        for v, X, Y in (('f', .097, .1925), ('f', .072, .205), ('b', .097, .1925), ('b', .072, .205), ('f', .122, .205), ('b', .122, .205)): fr |= E.bucket(v, s * X, Y, deg=7, lip=1, box=(min(s * .063, s * .13), max(s * .063, s * .13), .18, .24, -.05, .06))
        Q = E.V[E.F] * [s, 1, 1]; fr &= (Q[..., 0].min(1) > .056) & (Q[..., 1].min(1) > .1815) & (Q[..., 0].max(1) < .131); E.set(fr, 'yellow')
    armour(E, 'suit', 'yellow', .0035, ('f', .097, .207), ('f', -.097, .207), ('b', .097, .207), ('b', -.097, .207), rivet=None); armour(E, 'suit', 'yellow', .0055, ('f', -.09, -.08), rivet=None)
def beatrix_s3(E):
    b = E.prt == E.main; x, y, z = E.pos.T; ax = np.abs(x); E.paint(b & (y > .12) & (y < .22) & (ax > .17), 'suit'); E.paint(b & (y < -.4085) & (E.cls == I(E, 'yellow')), 'suit'); E.paint(b & (x > 0) & (y > -.2) & (y < -.11) & (E.cls == I(E, 'yellow')), 'suit'); E.paint((ax < .0455) & (y > .25) & (y < .3135) & (z > .045) & (E.cls != I(E, 'skin')), 'skin'); E.paint((ax < .052) & (y > .29) & (y < .3225) & (z > .054) & (z < .0685) & (E.nor[:, 2] > -.2), 'skin')
    for k, o in ((1, .0055), (-1, .0145)): h = np.array([(k * a, c + o) for a, c in ((.200, 0), (.2085, .0195), (.2455, .0155), (.2535, 0), (.2455, -.0155), (.2085, -.0195))]); E.paint(E.lasso('t', h) & b, 'yellow'); E.paint(E.lasso('t', inset(h, .74)) & b, 'suit'); [dot(E, 't', *q, .0017, 'metal') for q in inset(h, .52)[[1, 2, 4, 5]]]
    s = E.cls == I(E, 'suit'); arm = b & s & (y > .12) & (y < .2) & (x < -.1); [ring(E, lo, hi, 'yellow', arm) for lo, hi in ((-.166, -.147), (-.135, -.116))]; leg = b & s & (x < -.015); [ring(E, lo, hi, 'yellow', leg & (z < .12), 1) for lo, hi in ((-.138, -.120), (-.168, -.150))]
also('beatrix', 'fix', beatrix_f3); also('beatrix', 'spots', beatrix_s3)
def doug_f3(E):
    x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == E.main
    for p in (2, 4): E.set(E.part == p, 'steel')
    armour(E, 'steel', None, 0, rivet=None, *[(v, s * a, c, *k) for s in (1, -1) for v, a, c, *k in (('f', .10, -.10), ('b', .10, -.10), ('f', .083, -.225))]); E.set((ax > .218) & (ax < .275) & (y > .12) & (y < .23) & m0 & within(E, (ax > .216) & (ax < .277), .9) & (E.lab != I(E, 'orange')), 'steel')
also('doug', 'fix', doug_f3)

# ---- jensen ----
def jensen_f2(E):
    x, y, z = E.fc.T; E.set(within(E, (y > -.385) & (y < -.350)) & (np.abs(x) > .03), 'violet'); E.set((E.lab == I(E, 'violet')) & (y < -.381), 'suit'); ax = np.abs(x); m0 = E.part == E.main; dp = E.lab == I(E, 'deep'); back = m0 & (z < -.02) & (y > .0) & (y < .24) & (E.fn[:, 2] < .3); E.set(dp & (z < .02) & (y < .22) & (y > .05) & m0 & (E.fn[:, 2] < .6), 'violet'); coat = np.isin(E.lab, [I(E, 'violet'), I(E, 'deep')]); E.set(m0 & (y < .075) & (y > .015) & (z < .03) & (E.lab == I(E, 'suit')) & (np.hypot(x, z) > .07) & ((ax > .02) | (y > .04)), 'violet')
    armour(E, 'deep', 'bright', .0055, *[[(v, s * a, c) for v, a, c in (('f', .085, .24), ('f', .115, .236), ('b', .085, .24), ('b', .115, .236))] for s in (1, -1)], *[(v, s * a, c, *k) for s in (1, -1) for v, a, c, *k in (('t', .225, -.002), ('f', .075, -.095), ('f', .078, -.195))]); armour(E, 'deep', 'bright', .0055, ('f', 0, .16))
def jensen_s2(E):
    x, y, z = E.pos.T; b = E.prt == E.main; ax = np.abs(x); sh, kn = (ax > .055) & (ax < .135) & (y > .205) & (y < .262), (ax > .02) & (y < -.055) & (y > -.25) & (z > .015); E.paint(b & (sh | kn) & (E.cls == I(E, 'metal')), 'deep'); twin(E, lambda p: (p[:, 0] > .055) & (p[:, 0] < .135) & (p[:, 1] > .205) & (p[:, 1] < .262)); twin(E, lambda p: (p[:, 0] > .02) & (p[:, 1] < -.055) & (p[:, 1] > -.25) & (p[:, 2] > .015))
    for s in (1, -1): [dot(E, v, s * a, c, .0034, 'metal', b) for v, a, c in (('f', .085, .2235), ('f', .1065, .2225), ('b', .083, .2235), ('b', .1045, .2235), ('f', .087, -.176), ('f', .0565, -.177), ('f', .083, -.221), ('f', .060, -.221), ('f', .070, -.0695), ('f', .083, -.1335))]
    fa = b & (ax > .185) & (ax < .262) & (y > .185) & np.isin(E.cls, [I(E, k) for k in ('deep', 'bright', 'metal')]); E.paint(fa, 'bright'); E.paint(fa & (ax < .2525) & (y > .1985) & (ax > .2115 - (y - .19) * .43), 'deep'); [dot(E, v, s * a, .2045, .0034, 'metal', b) for v in 'fb' for s in (1, -1) for a in (.216, .244)]
    E.paint((E.prt == E.main) & (np.hypot(x, z) < .052) & (y < .284) & (y > .2) & (E.cls == I(E, 'skin')), 'suit'); b = E.prt == E.main; vi = b & (E.cls == I(E, 'violet'))
    for p in (1, 2, 4, 5): c = E.pos[E.prt == p]; g = E.prt == p; yc = -.006; E.paint(g, 'suit'); E.paint(g & (np.abs(y - yc) < .0052) & (np.hypot(x - np.median(c[:, 0]), z - np.median(c[:, 2])) > .016), 'bright'); E.paint(g & (y > .0145), 'metal')
    E.paint(b & (z < -.02) & (y > .0) & (y < .09) & (E.nor[:, 2] < -.2) & (E.cls == I(E, 'suit')) & ((np.abs(x) > .02) | (y > .04) | (z < -.052)), 'violet'); leg = b & (np.abs(x) > .03) & (y < -.33) & (y > -.40); E.paint(leg, 'suit'); E.paint(leg & (y < -.3535) & (y > -.3785), 'violet'); vi = b & (E.cls == I(E, 'violet')); E.paint(vi & (y > .028) & (y < .060), 'suit'); [frame(E, 'b', s * .035, .044, .012, .036, 0, 'suit', .002) for s in (1, -1)]
    q = curve([(-.0, .205), (-.0, .205)]) if 0 else np.array([(0, .206), (.037, .192), (.037, .155), (.026, .128), (0, .112), (-.026, .128), (-.037, .155), (-.037, .192), (0, .206)]); line(E, 'b', q, .0075, 'bright', b & (z < 0))
    for v, X, Y, w, h, t in (('f', .1495, .213, .022, .024, -8), ('f', -.1375, .213, .022, .024, 8), ('f', .062, -.052, .017, .016, 24), ('f', -.062, -.052, .017, .016, -24)): frame(E, v, X, Y, w, h, t, 'metal')
    E.decal('f', .117, .236, .030, shield(), turn=-12, sel=b)
also('jensen', 'fix', jensen_f2); also('jensen', 'spots', jensen_s2)

# ---- gregor ----
WHO['gregor']['colours']['dye'] = '#8f49c8'; WHO['gregor']['sees']['dye'] = ['#00ff00']
def gregor_f2(E):
    x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == E.main; blue = np.isin(E.lab, [I(E, 'blue'), I(E, 'edge')]); E.set(m0 & (y > .0) & (y < .27) & (ax < .108) & (z < -.02) & blue, 'suit'); E.set(m0 & (y < -.05) & (y > -.22) & blue, 'suit')
    E.set(m0 & (ax > .104) & (ax < .245) & (y > .10) & (y < .29) & (E.lab == I(E, 'suit')), 'dye'); E.set(m0 & (ax > .104) & (ax < .285) & (y > .10) & (y < .29) & blue, 'dye'); E.set(m0 & (ax > .185) & (ax < .279) & (y > .10) & (y < .29) & blue, 'blue')
    armour(E, 'blue', 'edge', .0075, ('f', 0, .2, 30, (-.1, .1, .13, .275, .04, .13)), ('f', 0, .115), ('f', 0, .055, 18), ('b', 0, .2, 30, (-.09, .09, .145, .275, -.13, -.045)), *[(v, s * a, c, *k) for s in (1, -1) for v, a, c, *k in (('f', .13, .28), ('f', .1438, .2625), ('b', .1566, .2537), ('f', .1137, .238), ('f', .1943, .188), ('b', .1985, .2139), ('b', .2453, .194), ('f', .279, .217), ('f', .247, .140), ('f', .09, -.09, 20), ('f', .09, -.165, 20))])
    r = np.hypot(x, z); out = (E.fn[:, 0] * x + E.fn[:, 2] * z) / np.maximum(r, 1e-6); col = m0 & (y > .258) & (y < .368) & (r > .07) & (ax < .125) & np.isin(E.lab, [I(E, 'blue'), I(E, 'edge'), I(E, 'suit')]) & (y > .285 - .02 * (np.abs(x) < .06)); E.set(col & (E.fn[:, 1] > .55) & (y > .30), 'edge'); wall = col & (out > .35) & (np.abs(E.fn[:, 1]) < .7); E.set(wall, 'blue'); E.rims.append((wall, .0065, 'edge', .1))
    E.set(m0 & (E.lab == I(E, 'mint')) & (y < .25) & (np.hypot(ax - .248, y - .196) > .03), 'dye')
    E.set((np.hypot(ax - .248, y - .196) < .036) & (z > .06) & m0, 'metal'); studs(E)
def gregor_s2(E):
    x, y, z = E.pos.T; b = E.prt == E.main; ax = np.abs(x); c0, c1, c2 = (np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], float) for h in ('#8f49c8', '#3f6fe0', '#9ce2b6'))
    sl = b & (y > .10) & (y < .27) & np.isin(E.cls, [I(E, 'dye'), I(E, 'suit')]) & (ax < .24); E.paint(sl, 'suit'); E.paint(sl & (ax > .109 + .10 * np.clip(.16 - y, 0, 1)), 'dye'); d = E.cls == I(E, 'dye'); d |= (E.cls == I(E, 'mint')) & (y > .27); w = np.where(y > .27, np.arctan2(x, z) * 3 + y * 70, ax * 78 + z * 34 + 1.3 * np.sin(y * 62) + .8 * np.sin(z * 70 + ax * 40)); t = (w / (2 * np.pi)) % 1 * 3; k = t.astype(int) % 3; f = np.clip((t % 1 - .62) / .38, 0, 1)[:, None]; f = f * f * (3 - 2 * f); P = np.array([c0, c2, c1]); E.colour[d] = (P[k] * (1 - f) + P[(k + 1) % 3] * f)[d]
    for s in (1, -1): dot(E, 'f', s * .2478, .1955, .0212, 'mint', z > .06)
    low = [(-.072, .152), (.072, .152), (.078, .125), (.060, .108), (.03, .1), (0, .098), (-.03, .1), (-.060, .108), (-.078, .125)]; lo2 = [(-.058, .112), (.058, .112), (.062, .078), (.048, .058), (.024, .049), (0, .047), (-.024, .049), (-.048, .058), (-.062, .078)]
    for q in (lo2, low): E.paint(E.lasso('b', q) & b & (y < .149) & (z < 0), 'edge'); E.paint(E.lasso('b', inset(q, .84)) & b & (z < 0) & (y < .149), 'blue')
    for q in (low[2], lo2[2]): [dot(E, 'b', s * (q[0] - .017), q[1] + .004, .0045, 'metal') for s in (1, -1)]
    o = shield(line='#eef0f4', fill='#2344bd', rim=None); E.decal('b', 0, .205, .044, o, sel=b); E.decal('f', .143, .2555, .036, o, turn=-24, sel=b)
also('gregor', 'fix', gregor_f2); also('gregor', 'spots', gregor_s2)

# ---- willow ----
def slab(poly, z0, z1, bevel, rows=3):   # a flat box with that outline and rounded edges on the back (z0) side
    p = np.array(poly, float); n = len(p); c = p.mean(0); V, F = [], []; L = [(z1, 1.0)] + [(z0 + bevel * (1 - np.sin(a)), 1 - (1 - np.cos(a)) * bevel / np.abs(p - c).max()) for a in np.linspace(0, np.pi / 2, rows)]
    for z, k in L: V += [(*(c + (q - c) * k), z) for q in p]
    for i in range(len(L) - 1): F += [t for j in range(n) for a, b in [(i * n + j, i * n + (j + 1) % n)] for t in ((a, a + n, b), (b, a + n, b + n))]
    e = (len(L) - 1) * n; V += [(*c, z0), (*c, z1)]; F += [(e + (j + 1) % n, e + j, len(V) - 2) for j in range(n)] + [(j, (j + 1) % n, len(V) - 1) for j in range(n)]; V, F = np.array(V), np.array(F); return V, (F if vol(V, F) > 0 else F[:, ::-1])
def vol(V, F): return np.einsum('ij,ij->i', V[F[:, 0]], np.cross(V[F[:, 1]], V[F[:, 2]])).sum()
def tube(path, r, n=8):   # a bar along some points
    p = np.array(path, float); V, F = [], []
    for i in range(len(p)):
        d = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, [0, 0, 1.] if abs(d[2]) < .8 else [0, 1., 0]); a /= np.linalg.norm(a); b = np.cross(d, a); R = r[i] if np.ndim(r) else r; V += [p[i] + R * (np.cos(t) * a + np.sin(t) * b) for t in np.arange(n) * 2 * np.pi / n]
    for i in range(len(p) - 1): F += [t for j in range(n) for a, b in [(i * n + j, i * n + (j + 1) % n)] for t in ((a, b, a + n), (b, b + n, a + n))]
    e = (len(p) - 1) * n; V += [p[0], p[-1]]; F += [((j + 1) % n, j, len(V) - 2) for j in range(n)] + [(e + j, e + (j + 1) % n, len(V) - 1) for j in range(n)]; V, F = np.array(V), np.array(F); return V, (F if vol(V, F) > 0 else F[:, ::-1])
def build(V, F, part, drop, new):   # take some parts away and put others in. new: (V, F, colour number)
    k = ~np.isin(part[F[:, 0]], drop); F = F[k]; us, iv = np.unique(F, return_inverse=True); V, F, part = V[us], iv.reshape(-1, 3), part[us]; own = np.zeros(len(F), int)
    for i, (v, f, c) in enumerate(new):
        f = np.concatenate([f]); q = v[f].reshape(-1, 3); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-15
        # corners sharper than 40 degrees stay sharp
        g = np.arange(len(f) * 3); vn = np.repeat(fn, 3, 0); key = np.round(q, 6); _, w = np.unique(key, axis=0, return_inverse=True); w = w.reshape(-1); o = np.argsort(w, kind='stable'); lead = {}
        for a in o:
            for b in lead.setdefault(w[a], []):
                if vn[a] @ vn[b] > .77: g[a] = b; break
            else: lead[w[a]].append(a)
        u, inv = np.unique(g, return_inverse=True); F = np.vstack([F, inv.reshape(-1, 3) + len(V)]); V = np.vstack([V, q[u]]); part = np.r_[part, np.full(len(u), 100 + i)]; own = np.r_[own, np.full(len(f), c + 1)]
    return V, F, part, own
def willow_h(V, F, part):
    N = list(WHO['willow']['colours']); W, G, D = N.index('white'), N.index('metal'), N.index('suit'); c = .022; X, B, U = .098, .026, .212; box = [(-X + c, B), (X - c, B), (X, B + c), (X, U - c), (X - c, U), (-X + c, U), (-X, U - c), (-X, B + c)]
    new = [(*slab(box, -.122, -.012, .010, 4), W), (*tube([(-.034, .205, -.076), (-.034, .232, -.076), (-.026, .2415, -.076), (.026, .2415, -.076), (.034, .232, -.076), (.034, .205, -.076)], .0068), G)]
    for s in (1, -1): new += [(*tube([(s * .112, .10, -.050), (s * .112, .104, -.050), (s * .112, .206, -.050), (s * .112, .212, -.050)], [.0195, .0235, .0235, .0195], 14), W), (*tube([(s * .112, .208, -.050), (s * .112, .224, -.050), (s * .112, .234, -.050), (s * .112, .238, -.050)], [.0165, .0165, .0165, .0135], 14), D)]
    return build(V, F, part, [3, 4, 8], new)
def willow_f2(E):
    x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == 0; L = E.lab; P = lambda n: L == I(E, n); E.set(m0 & (y < -.243) & (y > -.36) & (P('white') | P('peach')), 'suit'); E.set(m0 & (y > -.40) & (y < -.37) & P('suit') & within(E, (y > -.40) & (y < -.368), .8), 'peach'); E.set(m0 & P('suit') & (z < .02) & (y > -.2) & (y < .06) & (ax > .05) & (E.fn[:, 2] < .4), 'white'); E.set(m0 & (P('suit') | P('metal')) & (z < -.02) & (y > -.02) & (y < .22) & (ax < .11), 'white'); E.set(m0 & P('peach') & (y > -.05) & (y < .1), 'white')
    E.set(m0 & P('suit') & (z < .03) & (y > .03) & (y < .21) & (ax < .11), 'white'); E.set(m0 & P('peach') & (y > .04) & (y < .30) & (ax < .11), 'white'); E.set(m0 & (y > -.399) & (y < -.371) & P('suit') & (ax < .12), 'peach')
    E.set(m0 & (ax > .088) & (ax < .172) & (y > .10) & (y < .235) & (P('suit') | P('peach')), 'white'); rr = np.hypot(x, z); E.set(m0 & (y > .2) & (y < .285) & (z < .0) & (rr > .047) & (P('suit') | P('peach') | (P('hair') & (y < .245))) & ((E.fn[:, 0] * x + E.fn[:, 2] * z) > 0) & ((y < .262) | (z < -.03)), 'white'); E.set(m0 & (ax > .172) & (ax < .25) & (y > .10) & (y < .165) & P('white'), 'suit')
    armour(E, 'white', 'peach', .0065, ('f', .01, .12), *[(v, s * a, c, *k) for s in (1, -1) for v, a, c, *k in (('f', .125, .205), ('t', .215, .01))], ('f', -.045, -.11), ('f', .04, -.11), ('f', -.045, -.235), ('f', .055, -.235)); armour(E, 'peach', 'white', .0048, ('f', .067, .24), ('f', -.069, .24))
    E.rims.append(((E.part == 100) & (E.fn[:, 2] < -.9), .013, 'peach'))
def willow_s2(E):
    x, y, z = E.pos.T; b = E.prt == 0; E.paint((E.prt == 100) & (np.hypot(np.maximum(np.abs(x) - .083, 0), np.maximum(np.abs(y - .119) - .080, 0)) > .0085) & (z > -.116) & (z < -.100), 'peach')
    for s in (1, -1): k = E.prt == (102 if s > 0 else 104); E.paint(k, 'white'); E.paint(k & (np.abs(y - .196) < .0052), 'peach'); dot(E, 'f', s * .0672, .2045, .0068, 'metal', np.isin(E.prt, [2, 5])); frame(E, 'f', s * .0655, .1485, .026, .026, 0, 'metal', .0045)
    fa = b & (np.abs(x) > .172) & (np.abs(x) < .2585) & np.isin(E.cls, [I(E, 'white'), I(E, 'peach')]) & (y > .15); E.paint(fa, 'white'); E.paint(fa & ((np.abs(x) < .1845) | (np.abs(x) > .2485) | (y < .1668)), 'peach')
    E.paint(b & (np.abs(x) > .172) & (np.abs(x) < .2585) & (y < .1535) & (y > .1), 'suit'); sl = b & (np.abs(x) > .10) & (np.abs(x) < .172) & (y > .1) & (y < .159 + (np.abs(x) - .10) * .38) & (E.cls != I(E, 'suit')); E.paint(sl, 'white'); E.paint(b & (x > .1) & (z > .05) & (z < .0935) & (y > -.09) & (y < -.07), 'white'); kn = b & (y < -.203) & (y > -.2705) & (z > .055) & (np.abs(x) < .09) & (E.cls != I(E, 'suit')) & ~np.isin(E.pat[E.fid], [E.pat[E.at('f', s * .1, -.2)] for s in (1, -1)]); E.paint(kn, 'peach')
    for X in (-.0505, .053): h = [(X - .021, -.2095), (X + .021, -.2095), (X + .0255, -.2265), (X + .0145, -.2615), (X - .0145, -.2615), (X - .0255, -.2265)]; E.paint(E.lasso('f', h) & kn, 'white'); [dot(E, 'f', X + a, c, .0026, 'metal') for a, c in ((-.016, -.216), (.016, -.216), (-.010, -.253), (.010, -.253))]
    nr = (E.nor[:, 0] * x + E.nor[:, 2] * (z + .005)) > 0; ax = np.abs(x); su = E.cls == I(E, 'suit'); E.paint(b & su & nr & (y > .205) & (y < .275) & ((z < -.036) | (ax > .046) & (z < .03)) & (z < .03), 'white'); E.paint(b & (E.cls == I(E, 'hair')) & (ax > .029) & (y < .2695) & (y > .2) & (z < -.02), 'white'); E.paint(b & su & (x < 0) & (z < 0) & (y > .335) & (y < .43), 'hair'); E.paint(b & (x > .055) & (np.hypot(z - .027, y - .306) < .033) & (E.cls == I(E, 'hair')), 'suit')
    E.paint(b & (z < -.03) & (y < .0) & (y > -.26) & (np.abs(x) < (-y) * .075), 'suit'); E.decal('b', 0, .122, .066, shield(fill='#4a4954')); E.decal('f', .132, .206, .032, shield(), turn=-10, sel=b)
WHO['willow']['shape'] = willow_h; also('willow', 'fix', willow_f2); also('willow', 'spots', willow_s2)

# ---- freddie ---- (his shape came from Meshy's other model: one piece, rounder edges. His goggles and their strap are built here, and his plates are drawn on)
WHO['freddie'] = dict(file='freddie-mesh.glb', sees=dict(suit=['#3b373a', '#565256', '#262326'], green=['#2f4a38', '#1f3226', '#3c5a46'], lime=['#9fd41c', '#6f9a10'], skin=['#f0b48e', '#b87a58'], hair=['#a9683a', '#6e3f20', '#c98a54'], white=['#f0eeec', '#c4c2c4'], red=['#e85a50', '#a83a34'], metal=['#b0a8a8']), face=[475, 110, 106],
  colours=dict(suit='#434148', green='#33523f', lime='#a2d822', skin='#eab493', hair='#9b7145', white='#f2f0ee', red='#e4564c', metal='#b2aeb2'), only=dict(hair=head(.27), skin=head(.215), white=lambda p, _: (p[:, 1] < .28) & (p[:, 1] > .1), red=lambda p, _: (p[:, 1] < .26) & (p[:, 1] > .1) & (np.abs(p[:, 0]) < .05)))
def lathe(c, d, prof, n=16):   # something round, from (how far along d, how wide) pairs
    d = np.array(d, float); d /= np.linalg.norm(d); return tube([np.array(c) + d * t for t, _ in prof], [r for _, r in prof], n)
def band(V, y, up, lo, hi, th=.0045, n=30):   # a strap round the head, resting on the hair, from angle lo to hi (0 is straight ahead, round by +x)
    a = np.linspace(lo, hi, n); ang = np.arctan2(V[:, 0], V[:, 2]); R = np.hypot(V[:, 0], V[:, 2]); Y = y(a); r = []
    for t, h in zip(a, Y): q = (np.abs((ang - t + np.pi) % (2 * np.pi) - np.pi) < .16) & (np.abs(V[:, 1] - h) < up); r.append(np.percentile(R[q], 72))
    r = np.convolve(np.pad(r, 3, mode='edge'), np.array([1, 2, 3, 4, 3, 2, 1]) / 16, 'valid'); P, F = [], []
    for t, h, k in zip(a, Y, r): u = np.array([np.sin(t), 0, np.cos(t)]); P += [u * (k + e) + [0, h + s * up, 0] for e, s in ((-.012, -1), (th, -1), (th, 1), (-.012, 1))]
    for i in range(n - 1): F += [q for j in range(4) for A, B in [(i * 4 + j, i * 4 + (j + 1) % 4)] for q in ((A, A + 4, B), (B, A + 4, B + 4))]
    e = (n - 1) * 4; F += [(0, 1, 2), (0, 2, 3), (e, e + 2, e + 1), (e, e + 3, e + 2)]; P, F = np.array(P), np.array(F); return P, (F if vol(P, F) > 0 else F[:, ::-1])
EYES = [(-.0445, .4205, .0545), (.0425, .4205, .0545)]; TILT = (0, .36, .93)
def freddie_h(V, F, part):
    N = list(WHO['freddie']['colours']); D, M, Lm = (N.index(k) for k in ('dark', 'suit', 'lime')); new = []
    for i, c in enumerate(EYES):
        d = np.array([(-.10, .10)[i], *TILT[1:]]); new += [(*lathe(c, d, [(-.020, .021), (-.010, .0272), (.010, .0280), (.0145, .0268), (.0165, .0245), (.0165, .0218), (.012, .0205)], 18), D), (*lathe(c, d, [(.006, .0212), (.0135, .0206), (.0168, .0165), (.0188, .0100), (.0195, .0035)], 18), Lm)]
    y = lambda a: .4125 - .034 * np.clip((np.abs((a + np.pi) % (2 * np.pi) - np.pi) - .9) / 1.6, 0, 1); new += [(*tube([(-.024, .420, .058), (-.010, .424, .063), (.008, .424, .063), (.022, .420, .058)], .0075, 8), D), (*band(V, y, .0105, .82, 2 * np.pi - .82), D)]
    return build(V, F, part, [], new)
def panel(E, v, sel, body, edge, width, walls=True):   # a plate seen flat on from v: its colour in the middle, the edge colour round the outline and down the sides
    import cv2; k = 2000; a, b = (E.pos[:, 2], E.pos[:, 1]) if v in 'rl' else ((E.pos[:, 0], E.pos[:, 2]) if v in 'tu' else (E.pos[:, 0], E.pos[:, 1])); P = E.V[E.F[sel]]; c = (P[..., [2, 1]] if v in 'rl' else P[..., [0, 2]] if v in 'tu' else P[..., :2]) * k + k / 2; m = np.zeros((k, k), np.uint8); [cv2.fillPoly(m, [np.int32(np.round(t))], 255) for t in c]
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))); m = cv2.GaussianBlur(cv2.medianBlur(m, 31), (0, 0), 5); w = cv2.distanceTransform((m > 127).astype(np.uint8), cv2.DIST_L2, 5) / k; t = sel[E.fid]; deep_ = w[np.clip((b * k + k / 2).astype(int), 0, k - 1), np.clip((a * k + k / 2).astype(int), 0, k - 1)]; flat = E.nor[:, {'f': 2, 'b': 2, 'r': 0, 'l': 0, 't': 1, 'u': 1}[v]] * (1 if v in 'frt' else -1) > .25
    if walls: E.paint(t, edge); E.paint(t & (deep_ > width) & flat, body)
    else: E.paint(t & (deep_ < width) & flat, edge)
def freddie_f(E):
    x, y, z = E.fc.T; ax = np.abs(x); m0 = E.part == E.main; L = E.lab; P = lambda *n: np.isin(L, [I(E, k) for k in n]); up = m0 & (y > .295)
    gog = up & (y < .4475) & (z > .024) & (np.min([np.linalg.norm(E.fc - c, axis=1) for c in EYES], 0) < .0285) & P('lime', 'suit', 'green'); E.set(up & P('suit', 'lime', 'green', 'white', 'red', 'metal'), 'hair'); E.set(gog, 'dark'); E.set(up & (ax < .025) & (y > .402) & (y < .437) & (z > .055) & (E.fn[:, 2] > .3) & P('hair') & (y < .432) & (np.abs(x) < .02) & (z < .074) & (y > .412), 'dark')
    E.set(m0 & (y > .19) & (y < .285) & (ax > .064) & (ax < .16) & (P('green', 'lime') | E.lasso('f', [(.083, .226), (.128, .226), (.145, .25), (.13, .274), (.095, .274), (.082, .25)], E.fc)), 'green'); E.set(m0 & (y > .1) & (y < .235) & (ax < .075) & (z < -.03) & P('lime'), 'green'); E.set(m0 & (y < -.02) & (y > -.25) & P('lime'), 'green'); E.set(m0 & (ax > .078) & (ax < .148) & (y > .237) & (y < .288), 'green'); E.set(up & (y > .352) & (z > .052) & (x < -.03) & (E.fn[:, 0] < -.25) & (z < .066), 'hair'); E.set(m0 & (ax > .17) & (ax < .285) & (y > .17) & P('lime'), 'green'); E.crumbs(3e-4, where=up); g = E.lab == I(E, 'green')
    for s in (1, -1): E.rims += [(g & (x * s > .06) & (x * s < .16) & (y > .19), .0095, 'lime'), (g & (x * s > .17) & (y > .17), .0068, 'lime'), (g & (x * s > .02) & (y < -.16) & (y > -.25), .0085, 'lime'), (g & (x * s > .04) & (y < -.015) & (y > -.155), .0072, 'lime')]
def freddie_s(E):
    x, y, z = E.pos.T; b = E.prt == E.main; ax = np.abs(x); X, Y, Z = E.fc.T; AX = np.abs(X); g = E.lab == I(E, 'green'); a = shield(fill='#33523f')
    panel(E, 'b', g & (Z < -.03) & (Y > .09) & (Y < .24) & (AX < .075), 'green', 'lime', .0072)
    for q in ([(-.0795, .272), (-.0815, .2165), (-.1155, .2050), (-.154, .236)], [(.0725, .272), (.0765, .2165), (.1145, .2045), (.152, .236)]): line(E, 'f', q, .0095, 'lime', b & (E.cls == I(E, 'green')))
    c = [(-.036, .1935), (.036, .1935), (.0565, .166), (.047, .145), (.021, .1365), (-.021, .1365), (-.047, .145), (-.0565, .166), (-.036, .1935)]; line(E, 'f', c, .0068, 'lime', b & (E.cls == I(E, 'green')))
    ring(E, -.391, -.372, 'lime', b, 1); E.paint(E.lasso('f', [(-.0230, .0165), (.0222, .0165), (.0222, .0595), (-.0230, .0595)]) & b & (z > .04), 'metal')
    dk = b & (E.cls != I(E, 'skin')) & (E.cls != I(E, 'hair')); E.paint(E.lasso('f', [(-.031, .296), (-.041, .277), (-.022, .252), (-.012, .213), (.012, .213), (.021, .2535), (.035, .281), (.031, .296)]) & dk & (E.cls != I(E, 'red')), 'white'); E.paint(dk & (y > .2885) & (y < .302) & (z < .03) & (ax < .06), 'white')
    for s in (1, -1): [E.paint(E.lasso(v, [(s * .081 + p, q) for p, q in ((-.0085, .024), (.0085, .024), (.0085, .049), (-.0085, .049))]) & (np.abs(E.nor[:, 2]) > .55), 'lime') for v in 'fb']
    for v, X_, Y_, w, h, t in (('f', -.0425, .2145, .022, .019, -18), ('f', .0425, .2145, .022, .019, 18), ('f', -.043, -.0365, .023, .021, -20), ('f', -.0195, -.1175, .017, .025, 0), ('f', .0245, -.1175, .017, .025, 0)): frame(E, v, X_, Y_, w, h, t, 'metal')
    for v, X_, Y_ in (('f', -.112, .226), ('f', .1145, .2205), ('b', .1145, .222), ('b', -.1145, .222), ('f', -.043, .1835), ('f', -.0345, .1245), ('f', .0345, .1245), ('b', .024, .124), ('b', -.024, .124)): dot(E, v, X_, Y_, .0045, 'metal', b)
    for s, cx in ((1, .066), (-1, -.069)): [dot(E, 'f', cx + p, q, .0036, 'metal', b) for p, q in ((-.027, -.191), (.027, -.191), (-.025, -.216), (.025, -.216))]; [dot(E, v, s * .2425, .2085, .0040, 'metal', b) for v in 'fb']; dot(E, 'f', s * .080, -.066, .0042, 'metal', b); dot(E, 'f', s * .086, -.112, .0042, 'metal', b)
    E.decal('b', 0, .182, .052, a, sel=b); E.decal('f', .1135, .2475, .036, shield(), turn=-10, sel=b)
    for i, c in enumerate(EYES): d = np.array([(-.10, .10)[i], *TILT[1:]]); d /= np.linalg.norm(d); q = E.prt == 100 + 2 * i + 1; r = E.pos - (np.array(c) + d * .019); m = q & (np.hypot(r[:, 0] + .0065, r[:, 1] - .0045) < .0042); E.colour[m] = (235, 255, 245)
WHO['freddie']['colours']['dark'] = '#3a383f'; WHO['freddie']['sees']['dark'] = ['#00ff00']; WHO['freddie'].update(shape=freddie_h, fix=freddie_f, spots=freddie_s)

# ================= the last few, found by turning each of them round in the game =================
def tops(E, sel, bins=90):   # how high some of the corners go, all the way round the middle: for a rim along the top of a collar
    a = np.arctan2(E.pos[:, 0], E.pos[:, 2]); k = ((a / (2 * np.pi) + .5) * bins).astype(int) % bins; t = np.full(bins, -9.); np.maximum.at(t, k[sel], E.pos[sel, 1]); t = np.where(t < -8, np.nan, t); ok = np.isfinite(t); i = np.arange(bins); t = np.interp(i, i[ok], t[ok], period=bins); t = (np.roll(t, 1) + t * 2 + np.roll(t, -1)) / 4; f = (a / (2 * np.pi) + .5) * bins - .5; i = np.floor(f).astype(int); f = f - i; return t[i % bins] * (1 - f) + t[(i + 1) % bins] * f
def gregor_s3(E):   # one clean rim along the top of his collar
    x, y, z = E.pos.T; r = np.hypot(x, z); out = (E.nor[:, 0] * x + E.nor[:, 2] * z) / np.maximum(r, 1e-6); c = (E.prt == E.main) & (y > .30) & (y < .368) & (r > .066) & (np.abs(x) < .125) & np.isin(E.cls, [I(E, 'blue'), I(E, 'edge')]); w = c & (out > .1); t = tops(E, w); E.paint(c & (y > t - .0085), 'edge'); E.paint(w & (y < t - .0085) & (y > t - .03) & (y > .312 + .0 * x), 'blue'); E.calm(('blue', 'edge'), .0075, 3)
def willow_f3(E):   # the bare stretch of headband, the top of her coat collar, and the backs of the paddles
    x, y, z = E.fc.T; m0 = E.part == 0; h = E.lab == I(E, 'hair'); E.set(m0 & h & (x > .05) & (y > .350) & (y < .380) & (z > .014) & (z < .062) & (E.fn[:, 0] > .3), 'suit')
def willow_s3(E):
    x, y, z = E.pos.T; b = E.prt == 0; r = np.hypot(x, z); ax = np.abs(x); out = E.nor[:, 0] * x + E.nor[:, 2] * z > 0; bad = np.isin(E.cls, [I(E, k) for k in ('hair', 'suit', 'skin', 'peach')]); E.paint(b & bad & (z < -.012) & (y > .2) & (y < .2715) & (ax < .075) & out & (r > .0455) & ((E.cls != I(E, 'hair')) | (y < .2655)), 'white'); E.paint(b & (E.cls == I(E, 'hair')) & (r > .043) & (z < .046) & (z > -.05) & (np.abs(y - (.2565 - .427 * z)) < .0062) & (y < .2735), 'white')
    E.paint(b & bad & (z < -.03) & (y > .2) & (y < .2725) & (ax < .066) & ((E.cls != I(E, 'hair')) | (y < .2725)) & (E.nor[:, 2] < .1), 'white')
    E.paint(b & (x > .05) & (y > .350) & (y < .382) & (z > .012) & (z < .064) & (E.nor[:, 0] > .25) & (E.cls == I(E, 'hair')) & (z < .062), 'suit'); E.paint(np.isin(E.prt, (2, 5)) & (E.nor[:, 2] < -.25), 'white')
def doug_s3(E): x, y, z = E.pos.T; E.paint((E.prt == E.main) & (E.cls == I(E, 'steel')) & (np.abs(x) < .034) & (y > .2106) & (y < .225) & (z > .0), 'skin')
def freddie_s3(E): x, y, z = E.pos.T; b = E.prt == E.main; E.paint(b & (E.cls == I(E, 'skin')) & (y > .386) & ((np.abs(x) > .045) | (z < .03)), 'hair')
def jensen_f3(E):   # the inside of the hood is all lining
    x, y, z = E.fc.T; r = np.hypot(x, z); inn = (E.fn[:, 0] * x + E.fn[:, 2] * z) / np.maximum(r, 1e-6); E.set((E.part == E.main) & np.isin(E.lab, [I(E, 'violet'), I(E, 'bright'), I(E, 'deep')]) & (y > .215) & (y < .46) & (inn < -.35) & (r > .045) & (z < .04), 'suit')
also('gregor', 'spots', gregor_s3); also('willow', 'fix', willow_f3); also('willow', 'spots', willow_s3); also('doug', 'spots', doug_s3); also('freddie', 'spots', freddie_s3); also('jensen', 'fix', jensen_f3)

# single faces that went to the wrong side of a line
def beatrix_f4(E): x, y, z = E.fc.T; ax = np.abs(x); hr = E.lab == I(E, 'hair'); E.set(hr & E.lasso('f', [(-.0445, .357), (-.0405, .3735), (-.02, .3725), (-.0135, .3675), (-.006, .3665), (0, .3705), (.006, .3665), (.0135, .3675), (.02, .3725), (.034, .3735), (.0365, .356), (.0315, .349), (.0275, .349), (.0275, .33), (-.0275, .33), (-.0275, .345)], E.fc) & (E.fn[:, 2] > .3) & (E.fn[:, 1] > -.45) & (z < .096), 'skin'); E.set((ax < .052) & (y > .285) & (y < .312) & (z > .035) & hr & (E.area < 1.2e-5), 'skin'); E.set((E.lab == I(E, 'skin')) & (y > .335) & (y < .374) & (z > .045) & ((x < np.interp(y, [.336, .343, .347, .356, .365, .374], [-.029, -.0265, -.0265, -.0315, -.0325, -.030]) - .0015) | (x < -.024) & (E.fn[:, 2] < .25)), 'hair')     # where her hair starts on her forehead is a smooth line painted in face.py (CAP)
def freddie_f4(E): E.set((E.lab == I(E, 'skin')) & E.lasso('f', [(-.0205, .390), (-.0245, .3865), (-.0335, .3685), (-.0365, .3535), (-.0335, .3465), (-.0322, .3525), (-.0312, .362), (-.0268, .3725), (-.0215, .3825)], E.fc) & (E.fc[:, 2] > .055), 'hair'); E.set((E.lab == I(E, 'skin')) & (E.fc[:, 0] > -.036) & (E.fc[:, 0] < -.0215) & (E.fc[:, 1] > .345) & (E.fc[:, 1] < .39) & (E.fc[:, 2] > .05) & (E.fn[:, 0] > .5), 'hair'); E.set((E.lab == I(E, 'dark')) & (E.part < 100) & (E.fc[:, 2] > .02) & (E.fc[:, 1] < .41), 'hair')
def robin_f4(E): x, y, z = E.fc.T; ad = np.abs(x - .018); hd = (E.lab == I(E, 'suit')) & (E.part == E.part[E.at('f', .018, .42)]); E.set(hd & (y > .262) & (y < .332) & (ad > .03) & (ad < .0595) & (z > .012), 'pink'); E.set(hd & (y > .337) & (y < .3565) & (z > .0465) & (ad < .069) & (E.fn[:, 1] > np.where(y > .3525, -.1, -.95)), 'pink')
def willow_f5(E): x, y, z = E.fc.T; E.set((E.lab == I(E, 'hair')) & (np.hypot(z - .027, y - .306) < .036) & (np.abs(x) > .0545) & (np.abs(x) < .085) & (E.part == 0), 'suit')
also('beatrix', 'fix', beatrix_f4); also('freddie', 'fix', freddie_f4); also('robin', 'fix', robin_f4); also('willow', 'fix', willow_f5)

# ================= rae =================
# Her shape is the one bake.py finished (rae-mesh.glb): the same bought model, with her headband built for real and the ears cut loose
WHO['rae'] = dict(file='rae-mesh.glb', face=[500, 190, 112], sees=dict(suit=['#38343a', '#4c484e', '#242125'], plate=['#6e696c', '#5b565a', '#847f82'], red=['#c8352b', '#8f2822', '#e2493b'], hair=['#cfa268', '#a87c46', '#e8c894'], skin=['#cf8c66', '#a5603f', '#e5a680'], pink=['#db7480', '#b4505e'], metal=['#a9a3a5'], mesh=['#00ff00'], white=['#00ff00']),
    colours=dict(suit='#45434c', plate='#6b6871', red='#cf3b31', hair='#cfa062', skin='#d99570', pink='#e57f8b', metal='#b2aeb4', mesh='#a84853', white='#efeaea'))

RC = .02    # her middle isn't quite at 0
def rae_f(E):
    x, y, z = E.fc.T; dx = x - RC; ad = np.abs(dx); m0 = E.part == E.main; L = E.lab; P = lambda *n: np.isin(L, [I(E, k) for k in n]); nx, ny, nz = E.fn.T; r = np.hypot(dx, z); at = lambda *q: [E.pat[E.at(*p)] for p in q]; of = lambda *q: np.isin(E.pat, at(*q))
    # cloth first, and then what goes on top of it
    E.set(m0 & (y < .215) & P('hair', 'skin', 'pink', 'white', 'mesh'), 'suit'); E.set(m0 & (y < -.02) & P('red'), 'suit'); E.set(m0 & (y < .06) & (y > -.03), 'suit'); collar = of(('b', RC, .20)) | (r < .056) & (y < .243) & (z < .06)
    hr = m0 & (y > .225) & (ad < .13) & ~collar; E.set(hr, 'hair'); E.set(collar & (y > .15) & m0, 'suit')
    face = of(('f', .040, .286), ('f', .023, .261), ('f', .023, .247)) | hr & (ad < .036) & (y > .236) & (y < .272) & (z > .03) & (nz > .1); E.set(face & m0, 'skin'); E.set(m0 & (r < .04) & (y > .226) & (y < .262) & (z > -.02) & (ny < .8), 'skin')
    E.set(E.part == 4, 'suit'); E.set(np.isin(E.part, (5, 7)), 'pink'); E.set(np.isin(E.part, (2, 8)), 'suit'); E.set(np.isin(E.part, (3, 6)), 'suit')
    ears = np.isin(E.part, (1, 9)); E.set(ears, 'plate')
def rae_s(E):
    x, y, z = E.pos.T; b = E.prt == E.main; ad = np.abs(x - RC); nx, ny, nz = E.nor.T; back = [(.077, .130), (.043, .088), (-.012, .088), (-.044, .128), (-.044, .155), (-.022, .180), (.055, .180), (.077, .155)]; k = E.lasso('b', back) & b & (z < 0); E.paint(k, 'red'); E.paint(E.lasso('b', inset(back, .86)) & k, 'plate')
    for q, c in (((.060, .1575), .0045), ((-.027, .1575), .0045), ((.037, .1015), .0042), ((-.006, .1015), .0042)): dot(E, 'b', *q, c, 'metal', b)
WHO['rae'].update(fix=rae_f, spots=rae_s, only=dict(skin=lambda p, part: p[:, 1] > .22, hair=lambda p, part: p[:, 1] > .215))

# skin the same as round the edge of the face that goes on top (face.py), so nobody can see where it stops
for k_, c_ in dict(freddie='#f0b48b', beatrix='#a56447', doug='#ca835d', robin='#dea096', jensen='#bd8262', gregor='#eba692', willow='#e6b39a').items(): WHO[k_]['colours']['skin'] = c_
def gregor_f3(E):   # the locks that hang in front of his ears are hair: two on his right, one wide one on his left. The ear is behind them
    ids(E, 'hair', 240, 2015, 977, 521, 2731, 522, 168, 167, 1727, 860, 855, 886, 454, 729, 730, 287, 288, 2243)
also('gregor', 'fix', gregor_f3)
def robin_s4(E):   # her armour has to look like armour: a thick dark rim round each thigh plate and dark bolts, exactly where they're sculpted. Without them the pink reads as bare skin under an orange light
    from scipy.spatial import cKDTree; p = E.pos; b = E.prt == E.main; th = b & (p[:, 1] > -.195) & (p[:, 1] < -.02) & (p[:, 2] > -.07); plate = th & np.isin(E.pat[E.fid], [E.pat[E.at('l', .034, -.11)], E.pat[E.at('r', .034, -.11)]])
    bolts = [(v, z, y) for v in 'lr' for z, y in ((.034, -.0683), (.0342, -.147))] + [('f', -.0293, -.1333), ('f', .0724, -.1333), ('f', -.0147, .0504), ('f', .0564, .0504), ('f', -.0255, .1405), ('f', .0676, .1395), ('f', -.0505, .2099), ('f', .0964, .2104), ('b', -.0548, .2088), ('b', .0956, .2088)]
    pk = I(E, 'pink')
    for v, x, y in (('l', .034, -.0683), ('r', .034, -.0683), ('l', .034, -.147), ('r', .034, -.147), ('f', -.0293, -.1333), ('f', .0724, -.1333), ('f', -.0285, .139), ('f', .0655, .139), ('f', -.014, .0445), ('f', .0505, .0445), ('f', -.0465, .2035), ('f', .090, .2095), ('b', .0995, .209), ('b', -.0575, .201)): dot(E, v, x, y, .0105 if y < 0 else .0068, 'pink')
    for d_, to in ((.006, 'pink'), (.0150, 'suit')):      # fill the bites out of its edge, then bring the whole edge in
        a_ = np.where(th & (E.cls == pk))[0]; o_ = np.where(th & (E.cls != pk))[0]
        if to == 'pink': d, _ = cKDTree(p[a_[::3]]).query(p[o_], distance_upper_bound=d_, workers=4); o_ = o_[np.isfinite(d) & plate[o_]]; E.cls[o_] = pk
        else: d, _ = cKDTree(p[o_[::3]]).query(p[a_], distance_upper_bound=d_, workers=4); E.cls[a_[np.isfinite(d)]] = I(E, 'suit')
    E.calm(('pink', 'suit'), .005, 2, th)
    for v, x, y in bolts: dot(E, v, x, y, .0066 if y < 0 else .0058, 'suit')
also('robin', 'spots', robin_s4)
def freddie_f5(E):   # and one in front of his right ear
    x = E.fc[:, 0]; T = E.V[E.F]; q = np.all([E.inside((T[:, k, 2], T[:, k, 1]), [(.0177, .3545), (.0054, .3545), (.0014, .3439), (.0061, .3370), (.0100, .3314), (.0148, .3275), (.0185, .3272), (.0172, .33778), (.0172, .3471), (.0179, .3511)]) for k in range(3)], 0); E.set(q & (x > .03) & (E.lab == I(E, 'skin')), 'hair'); ids(E, 'hair', 925, 982, 1021)
also('freddie', 'fix', freddie_f5)
def doug_s4(E):   # his hair is shaved short and dark round the back, from behind his ears down to the collar
    x, y, z = E.pos.T; m = (E.cls == I(E, 'skin')) & (z < .0075) & (y > .24); low = np.interp(z, [-.06, -.03, .0075], [.286, .291, .3055]); t = np.clip((y - low) / .006, 0, 1) * np.clip((.0075 - z) / .003, 0, 1); t = (t * t * (3 - 2 * t))[:, None]; c = np.array([66, 62, 74.]) * t + np.array([0x5b, 0x83, 0xca]) * (1 - t); E.colour[m] = c[m]
also('doug', 'spots', doug_s4)
def robin_f5(E):   # hair is hair right up to the headset: the tops of the locks behind it, the bits under the lower cups and beside the stalks were going grey
    x, y, z = E.fc.T; ids(E, 'pink', 431, 494, 646, 1020, 1021, 1071, 1076, 1276, 1399, 1618, 1821, 1822, 174, 175, 176, 415, 951, 952, 1028, 1029, 1089, 1090, 1417, 1452, 1528, 1529, 1675, 1761, 950, 1798, 1860, 1861, 1402)
    E.set((E.part == E.part[E.at('f', .018, .42)]) & (E.lab == I(E, 'suit')) & (np.abs(x - .018) > .045) & (y > .262) & (y < .325) & (np.hypot(z - .0227, y - .3064) > .0282) & (np.hypot(z - .012, y - .350) > .0345), 'pink')
also('robin', 'fix', robin_f5)
