# step 4 for somebody off duty: python3 wear.py doug        colours <who>-off, by that person's list in recipes_off.py. What paint.py does, with two differences that made it much easier:
#   what each bit is made of is decided on the fine shape (thin.py's "mid", 60,000 faces), so lines follow the sculpted edges closely, and then carried over to the thin one the game gets
#   the slow parts (unfolding, laying the pictures on, how much sky each spot sees) are kept in <who>-off-kept.npz, so changing a recipe and looking again takes well under a minute. FRESH=1 does them again
import sys, os, time, json, numpy as np, cv2, trimesh, xatlas; from lib3 import raster; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/../../../art/models/'; t0 = time.time(); T = 1536
said = lambda *a: print(*a, f'({time.time() - t0:.0f}s)', flush=True)
def cam(P, q, sg):
    ya, pi, ro, k, s, tx, ty, sq = q; c, d = np.cos(ya), np.sin(ya); x = c * P[:, 0] + d * P[:, 2]; z = -d * P[:, 0] + c * P[:, 2]; y = P[:, 1]; c, d = np.cos(pi), np.sin(pi); y, z = c * y - d * z, d * y + c * z
    x, z = x * sg, z * sg; w = 1 / (1 - k * z); x, y = x * w, y * w * sq; c, d = np.cos(ro), np.sin(ro); x, y = c * x - d * y, d * x + c * y; return np.stack([.5 + s * x + tx, .5 - s * y + ty], -1), z
def look(im, p, mode=cv2.INTER_LINEAR):
    n = len(p); h = -(-n // 2048); q = np.zeros((h * 2048, 2), np.float32); q[:n] = p; q = q.reshape(h, 2048, 2); r = cv2.remap(im.astype(np.float32), q[..., 0] - .5, q[..., 1] - .5, mode, borderMode=cv2.BORDER_REPLICATE); return r.reshape((h * 2048,) + im.shape[2:])[:n]
def norms(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = np.zeros_like(V); [np.add.at(n, F[:, k], fn) for k in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def flat(V, F): fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); a = np.linalg.norm(fn, axis=1); return fn / (a[:, None] + 1e-15), a / 2
def sky1(V, F, N, d):
    c = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0]); c /= np.linalg.norm(c); u = np.cross(c, d); P = np.stack([V @ c, V @ u], -1); k = 420; P = (P + .72) / 1.44 * k; z = V @ d; D, _, _ = raster(P, z, F, k, k); x, y = np.clip(P.astype(int), 1, k - 2).T; w = np.clip(N @ d, 0, 1); near = np.min([D[y + a, x + b] for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))], 0); return w * (near < z + .014), w
def sky(V, F, N):      # how much sky each corner sees: creases go darker, all the way round, the same for everybody
    k_ = 40; g_ = (1 + 5 ** .5) / 2; i = np.arange(k_) + .5; ph = np.arccos(1 - 2 * i / k_); th = 2 * np.pi * i / g_; D_ = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); D_ = D_[D_[:, 1] > -.75]; from multiprocessing import Pool
    with Pool(3) as p: r = p.starmap(sky1, [(V, F, N, d) for d in D_], chunksize=3)
    return sum(x[0] for x in r) / (sum(x[1] for x in r) + 1e-6)
def nearest(P, a, b, c):   # the closest spot on each triangle, as shares of its corners
    ab, ac, ap = b - a, c - a, P - a; dot = lambda u, v: (u * v).sum(-1); d1, d2 = dot(ab, ap), dot(ac, ap); aa, bb, m = dot(ab, ab), dot(ac, ac), dot(ab, ac); D = np.maximum(aa * bb - m * m, 1e-18); v, w = (bb * d1 - m * d2) / D, (aa * d2 - m * d1) / D; ins = (v >= 0) & (w >= 0) & (v + w <= 1)
    t1 = np.clip(d1 / np.maximum(aa, 1e-18), 0, 1); t2 = np.clip(d2 / np.maximum(bb, 1e-18), 0, 1); bc = c - b; t3 = np.clip(dot(P - b, bc) / np.maximum(dot(bc, bc), 1e-18), 0, 1); best, B = np.full(len(P), 1e9), np.zeros((len(P), 3))
    for u1, u2 in ((np.where(ins, v, -9), np.where(ins, w, -9)), (t1, 0 * t1), (0 * t2, t2), (1 - t3, t3)):
        q = a + u1[:, None] * ab + u2[:, None] * ac; d = np.where(u1 < -5, 1e9, ((q - P) ** 2).sum(-1)); k = d < best; best[k] = d[k]; B[k] = np.stack([1 - u1 - u2, u1, u2], -1)[k]
    return np.sqrt(best), B
def edges(a): g_ = lambda c: cv2.magnitude(cv2.Sobel(c, cv2.CV_32F, 1, 0), cv2.Sobel(c, cv2.CV_32F, 0, 1)); return np.max([g_(a[..., k].astype(np.float32)) for k in range(a.shape[2])], 0)

