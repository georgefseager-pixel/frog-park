# The squad's weapons: built and painted here by hand, from what they're carrying in George's approved armour pictures.   python3 guns.py [name…]   writes src/models/guns.bin and guns.webp
# Every gun points along +z, up is +y and its left side is +x. Most of it is the same on both sides, so only the left half is made and painted, and the game gets that half twice
import json, os, struct, sys, time, numpy as np, cv2, xatlas; from scipy.spatial import cKDTree; from lib3 import raster
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../../models/'; T = 640; hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
K, L, M, D, RUB, BRASS = '#2d2931', '#4a4550', '#8d868f', '#121015', '#1d1a20', '#b98a3c'

# ---- shapes ----
def ears(P):   # triangles for a flat outline
    P = np.asarray(P, float); ix = list(range(len(P))); out = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(ix) > 3:
        best = None
        for i in range(len(ix)):
            a, b, c = ix[i - 1], ix[i], ix[(i + 1) % len(ix)]; s = cr(P[a], P[b], P[c])
            if s <= 1e-12 or any(cr(P[a], P[b], P[q]) >= -1e-12 and cr(P[b], P[c], P[q]) >= -1e-12 and cr(P[c], P[a], P[q]) >= -1e-12 for q in ix if q not in (a, b, c) and not any(np.allclose(P[q], P[o]) for o in (a, b, c))): continue
            q = s / (np.linalg.norm(P[a] - P[c]) + 1e-9)
            if best is None or q > best[0]: best = (q, i, (a, b, c))
        if best is None: ix.pop(); continue
        out.append(best[2]); ix.pop(best[1])
    out.append(tuple(ix)); return out
def ccw(P): P = [tuple(p) for p in P]; a = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))); return P if a > 0 else P[::-1]
def inset(P, b):
    P = np.asarray(P, float); n = len(P); out = []
    for i in range(n):
        u, v = P[i] - P[i - 1], P[(i + 1) % n] - P[i]; u /= np.linalg.norm(u) + 1e-12; v /= np.linalg.norm(v) + 1e-12; nu, nv = np.array([-u[1], u[0]]), np.array([-v[1], v[0]]); m = nu + nv; out.append(P[i] + m / max(m @ nu, .35) * b)
    return np.array(out)
class Gun:
    def __init__(s, trim, **o): s.trim = trim; s.o = o; s.V, s.F, s.part, s.one, s.names, s.mat, s.slide = [], [], [], [], [], [], []; s.marks = []; s.n = 0
    def put(s, name, mat, V, F, one=False, slide=False):   # one: only there once. slide: the bit that moves when it's fired
        V = np.asarray(V, float); s.V.append(V); s.F.append(np.asarray(F, int) + s.n); s.n += len(V); s.part += [len(s.names)] * len(F); s.one += [one] * len(F); s.slide += [slide] * len(F); s.names.append(name); s.mat.append(mat); return s
    # an outline in (z, y), w wide, with its edges shaved off. x: how far to the left it sits, for something that's on both sides
    def slab(s, name, mat, P, w, b=.006, x=None, hole=None, **o):
        P = np.array(ccw(P)); hs = [np.array(ccw(h)[::-1]) for h in (hole or [])]; rings = lambda b_: (inset(P, b_), [inset(h, b_) for h in hs]); full = x is not None or o.get('one'); xs = [(0, 0), (w / 2 - b, 0), (w / 2, b)] if not full else [(-w / 2, b), (-w / 2 + b, 0), (w / 2 - b, 0), (w / 2, b)]; V, F = [], []; base = []
        for px, pb in xs:
            o_, h_ = rings(pb); base.append([]);
            for r in [o_, *h_]: base[-1].append(len(V)); V += [((x or 0) + px, q[1], q[0]) for q in r]
        for a in range(len(xs) - 1):
            for k, r in enumerate([P, *hs]):
                n = len(r)
                for i in range(n): j = (i + 1) % n; A, B, C, E = base[a][k] + i, base[a][k] + j, base[a + 1][k] + j, base[a + 1][k] + i; F += [(A, B, C), (A, C, E)]
        def cap(level, flip):
            o_, h_ = rings(xs[level][1]); idx = list(range(len(o_))); pts = list(map(tuple, o_)); ids = [base[level][0] + i for i in idx]
            for k, h in enumerate(h_):   # a cut from the outline to the hole
                d = np.array([[np.hypot(*(np.array(p) - q)) for q in h] for p in pts]); i, j = np.unravel_index(d.argmin(), d.shape); n = len(h); hp = [tuple(h[(j + t) % n]) for t in range(n + 1)]; hi = [base[level][k + 1] + (j + t) % n for t in range(n + 1)]; pts = pts[:i + 1] + hp + pts[i:]; ids = ids[:i + 1] + hi + ids[i:]
            for t in ears(pts): t = [ids[q] for q in t]; F.append(tuple(t[::-1]) if flip else tuple(t))
        cap(len(xs) - 1, False); full and cap(0, True)
        V = np.array(V); F = np.array(F); return s.put(name, mat, V, s.out(V, F), **o)
    def out(s, V, F):   # every triangle facing outwards (the shape is closed but for the cut down the middle)
        c = V[F]; n = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); vol = (c[:, 0] * n).sum(); mid = c.mean((0, 1)); vol = ((c[:, 0] - [0, mid[1], mid[2]]) * n).sum(); return F if vol > 0 else F[:, ::-1]
    # something round: prof is [(how far along, how wide)], along z unless told otherwise. at: where its middle is
    def turn(s, name, mat, prof, at=(0, 0, 0), n=16, axis='z', teeth=0, **o):
        half = abs(at[0]) < 1e-9 and axis != 'x' and not o.get('one'); m = n // 2 if half else n; V, F = [], []
        for k, (t, r) in enumerate(prof):
            for i in range(m + (1 if half else 0)):
                a = np.pi / 2 - i * 2 * np.pi / n; u, v = np.cos(a) * r, np.sin(a) * r; e = teeth * (i % 2) * (1 if k >= len(prof) - 2 - (prof[-1][1] == 0) and r > 0 else 0); V.append({'z': (at[0] + u, at[1] + v, at[2] + t - e), 'y': (at[0] + u, at[1] + t, at[2] + v), 'x': (at[0] + t, at[1] + v, at[2] + u)}[axis])
        w = m + (1 if half else 0)
        for k in range(len(prof) - 1):
            for i in range(m): j = i + 1 if half else (i + 1) % m; A, B, C, E = k * w + i, k * w + j, (k + 1) * w + j, (k + 1) * w + i; F += [(A, B, C), (A, C, E)]
        V = np.array(V); F = np.array(F); c = V[F]; F = F[np.linalg.norm(np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]), axis=1) > 1e-12]; return s.put(name, mat, V, s.out(V, F), **o)
    def rod(s, name, mat, z0, z1, r, y, n=14, b=.004, x=0, **o): return s.turn(name, mat, [(z0, 0), (z0, r - b), (z0 + b, r), (z1 - b, r), (z1, r - b), (z1, 0)], (x, y, 0), n, **o)
    def rail(s, z0, z1, y, w=.034, step=.026, h=.011):
        P = [(z0, y)]; z = z0
        while z < z1 - .004: P += [(z, y + h), (min(z + step * .55, z1), y + h), (min(z + step * .55, z1), y + h * .45), (min(z + step, z1), y + h * .45)]; z += step
        return s.slab('rail', K, P + [(z1, y)], w, .002)
    def bolt(s, z, y, x, r=.007): return s.turn('screw', M, [(0, 0), (0, r), (.003, r), (.005, r * .6), (.005, 0)], (x, y, z), 8, 'x')
    def mark(s, parts, colour, f, side=True): s.marks.append((parts, colour, f, side)); return s

