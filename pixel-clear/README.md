# Pixel Clear (mechanics prototype)

A phone puzzle with no theme yet: tap the front box of a column to move it into a slot, and it
takes matching pixels it can reach until its number runs out. Clear the picture to win.
Only the front box and the next two in each column are shown (`VISIBLE` in `js/ui.js`).

- `index.html`, `style.css`, `js/ui.js`: the phone interface (portrait, tap only).
- `js/rules.js`: the pure rules (state, `tap()`, settling, reachability, win and lose). No graphics.
- `js/levels.js`: generated level data. Do not edit by hand.
- `tools/generate.mjs`: offline level generator. `node pixel-clear/tools/generate.mjs` rewrites
  `js/levels.js` and `tools/solutions.json`. Level settings are the `SPECS` list at the top.
- `tools/pictures.mjs`: the level pictures, drawn in code. `tools/unused-pixellab-art/` holds earlier
  generated pictures that the game no longer uses.
- `tools/play.mjs`: text-mode version. `node pixel-clear/tools/play.mjs 3` plays level 3.
- `test/rules.test.mjs`: `node --test pixel-clear/test/rules.test.mjs`.

Published by copying `index.html`, `style.css` and `js/` to `pixel-clear/` on the `gh-pages` branch.
