// node tests/shot_game.js <outdir> [enemy]
// Screenshots of the built index.html at phone/tablet/desktop sizes in staged battle states (typing a
// real valid word, the windup with the word about to be devoured, a parry, an overload), plus a check
// for console errors and network requests.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const enemy = process.argv[3] || 'jelly';
  const b = await chromium.launch();
  const sizes = [[360, 640, 3], [390, 844, 3], [1280, 800, 1]];
  let problems = 0;
  for (const [w, h, dpr] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 800 });
    const errs = [], reqs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) reqs.push(r.url()); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + `?enemy=${enemy}&fast=1&seed=11`);
    await p.waitForFunction(() => window.SH && SH.game && SH.game.ready, null, { timeout: 10000 });
    await p.waitForTimeout(900);
    const tag = `${enemy}_${w}x${h}`;
    // build up a 3-rule stack with real words, then type most of a valid 4th-stack word
    await p.evaluate(async () => {
      const g = SH.game, L = SH.lexicon, bt = g.Game.battle;
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let k = 0; k < 2; k++) { const i = bt.stack.goodWords(3)[0]; for (const c of L.words[i]) g.onKey(c); g.onKey('!'); await sleep(700); }
      bt.charge = 0.45;
      const i = bt.stack.goodWords(2).sort((a, b) => L.words[b].length - L.words[a].length)[0];
      for (const c of L.words[i].slice(0, -1)) g.onKey(c);
      window.__word = L.words[i];
    });
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(out, `game_${tag}_typing.png`) });
    // windup: the foe telegraphs and shows the word it will devour
    await p.evaluate(() => { const g = SH.game; g.onKey(window.__word.slice(-1)); g.Game.battle.charge = 0.999; });
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, `game_${tag}_windup.png`) });
    // cast during the windup = parry
    await p.evaluate(() => SH.game.onKey('!'));
    await p.waitForTimeout(480);
    await p.screenshot({ path: path.join(out, `game_${tag}_parry.png`) });
    // overload: a word at full depth
    await p.evaluate(async () => {
      const g = SH.game, L = SH.lexicon, bt = g.Game.battle;
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let k = 0; k < 4 && bt.stack.rules.length < bt.stack.max; k++) { const i = bt.stack.goodWords(3)[0]; for (const c of L.words[i]) g.onKey(c); g.onKey('!'); await sleep(600); }
      bt.charge = 0.2;
      const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) g.onKey(c);
      await sleep(250);
      g.onKey('!');
    });
    await p.waitForTimeout(470);
    await p.screenshot({ path: path.join(out, `game_${tag}_overload.png`) });
    const info = await p.evaluate(() => ({ W: SH.scene.W, H: SH.scene.H, scale: SH.scene.scale, stats: SH.game.Game.battle && SH.game.Game.battle.stats.overloads }));
    console.log(tag, JSON.stringify(info), errs.length ? 'ERRORS ' + JSON.stringify(errs) : 'no console errors', reqs.length ? 'REQUESTS ' + JSON.stringify(reqs) : 'no network requests');
    problems += errs.length + reqs.length;
    await p.close();
  }
  await b.close();
  process.exit(problems ? 1 : 0);
})();
