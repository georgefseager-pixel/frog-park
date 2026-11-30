# Progress Log

Read this first at the start of every session. Newest entries at the top.

## Playtest link
https://claude.ai/artifact/79tNLhNGKLEMcqzgZwxS7d (private). Republish: `npm run build && python3 tools/publish_page.py`, then publish `dist/play.html` with the map in `dist/files.json` (same file path keeps the URL).

## Status: the whole game is playable start to finish

Prologue, Cases 1–4, epilogue and credits. 424 scenes, ~19,500 words, 43 puzzles, 17 testimonies.
`npm run check` passes: the bot plays every case to its verdict and the epilogue, both on the golden path
and with deliberate wrong answers.

### Done
- **Engine:** Teacup compiler + linter (`tools/content/`), VM (`src/engine/game.ts`), phone UI (`src/ui/`),
  Web Audio music/SFX (`src/audio/`), all 15 puzzle templates, golden-path bot, puzzle verifier, screenshot tour.
- **Script:** `content/cases/c1..c4/*.tea`. Case 4 adds "unbreakable" testimonies (escaped by pressing; a hidden
  statement appears once the key presses are done) and Tiggle's own objection, "That's a fib!".
- **Puzzles:** 001–043 all defined, verified and placed. 021 (spot the difference) is generated in code by
  `tools/puzzles/make_021.py` from Lady Loftwick's sprite.
- **Art:** every character, background, CG and item icon the script uses. Hints ("Tiggle's Thoughts") are scoped
  to the current case (`when` must start with `c<N>_`).

### Possible polish (not required)
1. Lost Property Office / Bonus puzzles menu (docs/04 bonus puzzles B1–B5).
2. More music variety (Case 4 trial theme), talk-frame animation for more of the cast.
3. A playthrough by a real person on a phone, then tune difficulty and hint text.

### How to make art (see docs/05-art-bible.md §13)
- New character: species-swap edit from an approved master → `post.py approve <char> neutral <png> --master`.
- Expressions: `python3 tools/pixellab/gen_expr.py <char> <expr…> --seeds 2 --max 6` (gates + auto-retry).
- Frogs: set `face_zone`, `eye_boxes`, `brow_band` in bible.json from a grid view of the master first.
- Always review heads at ≥3× before committing.
- Hotspot fitting: `python3 tools/shots/hotspots.py <outdir> content/cases/cN/*.tea` overlays rects + a 20px grid.

### Credits
About $1.4 left after all art for Cases 1–4 (Nov 30).

## Log
### 2026-11-30: Cases 2–4, epilogue
- Case 2, 3, 4 scripts, art and puzzles; whole game playable; bot passes all cases.
- Code-side art fixes: lopsided pin CG edited in code; hearthbox CG regenerated to show exactly six hearts.
### 2026-11-30: Build
- M0 complete; M1 style lock complete; Case 1 art.
- User flagged double eyes on Friggle; fixed with gates + prompt wording + two-step poses (art bible §13).
### 2026-11-29: Design
- Design doc set, art spike.
