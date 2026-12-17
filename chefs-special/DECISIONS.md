# Decisions

Choices made while building that the design document left open. Newest phase last.

## Phase 0

1. **Engine: Three.js in the browser** (not Godot). This repository is already a set of browser
   games that open by double-clicking `index.html`, Godot was not available in the build
   environment, and a browser build can be run and tested automatically after every change.
   Target platform: desktop browser (PC first). Easy to revisit: nothing engine-specific has
   been built yet.
2. **Location:** the game lives in its own folder, `chefs-special/`, next to the other games.
3. **Three.js is bundled** (`lib/three.min.js`, version 0.147, MIT licence) rather than loaded
   from the internet, so the game runs offline.
4. **Data files are `.js`, not `.json`** (`data/tuning.js` and so on). Each is one plain data
   object. Browsers refuse to read `.json` files from a double-clicked page, and keeping
   double-click-to-play seemed worth more than the file extension. No tuning value is
   hard-coded elsewhere.
5. **Camera: fixed tilted top-down** that slides after the player and never turns (open
   decision 2). Height, distance and smoothing are in `data/tuning.js`. Lowered and brought closer after
   the first playtest (now 4.5 m up, 8.5 m back, about 28° above the ground) to see the otter better.
6. **Input: keyboard primary**, controller also supported from the start (open decision 6).
7. **Open decisions 3 and 4:** taking the document's defaults (every civilian is takeable and
   can witness; getting caught costs only the night's haul).
8. **Extra tuning values** not in the document's table, with first-guess numbers: player
   acceleration 30 m/s², turn speed 720°/s, capsule radius 0.4 m and height 1.4 m, take from
   behind multiplier 0.6.
9. **Image model:** `gpt-image-2.6-sunburst`, 1024 × 1024, high quality. Two otter candidates
   are in `art/concepts/`; candidate B is provisionally saved as `art/style_anchor.png`,
   **awaiting approval**.
10. **Touch controls** (not in the document) so the game can be playtested on a phone: drag a
    thumb anywhere for a joystick, plus on-screen Debug / Freeze AI / Reset buttons.
11. **Otter model brought in early** (the document saves art for Phase 8) because it was asked
    for to judge the style anchor in game. Made with Meshy image-to-3D from otter B. It was then
    rigged with Meshy's auto-rig (a standard two-legged skeleton) and uses Meshy's stock walk and
    idle animations, blended by speed; a run animation is saved for dash in Phase 1. The capsule remains as the fallback: set
    `player.model` to `""` in `data/tuning.js`.
12. **Models are stored twice:** the `.glb` and a generated `.js` copy the game loads, for the
    same double-click reason as the data files.
13. **Zoom** (not in the document, asked for in playtest): pinch or mouse wheel glides the camera
    between the close, low view and the original high view. Both ends are in `data/tuning.js`.
14. **Idle:** Meshy's stock idle looked around and fidgeted, which read as weird on this
    character. It is now one calm standing pose (head up, facing forward) with gentle breathing
    done in code. Breathing speed and amount are in `data/tuning.js`.
15. **Default zoom** is 35% of the way out from the close view (`camera.startZoom`).

## Phase 1

1. **Phase 0 signed off:** Three.js in the browser and the otter (candidate B) are approved.
2. **One hand-made block** in `data/block.js` (46 m × 40 m), used until the Phase 5 generator.
3. **Dash is hold-to-run.** Stamina (2 s) drains while dashing, starts refilling 0.6 s after you
   stop and takes 4 s to fill. If it runs out you can't dash again until 0.4 s worth is back
   and you've let go of Dash (the bar turns red). The refill numbers are first guesses.
4. **Hiding:** press Use within 1.5 m of a spot. In a bin or bush the otter disappears inside;
   in a doorway it stands in the doorway, still visible. You can't move while hidden; Use again
   to step back out where you came from.
5. **Camera never hides the player:** any building between the camera and the otter fades to 20%
   see-through. Chosen over moving the camera so the view stays steady.
