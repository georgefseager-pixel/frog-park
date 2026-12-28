# S.A.F.E.: notes for whoever works on this next

A turn-based squad game for phones, for one particular player. Read `DESIGN.md` first.

## Rules from George
- **Never push to main.** Source goes on the working branch. The playable build goes to `gh-pages`, in `safe/` only.
- **Paid services cost George real money.** Portraits have been agreed, through OpenAI only, a picture or two at a time: say what it will cost, make it, stop and show it. Meshy is agreed for one thing: 3D models of the eight characters. Rae's shape took 5 credits and left 96 (28 December 2026). They are precious, so George checks each character's base picture before anything goes to Meshy. No other art, sound or AI service (PixelLab or any other) until George says so in as many words.
- **The cast comes from George and nobody else.** Don't invent, name or characterise anybody. The other games in this repo get some characters wrong on purpose, so don't read them for reference.
- **Play it straight.** The characters are based on toys. The game never says so and never jokes about it.
- **The enemy is the A.N.T., "the Ants"**: extraterrestrial, bug-like, not only moths. The player never reads "moth". The code and the saves still say `moth`, so don't rename those. The one that bites is `grub` in the code and **Nipper** on the screen, because **Grub** is somebody in the story.
- George plays on an iPhone. It should work on Android too. Send a link, not an artifact.

