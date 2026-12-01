// node tests/intro.js <outdir>
// The opening, end to end on the built page (390x844), through the real input paths:
//  1. BEGIN -> the professor's story (the Erasure; a rabbit and a flower become a jelly slime)
//  2. "Can you give it a go?" -> name yourself (any four letters; three letters are refused)
//  3. name the professor (a NATURE word; a non-nature word is refused) -> PROF. <NAME>
//  4. the village: the wild is closed; talk to each of the six townsfolk -> GIVE A NAME -> their
//     naming screen (their own rule) -> they take the name; names are unique
//  5. everyone named -> the lab: the professor is under attack -> the tutorial fight always ends in
//     a binding (a missed binding word just tries again) -> the jelly follows you on the map
//  6. the village has no name (a blank sign); home from Honey Hill, everyone gathers and you name it:
//     a NATURE word + a PLACE word, joined (PETAL + BROOK -> PETALBROOK)
const { chromium } = require('playwright');
const path = require('path');
const passCeremonies = require('./ceremony_helper');

(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = (n) => p.screenshot({ path: path.join(out, 'intro_' + n + '.png') });
  const type = async (w) => { for (const c of w) await p.evaluate((k) => SH.game.onKey(k), c); };
  const clear = async () => { for (let i = 0; i < 14; i++) await p.evaluate(() => SH.game.onKey('<')); };
  const storyTap = async (until, max = 140) => {
    for (let i = 0; i < max; i++) {
      if (await p.evaluate(until)) return;
      if (await p.evaluate(() => { const s = document.querySelector('.story'); return !!s && !s.hidden; })) await p.mouse.click(195, 300);
      await p.waitForTimeout(220);
    }
    throw new Error('story stuck');
  };
  const closeDlg = async () => {
    for (let i = 0; i < 40; i++) {
      if (await p.evaluate(() => document.getElementById('dialog').hidden || !!document.querySelector('#dlg-choices button'))) return;
      await p.evaluate(() => SH.game.advanceDlg()); await p.waitForTimeout(110);
    }
  };

  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await p.click('text=BEGIN');
  await p.waitForSelector('.story', { timeout: 5000 });
  await p.waitForTimeout(1600);
  await shot('1_professor');
  ok(await p.evaluate(() => document.querySelector('.story-name').textContent === '???'), 'the professor speaks without a name');
  // to the vignette: the rabbit and the flower
  await storyTap(() => !!SH.story && document.querySelector('.story-box').hidden);
  await p.waitForTimeout(2600);
  await shot('2_rabbit');
  await storyTap(() => !!document.querySelector('.story-choices button'));
  await shot('3_give_it_a_go');
  await p.click('.story-choices button');

  // name yourself: four letters
  await p.waitForFunction(() => SH.game.Game.mode === 'name', null, { timeout: 5000 });
  await p.waitForTimeout(500);
  await type('ivy'); await p.evaluate(() => SH.game.onKey('!')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => SH.game.Game.mode === 'name' && !SH.game.Game.naming.done), 'a three-letter name is refused (the rule is four letters)');
  await clear(); await type('nova');
  await shot('4_name_yourself');
  await p.evaluate(() => SH.game.onKey('!'));
  await p.waitForFunction(() => SH.game.Game.mode === 'story', null, { timeout: 5000 });
  ok(await p.evaluate(() => SH.game.Save.data.player === 'NOVA'), 'you are NOVA');

  // name the professor: a nature word
  await storyTap(() => SH.game.Game.mode === 'name');
  await p.waitForTimeout(500);
  await type('teapot'); await p.evaluate(() => SH.game.onKey('!')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !SH.game.Game.naming.done), 'TEAPOT is refused for the professor (not a nature word)');
  await clear(); await type('willow');
  await shot('5_name_professor');
  await p.evaluate(() => SH.game.onKey('!'));
  await p.waitForFunction(() => SH.game.Game.mode === 'story', null, { timeout: 5000 });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelector('.story-name').textContent === 'PROF. WILLOW'), 'he is PROF. WILLOW now');
  await storyTap(() => SH.game.Game.mode === 'world');
  await p.waitForTimeout(600);
  await shot('6_village');
  await closeDlg();

  // the wild is closed until the lab scene
  await p.evaluate(() => { SH.game.enterWorld('town', 22, 9, 'right'); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { SH.world.input.dir = 'right'; }); await p.waitForTimeout(260); await p.evaluate(() => { SH.world.input.dir = null; });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => SH.world.map.id === 'town' && !document.getElementById('dialog').hidden), 'the glade is closed until everyone is named and the lab scene is done');
  await closeDlg();

  // name the six townsfolk, each through their own naming screen
  const talkTo = async (map, id) => {
    await p.evaluate((m) => { if (SH.world.map.id !== m) SH.game.enterWorld(m, 3, 3, 'down'); }, map);
    await p.waitForTimeout(300);
    await p.evaluate((nid) => {
      const W = SH.world, n = W.npcs.find((q) => q.id === nid); n.wander = 0; n.move = null;
      for (const [dx, dy, d] of [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']]) {
        const x = n.x + dx, y = n.y + dy;
        if (W.map.rows[y] && '_.=*"R'.includes(W.map.rows[y][x])) { W.x = x; W.y = y; W.dir = d; W.move = null; break; }
      }
      W.input.a = true;
    }, id);
    await p.waitForTimeout(450);
  };
  const people = [['home', 'gran', 'drink'], ['town', 'guard', 'sweet'], ['town', 'gardener', 'flower'], ['town', 'child', 'game'], ['cottage', 'mother', 'food'], ['lab', 'aide', 'space']];
  for (const [map, id, field] of people) {
    await talkTo(map, id);
    await closeDlg();
    ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === '???'), `${id}: has no name, and asks for one`);
    await p.click('#dlg-choices button >> nth=0');
    await p.waitForFunction(() => SH.game.Game.mode === 'name', null, { timeout: 5000 });
    await p.waitForTimeout(400);
    if (id === 'gran') {
      // a name already taken is refused
      await type('nova'); await p.evaluate(() => SH.game.onKey('!')); await p.waitForTimeout(250);
      ok(await p.evaluate(() => !SH.game.Game.naming.done), 'a name someone already has is refused');
      await clear();
      await shot('7_naming_gran');
    }
    const w = await p.evaluate((f) => {
      const L = SH.lexicon, taken = Object.values(SH.game.Save.data.names).map((s) => s.toLowerCase());
      return L.words.find((x, i) => L.tiers[i] <= 1 && L.fields[f].mask[i] === 2 && x.length >= 4 && x.length <= 7 && !taken.includes(x));
    }, field);
    await type(w); await p.evaluate(() => SH.game.onKey('!'));
    await p.waitForFunction(() => SH.game.Game.mode === 'world', null, { timeout: 6000 });
    await p.waitForTimeout(250);
    ok(await p.evaluate(([nid, nw]) => SH.game.Save.data.names[nid] === nw.toUpperCase() && document.getElementById('dlg-name').textContent === nw.toUpperCase(), [id, w]), `${id} is named ${w.toUpperCase()} (${field}) and thanks you by name`);
    await closeDlg(); await p.waitForTimeout(700); await closeDlg();
  }
  ok(await p.evaluate(() => !!SH.game.Save.data.flags.townNamed), 'everyone in Petalbrook has a name');

  // the lab: the professor under attack
  await p.evaluate(() => SH.game.enterWorld('lab', 6, 6, 'up'));
  await p.waitForTimeout(1100);
  await shot('8_lab_attack');
  ok(await p.evaluate(() => document.getElementById('dlg-name').textContent === 'PROF. WILLOW' && SH.world.roamers.some((r) => r.id === 'lab:ambush')), 'entering the lab: the professor is under attack by a jelly');
  await closeDlg();
  await p.waitForFunction(() => SH.game.Game.mode === 'battle' && !SH.game.Game.paused, null, { timeout: 8000 });
  ok(await p.evaluate(() => document.getElementById('hero-name').textContent === 'NOVA'), 'the battle HUD uses your name');
  await p.evaluate(() => { const g = SH.game, bt = g.Game.battle, L = SH.lexicon; bt.foeHp = 1; bt.charge = 0; const i = bt.stack.goodWords(3)[0]; for (const c of L.words[i]) g.onKey(c); g.onKey('!'); });
  await p.waitForFunction(() => SH.game.Game.mode === 'bind', null, { timeout: 8000 });
  ok(true, 'the tutorial fight goes to a binding even with the BIND bar empty');
  await p.waitForTimeout(800);
  const miss = await p.evaluate(() => { const st = SH.game.Game.binding.stack, L = SH.lexicon; return L.words.find((x) => x.length >= 4 && st.check(x).reason === 'rules'); });
  await type(miss); await p.evaluate(() => SH.game.onKey('!')); await p.waitForTimeout(400);
  ok(await p.evaluate(() => SH.game.Game.mode === 'bind' && !SH.game.Game.binding.done), `a binding word that misses a rule ("${miss}") just tries again`);
  await clear();
  await p.evaluate(() => { const g = SH.game, st = g.Game.binding.stack, L = SH.lexicon; const i = st.goodWords(2)[0] ?? st.goodWords(3)[0]; for (const c of L.words[i]) g.onKey(c); g.onKey('!'); });
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'results' });
  await p.click('text=CONTINUE');
  await passCeremonies(p, { until: () => SH.game.Game.mode === 'world' });
  await p.waitForTimeout(700);
  await shot('9_tame');
  const fin = await p.evaluate(() => ({ d: SH.game.Save.data, f: SH.world.follower, who: document.getElementById('dlg-name').textContent }));
  ok(fin.d.flags.ambushDone && fin.d.follower === 'jelly' && fin.f && fin.f.id === 'jelly' && fin.d.bound.jelly, `the jelly is bound (${fin.d.bound.jelly && fin.d.bound.jelly.name}) and follows you`);
  ok(fin.who === 'PROF. WILLOW', 'the professor is astonished, and sends you east, then north');
  await closeDlg();
  // the wild is open now (east); the south road waits for the bee queen
  await p.evaluate(() => { SH.game.enterWorld('town', 22, 9, 'right'); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { SH.world.input.dir = 'right'; }); await p.waitForTimeout(500); await p.evaluate(() => { SH.world.input.dir = null; });
  await p.waitForTimeout(700);
  ok(await p.evaluate(() => SH.world.map.id === 'glade'), 'the wild is open now');
  const southTry = async () => {
    await p.evaluate(() => { SH.game.enterWorld('town', 11, 20, 'down'); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { SH.world.input.dir = 'down'; }); await p.waitForTimeout(500); await p.evaluate(() => { SH.world.input.dir = null; });
    await p.waitForTimeout(700);
    return p.evaluate(() => ({ map: SH.world.map.id, who: document.getElementById('dialog').hidden ? null : document.getElementById('dlg-name').textContent, text: document.getElementById('dlg-text').textContent, g: SH.world.npcs.find((n) => n.id === 'gardener'), gname: SH.game.Save.data.names.gardener }));
  };
  const shut = await southTry();
  ok(shut.map === 'town' && shut.g.x === 12 && shut.g.y === 20 && shut.who === shut.gname, `the gardener (${shut.who}) stands on the south road: Drizzle Dell waits for the bee queen`);
  await closeDlg();

  // the village has no name: a blank sign... until you come home from Honey Hill
  await p.evaluate(() => { SH.game.enterWorld('town', 9, 8, 'up'); SH.world.input.a = true; });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => /wandered off/.test(document.getElementById('dlg-text').textContent + (SH.world.map.signs['9,7'](SH.world.hooks.state) || []).join(' '))), 'the village sign is blank: its letters have wandered off');
  await closeDlg();
  await p.evaluate(() => { const d = SH.game.Save.data; d.flags.kingDown = true; d.defeated.push('moss', 'king'); SH.game.enterWorld('hill', 10, 28, 'down'); });
  await p.waitForTimeout(300);
  await p.evaluate(() => SH.game.enterWorld('town', 11, 1, 'down'));
  await p.waitForSelector('.story', { timeout: 4000 });
  await p.waitForTimeout(1500);
  await shot('10_village_gathers');
  await storyTap(() => SH.game.Game.mode === 'name');
  await p.waitForTimeout(400);
  await type('teapot'); await p.evaluate(() => SH.game.onKey('!')); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !SH.game.Game.naming.done), 'word 1 must be a nature word (TEAPOT is refused)');
  await clear(); await type('petal'); await p.evaluate(() => SH.game.onKey('!'));
  await p.waitForFunction(() => SH.game.Game.mode === 'name' && SH.game.Game.naming && !SH.game.Game.naming.done && /\+/.test(document.querySelector('.rules-head .hdr').textContent), null, { timeout: 6000 });
  await p.waitForTimeout(400);
  await type('brook');
  await shot('11_name_village');
  await p.evaluate(() => SH.game.onKey('!'));
  await storyTap(() => SH.game.Game.mode === 'world');
  await p.waitForTimeout(400);
  await p.evaluate(() => { SH.world.x = 9; SH.world.y = 8; SH.world.dir = 'up'; SH.world.input.a = true; });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => SH.game.Save.data.townName === 'PETALBROOK' && document.getElementById('dlg-text').textContent.length > 0 && SH.world.map.signs['9,7'](SH.world.hooks.state)[0] === 'PETALBROOK'), 'two words joined: the village is PETALBROOK, and its sign says so');
  await closeDlg();
  // with the bee queen beaten, the gardener steps aside and the south road opens (RAZZ has his own test)
  await p.evaluate(() => { SH.game.Save.data.flags.rivalMet = true; });
  const open = await southTry();
  ok(open.map === 'meadow', 'after the bee queen, the south road opens into Drizzle Dell');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => SH.world.map.name === 'DRIZZLE DELL' && SH.world.roamers.every((r) => r.enemy !== 'jelly')), 'Drizzle Dell: rain, and no jellies');

  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'intro OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
