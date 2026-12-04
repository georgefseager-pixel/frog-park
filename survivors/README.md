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

- **Move:** drag anywhere on the screen (a joystick appears under your thumb). Keyboard: WASD /
  arrows. A gamepad's left stick also works.
- **Attack:** automatic. Every weapon fires on its own timer.
- **Pause:** the ❚❚ button (or Esc / P). The game also pauses if you switch apps.
- **Goal:** survive 15 minutes.

## The loop
- Enemies pour in from just off-screen, more and tougher as time goes on. Your weapons fire on their own.
- Killed enemies drop **experience gems** (blue → green → red as they get bigger). Walk near
  them to pull them in. Fill the bar to **level up** and pick one of 3 upgrades (sometimes 4):
  a new weapon, a new passive item, or a level for one you already have.
- Up to **6 weapons** (max level 8) and **6 passive items** (max level 5).
- **Elites** (Cino, every minute from 2:00) and **bosses** (Rhubarb at 5:00, Peppermint at
  10:00, Friggle Fraggle at 14:00) drop a **treasure chest**, which levels up things you already
  have. A yellow arrow at the edge of the screen points to chests you can't see. Bosses stop,
  flash, and then charge at you, and each has a trick of their own (see the frogs below).
- **Events:** swarms fly straight across the screen; rings of carol singers spawn all around you
  and close in.
- Some frogs shoot back (water spit, peppermint sweets). A bomb pickup clears those too.
- **Floor pickups** (rare drops): heart (+30 health), magnet (pulls in every gem), bomb (kills
  everything on screen).
- Enemies that fall far behind get moved back to the edge of the screen, so the pressure stays on.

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

- **Outfits are earned.** Rae starts with First-Aid, Party and Just Rae. Willow appears once any outfit of
  hers is unlocked (Dr Willow: survive 5 minutes), and Flopsy the same way (Flopsy Flora: survive
  10 minutes). Locked outfits show as silhouettes with the goal underneath. Willow's Sticking Plasters and
  Flopsy's Ball of Wool only turn up in level-up cards once Dr Willow / Flopsy Flora are unlocked.
- **Sticker Book** (from the title screen): every outfit and how to earn it, the toy-evolution recipes,
  the Frog Book, and lifetime stats. It also has a **"Dress-up mode"** switch that unlocks every outfit at once (for
  playing without the grind), and a button to wipe all progress.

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

- **Frog Book** (the "Frogs" tab of the Sticker Book): a page for each of the 12 frogs, in the order
  they turn up. Each starts as a silhouette with a hint of when it appears. The first time you defeat
  one, a pop-up says it's new in the Frog Book (+10 shiny buttons) and its page fills in with its picture, a
  short bio, health, speed, bite and when it shows up. The results screen lists any new frogs from that
  run. Each frog also earns up to 3 stars for how many you've defeated across all runs: 10 / 100 / 1,000
  for regular frogs, 1 / 10 / 50 for Cino, and 1 / 3 / 10 for bosses. Bios and star counts are
  `BESTIARY` and `BESTIARY_STARS` in `js/data.js`.
- **Grumpy Mode** (appears on the title screen after your first 15-minute win): frogs have 60% more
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
| First-Aid Rae | her black tee with a red cross | Cuddle Zone | heals 0.4/s, +10% area | done |
| Party Rae | pink polka-dot party dress | Button Blaster | weapons fire 10% faster | done |
| Just Rae | no clothes, just fluff | Carrot Darts | 15% faster movement | done |
| Boss Rae | blue suit and red tie like Friggle Fraggle | Paper Planes | +15% experience | done |
| Clown Rae | white face paint, red nose, pom-pom buttons | Pom-Pom Parade | effects last 20% longer | done |
| Sleepy Rae | pale-blue pyjamas and a nightcap | Pillow Fight | +1 armor, +20 health | done |
| Fairy Rae | sparkly wings, a tutu and a star wand | Wishing Stars | +10% damage | done |
| Froggy Rae | a frog onesie, to blend in (it doesn't work) | Bubble Bath | +40% pickup range | done |

An outfit marked `soon: true` stays hidden until its sprite sheet exists. Each outfit is a PixelLab
"state" of Rae's character (`create-character-state` with a written description of the new
clothes), so it is the same bunny in all 8 directions, then given the same template walk
(`template_action: walking`) facing south, south-east, east, north-east and north; the other
three directions are mirrored. About $0.13 of PixelLab credit per outfit. All outfits are states of Rae's character
`12c1fcf3-dbe5-442b-a6db-2c05cb13f7f8`, so they download together from that group.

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
`RAE` in `js/data.js`. The PixelLab character id is `12c1fcf3-dbe5-442b-a6db-2c05cb13f7f8`, so
more animations (idle, hurt, attack) can be added to the same character later.

