"""Cuts the character sticker sheets in tools/art-src/chars into one picture per frog and mood
(art/who/<frog>-<mood>.webp), the rank sheets into one picture per rank (art/rank/<rank>.webp), and the
sticker book's prop sheets into one picture per prop (art/prop/<prop>.webp). Makes no network calls. Run: python3 pixel-clear/tools/cut_chars.py

Every sticker has a white border, and the sheet's background is never white, so the background is
whatever can be reached from the edge of the sheet without crossing white."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'art-src', 'chars'), os.path.join(HERE, '..', 'art', 'who')
SIZE = 288  # square, the frog centred in it
# The whole gang in one sticker is drawn across both columns of the menu, so it is kept much larger.
BIGGER = {'made-gang-calm': 864, 'made-gang-happy': 864, 'made-gang-sad': 864, 'made-shelf-calm': 864, 'made-shelf-moods': 864}

# sheet -> (columns, rows, [name-mood for each cell, left to right, top to bottom; None = not used])
SHEETS = {
    'yours-friggle': (3, 2, ['friggle-neutral', 'friggle-happy', None, 'friggle-sad', None, None]),
    'yours-pip-rhubarb-biggle-mermiggle': (3, 2, ['pip-neutral', 'rhubarb-neutral', 'biggle-neutral', 'mermiggle-neutral', None, None]),
    'yours-princess-tilly-chriggle-ilc-pep-cino': (3, 2, ['princess-neutral', 'tilly-neutral', 'chriggle-neutral', 'ilc-neutral', 'pep-neutral', 'cino-neutral']),
    'yours-fig-glitter': (3, 2, ['fig-neutral', 'glitter-neutral', None, None, 'fig-happy', 'glitter-happy']),
    # Froggle sits on Bobo, the dumpling she loves. Her own sheet (yours-froggle) was the model for it.
    'made-froggle-bobo': (3, 1, ['froggle-neutral', 'froggle-happy', 'froggle-sad']),
    'yours-zombiggle': (3, 3, ['zombiggle-neutral', 'zombiggle-happy', None, None, None, None, None, None, None]),
    # The three brothers together, and the frog-head keychain (from the owner's photo of it):
    'made-bros-frighead': (3, 2, ['frogbros-neutral', 'frogbros-happy', 'frogbros-sad', 'frighead-neutral', 'frighead-happy', 'frighead-sad']),
    # Friggle and Pip with Tiggle between them, for the Gentlefrogs chapter:
    'made-gentlefrogs': (3, 1, ['gentlefrogs-neutral', 'gentlefrogs-happy', 'gentlefrogs-sad']),
    # Fraggle and Zombiggle with Biggle between them, and Chriggle, ILC and Pep out carol singing:
    'made-badboys-carollers': (3, 2, ['badboys-neutral', 'badboys-happy', None, 'carollers-neutral', 'carollers-happy', 'carollers-sad']),
    # the Bad Boys' sad sticker, made again: the first gave Zombiggle a third eye
    'made-badboys-sad': (1, 1, ['badboys-sad']),
    # The royal three (from the owner's designs of Friggle, Biggle and Tiggle for another game) and the heap of frogs:
    'made-royals-heap': (3, 2, ['friggliarchy-neutral', 'friggliarchy-happy', 'friggliarchy-sad', None, None, None]),
    # the heap made again with every frog separate (in the first, faces ran into one another), in the style of the character stickers
    'made-heap': (3, 1, ['frogpocalypse-neutral', None, None]),
    # its other two moods, made from that first sticker so the same nine frogs sit in the same places
    'made-heap-moods': (2, 1, [None, 'frogpocalypse-sad']),
    # the happy one once more: in the sheet above several frogs cheered with a second pair of arms
    'made-heap-happy': (1, 1, ['frogpocalypse-happy']),
    # Gecko, from the owner's photo of the plush, with the tie-dye stickers as the model for the style.
    'made-gecko': (3, 1, ['gecko-neutral', 'gecko-happy', None]),
    # his curled-up sticker, made again so that his eyes sit in the bumps on top of his head
    'made-gecko-sad': (1, 1, ['gecko-sad']),
    # Jiggle Jaggle, the giant: Friggle's sheet was the model for him.
    'made-jiggle': (3, 1, ['jiggle-neutral', 'jiggle-happy', 'jiggle-sad']),
    # The player as a frog at each rank (js/ranks.js), red bob and pink glasses throughout: these go to art/rank.
    'made-ranks': (5, 2, ['tadpole', 'polliwog', 'froglet', 'hopper', 'lilyleaper', 'flycatcher', 'treefrog', 'bullfrog', 'guardian', 'frogprincess'], '..', 'rank'),
    # The four ranks above the Frog Princess, made with her sticker as the model.
    'made-ranks-2': (2, 2, ['frogqueen', 'frogempress', 'fairyfrogmother', 'froggoddess'], '..', 'rank'),
    # The group chapters: two chapters to a sheet, one row each (calm, happy, sad).
    'made-girlbosses-ogs': (3, 2, ['girlbosses-neutral', 'girlbosses-happy', 'girlbosses-sad', 'ogs-neutral', 'ogs-happy', 'ogs-sad']),
    'made-coffeeshop-littleones': (3, 2, ['coffeeshop-neutral', 'coffeeshop-happy', 'coffeeshop-sad', 'littleones-neutral', 'littleones-happy', 'littleones-sad']),
    'made-mythmagic-chill': (3, 2, [None, 'mythmagic-happy', None, 'chill-neutral', 'chill-happy', None]),
    # (on that sheet two of Myth & Magic's moods came out as three separate stickers, so those were made again as one group,
    # along with Learn to Chill's sad one)
    'made-mythmagic-chill-2': (3, 1, ['mythmagic-neutral', 'mythmagic-sad', 'chill-sad']),
    'made-impostor-surfsout': (3, 2, ['impostor-neutral', 'impostor-happy', 'impostor-sad', 'surfsout-neutral', 'surfsout-happy', 'surfsout-sad']),
    # Frog Hat (from the owner's photo of the hat) and Friggle in his first outfit (from a photo of it). On the sad hat a stray
    # second pair of eyes was painted out and lids were drawn on the real ones before the sheet was saved here.
    'made-froghat-retro': (3, 2, ['froghat-neutral', 'froghat-happy', 'froghat-sad', 'retro-neutral', 'retro-happy', 'retro-sad']),
    # Mr Frog (from the owner's plush, described in words) and Fraggle Friggle before he was dyed, with the name on his shop tag
    'made-mrfrog-original': (3, 2, ['mrfrog-neutral', 'mrfrog-happy', 'mrfrog-sad', 'original-neutral', 'original-happy', 'original-sad']),
    'made-village-frigglies': (3, 2, ['village-neutral', 'village-happy', 'village-sad', 'frigglies-neutral', 'frigglies-happy', 'frigglies-sad']),
    # The Exotic Frogs (a DLC): one row each. A gill line that looked like a second smile was painted out of the fish's face.
    # The sad Skelefrog's eyes sat below their bumps and Frobbit was more rabbit than frog, so those four were made again.
    'made-exotic': (3, 4, ['skelefrog-neutral', 'skelefrog-happy', None, 'froglien-neutral', 'froglien-happy', 'froglien-sad', None, None, None, 'reverse-neutral', 'reverse-happy', 'reverse-sad']),
    'made-exotic-2': (2, 2, ['skelefrog-sad', 'frobbit-neutral', 'frobbit-happy', 'frobbit-sad']),
    # Toadsie and Frorge, who are in love: their hair and glasses are those of the couple the game was made for, described in words.
    'made-exotic-3': (3, 2, ['toadsie-neutral', 'toadsie-happy', 'toadsie-sad', 'frorge-neutral', 'frorge-happy', 'frorge-sad']),
    # Ravenous Rabbits (a DLC): Rae Rabbit, the owner's own sheet, with all six of her moods in use.
    'yours-rae': (3, 2, ['rae-neutral', 'rae-happy', 'rae-angry', 'rae-sad', 'rae-smug', 'rae-shock']),
    # Life in the Corner (a DLC): the calm Pengin, Neko and Tonkatsu, their other moods, then Ebi and Big Pengin.
    'yours-corner': (2, 2, ['pengin-neutral', 'neko-neutral', None, 'tonkatsu-neutral']),
    'made-corner-moods': (3, 2, ['pengin-happy', 'neko-happy', 'tonkatsu-happy', 'pengin-sad', 'neko-sad', 'tonkatsu-sad']),
    'made-corner-ebi-bigpengin': (3, 2, ['ebi-neutral', 'ebi-happy', 'ebi-sad', 'bigpengin-neutral', 'bigpengin-happy', 'bigpengin-sad']),
    # Little Ebi, the baby, with Ebi's own stickers as the model
    'made-corner-little': (3, 1, ['littleebi-neutral', 'littleebi-happy', 'littleebi-sad']),
    # all of them on their shelf. In the moods' sheet the blob's blank face, the happy Ebi's fins and the happy Tonkatsu's
    # mouth were mended by hand before it was saved here.
    'made-shelf-calm': (1, 1, ['bookshelf-neutral']),
    'made-shelf-moods': (1, 2, ['bookshelf-happy', 'bookshelf-sad']),
    'made-sad-1': (3, 2, ['princess-sad', 'tilly-sad', 'chriggle-sad', 'ilc-sad', 'pep-sad', 'cino-sad']),
    'made-sad-2': (3, 2, ['pip-sad', 'rhubarb-sad', 'biggle-sad', 'mermiggle-sad', 'fig-sad', 'glitter-sad']),
    # Props for the sticker book: things to wear, and little objects and furniture. These go to art/prop.
    'made-props-wear': (4, 3, ['partyhat', 'tophat', 'crown', 'santahat', 'wizardhat', 'sunhat', 'cowboyhat', 'garland', 'sunglasses', 'bowtie', 'hairbow', 'scarf'], '..', 'prop'),
    'made-props-more': (4, 3, ['moustache', 'wings', 'wand', 'heartglasses', 'table', 'bed', 'throne', 'bench', 'icecream', 'apple', 'coffee', 'tree'], '..', 'prop'),
    'made-props-things': (4, 3, ['armchair', 'teaset', 'cake', 'balloons', 'present', 'plant', 'beachball', 'surfboard', 'duck', 'pumpkin', 'snowman', 'chest'], '..', 'prop'),
    # The Frigging Gang: all nineteen frogs (and Bobo) in one sticker. The calm one was made from the nineteen single
    # stickers pasted up in rows; the other two from the calm one, so that everybody keeps their place.
    'made-gang-calm': (1, 1, ['gang-neutral']),
    'made-gang-happy': (1, 1, ['gang-happy']),
    'made-gang-sad': (1, 1, ['gang-sad']),
    'made-fraggle-tiggle': (4, 2, ['fraggle-neutral', 'fraggle-happy', 'fraggle-sad', None, 'tiggle-neutral', 'tiggle-happy', 'tiggle-sad', 'zombiggle-sad']),
}

def stickers(im):
    """Yields (box, mask) for every sticker: the pieces of the sheet enclosed by a white border."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    white = a.min(axis=2) >= 236
    h, w = white.shape
    # background: flood from a frame added around the sheet, through everything that is not white.
    # Colours far from the sheet's own background stop it too, so that something drawn across a
    # border (a wisp of smoke from a lantern) cannot let the flood into the sticker.
    far = np.abs(a - a[2, 2]).sum(axis=2) > 90
    m = Image.fromarray(np.pad(np.where(white | far, 255, 0).astype(np.uint8), 1)).copy()  # a copy, so it can be drawn on
    ImageDraw.floodfill(m, (0, 0), 128)
    obj = np.asarray(m)[1:-1, 1:-1] != 128
    lab = Image.fromarray(np.where(obj, 255, 0).astype(np.uint8)).copy()
    out = []
    for _ in range(250):
        left = np.asarray(lab) == 255
        if not left.any(): break
        y, x = np.unravel_index(np.argmax(left), left.shape)
        ImageDraw.floodfill(lab, (int(x), int(y)), 7)
        piece = np.asarray(lab) == 7
        ys, xs = np.where(piece)
        out.append(((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), piece.copy()))
        ImageDraw.floodfill(lab, (int(x), int(y)), 0)
    return out

