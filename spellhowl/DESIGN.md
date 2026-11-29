# SPELLHOWL — design notes

*A lexicon of frost.* Wren, a young lexicaster, walks the snowbound Hushwood where beasts and
spirits have learned to eat words. Every monster shows its weak points as **rules**; Wren speaks
words that satisfy all of them at once. The monsters bite back in real time, and every bite
devours a valid word, so it is gone for good.

## Architecture

Plain HTML + canvas + modest JS, no framework or bundler at runtime. Sources live in `src/` as
classic scripts sharing one global namespace `SH`, so they work from `file://` and from a single
inlined page alike. A small build step (`tools/build.py`) inlines every script, the CSS,
both fonts (base64) and the lexicon payload into one `index.html` with no runtime network requests.

```
src/palette.js          master palette + shading ramps           (SH.pal)
src/sprites/rig.js      SDF part rig -> palette-indexed frames    (SH.rig, SH.shape)
src/sprites/*.js        hero + 3 enemies: bones, parts, poses     (SH.sprites.*)
src/background.js       layered parallax backdrop, 3 themes       (SH.background)
src/pixfont.js          Press Start 2P thresholded to hard pixels (SH.pixfont)
src/lexicon.js          decode payload, word/field queries        (SH.lexicon)
src/rules.js            rule atoms, stacking, fairness solver     (SH.rules)
src/enemies.js          enemy definitions (data)                  (SH.ENEMIES)
src/battle.js           reusable battle module + monster FSM      (SH.battle, pure logic)
src/scene.js            canvas renderer, actors, juice            (SH.scene)
src/ui.js, styles.css   JRPG windows, chips, tiles, keyboard      (SH.ui)
src/audio.js            WebAudio chiptune + SFX                   (SH.audio)
src/game.js             title / camp / battle / results, save     (SH.game)
preview/sprites.html    every sprite and frame at 8x, backdrops
preview/scene.html      composition test (backdrop + fighters at real scale)
data/                   word pipeline (see data/README.md)
tests/                  bot.js (headless tuning), play.js (end-to-end), shot_*.js, audio.js
tools/sheet.js          node contact-sheet renderer for fast art iteration
```

**Enemy definitions** will be data: `{ id, name, sprite, theme, hp, interval, enrageAt,
enrageInterval, bite:[min,max], rules:{ menus by depth, field weights }, burns:{ field, bias } }`.
Adding an enemy is one object plus a sprite file.

## Screen and layout

- Portrait-first. The scene canvas is integer-scaled in **physical** pixels: `scale = floor(physW / 200)`,
  logical width = `floor(physW / scale)` (≈ 192–230 px), height = whatever is left above the UI.
  `image-rendering: pixelated`, no fractional scaling ever.
- Scene is bottom-anchored on a ground line; sprites are placed relative to it, so nothing is cropped
  from 360×640 phones to desktop. On wide screens the game column is centred and capped.
- UI is DOM (crisp text, real touch targets) styled as classic JRPG windows: blue gradient fill, white
  2px border with pixel-stepped corners, Press Start 2P headers, VT323 body.

## Palette (37 colours, `src/palette.js`)

| Ramp | Colours (dark → light) | Used for |
|---|---|---|
| night | ink `#0b0a17` · night1–4 · slate · dusk · frost · snow2 · snow1 · white | sky, mountains, snow, UI windows, outlines of cool things |
| fur | fur0 `#2b1f3d` → fur5 `#ebdfcf` | wolf; violet shadows warming to cream |
| warm | wine · crim0 · crim1 · ember · amber · gold · pale | Wren's cloak, fire, UI highlights, damage numbers |
| teal | teal0–3 | spirit fire, aurora |
| violet | vio0–3 | wyrm wings, magic, aurora |
| ice | ice0, ice1 | eyes, crystals, spines |
| skin | skin0–2 | Wren's face and hands |

Ramps are **hue-shifted**: each step darker drifts toward violet/blue and gains saturation, each step
lighter drifts toward warm cream/gold. Outlines are always a tinted dark from the part's own ramp
(`fur0`, `wine`, `ink`), never pure black.

## Art pipeline and rules

Sprites are not drawn with noise or filters. Each one is a **skeletal rig of shaded parts**:

- **Shapes** are signed distance fields (circles, ellipses, tapered capsules, chains, polygons,
  smooth unions, subtractions) authored in rest-pose pixel coordinates, plus deliberate modifiers:
  swept fur *tufts* on silhouettes, ragged *hems* with varied tooth lengths.
- **Bones** carry parts; poses are per-bone rotate/offset/scale. Each frame is rasterised fresh at
  pixel resolution, so rotated limbs stay crisp: no rotated-bitmap smearing.
- **Light**: one key light from the upper left (the moon sits upper left in every backdrop). The SDF
  gradient and depth bend a normal like a rounded volume; parts can blend toward a larger ellipsoid
  `form` so a torso shades as one mass instead of a pillow per part.
