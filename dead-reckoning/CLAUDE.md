# Dead Reckoning

A zombie-apocalypse management game on the real map of London. Read `DESIGN.md` for the plan and which phase it's at.

## Rules from George

- Publish to the **`gh-pages` branch, inside `dead-reckoning/` only**. Never touch `main`, or any other game's folder.
- Use `tools/publish.sh`. It refuses if anything outside the folder would change.
- **No paid art services** (OpenAI, Meshy, PixelLab) without George's express permission. All art so far is drawn by code in this repository.
- **No disclaimers.** The game never says what the map data doesn't know, what's estimated or what's coming later.
- **It must be clear and it must have feeling.** George found the first two phases clunky, unclear and flat, and sending people out dull. Say what to do through the people in it (`matter.js`, `voices.js`), one thing at a time, with one obvious button. Show state on the thing itself. Never put a wait where nothing happens.

- **Nothing may stop without saying why.** George put up barricades and nobody built them: "I have no idea why no one's building them. No insight and the game isn't giving me any clues." Anything that isn't happening has to say so where he's looking, in words, with a button that helps. A greyed-out button has its reason right beside it. No bare percentages in circles ("very ugly"). `tests/jobs.mjs` and `tests/house.js` check.
- **It has to make sense.** George: "How is that taking over? Can we just be very conscious about stuff like this where it doesn't make sense or doesn't feel good?" Before adding anything, ask: would this really follow from what they just did? Did *they* do it, or did it just happen? Is it told properly, or is it a line that flashes past? Does what's said match what's true (who's awake, who's in, what's outside, what they're carrying)? When somebody's hurt, say whether it worked too. Nothing that matters (a death, a building won or lost) may happen only in the diary. `tests/sense.mjs` checks what it can. Run it after changing any rule or any line, and read a game through yourself with `node tests/sense.mjs brixton 9 3`.

## Layout

- `web/`: the game, plain JavaScript with no build step. What's here is what gets published.
- `web/js/game/`: the rules (`sim.js`, `stock.js`, `people.js`, `trouble.js`, `hold.js`, `dead.js`) and `raid.js`, `errand.js`, `matter.js` know nothing about the screen, so games can be played without a browser. `ui.js`, `inside.js`, `rooms.js` and `house.js` draw the interface; `face.js` draws people and `mob.js` the dead.
- `web/js/game/raid.js`: what happens inside a building, turn by turn, which the player plays by hand. `web/js/plan.js` turns a real building's outline into rooms and doors; `rooms.js` furnishes them; `inside.js` is the screen for it.
- `web/js/game/matter.js`: picks the one thing worth doing now, and who says so. `voices.js`: people's lines. `errand.js`: somebody's relative at a real address nearby. `house.js`: home. The list of jobs with people at work in each, one job opened up, places, stores. `folk.js`: people from head to foot, one drawing per pose; the movement is in `style.css`.
- `web/js/game/lives.js`: the people in the house. How they feel and why (`feeling()`), who they're close to (`g.ties`), sitting down with somebody to hear their story (`sit()`), goodbyes (`mourn()`, `eulogy()`, `farewell()`), bites, illness, what happens between them (`BEGIN` is what's said, `CHOICE` is what you can do). `web/js/game/tales.js`: the 26 stories. Each has three parts, something they carry, and a line for when they're gone.
- `web/js/game/jobs.js`: everything there is to do, in order, and who's on it. The player asks for a job; `share()` hands out the people every ten minutes and after every change. `stopped()` is why nobody's on something, `fix` is the button for it (`mend()` in `ui.js` does it). Never set `p.task` by hand: use `put()` to ask for somebody by name and `first()` to move a job up.
- `web/js/game/hold.js`: barricades, the ring, buildings you've taken. `web/js/game/dead.js`: the groups in the streets. They walk at 1 to 3 metres a minute and mostly stand still (`settle()`); George found them "zooming" when they were quicker. `known()` is what the player's seen, `avoid()` and `blocks()` keep routes clear of them, `outside()` is the ones on the doorstep. `web/js/ground.js`: works out the cheapest ring round whatever you want inside (a minimum cut on the street network).
- `web/js/tiles.js`: reads buildings from the map tiles without drawing them. `web/js/sound.js`: every sound, made in code.
- `web/js/streets.js`: finds routes along the real streets. `web/js/crowd.js`: how busy each area was, which sets the danger.
- `web/js/scrawl.js`: the handwritten notes on real places.
- `web/map/`: the built map (75 MB): `1/` and `streets-1/`. Not kept on this branch: `tools/get-map.sh` copies it back from `gh-pages`.
- `web/art/`: pictures, printed from `tools/art/` with `node tools/art/print.js [names]` (about 2 seconds). Edit the drawing, not the picture.
- `tools/`: builds the map from OpenStreetMap and Overture. See `tools/README.md`. Not needed for ordinary game work.
- `tests/house.js`: barricades built with nobody told to, why a job's stopped and the button for it, asking for somebody, fitting out a room with and without the wood, no pictures redrawn, nobody repeating themselves.
- `tests/jobs.mjs`: the same rules without a screen, and how dangerous a walk is by distance and by how many go.
- `tests/sense.mjs`: plays six games and compares everything the game says with what's true at the time. `tests/take.js`: taking a building over, running from one, losing one and getting it back. `tests/back.js`: a building is just as they left it when they go back.
- `tests/lives.mjs`: the rules about people, without a screen. `tests/people.js`: the People tab, somebody's page, talks, knocks, bites and goodbyes on screen, and a house with 22 in it.
- `tests/exit.js`: being hurt or killed on the way out of a building never locks the screen.
- `tests/horde.js`: the dead shamble, stay put, block routes, gather outside, and can be dealt with.
- `tests/press.js [webkit]`: holds down every button on every screen and checks no picture disappears.
- `tests/play.js`: map, search, choosing a base, turning the map. `tests/game.js`: a whole game, from first run to losing. `tests/hold.js`: barricades, the ring, taking buildings, sieges, sound, and a save from the last version. `tests/raid.js`: deaths, losing a whole team, and finding someone alive, inside a building. `tests/pinch.js`: zooming with two fingers on every part of the screen. `tests/steps.js` taps where a finger could really land, and fails if something's in the way. `tests/offline.js`: opening with no signal. All use a phone-sized screen; give any of them a web address to test the live one.
- `tests/balance.mjs [place] [games] [person|slow|idle|careful|greedy] [open]`: plays many games without a screen and says how long people last. `open` never builds a barricade: people should last longer with them than without. `auto` leaves people to search on their own. Run it after changing any number in the rules. `tests/raider.mjs [place] [raids]` plays only the insides of buildings.