6. **Bins, bushes, trees, benches, lamp posts and the van are solid.**
7. **Debug panel starts hidden on phones** (it covered the view); the Debug button shows it.
   With it on, a ring shows how close you must be to each hiding spot.
8. **Run animation** (Meshy stock) plays while dashing.

## Phase 2

1. **One Use button does everything**, by context: take, pick up, drop, load the van, drive
   home, hide, leave. The prompt always says what it will do. Order when several apply: take,
   then pick up, then the van, then hide.
2. **A civilian being taken stands still** (a startled shiver) while the ring fills, otherwise it
   would walk out of reach. Let go early and it is stunned for 0.6 s, then walks on.
3. **"From behind"** means inside the 120° arc behind the civilian; the take then needs 0.6 s
   instead of 1 s. The prompt says when you have it.
4. **Bodies are a simple flop, not physics ragdolls yet.** The greybox capsule tips over and
   bounces to rest, with X eyes. A true ragdoll needs rigged civilian models and a physics
   library, so it waits for the art pass (Phase 8).
5. **Civilians walk a route network** drawn over the streets, alleys and park (`data/block.js`).
   At each junction they pick a way on at random, and at points of interest they often stop
   for 2 to 5 seconds and look about. They walk at 1.4 m/s.
6. **Driving home** is hold Use for 1.2 s at the van while empty-handed, so it can't happen by
   accident. Bodies not in the van when the night ends are lost.
7. **Van capacity** starts at 6 and carry capacity at 1 (in `data/tuning.js`).
8. **The take effect** follows section 8.9: a brief slow-motion beat, a fountain of glossy red
   droplets, round stains that stay for the night, camera shake, a red flash round the screen
   edge, a pop-and-squelch sound made in code, and the otter does a happy hop. There is no
   music yet (Phase 8).
9. **No way to lose yet.** Getting caught arrives with the police in Phase 3; the end screen
   already handles a clean sweep, a normal night and an empty van.
10. **Debug:** N ends the night at once; the panel draws the civilians' routes.

## Phase 3

1. **Walking about is never suspicious.** Only the acts in section 3.5 are: taking, carrying a
   body, a body or stain in view, dashing nearby, and noise.
2. **Vision cones are always drawn**, not just in debug, and are cut off by walls, so what you
   see is exactly what they see. Buildings and the van block sight; bins, bushes, trees and
   benches don't.
3. **Fill rates** (all in `data/tuning.js` under `perception`, all first guesses): take instant;
   carrying 0.7 s; body 0.6 s; dashing in view within 6 m, 2 s. Closer is up to 1.5× faster,
   far is down to half. Awareness drains at 0.25 per second, three times faster while you hide.
4. **Stains** are noticed within 5 m. A civilian who walks over and reaches one is alerted; an
   officer inspects it and moves on. Once reported, a stain or body is ignored by everyone.
5. **"Just taken"** lasts 1 second after the splat.
6. **Alerted civilians** run to the nearest corner of the block and leave. The alarm goes off
   after the 3 s delay; taking them first stops it (but the clean sweep is already gone).
   The design says "toward the nearest police or exit"; exits only, for simplicity.
7. **Heat:** every alarm, and every chase starting, adds one. Investigating officers get 20%
   faster per point; at 2 a second patrol arrives. Heat resets each night.
8. **Chase:** an officer chasing looks all round (not just the cone) to 1.3× range, heads for
   where you were last seen, searches there for 3.5 s, then returns to the route.
9. **Hiding in front of a chasing officer doesn't work**: they walk up and catch you.
10. **Police see a body:** that counts as an alarm and they inspect it, but they only chase
    when they see you do something.
11. **Escape** is hold Use for 0.5 s at the van while chased. A body you're carrying is left behind.
12. **Messages** at the top say why you were noticed, and the end screen lists the last few.
13. **Debug panel** lists every civilian's and officer's awareness and state.

