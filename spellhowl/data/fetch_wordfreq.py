#!/usr/bin/env python3
"""Word frequencies (Zipf scale) for every candidate word, from the `wordfreq` package.

    pip install wordfreq==3.1.1 && python3 data/fetch_wordfreq.py

Writes data/raw/wordfreq_en.tsv.gz: `word<TAB>zipf` for every word in words_alpha.txt, the word-game
lists (Wordnik, ENABLE), extra_words.txt and the category sources whose English frequency is above zero. Zipf = log10(occurrences per billion
words): 6 is 'the'/'and' territory, 4.5 a very common word, 3 a word most people know, 1 rare.
wordfreq blends subtitles, Wikipedia, books, news, Reddit and Twitter, and lists inflected forms
separately, so 'crickets' and 'happier' have real counts while 'underer' and 'possiblest' are 0.
Its data is CC BY-SA 4.0 (Robyn Speer, https://github.com/rspeer/wordfreq); see raw/wordfreq-LICENSE.txt and raw/wordfreq-NOTICE.md.
"""
import gzip, json, os
from wordfreq import zipf_frequency

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'raw')
words = {w.strip() for w in open(os.path.join(RAW, 'words_alpha.txt'), encoding='utf-8') if w.strip()}
wk = json.load(open(os.path.join(RAW, 'fields', 'wiktionary.json'), encoding='utf-8'))
for v in wk.values():
    for w in (v if isinstance(v, list) else v.keys()):
        if w.isalpha() and w.islower(): words.add(w)
for f in ('wordnik-wordlist.txt', 'enable1.txt'):
    fp = os.path.join(RAW, f)
    if os.path.exists(fp): words |= {l.strip().strip('"').lower() for l in open(fp, encoding='utf-8') if l.strip()}
words |= {w for l in open(os.path.join(HERE, 'extra_words.txt'), encoding='utf-8') if not l.startswith('#') for w in l.split()}
cur = json.load(open(os.path.join(HERE, 'curation.json'), encoding='utf-8'))
for v in cur.values():
    if isinstance(v, dict): words.update(w for w in v.get('add', []) if w.isalpha())
out = []
for w in sorted(words):
    z = zipf_frequency(w, 'en')
    if z > 0: out.append(f'{w}\t{z:.2f}\n')
with gzip.open(os.path.join(RAW, 'wordfreq_en.tsv.gz'), 'wt', encoding='utf-8', compresslevel=9) as f:
    f.writelines(out)
print(f'{len(out)} of {len(words)} words have a frequency')
