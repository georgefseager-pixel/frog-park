"""Every sound effect, made from the instruments in kit.py.   python effects.py [names]   -> work/fx/<name><take>.wav and work/fx/levels.json, then pack.py
FX: name -> (how loud, how many takes, how to make one). Loud is the level of its loudest twentieth of a second, in dB: a rifle is -9, a tap on a button -30.
Several takes of anything heard often, all a little different, or the ear notices the repeat."""
import sys, os, json, numpy as np
from scipy.io import wavfile
from kit import *

OUT = os.path.join(os.environ.get('WORK', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work')), 'fx')
u = lambda a, b: float(rng.uniform(a, b))
def env(n, *pts): t, v = zip(*pts); return np.interp(np.arange(n) / SR, t, v)
def zeros(secs): return np.zeros(N(secs))
def mixdown(secs, *layers):
    """(sound, when, how loud) ..."""
    y = zeros(secs)
    for x, at, v in layers: add(y, x if x.ndim == 1 else x.mean(1), at, v)
    return y
def burst(d, lo, hi, sharp=1.0, a=0.0008): m = N(d); return bp(noise(m), lo, hi, 1) * decay(m, d * sharp, a)
def swp(d, f, q=0.9, mode='low', a=0.001, dec=None): m = N(d); return sweep(noise(m), f, q, mode) * decay(m, dec or d, a)
def drop(d, f0, f1, k=30, a=0.001, dec=None): m = N(d); t = np.arange(m) / SR; return sine(f1 + (f0 - f1) * np.exp(-t * k)) * decay(m, dec or d, a)
def street(x, slap=0.3, tail=0.3, long=1.3, bright=3200, secs=None):
    """what a street of brick does to a bang: it comes back off the houses, then rolls away"""
    x = np.concatenate([x, zeros(long)]) if secs is None else np.concatenate([x, zeros(max(0, secs - len(x) / SR))]); y = x.copy()
    for d, g in ((.052, .8), (.087, .6), (.134, .5), (.201, .34), (.29, .22)): d *= u(.93, 1.07); add(y, lp(x, 2600 - d * 5200, 1), d, slap * g)
    w = signal.fftconvolve(x, room(long, bright, 140, .03, 11)[:, 0])[:len(x)]; return y + w * tail


# ---- guns: a shock, the hot gas behind it, a thump in the chest, the works of the gun, and the street ----
def gun(shock, body, hot, thump, hard, works, slap, tail, long, secs):
    m = N(.5); t = np.arange(m) / SR; k = u(.94, 1.06); front = (1 - t / shock) * np.exp(-t / shock); b = sweep(noise(m) * 2.6, [(0, hot * k), (body, 420), (.5, 160)], .8) * (np.exp(-t * 6.9 / body) + .22 * np.exp(-t * 6.9 / (body * 3)))
    snap = hp(noise(m), 3200, 1) * np.exp(-t * 260) * 1.9; low = sine(thump * k * (1 + 2.6 * np.exp(-t * 60))) * decay(m, body * 1.5, .0008); y = np.tanh((front * 2.2 + b * 1.5 + snap + low * 1.5) * hard) / np.tanh(hard)
    if works: add(y, clank(.5, 2100 * k, .05, 3), .035, .22 * works); add(y, burst(.03, 1400, 5200), .062, .5 * works)
    return hp(street(y, slap, tail, long, secs=secs), 38, 1)


def siren():
    """a wartime siren on a roof, wound up by a motor, and two more answering it from across the city"""
    n = N(9.5); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for start, top, p, far, side in ((0, 1, 1, 7500, -.1), (1.1, .955, .42, 2300, -.7), (2.0, 1.03, .34, 1800, .75)):
        s = np.clip(t - start, 0, None); up = 1 - np.exp(-s / .95); dn = np.exp(-np.clip(s - 3.7, 0, None) / 1.9); r = np.clip(up * dn, 0, 1) * top; r = r * (1 + .0025 * np.sin(2 * np.pi * 6.3 * t) + .0015 * np.sin(2 * np.pi * 1.1 * t)); y = np.zeros(n)
        for ports, g in ((452, 1), (452 / 1.2, .85)):   # two rings of holes, a minor third apart: that's the sound of it
            f = np.maximum(12, ports * r); y += lp((pulse(f, w=.5) * .8 + saw(f) * .35), 5200, 2) * g
        y = y + bp(noise(n), 500, 2600, 1) * .35 * r; y = sum(ring(y, F, q) * g for F, q, g in ((520, 2.2, 1), (980, 2.6, .8), (1900, 3, .45), (3100, 3, .2))) + y * .12; y = lp(y * np.clip(r, 0, 1) ** 1.7, far, 2) * np.where(s > 0, 1, 0); out += pan(y, side) * p
    out = wet(out, room(3.0, 3400, 260, .05, 21), .36)[:n]; return out * (env(n, (0, 0), (.5, .8), (1.5, 1), (6.5, .9), (9.5, 0)) ** 1.3)[:, None]


def rain():
    """rain on a street at night, going round for ever"""
    n = N(12); out = np.zeros((n, 2))
    for c in range(2): w = noise(n); out[:, c] = bp(w, 900, 5200, 1) * .5 + lp(noise(n), 420, 2) * .5 + hp(noise(n), 6000, 1) * .13
    for _ in range(2600): f = u(1400, 6800); m = N(u(.004, .016)); add(out, np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / m * 5) * u(0, 1) ** 3 * .8, u(0, 12), 1, u(-1, 1), True)
    for _ in range(40): f = u(380, 800); m = N(u(.02, .04)); q = np.arange(m) / m; add(out, np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * q)) / SR) * np.sin(np.pi * q) ** 2 * u(.03, .14), u(0, 12), .5, u(-1, 1), True)   # gutters
    k = N(1.0); w = np.sqrt(np.linspace(0, 1, k))[:, None]; out[:k] = out[:k] * w + out[-k:] * w[::-1]; return loopwet(out[:-k], room(1.4, 4200), .15)


