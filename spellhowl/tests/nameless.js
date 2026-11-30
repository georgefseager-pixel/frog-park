// node tests/nameless.js <outdir>
// The Nameless fisherman at the end of Drizzle Dell: rubbed out on the map; step into his line of
// sight and a ! pops up and he walks up to you; he sends out two spellkin back to back (no BIND bar,
// no binding, HP carries over); beat both and you name him (a WATER word): the smudge lifts on the
// naming screen, and from then on he is himself, with his new name, and never challenges you again.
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
  const shot = (n) => p.screenshot({ path: path.join(out, 'nameless_' + n + '.png') });
  const sleep = (ms) => p.waitForTimeout(ms);
  const dlg = () => p.evaluate(() => ({ open: !document.getElementById('dialog').hidden, who: document.getElementById('dlg-name').textContent, text: document.getElementById('dlg-text').textContent }));
  const closeTalk = async () => { for (let k = 0; k < 16 && (await dlg()).open; k++) { await p.evaluate(() => SH.game.advanceDlg()); await sleep(80); } };
  const fisher = () => p.evaluate(() => { const n = SH.world.npcs.find((q) => q.id === 'fisher'); return n && { x: n.x, y: n.y, alert: n.alert, named: SH.world.hooks.state.namelessName('fisher') }; });
  const winFight = async () => {
    await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
    const info = await p.evaluate(() => ({ id: SH.game.Game.def.id, bindHidden: document.querySelector('.bind-row').style.visibility === 'hidden', hp: SH.game.Game.battle.hp }));
    await p.evaluate(() => { const bt = SH.game.Game.battle; bt.foeHp = 1; bt.bind = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
    await p.waitForFunction(() => ['results', 'bind'].includes(SH.game.Game.mode), null, { timeout: 10000 });
    info.bound = await p.evaluate(() => SH.game.Game.mode === 'bind');
    await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
    await sleep(400);
    info.results = await p.evaluate(() => document.querySelector('.panel').textContent);
    await p.click('text=CONTINUE');
    await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
    await sleep(700);
    return info;
  };

  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?skipintro=1');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(300);
  await p.click('text=BEGIN');
  await sleep(800);
  // after the bee queen; Drizzle Dell, at the bottom crossing, critters shooed away
  await p.evaluate(() => { const d = SH.game.Save.data; d.flags.kingDown = true; d.townName = 'TESTVALE'; d.hp = 73; SH.game.enterWorld('meadow', 13, 38, 'down'); });
  await sleep(300);
  await p.evaluate(() => { SH.world.roamers.forEach((r) => { r.gone = true; }); SH.world.cooldown = 99; });
  const f0 = await fisher();
  ok(f0 && f0.x === 13 && f0.y === 45 && !f0.named, 'a Nameless fisherman stands by the flooded stream, unnamed');
  await sleep(300);
  await shot('1_blurred');

  // walk down the trail into his line of sight
  await p.evaluate(() => { SH.world.input.dir = 'down'; });
  await p.waitForFunction(() => SH.world.npcs.find((q) => q.id === 'fisher').alert > 0, null, { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => { SH.world.input.dir = null; });
  const seen = await p.evaluate(() => ({ y: SH.world.y, busy: SH.world.busy }));
  ok(seen.busy && seen.y <= 40 && seen.y >= 39, `he spots Wren stepping into his line of sight (at row ${seen.y}): !`);
  await sleep(150);
  await shot('2_spotted');
  await p.waitForFunction(() => !document.getElementById('dialog').hidden, null, { timeout: 8000 }).catch(() => {});
  const f1 = await fisher(), w1 = await p.evaluate(() => ({ x: SH.world.x, y: SH.world.y }));
  ok(Math.abs(f1.x - w1.x) + Math.abs(f1.y - w1.y) === 1 && f1.y < 45, `he walks up to Wren (now at ${f1.x},${f1.y}) and speaks`);
  ok((await dlg()).who === 'NAMELESS', 'he speaks as NAMELESS');
  await shot('3_challenge');
  await closeTalk();

  // two spellkin, back to back
  const a = await winFight();
  ok(a.id === 'frog' && a.bindHidden && !a.bound, 'he sends out a PUDDLE FROG: no BIND bar, and no binding even with it full');
  ok(/belongs to the Nameless/.test(a.results), 'the results say it belongs to the Nameless');
  const mid = await dlg();
  ok(mid.open && mid.who === 'NAMELESS', 'straight after, he calls up the next one');
  const hpBefore = await p.evaluate(() => SH.game.Save.data.hp);
  await closeTalk();
  const bsec = await p.evaluate(() => new Promise((r) => { const t = setInterval(() => { if (SH.game.Game.mode === 'battle' && SH.game.Game.battle) { clearInterval(t); r(SH.game.Game.battle.hp); } }, 50); }));
  ok(bsec === hpBefore, `no rest between: the second fight starts with the HP the first left (${bsec})`);
  const c = await winFight();
  ok(c.id === 'snail' && c.bindHidden, 'then a TEACUP SNAIL');

  // beaten: he lets you name him
  const bt = await dlg();
  ok(bt.open && bt.who === 'NAMELESS', 'he admits defeat');
  await closeTalk();
  await p.waitForFunction(() => SH.game.Game.mode === 'name', null, { timeout: 6000 });
  await sleep(500);
  ok(await p.evaluate(() => SH.game.scene.enemy && SH.game.scene.enemy.blur === 1), 'on the naming screen he is still a smudge');
  await shot('4_naming');
  for (const k of 'teapot') await p.evaluate((k) => SH.game.onKey(k), k);
  await p.evaluate(() => SH.game.onKey('!')); await sleep(300);
  ok(await p.evaluate(() => !SH.game.Game.naming.done), 'his name must be a water word (TEAPOT refused)');
  for (let i = 0; i < 6; i++) await p.evaluate(() => SH.game.onKey('<'));
  for (const k of 'river') await p.evaluate((k) => SH.game.onKey(k), k);
  await p.evaluate(() => SH.game.onKey('!'));
  await sleep(1400);
  await shot('5_restoring');
  await p.waitForFunction(() => SH.game.Game.mode === 'world', null, { timeout: 8000 });
  ok(await p.evaluate(() => SH.game.scene.enemy && SH.game.scene.enemy.blur === 0), 'the smudge lifts: he comes back into focus');
  await sleep(300);
  const named = await dlg();
  ok(named.who === 'RIVER' && (await fisher()).named === 'RIVER', 'he thanks Wren as RIVER, and keeps the name');
  await closeTalk();
  await sleep(300);
  await shot('6_restored');

  // he never challenges again; talking to him is just talking
  await p.evaluate(() => { const n = SH.world.npcs.find((q) => q.id === 'fisher'); SH.game.enterWorld('meadow', 13, 40, 'down'); });
  await sleep(300);
  await p.evaluate(() => { SH.world.roamers.forEach((r) => { r.gone = true; }); SH.world.input.dir = 'down'; });
  await sleep(1200);
  await p.evaluate(() => { SH.world.input.dir = null; });
  const after = await p.evaluate(() => ({ y: SH.world.y, mode: SH.game.Game.mode, busy: SH.world.busy }));
  ok(after.mode === 'world' && !after.busy && after.y >= 43, `walking down his line now: no challenge (reached row ${after.y})`);
  await p.evaluate(() => { SH.world.dir = 'down'; SH.world.input.a = true; });
  await sleep(1500);
  const talk = await dlg();
  ok(talk.who === 'RIVER' && talk.open, `talking to him now: friendly lines, by name (${talk.who}: ${talk.text})`);
  await closeTalk();

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'nameless OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
