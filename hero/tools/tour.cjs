// Photograph the plan of any buildings: node tools/tour.cjs <url> <code,code,...>  (no codes: sixteen at random)
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'http://localhost:4179/', codes = (process.argv[3] || '').split(',').filter(Boolean); if (!codes.length) for (let i = 0; i < 16; i++) codes.push(`${['flats', 'bank', 'depot', 'tower', 'house', 'museum', 'club', 'hospital'][i % 8]}-${Math.floor(Math.random() * 1e6).toString(36)}-${i % 6}`);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.addInitScript(() => localStorage.setItem('collateral.tut', '{}')); await p.goto(url); await p.waitForFunction(() => window.__game?.frames > 3);
  for (const [i, c] of codes.entries()) { await p.evaluate((c) => window.__game.job(c), c); await p.waitForTimeout(900); await p.screenshot({ path: `shots/t-${i}.png` }); console.log(i, c); } await b.close();
})();
