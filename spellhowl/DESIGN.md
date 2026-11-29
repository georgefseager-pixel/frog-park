# SPELLHOWL — design notes

*Words, critters, friends.* Wren, a little word witch from the flower village of Petalbrook,
sets out because something has been nibbling the village's words. Every critter shows its weak
points as **rules**; Wren speaks words that satisfy all of them at once. The critters bite back
in real time, and every bite gobbles a valid word, so it is gone for good. The look is sunny,
soft and round: pastel skies, flower meadows, bouncy slimes, candy-coloured UI.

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
- UI is DOM (crisp text, real touch targets): paper-white cards with a soft pink pixel rim, rounded
  candy keys with a coloured underside, pill-shaped bars, Press Start 2P headers, VT323 body.

## Palette (37 colours, `src/palette.js`)

| Group | Colours | Used for |
|---|---|---|
| darks | ink `#2b1d2f` · shade | outlines (a soft plum, never black), interior backdrop |
| warm neutrals | cocoa · tan · sand · cream · paper · white | wood, paths, paper UI, Wren's hair |
| greens | forest · leaf · grass · lime · mint | meadows, trees, the moss slime, the D-pad panel |
| blues | navy · ocean · sky · ice · cloud | sky, pond, Wren's tunic, cool highlights |
| pinks | berry · rose · pink · blush | the jelly, roofs, UI accents, petals |
| purples | grape · lilac · lavender | Wren's hat, the BIND bar, magic |
| yellows | rust · orange · honey · lemon · butter | the king, stars, CAST, letter tiles |
| teals, red, skin | teal · aqua · seafoam · cherry · skin0–2 | HINT key, berries, faces |

Ramps are **hue-shifted**: darker steps lean plum/blue, lighter steps lean butter-warm. Older code
names from the first palette (`night1`, `frost`, `gold`, …) are aliases onto these 37 colours, so
every effect stays in palette.

## Art pipeline and rules

Sprites are not drawn with noise or filters. Each one is a **skeletal rig of shaded parts**:

- **Shapes** are signed distance fields (circles, ellipses, tapered capsules, chains, polygons,
  smooth unions, subtractions) authored in rest-pose pixel coordinates, plus deliberate modifiers:
  swept fur *tufts* on silhouettes, ragged *hems* with varied tooth lengths.
- **Bones** carry parts; poses are per-bone rotate/offset/scale. Each frame is rasterised fresh at
  pixel resolution, so rotated limbs stay crisp: no rotated-bitmap smearing.
- **Light**: one key light from the upper left (the sun sits upper left in the backdrops). The SDF
  gradient and depth bend a normal like a rounded volume; parts can blend toward a larger ellipsoid
  `form` so a torso shades as one mass instead of a pillow per part.
- **Hard bands**: Lambert is cut into 5 bands (deep shadow, shadow, base, light, highlight), plus a
  crisp 1px lit rim on light-facing edges.
- **Gel material** (the slimes): instead of per-part banding, the body is shaded as one smooth
  ellipsoid with light passing *through* it (a glow in the lower body), thicker darker edges, a
  reflected rim on the lower right, and 2×2 ordered dither only where one band meets the next.
  Speculars are a soft halo, a crescent streak and a dot; a few suspended bubbles sell the
  translucency. Eyes are anime-style: two highlights and a tinted lower iris.
- **Hand-crafted conventions, applied deterministically**:
  - *fur fringe*: light clumps drip as 1–3px spikes into the shadow band below;
  - *orphan clean-up*: lone band pixels take the majority tone; lone silhouette pixels and pinholes go;
  - *contact shadows*: front parts darken the part behind by one band, or draw a 1px inner line
    (jaw against head);
  - *selective outline*: darkest on shadow sides, a coloured dark on lit sides;
  - *bounce light*: down-facing silhouette edges in shadow pick up soft reflected light;
  - *decals*: hand-placed pixel clusters for eyes, nose, fangs, claws, glints and fur strokes.
