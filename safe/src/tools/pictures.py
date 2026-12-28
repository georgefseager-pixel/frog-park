# Makes the phone-sized portraits in pictures/ from the originals in ../art/masters/.   python3 tools/pictures.py [doctor ...]
# Each look gets the whole figure, and the armoured ones a head to go in the small boxes as well.
import os, sys; from PIL import Image; import numpy as np
SRC, OUT = '../art/masters/', 'pictures/'; os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..'); os.makedirs(OUT, exist_ok=True)
WHO = {'rabbit': 'rae', 'frog': 'freddie', 'wasp': 'beatrix', 'shark': 'doug', 'alien': 'robin', 'ghost': 'jensen', 'lizard': 'gregor', 'doctor': 'willow'}; LOOK = {'armour': 'armour-normal', 'pain': 'armour-pain', 'casual': 'casual-neutral', 'happy': 'casual-positive', 'upset': 'casual-negative'}
# where the head is: left edge, top and width. Every box is 4 wide by 5 high, with the eyes about a third of the way down
HEAD = {'rabbit-armour': (222, 170, 600), 'rabbit-pain': (232, 190, 600), 'frog-armour': (308, 0, 480), 'frog-pain': (334, 0, 480), 'wasp-armour': (202, 18, 620), 'wasp-pain': (222, 18, 620), 'shark-armour': (310, 50, 520), 'shark-pain': (345, 55, 540), 'alien-armour': (300, 90, 540), 'alien-pain': (240, 60, 540), 'ghost-armour': (232, -14, 520), 'ghost-pain': (166, 78, 520), 'lizard-armour': (285, 22, 460), 'lizard-pain': (292, 55, 460), 'doctor-armour': (262, 92, 520), 'doctor-pain': (250, 180, 520)}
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
    g = master('grub-moods'); solid = (np.array(g)[..., 3] > 40).any(0); edge = np.flatnonzero(np.diff(np.r_[0, solid, 0])); runs = [(a, b) for a, b in zip(edge[::2], edge[1::2]) if b - a > 80]; assert len(runs) == 3, runs
    for look, (a, b) in zip(('neutral', 'happy', 'upset'), runs): p = g.crop((a, 0, b, g.height)); p = p.crop(p.getbbox()); z = {'neutral': 1.1, 'happy': 1.04, 'upset': 1.12}[look] * 0.56; p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); page = Image.new('RGBA', (560, 560)); page.paste(p, ((560 - p.width) // 2, (560 - p.height) // 2)); save(f'grub-{look}', page)
print(f'{total / 1024:.0f} kB in all')
