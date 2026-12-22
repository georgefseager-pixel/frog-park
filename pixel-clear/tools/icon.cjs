// Renders the app icon from the in-game frog drawing.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const dir = process.argv[2];
  const src = fs.readFileSync(dir + '/js/ui.js', 'utf8');
  const frog = src.match(/const FROG = `([\s\S]*?)`;/)[1];
  const css = fs.readFileSync(dir + '/style.css', 'utf8').split('\n').filter((l) => l.startsWith('.frog ') || l.startsWith('.box {')).join('\n');
  const b = await chromium.launch();
  for (const size of [512, 192, 180]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>html,body{margin:0}${css}
      .wrap{width:${size}px;height:${size}px;background:linear-gradient(170deg,#b8ecd9,#6fc7e6);display:flex;align-items:center;justify-content:center}
      .box{width:74%;height:69%;--c:#46b85e;margin-top:4%}</style><div class="wrap"><div class="box">${frog}</div></div>`);
    await p.screenshot({ path: `${dir}/art/icon-${size}.png` });
    await p.close();
  }
  await b.close();
})();
