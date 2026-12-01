#!/usr/bin/env python3
"""
SPELLKIN lexicon builder.

Reproducible pipeline that turns the raw open-source word data in data/raw/
into the compact payload the game inlines (data/out/lexicon.gz.b64) plus
human-readable word lists (data/out/*.txt, data/out/fields/*.txt).

Sources (see data/README.md for licences):
  raw/words_alpha.txt                  dwyl/english-words (MIT/Unlicense)  ~370k words
  raw/wordnet/package/dict/*           WordNet 3.1 via npm "wordnet-db"     meanings, senses, tag counts
  raw/AFINN-en-165.txt                 AFINN-165 (ODbL)                     connotation
  raw/google-20k.txt                   first20hours/google-10000-english    frequency rank
  raw/google-10000-english-no-swears.txt                                    frequency (function words)
  raw/badwords/package/array.js        npm "badwords" (MIT)                 profanity
  raw/ldnoobw-en.txt                   LDNOOBW (CC-BY 4.0)                  profanity
  blocklist.txt                        our own extra blocklist

Run:  python3 data/build_lexicon.py         (from the spellhowl/ folder or anywhere)
"""
import base64, gzip, json, os, re, sys
from collections import defaultdict

# Reproducible builds: set iteration order (which lemma an inflected form is filed under, which of
# two overlapping members wins) depends on Python's per-run string hash seed, so pin it.
if os.environ.get('PYTHONHASHSEED') != '0':
    os.environ['PYTHONHASHSEED'] = '0'
    os.execv(sys.executable, [sys.executable] + sys.argv)

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'raw')
WN = os.path.join(RAW, 'wordnet', 'package', 'dict')
OUT = os.path.join(HERE, 'out')
os.makedirs(os.path.join(OUT, 'fields'), exist_ok=True)

MIN_LEN, MAX_LEN = 3, 15
WORD_RE = re.compile(r'^[a-z]+$')

# WordNet lexicographer file names, indexed by lex_filenum (lexnames file is not shipped by wordnet-db).
LEXNAMES = ['adj.all', 'adj.pert', 'adv.all', 'noun.Tops', 'noun.act', 'noun.animal', 'noun.artifact',
            'noun.attribute', 'noun.body', 'noun.cognition', 'noun.communication', 'noun.event',
            'noun.feeling', 'noun.food', 'noun.group', 'noun.location', 'noun.motive', 'noun.object',
            'noun.person', 'noun.phenomenon', 'noun.plant', 'noun.possession', 'noun.process',
            'noun.quantity', 'noun.relation', 'noun.shape', 'noun.state', 'noun.substance', 'noun.time',
            'verb.body', 'verb.change', 'verb.cognition', 'verb.communication', 'verb.competition',
            'verb.consumption', 'verb.contact', 'verb.creation', 'verb.emotion', 'verb.motion',
            'verb.perception', 'verb.possession', 'verb.social', 'verb.stative', 'verb.weather', 'adj.ppl']

# ---------------------------------------------------------------------------------------------
# Semantic fields. Each root is (lemma, sense_number) in WordNet 3.1 noun sense order; a word
# belongs to the field when one of its noun senses has a root in its hypernym closure.
# 'lex' optionally admits a whole lexicographer file as "extra" membership.
# 'hint' is the short flavour text shown on the rule chip.
# ---------------------------------------------------------------------------------------------
FIELDS = {
    'creature':  dict(roots=[('animal', 1)], lex='noun.animal', hint='a living beast'),
    'food':      dict(roots=[('food', 2), ('foodstuff', 2), ('dish', 2), ('baked_goods', 1), ('produce', 1)],
                      lex='noun.food', exclude=[('beverage', 1)], hint='something to eat'),
    'bodypart':  dict(roots=[('body_part', 1)], lex='noun.body', hint='part of a body'),
    'colour':    dict(roots=[('chromatic_color', 1), ('achromatic_color', 1), ('color', 1)], hint='a hue or shade'),
    'weapon':    dict(roots=[('weapon', 1)], hint='made for battle'),
    'clothing':  dict(roots=[('clothing', 1), ('headdress', 1), ('footwear', 2)], hint='something worn'),
    'building':  dict(roots=[('building', 1), ('housing', 1), ('tower', 1), ('fortification', 1),
                             ('place_of_worship', 1), ('mercantile_establishment', 1), ('factory', 1), ('museum', 1)],
                      extra_roots=[('place_of_business', 1), ('station', 1)], hint='walls and a roof'),
    'drink':     dict(roots=[('beverage', 1), ('alcohol', 1)], hint='something to drink'),
    'bird':      dict(roots=[('bird', 1)], hint='feathered flier'),
    'tree':      dict(roots=[('tree', 1)], hint='trunk and crown'),
    'plant':     dict(roots=[('plant', 2)], hint='growing green things', all_extra=True),   # WordNet's species are many and obscure
    'flower':    dict(roots=[('flower', 1), ('flower', 2)], hint='bloom or blossom'),
    'feeling':   dict(roots=[('feeling', 1), ('emotion', 1)], lex='noun.feeling', hint='of the heart'),
    'vehicle':   dict(roots=[('vehicle', 1), ('craft', 2)], hint='it carries you'),
    'metal':     dict(roots=[('metallic_element', 1), ('alloy', 1)], hint='forged or mined'),
    'music':     dict(roots=[('musical_instrument', 1), ('music_genre', 1), ('musical_composition', 1), ('tune', 1),
                             ('song', 1), ('chord', 2), ('rhythm', 1)], hint='song and sound'),
    'water':     dict(roots=[('body_of_water', 1), ('precipitation', 3), ('wave', 1), ('water', 1), ('water', 2), ('water', 6),
                             ('ice', 1), ('ice', 2), ('fog', 1), ('mist', 1), ('dew', 1), ('tide', 1), ('flood', 1), ('well', 1)],
                      hint='wet and wild'),
    'fruit':     dict(roots=[('edible_fruit', 1), ('fruit', 1), ('berry', 1), ('berry', 2)], hint='sweet harvest'),
    'tool':      dict(roots=[('tool', 1), ('hand_tool', 1)], extra_roots=[('implement', 1)], hint='a maker\'s aid'),
    'furniture': dict(roots=[('furniture', 1), ('rug', 1), ('mirror', 1)], extra_roots=[('furnishing', 2)], hint='fills a room'),
    'gem':       dict(roots=[('gem', 2), ('precious_stone', 1), ('jewel', 1), ('jewelry', 1)], hint='glitters'),
    'myth':      dict(roots=[('imaginary_being', 1), ('mythical_being', 1), ('spiritual_being', 1),
                             ('mythical_monster', 1)], hint='legend and lore'),
    # added fields
    'bug':       dict(roots=[('insect', 1), ('arachnid', 1), ('worm', 1), ('myriapod', 1)], hint='creepy crawly'),
    'sealife':   dict(roots=[('fish', 1), ('crustacean', 1), ('mollusk', 1), ('cetacean', 1), ('coelenterate', 1),
                             ('echinoderm', 1)], hint='under the waves'),
    'vegetable': dict(roots=[('vegetable', 1), ('vegetable', 2)], hint='from the garden'),
    'sweet':     dict(roots=[('dessert', 1), ('confection', 1), ('candy', 1), ('cake', 3), ('pastry', 2), ('cookie', 1)],
                      hint='a sugary treat'),
    'sport':     dict(roots=[('sport', 1), ('athletic_game', 1)], hint='win the match'),
    'job':       dict(roots=[('skilled_worker', 1), ('professional', 1)], extra_roots=[('worker', 1)], hint='what people do'),
    'weather':   dict(roots=[('weather', 1), ('atmospheric_phenomenon', 1)], hint='sun, wind and rain'),
    'land':      dict(roots=[('geological_formation', 1), ('natural_elevation', 1)], hint='hill and dale'),
    'space':     dict(roots=[('celestial_body', 1), ('star', 1), ('planet', 1), ('planet', 3)], hint='among the stars'),
    'shape':     dict(roots=[('plane_figure', 1), ('solid', 3)], lex='noun.shape', hint='circle, square, star'),
    'dance':     dict(roots=[('dance', 3)], hint='step to the beat'),
    'game':      dict(roots=[('game', 1), ('game', 3), ('toy', 1), ('board_game', 1), ('card_game', 1)], hint='games and toys'),
    'family':    dict(roots=[('relative', 1)], hint='kith and kin'),
    'sound':     dict(roots=[('noise', 1), ('sound', 4)], hint='bang, buzz, boom'),
    'magic':     dict(roots=[('magic', 1), ('sorcery', 1), ('incantation', 1), ('potion', 1)], hint='spells and wonders'),
}

# ---------------------------------------------------------------------------------------------
# External category lists, used to widen the fields (and to admit everyday words the base list
# lacks, such as taco or latte). Err on the side of inclusion: a word any source puts in a field
# joins it (as extra); it is core when it is common and at least two sources agree.
#   raw/fields/wiktionary.json   Wiktionary topic categories (en:Colors, en:Insects, ...) crawled by
#                                data/fetch_wiktionary.py, CC BY-SA 4.0
#   raw/fields/corpora/*.json    dariusk/corpora category lists, CC0
#   curation.json "add"          hand lists per field
# ---------------------------------------------------------------------------------------------
CORPORA_MAP = {
    'animals_common': ['creature'], 'animals_collateral_adjectives': ['creature'], 'animals_dinosaurs': ['creature', 'myth'],
    'animals_dogs': ['creature'], 'animals_cats': ['creature'], 'animals_horses': ['creature'], 'animals_ponies': ['creature'],
    'animals_donkeys': ['creature'], 'animals_rabbits': ['creature'],
    'animals_birds_antarctica': ['bird', 'creature'], 'animals_birds_north_america': ['bird', 'creature'],
    'colors_crayola': ['colour'], 'colors_xkcd': ['colour'], 'colors_web_colors': ['colour'], 'colors_paints': ['colour'],
    'foods_fruits': ['fruit', 'food'], 'foods_vegetables': ['vegetable', 'food'], 'foods_breads_and_pastries': ['food'],
    'foods_condiments': ['food'], 'foods_herbs_n_spices': ['food'], 'foods_menuItems': ['food'], 'foods_pizzaToppings': ['food'],
    'foods_sandwiches': ['food'], 'foods_curds': ['food'], 'foods_sausages': ['food'], 'foods_hot_peppers': ['vegetable', 'food'],
    'foods_apple_cultivars': ['fruit'], 'foods_tea': ['drink'], 'foods_beer_styles': ['drink'], 'foods_iba_cocktails': ['drink'],
    'plants_flowers': ['flower'], 'music_instruments': ['music'], 'music_genres': ['music'],
    'materials_gemstones': ['gem'], 'materials_metals': ['metal'], 'materials_layperson-metals': ['metal'],
    'mythology_monsters': ['myth'], 'mythology_greek_monsters': ['myth'],
    'objects_clothing': ['clothing'], 'humans_bodyParts': ['bodypart'], 'humans_moods': ['feeling'],
    'humans_occupations': ['job'], 'sports_sports': ['sport'],
}
EXT_DIR = os.path.join(RAW, 'fields')

