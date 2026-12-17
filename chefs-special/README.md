# Chef's Special (working title)

A cute 3D restaurant sim with a dark secret. Built one phase at a time from the game design
document; choices made along the way are in `DECISIONS.md`.

**Current phase: 0 (setup and style lock).**

## How to run it
Double-click `index.html`. No internet needed.

| Action | Keyboard | Controller |
|---|---|---|
| Move | W A S D / arrow keys | Left stick or D-pad |
| Zoom in / out | Mouse wheel | |
| Show / hide debug panel | F1 | |
| Freeze AI (nothing to freeze yet) | F2 | |
| Reset | R | |

On a phone: drag a thumb anywhere to move; pinch with two fingers to zoom; Debug, Freeze AI and Reset are buttons in the corner.

## Folders
- `data/`: every tuning number (`tuning.js`), species, upgrades, districts. Change a value and refresh.
- `js/`: one small file per system (`input`, `player`, `camera`, `debug`, `main`).
- `lib/`: Three.js.
- `art/`: `style_anchor.png` and concept images. `prompts/`: the exact prompts used.
- `assets/manifest.json`: every generated asset, its prompt and approval status.
