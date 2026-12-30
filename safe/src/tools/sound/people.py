"""people.py: everybody's voices as they're heard in a fight, from the plain recordings in art/voices/crit and art/voices/die. Free: nothing here asks anybody for anything.
  python people.py      -> src/sounds/voices.mp3 (one after another, after a click, like effects.mp3) and src/data/voices.js (what's where)
crit: a critical hit, over the heavy radio. The words have to be the same as in data/chatter.js, crit, because that's what's on the screen. tests/voices.test.js checks.
die:  cut down on the spot. A real person's voice (see sounds/thanks.txt), cut off in the middle by the radio going. 'at' is when it's cut.
bled: the same for somebody who's been lying there bleeding. Quieter, and out of breath"""
import os, sys, glob, json, subprocess, numpy as np, imageio_ffmpeg; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import resample_poly
from kit import SR, N
from radio import radio, chain_, band, loud, SET
here = os.path.dirname(os.path.abspath(__file__)); ART = here + '/../../../art/voices'; FF = imageio_ffmpeg.get_ffmpeg_exe()
CRIT = {
 'rabbit': {'stay': 'Stay down!', 'isthat': 'Is that it?', 'next': 'Next!', 'see': 'Did you SEE that?', 'easy': 'Too easy!', 'pathetic': 'Pathetic!', 'more': 'Who else wants some?'},
 'frog': {'eyes': 'Right between the eyes.', 'try': 'One does try.', 'beautiful': 'Oh, beautiful shot!', 'thanks': "You're welcome!"},
 'wasp': {'there': 'There we are!', 'good': 'Oh, that was a good one!', 'sorry': 'Sorry, dear!', 'gotcha': 'Got you!'},
 'shark': {'me': 'Whoa, was that me?', 'sorry': 'Sorry, mate!', 'got': "Got 'im!", 'come': 'Come on, then!', 'down': 'Down you go!'},
 'alien': {'called': 'Called it.', 'crit': 'Critical hit. Obviously.', 'nailed': 'Nailed it.', 'easy': 'Easy.', 'skill': 'That was skill.', 'slow': 'Too slow!'},
 'ghost': {'boo': 'Boo!', 'mark': "Ooh, that's gonna leave a mark!", 'surprise': 'Surprise!', 'tada': 'Ta-da!', 'gone': "And it's gone!"},
 'lizard': {'sorry': 'Oh! Sorry.', 'lot': 'That was a lot.', 'leave': 'Leave them alone!', 'back': 'Stay back!', 'got': 'Got you.', 'done': "It's all right. It's done."},
 'doctor': {'textbook': "Oh, that's textbook!", 'worked': 'It worked! It actually worked!', 'fascinating': 'Fascinating!', 'knew': 'I knew it!', 'science': "That's science!"},
}
# (recording, when it's cut, semitones lower)
DIE = {
 'rabbit': [('sky-no', .36, 0), ('sky-ughh', .37, 0)], 'wasp': [('sky-ohgod', .73, 0), ('sky-hit', .68, 0)], 'alien': [('sky-isntgood', .77, 0), ('sky-ouch', .77, 0)], 'doctor': [('sky-sorry', .66, 0), ('sky-cry', .95, 0)],
 'frog': [('two-8', .56, 0), ('two-2', .3, 0)], 'ghost': [('one-3', .4, 0), ('one-10', .37, 0)], 'shark': [('three-9', .85, 2), ('three-7', .55, 2)], 'lizard': [('four-4', .62, 3), ('four-7', .47, 3)],
}
BLED = {'rabbit': ('sky-breath', .95, 0), 'wasp': ('cici-1', .32, 0), 'alien': ('cici-3', .3, 0), 'doctor': ('cici-2', .4, 0), 'frog': ('two-9', .6, 0), 'ghost': ('one-11', .6, 0), 'shark': ('three-10', .9, 1), 'lizard': ('four-9', .55, 2)}

