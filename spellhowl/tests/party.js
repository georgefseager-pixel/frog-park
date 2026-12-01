// node tests/party.js <outdir>
// The party: up to three spellkin fight for you in order, the first follows you about.
//  - the bar under the map: three slots (LEAD first); tap one then another to swap places (the
//    follower changes); with a slot picked, a reserve can be swapped in
//  - in battle the first healthy one stands in front: its name, HP and ★THEME in the status window;
//    a word in its theme hits harder (badge while typing, x1.5 on the hit)
//  - KIN tags in another (picked from a menu when there are two) and rouses the foe; one tagged in
//    says its own name when that fits the rules and has not been said
//  - a bite that drops one sends in the next; when all have fainted Wren steps up; when Wren falls,
//    home to the inn, where everyone is healed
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
  const shot = (n) => p.screenshot({ path: path.join(out, 'party_' + n + '.png') });
  const sleep = (ms) => p.waitForTimeout(ms);
  const G = (f, a) => p.evaluate(f, a);

  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?skipintro=1&party=jelly:bubble,frog:river,moth:glow');
  await G(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await sleep(300);
  await p.click('text=BEGIN');
  await sleep(800);

  // ---- the bar under the map
  const bar = await G(() => ({ slots: [...document.querySelectorAll('.pb-slot')].map((s) => s.textContent), follower: SH.world.follower && SH.world.follower.id }));
  ok(bar.slots.length === 3 && /BUBBLE/.test(bar.slots[0]) && /LEAD/.test(bar.slots[0]) && /SWEET/.test(bar.slots[0]) && /RIVER/.test(bar.slots[1]) && /WATER/.test(bar.slots[1]), 'the party bar: three slots with name, ★theme and HP; BUBBLE leads');
  ok(bar.follower === 'jelly', 'the lead follows Wren about');
  await shot('1_bar');
  await p.click('.pb-slot >> nth=0'); await p.click('.pb-slot >> nth=1'); await sleep(200);
  const sw = await G(() => ({ party: SH.game.Save.data.party.join(','), follower: SH.world.follower && SH.world.follower.id }));
  ok(sw.party === 'frog,jelly,moth' && sw.follower === 'frog', 'tap one, then another: they swap places, and the new lead follows (' + sw.party + ')');
  // ---- the SPELLKIN menu: party and box. A fourth spellkin waits in the box.
  await G(() => { const d = SH.game.Save.data; d.bound.snail = { name: 'TEACAKE', word: 'teacake' }; d.flags.kingDown = true; d.flags.rivalMet = true; d.townName = 'TESTVALE'; SH.game.enterWorld('meadow', 12, 1, 'down'); SH.world.roamers.forEach((r) => { r.gone = true; }); });
  await sleep(300);
  ok(await G(() => !document.querySelector('.pb-box')), 'out in Drizzle Dell, the party bar offers no box');
  await G(() => SH.game.showKinMenu('menu')); await sleep(300);
  const wildMenu = await G(() => ({ cards: document.querySelectorAll('.km-card').length, tiles: document.querySelectorAll('.km-tile').length, head: document.querySelector('.kinmenu').textContent }));
  ok(wildMenu.cards === 3 && wildMenu.tiles === 1 && /opens in town/.test(wildMenu.head), 'MENU > SPELLKIN in the wild: the party, and the box (marked "opens in town")');
  await p.click('.km-card >> nth=2'); await p.click('.km-tile >> nth=0'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party.join(',') === 'frog,jelly,moth'), 'swapping with the box out here is refused');
  await shot('2a_wild');
  await p.click('.km-card >> nth=1'); await p.click('.km-card >> nth=0'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party.join(',') === 'jelly,frog,moth' && SH.world.follower.id === 'jelly'), 'but the party can be reordered anywhere (and the new lead follows)');
  await p.click('text=DONE'); await sleep(200);
  await G(() => SH.game.closeMenu && SH.game.closeMenu());
  // in the village: the party bar opens the box, and stored spellkin can come and go
  await G(() => { SH.game.Game.menuOpen = false; SH.game.enterWorld('town', 3, 7, 'down'); });
  await sleep(300);
  ok(await G(() => /SPELLKIN BOX \(1\)/.test((document.querySelector('.pb-box') || {}).textContent || '')), 'in the village, the party bar has a SPELLKIN BOX button');
  await p.click('.pb-box'); await sleep(300);
  await p.click('.km-card >> nth=2'); await sleep(150);
  await shot('2b_menu');
  await p.click('.km-tile >> nth=0'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party.join(',') === 'jelly,frog,snail' && document.querySelector('.km-tile b span').textContent === 'GLOW'), 'tap a party spellkin, then one in the box: they swap (TEACAKE in, GLOW to the box)');
  await p.click('.km-card >> nth=2'); await p.click('text=MAKE LEAD'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party[0] === 'snail'), 'MAKE LEAD puts it first');
  await p.click('.km-card >> nth=1'); await p.click('text=SEND TO BOX'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party.join(',') === 'snail,jelly' && document.querySelectorAll('.km-tile').length === 2), 'SEND TO BOX moves it out of the party');
  await p.click('text=SORT: CAUGHT'); await sleep(150);
  ok(await G(() => /SORT: LEVEL/.test(document.querySelector('.km-sort').textContent)), 'the box can be sorted (caught, level, name, theme)');
  await p.click('.km-tile >> nth=0'); await p.click('text=ADD TO PARTY'); await sleep(200);
  ok(await G(() => SH.game.Save.data.party.length === 3), 'ADD TO PARTY fills the empty slot');
  // at least one always stays
  await G(() => { SH.game.Save.data.party = ['snail']; SH.game.showKinMenu(); }); await sleep(200);
  await p.click('.km-card >> nth=0'); await sleep(150);
  ok(await G(() => !/SEND TO BOX/.test(document.querySelector('.km-acts').textContent)), 'the last spellkin in the party cannot be sent away');
  await p.click('text=DONE'); await sleep(200);
  await G(() => { const d = SH.game.Save.data; d.party = ['jelly', 'frog', 'moth']; delete d.bound.snail; SH.game.renderParty(); });

  // ---- a fight: the lead stands in front with its theme
  await G(() => SH.world.hooks.battle('moss', { theme: 'glade' }));
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  const f0 = await G(() => ({ active: SH.game.Game.active, key: SH.game.scene.hero.key, name: document.getElementById('hero-name').textContent, theme: document.getElementById('hero-theme').textContent, hp: SH.game.Game.battle.hp, max: SH.game.Game.battle.maxHp, wren: SH.game.Save.data.maxHp }));
  ok(f0.active === 'jelly' && f0.key === 'jelly' && f0.name === 'BUBBLE' && /SWEET/.test(f0.theme), `BUBBLE fights in front, showing its theme: ${f0.theme}`);
  const lvInfo = await G(() => ({ lv: SH.game.kinLevel('jelly'), lvTag: document.getElementById('hero-lv').textContent, moth: [SH.game.kinLevel('moth'), SH.game.kinMax('moth'), SH.game.themeMult('moth')], jelly: SH.game.themeMult('jelly') }));
  ok(f0.max === 27 && lvInfo.lv === 3 && lvInfo.lvTag === '3', `with its own level and HP: the jelly starts at its species' Lv 3 (${f0.hp}/${f0.max} HP), shown as a level badge: ${lvInfo.lvTag}`);
  ok(lvInfo.moth[0] === 5 && lvInfo.moth[1] > 0 && lvInfo.moth[2] > lvInfo.jelly, `a later catch is stronger: the Lanternmoth starts at Lv 5, its theme ×${lvInfo.moth[2]} to the jelly's ×${lvInfo.jelly}`);
  // a sweet word: the badge while typing, then a stronger hit
  const sweet = await G(() => {   // a one-rule stack a common sweet word obeys
    const bt = SH.game.Game.battle, L = SH.lexicon, A = SH.rules.ATOMS; bt.charge = 0;
    const w = ['cake', 'candy', 'cookie', 'sugar', 'honey'].find((x) => L.idx(x) >= 0 && L.fields.sweet.mask[L.idx(x)] > 0);
    bt.stack.rules = [Object.assign(A.start.make(w[0]), { kind: 'start', param: w[0], family: 'start', icon: 'start' })];
    bt.stack.pool = L.words.map((_, i) => i).filter((i) => L.words[i][0] === w[0]);
    SH.ui.setRules(bt.stack.rules, bt.stack.mult(), -1, bt.stack.max);
    return w;
  });
  if (sweet) {
    for (const c of sweet) await G((c) => SH.game.onKey(c), c);
    const badge = await G(() => !document.getElementById('word-theme').hidden && document.getElementById('word-theme').textContent);
    ok(/SWEET/.test(badge), `typing "${sweet}": the word shows ${badge}`);
    await shot('3_theme');
    await G(() => SH.game.onKey('!'));
    await sleep(200);
    ok(await G(() => SH.game.Game.battle.stats.themed === 1), 'and it lands as a theme word');
  } else ok(false, 'found a sweet word');

  // ---- tag in: the menu, the foe stirs, and the new one says its name if it fits
  await G(() => {   // make RIVER's name fit: a one-rule stack 'starts with r'
    const A = SH.rules.ATOMS, bt = SH.game.Game.battle;
    bt.state = 'idle'; bt.charge = 0.2;
    bt.stack.rules = [Object.assign(A.start.make('r'), { kind: 'start', param: 'r', family: 'start', icon: 'start' })];
    bt.stack.pool = SH.lexicon.words.map((_, i) => i).filter((i) => SH.lexicon.words[i][0] === 'r');
  });
  await p.click('.k-kin'); await sleep(250);
  ok(await G(() => !document.getElementById('swapmenu').hidden && document.querySelectorAll('.sm-opt').length === 2), 'the KIN key: pick who to tag in (two on the bench)');
  await shot('4_swapmenu');
  const casts0 = await G(() => SH.game.Game.battle.stats.casts);
  await p.click('.sm-opt >> nth=0');
  await sleep(150);
  const t1 = await G(() => ({ active: SH.game.Game.active, charge: SH.game.Game.battle.charge }));
  ok(t1.active === 'frog' && t1.charge > 0.4, `RIVER is tagged in, and the foe grows restless (bite bar 0.20 -> ${t1.charge.toFixed(2)})`);
  await sleep(1100);
  const said = await G(() => ({ casts: SH.game.Game.battle.stats.casts, words: SH.game.Game.battle.stats.words, key: SH.game.scene.hero.key, theme: document.getElementById('hero-theme').textContent }));
  ok(said.casts === casts0 + 1 && said.words[said.words.length - 1] === 'river' && said.key === 'frog' && /WATER/.test(said.theme), `tagged in, RIVER says its own name (it fits the rules): "${said.words[said.words.length - 1]}"; the theme is now ${said.theme}`);
  await shot('5_tagged');
  const hpJelly = await G(() => SH.game.kinHp('jelly'));
  ok(hpJelly === f0.hp, 'BUBBLE keeps its HP on the bench');

  // ---- fainting: the next steps in; at the last, Wren steps up
  const faintNow = () => G(() => { const bt = SH.game.Game.battle; bt.hp = 1; bt.charge = 1; bt.state = 'idle'; });
  await faintNow();
  await p.waitForFunction(() => SH.game.Game.active !== 'frog', null, { timeout: 8000 });
  await sleep(1800);
  const n1 = await G(() => ({ active: SH.game.Game.active, key: SH.game.scene.hero.key, frog: SH.game.kinHp('frog') }));
  ok(n1.active === 'jelly' && n1.key === 'jelly' && n1.frog === 0, 'a bite drops RIVER (0 HP): BUBBLE, first healthy in the party, steps back in');
  await faintNow();
  await p.waitForFunction(() => SH.game.Game.active !== 'jelly', null, { timeout: 8000 });
  await sleep(1800);
  ok(await G(() => SH.game.Game.active === 'moth'), 'then GLOW');
  await faintNow();
  await p.waitForFunction(() => SH.game.Game.active === null, null, { timeout: 8000 });
  await sleep(1800);
  const alone = await G(() => ({ key: SH.game.scene.hero.key, name: document.getElementById('hero-name').textContent, themeHidden: document.getElementById('hero-theme').hidden, hp: SH.game.Game.battle.hp, kinBtn: document.querySelector('.k-kin').dataset.state }));
  ok(alone.key === 'hero' && alone.name === 'WREN' && alone.themeHidden && alone.kinBtn === 'empty', `all three fainted: WREN steps up, alone (${alone.hp} HP, no theme, nothing to tag in)`);
  await shot('6_alone');
  await faintNow();
  await p.waitForFunction(() => SH.game.Game.mode === 'results', null, { timeout: 10000 });
  await sleep(500);
  await p.click('text=WAKE UP');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await sleep(600);
  const home = await G(() => ({ map: SH.world.map.id, kin: ['jelly', 'frog', 'moth'].map((id) => SH.game.kinHp(id) === SH.game.kinMax(id)), hp: SH.game.Save.data.hp === SH.game.Save.data.maxHp }));
  ok(home.map === 'home' && home.kin.every(Boolean) && home.hp, 'when Wren falls: home to the inn, with everyone healed');

  // ---- a win keeps the fighter's HP for next time, and the spellkin standing share the EXP (and level up)
  await G(() => { const r = SH.game.Save.data.kin.jelly; r.level = 3; r.exp = SH.game.kinNext(3) - 5; });
  const maxBefore = await G(() => SH.game.kinMax('jelly'));
  await G(() => SH.world.hooks.battle('jelly', { theme: 'meadow' }));
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  const hpStart = await G(() => SH.game.Game.battle.hp);
  await G(() => { const bt = SH.game.Game.battle; bt.hp -= 7; bt.foeHp = 1; const L = SH.lexicon; const i = bt.stack.goodWords(3)[0] ?? bt.stack.livePool()[0]; for (const c of L.words[i]) SH.game.onKey(c); SH.game.onKey('!'); });
  await p.waitForFunction(() => ['results', 'bind'].includes(SH.game.Game.mode), null, { timeout: 10000 });
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  const kept = await G(() => ({ jelly: SH.game.kinHp('jelly'), max: SH.game.kinMax('jelly'), wren: SH.game.Save.data.hp, wmax: SH.game.Save.data.maxHp }));
  const grow = await G(() => ({ lv: SH.game.kinLevel('jelly'), max: SH.game.kinMax('jelly'), text: document.getElementById('overlay').textContent }));
  ok(grow.lv === 4 && /BUBBLE\s*\+\d+ EXP · Lv 4!/.test(grow.text) && grow.max > maxBefore, `BUBBLE earns EXP from the win and reaches Lv 4 (max HP ${maxBefore} -> ${grow.max})`);
  ok(kept.jelly === hpStart - 7 + (grow.max - maxBefore), `after a win BUBBLE keeps its HP for next time (${hpStart} -7, +${grow.max - maxBefore} from the level: ${kept.jelly})`);

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'party OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
