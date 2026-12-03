# Rae Rabbit vs the Frogs (working title)

A mobile-first "survivors"-style game (bullet-heaven / horde survival), separate from the
Lilypad Park game in the folder above. Plain HTML5 canvas + JavaScript, no dependencies, works
offline.

**Theme:** Rae Rabbit, a well-loved plush bunny, fighting off an army of plush frogs. Rae and
the first four frogs are pixel art from PixelLab (see below); the rest of the enemies, the
weapons, pickups and sounds are still placeholders.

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
- **Elites** (big gold brutes, every minute from 2:00) and **bosses** (5:00, 10:00, 14:00) drop
  a **treasure chest**, which levels up things you already have. A yellow arrow at the edge of the
  screen points to chests you can't see. Bosses stop, flash, and then charge at you.
- **Events:** swarms fly straight across the screen; rings of enemies spawn all around you.
- **Floor pickups** (rare drops): heart (+30 health), magnet (pulls in every gem), bomb (kills
  everything on screen).
- Enemies that fall far behind get moved back to the edge of the screen, so the pressure stays on.

## Rae Rabbit
Rae is the hero. She walks in 8 directions with an 8-frame walk cycle, and stands still facing
the last way she moved. Before each run you pick her starting weapon, each with a small perk:

| Starting weapon | Perk |
|---|---|
| Cleaver Slash | +1 armor, +20 health |
| Spark Bolt | weapons fire 10% faster |
| Throwing Knives | 15% faster movement |
| Thorn Aura | heals 0.4/s, +10% area |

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

When a frog is defeated it bursts into fur-coloured fluff and white stuffing.

Still placeholders, planned: **Fig** (rainbow, fast; replaces the cyan wisp), **Cino** (latte-themed
golden swirl frog; the elite), and the bosses **Rhubarb** (royal guard, 5:00), **Peppermint**
(gingerbread, 10:00) and **Friggle Fraggle** (the main frog, in a suit; the final boss at 14:00).
Later: **Chriggle Chraggle** (Christmas jumper), **Princess** (pink pyjamas) and
**Mermiggle Mermaggle** (sparkly lime green, mermaid tail).

PixelLab character ids: Tiggle Taggle `e3c2eac7-d9c4-481c-871f-3c1b108b9c62`, Fraggle Friggle
`55c4149c-6ce4-4760-af62-3f3479ea4e42`, Tilly Tealbottom `9d2d6670-5ac7-4d40-8ea0-702157a50d1d`
(Frighead is a single image). Sheet layout and sizes: `art` on each frog in `js/data.js`.

## Weapons
Spark Bolt (shoots the nearest enemy), Throwing Knives (thrown the way you're moving),
Cleaver Slash (side slash through everything), Orbit Stones (circle around you for a few
seconds), Thorn Aura (constant damage field), Hurl Axe (big arcs, passes through several enemies),
Storm Call (lightning on random enemies on screen), Acid Flask (damaging pools).

## Passive items
Power (damage), Plating (armor), Vitality (max health), Regrowth (healing), Haste (cooldowns),
Reach (area), Swiftness (move speed), Persistence (duration), Multishot (+1 projectile),
Attractor (pickup range), Wisdom (experience).

## Tuning
Everything numeric is in `js/data.js`: weapon stats and what each level adds, passives,
Rae's starting kits, enemy stats, the wave table (which enemies, how many per second, minimum on screen),
events, the 15-minute win time, the enemy cap (420), and the XP curve.

Testing shortcut: `index.html?t=300` starts a run 5 minutes in.

## Files
- `js/data.js`: all the numbers (see above)
- `js/game.js`: game state, main loop, player, levelling, drawing the world
- `js/weapons.js`: what each weapon does, projectiles and damage zones
- `js/enemies.js`: spawning (waves and events), chasing, crowding, damage, bosses, hit effects
- `js/pickups.js`: experience gems, hearts, magnets, bombs, chests
- `js/ui.js`: menus, HUD, level-up cards, chest, pause and results screens
- `js/sprites.js`: loads Rae's and the frogs' sprite sheets; the remaining placeholder art is drawn in code and cached as images
- `art/`: PixelLab sprite sheets for Rae and the frogs
- `js/input.js`: touch joystick, keyboard, gamepad
- `js/audio.js`: placeholder sound effects (made in code)
- `js/util.js`: helpers and the spatial grid used for fast collision checks
