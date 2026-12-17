# AR pet

A virtual pet that lives in the home and can only be seen through the phone camera.
This folder is self-contained and separate from the game in the rest of the repository.

**Status: milestone 1.** A placeholder pet is placed on the real floor in WebXR (Android
Chrome), wanders within 1.5 m, and stays put as you walk around. There is also a desktop
mock mode. Needs, care actions, saving, growth and the camera fallback come in later milestones.

## Run it

```
cd pet
npm install
npm run dev        # desktop: open http://localhost:5173/?mock
npm test           # unit tests for the pet's brain and the stage config
npm run build      # production site in pet/dist
```

Address options: `?mock` forces the desktop mock room; `?stage=2` (number or id) previews
another stage's placeholder.

## Test on a phone (needs HTTPS)

The camera only works on an HTTPS address. Two ways:

1. **Tunnel to your computer** (quickest while developing). Run `npm run dev`, then in a
   second terminal `npx cloudflared tunnel --url http://localhost:5173`. Open the
   `https://….trycloudflare.com` address it prints in Chrome on the phone.
2. **Static host.** Run `npm run build` and drag the `pet/dist` folder onto
   https://app.netlify.com/drop. Open the address it gives you.

On the Android phone: use Chrome, with "Google Play Services for AR" installed (Chrome
offers it the first time). Tap **Tap to begin**, allow the camera, point at the floor and
move the phone slowly until a white ring appears, then tap to place the pet.

The panel at the top left shows what is happening (tap it to shrink it):

| Line | Meaning |
|---|---|
| mode | Which mode is active: Full AR, Desktop mock, or No camera |
| floor | `searching`, `detected`, or `wall or slope (ignored)` |
| tracking | `ok`, `limited` (move more slowly, more light) or `lost` |
| anchor | `tracked` is best; `using fixed position` still works but may slide a little |
| overlay | `screen` means the buttons are drawn over the camera correctly |
| pet | Stage, current behaviour, distance from its spawn point |

## Layout

| Folder | What it holds |
|---|---|
| `src/ar/` | One `ARSession` interface; WebXR and desktop mock behind it |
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
