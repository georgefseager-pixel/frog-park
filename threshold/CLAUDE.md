# Threshold
Read DESIGN.md before any task. Current phase: 8. Everything but the real art is done. That waits for George's approval.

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
- After changing any screen, let the monkey loose: tests/monkey.gd presses things at random and finds freezes.
- Sounds and tunes come from src/tools/make_sounds.py. Run it again after changing it.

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
