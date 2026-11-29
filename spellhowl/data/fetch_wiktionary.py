#!/usr/bin/env python3
"""
Fetch Wiktionary topic categories and Thesaurus pages for the semantic fields.

  python3 data/fetch_wiktionary.py [fields|thesaurus]   # writes data/raw/fields/wiktionary.json, thesaurus.json

Wiktionary content is CC BY-SA 4.0 (https://en.wiktionary.org). The API is throttled on shared
addresses, so this reads the ordinary category HTML pages, about one request a second, with a disk
cache (data/raw/fields/.cache, not committed) so reruns are instant. For each field it collects the
members of "kinds of X" categories ("English terms for types or instances of insects") and walks
their subcategories; members of topical categories ("English terms related to music") are taken
only for fields where those lists stay on topic (TOPICAL), because elsewhere they drift
(en:Music lists "software"). Connotation words come only from the Synonyms / Hyponyms sections of
Thesaurus pages, never Antonyms.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'raw', 'fields')
os.makedirs(os.path.join(OUT, '.cache'), exist_ok=True)
os.chdir(os.path.join(OUT, '.cache'))
# Polite Wiktionary category crawler over the cached HTML category pages (the API is throttled on
# shared addresses). Caches every page under hcache/.
import os, re, subprocess, time, hashlib, html, urllib.parse
UA = 'WordGameCategoryBuilder/1.0 (offline word game build; low-volume batch client)'

def fetch(url):
    path = '' + hashlib.md5(url.encode()).hexdigest() + '.html'
    if os.path.exists(path): return open(path, encoding='utf-8').read()
    for attempt in range(8):
        r = subprocess.run(['curl', '-s', '-m', '40', '-A', UA, '-w', '\n%{http_code}', url], capture_output=True, text=True)
        body, _, code = r.stdout.rpartition('\n')
        if code == '200':
            open(path, 'w', encoding='utf-8').write(body); time.sleep(1.0); return body
        if code == '404': return ''
        time.sleep(10 * (attempt + 1))
    raise RuntimeError('failed ' + url)
def section(page, ident):
    i = page.find(f'id="{ident}"')
    if i < 0: return ''
    j = page.find('<div id="mw-', i + 10)   # next section (or the end)
    return page[i:j if j > 0 else len(page)]
def kind(page):
    t = re.sub('<[^>]+>', '', page)
    m = re.search(r'English (terms|names)([^.\n]{0,60})', t)
    if not m: return 'set'
    d = m.group(0)
    if 'related to' in d: return 'topic'
    return 'set'
def members(cat, with_kind=False):
    pages, subs, k = [], [], None
    url = 'https://en.wiktionary.org/wiki/Category:' + urllib.parse.quote(cat.replace(' ', '_'))
    while url:
        p = fetch(url)
        if k is None: k = kind(p)
        sp = section(p, 'mw-pages')
        pages += [html.unescape(t) for t in re.findall(r'<li><a href="/wiki/[^"]+" title="([^"]+)"', sp)]
        ss = section(p, 'mw-subcategories')
        subs += [html.unescape(t)[9:] for t in re.findall(r'href="/wiki/Category:[^"]+" title="(Category:[^"]+)"', ss)]
        m = re.search(r'<a href="(/w/index\.php\?title=Category:[^"]+?pagefrom=[^"]+)"[^>]*>next page', sp)
        url = 'https://en.wiktionary.org' + html.unescape(m.group(1)) if m else None
    return (pages, sorted(set(subs)), k) if with_kind else (pages, sorted(set(subs)))
def crawl(cat, depth, skip=(), seen=None, topical=False):
    """Members of cat and its subcategories (to depth). Members of topical ("terms related to X")
    categories are taken only when topical=True; their subcategories are always explored."""
    seen = seen if seen is not None else set()
    if cat in seen: return set()
    seen.add(cat)
    pages, subs, k = members(cat, with_kind=True)
    out = set(pages) if (k != 'topic' or topical) else set()
    if depth > 0:
        for s in subs:
            if any(x.lower() in s.lower() for x in skip): continue
            out |= crawl(s, depth - 1, skip, seen, topical)
    return out


# ---- field -> [(category, depth, extra subcategory skips)]
SKIP = ['Thesaurus', 'Appendix', 'people', 'Names', 'names', 'Rhymes', 'Requests', 'Terms derived', 'Brands']
MAP = {
 'creature': [('en:Animals', 2, ['sounds', 'body parts', 'Animal people', 'dwellings', 'diseases', 'behaviour', 'behavior', 'Animal husbandry', 'Pets'])],
 'food': [('en:Foods', 2, []), ('en:Dishes', 1, [])],
 'bodypart': [('en:Body parts', 2, []), ('en:Anatomy', 1, ['Medicine', 'Diseases', 'Cells'])],
 'colour': [('en:Colors', 2, [])],
 'weapon': [('en:Weapons', 2, [])],
 'clothing': [('en:Clothing', 2, []), ('en:Footwear', 1, []), ('en:Headwear', 1, [])],
 'building': [('en:Buildings', 1, ['Prison', 'Named buildings']), ('en:Shops', 1, []), ('en:Housing', 1, []), ('en:Dwellings', 1, [])],
 'drink': [('en:Beverages', 2, [])],
 'bird': [('en:Birds', 2, [])],
 'tree': [('en:Trees', 2, [])],
 'flower': [('en:Flowers', 2, [])],
 'feeling': [('en:Emotions', 2, [])],
 'vehicle': [('en:Vehicles', 2, [])],
 'metal': [('en:Metals', 1, []), ('en:Alloys', 1, [])],
 'music': [('en:Musical instruments', 2, []), ('en:Musical genres', 1, []), ('en:Musical notes', 0, []), ('en:Musical voices and registers', 0, []), ('en:Singing', 0, [])],
 'water': [('en:Bodies of water', 1, []), ('en:Water', 1, ['Hydrology', 'Valleys', 'Beaches'])],
 'fruit': [('en:Fruits', 2, [])],
 'tool': [('en:Tools', 2, ['Containers', 'Exercise equipment', 'Fans', 'Horse tack', 'Medical equipment', 'Ropes', 'Sports equipment', 'Stationery', 'Weapons', 'Writing instruments'])],
 'furniture': [('en:Furniture', 2, [])],
 'gem': [('en:Gems', 2, []), ('en:Jewelry', 1, [])],
 'myth': [('en:Mythological creatures', 2, []), ('en:Legendary creatures', 2, []), ('en:Fantasy', 1, [])],
 'bug': [('en:Insects', 2, []), ('en:Arachnids', 1, []), ('en:Myriapods', 1, [])],
 'sealife': [('en:Fish', 2, []), ('en:Cetaceans', 1, []), ('en:Crustaceans', 1, []), ('en:Molluscs', 1, []), ('en:Cephalopods', 1, []), ('en:Echinoderms', 1, [])],
 'vegetable': [('en:Vegetables', 2, [])],
 'sweet': [('en:Sweets', 2, []), ('en:Desserts', 2, []), ('en:Cakes and pastries', 1, []), ('en:Confectionery', 2, [])],
 'sport': [('en:Sports', 2, ['Sportspeople', 'players', 'Sports venues'])],
 'job': [('en:Occupations', 1, ['Military units', 'Philosophers'])],
 'weather': [('en:Weather', 1, ['Temperature', 'phrasebook'])],
 'land': [('en:Landforms', 1, ['Continents', 'Ecosystems', 'Mountain ranges'])],
 'space': [('en:Celestial bodies', 2, []), ('en:Planets', 1, []), ('en:Stars', 1, []), ('en:Astronomy', 1, ['Astronomers'])],
 'shape': [('en:Shapes', 2, [])],
 'dance': [('en:Dances', 2, [])],
 'game': [('en:Card games', 0, []), ('en:Children\'s games', 0, []), ('en:Playground games', 0, []), ('en:Hand games', 0, []), ('en:Tabletop games', 0, []), ('en:Board games', 0, []), ('en:Toys', 1, ['Barbie', 'My Little Pony', 'Rubik'])],
 'family': [('en:Family members', 2, [])],
 'sound': [('en:Onomatopoeias', 1, []), ('en:Sounds', 1, [])],
 'magic': [('en:Magic', 2, []), ('en:Witchcraft', 1, [])],
}
TOPICAL = {'feeling', 'weather', 'magic', 'shape', 'sound', 'dance', 'family', 'furniture', 'gem'}   # fields whose "related to" lists are on-topic
ORDER = ['colour','building','music','water','sweet','game','weather','land','sound','job','sport','dance','family','magic','shape','space','feeling','drink','clothing','weapon','tool','furniture','gem','myth','metal','vegetable','fruit','food','bodypart','vehicle','bug','sealife','flower','tree','bird','creature']

def crawl_fields():
    out = {}
    for f in ORDER:
        words = set()
        for cat, depth, skip in MAP[f]:
            try: words |= crawl(cat, depth, SKIP + skip, topical=f in TOPICAL)
            except Exception as e: print('ERR', cat, e)
        out[f] = sorted(words)
        print(f, len(out[f]), flush=True)
    json.dump(out, open(os.path.join(OUT, 'wiktionary.json'), 'w'), indent=0)

# ---- Thesaurus pages for the connotation fields (and extra feelings)
import re, html, urllib.parse
DARK = 'evil scary frightening gloomy sinister dark sad sadness death dead cruel wicked ominous terrible hell devil ghost monster dangerous deadly disgusting ugly fear hatred anger angry kill destroy rotten poison curse misery pain sorrow nightmare villain gloom'.split()
BRIGHT = 'happy happiness joyful cheerful bright beautiful kind good excellent love friend shine lucky hope delight pleasant cute pretty glad wonderful sunny calm peaceful brave fun nice funny laugh smile celebrate warm sweet lovely'.split()
FEEL = 'emotion feeling happy sad angry afraid surprise love hate jealous bored excited nervous worried calm lonely proud ashamed embarrassed confused tired hope disgust'.split()
KEEP = re.compile(r'(Synonyms|Hyponyms|Near synonyms|Various)', re.I)
def words(term):
    p = fetch('https://en.wiktionary.org/wiki/Thesaurus:' + urllib.parse.quote(term))
    if not p: return set()
    out = set()
    # split by headings; keep only synonym-like sections
    parts = re.split(r'<h[2-5][^>]*>(.*?)</h[2-5]>', p)
    for k in range(1, len(parts) - 1, 2):
        head = re.sub('<[^>]+>', '', parts[k])
        if KEEP.search(head) and not re.search('Antonym', head, re.I):
            for t in re.findall(r'<a href="/wiki/[^"#:]+(?:#English)?" title="([^"]+)"', parts[k + 1]):
                t = html.unescape(t)
                if re.fullmatch('[a-z]+', t): out.add(t)
    return out

def thesaurus():
    res = {}
    for name, terms in (('dark', DARK), ('bright', BRIGHT), ('feeling', FEEL)):
        s = set()
        for t in terms: s |= words(t)
        res[name] = sorted(s); print(name, len(s), flush=True)
    json.dump(res, open(os.path.join(OUT, 'thesaurus.json'), 'w'), indent=0)

if __name__ == '__main__':
    if 'thesaurus' not in sys.argv[1:]: crawl_fields()
    if 'fields' not in sys.argv[1:]: thesaurus()
