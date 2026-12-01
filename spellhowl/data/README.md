# SPELLKIN word data

Everything the game knows about words is built here from open data, reproducibly:

```sh
bash data/fetch_data.sh          # downloads the raw sources into data/raw and fonts into data/fonts
python3 data/build_lexicon.py    # builds data/out/ (about 8 s)
```

## Outputs (`data/out/`)

| File | What it is |
|---|---|
| `dictionary.txt` | every accepted word (216,290), one per line, sorted |
| `dictionary_ranked.tsv` | word, commonness tier (0 = very common … 5 = obscure), wordfreq Zipf frequency, lemma |
| `common.txt` | tiers 0–2 only (≈19.2k everyday forms) |
| `fields/<field>.core.txt` | clear, common members of a semantic field |
| `fields/<field>.extra.txt` | looser members (secondary senses, rarer words, plurals) |
| `stats.json` | counts and payload sizes |
| `lexicon.gz.b64` | the payload inlined into the game (≈594 KB) |

FEELING is widened the same way: curated seeds (doubt, trust, curiosity, happy, afraid…), plus
adjectives WordNet links to feeling nouns (happiness → happy), plus main-sense synonyms of
adjective seeds, since WordNet files many feelings outside `noun.feeling` and has no feeling
adjectives there at all.

Fields: creature, food, bodypart, colour, weapon, clothing, building, drink, bird, tree, plant, flower,
feeling, vehicle, metal, music, water, fruit, tool, furniture, gem, myth, bug, sealife, vegetable,
sweet, sport, job, weather, land, space, shape, dance, game, family, sound, magic, plus the
connotation fields dark and bright.

**Fields are topical: "anything to do with X", not only "a kind of X".** TREE takes leaf, bark,
branch, acorn, sap and forest as well as oak and pine; BIRD takes wing, beak, nest and flock. On top
of the kinds-of sources below, a topical layer (`topics.json`, applied last) adds:
1. hand-picked topic words for every field: clear members (core);
2. WordNet part, substance and member meronyms of each field's roots (a tree's trunk and crown), and
   for living things also of each member (an oak's acorn, a fish's fin), but only where that part is
   the word's main sense and of a fitting broad kind (lexicographer file): looser members (extra);
3. words whose main sense's WordNet definition mentions the topic (unambiguous keywords per field:
   tree, timber, conifer...; never generic ones like *body* or *device*), again only of a fitting kind:
   extra;
4. -ing / -ed / -ish forms of clear members (blossoming, feathered): extra;
5. a short per-field drop list for what still drifts (a hotel is not FOOD, a spoon not a SHAPE).
Splitting words into compounds (bee+hive) and -er / -y forms were tried and dropped: too much noise
(stir+ring, treasurer). A new field, PLANT (leaf, grass, moss, seed, vine...), joins the battle
menus and the NATURE rule (the union of the nature fields) used when naming the professor and the
village. Each field's chip hint comes from `topics.json` (TREE: "trees and all about them").

**Topic verbs.** A topic can name WordNet verb senses (`topics.json` "verbs", e.g. WATER: flow.2
'move along, of liquids', pour, swim, wet, splash, drip; WEATHER: rain, snow; FOOD: eat, cook (by
heating); DRINK: drink; SOUND: make a noise; MUSIC: sing; DANCE: dance). Every more specific verb
under one joins as a looser member, with its verb forms: WATER gets trickle, dribble, gush, seep,
ooze, spurt, moisten; FOOD fry, braise, gobble; MUSIC croon, warble, yodel. A verb only counts when
that sense is one of its two main verb senses and makes up at least a quarter of how the word is used
(tagged senses), so *run*, *salt*, *jet* and *down* stay out; per-field drop lists catch the rest
(centrifuge, regurgitate). SPELLKIN, the game's own word, is in the dictionary (and MAGIC, CREATURE).

