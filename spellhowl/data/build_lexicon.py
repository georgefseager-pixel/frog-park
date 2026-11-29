#!/usr/bin/env python3
"""
SPELLHOWL lexicon builder.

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
                             ('place_of_worship', 1)], hint='walls and a roof'),
    'drink':     dict(roots=[('beverage', 1), ('alcohol', 1)], hint='something to drink'),
    'bird':      dict(roots=[('bird', 1)], hint='feathered flier'),
    'tree':      dict(roots=[('tree', 1)], hint='trunk and crown'),
    'flower':    dict(roots=[('flower', 1), ('flower', 2)], hint='bloom or blossom'),
    'feeling':   dict(roots=[('feeling', 1), ('emotion', 1)], lex='noun.feeling', hint='of the heart'),
    'vehicle':   dict(roots=[('vehicle', 1), ('craft', 2)], hint='it carries you'),
    'metal':     dict(roots=[('metallic_element', 1), ('alloy', 1)], hint='forged or mined'),
    'music':     dict(roots=[('musical_instrument', 1), ('music_genre', 1), ('musical_composition', 1)],
                      hint='song and sound'),
    'water':     dict(roots=[('body_of_water', 1), ('precipitation', 3), ('wave', 1)], hint='wet and wild'),
    'fruit':     dict(roots=[('edible_fruit', 1), ('fruit', 1), ('berry', 1), ('berry', 2)], hint='sweet harvest'),
    'tool':      dict(roots=[('tool', 1), ('hand_tool', 1)], extra_roots=[('implement', 1)], hint='a maker\'s aid'),
    'furniture': dict(roots=[('furniture', 1)], hint='fills a room'),
    'gem':       dict(roots=[('gem', 2), ('precious_stone', 1), ('jewel', 1), ('jewelry', 1)], hint='glitters'),
    'myth':      dict(roots=[('imaginary_being', 1), ('mythical_being', 1), ('spiritual_being', 1),
                             ('mythical_monster', 1)], hint='legend and lore'),
}
SENTIMENT_FIELDS = {
    'dark':   dict(hint='dark and ominous'),
    'bright': dict(hint='bright and joyful'),
}

# usage-domain synsets (";u" pointers) that mark a sense as offensive
OFFENSIVE_USAGE = [('ethnic_slur', 1), ('disparagement', 1), ('obscenity', 2), ('vulgarism', 1)]
OFFENSIVE_GLOSS = re.compile(r'\((?:ethnic slur|offensive|vulgar|obscene|derogatory)|offensive (?:term|name|word)'
                             r'|vulgar (?:term|slang)|obscene terms?|disparaging (?:term|name)|an offensive')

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
        ptrs = []
        for _ in range(pcnt):
            ptrs.append((t[i], t[i + 1], t[i + 2]))
            i += 4
        syn[off] = dict(lex=LEXNAMES[lexfn], words=words, ptrs=ptrs, gloss=gloss.strip(), pos=pos_tag)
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
WN_POS = defaultdict(set)
for (p, off), s in SYN.items():
    for w in s['words']:
        if '_' in w or '-' in w or "'" in w or '.' in w:
            continue
        WN_ANY.add(w.lower())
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
RANK = {}
for i, w in enumerate(read_lines(os.path.join(RAW, 'google-20k.txt'))):
    w = w.strip().lower()
    if w and w not in RANK:
        RANK[w] = i + 1
TOP10K = {w.strip() for w in read_lines(os.path.join(RAW, 'google-10000-english-no-swears.txt')) if w.strip()}

# ---------------------------------------------------------------------------------------------
# 3. Safety
# ---------------------------------------------------------------------------------------------
bad = set()
bw = open(os.path.join(RAW, 'badwords', 'package', 'array.js')).read()
bad |= {w.lower() for w in re.findall(r'"([^"]+)"', bw)}
bad |= {l.strip().lower() for l in read_lines(os.path.join(RAW, 'ldnoobw-en.txt')) if l.strip()}
own = {l.strip().lower() for l in read_lines(os.path.join(HERE, 'blocklist.txt'))
       if l.strip() and not l.startswith('#')}
bad |= own
BLOCK = set()
for w in bad:
    if not WORD_RE.match(w):
        continue
    BLOCK.add(w)
    for suf in ('s', 'es', 'ed', 'ing'):
        BLOCK.add(w + suf)
    if w.endswith('e'):
        BLOCK |= {w + 'd', w[:-1] + 'ing'}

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
    if all(flags) or sense_offensive(primary['syn']) or (ss[0]['pos'] == 'n' and flags[0]):
        offensive_words.add(w)

accepted = {}
reasons = defaultdict(int)
for w in ALPHA:
    if junk(w):
        reasons['junk/blocked'] += 1
        continue
    if w in WN_LOWER:
        if w in offensive_words:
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
    elif w in TOP10K and w not in WN_ANY:
        # function words (with, from, their, ...) that WordNet does not cover
        accepted[w] = w
    else:
        reasons['not in WordNet / frequency list'] += 1
for w in IRREGULAR + ['their', 'there', 'these', 'those', 'whose', 'which', 'whom']:
    if not junk(w):
        accepted.setdefault(w, w)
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
    lem = accepted[w]
    r = RANK.get(w)
    if lem not in TAGSUM:
        TAGSUM[lem] = total_tag(lem)
    tg = TAGSUM[lem]
    if r is not None and r <= 3000: return 0
    if r is not None and r <= 10000: return 1
    if (r is not None and r <= 20000) or tg >= 25: return 2
    if tg >= 5 or (lem != w and RANK.get(lem, 99999) <= 10000): return 3
    if tg >= 1 or (lem != w and lem in RANK): return 4
    return 5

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
        if prominent and known:
            core.add(w)
        else:
            extra.add(w)
    # regular plurals of members count as extra (players will type them)
    for w in list(core | extra):
        for f in inflections(w, {'n'}):
            if f in INDEX and accepted.get(f) == w and f not in core:
                extra.add(f)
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
        else:
            print(f'  curation: {w!r} ({name}) not in dictionary')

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
# hand-checked misfits from WordNet's secondary senses: kept out of core (still accepted as extra)
CONN_DEMOTE = set('blame blamed darned null lousy gay leading prima starring'.split())
for c, x in ((dark_c, dark_x), (bright_c, bright_x)):
    moved = c & CONN_DEMOTE; c -= moved; x |= moved
FIELD_OUT['dark'] = (dark_c, dark_x)
FIELD_OUT['bright'] = (bright_c, bright_x)
for w in ('malevolent', 'malevolence', 'ominous', 'baleful', 'menacing', 'sinister', 'wicked', 'curse'):
    assert w in dark_c | dark_x, f'{w} should be dark'
for w in ('ominous', 'sinister'):
    assert w not in bright_c | bright_x, f'{w} must not be bright'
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
    f.write('word\ttier\tgoogle_rank\tlemma\n')
    for w, t in zip(WORDS, TIER):
        f.write(f'{w}\t{t}\t{RANK.get(w, "")}\t{accepted[w]}\n')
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
