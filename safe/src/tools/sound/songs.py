"""The tunes, for real players (band.py).   BAND=<where the two collections are> WORK=<folder> python songs.py [fight title dread grub win lose]   -> WORK/<track>-<layer>.wav, then pack.py
One tune runs through all of it: A up to D, the two notes of a British police siren. It's in D minor everywhere, so any track can follow any other.
Each track is a loop in layers that all start together, so the game can bring them in and out without missing a beat."""
import sys, time
from band import *
from kit import limit, fade, shelf, pan
OUT = os.environ.get('WORK', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work'))

# root in the bass, its fifth and seventh, and what the keys and guitars play
def ch(root, fifth, seventh, *v): return note(root), fifth, seventh, [note(q) for q in v]
CH = {'Dm': ch('D2', 7, 10, 'F3', 'A3', 'C4', 'E4'), 'Bb': ch('Bb1', 7, 11, 'F3', 'A3', 'Bb3', 'D4'), 'Gm': ch('G1', 7, 10, 'F3', 'A3', 'Bb3', 'D4'), 'A7': ch('A1', 7, 10, 'G3', 'Bb3', 'C#4', 'E4'), 'F': ch('F1', 7, 11, 'E3', 'A3', 'C4', 'G4'), 'C7': ch('C2', 7, 10, 'E3', 'Bb3', 'D4', 'G4'),
      'Em': ch('E2', 6, 10, 'G3', 'Bb3', 'D4', 'E4'), 'D7': ch('D2', 7, 10, 'F#3', 'A3', 'C4', 'E4')}
KICK, SNARE, SIDE, CLOSED, PEDAL, OPEN_, CRASH, CRASH2, RIDE, BELL, TAMB, SHAKE, COW = 36, 38, 37, 42, 44, 46, 49, 57, 51, 53, 54, 70, 56
TOMS = (50, 48, 47, 45, 43, 41)


def tones(c): R, f, s, v = c; return {R % 12, (R + f) % 12} | {q % 12 for q in v}   # what's in a chord, for check.py


def fight():
    """stalk: nothing in sight, and you know better. hunt: they've seen you. fight: they're here. A funk band with an orchestra behind it, and all of them are cross"""
    drums = chain(comp(-20, 4, 12, 90), high(7000, 2)); parts = {
        # stalk
        'pizz': P('stalk', 'm40:45', -25.5, -0.25, 0.2, 0.32, chain(hpf(70), peak(1500, 6, 0.6), high(3500, 5))), 'low': P('stalk', 'm50:45', -26.5, 0.1, 0.18), 'keys': P('stalk', 'm0:4', -27.5, 0.2, 0.3, 0.3, chain(chor(0.7, 0.3, 0.4), hpf(200), peak(1300, 5, 0.6), dirt(8))), 'cold': P('stalk', 'm20:44', -35, 0, 0.5), 'pulse': P('stalk', 'm8:116', -27, 0, 0.25), 'tick': P('stalk', 'm128:40', -34, 0.35, 0.12, 0.25, chain(hpf(500))), 'far': P('stalk', 'm0:59', -31.5, -0.45, 0.9, 0.4, chain(hpf(300))),
        # hunt
        'bass': P('hunt', 'f0:33', -20.5, 0, 0.0, 0, both(chain(hpf(38), comp(-22, 5, 6, 90), peak(90, 2), peak(900, 3, 0.8)), chain(hpf(300), dirt(20), lpf(3400)), 0.42), wide=0), 'clav': P('hunt', 'm0:7', -28, -0.55, 0.06, 0, chain(hpf(250), comp(-20, 4), lambda: Phaser(0.35, 0.6, 900, 0.2, 0.4))), 'organ': P('hunt', 'm0:18', -29, -0.3, 0.12, 0, chain(hpf(200), chor(5.6, 0.12, 0.5), dirt(6), lpf(5000))), 'chop': P('hunt', 'f8:28', -28.5, 0.6, 0.08, 0, chain(hpf(320), comp(-22, 5, 3, 60), peak(2400, 3), chor(1.1, 0.15, 0.25))), 'saw': P('hunt', 'm30:48', -26, 0.25, 0.22, 0, chain(hpf(150), peak(1800, 3)), bite=True), 'cello': P('hunt', 'm40:48', -26, -0.25, 0.22, 0, chain(hpf(80), peak(1500, 3)), bite=True), 'light': P('hunt', 'm128:8', -30, 0.1, 0.06, 0, drums),
        # fight
        'kick': P('fight', 'm128:16', -21.5, 0, 0.02, 0, chain(comp(-18, 4, 15, 80), peak(62, 3), peak(3500, 4)), 0.002, 0.2), 'snare': P('fight', 'm128:16', -21, 0, 0.13, 0, chain(comp(-20, 5, 9, 90), peak(210, 2), peak(4500, 3)), 0.003, 0.5), 'hats': P('fight', 'm128:8', -30, 0.12, 0.04, 0, chain(hpf(400), high(9000, 2)), 0.003), 'toms': P('fight', 'm128:16', -26, 0, 0.16, 0, chain(comp(-20, 4, 12, 90))), 'cymbal': P('fight', 'm128:8', -31, 0, 0.14, 0, chain(hpf(300))),
        'gtrL': P('fight', 'f0:28', -27.5, -0.85, 0.05, 0, amp(26), 0.006, 0), 'gtrR': P('fight', 'm0:28', -27.5, 0.85, 0.05, 0, amp(24, 3), 0.008, 0), 'big': P('fight', 'f0:29', -28.5, 0, 0.1, 0, amp(20), 0.006), 'horns': P('fight', 'm0:61', -23.5, 0.1, 0.2, 0.08, chain(comp(-20, 3), peak(2500, 2.5), dirt(4))), 'bones': P('fight', 'm0:57', -27.5, -0.3, 0.2, 0, chain(hpf(90), dirt(5))), 'vln': P('fight', 'm20:48', -23, -0.2, 0.3, 0.1, chain(hpf(200), peak(3000, 2), comp(-20, 2.5))), 'vln2': P('fight', 'm25:48', -26, 0.3, 0.3, 0.1, chain(hpf(180))), 'trumpet': P('fight', 'm0:56', -24.5, 0.1, 0.24, 0.14, chain(hpf(220), peak(2800, 2), comp(-20, 3))), 'french': P('fight', 'm0:60', -26.5, -0.35, 0.4), 'choir': P('fight', 'm0:52', -30, 0, 0.5, 0, chain(hpf(200)))}
    t = Band(126, 32, parts, ir=room(1.7, 6000)); r = t.rng
    song = 'Dm Dm Dm Dm Bb Bb Gm A7  Dm Dm F C7 Bb Gm Em A7  Gm C7 F Bb Em A7 Dm D7  Gm Gm Dm Dm Bb C7 A7 A7'.split(); t.chords = [tones(CH[c]) for c in song]
    for n, c in enumerate(song):
        R, fifth, sev, v = CH[c]; nxt = CH[song[(n + 1) % 32]][0]; part = n // 8; end = n % 8 == 7; third = {'Dm': 3, 'Gm': 3, 'Em': 3}.get(c, 4); to = nxt + (1 if n % 3 == 0 else -1); to += 12 if to < 28 else 0
        # ---- stalk ----
        for st, iv, vel in ((0, 0, .75), (3, 0, .42), (6, fifth, .6), (10, 0, .5), (11, 12, .38), (14, third, .55)) if part != 2 else ((0, 0, .7), (3, fifth, .45), (6, 12, .6), (8, 12 + third, .5), (11, 12, .45), (14, fifth, .5)): t.play('pizz', R + 12 + iv + (12 if R < 32 else 0), n, st, 2, vel)
        t.play('low', R + (12 if R < 31 else 0), n, 0, 3, .8); t.play('low', R + (12 if R < 31 else 0), n, 10, 2, .5)
        if n % 2 == 0 or song[n - 1] != c: t.play('keys', v, n, 2 if n % 4 == 0 else 0, 12, .42, strum=.012)
        if n % 4 == 3: t.play('keys', [q + 12 for q in v[2:]], n, 7, 5, .38, strum=.01)
        if n % 2 == 0: t.play('pulse', 36, n, 0, 6, .75); t.play('pulse', 36, n, 3, 6, .45)
        for st in range(16): t.play('tick', CLOSED if st % 4 else SHAKE, n, st, 1, (.6, .22, .4, .26)[st % 4])
        if part in (0, 3) and n % 4 == 0: t.play('cold', [note('A5'), note('D6')] if n % 8 == 0 else [note('Bb5'), note('D6')], n, 0, 62, .3)
        if n in (2, 10): t.sing('far', 'A4 1.5,D5 4', n, 0, .55, vibrato=.35, scoop=.4)
        if n in (18, 26): t.sing('far', 'F5 1,E5 .5,D5 1.5,A4 3', n, 0, .5, vibrato=.35, scoop=.4)
        # ---- hunt: the bass has the tune, and the clavinet's right behind it ----
        if c == 'Dm' and part != 2: riff = [(0, 0, 2, 1), (3, 0, 1, .7), (6, 12, 1, .95), (7, 10, 1, .7), (10, 7, 2, .85), (12, 5, 1, .7), (13, 7, 1, .75), (14, 10, 2, .9)] if n % 2 == 0 else [(0, 0, 2, 1), (3, 0, 1, .7), (6, 3, 2, .85), (8, 5, 1, .8), (9, 6, 1, .75), (10, 7, 2, .9), (13, 10, 1, .8), (14, to - R, 2, .85)]
        elif part == 2: riff = [(0, 0, 3, 1), (4, 12, 1, .6), (6, fifth, 2, .8), (8, 0, 2, .9), (11, 12, 1, .75), (12, sev, 1, .7), (14, to - R, 2, .85)]
        elif part == 3 and n >= 28: riff = [(st, 0 if st % 4 < 2 else 12, 1.6, .95 if st % 4 == 0 else .75) for st in range(0, 14, 2)] + [(14, to - R if not end else 10, 2, .9)]
        else: riff = [(0, 0, 2, 1), (3, 0, 1, .7), (6, 12, 1, .9), (7, sev if sev == 10 else 9, 1, .7), (10, fifth, 2, .85), (12, 12, 1, .75), (14, to - R, 2, .85)]
        for st, iv, ln, vel in riff:
            q = R + iv; q += 12 if q < 28 else 0; t.play('bass', q, n, st, ln * .92, .62 + .33 * vel)
            if part != 2: t.play('clav', [q + 24, q + 31] if vel > .9 else q + 24, n, st, ln * .7, .45 + .4 * vel)
        for st, ln, vel in ((2, .5, .5), (4, 1.5, .85), (7, .5, .55), (10, .5, .5), (12, 1.5, .85), (15, .6, .6)) if n % 2 == 0 else ((2, .5, .5), (4, 1.5, .85), (6, .5, .5), (9, .6, .6), (12, 1, .8), (14, 1.4, .7)): t.play('chop', [q + 12 for q in v[1:]], n, st, ln, vel, strum=.004)
        hi = R + 24 + (12 if R < 32 else 0)
        if part != 2:
            for k, iv in enumerate((0, 0, 12, 0, 12 - (12 - sev), 0, fifth, 0) if n % 2 == 0 else (0, 0, 12, 0, 12 + third, 12, sev, fifth)): t.play('saw', hi + iv, n, k * 2, 1.1, (.85, .5, .7, .5)[k % 4]); t.play('cello', hi + iv - 12, n, k * 2, 1.2, (.9, .5, .7, .5)[k % 4])
        else: t.play('saw', v[2:], n, 0, 15.5, .6); t.play('cello', [R + 12, R + 12 + fifth], n, 0, 15.5, .6)
        if part == 2: t.play('organ', [q + 12 for q in v], n, 0, 5, .7); t.play('organ', [q + 12 for q in v], n, 6, 1.2, .6); t.play('organ', [q + 12 for q in v], n, 11, 4.5, .7)
        for st in range(0, 16, 2): t.play('light', CLOSED, n, st, 1, .62 if st % 4 == 0 else .4)
        for st in (4, 12): t.play('light', SIDE, n, st, 1, .75)
        for st, vel in ((0, .8), (6, .55), (10, .7)): t.play('light', KICK, n, st, 1, vel)
        if end:
            for k in range(6): t.play('light', TOMS[k], n, 10 + k, 1, .45 + k * .06)
        # ---- fight ----
        fill = end or n in (11, 27); beat = [(0, 1), (3, .7), (6, .85), (10, .95)] if n % 2 == 0 else [(0, 1), (6, .85), (7, .6), (10, .95), (13, .7)]
        if part == 3: beat = [(0, 1), (4, .85), (8, .95), (12, .85), (14, .6)]
        for st, vel in beat:
            if not (fill and st > 11): t.play('kick', KICK, n, st, 1, vel)
        for st in (4, 12) if not fill else (4,): t.play('snare', SNARE, n, st, 1, .98)
        for st, vel in ((7, .2), (9, .3), (15, .26)) if not fill else ((7, .22), (9, .3)): t.play('snare', SNARE, n, st, 1, vel)
        for st in range(0, 16, 1 if part in (1, 3) else 2):
            if part == 2: t.play('hats', BELL if st % 4 == 0 else RIDE, n, st, 1, .75 if st % 4 == 0 else .5)
            elif st == 14 and n % 2: t.play('hats', OPEN_, n, st, 2, .7)
            elif not (st == 15 and n % 2): t.play('hats', CLOSED, n, st, 1, (.85, .34, .6, .38)[st % 4])
        if part == 3:
            for st in (2, 6, 10, 14): t.play('hats', TAMB, n, st, 1, .65)
        if n % 8 == 0: t.play('cymbal', CRASH, n, 0, 12, .95)
        if n in (4, 12, 20, 28): t.play('cymbal', CRASH2, n, 0, 12, .75)
        if fill:
            for st, d, vel in {7: ((10, SNARE, .6), (11, SNARE, .7), (12, 48, .8), (13, 48, .75), (14, 45, .9), (15, 43, .95)), 15: ((8, SNARE, .7), (10, 50, .8), (11, 48, .75), (12, 47, .85), (13, 45, .8), (14, 43, .95), (15, 41, .95)), 23: ((12, SNARE, .8), (13, SNARE, .65), (14, SNARE, .9), (15, SNARE, 1)), 31: tuple((k, SNARE, .4 + k * .037) for k in range(16)), 11: ((12, SNARE, .95), (14, 45, .8), (15, 43, .85)), 27: ((12, SNARE, .95), (13, 48, .8), (14, 45, .85), (15, 41, .95))}[n]: t.play('toms' if d != SNARE else 'snare', d, n, st, 1, vel)
        # guitars with the kick, one each side
        R2 = R + 12 if R < 40 else R
        if part in (0, 1):
            for st, ln, vel in ((0, 1.4, .95), (2, .7, .6), (3, 1, .8), (6, 1.4, .95), (8, .7, .6), (10, 1.4, .9), (11, .8, .7), (14, 1.6, .85)):
                for g in ('gtrL', 'gtrR'): t.play(g, [R2, R2 + fifth], n, st, ln, vel)
        if part == 3 or n in (3, 7, 15): t.play('big', [R2, R2 + fifth, R2 + 12], n, 0, 15 if part == 3 else 3, .85, strum=.006)
        # horns: short, together, and never where you'd put them
        up = {'Dm': ('A4', 'D5', 'F5'), 'Bb': ('Bb4', 'D5', 'F5'), 'Gm': ('Bb4', 'D5', 'G5'), 'A7': ('A4', 'C#5', 'G5'), 'F': ('A4', 'C5', 'F5'), 'C7': ('Bb4', 'E5', 'G5'), 'Em': ('Bb4', 'E5', 'G5'), 'D7': ('A4', 'C5', 'F#5')}[c]
        for st, ln, vel in {0: ((0, 1.2, .95),), 1: ((10, 1, .85), (13, 1, .9), (14, 1.8, 1)), 3: ((0, 1, .9), (3, 1, .85), (6, 1.6, 1)), 4: ((14, 1.4, .9),), 5: ((6, 1, .85), (7, 1.4, .95)), 7: ((0, 1, .95), (3, 1, .9), (6, 1, .95), (10, 5, 1)), 9: ((14, 1.2, .8),), 11: ((14, 1.2, .85),), 13: ((14, 1.2, .85),), 15: ((8, 1, .9), (11, 1, .9), (14, 1.6, 1)), 17: ((6, 1, .8), (7, 1, .85)), 19: ((6, 1, .8), (7, 1, .85)), 21: ((3, 1, .85), (6, 1, .9)), 23: ((0, 1, .9), (3, 1, .9), (6, 4, 1)), 31: ((8, 1, .95), (11, 1, .95), (14, 2, 1))}.get(n, ()): t.play('horns', list(up), n, st, ln, vel); t.play('bones', [note(up[0]) - 12, R2], n, st, ln, vel)
        if part == 3: t.play('choir', [note(q) for q in up], n, 0, 15.6, .75)
    # the horns' own answer in the first part: the siren, twice
    t.sing('trumpet', 'A4 .5,C5 .5,D5 3,- 8,A4 .5,C5 .5,D5 1.5,F5 1.5', 2, 0, .85, vibrato=.35, scoop=.5)
    A = 'A4 1.5,D5 2.5, - .5,D5 .5,E5 .5,F5 1,E5 .5,D5 1, C5 1.5,F5 2.5, - .5,E5 .5,F5 .5,G5 1,F5 .5,E5 1, D5 1.5,F5 1,Bb5 1.5, A5 1,G5 1.5,F5 .5,D5 1, E5 1.5,G5 1,Bb5 1.5, A5 1,G5 .5,E5 .5,C#5 2'
    B = 'D5 1,Bb5 2,A5 .5,G5 .5, G5 1.5,E5 .5,C5 2, C5 1,A5 2,G5 .5,F5 .5, F5 1.5,D5 .5,Bb4 2, Bb4 1,G5 2,F5 .5,E5 .5, F5 .5,E5 .5,C#5 1,E5 1,G5 1, F5 1.5,E5 .5,D5 1,A5 1, A5 1.5,F#5 .5,A5 1,C6 1'
    C = 'Bb5 3,A5 .5,G5 .5, G5 2,D5 2, A5 3,G5 .5,F5 .5, F5 2,A4 2, D5 1.5,F5 2.5, E5 1.5,G5 2.5, A5 2,Bb5 1,A5 1, A4 .25,B4 .25,C#5 .25,D5 .25,E5 .25,F5 .25,G5 .25,A5 .25,- 2'
    t.sing('trumpet', A, 8, 0, .88, scoop=.35, vibrato=.35); t.sing('vln', A, 8, 0, .85, 12 * 0); t.sing('vln2', A, 8, 0, .7, -12)
    t.sing('vln', B, 16, 0, .9); t.sing('vln2', B, 16, 0, .8, -12); t.sing('french', 'D4 4,E4 4,F4 4,D4 4,E4 4,C#4 2,E4 2,F4 4,F#4 4', 16, 0, .8, vibrato=.2)
    t.sing('vln', C, 24, 0, .95); t.sing('vln2', C, 24, 0, .85, -12); t.sing('trumpet', C, 24, 0, .9, scoop=.4, vibrato=.4); t.sing('french', 'A4 1.5,D5 6.5, A4 1.5,D5 6.5, Bb4 1.5,D5 2.5,C5 1.5,E5 2.5, C#5 4, A4 2,- 2', 24, 0, .85)
    return t



CT = {'Dm9': ch('D2', 7, 10, 'F3', 'A3', 'C4', 'E4'), 'Bb9': ch('Bb1', 7, 11, 'F3', 'A3', 'C4', 'D4'), 'Gm9': ch('G1', 7, 10, 'F3', 'A3', 'Bb3', 'D4'), 'A7+': ch('A1', 8, 10, 'G3', 'C#4', 'F4'), 'Em7b5': ch('E2', 6, 10, 'G3', 'Bb3', 'D4', 'E4'), 'A7b9': ch('A1', 7, 10, 'G3', 'Bb3', 'C#4', 'E4'), 'C13': ch('C2', 7, 10, 'E3', 'Bb3', 'D4', 'A4'), 'F9': ch('F1', 7, 11, 'E3', 'A3', 'C4', 'G4')}
def title():
    """rain on a window, a late bar, and nobody in it is off duty. calm: a trio with the lights down, for people talking. brush: a drummer who doesn't want to wake anybody, for the House. beat: the whole band, for the title"""
    dusty = chain(comp(-20, 4, 10, 100), lpf(11000), dirt(3)); parts = {
        'keys': P('calm', 'm0:4', -22, -0.1, 0.18, 0.06, chain(chor(0.6, 0.35, 0.45), peak(1500, 5, 0.6), high(3000, 4), low(200, -3), dirt(7))), 'bass': P('calm', 'm0:32', -21.5, 0, 0.04, 0, both(chain(hpf(38), comp(-22, 4, 10, 120), peak(110, 2)), chain(hpf(350), dirt(14), lpf(2600)), 0.25), wide=0.2), 'pad': P('calm', 'm0:49', -30, 0, 0.45, 0, chain(lpf(5000), hpf(180))), 'vibes': P('calm', 'm0:11', -28, 0.35, 0.35, 0.3), 'gtr': P('calm', 'm0:26', -27.5, 0.45, 0.16, 0, chain(hpf(180), peak(2200, 5, 0.7), chor(0.5, 0.15, 0.2))), 'far': P('calm', 'm0:59', -30, -0.4, 0.8, 0.35, chain(hpf(300))),
        'brush': P('brush', 'm128:40', -27, 0.05, 0.14, 0, chain(comp(-24, 3), hpf(60))),
        'kick': P('beat', 'm128:8', -22, 0, 0.03, 0, chain(comp(-18, 4, 15, 80), peak(65, 3), peak(2800, 3), lpf(9000)), 0.003, 0.2), 'snare': P('beat', 'm128:8', -23, 0, 0.12, 0, dusty, 0.004, 0.5), 'hats': P('beat', 'm128:32', -29.5, 0.25, 0.06, 0, chain(hpf(350), lpf(13000)), 0.004), 'cymbal': P('beat', 'm128:32', -32, 0, 0.16), 'mute': P('beat', 'm0:59', -22.5, 0.08, 0.28, 0.16, chain(hpf(250), comp(-20, 3), peak(1800, 2))), 'sax': P('beat', 'm0:66', -21.5, -0.05, 0.26, 0.12, chain(hpf(110), comp(-20, 3), peak(2400, 3), high(6000, 2))), 'strings': P('beat', 'm20:48', -27, -0.15, 0.4, 0, chain(hpf(200))), 'strings2': P('beat', 'm25:48', -28.5, 0.25, 0.4, 0, chain(hpf(180))), 'horns': P('beat', 'm0:61', -26, 0.1, 0.25, 0.08, chain(comp(-20, 3), peak(2500, 2), dirt(4))), 'chop': P('beat', 'f8:28', -29.5, 0.55, 0.1, 0, chain(hpf(320), comp(-22, 5, 3, 60), chor(1.0, 0.15, 0.25))), 'organ': P('beat', 'm0:16', -31, -0.45, 0.15, 0, chain(hpf(200), chor(5.4, 0.12, 0.5), lpf(4500)))}
    t = Band(94, 32, parts, swing=0.26, ir=room(1.8, 5500), seed=9); A = 'Dm9 Bb9 Gm9 A7+ Dm9 Bb9 Em7b5 A7b9'.split(); song = A + A + 'Gm9 C13 F9 Bb9 Em7b5 A7b9 Dm9 A7b9'.split() + A; t.chords = [tones(CT[c]) for c in song]
    comping = [((0, 5, .72), (7, 2, .45), (10, 5, .62)), ((0, 3, .7), (3, 3, .42), (8, 2, .36), (11, 4, .62)), ((0, 6, .66), (6, 3, .52), (10, 2, .4), (14, 2, .52))]
    for n, c in enumerate(song):
        R, fifth, sev, v = CT[c]; nxt = CT[song[(n + 1) % 32]][0]; part = n // 8; quiet = 24 <= n < 28; end = n % 8 == 7; to = nxt + (1 if n % 3 == 0 else -1); to += 12 if to < 28 else 0; third = 3 if c in ('Dm9', 'Gm9', 'Em7b5') else 4
        for st, ln, vel in comping[(0, 1, 0, 2)[n % 4]] if not quiet else ((0, 15, .55),): t.play('keys', v, n, st, ln, vel, strum=.006 if not quiet else .035)
        if end:
            for k, q in enumerate(('E5', 'C#5', 'Bb4', 'G4')): t.play('vibes', q, n, 8 + k * 2, 5, .6 - k * .05)
        elif n % 4 == 1: t.play('vibes', [v[-1] + 12, v[-2] + 12], n, 6, 9, .5, strum=.02)
        # bass: in two for the verses, walking through the middle
        if quiet: line = ((0, R, 14, .85),)
        elif part == 2: line = ((0, R, 3.6, .95), (4, R + third, 3.6, .8), (7, R + third, .8, .4), (8, R + fifth, 3.6, .88), (12, to, 3.4, .85)) if n % 2 == 0 else ((0, R, 3.6, .95), (4, R + fifth, 3.6, .8), (8, R + 12 if R < 36 else R + sev, 3.6, .88), (11, R + fifth, .8, .42), (12, to, 3.4, .85))
        else: line = ((0, R, 3, .95), (3, R, 1, .45), (6, R + 12, 2, .7), (10, R + fifth, 3, .82), (14, to, 2, .75)) if n % 2 == 0 else ((0, R, 4, .95), (7, R + sev, 1, .5), (8, R + 12, 2, .7), (10, R + fifth, 2, .78), (13, R, 1, .5), (14, to, 2, .75))
        for st, q, ln, vel in line: t.play('bass', q + (12 if q < 28 else 0), n, st, ln, vel, late=.006)
        if n % 2 == 0 or quiet: t.play('pad', v, n, 0, 15.5 if quiet else 31, .5)
        if part in (0, 3) and n % 2 and not end: t.play('gtr', [q + (12 if q < 57 else 0) for q in v[1:]], n, 4, 1.5, .5, strum=.008); t.play('gtr', [q + (12 if q < 57 else 0) for q in v[1:]], n, 13, 2.5, .55, strum=.008)
        if part == 2: t.play('gtr', [q + (12 if q < 57 else 0) for q in v[1:]], n, 3, 1, .5, strum=.006); t.play('gtr', [q + (12 if q < 57 else 0) for q in v[1:]], n, 11, 2, .55, strum=.006)
        # brushes
        for st, d, vel in ((0, CLOSED, .4), (4, SNARE, .5), (7, SNARE, .22), (8, CLOSED, .35), (10, CLOSED, .2), (12, SNARE, .55), (15, SNARE, .25)): t.play('brush', d, n, st, 2, vel, late=.008)
        for st in (0, 4, 7, 8, 12, 15): t.play('brush', RIDE, n, st, 2, .42 if st % 8 == 4 else .3)
        for st, vel in ((0, .5), (10, .35)): t.play('brush', KICK, n, st, 2, vel)
        # the kit: held back, late on the snare
        if not quiet:
            for st, vel in ((0, .95), (7, .5), (10, .88)) + (((13, .45),) if n % 4 == 3 else ()): t.play('kick', KICK, n, st, 1, vel)
            for st in (4, 12): t.play('snare', SIDE if part == 0 else SNARE, n, st, 1, .85 if part else .8, late=.011)
            if part:
                for st, vel in ((7, .18), (9, .26), (15, .22)): t.play('snare', SNARE, n, st, 1, vel, late=.008)
            for st in range(16):
                if part == 2:
                    if st % 4 == 0 or st % 4 == 3: t.play('hats', RIDE, n, st, 2, .72 if st % 4 == 0 else .45)
                elif st == 14 and n % 2: t.play('hats', OPEN_, n, st, 2, .55)
                elif st % 2 == 0 or t.rng.random() < .55: t.play('hats', CLOSED, n, st, 1, (.75, .3, .55, .34)[st % 4])
            if part == 2:
                for st in (4, 12): t.play('hats', PEDAL, n, st, 1, .5)
        if n in (15, 23, 31):
            for k, st in enumerate((10, 11, 13, 14, 15)): t.play('snare', SNARE if k % 2 == 0 else TOMS[1 + k], n, st, 1, .45 + k * .1)
        if part in (1, 3) and not quiet:
            for st, ln, vel in ((2, .5, .5), (6, 1, .75), (9, .6, .55), (14, 1, .7)): t.play('chop', [q + 12 for q in v[1:]], n, st, ln, vel, strum=.004)
        if part == 2: t.play('organ', [q + 12 for q in v], n, 0, 15.5, .55)
        for st in {15: (14,), 19: (14,), 21: (6, 12), 23: (0, 3), 28: (14,), 30: (6, 7), 31: (0, 3, 6)}.get(n, ()): t.play('horns', [q + 12 for q in v], n, st, 1.2, .85)
    for n in (8, 16, 28): t.play('cymbal', CRASH, n, 0, 14, .7)
    for n in (0, 4, 24): t.sing('far', '- .5,A4 1,D5 3.5,- 1,A4 .5,D5 1.5', n, 0, .5, scoop=.4, vibrato=.35)
    m1 = '- .5,A4 .5,D5 1.5,C5 .5,A4 1, G4 .5,A4 .5,F4 2,- 1, - .5,F4 .5,Bb4 1.5,A4 .5,G4 1, A4 .5,G4 .5,F4 1,C#5 1.5,- .5, - .5,A4 .5,D5 1,E5 .5,F5 1,E5 .5, D5 1,C5 .5,A4 1.5,- 1, - .5,G4 .5,Bb4 .5,D5 .5,C5 .5,Bb4 .5,A4 1, Bb4 1,A4 .5,G4 .5,E4 1,- 1'
    m2 = 'D5 3,C5 .5,Bb4 .5, A4 1.5,Bb4 .5,C5 2, C5 2,A4 1,G4 1, F4 1,A4 1,D5 2, E5 1.5,D5 .5,Bb4 2, C#5 1.5,D5 .5,E5 1,G5 1, F5 2,E5 1,D5 1, C#5 3,- 1'
    t.sing('mute', m1, 8, 0, .72, scoop=.35, vibrato=.35, late=.012); t.sing('sax', m2, 16, 0, .85, scoop=.5, vibrato=.4, late=.012); t.sing('strings', m2, 16, 0, .7, 12); t.sing('strings2', m2, 16, 0, .65)
    t.sing('mute', '- 1,A4 1,D5 4,- 2,A4 1,D5 1,E5 1.5,G5 1.5,E5 1,C#5 2', 28, 0, .72, scoop=.35, vibrato=.35, late=.012); return t



def dread():
    """the war, and the thing that did it. all: an orchestra that's already lost. beast: what it does when it's standing in front of you"""
    parts = {'low': P('all', 'm50:49', -23.5, 0.15, 0.3, 0, chain(hpf(35), peak(700, 3))), 'cello': P('all', 'm40:49', -23.5, -0.2, 0.35, 0, chain(hpf(60), peak(1200, 3))), 'viola': P('all', 'm30:49', -26.5, 0.25, 0.35), 'shiver': P('all', 'm20:44', -30.5, -0.3, 0.5, 0, chain(hpf(300))), 'crawl': P('all', 'm30:44', -29.5, 0.35, 0.45, 0, chain(hpf(200), peak(2000, 3))), 'choir': P('all', 'm0:52', -23, 0, 0.55, 0, chain(hpf(120), peak(1800, 3))), 'oo': P('all', 'm0:53', -27.5, 0, 0.6), 'horn': P('all', 'm0:60', -24.5, -0.3, 0.5, 0, chain(hpf(90), dirt(5))), 'bones': P('all', 'm0:57', -23.5, 0.25, 0.35, 0, chain(hpf(60), dirt(9), peak(1500, 3))), 'tuba': P('all', 'm0:58', -26, 0, 0.3), 'taiko': P('all', 'm0:116', -22, 0, 0.3, 0, chain(comp(-18, 3, 15, 120), low(70, -4), peak(700, 5, 0.6), dirt(8))), 'timp': P('all', 'm0:47', -25.5, 0.2, 0.35), 'march': P('all', 'm128:48', -28.5, 0.3, 0.3, 0, chain(hpf(200))), 'bell': P('all', 'm0:14', -28, 0.45, 0.7, 0.2),
        'saw': P('beast', 'm30:48', -23, 0.3, 0.2, 0, chain(hpf(150), peak(1800, 3), dirt(6)), bite=True), 'saw2': P('beast', 'm40:48', -23, -0.3, 0.2, 0, chain(hpf(80), peak(1500, 3), dirt(6)), bite=True), 'kick': P('beast', 'm128:16', -21.5, 0, 0.08, 0, chain(comp(-18, 4, 15, 80), peak(60, 3), peak(3500, 4)), 0.002, 0.2), 'snare': P('beast', 'm128:16', -21.5, 0, 0.25, 0, chain(comp(-20, 5, 9, 120), peak(200, 3), peak(4500, 3)), 0.003, 0.5), 'cymbal': P('beast', 'm128:16', -29, 0, 0.2, 0, chain(hpf(300))), 'gtrL': P('beast', 'f0:30', -26, -0.85, 0.08, 0, amp(24), 0.005, 0), 'gtrR': P('beast', 'm0:30', -26, 0.85, 0.08, 0, amp(22, 3), 0.007, 0), 'brass': P('beast', 'm0:61', -23, 0, 0.3, 0.06, chain(comp(-20, 3), peak(2500, 3), dirt(8))), 'high': P('beast', 'm20:48', -25.5, -0.2, 0.35, 0, chain(hpf(250), peak(3000, 2)))}
    t = Band(76, 16, parts, ir=room(3.0, 4600), seed=3); C = {'Dm': ('D2', 3), 'Eb': ('Eb2', 4), 'Bb': ('Bb1', 4), 'Gm': ('G1', 3), 'A': ('A1', 4), 'Ab': ('Ab1', 4)}; song = 'Dm Dm Eb Dm Bb Gm A A Dm Dm Eb Ab Bb Gm A A'.split(); t.chords = [{(note(C[c][0]) + q) % 12 for q in (0, C[c][1], 7)} for c in song]
    for n, c in enumerate(song):
        r, third = C[c]; r = note(r); up = r + 12 if r < 35 else r; end = n % 4 == 3; third = 4 if c == 'A' else third
        t.play('low', [r + (12 if r < 31 else 0), up + 12] if n % 2 else r + (12 if r < 31 else 0), n, 0, 15.8, .8); t.play('cello', [up, up + 7], n, 0, 15.8, .8); t.play('viola', [up + 12 + third, up + 19], n, 0, 15.8, .7)
        for k in ('low', 'cello', 'viola'): t.swell(k, n, 0, 8, .55, 1); t.swell(k, n, 8, 7.8, 1, .55 if not end else .95)
        t.play('shiver', [note('D6'), note('Eb6')] if c in ('Eb', 'Ab') else [note('A5'), note('D6')] if c != 'A' else [note('A5'), note('Bb5')], n, 0, 15.8, .4)
        if end or n == 14:   # something coming up the wall
            for k in range(8): t.play('crawl', [note('D4') + k * (2 if n > 10 else 1), note('Eb4') + k * (2 if n > 10 else 1)], n, k * 2, 2.1, .4 + k * .07)
            t.swell('crawl', n, 0, 15.8, .15, 1, power=1.6)
        for st, v in ((0, 1), (3, .5), (6, .7), (10, .9), (11, .45)) if not end else ((0, 1), (4, .7), (8, .8), (10, .7), (12, .9), (13, .7), (14, .95), (15, .85)): t.play('taiko', 45 if st in (0, 10, 12) else 53, n, st, 4, v)
        t.play('timp', up, n, 0, 6, .8)
        if end:
            for k in range(16): t.play('timp', up, n, 8 + k * .5, .6, .3 + k * .04)
        for st in range(16):
            if st % 4 != 1: t.play('march', 38, n, st, 1, (.62, 0, .3, .42)[st % 4] * (.8 + .4 * (n % 4) / 3))
        if n % 2 == 0 or end: t.play('bones', [r + 12, up + 19 if r > 34 else up + 7, up + 12], n, 0, 5 if n % 2 == 0 else 3, .95); t.play('tuba', r if r > 30 else r + 12, n, 0, 5, .9)
        if n % 8 == 7: t.play('bones', [r + 12, r + 19, r + 24 + third], n, 8, 7, 1)
        if n % 4 == 0 or n == 7: t.play('bell', 'D4' if c != 'A' else 'A4', n, 0 if n % 4 == 0 else 8, 14, .7)
        # ---- beast ----
        lo = up + 12
        for k in range(16): q = (0, 0, 12, 0, 1 if c == 'Dm' else 7, 0, 12, 7)[k % 8] if not end else (0, 1, 3, 0, 1, 3, 6, 0)[k % 8] if c == 'Dm' else (0, 0, 12, 0, third, 0, 7, 0)[k % 8]; v = (.95, .5, .75, .5)[k % 4]; t.play('saw', lo + 12 + q, n, k, .8, v); t.play('saw2', lo + q, n, k, .85, v)
        for st, v in ((0, 1), (1, .7), (6, .85), (7, .7), (10, .95)) if n % 2 == 0 else ((0, 1), (3, .75), (6, .85), (10, .95), (11, .75), (14, .9)): t.play('kick', 36, n, st, 1, v)
        t.play('snare', 38, n, 8, 1, 1); t.play('snare', 38, n, 15 if n % 2 else 13, 1, .4)
        if end:
            for k, d in enumerate((38, 38, 48, 47, 45, 43, 41, 41)): t.play('snare', d, n, 12 + k * .5, 1, .6 + k * .05)
        for st in range(0, 16, 4): t.play('cymbal', 57 if n % 2 == 0 and st == 0 else 51, n, st, 6, .95 if st == 0 else .6)
        for g in ('gtrL', 'gtrR'):
            for st, ln, v in ((0, 5, 1), (6, 1.6, .85), (8, .8, .7), (10, 5.5, .95)) if n % 2 == 0 else ((0, 2.6, 1), (3, 2.6, .9), (6, 1.6, .85), (10, 1, .9), (11, 1, .8), (12, 3.8, .95)): t.play(g, [up, up + 7] if c != 'Dm' or st != 6 else [up + 1, up + 8], n, st, ln, v)
        for st, ln, v in {0: ((6, 1, .9), (7, 1, .8), (10, 5, 1)), 2: ((0, 3, 1), (6, 1, .9), (10, 5, 1)), 3: ((8, 1, .9), (10, 1, .9), (12, 3, 1))}.get(n % 4, ()): t.play('brass', [lo + 12, lo + 19, lo + 24 + third - 12], n, st, ln, v)
    A = 'A3 2,D4 6, Eb4 3,D4 1, D4 2,A3 2, D4 2,F4 2, G4 2,D4 2, E4 2,C#4 2, A3 4, A3 2,D4 2, F4 2,A4 2, Bb4 3,G4 1, Ab4 2,Eb4 2, F4 2,D4 2, G4 2,Bb4 2, A4 2,G4 2, E4 2,C#4 2'
    t.sing('choir', A, 0, 0, .85, legato=1.0); t.sing('choir', A, 0, 0, .7, 12, legato=1.0); t.sing('horn', A, 0, 0, .85, legato=1.0); t.sing('oo', A.replace('A3', '-', 1), 0, 0, .6, 12, legato=1.0); t.sing('high', ','.join(A.split(',')[13:]), 8, 0, .95, 12)
    t.sing('high', 'D6 .5,Eb6 .5,D6 3,- 4,D6 .5,Eb6 .5,F6 1,Eb6 1,D6 1', 0, 0, .8); t.sing('high', 'F6 1,Eb6 .5,D6 2.5,Bb5 1,D6 1,G6 2,E6 1.5,C#6 .5,E6 2, A5 4', 4, 0, .85)
    return t


def grub():
    """a music box in a bubble, and as much orchestra as would fit in there with her. Hers is the same tune, a bit brighter: C up to F"""
    parts = {'box': P('all', 'm0:10', -22, -0.1, 0.4, 0.2, chain(hpf(300))), 'cel': P('all', 'm0:8', -27, 0.25, 0.4, 0.15, chain(hpf(250))), 'piano': P('all', 'm0:0', -24, 0, 0.3, 0, chain(lpf(5500), comp(-22, 2.5), peak(1200, 2))), 'harp': P('all', 'm0:46', -27, 0.4, 0.4), 'pizz': P('all', 'm40:45', -28, -0.3, 0.3, 0, chain(peak(1500, 4, 0.7))), 'pad': P('all', 'm25:49', -30, -0.2, 0.5, 0, chain(hpf(180), lpf(6000))), 'pad2': P('all', 'm30:49', -30, 0.25, 0.5, 0, chain(hpf(120), lpf(6000))), 'oo': P('all', 'm0:53', -29.5, 0, 0.6, 0, chain(hpf(200))), 'clar': P('all', 'm0:71', -26.5, 0.15, 0.4, 0.1), 'flute': P('all', 'm0:73', -26.5, -0.2, 0.45, 0.12)}
    t = Band(84, 24, parts, beats=3, ir=room(2.6, 6500), seed=11)
    song = 'F2 A3 C4 F4|E2 A3 C4 E4|D2 A3 D4 F4|Bb1 F3 Bb3 D4|A1 F3 A3 C4|G1 F3 Bb3 D4|C2 F3 G3 Bb3|C2 E3 G3 Bb3|F2 A3 C4 F4|C#2 E3 G3 A3|D2 F3 A3 D4|Bb1 Db4 F4 G3|C2 F3 A3 C4|C2 E3 G3 Bb3|F2 A3 C4 F4|F2 A3 C4 E4|D2 F3 A3 D4|C2 F3 A3 D4|Bb1 F3 A3 D4|Bb1 F3 A3 C4|G1 F3 Bb3 D4|E2 G3 Bb3 D4|C2 F3 G3 C4|C2 E3 G3 Bb3'.split('|'); t.chords = [{note(q) % 12 for q in c.split()} for c in song]
    for n, c in enumerate(song):
        lo, *up = [note(q) for q in c.split()]; lo += 12 if lo < 36 else 0; t.play('piano', lo, n, 0, 11, .5); t.play('pizz', lo, n, 0, 3, .6)
        for k, q in enumerate((up[0], up[1], up[2], up[1], up[0]) if n % 2 else (up[1], up[2], up[0], up[2])): t.play('piano', q, n, 2 + k * 2, 5, .36 + (.05 if k == 1 else 0))
        if n >= 8:
            t.play('oo', up, n, 0, 11.8, .5)
            for st in (4, 8): t.play('pizz', up[1:], n, st, 2, .42)
        t.play('pad', up[1:], n, 0, 11.8, .5); t.play('pad2', up[:2], n, 0, 11.8, .5); t.swell('pad', n, 0, 11.8, .7, .9)
        if n in (7, 15, 23):
            for k, q in enumerate(sorted(x + o for x in up for o in (0, 12, 24))): t.play('harp', q, n, 4 + k * .8, 8, .4 + k * .03)
        elif n % 4 == 2: t.play('harp', [up[0] + 12, up[1] + 12, up[2] + 12], n, 6, 8, .45, strum=.05)
    A = 'C5 1,F5 2, E5 1,C5 2, A4 1,D5 2, C5 1,Bb4 2, A4 1,C5 1,F5 1, G5 2,F5 1, F5 2,D5 1, C5 3'; B = 'C5 1,F5 2, G5 1,E5 2, F5 1,A5 2, G5 1,F5 1,Db5 1, C5 1,F5 1,A5 1, G5 2,E5 1, F5 3, - 3'; C_ = 'A4 1,D5 2, C5 1,A4 2, - 3, A4 1,F5 1,D5 1, Bb4 1,D5 2, E5 3, G5 2,F5 1, C5 3'
    t.sing('box', A + ', ' + B + ', ' + C_, 0, 0, .8, 12, legato=2); t.sing('box', A + ', ' + B + ', ' + C_, 0, 0, .45, 0, legato=2)
    t.sing('cel', 'F5 1.5,E5 1.5, C5 3, A5 1.5,G5 1.5, F5 3, C5 1.5,F5 1.5, D5 3, E5 1.5,D5 1.5, E5 3', 8, 0, .55, legato=1.5); t.sing('clar', B, 8, 0, .62, -12 * 0, vibrato=.15); t.sing('flute', C_, 16, 0, .6, 12, vibrato=.3); t.sing('clar', '- 3, - 3, D4 1,F4 1,A4 1, G4 3, F4 1.5,D4 1.5, G4 1,Bb4 2, A4 1.5,G4 1.5, E4 3', 16, 0, .5)
    x = np.zeros((t.n, 2))   # the bubble itself
    for n in range(1, 24, 3):
        for k in range(1 + n % 2): f = 500 + 300 * t.rng.random(); m = N(.16); y = np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * 2.1, m)) / SR) * np.sin(np.pi * np.arange(m) / m); at = N(t.when(n, int(t.rng.integers(0, 10)))) + k * N(.21); x[at:at + m] += pan(y, t.rng.uniform(-.7, .7))
    t.raw.append(('all', x, -40, 0.6)); return t


