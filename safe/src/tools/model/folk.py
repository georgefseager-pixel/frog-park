# The people caught out in the street: python3 folk.py [names]   (from src/tools/model; writes src/models/folk-<name>.bin)
# Nothing is bought. Each one is sculpted here out of soft shapes (how far is this dot from the surface?), a layer for each thing they're wearing,
# so every colour stops exactly where the cloth does. Then each layer is turned into triangles, thinned out, and told which bones it moves with.
# Everything is in the size it is in the game: feet on 0, x to their left, z forwards, arms straight out sideways.
# The colours aren't in here: each layer says which column of the paintbox it uses (MATS), and view/folk.js fills that in, so one shape can be several people.
import sys, os, json, struct, numpy as np, trimesh, fast_simplification; from skimage.measure import marching_cubes; from scipy.ndimage import map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../../models/'
BONES = 'hips spine head armL foreL armR foreR legL shinL legR shinR gun wingL wingR earL earR heldL heldR footL footR handL handR padL padR kneeL kneeR'.split(); ix = {n: i for i, n in enumerate(BONES)}
MATS = 'skin hair hair2 top top2 inner legs shoe sole bag bag2 scarf scarf2 metal glass dark hat hat2 glow lips'.split()
JOINTS = dict(shoulder=(.158, 1.15, -.012), elbow=(.35, 1.148, -.016), wrist=(.535, 1.148, -.008), palm=(.592, 1.146, .002), hip=(.086, .775, -.004), knee=(.092, .43, .006), ankle=(.096, .115, -.012), neck=(0, 1.275, -.012))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
length = lambda *v: np.sqrt(sum(q * q for q in v))

class Space:   # a box of dots
    def __init__(s, lo, hi, step): s.lo, s.step = np.array(lo, float), step; s.n = np.ceil((np.array(hi) - lo) / step).astype(int) + 1; s.x, s.y, s.z = np.meshgrid(*[np.float32(lo[i] + np.arange(s.n[i]) * step) for i in range(3)], indexing='ij', copy=False); s.ax = np.abs(s.x)
# ---- shapes. s: the space, m: the same on both sides ----
def spin(x, y, z, r):
    for k, a in enumerate(r or ()):
        if a: c, q = np.cos(a), np.sin(a); x, y, z = [(x, c * y + q * z, -q * y + c * z), (c * x - q * z, y, q * x + c * z), (c * x + q * y, -q * x + c * y, z)][k]
    return x, y, z
