# step 4 for everybody but Rae: python3 paint.py doug 1536     colours a shape by the recipe for that person in recipes.py.
# Materials first. Every sculpted piece is made of ONE thing (hair, skin, cloth, steel...), decided face by face with the joins put on the sculpted edges, then corrected by hand in recipes.py.
# Colour comes from that and nothing else. George's picture only votes on what a piece is made of, and adds light and shade inside it. Shining the picture straight on the shape
# (as this did at first) puts skin in the hair and hair on the skin wherever the sculpt and the drawing don't quite agree. Eyes, brows and mouths are drawn in view/faces.js, not here
import sys; import trimesh, numpy as np, cv2, json, xatlas, time; from lib3 import raster; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
import os; HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'; who = sys.argv[1]; T = int(sys.argv[2]) if len(sys.argv) > 2 else 1536; t0 = time.time(); import recipes; R = recipes.WHO[who]; C = json.load(open(S + who + '-cam.json'))
said = lambda *a: print(*a, f'({time.time() - t0:.0f}s)', flush=True)
def cam(P, q, sg):
    ya, pi, ro, k, s, tx, ty, sq = q; c, d = np.cos(ya), np.sin(ya); x = c * P[:, 0] + d * P[:, 2]; z = -d * P[:, 0] + c * P[:, 2]; y = P[:, 1]; c, d = np.cos(pi), np.sin(pi); y, z = c * y - d * z, d * y + c * z
    x, z = x * sg, z * sg; w = 1 / (1 - k * z); x, y = x * w, y * w * sq; c, d = np.cos(ro), np.sin(ro); x, y = c * x - d * y, d * x + c * y; return np.stack([.5 + s * x + tx, .5 - s * y + ty], -1), z
def look(im, p, mode=cv2.INTER_LINEAR):
    n = len(p); h = -(-n // 2048); q = np.zeros((h * 2048, 2), np.float32); q[:n] = p; q = q.reshape(h, 2048, 2); r = cv2.remap(im.astype(np.float32), q[..., 0] - .5, q[..., 1] - .5, mode, borderMode=cv2.BORDER_REPLICATE); return r.reshape((h * 2048,) + im.shape[2:])[:n]
def sky1(V, F, N, d):
    c = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0]); c /= np.linalg.norm(c); u = np.cross(c, d); P = np.stack([V @ c, V @ u], -1); k = 420; P = (P + .72) / 1.44 * k; z = V @ d; D, _, _ = raster(P, z, F, k, k); x, y = np.clip(P.astype(int), 1, k - 2).T; w = np.clip(N @ d, 0, 1); near = np.min([D[y + a, x + b] for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))], 0); return w * (near < z + .014), w
def norms(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = np.zeros_like(V); [np.add.at(n, F[:, k], fn) for k in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def pieces(V, F): e = np.vstack([F[:, [0, 1]], F[:, [1, 2]]]); return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(V), len(V))), directed=False)[1]
def patches(V, F, deg):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ar = np.linalg.norm(fn, axis=1); fn /= ar[:, None] + 1e-15; _, wid = np.unique(np.round(V, 6), axis=0, return_inverse=True); wf = wid.reshape(-1)[F]; e = np.sort(np.vstack([wf[:, [0, 1]], wf[:, [1, 2]], wf[:, [2, 0]]]), 1); fi = np.tile(np.arange(len(F)), 3); o = np.lexsort(e.T); e, fi = e[o], fi[o]; k = (e[1:] == e[:-1]).all(1); a, b = fi[:-1][k], fi[1:][k]
    ang = np.degrees(np.arccos(np.clip((fn[a] * fn[b]).sum(1), -1, 1))); j = ang < deg; return connected_components(coo_matrix((np.ones(j.sum()), (a[j], b[j])), shape=(len(F), len(F))), directed=False)[1], fn, ar
def smooth_norms(V, F, deg=50):   # soft over curves, hard over real corners
    return norms(V, F)
g = trimesh.load(S + R.get('file', who + '.glb'), force='mesh', process=False); g.merge_vertices(merge_norm=True, merge_tex=True); V = np.array(g.vertices); F = np.array(g.faces); part = pieces(V, F); own = np.zeros(len(F), int)
if 'shape' in R: V, F, part, own = R['shape'](V, F, part)     # anything rebuilt by hand. own: faces that already know their colour (1 + its place in the list of colours)
N = norms(V, F); main = np.bincount(part).argmax(); said('shape', len(V), len(F))
# ---- the colours ----
names = list(R['colours']); hexes = np.array([[int(h[i:i + 2], 16) for i in (5, 3, 1)] for h in R['colours'].values()], np.uint8); lab_ = lambda a: cv2.cvtColor(a.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB)[0].astype(np.float32); PAL = lab_(hexes); LW = R.get('light', .55); SEE, OF = [], []   # what each material looks like in the picture, in light and in shade
for i_, k_ in enumerate(names):
    for h in R.get('sees', {}).get(k_, [R['colours'][k_]]): SEE.append([int(h[j:j + 2], 16) for j in (5, 3, 1)]); OF.append(i_)
