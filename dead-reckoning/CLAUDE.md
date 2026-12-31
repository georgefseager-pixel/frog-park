# Dead Reckoning

A zombie-apocalypse management game on the real map of London. Read `DESIGN.md` for the plan and which phase it's at.

## Rules from George

- Publish to the **`gh-pages` branch, inside `dead-reckoning/` only**. Never touch `main`, or any other game's folder.
- Use `tools/publish.sh`. It refuses if anything outside the folder would change.
- **No paid art services** (OpenAI, Meshy, PixelLab) without George's express permission. The pictures are made on this machine with a free model, FLUX.2 [klein], which he said yes to. See `tools/art/paint/README.md`.
- **One look:** a real 3D London at whatever time of day it is, photographic people, and very little on top of it. Dark panels, one amber button. He called the old one "horribly clunky and cluttered", "very ugly", and didn't like "this very low res doodle aesthetic". No drawn characters, no paper, no scribbles. Don't add a panel, a badge or a line of text to the map without taking one away.
- **Nothing's told before it's happened.** "Some events, like driving off zombies, shouldn't give you an outcome right away before they've even set out to do it! What a way to kill suspense." Any choice with a risk, or marked `slow`, becomes a deed (`drama.js`): they set off, it's told a line at a time while you watch, it may stop on a black screen you have to tap, and only then does it turn out one way or the other.
- **Drama is about people.** "You do something really dangerous and it's 'they took a beating.' Why not have some genuinely exciting events... real human drama." Say exactly what happened to whom. Make somebody choose between two people. Let a decision come back days later.
- **What's on the map must be true.** People asleep are in bed, people working are where the work is, and everybody wakes when there's an attack (`p.roused`).
- **No disclaimers.** The game never says what the map data doesn't know, what's estimated or what's coming later.
- **It must be clear and it must have feeling.** George found the first two phases clunky, unclear and flat, and sending people out dull. Say what to do through the people in it (`matter.js`, `voices.js`), one thing at a time, with one obvious button. Show state on the thing itself. Never put a wait where nothing happens.

- **Nothing may stop without saying why.** George put up barricades and nobody built them: "I have no idea why no one's building them. No insight and the game isn't giving me any clues." Anything that isn't happening has to say so where he's looking, in words, with a button that helps. A greyed-out button has its reason right beside it. No bare percentages in circles ("very ugly"). `tests/jobs.mjs` and `tests/house.js` check.
- **It has to make sense.** George: "How is that taking over? Can we just be very conscious about stuff like this where it doesn't make sense or doesn't feel good?" Before adding anything, ask: would this really follow from what they just did? Did *they* do it, or did it just happen? Is it told properly, or is it a line that flashes past? Does what's said match what's true (who's awake, who's in, what's outside, what they're carrying)? When somebody's hurt, say whether it worked too. Nothing that matters (a death, a building won or lost) may happen only in the diary. `tests/sense.mjs` checks what it can. Run it after changing any rule or any line, and read a game through yourself with `node tests/sense.mjs brixton 9 3`.

## Layout

