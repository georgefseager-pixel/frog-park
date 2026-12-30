"""radio.py: a spoken line as it'd come over a walkie-talkie. Free: it only changes a recording we've already got.
  python radio.py <out name>=<light|heavy> ... <line.wav ...>      (WORK=<folder of rendered effects and music>, OUT=<folder>)
Makes one mp3 for each: the lines alone, then the same lines in the middle of a fight, after a critical hit."""
import sys, os, subprocess, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.io import wavfile; from scipy.signal import resample_poly, butter, sosfiltfilt, sosfilt; from scipy.ndimage import uniform_filter1d as avg
from kit import SR, N, limit
SET = {'light': dict(lo=330, hi=3400, drive=2.2, bits=0, hiss=-34, flutter=0, tail=.11), 'heavy': dict(lo=430, hi=3000, drive=4.2, bits=8, hiss=-30, flutter=.1, tail=.17)}
band = lambda x, lo, hi, n=4: sosfilt(butter(n, [lo, hi], 'band', fs=SR, output='sos'), x)
loud = lambda x: 10 * np.log10(avg(x ** 2, N(.2)).max() + 1e-12)
def even(x, to=-18):   # a radio squashes everything to about the same loudness
    e = np.sqrt(avg(x ** 2, N(.03)).clip(0)) + 1e-5; g = np.minimum(10 ** (to / 20) / e, 6) ** .7; return x * avg(g, N(.02))
def chain_(y, k, rng):   # what the radio does to a voice
    n = len(y)
    y = band(y, k['lo'] * .8, k['hi'] * 1.2, 2); y = even(y); y = np.tanh(y * 10 ** (k['drive'] * 3 / 20) * 2.2) / 1.6
    if k['bits']: q = 2 ** (k['bits'] - 1); m = np.sign(y) * np.log1p(255 * np.abs(y).clip(0, 1)) / np.log(256); m = np.round(m * q) / q; y = np.sign(m) * (256 ** np.abs(m) - 1) / 255; y = resample_poly(resample_poly(y, 80, 441), 441, 80)[:n]
    if k['flutter']: w = np.interp(np.arange(n), np.arange(0, n + N(.045), N(.045)), rng.random(len(np.arange(0, n + N(.045), N(.045))))); y *= 1 - k['flutter'] * w
    y = band(y, k['lo'], k['hi']); mid = band(y, 1300, 2300, 1); y = y + .55 * mid; y /= 10 ** (loud(y) / 20); return y
def radio(x, kind, seed=1):
    k, rng = SET[kind], np.random.default_rng(seed); lead, n = N(.13), len(x) + N(.13) + N(k['tail']); y = np.zeros(n); y[lead:lead + len(x)] = x
    y = chain_(y, k, rng)
    hiss = band(rng.standard_normal(n), 500, 4200, 2); hiss /= np.sqrt((hiss ** 2).mean()); bed = np.zeros(n); bed[:] = 10 ** (k['hiss'] / 20); bed[:N(.03)] *= 5; a = lead + len(x); bed[a:] = 10 ** (-13 / 20) * np.linspace(1, .35, n - a)   # the button going down, the hiss, and the "ksht" when it's let go
    y = y + hiss * bed
    for at, v in ((0, .5), (n - N(.012), .35)): c = np.exp(-np.arange(N(.012)) / N(.002)) * np.sin(2 * np.pi * 1900 * np.arange(N(.012)) / SR); y[at:at + len(c)] += c[:n - at] * v
    y[:N(.002)] *= np.linspace(0, 1, N(.002)); y[-N(.004):] *= np.linspace(1, 0, N(.004)); return y * 10 ** (-14 / 20)
def load(f): r, x = wavfile.read(f); x = x.astype(float) / 32768; x = x if x.ndim == 1 else x.mean(1); return resample_poly(x, SR // 300, r // 300) if r != SR else x
if __name__ == '__main__':
    import imageio_ffmpeg; W, OUT = os.environ['WORK'], os.environ['OUT']; fx = lambda k: wavfile.read(f'{W}/fx/{k}.wav')[1].astype(float) / 32768; st = lambda x: x if x.ndim == 2 else np.stack([x, x], 1)
    F = [wavfile.read(f"{os.environ['MUSIC']}/fight-{k}.wav")[1].astype(float) / 32768 for k in ('stalk', 'hunt', 'fight')]; music = F[0] * 1.1 + F[1] * 1.1 + F[2]; jobs = [q.split('=') for q in sys.argv[1:] if '=' in q]; lines = [q for q in sys.argv[1:] if '=' not in q]
    def add(bus, x, at, v=1): i = N(at); x = st(x); n = min(len(x), len(bus) - i); bus[i:i + n] += x[:n] * v
    for name, kind in jobs:
        L = [radio(load(f), kind, i + 1) for i, f in enumerate(lines)]; alone = np.zeros((N(.3 + sum(len(x) / SR + .8 for x in L)), 2)); t = .2
        for x in L: add(alone, x, t); t += len(x) / SR + .8
        t, cues = 1.4, []
        for i, x in enumerate(L): cues.append((t, t + 1.35, x, i)); t += 1.35 + len(x) / SR + 1.5
        bus = music[N(15.2):N(15.2 + t)] * .5; dip = np.ones(len(bus))
        for at, say, x, i in cues: dip[N(say - .08):N(say) + len(x)] = .65
        bus = bus * avg(dip, N(.12))[:, None]; rest = bus.copy()
        for at, say, x, i in cues:
            for b in (bus, rest): add(b, fx(f'slash{i % 3}'), at, .8); add(b, fx(f'shotgun{i % 3}'), at + .7, .8); add(b, fx(f'antdie{i % 4}'), at + .8, .55)
            add(bus, x, say, .95)
        bus[-N(.8):] *= np.linspace(1, 0, N(.8))[:, None]
        for at, say, x, i in cues: a = band(rest[N(say):N(say) + len(x)].mean(1), 500, 3000); print(f'  {name} line {i + 1}: {loud(x) - .4 - loud(a):.0f}dB over the fight, where the words are')
        x = limit(np.concatenate([alone, np.zeros((N(.6), 2)), bus]) * 1.1, .95); subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '160k', '-metadata', f'title={name}', f'{OUT}/{name}.mp3'], input=(x * 32767).astype('<i2').tobytes(), check=True); print(f'{name}: alone {len(alone) / SR:.0f}s, with the fight {len(bus) / SR:.0f}s, loudest {np.abs(x).max():.2f}')
        for f, y in zip(lines, L): wavfile.write(f'{OUT}/radio/{kind}-{os.path.basename(f)[:-4].split("-")[-1]}.wav', SR, (y.clip(-1, 1) * 32767).astype('<i2'))
