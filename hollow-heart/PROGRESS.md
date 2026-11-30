# Progress Log

Read this first at the start of every session. Newest entries at the top.

## Playtest link
https://claude.ai/artifact/79tNLhNGKLEMcqzgZwxS7d (private). Republish: `npm run build && python3 tools/publish_page.py`, then publish `dist/play.html` with the map in `dist/files.json` (same file path keeps the URL).

## Current milestone: M4 Case 2 art, then Case 3

### Done
- **M0 engine:** Teacup compiler + linter (`tools/content/`), VM (`src/engine/game.ts`), phone UI (`src/ui/`),
  audio (`src/audio/`), puzzle templates number/text/choice/select/stack/toggle/matchstick/arrange,
  golden-path bot (`npm run bot`), screenshot tour (`tools/shots/tour.mjs`), `npm run check` runs everything.
- **Case 1 script** complete (`content/cases/c1/`, ~470 boxes) and **puzzles 001–008**. Bot plays it start to verdict.
- **M1 style lock:** Friggle and Tiggle approved (13 sprites each), Case 1 + court backgrounds, face QA gates.
- **Case 1 cast masters:** Crumpet, Basset, Wadding, Pip, Montague, Colonel, Percival, Hootleby, Gerald.

### Next steps
1. Finish supporting-cast expressions (log: run `gen_expr.py <char> <exprs…>`); add `colonel still`.
2. Evidence icons (pixen 64×64) + prologue CG; composite a newspaper bundle onto the lane background.
3. Screenshot tour with real art; fix layout issues; check hotspot overlay screenshots.
4. Publish playtest link #1 (artifact). Then Case 2 script.

### How to make art (see docs/05-art-bible.md §13)
- New character: species-swap edit from an approved master → `post.py approve <char> neutral <png> --master`.
- Expressions: `python3 tools/pixellab/gen_expr.py <char> <expr…> --seeds 2 --max 6` (gates + auto-retry).
- Frogs: set `face_zone`, `eye_boxes`, `brow_band` in bible.json from a grid view of the master first.
- Always review heads at ≥3× before committing.

### Credits
Balance ~$2.75 (Nov 30). Case 1 art should finish within it. Cases 2–4 will need the top-up (~$8–10).

## Log
### 2026-11-30: Build
- M0 complete; M1 style lock complete; Case 1 art in progress.
- User flagged double eyes on Friggle; fixed with gates + prompt wording + two-step poses (art bible §13).
### 2026-11-29: Design
- Design doc set, art spike.