## Things to know

- A building's id is its centre in metres (`x * 65536 + y`), so the id alone gives its place (`web/js/geo.js`). Saves store it.
- `KINDS` in `tools/common.py` and `web/js/kinds.js` must match, and only ever grow at the end.
- Map files are cached on the phone for good. If the tiles change, put them in `map/2/` and update `net.js` and `sw.js`. If one of the lists changes, give the file a new name (`search-2` was the first).
- New files in `web/` must be added to the list in `sw.js`, or they won't open without a signal.
- Streets and junctions are numbered as they load, so those numbers must never be saved. Save positions in metres.
- Crowds you can see only exist near the base. Past `NEAR` (850 m) in `sim.js`, trouble comes by the hundred metres (`wilds()`), and `journey()` is what the planner tells people about it. Keep the two the same.
- A zoom step in a map layer's layout only happens at whole zoom levels. To start something at 16.4, use `minzoom`.
- Nothing walks and no ring can be planned until the streets round the base have loaded (`DR.game.ground`).
- Runs are played by hand when `g.hands` is set, which the screen always does. Without it, people search on their own as they used to; only the balance test uses that.
- George plays on an iPhone in Safari, about 390 by 663 with the browser's bars showing.
- Playwright here is only Chromium, but WebKit (Safari's engine) can be had with `apt-get install webkit2gtk-driver libwebkit2gtk-4.1-0 xvfb`, and `tests/webkit.js` drives it. It isn't an iPhone, but it's much closer. `node tests/press.js webkit` holds down every button in it.
- Pictures on an iPhone vanish easily. When something with a picture in it is pressed or chosen, change its colour or its border: never scale it, move it or filter it. No negative `z-index` and no `filter` anywhere. `tests/press.js` checks.
- A building becomes theirs only through `secure()` in `raid.js`: next to something they hold, every room clear, nobody on the way, and the player pressed "Make it ours". Running lets whoever was coming in. Buildings remember themselves (`remember()`, `again()`; kept in `g.places[id].kept`), so nothing's reshuffled when they come back.
- In a building, everything keeps its place until it's taken (`settle()` and `shelf()` in `inside.js`), and the panel underneath keeps its height. George found it annoying when things shuffled up.
- `web/js/pinch.js` keeps two fingers zooming the game and never the page. Give every new scrolling panel nothing special: the `* { touch-action }` rule covers it. Don't use `touch-action: manipulation` or `auto` on containers.
- Class names are shared across the whole page. `.full` once turned the bags into a blank screen, so check `style.css` before naming a new one.
- The clock runs while the house is open, and it redraws about three times a second through `patch()`. Give every part of it a `data-key`, or parts get shuffled and the pictures flicker black on a phone. `data-still` marks a part `patch()` must leave alone.
- Anything that takes time must show how far along it is and be done a bit at a time (`chores()` and `fit()`), never all at once on the hour.
- Don't rebuild a button unless it's changed. If it's replaced between a finger going down and coming up, an iPhone drops the tap.
- A card with one button closes wherever you tap. Taps in its first third of a second are ignored.
- Leaving a building is two steps: `slip()` decides what happens on the way out, the screen acts it out, and only then does `finish()` end the raid. Ending it first froze the game whenever somebody was hurt leaving. If a test times out, find out what's on the screen before blaming a slow machine.
- Something that happens at home has `home: true` on `g.ask.c` (`demand()` sets it for anything in `lives.js`). It's told over the house without closing it, and the result comes on a card of its own. An answer can return `{ title, text, art }` instead of words.
- News from `lives.js` queues in `g.post`, and `tick()` shows one at a time after deaths and returns. Somebody shut in the box room has `p.shut` and the task `apart`; people who left are in `g.left`, not `g.people`.
- A button that changes from “back” to “close” needs a different `data-key` for each, or one tap does both: the page's own listener sees the new one.
- While the raid screen is busy it ignores every tap except picking things up, which queue. Anything that waits for the player in the middle of a turn must clear `busy` first, or the game freezes.
- The clock races (`HURRY` in `ui.js`) while people are only waiting. Keep it that way.
- Saves go through `web/js/save.js`. Bump `v` and convert old saves there; never drop one.
