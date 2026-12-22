# Froggy Feast

A frog-themed phone puzzle (folder still named `pixel-clear`). Tap the front frog of a column to send it to a
lily pad; it eats matching treats it can reach from below until its number runs out. Clear the picture to win.
In the code a frog is a "box" and a lily pad is a "slot".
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

- `art/`: `pond.jpg`, `logo.png` and `frogs.png` come from three images generated once with the OpenAI image API
  (paid: ask before generating more). The originals are in `tools/art-src/`, and `python3 pixel-clear/tools/cut_art.py`
  re-cuts the frog sheet and icons from them without any network call. `frogs.png` is one green frog in four
  expressions; `tint()` in `js/ui.js` recolours it for every box colour. Lily pads and tongues are drawn in code.

Published by copying `index.html`, `style.css`, `manifest.webmanifest`, `js/` and `art/` to `pixel-clear/` on the `gh-pages` branch.
