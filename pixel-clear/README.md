# Froggy Feast

A frog-themed phone puzzle (folder still named `pixel-clear`). Tap the front frog of a column to send it to a
lily pad; it eats matching treats it can reach from below until its number runs out. Clear the picture to win.
In the code a frog is a "box" and a lily pad is a "slot".
Only the front box and the next two in each column are shown (`VISIBLE` in `js/ui.js`).

The game is split into 41 chapters of 30 levels, one chapter for each of the family's frogs. The main menu is the
list of frogs, easiest first, under a bar for each difficulty (one to five stars, then a single skull for Jiggle Jaggle's chapter and the three trios', `stars: 6`, two skulls, `stars: 7`, and three skulls, "Impossible", for the one chapter with every frog in it, The Frigging Gang, `stars: 8`); a chapter with every level
finished moves to a Completed section at the bottom. Every chapter is open from the start. The frog talks in
their own voice on the chapter screen, on the win and lose cards, and now and then during play, and gives a
send-off screen (`showParty` in `js/ui.js`) when the last of their levels is finished. Finishing the last chapter
of all leads on from its send-off to one for the whole game (`showFinale`): the player at her rank, at the pond,
with every frog. Its lines are `FINALE` in `js/chapters.js`.

The profile at the top of the menu is the player, as a frog: "Rosie the Tadpole" and so on up. The first win of a
level gives experience (10 a star, 80 for a skull level, 120 for two skulls, 180 for three); experience is never taken back. Ranks, what each
needs, and which rank opens which difficulty are all in `js/ranks.js`, and each rank's picture is
`art/rank/<id>.webp`. The ladder is meant to grow: add ranks at the end when chapters are added. A chapter
whose difficulty has not been opened yet is shown locked. A rank once reached is never taken back either: the
save remembers the highest (`best`), so raising what the ranks ask for when chapters are added cannot lock
anything that was open (`WAS` in `js/ranks.js` places saves from before that was remembered).

While the game is open it checks the site for a newer version (the `?v=` number in `index.html`) when it comes
back to the front and every five minutes, and offers to load it. How fast the frogs eat at 1x is `PACE` in
`js/ui.js`.

## Twists

At the very bottom of the menu is Debug, behind a password (`DEBUG_WORD` in `js/ui.js`). It can open every level,
count every level as beaten, undo both, and show every chapter's send-off one after another (nothing is saved by
looking).

Later levels add twists. Each chapter lists its own in `js/chapters.js` (`extras`), in the order they come in:
the first at level 4, the next at level 7, and so on. The first time one appears the game explains it.

| In the data | What the player sees |
| --- | --- |
| `links` | Tied frogs: two frogs that hop together. |
| `q` on a box (`mystery`) | A frog that hides its colour until it reaches the front: under a leaf, in a present, in disguise. |
| `g: { k: 'timer', n }` | A frog in a bubble, ice, a web or a cage. Opens after `n` other hops made while it waits at the front. |
| `g: { k: 'lock', i }` | A padlocked frog. Its key sits on picture cell `i`; eating that treat frees it. |
| `g: { k: 'nap', c, n }` | A sleepy frog. Wakes once `n` treats of colour `c` have been eaten. |
| `closed: [n, ...]` | Lily buds: pads that open once `n` treats have been eaten. |
| `walls: [{ rect, n }]` | Ice, cloud, fog or a force field over part of the picture. Melts once `n` treats have been eaten. |
| box colour `*` (`rainbow`) | The rainbow frog, which eats any colour. It is a bonus: the coloured frogs can always clear the picture without it, so using it never strands treats. |

How a twist looks in a chapter is that chapter's `skin` in `js/chapters.js`.

## Files

- `index.html`, `style.css`, `js/ui.js`: the phone interface (portrait, tap only).
  At the top of `js/ui.js`: `STEP_MS`, `SLIDE_MS` and `SPRING` set the pace of eating, and `TIES` holds the
  colour and badge of each pair of linked frogs.
  The rules settle a tap at once and the screen replays it, each frog at its own pace. A treat is only ever
  shown going once the treats in front of it have gone on screen (`uncovered` in `js/ui.js`): a frog whose next
  treat is still covered by another frog's waits, tongue held and then drawn in, until it is uncovered. A frog
  that has to give up its pad early (tapping faster than the frogs eat) leaves its remaining treats `owed`; they
  go by themselves, quickly, in the same front-first order.