# ---- what an Ant sounds like: hard little legs, plates rubbing, and something wet behind it ----
def rasp(d, rate, f, q=5, wob=.2):
    """like a cricket, but it means you"""
    m = N(d); t = np.arange(m) / SR; r = rate * (1 + wob * np.sin(2 * np.pi * u(2, 4) * t)) ; ph = np.cumsum(r) / SR % 1; teeth = np.exp(-ph * 9); return ring(noise(m) * teeth, f, q) * 1.6 + ring(noise(m) * teeth, f * 1.63, q) * .9
def throat(d, f, *formants, dirt=.5):
    m = N(d); f = curve(f, m) * (1 + .05 * lp(rng.standard_normal(m), 40, 1) * 8); x = saw(f) + pulse(f * .5, w=.3) * .6 + noise(m) * dirt * 1.6; x = x * (.6 + .4 * np.sign(np.sin(2 * np.pi * np.cumsum(f * .25) / SR))); return drive(sum(ring(x, F, q) * g for F, q, g in formants), 2.2)
def chitter(): d = u(.38, .6); m = N(d); return mixdown(d + .2, (rasp(d, u(38, 60), u(2300, 3300)) * env(m, (0, 0), (.04, 1), (d * .5, .5), (d * .7, .9), (d, 0)), 0, 1), (throat(d, [(0, u(150, 190)), (d, 95)], (620, 4, 1), (1500, 6, .6)) * env(m, (0, 0), (.08, 1), (d, 0)), 0, .55), (burst(.02, 2200, 7000), u(0, .1), .8))
def rumble(): m = N(1.1); return mixdown(1.6, (throat(1.1, [(0, 92), (.35, 70), (1.1, 44)], (240, 3, 1), (580, 4, .7), (1350, 5, .35)) * env(m, (0, 0), (.12, 1), (.5, .8), (1.1, 0)), 0, 1), (rasp(1.1, 27, 1500, 4) * env(m, (0, 0), (.2, .8), (1.1, 0)), .05, .5), (drop(1.1, 70, 34, 6), 0, .8))
def antdie(): p = u(.88, 1.15); d = .62; m = N(d); return mixdown(1.0, (throat(d, [(0, 520 * p), (.09, 760 * p), (d, 110 * p)], (1100, 4, 1), (2500, 5, .9), (4200, 6, .4), dirt=.8) * env(m, (0, 0), (.02, 1), (.3, .6), (d, 0)), 0, 1), (rasp(d, 70, 3100, 4) * env(m, (0, 1), (d, 0)), .03, .8), (squelch(), .05, .7), (crunch(5), .12, .5))
def bigdie(): d = 1.5; m = N(d); return street(mixdown(1.9, (throat(d, [(0, 190), (.2, 260), (d, 42)], (420, 3, 1), (950, 4, .9), (2300, 5, .5), dirt=.8) * env(m, (0, 0), (.05, 1), (.7, .7), (d, 0)), 0, 1), (rasp(d, 34, 1900, 4) * env(m, (0, 1), (d, 0)), 0, .7), (crunch(9), .25, .7), (drop(1.2, 90, 28, 5), .1, .8)), .1, .4, 1.4)
# the Moth, trying to say something. A person's voice, two throats a little out of tune with each other, with the clicking of an Ant behind it.
# how: (when, the shape of its mouth, how much voice, how much breath) one after another, and it slides between them. A mouth is the three notes it rings at, and how open it is
OH, OO, MM, EE, ER, LL = (510, 880, 2350, 1), (360, 720, 2250, .7), (250, 1020, 2150, .12), (320, 2050, 2750, .9), (470, 1260, 1650, .9), (360, 1080, 2700, .45)
def speak(d, f0, how, click=.12, far=.2):
    m = N(d); t = np.arange(m) / SR; at = [h[0] for h in how]; f = curve(f0, m) * (1 + .012 * lp(rng.standard_normal(m), 7, 1) * 9 + .008 * np.sin(2 * np.pi * 5.1 * t)); voice, air = (np.interp(t, at, [h[k] for h in how]) for k in (2, 3)); open_ = np.interp(t, at, [h[1][3] for h in how]); creak = .72 + .28 * np.sin(2 * np.pi * np.cumsum(f * .5) / SR)
    x = lp(saw(f) + saw(f * 1.013) * .6, 1900, 1) * creak * voice + noise(m) * air * .8; y = sum(sweep(x, np.interp(t, at, [h[1][k] for h in how]), q, 'band') * g * (open_ if k else 1) for k, q, g in ((0, 7, 1), (1, 9, .9), (2, 10, .55))); edge = hp(noise(m), 4200, 1) * air * .05
    return street(mixdown(d + .1, (y + edge, 0, 1), (rasp(d, 19, 2300, 4) * np.clip(voice + air, 0, 1), .03, click)), .05, far, 1.5, 2600)
