# SPELLHOWL *(working title)*

A retro JRPG with a real-time word battle, built for the phone. Wren, a young lexicaster, faces
monsters whose weak points are word rules. Type words that satisfy every rule to strike; each hit
stacks another rule. Meanwhile the monster charges, winds up, and devours a valid word from the
shared pool. Cast during its windup to parry.

**Play:** open `index.html`. It is one self-contained file (≈0.5 MB: code, pixel fonts and a
101k-word lexicon inlined), works offline, and makes no network requests.

## Controls
On-screen keyboard (or a physical one): letters, **DEL** (Backspace), **CAST** (Enter),
**SWAP** (Tab) replaces the newest rule but speeds the foe up, **HINT** (?) shows the first two
letters of a good word. ♪ toggles sound.

## Structure
Title → camp (EXP, levels, gifts: +HP / +hint / longer parry window, pack of loot) → battle →
results (damage, best and longest word, max stack depth, parries, overloads, time, EXP, loot) →
camp. Three foes of rising difficulty: a frost wolf (letter rules), a barrow spirit (semantic rules) and
a frost wyrm boss (deep stacks). Their names are ??? until you **bind** one: fill the BIND bar by
playing well, then land one four-rule word when it falls; that word becomes the species' name. Progress is saved in
`localStorage`.

## Development
```sh
bash data/fetch_data.sh && python3 data/build_lexicon.py   # word data (see data/README.md)
python3 tools/build.py                                      # src/ -> index.html (single file)
```
`src/index.html` is the same game unbundled (open it directly while editing).

| Test | What it checks |
|---|---|
| `node tests/bot.js 30` | headless fights with expert / skilled / casual / idle player models for every foe: win rates, fight length, parries, overloads; fails on any dead-end stack or if the idle player wins |
| `node tests/play.js <dir>` | real page at 390×844: title → camp → a fight played by an in-page bot through the real input path → results → level-up → an idle fight that must be lost; fails on console errors or network requests |
| `node tests/shot_game.js <dir> wolf\|wight\|wyrm` | screenshots at 360×640, 390×844, 1280×800: typing, windup, parry, overload |
| `node tests/mechanics.js` | stun, crumble, pushback, overload, bind meter, double-letter rules, binding stacks |
| `node tests/bind.js <dir>` | binding flow in the browser: ??? names, the one-chance screen, typo keeps the chance, naming, slip-away |
| `node tests/audio.js` | every song, SFX and jingle produces signal; mute is silent |
| `node tests/shot_preview.js <dir>` | sprite preview page renders without errors |

Art: `preview/sprites.html` shows every sprite frame at 8x; `node tools/sheet.js wolf out.png 8`
renders contact sheets without a browser. See `DESIGN.md` for architecture, palette and the art
pipeline.
