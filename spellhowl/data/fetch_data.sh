#!/usr/bin/env bash
# Downloads every raw source the lexicon build uses into data/raw/ (and fonts into data/fonts/).
# Pinned versions/URLs so `bash data/fetch_data.sh && python3 data/build_lexicon.py` is reproducible.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p raw fonts
get() { [ -s "$2" ] || curl -sSfL -o "$2" "$1"; echo "ok  $2"; }

get https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt raw/words_alpha.txt
get https://raw.githubusercontent.com/dwyl/english-words/master/LICENSE.md raw/dwyl-LICENSE.md
get https://raw.githubusercontent.com/fnielsen/afinn/master/afinn/data/AFINN-en-165.txt raw/AFINN-en-165.txt
get https://raw.githubusercontent.com/fnielsen/afinn/master/LICENSE raw/afinn-LICENSE
get https://raw.githubusercontent.com/first20hours/google-10000-english/master/20k.txt raw/google-20k.txt
get https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english.txt raw/google-10000-english.txt
get https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-no-swears.txt raw/google-10000-english-no-swears.txt
get https://raw.githubusercontent.com/first20hours/google-10000-english/master/LICENSE.md raw/google10k-LICENSE.md
get https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en raw/ldnoobw-en.txt
get https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/LICENSE raw/ldnoobw-LICENSE

if [ ! -d raw/wordnet/package/dict ]; then
  curl -sSfL -o /tmp/wordnet-db.tgz https://registry.npmjs.org/wordnet-db/-/wordnet-db-3.1.14.tgz
  mkdir -p raw/wordnet && tar xzf /tmp/wordnet-db.tgz -C raw/wordnet
fi
echo "ok  raw/wordnet (WordNet 3.1 via wordnet-db 3.1.14)"
if [ ! -d raw/badwords/package ]; then
  curl -sSfL -o /tmp/badwords.tgz https://registry.npmjs.org/badwords/-/badwords-1.0.0.tgz
  mkdir -p raw/badwords && tar xzf /tmp/badwords.tgz -C raw/badwords
fi
echo "ok  raw/badwords (npm badwords 1.0.0)"

get https://raw.githubusercontent.com/google/fonts/main/ofl/pressstart2p/PressStart2P-Regular.ttf fonts/PressStart2P-Regular.ttf
get https://raw.githubusercontent.com/google/fonts/main/ofl/pressstart2p/OFL.txt fonts/OFL-PressStart2P.txt
get https://raw.githubusercontent.com/google/fonts/main/ofl/vt323/VT323-Regular.ttf fonts/VT323-Regular.ttf
get https://raw.githubusercontent.com/google/fonts/main/ofl/vt323/OFL.txt fonts/OFL-VT323.txt