def _strings(o, out):
    if isinstance(o, str):
        out.append(o)
    elif isinstance(o, list):
        for v in o: _strings(v, out)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k.lower() in ('description', 'source', 'hex', 'url', 'rgb', 'notes'): continue
            _strings(v, out)

def load_external():
    """field -> {word: set(sources)}. Single lowercase words only; Wiktionary titles that are
    capitalised (proper nouns such as Mars) are skipped."""
    ext = defaultdict(lambda: defaultdict(set))
    wj = os.path.join(EXT_DIR, 'wiktionary.json')
    if os.path.exists(wj):
        for f, titles in json.load(open(wj)).items():
            for t in titles:
                if t[:1].islower() and WORD_RE.match(t): ext[f][t].add('wiktionary')
    for stem, fields in CORPORA_MAP.items():
        path = os.path.join(EXT_DIR, 'corpora', stem + '.json')
        if not os.path.exists(path): continue
        vals = []; _strings(json.load(open(path)), vals)
        for v in vals:
            w = v.strip().lower()
            if WORD_RE.match(w):
                for f in fields: ext[f][w].add('corpora')
    for f, c in json.load(open(os.path.join(HERE, 'curation.json'))).items():
        if f.startswith('_'): continue
        for w in c.get('add', '').split(): ext[f][w].add('curated')
    return ext

SENTIMENT_FIELDS = {
    'dark':   dict(hint='dark and ominous'),
    'bright': dict(hint='bright and joyful'),
}

# usage-domain synsets (";u" pointers) that mark a sense as offensive
OFFENSIVE_USAGE = [('ethnic_slur', 1), ('disparagement', 1), ('obscenity', 2), ('vulgarism', 1)]
OFFENSIVE_GLOSS = re.compile(r'\((?:ethnic slur|offensive|vulgar|obscene|derogatory)|offensive (?:term|name|word)'
                             r'|vulgar (?:term|slang)|obscene terms?|disparaging (?:term|name)|an offensive (?:term|name|word|way)')

# A few common irregular inflections that the suffix generator cannot produce.
IRREGULAR = '''men women children mice geese teeth feet oxen lice dice wolves knives lives wives leaves
loaves halves selves elves thieves shelves calves hooves scarves dwarves went gone ran sang sung rang rung
drank drunk swam swum flew flown knew known grew grown threw thrown blew blown drew drawn wore worn tore
torn bore borne swore sworn spoke spoken broke broken froze frozen chose chosen rode ridden wrote written
bit bitten hid hidden ate eaten fell fallen gave given took taken shook shaken saw seen forgot forgotten
began begun fought caught taught thought brought bought sought slept kept swept wept crept felt dealt
dreamt meant left lost sent spent bent lent built held told sold stood understood heard made paid laid said
found bound ground wound struck stuck stung swung hung clung flung spun won shone slid sprang strove wove
woven dove lay lain sat met fed led bled bred fled sped shot lit slain smote smitten trod trodden'''.split()

def read_lines(path):
    with open(path, encoding='utf-8', errors='replace') as f:
        return [l.rstrip('\n\r') for l in f]

# ---------------------------------------------------------------------------------------------
# 1. WordNet
# ---------------------------------------------------------------------------------------------
def parse_data(pos_file, pos_tag):
    """Returns {offset: dict(lex, words[(lemma,lowercase?)], ptrs[(sym, offset, pos)], gloss)}"""
    syn = {}
    for line in read_lines(os.path.join(WN, pos_file)):
        if not line or line.startswith('  '):
            continue
        head, _, gloss = line.partition(' | ')
        t = head.split()
        off, lexfn, wcnt = t[0], int(t[1]), int(t[3], 16)
        i = 4
        words = []
        for _ in range(wcnt):
            lemma = re.sub(r'\(.*\)$', '', t[i])  # strip adjective markers like (a)
            words.append(lemma)
            i += 2
        pcnt = int(t[i]); i += 1
        ptrs, der, pert = [], [], []
        for _ in range(pcnt):
            ptrs.append((t[i], t[i + 1], t[i + 2]))
            # word-level derivational / pertainym links (source word -> target word), e.g.
            # iridescent -> iridescence: kept so a field can take a member's word family
            if t[i] in ('+', '\\') and t[i + 3] != '0000':
                der.append((int(t[i + 3][:2], 16), (t[i + 2].replace('s', 'a'), t[i + 1]), int(t[i + 3][2:], 16)))
            # an adjective 'relating to' a noun (marine -> sea, avian -> bird): kept to find it from the noun
            if t[i] == '\\' and pos_tag == 'a' and t[i + 2] == 'n' and t[i + 3] != '0000':
                pert.append((int(t[i + 3][:2], 16), t[i + 1], int(t[i + 3][2:], 16)))
            i += 4
        syn[off] = dict(lex=LEXNAMES[lexfn], words=words, ptrs=ptrs, der=der, pert=pert, gloss=gloss.strip(), pos=pos_tag)
    return syn

print('Parsing WordNet 3.1 ...')
SYN = {}
for f, p in (('data.noun', 'n'), ('data.verb', 'v'), ('data.adj', 'a'), ('data.adv', 'r')):
    for off, s in parse_data(f, p).items():
        SYN[(p, off)] = s

# index.noun gives sense order (offsets listed by decreasing frequency)
def parse_index(fname, pos):
    idx = {}
    for line in read_lines(os.path.join(WN, fname)):
        if not line or line.startswith('  '):
            continue
        t = line.split()
        lemma, n_syn, p_cnt = t[0], int(t[2]), int(t[3])
        offs = t[4 + p_cnt + 2:]
        idx[lemma] = offs[:n_syn]
    return idx

IDX = {p: parse_index('index.' + n, p) for p, n in (('n', 'noun'), ('v', 'verb'), ('a', 'adj'), ('r', 'adv'))}

# index.sense: sense-level tag counts. ss_type 1 n, 2 v, 3 a, 4 r, 5 adj satellite
SS = {'1': 'n', '2': 'v', '3': 'a', '4': 'r', '5': 'a'}
TAG = defaultdict(int)          # (lemma, pos, offset) -> tag count
for line in read_lines(os.path.join(WN, 'index.sense')):
    t = line.split()
    if len(t) < 4:
        continue
    key, off, _sn, cnt = t
    lemma, _, rest = key.partition('%')
    TAG[(lemma, SS[rest[0]], off)] += int(cnt)

def root_offset(lemma, sense):
    return IDX['n'][lemma][sense - 1]

# words that appear in WordNet in lowercase form (anything only capitalised is a proper noun)
WN_LOWER = set()     # single-word, lowercase lemmas
WN_ANY = set()       # lowercased version of every single-word lemma
WN_CAP = set()       # words WordNet also knows capitalised (names: Martin, Oxford, Lisa)
WN_POS = defaultdict(set)
for (p, off), s in SYN.items():
    for w in s['words']:
        if '_' in w or '-' in w or "'" in w or '.' in w:
            continue
        WN_ANY.add(w.lower())
        if w != w.lower() and (s['lex'] in ('noun.person', 'noun.location') or any(q[0] == '@i' for q in s['ptrs'])):
            WN_CAP.add(w.lower())   # a person or place name
        if w == w.lower():
            WN_LOWER.add(w)
            WN_POS[w].add(p)

# hypernym closure for nouns
_closure = {}
def closure(off):
    if off in _closure:
        return _closure[off]
    _closure[off] = {off}          # guard cycles
    acc = {off}
    for sym, o2, p2 in SYN[('n', off)]['ptrs']:
        if sym in ('@', '@i') and p2 == 'n':
            acc |= closure(o2)
    _closure[off] = acc
    return acc

offensive_usage = {root_offset(l, s) for l, s in OFFENSIVE_USAGE}
def sense_offensive(s):
    if OFFENSIVE_GLOSS.search(s['gloss']):
        return True
    return any(sym == ';u' and o2 in offensive_usage for sym, o2, _ in s['ptrs'])

# senses of a lowercase lemma, in WordNet order, with tag counts and offensive flag
def senses(w):
    """Senses of a lowercase lemma, in WordNet order. Only synsets that list the word in lowercase
    count, so 'pacific' does not inherit 'Pacific' (the ocean)."""
    out = []
    for p in ('n', 'v', 'a', 'r'):
        rank = 0
        for off in IDX[p].get(w, []):
            s = SYN[(p, off)]
            if w not in s['words']:
                continue
            rank += 1
            out.append(dict(pos=p, off=off, rank=rank, tag=TAG.get((w, p, off), 0), syn=s))
    return out

# ---------------------------------------------------------------------------------------------
# 2. Frequency
# ---------------------------------------------------------------------------------------------
# measured frequency of every form (Zipf scale, see fetch_wordfreq.py): the main commonness signal
ZIPF = {}
with gzip.open(os.path.join(RAW, 'wordfreq_en.tsv.gz'), 'rt', encoding='utf-8') as _f:
    for _l in _f:
        _w, _z = _l.rstrip('\n').split('\t')
        ZIPF[_w] = float(_z)
TOP10K = {w.strip() for w in read_lines(os.path.join(RAW, 'google-10000-english-no-swears.txt')) if w.strip()}

