// node tests/shot_scene.js <outdir>  -- scene composition screenshots at phone sizes
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const sizes = [[360, 640, 3, 380], [390, 844, 3, 470], [1280, 800, 1, 480]];
  for (const [w, h, dpr, sh] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const q = process.argv[3] || '';
    await p.goto('file://' + path.resolve(__dirname, '../preview/scene.html') + `?h=${sh}&t=3.3${q}`);
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, `scene_${w}x${h}.png`), clip: { x: 0, y: 0, width: w, height: sh } });
    if (errs.length) console.log(w, errs);
    await p.close();
  }
  await b.close();
})();
