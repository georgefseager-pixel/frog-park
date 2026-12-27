# S.A.F.E.: notes for whoever works on this next

A turn-based squad game for phones, for one particular player. Read `DESIGN.md` first.

## Rules from George
- **Never push to main.** Source goes on the working branch. The playable build goes to `gh-pages`, in `safe/` only.
- **No art, sound or AI service calls** (Meshy, OpenAI, PixelLab or any other) until George says so in as many words.
- **The cast comes from George and nobody else.** Don't invent, name or characterise anybody. The other games in this repo get some characters wrong on purpose, so don't read them for reference.
- **Play it straight.** The characters are based on toys. The game never says so and never jokes about it.
- George plays on an iPhone. It should work on Android too. Send a link, not an artifact.

## Where things are (`src/`)
- `data/`: every number, name and line of speech. `tuning.js` holds the combat numbers, `street.js` the map.
- `sim/`: the rules. No graphics in here. State is one plain object, and every order returns a list of events.
- `view/`: acts those events out in 3D. `shade.js` is the look, `city.js` the street, `people.js` and `monsters.js` the models, `play.js` the acting, `fx.js` the sparks, `lens.js` picks camera spots for close-ups, `echo.js` the last-seen shapes, `heads.js` faces and hair, `sky.js` the skyline.
- `ui/`: touch, buttons, portraits, screens, sound.
- `tools/`: building, checking, deploying.

## Commands (from `src/`)
```
npm install
npm test                                # the rules
node tools/balance.mjs 200              # how hard it is
npm run build                           # writes the playable page into safe/
node tools/fights.mjs 4                 # whole fights in the real page: does the picture agree with the rules?
node tools/phone.mjs <folder>           # iPhone, Android and desktop sizes, with real touches and pictures
node tools/scenes.mjs <folder> [names]  # pictures of each power part way through
bash tools/deploy.sh "what changed"     # builds with the next number and pushes to gh-pages
```
The page asks for `version.txt` when it opens and reloads itself if it's an old copy, so the build number has to go up each time. `deploy.sh` does that.
