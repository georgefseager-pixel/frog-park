# SPELLKIN — design notes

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
tests/                  bot.js (headless tuning), difficulty.js (rule stacks), play.js (end-to-end), shot_*.js, audio.js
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
| teals, red, skin | teal · aqua · seafoam · cherry · skin0–2 | berries, faces |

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

The overworld art follows `art/BIBLE.md` (one `low top-down` camera, fixed canvases, one prompt
template per asset kind). Wren and the villagers are 24 px chibi sprites in four directions
(Pip 20 px), with walk cycles for Wren and the villagers who wander; the critters have their own
map sprites resized from their battle art (24 px, the boss 40 px); paths and the pond come from
Wang corner tilesets drawn on a dual grid. Because the extra palettes push the colour count past
255, generated frames use 16-bit palette indices. The procedural rig sprites below remain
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
  letter (DOUBLE LL means LL), letter pair (no doubled pairs, so the two never overlap), no E, same first and last letter, uses J/Q/X/Z, semantic field (37 topical fields,
  'anything to do with X': built from WordNet, Wiktionary topic categories and thesaurus pages, CC0
  word lists, hand topic lists and curation, + dark / bright connotation; see `data/README.md`). Chips show a short label plus the parameter in a gold plate.
- **Stacking**: each hit adds a rule up to the foe's `maxRules` (3 for the early foes — jelly,
  spotcap, bee queen — and 4 by default for later ones), multiplier `1 + 0.3 × (depth − 1)`; a word
  cast on a full stack is an OVERLOAD (×2.5, +12 HP) and the stack resets to one rule. A rule family never repeats in a
  stack or back to back. Menus (easy / medium / hard) and semantic chance are set per foe and depth.
- **Fairness**: a new rule is offered only if the stack stays both *answerable* and *findable*.
  - Answerable: enough well-known words still fit, counting a word and its plural once. Well-known
    = tier ≤ 2 (about the 18k forms people use most, by measured frequency); under a meaning rule,
    any clear member people know (tier ≤ 3: lilac, sleigh, tangerine), since the category is the cue.
    Floors per foe and depth (`minKnown`; jelly 90 / 45 / 26 / 16).
  - Findable: people search with one or two *cue* rules at once (FIRST, LAST, a meaning, HAS, DOUBLE,
    exact LENGTH, J/Q/X/Z) and only check the rest (VOWELS, NO E, FIRST = LAST, n+ letters).
    Findability = answers ÷ the smallest set of known words any one or two of the stack's cues bring
    to mind. "FIRST C + 4 letters + LAST E + 2 vowels" is easy (c_ _e words nearly all fit); "5+
    letters + J/Q/X/Z + NO E + 1 vowel" is not (16 answers, no cue narrower than every J/Q/X/Z word).
    Floors per foe and depth (`minDensity`; jelly 25% / 12% / 8% at depth 2 / 3 / 4, spotcap
    20 / 8 / 5%, bee queen 10 / 5 / 3%). The easy foes never use J/Q/X/Z or FIRST = LAST (`avoid`).
  If the menus cannot find a rule, an exhaustive search over every atom and parameter runs; `growTo`
  relaxes the floors step by step for the binding stack; if nothing fits the stack re-rolls instead
  of dead-ending. Burns respect the floors too: the monster prefers its own field and common words,
  falls back to obscure valid words, and devours nothing rather than starve the stack. Used and
  devoured words leave the pool. `tests/difficulty.js` checks all of this over thousands of stacks.
- **Bites never touch the rules**: the stack only changes when a word lands (or on a swap).
- **Pushback**: every word that lands knocks the bite charge back by
  `min(60%, 2.5%·letters + 8% if rare + 4% per J/Q/X/Z + 5% per extra rule in the stack)` of the bar
  (a parry already resets it to 30%).
- **Stun**: a word of 8+ letters dazes the foe, freezing its bite charge for
  `min(2.0, 0.9 + 0.25 × (letters − 8))` s (cast mid-bite: it takes effect when the foe recovers).