- **Animation**: idle breathing (4 frames), windup crouch (2), lunge plus a smear frame (speed streaks
  generated from the trailing edge), recoil, stagger (2); hero idle, cast (2), guard, hurt, victory,
  down. Hurt flash and the defeat dissolve (ordered Bayer-threshold dissolve into ice sparkles) are
  runtime effects (the dissolve now sheds butter and pink sparkles).

### Generated sprites (current)

The battle sprites now come from PixelLab rather than the rig: Wren (mirrored to face right), the
pink bunny **jelly**, **Spotcap** (a grumpy mushroom, Mossy Glade) and the **Bee Queen** (boss, Honey
Hill). Each was generated once as a base image, then animated from it (idle loop, attack, hurt,
plus cast and victory for Wren). `tools/import_art.py` hard-thresholds alpha, crops every frame of
a sprite to one box, quantizes them together to one palette of at most 48 colours, and packs the
index bytes (gzip + base64) into `src/gen/art_data.js`. At boot `src/sprites/art.js` appends each
sprite's palette to the master palette, so frames stay palette-indexed and every effect (flash,
silhouette, dissolve, enrage pulse) still works; anchors come from frame bounds, and the wand star
is found by colour so cast letters fly from it. Overworld critters are a majority-vote downscale of
the idle loop. Internal ids stay `jelly` / `moss` / `king`.

The overworld uses generated art too: Wren as a 48px chibi walker (front sprite from Pixen,
rotated with `create-character-v3`, then PixelLab's template walk for down / right / up; left is
mirrored), seven villagers as front-facing chibi sprites (mirrored when they turn), and the four
houses, the fruit trees and the bushes as `map-objects`. House footprints in `maps.js` are sized
so each door warp sits under the art's centred door. Because the extra palettes push the colour
count past 255, generated frames use 16-bit palette indices. The procedural rig sprites below remain
as fallbacks and for the preview page.

### The cast (procedural, fallback)

| | Sprite | Frame | Design |
|---|---|---|---|
| Hero | **Wren** | 96×80 | chibi word witch: floppy lilac wizard hat with a star band and tassel, rosy scarf, sky-blue tunic, star-tipped wand, big shiny eyes and blush |
| Critter 1 | **jelly** (`???` until bound) | 96×82 | pink bunny-eared slime: glossy dome, inner core, shine, a heart on its side, squishy idle |
| Critter 2 | **moss** | 96×84 | green slime wearing a moss cap with a sprout, leaves and a flower |
| Boss | **king** | 132×116 | huge honey slime with drips, a crown and gem, and a curled moustache |

All three share one slime builder (`src/sprites/critters.js`): squash-and-stretch idle, an angry
windup with an open mouth, a hop-lunge plus smear frame, recoil, and dizzy-eyed stagger frames.
Original designs and names; nothing is taken from existing games.

### Backdrop

Painted like a 16-bit title screen, all inside the palette: a deep-to-pale sky gradient with
ordered dithering confined to narrow seams, a sun with a dithered glow, towering cumulus heaps
(each puff lit from the upper left, flat shaded bases), three ridges paler with distance
(atmospheric perspective) with lit shoulders and bright crests, cluster-shaded tree clumps and tiny
cottages, a perspective meadow whose mown stripes, tufts and flowers grow toward the viewer, and a
blossom branch reaching in from the corner. Each fighter stands on a grassy battle platform with
a scalloped edge and an earth rim. Themes: `meadow` (midday), `glade` (canopy, trunks, light
shafts, mushrooms, fireflies), `hill` (golden hour, lavender distance, honey light).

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
- **Foes** (`src/enemies.js`): jelly 330 HP / 6.5 s / bite 10–14; moss 370 / 6.2 / 10–14;
  king 440 / 6.0 / 11–15.

### Tuning (tests/bot.js, human-paced player models)

Bots find words in the real dictionary, think for a time that grows with stack depth and shrinks
with the number of options, type at phone speed, and try to parry. Later foes are met with the
extra max HP a player would have levelled into. Run of record (`docs/game/bot_report.txt`, 30 fights per cell; "bind" = share of wins with a full BIND bar):

