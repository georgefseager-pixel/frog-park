# step 6 for everybody but Rae (hers is pack.py): python3 joint.py doug shark ../../models 1280
# decides what moves with which bone, curls the fingers round a grip, and writes the two files the game loads.
# Where the joints are is measured off the shape (distances in the shape's own units: it's .95 tall, 0 is about the belt, x is to their left, z is forwards).
# Unlike pack.py this goes by what each face is made of (paint.py knows), so hair moves with the head and a collar doesn't.
# Bones the block figures don't use: padL/padR turn half as far as the arm (shoulder armour), kneeL/kneeR half as far as the shin
import sys, os, json, struct, numpy as np, cv2; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix, diags; from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'
BONES = 'hips spine head armL foreL armR foreR legL shinL legR shinR gun wingL wingR earL earR heldL heldR footL footR handL handR padL padR kneeL kneeR'.split(); ix = {n: i for i, n in enumerate(BONES)}
# fingers: the two places they bend. thumb: left alone (nearer the front than z, not as far out as x, lower than y). longer: arms stretched this much past x `start`, so they reach both ends of a rifle
WHO = {
    'freddie': dict(scale=1.8, shoulder=(.092, .188), elbow=(.172, .186), wrist=(.273, .185), palm=(.311, .186), fingers=(.325, .352), thumb=(-.012, .338, .19), hip=(.052, -.03), knee=(.068, -.21), ankle=(.08, -.39), neck=.29, longer=1.1),
    'beatrix': dict(scale=1.78, shoulder=(.075, .172), elbow=(.172, .17), wrist=(.267, .172), palm=(.297, .172), fingers=(.31, .333), thumb=(.021, .326, .19), hip=(.048, -.03), knee=(.066, -.22), ankle=(.088, -.395), neck=.24, longer=1.1),
    'doug': dict(scale=1.96, shoulder=(.113, .183), elbow=(.195, .182), wrist=(.285, .182), palm=(.318, .182), fingers=(.328, .36), thumb=(.01, .34, .18), hip=(.06, -.03), knee=(.082, -.225), ankle=(.105, -.385), neck=.255, longer=1.1, start=.15),
    'robin': dict(scale=1.8, mid=.018, right=(.09, .871), shoulder=(.075, .168), elbow=(.163, .167), wrist=(.254, .167), palm=(.277, .167), fingers=(.292, .313), thumb=(.015, .296, .164), hip=(.05, -.03), knee=(.0645, -.215), ankle=(.081, -.385), neck=.245, longer=1.16),
    'jensen': dict(scale=1.8, shoulder=(.084, .19), elbow=(.172, .19), wrist=(.285, .186), palm=(.312, .184), fingers=(.318, .34), thumb=(.004, .33, .177), hip=(.052, -.03), knee=(.075, -.2), ankle=(.092, -.375), neck=.25, longer=1.08),
    'gregor': dict(scale=1.93, shoulder=(.118, .215), elbow=(.213, .187), wrist=(.282, .182), palm=(.312, .18), fingers=(.325, .345), thumb=(.055, .32, .178), hip=(.065, -.03), knee=(.095, -.22), ankle=(.1, -.38), neck=.32, longer=1.12, start=.15),
    'willow': dict(scale=1.88, shoulder=(.085, .163), elbow=(.165, .158), wrist=(.258, .155), palm=(.287, .15), fingers=(.3, .325), thumb=(.046, .309, .17), hip=(.045, -.03), knee=(.05, -.235), ankle=(.07, -.39), neck=.237, longer=1.13),
}
import joints_off; WHO.update({k + '-off': v for k, v in joints_off.WHO.items()})      # everybody off duty
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))