def win():
    """three chords, and they've earned them"""
    parts = {'brass': P('all', 'm0:61', -19, 0.1, 0.22, 0.08, chain(comp(-20, 3), peak(2500, 3), dirt(6))), 'tpt': P('all', 'm0:56', -20.5, -0.15, 0.25, 0.14, chain(hpf(220), peak(2800, 2))), 'bones': P('all', 'm0:57', -24, 0.3, 0.2, 0, chain(dirt(5))), 'bass': P('all', 'f0:33', -21, 0, 0, 0, both(chain(hpf(38), comp(-22, 5, 6, 90)), chain(hpf(300), dirt(20), lpf(3400)), 0.4), wide=0), 'kit': P('all', 'm128:16', -20, 0, 0.12, 0, chain(comp(-20, 4, 12, 90), high(5000, 2))), 'gtr': P('all', 'f0:29', -26, -0.6, 0.1, 0, amp(20)), 'organ': P('all', 'm0:18', -28, 0.5, 0.15, 0, chain(hpf(200), dirt(6), chor(5.6, 0.12, 0.5))), 'vln': P('all', 'm20:48', -23, -0.2, 0.3, 0, chain(hpf(200), peak(3000, 2))), 'glock': P('all', 'm0:9', -32, 0.4, 0.3, 0.2)}
    t = Band(118, 2, parts, loop=False, tail=1.6, ir=room(1.8, 6000)); up = [note(q) for q in 'A5 D6 F#6 A6'.split()]
    for st, ln, c, r in ((.4, 1.5, 'F4 Bb4 D5 F5', 'Bb1'), (3.4, 1.5, 'G4 C5 E5 G5', 'C2'), (6.4, 15, 'A4 D5 F#5 A5', 'D2')):
        v = [note(q) for q in c.split()]; R = note(r); t.play('brass', v, 0, st, ln, 1); t.play('bones', [R + 12, R + 19, R + 24], 0, st, ln, .95); t.play('bass', R + (12 if R < 28 else 0), 0, st, min(ln, 12), 1); t.play('gtr', [R, R + 7, R + 12] if R > 39 else [R + 12, R + 19], 0, st, ln, .95); t.play('organ', v, 0, st, ln, .8); t.play('kit', 36, 0, st, 1, 1); t.play('kit', 49 if ln < 9 else 57, 0, st, 12, .8 if ln < 9 else 1)
        if ln < 9: t.play('kit', 38, 0, st, 1, .95)
    for st, d, v in ((1.4, 38, .5), (2.4, 38, .7), (4.4, 48, .8), (5.4, 45, .9), (8.4, 36, .8), (10.4, 38, 1), (12.4, 36, .9), (14.4, 38, .98), (16.4, 36, .9), (17.4, 36, .7), (18.4, 38, 1), (20.4, 48, .85), (21.4, 47, .85), (22.4, 45, .95), (23.4, 41, 1), (24.4, 36, 1), (24.4, 57, 1)): t.play('kit', d, 0, st, 1, v)
    t.play('brass', [note(q) for q in 'A4 D5 F#5 A5'.split()], 0, 24.4, 2.4, 1); t.play('bass', 'D2', 0, 24.4, 3, 1); t.play('gtr', ['D2', 'A2', 'D3'], 0, 24.4, 4, 1)
    t.sing('tpt', 'A4 .5,D5 1.5,F#5 .5,A5 2,D6 1.6', 0, 7.4, .95, scoop=.3, vibrato=.4); t.sing('vln', 'A4 .5,D5 1.5,F#5 .5,A5 2,D6 1.6', 0, 7.4, .9, 0)
    for k, q in enumerate(up): t.play('glock', q, 0, 24.4 + k * .5, 6, .6)
    return t


