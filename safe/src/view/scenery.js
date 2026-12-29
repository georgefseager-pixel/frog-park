// What a generated street looks like round the edges: lamps, light, houses, road markings.
// Gives city.js the same kind of description as the hand-made street has.
import { Build, box, cyl, ball, rock, rng } from './kit.js';

const LOOK = {   // brick: wall colours. flat: how often the roofs are. shops: how often there is one. lamp: the colour of the street lights
  bellwether: { brick: ['#7d4a4a', '#6a4456', '#8a5a4c', '#5b4a63'], flat: 0.1, shops: 0.6, lamp: '#ffb265', tall: [2, 4] },
  docks: { brick: ['#5a4a4c', '#4c4a60', '#6b4f44', '#454b5c'], flat: 0.7, shops: 0.2, lamp: '#ffd9a0', tall: [2, 3] },
  lanes: { brick: ['#8a5a6c', '#5f5a86', '#9a6a4c', '#4f6a72', '#86506a'], flat: 0.05, shops: 0.85, lamp: '#ffc07a', tall: [2, 3] },
  linden: { brick: ['#8c8496', '#79768e', '#9a8a86', '#6f7488'], flat: 0.15, shops: 0.25, lamp: '#ffe0a8', tall: [3, 4] },
  cinder: { brick: ['#5e3c40', '#4e3a4a', '#6b4438', '#443a4c'], flat: 0.45, shops: 0.35, lamp: '#ff9d4a', tall: [2, 3] },
  gallows: { brick: ['#5c5f72', '#4f5268', '#6c6474', '#565266'], flat: 0.05, shops: 0.35, lamp: '#ffcf8f', tall: [2, 4] },
};
const SHOPS = ['LAUNDERETTE', 'FISH BAR', 'RECORDS', 'CHEMIST', 'BAKERY', 'TAILOR', 'ARCADE', 'HARDWARE', 'BUTCHER', 'NIGHT CAFE', 'KEYS CUT', 'BOOKS', 'PAWNBROKER', 'BARBER', 'FLORIST', 'HOTEL', 'TOYS', 'UPHOLSTERY', 'CLOCK REPAIRS', 'PIANOS', 'CURTAINS', 'BOXING CLUB'];
const NEON = [['OPEN LATE', '#ff5f9f'], ['24 HOURS', '#7dffb0'], ['HOT FOOD', '#ff9d4a'], ['ROOMS', '#58c8ff'], ['BAR', '#ff4d5e']], PAINT = ['#2d6b56', '#7a2f55', '#3f5f8f', '#4a4f77', '#8a5a2c', '#6b2f3a', '#2f5f6b', '#6b3f2f'];
const CORNER = { bellwether: 'BELLWETHER NEWS', docks: 'QUAYSIDE STORES', lanes: 'THE LANES MINIMART', linden: 'PARK GATE STORES', cinder: 'CINDER ROW STORES', gallows: 'HILL TOP STORES' };

