// node tests/bind.js <outdir>
// Browser test of the binding flow on the built page (390x844):
//  1. fill the bind bar, finish the foe -> the binding screen appears with a full stack (three rules)
//  2. a typo does not use up the one chance; a valid full-stack word binds and names the species
//  3. the foe's name is ??? before, and the binding word everywhere after (foe window, menu)
//  4. a second run where the binding word misses a rule: the foe slips away, still a victory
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
  ok(lv.d.level === 2 && lv.card.includes('Lv 2') && lv.card.includes('HINT') && lv.d.hints === 4, `first win: the level-up scene shows Lv 2 and its perk (hints now ${lv.d.hints})`);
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
  await finishWithFullInk();
  await p.waitForFunction(() => SH.game.Game.mode === 'bind', null, { timeout: 8000 });
  await sleep(600);
  const miss = await p.evaluate(() => { const st = SH.game.Game.binding.stack, L = SH.lexicon;
    return L.words.find((w) => w.length >= 3 && !st.check(w).ok && st.check(w).reason === 'rules'); });
  await p.evaluate((w) => { for (const c of w) SH.game.onKey(c); SH.game.onKey('!'); }, miss);
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  const lr = await p.evaluate(() => SH.game.Game.lastResult);
  ok(lr.won && (await p.evaluate(() => SH.game.Save.data.bound.jelly.name)) === word.toUpperCase(), `a missed binding ("${miss}") still wins and keeps the first name`);

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'binding flow OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
