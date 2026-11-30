// node tests/bind.js <outdir>
// Browser test of the binding flow on the built page (390x844):
//  1. fill the bind bar, finish the foe -> the binding screen appears with a full stack (three rules)
//  2. a typo does not use up the one chance; a valid full-stack word binds and names the species
//  3. the foe's name is ??? before, and the binding word everywhere after (foe window, menu)
//  4. a named species again: a full bar is bonus EXP, no binding; a new species: SKIP beats it as
//     usual; a binding word that misses a rule: it slips away, still a victory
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
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  const sleep = (ms) => p.waitForTimeout(ms);

  // fill the bar and land a killing blow with a real word
  const finishWithFullInk = () => p.evaluate(async () => {
    const g = SH.game, L = SH.lexicon, bt = g.Game.battle;
    bt.bind = 0.999; bt.foeHp = 1; bt.charge = 0;
    const st = bt.stack, i = st.goodWords(3)[0] ?? st.livePool()[0];
    // a parry tops the bar up; simplest is a direct fill event
    bt.bind = 1; SH.ui.setBind(1);
    for (const c of L.words[i]) g.onKey(c);
    g.onKey('!');
  });

  await p.goto(url);
  await p.evaluate(() => localStorage.clear());
  await p.goto(url + '?enemy=jelly&fast=1&seed=4');
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(700);
  ok(await p.evaluate(() => document.getElementById('foe-name').textContent) === '???', 'unbound foe is shown as ???');
  await finishWithFullInk();
  await p.waitForFunction(() => SH.game.Game.mode === 'bind', null, { timeout: 8000 });
  await sleep(900);
  await p.screenshot({ path: path.join(out, 'bind_1_screen.png') });
  const rules = await p.evaluate(() => SH.game.Game.binding.stack.rules.length);
  ok(rules === 3, 'binding screen offers a three-rule word (the early foes stack three)');

  // a typo keeps the chance
  await p.evaluate(() => { for (const c of 'qzxqv') SH.game.onKey(c); SH.game.onKey('!'); });
  await sleep(300);
  ok(await p.evaluate(() => SH.game.Game.binding && !SH.game.Game.binding.done), 'a non-word does not spend the one chance');
  await p.evaluate(() => { for (let k = 0; k < 5; k++) SH.game.onKey('<'); });

  // the real binding word
  const word = await p.evaluate(() => { const st = SH.game.Game.binding.stack, L = SH.lexicon; const i = st.goodWords(3)[0] ?? st.livePool()[0]; return L.words[i]; });
  await p.evaluate((w) => { for (const c of w) SH.game.onKey(c); }, word);
  await sleep(200);
  await p.screenshot({ path: path.join(out, 'bind_2_typed.png') });
  await p.evaluate(() => SH.game.onKey('!'));
  await sleep(1800);
  await p.screenshot({ path: path.join(out, 'bind_3_bound.png') });
  // the naming ceremony: letters round the ring, the pop, the name plate, then the card
  await p.waitForSelector('.ceremony.naming', { timeout: 6000 });
  await sleep(2600);
  await p.screenshot({ path: path.join(out, 'bind_3b_naming.png') });
  await p.waitForSelector('.ceremony .cer-go:not([disabled])', { timeout: 15000 });
  await p.screenshot({ path: path.join(out, 'bind_3c_name_card.png') });
  const card = await p.evaluate(() => document.querySelector('.ceremony .cer-card').textContent);
  ok(card.includes('A NEW NAME') && card.includes(word.toUpperCase()) && card.includes('BOOK OF NAMES'), 'the naming card shows the new name, how it takes it, and the book of names');
  ok(card.split(word.toUpperCase()).length >= 3, 'its reaction lines use the new name');
  const kinds = await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  ok(kinds.includes('naming'), 'the naming ceremony plays before the results');
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(500);
  await p.screenshot({ path: path.join(out, 'bind_4_results.png') });
  const saved = await p.evaluate(() => SH.game.Save.data.bound.jelly);
  ok(saved && saved.name === word.toUpperCase(), `bound and named "${saved && saved.name}" after the binding word`);
  await p.click('text=CONTINUE');
  await p.waitForSelector('.ceremony.levelup', { timeout: 4000 });
  await p.waitForSelector('.ceremony .cer-go:not([disabled])', { timeout: 15000 });
  await p.screenshot({ path: path.join(out, 'bind_4b_levelup.png') });
  const lv = await p.evaluate(() => ({ card: document.querySelector('.ceremony .cer-card').textContent, d: SH.game.Save.data }));
  ok(lv.d.level === 2 && lv.card.includes('Lv 2') && lv.card.includes('FRIENDS') && lv.d.palPower === 0.2, `first win: the level-up scene shows Lv 2 and its perk (friends +${lv.d.palPower * 100}%)`);
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(400);
  await p.evaluate(() => SH.game.showMenu());
  await sleep(300);
  ok((await p.evaluate(() => document.getElementById('overlay').textContent)).includes(word.toUpperCase()), 'the menu lists the species by its new name');
  await p.screenshot({ path: path.join(out, 'bind_5_menu.png') });

  // second fight: the name shows in battle; a wrong binding word lets it slip away
  await p.goto(url + '?enemy=jelly&fast=1&seed=9');
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(700);
  ok(await p.evaluate(() => document.getElementById('foe-name').textContent) === word.toUpperCase(), 'the foe window uses the species name');
  // the named jelly is now a FRIEND: its button lights up when its name fits the rules, and helps once
  const pal0 = await p.evaluate((w) => {
    const A = SH.rules.ATOMS, bt = SH.game.Game.battle;
    const fits = bt.palFits(w);
    // force a one-rule stack its name obeys (and keep the foe from biting meanwhile)
    bt.charge = 0;
    bt.stack.rules = [Object.assign(A.start.make(w[0]), { kind: 'start', param: w[0], family: 'start', icon: 'start' })];
    bt.stack.pool = SH.lexicon.words.map((_, i) => i).filter((i) => SH.lexicon.words[i][0] === w[0]);
    SH.ui.setRules(bt.stack.rules, bt.stack.mult(), -1, bt.stack.max);
    SH.game.refreshPal();
    return { fits, state: document.querySelector('.k-pal').dataset.state, label: document.getElementById('pal-name').textContent, hp: bt.foeHp };
  }, word);
  ok(pal0.state === 'ready' && pal0.label === word.toUpperCase(), `the FRIEND button shows ${pal0.label} when its name fits the rules`);
  await p.click('.k-pal');
  await sleep(1700);
  await p.screenshot({ path: path.join(out, 'bind_6_friend.png') });
  const pal1 = await p.evaluate(() => ({ hp: SH.game.Game.battle.foeHp, state: document.querySelector('.k-pal').dataset.state, used: SH.game.Game.battle.palUsed }));
  ok(pal1.used && pal1.hp < pal0.hp && pal1.state === 'used', `tapping it: the friend bounds in and hits for ${pal0.hp - pal1.hp}, then is BUSY for the rest of the fight`);
  // a species is bound once: a full bar against the named jelly is bonus EXP, not another binding
  const exp0 = await p.evaluate(() => SH.game.Save.data.exp + 0);
  await finishWithFullInk();
  await p.waitForFunction(() => SH.game.Game.mode === 'results' || SH.game.Game.mode === 'bind', null, { timeout: 10000 });
  const r2 = await p.evaluate(() => ({ mode: SH.game.Game.mode, text: document.getElementById('overlay').textContent }));
  ok(r2.mode === 'results' && /BIND BONUS \+\d+ EXP/.test(r2.text), 'a full bar against an already-named species skips the binding and gives a BIND BONUS of EXP');

  // a new species: SKIP on the binding screen just beats it as usual
  await p.goto(url + '?enemy=moss&fast=1&seed=5');
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(700);
  await finishWithFullInk();
  await p.waitForFunction(() => SH.game.Game.mode === 'bind', null, { timeout: 8000 });
  await sleep(600);
  ok(await p.evaluate(() => document.querySelector('.k-swap span').textContent === 'SKIP' && getComputedStyle(document.querySelector('.k-swap')).visibility === 'visible'), 'the binding screen offers SKIP (in place of SWAP)');
  await p.screenshot({ path: path.join(out, 'bind_7_skip.png') });
  await p.click('.k-swap');
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  const r3 = await p.evaluate(() => ({ won: SH.game.Game.lastResult.won, bound: !!SH.game.Save.data.bound.moss, text: document.getElementById('overlay').textContent }));
  ok(r3.won && !r3.bound && /skipped/.test(r3.text), 'SKIP: the spotcap is beaten as usual, not bound');

  // and a wrong binding word still lets it slip away
  await p.goto(url + '?enemy=moss&fast=1&seed=6');
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(700);
  await finishWithFullInk();
  await p.waitForFunction(() => SH.game.Game.mode === 'bind', null, { timeout: 8000 });
  await sleep(600);
  const miss = await p.evaluate(() => { const st = SH.game.Game.binding.stack, L = SH.lexicon;
    return L.words.find((w) => w.length >= 3 && !st.check(w).ok && st.check(w).reason === 'rules'); });
  await p.evaluate((w) => { for (const c of w) SH.game.onKey(c); SH.game.onKey('!'); }, miss);
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  const lr = await p.evaluate(() => SH.game.Game.lastResult);
  ok(lr.won && !(await p.evaluate(() => SH.game.Save.data.bound.moss)), `a missed binding ("${miss}") still wins, and the spotcap stays unnamed`);

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'binding flow OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