PAL = lab_(np.array(SEE, np.uint8)); OF = np.array(OF)
def sort(bgr): L = lab_(bgr); d = np.stack([(LW * (L[:, 0] - p[0])) ** 2 + (L[:, 1] - p[1]) ** 2 * 1.5 + (L[:, 2] - p[2]) ** 2 * 1.5 for p in PAL], 1); return OF[d.argmin(1)]
# ---- unfold ----
at = xatlas.Atlas(); at.add_mesh(V.astype(np.float32), F.astype(np.uint32), N.astype(np.float32)); co = xatlas.ChartOptions(); co.max_iterations = 4; co.max_cost = 9; co.normal_deviation_weight = 1.2; co.roundness_weight = .01; co.straightness_weight = 2; at.generate(co, xatlas.PackOptions()); vm, F2, uv = at[0]
fx, fy_, fw = R['face']; H = cv2.imread(S + who + '-front.png', -1).shape[0]; uu, zz_ = cam(V, C['front'], 1); _, J, _ = raster(uu * 700, zz_, F, 700, 700); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-15; cc = ((uu * H - [fx, fy_]) / fw)[F].mean(1); big = np.zeros(len(F), bool); big[np.unique(J[J >= 0])] = True; big &= (cc > -.02).all(1) & (cc < 1.02).all(1) & (fn[:, 2] > .35)
for go in range(12):     # the face is laid out flat in one go, so nothing in it may lie over anything else in it
    ix = np.where(big)[0]; p_ = (V[F[ix]][..., :2].reshape(-1, 2) + .5) * 1100; t_ = np.arange(len(p_)).reshape(-1, 3); zf = V[F[ix]][..., 2].reshape(-1); I1 = raster(p_, zf, t_, 1100, 1100)[1]; I2 = raster(p_, -zf, t_, 1100, 1100)[1]; m = (I1 >= 0) & (I1 != I2)
    pr, ct = np.unique(np.stack([I1[m], I2[m]], 1), axis=0, return_counts=True); pr = pr[ct > 1]
    if not len(pr): break
    if go == 0: pp = patches(V, F, 26)[0]; mainp = np.bincount(pp[ix], fn[ix][:, 2]).argmax()
    k0 = pp[ix[pr[:, 0]]] == mainp; big[ix[np.where(k0, pr[:, 1], pr[:, 0])]] = False