## Phase 4

1. *(Replaced by calling out, see 24.)* **Distraction is a thrown can.** Hold Throw (Q, pad Y, or the on-screen button) to show where it
   will land, let go to throw. It flies the way the otter is facing, up to 7 m, and stops short of
   walls. Aiming by facing was the simplest scheme that works the same on keys, pad and touch.
2. **3 cans a night** (`distract.count`). The document gives no number.
3. **The noise pulls.** Civilians within the radius (7 m) walk over, look for 3 s, then go back to
   their route; a patrolling officer investigates it like any other noise. Other noises (dash,
   take) still only make civilians turn and look.
4. **Stashing:** only in bins and bushes (a doorway hides nothing), one body per spot, instant to
   put in, short hold to take out. A stashed body cannot be seen by anyone. A small foot sticks
   out so you can find it again.
5. **A spot holding a body cannot be hidden in** (the Use prompt becomes "take out"). Simplest
   rule, and it makes stash versus hide a real choice.
6. **Stashed bodies left behind at night end are lost** and listed on the results screen.
7. **The stain is not hidden by stashing.** Stashing removes the body, the stain still draws
   attention.
8. **Dash noise radius 6 → 5 m**, so dashing is usable more than a street away from a witness.
9. **Hide refinement:** the Hidden tag turns red and says "They saw you hide!" when the hide will
   not work, so a failed hide is never a mystery.
10. **No throwing while carrying, hidden or mid-take.**

11. **Off-screen arrows** (asked for after the Phase 4 playtest). Anyone close but off screen gets
    an arrow at the screen edge: small cream = hasn't noticed (within 12 m), yellow ? = suspicious
    (20 m), red ! = has seen you and is running to the police, or an officer chasing (32 m). Police
    arrows have a blue rim. Ranges are in `arrows` in the tuning file.

12. **Witnesses run to the police** (asked for after the Phase 4 playtest), instead of running off
    the block with the alarm going up 3 seconds later. A witness runs to the nearest officer; the
    alarm is raised only when they get within 2 m. Take them on the way and no alarm is raised.
    After telling, they leave the block. `night.alarmDelaySeconds` is gone;
    `civilian.tellPoliceDistance` replaces it.

13. **Third-person camera** (asked for after the Phase 4 playtest). Replaces the fixed tilted view
    in the document. Behind the otter, turned by mouse / right thumb / right stick, movement
    relative to the camera, auto-follow when left alone, walls push it in. Mouse look captures
    the pointer on click (Esc releases); dragging also works.
14. **Camera feel touches**, all tunable in `camera` and `tension`: wider view when dashing or
    chased, lean in during a take, low peek when hidden, dark screen edges plus a heartbeat that
    speeds up as someone notices you, night fog at the far end of streets.
15. **Phone:** the joystick now only starts on the left 45% of the screen; the right side turns
    the camera, two fingers there pinch to zoom.
16. **Off-screen arrows** now point relative to the camera (ahead = top of the screen).
17. **Otter tail:** the auto-rig had no tail bones, so the tail moved with the left leg. Two tail
    bones are added in code at load, hanging off the hips. What counts as tail is worked out by
    distance along the surface from the tail tip, fading smoothly into the body so the root does
    not tear (a first attempt with a fixed region did). It wags a little with the walk, swings
    on turns and lifts when dashing. Numbers are in `tail` in the tuning file.

18. **Cleaning up stains** (asked for). Hold Use next to a stain for 2.5 s to scrub it away
    (`clean` in tuning). Letting go early resets it. Take and pick up come first when both are
    in reach. Being seen scrubbing raises suspicion like carrying does, a bit slower. Someone
    already walking over to look at a stain finds nothing if it is gone by the time they arrive.
    No cleaning during a chase. The van comes before cleaning; between a stain and a hiding
    spot, Use goes to whichever is nearer.
19. **Camera tilt capped** at 32 degrees above level (was 62) and zoom-out at 8 m (was 10), so
    the view can no longer go back to near top-down.