- `js/chapters.js`: the frogs, in menu order. Name, theme, every line they say, stars, twists and skins.
  The last of them, The Frigging Gang (`gang`), is the whole cast in one sticker and the only three-skull chapter:
  `banner` makes its card run right across the menu until it is finished, and shows its picture wide on its own
  page and on the end cards. Its levels are the hardest the generator makes (`stars >= 8` in
  `tools/generate.mjs`: the planner is asked to win about one game in twenty-five, twists come in two to a level,
  and one level may carry every kind).
- The letter (`#letter` in `index.html`, shown from `ui.js`): George's note to Rosie comes up over the title screen on
  every visit until its "I Love You" button is pressed (saved as `loved`); after that the heart in the title screen's
  top right corner brings it back. The words are his: leave them exactly as they are.
- DLCs (`DLC` in `chapters.js`): extra sets of chapters, marked `dlc: '<id>'`, in their own part of the menu above Completed.
  A DLC with `live: false` is left out of the game altogether, unless "Show DLC stages" is on in Debug. The first, live since v66, is
  Exotic Frogs (Skelefrog, Froglien, Frobbit, Reverse Mermiggle, Toadsie, Frorge). To put one live: `live: true`,
  and raise the ranks for the experience it adds. The second is Life in the Corner (Little Ebi, Pengin, Neko,
  Tonkatsu, Ebi, Big Pengin, On the Bookshelf): `tools/art/corner-kit.mjs` draws the plushies in every level picture, and
  their lines are all in brackets. The third, Ravenous Rabbits, has one chapter so far (Rae Rabbit).
- Other creatures in place of the frogs: a chapter's `model` (`MODELS` in `ui.js`) names the sheet of the creature that
  does the eating. `rabbit` is `art/rabbits.png`, cut from `tools/art-src/rabbits-source.png` by `tools/cut_art.py`. A sheet
  is four green frames like the frogs' (waiting, eating, asleep, full), so it is recoloured the same way; `mouth` is where the
  tongue starts. The game's own words say "rabbit" for "frog" in such a chapter. A chapter with more than three moods
  can say which go with which occasion (`faces`).
- The app icon changes with each DLC: Froglien for Exotic Frogs, Pengin for Life in the Corner. Froglien is in use since v66;
  Pengin waits in `tools/icons` (not published). When a DLC goes live, run `python3 tools/make_icon.py use pengin` and publish.
  Android changes the icon on the home screen by itself, some days later; an iPhone keeps the one it was added with.
