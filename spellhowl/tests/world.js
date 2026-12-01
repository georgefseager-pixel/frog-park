// node tests/world.js <outdir>
// Overworld walkthrough on the built page (390x844): new game -> Petalbrook -> into the Word Lab,
// talk to Prof. Fennel -> out -> south (once the bee queen is down) into Drizzle Dell -> a roaming critter catches Wren ->
// battle -> win -> back on the map with the jelly gone -> a nap at Gran's. Screenshots along the way;
// fails on console errors or if any step does not happen.
const { chromium } = require('playwright');
const passCeremonies = require('./ceremony_helper');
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

  // the intro has its own test (tests/intro.js): start with everyone named and the lab scene done
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?skipintro=1');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(300);
  await p.click('text=BEGIN');
  await sleep(1100);
  await shot('1_intro');
  ok((await W()).mode === 'world' && (await W()).map === 'town', 'new game starts in Petalbrook');
  await closeTalk();
  await sleep(200);
  await shot('2_town');

  // to the lab: east lane -> north to the lab door (18,6)
  await p.evaluate(() => SH.game.enterWorld('town', 18, 8, 'up'));
  await sleep(300);
  await walk('up', 2);
  const atHall = await W();
  ok(atHall.map === 'lab', `entered the Word Lab through its door (now ${atHall.map} ${atHall.x},${atHall.y})`);
  await sleep(400);
  await walk('up', 3);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(700);
  await shot('3_elder');
  ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === 'PROF. FENNEL'), 'talked to Prof. Fennel');
  await closeTalk();

  // leave and go south to the meadow
  await walk('down', 6);
  ok((await W()).map === 'town', 'left the lab back into town');
  await p.evaluate(() => { SH.game.enterWorld('town', 11, 16, 'down'); });
  await walk('down', 6);
  ok((await W()).map === 'town', 'the gardener keeps the south road shut before the bee queen is beaten');
  await closeTalk();
  await p.evaluate(() => { SH.game.Save.data.flags.kingDown = true; SH.game.Save.data.flags.rivalMet = true; SH.game.Save.data.townName = 'TESTVALE'; SH.game.enterWorld('town', 11, 16, 'down'); });   // (RAZZ has his own test)
  await walk('down', 6);
  const drift = await W();
  ok(drift.map === 'meadow', 'once she is, walked south into Drizzle Dell');
  await sleep(600);
  await shot('4_meadow');
  // it rains in the meadow: puddles you can splash through, and its own critters
  const rain = await p.evaluate(() => {
    const w = SH.world, m = w.map, kinds = [...new Set(w.roamers.map((r) => r.enemy))].sort().join(',');
    const pud = []; m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'u') pud.push([x, y]); }));
    const pf = pud.find(([x, y]) => '.*"='.includes(m.rows[y][x - 1]));
    return { fx: m.fx, theme: m.theme, kinds, puddles: pud.length, pud: pf };
  });
  ok(rain.fx === 'rain' && rain.theme === 'rain' && rain.puddles >= 10, `the meadow is rainy (${rain.puddles} puddles; battles use the rain backdrop)`);
  ok(rain.kinds === 'frog,moss,snail', 'puddle frogs, teacup snails and spotcaps roam there (no jellies): ' + rain.kinds);
  // (a fresh visit with the critters shooed off, so none of them interrupts the splash)
  await p.evaluate(([x, y]) => { SH.game.enterWorld('meadow', x - 1, y, 'right'); const w = SH.world; w.roamers.forEach((r) => { r.gone = true; }); w.cooldown = 5; }, rain.pud);
  await sleep(300);
  await p.evaluate(() => { SH.world.input.dir = 'right'; });
  await p.waitForFunction((x) => SH.world.x >= x, rain.pud[0], { timeout: 2500 }).catch(() => {});
  await p.evaluate(() => { SH.world.input.dir = null; });
  const at = await p.evaluate(() => ({ x: SH.world.x, y: SH.world.y, busy: SH.world.busy }));
  ok(at.x >= rain.pud[0] && at.y === rain.pud[1], `Wren can walk through a puddle (onto ${rain.pud}: now at ${at.x},${at.y}${at.busy ? ' busy' : ''})`);
  await p.evaluate((d) => SH.game.enterWorld('meadow', d.x, d.y, 'down'), drift);
  await sleep(300);

  // let a jelly find us: stand near the nearest one and wait
  await p.evaluate(() => { const w = SH.world; const r = w.roamers[0]; w.x = r.x; w.y = r.y - 3; w.move = null; w.dir = 'down'; });
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 15000 }).catch(() => {});
  ok((await W()).mode === 'battle', 'a roaming critter noticed Wren and started a battle');
  await sleep(1700);
  await shot('5_battle');
  // win quickly
  await p.evaluate(() => { const bt = SH.game.Game.battle; bt.foeHp = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
  await p.waitForFunction(() => ['results', 'bind'].includes(SH.game.Game.mode), null, { timeout: 10000 });
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(500);
  await p.click('text=CONTINUE');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(600);
  const back = await p.evaluate(() => ({ mode: SH.game.Game.mode, map: SH.world.map.id, gone: SH.world.roamers.filter((r) => r.gone).length, hp: SH.game.Save.data.hp }));
  ok(back.mode === 'world' && back.map === 'meadow' && back.gone === 1, `back in the dell after the win, that critter gone (hp now ${back.hp})`);
  await shot('6_after');

  // menu, then a nap at Gran's
  await p.evaluate(() => SH.game.showMenu());
  await sleep(300);
  await shot('7_menu');
  await p.click('text=BACK TO ADVENTURE');
  await p.evaluate(() => { SH.game.Save.data.hp = 40; SH.game.enterWorld('home', 2, 4, 'up'); });
  await sleep(400);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(1200);
  ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === 'COCOA'), 'talked to the innkeeper (named COCOA) across the counter');
  await p.evaluate(() => SH.game.advanceDlg()); await sleep(200);
  await p.evaluate(() => SH.game.advanceDlg());
  await p.waitForSelector('.dlg-choices button', { timeout: 4000 }).catch(() => {});
  await sleep(200);
  await shot('8_gran');
  const rest = await p.$('.dlg-choices button:has-text("NAP")');
  if (rest) { await rest.click(); await sleep(1600); }
  const hp = await p.evaluate(() => [SH.game.Save.data.hp, SH.game.Save.data.maxHp]);
  ok(hp[0] === hp[1], `a nap at Gran's restores HP from 40 to ${hp[0]}/${hp[1]}`);
  await closeTalk();

  // losing a fight: wake at home and be able to walk again
  await p.evaluate(() => SH.game.enterWorld('meadow', 12, 3, 'down'));
  await sleep(300);
  await p.evaluate(() => SH.world.hooks.battle('jelly', { roamer: SH.world.roamers[0].id, theme: 'meadow' }));
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  await p.evaluate(() => { SH.game.Game.battle.hp = 1; SH.game.Game.battle.charge = 1; });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 15000 });
  await sleep(500);
  await p.click('text=WAKE UP');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(900);
  await closeTalk();
  const woke = await W();
  ok(woke.map === 'home', 'lost the fight and woke at home');
  await walk('down', 1); await walk('left', 1);
  const moved = await W();
  ok(moved.x !== woke.x || moved.y !== woke.y, `can walk after waking (${woke.x},${woke.y} -> ${moved.x},${moved.y})`);

  // the hill path: Bea blocks it until a moss critter is beaten, then the king waits on the summit
  await p.evaluate(() => { delete SH.game.Save.data.flags.kingDown; SH.game.Save.data.defeated = ['jelly']; SH.game.enterWorld('town', 11, 3, 'up'); });
  await sleep(300);
  ok(await p.evaluate(() => SH.world.npcs.find((n) => n.id === 'guard').x === 11), 'Bea blocks the hill path before a moss critter is beaten');
  await p.evaluate(() => { SH.game.Save.data.defeated = ['jelly', 'moss']; SH.game.enterWorld('town', 11, 3, 'up'); });
  await sleep(300);
  await walk('up', 3);
  ok((await W()).map === 'hill', 'the hill path opens once a moss critter is beaten');
  await p.evaluate(() => SH.game.enterWorld('hill', 10, 4, 'up'));
  await sleep(400);
  await p.evaluate(() => { SH.world.input.a = true; });
  await sleep(500);
  await shot('9_boss');
  await closeTalk();
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 4000 }).catch(() => {});
  ok(await p.evaluate(() => SH.game.Game.mode === 'battle' && SH.game.Game.def.id === 'king'), 'speaking to the king on the hilltop starts the boss battle');

  // the bee queen, beaten on the hill but not bound, roams the Mossy Glade; once bound, she is gone for good
  const bees = await p.evaluate(() => {
    const d = SH.game.Save.data; d.flags.kingDown = true; delete d.bound.king;
    SH.game.enterWorld('glade', 1, 11, 'right');
    const a = SH.world.roamers.filter((r) => r.enemy === 'king').length;
    SH.game.enterWorld('town', 22, 9, 'left'); SH.game.enterWorld('glade', 1, 11, 'right');
    const again = SH.world.roamers.filter((r) => r.enemy === 'king').length;
    d.bound.king = { name: 'BUZZY', word: 'buzzy' };
    SH.game.enterWorld('town', 22, 9, 'left'); SH.game.enterWorld('glade', 1, 11, 'right');
    const after = SH.world.roamers.filter((r) => r.enemy === 'king').length;
    delete d.bound.king; delete d.flags.kingDown;
    return [a, again, after];
  });
  ok(bees[0] === 1 && bees[1] === 1 && bees[2] === 0, `an unbound bee queen roams the Mossy Glade (and comes back each visit: ${bees[0]}, ${bees[1]}); bound, she is gone (${bees[2]})`);

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'overworld OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
