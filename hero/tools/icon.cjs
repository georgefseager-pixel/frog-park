// Draws the home-screen icon: whoever it is in the bobble hat, looking in through a window that was fine a minute ago. node tools/icon.cjs
const { chromium } = require('playwright');
const city = `<g><rect width="200" height="200" fill="#ffb02e"/><path d="M0 0h200v70H0z" fill="#ffd45c"/><path d="M0 130h36V96h34v-28h40v44h30V86h34v60h26v60H0z" fill="#b2461c"/><path d="M80 80h8v10h-8zM96 80h8v10h-8zM80 100h8v10h-8zM150 98h8v10h-8z" fill="#ffd45c"/></g>`;
const lens = (cx, cy, r, id) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 17}" fill="#161c33"/><circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#3b4466"/><g clip-path="url(#${id})"><g transform="translate(${cx - r} ${cy - r}) scale(${r / 100})">${city}</g><path d="M${cx - r} ${cy - r * 0.2}L${cx - r * 0.1} ${cy - r}h${r * 0.42}L${cx - r} ${cy + r * 0.42}Z" fill="#fff" opacity=".55"/></g>`;
const head = (id) => `<g>
<path d="M96 520C96 452 150 420 256 420S416 452 416 520Z" fill="#efe6d2"/><path d="M120 470C160 446 210 438 256 438S352 446 392 470L400 494C350 466 300 460 256 460S162 466 112 494Z" fill="#c9504e"/>
<path d="M134 210V330C134 410 190 452 256 452S378 410 378 330V210Z" fill="#6d7797"/><path d="M256 452C322 452 378 410 378 330V210H330V330C330 400 300 440 256 452Z" fill="#525b7c"/>
<path d="M222 392Q256 376 290 392" stroke="#2b3252" stroke-width="13" stroke-linecap="round" fill="none"/>
<path d="M118 232C112 110 176 70 256 70S400 110 394 232Z" fill="#d5504c"/><path d="M394 232C400 110 336 70 256 70C320 90 344 150 340 232Z" fill="#ab3a40"/>
<path d="M170 100C152 140 148 180 150 220M212 82C200 130 198 180 200 220M256 76V220M300 82C312 130 314 180 312 220M342 100C360 140 364 180 362 220" stroke="#8e2c36" stroke-width="9" fill="none" opacity=".55"/>
<circle cx="256" cy="58" r="42" fill="#f6eedd"/><path d="M256 100a42 42 0 0 0 34-67a46 46 0 0 1-60 58z" fill="#d8ccb2"/>
<path d="M104 236Q104 204 134 200Q256 178 378 200Q408 204 408 236V252Q256 224 104 252Z" fill="#e8655c"/>
<path d="M112 266Q256 240 400 266V312Q256 330 112 312Z" fill="#161c33"/>${lens(187, 292, 56, id + 'a')}${lens(325, 292, 56, id + 'b')}<rect x="244" y="280" width="24" height="18" rx="6" fill="#3b4466"/></g>`;
// what's left of the glass: each piece, then the half of it that catches the light
const bits = [['-60,-60 168,-60 120,96 78,60 60,150 -60,120', '-60,-60 168,-60 78,60 -60,120'], ['168,-60 330,-60 300,34 236,14 214,62', '168,-60 330,-60 236,14'], ['330,-60 572,-60 572,128 424,150 446,70 372,104', '572,-60 572,128 446,70 330,-60'], ['572,128 572,300 452,262 470,196', '572,128 572,300 470,196'], ['572,300 572,572 430,572 462,420 418,392', '572,572 572,300 462,420'], ['-60,120 -60,286 66,244 40,190', '-60,120 -60,286 40,190'], ['-60,286 -60,572 92,572 60,430 104,396 44,350', '-60,572 -60,286 60,430']];
const loose = ['62,330 88,322 70,352', '92,176 108,158 112,188'];
const glass = bits.map(([p, q]) => `<polygon points="${p}" fill="#1fc9ae"/><polygon points="${q}" fill="#2ff3d0"/><polygon points="${p}" fill="none" stroke="#c9fff2" stroke-width="5" stroke-linejoin="round"/>`).join('') + loose.map((p) => `<polygon points="${p}" fill="#2ff3d0"/>`).join('');
/** `room` leaves space round the outside, for phones that cut icons into a circle. */
const icon = (room) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512" style="display:block"><radialGradient id="g"><stop offset="0" stop-color="#24367c"/><stop offset="1" stop-color="#0b1330"/></radialGradient><rect width="512" height="512" fill="#0b1330"/><g transform="translate(256 256) scale(${room ? 0.86 : 1}) translate(-256 -256)"><rect width="512" height="512" fill="#0b1330"/><circle cx="256" cy="270" r="250" fill="url(#g)"/>${glass}</g><g transform="translate(256 ${room ? 300 : 296}) scale(${room ? 0.86 : 1}) translate(-256 -262)">${head('h')}</g></svg>`;
(async () => {
  const b = await chromium.launch(); for (const [file, n, room] of [['icon', 512, false], ['icon-192', 192, false], ['icon-180', 180, false], ['icon-round', 512, true], ['icon-48', 48, false]]) { const p = await b.newPage({ viewport: { width: n, height: n } }); await p.setContent(`<body style="margin:0">${icon(room)}`); await p.screenshot({ path: `public/${file}.png` }); await p.close(); }
  await b.close();
})();
