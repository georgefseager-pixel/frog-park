# Threshold
Read DESIGN.md before any task, then the last part of DECISIONS.md, which overrides it, and ISSUES.md for why.
Now: ONE building (src/raid.tscn, raid_main.gd), rebuilt round sight lines after George said build 11 wasn't what they had in mind. Build nothing more, and spread nothing to other floors, until George has played it and said it's right. The old ten floors (main.tscn) are kept but can't be reached.

## BRANCH: READ THIS BEFORE EVERY PUSH
- Everything goes to gh-pages. main is not used.
- This repo holds other games. Change nothing outside threshold/.
- NEVER force-push, reset or clear gh-pages.
- "Push it" or "let me test it" means: run src/tools/deploy.sh.
- If the push is refused, stop and tell me.
- Not done until the live version.txt shows the new build number.

## GODOT
- If godot is missing, run src/tools/setup.sh. There is no editor window.
- Run every test with src/tools/test.sh.
- After changing any screen, let the monkey loose: tests/raid_monkey.gd (the building) or tests/monkey.gd (the old floors) presses things at random. Look for SCRIPT ERROR in what it prints as well.
- Sounds and tunes come from src/tools/make_sounds.py. Run it again after changing it.

- tests/speed.gd says how long each frame takes to work out. Run it after adding anything that's drawn or worked out all the time.
- One part of the browser check: ONLY=powers node tests/phone_test.js .export <pictures>.

- Before changing how fights work, measure it: tests/watched_door.gd (is an unwatched door better?), tests/duel.gd (does looking matter?), tests/first_breach.gd and tests/raids.gd (one door or two?).

## RULES
- Do not add features that are not in DESIGN.md. Put ideas in IDEAS.md.
- Work only on the current phase. No approval needed during it.
- At the end of a phase, deploy and stop so I can play it.
- sim/ must not use anything from view/ or ui/.
- No numbers in code. Use data/tuning.json.
- Test every rule in sim/. Run all tests before deploying.
- No randomness in combat.
- Do not use any art-generating service (Meshy, OpenAI, PixelLab or others) without George's approval. Plain shapes drawn in code only.
- Tone: bright, classic fantasy, big personalities, light humour.
