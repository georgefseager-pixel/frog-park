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
print(f'{total / 1024:.0f} kB in all')
