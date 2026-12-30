# Makes the phone-sized portraits in pictures/ from the originals in ../art/masters/.   python3 tools/pictures.py [doctor ...]
# Each look gets the whole figure, and all but the happy ones a head to go in the small boxes as well.
import os, sys; from PIL import Image; import numpy as np
SRC, OUT = '../art/masters/', 'pictures/'; os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..'); os.makedirs(OUT, exist_ok=True)
WHO = {'rabbit': 'rae', 'frog': 'freddie', 'wasp': 'beatrix', 'shark': 'doug', 'alien': 'robin', 'ghost': 'jensen', 'lizard': 'gregor', 'doctor': 'willow'}; LOOK = {'armour': 'armour-normal', 'pain': 'armour-pain', 'casual': 'casual-neutral', 'happy': 'casual-positive', 'upset': 'casual-negative'}
# where the head is: left edge, top and width. Every box is 4 wide by 5 high, with the eyes about a third of the way down
HEAD = {'rabbit-armour': (222, 170, 600), 'rabbit-pain': (232, 190, 600), 'frog-armour': (308, 0, 480), 'frog-pain': (334, 0, 480), 'wasp-armour': (202, 18, 620), 'wasp-pain': (222, 18, 620), 'shark-armour': (310, 50, 520), 'shark-pain': (345, 55, 540), 'alien-armour': (300, 90, 540), 'alien-pain': (240, 60, 540), 'ghost-armour': (232, -14, 520), 'ghost-pain': (166, 78, 520), 'lizard-armour': (285, 22, 460), 'lizard-pain': (292, 55, 460), 'doctor-armour': (262, 92, 520), 'doctor-pain': (250, 180, 520),
    'rabbit-casual': (260, 99, 500), 'rabbit-upset': (262, 92, 500), 'frog-casual': (336, 0, 440), 'frog-upset': (309, 35, 440), 'wasp-casual': (212, 10, 600), 'wasp-upset': (212, 30, 600), 'shark-casual': (323, 0, 480), 'shark-upset': (306, 64, 480), 'alien-casual': (255, 150, 480), 'alien-upset': (255, 210, 480), 'ghost-casual': (333, 25, 460), 'ghost-upset': (299, 100, 460), 'lizard-casual': (292, 50, 440), 'lizard-upset': (275, 175, 440), 'doctor-casual': (289, 85, 480), 'doctor-upset': (289, 166, 480)}      # and in their own clothes, for the House and for Dress Down
