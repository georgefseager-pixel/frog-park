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
- **Most homes look lived in, not ransacked.** Things sit where someone would have put them, not all over the floor. Some have been broken into, though, with a smashed window, a busted door, or drawers left open and things gone “at least a bit” (`LEFT` in `tuning.ts`, `loot` in `street/furnish.ts`). Never the nearest house on a first trip.
- **Opening a lid knocks off what’s on it.** Furniture on a lid is still in the way.
- **Weight slows you down,** but only what’s really heavy. Every piece of furniture has a `weight`, and what’s inside it counts. A suitcase (`handle` in the catalogue), a box or a chair goes at a normal walk and can be run with. Past about 17 kg there’s no running, and a chest or a sofa gets you caught. Numbers are `LOAD`. It was too much at first: “it’s only a suitcase (made to be carried)”.
- **What’s knocked out of your hands lands at your feet** (`World.spill`), and nothing’s ever left on top of the van.
- **Big furniture comes apart.** A bed can be shifted about its room but not taken through a door. With the right tool in the backpack it becomes a set of flat boxes, and goes back together when they’re all nearby. Bookcases, wardrobes and tables can be too.
- **Wired-in things need a tool first,** such as a cooker in somebody’s kitchen (`wired` in the catalogue).
- **Things in the van take the room they really need,** not the squares they take in the backpack (`footprintOf`).
- **Hard things never go into each other in a drawer,** and only cloth squashes. A drawer or box fills up, and then refuses more (`hasRoomFor` in `pile.ts`). `tests/heaps.test.ts` measures it with the real shapes.
- **At home everything’s easy to shift** (`LOAD.atHome`): “no risk so no reason to make it difficult”.
- **Everything has a weight,** small things too, so a full box is slow to carry.
- **Books, records and the like show a title and genre,** “The Salt Road (Adventure)”, never just a colour. Titles are made up.
- **Any noise is dangerous,** and heavier is louder. Moving heavy things and taking furniture apart can be heard.
- **Weapons have to be got out** of the backpack and into your hands, which takes time and leaves you unable to carry anything else. “He can’t just spam crowbar and be fine.”
- **Most food is rotten.** You sift through it for what’s still good. Practical supplies are scarce on purpose, so don’t make them easier to stock up on.
- **Anyone who keeps walking gets away.** Zombies chase more slowly than you walk. Stopping, a dead end or something heavy in your arms is what gets you caught. Don’t speed them up to add danger: add more of them, or fewer ways out.
- **One trip a day.** You’re home no earlier than late afternoon (`LIFE.homeBy`), and can’t go again until the next morning (`Journey.rested`).
- **Fresh food gets rarer with each trip** (`SPOILING`), and books are for finding, not filling shelves.
- **No text can be selected,** anywhere. The pause button hides whenever the other buttons do.
- **Streets are driven by hand,** in and out, and the van’s parked wherever it fits. **Home’s drive is on rails:** “Set off” and it takes itself out of the gate, and it brings itself back in. Close is quick to load but the engine brings zombies, far is a long carry. Creeping has to beat speeding, so a low engine is a `hum` they can’t follow. On trips 5 and 9 a pretend player should come off best parking far off, then creeping up, then speeding.
- **Zombies hear you less easily than they did.** Being seen is what usually gives you away, so go easy on adding noise. Numbers are `NOISE_METRES`, `ZOMBIES.muffled`, `noticeNear`, `noticeFar` and `calls`.
- **You can run for about 20 seconds** before you’re out of breath, up from 13: “your character can barely run at all before running out”. Swinging non-stop still wears you out in about ten.
- **One on the ground can be stomped on.** It costs breath and time, and its friends don’t wait.
- **Hands stop at the door.** Nothing a zombie does goes through a door, a window or the van.
- **Birds should sound like birds,** and not very often. The first ones were “annoying whistling”.
- **Searching a drawer has to be smooth.** So does getting into the van the first time.
- **Home is safe, and should feel it.** A chain-link fence and a gate, with no zombies at all: not at the fence, not in the distance, not heard. Noise there does nothing. Need, or wanting more, is what sends you out.
- **The van’s looks matter.** It’s what the player sees most of on a trip, inside and out, so don’t simplify it.
- **There’s always a pause button,** and the save can be reset from the pause screen, after asking. That stops the `Keeper` first, as dying does. It isn’t offered when nothing’s being saved.
- **The pause button is never there by itself.** It shows only when another button does, and never while anything loads: not on opening the game, on the road, asleep or parking. `body.waiting` hides everything until there's a game to play.
- **Getting there is a journey.** The van drives off, the road goes by, and it rolls to a stop at the other end. Never a frozen or blank screen, which “feels like the game has crashed”.
- **If it looks like a house, you can go in it.** No scenery houses at the edge of a street: hedges, trees, walls and sky.
- **Running from a crowd has to stay smooth.** A dropped frame then is “bad enough to be unplayable”.
- **Shoving has a button of its own,** and nothing else ever makes way for it: “You can’t tactically open windows, open/close doors on them, because all your buttons are just replaced with shove”. Only being held takes the rest away. It’s `#fight` in `index.html`, above `#deck`.
- **Doors wait to be opened, except at home.** Out on a trip one opens only when you press Open, as opening by itself “can screw you over with zombies around”. With your hands full it has a button of its own (`#door`), beside the main one. At the compound they still open as you walk at them, “since that’s safe” (`Doors.obliging`).
- **Getting in the van is a lucky escape, but not a safe place.** Nothing loose stops it, and nor does a crowd: “It shouldn’t result in you being stuck with nowhere to go”, though “the van shouldn’t be entirely safe, mind”. Pushing through them it’s slow enough for the ones alongside to keep up and go for the windows (`RAMMING.pushes`, `RAMMING.beats`).
- **Cars are modelled as carefully as the van,** in three kinds and seven colours (“they aren’t great at the moment - not on the level of the van model”), and their boots can be looted. Most are locked, and only a crowbar opens them: “Usually they need to be broken open with crowbars.” This was going to be in Phase 9. They come in with the models because it’s the same piece of work.
- **Every window’s a way out,** however small, with somewhere to land (`tests/windows.test.ts`): “Some windows I can’t break through to escape for some reason??” With one after you, the button is Break through, which is quicker than opening it, loud, and cuts you.
- **It should be obvious when a door’s being broken down.** It lurches (`Doors.hung`), splits (`Battered`) and sheds bits of wood (`Chips`), more with every blow.
- **Weapons break in the end,** with a warning well before.
- **The van runs them over,** and they stay down. Knocking the same ones down over and over is “really goofy”.
- **Bleeding says so,** in words, under the clock (`#wounds`). Red dots alone weren’t clear.
- **Doors last.** They broke “too quickly”. Numbers are `SIEGE.doors`, and a crowd counts for less than its number (`Doors.strike`).
- **Zombies fall flat coming in by a window,** and have to pull themselves up off the floor. They never slide in and flip upright.
- **Low garden walls can be climbed over,** with the button or by running at them.
- **There’s always a house you can get to without being chased,** from wherever a trip starts (`Horde.settle`, `ZOMBIES.keepsClear`). `tests/arriving.test.ts` checks it.
- **Sheds and greenhouses can be gone into,** “with loot sometimes etc”. Some have next to nothing in them, some sheds are padlocked, and it’s the likeliest place for a generator or a can. A shut shed hides you and a greenhouse doesn’t, and neither has another way out.
- **Skirting boards hold nothing up.** What’s put against a wall goes down to the floor in front of them (`clearSkirting` in `solids.ts`).

