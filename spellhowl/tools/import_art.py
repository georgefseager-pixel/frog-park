#!/usr/bin/env python3
"""
Import generated pixel art (art/pixellab/*.png) into the game.

  python3 tools/import_art.py

art/manifest.json says, per sprite, which source clips to use and which frames make each in-game
animation. Every frame of one sprite is quantized together to one shared palette (<= MAXC colours,
so the whole game stays under 256 indexed colours), cropped to a common box, and packed as palette
indices. The result is gzipped and base64-encoded into src/gen/art_data.js (SH.ART_B64), which
src/sprites/art.js decodes at boot into the same {w, h, px} frames the procedural sprites use.
"""
import base64, gzip, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
MAXC = 48

def load(name):
    return Image.open(os.path.join(ART, 'pixellab', name + '.png')).convert('RGBA')

def shrink(im, k):
    """Majority-vote downscale: each output pixel takes the commonest opaque colour of its block."""
    if k == 1: return im
    W, H = im.size; w, h = round(W * k), round(H * k)
    src = im.load(); out = Image.new('RGBA', (w, h)); dst = out.load()
    for y in range(h):
        for x in range(w):
            x0, x1 = int(x / k), max(int(x / k) + 1, int((x + 1) / k)); y0, y1 = int(y / k), max(int(y / k) + 1, int((y + 1) / k))
            cnt, n, tot = {}, 0, 0
            for yy in range(y0, min(H, y1)):
                for xx in range(x0, min(W, x1)):
                    tot += 1; c = src[xx, yy]
                    if c[3] < 128: continue
                    n += 1; cnt[c[:3]] = cnt.get(c[:3], 0) + 1
            if n * 2 >= tot and cnt: dst[x, y] = max(cnt, key=cnt.get) + (255,)
    return out