# ---------------------------------------------------------------------------------------------
# 3. Safety
# ---------------------------------------------------------------------------------------------
bad = set()
bw = open(os.path.join(RAW, 'badwords', 'package', 'array.js')).read()
bad |= {w.lower() for w in re.findall(r'"([^"]+)"', bw)}
bad |= {l.strip().lower() for l in read_lines(os.path.join(RAW, 'ldnoobw-en.txt')) if l.strip()}
slurs, own_exact, section = set(), set(), ''
for l in read_lines(os.path.join(HERE, 'blocklist.txt')):
    l = l.strip().lower()
    if l.startswith('# ---'): section = l
    if not l or l.startswith('#'): continue
    if 'abbreviation' in section: own_exact.add(l)      # blocked exactly as written: 'com' must not block 'coming'
    elif 'slur' in section or 'always' in section: slurs.add(l)   # slurs and pure profanity: always blocked
    else: bad.add(l)

def endings(w):
    out = {w + 's', w + 'es', w + 'ed', w + 'ing'}
    if w.endswith('e'): out |= {w + 'd', w[:-1] + 'ing'}
    return out

def clean_sense(w):
    """Scrabble-style: a word with any inoffensive dictionary meaning stays (balls, cock, rape the plant)."""
    for x in {w, w[:-1], w[:-2], w[:-3], w[:-3] + 'e', w[:-2] + 'e'}:
        if x in WN_LOWER and any(not sense_offensive(sn['syn']) for sn in senses(x)):
            return True
    return False

BLOCK = set(own_exact)
for w in slurs:
    if WORD_RE.match(w): BLOCK |= {w} | endings(w)
for w in bad:
    if not WORD_RE.match(w): continue
    for f in {w} | endings(w):
        if not clean_sense(f): BLOCK.add(f)
# innocent words caught only by the automatic inflections above (fri + es -> fries)
BLOCK -= {'fries'}

# ---------------------------------------------------------------------------------------------
# 4. Dictionary acceptance
# ---------------------------------------------------------------------------------------------
VOWEL = re.compile(r'[aeiouy]')
TRIPLE = re.compile(r'(.)\1\1')
def junk(w):
    return (not WORD_RE.match(w) or not (MIN_LEN <= len(w) <= MAX_LEN) or not VOWEL.search(w)
            or TRIPLE.search(w) or w in BLOCK)

def inflections(w, pos):
    """Regular inflections of a lemma (over-generates; filtered against words_alpha later)."""
    out = set()
    cons = lambda c: c not in 'aeiou'
    def plural(x):
        if re.search(r'(s|x|z|ch|sh)$', x): return {x + 'es'}
        if x.endswith('y') and len(x) > 1 and cons(x[-2]): return {x[:-1] + 'ies'}
        r = {x + 's'}
        if x.endswith('f'): r.add(x[:-1] + 'ves')
        if x.endswith('fe'): r.add(x[:-2] + 'ves')
        if x.endswith('o'): r.add(x + 'es')
        return r
    if 'n' in pos or 'v' in pos:
        out |= plural(w)
    if 'v' in pos:
        if w.endswith('e'):
            out |= {w + 'd', w[:-1] + 'ing'}
        elif w.endswith('y') and cons(w[-2]):
            out |= {w[:-1] + 'ied', w + 'ing'}
        else:
            out |= {w + 'ed', w + 'ing'}
            if len(w) >= 3 and cons(w[-1]) and not cons(w[-2]) and cons(w[-3]) and w[-1] not in 'wxy':
                out |= {w + w[-1] + 'ed', w + w[-1] + 'ing'}
        if w.endswith('ie'):
            out.add(w[:-2] + 'ying')
    if 'a' in pos:
        if w.endswith('e'):
            out |= {w + 'r', w + 'st'}
        elif w.endswith('y') and cons(w[-2]):
            out |= {w[:-1] + 'ier', w[:-1] + 'iest'}
        else:
            out |= {w + 'er', w + 'est'}
            if len(w) >= 3 and cons(w[-1]) and not cons(w[-2]) and cons(w[-3]):
                out |= {w + w[-1] + 'er', w + w[-1] + 'est'}
    return out

print('Building dictionary ...')
ALPHA = {w.strip() for w in read_lines(os.path.join(RAW, 'words_alpha.txt'))}
# word-game dictionaries: Wordnik's open word-game list (MIT, includes modern words such as blog,
# selfie, podcast) and ENABLE (public domain). They admit words WordNet lacks (avast, ahoy, yikes,
# whoever, congrats) and irregular forms (arose, withdrew, larvae).
GAME = {l.strip().strip('"').lower() for l in read_lines(os.path.join(RAW, 'wordnik-wordlist.txt')) if l.strip()}
GAME |= {l.strip().lower() for l in read_lines(os.path.join(RAW, 'enable1.txt')) if l.strip()}
EXTRA = {w for l in read_lines(os.path.join(HERE, 'extra_words.txt')) if not l.startswith('#') for w in l.split()}
GAME |= EXTRA
ENABLE = {l.strip().lower() for l in read_lines(os.path.join(RAW, 'enable1.txt')) if l.strip()}
WORDNIK_ONLY = GAME - ENABLE - EXTRA
MODERN = {w for l in read_lines(os.path.join(HERE, 'modern_words.txt')) if not l.startswith('#') for w in l.split()}
BRANDS = {w for l in read_lines(os.path.join(HERE, 'brands.txt')) if not l.startswith('#') for w in l.split()}
NOT_COMMON = {w for l in read_lines(os.path.join(HERE, 'not_common.txt')) if not l.startswith('#') for w in l.split()}
# first and last names (dariusk/corpora, CC0): valid where a word list has them (kelly, morgan), never 'well known'
NAMES = {l.strip() for l in read_lines(os.path.join(RAW, 'names.txt')) if l.strip() and not l.startswith('#')}
for f, k in (('humans_firstNames.json', 'firstNames'), ('humans_lastNames.json', 'lastNames')):
    fp = os.path.join(RAW, 'fields', 'corpora', f)
    if os.path.exists(fp): NAMES |= {n.lower() for n in json.load(open(fp, encoding='utf-8'))[k]}

LEMMA_OF = {}   # inflected form -> lemma
for w in WN_LOWER:
    for f in inflections(w, WN_POS[w]):
        if f not in WN_LOWER:
            LEMMA_OF.setdefault(f, w)

# lemmas whose every sense is offensive (or whose primary sense is) are dropped
offensive_words = set()
for w in WN_LOWER:
    ss = senses(w)
    if not ss:
        continue
    flags = [sense_offensive(s['syn']) for s in ss]
    primary = max(ss, key=lambda s: (s['tag'], -s['rank']))
    if all(flags):   # Scrabble-style: only words with no inoffensive meaning at all
        offensive_words.add(w)

# irregular forms -> base word (froze -> freeze, mice -> mouse), so they are as familiar as their base
EXC = dict(p.split(':') for p in '''men:man women:woman children:child mice:mouse geese:goose teeth:tooth feet:foot oxen:ox
lice:louse wolves:wolf knives:knife lives:life wives:wife leaves:leaf loaves:loaf halves:half selves:self elves:elf
thieves:thief shelves:shelf calves:calf hooves:hoof scarves:scarf dwarves:dwarf went:go gone:go ran:run sang:sing
sung:sing rang:ring rung:ring drank:drink drunk:drink swam:swim swum:swim flew:fly flown:fly knew:know known:know
grew:grow grown:grow threw:throw thrown:throw blew:blow blown:blow drew:draw drawn:draw wore:wear worn:wear tore:tear
torn:tear bore:bear borne:bear swore:swear sworn:swear spoke:speak spoken:speak broke:break broken:break froze:freeze
frozen:freeze chose:choose chosen:choose rode:ride ridden:ride wrote:write written:write bit:bite bitten:bite hid:hide
hidden:hide ate:eat eaten:eat fell:fall fallen:fall gave:give given:give took:take taken:take shook:shake shaken:shake
saw:see seen:see forgot:forget forgotten:forget began:begin begun:begin fought:fight caught:catch taught:teach
thought:think brought:bring bought:buy sought:seek slept:sleep kept:keep swept:sweep wept:weep crept:creep felt:feel
dealt:deal dreamt:dream meant:mean left:leave lost:lose sent:send spent:spend bent:bend lent:lend built:build held:hold
told:tell sold:sell stood:stand understood:understand heard:hear made:make paid:pay laid:lay said:say found:find
bound:bind ground:grind wound:wind struck:strike stuck:stick stung:sting swung:swing hung:hang clung:cling flung:fling
spun:spin won:win shone:shine slid:slide sprang:spring strove:strive wove:weave woven:weave dove:dive lain:lie sat:sit
met:meet fed:feed led:lead bled:bleed bred:breed fled:flee sped:speed shot:shoot lit:light slain:slay smote:smite
smitten:smite trod:tread trodden:tread drove:drive driven:drive stole:steal stolen:steal woke:wake woken:wake
shrank:shrink shrunk:shrink sank:sink sunk:sink'''.split())

accepted = {}
reasons = defaultdict(int)
for w in ALPHA:
    if junk(w):
        reasons['junk/blocked'] += 1
        continue
    if w in WN_LOWER:
        if w in offensive_words and not clean_sense(w):   # 'screwing' is also just a form of 'screw'
            reasons['offensive'] += 1
            continue
        accepted[w] = w
    elif w in LEMMA_OF:
        if LEMMA_OF[w] in offensive_words or LEMMA_OF[w] in BLOCK:
            reasons['offensive'] += 1
            continue
        accepted[w] = LEMMA_OF[w]
    elif w in IRREGULAR:
        accepted[w] = w
    elif w in TOP10K and w not in WN_ANY and w not in NAMES and w not in BRANDS:
        # function words (with, from, their, ...) that WordNet does not cover
        accepted[w] = w
    else:
        reasons['not in WordNet / frequency list'] += 1
for w in IRREGULAR + ['their', 'there', 'these', 'those', 'whose', 'which', 'whom']:
    if not junk(w):
        accepted.setdefault(w, w)