- `web/`: the game, plain JavaScript with no build step. What's here is what gets published.
- `web/js/game/`: the rules (`sim.js`, `stock.js`, `people.js`, `trouble.js`, `drama.js`, `lives.js`, `hold.js`, `jobs.js`, `dead.js`, `raid.js`, `errand.js`, `matter.js`) know nothing about the screen, so games can be played without a browser. `ui.js`, `inside.js`, `rooms.js`, `house.js`, `face.js` and `stage.js` draw things.
- `web/js/city.js`: London in 3D, drawn inside the map: buildings, trees, cars, shadows, night, lamps, fog, people, barricades. `citywork.js` turns map tiles into buildings, away from the main page. `M.city` is how everything else talks to it: `time(hour, wet)`, `folk(list)`, `bits(list)`, `lamps(list)`, `know(at, circles)`, `marks(map)`, `pick(x, y)`.
- `web/js/game/stage.js`: who's standing where in the streets, moment to moment. It only looks at the game and never changes it. The fire in the evening, people strolling and talking, the dead shambling, barricades going up a plank at a time. `looks.js` is what everybody's wearing, written by `tools/art/paint/web.py`.
- `web/js/game/drama.js`: everything between choosing and finding out. `DO` is what they do (`{a}`, `{b}`), `CUT` is where it stops on black, `SNAG` is what can go wrong half way, with a choice in it. `BEGIN` and `CHOICE` are the stories at home. People can be left behind (`g.missing`) and come back, or not. `node tests/drama.mjs siege` prints one out to read.
- `web/js/game/raid.js`: what happens inside a building, turn by turn, which the player plays by hand. `web/js/plan.js` turns a real building's outline into rooms and doors; `rooms.js` furnishes them; `inside.js` is the screen for it.
- `web/js/game/matter.js`: picks the one thing worth doing now, and who says so. `voices.js`: people's lines. `errand.js`: somebody's relative at a real address nearby. `house.js`: the four pages along the bottom: people, jobs, stores, places. `face.js`: everybody's photograph, small or large, as they are now: well, hurt or turned.
- `web/js/game/lives.js`: the people in the house. How they feel and why (`feeling()`), who they're close to (`g.ties`), sitting down with somebody to hear their story (`sit()`), goodbyes (`mourn()`, `eulogy()`, `farewell()`), bites, illness, what happens between them (`BEGIN` is what's said, `CHOICE` is what you can do). `web/js/game/tales.js`: the 26 stories. Each has three parts, something they carry, and a line for when they're gone.
- `web/js/game/jobs.js`: everything there is to do, in order, and who's on it. The player asks for a job; `share()` hands out the people every ten minutes and after every change. `stopped()` is why nobody's on something, `fix` is the button for it (`mend()` in `ui.js` does it). Never set `p.task` by hand: use `put()` to ask for somebody by name and `first()` to move a job up.
- `web/js/game/hold.js`: barricades, the ring, buildings you've taken. `spread()` is how thin they're stretched: too much to look after and the watch misses things, and what's outside the walls gets lost. `sweep()` is somebody checking the houses inside the ring; `breakout()` is what happens when nobody has. `web/js/game/dead.js`: the groups in the streets. They walk at 1 to 3 metres a minute and mostly stand still (`settle()`); George found them "zooming" when they were quicker. `known()` is what the player's seen, `avoid()` and `blocks()` keep routes clear of them, `outside()` is the ones on the doorstep. `web/js/ground.js`: works out the cheapest ring round whatever you want inside (a minimum cut on the street network).
- `web/js/tiles.js`: reads buildings from the map tiles without drawing them. `web/js/sound.js`: every sound, made in code.
- `web/js/streets.js`: finds routes along the real streets. `web/js/crowd.js`: how busy each area was, which sets the danger.
- `web/js/scrawl.js`: the notes on real places.
- `web/map/`: the built map (75 MB): `1/` and `streets-1/`. Not kept on this branch: `tools/get-map.sh` copies it back from `gh-pages`.
- `web/pics/`: pictures. Everybody has a photograph (`people/`, and `people/big/`), one hurt (`-h`) and one turned (`-t`). To change one, change its words in `tools/art/paint/` and make it again. A new scene goes in `scenes.txt`, in the list in `patch.js` and in the one in `sw.js`.
- `tools/`: builds the map from OpenStreetMap and Overture. See `tools/README.md`. Not needed for ordinary game work.
- `tests/drama.mjs`: plays every scene and every choice many times over and checks the words match what happened. It also checks there's a picture for each: `pictured()` in `trouble.js` chooses the ones for trouble on the road and outside. `tests/bigger.mjs`: more to hold is harder to hold.
- `tests/house.js`: barricades built with nobody told to, why a job's stopped and the button for it, asking for somebody, fitting out a room with and without the wood, no pictures redrawn, nobody repeating themselves.
- `tests/jobs.mjs`: the same rules without a screen, and how dangerous a walk is by distance and by how many go.
- `tests/sense.mjs`: plays six games and compares everything the game says with what's true at the time. `tests/take.js`: taking a building over, running from one, losing one and getting it back. `tests/back.js`: a building is just as they left it when they go back.
- `tests/steps.js` has the steps the others share: `meet()`, `page()`, `through()` (see a deed out to its end), `indoors()`, and `pictures()`, which catches any picture that's asked for and isn't there.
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
- Only what's been seen is clear: `KNOWN` round the base, and `SIGHT` either side of anywhere somebody's walked (`scout()` in `sim.js`). A building in the fog can't be raided till somebody's been to look.
- Changing the map's sharpness, or its size, stops it dead. `soften()` in `city.js` waits until nobody's touching it. Anything that moves the map by itself must do the same, or the zoom dies under his fingers.
- `node --check` doesn't notice two things with the same name in one file. Check with `node --input-type=module --check < file`.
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
- Barricades have to be able to fall, or an attack's just a chore. `LEAN` in `trouble.js` sets how often (about one attack in seven on the flimsiest, from the second week), and `matter.js` has somebody ask for a stronger one afterwards. `tests/bigger.mjs` checks.
- `hint()` is wiped by anything that opens or closes a panel, so call it last. Pressing something should leave you looking at the thing you pressed, saying who's on it.
- While a trip's being planned (`plan` in `ui.js`) the clock's held, so Play and Fast aren't shown, and `#picking` is up whenever no other panel is: `dock()` decides, nothing else should. A plan left hanging with nothing on screen looked like a frozen game.
- What somebody wears on their head stays on, hurt or turned (`HATS` in `paint.py`). A bandage once took off a turban and pushed back three headscarves.
- There should always be an obvious next thing. Before there's a base, `#lead` says to tap a building. Indoors, `onward()` in `inside.js` finds the next room and one amber button goes there by name. It waits 0.7 seconds after the last thing's picked up, so a second tap never walks them through a door.
- Nobody suggests going somewhere a team's already on its way to (`bound` in `matter.js`).
- Don't rebuild a button unless it's changed. If it's replaced between a finger going down and coming up, an iPhone drops the tap.
- A card with one button closes wherever you tap. Taps in its first third of a second are ignored.
- Leaving a building is two steps: `slip()` decides what happens on the way out, the screen acts it out, and only then does `finish()` end the raid. Ending it first froze the game whenever somebody was hurt leaving. If a test times out, find out what's on the screen before blaming a slow machine.
- Something that happens at home has `home: true` on `g.ask.c` (`demand()` sets it for anything in `lives.js`). It's told over the house without closing it, and the result comes on a card of its own. An answer can return `{ title, text, art }` instead of words.
- News from `lives.js` queues in `g.post`, and `tick()` shows one at a time after deaths and returns. Somebody shut in the box room has `p.shut` and the task `apart`; people who left are in `g.left`, not `g.people`.
- A button that changes from “back” to “close” needs a different `data-key` for each, or one tap does both: the page's own listener sees the new one.
- While the raid screen is busy it ignores every tap except picking things up, which queue. Anything that waits for the player in the middle of a turn must clear `busy` first, or the game freezes.
- The clock races (`HURRY` in `ui.js`) while people are only waiting. Keep it that way.
- Saves go through `web/js/save.js`. Bump `v` and convert old saves there; never drop one.