## For later phases

The project owner’s ideas, not to be built until their phase:

- **Phase 8, instruments:** a guitar does next to nothing for boredom until your character can play it, which takes a beginner’s book, then harder ones.
- **Phase 8, little touches:** cups to drink from, plates and cutlery to eat with, and the like each give a very minor boost to comfort, and add up. Only ever a boost: going without costs nothing. See “Little touches” in `design.md`, and look for more of them.
- **Phase 8, smoking:** you can choose for your character to be a smoker, and then cigarettes matter. See “Smoking” in `design.md`.
- **Phase 9, changing clothes:** a button at the top left, and swapping with what you’ve got on. Most are the same, a few change your stats a little and say so first, and a zombie can rip your jumper. Some give you extra slots, like a belt that keeps a weapon out of your bag. See “Changing clothes” in `design.md`.
- **Phase 9, bags:** different kinds hold different amounts, they’re fairly rare, and you swap the old one for the new. What you have now is a small rucksack. See “Bags” in `design.md`.
- **Phase 8, rain:** it’s rare, and anything that could hold water fills up if it’s been left outdoors in the compound. See “Catching rain” in `design.md`.
- **Phase 8, houseplants:** a dead plant and a packet of seeds make a pot you can grow something in, and ending the day asks whether to spend some water on it. The project owner gave this as the model for the kind of extra mechanic the game should have more of.