def game_lemma(w):
    """Best guess at the base word of a form only the word-game lists know."""
    if w in LEMMA_OF: return LEMMA_OF[w]
    if w in EXC: return EXC[w]
    if w.endswith('men') and w[:-3] + 'man' in accepted: return w[:-3] + 'man'           # fishermen
    for a, b in (('ies', 'y'), ('ies', 'ie'), ('es', ''), ('s', '')):                     # aunties, smoothies
        if len(w) > len(a) + 2 and w.endswith(a) and w[:-len(a)] + b in accepted: return w[:-len(a)] + b
    for k in sorted(EXC, key=len, reverse=True):                                        # withdrew, underwent
        if len(k) >= 3 and w.endswith(k) and len(w) > len(k) + 1 and w[:-len(k)] + EXC[k] in accepted:
            return w[:-len(k)] + EXC[k]
    for a, b in (('ae', 'a'), ('i', 'us'), ('ses', 'sis'), ('a', 'on'), ('a', 'um')):       # larvae, fungi, crises, phenomena
        if w.endswith(a) and w[:-len(a)] + b in accepted: return w[:-len(a)] + b
    return w

def proper_noun(w):
    """Only Wordnik lists it and it is a name, a place or a brand (york, tina, pepsi): Scrabble rules say no."""
    if w not in WORDNIK_ONLY or w in MODERN or w in EXTRA or w in WN_LOWER: return False
    return w in NAMES or w in WN_ANY or w in BRANDS

game_added = 0
for w in sorted(GAME):
    if w in accepted or junk(w):
        continue
    if proper_noun(w) or proper_noun(game_lemma(w)):
        reasons['proper noun (name, place, brand)'] += 1
        continue
    lem = game_lemma(w)
    if lem in offensive_words or lem in BLOCK:
        reasons['offensive'] += 1
        continue
    accepted[w] = lem if lem in accepted or lem == w else w
    game_added += 1
print(f'  admitted {game_added} words from the word-game lists (Wordnik, ENABLE, extra_words.txt)')
# Scrabble rules, whichever route let it in: a name, place or brand only Wordnik lists is not a word
dropped = [w for w in accepted if (proper_noun(w) or (w in BRANDS and w not in WN_LOWER)) and w not in ENABLE and w not in IRREGULAR]
for w in dropped: del accepted[w]
reasons['proper noun (name, place, brand)'] += len(dropped)
# everyday words the base list lacks, admitted because a category source vouches for them
EXT = load_external()
admitted = 0
for f, ws in EXT.items():
    for w, srcs in ws.items():
        if w in accepted or junk(w): continue
        # a corpora-only word must also be in dwyl; Wiktionary and the hand lists are dictionaries in their own right
        if w in ALPHA or w in GAME or srcs & {'wiktionary', 'curated'}:
            if w in WN_ANY and w not in WN_LOWER and 'curated' not in srcs: continue   # WordNet knows it only capitalised: a proper noun
            accepted[w] = w; admitted += 1
            for pl in inflections(w, {'n'}):
                if (pl in ALPHA or pl in GAME) and pl not in accepted and not junk(pl): accepted[pl] = w
print(f'  admitted {admitted} words from category sources')
EXT_WORDS = {w for ws in EXT.values() for w in ws}
CURATED_WORDS = {w for ws in EXT.values() for w, src in ws.items() if 'curated' in src}
WORDS = sorted(accepted)
INDEX = {w: i for i, w in enumerate(WORDS)}
print(f'  {len(WORDS)} words accepted; rejected: {dict(reasons)}')

# ---------------------------------------------------------------------------------------------
# 5. Commonness tier: 0 = very common ... 5 = obscure
# ---------------------------------------------------------------------------------------------
def total_tag(w):
    return sum(s['tag'] for s in senses(w))


TAGSUM = {}
def tier(w):
    """Commonness from measured frequency of the form itself (wordfreq Zipf), so 'crickets',
    'happier' and 'went' are common because people use them, while 'underer', 'waitings' and
    'possiblest' are not. Two borrowings: an irregular form is as familiar as its base (froze/freeze),
    and a regular plural is as familiar as its noun when the plural is in real use and not far
    rarer than the singular (tangerines/tangerine yes; youngs/young no)."""
    lem = accepted[w]
    t = tier_own(w, lem)
    zw = ZIPF.get(w, 0.0)
    if w in EXC and EXC[w] in accepted and accepted[EXC[w]] == EXC[w] and zw >= 2.0:
        t = min(t, tier_own(EXC[w], EXC[w]))
    if lem != w and lem in accepted and accepted[lem] == lem and w in inflections(lem, {'n'}) \
            and ('n' in WN_POS.get(lem, ()) or lem in EXT_WORDS):
        if zw >= 1.5 and ZIPF.get(lem, 0.0) - zw <= 1.0:
            t = min(t, tier_own(lem, lem))
    return t

def ztier(z):
    return 0 if z >= 4.5 else 1 if z >= 3.8 else 2 if z >= 3.2 else 3 if z >= 2.5 else 4 if z >= 1.5 else 5

# function words WordNet does not cover; any other word WordNet lacks (biol, bool, lisa) is not
# treated as well known however often it appears on the web
FUNCTION = set('''a an the and or but nor so yet if then than that this these those there their theirs
they them we us our ours you your yours he him his she her hers it its i me my mine who whom whose which
what when where why how with without within from into onto upon about above below over under after
before since until till of off on in out to for by at as up down via per among amongst between through
throughout toward towards against along across around behind beyond beside besides despite during except
inside outside near unlike would could should shall will can may might must does did done doing has had
having have was were been being are is am also just very too quite rather each every either neither
both some any many much more most less least few fewer several such own other another same whether
while although though because unless whereas wherever whenever however whatever whoever whichever
whom yourself yourselves myself ourselves himself herself itself themselves'''.split())

# verbs whose past is irregular: a generated regular past ('freezed') borrows nothing from them
IRREG_BASES = set('''freeze run sing ring drink swim fly know grow throw blow draw wear tear bear swear speak break choose
ride write bite hide eat fall give take shake see forget begin fight catch teach think bring buy seek sleep keep sweep
weep creep feel deal mean leave lose send spend bend lend build hold tell sell stand understand hear make pay lay say
find bind grind wind strike stick sting swing hang cling fling spin win slide spring strive weave lie sit meet feed lead
bleed breed flee speed shoot slay smite tread go come become do have get put cut let set hit hurt cost shut spread read
quit drive steal wake arise forbid forgive mistake overtake shrink stink sink slink'''.split())

def tier_own(w, lem):
    """0 = top ~2.7k forms (Zipf >= 4.5), 1 = >= 3.8, 2 = >= 3.2 (about the 18k forms people use most),
    3 = >= 2.5 (known, a little rarer: lilac, sleigh, trowel), 4 = >= 1.5, 5 = rarer."""
    if lem not in WN_ANY and w not in WN_ANY and w not in FUNCTION and w not in EXC and lem not in EXT_WORDS and w not in GAME:
        return 4
    if w in NAMES and w not in WN_LOWER and lem not in WN_LOWER and w not in FUNCTION and w not in EXTRA \
            and w not in MODERN and lem not in CURATED_WORDS:
        return 4 if ZIPF.get(w, 0) >= 1.5 else 5   # kelly, morgan, garth: valid, never 'well known'
    if lem not in TAGSUM:
        TAGSUM[lem] = total_tag(lem)
    tg = TAGSUM[lem]
    z = ZIPF.get(w, 0.0)
    # a word WordNet mostly knows as a name (Martin, Oxford) does not borrow the name's frequency
    if lem in WN_CAP and tg < 2 and w not in FUNCTION:
        z = 0.0
    if z == 0.0:
        if w == lem and lem in CURATED_WORDS: return 3   # hand-listed, no data; its unused forms get nothing
        return 4 if tg >= 1 else 5
    t = ztier(z)
    # vouched for only by a category list (cohen is mostly a surname): never 'well known' on its own
    if lem not in WN_ANY and w not in FUNCTION and w not in EXC and lem not in CURATED_WORDS and w not in GAME:
        t = max(t, 3)
    # the hand lists hold everyday words for their field (pinecone, gumdrop): at least 'known'
    # only Wordnik lists it: may be a name, brand or place (york, pepsi) unless hand-checked as modern
    if w in WORDNIK_ONLY and lem not in WN_LOWER and w not in MODERN and lem not in CURATED_WORDS and w not in FUNCTION:
        t = max(t, 3)
    # a word-list word WordNet knows only capitalised is a proper noun (york, gloria, texas): valid, not well known
    if w in GAME and w not in WN_LOWER and lem not in WN_LOWER and (w in WN_ANY or lem in WN_ANY) \
            and w not in FUNCTION and w not in EXTRA and w not in MODERN and lem not in CURATED_WORDS:
        t = max(t, 4)
    if w in NOT_COMMON:
        t = max(t, 4)
    if w == lem and lem in CURATED_WORDS and z >= 1.5:
        t = min(t, 3)
    return t

TIER = [tier(w) for w in WORDS]
print('  tiers:', {t: TIER.count(t) for t in range(6)})

# ---------------------------------------------------------------------------------------------
# 6. Semantic fields
# ---------------------------------------------------------------------------------------------
print('Building semantic fields ...')
FIELD_OUT = {}
ALL_SENSES = {w: senses(w) for w in WN_LOWER if w in INDEX}
lemma_senses = {w: [x for x in ss if x['pos'] == 'n'] for w, ss in ALL_SENSES.items()}

def check_root(l, s):
    return root_offset(l, s)

