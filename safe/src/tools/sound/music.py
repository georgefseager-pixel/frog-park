"""The music, written out note by note.   python music.py [title fight dread grub win lose]   -> work/<track>-<layer>.wav, then pack.py
One tune runs through all of it: A up to D, the two notes of a British police siren, and what comes after them. It's in D minor everywhere, so any
track can follow any other. Each track is a loop in layers that all start together, so the game can bring them in and out without missing a beat."""
import sys, os, numpy as np, pyloudnorm
from scipy.io import wavfile
from kit import *

OUT = os.environ.get('WORK', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work'))
loud = pyloudnorm.Meter(SR).integrated_loudness
D = 62


class Track:
    """parts: name -> (layer, how loud in LUFS, how much of the room, how much echo, eq). Each is measured and set to its level, so the balance is by number and not by luck"""
    def __init__(s, bpm, bars, parts, beats=4, swing=0.0, loop=True, ir=None, tail=0):
        s.b = 60 / bpm; s.beats = beats; s.bars = bars; s.swing = swing; s.loop = loop; s.parts = parts; s.n = N(bars * beats * s.b + tail); s.ir = ir if ir is not None else room(2.0); s.bus = {k: np.zeros((s.n, 2)) for k in parts}

    def when(s, bar, step): return (bar * s.beats * 4 + step) * s.b / 4 + (s.swing * s.b / 4 if int(step) % 2 and step == int(step) else 0)

    def put(s, part, x, bar, step=0, v=1.0, p=0.0, loose=0.003, late=0.0): add(s.bus[part], x, max(0, s.when(bar, step) + late + rng.normal(0, loose)), v * (1 + rng.normal(0, 0.05 if loose else 0)), p, wrap=s.loop)
    def steps(s, k): return k * s.b / 4 * 0.98   # how long k sixteenths last

    def mix(s, sidechain=None):
        layers = {}
        for k, (layer, lufs, wetness, echo, eq) in s.parts.items():
            x = s.bus[k]
            if not np.abs(x).max(): continue
            if eq: x = eq(x)
            if echo:   # a dotted eighth, from side to side
                e, y = N(s.b * 0.75), x.copy()
                for q in range(1, 5): r = np.roll(x, e * q, 0) if s.loop else np.concatenate([np.zeros((min(e * q, s.n), 2)), x])[:s.n]; y += lp(r[:, ::-1] if q % 2 else r, 3800 / q ** 0.5, 1) * [1.0, 0.45] [:: 1 if q % 2 else -1] * echo ** q
                x = y
            if wetness: x = loopwet(x, s.ir, wetness) if s.loop else wet(x, s.ir, wetness, tail=False)
            L = loud(x); x = x * 10 ** ((lufs - L) / 20); layers[layer] = layers.get(layer, 0) + x
        if sidechain:   # everything else makes room for the kick
            g = np.ones(s.n)
            for t in sidechain[1]: i = N(t) % s.n; m = min(N(0.22), s.n - i); g[i:i + m] = np.minimum(g[i:i + m], 1 - 0.34 * np.exp(-np.arange(m) / N(0.075)))
            for k in sidechain[0]: layers[k] = layers[k] * g[:, None]
        return layers


# ---- chords: root in the bass, what's between the root and the octave above it, and the notes the keys play ----
def ch(root, seventh, *v): return note(root), seventh, [note(q) for q in v]
CH = {'Dm9': ch('D2', 10, 'F3', 'A3', 'C4', 'E4'), 'Bb9': ch('Bb1', 7, 'F3', 'A3', 'C4', 'D4'), 'Gm9': ch('G1', 10, 'F3', 'A3', 'Bb3', 'D4'), 'A7+': ch('A1', 10, 'G3', 'C#4', 'F4'), 'Em7b5': ch('E2', 10, 'G3', 'Bb3', 'D4', 'E4'), 'A7b9': ch('A1', 10, 'G3', 'Bb3', 'C#4', 'E4'), 'C13': ch('C2', 10, 'E3', 'A3', 'Bb3', 'D4'), 'F9': ch('F1', 7, 'E3', 'G3', 'A3', 'C4'), 'D7b9': ch('D2', 10, 'F#3', 'A3', 'C4', 'Eb4')}
def tune(s, beat):
    """'A4 .5, D5 1.5, - 1' to [(69, secs), ...]"""
    return [(None if a == '-' else note(a), float(b) * beat) for a, b in (q.split() for q in s.split(','))]


def title():
    """rain on a window, a late bar, and nobody in it is off duty"""
    warm = lambda x: bell(shelf(x, 6000, -3), 300, -1.5)
    parts = {'keys': ('calm', -23.5, 0.16, 0, warm), 'bass': ('calm', -21.5, 0.02, 0, lambda x: bell(bell(x, 650, 4, 0.7), 55, -2)), 'pad': ('calm', -31, 0.5, 0, lambda x: shelf(x, 3500, -5)), 'siren': ('calm', -31, 0.3, 0.45, None), 'dust': ('calm', -52, 0, 0, None),
             'kick': ('beat', -23.5, 0.02, 0, None), 'snare': ('beat', -24, 0.12, 0, None), 'hats': ('beat', -34, 0.05, 0, None), 'lead': ('beat', -23, 0.3, 0.22, lambda x: shelf(x, 5000, -3)), 'strings': ('beat', -28, 0.4, 0, None), 'brass': ('beat', -27.5, 0.28, 0.2, None), 'guitar': ('beat', -34, 0.2, 0.3, None)}
    t = Track(94, 32, parts, swing=0.24, ir=room(1.7, 5200)); b = t.b; A = ['Dm9', 'Bb9', 'Gm9', 'A7+', 'Dm9', 'Bb9', 'Em7b5', 'A7b9']; B = ['Gm9', 'C13', 'F9', 'Bb9', 'Em7b5', 'A7b9', 'Dm9', 'A7b9']; song = A + A + B + A; kicks = []
    comp = [[(0, 5, .78), (7, 2, .45), (10, 5, .66)], [(0, 3, .74), (3, 3, .42), (8, 2, .36), (11, 4, .66)], [(0, 6, .7), (6, 3, .55), (10, 2, .4), (14, 2, .55)]]
    line = [[(0, 3, 0, .95), (3, 1, 0, .5), (6, 2, 12, .72), (10, 3, 7, .82), (14, 2, 'on', .74)], [(0, 4, 0, .95), (7, 1, 's', .55), (8, 2, 12, .7), (10, 2, 7, .76), (13, 1, 0, .5), (14, 2, 'on', .74)]]
    for n, c in enumerate(song):
        root, sev, voice = CH[c]; nxt = CH[song[(n + 1) % 32]][0]; quiet = 24 <= n < 28
        for st, ln, v in comp[[0, 1, 0, 2][n % 4]]:
            if quiet and st: continue
            for k, q in enumerate(voice): t.put('keys', ep(q, t.steps(16 if quiet else ln), v * (0.92 if k else 1)), n, st, p=(k - 1.5) * 0.22, late=k * 0.004)
        if n % 8 == 7:
            for k, q in enumerate(['E5', 'C#5', 'Bb4', 'G4']): t.put('keys', ep(note(q), t.steps(3), .5), n, 8 + k * 2, p=0.3)
        for st, ln, iv, v in line[n % 2] if not quiet else [(0, 14, 0, .8)]:
            q = root + {'s': sev, 'on': 0}.get(iv, iv) if iv != 'on' else nxt + (1 if n % 3 == 0 else -1) + (12 if nxt - root < -9 else 0); t.put('bass', upright(q, t.steps(ln), v), n, st)
        if n % 2 == 0 or quiet: t.put('pad', strings([q for q in voice], 4 * b * (1 if quiet else 2), .5, a=1.0, r=1.2, bright=1500), n, loose=0)
        if n < 8 or quiet:   # the two notes, a long way off
            for k in range(4): t.put('siren', pluck(note('A4' if k % 2 == 0 else 'D5'), 1.4, .5, .3), n, k * 4 + 2, v=.8, p=(-.5, .5)[k % 2], loose=0)
        if quiet: t.put('pad', choir([q for q in voice[1:]], 4 * b, .5, a=.8, say='oo'), n, v=1.6, loose=0)
        # drums: held back, late on the snare
        if not quiet:
            for st, v in [(0, 1), (7, .5), (10, .92)] + ([(13, .45)] if n % 4 == 3 else []): t.put('kick', kick(v, 52, .5, .26), n, st); kicks.append(t.when(n, st))
            for st in (4, 12): t.put('snare', rim(.9) if n < 8 else snare(.86, 196, .17), n, st, late=.009)
            if n >= 8:
                for st, v in ((7, .16), (9, .24), (15, .2)): t.put('snare', snare(v, 200, .1, .4), n, st, late=.006)
            for st in range(16):
                if n >= 16 and n < 24:
                    if st % 4 == 0 or st % 4 == 3: t.put('hats', hat(.7 if st % 4 == 0 else .42, .22, 1.35), n, st, p=.35)
                elif st % 2 == 0 or rng.random() < .55: t.put('hats', hat((.75, .3, .55, .34)[st % 4], .16 if st == 14 and n % 2 else .045), n, st, p=.3)
        else:
            for st in range(0, 16, 2): t.put('hats', shaker(.5 if st % 4 else .8), n, st, p=.3)
        if n in (15, 23, 31):
            for k, st in enumerate((10, 11, 13, 14, 15)): t.put('snare', snare(.4 + k * .11, 190, .13), n, st)
        if n >= 8 and not quiet and n % 2: t.put('guitar', guitar([voice[-1] + 12, voice[-2] + 12], .07, .6, True, 5), n, 6, p=-.5); t.put('guitar', guitar([voice[-1] + 12, voice[-2] + 12], .07, .5, True, 5), n, 9, p=-.5)
    for n in (8, 16, 28): t.put('hats', crash(.8), n, loose=0)
    m1 = tune('- .5,A4 .5,D5 1.5,C5 .5,A4 1, G4 .5,A4 .5,F4 2,- 1, - .5,F4 .5,Bb4 1.5,A4 .5,G4 1, A4 .5,G4 .5,F4 1,C#5 1.5,- .5, - .5,A4 .5,D5 1,E5 .5,F5 1,E5 .5, D5 1,C5 .5,A4 1.5,- 1, - .5,G4 .5,Bb4 .5,D5 .5,C5 .5,Bb4 .5,A4 1, Bb4 1,A4 .5,G4 .5,E4 1,- 1', b)
    m2 = tune('D5 3,C5 .5,Bb4 .5, A4 1.5,Bb4 .5,C5 2, C5 2,A4 1,G4 1, F4 1,A4 1,D5 2, E5 1.5,D5 .5,Bb4 2, C#5 1.5,D5 .5,E5 1,G5 1, F5 2,E5 1,D5 1, C#5 3,- 1', b)
    t.put('lead', lead(m1, .6, bright=2000), 8, loose=0, v=.9); t.put('lead', lead(m2, .72, bright=2800), 16, loose=0); t.put('lead', lead(tune('- 1,A4 1,D5 4,- 2,A4 1,D5 1,F5 3,E5 1,C#5 2', b), .55, bright=1700), 28, loose=0, v=.8)
    at = 0
    for q, d in m2:
        if q: t.put('strings', strings([q, q + 12], d * .96, .6, a=.12, r=.3, bright=3200), 16, at / (b / 4), loose=0)
        at += d
    for n, st, c in ((15, 14, 'A7b9'), (19, 14, 'Bb9'), (21, 6, 'A7b9'), (21, 12, 'A7b9'), (23, 0, 'A7b9'), (23, 3, 'A7b9'), (31, 6, 'A7b9'), (31, 14, 'A7b9')): t.put('brass', stab([q + 12 for q in CH[c][2]], .11, .8), n, st)
    d = np.zeros((t.n, 2))
    for i in rng.integers(0, t.n - 200, 900): d[i:i + 60] += (rng.random(2) ** 4)[None] * noise(60)[:, None] * np.exp(-np.arange(60) / 9)[:, None] * 8
    t.bus['dust'] = d; return t.mix((['calm'], kicks))


ROOT = {'D': ('D2', 3), 'Bb': ('Bb1', 4), 'C': ('C2', 4), 'G': ('G1', 3), 'Eb': ('Eb2', 4), 'A': ('A1', 4), 'Ab': ('Ab1', 4)}
def fight():
    """three layers: stalk (nothing in sight, and you know better), hunt (they've seen you), fight (they're here)"""
    parts = {'drone': ('stalk', -27, 0.3, 0, None), 'tick': ('stalk', -28.5, 0.2, 0.5, None), 'heart': ('stalk', -28, 0.1, 0, None), 'far': ('stalk', -33, 0.9, 0.3, None), 'air': ('stalk', -34, 0.7, 0, None),
             'bass': ('hunt', -21, 0, 0, lambda x: bell(bell(x, 700, 4, .7), 60, -2)), 'bow': ('hunt', -25.5, 0.22, 0, None), 'shake': ('hunt', -33, 0.08, 0, None), 'drums': ('hunt', -25.5, 0.2, 0, None),
             'kick': ('fight', -21, 0.02, 0, None), 'snare': ('fight', -21.5, 0.14, 0, None), 'hats': ('fight', -32, 0.05, 0, None), 'guitar': ('fight', -25.5, 0.08, 0, lambda x: bell(x, 450, -2)), 'brass': ('fight', -23.5, 0.28, 0.12, None), 'theme': ('fight', -22.5, 0.32, 0.16, None)}
    t = Track(108, 16, parts, ir=room(2.1, 5200)); b = t.b; song = ['D', 'D', 'D', 'D', 'Bb', 'Bb', 'C', 'C', 'D', 'D', 'D', 'D', 'G', 'G', 'Eb', 'A']; kicks = []
    for n, c in enumerate(song):
        r, third = ROOT[c]; r = note(r); hi = r + 24 + (12 if r + 24 < 58 else 0); fifth = 7; minor = c in 'DG'; last = n % 8 == 7
        # stalk
        if n == 0 or song[n - 1] != c: k = next((q for q in range(1, 17) if song[(n + q) % 16] != c), 4); t.put('drone', strings([r, r + 7, r + 12], k * 4 * b, .5, a=1.4, r=1.6, bright=700, vib=.001), n, loose=0); t.put('air', strings([hi + 12 + third, hi + 24], k * 4 * b, .35, a=2.2, r=1.8, bright=2600), n, loose=0)
        for st, iv, v in ((0, 0, .9), (3, 0, .5), (6, fifth, .7), (10, 0, .55), (11, 12, .45), (14, third, .6)): t.put('tick', pluck(hi + iv - 12, .5, .45, .35) * np.exp(-np.arange(N(.5)) / N(.13)), n, st, v=v, p=(-.4, .4)[st % 2])
        if n % 2 == 0: t.put('heart', kick(.9, 42, .1, .5), n, 0); t.put('heart', kick(.6, 42, .1, .4), n, 3)
        if n in (3, 6, 11, 13): t.put('far', clank(.8, (233, 311, 196, 277)[n % 4], 1.4, n), n, 10, p=(-.7, .6)[n % 2])
        if n in (7, 15): m = N(4 * b); t.put('air', chorus(sweep(noise(m), [(0, 300), (4 * b, 5200)], 1.4, 'band') * np.linspace(0, 1, m) ** 2.5), n, v=1.4, loose=0)
        # hunt
        for st, iv, v in ((0, 0, 1), (2, 0, .55), (3, 0, .75), (6, 12, .8), (8, 0, .9), (10, 0, .5), (11, 10 if minor or c in 'CA' else 7, .75), (14, 7, .8)): t.put('bass', bass(r + iv, t.steps(1.6 if st != 14 else 2), v, .75), n, st)
        for k, iv in enumerate((0, fifth, 12, fifth, third, fifth, 12, 12 + third)): t.put('bow', strings([hi + iv, hi + iv + 12], t.steps(1.1), .75 if k % 4 == 0 else .55, a=.012, r=.09, bright=3600), n, k * 2, p=-.15)
        for st in range(16): t.put('shake', shaker((1, .35, .6, .4)[st % 4]), n, st, p=.4)
        t.put('drums', taiko(.9, 62), n, 0); t.put('drums', taiko(.5, 74), n, 6 if n % 2 else 11)
        if last:
            for k in range(6): t.put('drums', tom(.5 + k * .09, (130, 130, 104, 104, 82, 82)[k]), n, 10 + k, p=.5 - k * .2)
        # fight
        for st, v in [(0, 1), (6, .8), (10, .95)] + ([(3, .6)] if n % 2 else [(13, .55)]): t.put('kick', kick(v, 50, .8, .24), n, st); kicks.append(t.when(n, st))
        for st in (4, 12): t.put('snare', snare(1, 186, .2), n, st)
        for st, v in ((7, .2), (9, .26), (15, .22)): t.put('snare', snare(v, 196, .09, .4), n, st)
        for st in range(16): t.put('hats', hat((.9, .32, .6, .36)[st % 4], .19 if st == 14 else .04), n, st, p=.32)
        if n % 8 == 0: t.put('hats', crash(1), n, loose=0)
        for st, ln, v in ((0, 1, .9), (2, 1, .6), (3, 1, .7), (6, 2, .9), (10, 1, .7), (11, 1, .7), (14, 2, .8)): g = guitar([r + 12, r + 19], t.steps(ln) * .9, v, ln < 2); t.put('guitar', g, n, st, p=-.75); t.put('guitar', guitar([r + 12, r + 19], t.steps(ln) * .9, v, ln < 2), n, st, p=.75, late=.012)
        tri = [hi, hi + third, hi + 7, hi + 12]
        for st in {0: (0, 3), 1: (14,), 2: (), 3: (6, 14)}[n % 4]: t.put('brass', stab(tri, .13, .95), n, st)
    th = tune('A4 1.5,D5 2.5, C5 1,A4 1,G4 1,A4 1, A4 1.5,D5 1,E5 .5,F5 1, E5 2,D5 2, Bb4 1.5,D5 1.5,G5 1, F5 1.5,E5 .5,D5 2, Eb5 2,Bb4 2, C#5 2,E5 1,A4 1', b); at = 0
    for q, d in th: t.put('theme', stab([q, q - 12], d * .95, .8, 3800), 8, at / (b / 4), loose=0, v=.8); t.put('theme', strings([q, q + 12], d * .95, .7, a=.05, r=.2, bright=3800), 8, at / (b / 4), loose=0, v=1.6); at += d
    t.put('theme', stab([note('A4')], 1.4 * b, .7, 3000), 3, 0, loose=0, v=.7); t.put('theme', stab([note('D5')], 2.4 * b, .7, 3000), 3, 6, loose=0, v=.7); return t.mix((['stalk', 'hunt'], kicks))


def dread():
    """the war, and the thing that did it"""
    parts = {'low': ('all', -21, 0.3, 0, None), 'choir': ('all', -23, 0.55, 0, None), 'drums': ('all', -19.5, 0.35, 0, None), 'brass': ('all', -23, 0.45, 0, None), 'far': ('all', -31, 0.9, 0.3, None), 'scrape': ('all', -33, 0.7, 0, None), 'march': ('all', -27.5, 0.25, 0, None)}
    t = Track(70, 12, parts, ir=room(3.0, 4200)); b = t.b; song = ['D', 'D', 'Eb', 'D', 'Bb', 'Bb', 'A', 'A', 'D', 'Eb', 'Ab', 'A']
    for n, c in enumerate(song):
        r, third = ROOT[c]; r = note(r); t.put('low', strings([r, r + 7, r + 12, r + 12 + third], 4 * b, .7, a=.12, r=.9, bright=1100), n, loose=0); t.put('low', bass(r, 3.6 * b, .8, .3), n, v=.35, loose=0)
        for st, v in ((0, 1), (3, .5), (6, .7), (10, .85), (11, .45)) if n % 4 != 3 else ((0, 1), (4, .7), (8, .8), (10, .7), (12, .9), (13, .7), (14, .95), (15, .8)): t.put('drums', taiko(v, 56 if st in (0, 10) else 72), n, st, p=(-.3, .3)[st % 2])
        for st in range(16):
            if st % 4 != 1: t.put('march', snare((.6, 0, .3, .4)[st % 4], 176, .08, .5), n, st, p=.25)
        if n % 2 == 0: t.put('brass', stab([r, r + 7, r + 12, r + 24], 1.9 * b, 1, 3600), n, 0, loose=0)
        if n in (2, 7, 10): t.put('far', clank(1, (155, 131, 185)[n % 3], 2.2, n), n, 8, p=.5)
        if n in (3, 11): m = N(4 * b); t.put('scrape', chorus(sweep(noise(m), [(0, 180), (4 * b, 3800)], 3, 'band') * np.linspace(0, 1, m) ** 2), n, loose=0)
        t.put('scrape', strings([r + 36, r + 37], 4 * b, .4, a=1.5, r=.6, bright=3000), n, v=.5, loose=0)
    at = 0
    for q, d in tune('A3 2,D4 6, Eb4 3,D4 1,D4 2,A3 2, D4 2,F4 6, E4 3,C#4 1,A3 4, A3 1,D4 3, Eb4 3,D4 1, C4 2,Eb4 2, C#4 2,E4 2', b): t.put('choir', choir([q, q + 12, q - 12], d * .96, .8, a=.18, r=.7, say='oh' if d > 2 * b else 'ah'), 0, at / (b / 4), loose=0); at += d
    return t.mix()


def grub():
    """a music box in a bubble. Hers is the same tune, a bit brighter: C up to F"""
    parts = {'box': ('all', -22, 0.42, 0.22, None), 'piano': ('all', -26, 0.4, 0, None), 'pad': ('all', -31, 0.6, 0, None), 'bub': ('all', -40, 0.6, 0.3, None)}
    t = Track(84, 24, parts, beats=3, ir=room(2.6, 6500)); b = t.b
    song = 'F2 A3 C4 F4|E2 A3 C4 E4|D2 A3 D4 F4|Bb1 F3 Bb3 D4|A1 F3 A3 C4|G1 F3 Bb3 D4|C2 F3 G3 Bb3|C2 E3 G3 Bb3|F2 A3 C4 F4|C#2 E3 G3 A3|D2 F3 A3 D4|Bb1 Db4 F4 G3|C2 F3 A3 C4|C2 E3 G3 Bb3|F2 A3 C4 F4|F2 A3 C4 E4|D2 F3 A3 D4|C2 F3 A3 D4|Bb1 F3 A3 D4|Bb1 F3 A3 C4|G1 F3 Bb3 D4|E2 G3 Bb3 D4|C2 F3 G3 C4|C2 E3 G3 Bb3'.split('|')
    for n, c in enumerate(song):
        lo, *up = [note(q) for q in c.split()]; t.put('piano', piano(lo + (12 if lo < 36 else 0), 2.8 * b, .5), n, 0, loose=.006)
        for k, q in enumerate((up[0], up[1], up[2], up[1], up[0]) if n % 2 else (up[1], up[2], up[0], up[2])): t.put('piano', piano(q, 1.6 * b, .34), n, 2 + k * 2, loose=.006, p=.15)
        if n >= 8: t.put('pad', choir(up, 3 * b, .5, a=.7, r=.8, say='oo'), n, loose=0)
        t.put('pad', strings(up, 3 * b, .4, a=.9, r=1, bright=1500), n, loose=0)
        if n % 3 == 1: f = 500 + 300 * rng.random(); m = N(.16); t.put('bub', sine(np.linspace(f, f * 2.1, m)) * np.sin(np.pi * np.arange(m) / m), n, rng.integers(0, 10), p=rng.uniform(-.7, .7))
    at = 0
    for q, d in tune('C5 1,F5 2, E5 1,C5 2, A4 1,D5 2, C5 1,Bb4 2, A4 1,C5 1,F5 1, G5 2,F5 1, F5 2,D5 1, C5 3, C5 1,F5 2, G5 1,E5 2, F5 1,A5 2, G5 1,F5 1,Db5 1, C5 1,F5 1,A5 1, G5 2,E5 1, F5 3, - 3, A4 1,D5 2, C5 1,A4 2, - 3, A4 1,F5 1,D5 1, Bb4 1,D5 2, E5 3, G5 2,F5 1, C5 3', b):
        if q: t.put('box', box(q + 12, 2.6, .75), 0, at / (b / 4), p=-.1, loose=.004); t.put('box', box(q, 2.6, .3), 0, at / (b / 4), p=.2, loose=.004)
        at += d
    return t.mix()


def win():
    parts = {'brass': ('all', -15, 0.3, 0.12, None), 'drums': ('all', -16, 0.16, 0, None), 'bass': ('all', -20, 0, 0, None), 'lead': ('all', -20, 0.3, 0.2, None), 'keys': ('all', -25, 0.2, 0, None)}
    t = Track(118, 2, parts, loop=False, tail=1.4, ir=room(1.8)); n3 = lambda s: [note(q) for q in s.split()]
    for st, ln, c, r in ((0, 1.5, 'F4 Bb4 D5', 'Bb1'), (3, 1.5, 'G4 C5 E5', 'C2'), (6, 13, 'A4 D5 F#5 A5', 'D2')): t.put('brass', stab(n3(c), t.steps(ln), .95), 0, st, loose=0); t.put('bass', bass(note(r), t.steps(min(ln, 9)), .9, .8), 0, st, loose=0); t.put('drums', kick(1), 0, st, loose=0); t.put('drums', crash(.4 if ln < 9 else 1, .7 if ln < 9 else 2.2), 0, st, loose=0); t.put('keys', sum(np.pad(ep(q, t.steps(ln), .8), (0, 0)) for q in n3(c)), 0, st, loose=0)
    for k, st in enumerate((1, 2, 4, 5)): t.put('drums', snare(.4 + .15 * k), 0, st)
    for st in (10, 14, 18): t.put('drums', snare(.9), 0, st); t.put('drums', kick(.9), 0, st + 2)
    t.put('lead', lead(tune('A4 .5,D5 1.5,F#5 .5,A5 2.5', t.b), .8, bright=3400), 0, 7, loose=0); return t.mix()


def lose():
    parts = {'piano': ('all', -20, 0.5, 0, None), 'low': ('all', -25, 0.5, 0, None), 'choir': ('all', -27, 0.7, 0, None), 'drums': ('all', -24, 0.5, 0, None)}
    t = Track(66, 2, parts, loop=False, tail=1.6, ir=room(3.2, 3800)); at = 0
    for q, d in tune('D5 1,C5 1,A4 1,F4 1,E4 1.5,D4 2.5', t.b): t.put('piano', piano(q, d * 1.4, .6), 0, at / (t.b / 4)); t.put('piano', piano(q - 12, d * 1.4, .45), 0, at / (t.b / 4)); at += d
    for bar, st, c in ((0, 0, 'D2 A2 F3'), (0, 8, 'Bb1 F2 D3'), (1, 0, 'A1 E2 C#3'), (1, 6, 'D2 A2 D3 F3')): v = [note(q) for q in c.split()]; t.put('low', strings(v, 2.2 * t.b, .6, a=.25, r=1.2, bright=1100), bar, st, loose=0); t.put('choir', choir([q + 12 for q in v], 2.2 * t.b, .6, a=.4, r=1.4, say='oo'), bar, st, loose=0); t.put('drums', taiko(.7, 52), bar, st)
    return t.mix()


# how each is finished off: less rumble than nobody's phone can play, more of what it can
POLISH = {'title': (3, 4000), 'fight': (3, 3500), 'dread': (7, 1500), 'grub': (2.5, 3000), 'win': (2, 3500), 'lose': (5, 1800)}
def polish(name, x): db, f = POLISH[name]; return bell(shelf(shelf(x, f, db), 75, -4, False), 480, 1.5, .7)


if __name__ == '__main__':
    import time; os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or ['title', 'fight', 'dread', 'grub', 'win', 'lose']:
        rng.bit_generator.state = np.random.default_rng(7).bit_generator.state; t0 = time.time(); layers = {k: polish(name, x) for k, x in globals()[name]().items()}; whole = sum(layers.values()); L = loud(whole); g = 10 ** ((-16 - L) / 20)
        for k, x in layers.items(): x = limit(x * g, .97); x = x * fade(len(x), 0, .03 if name in ('win', 'lose') else 0)[:, None]; wavfile.write(f'{OUT}/{name}-{k}.wav', SR, (x * 32767).astype(np.int16)); print(f'{name}-{k}: {len(x) / SR:.1f}s  {loud(x):.1f} LUFS  peak {np.abs(x).max():.2f}')
        print(f'  {name} altogether {L:.1f} LUFS before, {time.time() - t0:.0f}s to make')
