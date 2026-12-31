"""Turns the pictures paint.py made into the ones the game uses. python web.py <out folder> <web/pics folder> <web/js/game/looks.js>"""
import glob, os, re, sys
from PIL import Image, ImageFilter
OUT, ART = sys.argv[1:3]; os.makedirs(f'{ART}/people/big', exist_ok=True); os.makedirs(f'{ART}/things', exist_ok=True); n = 0
def put(im, to, src, q):
    global n
    if os.path.exists(to) and os.path.getmtime(to) > os.path.getmtime(src): return
    im.save(to, 'WEBP', quality=q, method=6); n += 1
FACE = {tuple(l.split()[:2]): tuple(map(int, l.split()[2:5])) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces.txt')) if l[0] != '#'}      # where the face is in each (faces.py)
def square(im, x, y, w):                                                  # hat to collar, with the chin well inside it even when the corners are rounded off
    s = min(480, round(w * 1.52)); l = max(0, min(480 - s, round(x - s / 2))); t = max(0, min(576 - s, round(y + w * .5 + s * .135 - s))); return im.crop((l, t, l + s, t + s)).resize((176, 176), Image.LANCZOS)
for what, end in (('people', ''), ('hurt', '-h'), ('turned', '-t')):
    for f in glob.glob(f'{OUT}/{what}/*.png'):
        im = Image.open(f).convert('RGB').resize((480, 576), Image.LANCZOS); name = os.path.basename(f)[:-4]
        put(im, f'{ART}/people/big/{name}{end}.webp', f, 76); put(square(im, *FACE[what, name]), f'{ART}/people/{name}{end}.webp', f, 80)
for f in glob.glob(f'{OUT}/scenes/*.png'):
    im = Image.open(f).convert('RGB')
    if f.endswith('/icon.png'):                                          # the one on the home screen
        im = im.crop((144, 36, 504, 396)).point([min(255, round(255 * (v / 255) ** .68)) for v in range(256)] * 3)      # in on the lit window, and bright enough to see at that size
        for px in (180, 192, 512): im.resize((px, px), Image.LANCZOS).quantize(256).save(f'{ART}/../icons/icon-{px}.png', optimize=True)
        continue
    put(im, f'{ART}/{os.path.basename(f)[:-4]}.webp', f, 74)
for f in glob.glob(f'{OUT}/things/*.png'):
    im = Image.open(f).convert('RGB').resize((192, 192), Image.LANCZOS); put(im, f'{ART}/things/{os.path.basename(f)[:-4]}.webp', f, 80)
# The same things cut out (cut.py), each its own shape with a line round it: amber for the ones worth shouting about
os.makedirs(f'{ART}/things/cut', exist_ok=True)
for f in glob.glob(f'{OUT}/cut/*.png'):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0); l, t, r, b = a.getbbox(); s = max(r - l, b - t); pad = round(s * .075); c = Image.new('RGBA', (s + pad * 2,) * 2); at = (pad + (s - r + l) // 2, pad + (s - b + t) // 2)
    c.paste(im.crop((l, t, r, b)).point([min(255, round(255 * (v / 255) ** .74)) for v in range(256)] * 3 + list(range(256))), at, im.crop((l, t, r, b)).getchannel('A')); c = c.resize((400, 400), Image.LANCZOS); a = c.getchannel('A')
    grow = lambda n: a.filter(ImageFilter.GaussianBlur(n)).point(lambda v: max(0, min(255, (v - 22) * 9))); line = Image.new('RGBA', (400, 400), (235, 165, 63, 255) if k in ('box', 'crowbar', 'dog', 'pack', 'radio', 'vest') else (241, 235, 221, 255)); line.putalpha(grow(9)); put(Image.alpha_composite(line, c).resize((160, 160), Image.LANCZOS), f'{ART}/things/cut/{k}.webp', f, 84)
# What everybody has on, out of the words their picture was made from, so the little figure out in the street is the same person
CLOTH = {'tweed': (108, 102, 88), 'dark trilby': (48, 44, 44), 'burgundy': (112, 34, 44), 'maroon': (108, 34, 42), 'deep-red': (134, 32, 36), 'dark-red': (124, 32, 36), 'red and black': (132, 40, 38), 'faded red': (148, 62, 56), 'red checked': (158, 48, 44), 'rust-orange': (178, 84, 42), 'rust-red': (150, 62, 42), 'rust': (150, 70, 42), 'burnt-orange': (184, 92, 40), 'high-visibility orange': (226, 116, 36), 'orange': (212, 106, 40), 'coral': (212, 112, 92), 'red': (166, 44, 42), 'mustard-yellow': (198, 156, 54), 'mustard': (186, 146, 58), 'yellow': (214, 180, 60), 'emerald': (36, 122, 84), 'bottle-green': (40, 88, 62), 'forest-green': (48, 92, 60), 'dark green': (48, 82, 56), 'faded green': (92, 108, 78), 'moss-green': (96, 108, 66), 'olive': (98, 100, 62), 'green': (62, 104, 72), 'teal': (44, 118, 118), 'sky-blue': (104, 158, 190), 'bright blue': (44, 104, 186), 'dark-blue': (44, 62, 102), 'dark blue': (44, 62, 102), 'denim': (74, 100, 136), 'blue': (58, 90, 140), 'navy': (44, 56, 88), 'lilac': (150, 128, 176), 'purple': (104, 66, 136), 'plum': (100, 52, 88), 'khaki': (134, 122, 82), 'camel': (178, 142, 96), 'tan': (168, 138, 100), 'brown': (104, 76, 54), 'charcoal': (66, 68, 74), 'grey': (116, 118, 122), 'black': (42, 42, 48)}
HAIR = {'dyed-auburn': (124, 58, 36), 'dark-red': (112, 46, 32), 'ginger-grey': (150, 104, 74), 'ginger': (176, 98, 46), 'ash-blonde': (182, 158, 118), 'dark-blonde': (150, 122, 78), 'blonde': (206, 174, 112), 'blond': (196, 164, 106), 'fair': (176, 146, 98), 'white': (212, 208, 200), 'silver': (178, 178, 180), 'salt-and-pepper': (104, 100, 98), 'grey-brown': (118, 104, 90), 'grey': (142, 140, 138), 'brown': (84, 58, 40), 'black': (30, 28, 30), 'dark': (46, 36, 32)}
SKIN = [('dark-skinned', (92, 60, 44)), ('Black British', (112, 74, 54)), ('Indian', (164, 116, 84)), ('Sikh', (164, 116, 84)), ('Pakistani', (172, 124, 92)), ('olive', (194, 148, 114)), ('Iranian', (194, 150, 118)), ('Moroccan', (188, 142, 108)), ('Iraqi', (188, 144, 112)), ('Lebanese', (196, 152, 120)), ('Turkish', (200, 156, 122)), ('Egyptian', (178, 130, 96)), ('Kurdish', (196, 150, 118)), ('Chinese', (212, 172, 138)), ('Vietnamese', (206, 164, 128)), ('white', (220, 176, 150))]
GARMENT = 'jacket|coat|overcoat|parka|anorak|raincoat|cagoule|windcheater|mac|shawl|cardigan|gilet|jumper|hoodie|fleece|overshirt|waistcoat|shirt|vest'
def first(words, table):
    at = [(words.find(k), -len(k), v) for k, v in table.items() if k in words]; return min(at)[2] if at else None
looks = {}
for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'people.txt'), encoding='utf-8'):
    if '|' not in line or line.startswith('#'): continue
    name, _, about = [x.strip() for x in line.split('|')]; skin = next(v for k, v in SKIN if k in about.split(',')[0]); bits = [b.strip() for b in re.split(r',| over | under | and ', about.split(',', 1)[1])]
    top = next((c for b in bits if re.search(rf'\b({GARMENT})\b', b) for c in [first(b, CLOTH)] if c), (92, 96, 104)); wear = next((b for b in bits if re.search('headscarf|turban|beanie|cap|hat|headband', b)), None)
    hair = (wear and first(wear, CLOTH)) or next((c for b in bits if re.search('hair|plait|bob|fringe|curls|afro|braids|cornrows|locs|twists|puff|tufts', b) for c in [first(b, HAIR)] if c), None) or (skin if re.search('shaved head|bald', about) else (34, 30, 30)); looks[name] = {'top': list(top), 'skin': list(skin), 'hair': list(hair)}
if len(sys.argv) > 3: open(sys.argv[3], 'w').write('// What everybody has on, from the words their picture was made from (tools/art/paint/web.py). Colours are red, green and blue, 0 to 255\nexport const LOOKS = ' + '{\n' + ',\n'.join(f"  {k}: {str(v).replace(chr(39), '').replace(' ', '')}" for k, v in looks.items()) + '\n};\n')
print(n, 'pictures ready')
