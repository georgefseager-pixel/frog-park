# Froggy Feast

A frog-themed phone puzzle (folder still named `pixel-clear`). Tap the front frog of a column to send it to a
lily pad; it eats matching treats it can reach from below until its number runs out. Clear the picture to win.
In the code a frog is a "box" and a lily pad is a "slot".
Only the front box and the next two in each column are shown (`VISIBLE` in `js/ui.js`).

The game is split into chapters, one for each of the family's frogs. The main menu is the list of frogs; each
frog's chapter has 30 level places, most of them still placeholders, and the frog talks in their own voice on the
chapter screen, on the win and lose cards, and now and then during play.

- `index.html`, `style.css`, `js/ui.js`: the phone interface (portrait, tap only).
  At the top of `js/ui.js`: `STEP_MS`, `SLIDE_MS` and `SPRING` set the pace of eating, and `TIES` holds the
  colour and badge of each pair of linked frogs.
- `js/chapters.js`: the frogs. Name, theme, every line they say, and which level pictures their chapter has so
  far. To add a level, add a picture name to a frog's `art` list and run the generator.
- `js/motifs.js`: tiny pixel pictures (crowns, teacups, bones...). Each frog's `look` in `chapters.js` names two
  of them plus a background and a button colour; the menu card, chapter page and end card are styled from that.
- `js/rules.js`: the pure rules (state, `tap()`, settling, reachability, win and lose). No graphics.
- `js/levels.js`: generated level data. Do not edit by hand.
- `tools/generate.mjs`: offline level generator. `node pixel-clear/tools/generate.mjs` rewrites
  `js/levels.js` and `tools/solutions.json`. Difficulty settings are the `STEPS` list at the top.
- `tools/pictures.mjs`: the level pictures, drawn in code. `tools/unused-pixellab-art/` holds earlier
  generated pictures that the game no longer uses.
- `tools/play.mjs`: text-mode version. `node pixel-clear/tools/play.mjs 3` plays the third level.
- `test/rules.test.mjs`: `node --test pixel-clear/test/rules.test.mjs`.

Art (all generation is paid: ask before making more):

- `art/pond.jpg`, `art/logo.png`, `art/frogs.png`: from three images generated once with the OpenAI image API.
  The originals are in `tools/art-src/`, and `python3 pixel-clear/tools/cut_art.py` re-cuts the frog sheet and
  icons from them without any network call. `frogs.png` is one green frog in four expressions; `tint()` in
  `js/ui.js` recolours it for every box colour. Lily pads and tongues are drawn in code.
- `art/who/<frog>-<mood>.webp`: the character frogs (neutral, and happy or sad where they exist). They are cut
  from the sticker sheets in `tools/art-src/chars/` by `python3 pixel-clear/tools/cut_chars.py` (no network, takes
  about a minute and a half). `yours-*.webp` are the owner's own sheets; `made-*.webp` were generated from them
  as reference: the sad faces, Fraggle Friggle without his moustache, and Tiggle Taggle.

Published by copying `index.html`, `style.css`, `manifest.webmanifest`, `js/` and `art/` to `pixel-clear/` on the `gh-pages` branch.