// o, from view/places.js: lamp (how its lights differ), shine (what else gives off light: [colour, how far, how strong])
export function scenery(L, o = {}) {
  const place = LOOK[L.job.district], R = rng(L.job.seed + 3), pick = a => a[Math.floor(R() * a.length)], dark = L.dark, D = { lamps: [], pools: [], spots: [], beacons: [], cones: [], glows: [], shopSign: CORNER[L.job.district] };
  const row = z => L.ground[Math.max(0, Math.min(L.h - 1, z))], street = z => row(z).slice(5, 15) === 'prrrrrrrrp', lead = (z, s) => { const r = s < 0 ? row(z) : [...row(z)].reverse().join(''); let n = 0; while (r[n] === '#') n++; return n; };
  // street lights. On a dark street they are there, but off until somebody finds the fuse box
  const one = { r: 6.2, c: place.lamp, k: 1, ...o.lamp }; L.lamps.forEach(([x, z]) => { const l = { x, z, ...one, ...(z >= 24 && { r: 6.2, c: place.lamp, k: 1 }), off: dark || (o.dead && z < 24 && R() < o.dead) }; if (dark) l.later = Math.min(2, Math.floor(z / 8)); D.lamps.push(l); if (!l.off) { D.pools.push(l); D.spots.push({ ...l, r: 0.55 }); } });
  D.lampsIn = n => D.lamps.filter(l => l.later === n).map(l => ({ x: l.x, z: l.z, r: l.r, c: l.c, k: l.k, spot: 0.55 }));
  const pool = (x, z, r, c, k) => D.pools.push({ x, z, r, c, k }), spot = (x, z, r, c, k, sy) => D.spots.push({ x, z, r, c, k, sy }), halo = (x, y, z, c, s, k, o) => D.glows.push({ p: [x, y, z], c, s, k, ...o });
  pool(12, 23.4, 3.8, '#dfeaff', 0.75); pool(12.5, 21.6, 2.6, '#dfeaff', 0.5); spot(12, 24.6, 0.6, '#dfeaff', 0.8);   // the van's headlights
  if (L.shop && !dark) { const x = L.shop.flip ? L.shop.x : L.shop.x + L.shop.w, s = L.shop.flip ? -1 : 1, z = L.shop.z + L.shop.d / 2; pool(x - s * 2.4, z, 4.4, '#bff0ff', 0.62); pool(x + s * 0.8, z, 3.6, '#aee8ff', 0.6); spot(x + s * 0.1, z, 0.8, '#aee8ff', 0.9, 3); }
  if (L.burnt) for (const [x, z] of L.nests) { pool(x, z + 0.4, 2.4, '#ff7a3c', 0.2); halo(x + 0.5, 0.4, z, '#ff7a3c', 2.2, 0.16, { breathe: 1 }); }
  else for (const [x, z] of L.nests) { pool(x, z + 0.6, 5.2, '#c77dff', 0.7); pool(x, z - 1, 3.6, '#ff7ab8', 0.3); spot(x, z, 1.2, '#c77dff', 0.9); halo(x + 0.5, 1.3, z, '#c77dff', 5, 0.36, { breathe: 1 }); }
  for (const [x, z] of L.fires) { pool(x, z, 4.2, '#ff7a3c', 0.65); spot(x, z, 0.7, '#ff7a3c', 0.8); halo(x, 2, z, '#ff7a3c', 4, 0.4, { breathe: 1 }); }
  if (!dark) for (const [x, z, c] of L.glows) { pool(x, z, 4.4, c, 0.7); spot(x, z, 0.8, c, 0.8); }
  for (const p of L.props) { const x = p.x + p.w / 2, z = p.z + p.d / 2; if (p.kind === 'phonebox') { pool(x, z, 2.4, '#ff8a70', 0.5); spot(x, z, 0.5, '#ff8a70', 0.8); halo(x, 1.3, z, '#ff8a5a', 2.4, 0.25); } if (p.kind === 'police' && !dark) pool(x, z + (p.d > p.w ? -2 : 0), 2.4, '#cfe0ff', 0.45); if (p.kind === 'shelter' || p.kind === 'stall' || p.kind === 'pump') { if (!dark) pool(x, z + 0.5, 2.2, p.kind === 'stall' ? '#ffd9a0' : '#e8f4ff', 0.4); } if (p.kind === 'cab') pool(x + 1.6, z, 2.2, '#ffca7a', 0.35); }
  if (o.shine && !dark) for (const p of L.props) { const s = o.shine[p.kind], x = p.x + p.w / 2, z = p.z + p.d / 2; if (!s) continue; pool(x, z, s[1], s[0], s[2]); spot(x, z, 0.5, s[0], 0.7); if (s[3]) halo(x, s[3], z, s[0], s[1] * 0.9, 0.2); }
  if (street(22) && street(23)) D.beacons = [[5.8, 22.8], [14.2, 25.1]];
  for (let n = 0; n < 5; n++) { const x = 5.5 + R() * 9, z = 2 + R() * 22; if ('pry'.includes(row(Math.floor(z))[Math.floor(x)]) && !L.props.some(p => x > p.x - 0.4 && x < p.x + p.w + 0.4 && z > p.z - 0.4 && z < p.z + p.d + 0.4)) D.cones.push([x, z]); }

  D.marks = (g, R, blot, level, T) => {
    const paint = 'rgba(214,214,220,.82)', yel = 'rgba(214,170,60,.8)', zebra = D.beacons.length > 0;
    for (let z = -6; z < 34; z++) { if (!street(z)) continue; if (z % 2 === 0 && !(zebra && z > 21 && z < 26)) { g.fillStyle = paint; g.fillRect(9.94, z + 0.2, 0.12, 1.1); } g.fillStyle = yel; if (!(zebra && (z === 23 || z === 24 || z === 22))) for (const x of [6.12, 6.27, 13.68, 13.83]) g.fillRect(x, z, 0.06, 1); }
    for (const [a, b] of L.cross) { g.fillStyle = paint; for (let x = -6; x < 26; x += 2) if (x < 5 || x > 13) g.fillRect(x, (a + b) / 2 - 0.06, 1.1, 0.12); for (let x = 6.1; x < 13.8; x += 0.4) { g.fillRect(x, a - 0.3, 0.22, 0.09); g.fillRect(x, b + 0.2, 0.22, 0.09); } }
    if (zebra) { g.fillStyle = 'rgba(214,214,220,.88)'; for (let x = 6.15; x < 13.9; x += 1) g.fillRect(x, 23.05, 0.52, 1.9); }
    g.lineCap = 'round'; for (const [x, z] of L.fires) for (const o of [0, 0.5]) { g.strokeStyle = 'rgba(8,8,14,.45)'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(11.8 + o, z + 13); g.bezierCurveTo(12 + o, z + 8, 9 + o, z + 6, x + 0.6 + o, z + 2); g.stroke(); }
    for (const [x, z] of L.fires) blot(x, z + 1, 4, 0.75); for (const [x, z] of L.nests) { blot(x, z, 3.4, 0.6); if (L.burnt) { blot(x, z, 4.6, 0.8); blot(x + 0.5, z + 0.8, 3, 0.8); } } for (const p of L.props) if (['car', 'cab', 'police', 'skip', 'digger', 'container'].includes(p.kind)) blot(p.x + p.w / 2, p.z + p.d / 2, Math.max(p.w, p.d) * 0.62, 0.42);
    const covers = []; for (let n = 0; n < 9 && covers.length < 3; n++) { const z = 2 + Math.floor(R() * 24); if (street(z)) covers.push([7 + R() * 6, z + 0.5]); } T.drains(g, covers, L.lamps.filter(([, z]) => street(Math.floor(z))).map(([x, z]) => [x < 10 ? 6.1 : 13.5, z])); T.cracks(g, R); if (!L.burnt) for (const [x, z] of L.nests) T.silkOn(g, R, x, z);
  };

  // houses wherever the map is built up, and something behind the places where it isn't
  D.pool = pool; D.spot = spot; D.halo = halo; D.pick = pick; D.R = R;
  D.houses = put => {
    const top = L.place ? 24 : -6;   // anywhere else, only what's either side of the van
    const names = [...SHOPS].sort(() => R() - 0.5), home = (w, d, x, z, face, back) => {
      const seed = 1 + Math.floor(R() * 9999), shop = !back && w >= 3 && R() < place.shops, lit = !dark && R() < 0.55, neon = shop && lit && R() < 0.45 ? pick(NEON) : null, o = { w, d, floors: place.tall[0] + Math.floor(R() * (place.tall[1] - place.tall[0] + 1)), seed, wall: pick(place.brick), flat: R() < place.flat, ground: back ? 'plain' : shop ? 'shop' : w >= 2.4 ? 'door' : 'plain', color: pick(PAINT), lit, dark, awning: R() < 0.4 };
      if (shop) { o.sign = names.pop() || 'STORES'; o.glow = dark ? 0.04 : 0.3; } if (neon) [o.neon, o.neonC] = neon; put(o, x, z, face);
      if (shop && lit) { const dx = [0, 1, 0, -1][face], dz = [1, 0, -1, 0][face], c = neon ? neon[1] : '#ffb878'; pool(x + dx * 0.7, z + dz * 0.7, 2.8, c, 0.5); spot(x + dx * 0.15, z + dz * 0.15, 0.8, c, 0.8, dx ? 1.5 : 1); }
    };
    for (const s of [-1, 1]) {
      const face = s < 0 ? 1 : 3, X = w => s < 0 ? w : L.w - w; let z = top;
      while (z < 32) {
        const w = z < 0 || z >= 28 ? 4 : lead(z, s), k = z < 0 || z >= 28 ? '#' : s < 0 ? row(z)[0] : row(z)[19]; let e = z + 1; while (e < 32 && (e < 0 || e >= 28 ? 4 : lead(e, s)) === w && (e < 0) === (z < 0) && (e >= 28) === (z >= 28) && (w || (s < 0 ? row(e)[0] : row(e)[19]) === k)) e++;
        if (w) { let a = z; while (a < e - 0.1) { let len = Math.min(e - a, 3.4 + R() * 1.8); if (e - a - len < 2.6) len = e - a > 6 ? (e - a) / 2 : e - a; home(len, Math.max(3, w + 0.4), X(w), a + len / 2, face); a += len; } }
        else if (k === 'y' || k === 'i') home(e - z, 4, s < 0 ? -0.12 : L.w + 0.12, (z + e) / 2, face, true);
        else if (k === 'w') home(5, 4, s < 0 ? -7 : L.w + 7, (z + e) / 2, face, true);
        z = e;
      }
      for (const [a, b] of L.cross) { const x = s < 0 ? -3.1 : L.w + 3.1; home(6, 5, x, a - 1, 0); home(6, 5, x, b + 1, 2); }
    }
    if (L.place) return; home(5, 4, 7, -6.2, 0); home(5.2, 4, 12.2, -6.2, 0); home(4, 4, 17, -6.2, 0); home(4, 4, 2.4, -6.2, 0);
  };
  D.extra = () => {
    const b = new Build(); for (const s of [-1, 1]) for (let z = 0; z < 28; z++) { const k = s < 0 ? row(z)[0] : row(z)[19], X = s < 0 ? -1 : 1, x0 = s < 0 ? 0 : L.w; if (k === 'g') { for (let j = 0; j < 2; j++) if (R() < 0.45) { tree(b, x0 + X * (1.2 + j * 2.4 + R()), z + R(), R, 0.9 + R() * 0.5); } b.base.identity(); b.add(rock(0.45), pick(['#2b4a3c', '#33573f']), { p: [x0 + X * 0.45, 0.32, z + 0.5], r: [R() * 3, R() * 3, 0], s: [1, 0.9, 1.2] }); } if (k === 'w' && R() < 0.4) { b.base.identity(); b.add(box(1.6, 0.3, 0.7, 0.1), '#3a2c34', { p: [x0 + X * 3, 0.1, z + 0.5], r: [0, R() * 0.6, 0] }); } }
    b.base.identity(); return b;
  };
  return D;
}
export function tree(b, x, z, R, s = 1) {
  b.at(x, 0, z, R() * 6, s); b.add(cyl(0.09, 0.17, 1.5, 7), '#3a2f38', { p: [0, 0.75, 0] }); for (const [dx, dz, a] of [[0.25, 0.1, -0.6], [-0.25, -0.05, 0.6], [0.05, -0.25, 0.1]]) b.add(cyl(0.04, 0.07, 0.8, 6), '#3a2f38', { p: [dx * 0.8, 1.65, dz], r: [dz * 2, 0, a] }); const G = ['#2b4a3c', '#33573f', '#26423a', '#3d6647']; for (let k = 0; k < 9; k++) { const a = k * 2.4, r = k < 6 ? 0.55 : 0.2; b.add(rock(0.42 + R() * 0.16, 1), G[k % 4], { p: [Math.cos(a) * r, 2.0 + (k % 3) * 0.3 + (k > 5 ? 0.35 : 0), Math.sin(a) * r], r: [R() * 3, R() * 3, 0], shade: 0.4 }); }
}
// more things to hide behind
export const MORE = {
  tree(b, p) { const R = rng(p.x * 5 + p.z); tree(b, 0, 0, R); },
  hedge(b, p) { const R = rng(p.x * 7 + p.z), w = p.w - 0.1; b.add(box(w, 0.55, 0.62, 0.1), '#2b4a3c', { p: [0, 0.3, 0], shade: 0.5 }); for (let k = 0; k < p.w * 9; k++) b.add(rock(0.16 + R() * 0.1), ['#33573f', '#3d6647', '#2b4a3c', '#477352'][k % 4], { p: [(R() - 0.5) * (w - 0.2), 0.35 + R() * 0.3, (R() - 0.5) * 0.6], r: [R() * 3, R() * 3, 0] }); },
  grave(b, p) { const R = rng(p.x * 5 + p.z * 3), a = (R() - 0.5) * 0.12; b.add(box(0.8, 0.12, 0.34, 0.03), '#5f6376', { p: [0, 0.06, 0] }); b.add(box(0.62, 0.5, 0.16, 0.03), '#868b9e', { p: [0, 0.36, 0], r: [a, 0, a], shade: 0.45 }); b.add(cyl(0.31, 0.31, 0.16, 16), '#868b9e', { p: [0, 0.6, 0], r: [Math.PI / 2 + a, 0, 0], shade: 0 }); for (let k = 0; k < 3; k++) b.add(box(0.36 - k * 0.06, 0.035, 0.02, 0.005), '#4b4f63', { p: [0, 0.58 - k * 0.1, 0.085], noInk: true }); b.add(rock(0.1), '#33573f', { p: [0.28, 0.1, 0.18] }); if (R() < 0.6) b.add(ball(0.05, 6, 5), '#e9a3b8', { p: [-0.2, 0.18, 0.2] }); },
  tomb(b) { const s = '#7a7f92'; b.add(box(1.85, 0.16, 0.9, 0.03), '#5f6376', { p: [0, 0.08, 0] }); b.add(box(1.6, 0.56, 0.68, 0.04), s, { p: [0, 0.42, 0], shade: 0.45 }); b.add(box(1.86, 0.13, 0.9, 0.04), '#9298aa', { p: [0, 0.76, 0] }); for (let k = -1; k <= 1; k++) b.add(box(0.36, 0.36, 0.03, 0.01), '#666b7f', { p: [k * 0.5, 0.42, 0.35] }); b.add(pill2(), '#aab0c0', { p: [0, 0.88, 0], r: [0, 0, Math.PI / 2] }); },
  stall(b, p) { const R = rng(p.x * 3 + p.z), c = ['#a8443f', '#3f7f8c', '#c9a24a', '#5f7a3f'][p.color % 4]; b.add(box(1.8, 0.08, 0.86, 0.02), '#8a6a4a', { p: [0, 0.7, 0] }); for (const x of [-0.8, 0.8]) for (const z of [-0.34, 0.34]) b.add(box(0.07, 0.7, 0.07, 0.01), '#5b4634', { p: [x, 0.35, z] }); b.add(box(1.78, 0.5, 0.03, 0.01), c, { p: [0, 0.44, 0.41], shade: 0.4 }); const F = [['#d8443c', '#e8703c'], ['#e8b23c', '#d8d24a'], ['#58a864', '#3d7a4a']]; for (let k = 0; k < 3; k++) { b.add(box(0.54, 0.12, 0.7, 0.01), '#6e5238', { p: [-0.58 + k * 0.58, 0.79, 0] }); for (let q = 0; q < 8; q++) b.add(ball(0.075, 7, 5), F[k][q % 2], { p: [-0.78 + k * 0.58 + (q % 4) * 0.13, 0.88, -0.16 + Math.floor(q / 4) * 0.3 + R() * 0.05], noInk: true }); } b.add(box(1.0, 0.05, 0.5, 0.01), c, { p: [0.5, 0.05, 0.55], r: [0, 0.4, 0.05] }); },
  heap(b, p) { const R = rng(p.x + p.z * 9); for (let k = 0; k < 7 * p.w; k++) b.add(rock(0.2 + R() * 0.16), ['#5a4a48', '#6b5850', '#4b4048'][k % 3], { p: [(R() - 0.5) * (p.w - 0.5), 0.12 + R() * 0.32, (R() - 0.5) * 0.5], r: [R() * 3, R() * 3, 0], shade: 0.4 }); b.add(cyl(0.025, 0.025, 1, 6), '#a5774a', { p: [0.2, 0.7, 0], r: [0.3, 0, 0.5] }); b.add(box(0.22, 0.3, 0.03, 0.01), '#8a90a4', { p: [-0.05, 0.36, -0.14], r: [0.3, 0, 0.5] }); },
  pipes(b, p) { const L = p.w - 0.12; for (const [y, z] of [[0.17, -0.3], [0.17, 0.02], [0.17, 0.34], [0.46, -0.14], [0.46, 0.18], [0.72, 0.02]]) { b.add(cyl(0.16, 0.16, L, 12), '#8f7a6a', { p: [0, y, z], r: [0, 0, Math.PI / 2], shade: 0.35 }); for (const q of [-1, 1]) b.add(cyl(0.11, 0.11, 0.02, 12), '#14151f', { p: [q * L / 2, y, z], r: [0, 0, Math.PI / 2], noInk: true, shade: 0 }); } for (const x of [-0.6, 0.6]) b.add(box(0.07, 0.06, 0.96, 0.01), '#d8a23c', { p: [x, 0.03, 0] }); },
  table(b) { b.add(cyl(0.42, 0.42, 0.05, 16), '#d6d0c6', { p: [0.1, 0.44, 0], r: [0, 0, 1.2] }); b.add(cyl(0.04, 0.04, 0.6, 8), '#3a3e55', { p: [-0.12, 0.36, 0], r: [0, 0, 1.2] }); b.add(box(0.36, 0.05, 0.36, 0.01), '#a8443f', { p: [-0.25, 0.3, 0.25], r: [0.3, 0.4, 0] }); },
  container(b, p) { if (p.d > p.w) b.at(0, 0, 0, Math.PI / 2); const c = ['#3f6f7c', '#a5503c', '#5a6a4a', '#8a7a3c'][p.color % 4], L = 2.88; b.add(box(L, 1.62, 0.94, 0.03), c, { p: [0, 0.86, 0], shade: 0.4 }); for (let k = 0; k < 13; k++) for (const z of [-1, 1]) b.add(box(0.09, 1.36, 0.04, 0.01), c, { p: [-1.32 + k * 0.22, 0.86, z * 0.48], shade: 0.5, noInk: true }); for (const y of [0.09, 1.63]) b.add(box(L + 0.06, 0.12, 1.0, 0.02), '#2c3044', { p: [0, y, 0] }); for (const x of [-1, 1]) { b.add(box(0.05, 1.4, 0.04, 0.01), '#c9cbd8', { p: [L / 2 + 0.02, 0.86, x * 0.2] }); b.add(box(0.12, 1.6, 0.98, 0.02), '#2c3044', { p: [x * (L / 2 - 0.05), 0.86, 0] }); } b.add(box(0.9, 0.3, 0.02, 0.005), '#e8e2dc', { p: [-0.6, 1.2, 0.505], noInk: true, shade: 0 }); },
  digger(b) { const y = '#d8a02c', k = '#1c1f2e'; for (const z of [-0.62, 0.62]) { b.add(box(1.7, 0.42, 0.36, 0.16), k, { p: [0, 0.24, z] }); for (let q = 0; q < 4; q++) b.add(cyl(0.13, 0.13, 0.38, 10), '#5b6078', { p: [-0.54 + q * 0.36, 0.22, z], r: [Math.PI / 2, 0, 0], shade: 0 }); } b.add(box(1.2, 0.2, 1.1, 0.04), k, { p: [0, 0.52, 0] }); b.add(box(1.05, 0.62, 1.1, 0.08), y, { p: [-0.32, 0.92, 0], shade: 0.35 }); b.add(box(0.66, 0.9, 0.62, 0.05, [0.85, 0.9]), y, { p: [0.36, 1.06, -0.24] }); b.add(box(0.7, 0.44, 0.5, 0.02, [0.86, 0.9]), '#2c4266', { p: [0.38, 1.16, -0.24], glow: 0.06, noInk: true }); b.add(box(0.22, 1.2, 0.24, 0.04), y, { p: [0.72, 1.22, 0.36], r: [0, 0, -0.65] }); b.add(box(0.18, 1.0, 0.2, 0.04), y, { p: [1.02, 1.02, 0.36], r: [0, 0, 0.35] }); b.add(box(0.4, 0.34, 0.5, 0.05), '#8a90a4', { p: [0.8, 0.42, 0.36], r: [0, 0, 0.4] }); b.add(ball(0.08, 8, 6), '#ffb02e', { p: [0.3, 1.6, -0.24], glow: 1.3 }); },
  pump(b) { b.add(box(0.7, 0.12, 0.8, 0.03), '#8f92a4', { p: [0, 0.06, 0] }); b.add(box(0.46, 1.1, 0.62, 0.05), '#d8443c', { p: [0, 0.64, 0], shade: 0.35 }); b.add(box(0.48, 0.32, 0.46, 0.02), '#e8f4ff', { p: [0, 0.92, 0], glow: 0.8 }); b.add(box(0.5, 0.14, 0.66, 0.04), '#f2ead6', { p: [0, 1.24, 0], glow: 0.3 }); for (const z of [-1, 1]) { b.add(box(0.1, 0.26, 0.08, 0.02), '#14151f', { p: [0.16, 0.7, z * 0.34] }); b.add(cyl(0.02, 0.02, 0.5, 6), '#14151f', { p: [0.2, 0.42, z * 0.36], r: [0.2 * z, 0, 0.2] }); } },
};
function pill2() { return cyl(0.1, 0.13, 1.1, 8); }
