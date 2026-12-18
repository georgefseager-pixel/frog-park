# AR pet

A virtual pet that lives in the home and can only be seen through the phone camera.
This folder (`pet-src/`) is the source. The built, playable game is committed to `pet/` at the top
of the repository, so the repository's website serves it at `…/pet/`. Run `npm run build` after
any change to refresh it.

**Status: milestones 1 to 4.** A placeholder pet is placed on the floor and wanders within
1.5 m. It has four needs that fall over time, can be fed, played with and stroked, sleeps when
tired, is saved on the device, and grows through the stages in `stages.json`. Real models
(milestone 5) and polish (milestone 6) come next.

## How to play

- **Feed:** tap 🍎. Food lands near the pet; it walks over and eats.
- **Play:** tap the floor to throw a toy there (or tap 🎾 for a random spot). The pet chases it.
- **Stroke:** touch the pet (or tap 🤍).
- The four small bars (food, energy, fun, affection) show how it is doing; a bar turns amber
  when low. A pet with a low need is sulky: it slumps and walks slowly until cared for.
- It falls asleep by itself when tired, and wakes when rested or when offered food or a toy.
- While the game is closed the needs fall slowly and never below a floor. The pet cannot die.

## Feeling real (full AR on Android only)

Three optional WebXR extras are requested; the game works without any of them, and none exist
in the iPhone's camera + motion mode.

- **Hiding behind real things** (`depth-sensing`): the phone supplies a coarse picture of how far
  away everything is, and the pet is not drawn where something real is nearer. Edges are soft.
- **Room lighting** (`light-estimation`): the pet is lit from the phone's reading of the room.
- **Surfaces** (`plane-detection`): the pet knows the outlines of the floor, table tops and steps
  the phone has found. It walks only on known surfaces, pauses at an edge, hops down (up to 1.2 m)
  or up (up to 0.3 m) when there is a known surface to land on, and otherwise turns back. The
  phone learns more surfaces as it is moved around. Toys land on whichever surface was tapped.

The diagnostics panel shows which extras the phone granted (`extras`), how many surfaces it has
found, what the pet is standing on, and whether hiding and room lighting are active. The debug
panel can switch hiding off, and can flip the depth picture if hiding looks upside down on a
particular phone. The desktop mock has a pretend floor with a low step; adding `&fakedepth`
pretends something near fills the left half of the view.

## Growth

The pet moves to the next stage when it is both old enough (`minAgeHours`) and has enough care
points (`carePointsRequired`), as set per stage in `public/config/stages.json`. Add or remove
entries there to change the number of stages. Care points come from feeding (5), playing (5)
and stroking (2), and trickle in (10 an hour) while the game is open and every need is at
least 50. Age counts in real time from when the pet was first created.

`behaviours` lists what a stage has unlocked. The game currently understands `chase` (runs to
toys instead of walking) and `happyHop` (hops for joy when in a good mood); other names are ignored.

## Debug panel

Tap the need bars five times quickly, or add `?debug` to the address. It offers:

- **Time warp** (+1 hour to +1 week): the pet ages and its needs fall as if the game had been closed.
- **+50 care points.**
- **Set stage:** makes the pet exactly old enough and cared-for enough to have just reached that stage.
- **Reset pet** (tap twice): a brand new pet.

Every number (decay rates, gains, the floor, sleep thresholds) is in `src/config/constants.ts`.
The pet is saved in the browser's storage on that phone, so clearing the browser's site data
starts a new pet, and each phone has its own pet.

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

Address options: `?mock` forces the desktop mock room; `?debug` opens the debug panel.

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

Tap the small ⓘ at the top left to open the diagnostics panel:

| Line | Meaning |
|---|---|
| mode | Which mode is active: Full AR, Camera + motion, Desktop mock, or No camera |
| camera, motion | Camera + motion mode only: whether the picture and the motion sensors are working |
| floor | `searching`, `detected`, or `wall or slope (ignored)` |
| tracking | `ok`, `limited` (move more slowly, more light) or `lost` |
| anchor | `tracked` is best; `using fixed position` still works but may slide a little |
| overlay | `screen` means the buttons are drawn over the camera correctly |
| extras, surfaces, standing, hiding, light | Full AR extras: what the phone granted and what is active |
| pet | Stage, current behaviour, distance from its spawn point |
| mood, needs, care | The pet's mood, the four need values (0 to 100) and care points |
| away | How much closed time was applied when the pet came back on screen |
| save | Whether the pet was loaded and when it was last saved |

## Layout

| Folder | What it holds |
|---|---|
| `src/ar/` | One `ARSession` interface; WebXR, camera + motion, and desktop mock behind it |
| `src/render/` | three.js scene, placeholder pet, soft shadow |
| `src/brain/` | The pet's logic. No rendering; unit tested |
| `src/config/` | `constants.ts` (all tunable numbers) and the stage config loader |
| `src/storage/` | Save and load on the device, with a version number |
| `src/ui/` | Start screen, "not here" screen, in-session overlay |
| `public/config/stages.json` | The growth stages |
| `public/models/` | Where GLB models go later |

## Swapping in real models later (milestone 5)

Put the GLB in `public/models/` and set `modelPath` for that stage in `stages.json`
(for example `"models/stage1.glb"`). Model contract: GLB, origin at the feet, facing +Z,
1 unit = 1 metre, textures 1024–2048 px. `animations` maps our clip names (idle, walk,
eat, play, sleep, happy, sad) to the clip names inside the GLB; a missing clip falls back
to idle.