ar3 = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1).sum(); q = uv[F2] * [at.width, at.height]; ar2_ = np.abs(np.linalg.det(np.stack([q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]], 1))).sum(); w3 = uv * [at.width, at.height] * np.sqrt(ar3 / ar2_); vs, iv = np.unique(F[big], return_inverse=True); F2 = F2.copy(); F2[big] = iv.reshape(-1, 3) + len(vm); vm = np.concatenate([vm, vs]); w3 = np.vstack([w3, V[vs][:, :2] * R.get('sharp', 1.9) + w3.max(0) + 1])
at = xatlas.Atlas(); at.add_uv_mesh(w3.astype(np.float32), F2.astype(np.uint32)); po = xatlas.PackOptions(); po.resolution = 2048; po.padding = 8; po.bilinear = True; at.generate(xatlas.ChartOptions(), po); v3, F3, uv = at[0]; vm = vm[v3]; F2 = F3; assert (np.sort(vm[F2], 1) == np.sort(F, 1)).all(); said('unfolded', at.chart_count, 'bits,', len(vm), 'corners, face', big.sum())
V2, N2, P2 = V[vm], N[vm], part[vm]; _, I, B = raster(uv * T, np.zeros(len(uv)), F2, T, T); ok = I >= 0; fid = I[ok]; tri = F2[fid]; b = b_ = B[ok][..., None]; pos = (V2[tri] * b).sum(1); nor = (N2[tri] * b).sum(1); nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9; prt = P2[tri[:, 0]]; pat, _, _ = patches(V, F, R.get('crease', 26)); pt_ = pat[fid]
# ---- lay the picture on the shape ----
def edges(a): g_ = lambda c: cv2.magnitude(cv2.Sobel(c, cv2.CV_32F, 1, 0), cv2.Sobel(c, cv2.CV_32F, 0, 1)); return np.max([g_(a[..., k].astype(np.float32)) for k in range(a.shape[2])], 0)
col = np.zeros((len(pos), 3), np.float32); rel = np.zeros(len(pos), np.float32); views = {}
for nme, sg in (('front', 1), ('back', -1)):
    im = cv2.imread(S + f'{who}-{nme}.png', -1); H = im.shape[0]; a = im[..., 3] > 128; q = C[nme]; U, z = cam(V, q, sg); D, J, Bc = raster(U * H, z, F, H, H); m = J >= 0
    ins = cv2.erode(a.astype(np.uint8), np.ones((5, 5))); rgb = np.where(ins[..., None] > 0, im[..., :3], cv2.inpaint(im[..., :3], (1 - ins) * cv2.dilate(a.astype(np.uint8), np.ones((15, 15))), 3, cv2.INPAINT_TELEA)).astype(np.float32)
    # the outline of the shape goes onto the outline of the picture, and then the lines inside onto the lines inside
    ea = a & ~cv2.erode(a.astype(np.uint8), np.ones((3, 3))).astype(bool); em = m & ~cv2.erode(m.astype(np.uint8), np.ones((3, 3))).astype(bool); A = np.argwhere(ea)[:, ::-1]; M = np.argwhere(em)[:, ::-1]; d, i = cKDTree(A).query(M); k = d < 16; dx = np.zeros((H, H, 2), np.float32); w = np.full((H, H), 1e-4, np.float32); pts = M[k]; dx[pts[:, 1], pts[:, 0]] = A[i[k]] - pts; w[pts[:, 1], pts[:, 0]] += 1; G = lambda x, s=15: cv2.GaussianBlur(x, (0, 0), s); warp = (G(dx) / G(w)[..., None]).astype(np.float32)
    nm = np.zeros((H, H, 3), np.float32); nm[m] = (N[F[J[m]]] * Bc[m][:, None, :].transpose(0, 2, 1)).sum(1); De = np.where(m, D, np.nan); jump = np.zeros((H, H), np.float32)
    for sh in ((0, 1), (1, 0)): dd = np.abs(np.nan_to_num(De, nan=-1) - np.roll(np.nan_to_num(De, nan=-1), sh, (0, 1))); jump = np.maximum(jump, dd)
    es = np.clip(edges(nm) * 60 + np.clip(jump * 9000, 0, 255), 0, 255) * m; gy, gx = np.mgrid[:H, :H].astype(np.float32); f = np.zeros((H, H, 2), np.float32) + warp
    if nme in R.get('flow', ('front',)):
        el = cv2.cvtColor(np.clip(rgb, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB); lim = R.get('reach', 7); fw_ = np.zeros((H, H), np.float32); fw_[fy_ - 6:fy_ + fw + 6, fx - 6:fx + fw + 6] = nme == 'front'; fw_ = G(fw_, 6)[..., None]
        for sig, wide in ((5, 26), (2.5, 15)):
            wp = cv2.remap(np.clip(edges(el) * 1.6, 0, 255).astype(np.float32), gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR); u8 = lambda x: np.clip(G(x, sig) * (2.2 if sig > 3 else 1.5), 0, 255).astype(np.uint8); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1); fl = dis.calc(u8(es), u8(wp), None); conf = np.minimum(G(es, 6), G(wp, 6)) * m + 1e-3; fl = G(fl * conf[..., None], wide) / G(conf, wide)[..., None]; calm = (fl * fw_).sum((0, 1)) / max(fw_.sum(), 1); fl = fl * (1 - fw_) + calm * fw_; mag = np.linalg.norm(fl, axis=-1, keepdims=True); f = (f + fl * np.minimum(1, lim / (mag + 1e-6)) * .9).astype(np.float32)
    chk = cv2.remap(rgb, gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR); chk[es > 95] = (60, 60, 255); chk[~m] = 235; cv2.imwrite(S + f'{who}-lines-{nme}.png', chk)
    u, zz = cam(pos, q, sg); u = (u * H).astype(np.float32); s = u + look(f, u); c = look(rgb, s, cv2.INTER_CUBIC); Dm = np.where(m, D, -9).astype(np.float32); iy, ix = np.clip(u[:, 1].astype(int), 0, H - 1), np.clip(u[:, 0].astype(int), 0, H - 1); top = cv2.dilate(Dm, np.ones((3, 3)))[iy, ix]; vis = (zz > Dm[iy, ix] - .007) & (top - zz < .03)
    beside = cv2.dilate((jump > .013).astype(np.uint8), np.ones((R.get('shy', 5),) * 2))[iy, ix] > 0; nz = np.clip(nor[:, 2] * sg, 0, 1); inside = look(cv2.dilate(a.astype(np.uint8), np.ones((9, 9))), s) > .5; uf = (u - [fx, fy_]) / fw; faced = (nme == 'front') & (uf > 0).all(1) & (uf < 1).all(1) & (zz > np.quantile(zz, .5)); beside &= ~(faced & (cv2.dilate((jump > .013).astype(np.uint8), np.ones((3, 3)))[iy, ix] == 0)); r = np.where(vis & inside, np.clip((nz - .15) / .45, 0, 1), 0) * np.where(beside, .25, 1); r = r.astype(np.float32)
    if 'hide' in R: r = np.where(R['hide'](nme, pos, nor, prt), 0, r)
    t = r > rel; col[t], rel[t] = c[t], r[t]; views[nme] = r

