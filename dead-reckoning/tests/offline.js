// The game with no signal: node tests/offline.js [url]   Without an address it tests the copy here
const { chromium, devices } = require('playwright'), here = !/^http/.test(process.argv[2] || ''), U = here ? 'http://localhost:8133/' : process.argv[2], shot = process.argv[3];
(async () => {
  const server = here && await require('./serve.js')(8133);
  const b = await chromium.launch({ ...(!here && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const { defaultBrowserType, ...phone } = devices['iPhone 14'], cx = await b.newContext(phone), pg = await cx.newPage(); pg.setDefaultTimeout(20000); pg.on('pageerror', e => console.log('error', e.message));
  const up = () => pg.waitForFunction('window.DR&&DR.M.map.loaded()'), ok = (n, v) => { console.log((v ? 'ok    ' : 'FAIL  ') + n); if (!v) process.exitCode = 1; };
  await pg.goto(U); await up(); if (here) await pg.evaluate("navigator.serviceWorker.register('sw.js').then(()=>0)"); if (shot) await pg.screenshot({ path: shot + '1.png' }); await pg.click('[data-do=look]');
  await pg.waitForFunction("navigator.serviceWorker.controller&&Promise.all(['map/1/search-2.json.gz','map/1/postcodes.json.gz','js/main.js','fonts/shantell-sans-latin-700-normal.woff2'].map(f=>caches.match(f))).then(r=>r.every(Boolean))");
  await pg.evaluate('DR.M.map.jumpTo({center:[-0.0885,51.5045],zoom:15.8})'); await up(); await pg.waitForTimeout(1500);
  await cx.setOffline(true); await pg.reload(); await up(); await pg.waitForTimeout(1000);
  ok('the map still draws', await pg.evaluate("DR.M.map.queryRenderedFeatures({layers:['buildings']}).length") > 50); ok('no false alarm', !(await pg.isVisible('#fail')));
  await pg.click('#open-find'); await pg.fill('#q', 'guys hospital'); await pg.waitForSelector('#results button'); ok('search works', /Guy/.test(await pg.innerText('#results button')));
  await pg.click('#results button'); await pg.waitForSelector('#card:not([hidden])'); await pg.waitForTimeout(1200); ok('buildings open', /Hospital/.test(await pg.textContent('#card h2'))); if (shot) await pg.screenshot({ path: shot + '2.png' });
  await b.close(); if (server) process.exit();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