def egg(s, p, r, turn=None, m=0):
    x, y, z = spin((s.ax if m else s.x) - p[0], s.y - p[1], s.z - p[2], turn); a = length(x / r[0], y / r[1], z / r[2]); b = length(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return a * (a - 1) / np.maximum(b, 1e-6)
def brick(s, p, h, r=.01, turn=None, m=0, top=(1, 1)):   # h: half its size. top: how much narrower it gets
    x, y, z = spin((s.ax if m else s.x) - p[0], s.y - p[1], s.z - p[2], turn); k = np.clip(y / h[1] * .5 + .5, 0, 1); qx = np.abs(x) - h[0] * (1 + (top[0] - 1) * k) + r; qy = np.abs(y) - h[1] + r; qz = np.abs(z) - h[2] * (1 + (top[1] - 1) * k) + r
    return length(np.maximum(qx, 0), np.maximum(qy, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r
def rod(s, a, b, r1, r2, m=0, flat=None):   # thick at one end, thin at the other. flat: (which way, how much) squashed
    a, b = np.array(a, float), np.array(b, float); x, y, z = (s.ax if m else s.x) - a[0], s.y - a[1], s.z - a[2]; d = b - a; L = d @ d + 1e-9; t = np.clip((x * d[0] + y * d[1] + z * d[2]) / L, 0, 1); x, y, z = x - d[0] * t, y - d[1] * t, z - d[2] * t
    if flat: v, k = np.array(flat[0], float), flat[1]; v /= np.linalg.norm(v); q = x * v[0] + y * v[1] + z * v[2]; x, y, z = x + v[0] * q * (k - 1), y + v[1] * q * (k - 1), z + v[2] * q * (k - 1)
    return length(x, y, z) - (r1 + (r2 - r1) * t)
def lock(s, pts, r, k=.012, m=0, flat=None):   # a lock of hair, a strap, a fold: a string of rods
    pts = [np.array(p, float) for p in pts]; r = np.interp(np.linspace(0, 1, len(pts)), np.linspace(0, 1, len(r)), r); return join([rod(s, pts[i], pts[i + 1], r[i], r[i + 1], m, flat) for i in range(len(pts) - 1)], k)
def curve(pts, n=5):
    P = np.array([pts[0], *pts, pts[-1]], float); o = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]
def hoop(s, p, R, r, turn=None, sq=1):   # a ring lying flat
    x, y, z = spin(s.x - p[0], s.y - p[1], s.z - p[2], turn); return length(length(x, z * sq) - R, y) - r
def tower(s, rows, n=2.6, m=0, cx=0):   # a body, going up in slices: (y, half its width, half its depth, how far forward)
    R = np.array(rows, float); R = R[np.argsort(R[:, 0])]; from_ = np.linspace(R[0, 0], R[-1, 0], 60); from scipy.interpolate import PchipInterpolator as P; w, d, c = [np.interp(s.y, from_, P(R[:, 0], R[:, i])(from_)).astype(np.float32) for i in (1, 2, 3)]; X = np.abs((s.ax if m else s.x) - cx) / w; Z = np.abs(s.z - c) / d; q = (X ** n + Z ** n) ** (1 / n); side = (q - 1) * np.minimum(w, d) * .92
    e = np.abs(s.y - (R[0, 0] + R[-1, 0]) / 2) - (R[-1, 0] - R[0, 0]) / 2; rr = .012; return length(np.maximum(side + rr, 0), np.maximum(e + rr, 0)) + np.minimum(np.maximum(side + rr, e + rr), 0) - rr
def mix(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def join(l, k=.02):
    o = l[0]
    for q in l[1:]: o = mix(o, q, k) if k else np.minimum(o, q)
    return o
cut = lambda a, b, k=.01: -mix(-a, b, k)      # a with b taken out of it
both = lambda *l: np.maximum.reduce(l)
bump = lambda x, a, b, w: sm(a - w, a, x) * sm(b + w, b, x)

class Layer:
    def __init__(L, mat, goes, box, make, tris=600, step=.007, shade=1): L.mat, L.goes, L.tris, L.shade = mat, goes, tris, shade; L.s = Space(*box, step); L.f = np.asarray(make(L.s), np.float32); lo = [L.f[0], L.f[-1], L.f[:, 0], L.f[:, -1], L.f[:, :, 0], L.f[:, :, -1]]; L.open = min(float(q.min()) for q in lo) < 0
    def at(L, p):   # how far a dot is from it
        g = (p - L.s.lo) / L.s.step; c = np.clip(g, 0, np.array(L.s.n) - 1); return map_coordinates(L.f, c.T, order=1, mode='nearest') + np.linalg.norm(g - c, axis=1) * L.s.step
    def normal(L, p, e=.004): n = np.stack([L.at(p + d) - L.at(p - d) for d in np.eye(3) * e], 1); return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
    def mesh(L, under=None):   # under: how deep inside everybody else's layers a dot is. What can't be seen goes before it's thinned out, or long thin leftovers poke through a coat when somebody bends
        f = np.pad(L.f, 1, constant_values=.05); v, t, _, _ = marching_cubes(f, 0); v = (v - 1) * L.s.step + L.s.lo; t = t[:, ::-1]
        parts = trimesh.Trimesh(v, t, process=True).split(only_watertight=False); v, t = trimesh.util.concatenate([p for p in parts if len(p.faces) > 60]).vertices, trimesh.util.concatenate([p for p in parts if len(p.faces) > 60]).faces
        c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); out = np.einsum('ij,ij->i', c, L.normal(v[t].mean(1))).mean()
        if out < 0: t = t[:, ::-1]
        if under is not None: t = t[~(under(v) < -.011)[t].all(1)]; u, i = np.unique(t, return_inverse=True); v, t = v[u], i.reshape(-1, 3)
        if len(t) > L.tris: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=L.tris, agg=3)
        return np.asarray(v, float), np.asarray(t, int)

# ---- everybody has these ----
HEADBOX, ARMBOX, LEGBOX = ((-.24, 1.18, -.27), (.24, 1.80, .25)), ((-.72, 1.0, -.13), (.72, 1.3, .13)), ((-.24, -.01, -.2), (.24, .95, .22))
def skull(s, jaw=.1, chin=.0, wide=1):
    f = egg(s, (0, 1.482, -.012), (.146 * wide, .152, .152)); f = mix(f, egg(s, (0, 1.392 - chin * .5, .03), (jaw, .088 + chin, .098)), .075); f = mix(f, egg(s, (.07, 1.405, .085), (.045, .035, .045), m=1), .05)
    f = cut(f, egg(s, (.06, 1.452, .168), (.044, .026, .026), m=1), .03); return f
def head(s, jaw=.1, chin=0, nose=1, wide=1, ears=1, neck=.056):
    f = mix(skull(s, jaw, chin, wide), rod(s, (0, 1.2, -.02), (0, 1.36, -.008), neck, neck * .96), .035); f = mix(f, join([rod(s, (0, 1.44, .134), (0, 1.41, .151), .0085, .0125 * nose), egg(s, (.011, 1.404, .142), (.0095 * nose, .008, .01), m=1)], .01), .014)
    if ears: q = cut(egg(s, (.15 * wide, 1.436, -.008), (.017, .038, .025), (.1, .35, -.12), 1), egg(s, (.166 * wide, 1.438, .004), (.012, .024, .014), (.1, .35, -.12), 1), .008); f = mix(f, q, .012)
    return f
def hand(s, big=1.12):
    b, y = big, 1.146; x0 = .555; X = lambda d: x0 + d * b; f = brick(s, (X(.036), y, .0), (.036 * b, .0155 * b, .036 * b), .014, None, 1); f = mix(f, rod(s, (X(-.03), y + .001, -.004), (X(.02), y, -.002), .026 * b, .024 * b, 1, ((0, 1, 0), 1.25)), .02)
    for k, (z, l) in enumerate(((.027, .056), (.009, .064), (-.009, .06), (-.026, .047))): f = mix(f, lock(s, [(X(.066), y, z * b), (X(.066 + l * .5), y - .006, z * b * 1.04), (X(.066 + l), y - .022, z * b * 1.02)], (.0112 * b, .0095 * b), .004, 1), .005)
    return mix(f, lock(s, [(X(.012), y - .004, .03 * b), (X(.034), y - .012, .054 * b), (X(.056), y - .02, .062 * b)], (.0135 * b, .0108 * b), .006, 1), .012)
def trousers(s, top=.93, w=1, calf=1, crotch=.7, hem=.105, belly=0, fold=1):
    A, K, H = JOINTS['ankle'], JOINTS['knee'], JOINTS['hip']; f = join([rod(s, (H[0] + .002, .76, H[2]), (K[0], K[1] + .01, K[2]), .094 * w, .066 * w, 1), rod(s, (K[0], K[1] + .01, K[2]), (A[0], hem + .02, A[2] + .002), .066 * w, .054 * w * calf, 1)], .02); f = mix(f, tower(s, [(crotch, .128 * w, .092 * w, -.004), (.8, .152 * w, .108 * w, -.003), (top, .138 * w, .1 * w + belly, belly * .5)], 2.3), .03)
    t = np.arctan2(s.z - A[2], s.ax - A[0]); f = f - fold * .0052 * bump(s.y, hem + .015, .2, .05) * np.sin(s.y * 150 + 1.6 * np.sin(t + .6)) - fold * .004 * bump(s.y, .37, .47, .04) * np.sin(s.y * 120 + 1.3 * np.cos(t)) - fold * .0035 * bump(s.y, .66, .74, .04) * np.sin(s.y * 100 + s.ax * 40)
    return both(f, hem - s.y)
def sleeve(s, r=(.074, .06, .052), end=.535, fold=1, flare=0):
    a, e = JOINTS['shoulder'], JOINTS['elbow']; f = join([rod(s, (a[0] - .03, a[1] - .004, a[2]), (e[0], e[1], e[2]), r[0], r[1], 1), rod(s, (e[0], e[1], e[2]), (end, 1.148, -.006), r[1], r[2] + flare, 1)], .02); t = np.arctan2(s.z, s.y - 1.148)
    f = f - fold * .0046 * bump(s.ax, .3, .4, .04) * np.sin(s.ax * 125 + 1.5 * np.sin(t)) - fold * .0042 * bump(s.ax, end - .08, end - .02, .03) * np.sin(s.ax * 150 + 1.4 * np.cos(t)); return both(f, s.ax - end)
def cuff(s, x, r, w=.014, k=.007): return both(length(s.y - 1.148, s.z + .006) - r, np.abs(s.ax - x) - w) - k
def shoes(s, boot=0, big=1, toe=1):
    x, z = .099, .042; f = join([egg(s, (x, .058, .112 * big), (.05 * big, .042, .07 * big), None, 1), brick(s, (x, .058, .03), (.043 * big, .036, .09 * big), .03, None, 1), rod(s, (x - .003, .07, -.022), (x - .004, .135 + boot, -.014), .051, .05, 1)], .035); return both(f, -(s.y - .016))
def soles(s, big=1, h=.017): x = .099; f = np.minimum(both(length((s.ax - x) / 1.0, np.maximum(np.abs(s.z - .035) - .098 * big, 0) * 1.0) - .056 * big, np.abs(s.y - h) - h * .86), 1); return f - .003
def loops(s, x, n=3): return join([lock(s, [(x - .02, .09 + k * .014, .085 - k * .028), (x, .102 + k * .014, .083 - k * .028), (x + .02, .09 + k * .014, .085 - k * .028)], (.0052, .0052), .002, 1) for k in range(n)], 0)

def body(jaw=.1, chin=0, nose=1, neck=.056, ears=1, wide=1, hands=1.12, skin=1500): return [Layer('skin', 'head', HEADBOX, lambda s: head(s, jaw, chin, nose, wide, ears, neck), skin, .0055), Layer('skin', 'arm', ((-.72, 1.05, -.1), (.72, 1.22, .12)), lambda s: hand(s, hands), 900, .0055)]

# ---- hair. Everything's a cap that follows the skull, with the face cut out of it, and locks laid over the top ----
def cap(s, up=.016, back=.012, line=1.545, side=.112, low=1.37): f = egg(s, (0, 1.49, -.02 - back * .5), (.15 + up, .152 + up, .156 + up + back)); face = egg(s, (0, line - .135, .16), (side, .135, .16)); return both(cut(f, face, .02), low - s.y)
swoop = lambda s, pts, r, k=.01, flat=None, m=0: lock(s, curve(pts), r, k, m, flat)

# ---- the people ----
def commuter():     # a long belted coat, a big scarf, a bob
    def hair(s):
        f = join([cap(s, .02, .014, 1.56, .105, 1.36), egg(s, (.118, 1.43, -.02), (.05, .11, .1), (0, 0, -.06), 1), egg(s, (0, 1.41, -.1), (.12, .09, .075))], .035); f = both(f, 1.348 - s.y + .02 * np.cos(s.x * 9)); l = []
        for q, pts in ((1, [(.03, 1.642, .03), (-.045, 1.622, .115), (-.105, 1.555, .125), (-.142, 1.47, .075), (-.146, 1.39, .055)]), (1, [(.035, 1.644, .02), (.075, 1.61, .1), (.122, 1.545, .105), (.146, 1.47, .065), (.147, 1.385, .05)]), (.8, [(.03, 1.645, .0), (-.03, 1.635, .1), (-.07, 1.585, .142), (-.095, 1.54, .142)]), (.8, [(-.02, 1.64, -.06), (-.11, 1.6, -.03), (-.158, 1.5, -.02), (-.163, 1.39, .0)]), (.8, [(.05, 1.64, -.06), (.12, 1.595, -.03), (.158, 1.5, -.03), (.163, 1.39, -.01)]), (.9, [(.02, 1.645, -.06), (.06, 1.58, -.16), (.075, 1.47, -.175), (.08, 1.375, -.13)]), (.9, [(0, 1.645, -.06), (-.05, 1.58, -.165), (-.065, 1.47, -.18), (-.07, 1.375, -.135)])): l.append(swoop(s, pts, (.02 * q, .036 * q, .034 * q, .012 * q)))
        return mix(f, join(l, .004), .006)
    def coat(s):
        f = tower(s, [(.4, .205, .172, -.012), (.5, .196, .165, -.01), (.68, .172, .146, -.006), (.815, .146, .118, -.002), (.86, .138, .11, .0), (.95, .148, .117, .002), (1.06, .17, .118, -.006), (1.15, .165, .1, -.014), (1.215, .105, .078, -.016)], 2.35); t = np.arctan2(s.x, s.z); f = f - .011 * sm(.8, .45, s.y) * np.cos(t * 9 + .5) - .003 * bump(s.y, .78, .9, .04) * np.sin(s.y * 130 + 2 * np.sin(t * 2)); f = mix(f, sleeve(s, (.076, .064, .06), .53, 1, .006), .03)
        slit = both(np.abs(s.x - .02 - .02 * sm(.85, .4, s.y)) - .0045 - .02 * sm(.7, .4, s.y), -s.z, s.y - .83); return cut(f, slit, .006)
    belt = lambda s: both(np.abs(tower(s, [(.7, .16, .132, -.003), (.86, .1455, .1175, .0), (1, .158, .126, .002)], 2.35)) - .009, np.abs(s.y - .858) - .02) - .002
    lapel = lambda s: join([brick(s, (.052, 1.1, .103), (.034, .075, .008), .008, (-.12, .3, .32), 1, (1.35, 1)), hoop(s, (0, 1.21, -.012), .087, .022, (.12, 0, 0), .95)], .015)
    scarf = lambda s: join([hoop(s, (0, 1.235, .0), .088, .036, (.16, 0, .05), .95), hoop(s, (0, 1.272, .006), .082, .031, (-.1, 0, -.07), .95), swoop(s, [(.05, 1.23, .1), (.07, 1.14, .13), (.068, 1.02, .13), (.075, .93, .128)], (.035, .04, .042, .04), .01, ((0, 0, 1), 1.9))], .012) - .0025 * np.sin(s.y * 210 + s.x * 90)
    return body(.092, -.004, .9, .05, skin=1400) + [Layer('hair', 'head', ((-.24, 1.3, -.27), (.24, 1.72, .22)), hair, 1500, .006), Layer('top', 'coat', ((-.6, .37, -.24), (.6, 1.26, .24)), coat, 2300, .008), Layer('top2', 'coat', ((-.2, .78, -.18), (.2, .93, .18)), belt, 260, .006), Layer('metal', 'coat', ((-.06, .8, .06), (.06, .92, .17)), lambda s: both(brick(s, (0, .858, .124), (.026, .026, .008), .006), -brick(s, (0, .858, .124), (.015, .015, .03), .004)), 90, .004), Layer('top2', 'body', ((-.16, 1.0, -.14), (.16, 1.26, .17)), lapel, 420, .006), Layer('scarf', 'body', ((-.2, .88, -.17), (.2, 1.34, .19)), scarf, 900, .006),
        Layer('legs', 'leg', LEGBOX, lambda s: trousers(s, .9, .82, .86, hem=.1, fold=.7), 700, .007), Layer('shoe', 'leg', ((-.2, 0, -.14), (.2, .3, .24)), lambda s: join([shoes(s, .1, .96), hoop(s, (0, -9, 0), .1, .1)], 0), 520, .006), Layer('sole', 'leg', ((-.2, -.01, -.14), (.2, .06, .22)), lambda s: np.minimum(soles(s, .96), brick(s, (.099, .024, -.05), (.03, .026, .03), .008, None, 1)), 200, .006),
        Layer('bag', 'hip', ((-.36, .62, -.16), (-.12, .95, .16)), lambda s: join([brick(s, (-.215, .765, .02), (.038, .085, .105), .02, (0, 0, -.12)), brick(s, (-.237, .8, .02), (.028, .055, .108), .016, (0, 0, -.12))], .006), 260, .007), Layer('bag2', 'body', ((-.26, .8, -.16), (.2, 1.26, .18)), lambda s: both(np.abs(tower(s, [(.8, .168, .136, 0), (.95, .16, .13, 0), (1.06, .182, .13, -.006), (1.15, .177, .112, -.014), (1.23, .11, .09, -.016)], 2.35)) - .007, np.abs((s.x + .2) * .78 - (s.y - .84) * .62 * 1.0) - .017), 420, .006)]

def student():      # a hoodie, headphones round the neck, a rucksack and a lot of hair
    def hair(s):   # big, and full of curls
        f = egg(s, (0, 1.55, -.035), (.172, .146, .176)); f = f - .012 * np.sin(s.x * 62) * np.sin(s.y * 58 + 1) * np.sin(s.z * 60 + 2) - .008 * np.sin(s.x * 34 + 1) * np.sin(s.y * 31) * np.sin(s.z * 36); return both(cut(f, egg(s, (0, 1.39, .17), (.116, .148, .16)), .016), 1.405 - s.y)
    def hoodie(s):
        f = tower(s, [(.74, .168, .138, .0), (.78, .176, .147, .002), (.86, .176, .146, .006), (1.0, .172, .134, .004), (1.1, .176, .122, -.006), (1.165, .16, .1, -.014), (1.225, .1, .08, -.014)], 2.4); t = np.arctan2(s.x, s.z); f = f - .0055 * bump(s.y, .79, .9, .04) * np.sin(s.y * 105 + 2.2 * np.sin(t * 2)); f = mix(f, sleeve(s, (.082, .072, .064), .505, 1.35), .035)
        return mix(f, brick(s, (0, .9, .135), (.105, .062, .022), .02, (-.02, 0, 0), 0, (.62, 1)), .008)
    hood = lambda s: cut(join([hoop(s, (0, 1.232, -.02), .1, .04, (.2, 0, 0), .92), egg(s, (0, 1.205, -.125), (.11, .085, .06), (.35, 0, 0))], .03), egg(s, (0, 1.29, -.04), (.082, .07, .1)), .015)
    ribs = lambda s: np.minimum(both(np.abs(tower(s, [(.7, .163, .134, 0), (.76, .167, .138, 0), (.8, .17, .14, 0)], 2.4)) - .012, np.abs(s.y - .745) - .026), cuff(s, .523, .054, .018)) + .0022 * np.sin(np.arctan2(s.x * 1.2, s.z) * 60) * (s.ax < .3)
    phones = lambda s: join([both(hoop(s, (0, 1.262, .015), .113, .012, (.5, 0, 0), .92), -s.z - .02 - .0 * s.x) if 0 else hoop(s, (0, 1.262, -.01), .112, .011, (.42, 0, 0), .95)], 0)
    cups = lambda s: join([egg(s, (.078, 1.2, .118), (.046, .046, .026), (.2, .5, 0), 1)], 0)
    def pack(s): f = join([brick(s, (0, .985, -.205), (.135, .175, .07), .05, (.03, 0, 0), 0, (.86, .8)), brick(s, (0, .92, -.283), (.095, .085, .03), .025), egg(s, (0, 1.165, -.2), (.09, .035, .05))], .012); return cut(f, both(np.abs(brick(s, (0, 1.06, -.21), (.2, .012, .1), .01)) - .002, -s.y), .004)
    straps = lambda s: join([swoop(s, [(.1, 1.13, -.14), (.112, 1.215, -.06), (.112, 1.185, .055), (.115, 1.08, .127), (.13, .95, .128), (.165, .86, .05), (.14, .84, -.14)], (.021, .024, .024, .017, .014), .006, ((0, 0, 1), 1.0), 1)], 0)
    return body(.098, .016, 1.1, .056, skin=1400) + [Layer('hair', 'head', ((-.25, 1.36, -.27), (.25, 1.75, .2)), hair, 1500, .0065), Layer('top', 'body', ((-.6, .72, -.2), (.6, 1.28, .22)), hoodie, 1900, .008), Layer('top', 'body', ((-.18, 1.08, -.23), (.18, 1.31, .14)), hood, 620, .006), Layer('top2', 'body', ((-.6, .69, -.2), (.6, 1.24, .2)), ribs, 520, .006), Layer('inner', 'body', ((-.05, 1.0, .08), (.05, 1.2, .16)), lambda s: join([lock(s, [(.03, 1.185, .102), (.033, 1.12, .126), (.034, 1.05, .132)], (.005, .005, .007), .002, 1)], 0), 120, .004),
        Layer('dark', 'body', ((-.15, 1.14, -.16), (.15, 1.33, .13)), phones, 260, .005), Layer('scarf2', 'body', ((-.15, 1.13, .06), (.15, 1.27, .17)), cups, 220, .005), Layer('dark', 'body', ((-.15, 1.13, .06), (.15, 1.27, .19)), lambda s: egg(s, (.086, 1.2, .137), (.03, .03, .016), (.2, .5, 0), 1), 120, .005), Layer('bag', 'body', ((-.17, .75, -.36), (.17, 1.25, -.1)), pack, 900, .008), Layer('bag2', 'body', ((-.2, .78, -.2), (.2, 1.26, .17)), straps, 420, .006),
        Layer('legs', 'leg', LEGBOX, lambda s: trousers(s, .9, .92, .98, hem=.1, fold=1.3), 900, .007), Layer('shoe', 'leg', ((-.2, 0, -.14), (.2, .24, .26)), lambda s: shoes(s, 0, 1.1), 480, .006), Layer('sole', 'leg', ((-.2, -.01, -.14), (.2, .07, .24)), lambda s: np.minimum(soles(s, 1.1, .022), both(egg(s, (.1, .05, .165), (.052, .036, .045), None, 1), .12 - s.z)), 260, .006), Layer('inner', 'leg', ((-.16, .06, .0), (.16, .16, .15)), lambda s: loops(s, .099), 160, .004)]

def grandad():     # a flat cap, glasses, a big moustache, tweed and a tie
    hair = lambda s: both(cut(join([cap(s, .008, .006, 1.52, .118, 1.385), egg(s, (.142, 1.425, .012), (.014, .045, .03), None, 1)], .02), egg(s, (.15, 1.436, -.008), (.02, .04, .028), (.1, .35, -.12), 1), .006), s.y - 1.55)
    def tash(s): return join([swoop(s, [(.004, 1.399, .143), (.03, 1.394, .148), (.058, 1.378, .134), (.078, 1.384, .11)], (.0125, .017, .0125, .005), .006, ((0, 0, 1), 1.25), 1)], .004) - .0014 * np.sin(s.ax * 300 + s.y * 120)
    brow = lambda s: swoop(s, [(.03, 1.488, .137), (.058, 1.497, .133), (.09, 1.486, .112)], (.0075, .0105, .0055), .004, None, 1)
    def flat(s):   # the cap: a pie with a peak
        top = egg(s, (0, 1.565, .006), (.182, .07, .196), (.13, 0, 0)); f = mix(top, tower(s, [(1.53, .156, .165, -.012), (1.545, .16, .168, -.01), (1.565, .16, .168, -.01)], 2.1), .03); peak = both(np.abs(egg(s, (0, 1.548, .1), (.128, .06, .128), (.24, 0, 0))) - .0075, -(s.z - .1), s.y - 1.557 - (s.z - .1) * .02)
        return mix(both(f, 1.527 - s.y), peak, .008)
    btn = lambda s: egg(s, (0, 1.636, -.01), (.016, .008, .016))
    def specs(s): x, y, z = .058, 1.445, .156 - np.abs(s.ax - .05) * .28; r = length((s.ax - x) / 1.12, s.y - y); rim = length(np.maximum(np.abs(r - .034) - .0012, 0), s.z - z + .004) - .0045; br = rod(s, (0, 1.452, .163), (.02, 1.45, .16), .0042, .0042, 1); arm = rod(s, (.096, 1.45, .138), (.15, 1.45, .02), .0042, .0042, 1); return join([rim, br, arm], .002)
    def jacket(s):
        f = tower(s, [(.665, .178, .142, .002), (.72, .176, .143, .006), (.84, .168, .146, .012), (.95, .17, .14, .008), (1.06, .18, .126, -.002), (1.15, .166, .1, -.014), (1.215, .1, .078, -.018)], 2.45); f = mix(f, sleeve(s, (.08, .066, .06), .515, .9), .032); t = np.arctan2(s.x, s.z); f = f - .003 * bump(s.y, .82, .92, .04) * np.sin(s.y * 100 + 2 * np.sin(t * 2))
        v = both(np.abs(s.x) - .052 * sm(.93, 1.2, s.y) - .004 - .02 * sm(.8, .68, s.y), .0 - s.z); f = cut(f, v, .005); return cut(f, both(np.abs(s.ax - .095) - .04, np.abs(s.y - .79 + (s.ax - .09) * .12) - .003, -(s.z - .06)), .004)
    shirt = lambda s: tower(s, [(.8, .15, .128, .012), (.95, .156, .126, .006), (1.06, .165, .112, -.002), (1.15, .14, .09, -.012), (1.2, .09, .075, -.014)], 2.4)
    collar = lambda s: join([both(hoop(s, (0, 1.222, -.012), .066, .016, (.18, 0, 0), .95), 1.19 - s.y), brick(s, (.032, 1.2, .068), (.024, .022, .008), .006, (-.5, .2, .5), 1)], .008)
    tie = lambda s: join([egg(s, (0, 1.192, .084), (.0175, .017, .014)), brick(s, (0, 1.075, .117), (.0245, .105, .008), .006, (.09, 0, 0), 0, (.55, 1))], .006)
    lapel = lambda s: join([brick(s, (.075, 1.095, .1), (.03, .08, .009), .008, (-.1, .4, .42), 1, (1.4, 1)), hoop(s, (0, 1.216, -.03), .086, .018, (.3, 0, 0), .92)], .012)
    trim = lambda s: join([egg(s, (0, .9, .16), (.0115, .0115, .008)), egg(s, (0, .835, .16), (.0115, .0115, .008))], 0)
    return body(.106, .008, 1.5, .058, skin=1400) + [Layer('hair', 'head', ((-.2, 1.35, -.22), (.2, 1.6, .16)), hair, 500, .006), Layer('hair2', 'head', ((-.12, 1.35, .08), (.12, 1.52, .18)), lambda s: join([tash(s), brow(s)], 0), 620, .0042), Layer('hat', 'head', ((-.22, 1.49, -.23), (.22, 1.67, .27)), flat, 700, .0065), Layer('hat2', 'head', ((-.03, 1.61, -.04), (.03, 1.66, .02)), btn, 60, .005), Layer('glass', 'head', ((-.18, 1.38, 0), (.18, 1.51, .19)), specs, 700, .0036, .4),
        Layer('top', 'body', ((-.6, .64, -.18), (.6, 1.25, .2)), jacket, 2100, .0075), Layer('inner', 'body', ((-.19, .78, -.13), (.19, 1.22, .16)), shirt, 420, .007), Layer('inner', 'body', ((-.1, 1.15, -.11), (.1, 1.27, .11)), collar, 320, .005), Layer('scarf', 'body', ((-.04, .94, .06), (.04, 1.23, .16)), tie, 220, .0045), Layer('top2', 'body', ((-.17, .98, -.14), (.17, 1.27, .16)), lapel, 460, .006), Layer('metal', 'body', ((-.02, .8, .13), (.02, .93, .19)), trim, 100, .004), Layer('inner', 'arm', ((-.56, 1.08, -.08), (.56, 1.21, .07)), lambda s: cuff(s, .518, .05, .012, .006), 180, .005),
        Layer('legs', 'leg', LEGBOX, lambda s: trousers(s, .9, .98, 1.02, hem=.075, fold=.8), 800, .007), Layer('shoe', 'leg', ((-.2, 0, -.14), (.2, .2, .26)), lambda s: shoes(s, -.02, 1.0), 420, .006), Layer('sole', 'leg', ((-.2, -.01, -.14), (.2, .06, .24)), lambda s: soles(s, 1.0, .014), 200, .006)]
def nights():      # on the night shift: a hi-vis vest, a beanie, a beard and big boots
    def beard(s): f = both(skull(s, .11, .006, 1.02) - .012 + .0022 * np.sin(s.x * 120) * np.sin(s.y * 130), 1.36 - s.y + .02 * np.cos(s.x * 14) - .055, s.y - 1.372 - .078 * sm(.085, .14, s.ax), -(s.z + .01)); f = cut(f, egg(s, (0, 1.366, .15), (.04, .02, .06)), .006); return mix(f, swoop(s, [(.0, 1.394, .147), (.022, 1.391, .146), (.046, 1.374, .132), (.06, 1.35, .118)], (.0055, .008, .008, .008), .005, None, 1), .006)
    beanie = lambda s: mix(both(egg(s, (0, 1.53, -.02), (.17, .16, .178)) - .003 * np.sin(np.arctan2(s.x, s.z + .016) * 20) * sm(1.67, 1.6, s.y), 1.545 - s.y), egg(s, (0, 1.665, -.05), (.07, .045, .07)), .05); turn = lambda s: both(np.abs(egg(s, (0, 1.505, -.016), (.172, .152, .178))) - .014, np.abs(s.y - 1.55 - s.z * .06) - .032) - .003 * np.sin(np.arctan2(s.x, s.z + .016) * 20)
    crop = lambda s: both(cut(cap(s, .006, .002, 1.53, .122, 1.375), egg(s, (.152, 1.436, -.008), (.02, .04, .028), (.1, .35, -.12), 1), .006), s.y - 1.545)
    def coat(s): f = tower(s, [(.69, .186, .148, .0), (.75, .19, .152, .002), (.88, .188, .15, .006), (1.0, .19, .144, .004), (1.1, .194, .13, -.005), (1.17, .172, .104, -.014), (1.24, .098, .08, -.014)], 2.5); t = np.arctan2(s.x, s.z); f = f - .005 * bump(s.y, .74, .88, .04) * np.sin(s.y * 95 + 2 * np.sin(t * 2)); return mix(f, sleeve(s, (.09, .076, .067), .515, 1.2), .035)
    coll = lambda s: both(hoop(s, (0, 1.245, -.012), .086, .026, (.2, 0, 0), .95), -(s.y - 1.2))
    big = lambda s, g=0: tower(s, [(.735, .2 + g, .163 + g, .002), (.88, .2 + g, .163 + g, .006), (1.0, .2 + g, .156 + g, .004), (1.1, .202 + g, .142 + g, -.005), (1.17, .18 + g, .116 + g, -.014), (1.235, .115 + g, .092 + g, -.014)], 2.5)
    def vest(s): f = both(big(s), .75 - s.y, -egg(s, (.215, 1.12, -.01), (.062, .105, .16), None, 1)); v = both(np.abs(s.x) - .085 * sm(1.0, 1.24, s.y) - .003, -s.z); return cut(f, join([v, egg(s, (0, 1.27, -.01), (.1, .1, .1))], 0), .005)
    def tape(s): shell = np.abs(big(s, .0035)) - .0035; band = np.minimum(np.abs(s.y - .83) - .02, np.abs(s.y - .93) - .02); up = both(np.abs(s.ax - .112) - .018, .93 - s.y); return both(shell, np.minimum(band, up), -egg(s, (.215, 1.12, -.01), (.066, .11, .17), None, 1), -both(np.abs(s.x) - .085 * sm(1.0, 1.24, s.y) - .006, -s.z))
    card = lambda s: brick(s, (-.112, 1.02, .151), (.026, .034, .005), .005, (-.1, 0, 0))
    return body(.11, .012, 1.35, .064, wide=1.03, hands=1.22, skin=1400) + [Layer('hair', 'head', ((-.19, 1.27, -.05), (.19, 1.5, .19)), beard, 900, .005), Layer('hair', 'head', ((-.2, 1.34, -.23), (.2, 1.57, .16)), crop, 420, .006), Layer('hat', 'head', ((-.21, 1.5, -.23), (.21, 1.73, .2)), beanie, 620, .0065), Layer('hat2', 'head', ((-.21, 1.48, -.23), (.21, 1.62, .2)), turn, 760, .0058), Layer('top', 'body', ((-.6, .66, -.2), (.6, 1.27, .21)), coat, 1900, .008), Layer('top2', 'body', ((-.13, 1.19, -.13), (.13, 1.3, .12)), coll, 320, .006), Layer('scarf', 'body', ((-.23, .72, -.2), (.23, 1.26, .2)), vest, 1000, .007), Layer('scarf2', 'body', ((-.23, .78, -.2), (.23, 1.26, .2)), tape, 1000, .0042, .6), Layer('inner', 'body', ((-.15, .97, .12), (-.07, 1.07, .18)), card, 40, .004),
        Layer('legs', 'leg', LEGBOX, lambda s: trousers(s, .9, 1.04, 1.12, hem=.13, fold=1.2), 850, .007), Layer('shoe', 'leg', ((-.2, 0, -.15), (.2, .26, .27)), lambda s: shoes(s, .05, 1.16), 480, .006), Layer('sole', 'leg', ((-.2, -.01, -.15), (.2, .07, .26)), lambda s: soles(s, 1.16, .022), 220, .006), Layer('inner', 'leg', ((-.16, .06, .0), (.16, .18, .15)), lambda s: loops(s, .099), 160, .004)]
def raincoat():    # caught in it with the hood up: a yellow raincoat and wellies
    def hood(s):
        out = join([egg(s, (0, 1.5, -.03), (.2, .196, .2)), egg(s, (0, 1.63, -.1), (.09, .07, .1)), egg(s, (0, 1.29, -.03), (.16, .08, .135))], .05); inn = join([egg(s, (0, 1.49, -.02), (.176, .176, .18)), egg(s, (0, 1.455, .16), (.132, .148, .16))], .03); return both(cut(out, inn, .012), 1.235 - s.y, s.z - .135 + np.abs(s.y - 1.5) * .12)
    fringe = lambda s: both(egg(s, (0, 1.497, -.02), (.187, .185, .2)), join([cap(s, .004, 0, 1.55, .1, 1.42)] + [swoop(s, p, (.014, .024, .018, .005), .006) for p in ([(.03, 1.635, .06), (-.01, 1.6, .125), (-.05, 1.54, .142), (-.075, 1.49, .128)], [(.03, 1.635, .06), (.035, 1.6, .125), (.02, 1.545, .147), (.004, 1.508, .148)], [(.04, 1.635, .05), (.085, 1.59, .11), (.112, 1.52, .104), (.122, 1.44, .092)], [(-.05, 1.62, .06), (-.1, 1.57, .1), (-.122, 1.5, .096), (-.126, 1.4, .09)])], .008))
    def coat(s):
        f = tower(s, [(.47, .222, .19, -.006), (.6, .206, .176, -.004), (.8, .184, .156, .0), (.95, .175, .143, .002), (1.07, .174, .124, -.005), (1.15, .162, .1, -.013), (1.22, .105, .08, -.014)], 2.3); t = np.arctan2(s.x, s.z); f = f - .008 * sm(.85, .5, s.y) * np.cos(t * 7 + .4); f = mix(f, sleeve(s, (.084, .074, .07), .52, .9, .008), .035); return cut(f, both(np.abs(s.x - .035) - .0035, -s.z), .005)
    flaps = lambda s: join([brick(s, (.118, .83, .134), (.05, .028, .012), .01, (.03, .42, 0), 1)], 0); pops = lambda s: join([egg(s, (.012, y, z), (.013, .013, .009)) for y, z in ((1.09, .118), (.985, .143), (.87, .156), (.75, .164))], 0)
    welly = lambda s: join([shoes(s, .13, 1.08), both(rod(s, (.097, .1, -.018), (.094, .33, -.008), .055, .066, 1), s.y - .325)], .02); rim = lambda s: both(np.abs(length(s.ax - .094, s.z + .008) - .064) - .008, np.abs(s.y - .318) - .014)
    return body(.094, -.002, .95, .05, skin=1300) + [Layer('hair', 'head', ((-.2, 1.36, -.2), (.2, 1.68, .2)), fringe, 1000, .006), Layer('top', 'head', ((-.24, 1.21, -.27), (.24, 1.74, .18)), hood, 1500, .0075), Layer('top', 'coat', ((-.6, .44, -.24), (.6, 1.26, .24)), coat, 2100, .008), Layer('top2', 'coat', ((-.2, .78, .02), (.2, .88, .2)), flaps, 200, .006), Layer('metal', 'coat', ((-.02, .72, .09), (.04, 1.12, .19)), pops, 200, .0045),
        Layer('legs', 'leg', LEGBOX, lambda s: trousers(s, .9, .86, .9, hem=.24, fold=.6), 600, .007), Layer('shoe', 'leg', ((-.2, 0, -.14), (.2, .35, .26)), welly, 620, .0065), Layer('scarf', 'leg', ((-.19, .29, -.09), (.19, .345, .08)), rim, 260, .005), Layer('sole', 'leg', ((-.2, -.01, -.14), (.2, .07, .24)), lambda s: soles(s, 1.08, .02), 200, .006)]
def hijab():       # a headscarf, a long open coat over a dress, and a handbag
    def scarf(s):
        f = join([egg(s, (0, 1.495, -.03), (.168, .172, .176)), egg(s, (0, 1.36, .0), (.128, .1, .118)), egg(s, (0, 1.24, -.005), (.15, .07, .122))], .05); f = cut(f, join([egg(s, (0, 1.447, .15), (.104, .118, .1)), egg(s, (0, 1.41, .1), (.082, .085, .09))], .02), .012); a = np.arctan2(s.x, s.y - 1.42); f = f - .0032 * np.sin(length(s.x, s.y - 1.45) * 105 + 1.2 * np.sin(a * 2 + .5)) * sm(1.5, 1.38, s.y) * (s.z > -.12)
        return mix(f, swoop(s, [(.1, 1.33, .06), (.045, 1.285, .11), (-.04, 1.24, .125), (-.115, 1.215, .085), (-.15, 1.2, -.02)], (.022, .03, .034, .03, .02), .01, ((0, 0, 1), 1.5)), .015)
    under = lambda s: both(np.abs(egg(s, (0, 1.485, -.014), (.154, .157, .163))) - .005, 1.527 - s.y - .12 * s.ax, s.y - 1.575, .06 - s.z)
    def coat(s):
        f = tower(s, [(.3, .212, .176, -.008), (.5, .192, .16, -.006), (.72, .172, .144, -.002), (.86, .156, .126, .0), (.96, .154, .12, .002), (1.07, .168, .116, -.005), (1.15, .16, .098, -.014), (1.215, .1, .076, -.016)], 2.3); t = np.arctan2(s.x, s.z); f = f - .009 * sm(.8, .4, s.y) * np.cos(t * 8); f = mix(f, sleeve(s, (.076, .066, .066), .525, .9, .012), .032); return cut(f, both(np.abs(s.x) - .05 - .018 * sm(1.0, .4, s.y), -s.z), .006)
    def dress(s): f = tower(s, [(.2, .186, .15, -.006), (.5, .168, .136, -.004), (.8, .148, .122, .0), (.95, .144, .112, .002), (1.07, .155, .104, -.005), (1.17, .12, .082, -.014)], 2.2); t = np.arctan2(s.x, s.z); return f - .006 * sm(.8, .3, s.y) * np.cos(t * 14)
    edge = lambda s: both(np.abs(tower(s, [(.32, .214, .178, -.008), (.5, .194, .162, -.006), (.72, .174, .146, -.002), (.86, .158, .128, .0), (.96, .156, .122, .002), (1.07, .17, .118, -.005), (1.15, .162, .1, -.014)], 2.3)) - .006, np.abs(s.ax - .062 - .018 * sm(1.0, .4, s.y)) - .012, -s.z)
    bag = lambda s: join([brick(s, (.222, .7, .02), (.034, .068, .1), .018, (0, 0, .1), 0, (.8, .82)), ], 0); strap = lambda s: both(np.abs(length((s.y - .768) / 1.25, s.z - .02) - .062) - .006, np.abs(s.x - .214 + (s.y - .76) * .1) - .009, .75 - s.y); clasp = lambda s: egg(s, (.258, .725, .02), (.008, .013, .013))
    return body(.09, -.006, .9, .05, ears=0, skin=1200) + [Layer('scarf', 'head', ((-.22, 1.14, -.25), (.22, 1.72, .2)), scarf, 1900, .0065), Layer('scarf2', 'head', ((-.18, 1.49, .0), (.18, 1.62, .18)), under, 320, .005), Layer('top', 'coat', ((-.6, .27, -.24), (.6, 1.26, .24)), coat, 2300, .008), Layer('top2', 'coat', ((-.12, .3, .03), (.12, 1.17, .2)), edge, 520, .005), Layer('legs', 'coat', ((-.22, .17, -.2), (.22, 1.2, .18)), dress, 900, .008),
        Layer('shoe', 'leg', ((-.2, 0, -.14), (.2, .24, .24)), lambda s: shoes(s, .06, .94), 420, .006), Layer('sole', 'leg', ((-.2, -.01, -.14), (.2, .06, .22)), lambda s: soles(s, .94, .014), 200, .006), Layer('bag', 'hip', ((.15, .6, -.12), (.3, .8, .16)), bag, 240, .006), Layer('bag2', 'hip', ((.17, .74, -.08), (.27, .87, .12)), strap, 200, .0045), Layer('metal', 'hip', ((.24, .7, 0), (.28, .75, .04)), clasp, 40, .0045)]

# ---- turning somebody into a file ----
def weights(p, goes, tails):   # which bones each corner moves with. p: corners. goes: what it's part of
    x, y, z = p.T; ax = np.abs(x); W = np.zeros((len(p), len(BONES))); J = JOINTS; left = x > 0
    if goes == 'head': k = sm(1.265, 1.33, y); W[:, ix['head']] = k; W[:, ix['spine']] = 1 - k; return W
    sh, el, wr = J['shoulder'][0], J['elbow'][0], J['wrist'][0]
    if goes == 'hip': W[:, ix['hips']] = .75; W[:, ix['legR' if x.mean() < 0 else 'legL']] = .25; return W
    arm = np.zeros(len(p)) if goes == 'leg' else np.ones(len(p)) if goes == 'arm' else np.maximum(sm(sh - .03, sh + .045, ax) * sm(1.03, 1.1, y), (ax > sh + .1) * (y > 1.0))
    fore = sm(el - .035, el + .035, ax); hnd = sm(wr - .012, wr + .014, ax) if goes == 'arm' else 0 * ax; spine = sm(.8, .9, y)
    skirt = goes == 'coat'; go = sm(.86, .7, y) if skirt else sm(J['hip'][1] + .06, J['hip'][1] - .09, y) if goes == 'leg' else sm(.79, .7, y) * .75; shin = sm(J['knee'][1] + .045, J['knee'][1] - .045, y) if goes == 'leg' else 0 * y; foot = sm(J['ankle'][1] + .03, J['ankle'][1] - .02, y) if goes == 'leg' else 0 * y
    share = sm(-.022, .022, x) if goes == 'leg' else sm(-.07, .07, x); fr = sm(-.06, .05, z); swing = go * (1 - (.3 + .62 * fr)) if skirt and tails else 0 * y; leg = go - swing if not skirt or tails else go * .8
    for S, side, q in (('L', share, left), ('R', 1 - share, ~left)):
        for b, v in (('hand', fore * hnd), ('fore', fore * (1 - hnd)), ('arm', 1 - fore)): W[:, ix[b + S]] += arm * v * q
        for b, v in (('foot', shin * foot), ('shin', shin * (1 - foot)), ('leg', 1 - shin)): W[:, ix[b + S]] += (1 - arm) * leg * side * v
        W[:, ix['wing' + S]] += (1 - arm) * swing * side
    W[:, ix['hips']] += (1 - arm) * (1 - leg - swing) * (1 - spine); W[:, ix['spine']] += (1 - arm) * (1 - leg - swing) * spine; return W
def pack(name, layers, kind='', tails=False, scale=1, ink=()):
    V, N, U, B, W, F, fv = [], [], [], [], [], [], 0; skin = None; field = lambda p, but=None: np.minimum.reduce([L.at(p) for L in layers if L is not but])
    for L in layers:
        v, t = L.mesh(lambda p: field(p, L)); inside = field(v, L) < -.009; t = t[~inside[t].all(1)]; used, inv = np.unique(t, return_inverse=True); v = v[used]; t = inv.reshape(-1, 3); n = L.normal(v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); acc = np.zeros_like(v); [np.add.at(acc, t[:, k], fn) for k in range(3)]; acc /= np.linalg.norm(acc, axis=1, keepdims=True) + 1e-12; n = n * .6 + acc * .4; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        dark = np.zeros(len(v))
        for d, k in ((.02, .3), (.05, .35), (.11, .35)): dark += k * np.clip(1 - np.maximum(field(v + n * d), 0) / d, 0, 1)
        light = np.clip(.86 - .66 * dark * L.shade + .07 * n[:, 1], .02, .88)
        if L.mat.startswith('hair'): a = np.arctan2(v[:, 0], v[:, 2]); light = np.clip(light + .3 * bump(n[:, 1] + .1 * np.sin(a * 13) + .05 * np.sin(a * 29 + 1), .5, .66, .1) * (n[:, 2] > -.5), .02, 1)   # the shine round the top of it
        q = weights(v, L.goes, tails); q = q / q.sum(1, keepdims=True)
        F.append(t + fv); V.append(v); N.append(n); U.append(np.stack([np.full(len(v), (MATS.index(L.mat) + .5) / len(MATS)), light], 1)); W.append(q); B.append(np.clip(1.15 - 1.5 * dark, .12, 1) * (1. if L.mat not in ink else .45)); 
        if L.mat == 'skin' and L.goes == 'head': skin = (t + fv, v, n)
        print(f'  {L.mat:7} {L.goes:5} {len(t):5} triangles{"   TOUCHES ITS BOX" if L.open else ""}'); fv += len(v)
    V, N, U, W, ik, F = [np.concatenate(q) for q in (V, N, U, W, B, F)]; o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    V = V * scale; at = lambda j: [round(float(q) * scale, 4) for q in j]; lo, hi = V.min(0), V.max(0); q16 = np.round((V - lo) / (hi - lo) * 65535).astype('<u2'); padb = lambda b: b + b'\0' * (-len(b) % 4)
    # the square the eyes and mouth are drawn on, straight on to the front of the head
    t, v, n = skin; used = np.unique(t); fu = np.stack([V[:, 0] / scale / .3 + .5, .5 - (V[:, 1] / scale - 1.432) / .3], 1); base = t.min(); q = v[t - base]; m = q.mean(1); fn = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12; ok = (fn[:, 2] > .12) & (m[:, 2] > .03) & (m[:, 1] > 1.3); f = t[ok]; vi, inv = np.unique(f, return_inverse=True)
    far = np.hypot((fu[:, 0] - .5) / .36, (fu[:, 1] - .52) / .4); face = np.zeros(len(V), bool); face[vi] = True; ik = np.where(face, np.clip((far - .75) / .5, 0, 1) * 1.4 - .4, ik); ik = np.round(ik * 127); ik[ik == 0] = 1; nb = np.concatenate([np.round(N * 127), ik[:, None]], 1).astype('i1')
    head = dict(kind=name, n=len(V), tris=len(F), lo=lo.round(5).tolist(), size=(hi - lo).round(5).tolist(), joints=dict({k: at(j) for k, j in JOINTS.items()}, ear=[]), back=round(-.13 * scale, 4), belt=round(.86 * scale, 4), top=round(float(hi[1]), 3), tails=tails, scale=scale)
    js = json.dumps(head, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); uv = lambda a: np.round(np.clip((a + 1) / 3, 0, 1) * 65535).astype('<u2')
    open(OUT + f'folk-{name}.bin', 'wb').write(struct.pack('<I', len(js)) + js + padb(q16.tobytes()) + padb(np.round(U * 65535).astype('<u2').tobytes()) + padb(nb.tobytes()) + padb(o.astype('u1').tobytes()) + padb(w8.astype('u1').tobytes()) + padb(F.astype('<u2').tobytes()) + struct.pack('<II', len(vi), len(f)) + padb(vi.astype('<u2').tobytes()) + padb(uv(fu[vi]).tobytes()) + padb(inv.reshape(-1, 3).astype('<u2').tobytes()))
    print(name, len(V), 'corners', len(F), 'triangles', os.path.getsize(OUT + f'folk-{name}.bin') // 1024, 'kB, face', len(f))
FOLK = {'commuter': (commuter, dict(tails=True)), 'student': (student, dict(scale=1)), 'grandad': (grandad, dict(scale=.97)), 'nights': (nights, dict(scale=1.04)), 'raincoat': (raincoat, dict(scale=.98, tails=True)), 'hijab': (hijab, dict(scale=.98, tails=True))}
if __name__ == '__main__':
    for k in sys.argv[1:] or FOLK: f, o = FOLK[k]; pack(k, f(), **o)
