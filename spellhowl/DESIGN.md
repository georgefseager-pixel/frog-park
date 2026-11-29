# SPELLHOWL — design notes

*A lexicon of frost.* Wren, a young lexicaster, walks the snowbound Hushwood where beasts and
spirits have learned to eat words. Every monster shows its weak points as **rules**; Wren speaks
words that satisfy all of them at once. The monsters bite back in real time, and every bite
devours a valid word, so it is gone for good.

## Architecture

Plain HTML + canvas + modest JS, no framework or bundler at runtime. Sources live in `src/` as
classic scripts sharing one global namespace `SH`, so they work from `file://` and from a single
inlined page alike. A small build step (`tools/build.py`, to come) inlines every script, the CSS,
both fonts (base64) and the lexicon payload into one `index.html` with no runtime network requests.

```
src/palette.js          master palette + shading ramps           (SH.pal)
src/sprites/rig.js      SDF part rig -> palette-indexed frames    (SH.rig, SH.shape)
src/sprites/*.js        hero + 3 enemies: bones, parts, poses     (SH.sprites.*)
src/background.js       layered parallax backdrop, 3 themes       (SH.background)
src/lexicon.js          decode payload, word/field queries        (next stage)
src/rules.js            rule atoms, stacking, fairness solver     (next stage)
src/battle.js           reusable battle module + monster FSM      (next stage)
src/ui.js, audio.js, game.js, enemies.js                          (next stage)
preview/sprites.html    every sprite and frame at 8x, backdrops
preview/scene.html      composition test (backdrop + fighters at real scale)
data/                   word pipeline (see data/README.md)
tests/                  Playwright screenshot scripts, bot (next stage)
tools/sheet.js          node contact-sheet renderer for fast art iteration
```

**Enemy definitions** will be data: `{ id, name, sprite, theme, hp, interval, enrageAt,
enrageInterval, bite:[min,max], rules:{ menus by depth, field weights }, burns:{ field, bias } }`.
Adding an enemy is one object plus a sprite file.

## Screen and layout

- Portrait-first. The scene canvas is integer-scaled in **physical** pixels: `scale = floor(physW / 200)`,
  logical width = `floor(physW / scale)` (≈ 192–230 px), height = whatever is left above the UI.
  `image-rendering: pixelated`, no fractional scaling ever.
- Scene is bottom-anchored on a ground line; sprites are placed relative to it, so nothing is cropped
  from 360×640 phones to desktop. On wide screens the game column is centred and capped.
- UI is DOM (crisp text, real touch targets) styled as classic JRPG windows: blue gradient fill, white
  2px border with pixel-stepped corners, Press Start 2P headers, VT323 body.

## Palette (37 colours, `src/palette.js`)

| Ramp | Colours (dark → light) | Used for |
|---|---|---|
| night | ink `#0b0a17` · night1–4 · slate · dusk · frost · snow2 · snow1 · white | sky, mountains, snow, UI windows, outlines of cool things |
| fur | fur0 `#2b1f3d` → fur5 `#ebdfcf` | wolf; violet shadows warming to cream |
| warm | wine · crim0 · crim1 · ember · amber · gold · pale | Wren's cloak, fire, UI highlights, damage numbers |
| teal | teal0–3 | spirit fire, aurora |
| violet | vio0–3 | wyrm wings, magic, aurora |
| ice | ice0, ice1 | eyes, crystals, spines |
| skin | skin0–2 | Wren's face and hands |

Ramps are **hue-shifted**: each step darker drifts toward violet/blue and gains saturation, each step
lighter drifts toward warm cream/gold. Outlines are always a tinted dark from the part's own ramp
(`fur0`, `wine`, `ink`), never pure black.

## Art pipeline and rules

Sprites are not drawn with noise or filters. Each one is a **skeletal rig of shaded parts**:

- **Shapes** are signed distance fields (circles, ellipses, tapered capsules, chains, polygons,
  smooth unions, subtractions) authored in rest-pose pixel coordinates, plus deliberate modifiers:
  swept fur *tufts* on silhouettes, ragged *hems* with varied tooth lengths.
- **Bones** carry parts; poses are per-bone rotate/offset/scale. Each frame is rasterised fresh at
  pixel resolution, so rotated limbs stay crisp: no rotated-bitmap smearing.
- **Light**: one key light from the upper left (the moon sits upper left in every backdrop). The SDF
  gradient and depth bend a normal like a rounded volume; parts can blend toward a larger ellipsoid
  `form` so a torso shades as one mass instead of a pillow per part.
- **Hard bands**: Lambert is cut into 5 bands (deep shadow, shadow, base, light, highlight), plus a
  crisp 1px lit rim on light-facing edges.
- **Hand-crafted conventions, applied deterministically**:
  - *fur fringe*: light clumps drip as 1–3px spikes into the shadow band below;
  - *orphan clean-up*: lone band pixels take the majority tone; lone silhouette pixels and pinholes go;
  - *contact shadows*: front parts darken the part behind by one band, or draw a 1px inner line
    (jaw against head);
  - *selective outline*: darkest on shadow sides, a coloured dark on lit sides;
  - *snow bounce*: down-facing silhouette edges in shadow pick up cool reflected light;
  - *decals*: hand-placed pixel clusters for eyes, nose, fangs, claws, glints and fur strokes.
- **Animation**: idle breathing (4 frames), windup crouch (2), lunge plus a smear frame (speed streaks
  generated from the trailing edge), recoil, stagger (2); hero idle, cast (2), guard, hurt, victory,
  down. Hurt flash and the defeat dissolve (ordered Bayer-threshold dissolve into ice sparkles) are
  runtime effects.

### The cast

| | Sprite | Frame | Design |
|---|---|---|---|
| Hero | **Wren** | 96×80 (≈48px tall) | crimson hood and cloak, cream fur collar, slate tunic, staff with an ice-rune crystal |
| Enemy 1 | **Rimefang**, frost wolf | 128×84 | deep chest, tucked belly, digitigrade hind legs, raised hackles, pale ruff, sabre tail, ice eyes |
| Enemy 2 | **Gloamwight**, barrow spirit | 104×100 | floating violet-black shroud with animated tatters, skull in a void hood, raised claw, teal soul-lantern |
| Boss | **Hoartongue the Unspoken**, frost wyrm | 136×116 | S-necked drake, ice horns and spines, pale ribbed belly, scalloped violet wing, magenta eyes |

### Backdrop

Stepped-band sky (no dither), seeded star field with twinkling glints, a moon with a two-step halo,
aurora curtains (translucent stepped bands, like SNES colour math), three ridges whose faces are
split by diagonal spines into lit and shadow sides with jagged snow tongues, a belt of tiered pines,
large framing pines, a snowfield with lit dune crests, drifting fog bands, and three depths of
falling snow (the nearest passes in front of the fighters). Three themes recolour it per enemy:
`hushwood`, `barrow`, `spire`.

## Game rules (next stage, summarised from the brief)

- Rule atoms validated live against the dictionary: starts with, ends in, length exact or at least,
  vowel count, double letter, letter pair, no E, same first and last letter, a rare letter (J Q X Z),
  semantic field.
- Stacking up to depth 4; multiplier `1 + 0.3 × (depth − 1)`; casting at depth 4 is an OVERLOAD
  (×1.6, small heal, the stack resets to one rule).
- Fairness solver: a candidate stack needs ≥ 6 live candidates or ≥ 3 common ones, menus by depth, no
  repeated rule family back to back, used and burned words removed, re-checked after every burn so a
  stack can never dead-end. Enemy attacks never touch the rules.
- Monster FSM: idle → windup (≈0.9s, shows the word it will burn) → lunge → return, plus stagger,
  recoil and a defeat dissolve. A valid cast during windup parries.
