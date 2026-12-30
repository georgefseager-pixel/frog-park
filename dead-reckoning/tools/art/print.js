// Draws the pictures and saves them for the game: node tools/art/print.js [name …]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), kit = require('./kit.js'), web = path.join(__dirname, '../../web');
const face = (name, file) => `@font-face{font-family:${name};font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(web, 'fonts', file)).toString('base64')})}`;
kit.fonts(`<style>${face('CabinC', 'cabin-condensed-latin-700-normal.woff2')}${face('HandS', 'shantell-sans-latin-700-normal.woff2')}</style>`);
const jobs = []; for (const [f, w, h, q] of [['scenes', 800, 340, .5], ['places', 800, 300, .5], ['poster', 860, 1500, .55], ['stuff', 512, 512, .6], ['rooms', 600, 400, .55]]) if (fs.existsSync(path.join(__dirname, f + '.js'))) for (const [n, draw] of Object.entries(require('./' + f + '.js'))) jobs.push([n, w, h, q, draw]);
(async () => {
  const want = process.argv.slice(2), b = await chromium.launch(), out = path.join(web, 'art'); fs.mkdirSync(out, { recursive: true }); let sum = 0;
  const todo = jobs.filter(j => !want.length || want.includes(j[0])), pages = await Promise.all([0, 1, 2, 3].map(() => b.newPage()));
  await Promise.all(pages.map(async pg => { for (let j; j = todo.shift();) { const [n, w, h, q, draw] = j, r = draw(), size = r.size || [w, h], svg = r.raw || kit.sheet(w, h, r.body || r, n.length * 7 + n.charCodeAt(0), r.cut, r.over);
    const d = await pg.evaluate(async ([svg, w, h, q]) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode(); await new Promise(r => setTimeout(r, 60)); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(i, 0, 0, w, h); return c.toDataURL('image/webp', q); }, [svg, ...size, q]).catch(e => { console.log('BAD', n, e.message.slice(0, 120)); return null; });
    if (d) { const buf = Buffer.from(d.split(',')[1], 'base64'); sum += buf.length; fs.writeFileSync(path.join(out, n + '.webp'), buf); } } }));
  await b.close(); console.log(jobs.length, 'pictures,', Math.round(sum / 1000), 'KB drawn');
})();
