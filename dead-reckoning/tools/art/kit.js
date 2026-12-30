// The drawing kit: a limited palette, rough edges and grain, like a cheap two-screen print. Everything is made from these pieces.
const P = { ink: '#191f24', night: '#22344a', slate: '#48606f', fog: '#8fa3a4', mist: '#c3c9b8', paper: '#ecdfc3', pale: '#f8f1de', ochre: '#dfa23b', sun: '#e9b95a', rust: '#b4522a', red: '#c4281c', moss: '#66773f', leaf: '#8f9b55', brick: '#99503a', teal: '#2f7f7c', blue: '#33608c' };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const n = v => Math.round(v * 10) / 10;
const rect = (x, y, w, h, f, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
const poly = (pts, f, more = '') => `<path d="M${pts.map(p => p.map(n).join(' ')).join('L')}z" fill="${f}" ${more}/>`;
const path = (d, f = 'none', s = '', w = 0, more = '') => `<path d="${d}" fill="${f}" ${s ? `stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${more}/>`;
const circ = (x, y, r, f, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${more}/>`;
const line = (x1, y1, x2, y2, s, w) => path(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, 'none', s, w);
const at = (x, y, s, body, rot = 0, flip = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${n(s * 100) / 100 * flip} ${n(s * 100) / 100})">${body}</g>`;
const text = (x, y, t, size, f, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" font-family="CabinC" font-weight="700" ${more}>${t}</text>`;
const hand = (x, y, t, size, f, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" font-family="HandS" font-weight="700" ${more}>${t}</text>`;

/* Figures. Feet at 0,0 and 100 tall. The dead lean, the living don't. */
function dead(o = {}) {
  const { c = P.ink, seed = 1, arms, eyes = false, front = false } = o, R = rng(seed * 97 + 5), lean = 4 + R() * 12, a = arms || ['reach', 'hang', 'one', 'hang'][Math.floor(R() * 4)], w = 6 + R() * 2, step = 6 + R() * 9, long = R() < .4;
  const hx = lean + 3, hy = -90 + R() * 3, tilt = (R() - .3) * 38, S = [lean - 1, -78];
  let s = path(`M-3 -46L${n(-step)} -24L${n(-step - 3)} -1h-6M4 -46L${n(step * .5 + 3)} -24L${n(step)} -1h7`, 'none', c, 9.5);
  s += path(`M${n(S[0] - 13)} ${S[1] + 2}Q${n(S[0])} ${S[1] - 7} ${n(S[0] + 12)} ${S[1] + 3}L11 -44${long ? 'L15 -22L8 -27L3 -20L-3 -28L-9 -19L-13 -30' : 'L7 -38L2 -43L-4 -37L-10 -42'}L-10 -48z`, c, c, 2);
  const reach = (dy, l) => path(`M${n(S[0] + 6)} ${S[1] + 4 + dy}Q${n(S[0] + 18)} ${S[1] + 7 + dy} ${n(S[0] + 24 + l)} ${S[1] + 1 + dy}l7 -4M${n(S[0] + 24 + l)} ${S[1] + 1 + dy}l8 1M${n(S[0] + 24 + l)} ${S[1] + 1 + dy}l5 5`, 'none', c, w * .75);
  const hang = (x, k) => path(`M${n(S[0] + x)} ${S[1] + 5}Q${n(S[0] + x * 1.6 + 2)} -60 ${n(S[0] + x + k)} -42l1 6M${n(S[0] + x + k)} -42l4 5`, 'none', c, w);
  const up = x => path(`M${n(S[0] + x)} ${S[1] + 4}Q${n(S[0] + x * 1.9)} -92 ${n(S[0] + x * 1.5)} -113l-3 -7M${n(S[0] + x * 1.5)} -113l4 -7`, 'none', c, w);
  s += a === 'reach' ? reach(0, R() * 6) + reach(4, -3) : a === 'one' ? reach(0, 3) + hang(-10, -2) : a === 'up' ? up(-10) + up(11) : hang(-11, -3) + hang(10, 5);
  s += line(S[0], S[1], hx, hy + 8, c, 7) + `<g transform="rotate(${n(tilt)} ${n(hx)} ${n(hy)})"><ellipse cx="${n(hx)}" cy="${n(hy)}" rx="7.800" ry="10" fill="${c}"/>${R() < .5 ? path(`M${n(hx - 7)} ${n(hy - 3)}q-4 6 -2 13M${n(hx + 6)} ${n(hy - 5)}q4 5 2 11`, 'none', c, 3) : path(`M${n(hx - 4)} ${n(hy - 9)}l-3 -4M${n(hx + 1)} ${n(hy - 10)}l1 -4M${n(hx + 5)} ${n(hy - 8)}l4 -3`, 'none', c, 2.4)}${eyes ? circ(hx - (front ? 3 : 0), hy - 1, 1.5, o.glow || P.pale) + circ(hx + (front ? 3 : 5), hy - 1, 1.5, o.glow || P.pale) : ''}</g>`;
  return s;
}
function alive(o = {}) {
  const { c = P.ink, coat = P.red, pack = P.ochre, pose = 'stand', skin = '#a8734f', hood = false, tool = '' } = o, run = pose === 'run';
  let s = run ? path('M-1 -46L-15 -28L-31 -26M3 -46L17 -32L12 -8l8 2', 'none', c, 10) : path('M-4 -46L-6 -23L-7 -2h-3M5 -46L7 -23L8 -2h3', 'none', c, 10.5);
  s += path(`M-13 -76Q0 -85 13 -76L11 -42L-11 -42z`, coat, c, 3);
  s += run ? path('M-9 -72L-22 -60L-13 -50M10 -72L22 -62L32 -72', 'none', c, 7.5) + path('M-9 -72L-22 -60L-13 -50M10 -72L22 -62L32 -72', 'none', coat, 3.6) : path('M-12 -72Q-18 -58 -14 -46M12 -72Q18 -58 14 -46', 'none', c, 8) + path('M-12 -72Q-18 -58 -14 -46M12 -72Q18 -58 14 -46', 'none', coat, 4);
  if (pack) s += `<rect x="-10" y="-76" width="20" height="25" rx="5" fill="${pack}" stroke="${c}" stroke-width="3"/>` + line(-6, -62, 6, -62, c, 2);
  if (tool) s += path('M15 -46L27 -84q2 -6 7 -4', 'none', c, 4);
  s += hood ? path('M-9 -84Q-10 -101 0 -102Q10 -101 9 -84Q0 -78 -9 -84z', coat, c, 3) : circ(0, -91, 8.6, skin, `stroke="${c}" stroke-width="3"`) + path('M-9 -92Q-9 -103 0 -103Q9 -103 9 -92Q4 -97 -9 -92z', c, c, 1);
  return s;
}

/* London */
const win = (x, y, w, h, f = P.night, bars = true) => rect(x, y, w, h, f, `stroke="${P.ink}" stroke-width="3"`) + (bars ? line(x + w / 2, y, x + w / 2, y + h, P.ink, 2) + line(x, y + h / 2, x + w, y + h / 2, P.ink, 2) : '');
const smashed = (x, y, w, h) => rect(x, y, w, h, P.ink) + poly([[x, y], [x + w * .45, y], [x + w * .2, y + h * .4]], P.fog) + poly([[x + w, y + h], [x + w * .5, y + h], [x + w, y + h * .45]], P.slate) + poly([[x, y + h], [x + w * .25, y + h], [x, y + h * .7]], P.fog);
const boarded = (x, y, w, h, R = rng(3)) => rect(x, y, w, h, P.ink) + [0, 1, 2].map(i => `<g transform="rotate(${n(R() * 14 - 7)} ${x + w / 2} ${y + h * (i + .5) / 3})">${rect(x - 5, y + h * i / 3 + 2, w + 10, h / 3 - 5, i % 2 ? '#a77a4b' : '#bd8d59', `stroke="${P.ink}" stroke-width="2.500"`)}${circ(x + 1, y + h * (i + .5) / 3, 1.7, P.ink)}${circ(x + w - 1, y + h * (i + .5) / 3, 1.7, P.ink)}</g>`).join('');
function skyline(y, c, seed = 1, k = 1, plain = false) {                             // the ones you'd know, in a row with plainer things between
  const R = rng(seed), B = (x, w, h) => rect(x, y - h, w, h + 2, c); let s = '', x = -20;
  const known = [
    x => poly([[x, y], [x + 17 * k, y - 172 * k], [x + 20 * k, y - 166 * k], [x + 24 * k, y - 178 * k], [x + 44 * k, y]], c),
    x => path(`M${x} ${y}V${y - 46 * k}h${10 * k}v${-14 * k}h${6 * k}q2 ${-34 * k} ${24 * k} ${-40 * k}l${2 * k} ${-18 * k}l${2 * k} ${18 * k}q${22 * k} ${6 * k} ${24 * k} ${40 * k}h${6 * k}v${14 * k}h${10 * k}V${y}z`, c),
    x => path(`M${x} ${y}V${y - 96 * k}l${4 * k} ${-6 * k}v${-16 * k}l${9 * k} ${-24 * k}l${9 * k} ${24 * k}v${16 * k}l${4 * k} ${6 * k}V${y}z`, c) + circ(x + 13 * k, y - 92 * k, 7 * k, P.sun),
    x => path(`M${x} ${y}q${-8 * k} ${-60 * k} ${10 * k} ${-104 * k}q${8 * k} ${-14 * k} ${16 * k} 0q${18 * k} ${44 * k} ${10 * k} ${104 * k}z`, c),
    x => B(x, 62 * k, 44 * k) + [0, 13, 42, 55].map(i => poly([[x + i * k, y - 40 * k], [x + (i + 1.5) * k, y - 104 * k], [x + (i + 6) * k, y - 104 * k], [x + (i + 7.5) * k, y - 40 * k]], c)).join(''),
    x => rect(x + 8 * k, y - 128 * k, 9 * k, 128 * k, c) + rect(x + 2 * k, y - 118 * k, 21 * k, 32 * k, c) + line(x + 12 * k, y - 128 * k, x + 12 * k, y - 150 * k, c, 3)
  ].sort(() => R() - .5); if (plain) known.length = 0;
  while (x < 830) { if (R() < .3 && known.length) { s += known.pop()(x); x += 58 * k; } else { const w = (18 + R() * 40) * k, h = (22 + R() * (R() < .2 ? 90 : 44)) * k; s += B(x, w, h); if (R() < .5) s += B(x + w * .2, 7 * k, h + 9 * k) + B(x + w * .6, 5 * k, h + 6 * k); x += w - 1; } }
  return s;
}
function terrace(x, y, count, w, h, c, o = {}) {                      // a row of houses, chimney pots and all
  const R = rng(o.seed || 2); let s = '';
  for (let i = 0; i < count; i++) {
    const X = x + i * w, f = o.flat; s += poly([[X, y], [X, y - h], [X + w / 2, y - h - w * .32], [X + w, y - h], [X + w, y]], c, f ? '' : `stroke="${P.ink}" stroke-width="3"`) + rect(X + w * .8, y - h - w * .36, w * .16, w * .36, c, f ? '' : `stroke="${P.ink}" stroke-width="3"`) + [0, 1].map(j => rect(X + w * (.81 + j * .08), y - h - w * .46, w * .05, w * .12, f ? c : P.rust)).join('');
    if (f) { if (R() < .3) s += rect(X + w * .2, y - h * .7, w * .16, h * .2, o.lit || P.sun); continue; }
    const g = R() < .2 ? P.sun : P.night; s += win(X + w * .12, y - h * .9, w * .28, h * .3, g) + win(X + w * .58, y - h * .9, w * .28, h * .3); s += R() < .4 ? boarded(X + w * .12, y - h * .44, w * .34, h * .32, R) : win(X + w * .12, y - h * .44, w * .34, h * .32); s += rect(X + w * .62, y - h * .46, w * .24, h * .46, [P.red, P.teal, P.night, P.moss][Math.floor(R() * 4)], `stroke="${P.ink}" stroke-width="3"`) + circ(X + w * .81, y - h * .22, 2.2, P.ochre);
  }
  return s;
}
const lamp = (x, y, h, c = P.ink, on = false) => line(x, y, x, y - h, c, 5) + path(`M${x} ${y - h}q0 -14 20 -14`, 'none', c, 5) + rect(x + 14, y - h - 17, 22, 7, c) + (on ? poly([[x + 16, y - h - 9], [x + 34, y - h - 9], [x + 72, y], [x - 22, y]], P.sun, 'opacity=".28"') : '');
const car = (c, dead = true) => path('M-70 -4V-24Q-68 -34 -48 -36L-28 -56Q-24 -60 -16 -60H18Q26 -60 32 -54L48 -36Q68 -34 70 -22V-4z', c, P.ink, 4) + path('M-22 -52L-36 -36H-4V-52zM4 -52V-36H38L22 -52z', dead ? P.ink : P.fog, P.ink, 3) + circ(-42, -4, 13, P.ink) + circ(-42, -4, 5, P.fog) + circ(42, -4, 13, P.ink) + circ(42, -4, 5, P.fog) + rect(60, -26, 9, 7, P.sun);
const bus = () => { let s = `<rect x="0" y="-104" width="224" height="98" rx="9" fill="${P.red}" stroke="${P.ink}" stroke-width="4"/>` + rect(3, -60, 218, 9, P.pale); for (let i = 0; i < 6; i++) s += i % 3 === 1 ? smashed(10 + i * 35, -95, 28, 28) : rect(10 + i * 35, -95, 28, 28, P.night, `stroke="${P.ink}" stroke-width="3"`); for (let i = 0; i < 5; i++) s += rect(10 + i * 35, -46, 28, 24, i === 2 ? P.ink : P.night, `stroke="${P.ink}" stroke-width="3"`); return s + rect(188, -48, 26, 40, P.ink) + circ(44, -5, 16, P.ink) + circ(44, -5, 6, P.fog) + circ(160, -5, 16, P.ink) + circ(160, -5, 6, P.fog) + rect(82, -88, 58, 0, P.ink); };
const tins = (x, y, k, seed = 4) => { const R = rng(seed); let s = ''; for (let i = 0; i < k; i++) { const X = x + (i % 5) * 17 + R() * 3, Y = y - Math.floor(i / 5) * 19; s += rect(X, Y - 18, 14, 18, [P.red, P.ochre, P.teal, P.leaf][Math.floor(R() * 4)], `stroke="${P.ink}" stroke-width="2.500"`) + rect(X, Y - 13, 14, 5, P.pale); } return s; };
const blood = (x, y, r, seed = 3) => { const R = rng(seed); let s = circ(x, y, r, P.red); for (let i = 0; i < 9; i++) { const a = R() * 6.3, d = r * (1 + R() * 1.4); s += circ(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, r * (.1 + R() * .22), P.red); } return s; };
const birds = (x, y, c = P.ink) => [[0, 0], [22, -9], [38, 4], [60, -14]].map(([a, b]) => path(`M${x + a - 7} ${y + b - 3}q4 -4 7 2q4 -6 8 -2`, 'none', c, 2.4)).join('');
const weeds = (y, seed, c = P.moss, count = 20, W = 800) => { const R = rng(seed); let s = ''; for (let i = 0; i < count; i++) { const x = R() * W, h = 8 + R() * 16; s += path(`M${n(x)} ${y}q-2 ${n(-h * .6)} -6 ${n(-h)}M${n(x)} ${y}q1 ${n(-h * .8)} 2 ${n(-h * 1.2)}M${n(x)} ${y}q3 ${n(-h * .5)} 8 ${n(-h * .8)}`, 'none', c, 2.6); } return s; };
const horde = (x0, x1, y, h, c, count, seed, o = {}) => { const R = rng(seed); let s = ''; for (let i = 0; i < count; i++) s += at(x0 + (x1 - x0) * (i + .5 + (R() - .5) * .7) / count, y + R() * 8, h / 100 * (.88 + R() * .24), dead({ c, seed: seed * 31 + i, ...o }), 0, o.face || (R() < .5 ? 1 : -1)); return s; };

// Colour sits slightly off the line work, everything's edges are a bit chewed, and the ink didn't quite take
const sheet = (W, H, body, seed = 1, cut = [], over = false) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${FONTS}
  <filter id="rough" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5.500" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="wear" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${seed + 4}"/><feColorMatrix values="0 0 0 0 .97  0 0 0 0 .93  0 0 0 0 .84  0 0 0 9 -5.900"/></filter>
  <filter id="blot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="${seed + 9}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .12  0 0 0 0 .14  0 0 0 3 -1.650"/></filter><mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g filter="url(#rough)">${cut.map(([x, y, w, h]) => rect(x, y, w, h, '#000')).join('')}</g></mask></defs>
  <g${cut.length ? ' mask="url(#cut)"' : ''}><g filter="url(#rough)">${body}</g>${over ? '' : `<rect width="${W}" height="${H}" filter="url(#blot)" opacity=".2"/><rect width="${W}" height="${H}" filter="url(#wear)" opacity=".42"/>`}</g></svg>`;
let FONTS = ''; const fonts = f => { FONTS = f; };
module.exports = { P, rng, n, rect, poly, path, circ, line, at, text, hand, dead, alive, win, smashed, boarded, skyline, terrace, lamp, car, bus, tins, blood, birds, weeds, horde, sheet, fonts };