def cut(sheet):
    cols, rows, names, *where = SHEETS[sheet]
    out = os.path.join(OUT, *where)  # art/who, or a folder beside it
    os.makedirs(out, exist_ok=True)
    path = os.path.join(SRC, sheet + '.webp')
    if not os.path.exists(path): return print('missing', sheet)
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    cells = {}
    for box, piece in stickers(im):
        area = int(piece.sum())
        if area < 120: continue
        cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        cells.setdefault((min(rows - 1, int(cy * rows / h)), min(cols - 1, int(cx * cols / w))), []).append((area, box, piece))
    for i, name in enumerate(names):
        if not name: continue
        parts = sorted(cells.get((i // cols, i % cols), []), key=lambda p: -p[0])
        if not parts: print('  nothing found for', name); continue
        main = parts[0]
        # keep the frog and any small stickers that belong with it (sparkles, tears), not stray specks far away
        keep = [p for p in parts if p[0] >= main[0] * 0.004]
        mask = np.zeros((h, w), bool)
        for p in keep: mask |= p[2]
        ys, xs = np.where(mask)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        rgba = np.asarray(im).copy(); rgba[..., 3] = np.where(mask, 255, 0)
        s = Image.fromarray(rgba).crop(box)
        size = BIGGER.get(sheet, SIZE)
        k = (size - 8) / max(s.size)
        s = s.resize((max(1, round(s.width * k)), max(1, round(s.height * k))), Image.LANCZOS)
        tile = Image.new('RGBA', (size, size))
        tile.alpha_composite(s, ((size - s.width) // 2, (size - s.height) // 2))
        tile.save(os.path.join(out, name + '.webp'), quality=90 if size == SIZE else 84, method=6)
        print(' ', name, s.size, len(keep), 'pieces')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for sheet in SHEETS:
        if len(sys.argv) < 2 or sys.argv[1] in sheet: cut(sheet)