def unfold(V, F, N, R, C, who):     # the thin shape laid out flat, the face in one go and nearly twice as big
    at = xatlas.Atlas(); at.add_mesh(V.astype(np.float32), F.astype(np.uint32), N.astype(np.float32)); co = xatlas.ChartOptions(); co.max_iterations = 4; co.max_cost = 9; co.normal_deviation_weight = 1.2; co.roundness_weight = .01; co.straightness_weight = 2; at.generate(co, xatlas.PackOptions()); vm, F2, uv = at[0]
    fx, fy, fw = R['face']; H = cv2.imread(S + who + '-front.png', -1).shape[0]; uu, zz = cam(V, C['front'], 1); _, J, _ = raster(uu * 700, zz, F, 700, 700); fn, _ = flat(V, F); cc = ((uu * H - [fx, fy]) / fw)[F].mean(1); big = np.zeros(len(F), bool); big[np.unique(J[J >= 0])] = True; big &= (cc > -.02).all(1) & (cc < 1.02).all(1) & (fn[:, 2] > .3)
    for go in range(14):
        ix = np.where(big)[0]; p_ = (V[F[ix]][..., :2].reshape(-1, 2) + .5) * 1100; t_ = np.arange(len(p_)).reshape(-1, 3); zf = V[F[ix]][..., 2].reshape(-1); I1 = raster(p_, zf, t_, 1100, 1100)[1]; I2 = raster(p_, -zf, t_, 1100, 1100)[1]; m = (I1 >= 0) & (I1 != I2); pr, ct = np.unique(np.stack([I1[m], I2[m]], 1), axis=0, return_counts=True); pr = pr[ct > 1]
        if not len(pr): break
        big[ix[pr[:, 1]]] = False
    ar3 = flat(V, F)[1].sum() * 2; q = uv[F2] * [at.width, at.height]; ar2 = np.abs(np.linalg.det(np.stack([q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]], 1))).sum(); w3 = uv * [at.width, at.height] * np.sqrt(ar3 / ar2); vs, iv = np.unique(F[big], return_inverse=True); F2 = F2.copy(); F2[big] = iv.reshape(-1, 3) + len(vm); vm = np.concatenate([vm, vs]); w3 = np.vstack([w3, V[vs][:, :2] * R.get('sharp', 1.9) + w3.max(0) + 1])
    at = xatlas.Atlas(); at.add_uv_mesh(w3.astype(np.float32), F2.astype(np.uint32)); po = xatlas.PackOptions(); po.resolution = 2048; po.padding = 8; po.bilinear = True; at.generate(xatlas.ChartOptions(), po); v3, F3, uv = at[0]; vm = vm[v3]; assert (np.sort(vm[F3], 1) == np.sort(F, 1)).all(); said('unfolded', at.chart_count, 'bits,', len(vm), 'corners, face', big.sum()); return vm, F3, uv

def lay(who, V, F, N, pos, nor, C, R):   # both pictures on the shape: each spot's colour and how well it was seen
    col = np.zeros((len(pos), 3), np.float32); rel = np.zeros(len(pos), np.float32)
    for nme, sg in (('front', 1), ('back', -1)):
        im = cv2.imread(S + f'{who}-{nme}.png', -1); H = im.shape[0]; a = im[..., 3] > 128; q = C[nme]; U, z = cam(V, q, sg); D, J, Bc = raster(U * H, z, F, H, H); m = J >= 0
        ins = cv2.erode(a.astype(np.uint8), np.ones((5, 5))); rgb = np.where(ins[..., None] > 0, im[..., :3], cv2.inpaint(im[..., :3], (1 - ins) * cv2.dilate(a.astype(np.uint8), np.ones((15, 15))), 3, cv2.INPAINT_TELEA)).astype(np.float32)
        ea = a & ~cv2.erode(a.astype(np.uint8), np.ones((3, 3))).astype(bool); em = m & ~cv2.erode(m.astype(np.uint8), np.ones((3, 3))).astype(bool); A = np.argwhere(ea)[:, ::-1]; M = np.argwhere(em)[:, ::-1]; d, i = cKDTree(A).query(M); k = d < 16; dx = np.zeros((H, H, 2), np.float32); w = np.full((H, H), 1e-4, np.float32); pts = M[k]; dx[pts[:, 1], pts[:, 0]] = A[i[k]] - pts; w[pts[:, 1], pts[:, 0]] += 1; G = lambda x, s=15: cv2.GaussianBlur(x, (0, 0), s); warp = (G(dx) / G(w)[..., None]).astype(np.float32)
        nm = np.zeros((H, H, 3), np.float32); nm[m] = (N[F[J[m]]] * Bc[m][:, None, :].transpose(0, 2, 1)).sum(1); De = np.where(m, D, np.nan); jump = np.zeros((H, H), np.float32)
        for sh in ((0, 1), (1, 0)): jump = np.maximum(jump, np.abs(np.nan_to_num(De, nan=-1) - np.roll(np.nan_to_num(De, nan=-1), sh, (0, 1))))
        es = np.clip(edges(nm) * 60 + np.clip(jump * 9000, 0, 255), 0, 255) * m; gy, gx = np.mgrid[:H, :H].astype(np.float32); f = np.zeros((H, H, 2), np.float32) + warp; el = cv2.cvtColor(np.clip(rgb, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB)
        for sig, wide in ((5, 26), (2.5, 15)):
            wp = cv2.remap(np.clip(edges(el) * 1.6, 0, 255).astype(np.float32), gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR); u8 = lambda x: np.clip(G(x, sig) * (2.2 if sig > 3 else 1.5), 0, 255).astype(np.uint8); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1); fl = dis.calc(u8(es), u8(wp), None); conf = np.minimum(G(es, 6), G(wp, 6)) * m + 1e-3; fl = G(fl * conf[..., None], wide) / G(conf, wide)[..., None]; mag = np.linalg.norm(fl, axis=-1, keepdims=True); f = (f + fl * np.minimum(1, R.get('reach', 7) / (mag + 1e-6)) * .9).astype(np.float32)
        if sg > 0: fx, fy, fk = R['face']; still = cv2.GaussianBlur(((gx > fx - 6) & (gx < fx + fk + 6) & (gy > fy - 6) & (gy < fy + fk + 6)).astype(np.float32), (0, 0), 5)[..., None]; f = f * (1 - still)      # the face is never bent: bend.py has already moved the shape to fit it
        chk = cv2.remap(rgb, gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR); chk[es > 95] = (60, 60, 255); chk[~m] = 235; cv2.imwrite(S + f'{who}-lines-{nme}.png', chk)
        u, zz = cam(pos, q, sg); u = (u * H).astype(np.float32); s = u + look(f, u); c = look(rgb, s, cv2.INTER_CUBIC); Dm = np.where(m, D, -9).astype(np.float32); iy, ix = np.clip(u[:, 1].astype(int), 0, H - 1), np.clip(u[:, 0].astype(int), 0, H - 1); top = cv2.dilate(Dm, np.ones((3, 3)))[iy, ix]; vis = (zz > Dm[iy, ix] - .007) & (top - zz < .03)
        beside = cv2.dilate((jump > .013).astype(np.uint8), np.ones((R.get('shy', 5),) * 2))[iy, ix] > 0; nz = np.clip(nor[:, 2] * sg, 0, 1); inside = look(cv2.dilate(a.astype(np.uint8), np.ones((9, 9))), s) > .5; r = (np.where(vis & inside, np.clip((nz - .15) / .45, 0, 1), 0) * np.where(beside, .25, 1)).astype(np.float32); t = r > rel; col[t], rel[t] = c[t], r[t]
    return np.clip(col, 0, 255), rel

