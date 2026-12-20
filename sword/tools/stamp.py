#!/usr/bin/env python3
"""Stamp a new version into index.html so phones fetch fresh files after every publish.

Browsers keep copies of the game's files for a while. Each publish gives every file a new
address (file.js?v=VERSION) through the import map, and the models and textures too, so an
old copy can't be used by mistake. Run before publishing:  python3 sword/tools/stamp.py
"""
import hashlib, json, os, re, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = time.strftime('%Y%m%d-%H%M', time.gmtime())
imports = {'three': f'./vendor/three.module.min.js?v={v}'}
for d in ('js', 'vendor'):
    for f in sorted(os.listdir(os.path.join(ROOT, d))):
        if f.endswith('.js'): imports[f'./{d}/{f}'] = f'./{d}/{f}?v={v}'
# All the icons in one picture (ui/icons.webp, 16 to a row, in the order of ICONS): the game fetches
# it while it loads, so no icon is ever still downloading when it's first shown (js/icons.js).
from PIL import Image
UI = os.path.join(ROOT, 'ui')
names = sorted(f[:-4] for f in os.listdir(UI) if f.endswith('.png'))
COLS, S = 16, 128
sheet = Image.new('RGBA', (COLS * S, -(-len(names) // COLS) * S), (0, 0, 0, 0))
for i, n in enumerate(names):
    im = Image.open(os.path.join(UI, n + '.png')).convert('RGBA')
    if im.size != (S, S): im = im.resize((S, S), Image.LANCZOS)
    sheet.paste(im, ((i % COLS) * S, (i // COLS) * S))
sheet.save(os.path.join(UI, 'icons.webp'), quality=80, method=6, alpha_quality=80)

# The icons get their own version, from what's in them, so a publish that only changes code doesn't
# make every phone download all the icons again. ICONS lists them so the game can fetch them all early.
h = hashlib.sha1()
for dp, dn, fn in sorted(os.walk(UI)):
    dn.sort()
    for f in sorted(fn):
        fp = os.path.join(dp, f); h.update(os.path.relpath(fp, ROOT).encode()); h.update(open(fp, 'rb').read())
icons = names
art = h.hexdigest()[:10]
block = ('<!-- stamp: made by tools/stamp.py -->\n'
         f'<script>window.GAME_VERSION = "{v}"; window.ART_VERSION = "{art}"; window.ICONS = {json.dumps(icons, separators=(",", ":"))};</script>\n'
         f'<script type="importmap">{json.dumps({"imports": imports}, indent=1)}</script>\n'
         f'<script type="module" src="./js/main.js?v={v}"></script>\n'
         '<!-- /stamp -->')
p = os.path.join(ROOT, 'index.html')
s = open(p).read()
s, n = re.subn(r'<!-- stamp: .*?<!-- /stamp -->', lambda m: block, s, flags=re.S)
assert n == 1, 'stamp markers not found in index.html'
open(p, 'w').write(s)
# what the game asks for to see if it's out of date (js/update.js)
open(os.path.join(ROOT, 'version.json'), 'w').write(json.dumps({'version': v}) + '\n')
print('version', v)