- **Monster FSM** (`src/battle.js`, pure logic): idle (charging) → windup (0.9 s + ward bonus;
  picks and shows the word) → lunge (0.16 s) → bite → recover; a valid cast during windup parries
  (×1.5, word saved, charge back to 30%, stagger). Enrage below 35% HP shortens the interval.
- **Binding** (catching): a gold BIND bar under the foe's HP fills with the damage Wren deals,
  weighted by quality: overloads, parries, stuns (8+ letter words) and rare words count fully,
  three-rule words 0.75, one- and two-rule words 0.35 (overkill does not count); bites drain 2%.
  It is full once weighted damage reaches `bindShare` of the foe's HP (jelly 0.35, moss 0.4, bee
  queen 0.5), so on these early foes an ordinary fight fills it and a brilliant one fills it fast. It locks once full. If it is full when the
  foe falls, the foe is held in a rune circle and Wren gets ONE word that must obey a fresh full
  stack (three rules for the early foes; a fair stack built by `stack.growTo()`; words spoken this battle stay spent). Typos and
  spent words shake without using the chance; a real word that misses a rule ends it (the foe
  slips away; the fight is still won).
- **Once per species**: a species is bound once. A full bar against a kind you have already named
  skips the binding and pays a **BIND BONUS** of +50% EXP instead (the toast says BONUS EXP).
- **SKIP**: the binding screen's REROLL key becomes SKIP: no word comes to mind, and the critter is
  simply beaten as usual (results: "skipped"). Not offered in the lab tutorial, whose binding is the point.
- **Names**: every species is `???` until first bound; the word that first bound it becomes its
  name everywhere (foe window, camp, results), stored in the save as `bound[id]`.
- **Damage**: `(5 + 3.5·len' + 10 if rare + 4 per J/Q/X/Z) × stack × (1 + 0.15·min(combo, 6)) ×
  2.5 overload × 1.25 if long × 1.5 parry`. A bite resets the combo.
- **Length is judged against the rules** (`battle.longAt`): with no length limit a word is long at
  8+ letters; when the rules keep words short (LENGTH 5, VOWELS 1, DOUBLE EE + LENGTH 4) it is long
  once it is as long as the longest fifth of the well-known answers (shows LONG!). `len'` adds back
  the letters the rules took away (8 − that length), for damage and pushback. Measured over 6,000
  typical words, BIND per word is 36 on length-limited stacks and 37 on free ones (it was 26 vs 37).
  The full BIND weight and the stun stay with real 8+ letter words.
- **Lanternmoth** (`moth`, Mossy Glade, Lv 5, 350 HP, bite every 9.2 s, a long 1.5 s wind-up):
  favours BRIGHT, SPACE and WEATHER, gobbles bright words. Its FLARE: as it winds up the screen
  warms and a parry fills BIND ×2 (`parryBind`). It hovers (`hover` in the art manifest: the
  battle sprite floats above its shadow; on the map it bobs in the air).
- **Teacup Snail** (`snail`, Drizzle Dell, Lv 5, 345 HP) and **Puddle Frog** (`frog`, Lv 4, 330 HP):
  a pair built on pacing. The snail bites every 13.5 s for 16–21 after a long 2.2 s wind-up (lots of
  time to think, and an easy parry, but a missed one hurts); the frog every 6.4 s for 6–9 after a
  0.95 s wind-up (little nips, no time to dawdle). Over a fight both hurt about as much as a jelly
  (tests/mechanics.js checks this). The snail likes DRINK, SWEET and FOOD and gobbles drink words;
  the frog likes WATER, WEATHER and BUG and gobbles water words. `gait` sets how they move on the
  map: the snail crawls (half speed, never leaves the ground), the frog hops high.
- **Foes** (`src/enemies.js`): jelly 330 HP / bite every 9.5 s (7.0 enraged) / 10–14; spotcap 370 /
  9.0 (6.6) / 10–14; bee queen 440 / 8.5 (6.2) / 11–15. Windups 1.3 / 1.2 / 1.1 s.

### The party (your spellkin fight for you)

