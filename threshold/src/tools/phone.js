// A pretend iPhone: serves an exported build and drives it with real touch events.
// Used by the deploy script and by tools/try.js.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.png': 'image/png', '.txt': 'text/plain' };

function serve(folder) {
  const server = http.createServer((q, a) => {
    const file = path.join(folder, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!file.startsWith(path.resolve(folder)) || !fs.existsSync(file)) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(a);
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)));
}

async function open(folder, { width = 390, height = 664, scale = 1, query = 'debug', room = '' } = {}) {
  const server = await serve(path.resolve(folder));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || /SCRIPT ERROR|ERROR:/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?${query}`);
  await page.waitForFunction(() => window.threshold && getComputedStyle(document.getElementById('cover')).display === 'none', null, { timeout: 60000 });
  if (room) await page.waitForFunction(r => window.threshold.room === r, room, { timeout: 30000 });
  const cdp = await context.newCDPSession(page);
  const wait = ms => page.waitForTimeout(ms);
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const phone = {
    page, errors, wait,
    state: () => page.evaluate(() => window.threshold),
    shot: file => page.screenshot({ path: file }),
    async tap(x, y) { await send('touchStart', [[x, y]]); await wait(40); await send('touchEnd', []); await wait(90); },
    async press(name) { const b = (await phone.state()).buttons[name]; if (!b) throw new Error('no button ' + name); await phone.tap(b[0] + b[2] / 2, b[1] + b[3] / 2); },
    // hold: a function called while the finger is still down at the end.
    // rest: how long the finger waits before it moves.
    async drag(points, { step = 14, pause = 8, rest = 30, hold } = {}) {
      let [x, y] = points[0];
      await send('touchStart', [[x, y]]); await wait(rest);
      for (const [tx, ty] of points.slice(1)) {
        const n = Math.max(1, Math.round(Math.hypot(tx - x, ty - y) / step)), sx = x, sy = y;
        for (let k = 1; k <= n; k++) { x = sx + (tx - sx) * k / n; y = sy + (ty - sy) * k / n; await send('touchMove', [[x, y]]); await wait(pause); }
      }
      if (hold) { await wait(80); await hold(); }
      await send('touchEnd', []); await wait(120);
    },
    async pinch(cx, cy, from, to) {
      await send('touchStart', [[cx - from, cy], [cx + from, cy]]);
      for (let k = 1; k <= 12; k++) { const r = from + (to - from) * k / 12; await send('touchMove', [[cx - r, cy], [cx + r, cy]]); await wait(16); }
      await send('touchEnd', []); await wait(100);
    },
    // Where a spot in the dungeon (in millimetres) is on the screen.
    async at(mx, my) { const s = await phone.state(); return [s.origin[0] + mx * s.ppm / 1000, s.origin[1] + my * s.ppm / 1000]; },
    async until(test, ms = 20000) { const end = Date.now() + ms; while (Date.now() < end) { if (test(await phone.state())) return true; await wait(60); } return false; },
    async close() { await browser.close(); server.close(); },
  };
  return phone;
}
module.exports = { open };
