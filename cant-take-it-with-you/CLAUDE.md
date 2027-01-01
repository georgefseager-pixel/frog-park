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

## Changed since the design doc

The project owner has asked for these. They win over `design.md`.

- **No item descriptions.** An item is its name, plus a few words in brackets where that helps tell it apart: "Jumper (Blue)". A little more detail is fine where it fits. No sentences: "they always read quite AI". This replaces the "one line of dry, sincere description".
- **Things can be tossed out of a drawer onto the floor**, and have to be picked up again from there.
- **Packing is always done by hand.** Pack opens the backpack with the thing beside it, to be dragged in. Nothing is ever packed for the player.
- **Emptying is done by hand too.** There’s no tipping out a drawer: “Doing it manually is fun.”
- **It can be played from the Home Screen**, and offers an update when a newer version is out.
- **Everything with a door, lid or drawer can be searched**, kitchen units included, in the same way as the chest of drawers.
- **Homes look lived in, not ransacked.** Things sit where someone would have put them, not all over the floor.
- **Opening a lid knocks off what’s on it.** Furniture on a lid is still in the way.
- **Weight slows you down.** Every piece of furniture has a `weight`, and what’s inside it counts.
- **Big furniture comes apart.** A bed can be shifted about its room but not taken through a door. With the right tool in the backpack it becomes a set of flat boxes, and goes back together when they’re all nearby. Bookcases, wardrobes and tables can be too.
- **Wired-in things need a tool first,** such as a cooker in somebody’s kitchen (`wired` in the catalogue).
- **Things in the van take the room they really need,** not the squares they take in the backpack (`footprintOf`).
- **Hard things never go into each other in a drawer,** and only cloth squashes. A drawer or box fills up, and then refuses more (`hasRoomFor` in `pile.ts`). `tests/heaps.test.ts` measures it with the real shapes.
- **Everything has a weight,** small things too, so a full box is slow to carry.
- **Books, records and the like show a title and genre,** “The Salt Road (Adventure)”, never just a colour. Titles are made up.
- **Any noise is dangerous,** and heavier is louder. Moving heavy things and taking furniture apart can be heard.
- **Skirting boards hold nothing up.** What’s put against a wall goes down to the floor in front of them (`clearSkirting` in `solids.ts`).

## For later phases

The project owner’s ideas, not to be built until their phase:

- **Phase 5, getting in:** some houses are locked. Look for an open window, or use a tool to break in. With no way in, the player skips that house or breaks the window glass, which is loud.

## Working here

Run everything from this folder.

| Command | What it does |
| --- | --- |
| `npm install` | Once per checkout |
| `npm run dev` | Local server |
| `npm test`, `npm run typecheck` | Checks |
| `npm run test-home` | Rebuilds the 500-item test home, after a change to item sizes or shapes |
| `npm run publish:pages -- --dry-run` | Checks, builds, and lists what would change on `gh-pages`. Pushes nothing |
| `npm run publish:pages -- "What changed"` | The same, then pushes, waits until the build is live, and checks the other games still answer |

- **Publish only with that command.** It swaps this game’s folder on `gh-pages` and can’t alter another. It needs a clean `cant-take-it-with-you` branch.
- **GitHub Pages serves `gh-pages`** at https://georgefseager-pixel.github.io/frog-park/cant-take-it-with-you/. Add `?stats` for frame rate, resolution and build id.
- **Tuning numbers** go in `src/tuning.ts` and nowhere else.
- **Units are metres.** Geometry UVs are in metres too, and each texture knows how many metres it covers.
- **Art is made in code** (`src/art/`, `src/scene/`). No paid art services without a yes in the current conversation.
- **Rules and drawing are separate.** `src/items/` (catalogue, packing, where everything is) and most of `src/rummage/` (the pile, cloth) never touch the screen, so tests can run them. `rummage.ts` and `game.ts` join them to touches and three.js.
- **To add an item:** an entry in `src/items/catalogue.ts`, plus a model in `src/art/models.ts`, `ornaments.ts` or `furniture.ts` or, for cloth and paper, a fabric in `src/art/fabrics.ts`. Tests check that it fits, folds and packs.
- **To look at items on their own:** `npm run dev`, then `art.html?only=jumper,sock`. Add `&folded` for how they look packed. It isn't in the published build.
- **Trying things out:** `?seed=7` starts the same new home every time, `?street` starts at the other house (add `&seed=7` for the same one), and `?test=500` opens a home with 500 things in it. None are saved, and none touch the saved home. `?new` throws the saved home away, after asking. `?debug` puts the game on `window.game`, and the trips on `window.journey`, for automated play.
- **Saves** are in `src/save.ts`, under `cant-take-it-with-you/`: `save` (both places, the van, the backpack and where everything is, in one write, so a trip can’t be half saved), `person` (where you’re standing), `shape/<id>` (how a cloth lies) and `drawer/<chest>/<n>` (how a heap lies). The street is saved whole while you’re on it, not as a seed and a list of changes: it’s small, and it can’t drift if the furnishing code changes. If older saves can't be read any more, raise `SAVE_VERSION` in `src/version.ts` and tell the project owner first. The update prompt then warns players too.
- **Updates:** each build puts its id and save version in `index.html`, and `src/update.ts` looks for a newer one at the start, on coming back to the game, and every ten minutes. There's no service worker.
- **The home:** `src/house/plan.ts` is its walls and openings, `src/scene/house.ts` draws it. `src/world/` is everything out in the open: `world.ts` (what falls and what stays), `spot.ts` (where a held thing would go), `doors.ts`, `furnish.ts`, `fabric.ts` (loose cloth), `solids.ts` (physics), `view.ts` (drawing). Settled things don't move at all; only falling ones are simulated.
- **Trips:** `src/journey.ts` is the whole game between places: one `ItemStore` for everything, and `arrive` and `leave` to build a place and take it down. Leaving the street deletes whatever isn’t in the van, the backpack or your hands. `main.ts` does the cut.
- **The van:** `src/van/cargo.ts` is how each thing lies on the grid, `stow.ts` is looking down into it and moving things about, `src/scene/van.ts` draws it.
- **Furnishing:** `src/world/furnish.ts` puts the mattress and kitchen in the home and everything in the street house, by hand. `tests/journey.test.ts` checks that all of it stands safely, nothing is inside anything else, and every room and container can be walked up to, so run it after moving anything. What might be in each kind of container is `CONTENTS` in `tuning.ts`.
- **Jobs that take a while** (taking apart, disconnecting) are `Work` in `game.ts`: a tap starts one, walking off or Stop cancels it with nothing done. Times are `WORK` in `tuning.ts`. Turning some things into others goes through `ItemStore.become`, which does all of it or none.
- **Flickering surfaces:** `tests/flicker.test.ts` finds places where two faces share a plane. `tests/units.test.ts` checks that no drawer comes out through a door.
- **Kitchen units are fixed** (`fixed` in the catalogue): they open, but can’t be carried.
- **Doors** (`src/world/doors.ts`) open into the room as you walk at them, or the other way if something’s behind them. Keep the space behind a door clear: one that opens backwards can block the hall.
- **Light and the outside:** `src/scene/daylight.ts` has the sun and window light, `yard.ts` the garden, road and sky, `outdoors.ts` their textures, `kit.ts` the shared building blocks, `units.ts` the kitchen. Rooms you can’t see from where you are aren’t drawn.
- **Speed:** each light's shadows mean drawing the whole house again, so they're redrawn one light a frame and only when something moves. Models need a rough version for far away: use `pieces()` for every curve.
- **An item is always in exactly one place.** Change that only through `ItemStore.move`, which does all of a move or none of it.
