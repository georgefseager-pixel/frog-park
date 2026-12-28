"""The instruments and the mixing desk. Every sound in the game is made with these: no recordings, nothing bought.
Sounds are numpy arrays at 44100 a second, mono (n,) or stereo (n, 2)."""
import numpy as np
from numba import njit
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 44100
rng = np.random.default_rng(7)
N = lambda secs: int(round(secs * SR))
T = lambda secs: np.arange(N(secs)) / SR
hz = lambda note: 440.0 * 2 ** ((note - 69) / 12)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def note(s):
    """'Bb2' to a number, middle C (C4) being 60"""
    return NAMES[s[0]] + s.count('#') - s[1:].count('b') + 12 * (int(s.lstrip('ABCDEFG#b')) + 1)


# ---- shapes over time ----
def fade(n, a=0.002, r=0.01):
    e = np.ones(n); A, R = min(n, N(a)), min(n, N(r))
    if A: e[:A] *= np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e


def decay(n, t, a=0.001):
    """up in a, then falls to about a thousandth in t"""
    e = np.exp(-6.9 * np.arange(n) / (t * SR)); A = max(1, N(a)); e[:A] *= np.linspace(0, 1, A)[:len(e)]
    return e * fade(n, 0, min(0.01, n / SR / 4))


def adsr(secs, a, d, s, r):
    """held for secs, then let go over r"""
    n, A, D = N(secs), max(1, N(a)), max(1, N(d)); t = np.arange(n)
    e = np.where(t < A, t / A, s + (1 - s) * np.exp(-4 * (t - A) / D)); last = e[-1] if n else 0
    return np.concatenate([e, last * np.exp(-5 * np.arange(N(r)) / max(1, N(r)))]) * fade(n + N(r), 0, 0.004)


def curve(points, n):
    """[(secs, value), ...] joined up, evenly in pitch"""
    t, v = zip(*points); return np.exp(np.interp(np.arange(n) / SR, t, np.log(np.maximum(1e-6, v))))


# ---- things that make a noise ----
def noise(n): return rng.standard_normal(n) * 0.35
def pink(n):
    w = np.fft.rfft(rng.standard_normal(n)); f = np.maximum(1, np.arange(len(w))); y = np.fft.irfft(w / np.sqrt(f), n); return y / (np.abs(y).max() + 1e-9) * 0.8


def sine(f, n=None, ph=0.0):
    f = np.full(n, float(f)) if np.isscalar(f) else f; return np.sin(2 * np.pi * np.cumsum(f) / SR + ph)


@njit(cache=True)
def _blep(ph, dt):
    if ph < dt: x = ph / dt; return x + x - x * x - 1
    if ph > 1 - dt: x = (ph - 1) / dt; return x * x + x + x + 1
    return 0.0


@njit(cache=True)
def _saw(f, sr, ph):
    y = np.empty(len(f))
    for i in range(len(f)):
        dt = f[i] / sr; ph += dt
        if ph >= 1: ph -= 1
        y[i] = 2 * ph - 1 - _blep(ph, dt)
    return y


def saw(f, n=None, ph=None):
    f = np.full(n, float(f)) if np.isscalar(f) else np.asarray(f, float); return _saw(f, SR, rng.random() if ph is None else ph)


def pulse(f, n=None, w=0.5):
    f = np.full(n, float(f)) if np.isscalar(f) else np.asarray(f, float); p = rng.random(); return (_saw(f, SR, p) - _saw(f, SR, (p + w) % 1)) * 0.7


# ---- filters ----
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, min(f, SR * 0.49), 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, min(hi, SR * 0.49)], 'band', fs=SR, output='sos'), x, axis=0)
def ring(x, f, q):
    b, a = signal.iirpeak(f, q, fs=SR); return signal.lfilter(b, a, x, axis=0)


def shelf(x, f, db, high=True):
    """turn up everything above f (or below it)"""
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / 2 * np.sqrt(2); k = 1 if high else -1; q = 2 * np.sqrt(A) * al
    b = [A * ((A + 1) + k * (A - 1) * c + q), -2 * k * A * ((A - 1) + k * (A + 1) * c), A * ((A + 1) + k * (A - 1) * c - q)]
    a = [(A + 1) - k * (A - 1) * c + q, 2 * k * ((A - 1) - k * (A + 1) * c), (A + 1) - k * (A - 1) * c - q]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