for name, spec in FIELDS.items():
    roots = {check_root(l, s) for l, s in spec['roots']}
    xroots = {check_root(l, s) for l, s in spec.get('extra_roots', [])}
    excl = {check_root(l, s) for l, s in spec.get('exclude', [])}
    core, extra = set(), set()
    for w, ss in lemma_senses.items():
        if not ss:
            continue
        allss = ALL_SENSES[w]
        maxtag_all = max(x['tag'] for x in ss)            # noun senses only
        other_tag = sum(x['tag'] for x in allss if x['pos'] != 'n')
        noun_tag = sum(x['tag'] for x in ss)
        best = None   # best (lowest-rank) sense that falls under a root
        lexmatch = False
        for x in ss:
            cl = closure(x['off'])
            if cl & excl:
                continue
            if cl & roots:
                if best is None or x['rank'] < best['rank']:
                    best = x
            elif cl & xroots or (spec.get('lex') and x['syn']['lex'] == spec['lex']):
                lexmatch = True
        if best is None and not lexmatch:
            continue
        if spec.get('all_extra') and (best is None or best['rank'] > 1):
            continue   # a looser field: only words whose main sense belongs to it
        t = TIER[INDEX[w]]
        prominent = False
        if best is not None:
            if maxtag_all == 0:
                # no usage data: trust only a dominant first noun sense of a nearly monosemous noun
                prominent = best['rank'] == 1 and len(ss) <= 2 and len(allss) == len(ss)
            else:
                prominent = best['rank'] <= 3 and best['tag'] >= max(1, 0.3 * maxtag_all)
                prominent = prominent or (best['rank'] == 1 and best['tag'] >= 0.3 * maxtag_all)
                # mostly used as a verb/adjective ('keen', 'shot'): not a clear example, except colours
                if name != 'colour' and noun_tag * 4 < other_tag and best['tag'] < 3:
                    prominent = False
        known = t <= 3 or (t == 4 and len(ss) <= 2)
        if prominent and known and not spec.get('all_extra'):
            core.add(w)
        else:
            extra.add(w)
    # regular plurals of members count too (players will type them): a plural of a clear member is
    # itself a clear member when it is familiar, otherwise extra
    for w in list(core | extra):
        for f in inflections(w, {'n'}):
            if f in INDEX and accepted.get(f) == w and f not in core:
                if w in core and TIER[INDEX[f]] <= 3: core.add(f); extra.discard(f)
                else: extra.add(f)
    FIELD_OUT[name] = (core, extra - core)

# ---------------------------------------------------------------------------------------------
# FEELING: WordNet files feelings under noun.feeling, but players also name feelings with
# adjectives (happy, afraid) and with nouns WordNet files as cognition or state (doubt, trust,
# curiosity, bliss). So: curated seeds, plus every adjective WordNet links (derivation '+' /
# attribute '=' / pertainym) to a feeling noun, plus close synonyms of the seeds.
# ---------------------------------------------------------------------------------------------
FEELING_SEEDS = set("""
doubt trust distrust mistrust curiosity curious bliss courage suspicion certainty uncertainty confidence
calm calmness boredom bored confused confusion loneliness lonely homesick homesickness nostalgic
happy happiness sad sadness angry anger afraid scared frightened fearful fear glad gladness upset
nervous nervousness anxious anxiety jealous jealousy envious envy proud pride ashamed shame guilty
guilt grateful gratitude hopeful hope hopeless despair joyful joy cheerful gloomy miserable misery
content contentment delighted delight excited excitement thrilled eager eagerness worried worry
tender tenderness fond fondness love loving hate hatred furious fury rage resentful resentment
bitter bitterness grief grieving sorrow sorrowful regret remorse relief relieved surprise surprised
amazed amazement awe wonder disgust disgusted embarrassed embarrassment shy shyness brave bravery
peaceful serene serenity restless longing yearning lust desire passion pity sympathy compassion
kindness affection adoration devotion loyalty admiration contempt scorn spite dread panic terror
horror melancholy wistful pensive weary tired lonesome hurt heartbreak heartache sentimental moody
grumpy irritated annoyed annoyance frustrated frustration impatient impatience satisfied satisfaction
disappointed disappointment hostile hostility gentle humble humility smug arrogant arrogance
""".split())

def feeling_expand():
    core, extra = set(), set()
    fc, fx = FIELD_OUT['feeling']
    feel_nouns = {w for w in fc | fx if w in WN_LOWER}
    for w in FEELING_SEEDS:
        if w in INDEX:
            core.add(w)
    # adjectives linked to CORE feeling nouns (happiness -> happy, anger -> angry), counted only
    # when that sense is the adjective's own main meaning
    core_nouns = {w for w in fc if w in WN_LOWER} | {w for w in FEELING_SEEDS if 'n' in WN_POS.get(w, set())}
    for (p, off), syn in SYN.items():
        if p != 'a':
            continue
        if not any(sym in ('+', '=') and p2 == 'n' and (p2, o2) in SYN and any(l.lower() in core_nouns for l in SYN[(p2, o2)]['words'])
                   for sym, o2, p2 in syn['ptrs']):
            continue
        for lem in syn['words']:
            lem = re.sub(r'\(.*\)$', '', lem)
            own = IDX['a'].get(lem, [])
            if lem == lem.lower() and lem in INDEX and own and own[0] == off:
                extra.add(lem)
    # synonyms of ADJECTIVE seeds in their main sense (afraid -> frightened); nouns are not
    # expanded because their first sense often drifts (content -> contents, hurt -> injury)
    for w in FEELING_SEEDS:
        offs = IDX['a'].get(w, [])
        if not offs:
            continue
        for lem in SYN[('a', offs[0])]['words']:
            lem = re.sub(r'\(.*\)$', '', lem)
            own = IDX['a'].get(lem, [])
            if lem == lem.lower() and lem in INDEX and own and own[0] == offs[0]:
                extra.add(lem)
    # plurals / inflections of nouns count as extra
    for w in list(core | extra):
        for f in inflections(w, {'n'}):
            if f in INDEX and accepted.get(f) == w:
                extra.add(f)
    return core, extra

_fc, _fx = feeling_expand()
FEELING_DROP = set('only sole lone solitary contents injury essential'.split())
_fx -= FEELING_DROP
FIELD_OUT['feeling'] = (FIELD_OUT['feeling'][0] | _fc, (FIELD_OUT['feeling'][1] | _fx) - (FIELD_OUT['feeling'][0] | _fc))
for w in ('doubt', 'happy', 'sad', 'angry', 'afraid', 'lonely', 'curious', 'trust', 'bliss', 'jealous', 'nervous', 'proud', 'calm'):
    assert w in FIELD_OUT['feeling'][0] | FIELD_OUT['feeling'][1], f'{w} should be a feeling'

# A word only Wiktionary puts in a field must have at least one WordNet sense of the right broad kind
# (lexicographer file), so category drift such as 'bean' under body parts or 'energy' under games is
# kept out. Words WordNet does not know at all are let through (they are the new words).
LEX_OK = {
    'creature': {'noun.animal'}, 'food': {'noun.food', 'noun.plant'}, 'bodypart': {'noun.body', 'noun.animal'},
    'colour': {'noun.attribute', 'adj.all'}, 'weapon': {'noun.artifact'}, 'clothing': {'noun.artifact'},
    'building': {'noun.artifact', 'noun.location'}, 'drink': {'noun.food'}, 'bird': {'noun.animal'}, 'tree': {'noun.plant'}, 'plant': {'noun.plant'},
    'flower': {'noun.plant'}, 'feeling': {'noun.feeling', 'noun.state', 'noun.attribute', 'noun.cognition', 'adj.all', 'verb.emotion'},
    'vehicle': {'noun.artifact'}, 'metal': {'noun.substance', 'noun.artifact'}, 'music': {'noun.artifact', 'noun.communication', 'noun.act', 'noun.attribute'},
    'water': {'noun.object', 'noun.location', 'noun.substance', 'noun.phenomenon', 'noun.artifact'}, 'fruit': {'noun.food', 'noun.plant'},
    'tool': {'noun.artifact'}, 'furniture': {'noun.artifact'}, 'gem': {'noun.artifact', 'noun.substance'},
    'myth': {'noun.person', 'noun.animal', 'noun.Tops', 'noun.cognition'}, 'bug': {'noun.animal'}, 'sealife': {'noun.animal', 'noun.food'},
    'vegetable': {'noun.food', 'noun.plant'}, 'sweet': {'noun.food'}, 'sport': {'noun.act'}, 'job': {'noun.person'},
    'weather': {'noun.phenomenon', 'noun.state', 'noun.attribute', 'adj.all', 'verb.weather'}, 'land': {'noun.object', 'noun.location'},
    'space': {'noun.object'}, 'shape': {'noun.shape', 'noun.artifact', 'noun.attribute'}, 'dance': {'noun.act'},
    'game': {'noun.act', 'noun.artifact'}, 'family': {'noun.person'},
    'sound': {'noun.event', 'noun.attribute', 'noun.phenomenon', 'noun.communication', 'noun.act', 'verb.perception', 'verb.communication', 'verb.contact', 'verb.motion', 'verb.change'},
    'magic': {'noun.act', 'noun.cognition', 'noun.artifact', 'noun.person', 'noun.communication'},
}
def lex_fits(w, field):
    ok = LEX_OK.get(field)
    lem = accepted.get(w, w)
    ss = ALL_SENSES.get(lem) or ALL_SENSES.get(w)
    if not ok or not ss: return True
    return any(x['syn']['lex'] in ok for x in ss)

# widen every field with the external category sources (see load_external)
for name in FIELDS:
    core, extra = FIELD_OUT[name]
    before = len(core) + len(extra)
    for w, srcs in EXT.get(name, {}).items():
        if w not in INDEX or w in core: continue
        if srcs == {'wiktionary'} and w not in extra and not lex_fits(w, name): continue
        agree = len(srcs) + (1 if w in extra else 0)
        if TIER[INDEX[w]] <= 3 and agree >= 2: core.add(w); extra.discard(w)
        else: extra.add(w)
        for pl in inflections(w, {'n'}):
            if pl in INDEX and accepted.get(pl) == w and pl not in core:
                if w in core and TIER[INDEX[pl]] <= 3: core.add(pl); extra.discard(pl)
                else: extra.add(pl)
    print(f'  {name}: +{len(core) + len(extra) - before} from category sources')

# hand curation of core lists (data/curation.json)
CUR = json.load(open(os.path.join(HERE, 'curation.json')))
for name, c in CUR.items():
    if name.startswith('_'):
        continue
    core, extra = FIELD_OUT[name]
    for w in c.get('drop', '').split():
        if w in core:
            core.discard(w); extra.add(w)
    for w in c.get('add', '').split():
        if w in INDEX:
            core.add(w); extra.discard(w)
            for pl in inflections(w, {'n'}):
                if pl in INDEX and accepted.get(pl) == w: core.add(pl); extra.discard(pl)
        else:
            print(f'  curation: {w!r} ({name}) not in dictionary')