def mutter(): d = u(1.5, 1.8); a = u(.4, .55); return speak(d, [(0, 84), (a, 97), (d, 71)], [(0, MM, 0, 0), (.18, OO, .1, .8), (a, MM, .8, .25), (a + .3, OO, .55, .3), (d - .35, MM, .7, .15), (d, MM, 0, 0)], .3)
def utter(k=[0]):
    k[0] = (k[0] + 1) % 3; a, b, c = ((OH, OH, MM), (ER, EE, EE), (OO, OH, LL))[k[0]]; d = 1.75; return speak(d, [(0, 88), (.55, 112), (1.1, 96), (d, 74)], [(0, a, 0, 0), (.12, a, 0, 1), (.34, a, .1, .7), (.4, a, 0, .05), (.56, a, .1, .8), (.7, b, 1, .2), (1.02, b, .8, .15), (1.25, c, .75, .1), (1.5, c, .4, .1), (d, c, 0, 0)], .16)
def huff(): d = 1.5; y = speak(d, [(0, 92), (.8, 104), (d, 80)], [(0, ER, 0, 0), (.55, ER, 0, .1), (.75, ER, .5, .4), (1.0, ER, .7, .15), (d, ER, 0, 0)], .14); add(y, bp(noise(N(.9)), 2600, 7600, 1) * env(N(.9), (0, 0), (.1, 1), (.26, .7), (.3, .04), (.42, .1), (.52, 1), (.72, .5), (.9, 0)), .02, .5); return y
def home(): d = 2.7; return speak(d, [(0, 82), (.9, 101), (1.6, 88), (d, 62)], [(0, OH, 0, 0), (.25, OH, 0, .9), (.55, OH, .05, .7), (.66, OH, 0, .04), (.86, OH, .05, .9), (1.1, OH, .9, .3), (1.55, OH, .6, .2), (1.85, MM, .5, .12), (2.3, MM, .18, .15), (d, MM, 0, 0)], .05, .32)
def screech(): d = 2.1; m = N(d); e = env(m, (0, 0), (.12, .7), (.5, 1), (1.3, .85), (d, 0)); return street(mixdown(2.4, (throat(d, [(0, 300), (.4, 820), (1.1, 700), (d, 210)], (900, 3, 1), (1900, 4, 1), (3400, 5, .8), dirt=.9) * e, 0, 1), (throat(d, [(0, 307), (.45, 640), (1.2, 590), (d, 160)], (650, 3, 1), (2600, 4, .8), dirt=.6) * e, .02, .8), (throat(d, [(0, 74), (.5, 98), (d, 40)], (180, 2, 1), (420, 3, .8)) * e, 0, 1.1), (rasp(d, 46, 4100, 4) * e, .05, .6)), .16, .75, 2.4, 4200)
# a Blister going off, acid coming down and eating at the road, a Hornet's wings, its sting, and a Cicada: a rattle that winds up, then all of it at once
def pop(): d = 1.0; m = N(d); return mixdown(1.3, (drop(.4, 210, 46, 16), 0, 1.3), (burst(.14, 200, 2600), 0, 1.5), (squelch(), .01, 1), (squelch(), .06, .8), (sweep(noise(m) * 1.4, [(0, 2600), (.25, 900), (d, 420)], 1.2, 'band') * env(m, (0, 0), (.02, 1), (.3, .4), (d, 0)), .02, .6), *[(bubble(u(180, 520), .07), u(.15, .8), u(.15, .5)) for _ in range(9)])
def acid(): d = 1.5; m = N(d); return mixdown(1.7, (drop(.2, 240, 60, 20), 0, .9), (squelch(), 0, 1.1), (sweep(noise(m), [(0, 5200), (.3, 7400), (d, 4300)], .8, 'band') * env(m, (0, 0), (.05, 1), (.5, .5), (d, 0)), .02, .9), *[(bubble(u(300, 1100), .04), u(.1, 1.2), u(.1, .45)) for _ in range(16)])
def buzz(): d = u(.7, .85); m = N(d); f = u(118, 132); w = curve([(0, f * .8), (.15, f * 1.15), (d * .7, f * 1.06), (d, f * .72)], m); return bp(saw(w) * .8 + saw(w * 1.012) * .7, 160, 3800, 1) * env(m, (0, 0), (.09, 1), (d * .6, .7), (d, 0)) * (1 + .3 * np.sin(2 * np.pi * 23 * np.arange(m) / SR))
def dart(): return mixdown(.5, (burst(.03, 1200, 7000), 0, 1.1), (whoosh(.2, [(0, 5200), (.2, 1500)], 3), 0, 1.3), (drop(.08, 420, 130, 40), 0, .7), (buzz()[:N(.16)] * decay(N(.16), .16), 0, .6))
def rattle(d, a, b): m = N(d); q = np.arange(m) / m; r = curve([(0, a), (d, b)], m); g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(r) / SR)) ** 5; return (bp(noise(m), 3400, 7600, 1) * 1.3 + bp(noise(m), 1500, 2600, 2) * .7) * g * (.25 + .75 * q)
def windup(): return mixdown(1.7, (rattle(1.5, 16, 74), 0, 1), (throat(1.5, [(0, 130), (1.5, 240)], (900, 4, 1), (2400, 5, .6)) * env(N(1.5), (0, 0), (1.3, .7), (1.5, 0)), 0, .45))
def cicada(): d = 1.9; m = N(d); e = env(m, (0, 0), (.04, 1), (1.2, .85), (d, 0)); return street(mixdown(2.2, (rattle(d, 96, 88) * e, 0, 1.3), (throat(d, [(0, 520), (.1, 1150), (1.3, 1060), (d, 380)], (1700, 4, 1), (3600, 4, 1), (5200, 5, .7), dirt=.9) * e, 0, 1), (throat(d, [(0, 505), (.12, 1090), (1.3, 1010), (d, 350)], (2300, 4, 1), (4300, 5, .8), dirt=.7) * e, .01, .7), (drop(.3, 180, 50, 20), 0, .7)), .14, .7, 2.0, 5200)
def crunch(k=5): return mixdown(.35, *[(burst(u(.012, .04), u(500, 1400), u(3000, 7000)), u(0, .2) ** 1.3, u(.4, 1)) for _ in range(k)])
def squelch(): d = u(.16, .26); m = N(d); f = u(500, 900) * (1 + .5 * np.sin(2 * np.pi * u(18, 34) * np.arange(m) / SR)); return mixdown(.4, (sweep(noise(m) * 1.8, f, 5, 'band') * decay(m, d, .004), 0, 1), (burst(.05, 300, 2200), 0, .8), *[(bubble(u(260, 620)), u(.03, .18), u(.2, .6)) for _ in range(4)])
def bubble(f, d=.05): m = N(d); q = np.arange(m) / m; return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.3 * q)) / SR) * np.sin(np.pi * q) ** 1.5


