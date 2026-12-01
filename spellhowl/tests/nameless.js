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
  // win the current spellkin quickly (in the middle of a challenge it is straight on to the next)
  const winOne = async () => {
    await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 10000 });
    const info = await p.evaluate(() => ({ id: SH.game.Game.def.id, bindHidden: document.querySelector('.bind-row').style.visibility === 'hidden', hp0: SH.game.Game.battle.hp }));
    await p.evaluate(() => { const bt = SH.game.Game.battle; bt.hp = Math.max(1, bt.hp - 9); bt.foeHp = 1; bt.bind = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
    await p.waitForFunction(() => SH.game.Game.endT > 0 || SH.game.Game.mode !== 'battle', null, { timeout: 10000 });
    info.bound = await p.evaluate(() => SH.game.Game.mode === 'bind');
    info.hpEnd = await p.evaluate(() => SH.game.Game.battle && SH.game.Game.battle.hp);
    return info;
  };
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
  ok(f0 && f0.x === 11 && f0.y === 45 && !f0.named, 'a Nameless fisherman stands beside the causeway over the stream, unnamed');
  await sleep(300);
  await shot('1_blurred');

  // walk down the trail into his line of sight
  await p.evaluate(() => { SH.world.input.dir = 'down'; });
  await p.waitForFunction(() => SH.world.npcs.find((q) => q.id === 'fisher').alert > 0, null, { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => { SH.world.input.dir = null; });
  const seen = await p.evaluate(() => ({ y: SH.world.y, busy: SH.world.busy }));
  ok(seen.busy && seen.y === 45, `he spots Wren stepping onto the causeway, the only way on (row ${seen.y}): !`);
  await sleep(150);
  await shot('2_spotted');
  await p.waitForFunction(() => !document.getElementById('dialog').hidden, null, { timeout: 8000 }).catch(() => {});
  const f1 = await fisher(), w1 = await p.evaluate(() => ({ x: SH.world.x, y: SH.world.y }));
  ok(Math.abs(f1.x - w1.x) + Math.abs(f1.y - w1.y) === 1 && f1.x === 12, `he walks up to Wren (now at ${f1.x},${f1.y}) and speaks`);
  ok((await dlg()).who === 'NAMELESS', 'he speaks as NAMELESS');
  await shot('3_challenge');
  await closeTalk();

  // one continuous fight: he stands in it first, then sends out a frog; when it falls, straight on to a snail
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 8000 });
  await sleep(1300);
  const intro = await p.evaluate(() => ({ key: SH.game.scene.enemy.key, sketch: SH.game.scene.enemy.sketch, foe: document.getElementById('foe-name').textContent, bubble: !document.getElementById('bubble').hidden && document.getElementById('bubble-word').textContent }));
  ok(intro.key === 'por_fisher' && intro.sketch === 1 && intro.foe === 'NAMELESS' && /UP YOU GET/.test(intro.bubble), `the fight opens with him in it, uncoloured, calling out: "${intro.bubble}"`);
  await shot('3b_in_fight');
  const a = await winOne();
  ok(a.id === 'frog' && a.bindHidden && !a.bound, 'then he pulls back and sends out a PUDDLE FROG: no BIND bar, no binding even with it full');
  await p.waitForFunction(() => SH.game.Game.def.id === 'snail', null, { timeout: 6000 }).catch(() => {});
  const mid = await p.evaluate(() => ({ mode: SH.game.Game.mode, key: SH.game.scene.enemy.key, hp: SH.game.Game.battle && SH.game.Game.battle.hp }));
  ok(mid.mode === 'battle' && mid.key === 'por_fisher', 'no break: the frog fades and he steps straight back in, still in the fight');
  await sleep(900);
  await shot('3c_next');
  const c = await winOne();
  ok(c.id === 'snail' && c.hp0 === mid.hp && c.hp0 === a.hpEnd, `the TEACUP SNAIL next, with Wren's HP carried over (${a.hpEnd} -> ${c.hp0})`);
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(400);
  const res = await p.evaluate(() => document.querySelector('.panel').textContent);
  ok(/THE NAMELESS/.test(res) && /belong to the Nameless/.test(res), 'one results screen for the whole challenge');
  await p.click('text=CONTINUE');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(700);

  // beaten: he lets you name him
  const bt = await dlg();
  ok(bt.open && bt.who === 'NAMELESS', 'he admits defeat');
  await closeTalk();
  await p.waitForFunction(() => SH.game.Game.mode === 'name', null, { timeout: 6000 });
  await sleep(500);
  ok(await p.evaluate(() => SH.game.scene.enemy && SH.game.scene.enemy.sketch === 1), "on the naming screen he is still an uncoloured sketch");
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
  ok(await p.evaluate(() => SH.game.scene.enemy && SH.game.scene.enemy.sketch === 0), "the colour floods back into him");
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
  const after = await p.evaluate(() => ({ y: SH.world.y, map: SH.world.map.id, mode: SH.game.Game.mode, busy: SH.world.busy }));
  ok(after.mode === 'world' && !after.busy && (after.map === 'crossing' || after.y >= 45), `walking past him now: no challenge, over the causeway (${after.map} row ${after.y})`);
  await p.evaluate(() => { SH.game.enterWorld('meadow', 12, 45, 'left'); SH.world.roamers.forEach((r) => { r.gone = true; }); SH.world.input.a = true; });
  await sleep(1500);
  const talk = await dlg();
  ok(talk.who === 'RIVER' && talk.open, `talking to him now: friendly lines, by name (${talk.who}: ${talk.text})`);
  await closeTalk();

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'nameless OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