def ears(pos, m, nor, tint):   # a hollow in each ear (skull.py made them), darker and redder than the rest
    for sd in (1, -1):
        q = np.where(m & (pos[:, 0] * sd > 0))[0]
        if len(q) < 50: continue
        P = pos[q]; P = P - (P.max(0) + P.min(0)) / 2; h = np.ptp(P[:, 1]) / 2; ax = np.array([np.sin(np.radians(38)) * sd, 0, -np.cos(np.radians(38))]); out = np.array([np.cos(np.radians(38)) * sd, 0, np.sin(np.radians(38))]); y = P[:, 1] / h; x = P @ ax; mid = np.array([np.median(x[np.abs(y - t) < .12]) if (np.abs(y - t) < .12).any() else 0 for t in np.linspace(-.9, .9, 10)]); x = (x - np.interp(y, np.linspace(-.9, .9, 10), mid)) / (h * .56); r = np.hypot(x, y); front = np.clip((nor[q] @ out - .1) / .3, 0, 1); s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
        hole = s(.72, .52, np.hypot(x * 1.05 + .10, y * .96 - .08)) * front; fold = np.exp(-((np.hypot(x + .02, y - .10) - .36) / .07) ** 2) * s(.35, -.1, y * .4 + x) * front; k = np.clip(hole * .85 - fold * .35 * hole, 0, 1)[:, None]; tint[q] *= 1 - k * (1 - np.array([.40, .46, .62], np.float32))
