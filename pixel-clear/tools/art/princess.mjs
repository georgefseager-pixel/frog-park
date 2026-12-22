// Princess: the castle. 28 x 28.
import { scene, layer } from './draw.mjs';

const S = 28;
const part = () => layer(S, S);

// Fills a polygon, but only over cells that are already painted on the layer.
const inpoly = (l, pts, c) => {
  const m = layer(l.w, l.h).poly(pts, 'K');
  return l.where((x, y) => l.get(x, y) !== null && m.get(x, y) !== null, c);
};

export const pictures = [
  ['diamond', () => {
    const s = scene(S, S, 'P');
    const d = part().poly([[7, 4], [20, 4], [25, 10], [13.5, 24], [2, 10]], 'C');
    inpoly(d, [[2, 10], [7, 4], [9.5, 10]], 'W');
    inpoly(d, [[9.5, 10], [13.5, 4], [17.5, 10]], 'W');
    inpoly(d, [[20, 4], [25, 10], [17.5, 10]], 'B');
    inpoly(d, [[9.5, 11], [17.5, 11], [13.5, 24]], 'B');
    inpoly(d, [[17.5, 11], [25, 11], [13.5, 24]], 'V');
    d.outline();
    d.px('W', [5, 12], [6, 13], [6, 14], [7, 15], [8, 17]).px('C', [11, 12], [11, 13], [12, 15], [12, 16]);
    s.twinkle(3, 3, 'W', 1).twinkle(24, 21, 'W', 2).twinkle(4, 21, 'W', 1).px('W', [23, 2], [1, 15], [26, 14], [19, 25], [8, 25]);
    return s.draw(d);
  }],

  ['heart locket', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 3 });
    const chain = part().line(11, 5, 6, 0, 'Y').line(16, 5, 21, 0, 'Y').outline();
    chain.px('O', [10, 4], [8, 2], [6, 0], [17, 4], [19, 2], [21, 0]);
    const bail = part().circ(13.5, 7, 2.2, 'Y').outline().px('K', [13, 7], [14, 7]);
    const h = part().heart(13.5, 7, 20, 'Y').rect(0, 0, 3, 27, '.').rect(24, 0, 27, 27, '.').outline();
    h.shade('Y', 'O').glint(7, 10, 'W', 3).px('W', [6, 12]);
    h.rows(10, 13, ['.RR..RR.', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...']).px('M', [11, 14], [12, 14], [11, 15], [10, 14], [10, 15]);
    h.px('U', [17, 14], [17, 15], [16, 16], [15, 17], [14, 18]);
    return s.draw(chain).draw(bail).draw(h);
  }],

  ['golden key', () => {
    const s = scene(S, S, 'D').stripes('G', 8, 1).stripes('G', 8, 1, { lean: -1 });
    const k = part().heart(13.5, 1, 18, 'Y').rect(0, 0, 4, 27, '.').rect(23, 0, 27, 27, '.').heart(13.5, 4, 10, '.');
    k.rect(12, 15, 15, 25, 'Y').rect(11, 17, 16, 18, 'Y').rect(16, 19, 21, 25, 'Y').px('.', [19, 22], [20, 22], [21, 22], [21, 19]);
    k.outline().shade('Y', 'O').glint(7, 3, 'W', 3).px('W', [6, 5], [12, 20], [12, 21], [12, 22]);
    return s.draw(k);
  }],

  ['ring', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 3, y0: 3 }).band(23, 27, 'R');
    s.ell(13.5, 25, 9, 1.4, 'U');
    const band = part().circ(13.5, 16.5, 8, 'Y').circ(13.5, 16.5, 4.6, '.').rect(11, 8, 16, 9, 'Y').outline();
    band.shade('Y', 'O').glint(8, 12, 'W', 3).px('W', [7, 14]);
    const gem = part().poly([[10, 2], [17, 2], [19, 4], [13.5, 9], [8, 4]], 'C');
    inpoly(gem, [[8, 4], [10, 2], [11, 4]], 'W');
    inpoly(gem, [[17, 2], [19, 4], [16, 4]], 'B');
    inpoly(gem, [[16, 5], [19, 5], [13.5, 9]], 'B');
    gem.outline().px('W', [12, 3], [13, 3], [10, 5], [11, 6]);
    return s.draw(band).draw(gem);
  }],

  ['crown', () => {
    const s = scene(S, S, 'B').dots('C', 7, 7, { x0: 3, y0: 3 });
    const c = part().poly([[4, 18], [2.5, 8], [6, 13], [8.5, 6], [11, 13], [13.5, 4], [13.5, 18]], 'Y').mirror(13.5);
    c.rrect(3, 19, 24, 23, 1, 'W').outline();
    c.shade('Y', 'O').shade('W', 'S');
    c.rect(4, 14, 23, 14, 'O');
    c.px('K', [6, 20], [6, 21], [10, 21], [10, 22], [14, 20], [14, 21], [18, 21], [18, 22], [22, 20], [22, 21]);
    c.rows(12, 15, ['.RR.', 'RRRR', 'RRRR', '.RR.']).px('W', [12, 16]);
    c.rect(7, 16, 8, 17, 'C').rect(19, 16, 20, 17, 'C').px('W', [7, 16], [19, 16]);
    c.px('W', [5, 11], [5, 12], [9, 9], [9, 10], [13, 7], [13, 8]);
    const balls = part().circ(2.5, 7, 1.2, 'R').circ(8.5, 5, 1.2, 'R').mirror(13.5).circ(13.5, 3, 1.5, 'R').outline();
    balls.px('W', [2, 6], [8, 4], [13, 2], [19, 4], [25, 6]);
    return s.draw(c).draw(balls);
  }],

  ['lipstick', () => {
    const s = scene(S, S, 'W').dots('M', 7, 7, { x0: 3, y0: 3 }).band(24, 27, 'M');
    const tube = part().rect(6, 17, 15, 25, 'Y').rect(7, 13, 14, 16, 'S').outline();
    tube.shade('Y', 'O').shade('S', 'V').rect(6, 19, 15, 19, 'O').px('W', [7, 21], [7, 22], [7, 23], [8, 14], [8, 15]);
    const bullet = part().poly([[8, 8], [13, 3], [13, 12], [8, 12]], 'R').outline();
    bullet.shade('R', 'U').px('M', [9, 8], [9, 9], [9, 10]);
    const cap = part().rect(19, 15, 25, 25, 'Y').outline();
    cap.shade('Y', 'O').rect(19, 17, 25, 17, 'O').px('W', [20, 19], [20, 20], [20, 21], [20, 22]);
    const lips = part().rows(17, 4, ['..RR.RR..', '.RRRRRRR.', 'RUUUUUUUR', '.RRRRRRR.', '..RRRRR..']);
    return s.draw(bullet).draw(tube).draw(cap).draw(lips);
  }],
  ['tiara', () => {
    const s = scene(S, S, 'V');
    s.twinkle(3, 4, 'W').twinkle(24, 5, 'W').px('W', [8, 2], [19, 1], [1, 12], [26, 13], [5, 25], [22, 26], [13, 27]).px('C', [2, 22], [25, 22], [20, 4], [7, 5]);
    const t = part().poly([[2, 19], [3, 12], [5.5, 17], [8, 7], [10.5, 14], [13.5, 2.5], [13.5, 25], [10, 24.3], [6, 22.5], [3, 20.5]], 'W').mirror(13.5);
    t.curve([2, 20], [13.5, 28], [25, 20], 'S', 2.6);
    t.where((x, y) => t.get(x, y) !== null && y > 25, '.');
    t.outline().shade('W', 'S').shade('S', 'B');
    t.rows(11, 8, ['MM..MM', 'MMMMMM', 'MMMMMM', '.MMMM.', '..MM..']).px('W', [11, 9]).px('R', [16, 10], [15, 11], [14, 12], [13, 12]);
    t.rect(7, 12, 8, 14, 'C').rect(19, 12, 20, 14, 'C').px('W', [7, 12], [19, 12]).px('B', [8, 14], [20, 14]);
    t.px('M', [3, 16], [24, 16], [13, 22], [14, 22], [8, 20], [19, 20]);
    return s.draw(t);
  }],

  ['goblet', () => {
    const s = scene(S, S, 'U').dots('R', 7, 7, { x0: 3, y0: 2 }).band(23, 27, 'N').band(23, 23, 'A');
    const g = part().ell(13.5, 6, 8, 10, 'Y').rect(0, 0, 27, 5, '.').ell(13.5, 6, 8, 2.2, 'Y');
    g.rect(12, 15, 15, 21, 'Y').ell(13.5, 18.5, 3, 1.6, 'Y').ell(13.5, 23.5, 6.5, 1.8, 'Y').rect(10, 22, 17, 22, 'Y');
    g.outline().shade('Y', 'O');
    g.ell(13.5, 6, 7, 1.4, 'R').px('M', [8, 6], [9, 6], [10, 5]);
    g.rect(13, 10, 14, 12, 'C').px('W', [13, 10]).rect(8, 9, 9, 10, 'R').rect(18, 9, 19, 10, 'R').px('M', [8, 9], [18, 9]);
    g.px('W', [7, 10], [7, 11], [8, 12], [8, 13], [12, 16], [12, 17], [9, 23]);
    return s.draw(g);
  }],

  ['shield', () => {
    const s = scene(S, S, 'S');
    for (let y = 3; y < S; y += 6) s.rect(0, y, 27, y, 'W');
    for (let y = 0, k = 0; y < S; y += 6, k++) for (let x = k % 2 ? 4 : 10; x < S; x += 12) s.rect(x, y - 2, x, y + 2, 'W');
    const sword = () => {
      const w = part().line(8, 19, 25, 2, 'W', 2).outline();
      const hilt = part().line(4, 19, 8, 23, 'Y', 2).line(5, 22, 2, 25, 'N', 2).circ(1.5, 25.5, 1.2, 'Y').outline();
      return w.draw(hilt);
    };
    const sh = part().poly([[5, 4], [22, 4], [22, 13], [20, 18], [17, 21.5], [13.5, 24], [10, 21.5], [7, 18], [5, 13]], 'Y');
    sh.outline().shade('Y', 'O');
    const inner = [[7, 6], [20, 6], [20, 13], [18.5, 17], [16, 20], [13.5, 21.5], [11, 20], [8.5, 17], [7, 13]];
    inpoly(sh, inner, 'R');
    sh.where((x, y) => sh.get(x, y) === 'R' && (x > 13) !== (y > 12), 'B');
    sh.rows(10, 10, ['Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY', '.YYYYYY.']);
    sh.px('W', [8, 7], [9, 7], [8, 8]);
    return s.draw(sword()).draw(sword().flipX()).draw(sh);
  }],

  ['perfume bottle', () => {
    const s = scene(S, S, 'A').band(24, 27, 'W').band(24, 24, 'S');
    const pump = part().curve([13, 9], [19, 5], [22, 10], 'P').ell(22, 12.5, 3, 3.2, 'P').outline();
    pump.shade('P', 'V').px('W', [21, 11]);
    const tassel = part().px('P', [23, 17], [23, 18], [22, 19], [23, 19], [24, 19], [22, 20], [23, 20], [24, 20], [22, 21], [24, 21]);
    const b = part().ell(11.5, 17, 8, 7, 'M').rect(7, 23, 16, 24, 'M').outline();
    b.shade('M', 'R').glint(6, 13, 'W', 3).px('W', [5, 15], [5, 16]);
    b.rows(9, 15, ['W.W', 'WWW', '.W.']);
    const neck = part().rect(9, 8, 14, 10, 'Y').outline().px('O', [14, 8], [14, 9], [14, 10], [9, 10], [10, 10], [11, 10], [12, 10], [13, 10]);
    const top = part().circ(11.5, 4.5, 2.7, 'C').outline();
    top.shade('C', 'B').px('W', [10, 3]);
    s.px('W', [3, 5], [2, 7], [4, 8], [1, 4], [5, 3], [3, 10]);
    return s.draw(pump).draw(tassel).draw(b).draw(neck).draw(top);
  }],

  ['sceptre', () => {
    const s = scene(S, S, 'R').stripes('U', 8, 4, { lean: -1 });
    const rod = part().line(4, 23, 15, 12, 'Y', 2.6).circ(3, 24, 1.8, 'Y').circ(8.5, 18.5, 2.3, 'Y').circ(13.5, 13.5, 2.3, 'Y').outline();
    rod.shade('Y', 'O');
    const orb = part().circ(18.5, 8.5, 5.2, 'C').outline();
    orb.shade('C', 'B').glint(15, 6, 'W', 3);
    const tip = part().rows(21, 1, ['..Y.Y', '...YY', 'Y.YYY', '.YYY.', '.YY..']).outline();
    return s.draw(rod).draw(tip).draw(orb);
  }],

  ['fan', () => {
    const s = scene(S, S, 'Y').dots('W', 7, 7, { x0: 3, y0: 2 });
    const px = 13.5, py = 24.5;
    const pol = (x, y) => [Math.hypot(x - px, y - py), (Math.atan2(x - px, py - y) * 180) / Math.PI];   // angle from straight up
    const sticks = part();
    for (let a = -35; a <= 35; a += 10) sticks.line(px, py, px + Math.sin((a * Math.PI) / 180) * 10, py - Math.cos((a * Math.PI) / 180) * 10, 'N');
    sticks.outline();
    const f = part().where((x, y) => { const [r, a] = pol(x, y); return Math.abs(a) <= 40 && r >= 8 && r <= 19 + 0.9 * Math.abs(Math.cos((a * Math.PI) / 10)); }, 'M');
    f.where((x, y) => f.get(x, y) === 'M' && pol(x, y)[0] >= 16.5, 'W');
    f.outline();
    for (let a = -30; a <= 30; a += 10) { const si = Math.sin((a * Math.PI) / 180), co = Math.cos((a * Math.PI) / 180); f.line(px + si * 9, py - co * 9, px + si * 16, py - co * 16, 'R'); }
    const pin = part().circ(13.5, 24.5, 1.3, 'Y').outline();
    return s.draw(sticks).draw(f).draw(pin);
  }],
];
