# Decisions

Where DESIGN.md left something open, this is what was chosen. Any of it can change.

## Phase 1

**Drawing**

- **Dragging the end of a path draws more of it.** The design says dragging a waypoint moves it, and that is true for every waypoint except the last. Dragging back along the line rubs it out, but never past a waypoint that does something.
- **Dragging from a hero who already has a path starts the path again.** Undo brings the old one back.
- **A new end point is picked for you,** so you can set a wait or a direction straight away and then carry on drawing from it.
- **Crossing a wall with your finger finds the way round,** through the middle of a doorway. It avoids shut doors unless you draw through one, so nobody is sent into a room you haven't opened.
- **A second finger drops the drawing** and moves the map instead.
- Drawing near the edge of the screen slides the map.

**Orders**

- Movement and facing carry on along the path until another waypoint changes them. A thin outline on a button means "carried on from before", a filled one means "set here".
- Tapping a hero sets how they start: speed, direction and wait.
- "Look ahead" is the design's "along the path". Dragging the eye chooses a direction.
- Waits in seconds go 1, 2, 3, 5 as you tap.
- "Wait until clear" is left out until there are enemies to be clear of.
- When a path is finished, the next one starts at a walk, looking ahead.

**Running**

- Heroes open a shut door on their way through. It takes the 1.2 s of "open quietly". The other door actions are in Phase 2.
- Heroes can walk through each other.
- Tapping a signal while paused also sets time going.
- A signal only releases heroes who are already waiting. The number on the button shows how many are in place.
- The preview gives each signal as soon as everyone who will wait for it is there.
- Turning speed is 540 degrees a second.

**Screen**

- Turning the phone switches between portrait and landscape. Both work until one is chosen.
- Upright, the waypoint options take the slider's place, so the panel never covers the map. Sideways, both show.
- Fog has three levels: in view, looked at before, and never seen.
- A cell is half a metre. That is the one size written in code, because maps are drawn in cells.

**Other**

- Saving comes in Phase 4, as listed. The game already has its own named save folder.

# Phase 2

**Doors**

- One action for each waypoint. The order there is: wait, then act, then walk on.
- Tapping an action again steps through its choices (longer peek, next blast signal), then takes it off.
- Door actions belong to whoever is picked. With nobody picked: whoever is already going through that door, or whoever is closest.
- Picking locks moves to Phase 3 with the Rogue. No test room in this phase has a locked door.
- Listening marks roughly where a monster is, never exactly.
- A sweep opens its door with the last way of opening you picked, or a kick.

**Fighting**

- Health in this phase: swords 6, bows 4, goblin 3, archer 2, orc 5. Hits do 1 to 3. All of it is in `heroes.json` and `monsters.json`.
- Nobody attacks while running or opening a door.
- A monster shouts when it finishes reacting, and others who can hear come running. Killing it before that keeps the room quiet.
- Creeping heroes are noticed at 5 m, and beyond that only if they make a sound.
- An orc's shield drops while it is stunned or surprised.
- Things that happen within 0.6 s of each other give one pause, not several.
- With no plan left and monsters about, Go becomes "Hold here": everyone stands and fights for up to 2 s, or for as long as monsters are in view.
- The preview has no monsters in it, so it can't give away what you haven't seen.

**Testing only**

- The room name at the top left opens a list of rooms. "Again" restarts at once.
- Every room has a scripted plan that loses nobody (`tests/good_plans.gd`). Running or walking straight in goes wrong at least 13 times in 16.