20. **More otter animations** (asked for), from the Meshy animation library on the existing rig,
    stored bones-only: carry walk (and held still as a carrying pose), sneaky walk (shown when
    moving under 60% of walk speed, so in practice with a gently pushed stick), a lunge for the
    take, bending for pick up / take out, and a crouch for scrubbing. Held actions play a chosen
    part of their clip as the hold fills (`player.animations` in tuning). All motion only: no
    gore is generated, as section 8 requires.

21. **Carried body sits in the arms**: in front of the otter at arm height (`carry.carryHeight`,
    `carry.carryForward`), matching the carry animation, instead of above its head.
22. **Tail root re-weighted to the hips.** The patch of body round the tail root followed the
    left leg in the auto-rig, which tore the root on each step once the tail had its own bones.
    That patch now follows the hips, fading back to the original rig further out.

23. **Tail motion almost switched off.** The swing on turns (up to 32 degrees, on a spring) bent
    the short tail sharply at its two bones every time the otter turned, which is constant in
    third person. Now: no swing on turns, no lift on dash, only a 3 degree wag. The tail holds
    its modelled shape and follows the hips.

24. **Calling out replaces the throw** (asked for). Press Call (Q / pad Y / Call button): the otter
    says a random line in a speech bubble with a babbling voice. Animals within 9 m answer with
    their own bubble, voice pitch (per species) and a small random reaction:
    - **coming** (hop, spin or bounce): walks over, stands by you for 3.5 s, then goes back;
    - **not coming** (head shake, turn away or shrug): glances over and carries on;
    - **creeped out** (startle, shiver or back away): hurries off the other way.
25. **Who comes.** Each animal gets a random trust (0 to 1) when it arrives. It comes if trust is
    at least 0.35 plus 0.25 per alarm raised tonight, so about two thirds come on a quiet night
    and fewer after each alarm. Anyone who has been suspicious of you tonight is creeped out and
    never comes. The alarm count stands in for the wider "overall suspicion" idea, which is not
    built yet. All numbers and lines are in `call` in the tuning file.
26. **Police hear the call** and come to look, like any noise. 5 s between calls. No calling
    while hidden, carrying, mid-action or chased.
27. **Spoken words** are plain text above the head (no bubble) in a chunky rounded font, coloured
    per speaker (the otter butter yellow, each animal its species colour) with a dark outline.
    The font is M PLUS Rounded 1c ExtraBold (open licence), embedded in `lib/speechfont.css`
    (Fredoka Bold was tried first and judged too big and not soft enough).
28. **Voice** is made in code: one short blip per letter, pitch nudged by the letter. No recorded
    or copied sounds.

## Phase 5: procedural city blocks
1. **A grid of lots.** 3 or 4 columns by 2 or 3 rows, lots 13 to 17 m, streets 6 m wide, so no
   two cities are the same size. The simplest layout that still gives variety; no curved or
   diagonal streets.
2. **Nine lot types** (the document says only "procedural blocks"): tower, alleys, park, plaza,
   market, hedge garden, car park, shop, yard. You asked for variety, indoor areas and places
   that are interesting to play around; these are my picks. Each is laid out one way round and
   then turned and mirrored at random.
3. **At least one shop, one park and one plaza** in every city; other types are drawn by weight
   with a cap on each (`data/generator.js`).
4. **Indoor rooms** are single-room buildings with open doorways (no doors to open). The roof
   fades away while the otter or the camera is inside. Three kinds: store, cafe, warehouse.
5. **The camera sees over hedges, fences and shelves; animals and police don't.** That falls out
   of the third-person camera height and I kept it: it lets you plan in a maze.
6. **Walking routes are worked out, not authored.** Each lot drops waypoints; after the block is
   built they are joined wherever there is a clear line to walk, and anything that can't be
   reached from the van is thrown away.
