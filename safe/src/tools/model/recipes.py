# What each person is made of, for paint.py.
# colours: name -> how it looks in full light. face: where the face is in <who>-front.png (left, top, how wide). only: where a material may be at all. pieces(E), spots(E): corrections by hand
import numpy as np
head = lambda y: lambda p, part: p[:, 1] > y
WHO = {
  'beatrix': dict(sees=dict(suit=['#3f3b40', '#59565c', '#2a272b'], hair=['#2c2628', '#1c181a'], skin=['#c0745a', '#8a4c38', '#d98f74'], yellow=['#f2dc1c', '#a8920c'], metal=['#b4b1b6']), face=[475, 150, 122], colours=dict(suit='#46454f', hair='#33303a', skin='#b8714f', yellow='#f4d81e', white='#f4f2f0', metal='#b4b2ba'), only=dict(hair=head(.25), skin=head(.232), white=lambda p, _: p[:, 1] < .22)),
  'doug': dict(sees=dict(suit=['#3c363a', '#2a262a'], steel=['#86868c', '#65646a', '#a5a5ab', '#58575d'], hair=['#b4b4ba', '#d0d0d4'], skin=['#d88e66', '#a05c3c'], orange=['#e87410', '#b04c08'], dark=['#1c1a1e']), face=[455, 150, 96], colours=dict(suit='#45434c', steel='#8c8e98', hair='#b4b7c2', skin='#d08c64', orange='#ee7a16', white='#f4f0ec', dark='#23222a'), only=dict(hair=head(.31), skin=head(.2), white=lambda p, _: p[:, 1] < .28, dark=head(.3))),
  'robin': dict(sees=dict(suit=['#3f3c42', '#5a575e', '#29272b'], pink=['#ec86ac', '#b85a80', '#f6b0cc'], skin=['#f6cdbd', '#d89a86'], metal=['#9a9096']), face=[502, 165, 108], colours=dict(suit='#484754', pink='#f08fb4', skin='#f6cdba', metal='#8d8a98', white='#f4f0f2'), only=dict(skin=head(.24), white=lambda p, _: p[:, 1] < .24)),
  'jensen': dict(sees=dict(suit=['#38353a', '#504d53', '#242226'], violet=['#62349a', '#3e1f66', '#7a48b4'], bright=['#8440d8'], deep=['#3c2c58'], skin=['#dd9a70', '#9a6040']), face=[484, 135, 122], colours=dict(suit='#424049', violet='#6a3aa4', bright='#8f4be4', deep='#48356a', skin='#cf8a5e', white='#f0ecf0', metal='#aaa8b2'), only=dict(skin=head(.24), white=lambda p, _: (p[:, 1] < .24) | (p[:, 1] < .31))),
  'gregor': dict(sees=dict(suit=['#3f3b42', '#57535a', '#29272c'], blue=['#1f3fb4', '#12267a', '#2c54d0'], edge=['#4a90ee', '#3470c4'], purple=['#8a45c0', '#5a2888'], mint=['#9ce0b4'], skin=['#f0b89c', '#b87c60']), face=[466, 92, 100], colours=dict(suit='#474650', blue='#2344bd', edge='#4f97f0', purple='#8f49c8', mint='#9ce2b6', skin='#efb594', metal='#a8a6b0', white='#eff0f4'), only=dict(skin=head(.3), purple=lambda p, _: (p[:, 1] > .2), mint=lambda p, _: p[:, 1] < .36)),
  'willow': dict(sees=dict(suit=['#5c5a60', '#38363c', '#77757b'], white=['#ecebec', '#c4c3c6'], peach=['#f0b094', '#d08e72'], hair=['#5c3224', '#3a1e14', '#7a4a36'], skin=['#f6c8b0', '#d8a48a'], metal=['#8e8c92']), face=[470, 150, 124], colours=dict(suit='#5a5a66', white='#eeeef0', peach='#f2b398', hair='#63392a', skin='#f4c4a6', yellow='#eeb030', metal='#92929c', red='#e8626a'), only=dict(hair=head(.24), skin=head(.23), yellow=head(.37), red=head(.37))),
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
def jensen_s(E): pass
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
def ids(E, name, *k): E.set(np.isin(E.pat, k), name)
def studs(E, name='metal', size=.022):   # rivets are little separate pieces
    for p in range(E.part.max() + 1):
        q = E.part == p
        if q.any() and p != E.main and np.ptp(E.V[E.F[q]].reshape(-1, 3), 0).max() < size: E.set(q, name)

def beatrix_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 43, 7, 61); E.bucket('f', .022, .2475, 'skin', box=(-.04, .04, .22, .265, -.04, .07), deg=40); E.bucket('b', 0, .25, 'skin', box=(-.04, .04, .22, .262, -.04, .07), deg=35)
    k = (np.hypot(x, z - .012) > .0375) & (y < .25) & (y > .2) & (E.lab == I(E, 'skin')); E.set(k, 'suit'); E.set((np.abs(x) < .05) & (y > .24) & (y < .30) & (z > .05) & np.isin(E.lab, [I(E, 'yellow'), I(E, 'suit')]) & (y > .27), 'skin')
