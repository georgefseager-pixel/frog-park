# Rae Rabbit: Frogpocalypse

*A Shameless Rip-Off of Vampire Survivors for Rosie*

A mobile-first "survivors"-style game (bullet-heaven / horde survival), separate from the
Lilypad Park game in the folder above. Plain HTML5 canvas + JavaScript, no dependencies, works
offline.

**Theme:** Rae Rabbit, a well-loved plush bunny, fighting off an army of plush frogs. Rae and
all twelve frogs are pixel art from PixelLab (see below); the floor pickups and sounds are still
placeholders.

## How to play it
Open `index.html` in a browser (phone or desktop). On a phone it's best served from a web host
(e.g. GitHub Pages); then "Add to Home Screen" runs it full screen.

**Live copy:** https://georgefseager-pixel.github.io/frog-park/frogpocalypse/ (GitHub Pages, from the
`frogpocalypse/` folder on the `gh-pages` branch, next to the other game there). To update it, check out `gh-pages`
(a worktree is easiest), run `python3 deploy.py <that checkout>/frogpocalypse`, then commit and push. `deploy.py`
replaces the folder with `index.html`, `style.css`, `manifest.json`, `js/`, `art/` and the `icons/*.png` files, and stamps
them with a build id (the UTC time): in `js/version.js` (`BUILD`, which is `'dev'` in the repo), in a `version.json`
next to `index.html`, and as `?v=<build>` on every script, the stylesheet and the art, so no cache can serve half
an update.

**Updates.** The live copy checks `version.json` when it opens, every 10 minutes and whenever it's brought back
on screen. When there's a newer build it says *Update ready!* (with *Update now* and *Later*), but only on the home
screen or the results screen, never in the middle of a run. *Update now* reloads the page; progress is in the
phone's browser storage, so nothing is lost. *Later* waits until the game is next opened. A copy without a build id
(the repo, the one-file build) never checks (`checkUpdate` / `maybeUpdate` in `js/ui.js`).
On an iPhone: open the link in Safari, tap Share, then "Add to Home Screen". On Android: open it in Chrome, tap ⋮,
then "Add to Home screen" (or "Install app"). It opens full screen with the app icon, and progress is saved on the phone.

**App icon.** A close-up of Rae, glaring and fed up, with a smug frog sitting on her head between her floppy ears and
the Frogpocalypse piling up below her, against a golden glow on night green. It's a 128x128 pixel-art portrait made
with PixelLab's image generator from a written description, using the game's own Rae and Tiggle Taggle sprites as
references (`icons/rae-icon-128.png`). `python3 icons/make_icon.py icons` makes every size from it: `icon-192.png`
and `icon-512.png` (in `manifest.json`, for Android and desktop installs; 512 is exactly 4x, pixel for pixel),
`icon-maskable-512.png` (full bleed; her face sits well inside Android's safe circle), `apple-touch-icon.png`
(180x180, no transparency, for iPhone and iPad "Add to Home Screen") and `favicon-32.png` / `favicon-64.png`, which
zoom in on her face so it still reads in a browser tab. The one-file build carries the favicons and the Apple icon
inline.

- **Move:** drag anywhere on the screen (a joystick appears under your thumb). Keyboard: WASD /
  arrows. A gamepad's left stick also works.
- **Attack:** automatic. Every weapon fires on its own timer.
- **Pause:** the ❚❚ button (or Esc / P). The game also pauses if you switch apps.
- **Goal:** survive 15 minutes.
- **Secret code:** the first time you beat a stage, a pop-up gives you a code, **Rae Rulez**. There's nowhere to enter
  it in this game; it's for another one. It's shown once (a player who had already won sees it once on the home
  screen), and afterwards it's listed in the Sticker Book's Stats (`secretCode` in `js/ui.js`, `codeShown` in the save).

### The menus
- **Home screen:** the chosen stage drifts by behind the logo, furniture and all, while a chase runs
  across the middle: a line of that stage's frogs after your bunny, and every fourth time round your
  bunny chasing them. Frogs you haven't met yet are dark shapes. Chips show how far you've got
  (outfits, Frog Book, stages, best time). Buttons: **Play**, **Sewing Box**, **Sticker Book**; your
  shiny buttons and the sound switch sit at the top.
- **Get ready** (after Play): a picture of your bunny on the chosen stage's floor with two of its
  frogs, the bunny and outfit picker, **Where to?** stage cards, Grumpy Mode, and **Start** pinned
  to the bottom of the screen.

## The loop
- Enemies pour in from just off-screen, more and tougher as time goes on. Your weapons fire on their own.
- Killed enemies drop **experience gems** (blue → green → red as they get bigger). Walk near
  them to pull them in. Fill the bar to **level up** and pick one of 3 upgrades (sometimes 4):
  a new weapon, a new passive item, or a level for one you already have.
- Up to **6 weapons** (max level 8) and **6 passive items** (max level 5).
- **Elites** (every minute from 2:00) and **bosses** (at 5:00, 10:00 and 14:00; which ones depends on
  the stage) drop a **treasure chest**, which levels up things you already
  have. A yellow arrow at the edge of the screen points to chests you can't see. Bosses stop,
  flash, and then charge at you, and each has a trick of their own (see the frogs below).
- **Events:** swarms fly straight across the screen; rings of carol singers spawn all around you
  and close in.
- Some frogs shoot back (water spit, peppermint sweets). A bomb pickup clears those too.
- **Floor pickups** (rare drops): heart (+30 health), magnet (pulls in every gem), bomb (kills
  everything on screen).
- Enemies that fall far behind get moved back to the edge of the screen, so the pressure stays on.

## Stages
Pick where to play under **Where to?** on the Get ready screen. Every stage runs at the same pace (frogs per
second and minimum on screen climb the same way, `PACE` in `js/data.js`), but each has its own frogs,
elite, swarms, surround event, bosses, floor and furniture (`STAGES` in `js/data.js`).

The furniture is giant: you're a toy, so chairs, tables and beds tower over you. You can walk under
them, between the legs: the legs themselves are solid, for you and for the frogs (frogs slide round
them towards you). Furniture is drawn over the top of everything, and fades to see-through while you're
underneath, so frogs can lurk under the bed until you go in after them.

Each stage also has solid things dotted about that you can't walk under or through (`bits` in
`STAGES`): toy blocks, piles of books and a houseplant in the House; boulders, tree stumps and a
watering can in the Garden; flour sacks, saucepans and a pedal bin in the Kitchen; shampoo bottles,
toilet rolls and a bucket of bath toys at Bath Time. The flowerpot, bird bath, cat bowl, laundry
basket and rubber duck are solid too. These stand among the frogs: whatever is lower on the screen
is drawn in front, and they fade while you're hidden behind them. Each picture's solid parts are
listed in `PROP_SOLID` in `js/data.js`, measured on the picture in pixels where they meet the floor: a
small circle per leg (the bottom of each visible leg) and an ellipse for each solid base. Movement is
done in steps of at most 5 units, so a hard knockback or a slow frame can't skip anyone over a thin
leg; walking into something at an angle slides you along it, and frogs slide round towards you. The start of a run
is always kept clear. Rugs, mats and flower beds lie on the floor. The map is endless; furniture and rugs are placed per 820-unit chunk from a hash of its position
(`js/world.js`), so the same spot always has the same things. Floors are drawn in code.