col = np.clip(col, 0, 255); pic = np.where(rel > .02, sort(col), -1); n = len(names); said('seen well', round(float((rel > .45).mean()), 2))
E_ = type('E', (), {})(); E_.names, E_.V, E_.F, E_.N, E_.part, E_.pat, E_.main, E_.pos, E_.nor, E_.fid, E_.prt, E_.col, E_.rel, E_.pic = names, V, F, N, part[F[:, 0]], pat, main, pos, nor, fid, prt, col, rel, pic
fc = V[F].mean(1); fnn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fa = np.linalg.norm(fnn, axis=1); fnn /= fa[:, None] + 1e-15; E_.fc, E_.fn, E_.area = fc, fnn, fa / 2
# ---- what is each face made of? the picture votes, neighbours without an edge between them agree, a sharp edge lets them differ ----
vote = np.zeros((len(F), n)); cnt = np.bincount(fid, minlength=len(F)).clip(1); q = (rel > .12) & (pic >= 0); np.add.at(vote, (fid[q], pic[q]), rel[q]); vote *= (fa / cnt)[:, None]
for name, where in R.get('only', {}).items(): vote[~where(fc, E_.part), names.index(name)] = -1e3   # skin is only ever on a head, and so on
bad = vote < -1; vote[bad] = 0; cost = vote.sum(1, keepdims=True) - vote + np.where(bad, 1e3, 0)
_, wid = np.unique(np.round(V, 6), axis=0, return_inverse=True); wf = wid.reshape(-1)[F]; e = np.sort(np.vstack([wf[:, [0, 1]], wf[:, [1, 2]], wf[:, [2, 0]]]), 1); fi = np.tile(np.arange(len(F)), 3); ev = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); o = np.lexsort(e.T); e, fi, ev = e[o], fi[o], ev[o]; k = (e[1:] == e[:-1]).all(1); a, b, ev = fi[:-1][k], fi[1:][k], ev[:-1][k]
ln = np.linalg.norm(V[ev[:, 0]] - V[ev[:, 1]], axis=1); ang = np.degrees(np.arccos(np.clip((fnn[a] * fnn[b]).sum(1), -1, 1))); dent = ((fc[b] - fc[a]) * fnn[a]).sum(1) > 0; hold = np.interp(ang, [8, 24, 50], [1, .3, .06]) * np.where(dent & (ang > 18), .4, 1); w = ln * hold * R.get('glue', .03)
A, B_, W_ = np.r_[a, b], np.r_[b, a], np.r_[w, w][:, None]; m_ = len(a); rv = np.r_[np.arange(m_, 2 * m_), np.arange(m_)]
def settle(cost):
    msg = np.zeros((2 * m_, n))
    for it in range(140):
        bel = cost.copy(); [np.add.at(bel[:, c], B_, msg[:, c]) for c in range(n)]; h = bel[A] - msg[rv]; new = np.minimum(h, h.min(1, keepdims=True) + W_); new -= new.min(1, keepdims=True); msg = .5 * msg + .5 * new
    bel = cost.copy(); [np.add.at(bel[:, c], B_, msg[:, c]) for c in range(n)]; return bel.argmin(1)
lab = settle(cost); E_.lab = lab; E_.a, E_.b, E_.ang = a, b, ang; told = np.zeros(len(F), bool); said('materials', {names[k]: int(v) for k, v in enumerate(np.bincount(lab, minlength=n))})
# ---- by hand ----
AX = {'f': lambda p: (p[:, 0], p[:, 2]), 'b': lambda p: (p[:, 0], -p[:, 2]), 'r': lambda p: (p[:, 2], p[:, 0]), 'l': lambda p: (p[:, 2], -p[:, 0]), 't': lambda p: (p[:, 0], p[:, 1]), 'u': lambda p: (p[:, 0], -p[:, 1])}; seen_ = {}
up = lambda v, p: p[:, 2] if v in 'tu' else p[:, 1]
def visible(v, p):   # which spots can be seen from that side. Sides are f b r(+x) l(-x) t(op) u(nder)
    k = 1000
    if v not in seen_: x, z = AX[v](V); seen_[v] = raster(np.stack([(x + .5) * k, (up(v, V) + .5) * k], -1), z, F, k, k)[0]
    x, z = AX[v](p); D = seen_[v]; return z > cv2.erode(D.astype(np.float32), np.ones((3, 3)))[np.clip(((up(v, p) + .5) * k).astype(int), 0, k - 1), np.clip(((x + .5) * k).astype(int), 0, k - 1)] - .006
