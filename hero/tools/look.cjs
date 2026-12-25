// Plays the game with real touches at phone size and takes pictures. node tools/look.cjs [url]
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'http://localhost:4179/', b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await cx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('requestfailed', (r) => errs.push('failed ' + r.url())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  const c = await cx.newCDPSession(p), t = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), shot = (n) => p.screenshot({ path: `shots/${n}.png` }), G = (f) => p.evaluate(f), wait = (ms) => p.waitForTimeout(ms);
  await p.addInitScript(() => localStorage.setItem('collateral.tut', '{}')); await p.goto(url); await p.waitForFunction(() => window.__game && window.__game.frames > 3); await wait(500); await shot('1-title');
  await p.tap('[data-k=mercer]'); await wait(300); await p.tap('[data-k=go]'); await wait(700); await shot('2-start');
  await t('touchStart', [{ x: 120, y: 300, id: 1 }]); await t('touchMove', [{ x: 160, y: 300, id: 1 }]);
  await p.waitForFunction(() => window.__game.w.hero.x > -6.9, null, { timeout: 8000 }); await t('touchEnd', []); await wait(200);
  // wait for the second-floor gunman to come near the window, then aim and check the arc says "pounce"
  await G(() => { Object.assign(window.__game.w.guards[3], { x: 2.4, px: 2.4, f: 1, waitT: 6, st: 'calm' }); });
  let ok = false; await t('touchStart', [{ x: 560, y: 240, id: 2 }]);
  for (const [dx, dy] of [[118, -30], [118, -40], [118, -22], [116, -50], [118, -14], [112, -60], [118, -5]]) { await t('touchMove', [{ x: 560 + dx, y: 240 + dy, id: 2 }]); await wait(260); const e = await G(() => { const g = window.__game, a = g.input.aim; return a && g.forecast(g.w, g.leapVel(g.w, a.dx, a.dy, a.power)).end; }); if (e === 'pin') { ok = true; break; } }
  console.log('aim finds pounce:', ok); await shot('3-aim'); await t('touchEnd', []);
  for (let i = 0; i < 12; i++) { await wait(45); await shot('4-fly' + String(i).padStart(2, '0')); if ((await G(() => window.__game.w.hero.st)) === 'pin' && i > 7) break; }
  await wait(250); console.log('state', await G(() => window.__game.w.hero.st)); await p.touchscreen.tap(600, 200); await wait(120); await shot('5-pin');
  console.log('guard', await G(() => window.__game.w.guards[3].st)); await wait(500); await shot('6-after');
  console.log('frames/worst', await G(() => [window.__game.frames, window.__game.worst])); console.log('errors', errs); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
