# What everybody's off-duty clothes are made of, for wear.py. The people themselves (skin, hair) are the same colours as in recipes.py.
#   colours: every material, with the colour it's painted     sees: what it looks like in the picture, if that's different     face: a square on their front picture (x, y, width), the same as in faces.json
#   pieces(E): roughly what's what, by hand; the joins then jump to the nearest sculpted edge     fix(E): exactly this and no further     spots(E): single dots: patterns, stitching, badges
# Places are in the shape's own units: it's .95 tall, 0 is about the belt, x is to their left, z is forwards. Sides are f(ront) b(ack) r(+x) l(-x) t(op) u(nder)
import json, os, numpy as np, cv2; from scipy.spatial import cKDTree
OUT = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/../../../art/models/faces.json')); WHO = {}
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
def person(name, **k): WHO[name] = dict(face=OUT[name + '-off'], **k)
def wash(E, mats, tones, r=.012, gain=1., where=None):   # hair that changes colour along its length. tones: (colour in the picture, colour painted). Each spot takes a bit of each, from what the picture shows near it, and spots the pictures don't show take after the nearest that they do
    m = E.on(*mats); m = m if where is None else m & where; lab = lambda a: cv2.cvtColor(np.clip(np.asarray(a, np.float32), 0, 255).reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB)[0].astype(np.float32); L = lab(E.col[m]); T = lab(np.array([hexc(a) for a, _ in tones])); d = np.stack([(.15 * (L[:, 0] - t[0])) ** 2 + (L[:, 1] - t[1]) ** 2 + (L[:, 2] - t[2]) ** 2 for t in T], 1); w = 1 / (d + 60) ** (1.5 * gain); w /= w.sum(1, keepdims=True); rel = E.rel[m] * np.exp(-d.min(1) / 500); P = E.pos[m]; N = E.nor[m]; good = np.where(rel > .2)[0]
    good = good[::max(1, len(good) // 60000)]; tr = cKDTree(np.hstack([P[good], N[good] * r * .8])); dd, ii = tr.query(np.hstack([P, N * r * .8]), k=40, workers=3); g = np.exp(-(dd / r) ** 2) * rel[good][ii] + 1e-9 / (dd + 1e-4); mix = (w[good][ii] * g[..., None]).sum(1) / g.sum(1, keepdims=True); E.colour[m] = mix @ np.array([hexc(b) for _, b in tones]); return m, mix
def follow(E, mats, tones, r=.004, where=None, least=.25):   # a pattern with hard edges (stripes, tie-dye): each spot is one of them, the one most of the picture near it is
    m = E.on(*mats); m = m if where is None else m & where; lab = lambda a: cv2.cvtColor(np.clip(np.asarray(a, np.float32), 0, 255).reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB)[0].astype(np.float32); L = lab(E.col[m]); T = lab(np.array([hexc(a) for a, _ in tones])); k = np.stack([(.4 * (L[:, 0] - t[0])) ** 2 + (L[:, 1] - t[1]) ** 2 + (L[:, 2] - t[2]) ** 2 for t in T], 1).argmin(1); rel = E.rel[m]; P = E.pos[m]; good = np.where(rel > least)[0]; good = good[::max(1, len(good) // 200000)]
    dd, ii = cKDTree(P[good]).query(P, k=24, workers=3); g = np.exp(-(dd / r) ** 2) * rel[good][ii] + 1e-9 / (dd + 1e-5); v = np.stack([(g * (k[good][ii] == j)).sum(1) for j in range(len(tones))], 1); E.colour[m] = np.array([hexc(b) for _, b in tones])[v.argmax(1)]; return m, v.argmax(1)

def dot(E, v, x, y, r, name):   # round on the surface itself
    a = np.linspace(0, 2 * np.pi, 24, endpoint=False); m = E.lasso(v, np.stack([x + r * np.cos(a), y + r * np.sin(a)], 1))
    if m.any(): u = E.pos[m][:, [2 if v in 'rl' else 0, 2 if v in 'tu' else 1]]; c = E.pos[m][np.hypot(u[:, 0] - x, u[:, 1] - y).argmin()]; E.paint(np.linalg.norm(E.pos - c, axis=1) < r, name)
box = lambda x0, x1, y0, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

LAB = lambda a: cv2.cvtColor(np.clip(np.asarray(a, np.float32), 0, 255).reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB)[0].astype(np.float32)
def nearest(P, good, m, up=2.2): return good[cKDTree(P[good] * [1, up, 1]).query(P[m] * [1, up, 1], workers=3)[1]]      # the nearest spot the pictures do show. Up and down counts for more, so stripes carry on round the side
def kill(E): E.off = E.off if hasattr(E, 'off') else np.zeros(len(E.pos), bool); return E.off
def force(E, m, name):   # it's this, whatever the picture says. Where the picture shows something else there, its colour isn't used either
    q = np.where(m)[0]; w = WHO[E.who[:-4]]
    if not len(q): return
    L = LAB(E.col[q]); d = np.min([(.5 * (L[:, 0] - t[0])) ** 2 + (L[:, 1] - t[1]) ** 2 + (L[:, 2] - t[2]) ** 2 for t in LAB(np.array([hexc(h) for h in w['sees'].get(name, [w['colours'][name]])]))], 0); E.cls[q] = E.names.index(name); kill(E)[q] = d > 15 ** 2
def pick(E, m, mats, least=.22, r=.0014):   # the picture says what each spot is made of, out of this list and nothing else
    if not m.any(): return
    ids = [E.names.index(k) for k in mats]; w = WHO[E.who[:-4]]; kill(E)[m] = False
    if len(ids) == 1: return force(E, m, mats[0])
    q = np.where(m)[0]; L = LAB(E.col[q]); D = np.stack([np.min([(.55 * (L[:, 0] - t[0])) ** 2 + 1.5 * (L[:, 1] - t[1]) ** 2 + 1.5 * (L[:, 2] - t[2]) ** 2 for t in LAB(np.array([hexc(h) for h in w['sees'].get(k, [w['colours'][k]])]))], 0) for k in mats], 1); own = D.argmin(1); seen = E.rel[q] > least
    if not seen.any(): return
    P = E.pos[q]; g = np.where(seen)[0]; tr = cKDTree(P[g]); d, i = tr.query(P[g], k=12, workers=3); v = np.zeros((len(g), len(ids))); wt = np.exp(-(d / r) ** 2) * E.rel[q][g][i]
    for k in range(12): v[np.arange(len(g)), own[g][i[:, k]]] += wt[:, k]
    own[g] = v.argmax(1); far = np.where(~seen)[0]
    if len(far): own[far] = own[nearest(P, g, far)]
    E.cls[q] = np.array(ids)[own]
def true(E, groups, where=None, seen=(.2, .5), low=.66):   # the picture's own paint, every stitch of it, brightened to match the colours in the list. Each group is brightened by the same amount, so what's in it can run together
    E.rel = np.where(kill(E), 0, E.rel)
    for mats in groups:
        m = E.on(*mats) & ((E.made < 2) if where is None else where); good = m & (E.rel > .6)
        if good.sum() < 200: continue
        for k in mats:      # next to somebody's outline a light thing can pick up the dark behind them: that isn't its colour
            o = m & E.on(k); hx = hexc(WHO[E.who[:-4]]['colours'][k]).mean()
            if hx > 75 and (o & good).sum() > 200: v = E.col.mean(1); E.rel = np.where(o & (v < .5 * np.median(v[o & good])), 0, E.rel)
        good &= E.rel > .6
        gain = np.mean([hexc(WHO[E.who[:-4]]['colours'][k]) / np.maximum(np.median(E.col[good & E.on(k)], 0), 1) for k in mats if (good & E.on(k)).sum() > 200], 0); gain = np.clip(gain, .8, 1.7); q = np.where(m)[0]; t = np.clip((E.rel[q] - seen[0]) / (seen[1] - seen[0]), 0, 1); t = (t * t * (3 - 2 * t))[:, None]; c = E.col[q] * gain; hx = E.hexes[E.cls[q]].astype(np.float32); c = c + hx * np.maximum((low if mats[0] != 'green' else .82) - c.mean(1) / hx.mean(1), 0)[:, None]; hi = c.max(1, keepdims=True); c = c * np.where(hi > 225, (225 + (hi - 225) * .35) / np.maximum(hi, 1), 1); base = np.zeros_like(c); far = t[:, 0] < 1
        for k in np.unique(E.cls[q]):      # where the pictures don't show it, it's like the nearest bits of the same stuff that they do
            o = E.cls[q] == k; g = np.where(o & (E.rel[q] > .45))[0]; f = np.where(o & far)[0]; base[f] = E.hexes[k]
            if len(g) > 60 and len(f): g = g[::max(1, len(g) // 60000)]; d, i = cKDTree(E.pos[q][g] * [1, 1.7, 1]).query(E.pos[q][f] * [1, 1.7, 1], k=48, workers=3); w = 1 / (d + .004) ** 2; base[f] = (c[g][i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
        E.colour[q] = base * (1 - t) + c * t; E.asis[q] = 1
def same(E, mats, where=None, least=.35):   # a pattern (tie-dye): what the pictures don't show takes after the nearest spot that they do
    m = np.where(E.on(*mats) & (E.made < 2) & (True if where is None else where))[0]; ok = E.rel[m] > least; g, far = np.where(ok)[0], np.where(~ok)[0]; k = nearest(E.pos[m], g, far); E.colour[m[far]] = E.colour[m[k]]; E.asis[m[far]] = 1
def neck(E, y0, r=.05, z0=-.01, z1=-9): x, y, z = E.pos.T; E.paint((np.hypot(x, z - z0) < r) & (y > y0) & (E.made == 0) & (z > z1), 'skin')      # the column of the neck, down to where the clothes start
def bits(E, scalp=None):
    x, y, z = E.pos.T; black = np.where((E.col.max(1) < 14) & (E.rel > .02))[0]      # where the shape sticks out past the picture there's only the black behind it, and it runs a little way into the paint next to it
    if len(black) > 20: E.rel = np.where(cKDTree(E.pos[black]).query(E.pos, distance_upper_bound=.0045, workers=3)[0] < .0045, 0, E.rel)
    if scalp: E.paint((E.made == 1) & (y > scalp) & E.on('skin'), 'hair')        # the face, the ears and the neck are pieces of their own, so there's no skin in anybody's hair
    return x, np.abs(x), y, z, E.made < 2

# ================= Jensen =================
def jensen_p(E):
    x, y, z = E.fc.T; ax = np.abs(x); E.set((y > .30) & E.is_('violet', 'suit') & (ax > .052), 'hair'); E.set((y > .345) & E.is_('violet', 'suit'), 'hair')
    E.set(E.is_('violet') & (x < -.045) & (x > -.115) & (y < -.035) & (y > -.12) & E.lasso('f', box(-.108, -.05, -.118, -.032), E.fc), 'suit')
def jensen_s(E):
    x, ax, y, z, b = bits(E, 0.3); hair = E.on('hair') & (y > .25); b &= ~hair; pick(E, b & (y > .2) & (y < .29) & (ax < .11), ['violet', 'suit', 'skin']); pick(E, b & (y > -.2) & (y < .2) & (ax < .13), ['violet', 'suit']); pick(E, b & (y > .1) & (ax > .1), ['violet', 'suit', 'skin']); pick(E, b & (y < -.02) & (y > -.36), ['suit', 'violet']); pick(E, b & (y > .0) & (y < .05) & (ax < .03) & (z > .02), ['metal', 'suit', 'violet']); pick(E, b & (y < -.05) & (y > -.2) & (ax < .11) & (z > .02), ['metal', 'suit', 'violet'])
    wash(E, ['hair'], [('#38343c', '#38363f'), ('#7c36ac', '#7a3bb0'), ('#55286f', '#5a2f86')], .010); true(E, [['violet'], ['suit', 'metal']])
person('jensen', colours=dict(suit='#424049', violet='#6a2f96', hair='#38363f', skin='#bd8262', metal='#aaa8b2'), sees=dict(suit=['#3b383f', '#2f2c31', '#49434b'], violet=['#633188', '#7638a1', '#4e2669', '#351c48'], skin=['#e1a882', '#c88d67', '#a3725a', '#7d5442'], metal=['#9a98a2', '#77757f'], hair=['#38353a']), pieces=jensen_p, spots=jensen_s)

# ================= Rae =================
def rae_p(E):
    x, y, z = E.fc.T; ax = np.abs(x); E.set(E.is_('suit', 'metal', 'red') & (y > .275) & (z > .02) & (ax < .055) & (y < .37), 'skin'); E.set(E.is_('suit', 'metal', 'red', 'skin') & (y > .30) & (ax > .06), 'hair'); E.set(E.is_('suit', 'metal', 'red') & (y > .375), 'hair')
    E.set((np.hypot(x, z + .005) < .04) & (y > .235) & (y < .285) & (z < .055) & (ax < .034) & (z > -.01), 'skin'); E.set((y > .255) & (y < .305) & (ax < .032) & (z > .0) & (z < .075) & (E.fn[:, 1] < .1), 'skin')
def rae_s(E):
    x, ax, y, z, b = bits(E, 0.3); b &= (y < .285) & ~(E.on('hair') & (ax > .025) & (ax < .1) & (y > .125)); pick(E, b & (y < -.02) & (y > -.33), ['suit']); pick(E, b & (y < .28) & (y > .03), ['suit', 'red', 'metal']); pick(E, b & (y > -.045) & (y <= .03), ['suit', 'red', 'metal']); pick(E, b & (y > .13) & (y < .285) & (ax < np.where(y < .2, .070, .062)) & (z > .005), ['suit', 'red', 'skin']); force(E, b & (np.hypot(x, z + .005) < .036) & (y > .24) & (y < .285), 'skin');  pick(E, b & (ax > .235) & (ax <= .287) & (y > .1), ['suit', 'metal']); pick(E, b & (ax > .287) & (y > .1), ['skin', 'suit']); pick(E, b & (ax > .275) & (ax <= .287) & (y > .1) & (y < .188), ['skin', 'suit'])
    pick(E, b & (x > .02) & (x < .12) & (y > -.115) & (y < -.025) & (z > 0), ['suit', 'skin']); pick(E, b & (x < 0) & (y > -.14) & (y < -.05) & (z > 0) & (x > -.08), ['suit', 'metal']); pick(E, b & (y < -.33), ['suit', 'red', 'metal'])
    neck(E, .24, .04, z1=-.012); wash(E, ['hair'], [('#d8ad89', '#cba06f'), ('#e2838a', '#e07a86')], .010); true(E, [['suit', 'metal'], ['red']])
person('rae', colours=dict(suit='#45434c', red='#c4313a', hair='#cba06f', skin='#d99570', metal='#b2aeb4'), sees=dict(suit=['#3f383b', '#2d2729', '#4a4346', '#1f1a1b'], red=['#b02b2e', '#c1363a', '#6d2321'], hair=['#d8ad89', '#dfb18f', '#b98e68', '#996c4a', '#e2838a', '#dc7b81'], skin=['#c88968', '#cf8a63', '#b06a48'], metal=['#b7b3b4', '#918c8e', '#dddadb']), pieces=rae_p, spots=rae_s)

# ================= Freddie =================
def freddie_f(E): x, y, z = E.fc.T; E.set((y > .30) & ~E.is_('skin', 'hair') & (E.parts < 2), 'hair')
def freddie_s(E):
    x, ax, y, z, b = bits(E, 0.31); b &= ~(E.on('hair') & (y > .29)) & (y < .33); pick(E, b & (y > .035), ['green', 'white']); pick(E, b & (y > .19) & (ax < .035) & (z > .0), ['white', 'green']); pick(E, b & (y > .19) & (ax < np.where(y > .215, .021, .03)) & (z > .0), ['white', 'red', 'green']); pick(E, b & (y > .24) & (ax < .075), ['green', 'white', 'skin']); pick(E, b & (y > .225) & (ax < .03) & (z > .0) & (ax > .02), ['white', 'skin']); pick(E, b & (y > .225) & (ax < .0205) & (z > .0), ['white', 'red', 'skin']); pick(E, b & (y > -.012) & (y <= .045) & (ax < .15), ['green', 'brown', 'suit']); pick(E, b & (y > .1) & (ax > .185), ['green', 'white', 'skin']); pick(E, b & (y > .1) & (ax > .215), ['white', 'skin']); pick(E, b & (x > .24) & (y > .1), ['white', 'skin', 'brown']); pick(E, b & (y <= -.012), ['suit']); pick(E, b & (y < -.38), ['suit', 'brown'])
    pick(E, b & (x > -.02) & (x < .025) & (y > .0) & (y < .045) & (z > .03), ['brown', 'metal', 'green']); pick(E, b & (x > .04) & (x < .085) & (y > .172) & (y < .215) & (z > 0), ['badge', 'green']); pick(E, b & (ax > .13) & (ax < .2) & (z < .0) & (y > .16) & (y < .23), ['badge', 'green']); neck(E, .272, .06); true(E, [['green'], ['white'], ['red'], ['suit'], ['brown', 'metal'], ['badge']])
person('freddie', colours=dict(suit='#434148', green='#647456', white='#d9d6d8', red='#cf5a4d', brown='#6d402e', hair='#b07848', skin='#f0b48b', metal='#cfa564', badge='#a3a1a4'), sees=dict(suit=['#403a3d', '#393336', '#302726', '#4a4447'], green=['#888f56', '#707746', '#555b32', '#989c64'], white=['#dad0cc', '#c8bdb9', '#b0a79a'], red=['#cd5c4a', '#6f221b'], brown=['#5d3726', '#714533', '#4b3227', '#8a5a45'], hair=['#b27546', '#7d513a', '#d49a6d', '#65391b'], skin=['#f3ac83', '#f3b58e', '#cc8c66'], metal=['#eac58f', '#bd9564'], badge=['#a9a6a4']), fix=freddie_f, spots=freddie_s)

# ================= Beatrix =================
def beatrix_f(E): x, y, z = E.fc.T; E.set((y < .235) & E.is_('hair'), 'suit'); E.set((y > .262) & ~E.is_('skin', 'hair') & (E.parts < 2), 'hair')
def beatrix_s(E):
    x, ax, y, z, b = bits(E, 0.27); b &= ~(E.on('hair') & (y > .235)) & (y < .262); pick(E, b & (y > -.036), ['yellow', 'suit']); pick(E, b & (y > .165) & (ax < .115), ['yellow', 'suit', 'white']); pick(E, b & (y > .2) & (ax < .05), ['skin', 'white', 'suit']); pick(E, b & (y > .1) & (ax > .245), ['skin', 'suit', 'yellow']); pick(E, b & (y <= -.036), ['suit']); pick(E, b & (y < -.355) & (y > -.41), ['suit', 'yellow']); pick(E, b & (ax < .024) & (y > -.052) & (y < -.018) & (z > 0), ['metal', 'suit']); pick(E, b & (x > .068) & (x < .125) & (y > -.045) & (y < .0) & (z > 0), ['suit', 'white', 'yellow'])
    neck(E, .236); true(E, [['suit'], ['yellow'], ['white'], ['metal']])
person('beatrix', colours=dict(suit='#46454f', yellow='#efc60e', white='#dedbe0', hair='#33303a', skin='#a56447', metal='#b4b2ba'), sees=dict(suit=['#3c3737', '#40393d', '#51494b', '#221f20'], yellow=['#fed61e', '#e4b307', '#c79b08', '#9c7a0e'], white=['#eae2e4', '#d8cdd0'], hair=['#3d3537', '#141010'], skin=['#cb896d', '#bf7e63', '#8e573c'], metal=['#b8b4b6', '#8f8b8d']), fix=beatrix_f, spots=beatrix_s)

# ================= Doug =================
def doug_f(E): x, y, z = E.fc.T; E.set((y > .33) & E.is_('silver', 'suit', 'metal', 'orange'), 'hair'); E.set((y < .29) & E.is_('hair', 'dark'), 'silver')
def doug_s(E):
    x, ax, y, z, b = bits(E); b &= ~(E.on('hair', 'dark') & (y > .29)) & (y < .33); w = (E.made == 0) & (np.hypot(x, z + .01) < .062); pick(E, b & (y > -.036) & ~w, ['silver', 'suit', 'orange']); pick(E, b & (y > .2) & (ax < .06) & (z > -.02) & ~w, ['silver', 'suit', 'orange']); force(E, b & E.on('suit') & (x > .02) & (z < .0) & (y > .004), 'silver'); force(E, b & E.on('suit') & (ax > .12) & (y > .004), 'silver'); pick(E, b & (y > .1) & (ax > .265), ['skin', 'orange', 'silver']); pick(E, b & (y <= -.036), ['suit']); pick(E, b & (y < -.355) & (y > -.415), ['suit', 'orange']); pick(E, b & (x > -.03) & (x < .035) & (y > -.028) & (y < .03) & (z > 0), ['metal', 'suit']); pick(E, b & (x > .04) & (x < .11) & (y > .178) & (y < .222) & (z > 0), ['metal', 'silver', 'suit']); pick(E, b & (ax > .05) & (ax < .13) & (y > -.135) & (y < -.085) & (z > 0), ['metal', 'suit'])
    E.paint(w & (y > .268), 'skin'); f = E.made == 2; back = (z - z[f].min()) / (z[f].max() - z[f].min()); ear = E.made == 4; ey0, ey1, ez = y[ear].min(), y[ear].max(), np.median(back[ear]); pick(E, f & (back < ez + .16) & (y > (ey0 + ey1) / 2), ['skin', 'dark'], least=.1); E.paint(f & (back < ez - .04) & (y > ey0 + .004), 'dark'); E.paint(f & (back < ez + .1) & (y > ey1 - .006), 'dark'); E.paint(w & (y > .305) & (y < .45) & (back < ez - .02), 'dark'); E.paint((E.made == 1) & (y > .30) & E.on('dark') & ((back > ez - .1) | (y > ey1 + .01)), 'hair')
    true(E, [['silver'], ['suit'], ['orange'], ['metal']])
person('doug', colours=dict(suit='#45434c', silver='#686d7f', orange='#e4640c', hair='#888d9d', dark='#2c2a31', skin='#ca835d', metal='#b9b7be'), sees=dict(suit=['#41393d', '#2a2427', '#4a4348', '#353033'], silver=['#807c82', '#98949b', '#5c575d', '#6a656c'], orange=['#f06702', '#af4a08', '#7f391b'], hair=['#b5b2b8', '#d2cfd4'], dark=['#483837', '#2a2427'], skin=['#cd8661', '#a96849', '#df9973'], metal=['#c7c3c9', '#a8a5ab', '#e8e6ea']), fix=doug_f, spots=doug_s)

# ================= Robin =================
def robin_f(E): x, y, z = E.fc.T; ax = np.abs(x); E.set((y > .28) & ~E.is_('skin', 'hair') & (E.parts < 2), 'hair')
def robin_s(E):
    x, ax, y, z, b = bits(E, 0.29); E.paint((E.made == 1) & (y > .25) & E.on('pink', 'skin'), 'hair'); b &= ~(E.on('hair') & (y > .19)) & (y < .28); w = E.made == 0; pick(E, b & (y > -.075) & ~(w & (y > .2)), ['pink', 'suit']); pick(E, b & (y <= -.075), ['suit']); pick(E, b & (y < -.32), ['suit', 'pink']); pick(E, b & (ax > .03) & (ax < .09) & (y > -.03) & (y < .055) & (z > 0), ['pink', 'suit', 'metal']); pick(E, b & (y < -.08) & (y > -.16) & (ax < .13), ['suit', 'metal']); force(E, b & (ax > .1) & (ax < .27) & (y > .12), 'pink'); force(E, b & (y > .185) & (ax < .1) & (z < .03) & ~((ax < .068) & (y > .218) & (z < .0)), 'pink'); arm = b & (ax > .095) & (ax < .226) & (y > .12) & (y < .213); gx = np.linspace(.095, .226, 27); zc = np.convolve(np.pad([z[arm & (np.abs(ax - g) < .005)].max() * .5 + z[arm & (np.abs(ax - g) < .005)].min() * .5 for g in gx], 3, 'edge'), np.ones(7) / 7, 'valid'); force(E, arm & (np.abs(z - np.interp(ax, gx, zc)) < .017) & (E.nor[:, 1] > .2), 'suit'); pick(E, b & (y > .1) & (ax > .245), ['skin', 'pink']); pick(E, b & (y > .1) & (ax > .295), ['skin', 'nail'])
    pick(E, b & (ax < .072) & (y > .16) & (y < .245) & (z > .03), ['suit', 'pink']); force(E, b & (ax > .072) & (ax < .1) & (y > .17), 'pink'); neck(E, .232, .045); true(E, [['suit'], ['metal'], ['nail'], ['pink']])
person('robin', colours=dict(suit='#484754', pink='#e283a8', hair='#ee8fb4', skin='#dea096', metal='#a5a2ae', nail='#2f2d36'), sees=dict(suit=['#48444a', '#3d363b', '#5d5860', '#281f23'], pink=['#f29abb', '#e18ca8', '#cc7c93', '#b4687a', '#faacca'], hair=['#f29abb'], skin=['#eaada3', '#e09c90', '#c98474'], metal=['#a8a2a8', '#8c848a'], nail=['#231a1c']), fix=robin_f, spots=robin_s)

# ================= Gregor =================
def gregor_f(E): x, y, z = E.fc.T; E.set((y > .315) & ~E.is_('skin', 'hair') & (E.parts < 2), 'hair'); E.set((y < .285) & E.is_('hair'), 'blue')
DYE = ['denim', 'blue', 'purple', 'mint']
def gregor_s(E):
    x, ax, y, z, b = bits(E, 0.32); b &= ~(E.on('hair') & (y > .285)) & (y < .32); pick(E, b & (y > .045), DYE); pick(E, b & (y > .26) & (ax < .075), DYE + ['skin']); pick(E, b & (y > .08) & (ax > .15), DYE + ['skin']); pick(E, b & (y > .08) & (ax > .235), ['skin', 'blue', 'purple']); force(E, b & (y > .08) & (ax > .291), 'skin'); pick(E, b & (y <= .045), ['denim']); pick(E, b & (y > .0) & (y < .062) & (ax < .125), ['denim', 'brown', 'blue', 'metal']); pick(E, b & (x > .06) & (x < .13) & (y > -.085) & (y <= .02) & (z > -.02), ['denim', 'brown', 'metal']); pick(E, b & (x > -.09) & (x < -.04) & (y > .17) & (y < .255) & (z > 0), ['denim', 'metal']); pick(E, b & (x > .02) & (x < .06) & (y > .10) & (y < .135) & (z > 0), ['denim', 'metal', 'blue', 'purple']); pick(E, b & (x > -.055) & (x < -.005) & (y > .115) & (y < .15) & (z > 0), ['denim', 'pad'])
    pick(E, b & (y < -.33), ['denim', 'boot']); neck(E, .292, .056); wash(E, ['hair'], [('#3e46b1', '#2e52d6'), ('#9b54d2', '#8f49c8')], .009); true(E, [DYE, ['brown'], ['metal'], ['boot'], ['pad']]); same(E, DYE, y > .045)
person('gregor', colours=dict(denim='#2f4480', blue='#2344bd', purple='#8f49c8', mint='#9ce2b6', brown='#5d4438', boot='#4b4a5a', hair='#2e52d6', skin='#eba692', metal='#b2b0b8', pad='#f0b48e'), sees=dict(denim=['#25315d', '#344273', '#181e36', '#3b4a80', '#6f7fae'], blue=['#2f3aa0', '#353488', '#2a2f86'], purple=['#9b54d2', '#7f43b0'], mint=['#b2d6bb', '#8fc0a0'], brown=['#4d3a33', '#5a453c', '#382a26'], boot=['#56597d', '#473f4b', '#4a4658'], hair=['#3e46b1', '#9b54d2'], skin=['#eaa589', '#ab6e5a', '#d08a70'], metal=['#a5a2a4', '#868b9d', '#d0ced2'], pad=['#f0b48e']), fix=gregor_f, spots=gregor_s)

# ================= Willow =================
def willow_f(E): x, y, z = E.fc.T; E.set(E.head & (y > .30) & (E.parts < 2) & E.is_('dark', 'suit', 'grey', 'white', 'metal', 'peach'), 'hair')
def willow_s(E):
    x, ax, y, z, b = bits(E, 0.3); hair0 = E.on('hair'); lock = (ax > .02) & (ax < .075) & (y > .15) & (y < .27) & (z > .0); b &= ~(E.on('hair', 'yellow', 'red') & (y > .27)) & (y < .30) & ~(hair0 & (ax > .03) & (ax < .1) & (y > .13)); pick(E, b & (y > -.4), ['white', 'grey']);  pick(E, b & (y > .155) & (y < .27) & (ax < .05), ['grey', 'white', 'skin']); pick(E, b & (y > .205) & (ax < .045), ['grey', 'skin']); pick(E, b & (y > .212) & (ax > .05), ['white']); pick(E, b & (ax > .1) & (y > .1), ['white']); pick(E, b & (ax > .17) & (ax < .215) & (y > .1), ['white', 'grey']); pick(E, b & (y > .02) & (y < .215) & (ax > .035) & (ax < np.where(y > .13, .108, .13)) & (z > .02), ['white', 'grey', 'peach']); force(E, b & (y > .02) & (y < .13) & (ax > .098) & (ax < .135) & E.on('white') & (z > .03), 'grey');  force(E, b & (y > .219) & ((z < .0) | (ax > .05)), 'white'); neck(E, .247, .045); force(E, b & (ax > .108) & (ax < .2) & (y > .1), 'white'); pick(E, b & (y > .08) & (ax > .2), ['skin', 'white']); pick(E, b & (np.hypot(ax - .199, y - .176) < .019) & (np.abs(E.nor[:, 2]) > .4), ['white', 'grey'])
    pick(E, b & (y < -.03) & (y > -.2) & (ax < .05), ['white', 'suit', 'grey']); pick(E, b & (y < .01) & (y > -.14) & (ax > .05), ['white']); pick(E, b & (ax > .07) & (ax < .13) & (y > -.1) & (y < -.045), ['white', 'grey']); pick(E, b & (y < -.14), ['suit', 'white', 'grey']); pick(E, b & (y < -.33), ['suit', 'white', 'peach', 'grey']); pick(E, b & (x > -.03) & (x < .035) & (y > .005) & (y < .055) & (z > .03), ['white', 'metal']); true(E, [['white'], ['grey', 'metal'], ['peach'], ['suit']])
person('willow', colours=dict(suit='#5a5a66', white='#cbccd6', grey='#676672', peach='#e6a78e', hair='#63392a', skin='#e6b39a', yellow='#eeb030', red='#e8626a', metal='#7f7f8a', dark='#2f2e38'), sees=dict(suit=['#585557', '#4a4648', '#2a2829'], white=['#e5e5e9', '#d6d4d6', '#bdbbbd'], grey=['#9d999c', '#8a8688', '#7e797a'], peach=['#eda58c', '#e09a80'], hair=['#70422f', '#473631', '#281712', '#8a5540'], skin=['#f2b395', '#e8a684', '#c98a6c'], yellow=['#f0a820', '#c98410'], red=['#e8737a'], metal=['#a5a2a4'], dark=['#3a3c3e']), fix=willow_f, spots=willow_s)