WHO['beatrix']['fix'] = beatrix_f

def robin_f(E):
    x, y, z = E.fc.T; dx = x - .018; ids(E, 'skin', 18, 149, 119, 349, 156, 622, 1649, 350, 836, 224, 1041, 1638, 19, 20, 1521, 459, 409, 161, 1160)
    E.set((np.abs(dx) < .036) & (y > .24) & (y < .272) & (z > -.01) & (np.hypot(dx, z - .01) < .047) & (E.fn[:, 1] < .2) & (E.lab != I(E, 'suit')), 'skin')
WHO['robin']['fix'] = robin_f

def doug_f(E):
    x, y, z = E.fc.T; ax = np.abs(x); ids(E, 'skin', 28); ids(E, 'hair', 133, 698, 697, 2233, 263, 1355, 208, 793, 46, 2551, 166, 165, 167, 1757, 1974)
    E.set((ax < .05) & (y > .255) & (y < .318) & (z > -.01) & np.isin(E.lab, [I(E, 'hair'), I(E, 'steel'), I(E, 'suit')]) & ~np.isin(E.pat, [166, 165, 167, 793, 46]), 'skin'); E.set((y > .27) & (y < .312) & (ax > .035) & (ax < .056) & (z > -.02) & (z < .06) & ~np.isin(E.pat, [166, 165, 167, 793, 46]) & (E.lab == I(E, 'steel')), 'skin')
WHO['doug']['fix'] = doug_f

def jensen_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 118, 48, 192, 430, 480, 577, 909, 168, 290); ids(E, 'suit', 69)
    E.set((y > .30) & (y < .345) & (np.abs(x) < .1) & (E.lab == I(E, 'skin')) & (np.abs(x) > .078), 'hair')
WHO['jensen']['fix'] = jensen_f

def gregor_f(E):
    x, y, z = E.fc.T; ids(E, 'skin', 5, 271, 515, 241, 417, 416); ids(E, 'hair', 1231, 1232, 295, 293, 294, 44, 2491, 1244, 1245, 1060, 2133, 726, 1895, 728, 1322, 2151, 995, 1015, 629)
    for sx in (1, -1): E.bucket('t', .087 * sx, .0, 'mint', deg=30, box=(None, None, .29, .37, None, None))
    studs(E); E.set((y > .333) & (y < .385) & (np.abs(x) < .05) & (z > .0) & (E.lab == I(E, 'hair')) & (np.abs(x) > .02) & (y < .345), 'skin')
WHO['gregor']['fix'] = gregor_f

def willow_f(E):
    x, y, z = E.fc.T; ax = np.abs(x); ids(E, 'skin', 41); E.set((x > .055) & (x < .09) & (y > .334) & (y < .366) & (z > -.012) & (z < .062) & (E.part == 0) & (E.fn[:, 0] > -2), 'suit')
    E.set((E.part == 0) & (y > .2) & (y < .285) & (ax < .062) & (z < .0) & (z > -.06) & np.isin(E.lab, [I(E, 'peach'), I(E, 'hair')]) & (np.hypot(x, z - .01) > .040) & (E.fn[:, 1] > -2) & ((y < .262) | (z < -.028)), 'white')
WHO['willow']['fix'] = willow_f
