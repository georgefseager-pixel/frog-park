# Spellkin art bible

Every generated asset is made against this sheet. If an asset breaks a rule here, it is
regenerated or fixed in import, never shipped as is. Two worlds, two rulebooks: the **battle
scene** (big, expressive, side-on) and the **overworld map** (small, readable, one camera).

## 1. Shared look

- Cosy, sunny, kawaii. Soft pastels, rounded shapes, big friendly eyes. Never gritty or realistic.
- Light from the upper left everywhere. Shadows fall to the lower right.
- Outline: a single dark outline (`single color black outline` on characters and critters;
  `single color outline` on buildings, trees and props, which then read a little softer).
- Prompt words that always appear: `kawaii`, `soft pastel colours`. Prompt words never used:
  realistic, gritty, dark, 3d render.

## 2. Battle scene (done, approved)

| Asset | Canvas | Camera | Notes |
|---|---|---|---|
| Wren | 96×96 | side, 3/4, faces right (mirrored at import) | Pixen, then PixMiniMax clips |
| Critters | 96×96 (boss 128×128) | side, faces the camera / Wren | Pixen, then PixMiniMax clips |

### 2.1 Portraits (story scenes and the naming screen)

The professor and the six townsfolk, plus the rabbit and the pink flower of the intro, are made in
the battle style so they stand beside Wren: Pixen, 96x96 (rabbit and flower 64x64), `view: side`,
`direction: south-west` (three-quarters, turned towards Wren), `single color black outline`,
`highly detailed`, transparent, seed 9 (5 for the rabbit and flower). Each prompt describes the
same character as their map walker (hair, hat, clothes) plus something they hold (the professor's
notebook, the innkeeper's teapot, the beekeeper's honey pot...), then `full body standing, kawaii,
soft pastel colours`. The intro's picnic is two pieces (a checked blanket with an empty plate, 64x32, and a pink jelly
pudding, 32x32, layered in code) so the pudding can vanish into the rabbit while the blanket stays;
Pixen drew the pudding with a little face, which was painted out by hand (the dark eye and mouth
pixels replaced by the jelly colour above them). The village signpost (64x64) stands in for a person
when you name the village. Prompts in `art/prompts/p_*.json`; one frame each (`por_*` in the manifest),
the breathing bob is done in code. Cost: about $0.007 each.

## 3. Overworld map

### 3.1 Grid and camera (the rules that broke last time)

- **Tile = 16×16 px.** Everything is measured in tiles.
- **One camera: `low top-down`** (the classic handheld RPG view: we see the tops of heads and
  roofs *and* the fronts of bodies and walls). Buildings are seen **straight on**: the front
  wall faces the camera squarely, never angled or in 3/4. Characters facing south look
  **straight at the camera**, not turned to the side.
- No sprite is ever scaled at runtime or in import. If something is the wrong size, it is
  regenerated at the right size.

### 3.2 Sizes (proven in the pilots; feet on the canvas's bottom row)

