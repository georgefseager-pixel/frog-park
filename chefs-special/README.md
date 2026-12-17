# Chef's Special (working title)

A cute 3D tofu-restaurant sim with a dark secret. Built one phase at a time from the game design
document; choices made along the way are in `DECISIONS.md`.

**Current phase: 6 (day mode).** Phases 0 to 5 are done.

## How to run it
Double-click `index.html`. No internet needed.

| Action | Keyboard | Controller | Phone |
|---|---|---|---|
| Move | W A S D / arrow keys | Left stick or D-pad | Drag a thumb anywhere |
| Dash (uses stamina) | Hold Shift | Hold X or right trigger | Hold the Dash button |
| Use: press to hide, drop or load the van; hold to take, pick up or drive home | E or Space | A | Use button |
| Look around | Click the game, then move the mouse (Esc lets go) | Right stick | Drag on the right side of the screen |
| Zoom in / out | Mouse wheel | | Pinch with two fingers on the right side |
| Show / hide debug panel | F1 | | Debug button |
| Freeze AI (civilians stop walking) | F2 | | |
| End the night / close the restaurant now (debug) | N | | End button |
| New night (and a new city) | R | | Reset button |
| Wipe the save (debug) | K | | |

## The loop
Night → day → night. The game opens on a night. Whatever you drive home with goes in the pantry;
press **Open the restaurant** on the results card and the day begins. When the day is done, press
**Head out tonight**. Money, the pantry and the day count are saved in the browser (K wipes them).

## The day (Phase 6)
You run a **tofu restaurant**. Tofu never runs out, so every order can always be cooked. But each
dish has one or two **flavour slots**, and filling them from the pantry (Sweet from rabbit, Rich
from duck, Mild from sheep, Gamey from fox, Savoury from pig, Zesty from frog) turns it into a
**Chef's Special**, which is what customers really pay and tip for.

You walk the restaurant yourself, with the same controls as at night (stick or W A S D, Use, Dash).
Use always does the nearest useful thing, and says what that is.

1. **Take the order.** A customer sits down and calls you over (a yellow "Order!" label hops over
   the table). Walk up and press Use. If you take too long they leave.