def inside_poly(q, poly):
    poly = np.array(poly, float); x, y = q; r = np.zeros(len(x), bool); j = len(poly) - 1
    for i in range(len(poly)): (xi, yi), (xj, yj) = poly[i], poly[j]; r ^= ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi); j = i
    return r
def lasso(v, poly, P=None): P = pos if P is None else P; q = inside_poly((AX[v](P)[0], up(v, P)), poly); q[q] = visible(v, P[q]); return q
nb = [[] for _ in range(len(F))]
for i_, (p_, q_) in enumerate(zip(a, b)): nb[p_].append((q_, ang[i_], dent[i_])); nb[q_].append((p_, ang[i_], dent[i_]))
def at_(v, x, y):   # the face you'd touch, poking the shape there from that side
    X, Z = AX[v](V); P = np.stack([X, up(v, V)], -1); T_ = P[F]; k = (T_[..., 0].min(1) <= x) & (T_[..., 0].max(1) >= x) & (T_[..., 1].min(1) <= y) & (T_[..., 1].max(1) >= y); best, bz = -1, -9
    for f in np.where(k)[0]:
        t = T_[f]; d = (t[1, 1] - t[2, 1]) * (t[0, 0] - t[2, 0]) + (t[2, 0] - t[1, 0]) * (t[0, 1] - t[2, 1])
        if abs(d) < 1e-14: continue
        w0 = ((t[1, 1] - t[2, 1]) * (x - t[2, 0]) + (t[2, 0] - t[1, 0]) * (y - t[2, 1])) / d; w1 = ((t[2, 1] - t[0, 1]) * (x - t[2, 0]) + (t[0, 0] - t[2, 0]) * (y - t[2, 1])) / d
        if min(w0, w1, 1 - w0 - w1) >= -1e-6: z = w0 * Z[F[f, 0]] + w1 * Z[F[f, 1]] + (1 - w0 - w1) * Z[F[f, 2]]; best, bz = (f, z) if z > bz else (best, bz)
    return best