# ---------------------------------------------------------------------------------------------
# Topical layer (data/topics.json). A field means 'anything to do with X', not only 'a kind of X':
# TREE takes leaf, bark, branch, acorn and forest as well as oak and pine. Three sources:
#   1. hand-picked topic words  -> clear members (core)
#   2. WordNet meronyms (parts, substances, members) of the field's roots and of its members: a
#      tree's trunk and crown, a bird's wing and beak, a flower's petal  -> core when known, else extra
#   3. senses whose WordNet definition mentions the topic ('acorn: fruit of the oak tree', 'bark:
#      tough covering of the woody stems ... of trees')  -> looser members (extra)
# ---------------------------------------------------------------------------------------------
TOPICS = {k: v for k, v in json.load(open(os.path.join(HERE, 'topics.json'))).items() if not k.startswith('_')}
# broad kinds of word a topic may also take, beyond the field's own (LEX_OK): the stuff and places of trees,
# the bodies of animals, the qualities of weather...
TOPIC_LEX = {
    'tree': {'noun.substance', 'noun.object', 'noun.location'}, 'plant': {'noun.substance', 'noun.object', 'noun.location', 'noun.food'},
    'flower': {'noun.substance'}, 'bird': {'noun.body', 'noun.artifact'}, 'creature': {'noun.body', 'noun.group', 'noun.location'},
    'bug': {'noun.body', 'noun.artifact', 'noun.group'}, 'sealife': {'noun.body', 'noun.object', 'noun.location'},
    'bodypart': {'noun.substance'}, 'food': {'noun.artifact', 'noun.act', 'adj.all'}, 'drink': {'noun.artifact', 'noun.substance'},
    'water': {'noun.act', 'adj.all'}, 'weather': {'noun.object', 'noun.time'}, 'land': {'noun.substance'},
    'space': {'noun.phenomenon', 'noun.artifact', 'noun.location', 'adj.pert'}, 'music': {'noun.person', 'noun.event'},
    'sport': {'noun.artifact', 'noun.person', 'noun.event', 'noun.location'}, 'game': {'noun.person'}, 'dance': {'noun.person', 'noun.event'},
    'magic': {'noun.act', 'noun.artifact', 'noun.person', 'noun.cognition'}, 'myth': {'noun.artifact', 'noun.communication'},
    'job': {'noun.act', 'noun.artifact'}, 'family': {'noun.group', 'noun.state', 'noun.act'}, 'gem': {'noun.artifact'},
    'metal': {'noun.artifact'}, 'vehicle': {'noun.act', 'noun.person'}, 'clothing': {'noun.substance', 'noun.artifact'},
    'colour': {'noun.substance', 'noun.artifact'}, 'sound': {'noun.artifact'}, 'shape': {'noun.object'}, 'sweet': {'noun.artifact'},
    'fruit': {'noun.food', 'noun.plant'}, 'vegetable': {'noun.food', 'noun.plant'},
}
LIVING = {'tree', 'plant', 'flower', 'fruit', 'vegetable', 'bird', 'creature', 'bug', 'sealife'}
# for a few topics the field's own kinds are too wide for these looser passes
TOPIC_LEX_ONLY = {
    'bodypart': {'noun.body'}, 'creature': {'noun.animal', 'noun.body'}, 'bird': {'noun.animal', 'noun.body'},
    'water': {'noun.object', 'noun.location', 'noun.phenomenon', 'noun.artifact', 'noun.act'},
    'tree': {'noun.plant', 'noun.object', 'noun.location', 'noun.substance'}, 'flower': {'noun.plant'},
}
GLOSS_WORDS = {}
for key, syn in SYN.items():
    GLOSS_WORDS[key] = set(re.findall(r'[a-z]+', syn['gloss'].split(';')[0].lower()))
MERO = ('%p', '%s', '%m')
def add_core(name, w):
    core, extra = FIELD_OUT[name]
    if w in INDEX:
        core.add(w); extra.discard(w)
        for pl in inflections(w, {'n'}):
            if pl in INDEX and accepted.get(pl) == w and TIER[INDEX[pl]] <= 3: core.add(pl); extra.discard(pl)
def add_extra(name, w):
    core, extra = FIELD_OUT[name]
    if w in INDEX and w not in core:
        extra.add(w)
        for pl in inflections(w, {'n'}):
            if pl in INDEX and accepted.get(pl) == w and pl not in core: extra.add(pl)
# verbs of a topic (topics.json "verbs": WordNet verb senses such as "flow.2", 'move along, of liquids'):
# every more specific verb under one (trickle, dribble, gush, seep, ooze, spurt...) joins as a looser
# member, with its verb forms (trickled, trickling), when that sense is one of the verb's two main ones
# (so 'run' and 'waste', which flow also reaches, stay out)
VERB_HYPO = defaultdict(set)
for (p_, off), syn in SYN.items():
    if p_ == 'v':
        for sym, o2, p2 in syn['ptrs']:
            if sym == '@' and p2 == 'v': VERB_HYPO[o2].add(off)
def verbs_under(off):
    out, todo = set(), [off]
    while todo:
        o = todo.pop()
        if o in out: continue
        out.add(o); todo.extend(VERB_HYPO[o])
    return out
VERB_MEMBERS = defaultdict(set)

topic_stats = {}
for name, T in TOPICS.items():
    if name not in FIELD_OUT: continue
    core, extra = FIELD_OUT[name]
    n0 = len(core) + len(extra)
    if T.get('hint'): FIELDS[name]['hint'] = T['hint']
    for spec in T.get('verbs', []):
        lem, _, sn = spec.partition('.')
        offs = IDX['v'].get(lem, [])
        assert sn.isdigit() and int(sn) <= len(offs), f'{name}: no verb sense {spec}'
        under = verbs_under(offs[int(sn) - 1])
        for o in under:
            for v in SYN[('v', o)]['words']:
                v = v.lower()
                if '_' in v or '-' in v or v not in INDEX or v in core: continue
                if not set(IDX['v'].get(v, [])[:2]) & under: continue   # only where it is what the verb mainly means
                # and only when that verb meaning is a fair share of how the word is used (salt, jet, brown,
                # down are mostly other things)
                ss = senses(v)
                tot = sum(x['tag'] for x in ss); here = sum(x['tag'] for x in ss if x['pos'] == 'v' and x['off'] in under)
                if tot and here < 0.25 * tot: continue
                extra.add(v); VERB_MEMBERS[name].add(v)
    for w in T.get('words', '').split():
        if w in INDEX: add_core(name, w)
    # meronyms of the roots (core when known) and of every member's main sense (extra; core when well known)
    roots = {root_offset(l, s_) for l, s_ in FIELDS[name]['roots']} if name in FIELDS else set()
    # members' parts only for living things (an oak's acorn, a pine's cone, a fish's fin); for made
    # things they drift (a coat's arm, a car's bottle-holder)
    members = [w for w in core if w in WN_LOWER][:4000] if name in LIVING else []
    sources = [(('n', r), True) for r in roots]
    for w in members:
        offs = IDX['n'].get(w, [])
        if offs: sources.append((('n', offs[0]), False))
    # only words of the right broad kind (lexicographer file) for the topic: 'university' ('a body of
    # faculty') is not a body part, 'ruler' ('a stick of wood') is not about trees
    topic_lex = TOPIC_LEX_ONLY.get(name) or (LEX_OK.get(name, set()) | TOPIC_LEX.get(name, set()))
    for key, from_root in sources:
        for sym, o2, p2 in SYN[key]['ptrs']:
            if sym not in MERO or p2 != 'n': continue
            for lem in SYN[('n', o2)]['words']:
                if lem != lem.lower() or '_' in lem or lem not in INDEX: continue
                # only when that part is what the word mainly means ('cone' yes; 'key', a winged fruit, no)
                if SYN[('n', o2)]['lex'] in topic_lex and IDX['n'].get(lem, [None])[0] == o2: add_extra(name, lem)
    # definitions that mention the topic: only a word's main sense, so a stray minor sense does not count
    keys = set(T.get('keys', []))
    if keys:
        for (p_, off), syn in SYN.items():
            if p_ not in ('n', 'a') or syn['lex'] not in topic_lex or not (GLOSS_WORDS[(p_, off)] & keys): continue
            for lem in syn['words']:
                if lem != lem.lower() or '_' in lem or lem not in INDEX: continue
                offs = IDX[p_].get(lem, [])
                if off in offs[:1]: add_extra(name, lem)
    # derived forms of clear members, as looser members: blossoming, feathered, rooted
    # (splitting words into compounds was tried and dropped: 'stir'+'ring', 'fee'+'ling' made it noise)
    core_now = {w for w in core if len(w) >= 4 and TIER[INDEX[w]] <= 2}
    for w in WORDS:
        if w in core or w in extra or len(w) < 6: continue
        # (-er and -y forms were tried and dropped: treasurer, sander, banker, treaty)
        for suf, back in (('ing', ''), ('ing', 'e'), ('ed', ''), ('ed', 'e'), ('ish', '')):
            if w.endswith(suf):
                st = w[:-len(suf)] + back
                if st in core_now or (len(st) >= 5 and st[-1] == st[-2] and st[:-1] in core_now):
                    extra.add(w); break
    for w in T.get('drop', '').split():
        core.discard(w); extra.discard(w)
    topic_stats[name] = len(core) + len(extra) - n0
print('  topical layer: ' + ', '.join(f'{k} +{v}' for k, v in topic_stats.items()))

afinn = {}
for line in read_lines(os.path.join(RAW, 'AFINN-en-165.txt')):
    if '\t' in line:
        w, v = line.rsplit('\t', 1)
        if WORD_RE.match(w):
            afinn[w] = int(v)
