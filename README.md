# 🐸 Night Shift at Lilypad Park

A low-poly mascot horror game. You work the night shift at a frog-themed amusement park,
cleaning up litter before it opens again. Each night more of the park unlocks, and more
things come out to find you.

## How to play it
Double-click `index.html` to open it in your web browser (needs internet the first time, to
load Three.js). Every control works on keyboard & mouse **and** on a controller.

| Action | Keyboard & mouse | Controller (Xbox layout) |
|---|---|---|
| Move | W A S D / arrow keys | Left stick (or D-pad) |
| Look | Mouse | Right stick |
| Run | Hold Shift | Hold LT or LB, or click the left stick (runs until you stop) |
| Pick up litter / empty bag in a bin | E or left click | A or X |
| Scrub a dirty statue clean | Hold E or left click | Hold A or X |
| Pause (Resume / Restart Night / Settings / Quit to Title) | Esc | Menu (☰) |
| Skip a scene in the manager's office | Hold Tab | Hold Y |
| Start / resume | Click | A |

No jumping. The camera sways gently as you walk, a bit more when you run.

**Menus** work with the mouse, the keyboard (arrows / WASD, Enter, Esc) or a controller
(D-pad / stick, A to select, B to go back; Y opens Settings on the title screen).

**Settings** (title screen or pause menu, saved in your browser): mouse sensitivity, controller
look speed, invert look up / down, volume, and film grain & vignette on / off.

**Progress is saved**: the title screen remembers the furthest scene or night you've reached
(marked with a dot) and offers to **Continue** from there. Every scene and night stays playable.

**Atmosphere**: dark screen edges and faint film grain; when a monster is close, the edges pulse
red like a heartbeat. Crickets chirp all round the park, and **go quiet when Friggle Fraggle is
near**: listen for the silence. The ferris wheel creaks now and then, and every minute or so the
park's jingle drifts over from it on a slowly dying music box. Your footsteps sound different
on grass, paths, gravel and the storeroom floor.

## The intro
Pick **Intro** on the title screen (selected the first time you play) and press **Start the Game**.
You're sat in a dark back room under one hanging lamp, across the table from the park manager: a
tired low-poly man in a Friggle Fraggle frog hat and a park polo shirt. He explains the job in
subtitled dialogue (with a mumbly made-up voice): they need someone for the night shift, they
have a high turnover rate, someone has to keep the place clean for the guests in the morning;
for now you're just picking up litter, but do a good job and there'll be more responsibilities.
Then he leans in: "Just... be polite. It's not your home." The lamp gutters. Then it fades to
black and Night 1 begins. Press Use (E / click / A) to finish a line or skip to the next one;
lines also move on by themselves. You can look around a little. The lines are at the top of
`js/intro.js`.

## The briefing (after Night 1)
When you start Night 2 from the Night 1 end screen (or pick **Briefing** on the title screen),
you're back in the manager's office first. You did *adequately*. What do you mean it felt
creepy? Lilypad Park is a place of fun and whimsy. Some kids messed with the statues today, so
they'll pay you a little extra to clean them off. Just be gentle with them: Friggle Fraggle
deserves your respect. Then Night 2 begins.

The room is a little wrong this time: the light is dimmer and sicklier and flickers more; he
hardly moves, wears a fixed, too-wide smile with raised eyebrows, and has a fresh bandage on
one hand; the incident sign had a "1" on it that's been scribbled out and changed back to "0";
the little plush on the table is already looking at you; and there's a full-size Friggle Fraggle
standing in the dark corner behind him. When the lamp goes out and comes back, it's gone.

## The briefing (after Night 2)
Before Night 3. There have been reports of movement in the park after dark. Probably just kids
sneaking in over the fence. *Kids. That's all it is.* There's a storeroom past the west gate,
unlocked for you, with a flashlight in it: if you see anything moving, shine it at them and
scare them off. And don't touch the old figures in there; they're... resting.

Wronger still: dimmer again, the figure in the corner is now just behind his shoulder, and the
little plush is missing from the table. When the lamp goes out and comes back, it's back:
sitting right in front of you.

## The briefing (after Night 3)
Press **Continue** on the Night 3 end screen. The little one? Oh, yes: that's Biggle Baggle.
Every mascot needs a sidekick. He never really caught on, though; the kids didn't take to him,
so they kept him in the storeroom, with the others. I'm sure he's just waiting for his time in
the spotlight. *Aren't we all.* Then **To be continued...** (Night 4 is coming soon), with a
button back to the title screen.

The darkest yet: the figure in the corner is right behind his chair, his smile is wider still,
and the little plush is back on the table... wearing a pink bowtie. When the lamp goes out and
comes back, it's gone.

## Nights
Each shift starts with a "Night N" title card. The top left of the screen shows which night it
is and tonight's quotas. You can only leave once every quota is met: the EXIT sign over the main
gate (where you start) lights up green; walk up to it and press Use to clock off. You get a
**Night complete** screen (what you did, shift time) with a **Start next night** button (click,
or A on a controller).