def thunder():
    n = N(5.5); t = np.arange(n) / SR; y = lp(noise(n), 900, 1) * np.exp(-t * 7) * 1.4; g = np.zeros(n)
    for _ in range(26): i = N(u(0, 1) ** 1.4 * 3.4); m = n - i; g[i:] += np.exp(-np.arange(m) / N(u(.1, .6))) * u(.2, 1) * np.exp(-i / N(2.2))
    return hp((y + lp(noise(n), 210, 2) * lp(g, 9, 1) * 3.2), 28, 1) * env(n, (0, .2), (.1, 1), (4, .5), (5.5, 0))
def glass(k=22): return mixdown(.95, *[(sine(u(2600, 9500), N(.16)) * decay(N(.16), u(.04, .16)), u(0, .5) ** 1.6, u(.1, .6)) for _ in range(k)], (burst(.16, 3000, 12000), 0, 1.3))
def bellhit(f, d, *parts): m = N(d); t = np.arange(m) / SR; return sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q / d) for k, g, q in parts) * np.minimum(1, t / .002)
def chime(ns, gap=.07, d=.9, v=.6): return mixdown(gap * len(ns) + d, *[(ep(note(n), d * .6, v), k * gap, 1) for k, n in enumerate(ns)], *[(box(note(n) + 12, d, .5), k * gap, .5) for k, n in enumerate(ns)])
def boot(): return mixdown(.22, (drop(.09, u(130, 170), 62, 50), 0, .8), (burst(.05, 300, u(1500, 2200)), 0, .8), (burst(.09, 2600, 7500, 1, .01), u(.015, .03), u(.12, .3)))   # the last bit is the wet
def slap(lo, hi, d=.12): return burst(d, lo, hi)
def boom(): m = N(1.2); t = np.arange(m) / SR; y = np.tanh((sweep(noise(m) * 3, [(0, 6000), (.1, 1200), (1.2, 90)], .7) * (np.exp(-t * 7) * 1.5 + .4 * np.exp(-t * 3)) + sine(36 + 130 * np.exp(-t * 26)) * np.exp(-t * 4.5) * 1.5) * 1.9); return street(mixdown(1.5, (y, 0, 1), *[(burst(u(.02, .06), 900, 6000), u(.2, 1.1), u(.05, .22)) for _ in range(16)]), .3, .55, 2.0)
def whoosh(d, f, q=1.1): m = N(d); return sweep(noise(m), f, q, 'band') * np.sin(np.pi * (np.arange(m) / m) ** .8) ** 2
def zap(): d = u(.22, .32); m = N(d); t = np.arange(m) / SR; gate = (lp(rng.standard_normal(m), 90, 1) * 9 > -.2) * 1.0; return mixdown(.45, (hp(noise(m), 2500, 1) * lp(gate, 900, 1) * decay(m, d), 0, 1.2), (saw(118 * (1 + .5 * np.exp(-t * 30)), m) * lp(gate, 900, 1) * decay(m, d), 0, .5), (burst(.02, 2000, 12000), 0, 1.6))


