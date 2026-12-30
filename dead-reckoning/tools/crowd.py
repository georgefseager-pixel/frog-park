"""How many people were about, in 250 m squares, 0 to 255. Drives danger. Writes crowd-1.json.gz."""
import base64, gzip, json, pickle, sys
import numpy as np
from scipy.ndimage import gaussian_filter
from common import K, p
D = pickle.load(open(p('buildings.pkl'), 'rb')); W, H = 59 * 4 + 4, 48 * 4
PULL = {'home': .5, 'eats': 4, 'food': 3, 'shop': 3, 'station': 6, 'office': .8, 'medicine': 2.5, 'landmark': 1.5, 'hotel': 1.5, 'learning': .8, 'arms': 1, 'industry': .15, 'gear': 3, 'tech': 3,
        'civic': 1, 'worship': .4, 'tools': 1, 'fuel': 1, 'outbuilding': 0, 'farm': .05, 'unknown': .4}
w = np.zeros(32); [w.__setitem__(K[k], v) for k, v in PULL.items()]
m = np.minimum(D['area'] * D['floors'], 60000) * w[D['kind']]; x, y = (D['xy'] // 250).astype(int).T
g = np.bincount(y * W + x, m, W * H).reshape(H, W); g = gaussian_filter(g, .8)
f = np.clip(.5 * np.clip((np.log10(np.maximum(g, 1)) - 3) / 2.4, 0, 1) + .5 * np.clip(g / 260000, 0, 1) ** .7, 0, 1); b = np.round(f * 255).astype(np.uint8)
open(sys.argv[1] + '/crowd-1.json.gz', 'wb').write(gzip.compress(json.dumps({'w': W, 'h': H, 'size': 250, 'data': base64.b64encode(b.tobytes()).decode()}).encode(), 9, mtime=0))
at = lambda n, lon, lat: print(f'{n:14s}', round(float(f[int((lat - 51.27) * 111250 // 250), int((lon + .53) * 69299.5 // 250)]), 2))
for v in (('Soho', -.1335, 51.5135), ('Brixton', -.1145, 51.4625), ('Tower', -.0759, 51.5081), ('Walthamstow', -.021, 51.584), ('Biggin Hill', .034, 51.313), ('Kew', -.2956, 51.4787), ('Hyde Park', -.165, 51.508), ('Bromley', .015, 51.405), ('Heathrow', -.4543, 51.47), ('Barnes', -.24, 51.47)): at(*v)
