// node tests/dpad.js
// Presses each on-screen D-pad button with real touch input, twice in a row, at phone size, and
// checks that Wren moves in that direction every time and that the buttons never move.
// (Regression: the pressed-state class was 'down', which is also the down button's position class.)
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await p.evaluate(() => { localStorage.clear(); SH.game.enterWorld('town', 4, 10, 'up'); SH.world.npcs.forEach((n) => { n.wander = 0; }); });   // clear ground, villagers still
  await p.waitForTimeout(500);
  const rects = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.dkey')].map((k) => [k.dataset.d, k.getBoundingClientRect().toJSON()])));
  const start = await rects();
  const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  for (const round of [1, 2]) {
    for (const d of ['down', 'up', 'right', 'left']) {
      const r = (await rects())[d];
      const before = await p.evaluate(() => [SH.world.x, SH.world.y]);
      // hold the button long enough for one step, then release
      await p.dispatchEvent(`.dkey[data-d="${d}"]`, 'pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 });
      await p.waitForTimeout(150);
      await p.dispatchEvent(`.dkey[data-d="${d}"]`, 'pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true });
      await p.waitForFunction(() => !SH.world.move, null, { timeout: 2000 });
      await p.waitForTimeout(80);
      const after = await p.evaluate(() => [SH.world.x, SH.world.y, SH.world.dir]);
      const moved = [after[0] - before[0], after[1] - before[1]];
      ok(after[2] === d && moved[0] === DELTA[d][0] && moved[1] === DELTA[d][1], `round ${round}: ${d} button moves Wren ${d} (moved ${moved})`);
    }
  }
  const end = await rects();
  ok(Object.keys(start).every((d) => start[d].x === end[d].x && start[d].y === end[d].y), 'D-pad buttons stay in place after being pressed');
  ok(!errs.length, errs.length ? errs.join(' | ') : 'no errors');
  console.log(fails ? `${fails} FAILED` : 'D-pad OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