def contact():
    """they've been seen: a breath in backwards, then two notes that hate each other"""
    m = N(.45); return street(mixdown(2.6, (hp(noise(m), 1500, 1) * np.linspace(0, 1, m) ** 3, 0, .5), (stab([note(q) for q in ('D2', 'A2', 'D3', 'Eb3')], .5, 1, 3600), .45, 1.2), (strings([note(q) for q in ('D4', 'Eb4', 'A4')], 1.1, .8, a=.02, r=.6, bright=3400), .45, 1.3), (taiko(1, 52), .45, .8), (rasp(.7, 42, 2700) * decay(N(.7), .7), .5, .25)), .1, .45, 1.6)
def unwind():
    """time going the wrong way, faster and faster, and then morning"""
    d = 2.25; m = N(d); q = np.arange(m) / m; ticks = [(clank(.6, 900 + 700 * k / 34, .06, k), d * (1 - (1 - k / 34) ** .55), .3 + .5 * k / 34) for k in range(34)]; chord = strings([note(x) for x in ('D3', 'A3', 'D4', 'F4', 'A4')], 1.2, .8, a=.01, r=1.0, bright=4200).mean(1)[::-1]
    return mixdown(4.4, (whoosh(d, [(0, 220), (d, 6500)], 1.4) * q ** .5, 0, 1.1), (sweep(saw(70 * 2 ** (q * 2.6)), [(0, 300), (d, 5000)], 1.2) * q ** 2, 0, .5), (chord, .1, 1.5), *ticks, (burst(.3, 200, 9000), d, 1), (drop(.7, 120, 38, 14), d, 1.1), (box(note('D6'), 2.0, .8), d + .1, .7), (box(note('A5'), 2.0, .8), d + .1, .5), (choir([note('D4'), note('A4'), note('F#4')], .5, .7, a=.05, r=1.3).mean(1), d, 1.3))


