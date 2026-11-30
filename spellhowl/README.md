# SPELLHOWL *(working title)*

A cosy pixel-art adventure with a real-time word battle, built for the phone. Wren, a little word
witch from the flower village of Petalbrook, faces wobbly critters whose weak points are word
rules. Type words that satisfy every rule to strike; each hit stacks another rule. Meanwhile the
critter charges, winds up, and gobbles a valid word from the shared pool. Cast during its windup
to parry.

**Play:** open `index.html`. It is one self-contained file (≈0.5 MB: code, pixel fonts and a
101k-word lexicon inlined), works offline, and makes no network requests.

## Controls
**Overworld:** D-pad (or arrow keys / WASD) to walk, **A** (Enter / Space / Z) to talk, read signs
and advance text, **MENU** (Esc / M / X) for HP, the critters you have named, help and sound.

**Battle:** on-screen keyboard (or a physical one): letters, **DEL** (Backspace), **CAST** (Enter),
**SWAP** (Tab) replaces the newest rule but speeds the foe up. **FRIEND** (?, bottom left): once you
have named a critter, its icon lights up whenever its name fits every rule on screen; tap it and it
bounds in for one big hit per fight, bigger the more rules its name fits (×1.5 / ×2.5 / ×3.5).

## Structure
Title → **Petalbrook**, a flowery village you walk around, starting outside Wren's front door: home
(Gran's tea and a nap restore HP and save), the Word Lab (Prof. Fennel, your guide, and Sorrel),
a neighbour's cottage, a locked house with someone napping inside, villagers, signs, a mailbox,
a lily pond. Outside the village are three wild areas where critters hide in the long grass; when
one notices you (**!**) it hops after you and a battle starts on contact:
- **Clover Meadow** (south): jellies
- **Mossy Glade** (east): mossy slimes (and a jelly)
- **Honey Hill** (north, Bea opens the path once a mossy slime is beaten): the boss waits on top

Wren's HP carries over between battles; losing wakes you at home. Battles give EXP; each level adds
+10 max HP plus a perk (even levels: named friends hit 20% harder; odd levels from 3: a longer parry
window) and plays a short level-up scene. Species are **???** until you bind
one: fill the BIND bar by fighting (every word helps; overloads, parries, long and rare words help most), then land one word that obeys a full stack of rules (three, for the critters around Petalbrook) when it falls, and that word
becomes its name in a naming ceremony (the critter reacts to the word you chose). Progress (position, HP, flags, names) is saved in `localStorage`.

## Development
```sh
bash data/fetch_data.sh && python3 data/build_lexicon.py   # word data (see data/README.md)
python3 tools/build.py                                      # src/ -> index.html (single file)
```
`src/index.html` is the same game unbundled (open it directly while editing).

| Test | What it checks |
|---|---|
| `node tests/bot.js 30` | headless fights with expert / skilled / casual / idle player models for every foe: win rates, fight length, parries, overloads; fails on any dead-end stack or if the idle player wins |
| `node tests/play.js <dir>` | real page at 390×844: title → overworld → a fight played by an in-page bot through the real input path → results → back to the map → menu → an idle fight that must be lost → wake at home; fails on console errors or network requests |
| `node tests/shot_game.js <dir> jelly\|moss\|king` | screenshots at 360×640, 390×844, 1280×800: typing, windup, parry, overload |
| `node tests/difficulty.js 1000` | builds 1,000 rule stacks per foe the way fights do; at each depth counts well-known answers (top ~18k forms, or known clear members under a meaning rule) and measures findability (answers ÷ what the stack's best one or two cue rules bring to mind); prints the hardest stacks with answers; fails if any stack drops below the foe's `minKnown` / `minDensity` floors |
| `node tests/mechanics.js` | stun, rules untouched by bites, length judged against the rules, pushback, overload, bind meter, double-letter rules, binding stacks |
| `node tests/dpad.js` | presses every on-screen D-pad button twice with real touch input: Wren moves the right way each time and no button shifts |
| `node tests/world.js <dir>` | overworld walkthrough: village, a door, Prof. Fennel, the meadow, a roaming jelly starts a battle, return, menu, a nap at Gran's (40 → full HP), the hill path, the boss |
| `node tests/bind.js <dir>` | binding flow in the browser: ??? names, the one-chance screen, typo keeps the chance, the naming ceremony and its card, the level-up scene and its perk, the FRIEND button lighting up and helping once, slip-away |
| `node tests/audio.js` | every song, SFX and jingle produces signal; mute is silent |
| `node tests/shot_preview.js <dir>` | sprite preview page renders without errors |

Generated art: the battle sprites for Wren and the three critters (pink bunny jelly, Spotcap the
grumpy mushroom, the Bee Queen) were made with PixelLab (base sprites with `create-image-pixen`,
motion with `animate-pixminimax`). Sources, prompts and seeds are in `art/`;
`python3 tools/import_art.py` quantizes them to shared palettes and packs them into
`src/gen/art_data.js` (then run `tools/build.py`). `art/manifest.json` maps generated frames to
in-game animations. Check PixelLab's terms for commercial use before shipping.

Procedural art: `preview/sprites.html` shows every sprite frame at 8x; `node tools/sheet.js jelly out.png 8`
renders contact sheets without a browser. See `DESIGN.md` for architecture, palette and the art
pipeline.