7. **Seated and standing animals.** 25% sit, 30% stand at a spot (stallholders and shopkeepers
   are filled first), the rest walk. Sitters and loiterers swap to another free spot every 25 to
   60 s; keepers stay put. Disturbed ones go back to their spot; creeped-out ones give it up.
   A sitter taken on a bench slumps on the bench.
8. **More animals and police for the bigger map:** 14 civilians and 2 patrols (was 5 and 1), in
   `data/districts.js`. The night is still 4 minutes. These are first guesses for playtesting.
9. **The police walk a loop round a random rectangle of streets.** They don't go into lots
   unless they are investigating or chasing.
10. **Only 8 real lights**, shared among the lamps nearest the otter; every lamp also has a
    painted pool of light on the ground. Needed so a big city runs on a phone. The moon's
    shadows follow the otter for the same reason.
11. **A van arrow** (mint, marked V; since replaced by the minimap, Phase 6 item 22) shows the way back once you are more than 10 m away.
12. **A new city every night**, including on Reset. `seed` in `data/generator.js` pins one city;
    `?seed=` in the address does the same for one visit. The hand-made block is kept as
    `?block=fixed` because the earlier automatic checks are written against it.
13. **Layout offsets inside a lot type** (for example "counter 1.5 m from the aisle") are in
    `js/blockgen.js`, not the data file. Sizes, counts, chances, weights and colours are in
    `data/generator.js`. Moving every offset to data would make the lot recipes unreadable.
14. **Districts don't change the generator yet.** One district exists; per-district lot mixes
    belong with Phase 7 (progression).

15. **Called animals follow you** (asked for during this phase). One that answers a call tags
    along after the otter for 12 s at 2.2 m/s, wherever it goes, then looks about and heads
    back. It gives up early if the otter hides or gets more than 14 m ahead. Numbers are in
    `call` in the tuning file.

## Phase 6: day mode
1. **A tofu restaurant** (your call, made during this phase). Tofu is the default ingredient and
   never runs out, so every dish can always be cooked. This replaces the document's "no stock
   means no dish". Each dish has one or two flavour slots; a slot filled from the pantry uses
   one unit of that species. All slots filled makes it a "Chef's Special".
2. **What meat is worth.** Plain tofu sells for 3 or 4 coins, a full Chef's Special for 14 (one
   flavour) or 32 (two). Half-filled two-flavour dishes sit half way. Only dishes with at least
   one real flavour earn tips. First guesses; all in `data/dishes.js` and `day` in the tuning.
3. **Stock is promised when the order is made**, so the ticket shows exactly what the dish will
   be, and used when it is served. If the customer walks out, it goes back.
4. **Customers lean towards what you can make special** (3× per fillable slot), so a night's haul
   shows up clearly in the day's orders.
5. **Leftover stock keeps** from day to day. No spoilage.
6. **The game opens on a night**, because the pantry starts empty and a first day of plain tofu
   would be a dull opener. Getting caught means a plain-tofu day, not a closed one.
7. **You walk the restaurant** (changed after your playtest: the first version was a fixed view
   where you clicked tickets, and you asked for moving about, taking orders and delivering food).
   The loop is: take the order at the table, chop, stir, plate, carry the plate out, clear the
   coins. Same controls as the night. The view is from above the street side and follows the
   otter; it can't be turned, so "up" is always into the kitchen.
8. **Several orders at once, one plate in your paws.** Each station works on the oldest ticket
   waiting for it. Three mats on the pass hold finished plates. Nothing pauses while you cook.
9. **Minigame rules:** chop = five timed taps on a moving knife that speeds up; stir = 4 s of
   stirring at a steady pace, scored on how long it took you to get them; plate = drag 3 or 4
   pieces to outlines, scored on accuracy and speed. Quality is the plain average of the three.
10. **Price** = dish price × (45% + 55% × quality). **Tip** = 35% × quality × patience left, when
    quality is 70% or better.
11. **The day is 3:30 of open doors** plus however long the last customers take. Three starting
    tables, one seat each; four empty table slots and two empty equipment slots are marked on
    the floor for Phase 7.