# ---- painted marks, in (z, y) ----
def line(*pts, w=.0025):
    def f(p):
        d = np.full(len(p), 9.)
        for a, b in zip(pts, pts[1:]): a, b = np.array(a), np.array(b); t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * (b - a), axis=1))
        return np.clip((w / 2 - d) / .0008 + .5, 0, 1)
    return f
def shape(*P):
    P = np.array(ccw(P))
    def f(p):
        d = np.full(len(p), 9.); ins = np.zeros(len(p), bool)
        for i in range(len(P)): a, b = P[i - 1], P[i]; t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)); k = (a[1] > p[:, 1]) != (b[1] > p[:, 1]); ins ^= k & (p[:, 0] < (b[0] - a[0]) * (p[:, 1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
        return np.clip(np.where(ins, d, -d) / .0008 + .5, 0, 1)
    return f
def slot(z0, z1, y, r=.006): return line((z0 + r, y), (z1 - r, y), w=r * 2)
def slash(z, y0, y1, w, lean): return shape((z, y0), (z + w, y0), (z + w + lean, y1), (z + lean, y1))

# ---- the guns ----
G = {}
def guard(g, z0, z1, y, d=.036): return g.slab('guard', K, [(z0, y), (z1, y), (z1 - .004, y - d), (z0 + .012, y - d - .003)], .014, .002, hole=[[(z0 + .008, y - .004), (z1 - .008, y - .004), (z1 - .011, y - d + .008), (z0 + .018, y - d + .005)]]).slab('trigger', M, [(z0 + .03, y), (z0 + .044, y), (z0 + .036, y - .025), (z0 + .028, y - .022)], .008, .001)
def grip(g, z, y, w=.044, h=.115, lean=.042, mat=RUB):
    g.slab('grip', mat, [(z - .03, y), (z + .026, y), (z + .024, y - .02), (z - lean + .022, y - h), (z - lean - .036, y - h + .006), (z - .034, y - .03)], w, .009)
    for k in range(5): t = .032 + k * .014; g.mark(['grip'], '#4a4550', line((z - lean * t / h - .024, y - t), (z - lean * t / h + .012, y - t - .004), w=.003))
    return g

def shotgun():   # Rae's: a pump for doors. Worn grey with her red, like her armour
    R = '#b3261f'; g = Gun(R, grip=[[0, -.052, -.03], [0, -.026, .27]], tip=.6, sight=.118, eject=[-.036, .05, .07], slide=-.085, how='pump')
    g.slab('body', L, [(-.12, -.012), (-.12, .062), (-.095, .088), (.15, .088), (.172, .074), (.172, -.012), (.12, -.024), (.02, -.03)], .074, .009)
    g.rod('barrel', '#5d5863', .15, .56, .025, .062, 16); g.turn('muzzle', K, [(.47, .028), (.478, .04), (.555, .04), (.6, .037), (.6, .024), (.56, .022), (.56, 0)], (0, .062, 0), 16, teeth=.016)
    g.rod('tube', L, .15, .45, .02, .014, 14); g.turn('cap', M, [(.438, .02), (.442, .0255), (.466, .0255), (.472, .02), (.472, 0)], (0, .014, 0), 14)
    g.slab('clamp', K, [(.405, -.008), (.405, .09), (.428, .09), (.428, -.008)], .05, .004)
    P = [(.205, -.026), (.205, .034)]; g.slab('pump', R, [(.2, -.02), (.2, .03), (.212, .04), (.375, .04), (.388, .03), (.388, -.016), (.372, -.034), (.216, -.036)], .084, .012, slide=True)
    for k in range(6): g.slab('rib', RUB, [(.224 + k * .025, -.041), (.224 + k * .025, .033), (.234 + k * .025, .033), (.234 + k * .025, -.041)], .091, .004, slide=True)
    g.slab('shield', K, [(.18, .08), (.18, .098), (.39, .098), (.398, .09), (.398, .08)], .044, .007); [g.mark(['shield'], D, slot(z, z + .034, .091, .0042)) for z in (.195, .245, .295, .345)]
    g.slab('sight', K, [(-.075, .086), (-.07, .104), (-.045, .112), (-.02, .104), (-.012, .086)], .036, .003); g.slab('ears', K, [(-.054, .1), (-.054, .124), (-.04, .124), (-.04, .1)], .009, .002, x=.013); g.slab('bead', M, [(.512, .1), (.519, .121), (.529, .121), (.536, .1)], .01, .002); g.slab('dot', R, [(.518, .119), (.518, .126), (.53, .126), (.53, .119)], .012, .002)
    guard(grip(g, -.032, -.02), .0, .088, -.022)
    g.slab('stock', L, [(-.115, .064), (-.115, -.012), (-.165, -.026), (-.32, -.082), (-.325, .046), (-.2, .06)], .05, .01); g.slab('butt', RUB, [(-.318, -.086), (-.318, .05), (-.352, .046), (-.352, -.082)], .057, .008); g.slab('cheek', R, [(-.29, .046), (-.285, .062), (-.17, .072), (-.16, .054)], .054, .006)
    g.slab('strap', K, [(-.085, .004), (-.085, .028), (.045, .028), (.045, .004)], .006, .001, x=.041)
    for k in range(5): z = -.072 + k * .025; g.turn('shell', R, [(-.008, 0), (-.008, .0098), (.058, .0098), (.062, .007), (.062, 0)], (.0465, .0, z), 10, 'y'); g.turn('brass', BRASS, [(-.02, 0), (-.02, .0112), (-.006, .0112), (-.006, 0)], (.0465, .0, z), 10, 'y')
    g.bolt(.075, .0, .036); g.bolt(.142, .012, .036); g.mark(['body'], D, shape((.066, .036), (.066, .064), (.128, .064), (.128, .036))); g.mark(['body'], M, shape((.07, .04), (.07, .06), (.104, .06), (.104, .04))); g.mark(['body'], D, line((-.118, -.002), (.17, -.002), w=.002)); g.mark(['body'], R, shape((.136, .02), (.15, .02), (.15, .086), (.136, .086)))
    g.mark(['stock'], D, line((-.135, .044), (-.3, .03), w=.0025)); g.mark(['stock'], K, shape((-.15, .02), (-.28, .008), (-.28, -.045), (-.165, -.008))); return g

def rifle():   # Freddie's: long, neat and expensive
    C = '#7ab51d'; g = Gun(C, grip=[[0, -.052, -.05], [0, -.022, .3]], tip=.98, sight=.146, eject=[-.034, .05, .06], slide=-.07)
    g.slab('body', K, [(-.13, -.01), (-.13, .055), (-.11, .078), (.16, .078), (.17, .066), (.17, -.012), (.03, -.022)], .066, .008); g.rail(-.1, .16, .076); g.turn('guard8', K, [(.16, 0), (.16, .034), (.168, .039), (.45, .039), (.462, .032), (.462, 0)], (0, .034, 0), 8); g.rail(.17, .45, .068, .03)
    for z in (.19, .255, .32, .385): g.mark(['guard8'], D, slot(z, z + .048, .034, .0085))
    g.mark(['guard8'], C, lambda p: ((p[:, 0] > .438) & (p[:, 0] < .449)).astype(float), side=False)
    g.turn('collar', L, [(.46, 0), (.46, .025), (.468, .028), (.55, .024), (.555, .02), (.555, 0)], (0, .034, 0), 14); [g.mark(['collar'], D, slot(z, z + .02, .034, .005)) for z in (.478, .512)]
    g.rod('barrel', '#5d5863', .54, .86, .0145, .034, 12); g.turn('brake', K, [(.845, 0), (.845, .02), (.852, .027), (.97, .027), (.98, .021), (.98, .012), (.95, .01), (.95, 0)], (0, .034, 0), 8); [g.mark(['brake'], D, shape((z, .02), (z + .02, .02), (z + .024, .048), (z + .004, .048))) for z in (.866, .9, .934)]
    g.turn('scope', K, [(-.135, 0), (-.135, .027), (-.13, .031), (-.085, .031), (-.07, .021), (.085, .021), (.11, .034), (.185, .036), (.19, .033), (.19, 0)], (0, .146, 0), 18); g.turn('lens', C, [(.19, .029), (.1915, .024), (.193, 0)], (0, .146, 0), 18); g.turn('lens', C, [(-.135, .023), (-.137, .018), (-.138, 0)], (0, .146, 0), 18)
    g.turn('knob', L, [(0, 0), (0, .017), (.034, .017), (.037, .013), (.037, 0)], (0, .158, .012), 12, 'y'); g.turn('knob', L, [(.012, 0), (.012, .015), (.042, .015), (.045, .011), (.045, 0)], (0, .146, .012), 12, 'x')
    for z in (-.05, .07): g.slab('mount', L, [(z - .013, .084), (z - .013, .118), (z - .009, .13), (z + .009, .13), (z + .013, .118), (z + .013, .084)], .036, .003); g.turn('ring', L, [(z - .011, .02), (z - .011, .0265), (z + .011, .0265), (z + .011, .02)], (0, .146, 0), 16)
    g.slab('mag', L, [(.055, -.01), (.135, -.01), (.142, -.105), (.066, -.112)], .046, .006); g.slab('magfoot', C, [(.062, -.106), (.145, -.099), (.146, -.114), (.062, -.121)], .05, .004); [g.mark(['mag'], D, line((z, -.03), (z + .007, -.092), w=.003)) for z in (.078, .098, .118)]
    guard(grip(g, -.05, -.012), -.02, .055, -.014)
    g.slab('stock', L, [(-.12, .062), (-.12, .01), (-.2, .004), (-.33, -.09), (-.345, -.09), (-.345, .06)], .044, .008, hole=[[(-.215, .02), (-.315, .02), (-.315, -.05), (-.3, -.05)]]); g.slab('butt', RUB, [(-.34, -.096), (-.34, .064), (-.372, .06), (-.372, -.1)], .05, .008); [g.mark(['butt'], '#3f3a44', line((-.375, y), (-.336, y + .004), w=.0035)) for y in np.arange(-.085, .06, .018)]
    g.slab('cheek', K, [(-.3, .056), (-.295, .084), (-.18, .084), (-.17, .056)], .05, .007)
    g.turn('boltarm', M, [(-.034, 0), (-.034, .007), (-.066, .007), (-.066, 0)], (0, .045, -.03), 8, 'x', one=True, slide=True); g.turn('boltball', M, [(-.062, 0), (-.064, .009), (-.071, .0125), (-.079, .009), (-.082, 0)], (0, .042, -.032), 10, 'x', one=True, slide=True)
    g.bolt(-.09, .02, .032); g.bolt(.03, .008, .032); g.mark(['body'], D, shape((.0, .038), (.0, .06), (.1, .06), (.1, .038))); g.mark(['body'], M, shape((.004, .042), (.004, .056), (.07, .056), (.07, .042))); g.mark(['body'], D, line((-.128, .026), (-.03, .026), (-.015, .012), (.168, .012), w=.002)); return g

def pistol():   # Beatrix's: small and quiet, with a sting on the end
    Y = '#e2b400'; g = Gun(Y, grip=[[0, -.045, -.012]], tip=.37, sight=.082, eject=[-.024, .05, .05], slide=-.045)
    g.slab('frame', K, [(-.052, .0), (-.052, .03), (.19, .03), (.19, .004), (.075, -.002), (.0, -.008)], .042, .005)
    g.slab('top', '#514b57', [(-.062, .026), (-.062, .056), (-.052, .068), (.176, .068), (.196, .056), (.196, .026)], .046, .008, slide=True); g.slab('rear', D, [(-.05, .064), (-.05, .078), (-.035, .078), (-.03, .064)], .008, .002, x=.012, slide=True); g.slab('front', Y, [(.168, .064), (.168, .077), (.178, .077), (.182, .064)], .008, .002, slide=True)
    g.turn('sting', Y, [(.19, 0), (.19, .023), (.2, .0245), (.21, .023), (.362, .005), (.37, 0)], (0, .04, 0), 16); g.turn('neck', D, [(.182, .0), (.182, .0265), (.197, .0265), (.197, .0)], (0, .04, 0), 16)
    guard(grip(g, -.014, .004, .04, .108, .03), .012, .078, -.0, .034); g.slab('foot', Y, [(-.076, -.098), (-.014, -.105), (-.012, -.116), (-.078, -.109)], .043, .003)
    [g.mark(['top'], D, line((z, .032), (z + .006, .06), w=.003)) for z in (-.05, -.041, -.032, -.023)]; g.mark(['top'], D, shape((.03, .04), (.03, .06), (.09, .06), (.09, .04))); g.mark(['top'], M, shape((.034, .044), (.034, .057), (.07, .057), (.07, .044))); g.mark(['top'], D, line((.11, .034), (.186, .034), w=.0022)); [g.mark(['frame'], Y, slash(z, .008, .026, .007, .006)) for z in (.11, .126, .142)]; return g

def carbine():   # Doug's: solid, silver-grey, with his orange gills cut in the side
    O = '#e25d0c'; S1 = '#6d6972'; g = Gun(O, grip=[[0, -.052, -.05], [0, -.026, .255]], tip=.66, sight=.14, eject=[-.038, .05, .05], slide=-.06)
    g.slab('body', S1, [(-.14, -.012), (-.14, .05), (-.115, .082), (.15, .082), (.166, .066), (.166, -.01), (.03, -.026)], .076, .01); g.rail(-.1, .15, .08); g.slab('fore', K, [(.16, -.012), (.16, .076), (.37, .076), (.392, .058), (.392, .004), (.37, -.016)], .07, .011); g.rail(.17, .37, .074, .03)
    for z in (.2, .24, .28): g.mark(['fore'], O, slash(z, .012, .05, .016, .022)); 
    g.mark(['fore'], D, line((.166, -.002), (.385, -.002), w=.0024)); g.rod('barrel', '#5d5863', .385, .6, .017, .034, 12); g.slab('post', K, [(.43, .04), (.43, .1), (.438, .112), (.45, .112), (.462, .04)], .02, .003); g.turn('brake', K, [(.56, 0), (.56, .022), (.568, .03), (.65, .03), (.66, .024), (.66, .013), (.64, .012), (.64, 0)], (0, .034, 0), 10); [g.mark(['brake'], D, slot(.578, .638, y, .0055)) for y in (.034, .052, .016)]
    g.turn('band', O, [(.55, 0), (.55, .0265), (.562, .0265), (.562, 0)], (0, .034, 0), 14)
    g.slab('optic', K, [(-.045, .088), (-.05, .15), (-.035, .168), (.045, .168), (.058, .155), (.055, .088)], .058, .008, hole=None); g.turn('lens', O, [(.056, .019), (.058, .016), (.059, 0)], (0, .132, 0), 16); g.turn('lens', O, [(-.049, .019), (-.051, .016), (-.052, 0)], (0, .132, 0), 16); g.bolt(.0, .135, .028, .009)
    g.slab('mag', L, [(.045, -.014), (.12, -.014), (.13, -.075), (.152, -.14), (.08, -.158), (.058, -.09)], .044, .007); g.slab('magfoot', O, [(.076, -.15), (.156, -.13), (.16, -.146), (.076, -.167)], .049, .004); [g.mark(['mag'], D, line((z, -.03), (z + .012, -.08), (z + .03, -.135), w=.003)) for z in (.066, .088)]
    guard(grip(g, -.05, -.014), -.02, .046, -.016)
    g.slab('stock', S1, [(-.13, .062), (-.13, .008), (-.19, -.006), (-.3, -.088), (-.33, -.088), (-.33, .058)], .052, .01, hole=[[(-.21, .012), (-.3, .012), (-.3, -.052)]]); g.slab('butt', RUB, [(-.326, -.094), (-.326, .062), (-.36, .058), (-.36, -.09)], .058, .009)
    g.bolt(-.1, .01, .037); g.bolt(.02, .0, .037); g.bolt(.135, .066, .037, .0055); g.mark(['body'], D, shape((.0, .036), (.0, .062), (.095, .062), (.095, .036))); g.slab('handle', M, [(.066, .04), (.066, .058), (.088, .058), (.088, .04)], .014, .003, x=.041, slide=True); g.mark(['body'], D, line((-.138, .022), (-.04, .022), (-.022, .006), (.165, .006), w=.0024)); return g

def smg():   # Robin's: the little fat one off her belt
    N = '#e8719c'; g = Gun(N, grip=[[0, -.052, -.05], [0, -.05, .135]], tip=.42, sight=.128, eject=[-.04, .05, .06], slide=-.05)
    g.slab('body', K, [(-.15, .01), (-.15, .056), (-.105, .088), (.2, .088), (.216, .074), (.216, .012), (.18, -.022), (.02, -.03), (-.09, -.02)], .08, .011); g.slab('lid', L, [(-.03, .086), (-.02, .104), (.0, .108), (.15, .108), (.165, .098), (.17, .086)], .044, .006, slide=True); [g.mark(['lid'], D, line((z, .09), (z, .11), w=.004)) for z in (.03, .05, .07, .09, .11, .13)]
    g.slab('stripe', N, [(.115, -.0265), (.115, .0885), (.148, .0885), (.148, -.0265)], .0818, .0112); g.turn('can', K, [(.21, 0), (.21, .036), (.218, .042), (.405, .042), (.42, .034), (.42, .018), (.395, .016), (.395, 0)], (0, .044, 0), 18)
    for z in (.262, .304, .346): [g.mark(['can'], D, (lambda z, y: lambda p: np.clip((.0088 - np.hypot(p[:, 0] - z, (p[:, 1] - y) * k_(y))) / .0008 + .5, 0, 1))(z, y)) for y in (.044, .07, .018)]
    g.turn('band', N, [(.226, 0), (.226, .0432), (.236, .0432), (.236, 0)], (0, .044, 0), 18)
    g.slab('mag', L, [(.062, -.02), (.125, -.02), (.135, -.09), (.158, -.16), (.092, -.178), (.072, -.1)], .044, .007); g.slab('magfoot', K, [(.086, -.168), (.163, -.148), (.168, -.166), (.086, -.188)], .05, .005); [g.mark(['mag'], '#6f6974', line((z, -.035), (z + .01, -.09), (z + .03, -.155), w=.003)) for z in (.08, .097)]
    guard(grip(g, -.055, -.014, .046), -.024, .056, -.018); g.slab('hook', M, [(-.15, .05), (-.15, .1), (-.125, .104), (-.105, .08)], .016, .003, hole=[[(-.144, .076), (-.144, .094), (-.13, .096), (-.12, .078)]])
    g.slab('rear', K, [(-.06, .086), (-.056, .112), (-.04, .112), (-.034, .086)], .034, .003); g.slab('front', N, [(.186, .086), (.19, .118), (.2, .118), (.206, .086)], .009, .002); g.bolt(-.118, .038, .039, .009); g.mark(['body'], D, line((-.148, .03), (-.06, .03), (-.042, .014), (.215, .014), w=.0026)); g.mark(['body'], D, shape((.0, .04), (.0, .066), (.085, .066), (.085, .04))); g.mark(['body'], M, shape((.004, .044), (.004, .062), (.05, .062), (.05, .044))); return g
k_ = lambda y: 1 if abs(y - .044) < .001 else 1.5   # a round hole seen on the shoulder of the tube

def launcher():   # Jensen's: a drum, and not much manners
    U = '#7a35c9'; g = Gun(U, grip=[[0, -.052, -.06], [0, -.012, .335]], tip=.64, sight=.128, eject=[-.036, .05, .02], slide=-.05)
    g.slab('body', K, [(-.13, -.012), (-.13, .055), (-.105, .08), (.2, .08), (.22, .066), (.22, .012), (.16, -.004), (.02, -.024)], .068, .009); g.slab('spine', L, [(-.09, .076), (-.085, .092), (.32, .092), (.33, .076)], .036, .005)
    g.turn('drum', K, [(.045, 0), (.045, .085), (.055, .096), (.195, .096), (.205, .085), (.205, 0)], (0, -.062, 0), 22, one=True, slide='turn'); g.turn('hub', L, [(.034, 0), (.034, .034), (.216, .034), (.216, 0)], (0, -.062, 0), 14, one=True, slide='turn')
    for z0, z1 in ((.072, .098), (.152, .178)): g.mark(['drum'], U, (lambda a, b: lambda p: ((p[:, 0] > a) & (p[:, 0] < b)).astype(float))(z0, z1), side=False)
    g.mark(['drum'], '#4a2380', lambda p: ((p[:, 0] > .104) & (p[:, 0] < .146)).astype(float), side=False)
    g.turn('barrel', L, [(.2, 0), (.2, .038), (.41, .038), (.41, 0)], (0, .04, 0), 16); g.slab('frame', K, [(.2, .0), (.2, .08), (.42, .08), (.42, .062), (.26, .056), (.26, .024), (.42, .018), (.42, .0)], .084, .006); g.turn('nut', K, [(.4, 0), (.4, .05), (.408, .056), (.45, .056), (.458, .05), (.458, 0)], (0, .04, 0), 12); g.turn('tube', K, [(.455, 0), (.455, .046), (.46, .05), (.62, .05), (.64, .046), (.64, .034), (.6, .033), (.6, 0)], (0, .04, 0), 18); [g.mark(['tube'], D, slot(.485, .59, y, .0078)) for y in (.04, .073, .007)]; g.turn('band', U, [(.462, 0), (.462, .0512), (.474, .0512), (.474, 0)], (0, .04, 0), 18)
    g.slab('hand', RUB, [(.27, .01), (.27, -.026), (.285, -.036), (.4, -.036), (.408, -.024), (.408, .01)], .06, .01); [g.mark(['hand'], '#4a4550', line((z, -.034), (z, .004), w=.004)) for z in (.295, .315, .335, .355, .375)]
    guard(grip(g, -.06, -.012), -.03, .04, -.014)
    g.slab('stock', K, [(-.12, .06), (-.12, .03), (-.18, .024), (-.3, -.1), (-.335, -.1), (-.335, .058)], .046, .009, hole=[[(-.205, .024), (-.305, .024), (-.305, -.064)]]); g.slab('butt', RUB, [(-.33, -.108), (-.33, .062), (-.366, .056), (-.366, -.104)], .054, .009); [g.mark(['butt'], '#4a4550', line((-.37, y), (-.328, y + .004), w=.004)) for y in np.arange(-.09, .05, .02)]
    g.slab('rear', K, [(-.075, .09), (-.07, .122), (-.05, .122), (-.044, .09)], .032, .003); g.slab('front', U, [(.41, .092), (.414, .126), (.426, .126), (.432, .092)], .01, .002); g.bolt(-.095, .02, .033); g.bolt(.02, .06, .033); g.mark(['body'], D, line((-.128, .03), (.0, .03), (.014, .044), (.215, .044), w=.0024)); return g

def lmg():   # Gregor's: nearly as big as he is
    B = '#4b94ea'; g = Gun(B, grip=[[0, -.055, -.07], [0, -.04, .27]], tip=.86, sight=.158, eject=[-.05, .03, .03], slide=-.06)
    g.slab('body', K, [(-.17, -.02), (-.17, .06), (-.14, .094), (.19, .094), (.21, .076), (.21, -.02), (.05, -.036), (-.06, -.03)], .098, .013); g.slab('lid', L, [(-.12, .09), (-.105, .118), (.13, .118), (.16, .09)], .07, .009); g.turn('hinge', M, [(-.04, 0), (-.04, .008), (.04, .008), (.04, 0)], (0, .096, .155), 10, 'x')
    g.turn('shroud', K, [(.2, 0), (.2, .043), (.208, .049), (.47, .049), (.478, .043), (.478, 0)], (0, .036, 0), 16); [g.mark(['shroud'], D, slot(z, z + .05, y, .0075)) for z in (.235, .305, .375) for y in (.036, .068, .004)]
    g.turn('collar', L, [(.47, 0), (.47, .034), (.6, .032), (.6, 0)], (0, .036, 0), 14); g.turn('band', B, [(.6, 0), (.6, .044), (.604, .047), (.646, .047), (.65, .044), (.65, 0)], (0, .036, 0), 16); g.turn('lip', K, [(.645, 0), (.645, .05), (.67, .05), (.676, .045), (.676, 0)], (0, .036, 0), 16); g.turn('brake', L, [(.67, 0), (.67, .04), (.85, .04), (.86, .035), (.86, .022), (.82, .02), (.82, 0)], (0, .036, 0), 16); [g.mark(['brake'], D, slot(.7, .82, y, .0072)) for y in (.036, .06, .012)]
    g.slab('box', L, [(.0, -.025), (.0, -.15), (.012, -.162), (.158, -.162), (.17, -.15), (.17, -.025)], .13, .014); g.slab('boxband', B, [(-.002, -.062), (-.002, -.082), (.172, -.082), (.172, -.062)], .132, .013); g.mark(['box'], D, line((.012, -.105), (.158, -.105), w=.003)); g.mark(['box'], D, line((.012, -.13), (.158, -.13), w=.003)); g.bolt(.085, -.044, .064, .008)
    for k in range(4): g.turn('brass', BRASS, [(-.03, 0), (-.03, .0095), (.01, .0095), (.024, .004), (.024, 0)], (-.052 - .004 * k, -.012 + .02 * k, .085), 9, one=True)
    g.slab('carry', K, [(.02, .112), (.035, .182), (.05, .19), (.17, .19), (.185, .182), (.2, .112), (.186, .112), (.172, .17), (.048, .17), (.034, .112)], .026, .005); g.slab('hand', RUB, [(.225, -.012), (.225, -.05), (.24, -.062), (.315, -.062), (.325, -.05), (.325, -.012)], .06, .011)
    g.slab('pods', M, [(.35, -.02), (.35, -.036), (.56, -.03), (.575, -.02), (.56, -.012)], .012, .003, x=.024); g.slab('podhinge', K, [(.33, -.04), (.33, .0), (.365, .0), (.365, -.04)], .066, .005)
    guard(grip(g, -.075, -.024, .048, .12), -.045, .022, -.028)
    g.slab('stock', K, [(-.16, .074), (-.16, -.0), (-.22, -.02), (-.35, -.085), (-.37, -.085), (-.37, .07)], .066, .012); g.slab('butt', RUB, [(-.364, -.094), (-.364, .076), (-.402, .07), (-.402, -.088)], .074, .011); g.slab('cheek', B, [(-.33, .066), (-.325, .084), (-.2, .084), (-.19, .068)], .058, .006); g.mark(['stock'], L, shape((-.19, .04), (-.33, .036), (-.33, -.05), (-.23, -.0)))
    g.bolt(-.13, .02, .048, .009); g.bolt(.03, .066, .048); g.bolt(.17, .0, .048); g.mark(['body'], D, line((-.168, .04), (-.02, .04), (.0, .022), (.208, .022), w=.0028)); g.slab('handle', M, [(.02, .044), (.02, .062), (.05, .062), (.05, .044)], .03, .004, x=.056, slide=True); return g

def compact():   # Willow's: tidy, with a handle on top and two white stripes
    W = '#ded8d6'; g = Gun(W, grip=[[0, -.052, -.05], [0, -.03, .2]], tip=.4, sight=.15, eject=[-.034, .05, .06], slide=-.05)
    g.slab('body', K, [(-.12, -.006), (-.12, .064), (-.1, .08), (.31, .08), (.33, .064), (.33, .012), (.31, -.008), (.12, -.012), (.02, -.026)], .066, .009); g.slab('back', L, [(-.165, -.034), (-.165, .072), (-.15, .084), (-.115, .084), (-.115, -.024), (-.13, -.038)], .072, .009); g.rail(-.1, -.0, .078, .034); g.rail(.17, .31, .078, .034)
    g.rod('barrel', '#5d5863', .325, .4, .016, .034, 12); g.turn('nut', L, [(.325, 0), (.325, .024), (.345, .024), (.35, .02), (.35, 0)], (0, .034, 0), 12); g.slab('front', K, [(.27, .086), (.276, .112), (.285, .118), (.296, .118), (.305, .086)], .024, .004)
    g.slab('handle', K, [(-.005, .084), (.0, .1), (.02, .164), (.036, .172), (.152, .172), (.168, .164), (.178, .1), (.182, .084)], .034, .006, hole=[[(.026, .106), (.042, .15), (.146, .15), (.154, .106)]]); g.slab('foot', L, [(-.01, .082), (-.01, .102), (.186, .102), (.186, .082)], .04, .004)
    for z in (.04, .09): g.mark(['body'], W, slash(z, .0, .066, .028, .034))
    g.slab('mag', L, [(.075, -.012), (.135, -.012), (.16, -.15), (.1, -.162)], .04, .006); g.slab('magfoot', K, [(.092, -.154), (.166, -.142), (.17, -.158), (.092, -.172)], .046, .004); g.mark(['mag'], '#77717c', shape((.094, -.03), (.12, -.03), (.142, -.142), (.114, -.147)))
    guard(grip(g, -.055, -.008, .044), -.024, .062, -.01); [g.mark(['body'], D, slot(z, z + .026, .054, .006)) for z in (.2, .238, .276)]; g.mark(['body'], D, line((-.118, .02), (.0, .02), w=.0024)); g.mark(['body'], D, shape((-.03, .036), (-.03, .058), (.03, .058), (.03, .036))); g.bolt(-.085, .035, .032); g.bolt(-.142, .02, .035); g.bolt(.0, .118, .0165, .005); g.slab('cock', M, [(.2, .066), (.2, .076), (.222, .076), (.222, .066)], .018, .002, x=.036, slide=True); return g
MAKE = dict(shotgun=shotgun, rifle=rifle, pistol=pistol, carbine=carbine, smg=smg, launcher=launcher, lmg=lmg, compact=compact)

# ---- paint ----
TABLE = np.random.RandomState(1).rand(65536).astype(np.float32)
def noise(p, f, seed=0):
    p = p * f + seed * 17.3; i = np.floor(p).astype(int); f_ = (p - i).astype(np.float32); f_ = f_ * f_ * (3 - 2 * f_); h = lambda q: TABLE[(q[:, 0] * 73856093 ^ q[:, 1] * 19349663 ^ q[:, 2] * 83492791) & 65535]; out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): out = out + h(i + [a, b, c]) * (f_[:, 0] if a else 1 - f_[:, 0]) * (f_[:, 1] if b else 1 - f_[:, 1]) * (f_[:, 2] if c else 1 - f_[:, 2])
    return out
def finish(name):
    t0 = time.time(); g = MAKE[name](); V = np.concatenate(g.V); F = np.concatenate(g.F); part = np.array(g.part); one = np.array(g.one); sl = np.array([2 if s == 'turn' else int(bool(s)) for s in g.slide]); c = V[F]; n = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); ar = np.linalg.norm(n, axis=1); ok = ar > 1e-10; F, part, one, sl, n = F[ok], part[ok], one[ok], sl[ok], n[ok] / ar[ok][:, None]
    # normals: smooth across a gentle corner, sharp across a hard one. An edge down the middle carries on into the other half
    key = np.unique(np.c_[np.round(V, 5)], axis=0, return_inverse=True)[1].reshape(-1); at = {}
    for f in range(len(F)):
        for k in range(3): at.setdefault((part[f], key[F[f, k]]), []).append(f)
    area = ar[ok]; N = np.zeros((len(F), 3, 3)); fat = np.zeros((len(F), 3, 3))
    for f in range(len(F)):
        for k in range(3):
            q = at[(part[f], key[F[f, k]])]; w = area[q][:, None]; s = np.where((n[q] @ n[f] > .74)[:, None], n[q] * w, 0).sum(0); a = np.unique(np.round(n[q], 2), axis=0).sum(0)
            if abs(V[F[f, k], 0]) < 1e-7 and not one[f]: s[0] = 0; a[0] = 0
            N[f, k] = s / (np.linalg.norm(s) + 1e-12) if np.linalg.norm(s) > 1e-9 else n[f]; fat[f, k] = a / (np.linalg.norm(a) + 1e-12)
    # hard edges: which ones stick out and which go in
    E = {}
    for f in range(len(F)):
        for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault((part[f], *sorted((key[F[f, a]], key[F[f, b]]))), []).append((f, F[f, a], F[f, b]))
    outer, inner = [], []
    for e, l in E.items():
        if len(l) != 2: continue
        (f, a, b), (h, _, _) = l; d = n[f] @ n[h]
        if d > .9: continue
        mid = (V[a] + V[b]) / 2; far = V[F[h]].mean(0) - mid; pts = V[a] + (V[b] - V[a]) * np.linspace(0, 1, max(2, int(np.linalg.norm(V[a] - V[b]) / .0012)))[:, None]; (outer if far @ n[f] < 0 else inner).append(np.c_[pts, np.full(len(pts), 1 - d)])
    # unwrap
    P = V[F].reshape(-1, 3); at_ = xatlas.Atlas(); at_.add_mesh(P.astype(np.float32), np.arange(len(P)).reshape(-1, 3).astype(np.uint32), N.reshape(-1, 3).astype(np.float32)); po = xatlas.PackOptions(); po.padding = 3; po.resolution = T; po.bilinear = True; po.rotate_charts = True; best = None
    lo, hi = 200., 3000.
    for _ in range(9):
        q = (lo + hi) / 2; po.texels_per_unit = q; co = xatlas.ChartOptions(); co.max_iterations = 2; at_ = xatlas.Atlas(); at_.add_mesh(P.astype(np.float32), np.arange(len(P)).reshape(-1, 3).astype(np.uint32), N.reshape(-1, 3).astype(np.float32)); at_.generate(chart_options=co, pack_options=po)
        if at_.atlas_count == 1 and at_.width <= T and at_.height <= T: best = (q, at_[0], at_.width, at_.height); lo = q
        else: hi = q
    fine, (vm, ix, uv), w_, h_ = best; ix = ix.reshape(-1, 3); uv = uv * [w_ / T, h_ / T]; fid = vm[ix[:, 0]] // 3; vn = N.reshape(-1, 3)[vm]; vf = fat.reshape(-1, 3)[vm]; vp = P[vm]; vs = sl[vm // 3]; vo = one[vm // 3]
    Dp, I, B = raster(uv * T, np.zeros(len(uv)), ix, T, T); m = I >= 0; t = I[m]; bb = B[m][..., None]; p = (vp[ix[t]] * bb).sum(1); nn = (vn[ix[t]] * bb).sum(1); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; pt = part[fid[t]]; fn = n[fid[t]]
    # how shut in each spot is, from lots of directions
    A = np.concatenate([vp, vp * [-1, 1, 1]]); AF = np.concatenate([ix, ix[~one[fid]][:, ::-1] + len(vp)]); ao = np.zeros(len(p)); wt = np.zeros(len(p)); k = np.arange(44) + .5; ph = np.arccos(1 - 2 * k / 44); th = np.pi * (1 + 5 ** .5) * k; R = 300
    for d in np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], -1):
        w = np.clip(nn @ d, 0, 1)
        u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u); X = np.stack([A @ u, A @ v], -1); l0 = X.min(0); sc = (R - 8) / (X.max(0) - l0).max(); Z, _, _ = raster((X - l0) * sc + 4, A @ d, AF, R, R); Q = p + nn * .004; x = np.stack([Q @ u, Q @ v], -1); x = np.clip(((x - l0) * sc + 4).astype(int), 0, R - 1); ao += w * (Q @ d > Z[x[:, 1], x[:, 0]] - .006); wt += w
    ao = ao / np.maximum(wt, 1e-6)
    # what it's made of, and light painted on from above
    col = np.stack([hexc(h) for h in g.mat])[pt]; metal = np.isin(np.array(g.mat)[pt], [M, L, BRASS, '#5d5863', '#514b57', '#6d6972']); glow = np.array([x == 'lens' for x in g.names])[pt]; zy = p[:, [2, 1]]; flat = np.abs(nn[:, 0]) > .5
    for parts, h, f, side in g.marks:
        q = np.isin(pt, [i for i, x in enumerate(g.names) if x in parts]) & (flat | (not side)); a = np.zeros(len(p)); a[q] = f(zy[q]); col = col * (1 - a[:, None]) + hexc(h) * a[:, None]; metal &= a < .5
    hole = (col.mean(1) < 24); up = nn[:, 1]; lit = 1 + .42 * np.clip(up, 0, 1) - .34 * np.clip(-up, 0, 1); shine = np.clip(1 - np.abs(np.arctan2(up, np.hypot(nn[:, 0], nn[:, 2])) - .85) / .11, 0, 1) * (np.linalg.norm(nn - fn, axis=1) > .015); streak = np.clip(np.sin((zy[:, 0] * 1.0 + zy[:, 1] * 1.7) * 26 + noise(p, 9, 2) * 2.2) * 6 - 4.2, 0, 1) * flat
    lit = lit * (1 + (noise(p, 26, 1) - .5) * .16 + (noise(p * [1, 1, .25], 150, 3) - .5) * .1) * (1 + streak * np.where(metal, .3, .14)); lit = lit * (.34 + .72 * np.clip(ao * 1.12, 0, 1) ** 1.1); col = col * np.where(glow, 1, lit)[:, None]; col = col + (np.where(metal, 95, 50) * shine * ~hole * ~glow)[:, None]
    if outer:   # the paint's rubbed off where it sticks out
        O = np.concatenate(outer); dd, i = cKDTree(O[:, :3]).query(p, distance_upper_bound=.012); ii = np.minimum(i, len(O) - 1); sharp = np.clip(O[ii, 3] / .5, .45, 1); wear = noise(p, 60, 4) * .6 + noise(p, 190, 5) * .4; e = np.clip((.0024 * sharp + .0036 * np.clip(wear - .5, 0, 1) * 2 - dd) / .0011 + .5, 0, 1) * (ao > .3) * ~glow; tone = np.where(metal, 1, .8)[:, None] * np.array([168, 160, 168.]); own = np.clip(col * 1.75 + 42, 0, 235); chip = (np.ptp(col, axis=1) > 60) & (wear < .62); col = col * (1 - .78 * e[:, None]) + np.where(chip[:, None], own, tone * .62 + own * .38) * .78 * e[:, None]
    if inner: O = np.concatenate(inner); dd, _ = cKDTree(O[:, :3]).query(p, distance_upper_bound=.012); col *= (1 - .55 * np.clip((.0032 - dd) / .002, 0, 1))[:, None]
    rs = np.random.RandomState(len(name) * 7)   # a few scratches
    for _ in range(16): a = zy[rs.randint(len(zy))]; an = rs.uniform(-.9, .5); ln = rs.uniform(.012, .04); s = line(tuple(a), (a[0] + np.cos(an) * ln, a[1] + np.sin(an) * ln), w=.0011)(zy) * flat * ~hole * ~glow * (noise(p, 120, 6) > .35); col = col * (1 - .5 * s[:, None]) + np.clip(col * 1.5 + 45, 0, 230) * .5 * s[:, None]
    im = np.zeros((T, T, 3), np.float32); im[m] = np.clip(col, 0, 255); miss = (~m).astype(np.uint8); d_, l_ = cv2.distanceTransformWithLabels(miss, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros((l_.max() + 1, 3), np.float32); lut[l_[m]] = im[m]; im[~m] = lut[l_[~m]]
    gl = np.array([x == 'lens' for x in g.names])[part[vm // 3]].astype(np.uint8); print(name, len(ix) * 2 - one[fid].sum(), 'triangles', int(fine), 'dots a unit', round(time.time() - t0, 1), 's'); fa = one[fid]
    return dict(im=im, uv=uv, pos=vp, nor=vn, fat=vf, slide=vs, glow=gl, tris=ix, one=fa, o=g.o, trim=g.trim)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    who = sys.argv[1:] or list(MAKE)
    with ProcessPoolExecutor(3) as ex: R = dict(zip(who, ex.map(finish, who)))
    n = len(MAKE); W = 4; sheet = np.zeros((T * 2, T * W, 3), np.float32); head, blob = {}, b''
    if len(who) < n: print('all eight share one picture, so nothing was written'); sys.exit()
    for i, (k, r) in enumerate(R.items()):
        x, y = i % W, i // W; sheet[y * T:(y + 1) * T, x * T:(x + 1) * T] = r['im']; uv = (r['uv'] + [x, y]) / [W, 2]; q = np.unique(r['tris'][~r['one']]); mp = np.full(len(r['pos']), -1); mp[q] = np.arange(len(q)) + len(r['pos']); fl = [-1, 1, 1]
        pos = np.concatenate([r['pos'], r['pos'][q] * fl]); b = pos[:, 2].min(); pos[:, 2] = np.where(pos[:, 2] < -.1, -.1 + (pos[:, 2] + .1) * min(1, .17 / max(-.1 - b, .01)), pos[:, 2]); nor = np.concatenate([r['nor'], r['nor'][q] * fl]); fat = np.concatenate([r['fat'], r['fat'][q] * fl]); uv = np.concatenate([uv, uv[q]]); sl = np.concatenate([r['slide'], r['slide'][q]]); gl = np.concatenate([r['glow'], r['glow'][q]]); tr = np.concatenate([r['tris'], mp[r['tris'][~r['one']]][:, ::-1]])
        rows = np.c_[np.round(pos, 4), np.round(uv * 4096), np.round(nor, 2), np.round(fat, 1), sl, gl]; _, first, back = np.unique(rows, axis=0, return_index=True, return_inverse=True); pos, uv, nor, fat, sl, gl = (a[first] for a in (pos, uv, nor, fat, sl, gl)); tr = back.reshape(-1)[tr]
        head[k] = dict(n=len(pos), tris=len(tr), at=len(blob), butt=round(float(pos[:, 2].min()), 3), **r['o']); pad = lambda b: b + b'\0' * (-len(b) % 4)
        for a in (np.round((pos + 1.2) / 2.4 * 65535).astype('<u2'), np.round(np.clip(uv, 0, 1) * 65535).astype('<u2'), np.c_[np.round(nor * 127), sl].astype('i1'), np.c_[np.round(fat * 127), gl].astype('i1'), tr.astype('<u2')): blob += pad(a.tobytes())
    h = json.dumps(head).encode(); h += b' ' * (-len(h) % 4); open(OUT + 'guns.bin', 'wb').write(struct.pack('<I', len(h)) + h + blob); cv2.imwrite(OUT + 'guns.webp', np.clip(sheet[..., ::-1], 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(os.path.getsize(OUT + 'guns.bin') // 1024, 'kB +', os.path.getsize(OUT + 'guns.webp') // 1024, 'kB')