def load(f): b = subprocess.run([FF, '-loglevel', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, '<i2').astype(float) / 32768
def trim(x, db=34): e = np.convolve(np.abs(x), np.ones(N(.01)) / N(.01), 'same'); on = np.where(e > e.max() * 10 ** (-db / 20))[0]; return x[max(0, on[0] - N(.02)):on[-1] + N(.04)]
def lower(x, semi): return resample_poly(x, *{1: (18, 17), 2: (55, 49), 3: (44, 37)}[semi]) if semi else x   # a bigger chest: slower as well as lower
def lost(x, cut, seed, soft=False):
    k, rng = SET['heavy'], np.random.default_rng(seed); lead, n = N(.13), 0; x = x[:N(cut)]; x = x / np.abs(x).max() * .7; q = N(.11); g = np.ones(q); step = N(.022)
    for i in range(0, q, step): g[i:i + step] = rng.choice([1, .9, .06]) if i else 1
    x = x.copy(); x[-q:] *= np.convolve(g, np.ones(N(.002)) / N(.002), 'same'); tail = N(.95 if not soft else .8); n = lead + len(x) + tail; y = np.zeros(n); y[lead:lead + len(x)] = x; y = chain_(y, k, rng); a = lead + len(x); y[a + N(.004):] = 0
    if soft: y *= .5
    hiss = band(rng.standard_normal(n), 420, 5200, 2); hiss /= np.sqrt((hiss ** 2).mean()); t = np.arange(tail) / SR; bed = np.full(n, 10 ** (k['hiss'] / 20)); bed[:N(.03)] *= 5
    top = 10 ** ((-3 if not soft else -9) / 20); bed[a:] = top * np.where(t < .15, 1, np.exp(-(t - .15) / .17)) + 10 ** (-33 / 20); bed[a:] *= 1 - .45 * np.interp(t, np.arange(0, 1.2, .021), rng.random(58)); y = y + hiss * bed
    for i in rng.integers(a, n - N(.1), 26): c = np.exp(-np.arange(N(.006)) / N(.0012)) * rng.choice([-1, 1]); y[i:i + len(c)] += c * .55 * np.exp(-(i - a) / SR / .3) * (0.5 if soft else 1)   # crackle
    end = n - N(.012); c = np.exp(-np.arange(N(.012)) / N(.002)) * np.sin(2 * np.pi * 1500 * np.arange(N(.012)) / SR); y[end:end + len(c)] += c[:n - end] * .22; y[:N(.002)] *= np.linspace(0, 1, N(.002)); y[-N(.004):] *= np.linspace(1, 0, N(.004)); return y * 10 ** (-14 / 20), a / SR
if __name__ == '__main__':
    line = [np.zeros(N(.1)), np.full(24, .95), np.zeros(N(.3))]; at = sum(map(len, line)); out = {'crit': {}, 'die': {}, 'bled': {}}; W = os.environ.get('WORK'); seed = 0
    def put(y, extra=()): global at; line.extend([y, np.zeros(N(.08))]); r = [round(at / SR, 4), round(len(y) / SR, 3), *extra]; at += len(y) + N(.08); return r
    def keep(n, y):
        if W: from scipy.io import wavfile; os.makedirs(W + '/people', exist_ok=True); wavfile.write(f'{W}/people/{n}.wav', SR, (y.clip(-1, 1) * 32767).astype('<i2'))
    for who, L in CRIT.items():
        out['crit'][who] = {}
        for k, words in L.items(): seed += 1; x = trim(load(f'{ART}/crit/{who}-{k}.mp3')); y = radio(x / np.abs(x).max() * .7, 'heavy', seed); keep(f'{who}-crit-{k}', y); out['crit'][who][words] = put(y)
    for who, L in DIE.items():
        out['die'][who] = []
        for i, (f, cut, semi) in enumerate(L): seed += 1; y, a = lost(lower(trim(load(f'{ART}/die/{f}.mp3')), semi), cut, seed); keep(f'{who}-die-{i}', y); out['die'][who].append(put(y, (round(a, 3),)))
    for who, (f, cut, semi) in BLED.items(): seed += 1; y, a = lost(lower(trim(load(f'{ART}/die/{f}.mp3'), 18 if who == 'lizard' else 34), semi), cut, seed, True); keep(f'{who}-bled', y); out['bled'][who] = [put(y, (round(a, 3),))]
    x = np.concatenate(line); subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', '64k', '-compression_level', '0', here + '/../../sounds/voices.mp3'], input=(x.clip(-1, 1) * 32767).astype('<i2').tobytes(), check=True)
    js = lambda d: '{\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in d.items()) + '}'
    open(here + '/../../data/voices.js', 'w').write("// Written by tools/sound/people.py: who says what, all in sounds/voices.mp3 after a click. [where it starts, how long], and for DIE and BLED when it's cut off.\n" + ''.join(f'export const {k.upper()} = {js(v)};\n' for k, v in out.items())); print(f'{at / SR:.0f}s, {os.path.getsize(here + "/../../sounds/voices.mp3") // 1024}kB, {sum(map(len, CRIT.values()))} critical lines, 16 deaths, 8 bled out')