| Stage | Unlock | Frogs | Elite | Swarms / surround | Bosses (5:00, 10:00, 14:00) | Furniture |
|---|---|---|---|---|---|---|
| 🏠 **The House** | from the start | Tiggle Taggle, Frighead, Fraggle Friggle, Tilly, Fig, Sockle, Mermiggle, Princess | Cino | Frighead then Fig swarms; Chriggle carol singers | Rhubarb, Peppermint, Friggle Fraggle (calls Tiggle Taggles) | armchair, dining table and chair, bed, footstool, coffee table; braided and patterned rugs |
| 🌷 **The Garden** | survive 5:00 in the House | Tiggle Taggle, Buzzle, Toadstool, Shelly, Fig, Mermiggle | Gnorman | Buzzle then Fig swarms; Toadstool fairy rings | Rhubarb, Prickles, Queen Lilypad (calls Buzzles) | bench, parasol table, deckchair, wheelbarrow, flowerpot, bird bath; flower beds, stepping stones |
| 🍳 **The Kitchen** | survive 5:00 in the Garden | Crumbs, Sprinkles, Teabag, Jammy, Princess | Big Muffin | Sprinkles swarms; rings of Crumbs | Peppermint, Mrs Teapot (fans of hot tea), Chef Frogbert (calls Crumbs) | kitchen table and chair, bar stool, high chair, cat bowl; rag rugs, spilled flour |
| 🛁 **Bath Time** | survive 5:00 in the Kitchen | Duckle, Bubbles, Sponge, Mermiggle, Tilly | Sudsy | Duckle races; Bubbles rings | Captain Quack, Admiral Splash (fans of soap bubbles), Friggle Fraggle (calls Duckles) | clawfoot bath, bath stool, towel rail, laundry basket, rubber duck; bath mats, puddles |
| 🪦 **The Graveyard** | survive 10:00 at Bath Time | Skelefrog, Boogle, Mumble, Fraggle Friggle, Frighead | Digby | Frighead then Boogle swarms; Skelefrogs rising all round you | Jack O'Hopper, Count Frogula (fans of bats), Zombiggle (raises Skelefrogs, and gets back up once) | stone crypt, stone bench, dead tree, lamp post, coffin; gravestones, celtic crosses, jack-o'-lanterns; dug graves, leaf piles, ground mist |
| 🎄 **Christmas Eve** | survive 5:00 with any bunny | Snowfrog, Elfrog, Chriggle Chraggle, Gingerfrog, Prancer, Pressie | Nutcroaker | Elfrog then Prancer swarms ("Elves on the loose!", "Reindeer stampede!"); Chriggle Chraggle's carol singers all round you | Abominable Snowfrog, Bauble Belle (fans of baubles), Father Frogmas (calls Elfrogs) | giant Christmas tree, snowman, sleigh, gingerbread house, snowy bench, festive lamp post; presents, candy canes, snowball piles; snow angels, sledge tracks, holly, frozen puddles |
| 🐇 **Rabbitpocalypse** (secret) | survive all 15:00 at Christmas Eve | Hopscotch, Dust Bunny, Chomper, Jackalope, Hocus, Egg Bunny, Sir Hareington | Bruiser | Dust Bunny then Jackalope swarms ("Dust bunnies!", "Jackalope stampede!"); Hopscotches popping out of burrows all round you | four, at 4:00, 8:00, 11:30 and 14:00 (`bossTimes`): General Thumper (marches), The Great Rabbini (fans of playing cards), Queen Cottontail (calls Hopscotches), and **Rae Rabbit** herself, huge and furious | rabbit hutch, giant carrot, scarecrow, hay bale, garden sign, giant cabbage; turnips, lettuces, burrows; carrot rows, bunny tracks, seedling beds |