- **Night 1:** bin 30 pieces of litter. (Litter counts when you empty your bag into a frog bin.)
- **Night 2:** fresh litter everywhere; bin 30 pieces **and** scrub 4 dirty Friggle Fraggle
  statues clean. 6 of the figures have been mucked up (grimy, mud-splattered, flies buzzing
  round their heads). Face one and **hold Use** for about 3.5 seconds to scrub it; a bar shows
  your progress, and if you let go it stays part-cleaned.
- **Night 3:** the **storeroom** opens. Fetch the **flashlight** from it first (you can't pick
  up any litter until you have it), then bin 30 pieces of litter. And watch out for
  **Biggle Baggle** (below).
- **Night 4** isn't built yet: after Night 3 and its briefing, it's "To be continued...".

**Scene select:** the title screen lists everything in story order (Intro, Night 1, Briefing,
Night 2, Briefing, Night 3, Briefing) and lets you start from any of them (click one, or left / right on
the D-pad, stick or keyboard, then Start). Handy for testing. Nights, their quotas and how
dangerous the monsters are on each live at the top of `js/nights.js` (`index.html?night=3`
also works).

## The storeroom and the flashlight
A corrugated metal shed outside the fence, behind the west gate (now signed **STAFF ONLY**).
You can see it through the bars every night, with its caged lamp lit over the door, but it's
only open on Night 3: the gate swings open and the door's ajar. Inside, under a flickering bare
bulb, it's full of old, dusty, broken-down Friggle Fraggle figures: heads on the shelves, a
headless one, ones missing arms, toppled ones. The **flashlight** is on the workbench at the
back, glowing faintly. Walk up and press Use to take it: it's straight into your hand and
switched on (bottom right of the screen), lighting up whatever you look at. On Night 3 you
need it before you can pick up litter.

## Biggle Baggle (Night 3)
A smaller Friggle Fraggle with a pink bowtie. It's slumped among the broken figures by the
storeroom door. When you pick up the flashlight, there's a short **cutscene**: a giggle behind
you, and you turn round on your own to see it get up and come hopping at you. The light catches
it; it throws its arms up, hisses, and bolts out of the door, out of sight. From then on it's
loose in the park.

- **It doesn't care if you're watching**: it hops after you openly, a bit faster than you walk
  (but slower than you run), and finds its way in and out of the storeroom after you.
- **You can hear it**: pattering little footsteps (left / right) and squeaky giggles.
- **Shine the flashlight on it** and it hisses and runs away for a few seconds, then comes back.
- **Let it get close** without the light on it and it crouches... then leaps at your face. It
  clings on, you fall over backwards, it chomps. Black, and the night starts again. (You can
  still save yourself while it crouches, if you get the light on it in time.)

Friggle Fraggle is still out there too, so while you're keeping the light on Biggle Baggle,
something else is moving behind you.

## The monster
The real **Friggle Fraggle** is out there every night, disguised among the figures. It looks
just like them, apart from dark dried-blood stains round its mouth, on its tummy and its hands,
and a faint red glint in its eyes. At the start of the night it stands still, pretending to be
a figure (40 s on Night 1, 20 s on Night 2, 25 s on Night 3), then the hunt begins:

- **It only moves when you can't see it**: when it's off-screen, behind a tree or the statue,
  or lost in the dark. Look at it and it freezes, in one of the figures' poses, always facing
  you. Each time it moves it strikes a new pose. Look away and it waits a split second, then
  comes.
- **It comes at you from behind**: from far off it heads for a spot behind you rather than
  straight at you, and it moves faster while it's far away and out of sight.
- **It lurks**: now and then it stands still among the trees and figures to blend in.
- **Stare it down and it slips away**: watch it for a long time and the next time you look away
  it vanishes... and turns up somewhere behind you. If it's far away it repositions closer.
- **Don't let it get close**: if it's within about 2 m, it pounces even while you're watching.
- **Listen**: soft, heavy footsteps (left or right) when it's moving near you, your heartbeat
  quickening as it gets close, and a sting of music if you turn round to find it right there.

If it reaches you: it locks your view onto its face, grabs you, its head splits open along the
smile to show its teeth, and it bites. Red flash, then black. The night starts over from the
beginning (fresh litter, quotas reset).

## What's there so far
- An open, fenced park (100 × 100 m) at night: paths, lamp posts (a few flicker), trees,
  benches and frog-eyed bins.
- **Friggle Fraggle**, the park's plush frog mascot: a giant waving statue in the central plaza
  (his head slowly turns to follow you), and 16 life-size figures dotted round the park in
  different poses (standing, waving, cheering, hugging, pointing, sitting, slumped, peeking).
  They're only figures, there to fake you out: the real one is among them somewhere.
  Very rarely (about once every one to two minutes, somewhere in the park) a figure you aren't
  looking at quietly changes pose, and half the time turns to face where you're standing.
- **Litter**: 70 pieces dotted round the park (drink cans, scrunched-up paper, paper cups,
  crisp packets, popcorn boxes, drinks bottles, sweet wrappers). Look at one and press Use to
  bag it. The litter bag icon (top right) fills up as you go; at 10 pieces it's full and shows
  a red "!". Empty it any time at one of the 8 frog bins: the lid tips open and you hear the
  bag rustle out into the bin.
