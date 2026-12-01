# SPELLKIN

*(The project folder, file names and save key still say `spellhowl`, the old working title, so links and saves keep working.)*

A cosy pixel-art adventure with a real-time word battle, built for the phone. Wren, a little word
witch from the flower village of Petalbrook, faces wobbly critters whose weak points are word
rules. Type words that satisfy every rule to strike; each hit stacks another rule. Meanwhile the
critter charges, winds up, and gobbles a valid word from the shared pool. Cast during its windup
to parry.

**Play:** open `index.html`. It is one self-contained file (≈0.5 MB: code, pixel fonts and a
101k-word lexicon inlined), works offline, and makes no network requests.

## Controls
**Overworld:** D-pad (or arrow keys / WASD) to walk, **A** (Enter / Space / Z) to talk, read signs
and advance text, **MENU** (Esc / M / X) for HP, the critters you have named, help and sound.

**Battle:** on-screen keyboard (or a physical one): letters, **DEL** (Backspace), **CAST** (Enter),
**REROLL** (Tab) replaces the newest rule but speeds the foe up. **KIN** (?, bottom left) tags in another
spellkin from your party (pick from a little menu when there are two), and also rouses the foe.

**Your spellkin fight for you.** Every critter you bind joins your party (up to three; more go to
the box). **MENU > SPELLKIN** (or the SPELLKIN BOX button on the party bar in the village) opens the
party-and-box screen: your three across the top, everyone else in a scrolling, sortable grid
(caught, level, name, theme), and the details of the one you tap (species, level, theme power, HP,
EXP) with MAKE LEAD / SEND TO BOX / ADD TO PARTY. Tap one, then another, to swap them. The party can
be reordered anywhere; the box only opens somewhere safe (the village or indoors); one spellkin
always stays in the party. The first healthy one stands in front of Wren and takes the bites, with its own HP, kept
between fights until a nap at the inn. Each spellkin has its **own level**, starting at its species'
level (jelly 3, frog 4, moth and snail 5, Spotcap 7, Bee Queen 12), so a later catch is a stronger
one: HP is 15 + 4 per level, times the species' build (jelly ×1, snail ×1.2, moth ×0.9, queen ×1.4: the
jelly starts on 27, the queen on 88). Spellkin still standing after a win share its EXP, plus 5 for every
theme word they said; their levels show on the party bar, in battle and in the KIN picker.
Each has a **★THEME**, shown by its name in the status window: a word in that field hits ×1.4 + 0.03
per level (the jelly ×1.49, the queen ×1.76; a little more as Wren levels up), and the word shows a ★
badge while you type it. Jelly ★SWEET, Spotcap ★PLANT,
Lanternmoth ★BRIGHT, Teacup Snail ★DRINK, Puddle Frog ★WATER, Bee Queen ★FLOWER. When one faints the
next steps in; when all have fainted, Wren fights alone; when Wren falls, home to the inn. A spellkin
tagged in (by KIN or after a faint, not at the start) says its own name if it fits the rules and has
not been said yet: a free word. On the map, the party bar under the screen shows all three; tap one
and then another to swap their places, anywhere. The first one follows you about.

## Structure
Title → **the intro** (`src/story.js` scenes): the professor tells of the **Erasure**: names are
vanishing, and without a name a thing forgets what it is (a rabbit and a pink flower forget, and
become a jelly slime: a rabbit hops onto a pink jelly pudding at a picnic, and in a puff of smoke
the two are one bunny slime). He needs someone who can hold on to a name. **You name yourself** (any four
letters), then **name him** (a NATURE word: he becomes PROF. <NAME>), and he sends you to name
everyone in the village. The village itself has no name: its sign is blank.

**Naming the townsfolk** (the first thing you do): talk to each of the six (the innkeeper, the
beekeeper, the gardener, the baker and her boy, the lab assistant) and choose GIVE A NAME. The
**naming screen** is the battle layout without the fighting: they stand where a foe would, their
naming rule is the weak point (a DRINK for the innkeeper, something SWEET for the beekeeper, a
FLOWER, a GAME or TOY, a FOOD, something in SPACE) and NAME gives them the word, for good. Names are
unique. Until the lab scene is over, the village is the whole world.

**The lab**: once everyone is named, the professor is found under attack by a jelly. It is your
first fight (a gentler jelly), and it always ends in a binding (a binding word that misses a rule
just tries again). The jelly is tamed, takes the binding word as its name, and **follows you on the
map** from then on. The professor sends you east to practise, then north to Honey Hill.

