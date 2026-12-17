# Chef's Special (working title)

A cute 3D restaurant sim with a dark secret. Built one phase at a time from the game design
document; choices made along the way are in `DECISIONS.md`.

**Current phase: 2 (civilians, taking and carrying).** Phases 0 and 1 are done.

## How to run it
Double-click `index.html`. No internet needed.

| Action | Keyboard | Controller | Phone |
|---|---|---|---|
| Move | W A S D / arrow keys | Left stick or D-pad | Drag a thumb anywhere |
| Dash (uses stamina) | Hold Shift | Hold X or right trigger | Hold the Dash button |
| Use: press to hide, drop or load the van; hold to take, pick up or drive home | E or Space | A | Use button |
| Zoom in / out | Mouse wheel | | Pinch |
| Show / hide debug panel | F1 | | Debug button |
| Freeze AI (civilians stop walking) | F2 | | |
| End the night now (debug) | N | | |
| New night | R | | Reset button |

## What's in the block
A boxy city block at night: six buildings, two main streets that cross in the middle, a street
round the outside, three alleys and a small park. The van is parked at the bottom edge, where you
start. Twelve hiding spots: four bins, four bushes and four doorways. Walk up to one and press
Use to get in; press Use again to get out. Any building that gets between the camera and the
otter turns see-through. The layout is in `data/block.js`.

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

Nobody notices anything yet: detection and police are Phase 3.

## Folders
- `data/`: every tuning number (`tuning.js`), species, upgrades, districts. Change a value and refresh.
- `js/`: one small file per system (`input`, `player`, `world`, `hiding`, `civilians`, `actions`, `effects`, `night`, `camera`, `hud`, `debug`, `main`).
- `lib/`: Three.js.
- `models/`: the otter and its animations (`.glb`, plus the `.js` copies the game loads).
- `art/`: `style_anchor.png` and concept images. `prompts/`: the exact prompts used.
- `assets/manifest.json`: every generated asset, its prompt and approval status.
