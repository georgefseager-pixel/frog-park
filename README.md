# 🐸 Night Shift at Lilypad Park

A low-poly mascot horror game. You work the night shift at a frog-themed amusement park,
cleaning up litter before it opens again. Each night more of the park unlocks, and more
things come out to find you.

## How to play it
Double-click `index.html` to open it in your web browser (needs internet the first time, to
load Three.js). Every control works on keyboard & mouse **and** on a controller.

| Action | Keyboard & mouse | Controller (Xbox layout) |
|---|---|---|
| Move | W A S D / arrow keys | Left stick (or D-pad) |
| Look | Mouse | Right stick |
| Run | Hold Shift | Hold LT or LB, or click the left stick (runs until you stop) |
| Pause | Esc | Menu (☰) |
| Start / resume | Click | A |

No jumping. The camera sways gently as you walk, a bit more when you run.

## What's there so far
- An open, fenced park (100 × 100 m) at night: paths, lamp posts (a few flicker), trees,
  benches and frog-eyed bins.
- Hoppy, the grinning frog mascot statue in the central plaza. His eyes follow you.
- Chained-up gates north, east and west: the areas that will unlock on later nights. A ferris
  wheel and a big top loom beyond the fence.
- Footstep and wind sounds made in code.

## Files
- `js/input.js`: all controls (keyboard, mouse, controller) in one place
- `js/player.js`: first-person movement, running, collisions, camera sway
- `js/world.js`: builds the park
- `js/sound.js`: footsteps and wind
- `js/main.js`: start / pause screen and the game loop