total = 0
for kind, who in WHO.items():
    if sys.argv[1:] and kind not in sys.argv[1:]: continue
    for look, name in LOOK.items():
        a = np.array(Image.open(f'{SRC}{who}-{name}.png')).astype(float); a[..., 3] = np.clip((a[..., 3] - 30) / 220, 0, 1) * 255; a[a[..., 3] == 0] = 0; i = Image.fromarray(a.round().astype('uint8'))
        jobs = [(f'{kind}-{look}', i.resize((800, 1200), Image.LANCZOS))]
        if (h := HEAD.get(f'{kind}-{look}')): jobs.append((f'{kind}-{look}-head', i.crop((h[0], h[1], h[0] + h[2], h[1] + h[2] * 5 // 4)).resize((320, 400), Image.LANCZOS)))
        for n, p in jobs: p.save(f'{OUT}{n}.webp', quality=84, method=6); s = os.path.getsize(f'{OUT}{n}.webp'); total += s; print(f'{n:22} {s / 1024:.0f} kB')
# ---- the people in the story ----
def save(n, p, q=84): global total; p.save(f'{OUT}{n}.webp', quality=q, method=6); s = os.path.getsize(f'{OUT}{n}.webp'); total += s; print(f'{n:22} {s / 1024:.0f} kB')
def master(n): a = np.array(Image.open(f'{SRC}{n}.png').convert('RGBA')).astype(float); a[..., 3] = np.clip((a[..., 3] - 30) / 220, 0, 1) * 255; a[a[..., 3] == 0] = 0; return Image.fromarray(a.round().astype('uint8'))
# the commanders' other two moods come side by side in one picture, a bit smaller. Where to cut, how much bigger, and where the buckle is in each, so nobody jumps when their mood changes
MOODS = {'rosie': (835, 1.45, (352, 1173), 517), 'george': (820, 1.46, (386, 1200), 534)}
for who, (cut, k, at, x) in MOODS.items():
    if sys.argv[1:] and who not in sys.argv[1:]: continue
    save(f'{who}-neutral', master(f'{who}-commander-neutral').resize((800, 1200), Image.LANCZOS)); two = master(f'{who}-commander-moods')
    for n, look in enumerate(('happy', 'upset')):
        half = two.crop((0, 0, cut, 1024) if n == 0 else (cut, 0, 1536, 1024)); left = 0 if n == 0 else cut; half = half.resize((round(half.width * k), round(1024 * k)), Image.LANCZOS); page = Image.new('RGBA', (1024, 1536)); page.paste(half, (round(x - (at[n] - left) * k), 1536 - half.height)); save(f'{who}-{look}', page.resize((800, 1200), Image.LANCZOS))
if not sys.argv[1:] or 'ant' in sys.argv[1:]: save('ant', master('ant').resize((800, 1200), Image.LANCZOS))
if not sys.argv[1:] or 'grub' in sys.argv[1:]:
    # her three shapes. size: how big the bubble is (FORMS in data/grub.js), so all of them are as sharp as each other. fill: how much more of it she takes up
    for form, size, fill in ((1, 1, 1), (2, 1.08, 1.05), (3, 1.15, 1.09)):
     W = round(560 * size); g = master('grub-moods' if form == 1 else f'grub-{form}-moods'); solid = (np.array(g)[..., 3] > 40).any(0); edge = np.flatnonzero(np.diff(np.r_[0, solid, 0])); runs = [(a, b) for a, b in zip(edge[::2], edge[1::2]) if b - a > 80]; assert len(runs) == 3, runs
     for look, (a, b) in zip(('neutral', 'happy', 'upset'), runs): p = g.crop((a, 0, b, g.height)); p = p.crop(p.getbbox()); z = {'neutral': 1.1, 'happy': 1.04, 'upset': 1.12}[look] * 0.56 * size * fill; p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); page = Image.new('RGBA', (W, W)); page.paste(p, ((W - p.width) // 2, (W - p.height) // 2)); save(f'grub-{look}' + (f'-{form}' if form > 1 else ''), page)
     # and at the size they were painted, out of her bubble, for behind the counter in her shop. All three stand on the bottom of the picture
     for look, (a, b) in zip(('neutral', 'happy', 'upset'), runs): p = g.crop((a, 0, b, g.height)); p = p.crop(p.getbbox()); page = Image.new('RGBA', (500, 880)); assert p.width <= 500 and p.height <= 880, p.size; page.paste(p, ((500 - p.width) // 2, 880 - p.height)); save(f'grub-{look}-big' + (f'-{form}' if form > 1 else ''), page, 86)
# what's found on the Moth. Only the tie, with nothing round it. The crest's middle is 49% across and 74% down: style.css goes in close on that
if not sys.argv[1:] or 'tie' in sys.argv[1:]: save('tie', master('tie').crop((270, 20, 740, 1530)))
# Freddie's father, only ever on a screen, so only his head and shoulders. He was drawn with brown hair and he's a blond man, so the hair, brows and beard are recoloured: anything that's a middling brown with more of the same round it, inside a box round his head, and not his nose
if not sys.argv[1:] or 'general' in sys.argv[1:]:
    from PIL import ImageFilter
    g = np.array(master('general-moods')).astype(float); c = g[..., :3] / 255; r, q, b = c[..., 0], c[..., 1], c[..., 2]; v = c.max(-1); d = v - c.min(-1); k = np.where(d == 0, 1, d); hue = np.where(v == r, ((q - b) / k) % 6, np.where(v == q, (b - r) / k + 2, (r - q) / k + 4)) / 6; sat = d / np.where(v == 0, 1, v); y, x = np.mgrid[:g.shape[0], :g.shape[1]]
    near = (hue > 0.045) & (hue < 0.115) & (sat > 0.28) & (sat < 0.62) & (y < 600) & (((x > 190) & (x < 590)) | ((x > 960) & (x < 1355))) & ~((y > 285) & (y < 324) & (x > 372) & (x < 428)); soft = np.array(Image.fromarray((near & (v > 0.45) & (v < 0.815)).astype('uint8') * 255).filter(ImageFilter.GaussianBlur(4))) / 255
    m = near * np.clip((soft - 0.35) / 0.35, 0, 1) * np.clip((v - 0.12) / 0.28, 0, 1); H, C, V = 0.105 * 6, np.clip(sat * 1.12, 0, 1), np.clip(v * 1.17, 0, 0.93); blond = np.dstack([V - V * C * np.clip(np.minimum((n + H) % 6, 4 - (n + H) % 6), 0, 1) for n in (5, 3, 1)])
    g[..., :3] = (c * (1 - m[..., None]) + blond * m[..., None]) * 255; g = Image.fromarray(g.round().astype('uint8'))
    for look, (x, y) in {'neutral': (392, 25), 'upset': (1166, 57)}.items(): save(f'general-{look}', g.crop((x - 350, y, x + 350, y + 700)))
if not sys.argv[1:] or 'kit' in sys.argv[1:]:
    # equipment: four sheets of nine, cut into squares, each one trimmed to whatever's in it. Something small keeps its size next to something big
    KITS = {'kit-1': 'plates scope boots keen drum sleeve cell glass hollow', 'kit-2': 'shot dressing soles flares spare shell resin wraps lens',
            'kit-3': 'bipod barbs mask motion stim jelly claw skin gland', 'kit-4': 'legs brain loader react core camo wall trauma sentry'}
    for sheet, names in KITS.items():
        i = master(sheet); c = i.width // 3
        for n, name in enumerate(names.split()):
            p = i.crop((n % 3 * c, n // 3 * c, (n % 3 + 1) * c, (n // 3 + 1) * c)); a = np.array(p); from scipy import ndimage as nd; lab, k = nd.label(a[..., 3] > 8); size = nd.sum(a[..., 3] > 8, lab, range(1, k + 1)); a[~np.isin(lab, [q + 1 for q in range(k) if size[q] > 400])] = 0   # crumbs off the one next door
            p = Image.fromarray(a); p = p.crop(p.getbbox()); save('kit-' + name, p, 82)
if not sys.argv[1:] or 'icons' in sys.argv[1:]:
    # the icons on the map, the rooms and Grub's counter: two sheets of twelve, each cut out like a sticker, with a pale edge and a hard black shadow, so it stands out on any colour. The Moth is the head off its own portrait, and the one for "more Ants" is a Hawk's picture off the Lab's wall
    from scipy import ndimage as nd
    def sticker(name, p, size=232, edge=0.034):
        a = np.array(p.convert('RGBA')); lab, k = nd.label(a[..., 3] > 8); big = nd.sum(a[..., 3] > 8, lab, range(1, k + 1)); a[~np.isin(lab, [q + 1 for q in range(k) if big[q] > max(big) * 0.02])] = 0; p = Image.fromarray(a); p = p.crop(p.getbbox())
        z = 3 * size / max(p.size); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); e = round(3 * size * edge); page = Image.new('RGBA', (p.width + e * 4, p.height + e * 4)); page.paste(p, (e, e)); solid = np.array(page)[..., 3] > 110; rim = nd.distance_transform_edt(~solid) <= e; rim = nd.binary_fill_holes(nd.binary_closing(rim, iterations=6))
        drop = np.zeros_like(rim); d = round(e * 1.15); drop[d:, d:] = rim[:-d, :-d]; out = np.zeros(rim.shape + (4,), 'uint8'); out[drop] = (11, 14, 26, 255); out[rim] = (255, 241, 208, 255); q = Image.alpha_composite(Image.fromarray(out), page); q = q.crop(q.getbbox()); save('icon-' + name, q.resize((q.width // 3, q.height // 3), Image.LANCZOS), 88)
    for sheet, names in {'icons-1': 'lamp rescue genny clutch flare nest siren spanner bandage heart mag binos', 'icons-2': 'mug talk cross glove tools flask crate back pass fist helmet shirt'}.items():
        i = master(sheet); c = i.width // 4
        for n, name in enumerate(names.split()): sticker(name, i.crop((n % 4 * c, n // 4 * c, (n % 4 + 1) * c, (n // 4 + 1) * c)))
    # its head, cut out round the ruff by hand: half of it, and the same again the other way round. The feelers are whatever's above that isn't a claw
    half = [(685, 35), (612, 86), (600, 130), (527, 116), (500, 172), (478, 82), (447, 128), (386, 64), (404, 124), (314, 122), (372, 184), (232, 142), (288, 226), (192, 236), (252, 276), (62, 360), (162, 362), (120, 430), (196, 432), (158, 486), (246, 494), (296, 548), (324, 612), (362, 614), (374, 692), (412, 668), (412, 748), (468, 706), (506, 802), (538, 748), (588, 832), (612, 776), (636, 756), (684, 800)]
    from PIL import ImageDraw
    m = np.array(master('ant').crop((150, 0, 874, 720))); y, x = np.mgrid[:720, :724]; mask = Image.new('L', (724, 720)); left = [(u / 2 + 20, v / 2 + 290) for u, v in half]; ImageDraw.Draw(mask).polygon(left + [(723 - u, v) for u, v in reversed(left)], fill=255)
    m[~((np.array(mask) > 0) | ((y < 395) & (abs(x - 362) < np.where(y < 72, 345, 222))))] = 0; sticker('moth', Image.fromarray(m), 250, 0.03)
    sticker('ants', Image.open(OUT + 'ant-hawk.webp'))
print(f'{total / 1024:.0f} kB in all')
