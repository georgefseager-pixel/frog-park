# Plan: Phase 1, setup and drawing plans

**The question:** does planning feel good by touch?

## Steps

1. **Project.** Godot project in `src/`, `data/tuning.json`, one test command (`tools/test.sh`), `tools/deploy.sh`.
2. **Rules layer (`sim/`).** Map, walls and doors; routes; orders with undo; movement, turning, waits and signals in 50 ms steps; sight and fog; the preview.
3. **Drawing (`view/`).** Floor, fog, walls, doors, heroes, paths, waypoints, ghosts, the magnifier.
4. **Touch (`ui/`).** Draw, pan, pinch, waypoints, facing handle, options panel, signals, slider, Go and pause. One panel that lays itself out for portrait or landscape.
5. **Checks.** Rule tests, 200 random plans against the preview, and a scripted touch run in a phone-sized browser.
6. **Deploy** and stop.

## How a plan is stored

Each hero has a list of points. The first is always where they are standing, and some points carry a waypoint (movement, facing, wait). Walking eats the list from the front, so pausing needs no special handling: what is left is the plan.

## Not in this phase

Enemies, combat, noise, door actions, sweep presets, "wait until clear", saving.

## Tonight's change to the rules (27 December)

George asked for no stop between phases. Keep going from phase to phase until 5AM his time (taken as UK time, 05:00 UTC, unless he says otherwise), then finish the phase in progress and stop. Each phase is still deployed when it's done.

# Plan: Phase 2, the breach

**The question:** is clearing one room fun, with no magic?

1. **Units.** Heroes and monsters share health, facing and stuns. Two swords, two bows. Goblin, archer, orc.
2. **Senses.** Monsters see with the same rule heroes do. Noise floods out through the rooms, stops at walls and halves at shut doors.
3. **Who strikes first.** Reaction times and surprise exactly as in section 6 of the design.
4. **Doors.** Listen, peek, open quietly, kick, blast.
5. **Pauses** for a new enemy, a hit, a big attack.
6. **Sweeps.** Stack up, split, cross, hold, two doors. All of them write ordinary paths.
7. **Eight rooms** with instant restart, a good scripted plan for each, and a "just run in" plan that should lose.

# Plan: Phase 3, classes and elements

**The question:** does magic add good chaos?

1. **Ground.** One surface and one cloud in each half-metre. The reaction table is data (`data/reactions.json`), and every reaction that spreads does so in timed steps you can follow.
2. **Conditions.** Wet, oily, burning, poisoned, slowed, frozen, shocked. The same rules for heroes and monsters.
3. **Cards.** Every ability is data in `data/cards.json`: who it reaches, then a list of simple operations. Later loot and monster powers use the same list.
4. **Knight, Rogue, Wizard, Cleric**, armour, uses for each fight or floor, locks and iron doors.
5. **Aiming.** Pick a waypoint, tap an ability, tap or drag to aim. The area and any friends in it are shown.
6. **Drawing.** Every surface has its own pattern as well as its own colour. One shader draws them all, so a room full of fire costs the same as an empty one.
7. **Eight more rooms** with water, oil and poison in them.

# Plan: Phase 4, one floor

**The question:** do you want to do another floor when you finish one?

1. **Rooms as pieces.** Twenty handmade rooms in `data/pieces.json`, each a multiple of 3 m so they tile. They can be turned and flipped.
2. **Generator** in `gen/`. Fills a grid with pieces, joins neighbours with doors, picks a start and the stairs far apart, and fills 4 to 6 rooms with fights. A separate rule checker accepts or rejects the result, and the tests use the same checker on 1,000 floors.
3. **A run.** Start on floor 1, find the stairs, go down. Until there is a camp (Phase 6), going down heals everyone and replaces the dead.
4. **Drummers and wolves.** Both are flags in the monster data.
5. **Saving.** The whole moment is written out: at every pause, every second while running, and when the page is hidden. The test saves and loads at every step of a fight and checks the rest plays out the same.
6. **Screen.** Floor number, stairs, a "Go down" button, and a start menu with New run and the practice rooms.