- `Save.data.party`: up to three bound species, in order; the first is the map follower. Newly bound
  species join if there is room, else go to storage (swapped in only in safe places, see below). `Save.data.kin[id] = { level, exp, hp }`:
  each spellkin's own level (starting at its species' `level`, so later catches are stronger), EXP
  and HP (kept between fights). Max HP = (15 + 4 × level) × 2 × `kin.hp` (enemies.js: jelly 0.5,
  Spotcap 0.6, Bee Queen 0.7, Lanternmoth 0.45, snail 0.6, frog 0.5): the jelly starts on 27, the queen
  on 88. After a win, the spellkin that fought and are still standing (`Game.fought`) share the
  fight's EXP equally, plus 5 per theme word each said (`Game.themeBy`); EXP to the next level is
  40 + 20 × level; a level adds its new HP on the spot. The results list each one's EXP and level.
  A nap at the inn, or waking there after a loss, heals everyone (levels stay). Older saves get the
  follower first, then the rest, at their species' levels.
- In a fight the first healthy one is the fighter (`Game.active`): `scene.setHero(id)` puts its
  battle rig on the left, mirrored to face the foe (Wren's animations map to its own: cast → lunge,
  hurt → recoil, down → stagger). The battle object's hp/maxHp are the fighter's. With no healthy
  spellkin, Wren fights as before.
- **Theme**: `kin.theme` is a semantic field. `b.setTheme(field, mult)`; a cast word in that field
  does ×mult damage: 1.4 + 0.03 × the spellkin's level, + 0.5 × palPower (Wren's even-level perk). The status window
  shows `★FIELD` by the fighter's name; while typing, a word in the field shows a `★ FIELD ×1.5` badge
  and its tiles glow; on the hit the theme pops above the fighter. Results count theme words.