FX = {
    'shotgun': (-8, 3, lambda: gun(.0021, .16, 5200, 62, 2.6, 0, .34, .5, 1.5, 1.7)), 'rifle': (-8.5, 3, lambda: gun(.0009, .1, 9500, 88, 2.4, .5, .42, .55, 1.7, 1.8)), 'lmg': (-11.5, 5, lambda: gun(.0012, .065, 6200, 74, 2.6, 1, .22, .22, .7, .55)), 'smg': (-13.5, 5, lambda: gun(.0007, .045, 8200, 120, 2.0, 1, .2, .16, .5, .4)),
    'dust': (-13, 3, lambda: mixdown(.8, (whoosh(.42, [(0, 700), (.12, 2800), (.42, 900)]), 0, 1), (throat(.3, [(0, 210), (.3, 90)], (520, 3, 1), (1400, 5, .5)) * decay(N(.3), .3), 0, .6), (burst(.3, 3500, 9000, 1, .04), .1, .35))),
    'siren': (-17, 1, siren), 'rain': (-30, 1, rain), 'thunder': (-15, 2, thunder),
    'thud': (-14, 4, lambda: mixdown(.3, (drop(.16, u(190, 240), 48, 45), 0, 1.1), (burst(.07, 250, u(1500, 2300)), 0, 1.2), (burst(.02, 2000, 7000), 0, .5))), 'hurt': (-13, 3, lambda: mixdown(.35, (drop(.18, 170, 60, 30), 0, 1), (burst(.09, 300, 2600), 0, 1.1), (clank(.5, u(700, 1100), .12, 4), .008, .5), (burst(.1, 1500, 5000, 1, .02), .05, .25))),
    'fell': (-14, 3, lambda: mixdown(.6, (drop(.24, 125, 44, 26), 0, 1.2), (burst(.12, 180, 1200), 0, 1.3), (clank(.4, u(500, 800), .16, 5), .05, .28), (drop(.14, 150, 60, 40), u(.11, .16), .5), (burst(.07, 900, 4500), u(.12, .2), .4))), 'fellbig': (-10, 2, lambda: street(mixdown(.9, (drop(.6, 95, 30, 14), 0, 1.4), (burst(.3, 90, 900), 0, 1.4), (crunch(6), .02, .5), (burst(.3, 900, 5000, 1, .05), .08, .2)), .15, .2, .7)),
    'chip': (-19, 4, lambda: mixdown(.5, (burst(.03, 1500, 9000), 0, 1.4), (burst(.09, 500, 3200), 0, .7), *[(burst(.015, 2500, 9000), u(.04, .4), u(.08, .3)) for _ in range(7)])), 'ping': (-23, 3, lambda: (lambda m, f: mixdown(.7, (sine(curve([(0, f), (.6, f * u(.45, .7))], m)) * decay(m, .6), 0, .5), (sine(curve([(0, f * 1.51), (.6, f * .8)], m)) * decay(m, .35), 0, .3), (burst(.02, 2000, 9000), 0, 1)))(N(.6), u(2300, 3600))),
    'rack': (-17, 2, lambda: mixdown(.42, (burst(.05, 1300, 5200), 0, 1), (clank(.7, 640, .07, 6), 0, .6), (whoosh(.13, [(0, 1400), (.13, 2600)], 1.5), .03, .5), (burst(.05, 1000, 6000), .17, 1.3), (clank(.8, 480, .1, 7), .17, .9), (drop(.06, 260, 140, 40), .17, .7))), 'reload': (-18, 2, lambda: mixdown(.95, (burst(.04, 1600, 6000), 0, .8), (whoosh(.2, [(0, 700), (.2, 1500)]), .05, .35), (burst(.06, 600, 3800), .34, 1.2), (drop(.07, 210, 110, 40), .34, .9), (clank(.7, 560, .08, 8), .345, .6), (burst(.04, 1500, 6500), .62, .9), (clank(.7, 830, .09, 9), .7, .9), (burst(.05, 1100, 6000), .7, 1.1))),
    'tink': (-31, 4, lambda: (lambda f: mixdown(.4, *[(bellhit(f * u(.98, 1.02), .09, (1, 1, 6), (1.52, .5, 8), (2.31, .3, 11)), t, v) for t, v in ((0, 1), (u(.08, .12), .55), (u(.16, .22), .3), (u(.24, .28), .15))]))(u(3300, 4700))),
    'slash': (-13, 3, lambda: mixdown(.6, (whoosh(.2, [(0, 1200), (.12, 7500), (.2, 3500)], 1.3), 0, 1.3), (bellhit(u(2300, 2700), .5, (1, .5, 8), (1.47, .4, 9), (2.09, .3, 11)), .07, .22), (burst(.06, 700, 4500), .1, .7))), 'draw': (-20, 1, lambda: mixdown(.9, (whoosh(.32, [(0, 2400), (.32, 7000)], 4), 0, 1), (bellhit(2150, .7, (1, 1, 6), (1.47, .7, 8), (2.09, .5, 9)), .24, .25))),
    'throw': (-23, 2, lambda: whoosh(.24, [(0, 500), (.12, 1900), (.24, 800)])), 'whoosh': (-16, 2, lambda: whoosh(.55, [(0, 300), (.3, u(2400, 3600)), (.55, 700)])), 'leap': (-16, 2, lambda: mixdown(.5, (whoosh(.4, [(0, 260), (.22, 2100), (.4, 900)]), .02, 1), (burst(.05, 300, 2200), 0, .8), (drop(.1, 120, 60, 30), 0, .7))), 'land': (-15, 2, lambda: mixdown(.4, (drop(.2, 140, 42, 28), 0, 1.2), (burst(.1, 250, 1800), 0, 1), (clank(.3, 620, .12, 3), .02, .25), (burst(.12, 2500, 7500, 1, .01), .02, .25))),
    'skid': (-20, 4, lambda: (lambda d, f: mixdown(.6, (sweep(noise(N(d)) * 1.5, [(0, f), (d * .5, f * .72), (d, f * .4)], 1.6, 'band') * env(N(d), (0, 0), (.02, 1), (d * .6, .7), (d, 0)) * (.6 + .4 * (lp(rng.standard_normal(N(d)), 45, 1) * 7).clip(-1, 1)), 0, 1.2), (burst(d, 3200, 8000, .8, .02), 0, .22), *[(burst(.014, 2200, 8000), u(.03, d), u(.1, .35)) for _ in range(9)], (drop(.13, 150, 55, 40), d * .72, .8), (burst(.05, 300, 1900), d * .72, .55)))(u(.3, .38), u(1500, 2000))),
    'step': (-31, 6, boot), 'skit': (-34, 6, lambda: mixdown(.2, *[(burst(.012, u(1800, 2600), u(5000, 8000)), k * u(.026, .034), u(.5, 1)) for k in range(4)])), 'stomp': (-15, 3, lambda: mixdown(.6, (drop(.32, 95, 31, 22), 0, 1.4), (burst(.14, 120, 1100), 0, 1), (crunch(4), .02, .3))),
    'crash': (-13, 3, lambda: mixdown(1.0, (glass(), .02, .8), (burst(.2, 200, 2600), 0, 1.2), (clank(.8, u(210, 330), .5, 2), 0, .7), (drop(.22, 150, 52, 25), 0, .9))), 'boom': (-7, 2, boom), 'thump': (-9, 2, lambda: street(mixdown(1.0, (drop(.8, 130, 26, 13), 0, 1.6), (burst(.3, 80, 1500), 0, 1.4), (crunch(8), .02, .5)), .22, .4, 1.4)),
    'zap': (-16, 3, zap), 'shield': (-18, 1, lambda: mixdown(1.1, (whoosh(.5, [(0, 300), (.5, 3200)], 2), 0, .7), (chorus(sweep(saw(curve([(0, 73.4), (.35, 146.8), (.9, 146.8)], N(.9))), [(0, 300), (.35, 2600), (.9, 500)], 2)).mean(1) * env(N(.9), (0, 0), (.1, 1), (.4, .8), (.9, 0)), 0, .8), (bellhit(1174, .9, (1, 1, 5), (1.5, .5, 6)), .28, .2))),
    'warp': (-19, 1, lambda: mixdown(1.6, (choir([note('D4'), note('A4'), note('E5')], .7, .7, a=.35, r=.6, say='oo').mean(1), 0, 1.6), (whoosh(1.1, [(0, 500), (.6, 5000), (1.1, 1400)], 3), 0, .5), *[(box(note(n), 1, .5), .15 + k * .06, .35) for k, n in enumerate(('A5', 'D6', 'E6', 'A6'))])), 'lock': (-22, 1, lambda: mixdown(.6, *[(sine(1480, N(.045)) * fade(N(.045), .002, .01), k * .1, .6) for k in range(3)], (sine(1975, N(.2)) * fade(N(.2), .002, .05), .32, .6), (burst(.02, 1800, 6000), .32, .4))),
    'flare': (-13, 1, lambda: mixdown(2.2, (gun(.002, .08, 3000, 90, 1.6, 0, .2, .3, .8, .9), 0, .8), (whoosh(1.5, [(0, 900), (.5, 3800), (1.5, 2400)], 1.2), .04, .7), (hp(noise(N(1.4)), 3500, 1) * (lp(rng.standard_normal(N(1.4)), 30, 1) * 6).clip(0, 1) * env(N(1.4), (0, 0), (.2, .7), (1.4, 0)), .5, .6))), 'lamp': (-22, 2, lambda: mixdown(.6, (sweep(pulse(100, N(.45), .3), 1900, 1) * decay(N(.45), .45), .01, .35), (burst(.02, 3000, 12000), 0, 1), (bellhit(3100, .2, (1, 1, 7), (1.7, .6, 9)), 0, .15))),
    'miss': (-20, 4, lambda: (lambda d: mixdown(.4, (whoosh(d, [(0, u(3600, 4600)), (d, u(1100, 1700))], 4) * 1.4, 0, 1), (burst(.015, 3000, 10000), .02, .25)))(u(.2, .3))),
    'chitter': (-20, 4, chitter), 'rumble': (-15, 2, rumble), 'antdie': (-14, 4, antdie), 'bigdie': (-10, 1, bigdie), 'screech': (-9, 1, screech), 'squelch': (-17, 4, squelch), 'bite': (-13, 2, lambda: mixdown(.4, (crunch(7), 0, 1.2), (drop(.14, 150, 52, 30), 0, .9), (squelch(), .04, .5))), 'hatch': (-16, 1, lambda: mixdown(.9, (sweep(noise(N(.6)) * 1.6, [(0, 300), (.6, 1700)], 5, 'band') * env(N(.6), (0, 0), (.4, 1), (.6, .2)), 0, 1), (crunch(8), .3, .7), (squelch(), .42, 1), (chitter(), .4, .4))),
    'mutter': (-17, 2, mutter), 'utter': (-16, 3, utter), 'huff': (-17, 1, huff), 'home': (-17, 1, home),
    'pop': (-10, 2, pop), 'acid': (-13, 2, acid), 'buzz': (-23, 3, buzz), 'sting': (-15, 3, dart), 'windup': (-15, 1, windup), 'cicada': (-9, 1, cicada),
    'contact': (-13, 1, contact), 'down': (-15, 1, lambda: mixdown(2.0, (kick(1, 40, .1, .5), 0, 1), (kick(.7, 40, .1, .5), .24, .9), (strings([note(q) for q in ('D3', 'G#3', 'D4')], .5, .7, a=.02, r=1.0, bright=1700), 0, 1.2), (lead([(62, .25), (61, .25), (57, .8)], .5, .12, 1100), .05, .4))), 'toll': (-14, 1, lambda: wet(mixdown(4.2, (bellhit(146.8, 4.0, (.5, .4, 4), (1, .8, 4.5), (1.19, .5, 5), (1.5, .4, 6), (2, .8, 6), (2.52, .45, 7), (3.01, .45, 8), (4.1, .3, 10), (5.4, .2, 13), (6.8, .12, 16)), 0, 1), (burst(.05, 700, 4000), 0, .5)), room(3.2, 3000), .25).mean(1)),
    'heal': (-23, 1, lambda: chime(['D5', 'F#5', 'A5'], .075)), 'saved': (-20, 1, lambda: chime(['A4', 'D5', 'F#5', 'A5'], .085, 1.1)), 'bloom': (-18, 1, lambda: mixdown(2.2, (chime(['F5', 'A5', 'C6', 'F6'], .09, 1.5), 0, 1), (choir([note('F4'), note('A4'), note('C5')], .6, .6, a=.2, r=.9, say='oo').mean(1), .1, 1.2))), 'turn': (-21, 1, lambda: mixdown(1.2, (kick(.7, 55, .4, .2), 0, .6), (ep(note('A4'), .16, .7), 0, .8), (ep(note('D5'), .5, .8), .13, 1), (ep(note('A3'), .6, .5), .13, .6))), 'turnant': (-17, 1, lambda: mixdown(1.6, (stab([note('D2'), note('D3'), note('Eb3')], .4, .9, 1700), 0, 1), (taiko(.8, 50), 0, .7), (rasp(.7, 36, 2400) * decay(N(.7), .7, .1), .15, .5))),
    'click': (-25, 2, lambda: mixdown(.12, (burst(.016, 1300, 5200), 0, 1), (sine(u(620, 660), N(.04)) * decay(N(.04), .04), 0, .7), (drop(.05, 210, 110, 60), 0, .7))), 'tap': (-29, 3, lambda: mixdown(.08, (burst(.01, 1700, 5200), 0, .7), (sine(u(880, 930), N(.035)) * decay(N(.035), .035), 0, .6))), 'no': (-22, 1, lambda: mixdown(.3, (drop(.09, 180, 105, 40), 0, 1), (burst(.03, 300, 1500), 0, .5), (drop(.12, 150, 82, 40), .1, 1), (burst(.03, 300, 1400), .1, .5))),
    'swipe': (-22, 3, lambda: whoosh(.22, [(0, 900), (.14, u(5200, 7000)), (.22, 3000)], .9)), 'slam': (-13, 3, lambda: mixdown(.5, (drop(.26, 170, 42, 30), 0, 1.3), (burst(.12, 250, 4500), 0, 1.2), (snare(.5, 170, .12), 0, .5))),
    'fall': (-14, 1, lambda: mixdown(1.25, (whoosh(1.2, [(0, 240), (1.2, 4600)], 1.2) * np.linspace(.1, 1, N(1.2)) ** 2, 0, 1.5), (sine(curve([(0, 1050), (1.2, 190)], N(1.2))) * np.linspace(0, 1, N(1.2)) ** 1.5 * fade(N(1.2), 0, .02), 0, .25), (throat(1.2, [(0, 120), (1.2, 62)], (300, 3, 1), (700, 4, .5)) * np.linspace(0, 1, N(1.2)) ** 2, 0, .5))), 'unwind': (-12, 1, unwind),
}
STEREO = ('siren', 'rain')
LOW = {'shotgun': .5, 'thud': .8, 'hurt': .6, 'fell': .8, 'fellbig': .8, 'stomp': .9, 'boom': 1, 'thump': .9, 'land': .6, 'slam': .7, 'bigdie': .4, 'rumble': .5, 'mutter': .5, 'utter': .4, 'huff': .4, 'home': .4, 'down': .4, 'crash': .4}   # the ones that need help on a phone's speaker


