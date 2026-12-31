# You Can’t Take It With You

`design.md` in this folder is the design doc. Read it before starting a phase. The rules below are copied from it word for word; if the two ever differ, `design.md` wins.

## Rules for every phase

- **This repository holds other games. Leave them alone.** Work only inside this game’s own folder, `cant-take-it-with-you/`. Never edit, move or delete another game’s files on any branch.
- **Never commit or push to `main`.** This applies to source code, builds and quick fixes. Only the project owner changes `main`.
- **Keep source code on a branch called `cant-take-it-with-you`.** Commit and push there as you work.
- **Publish the playable game to `gh-pages`, inside this game’s folder only.** Update `cant-take-it-with-you/` and leave everything else on the branch exactly as it was. Many publishing tools replace the whole branch by default, which would delete the other games. Never force-push to `gh-pages`.
- **Check before every push.** Look at the branch and the list of changed files. If a push would touch `main` or anything outside this game’s folder, stop and ask.
- **Never deliver a build as a Claude artifact.** The project owner tests on a phone and can’t open artifacts there. The GitHub Pages link is the only way to play it.
- **Keep saves separate.** Games on the same GitHub Pages address share browser storage. Start every storage name with `cant-take-it-with-you`, and when the player dies, delete only this game’s data. Never clear all storage.
- **Don’t wipe test saves without warning.** Give saves a version number, and say when a change will reset them.
- **Stay inside the current phase.** Note ideas for later phases, but don’t build them.
- **Finish a phase properly:** tests pass, the build is published, the live link opens on a phone, and the other games still work.
- **Then stop.** Share the link, say what to test, and wait for a go-ahead before the next phase.

**Never spend the project owner’s money without permission.** The repository has art APIs set up that charge for every use. Don’t call them, run scripts or workflows that call them, or use their keys, unless the project owner has expressly said yes in the current conversation. Permission covers only the job it was given for. The same goes for any other paid service. If paid art would really help, say what it’s for and roughly how many images or models it needs, then wait. Until then, make art in code or use free assets whose licence allows it.

## Working here

Run everything from this folder.

| Command | What it does |
| --- | --- |
| `npm install` | Once per checkout |
| `npm run dev` | Local server |
| `npm test`, `npm run typecheck` | Checks |
| `npm run publish:pages -- --dry-run` | Checks, builds, and lists what would change on `gh-pages`. Pushes nothing |
| `npm run publish:pages -- "What changed"` | The same, then pushes, waits until the build is live, and checks the other games still answer |

- **Publish only with that command.** It swaps this game’s folder on `gh-pages` and can’t alter another. It needs a clean `cant-take-it-with-you` branch.
- **GitHub Pages serves `gh-pages`** at https://georgefseager-pixel.github.io/frog-park/cant-take-it-with-you/. Add `?stats` for frame rate, resolution and build id.
- **Tuning numbers** go in `src/tuning.ts` and nowhere else.
- **Units are metres.** Geometry UVs are in metres too, and each texture knows how many metres it covers.
- **Art is made in code** (`src/art/`, `src/scene/`). No paid art services without a yes in the current conversation.
- **Rules and drawing are separate.** `src/items/` (catalogue, packing, where everything is) and most of `src/rummage/` (the pile, cloth) never touch the screen, so tests can run them. `rummage.ts` and `game.ts` join them to touches and three.js.
- **To add an item:** an entry in `src/items/catalogue.ts`, plus a model in `src/art/models.ts` or, for cloth and paper, a fabric in `src/art/fabrics.ts`. Tests check that it fits, folds and packs.
- **To look at items on their own:** `npm run dev`, then `art.html?only=jumper,sock`. Add `&folded` for how they look packed. It isn't in the published build.
- **To repeat a chest:** `?seed=7`. Without it, every visit gets a new one. `?debug` puts the game on `window.game` for automated play.
- **An item is always in exactly one place.** Change that only through `ItemStore.move`, which does all of a move or none of it.
