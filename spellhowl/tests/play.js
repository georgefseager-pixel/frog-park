// node tests/play.js <outdir>
// End-to-end on the built index.html at phone size: title -> overworld -> a full fight played by an
// in-page bot (types through the real input path, reads the dictionary for valid words) -> results
// -> back on the map -> level-up gift in the menu; then an idle fight that must be lost (Wren wakes
// at home). Fails on any console error or network request.
const { chromium } = require('playwright');
const passCeremonies = require('./ceremony_helper');
const path = require('path');

(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = [], reqs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) reqs.push(r.url()); });
  const shot = (n) => p.screenshot({ path: path.join(out, n + '.png') });

  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?skipintro=1');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await p.waitForTimeout(400);
  await shot('flow_1_title');
  await p.click('text=BEGIN');
  await p.waitForTimeout(500);
  await p.evaluate(() => { while (!document.getElementById('dialog').hidden) SH.game.advanceDlg(); });
  await shot('flow_2_world');
  await p.evaluate(() => SH.world.hooks.battle('jelly', { theme: 'meadow' }));   // a jelly finds Wren
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  await p.waitForTimeout(1900);                   // intro mosaic + FIGHT!

  // in-page bot: find a word for the current stack, type it letter by letter, cast; parry when possible
  const result = await p.evaluate(async () => {
    const g = SH.game, L = SH.lexicon;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    g.Game.speed = 2;   // monster runs at 2x so the test finishes quickly
    let minPool = 1e9, casts = 0, shots = [];
    for (let guard = 0; guard < 400 && g.Game.mode === 'battle' && g.Game.battle; guard++) {
      const bt = g.Game.battle;
      if (bt.state === 'won' || bt.state === 'lost') break;
      const st = bt.stack.stats();
      minPool = Math.min(minPool, st.cand);
      const pool = bt.stack.goodWords(3);
      if (!pool.length) { g.onKey('~'); await sleep(200); continue; }
      const w = L.words[pool.sort((a, b) => L.words[b].length - L.words[a].length)[Math.floor(Math.random() * Math.min(6, pool.length))]];
      for (const ch of w) { g.onKey(ch); await sleep(25); }
      // hold for a parry if the foe is about to wind up
      for (let k = 0; k < 20 && bt.state === 'idle' && bt.charge > 0.85; k++) await sleep(50);
      g.onKey('!'); casts++;
      await sleep(260);
    }
    return { mode: g.Game.mode, casts, minPool, state: g.Game.battle && g.Game.battle.state };
  });
  await p.waitForTimeout(400);
  await shot('flow_3_battle_end');
  // a strong fight may fill the bind bar: then the binding screen comes first
  await p.waitForFunction(() => ['results', 'bind'].includes(SH.game.Game.mode), null, { timeout: 15000 });
  if (await p.evaluate(() => SH.game.Game.mode === 'bind')) {
    await p.waitForTimeout(800);
    await p.evaluate(() => { const g = SH.game, st = g.Game.binding.stack, L = SH.lexicon;
      const i = st.goodWords(3)[0] ?? st.livePool()[0]; for (const c of L.words[i]) g.onKey(c); g.onKey('!'); });
    console.log('binding screen reached and completed');
  }
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });   // a naming, if it was bound
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 15000 });
  await p.waitForTimeout(500);
  await shot('flow_4_results');
  const res1 = await p.evaluate(() => SH.game.Game.lastResult);
  console.log('fight 1:', JSON.stringify({ won: res1.won, time: Math.round(res1.stats.time), casts: res1.stats.casts, parries: res1.stats.parries, overloads: res1.stats.overloads, best: res1.stats.best, minPool: result.minPool }));

  await p.click('text=CONTINUE');
  const lvl = await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  const sv = await p.evaluate(() => ({ level: SH.game.Save.data.level, palPower: SH.game.Save.data.palPower }));
  console.log('after fight 1:', JSON.stringify(sv), 'ceremonies:', lvl.join(',') || 'none');
  if (sv.level >= 2 && !lvl.includes('levelup')) { console.log('FAIL: levelled up without the level-up scene'); errs.push('levelup'); }
  await p.waitForTimeout(500);
  await p.evaluate(() => SH.game.showMenu());
  await p.waitForTimeout(300);
  await shot('flow_5_menu');
  const lv = await p.evaluate(() => SH.game.Save.data);
  console.log('save after win:', JSON.stringify({ level: lv.level, exp: lv.exp, maxHp: lv.maxHp, defeated: lv.defeated }));
  await p.click('text=BACK TO ADVENTURE');

  // idle fight: must be lost
  await p.evaluate(() => SH.world.hooks.battle('jelly', { theme: 'meadow' }));
  await p.waitForFunction(() => SH.game.Game.mode === 'battle');
  await p.evaluate(() => { SH.game.Game.speed = 6; });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 60000 });
  const res2 = await p.evaluate(() => SH.game.Game.lastResult);
  console.log('fight 2 (idle):', JSON.stringify({ won: res2.won, time: Math.round(res2.stats.time) }));
  await p.waitForTimeout(500);
  await shot('flow_6_defeat');
  await p.click('text=WAKE UP');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await p.waitForTimeout(700);
  const wake = await p.evaluate(() => ({ map: SH.world.map.id, hp: SH.game.Save.data.hp, max: SH.game.Save.data.maxHp }));
  console.log('after defeat:', JSON.stringify(wake));
  if (wake.map !== 'home' || wake.hp !== wake.max) { console.log('FAIL: did not wake at home with full HP'); errs.push('wake'); }

  const ok = res1.won && !res2.won && !errs.length && !reqs.length;
  console.log(errs.length ? 'CONSOLE ERRORS ' + JSON.stringify(errs) : 'no console errors', reqs.length ? 'REQUESTS ' + JSON.stringify(reqs) : 'no network requests');
  console.log(ok ? 'PASS' : 'FAIL');
  await b.close();
  process.exit(ok ? 0 : 1);
})();