def lose():
    """a piano in an empty room"""
    parts = {'piano': P('all', 'm0:0', -20, 0, 0.45, 0, chain(lpf(6500), comp(-22, 2.5), peak(1200, 2))), 'cello': P('all', 'm0:42', -22.5, -0.2, 0.45, 0, chain(peak(900, 2))), 'low': P('all', 'm40:49', -25, 0.15, 0.5), 'basses': P('all', 'm50:49', -27, 0.2, 0.5), 'high': P('all', 'm25:49', -28, -0.2, 0.6), 'oo': P('all', 'm0:53', -28, 0, 0.7), 'drum': P('all', 'm0:116', -26, 0, 0.5), 'bell': P('all', 'm0:14', -32, 0.4, 0.8)}
    t = Band(66, 2, parts, loop=False, tail=2.2, ir=room(3.2, 4000)); tune = 'D5 1,C5 1,A4 1,F4 1,E4 1.5,D4 3.2'
    t.sing('piano', tune, 0, .4, .62, legato=1.4); t.sing('piano', tune, 0, .4, .46, -12, legato=1.4); t.sing('cello', '- 1,A3 1,F3 1,D3 1,C#3 1.5,D3 3.2', 0, .4, .7, vibrato=.35)
    for st, ln, c in ((.4, 7.8, 'D2 A2 F3 A3'), (8.4, 7.8, 'Bb1 F2 D3 F3'), (16.4, 5.8, 'A1 E2 C#3 G3'), (22.4, 13, 'D2 A2 D3 F3')):
        a, b, c1, d = [note(q) for q in c.split()]; t.play('basses', a if a > 34 else a + 12, 0, st, ln, .7); t.play('low', [b, c1], 0, st, ln, .7); t.play('high', [c1 + 12, d + 12], 0, st, ln, .6); t.play('oo', [c1 + 12, d + 12, b + 24], 0, st, ln, .55); t.play('drum', 40, 0, st, 6, .7)
    t.play('bell', 'D4', 0, 22.4, 14, .6); return t