- 13 cute-but-ominous signs about him ("Friggle Fraggle hates litterbugs.", "Lost? Stay where
  you are. Friggle Fraggle will find you.", ...).
- Chained-up gates north, east and west: the areas that will unlock on later nights. A ferris
  wheel and a big top loom beyond the fence.
- Footstep and wind sounds made in code.

## Files
- `js/input.js`: all controls (keyboard, mouse, controller) in one place
- `js/player.js`: first-person movement, running, collisions, camera sway
- `js/friggle.js`: builds Friggle Fraggle in any pose (`makeFriggle("wave")`), with movable joints
- `js/world.js`: builds the park (and the storeroom), places the figures and signs, and where you can walk
- `js/litter.js`: litter, the litter bag HUD, emptying into bins, and the Use prompt
- `js/nights.js`: nights, quotas, the quota HUD, the exit and the end of night screen
- `js/statues.js`: dirty statues and scrubbing them clean
- `js/monster.js`: the real Friggle Fraggle: how it hunts, and the jumpscare
- `js/biggle.js`: Biggle Baggle: chasing, running from the light, and its jumpscare
- `js/flashlight.js`: the flashlight (the pickup, the one in your hand, and its beam)
- `js/sound.js`: all the sounds (footsteps, wind, litter, bins, the monster, the jumpscare)
- `js/intro.js`: scenes in the manager's office (the intro, and the briefings after Nights 1, 2 and 3)
- `js/menu.js`: settings, saved progress, menu navigation, and the vignette / grain / danger pulse
- `js/main.js`: title screen with scene / night select, pausing, and the game loop

## The Hopping of Rae (prototype)
(Once called Rae Rabbit vs the Frogs.) A cutesy top-down room-crawler in `sword/`, made for phones: Rae and her very big sword against a frog army. The folder is self-contained (its own copy of
three.js and the Rae model) and is published by copying it to the `gh-pages` branch. Run `python3 sword/tools/stamp.py` first: it gives
every file a new address so phones don't keep using old copies (the version shows on the title screen). Open `sword/index.html` through the website
(it needs to be served, not double-clicked).

- **Main menu.** The painted title logo over a summer pond with frogs partying on an island (the painting
  `ui/story/menu-tall.webp`, or a CSS pond of bobbing icons if it's missing), and three save slots: each is its own game,
  showing its rabbits, carrots, furthest floor, boss items found and wins, or "New game". ✕ deletes a game (tap
  twice). Saves from before the slots are in Game 1. "Watch the story" plays the opening again. On the ship, the
  little house button (under the zoom button) goes back to the menu.
- **Cutscenes** (`sword/js/story.js`): picture-book pages that slowly pan and zoom and cross-fade, with a line
  of text under each; tap for the next one, or Skip. A new game opens with the story: Rae and the rabbits lived
  in peace in a lovely house; the frogs came and took all the attention and cuddles from Mum and Dad; even the
  other rabbits fell for their wiles and went to the frogs' party on the island in the middle of the pond; so
  Rae declared war, found a big sword in the kitchen drawer and a carrot-shaped basket on a bedside table, and
  set sail. Beating Jiggle Jaggle plays the ending: the pond scum are beaten and the rabbits safe once more...
  for now. But darker things lurk beneath these waters. Oh well: back to the ship to celebrate! The pages are
  tall OpenAI paintings (1024x1536, `make_art.py storytall`, saved as `ui/story/<scene>-tall.webp` with the
  full-size source in `art/story/`; prompts in `STORY` and the story block in `art/STYLE.md`).
  `make_art.py storylogo` paints the title logo as `ui/title.webp`. If a painting is missing, the page falls back
  to a stand-in drawn from the game's icons.
- **Settings** (`sword/js/settings.js`; from the menu, the cog on the ship, or the pause card in a run):
  - **Moving.** *Gentle* is a wider stick with a curve, so small thumb moves are a slow walk and Rae is easy
    to place exactly. *Normal* is as it always was. *Quick* is a short stick: a flick is full speed.
  - **Thumb sticks.** *Where I touch*: the sticks appear wherever your thumbs land, as before. *Fixed*: they
    always sit faintly in the bottom corners, and a touch anywhere on that half of the screen works the stick.
  - **Music** and **Sounds** on or off.
  These are kept on the phone, not in a save slot. The pause button (under the counters in a run) shows
  your items, with Settings.
- **Icons load early, all in one go.** `tools/stamp.py` packs every icon (`ui/*.png`, 128px) into one
  picture, `ui/icons.webp` (16 to a row, in the order of `window.ICONS`, about 0.9 MB). The game fetches
  it alongside the models while it loads and cuts it up (`sword/js/icons.js`), so by the time the menu
  shows, every icon is already here: one download instead of about 220, which on a slow phone connection
  had left icons missing for the first half-minute or more. If the sheet can't be fetched, each icon falls
  back to its own file. The title logo and the menu picture are fetched during loading too. Icons are
  versioned by what's in them (`ART_VERSION`), so a code-only update doesn't make phones download them again.
- **Sideways too.** The game plays upright or sideways (turn the phone at any time; the Home Screen app isn't
  locked upright). Sideways, rooms are wider than they are tall (11 by 7 instead of 7 by 9). Turning the phone
  mid-floor keeps the floor's rooms and the camera frames the whole room in the new shape of screen; the next
  floor (or the ship, next time) is made for the new shape. The menu
  lays the save slots out beside the title, and the tall story pictures are shown whole with a soft,
  blurred copy filling the sides.
- **Dropped downloads are tried again** (`sword/js/net.js`). A phone's connection blips now and then, and
  Safari reports it as "TypeError: Load failed"; one model failing to download used to stop the game loading.
  Every download is now tried up to five times, waiting a little longer each time. If it still can't load,
  the loading screen says so and has a Try again button.
- **Screen setting** (`sword/js/screen.js`, Settings > Screen): *Turn with phone*, *Upright* or *Sideways*.
  Upright or Sideways first asks the phone to turn and stay that way (Android allows this in the Home Screen
  app, or by going full screen from the Settings tap). If the phone won't (a browser tab, an iPhone, auto-rotate
  switched off), the game turns itself: the whole page is drawn a quarter-turn round and you hold the phone the
  other way (Sideways: the phone's top to the left). Everything that measures the screen uses the game's own
  width and height (`view`), and fingers are turned the same way (`toView`). The CSS uses `html.land` /
  `html.port` and `--vw` / `--vh` instead of orientation media queries and vw / vh, so it follows the turn too.
  Phone safe areas (`--sa-top` and so on) are turned with it. When the game has turned itself, the browser would
  scroll a turned list along the wrong side (a swipe did nothing), so then `screen.js` scrolls lists itself:
  drags are turned to the game's view, a flick carries on and slows, and a drag never counts as a tap.
  The pause card scrolls only its list of items, so its buttons always show (side by side when sideways).
- **Falling through the ice** always costs half a heart, even straight after a hit or with a shield.
- **Music and sounds** (`sword/js/audio.js`): all made in code with Web Audio, no sound files. A little
  sequencer plays a tune for each place: the menu, the story, the ship, each chapter (meadow, ice, jungle,
  graveyard), Pip's shop and Willow's Lab, boss fights and Jiggle Jaggle. Each tune is a recipe (speed, key,
  chords, instruments, drum groove, a seed). Its melody is written from that the first time it plays, then
  loops through A, B, A and a quieter part without the tune. Moving between places crossfades. Sounds have
  some body (filtered noise, a soft room echo) and vary a touch in pitch each time. There's a fanfare when a
  boss falls and a sad little tune when Rae runs out of stuffing. Music and Sounds can each be turned off on
  the menu, the ship's cog or the pause card (Settings). The choice is kept on the phone, and the phone's
  silent switch mutes the game too.
- **Polish.** Every room sits in its own little landscape in the chapter's colours: ground, a path out of
  each door, and bushes and flowers (snow mounds on ice, gravestones in the graveyard). Cards and panels pop
  in. The menu's save slots slide in and the logo bobs gently. A heart Rae loses shakes, one she gains
  bounces in, and on her last heart it beats with a soft pink glow round the screen. A new item pops into
  the item strip. Dust (or snow) puffs from her feet as she runs, a soft streak follows the sword on fast
  swings, sparkles burst from the doors when a room is cleared, and every button gives a soft tick.
- **Rae's model.** It was made in one piece with her ear tips resting on her hands, so her ears used to
  stretch after her arms. Her hands now belong to her arms, and the ears are cut free and capped
  (`separate` in `sword/js/rig.js`).
- **Ship zoom and sailing.** Setting sail while zoomed in pulls the camera back to the overhead view, so
  the Carrot still sails off the screen.
- **Home Screen app.** "Add to Home Screen" gives a painted Rae icon (`make_art.py appicon`, sizes in
  `sword/ui/app/`, details in `sword/manifest.webmanifest`) and opens full screen. Each publish writes
  `sword/version.json` (`tools/stamp.py`). The game checks it when it opens, when it comes back to the front
  and every 5 minutes. If there's a newer version, an "Update ready! / Update now" card pops up at the bottom.
  It only shows on the menu or the ship, never mid-run, and ✕ hides it until the game is next reopened.
- **Left thumb** moves Rae, **right thumb** points her sword (desktop: WASD, and mouse or arrow keys).
- The sword hurts whatever it touches. Frogs get sliced in half (flesh texture inside).
- Art: Rae and three frog models made with Meshy from concept images made with OpenAI, all from the
  prompts in `sword/art/STYLE.md` (run `sword/art/make_art.py` to make them again). The normal frog
  enemies are two of those models recoloured and dressed up in code (`sword/js/frogs.js`), plus tadpoles.
- Icons and the title logo are OpenAI art too, drawn sixteen icons to a picture on plain white and cut apart by
  `make_art.py icons` into `sword/ui/` (Rae faces for health, every item, the map and boss bar icons).
  The white is keyed out in code; `make_art.py recut` keys and cuts the saved pictures again without
  drawing them again.
  The HUD, menus and boss bar are styled to match them (cream cards, dark cocoa outlines, candy pink).
- Bosses are a real gang of stuffed frogs. They all use one model (made from a photo of one of them), rigged in
  code (`sword/js/bossfrog.js`) and painted in code with each frog's pattern and clothes (`sword/js/skins.js`):
  Friggle Fraggle, Fraggle Friggle, Gecko, Cino, Chriggle Chraggle, Princess, Rhubarb, Tilly Tealbottom, Fig,
  Glitter, Peppermint and Zombiggle Zombaggle, each with its own fight (`sword/js/enemies.js`). Mermiggle Mermaggle, the mermaid
  frog, has his own model (`models/merm.glb`) with a tail rigged where the legs would be. Friggle's team, Biggle Baggle and
  Tiggle Taggle, help him and now and then turn up in normal rooms. A run meets a different boss each floor.
  See them all lined up with `sword/?lineup` (`&yaw=180` from behind, `&only=fig,cino` for some).
- Every floor is a random map of rooms with random enemies, a treasure room (gold door, locked from floor 2;
  on the first two floors always, then on about three floors in five) and a random boss (red door). Beat the boss, pick one of three items, and hop down the hole.
  The map always marks the boss room with the crowned frog, so it never gives away which boss is waiting. Walking
  in plays a short entrance: black bars, the camera close on the boss's face, and a card with its name and title
  (a tap skips it). Everything waits until it's over.
- Rooms are a screen big or bigger (the camera follows Rae), with ponds instead of blocks: Rae can't
  cross them, but frogs swim through and shots fly over, so there's nowhere to hide. Pond Lurkers live in
  them. Three themes: The Meadow, The Lily Pond, The Bog at Night.
- The game comes in chapters of three floors. **Chapter 1** (floors 1–3) is the pond. **Chapter 2,
  The Frozen Pond** (floors 4–6), is snowy, with fairy lights round the walls. Ponds are frozen: ice is
  slippy (Rae slides), and it cracks under her: fast if she stands still (about a second and a half),
  slowly if she keeps moving, and cracks heal when no one's on them. The cracks (js/ice.js) are painted over
  the whole pond and clipped to its outline, so they never run onto the snow. Ice about to go creaks and
  shows dark water through it. If it breaks under her she falls in (half a heart), then scrambles out onto
  the nearest safe ground (dry land if there's some nearby). The hole is open water for a few seconds before
  freezing again. Bosses' stomps crack it too. With the Mermaid Tail she just swims. Its frogs: Snowball, Icicle, Skater, Snow Frog,
  Mitten frogs (in pairs, on a string), Puffer (blows Rae about, from floor 5) and little Flakes.
  Its bosses: Chriggle, Glitter and Peppermint (moved here from chapter 1), and three new ones with their
  own models: **Moss**, a big goblin (smashes, throws rocks, charges and knocks icicles down), **Snow**,
  a white bat (circles out of reach, swoops, perches, screeches, and calls a blizzard when angry), and
  **Mucky & Crusty**, a pair of dogs in fluffy hats fought together with one health bar (they pincer,
  tug a rope between them, Mucky digs and throws mud, Crusty fetches and barks; when one goes down the
  other howls and gets angry).
- **Chapter 3, The Jungle** (floors 7–9): Jungle Clearing, The Banana Grove and The Jungle at Night (with
  fireflies). Palms and ferns along the walls, vines over the hedges, hibiscus and big leaves on the grass.
  The enemies are monkeys, one rigged Meshy model (`models/monkey.glb`) tinted a different colour for each:
  Cheeky Monkey (the filler), Banana Monkey (boomerang bananas), Coconut Monkey (lobs coconuts that crack
  into a ring of shots), Vine Swinger (swings in and lands with a ring), Baby Monkeys (three at a time), and
  from floor 8 Bongo Monkey (drums out rings), Sneaky Monkey (steals a coin, or a key, and runs: catch it to
  get it back) and Big Ape (beats its chest, then charges). Its bosses: Gecko and
  Mermiggle Mermaggle (moved here from chapter 1), and four new ones: **Aurora**, a dark brown monkey with
  a hibiscus (swings across the room on vines, coconuts, boomerang bananas, drums when angry); **Speshul**,
  the same monkey in bright green with a propeller beanie (banana peels to slip on, cartwheels, copies
  Rae's moves, tantrums that bring baby monkeys); **Cornelius**, an orange orangutan with a monocle and bow
  tie (lifts and slams, sweeping arm, throws durians, leaps); and **Rosita**, the rose in a pot, who never
  moves (petal spirals, lines of thorns bursting out of the ground, pollen clouds, rosebuds that walk over
  and pop, and a ring of thorns when angry).
- **Chapter 4, The Graveyard** (floors 10–12, the last): The Old Graveyard, The Pumpkin Patch and Midnight
  Graves (with wisps). Headstones, crosses, obelisks and dead trees round the walls; little graves with
  candles, bones and pumpkins about; mist drifting over the grass. Its enemies: Zombie Froglets (the filler:
  grey-green frogs with a bandage wrapped over one eye, painted into their skin), Ghosts (drift at you, fade out, come
  back somewhere else and attack), Will-o'-the-Wisps (three at a time, circle you and dart in), Skeleton Frogs
  (throw boomerang bones; when cut down they often fall into a Pile of Bones that pulls itself back together),
  Grave Frogs (a mound of earth that creeps up and bursts out under you), and from floor 11 Big Zombies (sick
  puddles, lurches), Skeleton Archers (a warning line, then a volley of arrows) and Wailing Ghosts (rings of
  shots). Its bosses: **Fraggle Friggle** (moved here from chapter 1, and harder: sweeping crosses of beams,
  three shadows), and four new ones: **Zombiggle Zombaggle**, Friggle back from the dead in his suit gone to
  rags (rises from the grave with zombies, sick puddles, zombie hands that grab out of the ground, lurches);
  **Skelefrog**, a skeleton frog (boomerang bones, lines of bone spikes, collapses into a heap and pulls himself
  together somewhere else, bounces his skull when angry); **Love Ghost**, a kind pink ghost (spirals of hearts,
  homing kisses, fades out and comes back for a hug, calls little ghost friends); and **Gengar**, a purple
  ghost with a big grin (popping shadow balls, vanishes and pops up with a "boo", curse circles, and when
  angry fake Gengars and spinning beams). Gengar is named after a real stuffed toy, but has his own design.
- **Jiggle Jaggle, the final boss.** Beat the floor 12 boss and a hole leads down to floor 13, The Throne Pond:
  one big arena (purple walls, torches, a gold ring on the grass, four lily ponds) and Jiggle Jaggle, a giant
  spring-green Friggle Fraggle with no suit ("The Biggest Frog of All", 2.6 times Friggle's size). Biggle and
  Tiggle guard him (while either is alive he takes half damage, inside a shield bubble), and he has three
  phases: at two thirds and one third health he roars (he can't be hurt), blows Rae back, fires a ring of
  lily pads and calls a big wave of frogs from every chapter (zombies and snowflakes, then skeletons, ghosts and
  swingers, then archers, banshees and big zombies). His moves: body slams that land on a warning circle and
  throw out rings (two or three in a row later on), tongue beams (one, then three, then five that sweep),
  tadpole rain, spirals, lily pad puddles and croaks that call more frogs. In phase 3 he goes red in the face.
- **Winning.** Beat Jiggle Jaggle and the run is won: confetti, a winner's prize of carrots (20 plus 2 a
  room cleared), and a "You beat the frogs!" card. Runs won are counted on the title screen.
- **Boss pools.** Chapter 1: Friggle, Cino, Princess, Rhubarb, Tilly, Fig. Chapter 2: Chriggle, Glitter,
  Peppermint, Moss, Snow, Mucky & Crusty. Chapter 3: Gecko, Mermiggle, Aurora, Speshul, Cornelius, Rosita.
  Chapter 4: Fraggle, Zombiggle, Skelefrog, Love Ghost, Gengar.
- **Later bosses are harder**, not just tougher. As well as more health every floor (and faster, harder
  shots), each chapter's bosses think faster (chapter 2 ×1.15, chapter 3 ×1.3, chapter 4 ×1.45: shorter rests
  and wind-ups, more attacks), move faster (+12% a chapter) and get angry sooner (below 60% health in chapter 2,
  70% from chapter 3, instead of half).
- 41 items (35, and the six upgraded Toy Workshop toys), plus 24 boss items, and 15 synergies in `sword/js/items.js`. Items stack and change how Rae and her sword look.
  Tap the item icons in the corner to read what you're carrying.
- **Boss items.** Beating a boss for the first time ever shows "A New Item has Surfaced..." and unlocks that
  boss's item: from then on it can turn up in this run and every run after. Friggle: Office Tie (every hit
  hurts the whole room a bit). Fraggle: Evil Twin (a shadow Rae mirrors you from across the room). Gecko: Shy
  Hanky (sometimes you poof away instead of getting hit, and the puff explodes). Cino: Triple Espresso (much
  faster, spills burning coffee). Chriggle: Christmas Cracker (a random item each room, until it's clear).
  Princess: Magic Kiss (hits turn frogs back into harmless tadpoles). Rhubarb: Tie-Dye Shirt (fire, ice, sour,
  zap in turn). Tilly: Frog Tongue (snaps at frogs, swallows small ones). Mermiggle: Mermaid Tail (swim through
  ponds, blow bubbles). Fig: Rainbow Road (frogs that touch your rainbow walk backwards). Glitter: Glitter Bomb
  (frogs burst into homing glitter). Peppermint: Gingerbread Rae (an extra life). Moss: Goblin Sack (more
  carrots, and each one makes the sword stronger). Snow: Frost Bite (frogs near you freeze solid and shatter).
  Mucky & Crusty: Good Boy (a puppy that grabs frogs and shakes them). Aurora: Coconut Shy (a coconut lobbed
  at the nearest frog every few seconds). Speshul: Banana Peels (dropped as you run; frogs skid and fall).
  Cornelius: Monocle (more, and harder, critical hits). Rosita: Rose Garden (frogs sometimes leave a rose:
  half a heart). Zombiggle: Grabby Hand (a zombie hand grabs the nearest frog out of the ground). Skelefrog:
  Skeleton Key (locked doors and chests open without a key). Love Ghost: Little Love Ghost (a little ghost
  follows you and shoots homing hearts). Gengar: Big Grin (frogs that get close are grinned at: hurt, knocked
  back and muddled). Jiggle Jaggle: Jiggle Jelly (frogs you hit go wobbly: slower, and they take 30% more
  damage for a moment).
- **Carrots** are money kept between runs, spent on the ship: now and then a frog drops one (rarely: 1%),
  bosses drop one or two, and chests now and then. The count is under the map, and on the menu's save slots.
- **How many items.** About 25 in a full run: a boss's pick of three on every floor, the treasure rooms, and
  now and then one from a cleared room (1.5%, a bit more with luck), a chest (4%) or a shop. The items you
  carry show in one row at the top (the newest, with "+N" for the rest); tap it for the whole list.
  Carrots and unlocks are saved on the phone (`sword/js/save.js`).
- **Keys and chests.** From floor 2 the treasure room's gold door is locked (a padlock on it, and on the map):
  walk into it with a key to open it. Keys turn up now and then when a room is cleared or a frog dies, and
  one room on every floor always drops one. Keys last the whole run (the count is next to the carrots).
  Sometimes a treasure chest turns up when a room is cleared (and after some bosses): walk into it with a key
  and it pops open and throws out carrots, hearts and sometimes another key, or now and then an item. Opened
  chests stay open. The icons for these are on a new sheet (`pickups`), with spares for later.

- **Rabbit rooms.** Now and then (about one floor in five) there's a room with a pink door and a rabbit
  stuck in a cage in the middle. Touch the cage and the doors slam: three waves of frogs (four from chapter 2 on),
  the last one tougher. Beat them and the cage flies off and the rabbit floats home on balloons. Rescued
  rabbits are saved on the phone with their name, look and coat (`sword/js/save.js`). There are two rabbit
  models (`models/bunny.glb`, a bunny with upright ears, and `models/lop.glb`, a lop-eared one), made plain
  white and recoloured in code (`sword/js/rabbits.js`): only the white fur is tinted, so noses, inner ears and
  eyes keep their colours. Coats: white, cream, brown, grey, black, ginger, lilac, honey.
- **The ship.** Between runs Rae is on The Carrot, a big carrot-shaped ship out on the pond (`sword/js/ship.js`):
  a plank deck with a rail, its leafy top for sails at the back, and the ship's wheel at the point. Rae has no
  sword on board. The counter shows carrots and rabbits saved, and the rabbits you've saved (the latest 16) hop
  about on deck. Walk to the wheel to set sail: the ship speeds off down the pond and out of sight, leaving a
  wake, and the run begins with Rae drifting in on a little log raft: one side of the first room (any of the
  four) is open sea with a sandy beach, the camera follows the raft in, it bumps the shore and she hops off.
  The raft stays tied up there; when a run ends, "Back to the ship" brings you home.
- **Building on the ship.** The deck has plots for buildings (`sword/js/deck.js`, `sword/js/shipyard.js`),
  staggered left and right down the ship. Each one's blueprint turns up on the Notice Board (there from the
  start) once you've reached a goal: save a rabbit (Juice Bar, 2 rabbits), collect 30 carrots in all (Carrot
  Patch, 2), beat a boss (Trinket Shop, 3), reach floor 4 (Toy Workshop, 4). Stand on its plot and your free
  rabbits hop over one by one and sit down on it (as many as you have: a plot can be part filled and finished
  later, and the ones already in it wait there on the plot. If there aren't enough free rabbits, the ones
  waiting in other half-built plots, least-finished first, hop out and come over to help, so saved rabbits never
  get stuck spread across plots with none of them finished; upgrades part way work the same); with the last one in, they vanish in a puff, the building pops up and they come
  out to work there (they're staff, not spent: the counter shows free / saved). Step up to a counter to shop:
  - **Juice Bar**: one drink, for your next run only: Carrot Juice (+1 heart), Berry Smoothie (faster,
    stronger), Lucky Lemonade (luck), Hot Cocoa (ice never cracks under you), Fizzy Pop (start with an item).
  - **Trinket Shop**: trinkets are yours to keep, one worn at a time on every run: Reroll Die (once a run a
    die sits by an item: step on it to swap the item), Spare Keys (start with 2), Compass (special rooms on
    the map), Magnet (pickups drift to you), Golden Carrot (twice the carrot drops), Lucky Horseshoe (first
    chest each floor needs no key), Coin Purse (start with 5 coins).
  - **Toy Workshop**: eight new items, made once for carrots, that then turn up in runs: Boomerang,
    Wind-up Key, Squeaky Hammer, Kite, Snow Globe, Bag of Marbles, Pinwheel, Toy Soldier (synergies:
    Blizzard, Storm Kite, Toy Parade).
  - **Carrot Patch**: grows 3 carrots for every run (up to 9); walk through it to pick them.
  - **Upgrades.** Once every building is up, each can be upgraded twice with more rabbits (they stay on to work
    there): press Upgrade at its counter or on the Notice Board and the free rabbits hop over and in (a part-done
    upgrade is kept). Gold stars float over an upgraded building. Juice Bar (3, then 5 rabbits): level 2 adds
    Strawberry Milkshake (longer sword, a little more damage) and Iced Tea (sword turns faster, start with 2
    keys); level 3 adds Rainbow Slushie (+1 heart, faster, stronger, luckier) and Golden Juice (three times the
    carrot drops, bosses drop more), and you can have two drinks a run. Carrot Patch (3, then 5): 5 carrots a
    run up to 15, then 8 up to 24, in a bigger patch. Trinket Shop (4, then 6): level 2 adds Teddy Bear (+1
    heart), Bunny Whistle (a rabbit room on every floor) and Shop Bell (a shop or lab on every floor); level 3
    adds Lucky Cat (twice the coins, a coin off in shops), Sun Hat (hearts heal double) and Rabbit's Foot
    (once a run, a knockout leaves you on one heart), and you can wear two trinkets. Toy Workshop (5, then 7):
    level 2 makes Water Pistol (squirts the nearest frog: soggy, slow), Toy Drum (a BOOM ring that knocks frogs
    back) and Bubble Wand (bubbles drift after frogs and pop); level 3 makes Jack-in-the-Box (springs up under a
    frog), Spinning Top (whizzes round the room bouncing off the walls) and Paper Plane (loops round and homes in).
    Icons: the `upgrades` sheet.
  The Juice Bar, Trinket Shop and Toy Workshop are Meshy models (`models/bar.glb`, `trinket.glb`,
  `workshop.glb`, one generation each, with their own building style block in `art/STYLE.md`); the board,
  patch and plots are made in code. Icons: the `ship` and `shop` sheets.
- **Coins and Pip's shop.** Coins drop in runs (from frogs, cleared rooms, chests and bosses) and are spent
  the same run; they're not kept. Chests now throw out carrots, coins and hearts, and keys only now and then.
  About one floor in three has a shop room (purple door, sometimes locked) run by Pip, a friendly purple
  frog (the boss frog model in a purple skin with a gold tie, a striped apron and a top hat). His stall
  (js/pipshop.js, all built in code) stands on boards at the back of the room: a counter, shelves of jars,
  potions and parcels, a barrel of carrots, crates, a sack of coins, lanterns, bunting (or a striped awning
  when it's against the far wall) and a painted sign. He stands behind three things for sale on a rug,
  watches Rae, shows off his wares and cheers when she buys: an item, a bundle (keys, carrots for the ship,
  hearts), or now and then a caged rabbit to set free. New item: Piggy Bank (twice the coins, and the more
  coins you hold the harder you hit).
- **Willow's Lab.** About a third of the shop rooms are Willow's Lab instead (mint door, a lab icon on the
  map): a white tiled lab with benches of flasks and beakers, shelves, bubbling tanks and a sign. Willow is a
  light grey rabbit in a white lab coat (the lop rabbit model, recoloured, with the coat painted on). She sells
  three love pills, 1 to 3 coins each: little capsules, half white and half a colour, with heart eyes and a
  smile. Each does something at random when you buy it, good (55%, more with luck) or bad. Good: Heart Throb
  (+1 heart), Warm Fuzzies (full health), Crushing It (+15% damage), Head Over Heels (+10% speed), Sweet on
  You (luck), Heart Eyes (crits), Long Distance (longer sword), Tiny Crush (smaller Rae), Pocket Money (+4
  coins), Key to My Heart (+1 key). Bad: Heartache (lose a heart of health), Heartbroken (−1 heart),
  Lovesick (slower), Weak at the Knees (−12% damage), Butterflies (sword turns slower), Short and Sweet
  (shorter sword), Puppy Fat (bigger Rae), Love Is Blind (fewer crits). They last the run. New item: Pill
  Bottle (a love pill waits for you at the start of every floor); it can be for sale in the lab, in place of a
  pill, for 10 coins.
- **Ship zoom.** On the ship a magnifying glass button (top right, under the counter) swaps the overhead view
  for a low close-up that follows Rae, to get a good look at her, the rabbits and the buildings. Tap again to
  zoom back out.

For testing, add to the address: `?items=fire,ice,twin` (start with items), `&floor=2`, `&room=boss`,
`&boss=friggle` (or `cino`, `princess`, `rhubarb`, `tilly`, `fig`; chapter 2:
`chriggle`, `glitter`, `peppermint`, `moss`, `snow`, `mucky`, best with `&floor=4`; chapter 3: `gecko`, `mermiggle`,
`aurora`, `speshul`, `cornelius`, `rosita`, with `&floor=7`; chapter 4: `fraggle`, `zombiggle`, `skelefrog`, `loveghost`,
`gengar`, with `&floor=10`), `&god` (can't be hurt), `&auto` (skip the title),
`&unlock=all` (unlock every boss item), `&wipe` (forget everything saved: carrots, unlocks, rabbits, buildings), `&keys=3` (start with keys), `?ship` (straight to the ship), `&rabbits=8` (pretend 8 rabbits are saved),
`&room=rabbit` (start in a rabbit room), `&rabbitrooms` (a rabbit room on every floor), `&shore=n` (which side the raft lands on: n, s, w, e),
`&built=all` (or `bar,patch,trinket,workshop`: buildings already up), `&carrots=200`, `&room=shop` (start in Pip's shop), `&shoprooms` (a shop on every floor), `&shoprabbit` (a rabbit for sale), `&room=lab` (start in Willow's Lab), `&labrooms` (a lab on every floor), `&floor=13&room=boss` (straight to Jiggle Jaggle), `&levels=3` (or `bar:2,patch:3`: buildings already upgraded, with `&built=all`). `?auto` and `?ship` skip the menu and play in the last save slot.
