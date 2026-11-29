# SPELLHOWL

A retro JRPG with a real-time word-battle system, built for the phone (working title). Work in
progress: data pipeline, art, and the battle scene + HUD are done; the rule engine, combat, audio
and polish come next.

**Play:** open `index.html` (single self-contained file, works offline). Rebuild it with
`python3 tools/build.py` after editing `src/`; `src/index.html` is the same page unbundled.

- `DESIGN.md`: architecture, palette and art pipeline
- `data/README.md`: the word pipeline, sources and licences
- `preview/sprites.html`: every sprite and animation frame at 8x (open directly in a browser)
- `preview/scene.html`: composition test, e.g. `scene.html?enemy=wight&theme=barrow`

Screenshots: `node tests/shot_game.js <outdir> wolf|wight|wyrm`. Art iteration without a browser: `node tools/sheet.js wolf out.png 8`.