2. **Chop** at the chopping board: tap (or Space) as the knife crosses the bright mark, five times.
3. **Stir** at the stove: go round and round the pot at a steady pace (drag, or roll W A S D).
4. **Plate up** at the pass: drag each piece on to its outline. The plate then waits on a mat on
   the pass (three mats: if they are all full you can't plate another).
5. **Carry it out.** Pick the plate up (from either side of the pass) and take it to the table
   with the same number. One plate at a time.
6. **Clear the table.** When they've eaten they leave coins by the plate. Walk up and press Use
   to pocket them. Nobody can sit at a table until it's cleared.

- Tickets on the left show each order you've taken: table number, dish, what's in it, which step
  it is waiting for, and the customer's patience. ★ marks a full Chef's Special; a dashed "tofu"
  chip is a slot you have nothing for.
- Labels float over the room: table numbers with patience bars, green labels on a station that has
  something waiting, "Take to 2" on a finished plate. A label for something off screen sits at the
  screen edge in its direction.
- You can have several orders on the go and do the steps in any order you like: take three
  orders, chop them all, and so on. The world doesn't stop while you cook.
- How well the three steps went sets the price (and the stars). A good Chef's Special served
  quickly earns a tip; plain tofu never does.
- A customer whose patience runs out walks off, and whatever was cooked for them is binned.
- The doors are open for three and a half minutes; the day ends when the last customer has gone.
  **Close early** shuts the doors now. Coins still on tables at closing are swept up for you.

The restaurant is one building from the start: a kitchen along the back (chopping board, stove,
pantry, the pass) and a dining room with three tables. The pale outlines on the floor are empty
slots for four more tables and two more pieces of kitchen equipment (Phase 7).

For testing: add `?day` to the address to open straight into a day with a sample pantry. N closes
up (or ends the night), K wipes the save. Dishes are in `data/dishes.js`, the building in
`data/restaurant.js`, and every day-mode number in the `day` block of `data/tuning.js`.

## Progress (Phase 7)
After each day's summary comes the **shop**, then the night. Three tabs:

- **Night kit:** bigger van (6 → 8 → 10 → 13), strong arms (carrying slows you less), dash
  stamina, quick paws (faster takes), soft slippers (quieter), free samples (call out more often
  and further).
- **Restaurant:** more tables (up to seven inside), sharper knives (fewer chops), hotter stove
  (shorter stir), a steamer and a grill (each puts a set of two-flavour dishes on the menu: until
  you own one, customers only order one-flavour dishes), decor (customers wait longer and tip
  more), staff (a busser who clears tables, then a waiter who takes orders you haven't reached),
  and the patio (a side door and two outdoor tables).
- **Where tonight:** pick the district. **Harbour Side** opens once you have come home from four
  nights (being caught doesn't count). It has three new species (Goat: Tangy, Raccoon: Smoky,
  Deer: Earthy) and six new dishes, streets that are mostly alleys, yards and warehouses, and
  three patrols: an ordinary one, a **runner** (pale blue cap, quick) and a **torch patrol**
  (yellow cap, sees 60% further: its cone on the ground is visibly longer).

**Stars.** Each night that doesn't end in being caught is scored out of three: one star for
filling about two thirds of the van, one for never being noticed, one for driving home with 45
seconds or more left. Each star is worth 6 coins. A **clean sweep** (full van, nobody ever
alerted) pays 60 more.

**Nights get harder.** Every second night adds an animal to the streets (up to 6 more), everyone
sees 2.5% further per night (up to 30%), and after 5 and 10 nights an extra patrol joins.

More tables bring customers in faster. Everything bought is saved; K wipes it. For testing, M (or
the +Coins button) gives 200 coins. Costs and effects are in `data/upgrades.js`, districts in
`data/districts.js`, stars and escalation in the `progression` block of `data/tuning.js`.

## The minimap
At night a round map sits in the corner (top right; top left on a phone). It is centred on the
otter and turns with the camera, so up on the map is the way you are looking. It shows buildings,
rooms and their doorways, hiding spots (mint dots), animals (cream; yellow when suspicious, red
when alarmed, with a tick for the way they face), police (blue ring), bodies and stains. The van
(V) and anyone alarmed stay pinned to the rim when they are off the map. The rim goes red while
you are chased. It replaces the edge-of-screen arrows (`arrows.enabled` in `data/tuning.js`
brings those back; the map's numbers are in the `minimap` block).

## The city (Phase 5)
Every night is a new city block, made up from a seed number (shown in the debug panel). It is a
grid of 3 or 4 lots by 2 or 3, with streets between, and each lot is one of nine kinds, turned
and mirrored at random:

| Lot | What's there |
|---|---|
| Tower | One big building, sometimes with a corner nook. Doorways and bins to hide in. |
| Alleys | Two or four buildings with dark alleys between. Bins, doorways, no lamps. |
| Park | Grass, trees, bushes to hide in, benches along two paths, sometimes a pond. |
| Plaza | A fountain, benches, lamps and people standing about. Bright and busy. |
| Market | Two rows of stalls with stallholders behind the counters and a quiet lane round the back. |
| Hedge garden | Two rings of tall hedge with gaps in different places and a bench in the middle. |
| Car park | Cars you can see over, vans you can't. |
| Shop (indoors) | A room you walk into; the roof lifts off while you're inside. A store with tall shelves and a shopkeeper, a cafe with tables and stools, or a warehouse with crates and a back door. |
| Yard | A fenced yard of crates and pipes with a gate at each end. |

There is always at least one shop, one park and one plaza. Trees, bins, benches and parked cars
line the streets. The van waits on the southern street; a mint **V** arrow points back to it once
you wander off.

Not everyone walks about. About a quarter of the animals **sit** (benches, cafe stools) and about
a third **stand** at a spot (stallholders, shopkeepers, shoppers, loiterers). Sitters and
loiterers move to another spot now and then. Disturb one and it goes back to its spot afterwards;
creep one out and it leaves its spot for the night.

Walls, hedges, fences, shelves, vans and tall crates block sight (yours stays above them, theirs
doesn't). Counters, cars, benches and low crates don't.

To try a particular city add `?seed=123` to the address. `?block=fixed` loads the old hand-made
test block from `data/block.js`. Everything the generator uses is in `data/generator.js`.

## A night (Phase 2)
Five animals wander the block: random species each night, told apart by colour and one feature
(rabbit ears, duck bill, sheep wool, fox ears, pig snout, frog eyes). You have 4 minutes.

1. Get within reach of one and **hold Use** until the ring fills (1 second; quicker from behind).
   Let go early and it shakes itself and walks on.
2. Splat. It flops over as a body and leaves a stain.
3. **Hold Use** by the body to pick it up. You walk slower and can't dash. Press Use to drop it.
4. Carry it to the van and **press Use** to load it.
5. The night ends when the timer runs out, or when you **hold Use** at the van, empty-handed,
   to drive home. Whatever is in the van is your haul. All five is a clean sweep.


## Being seen (Phase 3)
Everyone has a **vision cone** drawn on the ground, cut off by walls. Cream means calm, yellow
with a **?** means suspicious, red with a **!** means alerted or chasing. What they notice:

| What | Effect |
|---|---|
| A take, while it happens or just after | Instant: a civilian is alerted, an officer chases |
| You carrying a body | Fills their awareness in under a second |
| A body on the ground | Fills it about as fast; they don't know it was you |
| A stain (within 5 m) | They walk over to look. A civilian who gets there is alerted |
| You dashing within 6 m, in view | Fills slowly (about 2 seconds) |
| Noise: a take (3 m) or dashing (5 m) | They turn to look; an officer comes over |

- **Civilians:** suspicious ones stop and stare. An alerted one runs to the nearest
  officer and raises the alarm when it gets there, unless you take it on the way. Then it leaves.
- **Alarms** add heat: the nearest officer comes to investigate, faster each time, and the
  second alarm brings another patrol.
- **Police** walk a fixed route. If they see you take, carry or keep dashing, they **chase**:
  faster than you walk, slower than you dash. If one touches you, you're **caught** and the
  night's haul is lost. Break their line of sight and they search where they last saw you,
  then give up. Hiding works only if no chasing officer watches you do it.
- **Escape:** while chased, hold Use at the van to get away with what's already in it.
- **Clean sweep** now also needs nobody to have been alerted all night.

## Tools (Phase 4)

- **Call out:** press Q (pad Y, or the Call button on a phone). Trusting animals nearby come
  over and follow you for about 12 seconds (until you hide or get too far ahead); others refuse, and anyone already suspicious of you hurries away. Fewer come after
  each alarm. Police who hear it come to look.
- **Stash a body:** while carrying, press Use next to an empty bin or bush. Nobody can see it
  there. Hold Use at the spot to take it back out. You cannot hide in a spot with a body in it,
  and anything still stashed when the night ends is lost.
- **Clean up:** hold Use next to a stain for 2.5 seconds to scrub it away. Being watched while
  you scrub looks suspicious.
- **Hide:** the Hidden tag turns red ("They saw you hide!") if an officer watched you get in.

- **Arrows at the screen edge** point at nearby people you cannot see: cream = calm, yellow ? =
  suspicious, red ! = has seen you. Blue rim = police.

## Third-person camera

The camera sits behind the otter and you turn it. Movement is relative to where the camera
looks. Left alone while you walk, it drifts round behind you. With a wall behind you it swings up to
look over the otter's head, then comes in a little; it eases back out afterwards. It also
widens when you dash, leans in during a take, drops low when you hide, and the screen edges
darken with a heartbeat when someone is starting to notice you. On a phone the joystick is the
left side of the screen.

## Folders
- `data/`: every tuning number (`tuning.js`), the city generator's settings (`generator.js`), species, upgrades, districts. Change a value and refresh.
- `js/`: one small file per system (`input`, `save`, `player`, `world`, `blockgen`, `restaurant`, `orders`, `minigames`, `day`, `nav`, `perception`, `hiding`, `civilians`, `police`, `actions`, `effects`, `night`, `camera`, `hud`, `debug`, `main`).
- `lib/`: Three.js.
- `models/`: the otter and its animations (`.glb`, plus the `.js` copies the game loads).
- `art/`: `style_anchor.png` and concept images. `prompts/`: the exact prompts used.
- `assets/manifest.json`: every generated asset, its prompt and approval status.
