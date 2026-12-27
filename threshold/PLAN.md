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
