// node tests/debug.js <outdir>
// The title screen's DEBUG menu: every start point loads its map with the right party, flags and
// story state, and nothing errors.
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
  const sleep = (ms) => p.waitForTimeout(ms);
  const want = [
    ['The lab ambush', 'lab', '', false],
    ['Mossy Glade', 'town', 'jelly', false],
    ['Honey Hill', 'town', 'jelly,moss', false],
    ['After the bee queen', 'town', 'jelly,moss,moth', true],
    ['Drizzle Dell', 'meadow', 'jelly,moth,frog', true],
    ['The fisherman', 'meadow', 'jelly,moth,frog', true],
    ['The city gate', 'crossing', 'jelly,moth,frog', true],
  ];
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  for (const [label, map, party, queen] of want) {
    await p.reload();
    await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
    await sleep(200);
    await p.click('text=DEBUG');
    await sleep(200);
    if (label === 'The lab ambush') await p.screenshot({ path: path.join(out, 'debug_menu.png') });
    await p.click(`.opt:has-text("${label}")`);
    await sleep(900);
    const s = await p.evaluate(() => ({ map: SH.world.map.id, mode: SH.game.Game.mode, party: SH.game.Save.data.party.join(','), queen: !!SH.game.Save.data.flags.kingDown, lv: SH.game.Save.data.level, follower: SH.world.follower && SH.world.follower.id, kin: SH.game.Save.data.party.map((id) => SH.game.kinLevel(id)).join('/') }));
    ok(s.map === map && s.party === party && s.queen === queen && (!party || s.follower === party.split(',')[0]), `${label}: ${s.map}, party ${s.party || '(none)'} (Lv ${s.kin || '-'}), Wren Lv ${s.lv}`);
  }
  ok(!errs.length, errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
  console.log(fails ? `${fails} FAILED` : 'debug OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
