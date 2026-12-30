"""Checks on the tunes in songs.py, for somebody who can't hear them.   BAND=... WORK=... python check.py fight title   (after STEMS=1 python songs.py)
rubs: long notes a semitone off the chord they're over. late: how far off the beat each player really starts, in ms (strings that fade in always look early here). join: whether the end runs into the start without a click"""
import sys
from songs import *

SCALE = 'C C# D Eb E F F# G Ab A Bb B'.split()
def rubs(name):
    t = globals()[name](); bar = t.beats * t.b; seen = {}
    if not t.loop: return
    for k, L in t.notes.items():
        if t.parts[k].bank == 128 or k in ('pulse', 'taiko'): continue
        for at, d, q, v in L:
            n = int((at + .03) // bar) % t.bars; c = t.chords[n]
            if d > t.b * .55 and q % 12 not in c and any((q - x) % 12 == 1 for x in c): seen[(k, n + 1, SCALE[q % 12])] = round(d / t.b, 1)
    print(name, ' | '.join(f'{k} bar {n}: {q} for {d}' for (k, n, q), d in seen.items()) or 'nothing rubs')
    print('  range', '  '.join(f'{k} {min(x[2] for x in L)}-{max(x[2] for x in L)}' for k, L in t.notes.items() if t.parts[k].bank != 128 and L))


def late(name):
    t = globals()[name](); print(name, end=': ')
    for k, L in t.notes.items():
        if not L: continue
        x = wavfile.read(f'{OUT}/stem-{name}-{k}.wav')[1].astype(float).mean(1); e = np.sqrt(np.convolve(x ** 2, np.ones(221) / 221, 'same')); ts = sorted({round(q[0], 2) for q in L}); d = []
        for i, a in enumerate(ts):
            if i and a - ts[i - 1] < .2 or a < .3 or a > t.secs - .6: continue
            w = e[N(a - .15):N(a + .3)]; lo = w[:N(.05)].min(); pk = w[N(.1):].max()
            if pk < lo * 2.5: continue
            d.append((np.argmax(w > lo + (pk - lo) * .5) / SR - .15) * 1000)
        if len(d) > 2: print(f'{k} {np.median(d):+.0f}', end='  ')
    print()


def join(name):
    import glob
    for f in sorted(glob.glob(f'{OUT}/{name}-*.wav')): x = wavfile.read(f)[1].astype(float) / 32768; m = x.mean(1); d = np.abs(np.diff(np.concatenate([m[-9:], m[:9]]))).max(); top = np.quantile(np.abs(np.diff(m)), .999); print(f"  {f.split('/')[-1]}: join {'fine' if d < top else 'CLICKS'} ({d:.3f}, usual top {top:.3f})")


for name in sys.argv[1:]: rubs(name); late(name); join(name)