## Working here

Run everything from this folder.

| Command | What it does |
| --- | --- |
| `npm install` | Once per checkout |
| `npm run dev` | Local server |
| `npm test`, `npm run typecheck` | Checks |
| `npm run test-home` | Rebuilds the 500-item test home, after a change to item sizes or shapes |
| `npm run travel-pictures` | Takes the pictures for the drive between places again. Needs Playwright |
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
- **Trying things out:** `?seed=7` starts the same new home every time, `?street` starts on a street (add `&seed=7` for the same one), `?test=500` opens a home with 500 things in it, and `?test=power` one with a generator and something of everything that works. None are saved, and none touch the saved home. Add `&calm` to any of them for no zombies, which pictures and scripts usually want. `?new` throws the saved home away, after asking. `?debug` puts the game on `window.game`, and the trips on `window.journey`, for automated play. A street starts with you at the wheel.
- **Saves** are in `src/save.ts`, under `cant-take-it-with-you/`: `save` (both places, the van, the backpack and where everything is, in one write, so a trip can’t be half saved), `person` (where you’re standing, how you are and where every zombie is, so an injury is written at once without the rest), `shape/<id>` (how a cloth lies) and `drawer/<chest>/<n>` (how a heap lies). The street is saved whole while you’re on it, not as a seed and a list of changes: it’s small, and it can’t drift if the furnishing code changes. If older saves can't be read any more, raise `SAVE_VERSION` in `src/version.ts` and tell the project owner first. The update prompt then warns players too.
- **Dying** stops the `Keeper` first, then `forget` deletes only names starting `cant-take-it-with-you/`. The last look runs on what’s in memory. `tests/danger.test.ts` checks that nothing writes the save back.
- **Never lose a life to a phone call.** Losing focus pauses everything wherever something could hurt you, and a game opened there waits behind “Carry on”. Zombies are saved as chasing, never as halfway through a hit.
- **The whole screen:** from the Home Screen, iPhones say the page is shorter than it is, by the height of the clock. `src/screen.ts` asks for the rest. If a phone still won’t give it, the pause screen shows the numbers, so ask for a screenshot of that.
- **Updates:** each build puts its id and save version in `index.html`, and `src/update.ts` looks for a newer one at the start, on coming back to the game, and every ten minutes. There's no service worker.
- **The home:** `src/house/plan.ts` is its walls and openings, and the shape every place has: a list of houses, each with its rooms, doors and plot of ground, `src/scene/house.ts` draws it. `src/world/` is everything out in the open: `world.ts` (what falls and what stays), `spot.ts` (where a held thing would go), `doors.ts`, `furnish.ts`, `fabric.ts` (loose cloth), `solids.ts` (physics), `view.ts` (drawing). Settled things don't move at all; only falling ones are simulated.
- **Trips:** `src/journey.ts` is the whole game between places: one `ItemStore` for everything, and `arrive` and `leave` to build a place and take it down. Leaving the street deletes whatever isn’t in the van, the backpack or your hands.
- **The road between:** `drive` in `main.ts` goes from one place to the other, and `src/scene/travel.ts` is what you see meanwhile. Building a place stops everything for a second or two, so it’s all pictures moved by CSS, which a phone goes on doing by itself. Keep it that way. Nothing’s saved between setting off and getting there, so closing the game puts you back where you set off. `warmUp` draws the whole place once behind it, so that the first look into a house doesn’t stutter.
- **Its pictures** are of the game’s own van and trees, taken by `npm run travel-pictures` (`src/art/travel.ts`). Run it again after changing how the van looks. `SIDE_ON` says where the wheels are in the picture. Hedges, trees and the road are rows of small pieces (`pieces.ts`), each too small for an iPhone to cut into tiles, because it only paints tiles when it’s got time and then they come along with holes in them.
- **Loading the van:** `src/van/cargo.ts` is how each thing lies on the grid, and `stow.ts` is looking down into it and moving things about, at whatever angle it’s parked.
- **Driving:** `src/van/drive.ts` is how it moves and what stops it, `driver.ts` the key, the engine, the noise and whoever it runs into, and neither draws. `ride.ts` joins them to your thumbs, the camera, the springs, the gate and the back doors. A van’s place is the middle of its back edge (`VanPose`), looking along −z at yaw 0. Numbers are `DRIVING`, `RAMMING`, `PLOUGHING` and `CAB`. Furniture never counts as in the way: `World.againstVan` says what it’s up against, `World.shove` gets it moving, `Solids.plough` is the box that only what’s being shoved can feel, and `World.unsquash` stands it beside the van if it’s caught against a wall. `Horde.meetVan` puts zombies down, `#rollOver` is the wheels going over them, and `Crowd.#goUnder` draws them going down in front of the bonnet, so nobody comes up through the floor of the cab. `tests/lot.ts` tries every way of driving out of a place, and `tests/drive.test.ts` uses it to check that no street can trap the van, so run that after changing a street.
- **On rails at home:** `ride.leave`, `arrive` and `goBack`, with `Driver.glide` following `RAILS`. Nothing else can steer it there.
- **How the van looks:** `src/scene/bodywork.ts` is the shape of its skin, and everything fixed to it is laid on that shape (`laid`, `along`). `src/art/livery.ts` paints it, windows included, on one sheet, with the made-up firm on its side. `van.ts` adds the rest, `cab.ts` is the inside with the mirror (drawn once by `warmUp`, or getting in the first time stops for seconds; zombies you can’t see ahead are shown only while it’s drawn, by `Crowd.reflected`), and `dashboard.ts` the dials. Anything shiny outdoors uses `weathered` in `build.ts`.
- **The cars:** the same way of working as the van, and `coachwork.ts` is what they share: bending a skin over an outline, and laying glass, trim and lamps on it. `carbody.ts` is the outline of each kind, `cars.ts` everything on it and in it, and `art/carpaint.ts` its paint. `carOf` in `plan.ts` says which kind one is and which way round, from the lump’s seed. The boot’s an item, `carBoot`, hung exactly on the back of its car by `fitBoots`, which also gives one to any car from before they had them. Its model is the lid and what’s under it (`units.ts`), what’s in them is `src/street/boots.ts` and `BOOTS`, and `locked` on the item is whether it still needs the crowbar. `tests/boots.test.ts` checks that each one can be got at.
- **Home’s yard:** the fence, gate and lane are in `HOME` in `plan.ts`, `src/scene/compound.ts` draws them, and `Horde` does nothing at all there. `World.clearVan` moves anything standing where the van parks.
- **Upstairs:** a place has up to two floors. `storeyOf` says which one a height is on, and `world.groundAt(y)`, `footprints` and the zombies’ map each have one for each floor, joined by `plan.stairs`. Anything that measures how far apart two things are has to use `awayFrom`, which knows about floors.
- **Streets** come from a seed in `src/street/`, and none of it draws: `layouts.ts` has the floor plans, `street.ts` puts three houses side by side with gardens and gates, `owners.ts` is who lived there, and `furnish.ts` fills it all, using `floor.ts` to keep doorways and the fronts of things clear. `src/world/furnish.ts` then stands everything up in the real world and leaves out what won't fit. `tests/street.test.ts` checks 1,000 of them, so run it after any change there. Shares are `LEFT`, `CONTENTS` and `STILL_GOOD` in `tuning.ts`.
- **Food that goes off:** a variation with `off` can't be eaten, and one with `goes` turns into it after so many nights (`nights` on the item).
- **Jobs that take a while** (taking apart, disconnecting) are `Work` in `tinker.ts`: a tap starts one, walking off or Stop cancels it with nothing done. Times are `WORK` in `tuning.ts`. Turning some things into others goes through `ItemStore.become`, which does all of it or none.
- **Machines and their parts are data too.** In the catalogue, `works` is what something does and uses, `slots` the parts that go in it, `holds` what it’s filled with and `fills` what it fills something else with. `src/items/workings.ts` works out what’s running and what’s missing from those alone, so a new machine should need no code.
- **Using machines:** `src/handling.ts` is what the buttons offer and say, `tinker.ts` does it, and `powered.ts` is whatever goes on by itself: using things up, saying when one stops, the noise and the light. Taking a part out is never the big button.
- **Fuel** is in litres (`FUEL`): the van’s own tank, cans, generators and parked cars. A trip costs 5, and about 10 can be found on a street by someone who looks everywhere. Nobody’s ever stranded: `journey.short` only keeps you there when there’s enough about to get home on. A new game has a can in the back of the van.
- **Overnight and while you’re out,** only what’s `always` on, like a fridge, uses anything. Lamps and radios stay as they were left.
- **Cables** lie along the floor and through doorways (`src/world/cables.ts`), and how long they come out is what decides whether a generator reaches.
- **Screens** and anything else that moves once it’s on are `src/scene/live.ts`. The games are in `src/games/`, all our own, and played by tests without a screen. Each is at most two ways to push and a button.
- **Lamps** borrow the windows’ lights after dark (`Daylight.glow`), because making a new light stops the game for a second. One you’re carrying can be seen by zombies in the dark.
- **Music** is made-up tunes written out in `src/music.ts`, one for each kind of record, and `src/hums.ts` plays them along with engines and fridges.
- **You:** `src/life/body.ts` is food, water, health, wounds, the clock and sleep (`LIFE` in `tuning.ts`), and `gauges.ts` draws them. No hit kills from above `lastLegs`: first you’re left nearly dead, and can see that you are. Sleeping is how a day ends. `night.ts` works out supper and the rundown before anything happens, so nothing it says can be untrue, and `rundown.ts` shows it.
- **Zombies:** `src/zombies/mind.ts` is what one knows and does, `horde.ts` is all of them in one place, `nav.ts` finds the way (shut doors and windows are ways through that cost more, and distances are only worked out as far as anyone asks), and none of those draw. `pose.ts` is how each mood holds itself, `ragdoll.ts` how they go down, and `figure.ts`, `clothes.ts` and `crowd.ts` draw them. `src/danger.ts` joins them to you, the noise and the big red button: shoving, swinging, being held, shutting a door on one (`slam`), and breath (`src/life/breath.ts`). Numbers are `ZOMBIES`, `FIGHT` and `SIEGE` in `tuning.ts`. Look at them with `art.html?people=…`. `horde.flatBy` is the door, glass or van side in front of one, and `figure.ts` bends its arms to stop there (`tests/hands.test.ts`). `zombie.lies` is where one on the ground really ended up, for stomping on (`src/player/leg.ts`). `zombie.under` is the sill or wall one’s falling off, so that its body slides down it and not through it.
- **How dangerous it should feel:** they put a price on time and noise, and aren’t there to be fought. One is a problem, two are a reason to leave, five kill anyone who stands and fights. Leaving the moment you’re noticed should nearly always work, and hesitating should hurt. Shutting a door, drawing the curtains and keeping quiet has to work. Arriving comes with a quiet spell (`grace`), which mostly waits until you’re out of the van.
- **Trying out danger without playing:** `tests/someone.ts` is a pretend player who walks, searches, hides, climbs out of windows and fights by the game's own rules. `tests/siege.test.ts` plays out being shut in. After changing any danger number, send one through a few dozen streets on trips 1, 3, 5 and 9, and look at when they’re noticed and how many get home.
- **Noise:** `src/world/noise.ts` turns weight and speed into metres. `Horde.noise` decides who hears it, and walls and shut doors muffle it. Any new action needs a distance in `NOISE_METRES`.
- **Sound** is made in code in `src/sound.ts`, with no recordings. Phone speakers can’t play low notes, so deep sounds need higher ones in them too. Birds are `src/birdsong.ts`: short clips shaped on real songs, made by `sound.prepare()` before play.
- **The time of day** is `src/scene/sky.ts`, which `daylight.ts` and `yard.ts` follow. Shiny things are dimmed at night through `setShine`.
- **Flickering surfaces:** `tests/flicker.test.ts` finds places where two faces share a plane, in furniture, houses and yards. Outdoors, keep faces at least 2 mm apart. Walls with openings come from `wall()` in `kit.ts` as one mesh, as separate pieces show hairline gaps, and `shadeOnly` is for what only casts a shadow. Hedges and ivy (`plants.ts`) are one piece each for the same reason. `tests/units.test.ts` checks that no drawer comes out through a door.
- **Sheds and greenhouses** are `OUTHOUSES` in `plan.ts`: a lump with walls, a shelf or two, and a door of its own kind in the plan’s doors, which only opens outwards. As far as rooms go you’re still outside (`outhouseAt` says if you’re in one). `street/outhouses.ts` is what’s in them, by dice of its own, and `SHEDS` has the shares. Streets saved before they opened have no door, and stay nailed up.
- **Kitchen units are fixed** (`fixed` in the catalogue): they open, but can’t be carried.
- **Doors** (`src/world/doors.ts`) open into the room, or away from you if you’re standing in the way and there's room beyond. They never open across a passage nobody could then get down, and you’re moved back from one you're pulling open instead. They’re beaten down a blow at a time (`hurtOf`), and only something heavy holds one (`SIEGE.holds`). `src/scene/battered.ts` shows the damage, and who's behind the glass.
- **Windows** (`src/world/windows.ts`) have curtains, glass and a sill, and are numbered from `WINDOW` up wherever doors and windows share a list. Places to get over a garden wall follow on from `WALL`, for zombies only (`Horde.#crossings`). `World.overWall` is yours.
- **Eaten or thrown away:** go through `world.vanish`, never `store.discard` on its own, for anything out in the open. Things are told about it only once it has really gone.
- **Light and the outside:** `src/scene/daylight.ts` has the sun and window light, `yard.ts` the garden, road and sky, `outdoors.ts` their textures, `kit.ts` the shared building blocks, `units.ts` the kitchen. Rooms you can’t see from where you are aren’t drawn.
- **Speed in a chase:** finding the way is the dear part, so `Horde` has an allowance of squares a frame (`WAYS`), and zombies make do with an older map or a neighbour’s meanwhile. The map is only drawn again when something has really moved. Zombies far off have a rough figure and ones out of sight aren’t drawn (`&far` shows it on the people page). Time it on an iPhone’s kind of JavaScript, not just Chrome’s, which is several times quicker at this.
- **Looking down into something:** the room hardly changes, so `src/scene/backdrop.ts` keeps a picture of it and only the drawer is drawn. `game.roomChanged` says when to take another. Anything that can be picked up has to be left out of the picture, with its shadow (`rummage.bare`), or moving it leaves a second one behind. Nothing’s saved while a finger’s moving something.
- **Memory:** an iPhone shuts the page down if it holds too much, which looks like “dark after the loading screen, then back in the compound”. A street is the most there ever is, and should stay under about 330 MB of textures, shapes, shadow maps and canvases together (it was 575 when it crashed). So a painted canvas is emptied once the graphics chip has it (`pictureOf` in `paint.ts`), a place’s shapes are let go of here once they’re sent (`slim.ts`, so nothing can change them afterwards), shadow maps keep no colour (`shadowsFor`), anything painted goes through `once`, and the last street is forgotten on leaving. `lean.ts` notices when the game was shut down and draws it with less until the next version.
- **Left open:** `Item.ajar` is how far each drawer was left out by whoever was there before. Opening or moving the thing forgets it.
- **What’s drawn:** `src/scene/seen.ts` works out which rooms you can see, doorway by doorway, and how much of the picture each is seen through. `tests/seen.test.ts` checks it against straight lines of sight. Nothing in any other room is drawn.
- **Shadows are cheap because of `src/scene/casters.ts`:** everything in a house that stays put casts from one plain shape for each room. Whatever moves (doors, curtains, glass) has to be in `moving`, or its shadow stays behind. `game.cast` shows them only while shadows are drawn.
- **Plain paint shares one material:** `joined` in `kit.ts` bakes the colours into the shape, so new `matt` and `gloss` colours cost nothing extra.
- **Speed:** each light's shadows mean drawing the whole house again, so they're redrawn one light a frame and only when something moves. Loose things cast theirs from one plain merged shape each (`shade` in `shapes.ts`). Models need a rough version for far away: use `pieces()` for every curve.
- **An item is always in exactly one place.** Change that only through `ItemStore.move`, which does all of a move or none of it.
