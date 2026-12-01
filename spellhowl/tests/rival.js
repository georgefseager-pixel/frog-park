// node tests/rival.js <outdir>
// RAZZ, the rival: the sleepy house is locked until, after the bee queen, Wren first heads down the
// south road. Then he bursts out and slams into Wren (a jolt, knocked back a step), turns out to have
// named himself, and battles with the spellkin he bound and named himself (BONK the Spotcap, KABOOM
// the Lanternmoth: his names in the foe window, his portrait in the fight, no BIND). After a win he
// runs off south and is gone; the house door now has his note on it; he never appears again.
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
  const shot = (n) => p.screenshot({ path: path.join(out, 'rival_' + n + '.png') });
  const sleep = (ms) => p.waitForTimeout(ms);
  const G = (f, a) => p.evaluate(f, a);
  const dlg = () => G(() => ({ open: !document.getElementById('dialog').hidden, who: document.getElementById('dlg-name').textContent, text: document.getElementById('dlg-text').textContent }));
  const advanceAll = async () => { for (let k = 0; k < 20 && (await dlg()).open && !(await G(() => document.querySelectorAll('#dlg-choices button').length)); k++) { await G(() => SH.game.advanceDlg()); await sleep(70); } };
  // everything said in the current dialogue, line by line (skipping the typewriter), stopping at choices
  const readAll = async () => {
    await p.waitForFunction(() => SH.game.dlg().lines, null, { timeout: 5000 }).catch(() => {});
    const d = await G(() => SH.game.dlg());
    const all = (d.lines || []).join(' '), who = d.name || '';
    // then click through to the end (or to its choices)
    for (let k = 0; k < 40 && (await G(() => !!SH.game.dlg().lines)) && !(await G(() => document.querySelectorAll('#dlg-choices button').length)); k++) { await G(() => SH.game.advanceDlg()); await sleep(40); }
    return { text: ' ' + all, who };
  };
  const sleepyDoor = () => G(() => { const W = SH.world; W.x = 16; W.y = 17; W.dir = 'up'; W.move = null; W.input.a = true; });

  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?skipintro=1&party=jelly:bubble,frog:river');
  await G(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(300);
  await p.click('text=BEGIN');
  await sleep(800);

  // before the bee queen: the house is locked, someone snoring inside
  await sleepyDoor(); await sleep(400);
  ok(/snoring/.test((await readAll()).text), 'the sleepy house is locked: someone inside is snoring');

  // after the bee queen, the first walk down the south road
  await G(() => { const d = SH.game.Save.data; d.flags.kingDown = true; d.townName = 'TESTVALE'; SH.game.enterWorld('town', 11, 15, 'down'); });
  await sleep(300);
  await G(() => { SH.world.input.dir = 'down'; });
  await p.waitForFunction(() => SH.world.npcs.some((n) => n.id === 'rival'), null, { timeout: 5000 }).catch(() => {});
  await G(() => { SH.world.input.dir = null; });
  ok(await G(() => SH.world.busy && SH.game.Save.data.flags.rivalMet), 'heading south: the door of the sleepy house bangs open');
  await sleep(400);
  await shot('1_burst');
  await p.waitForFunction(() => !document.getElementById('dialog').hidden, null, { timeout: 8000 }).catch(() => {});
  const bump = await G(() => { const n = SH.world.npcs.find((q) => q.id === 'rival'); return { d: Math.abs(n.x - SH.world.x) + Math.abs(n.y - SH.world.y) }; });
  await sleep(300);
  await shot('2_bump');
  const d1 = await readAll();
  ok(bump.d <= 2 && d1.who === '???' && /OOF/.test(d1.text), `he slams into Wren:${d1.text.slice(0, 60)}`);
  ok(await G(() => /GIVE A NAME/.test(document.getElementById('dlg-choices').textContent)), 'Wren realises someone was missed, and goes to give him a name');
  await p.click('#dlg-choices button >> nth=0');
  await sleep(200);
  const named = await readAll();
  ok(/RAZZ/.test(named.text), 'but he named himself already: RAZZ');

  // the battle: his portrait first, then his own named spellkin
  await p.waitForFunction(() => SH.game.Game.mode === 'battle', null, { timeout: 8000 });
  await sleep(1300);
  const intro = await G(() => ({ key: SH.game.scene.enemy.key, sketch: SH.game.scene.enemy.sketch, foe: document.getElementById('foe-name').textContent, bind: document.querySelector('.bind-row').style.visibility }));
  ok(intro.key === 'por_rival' && !intro.sketch && intro.foe === 'RAZZ' && intro.bind === 'hidden', 'the fight opens with RAZZ himself (in full colour), no BIND bar');
  await shot('3_intro');
  let lastId = null;
  const win = async () => {
    await p.waitForFunction((last) => SH.game.Game.mode === 'battle' && !SH.game.Game.paused && SH.game.Game.battle && SH.game.Game.battle.state !== 'won' && SH.game.Game.def.id !== last && SH.game.scene.enemy.key !== 'por_rival', lastId, { timeout: 10000 });
    lastId = await G(() => SH.game.Game.def.id);
    const who = await G(() => ({ id: SH.game.Game.def.id, foe: document.getElementById('foe-name').textContent }));
    await G(() => { const bt = SH.game.Game.battle; bt.foeHp = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
    await p.waitForFunction(() => SH.game.Game.endT > 0 || SH.game.Game.mode !== 'battle', null, { timeout: 10000 });
    return who;
  };
  const a = await win();
  await shot('4_bonk');
  ok(a.id === 'moss' && a.foe === 'BONK', `first he sends out his Spotcap, ${a.foe}`);
  const c = await win();
  ok(c.id === 'moth' && c.foe === 'KABOOM', `then his Lanternmoth, ${c.foe}`);
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(400);
  ok(/VICTORY · RAZZ/.test(await G(() => document.querySelector('.panel').textContent)), 'one results screen: VICTORY · RAZZ');
  await p.click('text=CONTINUE');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(700);

  // he blusters and runs off south
  const after = await readAll();
  ok(after.who === 'RAZZ' && /lucky/i.test(after.text) && /south/.test(after.text), `he blusters and says he's off south:${after.text.slice(0, 90)}`);
  await p.waitForFunction(() => !SH.world.npcs.some((n) => n.id === 'rival'), null, { timeout: 10000 }).catch(() => {});
  ok(await G(() => !SH.world.npcs.some((n) => n.id === 'rival') && !SH.world.busy && SH.game.Save.data.flags.rivalBeaten), 'and tears off down the south road, out of the village');
  await shot('5_gone');
  // gone for now: the door has his note on it; walking south again, nothing happens
  await sleepyDoor(); await sleep(400);
  ok(/GONE NAMING STUFF/.test((await readAll()).text), 'the sleepy house door: GONE NAMING STUFF. — RAZZ');
  await G(() => { SH.game.enterWorld('town', 12, 15, 'down'); SH.world.input.dir = 'down'; });
  await sleep(1400);
  await G(() => { SH.world.input.dir = null; });
  ok(await G(() => !SH.world.npcs.some((n) => n.id === 'rival')), 'and he does not come back');

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'rival OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
