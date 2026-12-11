# Godsworn Academy

A gothic life-sim RPG for mobile. One year at an academy where the heirs of the great houses
are taught to rule, and are quietly allowed to kill each other, so long as nobody sees.

The full plan is in [PLAN.md](PLAN.md). This is **Phase 1: Walk the grounds**.

![Phase 1](screenshots/overview.png)

## Playing it
Open `godsworn/index.html` in a browser (it needs internet the first time, to load Three.js).
On a phone it has to be served from a web address rather than opened as a file, for example
with GitHub Pages switched on for this repository; then visit `.../godsworn/`.

| | Phone | Desktop |
|---|---|---|
| Move | Drag on the left half of the screen (gently to walk, fully to run) | W A S D / arrows (hold Shift to walk) |
| Look | Drag anywhere else | Drag the mouse |
| Zoom | Pinch | Mouse wheel |
| Examine | The button that appears bottom right | E, Space or Enter |
| Menu | ☰ top right | Esc |

Works upright or sideways. Progress saves by itself (where you are, the time, what you've read).

## What's in Phase 1
- **The Cloister Quad**: the Great Hall with its rose window and towers, cloister walks on
  both sides, the gatehouse, the statue of the Unseeing ringed by braziers, four dead lawns,
  the notice board, the Tally Stone and the training ground.
- **The protagonist**, walking and running, with collision.
- **The clock**: time passes (one academy day is 16 real minutes for now), seven bells divide
  the day, and the light moves through afternoon, dusk, night and dawn. Windows and braziers
  come alive after dark.
- **Eight things to examine**, which carry the first scraps of the story.
- **A title screen, an arrival scene, a pause menu** (with a shadows switch for slower phones).

## How the code is laid out
Plain JavaScript and Three.js, no build step. Everything hangs off one global, `GW`.

| File | What it does |
|---|---|
| `js/core.js` | Seeded random numbers, the saved game state, the clock and its bells |
| `js/input.js` | Touch, mouse and keyboard turned into "move, look, zoom, act" |
| `js/build.js` | Tools for building low-poly architecture and merging it into a few meshes; painted textures |
| `js/world.js` | The Cloister Quad: geometry, collision, place names, things to examine |
| `js/sky.js` | Sky, sun, moon, stars and the light at each hour |
| `js/player.js` | The protagonist's movement and animation; the follow camera |
| `js/ui.js` | Clock, act button, bell toasts, text cards, screens |
| `js/main.js` | Start-up, the loop, the flow between title, arrival, play and menu |

The protagonist model is shared from `../protagonist/protagonist.js`.

For testing: add `?skip` to the address to jump straight into play, and `?hour=21` to set the time.
