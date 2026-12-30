# Dead Reckoning

A zombie-apocalypse management game on the real map of London. Read `DESIGN.md` for the plan and which phase it's at.

## Rules from George

- Publish to the **`gh-pages` branch, inside `dead-reckoning/` only**. Never touch `main`, or any other game's folder.
- Use `tools/publish.sh`. It refuses if anything outside the folder would change.

## Layout

- `web/`: the game, plain JavaScript with no build step. What's here is what gets published.
- `web/map/1/`: the built map (64 MB). Not kept on this branch: `tools/get-map.sh` copies it back from `gh-pages`.
- `tools/`: builds the map from OpenStreetMap and Overture. See `tools/README.md`. Not needed for ordinary game work.
- `tests/play.js`: plays through the game on a phone-sized screen. `node tests/play.js`, or give it a web address to test the live one.

## Things to know

- A building's id is its centre in metres (`x * 65536 + y`), so the id alone gives its place (`web/js/geo.js`). Saves store it.
- `KINDS` in `tools/common.py` and `web/js/kinds.js` must match, and only ever grow at the end.
- Map files are cached on the phone for good. If the tiles change, put them in `map/2/` and update `net.js` and `sw.js`. If one of the lists changes, give the file a new name (`search-2` was the first).
- Saves go through `web/js/save.js`. Bump `v` and convert old saves there; never drop one.