- The DLC announcement (`#dlc`, `showDlc` in `ui.js`; the crate's artwork is in `art/dlc`, cut by `tools/cut_crate.py`): a
  crate lands, three pulls take its lid off, and the frogs jump out. Life in the Corner has a scene of its own, all in
  CSS: a bookcase, three pulls that move the books, and the shy friends behind them. `show` in `DLC` picks the scene and
  its words; a chapter marked `offstage` (Little Ebi) is counted there but does not appear. In Debug they play one after the other, the newest first. While a DLC is not live it plays every time "Show
  DLC stages" is switched on in Debug. Once the DLC is live, a game already under way gets it once by itself, over the title
  screen (saved in `told`), before any `NEWS`. Its voices are `inside` and `pulls` in `DLC`; a DLC without them has no
  announcement.
- The update pop-up (`#news`, `showNews` in `ui.js`, told what to show by `NEWS` in `chapters.js`): a game already under
  way is told once, over the title screen, which chapters an update has added. To announce the next ones, give `NEWS`
  a new `id` and their ids (one, two or three of them). A game that starts fresh never sees it, and it waits behind the letter.
- `js/book.js`: the sticker book, opened from the button beside the profile on the menu. Nine painted pages to flick
  through (swipe, the arrows or the dots), and a tray of stickers along the bottom with two tabs. Frogs: every form
  of Rosie up to her rank, and all the pictures of each frog that has been fed all 30 levels; the rest wait in the
  tray as shadows, and tapping one says how it is earned. Props: 36 hats, accessories, pieces of furniture and
  little things, all there from the start (`PROPS`: each has the size it first goes down at, so a hat lands about
  the size of a head). Drag a sticker up off the tray (or tap it, or press and hold) and it sticks where it
  is let go; drag a stuck one to move it, pinch it with two fingers or tap it for buttons to resize, turn, flip or
  remove it, or drop it back on the tray. Stickers never run out. `Reset` clears the page, or every page after
  asking once more. What is stuck where is saved as `book` (positions are fractions of the page, so a page looks the
  same on every screen); `tidy()` makes a saved book safe to load and `onSticker()` decides which sticker a finger
  is on, and the tests read both. To add a page: a 720 x 1080 picture in `art/book/` and a line in `PAGES`. To add a
  prop: a 288 x 288 sticker in `art/prop/` and a line in `PROPS`.
- `js/music.js`: low-key background music, made in code with the Web Audio API (there are no sound files): a slow
  four-chord round in F with a soft pad, a bass note a bar and a sparse plucked tune that is different every visit.
  `composer()` decides the notes (the tests read it), `Tune` plays them, `Music` is the switch. It starts on the first
  touch (browsers allow no sound before one), stops while the page is hidden, and has a switch in
  Settings (the cog in the top bar and beside the menu's logo; remembered as `music` in the save). Rendered offline it measures about
  -24 dBFS RMS with peaks near -10: quiet on purpose. It was written and measured, not listened to, so judge it by
  ear and change `LEVEL`, `BPM`, `CHORDS` or the three voices in `Tune` to taste.
- The tongues' scales (`Chimes` in `js/music.js`): each frog's treats sing as its tongue takes them, in rising runs on the
  music's own five notes (`chimeStep`), with a last note that goes home when the frog is full. However fast the eating, one
  frog sings no more than a note every `CHIME_GAP` ms. Its switch is in Settings too (saved as `chimes`).
- `js/motifs.js`: tiny pixel pictures (crowns, teacups, bones...). Each frog's `look` in `chapters.js` names two
  of them plus a background and a button colour; the menu card, chapter page and end card are styled from that.
- `js/rules.js`: the pure rules (state, `tap()`, settling, reachability, twists, win and lose). No graphics.
- `js/levels/<chapter>.js` and `js/levels/index.js`: generated level data, loaded a chapter at a time.
  Do not edit by hand.
- `tools/art/`: the level pictures, drawn in code, one file of 30 per chapter. `STYLE.md` is the house style,
  `PLAN.md` the subjects, `draw.mjs` the drawing toolkit. To look at a chapter:
  `node pixel-clear/tools/art/sheet.mjs <chapter> out.png`. The gang's pictures show the characters themselves:
  `gang-kit.mjs` draws each of the nineteen frogs at three sizes, so that a frog looks the same in every picture
  (`gang-kit-demo.mjs` shows them all: `sheet.mjs gang-kit-demo out.png`).
  In the same way `froghat-kit.mjs` draws the Frog Hat for its chapter, and `wear()` puts it on a head.
  `duo-kit.mjs` does the same for Mr Frog and Fraggle Friggle (Original).
- `tools/generate.mjs`: offline level generator. `node pixel-clear/tools/generate.mjs [chapters...]` turns the
  pictures into levels: it writes `js/levels/` and `tools/solutions/` (one winning order per level). How hard
  each level should be is `specFor()` near the top. Every design is graded twice. First by the best of
  three simple ways to play (at random, greedily, and a mix of the two): how forgiving the level is, which
  grades the first half of the game. Then by a planner that tries each move out before making it, which grades
  the second half; a level the planner always wins is one a careful person mostly wins first time. The scores
  are kept in each level's `meta`. All 26 chapters take about an hour. Making one chapter again (`node pixel-clear/tools/generate.mjs jiggle`)
  leaves the others, and the ticks players have earned in them, exactly as they were; a single chapter's levels are made
  several at once, one to a core, and come out the same as when made one after another (every level has its own seed). One level that came out far
  from its target can be drawn again on its own: give it a number in `RESEED` in the generator and run the chapter with
  `--levels=n-n`.
- `tools/play.mjs`: text-mode version. `node pixel-clear/tools/play.mjs cino 3` plays Cino's third level.
- `test/rules.test.mjs`: `node --test pixel-clear/test/rules.test.mjs`. Also checks every shipped level
  against its recorded solution.
- `tools/unused-pixellab-art/`: earlier generated pictures that the game no longer uses.

## Art

The level pictures are drawn in code and cost nothing to redo. The rest was generated with the OpenAI image
API, which is paid: ask before making more.

- `art/pond.jpg`, `art/logo.png`, `art/frogs.png`: from three generated images. The originals are in
  `tools/art-src/`, and `python3 pixel-clear/tools/cut_art.py` re-cuts the frog sheet from them without
  any network call. `frogs.png` is one green frog in four expressions; `tint()` in `js/ui.js` recolours it for
  every box colour. Lily pads and tongues are drawn in code.
- `art/covers.png`, `art/extras.png`: the art for the twists, from one generated sheet
  (`tools/art-src/extras-source.png`), cut by `python3 pixel-clear/tools/cut_extras.py` (no network). Covers are
  where a mystery frog hides: disguise, present, leaf. Extras are the web, cage, nightcap, padlock, key and bud.
- `art/covers2.png`, `art/traps.png`, `art/wall-<look>.webp`: the rest of the twist art, from two more generated
  sheets (`tools/art-src/fx-objects-source.png`, `fx-walls-source.png`), cut by
  `python3 pixel-clear/tools/cut_fx.py` (no network; run it from `pixel-clear/tools`). `covers2` is the dish
  cover, the top hat and the helmet. `traps` is what holds a frog that is counting down: bubble, ice, jelly
  (thinned so the frog shows through) and blanket. The walls are what hides part of the picture: ice, cloud, fog
  and jelly stretch by their middles (`border-image`), the quilt and the shields are tiles.
- `art/who/<frog>-<mood>.webp`: the character frogs (neutral, and happy or sad where they exist). They are cut
  from the sticker sheets in `tools/art-src/chars/` by `python3 pixel-clear/tools/cut_chars.py` (no network, takes
  about a minute and a half). `yours-*.webp` are the owner's own sheets; `made-*.webp` were generated from them
  as reference: the sad faces, Fraggle Friggle without his moustache, Tiggle Taggle, and Froggle sitting on Bobo
  the dumpling. The gang's three stickers (`made-gang-*.webp`) hold all nineteen frogs and are cut three times the
  size of the others (`BIGGER` in `cut_chars.py`), since they are drawn right across the menu.
- `art/rank/<id>.webp`: the player as a frog at each rank, cut from one generated sheet (`made-ranks.webp`) by
  `cut_chars.py`. The reference for her hair and glasses is not kept in the repository. The Frog Queen and the three ranks
  above her come from a second sheet (`made-ranks-2.webp`), made with the Frog Princess sticker as its reference.
- `art/app-*.png`: the app icon, Friggle Fraggle's face in front of the pond, put together from the two above by
  `python3 pixel-clear/tools/make_icon.py` (no network). If the picture ever changes, change the files' names as
  well: Safari keeps an icon it has once fetched for as long as its address stays the same (which is why these are
  no longer called `icon-*.png`).
- `art/prop/*.webp`: the sticker book's props, cut by `cut_chars.py` from three generated sheets of twelve
  (`tools/art-src/chars/made-props-*.webp`).
- `art/book/*.webp`: the sticker book's page backgrounds, cut from two generated sheets
  (`tools/art-src/book-pages-<n>-source.png`, four scenes each) by `python3 cut_book.py`, run from
  `pixel-clear/tools` (no network).

Published by copying `index.html`, `style.css`, `manifest.webmanifest`, `js/` and `art/` to `pixel-clear/` on the
`gh-pages` branch. Before each publish the `?v=` number goes up by one everywhere it appears:
`sed -i -E 's/\?v=[0-9]+/?v=N/g' index.html js/ui.js`.
