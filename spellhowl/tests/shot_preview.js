// node tests/shot_preview.js <outdir> -- screenshots of the sprite preview page; reports console errors
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const q = process.argv[3] || '';
  await p.goto('file://' + path.resolve(__dirname, '../preview/sprites.html') + q);
  await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(out, 'preview_full.png'), fullPage: true });
  const secs = await p.$$('#sprites section');
  for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.join(out, `preview_sprite${i}.png`) });
  console.log('console errors:', errs.length ? errs : 'none');
  await b.close();
})();
