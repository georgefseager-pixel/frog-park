"""The players. Everything in the music is played by real instruments, recorded one note at a time by the people who made two free collections:
MuseScore General and Fluid (R3), both under the MIT licence (src/sounds/thanks.txt, which goes out with the game, says who they are). Nothing bought.
  apt-get download musescore-general-soundfont fluid-soundfont-gm, dpkg-deb -x each into $BAND, apt-get install fluidsynth, pip install mido pedalboard
A Band is a tune: who's in it, and every note they play. mix() has fluidsynth play each part by itself, puts it through its own effects, sets it to its level, and adds up the layers."""
import os, glob, subprocess, tempfile, warnings, numpy as np, mido, pyloudnorm
from concurrent.futures import ThreadPoolExecutor
from scipy.io import wavfile
from pedalboard import Pedalboard, Compressor, Distortion, Chorus, HighpassFilter, LowpassFilter, PeakFilter, LowShelfFilter, HighShelfFilter, Gain, Phaser
from kit import SR, N, note, lp, bell, loopwet, wet, room, pan as _pan
warnings.filterwarnings('ignore', category=wavfile.WavFileWarning)
HOME = os.environ.get('BAND', '')
find = lambda f: next(iter(glob.glob(f'{HOME}/**/{f}', recursive=True)), '') if HOME else ''   # with nowhere to look it would go through the whole disk
FONT = {'m': find('MuseScore_General_Full.sf3'), 'f': find('FluidR3_GM.sf2')}
loud = pyloudnorm.Meter(SR).integrated_loudness
TICK = 4800   # ticks in a second
# how long each of them takes to speak once told to, in seconds: they're told that much sooner, or everybody drags behind the drums
EARLY = {'m30:48': .105, 'm40:48': .09, 'm20:48': .045, 'm25:48': .035, 'm0:61': .018, 'f0:61': .018, 'm0:57': .04, 'm0:60': .035, 'm0:52': .08, 'f0:33': .028, 'm0:49': .09, 'm20:49': .1, 'm40:49': .09, 'm0:42': .06, 'm0:32': .012, 'm0:45': .02, 'm40:45': .02, 'm50:45': .02, 'f0:29': .02, 'm20:44': .1, 'm0:65': .018, 'm50:49': .12, 'm50:48': .1, 'm40:44': .06, 'm30:44': .06, 'm0:53': .09, 'm0:58': .03, 'm0:43': .06, 'm0:71': .03, 'm0:73': .03, 'm30:49': .09, 'm25:49': .09, 'm0:66': .015, 'f0:66': .015}


class P:
    """one player. who: 'm20:48' is MuseScore General, bank 20, preset 48. drums are bank 128. lufs: how loud. air: how much of the room. pan: -1 left. bite: short notes start and stop dead, for strings that would only smear"""
    def __init__(s, layer, who, lufs, pan=0.0, air=0.1, echo=0.0, fx=None, loose=0.005, wide=1.0, bite=False): s.bite = bite; s.early = EARLY.get(who, 0); s.layer, s.lufs, s.pan, s.air, s.echo, s.fx, s.loose, s.wide = layer, lufs, pan, air, echo, fx, loose, wide; s.font = who[0]; s.bank, s.prog = map(int, who[1:].split(':'))