def bucket(v, x, y, name=None, deg=26, box=None, stay=False, lip=None):   # a tin of paint tipped out there: runs until it meets an edge sharper than deg. box: (x0, x1, y0, y1, z0, z1) it can't leave. stay: keep to what is that colour already. lip: go over outside corners as sharp as you like, and stop only in a crease (that's what a plate is)
    f0 = at_(v, x, y); m = np.zeros(len(F), bool)
    if f0 < 0: print('  nothing there', v, x, y); return m
    ok = np.ones(len(F), bool) if box is None else np.all([(fc[:, i // 2] >= box[i]) if i % 2 == 0 else (fc[:, i // 2] <= box[i]) for i in range(6) if box[i] is not None], 0)
    if stay: ok &= lab == lab[f0]
    q = [f0]; m[f0] = True
    while q:
        f = q.pop()
        for g_, d, dn in nb[f]:
            if not m[g_] and d < (deg if lip is None or dn else 999) and ok[g_]: m[g_] = True; q.append(g_)
    if name: lab[m] = names.index(name)
    return m
def outline(m):   # the lines round a set of faces, longest first: the first is its edge, short ones are holes where something sits on it
    e_ = np.where(m[a] != m[b])[0]; w0, w1 = wv_[ev[e_, 0]], wv_[ev[e_, 1]]; _, c = connected_components(coo_matrix((np.ones(len(e_)), (w0, w1)), shape=(len(V), len(V))), directed=False); c = c[w0]; return sorted(([e_[c == k], ln[e_[c == k]].sum()] for k in np.unique(c)), key=lambda t: -t[1])
def along(es, step=.0012):
    P0, P1 = V[ev[es, 0]], V[ev[es, 1]]; k = np.maximum(2, np.ceil(ln[es] / step).astype(int)); return np.concatenate([p + (q - p) * np.linspace(0, 1, c)[:, None] for p, q, c in zip(P0, P1, k)])
def rim(m, width, name, share=.45):   # an even edge all the way round a plate (a set of faces), not round the rivets on it
    o = outline(m); pt = np.concatenate([along(es) for es, L in o if L > share * o[0][1]]); q = np.where(m[fid])[0]; d, _ = cKDTree(pt).query(pos[q], workers=4, distance_upper_bound=width); cls[q[d < width]] = names.index(name)
wv_ = wid.reshape(-1)
E_.at, E_.bucket, E_.rim, E_.nb, E_.rims, E_.outline, E_.along = at_, bucket, rim, nb, [], outline, along
E_.visible, E_.lasso, E_.inside, E_.set = visible, lasso, inside_poly, lambda m, name: (lab.__setitem__(m, names.index(name)), told.__setitem__(m, True))
def crumbs(size, keep=(), where=None):   # specks smaller than size take the colour round them
    kp = [names.index(k) for k in keep]
    for go in range(4):
        same = lab[a] == lab[b]; _, cc = connected_components(coo_matrix((np.ones(same.sum()), (a[same], b[same])), shape=(len(F), len(F))), directed=False); ar = np.bincount(cc, fa / 2); sm = (ar[cc] < size) & ~np.isin(lab, kp)
        if where is not None: sm &= where
        if not sm.any(): return
        vt = np.zeros((cc.max() + 1, n)); d_ = ~same; np.add.at(vt, (cc[a[d_]], lab[b[d_]]), ln[d_]); np.add.at(vt, (cc[b[d_]], lab[a[d_]]), ln[d_]); has = vt.max(1) > 0; new = vt.argmax(1); order = sm & has[cc]
        if not order.any(): return
        lab[order] = new[cc[order]]
E_.crumbs = crumbs
if 'pieces' in R:       # roughly what's what, by hand (E.set). Then everything settles again, so the joins jump to the nearest sculpted edge
    R['pieces'](E_); diff = lab[a] != lab[b]; ring = np.full(len(F), 3); ring[a[diff]] = 0; ring[b[diff]] = 0
    for k_ in (1, 2):
        for p_, q_ in ((a, b), (b, a)): ring[q_[(ring[p_] == k_ - 1) & (ring[q_] > k_)]] = k_
    c2 = cost.copy(); sure_ = fa * np.array([.10, .5, 1.2, 1.5])[ring]; c2[told] = (sure_[:, None] * (np.arange(n) != lab[:, None]))[told]; lab[:] = settle(c2)
told[:] = False; E_.studs = []
if 'fix' in R: R['fix'](E_)             # exactly this and no further
lab[own > 0] = own[own > 0] - 1; crumbs(R.get('crumb', 2.5e-5), [k for k in R.get('keep', ('metal', 'steel')) if k in names])
# ---- spots: the face they're on decides. Where two materials meet on a smooth curve the picture draws the line, or it's rounded off ----
cls = lab[fid].copy(); mix = np.zeros((pat.max() + 1, n), bool); mix[pat, lab] = True; mixed = mix.sum(1) > 1; pt_ = pat[fid]; edge = lab[a] != lab[b]; soft = edge & (ang < 24); mids = np.concatenate([V[ev[soft, 0]] * (1 - t) + V[ev[soft, 1]] * t for t in (0, .25, .5, .75, 1)]) if soft.any() else np.zeros((1, 3)) + 9; pairs = np.tile(np.stack([lab[a[soft]], lab[b[soft]]], 1), (5, 1)) if soft.any() else np.zeros((1, 2), int)
d, i = cKDTree(mids).query(pos, distance_upper_bound=.014, workers=4); nr = np.isfinite(d); i = np.where(nr, i, 0); ok2 = nr & (rel > .3) & ((pairs[i, 0] == pic) | (pairs[i, 1] == pic)) & mixed[pt_] & ~told[fid] & R.get('draw', lambda p: np.zeros(len(p), bool))(pos); cls[ok2] = pic[ok2]; line = nr & mixed[pt_]
st = max(1, len(pos) // 600000); pick = np.arange(0, len(pos), st)
for rd in (.007, .005):
    q = np.where(line)[0]; tr = cKDTree(pos[pick]); d, i = tr.query(pos[q], k=24, workers=4, distance_upper_bound=rd * 1.6); no = ~np.isfinite(d); j = pick[np.where(no, 0, i)]; no |= (nor[j] * nor[q][:, None]).sum(-1) < .5; ww = np.where(no, 0, np.exp(-(d / rd) ** 2)); vt = np.zeros((len(q), n)); [np.add.at(vt, (np.arange(len(q)), cls[j[:, k]]), ww[:, k]) for k in range(24)]; cls[q] = np.where(vt.max(1) > 0, vt.argmax(1), cls[q])
sk_ = names.index('skin'); of_ = lab[fid]; q = (cls != of_) & ((cls == sk_) | (of_ == sk_)); cls[q] = of_[q]     # skin starts and stops exactly on the sculpted edge, never a bit over it
for v, x0, x1, y0, y1, *what in R.get('trust', []):   # small flat drawings the shape knows nothing of
    x_, _ = AX[v](pos); y_ = up(v, pos); q = (x_ > x0) & (x_ < x1) & (y_ > y0) & (y_ < y1) & (rel > .3) & (pic >= 0) & visible(v, pos)
    if what: q &= np.isin(pic, [names.index(c) for c in what])
    cls[q] = pic[q]
E_.cls = cls; E_.paint = lambda m, name: cls.__setitem__(m, names.index(name)); raw = np.zeros(len(pos), bool); E_.raw = raw; tint = np.ones((len(pos), 3), np.float32); E_.tint = tint; own_c = np.full((len(pos), 3), np.nan, np.float32); E_.colour = own_c
def decal(v, cx, cy, w, art, turn=0, sel=None):   # a drawing put on by hand, square on to the surface there. art: h x w x 4 (BGR, see-through)
    f_ = at_(v, cx, cy); X, Z = AX[v](V); t_ = F[f_]; M = np.stack([np.r_[X[t_]], up(v, V)[t_], np.ones(3)]); p0 = np.linalg.solve(M, [cx, cy, 1.]) @ V[t_]; near = (np.linalg.norm(pos - p0, axis=1) < w * .45) & ((nor @ fnn[f_]) > .5); N0 = nor[near].mean(0); N0 /= np.linalg.norm(N0); U_ = np.array([0, 1., 0]) if v not in 'tu' else np.array([0, 0, -1.]); Y_ = U_ - N0 * (U_ @ N0); Y_ /= np.linalg.norm(Y_); X_ = np.cross(Y_, N0); r_ = pos - p0
    c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn)); dx, dy = r_ @ X_, r_ @ Y_; h_ = art.shape[0] / art.shape[1]; u, t = (c * dx + s * dy) / w + .5, .5 * h_ - (-s * dx + c * dy) / w; q = (u > 0) & (u < 1) & (t > 0) & (t < h_) & (np.abs(r_ @ N0) < w * .6) & (nor @ N0 > .25)
    if sel is not None: q &= sel
    k = art.shape[1]; s_ = look(art, (np.stack([u, t], -1)[q] * k).astype(np.float32)); al = s_[:, 3:] / 255; idx = np.where(q)[0]; base = np.where(np.isnan(own_c[idx]), hexes[cls[idx]].astype(np.float32), own_c[idx]); hit = al[:, 0] > .02; own_c[idx[hit]] = (base * (1 - al) + s_[:, :3] * al)[hit]
E_.decal = decal
def calm(two, rd=.006, times=2, where=None):   # the line between two colours, with the wobble taken out
    k = [names.index(c) for c in two]
    for _ in range(times):
        q = np.isin(cls, k)
        if where is not None: q &= where
        q = np.where(q)[0]; tr = cKDTree(pos[q[::3]]); w = (cls[q[::3]] == k[0]).astype(np.float32); d, i = tr.query(pos[q], k=40, workers=4, distance_upper_bound=rd); no = ~np.isfinite(d); i = np.where(no, 0, i); ww = np.where(no, 0, 1.) * ((nor[q[::3]][i] * nor[q][:, None]).sum(-1) > .3); cls[q] = np.where((w[i] * ww).sum(1) > ww.sum(1) / 2, k[0], k[1])
E_.calm = calm
for m_f, w_, k_, *z_ in E_.rims: rim(m_f, w_, k_, *z_)
for c_, n_, r_, k_ in E_.studs: cls[(np.linalg.norm(pos - c_, axis=1) < r_) & (nor @ n_ > .2)] = names.index(k_)
if 'spots' in R: R['spots'](E_)         # single spots: E.cls, E.colour, E.decal
# ---- how much sky each corner sees: creases go darker, all the way round, the same for everybody ----
def sky(V, F, N):
    k_ = 40; g_ = (1 + 5 ** .5) / 2; i = np.arange(k_) + .5; ph = np.arccos(1 - 2 * i / k_); th = 2 * np.pi * i / g_; D_ = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); D_ = D_[D_[:, 1] > -.75]; from multiprocessing import Pool
    with Pool(3) as p: r = p.starmap(sky1, [(V, F, N, d) for d in D_], chunksize=3)
    return sum(x[0] for x in r) / (sum(x[1] for x in r) + 1e-6)
key = f'{len(V)}-{abs(float(V.sum())):.5f}'; fn_ = S + who + '-sky.npz'; hit = os.path.exists(fn_) and str(np.load(fn_)['key']) == key
if hit: ao = np.load(fn_)['ao']
else: ao = sky(V, F, N); np.savez(fn_, ao=ao, key=key)
said('light'); aov = ao[vm]; aot = (aov[tri] * b_[..., 0]).sum(1)
# ---- colour: the material, times light and shade ----
hx = hexes.astype(np.float32); base = hx[cls].copy(); q = ~np.isnan(own_c[:, 0]); base[q] = own_c[q]
# corners that stick out catch the light, creases don't
sg_ = np.where(dent, -1, 1) * np.clip(ang, 0, 70) / 70 * ln; cu, cw = np.zeros(wid.max() + 1), np.zeros(wid.max() + 1); wv = wid.reshape(-1)
for t in (0, 1): np.add.at(cu, wv[ev[:, t]], sg_); np.add.at(cw, wv[ev[:, t]], ln)
cu = (cu / (cw + 1e-9))[wv][vm]; cut = (cu[tri] * b_[..., 0]).sum(1); plain = np.isin(cls, [names.index(c) for c in R.get('plain', ['skin'])])
shade_ = (.50 + .54 * np.clip(aot * 1.22, 0, 1) ** .85) * (1 + .07 * nor[:, 1] + .03 * nor[:, 2]) * (1 + np.where(plain, .05, .34) * np.clip(cut, -.4, .4)); warm = np.array([1.12, 1.0, .96], np.float32); cool = warm ** np.clip(1 - shade_, 0, .5)[:, None]
sk = np.isin(cls, [names.index(c) for c in names if c == 'skin'])[:, None]; cool = np.where(sk, np.array([.80, .90, 1.02], np.float32) ** (np.clip(1 - shade_, 0, .6)[:, None] * 1.4), cool)     # skin goes warm in the shade, everything else goes cool
c = base * shade_[:, None] * cool * tint
if 'after' in R: E_.out = c; E_.shade = shade_; R['after'](E_); c = E_.out
tex = np.zeros((T, T, 3), np.float32); tex[ok] = np.clip(c, 0, 255)
# where skin meets hair or a collar, the last little bit of skin takes the other's colour, darker. The graphics card blurs neighbouring dots together, and without this it's the hair that gets a skin-coloured edge
bare = np.zeros((T, T), bool); bare[ok] = cls == sk_; other = ok & ~bare; d_, i_ = cv2.distanceTransformWithLabels((~other).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); wh = np.zeros((T, T, 3), np.float32); wh[ok] = pos; l3 = np.zeros((i_.max() + 1, 3), np.float32); l3[i_[other]] = wh[other]; m_t = bare & (d_ < T / 640); m_t[m_t] = np.linalg.norm(l3[i_[m_t]] - wh[m_t], axis=1) < .006; lt = np.zeros((i_.max() + 1, 3), np.float32); lt[i_[other]] = tex[other]; tex[m_t] = lt[i_[m_t]] * .82
hole = (~ok).astype(np.uint8); _, ix = cv2.distanceTransformWithLabels(hole, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[:2]; lut = np.zeros((ix.max() + 1, 3), np.float32); lut[ix[ok]] = tex[ok]; tex = lut[ix]
# a few triangles are too thin to have a dot of their own, or were unfolded on top of somebody else's, and show skin in the hair or hair on the skin. Each of those is pointed at a clean dot of its own colour close by
CM = np.full((T, T), -1); CM[ok] = cls; bad = np.zeros(len(F), int)
for w_ in [(i / 14, j / 14, (14 - i - j) / 14) for i in range(1, 13) for j in range(1, 14 - i)]:
    q_ = np.clip((np.einsum('k,fkc->fc', np.array(w_), uv[F2]) * T).astype(int), 0, T - 1); on = I[q_[:, 1], q_[:, 0]]; cl = CM[q_[:, 1], q_[:, 0]]; bad += (on != np.arange(len(F))) & (cl != lab) & ((cl == sk_) | (lab == sk_))
bad = np.where((bad >= 1) & ((lab != sk_) | (np.bincount(fid, minlength=len(F)) == 0)))[0]; dots = np.full((T, T, 2), 0); dots[..., 1], dots[..., 0] = np.mgrid[:T, :T]; new_ = 0
for l_ in np.unique(lab[bad]) if len(bad) else []:
    clean = cv2.erode(((CM == l_) | ~ok).astype(np.uint8), np.ones((9, 9))).astype(bool) & (CM == l_); k_ = clean[ok]
    if not k_.any(): continue
    fs = bad[lab[bad] == l_]; hit_ = np.where(k_)[0][cKDTree(pos[k_]).query(fc[fs])[1]]; n0 = len(uv); V2 = np.vstack([V2, V2[F2[fs]].reshape(-1, 3)]); N2 = np.vstack([N2, N2[F2[fs]].reshape(-1, 3)]); P2 = np.concatenate([P2, P2[F2[fs]].reshape(-1)]); uv = np.vstack([uv, np.repeat((dots[ok][hit_] + .5) / T, 3, 0).astype(uv.dtype)]); F2[fs] = n0 + np.arange(len(fs) * 3).reshape(-1, 3); new_ += len(fs)
said('pointed at a clean dot:', new_)
cv2.imwrite(S + who + '-tex.png', tex.astype(np.uint8)); fl = np.zeros((T, T, 3), np.float32); fl[ok] = hx[cls]; lut[ix[ok]] = fl[ok]; cv2.imwrite(S + who + '-flat.png', lut[ix].astype(np.uint8)); np.savez(S + who + '-baked.npz', V=V2, N=N2, F=F2, uv=uv, part=P2, pat=pat, lab=lab, names=np.array(names))
m = trimesh.Trimesh(V2, F2, vertex_normals=N2, process=False, visual=trimesh.visual.TextureVisuals(uv=np.stack([uv[:, 0], 1 - uv[:, 1]], -1), material=trimesh.visual.material.PBRMaterial(baseColorTexture=__import__('PIL.Image').Image.open(S + who + '-tex.png')))); m.export(S + who + '-col.glb'); said('done')