**Word families: a field takes a member's variations.** After everything else, every field takes
the family of each of its members as looser members (extra), one step only: if IRIDESCENT is BRIGHT,
so are IRIDESCENCE and IRIDESCENTLY; WATER takes watery and oceanic, SPACE starry and cosmically,
FEELING happiness and happily. The family is:
- regular inflections (plurals; verb and -er/-est forms only for clear members, and only in fields
  about qualities or activities, so FOOD's *ham* does not bring *hammed*);
- WordNet's word-level derivational and pertainym links from the word's main sense, only to words
  whose own main sense that is, and only links that keep the meaning: adjective ↔ noun quality,
  adjective → adverb, adjective ↔ verb (bright, brighten), noun → adjective (star, starry). Noun → noun
  and verb → noun links mostly make people and things (stone → stoner, jewel → jeweler) and are not
  used. In fields about things (everything but dark, bright, feeling, colour, sound, weather, shape) a
  member counts by its noun sense only (current, a WATER word, does not bring *currency*);
- -ness and -ly (gloomy → gloominess, gloomily), and -ent ↔ -ence, -ant ↔ -ance, -ic → -ically, for
  real adjectives, when the result is a dictionary word;
- "relating to" adjectives of a clear noun member: WordNet links them only one way (marine → sea),
  so the build reverses the link, where it is each word's main sense: sea → marine, ocean → oceanic,
  bird → avian, moon → lunar, flower → floral, cat → feline, stomach → gastric;
- minus a short hand list of what still drifts (`FAMILY_DROP`: *hurt* is a feeling, *injury* is not).
Dark and bright still never share a word. The build pins `PYTHONHASHSEED`, so it is reproducible.

**Coverage, erring on inclusion.** Each field is the union of: WordNet (hypernym roots per field,
broadened with roots such as tune, ice, mercantile establishment), Wiktionary topic categories
("kinds of X" categories only, e.g. en:Colors with its subcategories en:Reds, en:Blues...; topical
"related to X" categories are skipped because they drift), dariusk/corpora lists (Crayola and
xkcd colours, foods, instruments, occupations...), and hand lists in `curation.json`. A word any
source places in a field joins it; it is *core* (counts as a clear, common example for fairness)
when it is known (tier ≤ 3) and at least two sources agree. Words the sources vouch for that the
base list lacks (taco, latte, hoodie, fries) are admitted to the dictionary with their plurals.
dark / bright / feeling also take synonyms from Wiktionary Thesaurus pages (Synonyms and Hyponyms
sections only). AFINN alone proved unsuitable for these (it is a social-media sentiment
list: it lacks "malevolent" and "baleful" and scores "ominous" +3), so they are built from curated
seed words (`DARK_SEEDS` / `BRIGHT_SEEDS` in the build script) expanded through WordNet (synonyms
sharing an adjective seed's main sense are core; other senses, similar-to adjectives,
derivational forms such as malevolent → malevolence, and pertainym adverbs are extra), with AFINN
≤ −2 / ≥ +2 added as extra. Seeds override AFINN and no word is in both fields.

## How it is built

1. **Base list** (Scrabble-style: real words, no proper nouns, no abbreviations). Every word is 3–15
   letters a–z with a vowel (y counts) and no triple letters, and comes from one of:
   - dwyl `words_alpha.txt` (370k) filtered to lowercase WordNet lemmas, regular inflections of them,
     common irregular forms, and Google-10k function words WordNet lacks (*with*, *their*);
   - the word-game lists: **Wordnik's open wordlist** (198k, MIT; has modern words such as *blog*,
     *selfie*, *podcast*) and **ENABLE** (173k, public domain); they add words WordNet lacks (*avast*,
     *ahoy*, *yikes*, *whoever*, *congrats*) and irregular forms (*arose*, *withdrew*, *larvae*);
   - `extra_words.txt` (a few hand-added words: emoji, wifi, sweetcorn) and the category sources below.
   Proper nouns are out: a word only Wordnik lists that is a first name or surname (`raw/names.txt`:
   US Social Security baby names and the 20k most common US Census surnames, both public domain),
   that WordNet knows only capitalised, or that `brands.txt` lists (brands, places, teams, foreign
   articles) is rejected. Old or dialect words ENABLE spells like names (*texas*, *paris*, *kelly*)
   stay valid, as in Scrabble, but never count as well known (tier 4+). Wordnik's own words count
   as well known only if `modern_words.txt` lists them (hand-checked: *website*, *blog*, *selfie*,
   *screenshot*, *ramen*...); `not_common.txt` caps a few more that are mostly places or brands.
2. **Safety** (obvious ones out, nothing more): slurs and pure profanity (`blocklist.txt`, sections
   "slurs" and "always blocked") are blocked with their endings; abbreviations are blocked exactly
   as written (so *com* no longer blocks *coming*). Every other entry of npm `badwords`, LDNOOBW and
   our list is blocked only if no form of it has an inoffensive WordNet sense, so a word with an
   everyday meaning stays (*balls*, *cock*, *hell*, *bitch* as a female dog, *rape* the plant). A
   lemma is dropped for WordNet's offensive labels only when every one of its senses carries one.
3. **Commonness tier** from the measured frequency of each form (wordfreq Zipf scale,
   `raw/wordfreq_en.tsv.gz`, made by `fetch_wordfreq.py`): tier 0 ≥ 4.5, 1 ≥ 3.8, 2 ≥ 3.2 (about the
   18k forms people use most), 3 ≥ 2.5 (known but rarer: lilac, sleigh, trowel), 4 ≥ 1.5, 5 rarer.
   Because inflected forms are measured on their own, *crickets*, *happier* and *went* are common
   while generated junk (*underer*, *waitings*, *possiblest*) scores 0. Borrowings: an irregular form
   is as familiar as its base (froze/freeze); a regular plural is as familiar as its noun when the
   plural is in real use and at most 1.0 Zipf rarer (tangerines yes, youngs no). Guards: a word
   WordNet knows mostly as a name (Martin) ignores the name's frequency; a word only a category list
   vouches for (cohen) is never better than tier 3; hand-curated field words are at least tier 3.