- **Hard bands**: Lambert is cut into 5 bands (deep shadow, shadow, base, light, highlight), plus a
  crisp 1px lit rim on light-facing edges.
- **Hand-crafted conventions, applied deterministically**:
  - *fur fringe*: light clumps drip as 1–3px spikes into the shadow band below;
  - *orphan clean-up*: lone band pixels take the majority tone; lone silhouette pixels and pinholes go;
  - *contact shadows*: front parts darken the part behind by one band, or draw a 1px inner line
    (jaw against head);
  - *selective outline*: darkest on shadow sides, a coloured dark on lit sides;
  - *snow bounce*: down-facing silhouette edges in shadow pick up cool reflected light;
  - *decals*: hand-placed pixel clusters for eyes, nose, fangs, claws, glints and fur strokes.
- **Animation**: idle breathing (4 frames), windup crouch (2), lunge plus a smear frame (speed streaks
  generated from the trailing edge), recoil, stagger (2); hero idle, cast (2), guard, hurt, victory,
  down. Hurt flash and the defeat dissolve (ordered Bayer-threshold dissolve into ice sparkles) are
  runtime effects.

### The cast

| | Sprite | Frame | Design |
|---|---|---|---|
| Hero | **Wren** | 96×80 (≈48px tall) | crimson hood and cloak, cream fur collar, slate tunic, staff with an ice-rune crystal |
| Enemy 1 | **Rimefang**, frost wolf | 128×84 | deep chest, tucked belly, digitigrade hind legs, raised hackles, pale ruff, sabre tail, ice eyes |
| Enemy 2 | **Gloamwight**, barrow spirit | 104×100 | floating violet-black shroud with animated tatters, skull in a void hood, raised claw, teal soul-lantern |
| Boss | **Hoartongue the Unspoken**, frost wyrm | 136×116 | S-necked drake, ice horns and spines, pale ribbed belly, scalloped violet wing, magenta eyes |

### Backdrop

Stepped-band sky (no dither), seeded star field with twinkling glints, a moon with a two-step halo,
aurora curtains (translucent stepped bands, like SNES colour math), three ridges whose faces are
split by diagonal spines into lit and shadow sides with jagged snow tongues, a belt of tiered pines,
large framing pines, a snowfield with lit dune crests, drifting fog bands, and three depths of
falling snow (the nearest passes in front of the fighters). Three themes recolour it per enemy:
`hushwood`, `barrow`, `spire`.

## Rules and combat (as built)

- **Atoms** (`src/rules.js`): first letter, last letter, length exact / at least, vowel count, double
  letter (DOUBLE LL means LL), letter pair (no doubled pairs, so the two never overlap), no E, same first and last letter, uses J/Q/X/Z, semantic field (21 WordNet
  fields + dark / bright connotation). Chips show a short label plus the parameter in a gold plate.
- **Stacking**: each hit adds a rule (max 4), multiplier `1 + 0.3 × (depth − 1)`; casting at depth 4
  is an OVERLOAD (×2.5, +12 HP) and the stack resets to one rule. A rule family never repeats in a
  stack or back to back. Menus (easy / medium / hard) and semantic chance are set per foe and depth.
- **Fairness**: a new rule is offered only if the live pool keeps ≥ 6 known words (tier ≤ 3) or
  ≥ 3 common ones (tier ≤ 2, core members of any field) *plus a per-foe reserve*. If the menus
  cannot find one, an exhaustive search over every atom and parameter runs; if even that fails the
  stack re-rolls instead of dead-ending. Burns respect a floor: the monster prefers its own field
  and common words, falls back to obscure valid words, and devours nothing rather than starve the
  stack. Used and devoured words leave the pool.
- **Crumble (mercy rule)**: bites never edit rules, with one exception. Three bites taken while the
  stack is unchanged (no successful cast or swap in between) make its newest rule crumble away; the
  chip cracks a little more with each bite. A lone rule re-rolls instead. Slow players get easier words
  but a lower multiplier; fast players keep climbing to overloads.
- **Pushback**: every word that lands knocks the bite charge back by
  `min(60%, 2.5%·letters + 8% if rare + 4% per J/Q/X/Z + 5% per extra rule in the stack)` of the bar
  (a parry already resets it to 30%).
- **Stun**: a word of 8+ letters dazes the foe, freezing its bite charge for
  `min(2.0, 0.9 + 0.25 × (letters − 8))` s (cast mid-bite: it takes effect when the foe recovers).
- **Monster FSM** (`src/battle.js`, pure logic): idle (charging) → windup (0.9 s + ward bonus;
  picks and shows the word) → lunge (0.16 s) → bite → recover; a valid cast during windup parries
  (×1.5, word saved, charge back to 30%, stagger). Enrage below 35% HP shortens the interval.
