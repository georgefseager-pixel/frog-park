"""Turns the pictures paint.py made into the ones the game uses. python web.py <out folder> <web/art folder>"""
import glob, os, sys
from PIL import Image
OUT, ART = sys.argv[1:3]; os.makedirs(f'{ART}/people/big', exist_ok=True); os.makedirs(f'{ART}/things', exist_ok=True); n = 0
def put(im, to, src, q):
    global n
    if os.path.exists(to) and os.path.getmtime(to) > os.path.getmtime(src): return
    im.save(to, 'WEBP', quality=q, method=6); n += 1
for what, end in (('people', ''), ('hurt', '-h'), ('turned', '-t')):
    for f in glob.glob(f'{OUT}/{what}/*.png'):
        im = Image.open(f).convert('RGB').resize((480, 576), Image.LANCZOS); name = os.path.basename(f)[:-4]
        put(im, f'{ART}/people/big/{name}{end}.webp', f, 76); put(im.crop((90, 14, 400, 324)).resize((176, 176), Image.LANCZOS), f'{ART}/people/{name}{end}.webp', f, 80)
for f in glob.glob(f'{OUT}/scenes/*.png'):
    im = Image.open(f).convert('RGB'); put(im, f'{ART}/{os.path.basename(f)[:-4]}.webp', f, 74)
for f in glob.glob(f'{OUT}/things/*.png'):
    im = Image.open(f).convert('RGB').resize((192, 192), Image.LANCZOS); put(im, f'{ART}/things/{os.path.basename(f)[:-4]}.webp', f, 80)
print(n, 'pictures ready')