# ---------------------------------------------------------------------------------------------
# Connotation fields. AFINN-165 is a social-media sentiment list: it misses words like
# "malevolent" and "baleful" and even scores "ominous" +3. So the fields are built from curated
# seed words (the clear examples), expanded through WordNet (synonyms in the seed's main senses,
# similar-to adjectives, derivational forms like malevolent -> malevolence, pertainym adverbs),
# with AFINN kept as a looser supporting source. Seeds override AFINN, and no word is both.
# ---------------------------------------------------------------------------------------------
DARK_SEEDS = set("""
evil malevolent malevolence malice malicious sinister ominous menace menacing threatening baleful
dire dread dreadful doom doomed curse cursed damned wicked wickedness cruel cruelty vile foul grim
gloom gloomy bleak dark darkness shadow shadowy murk murky night midnight death dead deadly dying
corpse carcass grave tomb crypt skull bone bones blood bloody gore poison poisonous venom venomous
plague pestilence rot rotten decay putrid wraith ghost ghostly ghoul ghoulish phantom spectre specter
demon demonic devil devilish fiend fiendish infernal hellish wrath rage hatred hate spite spiteful
vengeance revenge vengeful terror terrible horror horrid horrible hideous ghastly gruesome macabre
morbid nightmare haunted haunting despair anguish agony torment torture misery sorrow grief woe
mourning funeral murder murderous kill killer slaughter massacre carnage ruin destroy destruction
devour wither blight famine foreboding fateful baneful pernicious nefarious diabolical satanic
unholy wretched vicious savage brutal merciless ruthless sorcery hex witchcraft necromancy
bane scourge doomsday apocalypse abyss void eerie uncanny sombre somber dismal dreary desolate
forsaken coffin noose sinful
treacherous betrayal traitor villain villainous monstrous monster
creepy spooky scary frightening fearsome fearful frightful petrifying chilling bloodcurdling spine
shadows sullen murkiness gloomily grimly grisly gory deathly mortal lethal fatal toxic noxious
malign malignant sinisterly ominously menacingly threat peril perilous danger dangerous hazard doomful
cursed accursed bewitched hexed jinxed haunt spook spectral wraithlike skeletal zombie vampire
werewolf ghoulishly corpse cadaver mortuary morgue graveyard cemetery sepulchre sepulcher catacomb
dungeon tormentor tyrant tyranny oppression wrathful furious rageful hateful loathsome loathing
detestable abominable abomination odious repugnant repulsive revolting gruesomely grotesque
sinister bleakness dusk twilight nightfall gloaming murky shady storm tempest thunderous
grief grieving mournful lament lamentable tragic tragedy doleful woeful forlorn bereft lonely
sorrowful melancholy melancholic despondent hopeless hopelessness dismay dread dreading lurk
lurking creep creeping slither stalk stalker prowl prowler predator prey bite fang venomously
poisoned rotting decaying moldering mouldering festering putrefied fetid foetid rancid stench
sickly blighted withered wilted ashen pallid deathlike hollow empty bleak barren wasteland ruins
ruinous wreck wreckage havoc chaos mayhem doom doomsday ruinous calamity catastrophe disaster
cataclysm wicked wickedly evilly evildoer malefactor fiendishly hell hellfire brimstone inferno
damnation doomed sacrifice ritual occult cult heresy blasphemy profane unclean corrupt corruption
""".split())
BRIGHT_SEEDS = set("""
joy joyful joyous happy happiness glad gladness bright brightness radiant radiance shine shining
sunny sunshine sunlight sunrise dawn golden glow glowing gleam gleaming glitter sparkle sparkling
cheer cheerful delight delightful bliss blissful hope hopeful love lovely loving warm warmth kind
kindness gentle grace graceful wonder wonderful marvelous marvellous splendid glorious glory
triumph victory celebrate celebration festive merry jolly laugh laughter smile smiling grin playful
bloom blossom spring rainbow star starlight heaven heavenly angel angelic blessed blessing kindly
beautiful beauty lovely charming sweet friendly hug cherish peace peaceful serene calm
harmony brave courage heroic faith faithful vivid lively
radiantly brilliant brilliance luminous luminance lustrous shimmering shimmer twinkle twinkling dazzle
dazzling beaming  sunbeam sunlit daylight daybreak morning summer midsummer blossoming flourishing
thrive thriving fresh freshness bloom blooming flower flowery fragrant sweetness honeyed sugary
cheery chirpy bubbly bouncy sprightly spry zestful zest zippy perky upbeat buoyant jaunty breezy
carefree lighthearted giddy gleeful glee jubilant jubilation elated elation euphoric euphoria
ecstatic ecstasy exuberant exuberance exultant rapture rapturous merriment mirth mirthful jovial
convivial genial amiable affable cordial warmhearted tender tenderness caring compassion compassionate
generous generosity gracious kindhearted benevolent benevolence goodwill  goodness virtue
virtuous noble honour honor hero heroine champion triumphant victorious   success
successful prosper prosperous prosperity fortune fortunate lucky luck blessed bless miracle
miraculous magical enchanting enchanted delightfully lovingly adorable cute darling  sweetheart
beloved treasure precious    festival  fiesta carnival holiday celebrate
cheers hooray hurrah bravo welcome welcoming hospitable  safety haven sanctuary comfort cosy
cozy snug homely hearth embrace cuddle kiss friendship friend  buddy comrade companion 
unity hopefulness optimism optimistic confident confidence proud pride content contented contentment
satisfied satisfaction pleased pleasure pleasant agreeable lovely lovable gorgeous pretty 
radiate shining sparkly glittery golden silvery rosy pink pastel rainbow colourful colorful
""".split())

def wn_expand(seeds, depth_senses=2):
    """seed words -> (core, extra): lemmas sharing the seeds' main senses are core; similar-to,
    derivational relatives and pertainym adverbs are extra."""
    core, extra = set(), set()
    for w in seeds:
        if w in INDEX:
            core.add(w)
        for p in ('n', 'v', 'a', 'r'):
            for rank, off in enumerate(IDX[p].get(w, [])[:depth_senses]):
                syn = SYN[(p, off)]
                for lem in syn['words']:
                    if lem == lem.lower() and lem in INDEX:
                        # core only when this sense is the synonym's own main meaning
                        # (adjective senses only: noun/verb synsets drift into objects and actions)
                        own = IDX[p].get(lem, [])
                        (core if p == 'a' and rank == 0 and own and own[0] == off and TIER[INDEX[lem]] <= 3 else extra).add(lem)
                for sym, o2, p2 in syn['ptrs']:
                    if sym in ('&', '+', '\\', '^') and (p2, o2) in SYN:
                        for lem in SYN[(p2, o2)]['words']:
                            lem = re.sub(r'\(.*\)$', '', lem)
                            if lem == lem.lower() and lem in INDEX:
                                extra.add(lem)
    # pertainym adverbs pointing at expanded adjectives (malevolent -> malevolently)
    for (p, off), syn in SYN.items():
        if p != 'r':
            continue
        for sym, o2, p2 in syn['ptrs']:
            if sym == '\\' and (p2, o2) in SYN and any(l in core for l in SYN[(p2, o2)]['words']):
                for lem in syn['words']:
                    if lem == lem.lower() and lem in INDEX:
                        extra.add(lem)
    return core, extra - core

dark_c, dark_x = wn_expand(DARK_SEEDS)
bright_c, bright_x = wn_expand(BRIGHT_SEEDS)
# AFINN as support: strongly negative / positive words join as extra
dark_x |= {w for w, v in afinn.items() if v <= -2 and w in INDEX}
bright_x |= {w for w, v in afinn.items() if v >= 2 and w in INDEX}
# seeds win: a dark seed is never bright, a bright seed never dark; overlaps go to neither field's core
dark_c -= BRIGHT_SEEDS; dark_x -= BRIGHT_SEEDS | dark_c
bright_c -= DARK_SEEDS; bright_x -= DARK_SEEDS | bright_c
both = (dark_c | dark_x) & (bright_c | bright_x)
dark_c -= both; bright_c -= both; dark_x -= both; bright_x -= both
# regular plurals / inflections of members count as extra
for c, x in ((dark_c, dark_x), (bright_c, bright_x)):
    for w in list(c | x):
        for f in inflections(w, WN_POS.get(w, {'n'})):
            if f in INDEX and accepted.get(f) == w and f not in c:
                x.add(f)
# final de-duplication (inflections above can reintroduce overlaps): seeds decide, else neither
for w in (dark_c | dark_x) & (bright_c | bright_x):
    lem = accepted.get(w, w)
    keep_dark = w in DARK_SEEDS or lem in DARK_SEEDS
    keep_bright = w in BRIGHT_SEEDS or lem in BRIGHT_SEEDS
    if not keep_dark: dark_c.discard(w); dark_x.discard(w)
    if not keep_bright: bright_c.discard(w); bright_x.discard(w)
# Wiktionary Thesaurus synonyms (raw/fields/thesaurus.json): extra members, core when common and
# AFINN agrees; a word listed on both sides joins neither (unless it is a seed)
TJ = os.path.join(EXT_DIR, 'thesaurus.json')
if os.path.exists(TJ):
    TH = json.load(open(TJ))
    td, tb = set(TH.get('dark', [])), set(TH.get('bright', []))
    for words_, other, c, x, sign, seeds in ((td - tb, tb, dark_c, dark_x, -1, DARK_SEEDS), (tb - td, td, bright_c, bright_x, 1, BRIGHT_SEEDS)):
        for w in words_:
            if w not in INDEX or w in c: continue
            opp = (bright_c | bright_x) if sign < 0 else (dark_c | dark_x)
            if w in opp and w not in seeds: continue
            if TIER[INDEX[w]] <= 3 and afinn.get(w, 0) * sign >= 2: c.add(w); x.discard(w)
            else: x.add(w)
    fc, fx = FIELD_OUT['feeling']
    for w in TH.get('feeling', []):
        if w in INDEX and w not in fc: fx.add(w)

# hand-checked misfits from WordNet's secondary senses: kept out of core (still accepted as extra)
CONN_DEMOTE = set('blame blamed darned null lousy gay leading prima starring empty'.split())
for c, x in ((dark_c, dark_x), (bright_c, bright_x)):
    moved = c & CONN_DEMOTE; c -= moved; x |= moved
FIELD_OUT['dark'] = (dark_c, dark_x)
FIELD_OUT['bright'] = (bright_c, bright_x)
for w in ('malevolent', 'malevolence', 'ominous', 'baleful', 'menacing', 'sinister', 'wicked', 'curse'):
    assert w in dark_c | dark_x, f'{w} should be dark'
for w in ('ominous', 'sinister'):
    assert w not in bright_c | bright_x, f'{w} must not be bright'
# ---------------------------------------------------------------------------------------------
# Word families. A field takes a member's whole family as looser members, so if IRIDESCENT is
# BRIGHT, so are IRIDESCENCE and IRIDESCENTLY, and STARS goes with STAR:
#   - regular inflections (plurals, verb forms, -er/-est), when the dictionary has them as that word's
#   - WordNet's word-level derivational links (and pertainyms) from the word's main senses only, so a
#     stray minor sense does not drag in its relatives
#   - everyday derivational suffixes when the result is a real word: -ness, -ly, -ent/-ence, -ant/-ance
# Only one step from a member (no families of families), and dark and bright never cross.
# ---------------------------------------------------------------------------------------------
PERT_OF = defaultdict(set)   # adjective -> adverbs that point back at it (iridescent -> iridescently)
for (p_, off), syn in SYN.items():
    for si, (p2, o2), ti in syn['der']:
        if p_ == 'r' and p2 == 'a' and (p2, o2) in SYN and si <= len(syn['words']) and ti <= len(SYN[(p2, o2)]['words']):
            PERT_OF[SYN[(p2, o2)]['words'][ti - 1].lower()].add(syn['words'][si - 1].lower())