4. **Semantic fields** from WordNet 3.1 nouns: a word joins a field if one of its senses has a field
   root in its hypernym closure (some fields also accept a whole lexicographer file, e.g.
   `noun.animal`, as “extra”). It is **core** when that sense is prominent for the word (sense rank and
   tag counts; not mainly a verb/adjective) and the word is reasonably common; otherwise **extra**.
   `curation.json` then hand-promotes/demotes a few words per field.
5. **Payload**: a JSON object `{ words: front-coded string, tier: one digit per word, fields: {name:
   {hint, core, extra}} }` where field member lists are delta-coded indices in base 36. Front coding
   stores each word as one character `chr(48 + sharedPrefixLength)` followed by the unshared suffix.
   The JSON is gzipped and base64-encoded; the game decodes it with `DecompressionStream('gzip')`.

## Sources and licences

| Source | Licence | Notes |
|---|---|---|
| [dwyl/english-words](https://github.com/dwyl/english-words) `words_alpha.txt` | Unlicense (public domain), see `raw/dwyl-LICENSE.md` | base word list |
| [WordNet 3.1](https://wordnet.princeton.edu/) via npm [`wordnet-db`](https://www.npmjs.com/package/wordnet-db) 3.1.14 | WordNet License (Princeton, BSD-style); package MIT. See `raw/wordnet/package/LICENSE` | senses, glosses, hypernyms, tag counts. *WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved.* |
| [AFINN-165](https://github.com/fnielsen/afinn) | word list: ODbL 1.0 (per the AFINN README); repository code: Apache 2.0 (`raw/afinn-LICENSE`) | connotation fields |
| [google-10000-english](https://github.com/first20hours/google-10000-english) | **LDC terms**: derived from the Google Web Trillion Word Corpus (LDC2006T13); educational, personal and research use permitted, commercial use not recommended without an LDC licence. See `raw/google10k-LICENSE.md` | admits function words WordNet lacks (with, their); no longer used for commonness |
| [wordfreq](https://github.com/rspeer/wordfreq) 3.1.1 by Robyn Speer, exported by `fetch_wordfreq.py` to `raw/wordfreq_en.tsv.gz` | data CC BY-SA 4.0, code Apache 2.0 (`raw/wordfreq-LICENSE.txt`, `raw/wordfreq-NOTICE.md`); includes Google Books Ngram data (http://books.google.com/ngrams) | commonness tiers |
| [Wordnik wordlist](https://github.com/wordnik/wordlist) 2021-07-29 (`raw/wordnik-wordlist.txt`) | MIT (`raw/wordnik-LICENSE`) | base dictionary: word-game list with modern words |
| [ENABLE](https://github.com/dolph/dictionary) (`raw/enable1.txt`) | public domain | base dictionary: word-game list |
| US SSA baby names (via [hadley/data-baby-names](https://github.com/hadley/data-baby-names)) and US Census 2010 surnames (via [fivethirtyeight/data](https://github.com/fivethirtyeight/data)), merged into `raw/names.txt` | public domain (US government data); the fivethirtyeight repository is CC BY 4.0 | keeps names out of the dictionary |
| Wiktionary topic categories and Thesaurus pages, fetched by `fetch_wiktionary.py` into `raw/fields/wiktionary.json`, `raw/fields/thesaurus.json` | CC BY-SA 4.0 (Wiktionary contributors) | widens the semantic fields; admits everyday words the base list lacks |
| [dariusk/corpora](https://github.com/dariusk/corpora) category lists in `raw/fields/corpora/` | CC0 1.0 | widens the semantic fields |
| npm [`badwords`](https://www.npmjs.com/package/badwords) 1.0.0 | MIT (`raw/badwords/package/LICENSE`) | profanity filter |
| [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) | CC BY 4.0 | profanity filter |
| [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), [VT323](https://fonts.google.com/specimen/VT323) | SIL Open Font License 1.1 (`fonts/OFL-*.txt`) | embedded pixel fonts |

The AFINN-derived lists (`fields/dark.*`, `fields/bright.*`) are a derivative database and remain
under ODbL; attribution: Finn Årup Nielsen, “A new ANEW: evaluation of a word list for sentiment
analysis in microblogs” (2011).

WordNet’s 34 MB of dictionary files are git-ignored to keep the repository light; `fetch_data.sh`
restores the exact version. Everything else in `raw/` is committed.

> **Licence note.** Commonness now comes from wordfreq (CC BY-SA 4.0). google-10000-english (LDC
> terms, non-commercial) is only used to admit a few function words WordNet lacks; for a
> commercial release replace that one use with a hand list of function words and rebuild.