**The Graveyard is hard** (`hard` in its `STAGES` entry): every frog has 35% more health and hits
25% harder, and 15% more of them turn up. It's night there (`night: true`): the edges of the screen are dark,
with a pool of light round the bunny and warm glows round the lamp posts and pumpkins. Gems, hearts, buttons and
everything else on the floor glow in the dark and sit on top of it, so they're never lost (`Pickups.drawGlow`), and a
hit tints a frog white instead of turning it solid white, which strobed against the dark. Skelefrogs and
Zombiggle (`revive` on the frog) fall into a heap the first time they're beaten and pull themselves back
together a couple of seconds later with part of their health, unless you smash the heap first. Boogles (`ghost`)
fade out now and then (gradually, with a wisp of mist, wavering while they're gone), and while they're faded your
toys pass straight through them.

**Christmas Eve is the hardest stage of all**: frogs have 80% more health, hit 50% harder and 30% more of them
turn up, on top of its own frogs being tougher. In the autopilot balance test (`hurtsim`, invincible, circling,
random level-up picks) it dealt 13% to 45% more damage than the Graveyard at every 3-minute mark (14,100 against
12,500 over 15 minutes). It unlocks early (survive 5 minutes with any bunny) so it can be played at Christmas, but
it's meant as a challenge. It's snowing (`snow: true`: flakes in three layers drift past the screen, drawn by
`drawSnow` in `js/game.js`) on a snow floor with blue drifts, footprints and glitter. Chriggle Chraggle is back,
singing carols from every side. **Snowfrogs** keep their distance and lob snowballs; **Pressies** burst open when
beaten and three Elfrogs pop out ("Surprise!": `splitN` and `splitText` on the frog); **Gingerfrogs** crumble into
Crumbs; **Prancers** skid along in sudden dashes; **Bauble Belle** throws fans of seven spinning baubles.

**Rabbitpocalypse** is the secret stage: the tables have turned, and the bunnies are the baddies. It stays hidden
(`secret: true`: no stage card, no Frog Book pages, no stats) until you survive all 15 minutes at Christmas Eve,
and then appears as a wide seventh card across the bottom of the stage list. It's hard (`hard`: rabbits have 30%
more health, hit 30% harder and 10% more turn up); in the autopilot test it dealt about 10% more damage than
Christmas Eve. The floor (`veg`) is a vegetable patch of dug-over soil rows with grassy paths. It has four bosses
instead of three, and the last one, at 14:00, is **Rae Rabbit** in a huge boss form (`raeboss`, `boss: 'yell'`):
every 6 to 8 seconds she stops, takes a deep breath (a red warning ring shows how far it'll reach), and yells
"RAE!" so loud it hurts anyone inside the ring (`roar` on the boss). Egg Bunnies crack open into three Dust Bunnies
("Egg-splosion!"); Hocus keeps his distance and flicks spinning playing cards; Sir Hareington's tin armour takes
20% off every hit; Jackalopes bound about in sudden leaps.

**Gecko** (`gecko` in `ENEMIES`, `GECKO` in `js/data.js`) is a shy tie-dye frog who never fights. In about one run in
four, at some point between 1:00 and 12:00, in any stage, he turns up just off the screen ("Psst... someone shy is
nearby 👀") and a little 👀 arrow at the edge of the screen points his way. He stands about looking around. Get
close (or hit him) and he runs for it, faster than you, in bursts, stopping to catch his breath (little sweat
drops) between them. Get far enough away from him and he's gone; nobody finds him within 50 seconds and he
slips off. Catch him and he bursts into 60 shiny buttons. He can't be charmed or spooked.

New frog tricks: **Shelly**, **Jammy** and **Sponge** shrug off part of every hit (30%, 30%, 25%);
**Duckle** zooms along in bursts; **Bubbles** pops into two Little Bubbles when beaten.
The Sticker Book's debug unlock opens every stage too. Lifetime stats track your best time in each stage.

## Randomiser
A second way to play (**🎲 Randomiser**, the dice button beside Play). Everything is picked at random, but only
from things you've already unlocked (`js/random.js`):

- **A random outfit** (so a random bunny, or Friggle Fraggle), keeping that outfit's perk, with a **random starting toy**.
- **A random stage** to play on: its floor, furniture, music, night or snow.
- **Mixed-up baddies.** Each kind of baddie in the stage's waves has a 55% chance of being swapped for one from
  another unlocked stage that first turns up at about the same time (within one wave of it, `RANDOM.near`), so
  nothing arrives too early: a 10-minute baddie never shows up at 5 minutes. The elite, the two swarms and the
  surround each come from any unlocked stage (with that stage's banner), and each boss is picked from the bosses
  that come at the same point in a run on another stage (early, middle or last; no repeats). It's as tough as the
  stages the baddies came from, on average.
- **A random toy box** of 8 toys (`RANDOM.toys`): the level-up cards only offer toys from it. Once Friggle's
  found, it always has at least two bunny toys and two frog toys; Rosie's and George's own toys can turn up once
  they're found.

Tapping it starts the run straight away: there's no peeking at what came up and no rerolling. Randomiser runs are saved
under their own stage (`random`), so they count towards things like runs, kills, bosses beaten and "survive with
any bunny", but never towards a particular stage's goals. **Surviving all 15 minutes earns a 🎲 Random Token**
(`Save.d.tokens`, shown on the home screen, the results screen and in the stats; "Play again" after a Randomiser run rolls a brand new one). They don't do anything yet.

Players who'd played before this update get a one-time "✨ New: Randomiser!" pop-up when they open the game
(`UI.news`, `news` in the save).

## Music

All the music is made in code by a little chiptune band (`js/music.js`, WebAudio, no music files): NES-style pulse
waves for the tune, a thin pulse for the arpeggio, a triangle bass, a soft sawtooth pad, and drums made from noise
and pitch drops. A song is a few bars of chords (`prog`), a bassline, an arpeggio pattern and a tune written as scale
degrees in 8th notes, plus a drum groove (`SONGS` and `GROOVES`). Each has its own key, scale, tempo and feel:

| Song | Where | Feel |
|---|---|---|
| Rae Rabbit | home screen (and quietly on the results screen) | C major, bouncy, the main theme |
| Tiptoe House | The House | F major, swung and sneaky |
| Sunny Side Up | The Garden | G major, four-on-the-floor dance |
| Kitchen Funk | The Kitchen | D dorian, slow, swung funk |
| Bubble Trouble | Bath Time | B♭ lydian, bubbly and dreamy |
| Graveyard Shuffle | The Graveyard | A harmonic minor, spooky, with an organ pad |
| Deck the Frogs | Christmas Eve | F major, *Deck the Halls* (traditional), with sleigh bells instead of hi-hats (`bells`) |
| Hare Raiser | Rabbitpocalypse | G mixolydian, a galloping hoedown with a fiddly tune |
| Big Frog | every boss | E phrygian, a galloping fast riff, moved into the stage's key |

**It builds as the run goes on** (`MUSIC_LEVELS`): for the first 40 seconds just the bass, a heartbeat kick and a
held chord; then hats, snare and the arpeggio; from 2:00 the tune; after the first boss, fills, open hats and a
harmony a third under the tune; from 10:00 a key change up a whole step and busier hats; and for the last two minutes
it's faster, the tune jumps up an octave and there's a crash every four bars. The tempo also creeps up a little across
the whole run. Every third eight bars the tune drops out and the arpeggio takes over, so it doesn't wear thin.
When a boss turns up the Big Frog theme takes over (faster for each boss) until it's beaten. Swarms and surrounds get
a drum fill. Changes always wait for the next bar line, so they land on the beat. Pausing muffles it, level-ups and
chests soften it, losing fades it out, and it stops when the app is in the background.

The 🎵 button on the home screen (and *Music* in the pause menu) turns the music off and on, separately from the
sound effects; 🔊 mutes everything. Browsers only allow sound after a tap, so the music starts with the first one.

## Progress between runs
Everything below is saved in the browser (localStorage), so it carries over from run to run on the same device.

- **Shiny buttons** are the currency. Frogs sometimes drop one, elites drop 5, bosses drop 30, and every
  chest has a few. You also get 2 per minute survived and 25 for surviving all 15 minutes.
- **Sewing Box** (from the title screen): spend buttons on permanent upgrades. Each rank costs more
  than the last. "Refund everything" gives all the buttons back so you can try a different build.

  | Upgrade | Per rank | Ranks | First rank costs |
  |---|---|---|---|
  | Extra Stuffing | +10 max health | 5 | 40 |
  | Grumpy Face | +5% damage | 5 | 60 |
  | Patches | 1 less damage per hit | 3 | 120 |
  | Cup of Cocoa | +0.1 health per second | 5 | 50 |
  | Sugar Rush | weapons fire 2.5% more often | 4 | 90 |
  | Long Ears | +5% weapon area | 4 | 60 |
  | Bunny Hop | +4% move speed | 4 | 50 |
  | Bedtime Story | weapon effects last 8% longer | 3 | 70 |
  | Fridge Magnet | +15% pickup range | 4 | 40 |
  | Gold Star | +4% experience | 5 | 70 |
  | Piggy Bank | +10% shiny buttons | 5 | 50 |
  | Lucky Clover | more 4-card level-ups and 3-prize chests | 3 | 80 |
  | Shake the Box | +1 re-roll of the level-up cards per run | 3 | 100 |
  | Second Wind | once per run, pop back up at half health | 1 | 600 |
  | Double Trouble | +1 projectile for every weapon | 1 | 900 |

- **Outfits are earned.** Rae starts with Support Bear, Party and Just Rae. Willow appears once any outfit of
  hers is unlocked (Dr Willow: survive 5 minutes), and Flopsy the same way (Flopsy Flora: survive
  10 minutes). Locked outfits show as silhouettes with the goal underneath. Willow's Sticking Plasters and
  Flopsy's Ball of Wool only turn up in level-up cards once Dr Willow / Flopsy Flora are unlocked.
- **New bunny reveal.** Whenever a run unlocks a whole new bunny (Willow, Flopsy, Rosie or George — whichever of
  their outfits comes first), the results screen shows a big "✨ New bunny! ✨" card with their sprite, name and
  what makes them special, plays a fanfare, and picks them ready for the next run. New outfits for a bunny you
  already have just get the smaller "New outfit unlocked!" row.
- **Secret bunnies.** Rosie and George are rare, big rewards (`secret: true` in `CHARACTERS`). Until they're
  found, their tabs read "🔒 ???", the Get Ready screen calls them "a secret bunny", and their other outfits'
  goals just say "Find this secret bunny first" so nothing gives their names away. Rosie appears when you fill
  in every Frog Book page from the House, Garden, Kitchen and Bath Time; George when you've survived all 15 minutes in each of those four stages (the Graveyard, Christmas Eve and Gecko aren't needed for either).
- **Christmas outfits.** Every bunny has a Christmas outfit, and they're all earned at Christmas Eve (lifetime
  stats `killsStage` and `bestStageAs`, keyed `stage:bunny`): Santa Rae for making 1,000 frogs vanish there (all
  runs together); Elf Willow and Reindeer Flopsy for surviving 5 minutes there as Willow / Flopsy; Festive Rosie and
  Christmas Jumper George for surviving 7:30 there as Rosie / George.
- **A world of frogs.** Surviving all 15 minutes at Christmas Eve unlocks Friggle Fraggle as a playable hero,
  his seven frog toys and the Rabbitpocalypse stage. The results screen shows a "✨ New frog! ✨" card, then a
  pop-up: "You've unlocked a whole new world of content... **A world of frogs!**" (`UI.frogWorld`, shown once,
  `frogWorldShown` in the save). Anyone who beat Christmas Eve before this update gets the pop-up the next time
  they open the game. Its "Ribbit!" button picks Friggle and Rabbitpocalypse for the next run. Until then his
  tab reads "🔒 ???" and the Get Ready screen calls him "a secret... frog?".
- **Each outfit's record** (`st.rec` in the save, `Save.record`): which stages it has survived all 15 minutes of,
  and which final bosses it has beaten (each stage's last boss: Friggle Fraggle, Queen Lilypad, Chef Frogbert,
  Zombiggle, Father Frogmas and Rae Rabbit; `FINAL_BOSSES`), kept separately for normal and 😤 Grumpy Mode. A Grumpy
  win counts for normal too. A Randomiser win doesn't count as beating its stage, but a final boss beaten there
  counts. It's shown under the chosen outfit on the Get Ready screen, and tapping an outfit in the Sticker Book
  pops it up: a tile per stage and a portrait per final boss (gold border when beaten, red and 😤 when beaten in
  Grumpy Mode; secret ones stay hidden). Four badges (`RECORD_BADGES`) appear in the corner of an outfit's tile, on
  the Get Ready screen and in the Sticker Book, for each full set done: 🏆 every stage, 👑 every final boss, and the
  same two (on red) in Grumpy Mode. Records start from this update; earlier wins weren't kept per outfit.
- **Sticker Book** (from the title screen): every outfit and how to earn it, the toy-evolution recipes,
  the Frog Book, and lifetime stats. At the bottom of the Outfits tab is a **debug unlock**: type the
  debug password (any capitals) and every bunny, outfit and stage opens at once; tap it again to turn it
  back off. Only a hash of the password is in the code (`DEBUG_PW` / `pwHash` in `js/ui.js`). There's also a
  button to wipe all progress.

  | Outfit | How to earn it |
  |---|---|
  | Boss Rae | beat Rhubarb (5:00 boss) |
  | Clown Rae | 2,500 frogs, all runs together |
  | PJ Rae | play 5 runs |
  | Fairy Rae | get Wishing Stars to max level |
  | Frog Rae | survive all 15 minutes |
  | Dr Willow | survive 5 minutes |
  | Just Willow | 3 runs as Willow |
  | Teacher Willow | level 30 as Willow |
  | Gardener Willow | 15 chests, all runs together |
  | Astronaut Willow | evolve any toy |
  | Chef Willow | 20 healing hearts, all runs together |
  | Detective Willow | beat Peppermint (10:00 boss) |
  | Super Willow | survive all 15 minutes as Willow |
  | Flopsy (dress) | survive 10 minutes |
  | Just Flopsy | 3 runs as Flopsy |
  | Strawberry Flopsy | 1,000 shiny buttons, all runs together |
  | Bumble Flopsy | knock 300 frogs flying with "THIS FLOPSY!" |
  | Puddle Flopsy | get Bubble Bath to max level |
  | Princess Flopsy | beat Friggle Fraggle (14:00 boss) |
  | Pirate Flopsy | evolve 3 different toys |
  | Snowy Flopsy | survive all 15 minutes as Flopsy |
  | Rosie (a secret bunny) | fill in every Frog Book page from the House, Garden, Kitchen and Bath Time |
  | Goth Rosie | charm 300 frogs with Smitten (all runs together) |
  | Sleepy Rosie | play 3 runs as Rosie |
  | Miss Rosie | reach level 30 as Rosie |
  | Cosplay Rosie | evolve Smitten |
  | Fancy Rosie | survive all 15 minutes as Rosie |
  | George (a secret bunny) | survive all 15 minutes in the House, Garden, Kitchen and Bath Time |
  | Comfy George | play 3 runs as George |
  | Sleepy George | spook 300 frogs with Spooked (all runs together) |
  | Work George | reach level 30 as George |
  | Fancy George | evolve Spooked |
  | Super George | survive all 15 minutes as George |

- **Toy evolutions.** Get a toy to max level while you carry its partner passive, then open a treasure
  chest after 5:00: the chest turns it into a super version (gold ★ slot in the HUD). Level-up cards show
  a toy's partner.

  | Toy + partner | Becomes | What changes |
  |---|---|---|
  | Button Blaster + Double Trouble | Button Storm | buttons burst out in a ring, nonstop |
  | Carrot Darts + Bunny Hop | Carrot Stampede | carrots fly forwards and backwards, through everything |
  | Pillow Fight + Bedtime Story | Duvet Day | giant duvet on both sides; frogs it hits fall asleep |
  | Pom-Pom Parade + Sugar Rush | Pom-Pom Carnival | the pom-poms never stop |
  | Cuddle Zone + Extra Stuffing | Group Hug | huge, and heals you a little per squish |
  | Paper Planes + Long Ears | Jumbo Jets | enormous planes that plough through crowds |
  | Wishing Stars + Gold Star | Shooting Stars | a whole shower of stars |
  | Bubble Bath + Cup of Cocoa | Hot Tub | stand in a tub to heal |
  | Sticking Plasters + Patches | Plaster Cast | frogs get stuck in plaster and can't move |
  | Ball of Wool + Fridge Magnet | Cat's Cradle | bounces much further and tangles frogs up |
  | Smitten + Grumpy Face | Head Over Heels | more hearts, longer charms, smitten frogs fight twice as hard |
  | Spooked + Bedtime Story | Fright Night | more moths, and a spooked frog spooks every frog it crashes into |

- **Frog Book** (the "Frogs" tab of the Sticker Book): a page for each of the 12 frogs, in the order
  they turn up. Each starts as a silhouette with a hint of when it appears. The first time you defeat
  one, a pop-up says it's new in the Frog Book (+10 shiny buttons) and its page fills in with its picture, a
  short bio, health, speed, bite and when it shows up. The results screen lists any new frogs from that
  run. Each frog also earns up to 3 stars for how many you've defeated across all runs: 10 / 100 / 1,000
  for regular frogs, 1 / 10 / 50 for Cino, and 1 / 3 / 10 for bosses. Bios and star counts are
  `BESTIARY` and `BESTIARY_STARS` in `js/data.js`.
- **Grumpy Mode** (appears on the Get ready screen after your first 15-minute win): frogs have 60% more
  health, are 10% faster and hit 30% harder, and you get 50% more buttons.
- **Re-roll** (Shake the Box) adds a button to the level-up screen. **Second Wind** knocks nearby frogs
  back when it saves you.

## Rae Rabbit
Rae is the hero. She walks in 8 directions with an 8-frame walk cycle, and stands still facing
the last way she moved. Every 35 to 60 seconds (and when a boss turns up) she yells her own
name: a big pixel-letter **RAE!** pops up over her head with a little squeaky shout
(`drawYell` in `js/game.js`). Before each run you pick her **outfit**. Each one comes with a starting weapon that suits it and
a small perk (`COSTUMES` in `js/data.js`):

| Outfit | Look | Starting weapon | Perk | Art |
|---|---|---|---|---|
| Support Bear Rae | her black tee with a red cross | Cuddle Zone | heals 0.4/s, +10% area | done |
| Party Rae | pink polka-dot party dress | Button Blaster | weapons fire 10% faster | done |
| Just Rae | no clothes, just fluff | Carrot Darts | 15% faster movement | done |
| Boss Rae | blue suit and red tie like Friggle Fraggle | Paper Planes | +15% experience | done |
| Clown Rae | white face paint, red nose, pom-pom buttons | Pom-Pom Parade | effects last 20% longer | done |
| Sleepy Rae | pale-blue pyjamas and a nightcap | Pillow Fight | +1 armor, +20 health | done |
| Fairy Rae | sparkly wings, a tutu and a star wand | Wishing Stars | +10% damage | done |
| Froggy Rae | a frog onesie, to blend in (it doesn't work) | Bubble Bath | +40% pickup range | done |
| Santa Rae | red Santa suit with white fur trim, black belt, Santa hat | Ball of Wool | +25% shiny buttons | done |

An outfit marked `soon: true` stays hidden until its sprite sheet exists. Each outfit is a PixelLab
"state" of Rae's character (`create-character-state` with a written description of the new
clothes), so it is the same bunny in all 8 directions, then given the same template walk
(`template_action: walking`) facing south, south-east, east, north-east and north; the other
three directions are mirrored. About $0.13 of PixelLab credit per outfit. All outfits are states of Rae's character
`12c1fcf3-dbe5-442b-a6db-2c05cb13f7f8`, so they download together from that group.

The Christmas outfits (seeds 301 to 305, one per bunny, each a state of that bunny's character with the same
template walk) are `art/rae_xmas.png`, `willow_xmas.png`, `flopsy_xmas.png`, `rosie_xmas.png` and `george_xmas.png`,
all from written descriptions. George's: *a chunky knitted green Christmas jumper with a big golden dog face (a
golden retriever) knitted on the front and a white snowflake band, light blue jeans and white trainers*.