def pack(frames, extra):
    """Crop a set of RGBA frames to one box, quantize them to one palette and pack the indices."""
    keys = list(frames); W, H = frames[keys[0]].size
    for k in keys:
        px = frames[k].load()
        for y in range(H):
            for x in range(W):
                r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    boxes = [frames[k].getbbox() for k in keys]
    x0 = max(0, min(b[0] for b in boxes) - 1); y0 = max(0, min(b[1] for b in boxes) - 1)
    x1 = min(W, max(b[2] for b in boxes) + 1); y1 = min(H, max(b[3] for b in boxes) + 1)
    cw, ch = x1 - x0, y1 - y0
    strip = Image.new('RGBA', (cw * len(keys), ch))
    for i, k in enumerate(keys): strip.paste(frames[k].crop((x0, y0, x1, y1)), (i * cw, 0))
    rgb = Image.new('RGB', strip.size, (255, 0, 255)); rgb.paste(strip, mask=strip.split()[3])
    q = rgb.quantize(colors=MAXC, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = q.getpalette()[:MAXC * 3]; alpha = strip.split()[3].load(); qp = q.load()
    used = sorted({qp[x, y] for y in range(ch) for x in range(strip.width) if alpha[x, y]})
    remap = {c: i + 1 for i, c in enumerate(used)}
    packed = {}
    for i, k in enumerate(keys):
        b = bytearray(cw * ch)
        for y in range(ch):
            for x in range(cw):
                if alpha[i * cw + x, y]: b[y * cw + x] = remap[qp[i * cw + x, y]]
        packed[k] = base64.b64encode(bytes(b)).decode()
    return dict({'ox': x0, 'oy': y0, 'srcW': W, 'srcH': H, 'w': cw, 'h': ch, 'palette': ['#%02x%02x%02x' % tuple(pal[c * 3:c * 3 + 3]) for c in used], 'frames': packed}, **extra)

def main():
    man = json.load(open(os.path.join(ART, 'manifest.json')))
    out = {}
    for sid, spec in man['sprites'].items():
        frames = {}   # in-game frame key -> RGBA image
        for anim, refs in spec['anim'].items():
            for k, (clip, idx) in enumerate(refs):
                im = load(f'{clip}_{idx}')
                frames[f'{anim}{k}'] = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if spec.get('flip') else im
        keys = list(frames)
        W, H = frames[keys[0]].size
        # hard alpha: pixel art has no partial transparency
        for k in keys:
            px = frames[k].load()
            for y in range(H):
                for x in range(W):
                    r, g, b, a = px[x, y]
                    px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
        # common crop box over every frame (plus a 1px margin)
        boxes = [frames[k].getbbox() for k in keys]
        x0 = max(0, min(b[0] for b in boxes) - 1); y0 = max(0, min(b[1] for b in boxes) - 1)
        x1 = min(W, max(b[2] for b in boxes) + 1); y1 = min(H, max(b[3] for b in boxes) + 1)
        cw, ch = x1 - x0, y1 - y0
        # one shared palette: quantize a strip of every frame at once
        strip = Image.new('RGBA', (cw * len(keys), ch))
        for i, k in enumerate(keys): strip.paste(frames[k].crop((x0, y0, x1, y1)), (i * cw, 0))
        rgb = Image.new('RGB', strip.size, (255, 0, 255))
        rgb.paste(strip, mask=strip.split()[3])
        q = rgb.quantize(colors=MAXC, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        pal = q.getpalette()[:MAXC * 3]
        alpha = strip.split()[3].load(); qp = q.load()
        used = sorted({qp[x, y] for y in range(ch) for x in range(strip.width) if alpha[x, y]})
        remap = {c: i + 1 for i, c in enumerate(used)}            # 0 = transparent
        palette = ['#%02x%02x%02x' % tuple(pal[c * 3:c * 3 + 3]) for c in used]
        packed, tips = {}, {}
        sp = strip.load()
        for i, k in enumerate(keys):
            if spec.get('tip'):   # the glowing wand star: centroid of the bright yellow pixels, for spell effects
                ys = [(x, y) for y in range(ch) for x in range(cw) if alpha[i * cw + x, y] and sp[i * cw + x, y][0] > 215 and sp[i * cw + x, y][1] > 170 and sp[i * cw + x, y][2] < 120]
                if ys: tips[k] = [round(sum(x for x, _ in ys) / len(ys)), round(sum(y for _, y in ys) / len(ys))]
            b = bytearray(cw * ch)
            for y in range(ch):
                for x in range(cw):
                    if alpha[i * cw + x, y]: b[y * cw + x] = remap[qp[i * cw + x, y]]
            packed[k] = base64.b64encode(bytes(b)).decode()
        # feet: the lowest opaque row of the first idle frame
        foot = max(y for y in range(ch) for x in range(cw) if alpha[x, y]) + 1
        out[sid] = {'w': cw, 'h': ch, 'palette': palette, 'frames': packed, 'groundY': foot - spec.get('sink', 0),
                    'anim': {a: [f'{a}{k}' for k in range(len(r))] for a, r in spec['anim'].items()},
                    'shadowW': spec.get('shadowW'), 'tips': tips, 'facing': spec.get('facing', -1), 'hover': spec.get('hover', 0)}
        print(f'{sid}: {len(keys)} frames {cw}x{ch}, {len(palette)} colours')
    # overworld people: per-direction stand + walk frames, shrunk to map scale by majority vote
    for pid, spec in man.get('people', {}).items():
        frames, dirs = {}, {}
        for d, refs in spec['dirs'].items():
            dirs[d] = []
            for k, ref in enumerate(refs):
                frames[f'{d}{k}'] = shrink(load(ref), spec.get('scale', 1)); dirs[d].append(f'{d}{k}')
        # art bible 3.2: a walker never changes size or leaves the ground. Every frame's feet must sit on
        # the standing frame's ground line (+-1 px) and keep at least 90% of its height.
        bad = []
        for d, keys in dirs.items():
            sb = frames[keys[0]].getbbox()
            for k in keys[1:]:
                fb = frames[k].getbbox()
                if abs(fb[3] - sb[3]) > 1 or (fb[3] - fb[1]) < 0.9 * (sb[3] - sb[1]):
                    bad.append(f'{k} (feet {fb[3]} vs {sb[3]}, height {fb[3] - fb[1]} vs {sb[3] - sb[1]})')
        if bad:
            raise SystemExit(f'person {pid}: frames off the ground line or shrunk: ' + ', '.join(bad[:6]))
        out['@' + pid] = pack(frames, {'dirs': dirs, 'kind': 'person'})
        print(f'person {pid}: {len(frames)} frames, {len(out["@" + pid]["palette"])} colours')
    # Wang corner tilesets: 16 tiles keyed by which corners are the 'special' terrain (NW=8, NE=4, SW=2, SE=1)
    import io
    for tid, spec in man.get('tilesets', {}).items():
        t = json.load(open(os.path.join(ROOT, spec['src'])))['tileset']
        frames = {}
        for tl in t['tiles']:
            c = tl['corners']
            key = sum(b for b, k in ((8, 'NW'), (4, 'NE'), (2, 'SW'), (1, 'SE')) if c[k] == spec['special'])
            frames[f'm{key}'] = Image.open(io.BytesIO(base64.b64decode(tl['image']['base64']))).convert('RGBA')
        out['%' + tid] = pack(frames, {'kind': 'tileset'})
        print(f'tileset {tid}: {len(frames)} tiles, {len(out["%" + tid]["palette"])} colours')
    # map objects (houses, trees, bushes): one frame each; 'cx' is the source canvas centre in crop space
    for oid, ref in man.get('objects', {}).items():
        e = pack({'img': load(ref)}, {'kind': 'object'})
        e['cx'] = e['srcW'] / 2 - e['ox']
        out['#' + oid] = e
        print(f'object {oid}: {e["w"]}x{e["h"]}, {len(e["palette"])} colours')
    blob = gzip.compress(json.dumps(out, separators=(',', ':')).encode(), 9)
    b64 = base64.b64encode(blob).decode()
    with open(os.path.join(ROOT, 'src', 'gen', 'art_data.js'), 'w') as f:
        f.write('/* generated by tools/import_art.py from art/pixellab (PixelLab) via art/manifest.json */\n')
        f.write('(window.SH = window.SH || {}).ART_B64 = "' + b64 + '";\n')
    print(f'art_data.js: {len(b64) // 1024} KB')

if __name__ == '__main__':
    main()
