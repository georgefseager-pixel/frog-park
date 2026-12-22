"""Makes the level pictures. Run: python3 pixel-clear/tools/art.py [name ...]
Asks the pixel-art service for each subject, forced onto PALETTE, then snaps
every pixel to its nearest palette colour and writes art/<name>.json (+ .png).
The game only reads the .json files; rerun only to add or redo a picture."""
import base64, io, json, os, sys, urllib.request
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PALETTE = {  # one letter per colour; chosen to stay tell-apart on small boxes
    'K': '#2b2d3a', 'W': '#f4f1e6', 'R': '#e5484d', 'O': '#f5933a', 'Y': '#f3d34a',
    'G': '#46b85e', 'C': '#49c8d8', 'B': '#4a7ff0', 'P': '#a66bf0', 'N': '#96603a',
}
SUBJECTS = [  # name, size, description
    ('parrot', 32, 'a colourful parrot perched on a branch'),
    ('cupcake', 40, 'a cupcake with frosting and a cherry on top'),
    ('rocket', 40, 'a wide toy rocket ship with big fins, round window and flames, blue and red'),
    ('fox', 40, 'a sitting fox, side view'),
    ('lighthouse', 36, 'a striped lighthouse on a rock with waves'),
    ('balloon', 40, 'a striped hot air balloon with a basket'),
    ('toucan', 36, 'a toucan with a big colourful beak'),
    ('ship', 36, 'a sailing ship with big sails on waves'),
    ('castle', 40, 'a fairytale castle with towers and flags'),
    ('koi', 40, 'a koi fish swimming among lily pads, top view'),
    ('dragon', 40, 'a friendly dragon with wings'),
    ('carousel', 40, 'a fairground carousel with horses'),
]

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def palette_png():
    im = Image.new('RGB', (len(PALETTE), 1))
    im.putdata([rgb(v) for v in PALETTE.values()])
    im = im.resize((len(PALETTE) * 8, 8), Image.NEAREST)
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return base64.b64encode(buf.getvalue()).decode()

def generate(name, size, description, seed):
    body = {
        'description': description + ', large, filling the whole frame, bold flat colours, clean pixel art',
        'image_size': {'width': size, 'height': size}, 'no_background': True,
        'outline': 'single color black outline', 'shading': 'flat shading', 'detail': 'medium detail',
        'color_image': {'type': 'base64', 'base64': palette_png()}, 'seed': seed,
    }
    req = urllib.request.Request('https://api.pixellab.ai/v1/generate-image-pixflux', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'Authorization': 'Bearer proxy'})
    with urllib.request.urlopen(req, timeout=180) as r:
        out = json.load(r)
    im = Image.open(io.BytesIO(base64.b64decode(out['image']['base64']))).convert('RGBA')
    im.save(os.path.join(HERE, 'art', name + '.png'))
    return im

def snap(im):
    keys = list(PALETTE); cols = [rgb(PALETTE[k]) for k in keys]
    rows = []
    for y in range(im.height):
        row = ''
        for x in range(im.width):
            r, g, b, a = im.getpixel((x, y))
            if a < 128: row += '.'; continue
            row += keys[min(range(len(cols)), key=lambda i: (2 * (cols[i][0] - r)) ** 2 + (4 * (cols[i][1] - g)) ** 2 + (3 * (cols[i][2] - b)) ** 2)]
        rows.append(row)
    # crop empty margins, then fold colours with only a few pixels into a neighbour
    while rows and not rows[0].strip('.'): rows.pop(0)
    while rows and not rows[-1].strip('.'): rows.pop()
    left = min(len(r) - len(r.lstrip('.')) for r in rows); right = min(len(r) - len(r.rstrip('.')) for r in rows)
    rows = [r[left:len(r) - right] for r in rows]
    g = [list(r) for r in rows]; h, w = len(g), len(g[0])
    while True:
        count = {}
        for r in g:
            for c in r:
                if c != '.': count[c] = count.get(c, 0) + 1
        small = [c for c, n in count.items() if n < 14]
        if not small: break
        c = min(small, key=count.get)
        for y in range(h):
            for x in range(w):
                if g[y][x] != c: continue
                near = {}
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < h and 0 <= xx < w and g[yy][xx] not in ('.', c): near[g[yy][xx]] = near.get(g[yy][xx], 0) + 1
                g[y][x] = max(near, key=near.get) if near else max(count, key=count.get)
    rows = [''.join(r) for r in g]
    used = sorted(set(''.join(rows)) - {'.'}, key=list(PALETTE).index)
    return {'palette': {k: PALETTE[k] for k in used}, 'picture': rows}

if __name__ == '__main__':
    want = sys.argv[1:]
    for n, (name, size, description) in enumerate(SUBJECTS):
        if want and name not in want: continue
        seed = int(os.environ.get('SEED', '0')) + n + 1
        art = snap(generate(name, size, description, seed))
        art['name'] = name
        with open(os.path.join(HERE, 'art', name + '.json'), 'w') as f: json.dump(art, f, indent=1)
        print(name, len(art['picture'][0]), 'x', len(art['picture']), 'colours', ''.join(art['palette']), flush=True)