# what moves with what, person by person. m: material test for corners. Returns: head (0..1), pads, knees, and pieces that go somewhere of their own {bone: corners}
def freddie(x, ax, y, z, m, P): return sm(.278, .302, y), m('green', 'lime') & (y > .2) & (ax > .066) & (ax < .165), m('green', 'lime') & (y < -.165) & (y > -.255), {'head': m('hair') | np.isin(P, range(100, 106))}
def beatrix(x, ax, y, z, m, P): return np.where(m('hair') & (y > .2) | m('skin') & (y > .235), 1, sm(.228, .252, y)), (y > .189) & (y < .235) & (ax > .064) & (ax < .131), (y < -.19) & (y > -.262) & (z > .032), {}
def doug(x, ax, y, z, m, P): return np.where(m('steel', 'orange', 'suit') & (y < .33) & ~m('hair', 'skin'), 0, sm(.232, .272, y)), np.isin(P, (2, 4)), m('steel') & (y < -.18) & (y > -.275) & (z > .03), {'hips': np.isin(P, (1, 6, 7, 10)), 'head': m('hair') | (m('steel', 'dark') & (y > .345))}
def robin(x, ax, y, z, m, P):
    up = (P == 1) & (y > .372) & (((ax > .066) & (y > .425)) | (ax > .088)); return sm(.236, .256, y), np.isin(P, (3, 5)), (y < -.178) & (y > -.258) & (z > .03), {'head': np.isin(P, (1, 6, 7)), 'hips': np.isin(P, (2, 4)), 'earL': up & (x > 0), 'earR': up & (x < 0)}
def jensen(x, ax, y, z, m, P): return sm(.232, .285, y), m('deep', 'bright') & (y > .2) & (y < .262) & (ax > .064) & (ax < .136) & (z > -.06), m('deep', 'bright') & (y < -.158) & (y > -.238) & (z > .03) & (ax < .115), {'hips': np.isin(P, (1, 2, 4, 5)), 'head': np.isin(P, (3, 6, 7, 8)) | (m('hair') & (y > .25))}
def gregor(x, ax, y, z, m, P): return np.where(m('hair', 'skin', 'dye') & (y > .3) & (ax < .11) & ~m('blue', 'edge', 'suit'), 1, 0), m('blue', 'edge') & (y > .2) & (ax > .1) & (ax < .168) & (y < .315), ax > 9, {'hips': np.isin(P, (4, 18))}
def willow(x, ax, y, z, m, P): return np.where(m('hair') & (y > .22), 1, sm(.226, .25, y)), m('white', 'peach') & (y > .168) & (y < .235) & (ax > .082) & (ax < .152) & (z > -.055) & (P < 100) & ~np.isin(P, (2, 5)), m('white', 'peach') & (y < -.2) & (y > -.272) & (z > .035) & (ax < .1), {'head': np.isin(P, (1, 7)), 'earL': P == 2, 'earR': P == 5, 'spine': np.isin(P, (6, 9, *range(100, 106)))}

# locks of hair that came out hanging over an eye go back where they are in the picture. h: the corners that are hair
def lock_freddie(V, h):
    x, y, z = V.T.copy(); f = sm(.044, .052, z); w = h * f * sm(-.026, -.029, x) * sm(-.054, -.046, x); V[:, 1] += w * np.clip(.378 - y, 0, 1) * .4
    w = h * f * sm(-.0245, -.0215, x) * sm(.002, -.002, x); V[:, 0] += w * np.clip((.392 - y) / .05, 0, 1) * .010; return h & (y < .392) & (z > .044) & (x < -.002) & (x > -.05)
def lock_beatrix(V, h):   # George: too much forehead. The front of her hair comes down over it, and the curls bunch up a little so they don't cover her eyes
    x, y, z = V.T.copy(); d = .0135 * sm(.0, .05, z) * sm(.432, .382, y) * (y > .2); V[:, 1] -= d * np.where(h, .3 + .7 * sm(.305, .355, y), sm(.328, .362, y)); return h & False
def plates(V, F, G, use, deg=14):   # armour made of separate plates: a plate stops where the surface folds inwards. Returns which plate each face is on (-1: none)
    c = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; at = {}; I, J = [], []
    for f in np.where(use)[0]:
        for a, b in ((0, 1), (1, 2), (2, 0)): at.setdefault((min(G[f, a], G[f, b]), max(G[f, a], G[f, b])), []).append(f)
    for fs in at.values():
        if len(fs) == 2:
            a, b = fs
            if not (n[a] @ (c[b] - c[a]) > 0 and n[a] @ n[b] < np.cos(np.radians(deg))): I.append(a); J.append(b)
    l = connected_components(coo_matrix((np.ones(len(I)), (I, J)), (len(F),) * 2), False)[1]; l[~use] = -1; return l
