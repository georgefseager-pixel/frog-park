# Dead Reckoning

A zombie-apocalypse management game on the real map of London. Read `DESIGN.md` for the plan and which phase it's at.

## Rules from George

- Publish to the **`gh-pages` branch, inside `dead-reckoning/` only**. Never touch `main`, or any other game's folder.
- Use `tools/publish.sh`. It refuses if anything outside the folder would change.
- **No paid art services** (OpenAI, Meshy, PixelLab) without George's express permission. All art so far is drawn by code in this repository.
- **The game never explains itself.** No notes about what the map doesn't know, what's estimated, what's coming later, or how the screen works.

## Layout

- `web/`: the game, plain JavaScript with no build step. What's here is what gets published.
- `web/js/game/`: the rules (`sim.js`, `stock.js`, `people.js`, `trouble.js`, `hold.js`, `dead.js`) know nothing about the screen, so games can be played without a browser. `ui.js` is the only file there that draws the interface; `face.js` draws people and `mob.js` the dead.
- `web/js/game/hold.js`: barricades, the ring, buildings you've taken. `web/js/game/dead.js`: the groups walking the streets. `web/js/ground.js`: works out the cheapest ring round whatever you want inside (a minimum cut on the street network).
- `web/js/tiles.js`: reads buildings from the map tiles without drawing them. `web/js/sound.js`: every sound, made in code.
- `web/js/streets.js`: finds routes along the real streets. `web/js/crowd.js`: how busy each area was, which sets the danger.
- `web/js/scrawl.js`: the handwritten notes on real places.
- `web/map/`: the built map (75 MB): `1/` and `streets-1/`. Not kept on this branch: `tools/get-map.sh` copies it back from `gh-pages`.
- `web/art/`: pictures, printed from `tools/art/` with `node tools/art/print.js [names]` (about 2 seconds). Edit the drawing, not the picture.
- `tools/`: builds the map from OpenStreetMap and Overture. See `tools/README.md`. Not needed for ordinary game work.
- `tests/play.js`: map, search, choosing a base, turning the map. `tests/game.js`: a whole game, from first run to losing. `tests/hold.js`: barricades, the ring, taking buildings, sieges, sound, and a save from the last version. `tests/offline.js`: opening with no signal. All use a phone-sized screen; give any of them a web address to test the live one.
- `tests/balance.mjs [place] [games] [person|slow|idle|careful|greedy] [open]`: plays many games without a screen and says how long people last. `open` never builds a barricade: people should last longer with them than without. Run it after changing any number in the rules.

## Things to know

- A building's id is its centre in metres (`x * 65536 + y`), so the id alone gives its place (`web/js/geo.js`). Saves store it.
- `KINDS` in `tools/common.py` and `web/js/kinds.js` must match, and only ever grow at the end.
- Map files are cached on the phone for good. If the tiles change, put them in `map/2/` and update `net.js` and `sw.js`. If one of the lists changes, give the file a new name (`search-2` was the first).
- New files in `web/` must be added to the list in `sw.js`, or they won't open without a signal.
- Streets and junctions are numbered as they load, so those numbers must never be saved. Save positions in metres.
- Nothing walks and no ring can be planned until the streets round the base have loaded (`DR.game.ground`).
- Saves go through `web/js/save.js`. Bump `v` and convert old saves there; never drop one.