- **Fainting**: `opts.onFaint` (battle.js) is called when a bite drops the fighter to 0: game.js marks
  it fainted and returns the next healthy one in party order, or Wren (at Wren's saved HP), or nothing
  (Wren was the fighter: the fight is lost). The fainted one slumps and dissolves, and the next hops in.
- **Tag in** (KIN, bottom left, replacing the old FRIEND key): shows the bench's sprites; one candidate
  swaps directly, two open a picker. `b.tagIn(hp, maxHp, true)` bumps the bite bar +0.25 like REROLL.
  The outgoing fighter's HP is saved. A spellkin tagged in (by KIN or after a faint, never at the start)
  says its own name as a free cast if `stack.check(name)` passes (it fits every rule and has not
  been spoken or gobbled): normal damage, theme, combo and rule progression. Typing in progress is kept.
- **Overworld bar** (`#partybar`, above the pad): three slots with sprite, name, ★theme, HP and a LEAD
  tag; tap one, then another, to swap places (anywhere; the follower follows the new lead). Spellkin
  beyond three are in storage, which opens only where it is safe (`map.safe`, set on the village, or
  any interior): there the bar notes how many are stored, and with a slot picked they appear and can
  be swapped in. Out in the wild, picking a slot says storage is town-only.
- **The SPELLKIN screen** (game.js `showKinMenu`): from MENU, or the party bar's SPELLKIN BOX button
  (shown in safe places when anything is boxed). Party cards (sprite; name; theme; level badge beside the HP bar),
  a detail strip for the picked one (species, level, theme multiplier, HP, EXP, and its actions), and
  the box as a CSS grid (auto-fill 76px tiles, scrolls past 40vh, sort CAUGHT / LEVEL / NAME / THEME;
  caught order is the order of `Save.data.bound`). Tap-tap swaps (`kinMove`): party↔party anywhere,
  anything touching the box only when `safeHere()`. The party never drops below one. A redraw after a
  tap skips the panel's entrance animation and keeps the box's scroll position.
- The old FRIEND assist (`b.assist`, ASSIST multipliers, the leaping half-size critter) is gone.

### Ceremonies (`src/ceremony.js`)

Two moments get a scene of their own, on their own integer-scaled pixel canvas over the whole app
with a text card below. Tapping skips to the card; the card's button carries on.

- **Naming** (a species bound for the first time): a starry violet night and a rune circle that
  draws itself round the dazed critter (dozing z's); the letters of the chosen word appear round
  the ring one at a time, each a note higher on a pentatonic chime; they spiral into the critter,
  which wakes with a flash, a squash-and-pop and a burst of hearts (music-box jingle); the name
  drops onto a plate letter by letter. The card: the species' reaction (the jelly wiggles its ears,
  the spotcap harrumphs and blushes, the bee queen buzzes a royal circle), a personality line drawn
  from the word itself (a food word: it looks hungry; DARK: it tries to look fearsome; a doubled
  letter: it says its name twice; 8+ letters: such a big name for such a small critter...), and
  the book of names with the new one highlighted. Binding an already-named species plays a short
  reunion version.
- **Level up** (after the results, before heading back out): a turning sunburst and a pillar of
  light; Wren floats up, swings her wand and strikes a pose as LEVEL UP! bounces in (fanfare);
  petals rise. The card counts MAX HP up, shows HP restored and the new perk, and types a line from
  Wren for that level. EXP to the next level is 80 + 50 per level (`expToNext`).
  Perks (`ceremony.applyLevel`): every level +5 max HP; even levels palPower +0.1, so a theme word
  goes ×1.5 → ×1.55 … ×2.0; odd levels from 3 a 0.05 s longer parry window (to +0.5 s).

### The opening (`src/story.js`, `game.js` playIntro / TOWNSFOLK / labAmbush)

- **Story stage** (`SH.story.play(async (D) => ...)`): a full-screen pixel canvas (integer-scaled,
  ~3x, close-up) with a battle backdrop, sprite actors (portraits, critters, the hero) standing on
  the ground line with a breathing bob, and a typed dialogue box with optional choices. The script
  is async: `say`, `wait`, `walk`, `hop`, `fadeTo`, `puff` (smoke), `sparkle`, `flash`, a `bubble`
  over a head (?), `fadeIn/Out`, and `hide/show` to step out to the naming screen and back.
- **The Erasure**: the professor (no name: `???`) narrates; a rabbit hops up to a picnic (a checked
  blanket, a pink jelly pudding on a plate), wonders (?), leaps onto the pudding, a puff of smoke, and
  the two are one bunny slime sitting on the blanket. "We need a hero..." and you walk in.
- **Naming screen** (`startNaming`): `body[data-mode=name]` shows the battle HUD without the foe
  window, status bars, REROLL or KIN; the rules box is gold, CAST reads NAME. The person stands
  where a foe would (you alone, centred, when naming yourself). A name must fit every rule, be a
  dictionary word (except your own: any letters, the obvious profanity refused) and be unique. On
  NAME the letters fly into them, a burst, their name in lights, then the caller continues.
- **You**: any four letters. **The professor**: a NATURE word (any of tree, flower, bird, creature,
  bug, land, weather, water, fruit, vegetable, sea life, gem, space); he is then PROF. <NAME>.
- **Townsfolk** (`TOWNSFOLK`): innkeeper DRINK, beekeeper SWEET, gardener FLOWER, the boy GAME/TOY,
  the baker FOOD, the lab assistant SPACE. Each asks in their own words, and thanks you with theirs.
  Unnamed people are `???` everywhere; named ones go by their name in dialogue and in each other's
  lines. The wild stays closed (`canLeave`) until the lab scene is done.
- **The lab ambush**: entering the lab once everyone is named puts a jelly by the professor; he
  cries for help and the fight starts. The tutorial jelly is gentler (240 HP, a bite every 11 s,
  7–10 damage); its fight always ends in a binding, and a binding word that misses a rule just tries
  again. Afterwards the jelly is your follower (`save.follower`): it walks one tile behind you on the
  map (`world.setFollower`), and the professor sends you to the Mossy Glade, then Honey Hill.
- **The village has no name** (map toast: A VILLAGE WITH NO NAME; the sign's letters have wandered
  off). Home from Honey Hill (`kingDown`), entering the village starts a story scene: the townsfolk
  gather behind the professor, and you name the village with two naming screens in a row (the blank
  signpost stands where a person would): a NATURE word, then a PLACE word (land or water), joined
  (`townName`). Everyone hops, and the sign, the map toast and the professor's lines use the name.
- Save: `player`, `names` {id: NAME}, `townName`, `follower`, flags `intro`, `townNamed` (all the
  townsfolk), `ambushDone`.

### Tuning (tests/bot.js, human-paced player models)

Bots find words in the real dictionary, think for a time that grows with stack depth and shrinks
with the number of options, type at phone speed, and try to parry. Later foes are met with the
extra max HP a player would have levelled into. Run of record (`docs/game/bot_report.txt`, 30 fights per cell; "bind" = share of wins with a full BIND bar):

| foe | expert | skilled | casual | idle |
|---|---|---|---|---|
| jelly | 100%, ~22 s, bind 100% | 100%, ~32 s, bind 100% | 100%, ~57 s, bind 100% | 0% |
| moss | 100%, ~28 s, bind 100% | 100%, ~39 s, bind 100% | 100%, ~67 s, bind 100% | 0% |
| king | 100%, ~31 s, bind 100% | 100%, ~46 s, bind 100% | 100%, ~80 s, bind 100% | 0% |

Zero dead-end stacks across all runs.

### Rule difficulty (tests/difficulty.js)

Builds 1,000 stacks per foe the way a fight does and, at every depth, counts well-known answers and
measures findability. Run of record (`docs/game/difficulty_report.txt`), lowest seen / 5th
percentile / median:

| foe | depth 2 answers · findable | depth 3 (full stack) |
|---|---|---|
| jelly | 50 / 55 / 204 · 47% / 87% / 100% | 26 / 33 / 65 · 15% / 29% / 95% |
| spotcap | 44 / 48 / 114 · 48% / 82% / 99% | 24 / 28 / 50 · 10% / 23% / 46% |
| bee queen | 38 / 41 / 149 · 11% / 23% / 94% | 19 / 22 / 41 · 5.0% / 9.4% / 40% |

The early foes stop at three rules, so the hardest stack a jelly can offer is FIRST O + LENGTH 6 +
VOWELS 3 (26 answers: oceans, office, orange, option...). The depth-4 floors in `src/enemies.js`
(`minKnown[3]`, `minDensity[3]`) only matter for a foe with `maxRules: 4`. Earlier, before the
findability floor and the frequency-based tiers, a jelly could ask for 4+ letters + DOUBLE EE +
J/Q/X/Z + 3 vowels (queens, freeze), and many "well-known" answers were generated junk (underer,
waitings).

## Audio (`src/audio.js`)

WebAudio only: 12.5 / 25 / 50% pulse waves via PeriodicWave, triangle bass, LFSR noise drums, a
25 ms look-ahead sequencer. All music is in major keys: a bouncy battle theme in C at 150 BPM
(arpeggiated octave bass, thin pulse arpeggio, 25% lead, kick / snare / hats), speeding up when the
foe is enraged; a sunny village stroll in F; a skipping adventure tune in G for the wild areas. SFX: key taps, delete, cast, impact (pitch rises with combo),
parry, windup, bite, invalid, overload, swap, notice (friend ready), enrage, heal, level up, dissolve, transition;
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
  falling petals everywhere, rain in the meadow (a grey-lilac gloom, slanting streaks, splashes, and
  rings opening on the puddles, tile `u`, which are baked into the ground and walkable), fireflies
  and a green shade in the glade, bees on the hill, a cosy glow round the stove indoors. Battles in
  the meadow use the `rain` backdrop: a heavy bank of lilac clouds, puddles on the grass, rain.
- **The Nameless** (trainer battles). A map NPC with a `nameless` block: `sight` (tiles it watches
  in the direction it faces, stopped by anything solid), `team` (enemy ids, fought in order),
  `portrait`, `rules` (the naming rule, e.g. `[['field', 'water']]`), `prompt`, `shout` (one line per
  spellkin, said in the fight as it is sent out) and its lines (`hello`, `beaten`, `after`). Unnamed,
  it is drawn through `SH.sketch` (palette.js: the outline kept as pencil lines, shadows as light
  hatching, the rest bare paper, by brightness; no canvas filters). Stepping into its sight (checked
  each time Wren finishes a step) or talking to it sets off the challenge: a ! for 0.9 s, it walks up
  to Wren, then `hooks.nameless` (game.js) plays the hello and starts the fight. The fight opens with
  the portrait (sketched) as the foe, `NAMELESS` and team pips in the foe panel and its shout in a
  bubble; it slides out and the spellkin slides in (`trainerIntro`). When a spellkin falls and more
  are left, `chainNext` starts the next one in place (`startBattle(def, theme, chained)`: no screen
  transition, the music keeps going, Wren's HP carried over), with the portrait stepping back in to
  send it. EXP and stats add up in `Game.chain` for one results screen. The BIND row is hidden and
  victory never binds. Afterwards the naming screen shows the portrait with `actor.sketch = 1`;
  scene.js draws the top part sketched and the rest coloured, and a name that fits brings it to 0
  over 1.6 s, so the colour floods up from the feet. The name is saved in `Save.data.nameless[id]`;
  it is the NPC's name from then on, its `talk` lines take over, and it never challenges again.
  Losing sends Wren home as usual, and the Nameless one starts from the top next time.
- **Trainers in general**: a challenge's battle info can carry `title` (the foe window name in the
  fight's opening, e.g. RAZZ; NAMELESS by default), `names` (what the trainer calls each spellkin:
  shown in the foe window and the send-out toast), `sketch: false` (a named person in full colour) and
  `after(n)` (called after the last win, instead of the Nameless naming). Overworld scripting
  (world.js): `hooks.onStep(x, y)` for story triggers, `addNpc`/`removeNpc`, `npcWalk(n, waypoints,
  speed, done)`, per-person `speed`, an approach's `onReach` instead of a challenge, `jolt()` (camera
  shake), `W.alert` (a ! over Wren), and a latched building's text as a function of the state.