## Willow
Willow is the second bunny: a pale grey fleece rabbit, a bit smaller and slimmer than Rae, and a
doctor (she'll tell you). Pick her with the **Rae | Willow** tabs on the title screen. She plays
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

Her art is made the same way as Willow's: a written description to `create-character-v3`
(seed 7070), outfits as states of that character, the template walk. Sheets are `art/flopsy*.png`.
PixelLab character id `fbdd02dd-4bd7-4db8-83f5-83f20a7aa8dc`.

## The frogs
Inspired by a real collection of plush frogs. All drawn with PixelLab from written descriptions,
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
| **Friggle Fraggle** | sage green, navy business suit and red tie; the main frog | final boss at 14:00; keeps calling in Tiggle Taggles as his office staff, and charges |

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
 Sheet layout and sizes: `art` on each frog in `js/data.js`.

## Weapons
The bunnies fight with whatever is in the toy box. All drawn in code (`TOY` in `js/sprites.js`); the
same drawings are the icons on the cards and in the HUD.

| Weapon | What it does |
|---|---|
| **Pillow Fight** | a fluffy pillow whump to the side, through everything, feathers flying |
| **Button Blaster** | pings coloured sewing buttons at the nearest frog |
| **Carrot Darts** | flings carrots the way Rae is moving |
| **Pom-Pom Parade** | fluffy pom-poms circle Rae for a few seconds |
| **Cuddle Zone** | a pink ring of hearts; frogs inside keep getting squished |
| **Paper Planes** | folded notepaper planes looped high over the crowd, swooping through several frogs |
| **Wishing Stars** | sleepy little stars fall on random frogs on screen and burst |
| **Bubble Bath** | lobs bottles of bubble bath that leave bubbly puddles |
| **Sticking Plasters** | slaps plasters on the nearest frogs; they keep stinging for a few seconds |
| **Ball of Wool** | a ball of wool that bounces from frog to frog, unravelling a strand of yarn behind it |

## Passive items
Grumpy Face (damage), Patches (armor), Extra Stuffing (max health), Cup of Cocoa (healing),
Sugar Rush (cooldowns), Long Ears (area), Bunny Hop (move speed), Bedtime Story (duration),
Double Trouble (+1 projectile), Fridge Magnet (pickup range), Gold Star (experience).
The heal option when everything is maxed is a Cookie.

## Tuning
Everything numeric is in `js/data.js`: weapon stats and what each level adds, passives,
Rae's starting kits, enemy stats, the wave table (which enemies, how many per second, minimum on screen),
events, the 15-minute win time, the enemy cap (420), and the XP curve.

Testing shortcut: `index.html?t=300` starts a run 5 minutes in.

## Files
- `js/data.js`: all the numbers (see above), plus evolutions, Sewing Box upgrades, outfit unlock rules and the Frog Book
- `js/save.js`: saved progress: buttons, upgrades, lifetime stats, unlocked outfits, frogs spotted
- `js/game.js`: game state, main loop, player, levelling, drawing the world
- `js/weapons.js`: what each weapon does, projectiles and damage zones
- `js/enemies.js`: spawning (waves and events), chasing, crowding, damage, bosses, hit effects
- `js/pickups.js`: experience gems, hearts, magnets, bombs, chests
- `js/ui.js`: menus, HUD, level-up cards, chest, pause and results screens, Sewing Box, Sticker Book
- `js/sprites.js`: loads Rae's and the frogs' sprite sheets; the remaining placeholder art is drawn in code and cached as images
- `art/`: PixelLab sprite sheets for Rae and the frogs
- `js/input.js`: touch joystick, keyboard, gamepad
- `js/audio.js`: placeholder sound effects (made in code)
- `js/util.js`: helpers and the spatial grid used for fast collision checks