class Band:
    def __init__(s, bpm, bars, parts, swing=0.0, ir=None, loop=True, tail=0.0, seed=5, beats=4):
        s.b = 60 / bpm; s.bars = bars; s.beats = beats; s.raw = []; s.swing = swing; s.loop = loop; s.parts = parts; s.secs = bars * beats * s.b + tail; s.n = N(s.secs); s.ir = ir if ir is not None else room(1.8); s.notes = {k: [] for k in parts}; s.ctl = {k: [] for k in parts}; s.rng = np.random.default_rng(seed)
    def when(s, bar, step=0):
        w = int(np.floor(step)); return (bar * s.beats * 4 + step) * s.b / 4 + (s.swing * s.b / 4 if w % 2 and step == w else 0)
    def play(s, part, what, bar, step=0, ln=2, v=0.7, late=0.0, strum=0.0):
        """what: a note, or several. ln in sixteenths. v: 0 to 1, which changes how it sounds as well as how loud it is"""
        P_ = s.parts[part]; what = what if isinstance(what, (list, tuple)) else [what]; at = s.when(bar, step) + late + s.rng.normal(0, P_.loose)
        for k, q in enumerate(what): q = note(q) if isinstance(q, str) else int(q); t = max(0, at + k * strum + s.rng.normal(0, P_.loose * 0.3)); s.notes[part].append((t, max(0.03, ln * s.b / 4 - k * strum), q, int(np.clip(127 * v * (1 + s.rng.normal(0, 0.04)), 1, 127))))
    def swell(s, part, bar, step, ln, a, b, cc=11, power=1.0):
        t0 = s.when(bar, step); d = ln * s.b / 4
        for k in range(25): s.ctl[part].append((t0 + d * k / 24, cc, int(np.clip(127 * (a + (b - a) * (k / 24) ** power), 0, 127))))
    def bend(s, part, t, points):
        for dt, semis in points: s.ctl[part].append((max(0, t + dt), 'bend', int(np.clip(semis / 2 * 8191, -8192, 8191))))
    def sing(s, part, tune, bar, step=0, v=0.7, up=0, legato=0.97, scoop=0.0, vibrato=0.0, late=0.0):
        """a tune, 'A4 1.5,D5 2.5,- 1' in beats. Long notes are leant on, short ones on the way somewhere aren't. scoop: slides up into the long ones. vibrato: comes in once a long note's settled"""
        at = step
        for a, d in (q.split() for q in tune.split(',')):
            d = float(d)
            if a != '-':
                lean = 1.0 if d >= 1.5 else 0.93 if at % 4 == 0 else 0.84; s.play(part, note(a) + up, bar, at, d * 4 * legato, v * lean, late); t = s.when(bar, at) + late
                if scoop and d >= 1: s.bend(part, t, [(-0.012, -scoop), (0.03, -scoop * 0.6), (0.07, -scoop * 0.2), (0.11, 0)])
                if vibrato and d >= 1.5: s.ctl[part] += [(t + 0.02, 1, 0)] + [(t + 0.3 + q * 0.04, 1, int(127 * vibrato * q / 8)) for q in range(9)] + [(t + d * s.b - 0.03, 1, 0)]
            at += d * 4

    def _perform(s, k):
        P_ = s.parts[k]; ev = []; drums = P_.bank == 128; ch = 9 if drums else 0; passes = 2 if s.loop else 1
        for q in range(passes + s.loop):   # and the very start of a third time round, because whoever's told early has already begun by then
            o = q * s.secs - P_.early; soon = 0.4 if q == passes else 1e9
            for t, d, n, v in (e for e in s.notes[k] if e[0] < soon): ev += [(max(0, o + t), 1, mido.Message('note_on', channel=ch, note=n, velocity=v)), (o + t + d + P_.early * (0.6 if P_.bite else 0.35), 0, mido.Message('note_off', channel=ch, note=n))]
            for t, c, v in (e for e in s.ctl[k] if e[0] < soon): ev.append((max(0, o + t), 0.5, mido.Message('pitchwheel', channel=ch, pitch=v) if c == 'bend' else mido.Message('control_change', channel=ch, control=c, value=v)))
        ev.sort(key=lambda e: (round(e[0] * TICK), e[1])); m = mido.MidiFile(type=0, ticks_per_beat=TICK // 2); tr = mido.MidiTrack(); m.tracks.append(tr)
        if not drums: tr.append(mido.Message('control_change', channel=ch, control=0, value=P_.bank))
        tr.append(mido.Message('program_change', channel=ch, program=P_.prog)); now = 0
        for t, _, e in ev: i = round(t * TICK); tr.append(e.copy(time=max(0, i - now))); now = max(now, i)
        tr.append(mido.MetaMessage('end_of_track', time=TICK * 4))
        with tempfile.TemporaryDirectory() as d:
            m.save(d + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-o', 'synth.dynamic-sample-loading=1', '-o', 'synth.polyphony=256', '-T', 'wav', '-O', 'float', '-F', d + '/a.wav', FONT[P_.font], d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            x = wavfile.read(d + '/a.wav')[1].astype(np.float64)
        x = np.concatenate([x, np.zeros((max(0, s.n * passes - len(x)), 2))])[:s.n * passes]
        if P_.bite:
            g = np.full(len(x), 0.12)
            for q in range(passes + s.loop):
                for t, d, _, _ in s.notes[k]:
                    i = N(q * s.secs + t)
                    if i >= len(x): continue
                    a, h, z = N(.012), N(max(.05, d)), N(.07); e = np.concatenate([np.linspace(.12, 1, a), np.ones(h), np.linspace(1, .12, z)]); j = max(0, i - a // 2); e = e[:len(g) - j]; g[j:j + len(e)] = np.maximum(g[j:j + len(e)], e)
            x = x * g[:, None]
        if P_.wide != 1: mid, side = x.mean(1, keepdims=True), (x[:, :1] - x[:, 1:]) / 2; side = side * [1, -1] * P_.wide; x = mid + side
        if P_.fx: x = P_.fx(x)
        x = x[-s.n:] if s.loop else x   # the second time round, with the end of the first still ringing
        if P_.pan: x = _pan(x, P_.pan)
        if P_.echo:   # a dotted eighth, from side to side
            e, y = N(s.b * 0.75), x.copy()
            for q in range(1, 5): r = np.roll(x, e * q, 0) if s.loop else np.concatenate([np.zeros((min(e * q, s.n), 2)), x])[:s.n]; y += lp(r[:, ::-1] if q % 2 else r, 3800 / q ** 0.5, 1) * ([1.0, 0.45] if q % 2 else [0.45, 1.0]) * P_.echo ** q
            x = y
        if P_.air: x = loopwet(x, s.ir, P_.air) if s.loop else wet(x, s.ir, P_.air, tail=False)
        return x * 10 ** ((P_.lufs - loud(x)) / 20)

    def mix(s, solo=None):
        """layers, and every part on its own for looking at"""
        ks = [k for k in s.parts if s.notes[k] and (not solo or k in solo)]
        with ThreadPoolExecutor(4) as pool: s.stems = dict(zip(ks, pool.map(s._perform, ks)))
        out = {}
        for L, x, lufs, air in s.raw: x = loopwet(x, s.ir, air) if s.loop else wet(x, s.ir, air, tail=False); out[L] = out.get(L, 0) + x * 10 ** ((lufs - loud(x)) / 20)
        for k in ks: L = s.parts[k].layer; out[L] = out.get(L, 0) + s.stems[k]
        return out


# ---- effects, one after another. Everything takes and gives back (samples, 2) ----
def board(*fx): B = lambda: Pedalboard(list(f() for f in fx)); return lambda x: B()(x.T.astype(np.float32), SR).T.astype(np.float64)
hpf = lambda f: lambda: HighpassFilter(f)
lpf = lambda f: lambda: LowpassFilter(f)
peak = lambda f, db, q=1.0: lambda: PeakFilter(f, db, q)
low = lambda f, db: lambda: LowShelfFilter(f, db)
high = lambda f, db: lambda: HighShelfFilter(f, db)
comp = lambda thr, ratio, a=8, r=120: lambda: Compressor(thr, ratio, a, r)
gain = lambda db: lambda: Gain(db)
dirt = lambda db: lambda: Distortion(db)
chor = lambda rate=0.8, depth=0.2, mix=0.35: lambda: Chorus(rate, depth, 7, 0.0, mix)
def level(x, to=-18):
    """so a compressor further on knows what it's getting"""
    return x * 10 ** ((to - loud(x)) / 20)
def chain(*fx): f = board(*fx); return lambda x: f(level(x))
def both(a, b, mix):
    """a clean one and a dirty one of the same thing, side by side"""
    return lambda x: a(x) + level(b(x), loud(a(x))) * mix
def amp(drive, mids=2.0):
    """a guitar through an amp and a speaker"""
    f = board(hpf(120), peak(900, mids, 0.8), dirt(drive), hpf(95), peak(2700, 6, 0.8), lpf(6000), lpf(7000), peak(300, -4, 0.8)); return lambda x: f(level(x, -20))
