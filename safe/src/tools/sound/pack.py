"""Everything in work/ squeezed into src/sounds/*.mp3, and src/data/sounds.js to say what's where.   python pack.py [music]   (music: only that, leaving the effects as they are)
A loop is saved with a bit of its own end in front of it and a bit of its start after it, so it doesn't matter how much an MP3 slips.
The effects are all in one file, one after another. It starts with a click, so the page can find exactly where it begins."""
import os, sys, json, glob, subprocess, numpy as np, imageio_ffmpeg
from scipy.io import wavfile
from kit import SR, N, hp
here = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('WORK', here + '/work'); OUT = here + '/../../sounds'; os.makedirs(OUT, exist_ok=True); FF = imageio_ffmpeg.get_ffmpeg_exe()
BARS = {'title': 32, 'fight': 32, 'dread': 16, 'grub': 24}; LEAD = 0.3


def mp3(name, x, rate): subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', str(1 if x.ndim == 1 else 2), '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', f'{rate}k', '-compression_level', '0', f'{OUT}/{name}.mp3'], input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(), check=True)
def read(f): x = wavfile.read(f)[1].astype(float) / 32768; return x
def ring(x): return np.concatenate([x[-N(LEAD):], x, x[:N(LEAD * 2)]])


music = {}
for f in sorted(q for q in glob.glob(W + '/*.wav') if not os.path.basename(q).startswith('stem-')):
    name, layer = os.path.basename(f)[:-4].split('-'); x = read(f); m = music.setdefault(name, {'secs': round(len(x) / SR, 6), 'layers': []}); m['layers'].append(layer)
    if name in BARS: m['bars'] = BARS[name]; x = ring(x)
    mp3(f'{name}-{layer}', x, 112 if layer in ('beat', 'fight', 'beast') else 96)
JS = here + '/../../data/sounds.js'
if 'music' in sys.argv[1:]: was = open(JS).read(); was = was[was.index('export const ALONE'):]
else:
    lv = json.load(open(W + '/fx/levels.json')); fx = {}; line = [np.zeros(N(.1)), np.full(24, .95), np.zeros(N(.3))]; at = sum(map(len, line)); alone = {}
    for k, (gain, secs) in lv.items():
        x = read(f'{W}/fx/{k}.wav'); g = round(10 ** (min(gain, 3) / 20), 3); name = k[:-1]
        if x.ndim == 2: alone[name] = [round(len(x) / SR, 6), g]; mp3(name, ring(x) if name == 'rain' else x, 112); continue
        fx.setdefault(name, []).append([round(at / SR, 4), round(len(x) / SR, 3), g]); line += [x, np.zeros(N(.07))]; at += len(line[-1]) + len(x)
    mp3('effects', np.concatenate(line), 96)
    was = f'export const ALONE = {json.dumps(alone)};\nexport const FX = {{\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in fx.items()) + '};\n'; print(f'effects {at / SR:.0f}s')
order = {'title': ['calm', 'brush', 'beat'], 'fight': ['stalk', 'hunt', 'fight'], 'dread': ['all', 'beast']}
for k, m in music.items(): m['layers'] = order.get(k, m['layers'])
open(JS, 'w').write('// Written by tools/sound/pack.py: what\'s in src/sounds/. FX: [where it starts, how long, how loud] for each take, all in effects.mp3 after a click at CLICK seconds.\n' + f'export const LEAD = {LEAD}, CLICK = 0.1;\nexport const MUSIC = {json.dumps(music)};\n' + was)
tot = 0
for f in sorted(glob.glob(OUT + '/*.mp3')): n = os.path.getsize(f); tot += n; print(f'{os.path.basename(f)} {n // 1024}kB', end='  ')
print(f'\n{tot / 1048576:.1f} MB')