def bell(x, f, db, q=1.0):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    return signal.lfilter(np.array([1 + al * A, -2 * c, 1 - al * A]) / (1 + al / A), np.array([1 + al / A, -2 * c, 1 - al / A]) / (1 + al / A), x, axis=0)


@njit(cache=True)
def _svf(x, f, q, mode, sr):
    a1 = a2 = 0.0; y = np.empty(len(x)); k = 1 / q
    for i in range(len(x)):
        g = np.tan(np.pi * min(f[i], sr * 0.45) / sr); h = 1 / (1 + g * (g + k)); v3 = x[i] - a2; v1 = h * a1 + g * h * v3; v2 = a2 + g * v1
        a1 = 2 * v1 - a1; a2 = 2 * v2 - a2; y[i] = v2 if mode == 0 else v1 if mode == 1 else x[i] - k * v1 - v2
    return y


def sweep(x, f, q=0.8, mode='low'):
    """a filter that moves. f: one number for every sample, or points for curve()"""
    if isinstance(f, list): f = curve(f, len(x))
    elif np.isscalar(f): f = np.full(len(x), float(f))
    return _svf(np.asarray(x, float), np.asarray(f, float), q, {'low': 0, 'band': 1, 'high': 2}[mode], SR)


# ---- the desk ----
def drive(x, k): return np.tanh(x * k) / np.tanh(k)
def small(x, k=0.7):
    """what a phone's speaker can't play it can hint at: the ear fills in a low note from the ones above it"""
    low = lp(x, 170, 2); h = np.tanh(low / (np.abs(low).max() + 1e-9) * 5); return x + bp(h, 260, 1300, 1) * k * np.abs(low).max()


def norm(x, peak=0.9): return x * (peak / (np.abs(x).max() + 1e-9))
def pan(x, p=0.0):
    """-1 left, 1 right"""
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.414 if x.ndim == 1 else x * [min(1, 1 - p), min(1, 1 + p)]


def chorus(x, depth=0.0025, rate=0.6, mix=0.5, delay=0.012):
    """mono in, wide out"""
    n = len(x); t = np.arange(n); out = []
    for ph in (0, np.pi / 2):
        d = (delay + depth * np.sin(2 * np.pi * rate * t / SR + ph)) * SR; out.append(x * (1 - mix * 0.5) + mix * np.interp(t - d, t, x, left=0))
    return np.stack(out, 1)


