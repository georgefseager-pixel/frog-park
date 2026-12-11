# Godsworn Academy

A gothic life-sim RPG for mobile. One year at an academy where the heirs of the great houses
are taught to rule, and are quietly allowed to kill each other, so long as nobody sees.

The full plan is in [PLAN.md](PLAN.md). This is **Phase 1: Walk the grounds**.

![Phase 1](screenshots/overview.png)

## Playing it
It's a phone game: touch only, upright or sideways.

| | |
|---|---|
| Move | Drag on the left half of the screen. A joystick appears under your thumb: push gently to walk, fully to run |
| Look | Drag anywhere else. Left alone, the camera swings round behind you as you walk, so one thumb is enough |
| Zoom | Pinch |
| Examine | The button that appears bottom right |
| Read on | Tap anywhere |
| Menu | ☰ top right (graphics level, full screen, start again) |

Progress saves by itself (where you are, the time, what you've read).

**Getting it onto a phone.** The game is a folder of plain files with nothing to download at
run time, so it works anywhere that serves web pages:
- With GitHub Pages switched on for this repository, visit `.../godsworn/` on the phone.
- On Android (Chrome) it then offers **Install app**; on iPhone use **Share → Add to Home
  Screen**. Installed, it opens full screen like any other game and plays with no signal.

**Graphics** are set to *auto*: the game starts sharp and steps down by itself until the
phone holds a steady frame rate. The menu can pin it to *high* or *low*.

## What's in Phase 1
- **The Cloister Quad**: the Great Hall with its rose window and towers, cloister walks on
  both sides, the gatehouse, the statue of the Unseeing ringed by braziers, four dead lawns,
  the notice board, the Tally Stone and the training ground.
- **The protagonist**, walking and running, with collision.
- **The clock**: time passes (one academy day is 16 real minutes for now), seven bells divide
  the day, and the light moves through afternoon, dusk, night and dawn. Windows and braziers
  come alive after dark.
- **Eight things to examine**, which carry the first scraps of the story.
- **A title screen, an arrival scene, a pause menu.**
- **Phone plumbing**: automatic graphics level, screen kept awake while playing, full screen
  where the phone allows it, install to the home screen, offline play.

## How the code is laid out
Plain JavaScript and Three.js, no build step. Everything hangs off one global, `GW`.

| File | What it does |
|---|---|
| `js/core.js` | Seeded random numbers, the saved game state, the clock and its bells |
| `js/input.js` | Touch turned into "move, look, zoom, act, tap" |
| `js/build.js` | Tools for building low-poly architecture and merging it into a few meshes; painted textures |
| `js/world.js` | The Cloister Quad: geometry, collision, place names, things to examine |
| `js/sky.js` | Sky, sun, moon, stars and the light at each hour |
| `js/player.js` | The protagonist's movement and animation; the follow camera |
| `js/ui.js` | Clock, act button, bell toasts, text cards, screens |
| `js/main.js` | Start-up, the loop, the flow between screens, graphics level and other phone housekeeping |
| `js/protagonist.js` | The protagonist model (also shown by the viewer in `../protagonist/`) |
| `lib/three.min.js` | Three.js r149, bundled so the game needs nothing from the internet |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install to home screen and offline play |

For testing: add `?skip` to the address to jump straight into play, `?hour=21` to set the time,
and `?q=high` or `?q=low` to pin the graphics level. A keyboard and mouse also work (WASD, drag,
E, Esc), purely so the game can be tested without a phone in hand.