| Kind | Canvas | Content | How it is made |
|---|---|---|---|
| Wren / adult villager | **24×24** | ~20 px wide, **22 px tall** | Pixen 32×32 design, then `/resize` to 24 |
| Child (Pip) | **20×20** | ~16×19 | Pixen 32×32, then `/resize` to 20 |
| Small critter (jelly, Spotcap) | **24×24** | ~20×20 | `/resize` of the battle sprite 96→48→24 (the jelly's gloss did not survive, so it was redrawn at 32 with the same design, `detail: low detail`, then resized) |
| Boss critter (Bee Queen) | **40×40** | ~34×35 | `/resize` of the battle sprite 128→64→40 |
| Tree | 48×64 | ~41×58 | `map-objects`, `low top-down` |
| Bush | 32×32 | ~26×27 | `map-objects` |
| House | 96×80 / 96×96 | 56–85 wide | `map-objects`, front straight on, door centred |

Characters are about 1¼ tiles wide and 1½ tiles tall: the classic handheld proportion. Houses are
about 3 characters tall, trees about 2½. Nothing is scaled by the game.

### 3.3 Palette

Map art stays in the cosy pastel range of the tilesets. Code-drawn map details (tall grass, flower
beds, the shade under tall grass) take their greens from the ground tileset's main grass colour at
runtime, so they always match the generated ground.

### 3.4 Characters

1. **Design**: Pixen, 32×32, `view: low top-down`, `direction: south`,
   `outline: single color black outline`, `detail: medium detail`, transparent, seed 12.
   Prompt template (only `{who}` changes):
   `chibi RPG overworld sprite, symmetrical front view, {who} looking straight at the camera,
   standing straight, arms at the sides, full body, big round head, big eyes, tiny body, kawaii,
   soft pastel colours, 16-bit handheld RPG style`
   "symmetrical front view" and "looking straight at the camera" matter: without them Pixen turns
   the figure to 3/4, which breaks the camera rule.
2. **Size**: `/resize` 32→24 (child 32→20), `view: low top-down`, `direction: south`.
3. **Rotations**: `create-character-v3` with the resized sprite as `reference_image`,
   `n_directions: 4`. Check every direction: a "west" that comes back as a back view is replaced
   by the east sprite mirrored.
4. **Walks** (Wren and the three villagers who wander): `animate-pixminimax` from each
   direction's rotation sprite (south, east, north; left mirrors right), 8 frames, "walking on
   the spot ... same size, feet on the ground". Do NOT use the `walking` template: it redraws the
   figure smaller and lifts it off the ground. `tools/import_art.py` refuses any walk frame whose
   feet move more than 1 px from the standing frame or whose height drops below 90% of it.

### 2.2 The Lanternmoth

Pixen 96x96 (`art/prompts/moth.json`, seed 7: a round glowing paper-lantern body, dusty pastel moth
wings, feathery antennae, sleepy eyes, a candle glow in its belly), then PixMiniMax clips from it:
idle hover (8), attack (8: the lantern flares, then a swoop to the left) and hurt (4). The map
sprite is `/resize` 96 -> 48 -> 24 (`m_moth_48/24`). About $0.06 in all.

### 2.3 The Teacup Snail and the Puddle Frog

Pixen 96x96, seed 21 for both (`art/prompts/snail.json`: a lilac snail whose shell is a rose-patterned
porcelain teacup, steam curling up; `frog.json`: a chubby sky-blue frog with a water droplet on its
head). PixMiniMax clips: idle (8: the snail's steam curls, the frog's throat puffs), attack (8: the
snail ducks into its cup and the tea splashes; the frog crouches and lunges, tongue out) and hurt
(4). Map sprites `/resize` 96 -> 48 -> 24. About $0.12 for the pair.

### 2.4 The Nameless fisherman

Portrait: Pixen 96x96, `p_fisher.json` (an old fisherman, grey beard, yellow raincoat and sou'wester,
green boots, a rod with a float), same settings as the townsfolk portraits. Map walker: Pixen 32x32
front view (`mv_fisher`), `/rotate` at 32x32 to east and north (`mrv_fisher_*`; the endpoint only
takes 16/32/64/128 canvases), each `/resize`d to 24 (`mr_fisher*`), then 8-frame PixMiniMax walks
down / right / up (`w2_fisher_*`). Left is mirrored. The uncoloured look of the Nameless is not art:
`SH.sketch` makes it in code from the normal sprite (outline as pencil, shadows hatched, the rest
bare paper), so restoring someone is a wipe from the sketch to the real sprite.
About $0.08 in all.

### 2.5 RAZZ, the rival

Portrait `p_rival.json` (a cheeky troublemaker boy, messy spiky teal hair, a plaster on his cheek, a
cocky grin, an orange hoodie covered in marker doodles, denim shorts, red sneakers, a fat marker pen),
same settings as the other portraits. Map walker: Pixen 32 front (`mv_rival`), `/rotate` east and
north, `/resize` to 24, then 8-frame PixMiniMax *run* cycles (`w2_rival_*`), since he only ever
runs. About $0.08.

### 2.6 The City Gate

`map-objects` (96×96 and 96×64, low top-down, front straight on): a gatehouse with two round
sandstone towers with blue roofs and pennants, a shut arched wooden gate and a blank name board
(`obj_citygate`); a stretch of crenellated sandstone wall with ivy and flower boxes (`obj_citywall`).

### 3.5 Critters on the map

Made from the approved battle sprite with `/resize`, at most halving per step, to the canvas in
3.2, `view: low top-down`, `direction: south`, so it is the same design as in battle. If fine
detail turns to noise (glossy highlights), redraw at 32 with `detail: low detail` from the same
description and resize. Hopping and the idle bob are done in code.

### 3.6 Buildings, trees, props

- Buildings and trees from `map-objects`, `view: low top-down`, front straight on, sized to the
  canvas in 3.2. House footprints in `maps.js` are set from the measured art.
- Props at 16×16 / 16×32 with the same view and outline.

### 3.7 Ground

`create-tileset` (standard, 16 px tiles, `transition_size: 0`), one set per terrain pair: grass ↔
sandy path, pond water ↔ grass. Both sets store their special terrain (path, water) as **lower**.
Drawn on a dual grid: a tile on every cell corner, its corners taken from the four cells around
it, so a one-cell path is one tile wide with rounded ends; cells off the edge repeat the edge, so
roads run off the map. The open grass gets soft value-noise patches (a shade lighter or darker)
so the repeated grass tile does not show a grid. Ledge faces still use the painted cliff tiles.

## 4. Spending rules

1. Pilot first: one asset per new kind, checked in the game at real size, before any batch.
   (Cost so far on pay-as-you-go: Pixen ≈ $0.006, resize ≈ $0.01, rotations ≈ $0.02,
   a PixMiniMax walk direction ≈ $0.01, a tileset < $0.01. The whole overworld redo cost ≈ $0.50.)
2. One job at a time; every response is saved to disk before anything else happens.
3. Every accepted asset's prompt, seed and endpoint goes in `art/prompts/`.