def level(x): m = hp(x if x.ndim == 1 else x.mean(1), 140, 1); return 10 * np.log10(uniform_filter1d(m ** 2, min(len(m), N(.05))).max() + 1e-12)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); f = OUT + '/levels.json'; lv = json.load(open(f)) if os.path.exists(f) else {}
    for name in sys.argv[1:] or FX:
        want, takes, make = FX[name]; rng.bit_generator.state = np.random.default_rng(sum(map(ord, name))).bit_generator.state
        for k in range(takes):
            x = make(); x = small(x, LOW[name]) if name in LOW else x; x = norm(x - x.mean(0), .93)
            if name != 'rain': e = np.nonzero(np.abs(x if x.ndim == 1 else x.max(1)) > .0022)[0][-1] + 1; x = x[:e]; z = fade(len(x), 0, min(.03, len(x) / SR / 5)); x = x * (z if x.ndim == 1 else z[:, None])
            wavfile.write(f'{OUT}/{name}{k}.wav', SR, (x * 32767).astype(np.int16)); lv[f'{name}{k}'] = [round(want - level(x), 1), round(len(x) / SR, 3)]
    json.dump(lv, open(f, 'w')); print(len(lv), 'clips,', round(sum(v[1] for v in lv.values()), 1), 'seconds'); print(' '.join(f'{k}:{v[1]:.2f}s/{v[0]:+.0f}' for k, v in lv.items()))