class E: pass
def main(name):
    import recipes_off; who = name + '-off'; R = recipes_off.WHO[name]; C = json.load(open(S + who + '-cam.json')); d = np.load(S + who + '-mid.npz'); V, F = d['V'], d['F'].astype(int); HOOD = d['skin'] if 'skin' in d and len(d['skin']) else None; MADE = d['parts'] if 'parts' in d else np.zeros(len(F), int)
    if 'shape' in R: V, F = R['shape'](V, F, 'mid')
    g = trimesh.load(S + who + '-mesh.glb', force='mesh', process=False); VL, FL, NL = np.array(g.vertices, float), np.array(g.faces), np.array(g.vertex_normals, float)
    if 'shape' in R: VL, FL, NL = R['shape'](VL, FL, 'thin', NL)
    N = norms(V, F); fnn, area = flat(V, F); fc = V[F].mean(1); key = f"{V.sum():.6f} {VL.sum():.6f} {R['face']} {R.get('reach')} {C}"; kept = S + who + '-kept.npz'; old = np.load(kept, allow_pickle=True) if os.path.exists(kept) and not os.environ.get('FRESH') else None
    if old is None or str(old['key']) != key:
        vm, F2, uv = unfold(VL, FL, NL, R, C, who); V2, N2 = VL[vm], NL[vm]; _, I, B = raster(uv * T, np.zeros(len(uv)), F2, T, T); ok = I >= 0; tri = F2[I[ok]]; b = B[ok][..., None]; pos = (V2[tri] * b).sum(1); nor = (N2[tri] * b).sum(1); nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9
        n = len(pos); fid = np.zeros(n, int); bar = np.zeros((n, 3), np.float32); PT, PL = (d['parts'], np.load(S + who + '-mesh-parts.npz')['parts']) if 'parts' in d else (np.zeros(len(F), int), np.zeros(len(FL), int)); po = PL[I[ok]]; jobs = [(pt, np.where(PT == pt)[0], q) for pt in np.unique(PL) for w_ in [np.where(po == pt)[0]] for q in np.array_split(w_, len(w_) // 200000 + 1) if len(q)]; trees = {pt: cKDTree(fc[f_]) for pt, f_, _ in jobs}
        for pt, only_, i in jobs:      # a spot on a lock asks the finer lock, never the face under it (skull.py says which is which)
            P, Nn = pos[i], nor[i]; _, j = trees[pt].query(P, k=min(10, len(only_)), workers=3); j = only_[j]; best = np.full(len(P), 1e9)
            for k in range(j.shape[1]):
                f = j[:, k]; dd, bb = nearest(P, V[F[f, 0]], V[F[f, 1]], V[F[f, 2]]); dd = dd + .006 * np.clip(.35 - (fnn[f] * Nn).sum(1), 0, 2); u = dd < best; best[u] = dd[u]; fid[i[u]] = f[u]; bar[i[u]] = bb[u]
        said('spots', n); col, rel = lay(who, V, F, N, pos, nor, C, R); said('pictures, seen well', round(float((rel > .45).mean()), 2)); ao = sky(V, F, N); said('light')
        np.savez(kept, key=key, vm=vm, F2=F2, uv=uv, I=I, pos=pos, nor=nor, fid=fid, bar=bar, col=col, rel=rel, ao=ao); old = np.load(kept)
    vm, F2, uv, I, pos, nor, fid, bar, col, rel, ao = [old[k] for k in ('vm', 'F2', 'uv', 'I', 'pos', 'nor', 'fid', 'bar', 'col', 'rel', 'ao')]; ok = I >= 0; V2, N2 = VL[vm], NL[vm]
    # ---- the colours ----
    names = list(R['colours']); hexes = np.array([[int(h[i:i + 2], 16) for i in (5, 3, 1)] for h in R['colours'].values()], np.uint8); lab_ = lambda a: cv2.cvtColor(np.asarray(a).reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB)[0].astype(np.float32); LW = R.get('light', .55); SEE, OF = [], []
    for i_, k_ in enumerate(names):
        for h in R.get('sees', {}).get(k_, [R['colours'][k_]]): SEE.append([int(h[j:j + 2], 16) for j in (5, 3, 1)]); OF.append(i_)
    PAL, OF = lab_(np.array(SEE, np.uint8)), np.array(OF)
    L = lab_(col); D = np.stack([(LW * (L[:, 0] - p[0])) ** 2 + (L[:, 1] - p[1]) ** 2 * 1.5 + (L[:, 2] - p[2]) ** 2 * 1.5 for p in PAL], 1); pic = np.where(rel > .02, OF[D.argmin(1)], -1); n = len(names); ID = names.index
    # ---- what is each face made of? the picture votes, neighbours without an edge between them agree, a sharp edge lets them differ ----
    vote = np.zeros((len(F), n)); cnt = np.bincount(fid, minlength=len(F)).clip(1); q = (rel > .12) & (pic >= 0); np.add.at(vote, (fid[q], pic[q]), rel[q]); vote *= (area * 2 / cnt)[:, None]
    for nm, where in R.get('only', {}).items(): vote[~where(fc), ID(nm)] = -1e3
    bad = vote < -1; vote[bad] = 0; cost = vote.sum(1, keepdims=True) - vote + np.where(bad, 1e3, 0)
    e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); fi = np.tile(np.arange(len(F)), 3); o = np.lexsort(e.T); e, fi = e[o], fi[o]; k = (e[1:] == e[:-1]).all(1); a, b, ev = fi[:-1][k], fi[1:][k], e[:-1][k]; ln = np.linalg.norm(V[ev[:, 0]] - V[ev[:, 1]], axis=1); ang = np.degrees(np.arccos(np.clip((fnn[a] * fnn[b]).sum(1), -1, 1))); dent = ((fc[b] - fc[a]) * fnn[a]).sum(1) > 0
    hold = np.interp(ang, [5, 16, 36], [1, .3, .06]) * np.where(dent & (ang > 12), .4, 1); w = ln * hold * R.get('glue', .02); A, B_, W_ = np.r_[a, b], np.r_[b, a], np.r_[w, w][:, None]; m_ = len(a); rv = np.r_[np.arange(m_, 2 * m_), np.arange(m_)]
    def settle(cost, turns=120):
        msg = np.zeros((2 * m_, n)); add = lambda: cost + np.stack([np.bincount(B_, msg[:, c], minlength=len(F)) for c in range(n)], 1)
        for _ in range(turns): h = add()[A] - msg[rv]; new = np.minimum(h, h.min(1, keepdims=True) + W_); new -= new.min(1, keepdims=True); msg = .5 * msg + .5 * new
        return add().argmin(1)
    lab = settle(cost); told = np.zeros(len(F), bool); said('materials', {names[k]: int(v) for k, v in enumerate(np.bincount(lab, minlength=n))})
    pj = ang < R.get('crease', 14); pat = connected_components(coo_matrix((np.ones(pj.sum()), (a[pj], b[pj])), shape=(len(F),) * 2), directed=False)[1]
    # ---- by hand ----
    AX = {'f': lambda p: (p[:, 0], p[:, 2]), 'b': lambda p: (p[:, 0], -p[:, 2]), 'r': lambda p: (p[:, 2], p[:, 0]), 'l': lambda p: (p[:, 2], -p[:, 0]), 't': lambda p: (p[:, 0], p[:, 1]), 'u': lambda p: (p[:, 0], -p[:, 1])}; seen_ = {}; up = lambda v, p: p[:, 2] if v in 'tu' else p[:, 1]
    def visible(v, p, slack=.006):   # which spots can be seen from that side. Sides are f b r(+x) l(-x) t(op) u(nder)
        k = 1000
        if v not in seen_: x, z = AX[v](V); seen_[v] = raster(np.stack([(x + .5) * k, (up(v, V) + .5) * k], -1), z, F, k, k)[0]
        x, z = AX[v](p); return z > cv2.erode(seen_[v].astype(np.float32), np.ones((3, 3)))[np.clip(((up(v, p) + .5) * k).astype(int), 0, k - 1), np.clip(((x + .5) * k).astype(int), 0, k - 1)] - slack
    def inside_poly(q, poly):
        poly = np.array(poly, float); x, y = q; r = np.zeros(len(x), bool); j = len(poly) - 1
        for i in range(len(poly)): (xi, yi), (xj, yj) = poly[i], poly[j]; r ^= ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi); j = i
        return r
    def lasso(v, poly, P=None, deep=False): P = pos if P is None else P; q = inside_poly((AX[v](P)[0], up(v, P)), poly); q[q] = True if deep else visible(v, P[q]); return q
    nb = [[] for _ in range(len(F))]
    for i_, (p_, q_) in enumerate(zip(a, b)): nb[p_].append((q_, ang[i_], dent[i_])); nb[q_].append((p_, ang[i_], dent[i_]))
    def at_(v, x, y):   # the face you'd touch, poking the shape there from that side
        X, Z = AX[v](V); P = np.stack([X, up(v, V)], -1); T_ = P[F]; k = np.where((T_[..., 0].min(1) <= x) & (T_[..., 0].max(1) >= x) & (T_[..., 1].min(1) <= y) & (T_[..., 1].max(1) >= y))[0]; best, bz = -1, -9
        for f in k:
            t = T_[f]; d = (t[1, 1] - t[2, 1]) * (t[0, 0] - t[2, 0]) + (t[2, 0] - t[1, 0]) * (t[0, 1] - t[2, 1])
            if abs(d) < 1e-14: continue
            w0 = ((t[1, 1] - t[2, 1]) * (x - t[2, 0]) + (t[2, 0] - t[1, 0]) * (y - t[2, 1])) / d; w1 = ((t[2, 1] - t[0, 1]) * (x - t[2, 0]) + (t[0, 0] - t[2, 0]) * (y - t[2, 1])) / d
            if min(w0, w1, 1 - w0 - w1) >= -1e-6: z = w0 * Z[F[f, 0]] + w1 * Z[F[f, 1]] + (1 - w0 - w1) * Z[F[f, 2]]; best, bz = (f, z) if z > bz else (best, bz)
        return best
    def bucket(v, x, y, name=None, deg=14, box=None, stay=False):   # a tin of paint tipped out there: runs until it meets an edge sharper than deg. box: (x0, x1, y0, y1, z0, z1) it can't leave. stay: keep to what is that colour already
        f0 = at_(v, x, y); m = np.zeros(len(F), bool)
        if f0 < 0: print('  nothing there', v, x, y); return m
        k = np.ones(len(F), bool) if box is None else np.all([(fc[:, i // 2] >= box[i]) if i % 2 == 0 else (fc[:, i // 2] <= box[i]) for i in range(6) if box[i] is not None], 0)
        if stay: k &= lab == lab[f0]
        q = [f0]; m[f0] = True
        while q:
            for g_, d_, dn in nb[q.pop()]:
                if not m[g_] and d_ < deg and k[g_]: m[g_] = True; q.append(g_)
        if name: lab[m] = ID(name)
        return m
    def crumbs(size, keep=(), where=None):   # specks smaller than size take the colour round them
        kp = [ID(k) for k in keep]
        for go in range(5):
            same = lab[a] == lab[b]; _, cc = connected_components(coo_matrix((np.ones(same.sum()), (a[same], b[same])), shape=(len(F), len(F))), directed=False); ar = np.bincount(cc, area); sm = (ar[cc] < size) & ~np.isin(lab, kp)
            if where is not None: sm &= where
            if not sm.any(): return
            vt = np.zeros((cc.max() + 1, n)); d_ = ~same; np.add.at(vt, (cc[a[d_]], lab[b[d_]]), ln[d_]); np.add.at(vt, (cc[b[d_]], lab[a[d_]]), ln[d_]); order = sm & (vt.max(1) > 0)[cc]
            if not order.any(): return
            lab[order] = vt.argmax(1)[cc[order]]
    e_ = E(); e_.__dict__.update(names=names, V=V, F=F, N=N, pat=pat, pos=pos, nor=nor, fid=fid, col=col, rel=rel, pic=pic, fc=fc, fn=fnn, area=area, lab=lab, a=a, b=b, ang=ang, dent=dent, ln=ln, at=at_, bucket=bucket, visible=visible, lasso=lasso, inside=inside_poly, crumbs=crumbs, vote=vote, set=lambda m, name: (lab.__setitem__(m, ID(name)), told.__setitem__(m, True)), is_=lambda *w: np.isin(lab, [ID(k) for k in w]), part=np.zeros(len(F), int), prt=np.zeros(len(pos), int), main=0, C=C, who=who, S=S, thin=(V2, F2, uv))
    if 'pieces' in R:       # roughly what's what, by hand (E.set). Then everything settles again, so the joins jump to the nearest sculpted edge
        R['pieces'](e_); diff = lab[a] != lab[b]; ring = np.full(len(F), 5); ring[a[diff]] = 0; ring[b[diff]] = 0
        for k_ in range(1, 5):
            for p_, q_ in ((a, b), (b, a)): ring[q_[(ring[p_] == k_ - 1) & (ring[q_] > k_)]] = k_
        c2 = cost.copy(); sure = area * 2 * np.array([.06, .2, .5, 1., 1.4, 1.5])[ring]; c2[told] = (sure[:, None] * (np.arange(n) != lab[:, None]))[told]; lab[:] = settle(c2)
    told[:] = False
    if HOOD is not None:    # the head was cut into skin and hair by hand (bend.py), down to the chin. px: where each face is in the 900 squares of heads.py
        import faces_off; x0_, y0_, sc_ = faces_off.scale(who[:-4]); H_ = cv2.imread(S + who + '-front.png', -1).shape[0]; at9 = lambda p: (cam(p, C['front'], 1)[0] * H_ - [x0_, y0_]) * sc_; e_.px, e_.PX = at9(fc), at9(pos); chin = max(q[1] for q in faces_off.WHO[who[:-4]]['face']) - 6; in_ = (e_.px[:, 1] < chin) & (e_.px[:, 1] > -60) & (np.abs(fc[:, 0]) < .13) & (fc[:, 2] > -.06); lab[HOOD & in_] = ID('skin'); lab[~HOOD & in_ & (lab == ID('skin'))] = ID('hair'); PT = MADE; lab[(PT == 2) | (PT == 4)] = ID('skin'); lab[PT == 3] = ID('hair'); lab[PT == 5] = ID('dark') if 'dark' in names else lab[PT == 5]; e_.parts = PT; e_.hood = HOOD & in_; e_.head = in_
    if 'fix' in R: R['fix'](e_)             # exactly this and no further
    crumbs(R.get('crumb', 2.5e-5), [k for k in R.get('keep', ('metal',)) if k in names]); said('settled', {names[k]: int(v) for k, v in enumerate(np.bincount(lab, minlength=n))})
    # ---- spots: the face they're on decides. Where two materials meet on a smooth curve the picture may draw the line; then the line is rounded off ----
    cls = lab[fid].copy(); edge = lab[a] != lab[b]; mids = np.concatenate([V[ev[edge, 0]] * (1 - t) + V[ev[edge, 1]] * t for t in (0, .5, 1)]); sm_ = np.tile(ang[edge] < 14, 3); prs = np.tile(np.stack([lab[a[edge]], lab[b[edge]]], 1), (3, 1)); dl, il = cKDTree(mids).query(pos, distance_upper_bound=.011, workers=3); nr = np.isfinite(dl); fixed = np.zeros(len(pos), bool); il = np.where(nr, il, 0)
    if 'draw' in R: q = nr & (rel > .3) & ((prs[il, 0] == pic) | (prs[il, 1] == pic)) & R['draw'](pos); cls[q] = pic[q]
    for v_, poly_, mats_ in R.get('see', []): q = lasso(v_, poly_) & (rel > .22) & np.isin(pic, [ID(c) for c in mats_]) & np.isin(cls, [ID(c) for c in mats_]); cls[q] = pic[q]; fixed[q] = True
    if fixed.any():       # and their edges tidied, very finely
        q = np.where(fixed)[0]; d, i = cKDTree(pos[q]).query(pos[q], k=16, workers=3); ww = np.exp(-(d / R.get('fine', .0016)) ** 2); vt = np.zeros((len(q), n)); [np.add.at(vt, (np.arange(len(q)), cls[q][i[:, k]]), ww[:, k]) for k in range(16)]; cls[q] = vt.argmax(1)
    if 'flat' in R:       # smooth cloth with a pattern on it: nothing but the picture knows where that goes
        for where, two in R['flat']: q = where(pos) & np.isin(cls, [ID(c) for c in two]) & np.isin(pic, [ID(c) for c in two]) & (rel > .25); cls[q] = pic[q]; nr |= where(pos) & np.isin(cls, [ID(c) for c in two])
    nr &= ~fixed
    pick = np.arange(0, len(pos), max(1, len(pos) // 600000)); tr = cKDTree(pos[pick]); q = np.where(nr)[0]
    for rd in R.get('round', (.006, .0045)):
        d, i = tr.query(pos[q], k=24, workers=3, distance_upper_bound=rd * 1.6); no = ~np.isfinite(d); j = pick[np.where(no, 0, i)]; no |= (nor[j] * nor[q][:, None]).sum(-1) < .3; ww = np.where(no, 0, np.exp(-(d / rd) ** 2)); vt = np.zeros((len(q), n)); [np.add.at(vt, (np.arange(len(q)), cls[j[:, k]]), ww[:, k]) for k in range(24)]; cls[q] = np.where(vt.max(1) > 0, vt.argmax(1), cls[q])
    tint = np.ones((len(pos), 3), np.float32); own_c = np.full((len(pos), 3), np.nan, np.float32); e_.cls, e_.tint, e_.colour, e_.hexes, e_.made, e_.asis = cls, tint, own_c, hexes, MADE[fid], np.zeros(len(pos), np.float32); e_.paint = lambda m, name: cls.__setitem__(m, ID(name)); e_.on = lambda *w: np.isin(cls, [ID(k) for k in w])
    def decal(v, cx, cy, w, art, turn=0, sel=None):   # a drawing put on by hand, square on to the surface there. art: h x w x 4 (BGR, see-through)
        f_ = at_(v, cx, cy); X, Z = AX[v](V); t_ = F[f_]; M = np.stack([np.r_[X[t_]], up(v, V)[t_], np.ones(3)]); p0 = np.linalg.solve(M, [cx, cy, 1.]) @ V[t_]; near = (np.linalg.norm(pos - p0, axis=1) < w * .45) & ((nor @ fnn[f_]) > .5); N0 = nor[near].mean(0); N0 /= np.linalg.norm(N0); U_ = np.array([0, 1., 0]) if v not in 'tu' else np.array([0, 0, -1.]); Y_ = U_ - N0 * (U_ @ N0); Y_ /= np.linalg.norm(Y_); X_ = np.cross(Y_, N0); r_ = pos - p0
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn)); dx, dy = r_ @ X_, r_ @ Y_; h_ = art.shape[0] / art.shape[1]; u, t = (c * dx + s * dy) / w + .5, .5 * h_ - (-s * dx + c * dy) / w; q = (u > 0) & (u < 1) & (t > 0) & (t < h_) & (np.abs(r_ @ N0) < w * .6) & (nor @ N0 > .25)
        if sel is not None: q &= sel
        k = art.shape[1]; s_ = look(art, (np.stack([u, t], -1)[q] * k).astype(np.float32)); al = s_[:, 3:] / 255; idx = np.where(q)[0]; base = np.where(np.isnan(own_c[idx]), hexes[cls[idx]].astype(np.float32), own_c[idx]); hit = al[:, 0] > .02; own_c[idx[hit]] = (base * (1 - al) + s_[:, :3] * al)[hit]
    e_.decal = decal
    ears(pos, MADE[fid] == 4, nor, tint)
    if 'spots' in R: R['spots'](e_)         # single spots: E.cls, E.colour, E.decal
    # ---- folds, stitches and strands: the picture's own, laid over the plain colour. How light each dot is against the average of the same stuff near it, so nothing changes where the front picture ends and the back one starts ----
    lum = lab_(col)[:, 0]; ratio = np.ones(len(pos), np.float32); hue = np.zeros((len(pos), 2), np.float32); DC = np.stack([D[:, OF == k].min(1) for k in range(n)], 1); same = np.sqrt(np.take_along_axis(DC, cls[:, None], 1)[:, 0]) < np.sqrt(DC.min(1)) + R.get('near', 9); al_ = np.clip((rel - .12) / .45, 0, 1); al_ = al_ * al_ * (3 - 2 * al_) * same; sk1 = np.isin(cls, [ID(c) for c in R.get('plain', ['skin'])]); al_[sk1] *= np.where(np.abs(pos[sk1, 0]) > .12, .6, 0); al_ *= 1 - e_.asis; from scipy.ndimage import gaussian_filter, map_coordinates; ab = lab_(col)[:, 1:]
    for l_ in np.unique(cls):
        for sd in (1, -1):
            q = np.where((cls == l_) & (nor[:, 2] * sd > 0))[0]; g_ = q[al_[q] > .2]
            if len(g_) < 50: al_[q] *= 0; continue
            lo_ = pos[q].min(0) - .06; cell = .008; sh_ = ((pos[q].max(0) + .06 - lo_) / cell).astype(int) + 2; ix_ = ((pos[g_] - lo_) / cell).round().astype(int); w0 = np.zeros(sh_); fl_ = [np.zeros(sh_) for _ in range(3)]; tt = tuple(ix_.T); np.add.at(w0, tt, al_[g_])
            for f_, v_ in zip(fl_, (lum[g_], ab[g_, 0], ab[g_, 1])): np.add.at(f_, tt, al_[g_] * v_)
            sg = R.get('fold', .024) / cell; W0 = gaussian_filter(w0, sg) + 1e-6; at3 = ((pos[q] - lo_) / cell).T; mean = [map_coordinates(gaussian_filter(f_, sg), at3, order=1) / map_coordinates(W0, at3, order=1) for f_ in fl_]; ratio[q] = (lum[q] + 14) / (np.maximum(mean[0], 1) + 14); hue[q] = np.stack([ab[q, 0] - mean[1], ab[q, 1] - mean[2]], 1)
    amount = R.get('detail', .9); ratio = np.clip(ratio, .5, 1.75) ** (amount * 1.25); ratio = np.where(ratio > 1, 1 + (ratio - 1) * R.get('shine', .55), ratio); ratio = 1 + (ratio - 1) * al_
    # ---- colour: the material, times light and shade ----
    aot = (ao[F[fid]] * bar).sum(1); hx = hexes.astype(np.float32); base = hx[cls].copy(); q = ~np.isnan(own_c[:, 0]); base[q] = own_c[q]; sg_ = np.where(dent, -1, 1) * np.clip(ang, 0, 70) / 70 * ln; cu, cw = np.zeros(len(V)), np.zeros(len(V))
    for t in (0, 1): np.add.at(cu, ev[:, t], sg_); np.add.at(cw, ev[:, t], ln)
    cu = cu / (cw + 1e-9); cu = cu * .4 + .6 * np.bincount(np.r_[ev[:, 0], ev[:, 1]], np.r_[cu[ev[:, 1]], cu[ev[:, 0]]], len(V)) / np.maximum(np.bincount(np.r_[ev[:, 0], ev[:, 1]], minlength=len(V)), 1); cut = (cu[F[fid]] * bar).sum(1) * 1.9; plain = e_.on(*[c for c in R.get('plain', ['skin'])])
    shade = (.50 + .54 * np.clip(aot * 1.22, 0, 1) ** .85) * (1 + .07 * nor[:, 1] + .03 * nor[:, 2]) * (1 + np.where(plain, .05, .34) * np.clip(cut, -.4, .4)); warm = np.array([1.12, 1.0, .96], np.float32); cool = warm ** np.clip(1 - shade, 0, .5)[:, None]; sk = e_.on('skin')[:, None]; cool = np.where(sk, np.array([.80, .90, 1.02], np.float32) ** (np.clip(1 - shade, 0, .6)[:, None] * 1.4), cool)     # skin goes warm in the shade, everything else goes cool
    shade = shade + (np.maximum(shade, .93) - shade) * e_.asis * .55      # the picture has shadows of its own already
    c = base * shade[:, None] * cool * tint * ratio[:, None]; tex = np.zeros((T, T, 3), np.float32); tex[ok] = np.clip(c, 0, 255)
    # where skin meets hair or a collar, the last little bit of skin takes the other's colour, darker, or the graphics card gives the hair a skin-coloured edge
    sk_ = ID('skin'); bare = np.zeros((T, T), bool); bare[ok] = cls == sk_; other = ok & ~bare; d_, i_ = cv2.distanceTransformWithLabels((~other).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); wh = np.zeros((T, T, 3), np.float32); wh[ok] = pos; l3 = np.zeros((i_.max() + 1, 3), np.float32); l3[i_[other]] = wh[other]; m_t = bare & (d_ < T / 640); m_t[m_t] = np.linalg.norm(l3[i_[m_t]] - wh[m_t], axis=1) < .006; lt = np.zeros((i_.max() + 1, 3), np.float32); lt[i_[other]] = tex[other]; tex[m_t] = lt[i_[m_t]] * .82
    hole = (~ok).astype(np.uint8); _, ix = cv2.distanceTransformWithLabels(hole, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[:2]; lut = np.zeros((ix.max() + 1, 3), np.float32); lut[ix[ok]] = tex[ok]; tex = lut[ix]
    # what each thin face is mostly made of, for joint.py. One too small to have a spot of its own asks the fine shape, and is pointed at a clean dot of that colour
    nf = len(F2); vt = np.zeros((nf, n)); np.add.at(vt, (I[ok], cls), 1); has = vt.sum(1) > 0; low = vt.argmax(1); mc = V2[F2].mean(1); j = cKDTree(fc).query(mc[~has])[1] if (~has).any() else []; low[~has] = lab[j] if len(j) else 0; F2 = F2.copy(); new = 0
    for l_ in np.unique(low[~has]) if (~has).any() else []:
        k_ = np.where(cls == l_)[0]; dots = np.stack(np.where(ok)[::-1], 1)
        if not len(k_): continue
        fs = np.where(~has & (low == l_))[0]; hit_ = k_[cKDTree(pos[k_]).query(mc[fs])[1]]; n0 = len(uv); V2 = np.vstack([V2, V2[F2[fs]].reshape(-1, 3)]); N2 = np.vstack([N2, N2[F2[fs]].reshape(-1, 3)]); uv = np.vstack([uv, np.repeat((dots[hit_] + .5) / T, 3, 0).astype(uv.dtype)]); F2[fs] = n0 + np.arange(len(fs) * 3).reshape(-1, 3); new += len(fs)
    cv2.imwrite(S + who + '-tex.png', tex.astype(np.uint8)); fl = np.zeros((T, T, 3), np.float32); fl[ok] = hx[cls]; lut[ix[ok]] = fl[ok]; cv2.imwrite(S + who + '-flat.png', lut[ix].astype(np.uint8)); np.savez(S + who + '-baked.npz', V=V2, N=N2, F=F2, uv=uv, part=np.zeros(len(V2), int), pat=np.zeros(nf, int), made=np.load(S + who + '-mesh-parts.npz')['parts'], lab=low, names=np.array(names))
    m = trimesh.Trimesh(V2, F2, vertex_normals=N2, process=False, visual=trimesh.visual.TextureVisuals(uv=np.stack([uv[:, 0], 1 - uv[:, 1]], -1), material=trimesh.visual.material.PBRMaterial(baseColorTexture=__import__('PIL.Image').Image.open(S + who + '-tex.png')))); m.export(S + who + '-col.glb'); said('done,', new, 'pointed at a clean dot')
if __name__ == '__main__': main(sys.argv[1])