### Her art
`art/rae.png` was made with PixelLab's API from a written description (not the photo):
*a small, soft, well-loved plush toy bunny standing upright; fuzzy light brown, sandy-beige fur;
very large, wide, rounded floppy ears with pale dusty-pink insides; tiny black beady eyes set wide
apart; a small soft peach-pink nose and no mouth; round head, chubby body, short stubby arms and
legs; a short-sleeved black t-shirt with a small bright red cross on the chest.*
Created with `create-character-v3` (64x64, low top-down view, 8 directions, seed 4242), then
animated with the `walking` template action (v3, 8 frames per direction). The sheet is a grid of
84x84 cells: one row per direction (south, south-east, east, north-east, north, north-west, west,
south-west), column 0 standing, columns 1-8 the walk cycle. Size, frame rate and placement are in
`RAE` in `js/data.js`. The red cross on her tee was afterwards redrawn pixel by pixel in every frame: bigger (6x6 pixels, arms 2 pixels thick) and in the middle of her shirt in the front views, a narrow cross at the front of her chest side on, none on her back. The PixelLab character id is `12c1fcf3-dbe5-442b-a6db-2c05cb13f7f8`, so
more animations (idle, hurt, attack) can be added to the same character later.

## Willow
Willow is the second bunny: a pale grey fleece rabbit, a bit smaller and slimmer than Rae, and a
doctor (she'll tell you). Pick her with the **Rae | Willow** tabs on the Get ready screen. She plays
differently (`CHARACTERS` in `js/data.js`):

- **Smaller and quicker.** 80 health instead of 100, 12% faster, and a smaller hitbox, so she
  slips through gaps Rae can't.
- **Yells more, and it helps.** Every 25 to 40 seconds she shouts one of *I'M A DOCTOR!*,
  *PAGING DR WILLOW!*, *DOCTOR'S ORDERS!* or *SAY AHH!* in mint pixel letters, and each yell
  heals her 12% of her max health.
- **Check-ups.** When she drops below 35% health she yells straight away (at most once every
  20 seconds), so a yell often lands just when she needs it.
- Her voice is a higher squeak than Rae's.

| Outfit | Look | Starting weapon | Perk |
|---|---|---|---|
| Dr Willow | a crisp white lab coat (her default) | Sticking Plasters | heals 0.2/s |
| Just Willow | no clothes, just grey fleece | Cuddle Zone | +15% area |
| Miss Willow | mustard cardigan, tartan skirt, round glasses, an apple | Paper Planes | +20% experience |
| Gardener Willow | denim dungarees, a straw sun hat with a daisy, green wellies | Carrot Darts | +30% pickup range |
| Astronaut Willow | puffy white space suit and a bubble helmet | Wishing Stars | weapons fire 8% faster |
| Chef Willow | tall chef's hat, white jacket, a wooden spoon | Pom-Pom Parade | +25 health |
| Detective Willow | deerstalker, tweed cape, magnifying glass | Button Blaster | +10% damage |
| Super Willow | purple suit with a gold star, red cape, mask | Pillow Fight | +1 armor |
| Elf Willow | green elf tunic, stripy tights, pointy hat with a bell | Pom-Pom Parade | 10% faster, +10% experience |

### Her art
Made with PixelLab from a written description, not the photo: *a small, slender plush toy bunny,
a little thinner and daintier than a chubby bunny; soft shaggy curly fleece in pale grey with a
faint cool sage-blue tint; very long wide floppy ears with pale cream-pink insides; tiny black
stitched oval eyes, a small black stitched triangle nose and no mouth; slim body, short legs with
cream-pink pads on her soles; a crisp white doctor's lab coat, open at the front, a bit long on her.*
Created with `create-character-v3` (64x64, seed 5150); the other outfits are states of that
character, the same way as Rae's. Same sheet layout as Rae (`art/willow*.png`). She is drawn at
`scale: 0.7` (Rae is 0.8). PixelLab character id `4384f688-eb15-4269-830f-1895d9852202`.

## Flopsy Flora
The smallest bunny: sandy-beige and a bit worn, with a cream muzzle, a pink stitched nose and
mouth, and blue floral cotton inside her long floppy ears and on her feet. She plays like a
nervous little thing that bites back (`CHARACTERS.flopsy` in `js/data.js`):

- **Tiny.** 70 health and the smallest hitbox; drawn at `scale: 0.6`.
- **Long ears.** +30% pickup range.
- **THIS FLOPSY!** Every 20 to 32 seconds she yells, in pink pixel letters, and the yell is a
  shockwave that knocks every frog within 130px flying (with a little damage that grows as she
  levels up).
- **Panic yell.** When 9 or more frogs crowd within 70px of her she yells right away (at most
  every 14 seconds), so getting swarmed blows the swarm away.
- **Floppy.** When hit she flops over, so she gets 0.9s of invulnerability instead of 0.45s.

| Outfit | Look | Starting weapon | Perk |
|---|---|---|---|
| Flopsy Flora | her handmade crochet dress: pink top, frilly blue skirt, pink knickers (default) | Ball of Wool | effects last 15% longer |
| Just Flopsy | no clothes, just fluff and flowery feet | Carrot Darts | 12% faster movement |
| Strawberry Flopsy | a round red strawberry dress and a leafy bonnet | Button Blaster | +20 health |
| Bumble Flopsy | a fuzzy striped bee suit, little wings, bobbly antennae | Pom-Pom Parade | weapons fire 10% faster |
| Puddle Flopsy | a yellow raincoat and sou'wester, red wellies | Bubble Bath | +15% area |
| Princess Flopsy | a puffy pink ball gown and a tiny golden tiara | Wishing Stars | +10% damage |
| Pirate Flopsy | a stripy top, red bandana and eyepatch | Paper Planes | +15% experience |
| Snowy Flopsy | a chunky jumper, bobble hat, long scarf and mittens | Cuddle Zone | +1 armor |
| Reindeer Flopsy | a reindeer onesie: felt antlers, red pompom nose, jingle bell collar | Pillow Fight | 12% faster, +10 health |

Her art is made the same way as Willow's: a written description to `create-character-v3`
(seed 7070), outfits as states of that character, the template walk. Sheets are `art/flopsy*.png`.
PixelLab character id `fbdd02dd-4bd7-4db8-83f5-83f20a7aa8dc`.

## Rosie
The fourth bunny, and the girl the game is for: a cream plush bunny with her red bob, pink
glasses and her favourite band tee. She's a secret bunny, found by filling in every
Frog Book page from the first four stages (`CHARACTERS.rosie` in `js/data.js`), and yells *ROSIE!* in cherry-pink pixel letters every 35 to 60 seconds.

**Smitten** is her own weapon, and only she ever gets it (`only: 'rosie'` keeps it out of
everyone else's level-ups). She throws love hearts at the nearest frogs that aren't smitten yet. A
frog a heart hits is *smitten* for a few seconds (3.5s, longer as it levels up; elites 40% as long;
bosses and swarms just take the damage). A smitten frog gets a pink ring round its feet and a heart
over its head that blinks as the charm runs out. It ignores Rosie and goes for the nearest other
frog. When they bump, both get hurt, the smitten one much less. Her other toys leave smitten frogs
alone. Its evolution is **Head Over Heels** (with Grumpy Face).

Every Rosie outfit starts with Smitten and changes how the hearts work (`love` on each outfit in
`COSTUMES`; the code is `charmFrog` / `uncharmFrog` in `js/weapons.js` and `Enemies.charmed`):

| Outfit | Look | Hearts | Perk |
|---|---|---|---|
| Rosie | faded band tee, red bob, pink glasses (default) | red | smitten frogs fight other frogs; +10% experience |
| Goth Rosie | black lace dress, velvet choker, stripy tights, platform boots | black | **Heartbreaker:** charms are 30% shorter, but when one wears off the frog's heart breaks with a bang that hurts every frog nearby (itself included) |
| Sleepy Rosie | an enormous fluffy pink oodie | pale pink | **Sweet dreams:** hearts burst into a sleepy puff that hurts every frog in it and sends them to sleep for twice as long. Sleeping frogs can't hurt her and take 50% more damage, but don't fight |
| Miss Rosie | lilac cardigan, pleated skirt, school lanyard | red | **School trip:** smitten frogs line up behind her and follow her everywhere, barging any frog in the way |
| Cosplay Rosie | Maya Fey's spirit medium robes, magatama and hair bun | red | **Channelling:** when a smitten frog is defeated its spirit floats out (a ghostly heart) and charms the next frog |
| Fancy Rosie | glitzy rose-gold sequinned party dress, sparkly necklace | glittery jewel | **Dazzling:** every heart bounces on to two more frogs, but charms are 25% shorter |
| Festive Rosie | red velvet dress with white fur trim, holly hair clip, mistletoe | red | **Secret Santa:** when a charm wears off, the frog leaves her a present (🎁): a gem worth its experience, and a 1-in-4 chance of a shiny button |

In autopilot tests over 5 minutes with only her starting weapon, every outfit beats Support Bear Rae's
Cuddle Zone. Sleepy Rosie is the gentlest (she controls the crowd rather than killing it), and
Goth, Cosplay and Fancy hit hardest.

### Her art
Made with PixelLab from a written description, not the photo: *Rosie, a small cute plush toy
bunny standing upright, chubby little body, soft creamy-white fluffy plush fur, long wide floppy
ears with pale pink insides hanging down either side of her hair, small shiny black eyes. She has
a short, choppy, shoulder-length bob of dark cherry-red hair with a straight fringe across her
forehead, big round glasses with clear pale-pink frames, rosy cheeks and a big happy open-mouthed
smile. She wears an oversized, faded charcoal-grey band t-shirt with a pale pinkish-white grungy
skeleton print on the front and rolled-up short sleeves. Short stubby arms and legs with cream foot
pads.* Created with `create-character-v3` (64x64, low top-down view, seed 8080), then animated
with the `walking` template (seed 4242); same sheet layout as Rae (`art/rosie.png`), drawn at
`scale: 0.78`. PixelLab character id `a067caae-fa0b-45e9-94c1-d9a290cb39e8`.

Her outfits are states of that character (`create-character-state`, seeds 101 to 105, each with the
template walk at seed 4242): `art/rosie_goth.png`, `rosie_sleepy.png`, `rosie_teacher.png`,
`rosie_cosplay.png` and `rosie_fancy.png`. Each edit described only the clothes (for example,
Cosplay: *a knee-length lavender-purple wrap-front robe with wide sleeves under a darker violet
sleeveless over-robe, a wide coral-pink sash, a big green comma-shaped magatama bead on a cord, her
red hair also gathered into a small round bun on top of her head, and simple sandals*) and repeated
that she's the same bunny, with the same fur, ears, bob and glasses.

## George
The fifth bunny: a pale green plush bunny with floppy ears, shaggy light-brown hair, black-rimmed
glasses and his moth jumper (`CHARACTERS.george` in `js/data.js`). He's a secret bunny, found by surviving all
15 minutes in each of the first four stages, and yells *GEORGE!* in green pixel letters every 35 to 60 seconds, in a lower voice than the others.

**Spooked** is his own weapon, the counterpart to Rosie's Smitten, and only he ever gets it. Where
her hearts make frogs fall in love, his death's-head moths (from his jumper) scare them silly. Moths
flutter out at a slant and home in on the nearest frogs that aren't scared yet. A frog a moth lands
on is *spooked* for 3 seconds (longer as it levels up; elites 40% as long; bosses and swarms just take
the hit). It gets a flapping moth on its head and a panicky "!", runs away from George in a zigzag
and can't hurt him. Every frog it crashes into gets hurt and knocked flying, and the spooked frog
takes a knock too. Unlike Rosie's smitten frogs, his other toys still hit a spooked frog. The code is
`spookFrog` in `js/weapons.js` and `Enemies.spooked`. Its evolution, **Fright Night** (with Bedtime
Story), adds more moths, and the fear is catching: a frog spooked by a moth spooks every frog it
crashes into, for half as long.

In 5-minute autopilot tests with only his starting weapon he does clearly better than Rae's Cuddle
Zone and a little worse than Rosie's Smitten.

Every George outfit starts with Spooked and changes how the moths work (`fear` on each outfit in
`COSTUMES`, read by `fearMode()` in `js/weapons.js`):

| Outfit | Look | Moths | Perk |
|---|---|---|---|
| George | moth jumper, light blue jeans, white trainers (default) | spooked frogs crash into other frogs | +10% damage |
| Comfy George | loose light green tee, baggy green shorts | **Comfort zone:** every frog he spooks gives him 2 health back | +20 health |
| Sleepy George | green boxers, no glasses | **Bleary-eyed:** his moths flutter off any old way with no aiming, but there are twice as many | |
| Work George | navy suit and red tie like Friggle Fraggle's | **You're fired:** a spooked frog that runs off the screen is gone for good ("FIRED!"), leaving its gem just inside the edge (not elites) | |
| Fancy George | big fluffy white jumper, brown chinos | **Moths love wool:** they circle him for a moment first, spooking any frog that comes close, then fly off | |
| Super George | blue suit, red cape, red boots, a G on his chest | **Super strength:** spooked frogs are flung away like cannonballs (scared 20% less long), bowling over everything in their path and hitting harder while they fly | |
| Christmas Jumper George | chunky green Christmas jumper with a big golden dog face, light blue jeans, white trainers | **Good boy:** the dog on his jumper barks ("WOOF!") at every frog he spooks, scaring up to 3 more frogs close by (barked-at frogs don't bark on) | |

In 5-minute tests Comfy kills the least but heals the most, and Work and Superhero hit hardest.

### His art
Made with PixelLab from a written description, not the photo: *George, a small cute plush toy bunny standing upright, chubby little body, soft fluffy plush fur in a pale pastel mint green, tall upright ears with pale pink insides, small shiny black eyes. He has short, slightly messy light-brown hair with dark-blonde tones that covers the top of his head and is brushed upward and swept back off his forehead, lying close to his head between his ears and short at the sides, like a short textured crop. He wears rectangular glasses with thick black top rims and thin lower rims, and has a big friendly smile. He wears a cosy knitted crew-neck jumper in dusky reddish-brown, patterned all over with big bright orange and dark brown moths with spread wings, a pale cream t-shirt collar peeking out at the neck, light-wash blue jeans and white trainers. Short stubby arms and legs.* Created with
`create-character-v3` (64x64, low top-down view, seed 9393, picked from three), then animated with
the `walking` template (seed 4242); same sheet layout as Rae (`art/george.png`), drawn at
`scale: 0.84`. PixelLab character id `995b6165-ccfd-4399-aeb8-615cda9bb7f0`.

His outfits are states of that character (`create-character-state`, seeds 201 to 205, template walk at
seed 4242): `art/george_comfy.png`, `george_sleepy.png`, `george_work.png`, `george_fancy.png` and
`george_hero.png`. Each edit describes only the new clothes and repeats that he's the same bunny (fur,
ears, hair and glasses; Sleepy's says no glasses). Super George's costume is a Superman-style blue
suit, red cape and boots, with his own G badge on the chest.

## Friggle Fraggle
The boss frog himself, playable once you've beaten Christmas Eve (`friggle` in `CHARACTERS`, `secret` and `frog`).
He's bunny-sized (`scale: 0.84`) and his yells ("RIBBIT!", "I'M THE BOSS!", "MEETING ADJOURNED!", "CROAK!") stun
every baddie close by for 1.5 seconds (`yellStun`; not bosses). **He has his own toy box**: when you level up as
Friggle, only the frog toys turn up (`frog: true` on the weapon), and the bunnies never get them. The passives are
shared, but two get frog names for him (`frog` on the passive, `passiveDef`): Long Ears is **Big Mouth** 👄 and
Bunny Hop is **Leap Frog** 🐸.

| Outfit | Look | Starts with | Perk | How to unlock |
|---|---|---|---|---|
| Suit (default) | his navy business suit and red tie | Tongue Lash | +10% damage | survive all 15 minutes at Christmas Eve |
| Naked | no suit, no tie, just frog | Tadpoles | +12% speed | play 3 runs as Friggle |
| Bowtie | a big pink fluffy bow tie and nothing else | Big Croak | +15% area | reach level 30 as Friggle |
| Gown | a teal dressing gown, belt tied in a bow | Rain Cloud | slowly heals, +10 health | survive 10 minutes in Rabbitpocalypse |
| Formal | a black suit and black bow tie | Briefcase | +15% experience | survive all 15 minutes in Rabbitpocalypse |

### His frog toys
The theme is **soggy**: Rain Cloud and Lily Pads soak the baddies (drips, and 15% slower), and the other toys
punish soggy ones. All drawn in code (`FROGTOY` in `js/sprites.js`).

| Toy | What it does | Evolution (with) |
|---|---|---|
| **Tongue Lash** 👅 | licks everything in a line; soggy baddies take 50% more; licking one covered in flies heals him | **Chameleon Tongue** (Fridge Magnet): three longer tongues that slurp up gems |
| **Big Croak** 📢 | a ring that knocks everything back; soggy baddies are stunned | **Bullfrog Bellow** (Grumpy Face): bigger, with an echo, and stuns everything |
| **Rain Cloud** 🌧️ | a cloud drizzles on the crowd, making them soggy | **Thunderstorm** (Bedtime Story): storm clouds follow him and lightning strikes soggy baddies |
| **Fly Swarm** 🪰 | flies pester a baddie, nibbling and slowing it; when it falls they move on | **Plague of Flies** (Sugar Rush): the flies split up to two more and nibble twice as fast |
| **Tadpoles** 🐸 | homing tadpoles; they swim straight through soggy baddies | **Frogspawn** (Extra Stuffing): every tadpole that hits hatches two more |
| **Lily Pads** 🪷 | pads left behind him nip, bounce and soak baddies | **Water Garden** (Cup of Cocoa): lotus flowers, and standing on one heals him |
| **Briefcase** 💼 | spins out and back, hitting both ways; soggy baddies skid twice as far | **Hostile Takeover** (Patches): two briefcases, spilling stinging paperwork |

The Sticker Book's toys tab keeps the frog evolutions secret until Friggle is found. In a 10-second test at 3:20
(all toys maxed) most frog toys do about as much damage as the bunnies' best; Flies and Tadpoles are lighter
hitters with extra tricks.

### His art
Made with PixelLab from a written description (the enemy Friggle Fraggle's look in playable proportions):
`create-character-v3`, 64x64, seed 6161 (picked from three), character id `efd2faea-651a-4352-b0d3-6f8d92ecd019`,
`walking` template at seed 4242: `art/friggle_suit.png` (the enemy boss keeps `art/friggle.png`). The other outfits
are states of that character (seeds 401 to 404): `friggle_bare.png`, `friggle_bowtie.png`, `friggle_gown.png`,
`friggle_formal.png`.

## The frogs
The first twelve, Zombiggle and Gecko were inspired by a real collection of plush frogs (Gecko's colours were described in words from a photo; the photo was never sent anywhere); the rest were made up for the new stages. All drawn with PixelLab from written descriptions,
sharing one base: *a chunky plush toy frog standing upright, soft fuzzy fur, small shiny black
bead eyes on two round bumps on top of its head, two tiny stitched nostrils, a wide stitched
smile, short stubby arms, short legs with big flat rounded feet*. Each has one move animation
(south-east view, played forwards then backwards, mirrored when moving left).

| Frog | Look | In the game |
|---|---|---|
| **Tiggle Taggle** | small, bright lime green, little dark grey tie | the basic fodder; hops in from the start |
| **Frighead** | just a floating lime-green frog head | fast and fragile, weaves through the air; comes in swarms that sweep across the screen |
| **Fraggle Friggle** | charcoal grey with glowing red eyes, skeleton onesie with a little red heart | sturdier, from 2:00; creeps with its arms up and a toothy chomp |
| **Tilly Tealbottom** | big sky-blue frog in a fluffy dressing gown | slow and tanky, from 3:00; sleepwalks with her arms out and stops now and then for a drowsy moment |
| **Fig** | rainbow-striped fur | fast, from 4:00; leaves a rainbow streak; takes over the swarms from 8:45 |
| **Mermiggle Mermaggle** | sparkly lime green, sequinned mermaid tail | the first frog that shoots, from 5:00; hangs back and spits water, then closes in after four spits |
| **Princess** | bubblegum pink, gingham pyjamas | a sturdier regular, from 7:00; skips towards you |
| **Chriggle Chraggle** | dark teal with confetti polka dots, Christmas jumper | the "Surrounded!" event: rings of carol singers that close in from every side |
| **Cino** | latte-art swirls of caramel, coffee and cream | the elite, every minute from 2:00; tough, struts about, drops a treasure chest |
| **Rhubarb** | pink spotted frog in a royal guard's red tunic | boss at 5:00; marches in stiff straight lines, then stamps and charges |
| **Peppermint** | gingerbread with icing and a teal scarf | boss at 10:00; throws fans of spinning peppermint sweets |
| **Friggle Fraggle** | sage green, navy business suit and red tie; the main frog | final boss at 14:00 in the House (calls in Tiggle Taggles as his office staff) and at Bath Time (calls in Duckles), and charges |
| **Sockle** | lime green, inside a red-and-white stripy sock up to its tummy | House from 4:00; sack-race hops |
| **Buzzle** | bumblebee stripes, little see-through wings and pom-pom antennae | Garden; fast and fragile, flies, comes in swarms |
| **Toadstool** | moss green with a red spotted mushroom cap | Garden from 2:00; the fairy rings that close in around you |
| **Shelly** | olive green, carrying a snail shell like a backpack | Garden from 3:00; slow, shrugs off 30% of every hit |
| **Gnorman** | a garden gnome: pointy red hat, white beard, blue tunic | Garden elite; drops a treasure chest |
| **Prickles** | in a hedgehog costume with a spiky hood and cape | Garden boss at 10:00; marches and charges |
| **Queen Lilypad** | emerald green with a gold crown and a cape of lily pads and water lilies | Garden final boss at 14:00; calls in Buzzles |
| **Crumbs** | a digestive biscuit with a bite out of its head | Kitchen from the start; quick fodder, and the rings that close in |
| **Sprinkles** | bubblegum pink, wearing a sprinkled ring doughnut like a swim ring | Kitchen; very fast, comes in swarms |
| **Teabag** | milky-tea brown with a teabag hat and tag | Kitchen from 2:00 |
| **Jammy** | strawberry red, standing in a jam jar with a gingham lid | Kitchen from 3:00; slow, shrugs off 30% of every hit |
| **Big Muffin** | a blueberry muffin in a pink paper case | Kitchen elite; drops a treasure chest |
| **Mrs Teapot** | a flowery china teapot hat and a frilly apron | Kitchen boss at 10:00; throws fans of hot tea |
| **Chef Frogbert** | chef's hat and jacket, curly moustache, rolling pin | Kitchen final boss at 14:00; calls in Crumbs |
| **Duckle** | pale aqua with a rubber-duck swim ring | Bath from the start; zooms across the wet floor in bursts, and races across in swarms |
| **Bubbles** | lilac, covered in soap bubbles | Bath from 0:30; pops into two Little Bubbles; the rings that close in |
| **Sponge** | a square yellow bath sponge with a green scrubby back | Bath from 3:00; slow, shrugs off 25% of every hit |
| **Sudsy** | sky blue under heaps of bath foam, pink shower cap, back scrubber | Bath elite; drops a treasure chest |
| **Captain Quack** | a giant rubber duck costume and a captain's hat | Bath boss at 5:00; marches and charges |
| **Admiral Splash** | sea blue in an admiral's coat with gold epaulettes | Bath boss at 10:00; fires fans of soap bubbles |
| **Skelefrog** | a bone-white frog skeleton | Graveyard from the start; falls into a heap when beaten and gets back up once; rises in rings all round you |
| **Boogle** | a little bedsheet ghost frog, pale blue | Graveyard from 1:00; floats, see-through, fades out now and then so your toys pass through; comes in swarms |
| **Mumble** | wrapped in bandages, olive fur peeking out | Graveyard from 4:00; slow, shrugs off 25% of every hit |
| **Digby** | a gravedigger: flat cap, waistcoat, spade and lantern | Graveyard elite; drops a treasure chest |
| **Jack O'Hopper** | orange, wearing a glowing jack-o'-lantern | Graveyard boss at 5:00; marches and charges |
| **Count Frogula** | a pale vampire frog: widow's peak, fangs, red-lined cape, bow tie | Graveyard boss at 10:00; throws fans of bats |
| **Zombiggle** | a stitched-up patchwork zombie frog in a torn purple suit | Graveyard final boss at 14:00; raises Skelefrogs, and won't stay down the first time |
| **Snowfrog** | a snowman frog: white, carrot nose, red scarf, twig arms | Christmas Eve from the start; keeps its distance and lobs snowballs |
| **Elfrog** | small, in a green elf outfit with a pointy jingle-bell hat | Christmas Eve from 0:30; tiny, fast and fragile; comes in swarms, out of Pressies and from Father Frogmas |
| **Gingerfrog** | a gingerbread frog with icing trim and gumdrop buttons | Christmas Eve from 2:00; crumbles into Crumbs when beaten |
| **Prancer** | a brown reindeer frog with antlers and a shiny red nose | Christmas Eve from 3:00; skids along in sudden dashes; stampedes across the screen |
| **Pressie** | a frog in a wrapped red present with a gold bow | Christmas Eve from 4:00; tough; bursts open into three Elfrogs ("Surprise!") |
| **Nutcroaker** | a nutcracker soldier frog: red tunic, tall black hat | Christmas Eve elite; shrugs off 20% of every hit; drops a treasure chest |
| **Abominable Snowfrog** | a huge shaggy icy-blue snow beast frog with icicles | Christmas Eve boss at 5:00; marches and charges |
| **Bauble Belle** | a fairy frog in a white and gold dress, crown, wings and wand | Christmas Eve boss at 10:00; throws fans of seven baubles |
| **Father Frogmas** | a frog Father Christmas: red suit, white beard, sack of toys | Christmas Eve final boss at 14:00; calls in his Elfrogs |
| **Gecko** | pastel tie-dye: mint, aqua and lavender, with purple feet and mouth | very rare, any stage; never fights, runs away, drops 60 shiny buttons |

**The rabbits** (Rabbitpocalypse) share a base too: *a cute plush toy rabbit standing upright... soft stitched plush
toy look, no fingers or claws*, from written descriptions (seeds 901 to 911, 924 for the Jackalope, 1402 for boss Rae).

| Rabbit | Look | In the game |
|---|---|---|
| **Hopscotch** | small and scruffy, grey-brown, one ear bent over, cheeky buck teeth | from the start; hops; pops out of burrows all round you |
| **Dust Bunny** | a fluffy ball of grey dust with floppy ears | from 0:30; tiny and fast; swarms, and out of Egg Bunnies |
| **Chomper** | chubby, hugging a giant carrot | from 1:00; slow and hard to knock over |
| **Jackalope** | lean sandy bunny with little deer antlers | from 2:00; bounds about in sudden leaps; stampedes |
| **Hocus** | a magician's apprentice in a cape and top hat | from 3:00; keeps his distance and flicks playing cards |
| **Egg Bunny** | peeking out of a giant painted Easter egg | from 4:00; cracks open into three Dust Bunnies |
| **Sir Hareington** | a knight in a tin helmet with a wooden sword | from 5:00; shrugs off 20% of every hit |
| **Bruiser** | the Queen's bouncer: black tee and sunglasses | elite; drops a treasure chest |
| **General Thumper** | an army general with medals and a moustache | boss at 4:00; marches and charges |
| **The Great Rabbini** | a stage magician in a purple tailcoat and top hat | boss at 8:00; throws fans of seven cards |
| **Queen Cottontail** | snowy white, crown and royal robe | boss at 11:30; calls in Hopscotches |
| **Rae Rabbit** | Rae, huge and furious, in her black tee with the red cross | final boss at 14:00; winds up and yells "RAE!" |

When a frog is defeated it bursts into fur-coloured fluff and white stuffing.

PixelLab character ids (Frighead is a single image):

| Frog | Character id |
|---|---|
| Tiggle Taggle | `e3c2eac7-d9c4-481c-871f-3c1b108b9c62` |
| Fraggle Friggle | `5538866f-d596-477f-8581-879ee0d62f8f` |
| Tilly Tealbottom | `9d2d6670-5ac7-4d40-8ea0-702157a50d1d` |
| Fig | `d38de69c-2de5-4d79-ba5d-6754e03f245d` |
| Cino | `7ac0c30b-6c63-4642-81ee-c42f19649bc9` |
| Chriggle Chraggle | `1c5e7409-dd0b-448b-a6eb-c1a15bf0e0b5` |
| Princess | `63c200f7-0acb-43e9-8bdc-9c934f6d656a` |
| Mermiggle Mermaggle | `f34e6791-3500-49f1-90ac-915a07740cc7` |
| Rhubarb | `55c2ebaf-c7fc-46ce-b027-b7878f65cab9` |
| Peppermint | `44256da4-2da7-43d1-bc5b-101cb1c45dd3` |
| Friggle Fraggle | `f6cf65b7-5e91-4630-bb4b-1a381e151648` |
| Sockle | `9aebe53e-aece-4d55-a47e-888eec0c76a1` |
| Buzzle | `c3abd007-8143-46f3-b49a-875724291942` |
| Toadstool | `636327de-8b66-49bb-b656-914c915b15c2` |
| Shelly | `079aa720-bf53-47ac-b9de-e0abd0aa0c35` |
| Gnorman | `ce86cc8b-79d5-43d1-8894-1d998f41ba2c` |
| Prickles | `dbd5e29a-b369-433b-a9e2-316ad61af2d2` |
| Queen Lilypad | `5ca059e4-48c5-4626-a169-c653e56671b7` |
| Crumbs | `78b0027d-955e-4015-a038-723cddd3a28b` |
| Sprinkles | `c90f8280-9355-4ef6-b428-3b5da54c98d1` |
| Teabag | `b6213d34-3875-4944-9161-983dbc30c6bd` |
| Jammy | `412623e8-df83-4f4f-82f0-d53513144cbf` |
| Big Muffin | `e226942b-75ba-41e2-a5c4-44b068431616` |
| Mrs Teapot | `b06f98c3-0f0a-463d-8f2c-f032f06f896a` |
| Chef Frogbert | `3e934f87-e3cd-465f-ae6f-48642ed4f5b3` |
| Duckle | `01119a70-312c-4636-afe5-2bf509cac51d` |
| Bubbles | `19db5db5-e5a8-4a07-87f1-60f2b5a9719e` |
| Sponge | `887bbb46-ec2c-4549-8c1c-0241594443d4` |
| Sudsy | `a4a60615-9607-484d-9599-ca0f9f25bd1e` |
| Captain Quack | `0dedcf02-4cdb-4768-ab75-710cd94ab598` |
| Admiral Splash | `fc9608a0-87be-4e1f-9606-2d1b8cd09d98` |
| Skelefrog | `43ffad57-a0c1-4367-be08-ee1298d9d382` |
| Boogle | `9630d05a-1b1d-4998-8f74-4b61886a8194` |
| Mumble | `28bc4781-a5ce-4a46-b35c-1f178513a1f1` |
| Digby | `d2db8d14-8324-4506-92c1-c031ec6857e0` |
| Jack O'Hopper | `3c40bd08-f27e-41dc-84f0-4bf4ee4ce4ae` |
| Count Frogula | `477a5425-3c97-4fef-a991-26ea0e4a74fb` |
| Zombiggle | `5ac89b27-2b34-4a5c-b3a1-350fca3a2fa7` |
| Gecko | `f6792510-da1f-4907-8207-983f5d919e5e` |
| Snowfrog | `b4a31997-d8dc-40b5-ab43-1b037e1f129a` |
| Elfrog | `7c5eb641-1a87-4aba-9e4f-f54ba4b0f0dc` |
| Gingerfrog | `9e52c946-97a8-410c-a4aa-5a3356a0e81d` |
| Pressie | `bccf03ca-8e74-42d8-bbf8-27af5ac27e96` |
| Prancer | `2dc34922-5a5f-4a6c-8359-83b4e6290d5c` |
| Nutcroaker | `c8ff6b2f-bdb9-4fe5-a4ca-ac7cbf81368b` |
| Abominable Snowfrog | `d1a58714-e0a5-461f-b4db-790f4d49e666` |
| Bauble Belle | `c7c2bd73-084b-4226-8a0d-12c834571189` |
| Father Frogmas | `db8e3cbe-aa85-4d6b-97e4-590b4ef1178d` |
 Sheet layout and sizes: `art` on each frog in `js/data.js`.

## Weapons
The bunnies fight with whatever is in the toy box. All drawn in code (`TOY` in `js/sprites.js`); the
same drawings are the icons on the cards and in the HUD.

| Weapon | What it does |
|---|---|
| **Pillow Fight** | a fluffy pillow whump to the side, through everything, feathers flying |
| **Button Blaster** | pings coloured sewing buttons at the nearest frog |
| **Carrot Darts** | flings carrots the way you're moving |
| **Pom-Pom Parade** | fluffy pom-poms circle you for a few seconds |
| **Cuddle Zone** | a pink ring of hearts; frogs inside keep getting squished |
| **Paper Planes** | folded notepaper planes looped high over the crowd, swooping through several frogs |
| **Wishing Stars** | sleepy little stars fall on random frogs on screen and burst |
| **Bubble Bath** | lobs bottles of bubble bath that leave bubbly puddles |
| **Sticking Plasters** | slaps plasters on the nearest frogs; they keep stinging for a few seconds |
| **Ball of Wool** | a ball of wool that bounces from frog to frog, unravelling a strand of yarn behind it |
| **Smitten** | Rosie only: love hearts that make frogs fight on her side for a while (see Rosie) |
| **Spooked** | George only: death's-head moths that make frogs panic, run away and crash into other frogs (see George) |

## Passive items
Grumpy Face (damage), Patches (armor), Extra Stuffing (max health), Cup of Cocoa (healing),
Sugar Rush (cooldowns), Long Ears (area), Bunny Hop (move speed), Bedtime Story (duration),
Double Trouble (+1 projectile), Fridge Magnet (pickup range), Gold Star (experience).
For Friggle Fraggle, Long Ears is Big Mouth and Bunny Hop is Leap Frog.
The heal option when everything is maxed is a Cookie.

**Auto cookies** (pause menu, off by default; saved on the device): once everything is maxed and a level-up
would only offer a Cookie, it's eaten without stopping the game, and a little 🍪 pop-up says so
(several levels at once show as "Cookie ×3"). Treasure chests with only Cookies inside open the same way,
buttons included; a chest with an evolution still opens its screen. The first cookie-only level-up shows a
"🍪 Eat it, and auto-eat cookies from now on" button, so players find the setting.

## Tuning
Everything numeric is in `js/data.js`: weapon stats and what each level adds, passives,
Rae's starting kits, enemy stats, the wave table (which enemies, how many per second, minimum on screen),
events, the 15-minute win time, the enemy cap (420), and the XP curve.

Testing shortcut: `index.html?t=300` starts a run 5 minutes in.

## Files
- `js/data.js`: all the numbers (see above), plus evolutions, Sewing Box upgrades, outfit unlock rules and the Frog Book
- `js/save.js`: saved progress: buttons, upgrades, lifetime stats, unlocked outfits, frogs spotted
- `js/random.js`: the Randomiser: rolls a random outfit, starting toy, toy box and mixed-up stage
- `js/game.js`: game state, main loop, player, levelling, drawing
- `js/world.js`: each stage's floor (drawn in code), rugs and mats, and the giant furniture you walk under
- `js/weapons.js`: what each weapon does, projectiles and damage zones
- `js/enemies.js`: spawning (waves and events), chasing, crowding, damage, bosses, hit effects
- `js/pickups.js`: experience gems, hearts, magnets, bombs, chests
- `js/ui.js`: home screen (its moving background and chase), Get ready, HUD, level-up cards, chest, pause and results screens, Sewing Box, Sticker Book
- `js/sprites.js`: loads Rae's and the frogs' sprite sheets; the remaining placeholder art is drawn in code and cached as images
- `art/`: PixelLab sprite sheets for the bunnies and the frogs; `art/props/`: PixelLab furniture and solid things
- `icons/`: the app icon (see How to play it), every size made by `icons/make_icon.py` from `icons/rae-icon-128.png`
- `js/input.js`: touch joystick, keyboard, gamepad
- `js/audio.js`: placeholder sound effects (made in code)
- `js/music.js`: the music: songs, the sequencer and the instruments (all made in code)
- `js/util.js`: helpers and the spatial grid used for fast collision checks
- `js/version.js`: the build id (`'dev'` here; stamped by `deploy.py` in the live copy)
- `deploy.py`: copies the game into the live copy's folder, stamped with a new build id