_rooms = {}
def room(secs=1.8, bright=5000, dark=180, pre=0.012, seed=3):
    """what a place does to a sound: two sides of dying noise, losing its top as it goes"""
    k = (secs, bright, dark, pre, seed)
    if k in _rooms: return _rooms[k]
    r = np.random.default_rng(seed); n = N(secs * 1.2); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        for lo, hi, l in ((dark, 500, 1.1), (500, 2000, 1.0), (2000, bright, 0.55)):
            if hi <= lo: continue
            ir[:, c] += bp(r.standard_normal(n), lo, hi, 1) * np.exp(-6.9 * t / (secs * l))
        for q in range(9): i = N(0.006 + 0.07 * r.random() ** 1.4); ir[i, c] += r.choice([-1, 1]) * 3.2 * np.exp(-i / N(0.05))
    ir = np.concatenate([np.zeros((N(pre), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0)); _rooms[k] = ir; return ir


def wet(x, ir, mix=0.25, tail=True):
    """x with some of the room in it"""
    x2 = x if x.ndim == 2 else np.stack([x, x], 1); w = signal.fftconvolve(x2, ir, axes=0)
    if not tail: w = w[:len(x2)]
    y = w * mix * 1.2; y[:len(x2)] += x2; return y


def loopwet(x, ir, mix):
    """the same, but the tail comes round to the start, so a loop has no join"""
    n = len(x); w = signal.fftconvolve(x, ir, axes=0); y = np.zeros_like(x)
    for i in range(0, len(w), n): p = w[i:i + n]; y[:len(p)] += p
    return x + y * mix * 1.2


@njit(cache=True)
def _squash(level, thr, ratio, a, r):
    g = np.empty(len(level)); e = 0.0
    for i in range(len(level)):
        over = max(0.0, level[i] - thr) * (1 - 1 / ratio); e += (over - e) * (a if over > e else r); g[i] = -e
    return g


def squash(x, thr=-18, ratio=3, a=0.008, r=0.12, gain=0):
    """evens out loud and quiet"""
    m = np.abs(x) if x.ndim == 1 else np.abs(x).max(1); lv = 20 * np.log10(lp(m, 60, 1).clip(1e-6)); g = 10 ** ((_squash(lv, thr, ratio, 1 - np.exp(-1 / (a * SR)), 1 - np.exp(-1 / (r * SR))) + gain) / 20)
    return x * (g if x.ndim == 1 else g[:, None])


def limit(x, top=0.89):
    """nothing over top, turned down smoothly just before it would be"""
    m = np.abs(x) if x.ndim == 1 else np.abs(x).max(1); w = N(0.004); g = np.minimum(1, top / np.maximum(1e-9, maximum_filter1d(m, 2 * w + 1))); g = uniform_filter1d(g, w); return np.clip(x * (g if x.ndim == 1 else g[:, None]), -top, top)


def add(bus, x, at, v=1.0, p=None, wrap=False):
    """put x on the bus at a time in seconds. wrap: what runs off the end comes back at the start"""
    if bus.ndim == 2 and x.ndim == 1: x = pan(x, p or 0)
    elif p and x.ndim == 2: x = pan(x, p)
    i, n = N(at), len(bus)
    if wrap: i %= n
    while len(x):
        if i < 0: x = x[-i:]; i = 0; continue
        k = min(len(x), n - i)
        if k > 0: bus[i:i + k] += x[:k] * v
        if not wrap: return
        x = x[max(k, 0):]; i = 0


# ---- instruments: (note number, seconds held, how hard 0..1) ----
def ep(n, d, v=0.7):
    """electric piano: a bell-ish knock at the front, then warm"""
    f = hz(n); m = N(d + 0.5); t = np.arange(m) / SR; k = np.exp(-t * (0.9 + f / 700)); wob = 1 + 0.0006 * np.sin(2 * np.pi * 5 * t)
    a = np.sin(2 * np.pi * f * t * wob + (1.5 * v ** 1.5 * np.exp(-t * 3.2) + 0.35) * np.sin(2 * np.pi * f * t)); b = np.sin(2 * np.pi * f * 1.003 * t + 0.45 * v * np.exp(-t * 16) * np.sin(2 * np.pi * f * 14 * t))
    e = k * np.where(t < d, 1, np.exp(-(t - d) * 11)) * np.minimum(1, t / 0.002); return lp(drive((a * 0.75 + b * 0.4) * e * (0.35 + v * 0.65), 1.3), 1800 + 3200 * v, 1) * 0.5


def bass(n, d, v=0.8, bite=0.5):
    """finger bass: a sine under a saw that closes"""
    f = hz(n); m = N(d + 0.06); t = np.arange(m) / SR; e = np.minimum(1, t / 0.004) * (0.55 * np.exp(-t * 5) + 0.45 * np.exp(-t * 0.8)) * np.where(t < d, 1, np.exp(-(t - d) * 90))
    s = sweep(saw(f, m) * 0.7 + pulse(f, m, 0.35) * 0.5, 90 + f * 1.5 + (500 + 2300 * bite * v) * np.exp(-t * 14), 1.1); low = np.sin(2 * np.pi * f * t); pluck = bp(noise(m), 700, 2600, 1) * np.exp(-t * 170) * 0.7 * bite
    return drive((s * 0.62 + low * 0.7 + pluck) * e * v, 1.6) * 0.62


def upright(n, d, v=0.8):
    """a big wooden bass, plucked"""
    f = hz(n); m = N(d + 0.12); y = pluck(n, d + 0.1, 0.45, 0.35)[:m]; y = np.pad(y, (0, m - len(y))); t = np.arange(m) / SR; body = np.sin(2 * np.pi * f * t * (1 + 0.012 * np.exp(-t * 40))) * np.exp(-t * 2.2)
    e = np.minimum(1, t / 0.003) * np.where(t < d, 1, np.exp(-(t - d) * 45)); return drive(lp(y * 0.8 + body * 0.75 + bp(noise(m), 300, 1500, 1) * np.exp(-t * 120) * 0.5, 2600, 1) * e * v, 1.5) * 0.7


@njit(cache=True)
def _string(n, p, damp, bright, burst):
    M = int(p) + 1; buf = burst[:M + 1].copy(); y = np.empty(n); i = 0; last = 0.0
    for k in range(n):
        j = (i + 1) % M; s = buf[i]; y[k] = s; o = (1 - bright) * 0.5 * (s + last) + bright * s; last = s; buf[i] = o * damp; i = j
    return y


def pluck(n, d, bright=0.5, soft=0.0):
    """a string, plucked. Tuned by being made near the pitch, then stretched on to it"""
    f = hz(n); m = N(d); L = int(SR / f); real = SR / (L + 1 + 0.5 * (1 - bright)); b = rng.uniform(-1, 1, L + 3); b = lp(np.tile(b, 3), 9000 * (1 - soft) + 900, 1)[L:2 * L + 3]; b = b - b.mean(); b /= np.abs(b).max() + 1e-9
    y = _string(int(m * f / real) + 8, float(L), 0.9985 ** max(0.4, 110 / f), bright, np.pad(b, (0, 4))); return np.interp(np.arange(m) * f / real, np.arange(len(y)), y) * fade(m, 0.0005, 0.02)


def guitar(notes, d, v=0.8, mute=False, gain=9):
    """an electric guitar through a hot amp"""
    m = N(d + 0.08); x = np.zeros(m)
    for q in notes:
        for det in (-0.05, 0.06): y = pluck(q + det, d + 0.08, 0.35 if mute else 0.62); x[:len(y)] += y[:m]
    t = np.arange(m) / SR; x *= np.where(t < d, 1, np.exp(-(t - d) * 60)) * (np.exp(-t * 16) if mute else 1); x = hp(x, 90, 1); y = np.tanh(bell(x, 700, 5, 0.8) * gain * v) ; y = lp(hp(y, 85, 2), 4300, 3); return bell(y, 2600, 4, 1.2) * 0.4 * v


def strings(notes, d, v=0.6, a=0.35, r=0.6, bright=2400, wide=True, vib=0.0035):
    """a section: seven players a note, none quite together"""
    m = N(d + r); out = np.zeros((m, 2)); t = np.arange(m) / SR; e = adsr(d, a, 1.0, 0.85, r)[:m]
    for q in notes:
        for k in range(7):
            f = hz(q + rng.normal(0, 0.055)) * (1 + vib * np.minimum(1, t / 0.6) * np.sin(2 * np.pi * (4.6 + rng.random() * 1.3) * t + rng.random() * 7)); out += pan(saw(f), (k - 3) / 3.4 if wide else 0) * 0.16
    e2 = e * (0.7 + 0.3 * e); out = np.stack([sweep(out[:, c], 300 + bright * e2 * (0.4 + v), 0.7) for c in range(2)], 1); return bell(hp(out, 110, 1), 420, -2) * e[:, None] * v * 0.75


def stab(notes, d, v=0.9, bright=5200):
    """brass, all at once and hard"""
    m = N(d + 0.16); t = np.arange(m) / SR; out = np.zeros((m, 2)); e = np.minimum(1, t / 0.012) * (0.6 + 0.4 * np.exp(-t * 9)) * np.where(t < d, 1, np.exp(-(t - d) * 26))
    for q in notes:
        for k in range(4): f = hz(q + rng.normal(0, 0.06)) * (1 - 0.018 * np.exp(-t * 55)); out += pan(saw(f), (k - 1.5) / 1.9) * 0.24
    c = 260 + bright * v * (0.35 + 0.65 * np.exp(-t * 7)) * np.minimum(1, t / 0.03 + 0.25); out = np.stack([sweep(out[:, k], c, 0.9) for k in range(2)], 1); return drive(bell(hp(out, 120, 1), 1300, 3) * e[:, None] * v, 1.7) * 0.5


VOWEL = {'ah': [(700, 9, 1), (1150, 10, 0.55), (2700, 12, 0.22), (3500, 12, 0.12)], 'oh': [(420, 8, 1), (800, 9, 0.5), (2500, 12, 0.1)], 'oo': [(310, 7, 1), (760, 9, 0.28), (2300, 12, 0.05)]}
def choir(notes, d, v=0.6, a=0.6, r=1.0, say='ah'):
    """a lot of people a long way off, singing one vowel"""
    m = N(d + r); t = np.arange(m) / SR; out = np.zeros((m, 2)); e = adsr(d, a, 1.0, 0.9, r)[:m]
    for q in notes:
        for k in range(6):
            j = np.interp(np.arange(m), np.arange(m // 4000 + 3) * 4000, rng.normal(0, 0.0022, m // 4000 + 3)); f = hz(q + rng.normal(0, 0.07)) * (1 + j + 0.005 * np.sin(2 * np.pi * (4.8 + rng.random()) * t + rng.random() * 7)); g = saw(f) + noise(m) * 0.1; y = sum(ring(g, F, qf) * l for F, qf, l in VOWEL[say]); out += pan(y, (k - 2.5) / 2.9) * 0.3
    return hp(out, 130, 1) * e[:, None] * v


def box(n, d=2.4, v=0.6):
    """a music box: a comb of little steel teeth"""
    f = hz(n); m = N(d); t = np.arange(m) / SR; y = sum(l * np.sin(2 * np.pi * f * k * t + rng.random()) * np.exp(-t * q) for k, l, q in ((1, 1, 2.2), (2.0, 0.22, 3.5), (3.01, 0.10, 6), (6.27, 0.16, 11), (11.1, 0.06, 26))); return (y * np.minimum(1, t / 0.001) + bp(noise(m), 2500, 7000, 1) * np.exp(-t * 300) * 0.35) * v * 0.45 * fade(m, 0, 0.05)


def piano(n, d, v=0.6):
    """a small upright with the lid shut"""
    f = hz(n); m = N(d + 0.35); t = np.arange(m) / SR; y = np.zeros(m); B = 0.0004 * (f / 260) ** 1.2
    for k in range(1, 15):
        F = f * k * np.sqrt(1 + B * k * k)
        if F > 9000: break
        for det in (-0.35, 0.4): y += np.sin(2 * np.pi * (F + det) * t + rng.random() * 6) * np.exp(-t * (0.7 + 0.32 * k + f / 900)) * (0.55 + 0.45 * np.exp(-t * 5)) / k ** (1.9 - 0.9 * v)
    y += lp(noise(m), 900, 1) * np.exp(-t * 55) * 0.8; return lp(y, 1500 + 4500 * v, 1) * np.where(t < d, 1, np.exp(-(t - d) * 14)) * np.minimum(1, t / 0.0015) * v * 0.34


def lead(seq, v=0.6, glide=0.05, bright=2600, r=0.35):
    """one voice singing a line. seq: (note, secs) with None for a rest. Slides between notes, wavers on long ones"""
    n = N(sum(d for _, d in seq) + r); f = np.zeros(n); e = np.zeros(n); i = 0; last = next(q for q, _ in seq if q)
    for q, d in seq:
        m = N(d); f[i:i + m] = q or last
        if q: last = q; w = N(d * 0.93); t = np.arange(w) / SR; e[i:i + w] = np.minimum(1, t / 0.025) * (0.75 + 0.25 * np.exp(-t * 5))
        i += m
    f[i:] = last; f = uniform_filter1d(f, N(glide), mode='nearest', origin=(N(glide) - 1) // 2); e = lp(e, 24, 1); t = np.arange(n) / SR; hold = np.clip(uniform_filter1d(e, N(0.3), mode='constant', origin=(N(0.3) - 1) // 2), 0, 1); F = hz(f) * (1 + 0.0055 * hold ** 3 * np.sin(2 * np.pi * 5.2 * t))
    y = saw(F) * 0.5 + saw(F * 1.004) * 0.4 + pulse(F * 0.998, w=0.3) * 0.35; y = sweep(y, 350 + bright * e * (0.5 + v), 1.1); return bell(y, 1500, 3) * e * v * 0.55


# ---- drums ----
def kick(v=1.0, f=48, click=0.6, long=0.34):
    m = N(long + 0.1); t = np.arange(m) / SR; F = f + 150 * np.exp(-t * 42) + 420 * np.exp(-t * 230); y = np.sin(2 * np.pi * np.cumsum(F) / SR) * decay(m, long, 0.0006); y += hp(noise(m), 1800, 1) * np.exp(-t * 520) * click * 1.6; return drive(y * v, 1.9) * 0.9


def snare(v=1.0, tone=188, long=0.2, crack=1.0):
    m = N(long + 0.12); t = np.arange(m) / SR; b = (np.sin(2 * np.pi * np.cumsum(tone * (1 + 0.5 * np.exp(-t * 90))) / SR) + 0.55 * np.sin(2 * np.pi * tone * 1.78 * t)) * np.exp(-t * 24); w = bp(noise(m), 900, 9500, 1) * (np.exp(-t * 34) * 1.2 + 0.5 * np.exp(-t * 6.9 / long)); c = hp(noise(m), 3000, 1) * np.exp(-t * 420) * 2 * crack; return drive((b * 0.6 + w * 1.15 + c) * v, 1.7) * 0.72 * fade(m, 0, 0.02)


def rim(v=1.0):
    m = N(0.09); t = np.arange(m) / SR; return drive((np.sin(2 * np.pi * 1720 * t) * np.exp(-t * 120) + np.sin(2 * np.pi * 430 * t) * np.exp(-t * 90) * 0.8 + bp(noise(m), 1500, 6000, 1) * np.exp(-t * 260) * 1.4) * v, 1.5) * 0.4


def hat(v=1.0, long=0.05, tone=1.0):
    m = N(long + 0.05); t = np.arange(m) / SR; y = sum(np.sign(np.sin(2 * np.pi * f * tone * t + rng.random() * 6)) for f in (2050, 3071, 4567, 5253, 6011, 8113)) * 0.12; y = hp(y + noise(m) * 1.1, 7200, 3); return y * decay(m, long * 2.1, 0.0008) * v * 0.55


def shaker(v=1.0, long=0.07):
    m = N(long + 0.03); t = np.arange(m) / SR; return bp(noise(m), 5200, 11000, 1) * np.sin(np.pi * np.minimum(1, t / long)) ** 1.6 * v * 0.42


def tom(v=1.0, f=90, long=0.5):
    m = N(long + 0.1); t = np.arange(m) / SR; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.55 * np.exp(-t * 28))) / SR) * decay(m, long, 0.001) + 0.4 * np.sin(2 * np.pi * f * 1.59 * t) * decay(m, long * 0.4) + lp(noise(m), 2200, 1) * np.exp(-t * 60) * 0.9; return drive(y * v, 1.6) * 0.75


def taiko(v=1.0, f=58):
    m = N(1.5); t = np.arange(m) / SR; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.45 * np.exp(-t * 20))) / SR) * decay(m, 1.1, 0.002) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t) * decay(m, 0.5) + 0.3 * np.sin(2 * np.pi * f * 2.3 * t) * decay(m, 0.28) + lp(noise(m), 1300, 2) * np.exp(-t * 32) * 1.6; return drive(y * v, 2.0) * 0.8


def clank(v=1.0, f=310, long=0.7, seed=1):
    """something big and metal, hit"""
    r = np.random.default_rng(seed); m = N(long + 0.05); t = np.arange(m) / SR; y = sum(np.sin(2 * np.pi * f * k * t + r.random() * 6) * np.exp(-t * (5 + k * 1.6) / long) / k ** 0.6 for k in (1, 1.52, 2.36, 2.97, 4.11, 5.43, 6.71, 8.2)); y += bp(noise(m), 1500, 8000, 1) * np.exp(-t * 140) * 2; return drive(y * 0.3 * v, 1.6) * 0.5 * fade(m, 0.0005, 0.04)


def crash(v=1.0, long=1.9, tone=1.0):
    m = N(long); t = np.arange(m) / SR; r = np.random.default_rng(5); y = sum(np.sin(2 * np.pi * f * tone * t + 2 * np.sin(2 * np.pi * f * 0.71 * t)) for f in r.uniform(900, 8800, 22)) * 0.09 + noise(m) * 1.2; return hp(y, 2600, 2) * decay(m, long, 0.001) * v * 0.42
