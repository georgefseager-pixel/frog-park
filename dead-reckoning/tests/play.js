// The map, search and choosing a base, on a phone-sized screen: node tests/play.js [url]
const { chromium } = require('playwright'), serve = require('./serve.js');
let bad = 0; const check = (name, ok, more = '') => { console.log((ok ? 'ok    ' : 'FAIL  ') + name + (more ? '  ' + more : '')); if (!ok) bad++; };
(async () => {
  const url = process.argv[2] || 'http://localhost:8134/', s = process.argv[2] ? null : await serve(8134);
  const b = await chromium.launch({ ...(process.argv[2] && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), pg = await cx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|status of 404/.test(m.text())) errs.push(m.text()); });
  const up = () => pg.waitForFunction("window.DR&&DR.M.map.loaded()||document.querySelector('#fail')?.hidden===false", null, { timeout: 30000 }).then(async () => { if (!(await pg.evaluate('!!window.DR'))) throw new Error('The page didn’t start: ' + errs.join(' / ')); });
  const card = async () => { await pg.waitForSelector('#card:not([hidden])', { timeout: 20000 }); return pg.evaluate(() => ({ title: document.querySelector('#card h2').textContent, sub: document.querySelector('#card .plate small').innerText, near: document.querySelector('.near').innerText.replace(/\s+/g, ' ') })); };
  const find = async q => { if (!(await pg.isVisible('#find'))) await pg.click('#open-find'); await pg.fill('#q', q); await pg.waitForFunction(() => document.querySelector('#results ul,#results .empty') && !/Looking|Try a/.test(document.querySelector('#results').innerText), null, { timeout: 20000 }); await pg.waitForTimeout(250); return pg.$$eval('#results button', e => e.map(x => x.innerText.replace('\n', ' | '))); };
  await pg.route('**/postcodes.json.gz', async r => { await new Promise(k => setTimeout(k, 1500)); r.continue(); });       // a slow phone signal
  await pg.goto(url); await up();
  check('first visit shows the opening card', await pg.isVisible('#intro')); await pg.click('[data-do=look]'); check('and it goes away', !(await pg.isVisible('#intro')));
  let r = await find('british museum'); check('search finds the British Museum', /^British Museum/.test(r[0]), r[0]); await pg.click('#results button');
  let c = await card(); check('its card opens', c.title === 'British Museum' && /Museum/.test(c.sub), JSON.stringify(c));
  await pg.click('#open-find'); await pg.fill('#q', 'SW1A 1AA'); await pg.waitForTimeout(420); check('old results don’t linger', !/British Museum/.test(await pg.innerText('#results')));
  r = await find('guys hospital'); check('finds a whole site by name', /^Guy.s Hospital/.test(r[0]), r[0]); r = await find('wandsworth prison'); console.log('      prison:', r[0]);
  r = await find('SW1A 1AA'); check('finds a postcode', /SW1A 1AA/.test(r[0]), r[0]); r = await find('SW9 8ZZ'); check('an unlisted postcode gets close', /close/.test(r[0]), r[0]); r = await find('NW3 9ZZ'); check('a wrong one gets the district', /middle of NW3/.test(r[0]), r[0]);
  r = await find('zzzzqq'); check('nonsense says so', r.length === 0 && /Nothing called/.test(await pg.innerText('#results')));
  r = await find('<img src=x>'); check('odd characters are harmless', !(await pg.$('#results img'))); r = await find('electric avenue brixton'); check('finds a street', /Electric Avenue/.test(r[0]), r[0]);
  await pg.click('#results button'); await pg.waitForTimeout(1800); await pg.touchscreen.tap(195, 330); await pg.waitForTimeout(600);
  if (!(await pg.isVisible('#card'))) for (const y of [300, 360, 420, 460]) { await pg.touchscreen.tap(150, y); await pg.waitForTimeout(500); if (await pg.isVisible('#card')) break; }
  c = await card(); check('tapping the map opens a building', !!c.title, c.title);
  await pg.click('[data-do=claim]'); await pg.waitForSelector('.flag'); await require('./steps.js').meet(pg); const saved = await pg.evaluate("JSON.parse(localStorage.getItem('dead-reckoning')).game.base"); check('claiming plants a flag and saves', saved?.id > 0, saved?.title);
  await pg.reload(); await up(); await pg.waitForSelector('.flag', { timeout: 15000 }); check('the base survives a reload', !(await pg.isVisible('#intro')) && await pg.isVisible('#dock'));
  await pg.evaluate("DR.M.map.jumpTo({center:[-0.4,51.45],zoom:11})"); await pg.click('#bar [data-tab=people]'); await pg.waitForFunction("DR.M.map.getZoom()>15"); check('opening the house goes back to it', (await pg.textContent('#home h2')) === 'People'); await pg.click('#home [data-close]');
  await pg.evaluate('DR.M.map.easeTo({bearing:70,duration:0})'); check('the map turns', await pg.isVisible('#north')); await pg.click('#north'); check('and turns back to north', await pg.waitForFunction('Math.abs(DR.M.map.getBearing())<.5&&document.querySelector("#north").hidden', null, { timeout: 5000 }).then(() => true, () => false));
  await pg.click('#open-find'); await pg.click('#results [data-key=fuel]'); check('one sort of place can be picked out, and it says which', /Fuel/i.test(await pg.innerText('#lit')), await pg.innerText('#lit')); await pg.click('#lit'); check('and put back', !(await pg.isVisible('#lit')));
  await pg.click('#open-credits'); check('credits name OpenStreetMap', /OpenStreetMap contributors/.test(await pg.innerText('#credits'))); await pg.click('#credits [data-close]');
  const wide = await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth); check('nothing spills off the side', wide);
  // Every part of London should have buildings
  let n = []; for (const [w, at] of Object.entries({ Uxbridge: [-.478, 51.546], Romford: [.183, 51.575], Croydon: [-.1, 51.372], Enfield: [-.081, 51.652], Bromley: [.015, 51.405], Kingston: [-.303, 51.41], Thamesmead: [.118, 51.5] })) {
    await pg.evaluate(a => DR.M.map.jumpTo({ center: a, zoom: 15 }), at); await pg.evaluate(() => new Promise(r => { DR.M.map.once('idle', r); setTimeout(r, 8000); })); n.push([w, await pg.evaluate("DR.M.map.queryRenderedFeatures({layers:['buildings']}).length")]); }
  check('buildings all over London', n.every(x => x[1] > 60), n.map(x => x.join(' ')).join(', '));
  check('no errors along the way', !errs.length, [...new Set(errs)].slice(0, 4).join(' / ').slice(0, 500));
  await b.close(); s?.close(); console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