## Where things are (`src/`)
- `data/`: every number, name and line of speech. `tuning.js` holds the combat numbers, `street.js` the hand-made street behind the title, `blocks.js` the pieces the other streets are made from, `districts.js` the city, the jobs and what they pay, `kit.js` equipment, wounds and ranks, `story.js` every line of the story, `lessons.js` the four fights of the first day step by step, `grub.js` what she can do at each size, `chatter.js` everything said in a fight (how to read and change it is at the top), `back.js` what people say when they're found and come back to the team.
- `sim/`: the rules. No graphics in here. `fight.js` is one fight, `run.js` the eight nights around it, `mapgen.js` builds a street from a job, `stand.js` is the last stand: what there is to aim for each turn, who dies when and what everybody shouts (acted out by `view/last.js`; the great Ant is `dread` in the code and `view/dread.js`). `talk.js` reads the events an order gave back and puts people's words in among them; it never changes the fight. State is one plain object, and every order returns a list of events.
- `view/`: acts those events out in 3D. `shade.js` is the look, `city.js` the street, `scenery.js` what each district looks like, `people.js` and `monsters.js` the models (`kitted()` is the armour most of them wear, `combed()` is Beatrix's, `plated()` is Doug's, `domed()` is Robin's, `coated()` is Jensen's, `scaled()` is Gregor's, `packed()` is Willow's), `play.js` the acting, `acts.js` the acting for the newer powers and jobs, `fx.js` the sparks, `lens.js` picks camera spots for close-ups, `echo.js` the last-seen shapes, `heads.js` faces and hair, `sky.js` the skyline, `models.js` the bought 3D models (Rae so far): they use the same skeleton as the block figures, through `fitTo()` and `limbs()` in `rig.js`, and if a model doesn't load the block figure is used instead.
- `ui/`: touch, buttons, portraits, sound. `screens.js` is the title, files and menu, `nights.js` every screen between fights, `city.js` the map of the city, `tale.js` the story screens (talking, choosing, `won()` after a call, Grub growing, going back; `sheet()` covers the change from one place to the next until a new screen opens), `war.js` the drawn pictures behind them, `guide.js` the box and arrows in a lesson and what it lets you tap.
- `main.js`: which screen you're on, and saving. `DAYS` is the order of the first day, and `safe/story` in the phone's storage is how far they've got and how big Grub is. `safe/turns` is the start of each recent turn, for taking one back. A result is saved before it's acted out, so closing the page can't undo a death.
- `tools/`: building, checking, deploying. `art.py` buys one portrait.
- `tools/model/`: how a bought shape becomes somebody in the game. `../art/models/` keeps what was paid for (Meshy throws its copy away after three days). In order: `sheet.py` mends a bought model sheet by hand before George sees it (skin tones, Doug's teeth, wire-thin bits); `tidy-rae.py` cuts George's approved picture into a front and a back; `tools/mesh.py` buys the shape (5 credits); `fit.py` lines the shape up with the picture; `bake.py` colours it; `pack.py` adds the joints and writes `src/models/`. `clay.mjs` is for looking at one on its own. They need Python with trimesh, xatlas, scipy and opencv. **Colour has to follow the sculpted edges**: George spotted the headband smeared into Rae's hair, because a flat picture projected on a shape slides over its edges. So `bake.py` decides what each face is made of first, and thin things painted over hair (her headband) are built as real shapes. Look at every new model from the sides, behind and above, not only the front.
- `../art/`: approved portraits as they arrived (`masters/`) and the words that made them (`words/`). `style.txt` goes in front of every character's own words. Rae's picture is the style guide for everybody else's. A new mood is `style-armour.txt`, then `same-person.txt`, then the mood's words, with that person's approved picture as the reference. `art.py` refuses to spend anything if the words don't start with the style text. They arrive very slightly see-through: `clean-art.py` fixes that. `white-art.py` turns creamy cloth properly white, which Willow's coat needed. `tools/pictures.py` makes the phone-sized ones in `src/pictures/`: a new person needs a line in `WHO`, two in `HEAD` (where to crop the face) and one in `PAINTED` in `ui/portraits.js`. `style-model.txt` is for the pictures 3D models are made from: front and back in a T-pose, cartoony, empty hands (`SIZE=1536x1024`). `style-creature.txt` is for anything that isn't a person, and three moods of a small creature fit in one picture, which costs a third as much. `bubble.svg` is the bubble that goes over Grub. `python3 tools/pictures.py doctor` does one person; without a name it does everybody and takes three minutes. `TRIM` in `view/people.js` holds the colours of their 3D kit, and `tools/pages/pair.js` shows the figures close to.

## Commands (from `src/`)
```
npm install
npm test                                # the rules
node tools/balance.mjs 60               # how hard a whole run is
npm run build                           # writes the playable page into safe/
SEED=100 node tools/fights.mjs 4        # whole fights in the real page: does the picture agree with the rules? Every seed is a different job and street
node tools/nights.mjs <folder> [WxH]    # a run through every screen, with giving up, closing the page mid-fight and coming back
node tools/phone.mjs <folder>           # iPhone, Android and desktop sizes, with real touches and pictures
node tools/memory.mjs                   # nine streets in a row: do the counts stay level?
node tools/scenes.mjs <folder> [names]  # pictures of each power part way through
node tools/story.mjs <folder> 390x664 call1 back1   # plays the first day with real taps, from one part to another
node tools/stand.mjs <folder> 390x664 2 rosie 0.5     # the last stand, a picture every half second of turn 2
node tools/tales.mjs <folder> 390x664 arrive        # (or back:shark, Doug being found) pictures of every line of a scene, checking the words fit
node tools/loop.mjs <folder> 390x664 small          # losing, Grub growing, going back. `big`: taking back turns too
node tools/others.mjs                   # old saves, skipping the story, watching it again
node tools/hear.mjs 8 clutch wasp,shark,alien,ghost   # prints everything said in a whole fight
node tools/radio.mjs <folder> 390x664   # people talking in the real page: do the words fit, does a death stop everything?
bash tools/deploy.sh "what changed"     # builds with the next number and pushes to gh-pages
```
The story's class names are kept away from the fight's, because the style sheet is shared: check for a clash before using a short one, and remember the body itself is called `done`, `attract` or `fight`. The checks that start at New run use `tools/told.mjs` to say the story has been seen.

The page asks for `version.txt` when it opens and reloads itself if it's an old copy, so the build number has to go up each time. `deploy.sh` does that.