- **Binding** (catching): a gold BIND bar under the foe's HP measures the *quality* of the fight,
  not its length: it fills with the share of the foe's HP taken by quality hits. Overloads,
  parries, stuns (8+ letter words) and rare words count fully, three-rule words count half, plain
  one- and two-rule words not at all (overkill does not count); bites drain 4%. It is full once
  quality hits have dealt 80% of the foe's HP, so a fast, brilliant kill fills it as surely as a
  long fight, and there is never a reason to hold back. It locks once full. If it is full when the
  foe falls, the foe is held in a rune circle and Wren gets ONE word that must obey four fresh
  rules (a fair stack built by `stack.growTo(4)`; words spoken this battle stay spent). Typos and
  spent words shake without using the chance; a real word that misses a rule ends it (the foe
  slips away; the fight is still won).
- **Names**: every species is `???` until first bound; the word that first bound it becomes its
  name everywhere (foe window, camp, results), stored in the save as `bound[id]`.
- **Damage**: `(5 + 3.5·len + 10 if rare + 4 per J/Q/X/Z) × stack × (1 + 0.15·min(combo, 6)) ×
  2.5 overload × 1.25 if 8+ letters × 1.5 parry`. A bite resets the combo.
- **Foes** (`src/enemies.js`): Rimefang 330 HP / 6.5 s / bite 10–14; Gloamwight 370 / 6.2 / 10–14;
  Hoartongue 440 / 6.0 / 11–15.

### Tuning (tests/bot.js, human-paced player models)

Bots find words in the real dictionary, think for a time that grows with stack depth and shrinks
with the number of options, type at phone speed, and try to parry. Later foes are met with the
extra max HP a player would have levelled into. Run of record (`docs/game/bot_report.txt`, 30 fights per cell; "bind" = share of wins with a full BIND bar):

| foe | expert | skilled | casual | idle |
|---|---|---|---|---|
| Rimefang | 93%, ~38 s, bind 64% | 87%, ~48 s, bind 46% | 7%, ~57 s, bind 0% | 0% |
| Gloamwight | 100%, ~38 s, bind 70% | 53%, ~54 s, bind 25% | 0% | 0% |
| Hoartongue | 93%, ~53 s, bind 36% | 43%, ~54 s, bind 38% | 0% | 0% |

Zero dead-end stacks across all runs. Real players will be slower to start and faster with
practice; the numbers live in `src/enemies.js`.

## Audio (`src/audio.js`)

WebAudio only: 12.5 / 25 / 50% pulse waves via PeriodicWave, triangle bass, LFSR noise drums, a
25 ms look-ahead sequencer. Battle theme in A minor at 152 BPM (arpeggiated octave bass, thin
pulse arpeggio, 25% lead, kick / snare / hats, harmonic-minor E-major turnaround), speeding up when
the foe is enraged; a slow camp theme. SFX: key taps, delete, cast, impact (pitch rises with combo),
parry, windup, bite, invalid, overload, swap, hint, enrage, heal, level up, dissolve, transition;
victory and defeat jingles. Audio unlocks on the first gesture; mute is saved.

## Overworld (`src/world/`)

- `people.js`: hand-authored 16×20 grids for a hooded figure in three views (down, up, side; left is
  mirrored) with stepping feet and a one-pixel walking bob; characters are palette swaps (Wren,
  elder, innkeeper, warden, hunter, child, scribe, mother).
- `tiles.js`: every tile painted in code from the master palette with fixed patterns (no noise):
  snow, deep drifts (16 layouts, animated spindrift), snow-dusted cobbles with soft edges, cliffs
  with snow caps, tiered pines, bushes, rocks, fences, animated braziers, signs, graves, dead
  trees, a snowman, ice; building fronts (shingled roofs under a snow blanket, icicles, glowing
  windows, door, sign icon); interiors (floorboards, wallpaper and wainscot, windows, counter, bed,
  bookshelf, hearth, table, barrel, rug, exit mat).
- `maps.js`: Emberhold (24×20), the Inn, Lexicon Hall and cottage interiors, and three snowstorm
  areas, built with small drawing helpers (rect, blob, scatter) plus NPCs, signs, warps, roamers
  and the boss.
- `world.js`: tile-grid movement (0.19 s/tile, held direction keeps walking), camera clamped to the
  map, depth-sorted objects, building footprints with door warps and fades, talk to NPCs (and
  across counters), signs, wandering villagers. Monsters on the map are the battle rigs
  re-rasterised at ~0.3 scale, so they match the fights exactly. They wander their deep-snow
  fields, notice Wren within 4 tiles (**!**), chase at a little over half Wren's speed, and
  start a battle on contact. After a fight, a beaten roamer is gone and the others back off for
  3 s. Overlays: night dimming with warm stepped light pools at braziers, hearths and windows;
  a gloom tint in the barrows; driving snow, gusts and a stepped vignette in the storm areas.
- Progression: the Spire gate opens once the barrow spirit is beaten; the wyrm waits on the
  summit and is fought by speaking to it; defeating it sets a flag the elder and town respond to.
