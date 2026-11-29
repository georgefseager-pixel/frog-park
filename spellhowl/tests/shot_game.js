// node tests/shot_game.js <outdir> [enemy]
// Screenshots of the built index.html at phone/tablet/desktop sizes in staged battle states,
// and a report of console errors and network requests (there must be none beyond the page).
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const enemy = process.argv[3] || 'wolf';
  const b = await chromium.launch();
  const sizes = [[360, 640, 3], [390, 844, 3], [1280, 800, 1]];
  let problems = 0;
  for (const [w, h, dpr] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 800 });
    const errs = [], reqs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reqs.push(r.url()); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?enemy=' + enemy);
    await p.waitForFunction(() => window.SH && SH.game && SH.game.ready, null, { timeout: 10000 });
    await p.waitForTimeout(300);
    const tag = `${enemy}_${w}x${h}`;
    // 1. typing a valid word
    await p.evaluate(() => { const g = SH.game; g.Demo.charge = 0.35; for (const c of 'swa') g.onKey(c); });
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(out, `game_${tag}_typing.png`) });
    // 2. windup: the foe telegraphs and shows the word it will devour
    await p.evaluate(() => { const g = SH.game; g.onKey('n'); g.Demo.charge = 0.999; });
    await p.waitForTimeout(450);
    await p.screenshot({ path: path.join(out, `game_${tag}_windup.png`) });
    // 3. cast during windup = parry, captured mid-effect
    await p.evaluate(() => SH.game.cast());
    await p.waitForTimeout(520);
    await p.screenshot({ path: path.join(out, `game_${tag}_parry.png`) });
    const info = await p.evaluate(() => ({ W: SH.scene.W, H: SH.scene.H, scale: SH.scene.scale, lex: SH.lexicon.words.length, ms: SH.lexicon.loadMs }));
    console.log(tag, JSON.stringify(info), errs.length ? 'ERRORS ' + JSON.stringify(errs) : 'no console errors', reqs.length ? 'REQUESTS ' + JSON.stringify(reqs) : 'no network requests');
    problems += errs.length + reqs.length;
    await p.close();
  }
  await b.close();
  process.exit(problems ? 1 : 0);
})();
