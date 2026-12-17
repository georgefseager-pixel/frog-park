# Chef's Special (working title)

A cute 3D restaurant sim with a dark secret. Built one phase at a time from the game design
document; choices made along the way are in `DECISIONS.md`.

**Current phase: 1 (greybox block and movement).** Phase 0 (setup and style lock) is done.

## How to run it
Double-click `index.html`. No internet needed.

| Action | Keyboard | Controller | Phone |
|---|---|---|---|
| Move | W A S D / arrow keys | Left stick or D-pad | Drag a thumb anywhere |
| Dash (uses stamina) | Hold Shift | Hold X or right trigger | Hold the Dash button |
| Use (hide / leave a hiding spot) | E or Space | A | Use button |
| Zoom in / out | Mouse wheel | | Pinch |
| Show / hide debug panel | F1 | | Debug button |
| Freeze AI (nothing to freeze yet) | F2 | | |
| Reset | R | | Reset button |

## What's in the block
A boxy city block at night: six buildings, two main streets that cross in the middle, a street
round the outside, three alleys and a small park. The van is parked at the bottom edge, where you
start. Twelve hiding spots: four bins, four bushes and four doorways. Walk up to one and press
Use to get in; press Use again to get out. Any building that gets between the camera and the
otter turns see-through. The layout is in `data/block.js`.

## Folders
- `data/`: every tuning number (`tuning.js`), species, upgrades, districts. Change a value and refresh.
- `js/`: one small file per system (`input`, `player`, `world`, `hiding`, `camera`, `hud`, `debug`, `main`).
- `lib/`: Three.js.
- `models/`: the otter and its animations (`.glb`, plus the `.js` copies the game loads).
- `art/`: `style_anchor.png` and concept images. `prompts/`: the exact prompts used.
- `assets/manifest.json`: every generated asset, its prompt and approval status.
