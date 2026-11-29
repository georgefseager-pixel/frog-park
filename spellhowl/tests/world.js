// node tests/world.js <outdir>
// Overworld walkthrough on the built page (390x844): new game -> town -> into the Lexicon Hall,
// talk to the elder -> out -> south into the Hushwood Drifts -> a roaming wolf catches Wren ->
// battle -> win -> back on the map with the wolf gone -> inn rest. Screenshots along the way;
// fails on console errors or if any step does not happen.
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = (n) => p.screenshot({ path: path.join(out, 'world_' + n + '.png') });
  const sleep = (ms) => p.waitForTimeout(ms);
  const W = () => p.evaluate(() => ({ map: SH.world.map.id, x: SH.world.x, y: SH.world.y, dir: SH.world.dir, talking: !SH.game.Game.mode || !document.getElementById('dialog').hidden, mode: SH.game.Game.mode }));
  const closeTalk = async () => { for (let k = 0; k < 12 && !(await p.evaluate(() => document.getElementById('dialog').hidden)); k++) { await p.evaluate(() => SH.game.advanceDlg()); await sleep(60); } };
  // walk: hold a direction for n tiles
  const walk = async (dir, n) => {
    for (let i = 0; i < n; i++) {
      const before = await W();
      await p.evaluate((d) => { SH.world.input.dir = d; }, dir);
      await p.waitForFunction((b) => { const w = SH.world; return (w.x !== b.x || w.y !== b.y || w.map.id !== b.map) && !w.move; }, before, { timeout: 2500 }).catch(() => {});
      await p.evaluate(() => { SH.world.input.dir = null; });
      await sleep(30);
    }
  };

  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(300);
  await p.click('text=BEGIN');
  await sleep(1100);
  await shot('1_intro');
  ok((await W()).mode === 'world' && (await W()).map === 'town', 'new game starts in Emberhold');
  await closeTalk();
  await sleep(200);
  await shot('2_town');

  // to the hall: plaza -> east -> north to the hall door (22,7)
  await p.evaluate(() => SH.game.enterWorld('town', 18, 8, 'up'));
  await sleep(300);
  await walk('up', 2);
  const atHall = await W();
  ok(atHall.map === 'hall', `entered the Lexicon Hall through its door (now ${atHall.map} ${atHall.x},${atHall.y})`);
  await sleep(400);
  await walk('up', 3);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(700);
  await shot('3_elder');
  ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === 'ELDER ASH'), 'talked to the elder');
  await closeTalk();

  // leave and go south to the drifts
  await walk('down', 6);
  ok((await W()).map === 'town', 'left the hall back into town');
  await p.evaluate(() => { SH.game.enterWorld('town', 11, 16, 'down'); });
  await walk('down', 4);
  const drift = await W();
  ok(drift.map === 'drifts', 'walked south into the Hushwood Drifts');
  await sleep(600);
  await shot('4_drifts');

  // let a wolf find us: step into the nearest drift and wait
  await p.evaluate(() => { const w = SH.world; const r = w.roamers[0]; w.x = r.x; w.y = r.y - 3; w.move = null; w.dir = 'down'; });
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 15000 }).catch(() => {});
  ok((await W()).mode === 'battle', 'a roaming wolf noticed Wren and started a battle');
  await sleep(1700);
  await shot('5_battle');
  // win quickly
  await p.evaluate(() => { const bt = SH.game.Game.battle; bt.foeHp = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
  await p.waitForFunction(() => ['results', 'bind'].includes(SH.game.Game.mode), null, { timeout: 10000 });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(500);
  await p.click('text=CONTINUE');
  await sleep(600);
  const back = await p.evaluate(() => ({ mode: SH.game.Game.mode, map: SH.world.map.id, gone: SH.world.roamers.filter((r) => r.gone).length, hp: SH.game.Save.data.hp }));
  ok(back.mode === 'world' && back.map === 'drifts' && back.gone === 1, `back in the drifts after the win, that wolf gone (hp now ${back.hp})`);
  await shot('6_after');

  // menu, then the inn
  await p.evaluate(() => SH.game.showMenu());
  await sleep(300);
  await shot('7_menu');
  await p.click('text=BACK TO THE SNOW');
  await p.evaluate(() => { SH.game.Save.data.hp = 40; SH.game.enterWorld('inn', 2, 4, 'up'); });
  await sleep(400);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(1200);
  ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === 'INNKEEPER'), 'talked to the innkeeper across the counter');
  await p.evaluate(() => SH.game.advanceDlg()); await sleep(200);
  await p.evaluate(() => SH.game.advanceDlg());
  await p.waitForSelector('.dlg-choices button', { timeout: 4000 }).catch(() => {});
  await sleep(200);
  await shot('8_inn');
  const rest = await p.$('.dlg-choices button:has-text("REST")');
  if (rest) { await rest.click(); await sleep(1600); }
  const hp = await p.evaluate(() => [SH.game.Save.data.hp, SH.game.Save.data.maxHp]);
  ok(hp[0] === hp[1], `resting at the inn restores HP from 40 to ${hp[0]}/${hp[1]}`);
  await closeTalk();

  // losing a fight: wake at the inn and be able to walk again
  await p.evaluate(() => SH.game.enterWorld('drifts', 8, 9, 'down'));
  await sleep(300);
  await p.evaluate(() => SH.world.hooks.battle('wolf', { roamer: SH.world.roamers[0].id, theme: 'hushwood' }));
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  await p.evaluate(() => { SH.game.Game.battle.hp = 1; SH.game.Game.battle.charge = 1; });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 15000 });
  await sleep(500);
  await p.click('text=WAKE UP');
  await sleep(900);
  await closeTalk();
  const woke = await W();
  ok(woke.map === 'inn', 'lost the fight and woke at the inn');
  await walk('down', 1); await walk('left', 1);
  const moved = await W();
  ok(moved.x !== woke.x || moved.y !== woke.y, `can walk after waking (${woke.x},${woke.y} -> ${moved.x},${moved.y})`);

  // the north gate: barred until the barrow spirit falls, then the wyrm waits on the summit
  await p.evaluate(() => { SH.game.Save.data.defeated = ['wolf']; SH.game.enterWorld('town', 11, 3, 'up'); });
  await sleep(300);
  ok(await p.evaluate(() => SH.world.npcs.find((n) => n.id === 'guard').x === 11), 'the gate warden blocks the gate before the spirit is beaten');
  await p.evaluate(() => { SH.game.Save.data.defeated = ['wolf', 'wight']; SH.game.enterWorld('town', 11, 3, 'up'); });
  await sleep(300);
  await walk('up', 3);
  ok((await W()).map === 'spire', 'the gate opens once the spirit is beaten');
  await p.evaluate(() => SH.game.enterWorld('spire', 10, 4, 'up'));
  await sleep(400);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(500);
  await shot('9_boss');
  await closeTalk();
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 4000 }).catch(() => {});
  ok(await p.evaluate(() => SH.game.Game.mode === 'battle' && SH.game.Game.def.id === 'wyrm'), 'speaking to the shape on the summit starts the boss battle');

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'overworld OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