def arms_gregor(lo, hi, side):   # his arms are plates from the neck down. What each one is fixed to, from how far out and how high it reaches
    if hi[1] < .12 or lo[0] < .06: return None
    if lo[0] > .2: return 'fore' + side
    if hi[1] < .23 and lo[0] > .15: return f'arm{side}+fore{side}'     # the elbow guard
    if hi[1] < .25: return 'arm' + side
    return 'pad' + side if lo[1] > .22 and hi[0] - lo[0] > .08 else f'pad{side}+arm{side}'
PLATED = {'gregor': (('blue', 'edge', 'metal', 'steel'), arms_gregor)}
THIN = {'willow': (1,)}     # pieces with a finer outline than the rest (glasses)
LOCKS = {'freddie': lock_freddie, 'beatrix': lock_beatrix}

def bare(who, V, F, neck):   # the skin of the whole head carries on in the face's own colours, from the edge of the picture outwards, and turns into the plain colour down the neck. So there's no line round the face
    import face; from lib3 import raster; d, _, _, l, t, r = face.skins(who); T = t.shape[0]; c_ = V[F].mean(1); l = l & (c_[:, 1] > .15) & (np.abs(c_[:, 0]) < .12); D, I, B = raster(d['uv'] * T, np.zeros(len(V)), F[l], T, T); m = I >= 0; p = (V[F[l][I[m]]] * B[m][..., None]).sum(1); u, _ = face.front(p, json.load(open(S + who + '-cam.json'))['front']); x, y, w = face.OUT[who]; H = cv2.imread(S + who + '-front.png', -1).shape[0]; u = np.clip((u * H - [x, y]) / w, .04, .96) * 256
    sk = np.load(S + who + '-skin.npz')['skin']; n = len(u); h = -(-n // 4096); q = np.zeros((h * 4096, 2), np.float32); q[:n] = u; q = q.reshape(h, 4096, 2); c = cv2.remap(sk, q[..., 0] - .5, q[..., 1] - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).reshape(-1, 3)[:n]; old = t[m]; rr = r[m]; edge = np.abs(old / np.maximum(old.sum(1, keepdims=True), 1) - old.mean(0) / old.mean(0).sum()).sum(1) > .13     # the last dots before the hair are the hair's colour: leave those
    k = np.where(edge, 0, 1)[:, None]; t[m] = old * (1 - k) + c * face.gloom(np.clip(rr, .4, 1))[:, None] * k; full = np.zeros((T, T), np.uint8); full[m] = 1; d_, i_ = cv2.distanceTransformWithLabels(1 - full, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); D2, I2, _ = raster(d['uv'] * T, np.zeros(len(V)), F, T, T); cov = (I2 >= 0).astype(np.uint8); g = (I2 < 0) & (d_ < 9) & (d_ <= cv2.distanceTransform(1 - (cov & (1 - full)), cv2.DIST_L2, 5)); lut = np.zeros((i_.max() + 1, 3), np.float32); lut[i_[m]] = t[m]; t[g] = lut[i_[g]]; return np.clip(t, 0, 255).astype(np.uint8)

def coat(who, V, G, y1):   # which corners are the skirts of a coat: below the belt, and not joined to the legs
    n = G.max() + 1; Y = np.zeros(n); Y[g] = V[:, 1]; f = G[(Y[G] < y1).all(1)]; c = connected_components(coo_matrix((np.ones(2 * len(f)), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), False)[1]
    lo = np.full(n, 9.); np.minimum.at(lo, c, Y); k = c[g]; lowest = lo[k]; return (V[:, 1] < y1) & (lowest > -.3) & (lowest < -.12)

if __name__ == '__main__':
    who, kind, out = sys.argv[1:4]; T = int(sys.argv[4]) if len(sys.argv) > 4 else 1280; J = WHO[who]; d = np.load(S + who + '-baked.npz'); V0 = d['V'].astype(float); V = V0.copy(); N = d['N'].astype(float); F, uv, part, lab = d['F'], d['uv'], d['part'], d['lab']; names = [str(n) for n in d['names']]
    c = np.cross(V0[F[:, 1]] - V0[F[:, 0]], V0[F[:, 2]] - V0[F[:, 0]]); q = np.einsum('ik,ijk->ij', c, np.nan_to_num(N[F])).max(1) < 0; F = F.copy(); F[q] = F[q][:, ::-1]; print('turned the right way out', q.sum())   # a few triangles arrive inside out, and show as black holes
    lock = np.zeros(len(V), bool)
    if who in LOCKS: hair = np.zeros(len(V), bool); hair[F[lab == names.index('hair')].reshape(-1)] = True; lock = LOCKS[who](V, hair)
    V[:, 0] -= J.get('mid', 0); a0, rs = J.get('right', (.09, 1)); q = V[:, 0] < -a0; q &= (V[:, 1] > .1) & (V[:, 1] < .24) & (part == np.bincount(part).argmax()); V[q, 0] = -a0 + (V[q, 0] + a0) * rs; x, y, z = V.T.copy(); ax = np.abs(x); sg = np.where(x < 0, -1., 1.); main = part == np.bincount(part).argmax()
    _, g = np.unique(np.round(V0, 5), axis=0, return_inverse=True); g = g.reshape(-1); G = g[F]; touch = np.zeros((g.max() + 1, len(names)), bool)   # corners of the unfolded shape that are really the same corner
    for k in range(3): touch[G[:, k], lab] = True
    m = lambda *w: touch[:, [names.index(n) for n in w if n in names]].any(1)[g]
    off = who[:-4] if who.endswith('-off') else None; hd, pad, knee, own = (getattr(joints_off, off) if off else globals()[who])(x, ax, y, z, m, part)
    sh, el, wr, pa, hp, kn, an = [np.array(J[k] + (0.,)) for k in ('shoulder', 'elbow', 'wrist', 'palm', 'hip', 'knee', 'ankle')]; nk = np.array([0, J['neck'], J.get('neckz', -.015)])
    skirt = np.zeros(len(V), bool)
    if off in joints_off.SKIRT: skirt = coat(who, V, G, joints_off.SKIRT[off][0]) & main
    if off in joints_off.OUTER: skirt = joints_off.OUTER[off](x, y, z) & main
    if who == 'jensen': skirt = coat(who, V, G, .03) & main
    if who == 'willow': skirt = (coat(who, V, G, -.05) & main) | (main & (y >= -.05) & (y < .01) & ((x / .096) ** 2 + (z / np.where(z > 0, .062, .074)) ** 2 > 1))
    for j, X, r in ((sh, sh[0] + .03, .012), (el, el[0], .012), (wr, wr[0] - .008, .01), (pa, pa[0], .01)): q = (np.abs(ax - X) < r) & (np.abs(y - j[1]) < .05) & main; j[2] = (z[q].min() + z[q].max()) / 2
    for j in (hp, kn, an): q = (np.abs(ax - j[0]) < .03) & (np.abs(y - (j[1] if j is not hp else -.06)) < .015) & main & ~skirt & ~knee; j[2] = (z[q].min() + z[q].max()) / 2
    # fingers curled round a grip: two bends. Done to the shape itself, for good
    def bend(w, px, py, ang):
        a = -ang * w * sg; c, s = np.cos(a), np.sin(a); X = V[:, 0] - px * sg; Y = V[:, 1] - py; V[:, 0] = np.where(w > 0, px * sg + c * X - s * Y, V[:, 0]); V[:, 1] = np.where(w > 0, py + s * X + c * Y, V[:, 1]); n0 = c * N[:, 0] - s * N[:, 1]; n1 = s * N[:, 0] + c * N[:, 1]; N[:, 0], N[:, 1] = n0, n1
    hand = (ax > wr[0] - .01) & (y > .08) & (y < .26); f1, f2 = J['fingers']; tz, tx_, ty = J['thumb']; thumb = hand & (z > tz) & (ax < tx_) & (y < ty); fy = float(np.median(y[hand & (ax > f1)])); print('finger height', round(fy, 3), 'thumb', thumb.sum(), 'fingers', (hand & ~thumb & (ax > f1)).sum())
    w = np.where(hand & ~thumb, 1, 0); bend(w * sm(f2 - .008, f2 + .008, ax), f2, fy - .004, 1.45); bend(w * sm(f1 - .01, f1 + .01, ax), f1, fy - .006, 1.2)
    W = np.zeros((len(V), len(BONES))); high = max(sh[1] - .035, .1); arm = sm(sh[0] - .026, sh[0] + .03, ax) * sm(sh[1] - .085, sh[1] - .035, y); arm = np.where(ax > sh[0] + .085, 1, arm) * (y > .08); arm = np.where((y > sh[1] + .075) & (ax < sh[0] + .06), 0, arm) * (1 - hd)
    fore = sm(el[0] - .024, el[0] + .024, ax) * arm; hnd = sm(wr[0] - .008, wr[0] + .01, ax) * fore; leg = sm(hp[1] + .035, hp[1] - .055, y) * sm(-.004, .024, ax + np.clip(-(y + .05), 0, 1) * .3); shin = sm(kn[1] + .026, kn[1] - .026, y); foot = sm(an[1] + .02, an[1] - .012, y); spine = sm(0., .06, y)
    for side, q in (('L', sg > 0), ('R', sg < 0)):
        r = (1 - arm)[q]
        for b, v in (('hand', hnd), ('fore', fore - hnd), ('arm', arm - fore)): W[q, ix[b + side]] = v[q]
        for b, v in (('foot', leg * shin * foot), ('shin', leg * shin * (1 - foot)), ('leg', leg * (1 - shin))): W[q, ix[b + side]] = v[q] * r
        r = r * (1 - leg[q])
        for b, v in (('head', hd), ('spine', (1 - hd) * spine), ('hips', (1 - hd) * (1 - spine))): W[q, ix[b]] = v[q] * r
    # the skirts of a coat: the front goes with the leg under it, the back hangs from the belt (wingL and wingR, which stream out when they run), and it all starts at the belt
    if skirt.any():
        top = joints_off.SKIRT[off][1] if off else {'jensen': .02, 'willow': .005}[who]; go = sm(top, top - .085, y); fr = sm(-.045, .035, z); lw = go * (.32 + .63 * fr); share = sm(-.05, .05, x); W[skirt] = 0
        for b, v in (('hips', 1 - go), ('legL', lw * share), ('legR', lw * (1 - share)), ('wingL', (go - lw) * share), ('wingR', (go - lw) * (1 - share))): W[skirt, ix[b]] = v[skirt]
    if who in PLATED:
        mats, rule = PLATED[who]; l = plates(V0, F, G, np.isin(lab, [names.index(n) for n in mats if n in names]) & main[F[:, 0]]); ids, cnt = np.unique(l[l >= 0], return_counts=True)
        for i in ids[np.argsort(cnt)]:
            if (l == i).sum() < 8: continue
            q = np.unique(F[l == i]); side = 'L' if x[q].mean() > 0 else 'R'; b = rule(np.array([ax[q].min(), y[q].min(), z[q].min()]), np.array([ax[q].max(), y[q].max(), z[q].max()]), side)
            if b: own.setdefault(b, np.zeros(len(V), bool)); t = np.isin(g, g[q]); [o_.__iand__(~t) for o_ in own.values()]; own[b] |= t; pad = pad & ~t; print('plate', b, len(q))
    grow = lambda q: np.isin(g, G[np.isin(G, g[q]).any(1)]) & main; knee = grow(knee) if knee.any() else knee   # a knee pad and the triangles round it, so the ones that stretch are plain cloth
    stiff = np.zeros(len(V), bool)
    for b, q in ((('padL', pad & (sg > 0)), ('padR', pad & (sg < 0)), ('kneeL', knee & (sg > 0)), ('kneeR', knee & (sg < 0))) + tuple(own.items())):
        W[q] = 0; stiff |= q
        for k in b.split('+'): W[q, ix[k]] = 1 / len(b.split('+'))
    # soften the joins, but never the armour itself. Corners that are really one corner have to agree
    n = g.max() + 1; E_ = np.r_[G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]; A = coo_matrix((np.ones(len(E_)), (E_[:, 0], E_[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float); deg = np.asarray(A.sum(1)).ravel(); cnt = np.bincount(g, minlength=n)[:, None]; w = np.zeros((n, len(BONES))); np.add.at(w, g, W); w /= cnt; hard = np.zeros(n, bool); hard[g[stiff]] = True
    for _ in range(3): s = diags(1 / np.maximum(deg, 1)) @ A @ w; w = np.where(hard[:, None], w, w * .5 + s * .5)
    W = w[g]
    # rivets and other loose bits go with whatever they're sitting on
    tree = cKDTree(V0[main]); wm = W[main]; loose = [p for p in np.unique(part) if not main[part == p].any() and not stiff[part == p].any()]
    for p in loose: q = np.where(part == p)[0]; r = tree.query(V0[q])[1]; W[q] = wm[r].mean(0)
    s0 = J.get('start', .1); k = J.get('longer', 1) if 'reach' not in J else np.clip(1 + (J['reach'] / J['scale'] - (wr[0] - sh[0])) / (wr[0] - s0), 1, 1.2); print('arms longer by', round(float(k), 3)); reach = np.clip(ax, s0, wr[0]) - s0; armish = main & (y > sh[1] - .09) & (y < .3) & (hd < .5) & ~skirt; armish |= np.isin(part, loose) & (y > sh[1] - .06) & (y < .3) & (ax > .1); far = np.where(armish, reach * (k - 1), 0)
    for p in loose: q = part == p; far[q] = far[q].mean()
    if who == 'doug': q = np.isin(part, (2, 4)); far[q] = 0
    V[:, 0] += sg * far
    for j in (el, wr, pa): j[0] += (np.clip(j[0], s0, J['wrist'][0]) - s0) * (k - 1)
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    K = J['scale']; foot0 = V[:, 1].min(); at = lambda j: [round(float(v), 4) for v in ((j - np.array([0, foot0, 0])) * K)]; P = (V - [0, foot0, 0]) * K; lo, hi = P.min(0), P.max(0); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; N[~np.isfinite(N).all(1)] = (0, 1, 0)
    ear = []   # where an aerial is fixed on, or what a paddle hangs from
    for b in ('earL', 'earR'):
        if b in own: e = V[own[b]]; ear.append(at(e[e[:, 1] < e[:, 1].min() + .012].mean(0) if who != 'willow' else e[e[:, 1] > e[:, 1].max() - .02].mean(0)))
    q = main & (ax < .05) & (np.abs(y - sh[1]) < .02); back = float(z[q].min()); q = main & (ax < .05) & (np.abs(y) < .03) & ~skirt
    head = dict(kind=kind, n=len(V), tris=len(F), lo=lo.round(5).tolist(), size=(hi - lo).round(5).tolist(), joints=dict(shoulder=at(sh), elbow=at(el), wrist=at(wr), palm=at(pa), hip=at(hp), knee=at(kn), ankle=at(an), neck=at(nk), ear=ear), back=round(back * K, 4), belt=round((.02 - foot0) * K, 4), top=round(float(hi[1]), 3))
    js = json.dumps(head, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); padb = lambda b: b + b'\0' * (-len(b) % 4); q16 = np.round((P - lo) / (hi - lo) * 65535).astype('<u2')
    # the front of the face, for drawing eyes and a mouth on (view/faces.js). fx, fy, fw: a square on their front picture
    C = json.load(open(S + who + '-cam.json'))['front']; H = cv2.imread(S + who + '-front.png', -1).shape[0]; fx, fy_, fw = json.load(open(S + 'faces.json'))[who]
    def front(p, q): ya, pi, ro, k, s, tx, ty, sq = q; c, e = np.cos(ya), np.sin(ya); X = c * p[:, 0] + e * p[:, 2]; Z = -e * p[:, 0] + c * p[:, 2]; Y = p[:, 1]; c, e = np.cos(pi), np.sin(pi); Y, Z = c * Y - e * Z, e * Y + c * Z; w = 1 / (1 - k * Z); X, Y = X * w, Y * w * sq; c, e = np.cos(ro), np.sin(ro); X, Y = c * X - e * Y, e * X + c * Y; return np.stack([.5 + s * X + tx, .5 - s * Y + ty], -1) * H
    fu = (front(V0, C) - [fx, fy_]) / fw; tri = fu[F]; fn = np.cross(V0[F[:, 1]] - V0[F[:, 0]], V0[F[:, 2]] - V0[F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12; cen = V0[F].mean(1); isk = lab == names.index('skin'); mid = tri.mean(1)
    if who == 'jensen': import face; isk |= face.mask(V0, F, lab, names, C, H)
    t_ = cKDTree(cen[isk & (fn[:, 2] > .1) & (V0[F][..., 2].mean(1) > .03)]); eyeish = (np.abs(tri.mean(1)[:, 0] - .5) < .44) & (np.abs(tri.mean(1)[:, 1] - .36) < .1) & (t_.query(cen)[0] < .0075) & (who == 'robin') & (lab == names.index('pink') if who == 'robin' else False); isk |= eyeish; print('holes in the eyes filled', eyeish.sum())   # Robin: scraps of her eyelids were taken for hair
    ok = isk & ((tri > -.6) & (tri < 1.6)).all((1, 2)) & (fn[:, 2] > .1) & (V0[F][..., 2].mean(1) > .02) & (V0[F][..., 1].mean(1) > nk[1])
    # how thick the outline is at each corner: none on eyelids, lips and noses (it scribbled over them), and fine on glasses
    far = np.hypot((fu[:, 0] - .5) / .35, (fu[:, 1] - .52) / .38); fc = np.zeros(len(V), bool); fc[F[isk].reshape(-1)] = True; fc &= (V0[:, 2] > .02) & (V0[:, 1] > nk[1]); ink = np.where(fc, np.clip((far - .75) / .5, 0, 1) * 1.4 - .4, 1); ink = np.where(np.isin(part, THIN.get(who, ())), .38, ink); ink = np.where(lock, .45, ink)
    if off and 'made' in d:      # where hair lies flat on the new face there's no line at all, or it comes out as dashes. Glasses and ears get a fine one
        md = np.zeros(len(V), int); md[F.reshape(-1)] = np.repeat(d['made'], 3); fv = V0[np.unique(F[d['made'] == 2])]; fn_ = N[np.unique(F[d['made'] == 2])]; dd, ii = cKDTree(fv).query(V0, k=3); up_ = ((V0[:, None] - fv[ii]) * fn_[ii]).sum(-1).mean(1); side = np.linalg.norm(V0[:, None] - fv[ii], axis=-1).min(1); flat_ = (md == 1) & (side < .014); ink = np.where(flat_, np.minimum(ink, sm(.0035, .0075, up_)), ink); ink = np.where(md == 5, .4, np.where(md == 4, np.minimum(ink, .55), ink))
    ink = np.round(ink * 127); ink[ink == 0] = 1
    if off: under = (np.abs(V0[:, 0]) > sh[0] + .4 * (el[0] - sh[0])) & (np.abs(V0[:, 0]) < el[0] - .012) & (V0[:, 1] > .08) & (V0[:, 1] < nk[1]) & (N[:, 1] < -.05); ink = np.where(under, -1, ink)      # an arm hanging down squashes the underneath of its sleeve inside out, and the line came through as a black patch (Gregor's was as big as his hand)
    nb = np.concatenate([np.round(N * 127), ink[:, None]], 1).astype('i1')
    vi, inv = np.unique(F[ok], return_inverse=True); print('face', ok.sum(), 'tris', fu[vi].min(0).round(2), fu[vi].max(0).round(2))
    open(f'{out}/{kind}.bin', 'wb').write(struct.pack('<I', len(js)) + js + padb(q16.tobytes()) + padb(np.clip(np.round(uv * 65535), 0, 65535).astype('<u2').tobytes()) + nb.tobytes() + o.astype('u1').tobytes() + w8.astype('u1').tobytes() + padb(F.astype('<u2').tobytes()) + struct.pack('<II', len(vi), int(ok.sum())) + padb(vi.astype('<u2').tobytes()) + padb(np.round(np.clip((fu[vi] + 1) / 3, 0, 1) * 65535).astype('<u2').tobytes()) + padb(inv.reshape(-1).astype('<u2').tobytes()))
    t = bare(who, V0, F, nk[1]); t = cv2.resize(t, (T, T), interpolation=cv2.INTER_AREA); cv2.imwrite(f'{out}/{kind}.webp', t, [cv2.IMWRITE_WEBP_QUALITY, 90]); np.savez_compressed(f'/tmp/w-{who}.npz', V=V, W=W, F=F) if os.environ.get('LOOK') else None
    print(who, len(V), json.dumps(head['joints']), 'top', head['top'], 'back', head['back'], 'pads', pad.sum(), 'knees', knee.sum(), 'skirt', skirt.sum(), {k: int(v.sum()) for k, v in own.items()}, 'loose', len(loose), os.path.getsize(f'{out}/{kind}.bin') // 1024, 'KB', os.path.getsize(f'{out}/{kind}.webp') // 1024, 'KB')
