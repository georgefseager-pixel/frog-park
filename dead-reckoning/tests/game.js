// A game from first day to last, on a phone-sized screen: node tests/game.js [url] [folder for pictures]
const { chromium } = require('playwright'), serve = require('./serve.js'), fs = require('fs');
let bad = 0; const check = (name, ok, more = '') => { console.log((ok ? 'ok    ' : 'FAIL  ') + name + (more ? '  ' + more : '')); if (!ok) bad++; };
(async () => {
  const live = /^http/.test(process.argv[2] || ''), url = live ? process.argv[2] : 'http://localhost:8135/', dir = process.argv[3], s = live ? null : await serve(8135), errs = [];
  const b = await chromium.launch({ ...(live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, acceptDownloads: true }), pg = await cx.newPage(); pg.setDefaultTimeout(15000);
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|status of 404/.test(m.text())) errs.push(m.text()); });
  const up = () => pg.waitForFunction('window.DR&&DR.M.map.loaded()', null, { timeout: 30000 }), shot = async n => { if (dir) { await pg.waitForTimeout(450); await pg.screenshot({ path: `${dir}/g-${n}.png` }); } }, G = e => pg.evaluate(`(g=>(${e}))(DR.game.g)`);
  // Answer whatever comes up, carefully, until `until` is true. `quick` moves the clock on without waiting for it.
  const play = async (until, quick = 1) => { for (let i = 0; i < 400; i++) {
    if (await pg.evaluate(`(g=>!!(${until}))(DR.game.g)`)) return true;
    if (await pg.isVisible('#note')) { const o = await pg.$$('#note [data-i]'); if (dir && !(await pg.$('.done1')) && o.length > 1) { await shot('trouble'); await pg.evaluate("document.body.insertAdjacentHTML('beforeend','<i class=done1></i>')"); } await o[0].click(); continue; }
    if (await pg.isVisible('#home')) await pg.click('#home [data-close]');
    await pg.evaluate(async n => { const m = await import(new URL('js/game/sim.js', location.href)), g = DR.game.g; for (let k = 0; k < n && !g.ask && !m.over(g); k++) m.tick(g); DR.game.setSpeed(2); }, quick); await pg.waitForTimeout(60);
  } return false; };
  await cx.addInitScript(() => { if (!localStorage.getItem('dead-reckoning')) localStorage.setItem('dead-reckoning', JSON.stringify({ v: 1, base: null, view: { at: [-0.1137, 51.4617], zoom: 16.5 }, met: true })); });
  await pg.goto(url); await up(); await pg.waitForTimeout(400);
  const base = await pg.evaluate(() => DR.M.map.queryRenderedFeatures({ layers: ['buildings'] }).find(f => f.properties.t === 'Pub').id);
  await pg.evaluate(id => localStorage.setItem('dead-reckoning', JSON.stringify({ v: 1, base: { id, title: 'Old base' }, view: { at: [-0.1137, 51.4617], zoom: 16.5 }, met: true })), base);
  await pg.reload(); await up(); await pg.waitForSelector('[data-do=claim]'); check('a base from the first version is kept, ready to start in', !!(await pg.$('.flag')));
  await pg.click('[data-do=claim]'); await pg.waitForSelector('#note:not([hidden])'); check('you meet four people', (await pg.$$('#note .crew li')).length === 4); await pg.click('#note [data-i]');
  const t0 = await G('g.t'); await pg.waitForTimeout(1500); check('the clock runs', await G('g.t') > t0); await pg.click('[data-speed="0"]'); const t1 = await G('g.t'); await pg.waitForTimeout(500); check('and pauses', await G('g.t') === t1);
  const near = await pg.evaluate(() => { const c = DR.M.map.queryRenderedFeatures({ layers: ['buildings'] }).filter(f => [2, 3, 4].includes(f.properties.k)); return [...new Set(c.map(f => f.id))].slice(0, 3); });
  await pg.evaluate(id => DR.go(id), near[0]); await pg.waitForSelector('[data-do=run]'); await pg.waitForFunction(() => /\d/.test(document.querySelector('#far')?.textContent)); check('a building shows danger and distance', true, (await pg.innerText('#card .marks')).replace(/\s+/g, ' ')); await shot('building');
  await pg.click('[data-do=run]'); await pg.waitForFunction(() => /\d\d:\d\d/.test(document.querySelector('#plan .sum')?.textContent)); await pg.waitForTimeout(700); check('a run says when they’ll be back', true, (await pg.innerText('#plan .sum')).replace(/\s+/g, ' ')); await shot('plan');
  const seen = await pg.evaluate(() => innerHeight - document.querySelector('#plan').offsetHeight); check('the route can be seen while planning', seen > 260, seen + 'px of map');
  await pg.click('[data-do=more]'); await pg.evaluate(id => DR.go(id), near[1]); await pg.waitForSelector('#card:not([hidden]) [data-do=run]'); check('a second stop can be added', /Add this stop/.test(await pg.innerText('#card footer'))); await pg.click('[data-do=run]'); await pg.waitForFunction(() => document.querySelectorAll('#plan .stops li').length === 2 && /\d\d:\d\d/.test(document.querySelector('#plan .sum').textContent)); await shot('stops');
  await pg.click('[data-mode=fast]'); await pg.waitForFunction(() => /\d\d:\d\d/.test(document.querySelector('#plan .sum').textContent)); await pg.click('[data-want=food]'); await pg.click('[data-do=send]'); await pg.waitForSelector('.walker'); check('they set off', await G('g.runs.length') === 1); await pg.waitForTimeout(1200); await shot('out');
  await pg.evaluate("DR.game.setSpeed(0)"); if (!(await pg.isVisible('#note'))) { await pg.evaluate("document.querySelector('.walker').click()"); await pg.waitForSelector('#card:not([hidden])'); check('tapping them says where they are', /On the way|Inside/.test(await pg.innerText('#card')), (await pg.innerText('#card .sub'))); await pg.click('#card [data-close]'); }
  await pg.reload(); await up(); await pg.waitForSelector('.walker'); check('a run survives a reload', await G('g.runs.length') === 1);
  check('they come home', await play('!g.runs.length', 4)); check('with something, or a story', await G("g.log.some(l=>l.kind==='back')||g.people.some(p=>p.dead)"), await G('g.log.at(-1).text'));
  check('stripped buildings are marked', await G('Object.values(g.places).filter(p=>!p.all).length') >= 1); await pg.evaluate("DR.game.setSpeed(0)");
  if (await pg.isVisible('#note')) await (await pg.$('#note [data-i]')).click(); await pg.click('#go-home'); await pg.waitForSelector('#home .folk'); const chip = await pg.$('#home [data-task=watch]'); await chip.click(); check('jobs can be given', await G("g.people.some(p=>p.task==='watch')")); await shot('home');
  await pg.evaluate(() => document.querySelector('#home .diary').scrollIntoView()); await shot('diary'); const [file] = await Promise.all([pg.waitForEvent('download').catch(() => null), pg.evaluate(() => { navigator.canShare = undefined; document.querySelector('[data-save=out]').click(); })]); const save = file && fs.readFileSync(await file.path(), 'utf8'); check('a game can be saved to a file', !!save && JSON.parse(save).game.people.length === 4, save && Math.round(save.length / 1000) + ' KB');
  await pg.click('#home [data-close]'); await play('g.t>23*60+10', 20); await pg.evaluate("DR.game.setSpeed(0)"); if (!(await pg.isVisible('#note'))) await shot('night');
  await play('g.t>1440+5*60+30', 10); await play("!document.querySelector('#home').hidden", 0); check('morning opens the house', await pg.isVisible('#home'), await pg.innerText('#home .plate small')); await pg.click('#home [data-close]');
  await pg.click('#open-key'); await pg.click('[data-danger]'); await pg.click('#key [data-close]'); await pg.evaluate("DR.M.map.jumpTo({zoom:13.2,bearing:40})"); await pg.waitForFunction("!!DR.M.map.getLayer('danger')"); await pg.waitForTimeout(900); check('danger can be laid over the map', true); await shot('danger');
  // Loading a file, and one that isn't a game
  const give = async body => { const [c] = await Promise.all([pg.waitForEvent('filechooser'), pg.evaluate(() => { document.querySelector('#go-home').click(); document.querySelector('[data-save=in]').click(); })]); await c.setFiles({ name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(body) }); };
  await give('{"hello":1}'); await pg.waitForSelector('#note:not([hidden])'); check('a wrong file is turned away', /isn’t a saved game/.test(await pg.innerText('#note'))); await pg.click('#note [data-i]');
  if (save) { await Promise.all([pg.waitForEvent('load'), give(save)]); await up(); check('a saved game loads', await G('g.t') === JSON.parse(save).game.t); }
  // The end
  await pg.evaluate(() => { const g = DR.game.g; g.stock.food = g.stock.water = 0; g.people.forEach(p => { p.hp = 3; p.wound = false; }); g.kit = {}; }); await play("document.querySelector('#note h1')?.textContent==='Nobody left'", 60); check('you can lose', /Nobody left/.test(await pg.innerText('#note')), (await pg.innerText('#note .note')).replace(/\s+/g, ' ').slice(0, 140)); await shot('end');
  await pg.click('#note [data-i]'); check('and start again', !(await pg.isVisible('#dock')) && !(await pg.$('.flag'))); await pg.reload(); await up(); check('with a clean map', !(await pg.isVisible('#dock')));
  check('no errors along the way', !errs.length, [...new Set(errs)].slice(0, 4).join(' / ').slice(0, 500)); await b.close(); s?.close(); console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(String(e.message).slice(0, 700)); process.exit(1); });
