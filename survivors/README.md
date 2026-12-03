# Survivors (working title)

A mobile-first "survivors"-style game (bullet-heaven / horde survival), separate from the
Lilypad Park game in the folder above. Plain HTML5 canvas + JavaScript, no dependencies, works
offline. **All art and sound are placeholders**: theme still to be decided.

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

## Survivors
| | Starting weapon | Bonus |
|---|---|---|
| Knight | Cleaver Slash | +1 armor, +20 health |
| Mage | Spark Bolt | weapons fire 10% faster |
| Ranger | Throwing Knives | 15% faster movement |
| Druid | Thorn Aura | heals 0.4/s, +10% area |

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
characters, enemy stats, the wave table (which enemies, how many per second, minimum on screen),
events, the 15-minute win time, the enemy cap (420), and the XP curve.

Testing shortcut: `index.html?t=300` starts a run 5 minutes in.

## Files
- `js/data.js`: all the numbers (see above)
- `js/game.js`: game state, main loop, player, levelling, drawing the world
- `js/weapons.js`: what each weapon does, projectiles and damage zones
- `js/enemies.js`: spawning (waves and events), chasing, crowding, damage, bosses, hit effects
- `js/pickups.js`: experience gems, hearts, magnets, bombs, chests
- `js/ui.js`: menus, HUD, level-up cards, chest, pause and results screens
- `js/sprites.js`: the placeholder art (drawn in code, cached as images)
- `js/input.js`: touch joystick, keyboard, gamepad
- `js/audio.js`: placeholder sound effects (made in code)
- `js/util.js`: helpers and the spatial grid used for fast collision checks