| foe | expert | skilled | casual | idle |
|---|---|---|---|---|
| jelly | 97%, ~37 s, bind 66% | 77%, ~49 s, bind 48% | 10%, ~62 s, bind 0% | 0% |
| moss | 100%, ~41 s, bind 73% | 57%, ~55 s, bind 18% | 0% | 0% |
| king | 83%, ~49 s, bind 44% | 53%, ~57 s, bind 38% | 0% | 0% |

Zero dead-end stacks across all runs. Real players will be slower to start and faster with
practice; the numbers live in `src/enemies.js`.

## Audio (`src/audio.js`)

WebAudio only: 12.5 / 25 / 50% pulse waves via PeriodicWave, triangle bass, LFSR noise drums, a
25 ms look-ahead sequencer. All music is in major keys: a bouncy battle theme in C at 150 BPM
(arpeggiated octave bass, thin pulse arpeggio, 25% lead, kick / snare / hats), speeding up when the
foe is enraged; a sunny village stroll in F; a skipping adventure tune in G for the wild areas. SFX: key taps, delete, cast, impact (pitch rises with combo),
parry, windup, bite, invalid, overload, swap, hint, enrage, heal, level up, dissolve, transition;
victory and defeat jingles. Audio unlocks on the first gesture; mute is saved.

## Overworld (`src/world/`)

- `people.js`: hand-authored chibi grids (big round head, tiny body) in three views (down, up,
  side; left is mirrored) with stepping feet and a one-pixel walking bob. Characters are palette
  swaps plus headpiece overlays: Wren's wizard hat, Gran's bun, sun hats, a cap, spectacles
  (Wren, Gran, Prof. Fennel, Sorrel, Bea, Daisy, Pip, Maple).
- `ground.js`: each map's ground is baked once into a single canvas in world pixels: grass in
  big soft patches (value noise, dithered seams) with tufts and daisies; paths, ponds and
  tall-grass beds from tile masks smoothed by bilinear interpolation plus noise, so corners round
  off and edges wobble, each with a rim (a dark grass lip on paths, a wet bank, foam, shade and
  ripples on water); ledge faces and interiors from the painted tiles; and baked drop shadows
  under trees, bushes, rocks, signs, fences and houses, one tone darker than the ground beneath.
  Only moving things (tall-grass sway, water glints, the stove, lanterns) are drawn per frame.
- `tiles.js`: every tile painted in code from the master palette with fixed patterns (no noise):
  grass with tufts, flower beds, swaying tall grass (where critters hide), dirt paths with soft
  grass edges, a lily pond with ripples and banks, grassy terraces with earth faces, round fruit
  trees and berry bushes with cluster-shaded crowns (overlapping clumps, each lit from the upper left), mossy boulders, white picket fences, garden lanterns, signs, a mailbox,
  spotted mushrooms, stumps, beehives; storybook cottages (scalloped roofs, chimney, round windows
  with flower boxes, a rounded door with a heart window, a sign icon); interiors (floorboards,
  striped wallpaper over a wooden dado, windows with flower boxes, counter, a pink quilted bed,
  bookshelves, a stove with a kettle, a table, potted plants, a rug, an exit mat).
- `maps.js`: Petalbrook (24×20), Wren's home, the Word Lab and a cottage, and the three wild areas,
  built with small drawing helpers (rect, blob, scatter) plus NPCs, signs, warps, roamers and the
  boss.
- `world.js`: tile-grid movement (0.19 s/tile, held direction keeps walking), camera clamped to the
  map, depth-sorted objects, building footprints with door warps and white fades, talk to NPCs
  (and across counters), signs, wandering villagers. Critters on the map are the battle rigs
  re-rasterised at ~0.3 scale, so they match the fights exactly, and they hop from tile to tile.
  They wander the long grass, notice Wren within 4 tiles (**!**), chase at a little over half
  Wren's speed, and start a battle on contact. After a fight, a beaten roamer is gone and the
  others back off for 3 s. Ambient overlays: big soft cloud shadows drifting across the map,
  falling petals everywhere, butterflies in the meadow, fireflies and a green shade in the glade,
  bees on the hill, a cosy glow round the stove indoors.
- Progression: Bea opens the Honey Hill path once a mossy slime is beaten; the king waits on the
  hilltop and is fought by speaking to it; beating it sets a flag Prof. Fennel responds to.