# how each is finished off: less rumble than nobody's phone can play, more of what it can
POLISH = {'title': (2, 5000), 'fight': (2, 4500), 'dread': (3, 3000), 'grub': (1.5, 4000), 'win': (1, 5000), 'lose': (2, 2500)}
def polish(name, x): db, f = POLISH[name]; return bell(shelf(shelf(x, f, db), 60, -3, False), 380, -1.0, .8)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or ['title', 'fight', 'dread', 'grub', 'win', 'lose']:
        t0 = time.time(); t = globals()[name](); layers = {k: polish(name, x) for k, x in t.mix().items()}; L = loud(sum(layers.values())); g = 10 ** ((-16 - L) / 20)
        for k, x in layers.items(): x = limit(x * g, .97); x = x if t.loop else x * fade(len(x), 0, .25)[:, None]; wavfile.write(f'{OUT}/{name}-{k}.wav', SR, (x * 32767).astype(np.int16)); print(f'{name}-{k}: {len(x) / SR:.1f}s  {loud(x):.1f} LUFS  peak {np.abs(x).max():.2f}')
        if os.environ.get('STEMS'):
            for k, x in t.stems.items(): wavfile.write(f'{OUT}/stem-{name}-{k}.wav', SR, (limit(x * g * 2, .97) * 32767).astype(np.int16))
        print(f'  {name} altogether {L:.1f} LUFS before, {time.time() - t0:.0f}s to make')
