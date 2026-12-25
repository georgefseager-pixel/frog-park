# Collateral

A superhero roguelike about planning your way in. The design and phases are in [PLAN.md](PLAN.md).

Play: https://georgefseager-pixel.github.io/frog-park/hero/

- `npm install`, then `npm run dev` to run it, `npm test` for the rule tests and the bot, `npm run build` to make `dist/`.
- `src/sim/` is the whole game with no screen: fixed 60 steps a second and fully repeatable. `src/view/` only draws it.
- Every feel number is in `src/sim/tuning.ts`, and most have a slider under Settings > Tuning.
- With `npx vite preview --port 4179` running, `node tools/look.cjs` plays the opening by touch and `node tools/screens.cjs` checks every screen. Pictures go to `shots/`. Both take a URL, so they can check the live page.
- To publish, run `npm run build`, then `bash tools/publish.sh <commit message file>`. It pushes this branch and puts `dist/` in the `hero/` folder of `gh-pages`. Touch nothing else there, and never touch `main`.
- Buildings are made in `src/sim/gen.ts` from a code like `bank-7k3f-2`, and `src/sim/ways.ts` counts the rooms you can leap into. `test/gen.ts` is the checker; raise the count in `test/gen-*.test.ts` to check more. `node tools/tour.cjs <url> <codes>` photographs any of them.
- The week (skipped crimes, requests, obituaries, unlocks) is in `src/sim/week.ts`; the villains are listed in `src/sim/foes.ts`, with what they do in `src/sim/foe.ts` (the Landlord's is `src/sim/lord.ts`); milestones are in `src/sim/miles.ts`; costumes and hats are in `src/looks.ts`; the corner map is `src/mini.ts`; the map is in `src/map.ts`. Their buildings have codes too, such as `lord-7k3f-5` or `overtime-7k3f-5`.
- Reputation (what moves it, what it does) is in `src/sim/rep.ts`; titles are in `src/sim/titles.ts`; origins are in `src/sim/powers.ts`.
- Police are in `src/sim/police.ts`: what they think of you, when they come, and what they do inside.
- Furniture and rooftops are drawn in `src/view/furniture.ts`, and which rooms go in which kind of building is in `src/sim/gen.ts`.
- What powers grow into is in `src/sim/ups.ts`; the week itself (calls, rewards, how the city adapts) is in `src/sim/run.ts`.
- Powers are described in `src/sim/powers.ts` and carried out in the powers section of `src/sim/sim.ts`. `node tools/screens.cjs <url> night,fall,city,picker,powA,powB,powC,powD,powE,powF,powG,powH,powI,powK,powL,powM,powN,origins,miles,looks,foes,week,scrolla,scrollb,upa,upb,names,police,roof` tries them through the real buttons.
