// Makes the home-screen icons from the game's own map: node tests/icon.js
const { chromium } = require('playwright'), serve = require('./serve.js'), path = require('path');
(async () => {
  const s = await serve(8133), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  for (const px of [512, 192, 180]) {
    const pg = await b.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: px / 256 });
    await pg.addInitScript(() => localStorage.setItem('dead-reckoning', JSON.stringify({ v: 1, base: null, met: true, view: { at: [-0.0745, 51.5062], zoom: 14.15 } })));
    await pg.goto('http://localhost:8133/'); await pg.waitForFunction('window.DR&&DR.M.map.loaded()', { timeout: 20000 });
    await pg.addStyleTag({ content: 'body>*:not(#map):not(#ic),.maplibregl-control-container{display:none!important}#ic{display:block!important;position:absolute;inset:0;z-index:9}' });
    await pg.evaluate(() => { for (const l of DR.M.map.getStyle().layers) if (l.type === 'symbol') DR.M.map.setLayoutProperty(l.id, 'visibility', 'none');
      document.body.insertAdjacentHTML('beforeend', '<svg id="ic" viewBox="0 0 256 256" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M128 40c52-3 88 34 88 84 1 54-38 92-90 92-50 0-88-36-87-88 1-50 34-86 96-86" stroke="#c4281c" stroke-width="13"/><path d="M103 192 101 78" stroke="#22292d" stroke-width="12"/><path d="M103 80c25-15 41 12 84-3-13 19-13 29 0 47-41 16-60-12-84 3z" fill="#c4281c" stroke="#8d1a11" stroke-width="4"/></svg>'); });
    await pg.waitForTimeout(900); await pg.screenshot({ path: path.join(__dirname, '../web/icons', `icon-${px}.png`) }); await pg.close();
  }
  await b.close(); s.close();
})().catch(e => { console.error(e); process.exit(1); });