**The village**: the inn (the innkeeper's tea and a nap restore HP and save), the Word Lab, the
baker's cottage, a locked house with someone napping inside, villagers, signs, a mailbox, a lily
pond. Outside the village are three wild areas where critters hide in the long grass; when one
notices you (**!**) it hops after you and a battle starts on contact:
- **Mossy Glade** (east): mossy slimes, a jelly, and the **Lanternmoth**: a moth that forgot what it
  was while circling a picnic lantern. It floats among the fireflies; when it winds up to bite its
  lantern flares, and a word cast then (a parry) fills the BIND bar twice as fast
- **Honey Hill** (north, the beekeeper opens the path once a mossy slime is beaten): the boss waits on top
  (beat her without binding her and she zooms off to roam the Mossy Glade, back on every visit, until you bind her)
- **Drizzle Dell** (south, opens after the bee queen: until then the gardener stands on the road
  and promises to lend you a brolly once the queen is calmed): a little rain cloud got stuck over it, so it is always raining: puddles to
  splash through, rain in the battles too. It is a branching route down through dripping woods: two trails,
  west and east, joined by crossings. Long grass blocks one side or the other on each stretch, so a
  careful path avoids some of it, but not all (the way in, a stretch where both sides are overgrown,
  and the way out to the flooded stream). The only way on is an old stone causeway over the stream,
  and the Nameless fisherman stands right beside it: you cannot cross without him seeing you.
- **The City Gate** (south of Drizzle Dell, over the causeway): the road skirts the city wall to a
  little square before the gatehouse. The gate is shut and the board over it is blank (the city has
  lost its name too), with RAZZ's scrawl across it. The city itself is for later. No jellies here: spotcaps who love the wet, and two new critters:
  - the **Teacup Snail**, which crawled into a picnic teacup to keep dry. It crawls slowly on the
    map and bites rarely (every 13.5 s) but hard (16–21), with a long 2.2 s wind-up that is easy to parry
  - the **Puddle Frog**, which sat in a puddle so long it forgot it wasn't one. It hops high and
    bites often (every 6.4 s) but light (6–9), with a short wind-up, so there is less time to think

**The Nameless**: people who gave their names up, so the Erasure would have nothing left to take.
They look like a pencil drawing nobody coloured in: outlines and bare paper. Each one watches a line
in front of them; step into it and a **!** pops up and they walk up to you. Then one continuous
fight: they stand in it themselves, call out, and pull back to send out a spellkin; when it falls they
step straight back in and send out the next. Someone else's spellkin can't be bound (no BIND bar), Wren's
HP carries on from one to the next, and there is one results screen at the end. Beat them all and
you give the Nameless one a name, under their own rule: the colour floods back up through them, and
from then on they are themselves. Lose, and they will be waiting to try again. The first is an old
fisherman at the end of Drizzle Dell, by the flooded stream, with a Puddle Frog and a Teacup Snail
(name him with a WATER word).

**RAZZ, the rival**: a loud, rude, cheerful troublemaker who sleeps in the locked house with the
NAPPING sign. The first time you head down the south road after the bee queen, he bursts out and
slams into you. You go to give him a name, but he named himself (RAZZ: to tease), and he has bound
and named his own spellkin: BONK the Spotcap and KABOOM the Lanternmoth. He wants a battle (one
continuous fight, like the Nameless, but he is in full colour and his spellkin go by his names). Win
or lose, he tears off south to name everything first, and is not seen again for now; his door has a
note on it.

**Debug starts**: the title screen's small DEBUG button starts a fresh save at a point in the story
(the lab ambush; the Mossy Glade with 1 spellkin; Honey Hill with 2; after the bee queen with 3, RAZZ
next; Drizzle Dell with 3 plus 1 in storage; at the fisherman; at the city gate with 3 plus 2 in
storage), with the right flags, named and levelled spellkin and Wren's level.

**Naming the village**: when you come home after the bee queen, everyone gathers on the green and
asks you to name the village, the old way: two words joined into one, a NATURE word and then a PLACE
word (land or water). PETAL + BROOK makes PETALBROOK; MOSS + DALE, STAR + FORD... From then on the
sign, the map and the professor use it.

Your HP carries over between battles; losing wakes you at the inn. Battles give EXP; levels come
slowly (80 EXP for the first, 50 more for each after) and each adds +5 max HP plus a small perk (even
levels: your spellkin's themes hit a little harder, ×1.5 → ×1.55 and on up to ×2.0; odd levels from 3: a
0.05 s longer parry window) and plays a short level-up scene. Species are **???** until you bind
one: fill the BIND bar by fighting (every word helps; overloads, parries, long and rare words help most), then land one word that obeys a full stack of rules (three, for the critters around Petalbrook) when it falls, and that word
becomes its name in a naming ceremony (the critter reacts to the word you chose). Each species is bound once: after that a full BIND bar is bonus EXP. Stuck for a word on the binding screen? SKIP, and it is simply beaten. Progress (position, HP, flags, names) is saved in `localStorage`.

## Development

Add `?skipintro=1` to the URL and choose BEGIN to skip the opening (you are WREN, everyone is named, the lab scene is done); the older browser tests use it.

```sh
bash data/fetch_data.sh && python3 data/build_lexicon.py   # word data (see data/README.md)
python3 tools/build.py                                      # src/ -> index.html (single file)
```
`src/index.html` is the same game unbundled (open it directly while editing).

| Test | What it checks |
|---|---|
| `node tests/bot.js 30` | headless fights with expert / skilled / casual / idle player models for every foe: win rates, fight length, parries, overloads; fails on any dead-end stack or if the idle player wins |
| `node tests/play.js <dir>` | real page at 390×844: title → overworld → a fight played by an in-page bot through the real input path → results → back to the map → menu → an idle fight that must be lost → wake at home; fails on console errors or network requests |
| `node tests/shot_game.js <dir> jelly\|moss\|king` | screenshots at 360×640, 390×844, 1280×800: typing, windup, parry, overload |
| `node tests/difficulty.js 1000` | builds 1,000 rule stacks per foe the way fights do; at each depth counts well-known answers (top ~18k forms, or known clear members under a meaning rule) and measures findability (answers ÷ what the stack's best one or two cue rules bring to mind); prints the hardest stacks with answers; fails if any stack drops below the foe's `minKnown` / `minDensity` floors |
| `node tests/mechanics.js` | stun, rules untouched by bites, length judged against the rules, pushback, overload, bind meter, double-letter rules, binding stacks |
| `node tests/dpad.js` | presses every on-screen D-pad button twice with real touch input: Wren moves the right way each time and no button shifts |
| `node tests/nameless.js <dir>` | the Nameless fisherman: an uncoloured sketch on the map, spots Wren (!) and walks up; one continuous fight (he calls out, sends a frog, steps back in, sends a snail; HP carries over; no BIND bar or binding; one results screen); naming him (a water word; TEAPOT refused) colours him back in; he never challenges again |
| `node tests/party.js <dir>` | the party: the bar (lead follows you, tap-to-swap, reserves), the lead fights with its ★theme (badge while typing, ×1.5 hit), KIN tags in from a menu and rouses the foe, the tagged-in one says its fitting name, faints hand over down the party to Wren alone, Wren falling sends everyone to the inn healed, a win keeps the fighter's HP |
| `node tests/debug.js <dir>` | every DEBUG start loads its map with the right party, levels and story flags, without errors |
| `node tests/rival.js <dir>` | RAZZ: the sleepy house locked and snoring; after the bee queen, heading south he bursts out and slams into Wren; he named himself; the fight opens with him (full colour, no BIND), then BONK and KABOOM by his names; one results screen; he runs off south; his note on the door; he never comes back |
| `node tests/route.js` | Drizzle Dell's branching route: everything reachable; a careful player must pass within notice range of 3 of its 6 long-grass patches and can avoid the other 3 |
| `node tests/world.js <dir>` | overworld walkthrough: village, a door, Prof. Fennel, the meadow, a roaming jelly starts a battle, return, menu, a nap at Gran's (40 → full HP), the hill path, the boss |
| `node tests/intro.js <dir>` | the opening end to end: the professor's story and the rabbit, naming yourself (four letters; three refused) and the professor (NATURE; a non-nature word refused), the wild closed, naming all six townsfolk through their naming screens (a taken name refused), the lab ambush, the tutorial binding (a miss retries), the jelly following you, the wild open, the blank village sign, and naming the village after the bee queen (two words joined; word 1 must be nature) |
| `node tests/bind.js <dir>` | binding flow in the browser: ??? names, the one-chance screen, typo keeps the chance, the naming ceremony and its card, bonus EXP instead of a second binding, SKIP, the level-up scene and its perk, the FRIEND button lighting up and helping once, slip-away |
| `node tests/audio.js` | every song, SFX and jingle produces signal; mute is silent |
| `node tests/shot_preview.js <dir>` | sprite preview page renders without errors |

Generated art: the battle sprites for Wren and the critters (pink bunny jelly, Spotcap the
grumpy mushroom, the Bee Queen, the Lanternmoth, the Teacup Snail, the Puddle Frog) were made with PixelLab (base sprites with `create-image-pixen`,
motion with `animate-pixminimax`). Sources, prompts and seeds are in `art/`;
`python3 tools/import_art.py` quantizes them to shared palettes and packs them into
`src/gen/art_data.js` (then run `tools/build.py`). `art/manifest.json` maps generated frames to
in-game animations. Check PixelLab's terms for commercial use before shipping.

Procedural art: `preview/sprites.html` shows every sprite frame at 8x; `node tools/sheet.js jelly out.png 8`
renders contact sheets without a browser. See `DESIGN.md` for architecture, palette and the art
pipeline.