# Plan: Phase 5, loot and builds

**The question:** do you start another run just to see what you get?

1. **24 cards as data**, on the same system as class abilities. New operations: teleport, swap, chain, toad, chicken, recast. New moments for hooks: hurt, strikes, kicked a door, shocked.
2. **Duplicates** make the first copy stronger. Each card says how.
3. **Boxes.** One for each fight won, three cards from the boss. What's inside is fixed when the floor is built, so closing the game can't change it.
4. **Screens.** Opening a box, choosing who gets it, and a sheet for each hero where abilities can be swapped.
5. **The Goblin King** on floor 3. A throne room with five doors. While he's awake he calls goblins, and they go out through any other open door and come round behind.
6. **Tests.** Every combination in section 10, and every pair of cards together in a busy room.

# Plan: Phase 6, the team

**The question:** do you change a plan to protect someone you like?

1. **Who they are.** A name, a face, a colour and one of six personalities, made from the run's seed.
2. **Lines.** `data/people.json`: 234 lines, seven kinds of moment. At most two in a fight, and none repeats until the list runs out, even if you close the game.
3. **Levels.** After every second floor each survivor chooses one of two upgrades. Upgrades are cards, so they use the same rules as loot.
4. **Camp** between floors: a fire, everybody healed, upgrades and recruits to choose.
5. **Dying.** The game stops and shows who it was and what went with them. It's saved at that moment.
6. **Recruits.** Three to choose from, one level behind, with one random card. Who they are is settled by the seed.
7. **Meeting the party** at the start of a run, with renaming and recolouring.

# Plan: Phase 7, the full dungeon

**The question:** do you still find new combinations after ten runs?

1. **Floors 4 to 6, the Flooded Crypt.** Skeletons fall to bones and get up again, ghosts go through walls, slimes split and leave poison, mimics pretend to be boxes or doors, ogres walk through thin walls. Three bone piles keep the Skeleton King's army going.
2. **Thin walls.** Every floor has some cracked stretches of wall. They're doors nobody can open except a Barbarian's Smash or an ogre, so stacking up, signals and sweeps work on them too.
3. **Barbarian and Ranger.** Recruits and the starting party can be any class.
4. **Floors 7 to 9, the Fire Caverns.** Lava you can shoot over but not walk through, fire imps that explode, golems that leak oil.
5. **Druid and Bard.**
6. **The Dragon, floor 10.** Breath that fills half the lair, slow turning, pillars to hide behind. Beating it wins the run.
7. **Cards up to about 70 and rooms up to about 50.** Every pair still tested, and thousands of floors.
8. **Balance** with the bot over whole runs, and the bot learns to make choices in camp.

# Plan: Phase 8, polish without the art

Real art waits for George's approval, so this is everything else.

**The question:** can somebody pick it up and play without help?

1. **Sound.** Doors, hits, spells, footsteps and explosions, made in code. A mute button.
2. **Music.** A quiet tune for exploring that grows drums in a fight, one for camp, and silence when somebody dies. Also made in code.
3. **Movement.** People bob as they walk, lean into a swing, flinch when hit and fall over when they die. The screen shakes a little for big things.
4. **A gentle introduction on floor 1.** One hint at a time, only until each thing has been done once.
5. **Speed.** Measure a busy floor on a slowed-down phone browser and fix the slowest part.

# Plan: one building, done properly (build 12)

**The question:** does planning and doing one breach feel good? George decides, not the tests.

1. **A building** you can go into from several sides, with the whole of it on the screen.
2. **Orders by touch:** draw, tap a door, one big button. No signals.
3. **Sight lines:** where people look, what guards can see, what nobody is watching, and a peek before going in.
4. **Fights** that are over in a moment and go to whoever had the better angle.
5. **Stop there.** Nothing is spread to other floors until George says it's right.

# Build 13: after George played build 12

Done: an opening that can be used, corridors, a map that scrolls, better touch, guards who come to look, powers that go where they're pointed. Now George plays it. Nothing is spread to other floors until George says this building is right.
