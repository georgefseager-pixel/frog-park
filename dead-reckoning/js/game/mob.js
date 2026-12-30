// The dead as you see them on the map: a clump of little black figures, more of them the more there are.
const INK = '#191f24', one = (x, y, s, r, k) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})"><g class="s${Math.abs(Math.round(x * 7 + y * 3)) % 4}"><path d="M-2-10 -4 0M2.500-10 4.500 0M${k ? '1-18 10-19M1-16 10-14' : '-4-17-5-9M4-17 5.500-9'}"/><path class="b" d="M-3.500-19.500Q0-21.500 3.500-19.500L3-9H-3z"/><circle cx="${k ? 2.500 : 1.200}" cy="-25" r="3.600"/></g></g>`;
const memo = new Map();
export function mob(n, exact) {
  const k = exact ? Math.min(n, 9) : n < 3 ? 2 : n < 5 ? 3 : n < 8 ? 5 : n < 13 ? 7 : n < 22 ? 10 : n < 34 ? 14 : 19; if (memo.has(k + !!exact)) return memo.get(k + !!exact);
  let s = k * 7919 + 13; const R = () => (s = s * 16807 % 2147483647) / 2147483647, w = 8 + Math.sqrt(k) * 11, h = 4 + Math.sqrt(k) * 7, all = [];
  for (let i = 0; i < 300 && all.length < k; i++) { const a = R() * 6.283, d = Math.sqrt(R()), x = Math.cos(a) * d * w, y = Math.sin(a) * d * h; if (i > 200 || all.every(p => Math.hypot(p[0] - x, (p[1] - y) * 1.300) > 11)) all.push([x, y, .85 + R() * .3, R() * 24 - 9, R() < .45]); }
  const W = w * 2 + 30, H = h * 2 + 40, body = all.sort((a, b) => a[1] - b[1]).map(([x, y, z, r, q]) => one(x.toFixed(1), y.toFixed(1), z.toFixed(2), Math.round(r), q)).join(''), lines = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const svg = `<svg viewBox="${-W / 2} ${-h - 32} ${W} ${H}" width="${Math.round(W)}" height="${Math.round(H)}" aria-hidden="true"><ellipse cy="1" rx="${w + 7}" ry="${h + 4}" class="patch"/><g class="edge" ${lines} stroke="#f8efd8" stroke-width="6.500">${body}</g><g ${lines} stroke="${INK}" stroke-width="3">${body.replaceAll('<circle', `<circle fill="${INK}"`).replaceAll('class="b"', `fill="${INK}"`)}</g></svg>`;
  memo.set(k + !!exact, svg); return svg;
}