12. **Stir and plate need a pointer** (mouse or touch); stir also works by rolling the movement
    keys or a stick. Plate has no controller version yet.
13. **Save data** (money, pantry, day count) lives in the browser's local storage. K wipes it.
14. **Money can't be spent yet.** Upgrades are Phase 7.
15. **Customers are random animals of the same six species.** Nobody remarks on it.
16. **Fixed along the way:** the results-card button didn't respond to taps on a phone (it now
    does), and shapes from previous nights' animals were never freed (now they are).

17. **Two patiences.** 40 s to have the order taken, then 110 s for the food. Arrivals slowed to
    one every 8 to 14 s because each dish now takes a walk as well as the cooking.
18. **The flavour is used up at the chopping board**, not when served. If the customer walks out
    before that, it goes back in the pantry; after that it is lost with the dish.
19. **You are paid when you clear the table**, and a table can't be sat at until then. Coins left
    at closing are collected automatically, so nothing is lost by the day ending.
20. **A plate can only go to its own table.** There is no putting a plate back down or binning it.
21. **Customers don't block you;** tables, stools and the counter do. Dash works in the day.
22. **Minimap instead of arrows at night** (asked for). The arrows are switched off, not removed.
    26 m radius, turns with the camera.
23. **Camera and walls** (you said it was awkward). Before, a wall behind the otter pulled the
    camera right in to the back of its head. Now it swings up to as much as 46 degrees first,
    never comes closer than 2.6 m, checks three rays instead of one so corners don't flick it,
    and eases back out. In a very tight spot it backs through the wall, which is invisible from
    behind. A wall right beside the otter also no longer counts as a wall behind it.

## Phase 7: progression
1. **Open decision 5: a district opens after four nights you get home from.** Nights you are
   caught on don't count. It costs nothing.
2. **The shop comes after the day's summary**, before the night. That is the only place coins are
   spent. New furniture shows up the next day.
3. **Carry capacity became "strong arms".** The document lists carry capacity (more than one
   body). Carrying two bodies means reworking pick-up, drop, stash and the animation, so for now
   the upgrade removes the carrying slow-down instead. Say if you want real double-carrying.
4. **Distract item count became "free samples".** The throwable was replaced by calling out in
   Phase 4, so this upgrade shortens the wait between calls and makes them carry further.
5. **Kitchen equipment gates dishes.** Two-flavour dishes need the steamer or the grill. A new
   game therefore starts with one-flavour dishes only (14 coins), and buying kit is what lifts
   earnings (32 and up).
6. **Staff don't walk.** The busser and waiter stand by the door; tables clear themselves after
   4 s and orders are taken after 10 s. Walking staff would be a Phase 8 nicety.
7. **The unlockable area is a patio** on the west side with two tables, reached by a new side door.
8. **Stars:** one each for haul, never noticed, time left, as the document lists them. 6 coins a
   star. Being caught scores nothing.
9. **Clean sweep redefined:** a full van with nobody alerted (60 coins). The document says every
   civilian taken, but there are always more animals than the van holds.
10. **Escalation counts every night played**, in either district: more animals, sharper eyes, and
    extra patrols after 5 and 10 nights. The first extra patrol in Old Town is ordinary, the
    second a runner.
11. **New police types:** runner (45% faster on patrol, 12% faster in a chase) and torch patrol
    (60% longer sight, a little slower). Both start in Harbour Side. Told apart by cap colour.
12. **Harbour Side's species** are goat, raccoon and deer, with some foxes and pigs. Its dishes
    are off the menu until the district is open.
13. **More tables mean more customers:** the gap between arrivals shrinks in proportion.
14. **All costs are first guesses** aimed at a 60 to 90 minute run buying most things. Nobody has
    played that run yet.

## Still open
- Nothing outstanding from the document's list. Real double-carrying (Phase 7 item 3) is yours to call.