# noun word -> adjectives that mean 'relating to' its main sense (sea -> marine, maritime; bird -> avian;
# moon -> lunar), only where that is the adjective's own main sense
PERT_ADJ = defaultdict(set)
for (p_, off), syn in SYN.items():
    if p_ != 'a': continue
    for si, o2, ti in syn['pert']:
        if ('n', o2) not in SYN or si > len(syn['words']) or ti > len(SYN[('n', o2)]['words']): continue
        adj = syn['words'][si - 1].lower(); noun = SYN[('n', o2)]['words'][ti - 1].lower()
        if IDX['n'].get(noun, [None])[0] == o2 and IDX['a'].get(adj, [None])[0] == off: PERT_ADJ[noun].add(adj)

def suffix_family(w, clear):
    out = set()
    pos = WN_POS.get(w, set())
    # adjectives: -ness and -ly (gloomy -> gloominess, gloomily; gentle -> gently); a word that is also a
    # noun only when it is a clear member (current, a water word, is not 'currently')
    if 'a' in pos and ('n' not in pos or clear):
        if w.endswith('y') and len(w) > 3: out |= {w[:-1] + 'iness', w[:-1] + 'ily'}
        else: out |= {w + 'ness', w + 'ly'}
        if w.endswith('le'): out.add(w[:-1] + 'y')
    for a, b in (('ent', 'ence'), ('ent', 'ency'), ('ant', 'ance'), ('ant', 'ancy'), ('ence', 'ent'), ('ance', 'ant'), ('ic', 'ically')):
        if w.endswith(a): out.add(w[:-len(a)] + b)
    return out

FAMILY_LINKS = {('a', 'n'), ('n', 'a'), ('a', 'r'), ('r', 'a'), ('a', 'v'), ('v', 'a')}

# fields about qualities rather than things: their members can be adjectives in their own right
QUALITY_FIELDS = {'dark', 'bright', 'feeling', 'colour', 'sound', 'weather', 'shape'}
# fields about doing things: their clear members' verb forms belong too (dance -> dancing, swim -> swimming)
ACTIVITY_FIELDS = {'dance', 'sport', 'game', 'music'}

def word_family(w, clear, noun_only=False, verbs=True, verb_only=False):
    # plurals for every member; verb and comparative forms only for clear members where they fit (a loose
    # GEM member like 'table' should not bring 'tabled', nor FOOD's 'ham' bring 'hammed'). A verb that
    # joined through a topic's verbs takes its verb forms only (trickled, trickling; not 'flushest')
    pos = WN_POS.get(w, {'n'})
    if verb_only: return {f for f in inflections(w, {'v'}) if accepted.get(f) == w and f in INDEX}
    fam = {f for f in inflections(w, pos if clear and verbs else (pos & {'n'}) or {'n'}) if accepted.get(f) == w}
    # WordNet links only from the word's main sense, and only to words whose own main sense that is
    # (iridescent -> iridescence yes; stone -> stoner, clip -> clipper no)
    # (a loose member of a field about things counts by its noun sense: current, a WATER word, is not 'currency')
    for p_ in (('n',) if noun_only else ('n', 'v', 'a', 'r')):
        for off in IDX[p_].get(w, [])[:1]:
            syn = SYN.get((p_, off))
            if not syn: continue
            for si, (p2, o2), ti in syn['der']:
                if si <= len(syn['words']) and syn['words'][si - 1].lower() == w and (p2, o2) in SYN and ti <= len(SYN[(p2, o2)]['words']):
                    t = SYN[(p2, o2)]['words'][ti - 1].lower()
                    # only links that keep the meaning: adjective <-> noun quality, adjective -> adverb,
                    # adjective <-> verb (bright, brighten), noun -> adjective (star, starry). Not noun -> noun or
                    # verb -> noun, which mostly make people and things (stone -> stoner, jewel -> jeweler)
                    if (p_, p2) not in FAMILY_LINKS: continue
                    if IDX[p2].get(t, [None])[0] == o2: fam.add(t)
    if clear: fam |= PERT_ADJ.get(w, set())   # a clear member's 'relating to' adjectives (sea -> marine)
    if not noun_only or not (WN_POS.get(w, set()) & {'n', 'v'}):   # (mere, a lake, is not 'merely')
        fam |= PERT_OF.get(w, set()) | suffix_family(w, clear)
    return {f for f in fam if f != w and f == f.lower() and '_' not in f and f in INDEX}

# hand-checked family members that drift (hurt and wounded are feelings, but their main WordNet sense
# is the physical one, so it brings 'injury')
FAMILY_DROP = {'feeling': set('injury injuries'.split())}

fam_stats = {}
for name, (core, extra) in FIELD_OUT.items():
    add = set()
    for w in core | extra:
        q = name in QUALITY_FIELDS
        vm = w in VERB_MEMBERS[name]   # a verb that joined through the topic's verbs: its verb forms too
        add |= word_family(w, w in core, noun_only=not q, verbs=q or name in ACTIVITY_FIELDS, verb_only=vm and w not in core)
    add -= core | extra
    add -= FAMILY_DROP.get(name, set()) | set(TOPICS.get(name, {}).get('drop', '').split())
    for f in add: extra.add(f)
    fam_stats[name] = len(add)
# dark and bright never share a word: a family member that lands in both goes to neither, unless a
# seed (or the other field's clear member) decides it
dc, dx = FIELD_OUT['dark']; bc, bx = FIELD_OUT['bright']
for w in list((dc | dx) & (bc | bx)):
    lem = accepted.get(w, w)
    keep_d = w in dc or w in DARK_SEEDS or lem in DARK_SEEDS
    keep_b = w in bc or w in BRIGHT_SEEDS or lem in BRIGHT_SEEDS
    if keep_d and keep_b: keep_d = keep_b = False
    if not keep_d: dc.discard(w); dx.discard(w)
    if not keep_b: bc.discard(w); bx.discard(w)
print('  word families: ' + ', '.join(f'{k} +{v}' for k, v in fam_stats.items()))
for w, f in (('iridescence', 'bright'), ('stars', 'space'), ('feathers', 'bird')):
    assert w in FIELD_OUT[f][0] | FIELD_OUT[f][1], f'{w} should be {f}'

HINTS = {k: v['hint'] for k, v in FIELDS.items()}
HINTS.update({k: v['hint'] for k, v in SENTIMENT_FIELDS.items()})

for name, (core, extra) in FIELD_OUT.items():
    print(f'  {name:10s} core {len(core):5d}  extra {len(extra):6d}   e.g. '
          + ', '.join(sorted(core, key=lambda w: (TIER[INDEX[w]], w))[:10]))

# ---------------------------------------------------------------------------------------------
# 7. Human-readable outputs
# ---------------------------------------------------------------------------------------------
with open(os.path.join(OUT, 'dictionary.txt'), 'w') as f:
    f.write('\n'.join(WORDS) + '\n')
with open(os.path.join(OUT, 'dictionary_ranked.tsv'), 'w') as f:
    f.write('word\ttier\tzipf\tlemma\n')
    for w, t in zip(WORDS, TIER):
        f.write(f'{w}\t{t}\t{ZIPF.get(w, 0.0):.2f}\t{accepted[w]}\n')
with open(os.path.join(OUT, 'common.txt'), 'w') as f:
    f.write('\n'.join(w for w, t in zip(WORDS, TIER) if t <= 2) + '\n')
for name, (core, extra) in FIELD_OUT.items():
    with open(os.path.join(OUT, 'fields', f'{name}.core.txt'), 'w') as f:
        f.write('\n'.join(sorted(core)) + '\n')
    with open(os.path.join(OUT, 'fields', f'{name}.extra.txt'), 'w') as f:
        f.write('\n'.join(sorted(extra)) + '\n')

# ---------------------------------------------------------------------------------------------
# 8. Compact payload: front-coded dictionary + tier string + delta-coded field index lists,
#    JSON -> gzip -> base64. Decoded in the browser with DecompressionStream('gzip').
# ---------------------------------------------------------------------------------------------
def front_code(words):
    out, prev = [], ''
    for w in words:
        n = 0
        while n < min(len(prev), len(w), 15) and prev[n] == w[n]:
            n += 1
        out.append(chr(48 + n) + w[n:])   # '0'..'?' marks entry start + shared-prefix length
        prev = w
    return ''.join(out)

def delta(idxs):
    idxs = sorted(idxs)
    prev, out = 0, []
    for i in idxs:
        out.append(base36(i - prev))
        prev = i
    return ','.join(out)

def base36(n):
    s = ''
    while True:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if n == 0:
            return s

payload = dict(
    v=1,
    n=len(WORDS),
    words=front_code(WORDS),
    tier=''.join(map(str, TIER)),
    fields={name: dict(hint=HINTS[name], core=delta(INDEX[w] for w in core), extra=delta(INDEX[w] for w in extra))
            for name, (core, extra) in FIELD_OUT.items()},
)
raw = json.dumps(payload, separators=(',', ':')).encode()
gz = gzip.compress(raw, 9, mtime=0)
b64 = base64.b64encode(gz).decode()
with open(os.path.join(OUT, 'lexicon.gz.b64'), 'w') as f:
    f.write(b64)
with open(os.path.join(OUT, 'stats.json'), 'w') as f:
    json.dump(dict(words=len(WORDS), tiers={t: TIER.count(t) for t in range(6)},
                   fields={k: [len(c), len(e)] for k, (c, e) in FIELD_OUT.items()},
                   json_bytes=len(raw), gzip_bytes=len(gz), base64_bytes=len(b64)), f, indent=1)
print(f'Payload: json {len(raw)/1e6:.2f} MB -> gzip {len(gz)/1e3:.0f} KB -> base64 {len(b64)/1e3:.0f} KB')
