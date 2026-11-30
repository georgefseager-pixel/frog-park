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

# dariusk/corpora category lists (CC0) for the semantic fields
mkdir -p raw/fields/corpora
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/birds_antarctica.json raw/fields/corpora/animals_birds_antarctica.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/birds_north_america.json raw/fields/corpora/animals_birds_north_america.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/cats.json raw/fields/corpora/animals_cats.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/collateral_adjectives.json raw/fields/corpora/animals_collateral_adjectives.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/common.json raw/fields/corpora/animals_common.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/dinosaurs.json raw/fields/corpora/animals_dinosaurs.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/dogs.json raw/fields/corpora/animals_dogs.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/donkeys.json raw/fields/corpora/animals_donkeys.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/horses.json raw/fields/corpora/animals_horses.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/ponies.json raw/fields/corpora/animals_ponies.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/animals/rabbits.json raw/fields/corpora/animals_rabbits.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/architecture/rooms.json raw/fields/corpora/architecture_rooms.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/colors/crayola.json raw/fields/corpora/colors_crayola.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/colors/paints.json raw/fields/corpora/colors_paints.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/colors/web_colors.json raw/fields/corpora/colors_web_colors.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/colors/xkcd.json raw/fields/corpora/colors_xkcd.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/apple_cultivars.json raw/fields/corpora/foods_apple_cultivars.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/beer_styles.json raw/fields/corpora/foods_beer_styles.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/breads_and_pastries.json raw/fields/corpora/foods_breads_and_pastries.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/combine.json raw/fields/corpora/foods_combine.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/condiments.json raw/fields/corpora/foods_condiments.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/curds.json raw/fields/corpora/foods_curds.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/fruits.json raw/fields/corpora/foods_fruits.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/herbs_n_spices.json raw/fields/corpora/foods_herbs_n_spices.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/hot_peppers.json raw/fields/corpora/foods_hot_peppers.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/iba_cocktails.json raw/fields/corpora/foods_iba_cocktails.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/menuItems.json raw/fields/corpora/foods_menuItems.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/pizzaToppings.json raw/fields/corpora/foods_pizzaToppings.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/sandwiches.json raw/fields/corpora/foods_sandwiches.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/sausages.json raw/fields/corpora/foods_sausages.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/tea.json raw/fields/corpora/foods_tea.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/foods/vegetables.json raw/fields/corpora/foods_vegetables.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/games/board_games.json raw/fields/corpora/games_board_games.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/geography/oceans.json raw/fields/corpora/geography_oceans.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/geography/rivers.json raw/fields/corpora/geography_rivers.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/humans/bodyParts.json raw/fields/corpora/humans_bodyParts.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/humans/moods.json raw/fields/corpora/humans_moods.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/humans/occupations.json raw/fields/corpora/humans_occupations.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/building-materials.json raw/fields/corpora/materials_building-materials.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/fabrics.json raw/fields/corpora/materials_fabrics.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/gemstones.json raw/fields/corpora/materials_gemstones.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/layperson-metals.json raw/fields/corpora/materials_layperson-metals.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/metals.json raw/fields/corpora/materials_metals.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/materials/natural-materials.json raw/fields/corpora/materials_natural-materials.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/music/genres.json raw/fields/corpora/music_genres.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/music/instruments.json raw/fields/corpora/music_instruments.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/egyptian_gods.json raw/fields/corpora/mythology_egyptian_gods.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/greek_gods.json raw/fields/corpora/mythology_greek_gods.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/greek_monsters.json raw/fields/corpora/mythology_greek_monsters.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/monsters.json raw/fields/corpora/mythology_monsters.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/norse_gods.json raw/fields/corpora/mythology_norse_gods.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/mythology/roman_deities.json raw/fields/corpora/mythology_roman_deities.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/objects/clothing.json raw/fields/corpora/objects_clothing.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/objects/containers.json raw/fields/corpora/objects_containers.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/objects/objects.json raw/fields/corpora/objects_objects.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/plants/flowers.json raw/fields/corpora/plants_flowers.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/plants/plants.json raw/fields/corpora/plants_plants.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/religion/fictional_religions.json raw/fields/corpora/religion_fictional_religions.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/science/elements.json raw/fields/corpora/science_elements.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/science/planets.json raw/fields/corpora/science_planets.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/sports/sports.json raw/fields/corpora/sports_sports.json
get https://raw.githubusercontent.com/dariusk/corpora/master/data/words/interjections.json raw/fields/corpora/words_interjections.json
get https://raw.githubusercontent.com/dariusk/corpora/master/README.md raw/fields/corpora-README.md   # states the CC0 licence
# Wiktionary categories and Thesaurus pages: python3 fetch_wiktionary.py (slow and polite; results committed)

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

# word frequencies for the commonness tiers (needs the wordfreq package; the output is committed)
# pip install wordfreq==3.1.1 && python3 fetch_wordfreq.py
get https://raw.githubusercontent.com/rspeer/wordfreq/master/LICENSE.txt raw/wordfreq-LICENSE.txt
get https://raw.githubusercontent.com/rspeer/wordfreq/master/NOTICE.md raw/wordfreq-NOTICE.md

# word-game dictionaries (Wordnik: MIT; ENABLE: public domain)
get https://raw.githubusercontent.com/wordnik/wordlist/main/wordlist-20210729.txt raw/wordnik-wordlist.txt
get https://raw.githubusercontent.com/wordnik/wordlist/main/LICENSE raw/wordnik-LICENSE
get https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt raw/enable1.txt
# raw/names.txt is committed (built once from the SSA baby-name and US Census surname files; see data/README.md)
