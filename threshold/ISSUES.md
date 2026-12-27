# What's wrong with build 11

A pass over the live game on 27 December 2026, after George played it and said it was nothing like what they had in mind. Numbers marked (bot) come from a test player, so they show a pattern, not what a person would get.

## Why it wasn't caught

- Phase 2 says to move on only when one room is "properly fun", and calls it the most important phase. Nobody had answered that, and six more phases were built on top.
- Every check asked "does it work?". None asked "does a new player know what to do?" or "is this Door Kickers?". Every test passed on a game that isn't fun.
- The controls in the design were all put on the screen at once. The design also says "if it's awkward with a thumb, it changes". That should have been raised and wasn't.

## It isn't Door Kickers

1. **You can rarely attack from two sides.** When a floor starts, only 23% of the rooms with enemies can be reached at two different doors without fighting through another room first (60 floors counted).
2. **There is no outside.** Everybody starts in one small room with about two doors out of it. No choice of where to start, and no windows.
3. **Breaches never play out.** The game stops by itself about 20 times on a first floor, every 2 seconds or so (bot).
4. **Sword fighters stand and watch.** With no path left and an awake enemy within 4 m in plain view, they did nothing 26% of the time in one batch of seven floors and 86% in another (bot).
5. **A Knight and an Orc can't hurt each other.** Face to face, both shields stop everything. After 60 seconds neither had won.
6. **Nothing shows progress.** No sign of which rooms are safe, so there's no satisfaction in working through a building.
7. **Sight lines didn't matter.** This is the biggest one, and George had to point it out after this list was first written. People traded blows until somebody's health ran out, so it made little difference who saw whom first. Nobody could be told to watch a spot, and what the guards could see was never shown on the map.

## The screen

8. **Too many buttons:** 20 with one hero picked, 18 with a door picked.
9. **Signals explain nothing.** Sun, Moon and Star are always there, usually greyed out. Two pairs through two doors takes about 18 touches by hand.
10. **The first button a new player sees says "Hold here",** under an empty slider.
11. **The party starts in a cupboard,** with health bars on top of each other. 6 of 17 doors are in view and a third of the map area is black.
12. **Seeing the whole floor makes people 15 points wide,** too small to touch.
13. **Cracked walls are everywhere,** and mean nothing unless you have a Barbarian.

## Drawing

14. **The line doesn't follow the finger at walls.** Swiping across a wall away from a door sends it more than 1.5 m from the finger 29% of the time, and one line in five is over twice as long as the swipe. Swiping straight through a door is fine.
15. **Lines come out kinked,** with odd notches round pillars.
16. **The map can jump when you lift your finger.** 170 points in one stroke out of four tried.

## Loot

17. **Four or more boxes a floor.** That was in the design, and George now wants one a floor.

## The unfinished replacement has faults too

- Its drawing is better but not good enough: 16% stray more than 1.5 m, 8% are over twice as long.
- No room in the new building can be hit through two doors from the outside. The first breach has to be able to come from two sides.

## Checks from now on

- Can the first room be hit from two sides?
- Does the line stay under the finger, walls included?
- How many buttons are on screen, and does a new player know what each does?
- Nothing else gets built until George has played one floor and said it's right.
- Does it matter which way people look? Measure it, don't assume it.

## What build 12 does about it

One building, played by itself. The old ten floors are still in the code but can't be reached. Measured with a test player, so these are patterns, not promises.

| Problem | Now |
|---|---|
| 1, 2 | A building in a yard with four places to start. The first room can be hit through two doors. |
| 3 | Time stops when everybody is in place, and only a death stops a breach. |
| 4, 5 | Swords run at whoever they can see close by. Two blows knock a shield aside, and coming from behind goes round it. |
| 6 | Safe rooms get a tick. |
| 7 | Everybody has to see, turn and aim before they strike. Two hits settle it. Guards' views are drawn on the map, anybody's eyes can be pointed at a spot, and red stripes mark floor nobody will look at. |
| 8, 9, 10 | 5 buttons to begin with, 8 with somebody picked, no signals. Two pairs through two doors takes 8 touches. |
| 11, 12, 13 | The whole building fits on the screen. One cracked wall, and anybody can blow it. |
| 14, 15, 16 | Lines stay by the finger, and the map only moves if you move it. |
| 17 | One chest, opened when the building is yours. |

What it's worth to think about sight lines:

- Two people going through a door take 0.6 hits if nobody is watching it, 1.0 if one guard is, 1.3 if two are and about 2 if three are.
- Four people through one door lose somebody in the first room about half the time. Two pairs through two doors almost never do.
- A Ranger who steps out in front of an open doorway loses nothing if they're watching it. Looking elsewhere, with a guard on the other side facing them, costs about 2 of their 5 health.

## What Door Kickers does that this building still doesn't

From its trailers and screenshots on Steam (looked at as stills, not in motion), a PC Gamer piece that goes through one mission door by door, and two Steam threads of tips.

- **Long sight lines.** Its buildings have corridors, so one open door can show you, or show them, three rooms away. The Gatehouse is seven closed boxes, and most views stop at the next wall. This is the biggest difference left.
- **Noise brings people to you.** They open doors on the way, and that opens up new sight lines behind your back. Here most guards hold their post and turn round, and only the ones on their rounds come to look.
- **People don't stop at every door.** They flow through unless they're told to wait. Here everybody always waits.

What it confirmed: colour is what you can see and flat blue is what you can't, people can be told to keep their eyes on one spot while they walk, two pairs from two sides at once is the classic answer, and going past a doorway you haven't checked gets you shot in the back.

## What build 13 does about it

The corridors and the guards who come to look are in. Going straight through a door without waiting is still only an idea.

George also found that powers didn't work. Pointing frost into a dark room was possible, but it was only used from the far end of the line, and stopping to shoot came first. In the raid used to find the fault, the Ranger died still holding it. Tapping a door also hid the power button. Nothing tested powers in a raid, which is how it was missed. Now every power that can be aimed is tested into a dark room, and the browser check does it as a player would.

Measured with a test player over 30 raids each, on the new building with 12 guards. It doesn't use powers or listen for footsteps, so treat this as a floor:

- Two pairs through two doors: 29 won, about 1.2 dead.
- One crowd: 26 won, about 1.3 dead.
- Two pairs who peek first and share out the corners: 25 won, about 1.5 dead.

So on this building planning only helps the test player a little. Most of its losses come from standing in a corridor with an archer at the end, and from guards who came to look and caught it from behind. The first room is gentle: nobody died in it in 12 tries, whichever way they went in.