- **Drizzle Dell's end and the City Gate** (maps.js `meadow`, `crossing`): the last stretch narrows
  to a one-tile causeway (13,45 → 13,47) over the stream; the fisherman stands at 11,45 looking right
  (sight 4), so every way onto it is in his line. The causeway warps to `crossing`, 20×16: the road
  down the west side (a hedge keeps you out of the city), a square before the wall, and the gatehouse
  (PixelLab map-object, a building whose door is `latched` with the shut-gate lines); two wall pieces
  and two village houses as rooftops behind it are door-less props; inside the walls is `X`.
- **Debug starts** (game.js `DEBUG_STARTS`, `showDebug`, `debugStart`): a title-screen button; each
  start resets the save and sets flags, the bound spellkin (fixed names: BUBBLE, MOSSY, GLOW, PUDDLE,
  TEACUP) at given levels, the party order, beaten species, Wren's level (perks applied), the village
  name, named Nameless, and where to stand.
- **RAZZ** (game.js `RIVAL`, `rivalCheck` / `rivalBump` / `rivalNamed` / `rivalAfter`): on the first step
  onto the south road (x 11–12, y ≥ 17) with `kingDown` and not `rivalMet`, he spawns by the door of
  his house (moved beside the south road, 14–18 × 13–16, so it is on screen) and runs at Wren (speed 0.13), knocks Wren back a tile, the naming choice turns into his
  self-introduction, then a two-spellkin fight (Spotcap BONK, Lanternmoth KABOOM). After a win he runs
  round Wren and out of the south exit and is removed; after a loss Gran mentions him at the inn.
  Flags: `rivalMet` (set when the scene starts, so it plays once), `rivalBeaten`.
- Progression: the gardener stands on the south road until the bee queen is beaten (`southOpen`), then
  steps aside and potters about the green: Drizzle Dell is the post-queen area. Gates are warps with
  `gate: '<state check>'` and `by: '<npc id>'` (bumping one plays that villager's lines); a gatekeeper
  NPC has `aside` and `open`. Bea opens the Honey Hill path once a mossy slime is beaten; the king waits on the
  hilltop and is fought by speaking to it; beating it sets a flag Prof. Fennel responds to.
