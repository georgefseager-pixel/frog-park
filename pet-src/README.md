# AR pet

A virtual pet that lives in the home and can only be seen through the phone camera.
This folder (`pet-src/`) is the source. The built, playable game is committed to `pet/` at the top
of the repository, so the repository's website serves it at `…/pet/`. Run `npm run build` after
any change to refresh it.

**Status: milestones 1 and 2.** A placeholder pet is placed on the floor, wanders within
1.5 m, and can be moved. Needs, care actions, saving and growth come in later milestones.

The app picks the best mode the browser offers:

1. **Full AR** (WebXR, Android Chrome): the pet stands on the real floor and stays put as you walk.
2. **Camera + motion** (iPhone and other phones without WebXR): the camera picture with the pet
   drawn over it, turned by the phone's motion sensors. The phone's position is not tracked, so
   the pet stays put when you turn on the spot but drifts if you walk. Its size assumes the
   phone is held about 1.3 m above the floor (`fallbackCameraHeight` in `src/config/constants.ts`).
3. **No camera**: a "your pet isn't here" screen.

## Run it

```
cd pet-src
npm install
npm run dev        # desktop: open http://localhost:5173/?mock
npm test           # unit tests for the pet's brain and the stage config
npm run build      # rebuilds the playable game into ../pet
```

Address options: `?mock` forces the desktop mock room; `?stage=2` (number or id) previews
another stage's placeholder.

## Test on a phone (needs HTTPS)

The camera only works on an HTTPS address. Two ways:

1. **Tunnel to your computer** (quickest while developing). Run `npm run dev`, then in a
   second terminal `npx cloudflared tunnel --url http://localhost:5173`. Open the
   `https://….trycloudflare.com` address it prints in Chrome on the phone.
2. **Static host.** Drag the repository's `pet` folder onto
   https://app.netlify.com/drop. Open the address it gives you.

**Android:** use Chrome, with "Google Play Services for AR" installed (Chrome offers it the
first time). Tap **Tap to begin**, allow the camera, point at the floor and move the phone
slowly until a white ring appears, then tap to place the pet.

**iPhone:** use Safari. Tap **Tap to begin**, then allow both "Motion & Orientation" and the
camera. Aim the middle of the screen at the floor a metre or two in front of you and tap.
If you refused a permission by mistake, close the tab and open the address again.

The panel at the top left shows what is happening (tap it to shrink it):

| Line | Meaning |
|---|---|
| mode | Which mode is active: Full AR, Camera + motion, Desktop mock, or No camera |
| camera, motion | Camera + motion mode only: whether the picture and the motion sensors are working |
| floor | `searching`, `detected`, or `wall or slope (ignored)` |
| tracking | `ok`, `limited` (move more slowly, more light) or `lost` |
| anchor | `tracked` is best; `using fixed position` still works but may slide a little |
| overlay | `screen` means the buttons are drawn over the camera correctly |
| pet | Stage, current behaviour, distance from its spawn point |

## Layout

| Folder | What it holds |
|---|---|
| `src/ar/` | One `ARSession` interface; WebXR, camera + motion, and desktop mock behind it |
| `src/render/` | three.js scene, placeholder pet, soft shadow |
| `src/brain/` | The pet's logic. No rendering; unit tested |
| `src/config/` | `constants.ts` (all tunable numbers) and the stage config loader |
| `src/ui/` | Start screen, "not here" screen, in-session overlay |
| `public/config/stages.json` | The growth stages |
| `public/models/` | Where GLB models go later |

## Swapping in real models later (milestone 5)

Put the GLB in `public/models/` and set `modelPath` for that stage in `stages.json`
(for example `"models/stage1.glb"`). Model contract: GLB, origin at the feet, facing +Z,
1 unit = 1 metre, textures 1024–2048 px. `animations` maps our clip names (idle, walk,
eat, play, sleep, happy, sad) to the clip names inside the GLB; a missing clip falls back
to idle.
