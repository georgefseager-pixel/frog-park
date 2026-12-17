# Chef's Special (working title)

A cute 3D restaurant sim with a dark secret. Built one phase at a time from the game design
document; choices made along the way are in `DECISIONS.md`.

**Current phase: 3 (detection and police).** Phases 0 to 2 are done.

## How to run it
Double-click `index.html`. No internet needed.

| Action | Keyboard | Controller | Phone |
|---|---|---|---|
| Move | W A S D / arrow keys | Left stick or D-pad | Drag a thumb anywhere |
| Dash (uses stamina) | Hold Shift | Hold X or right trigger | Hold the Dash button |
| Use: press to hide, drop or load the van; hold to take, pick up or drive home | E or Space | A | Use button |
| Look around | Click the game, then move the mouse (Esc lets go) | Right stick | Drag on the right side of the screen |
| Zoom in / out | Mouse wheel | | Pinch with two fingers on the right side |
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


## Being seen (Phase 3)
Everyone has a **vision cone** drawn on the ground, cut off by walls. Cream means calm, yellow
with a **?** means suspicious, red with a **!** means alerted or chasing. What they notice:

| What | Effect |
|---|---|
| A take, while it happens or just after | Instant: a civilian is alerted, an officer chases |
| You carrying a body | Fills their awareness in under a second |
| A body on the ground | Fills it about as fast; they don't know it was you |
| A stain (within 5 m) | They walk over to look. A civilian who gets there is alerted |
| You dashing within 6 m, in view | Fills slowly (about 2 seconds) |
| Noise: a take (3 m) or dashing (5 m) | They turn to look; an officer comes over |

- **Civilians:** suspicious ones stop and stare. An alerted one runs to the nearest
  officer and raises the alarm when it gets there, unless you take it on the way. Then it leaves.
- **Alarms** add heat: the nearest officer comes to investigate, faster each time, and the
  second alarm brings another patrol.
- **Police** walk a fixed route. If they see you take, carry or keep dashing, they **chase**:
  faster than you walk, slower than you dash. If one touches you, you're **caught** and the
  night's haul is lost. Break their line of sight and they search where they last saw you,
  then give up. Hiding works only if no chasing officer watches you do it.
- **Escape:** while chased, hold Use at the van to get away with what's already in it.
- **Clean sweep** now also needs nobody to have been alerted all night.

## Tools (Phase 4)

- **Call out:** press Q (pad Y, or the Call button on a phone). Trusting animals nearby come
  over to you; others refuse, and anyone already suspicious of you hurries away. Fewer come after
  each alarm. Police who hear it come to look.
- **Stash a body:** while carrying, press Use next to an empty bin or bush. Nobody can see it
  there. Hold Use at the spot to take it back out. You cannot hide in a spot with a body in it,
  and anything still stashed when the night ends is lost.
- **Clean up:** hold Use next to a stain for 2.5 seconds to scrub it away. Being watched while
  you scrub looks suspicious.
- **Hide:** the Hidden tag turns red ("They saw you hide!") if an officer watched you get in.

- **Arrows at the screen edge** point at nearby people you cannot see: cream = calm, yellow ? =
  suspicious, red ! = has seen you. Blue rim = police.

## Third-person camera

The camera sits behind the otter and you turn it. Movement is relative to where the camera
looks. Left alone while you walk, it drifts round behind you. Walls push it in closer. It also
widens when you dash, leans in during a take, drops low when you hide, and the screen edges
darken with a heartbeat when someone is starting to notice you. On a phone the joystick is the
left side of the screen.

## Folders
- `data/`: every tuning number (`tuning.js`), species, upgrades, districts. Change a value and refresh.
- `js/`: one small file per system (`input`, `player`, `world`, `nav`, `perception`, `hiding`, `civilians`, `police`, `actions`, `effects`, `night`, `camera`, `hud`, `debug`, `main`).
- `lib/`: Three.js.
- `models/`: the otter and its animations (`.glb`, plus the `.js` copies the game loads).
- `art/`: `style_anchor.png` and concept images. `prompts/`: the exact prompts used.
- `assets/manifest.json`: every generated asset, its prompt and approval status.
