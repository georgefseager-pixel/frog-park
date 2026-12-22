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
    const s = scene(S, S, 'V');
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
    const s = scene(S, S, 'P');
    s.twinkle(3, 4, 'W').twinkle(24, 5, 'W').px('W', [8, 2], [19, 1], [1, 11], [26, 12], [5, 26], [22, 26]);
    const petal = (cx, cy, rx, ry) => {
      const l = part().ell(cx, cy, rx, ry, 'Y').rect(Math.floor(cx), Math.round(cy - ry - 2), Math.ceil(cx), Math.round(cy - ry - 1), 'W').outline();
      return l.shade('Y', 'O');
    };
    const outer = petal(3.5, 18.5, 2.4, 4.5).px('M', [3, 17], [3, 18], [4, 17], [4, 18]).mirror(13.5);
    const mid = petal(8, 15, 3.4, 6.5).rect(7, 12, 8, 15, 'C').px('W', [7, 12]).mirror(13.5);
    const mid2 = petal(19, 15, 3.4, 6.5).rect(19, 12, 20, 15, 'C').px('W', [19, 12]);
    const centre = petal(13.5, 13, 4.4, 8.5).ell(13.5, 12.5, 2, 3.6, 'M').px('W', [12, 10], [12, 11]).px('R', [15, 13], [15, 14], [14, 15], [14, 16], [13, 16]);
    const band = part().curve([2, 21], [13.5, 28], [25, 21], 'Y', 2.8).outline();
    band.shade('Y', 'O').px('W', [6, 22], [10, 24], [17, 24], [21, 22]).px('M', [13, 24], [14, 24]);
    return s.draw(outer).draw(mid).draw(mid2).draw(centre).draw(band);
  }],

  ['goblet', () => {
    const s = scene(S, S, 'U').dots('R', 7, 7, { x0: 3, y0: 2 }).band(23, 27, 'N').band(23, 23, 'A');
    const g = part().ell(13.5, 6, 8, 10, 'Y').rect(0, 0, 27, 5, '.').ell(13.5, 6, 8, 2.2, 'Y');
    g.rect(12, 15, 15, 22, 'Y').ell(13.5, 18.5, 3, 1.6, 'Y').ell(13.5, 24, 7.5, 1.8, 'Y').rect(10, 22, 17, 23, 'Y');
    g.outline().shade('Y', 'O');
    g.ell(13.5, 6, 7, 1.4, 'R').px('W', [8, 6], [9, 6], [10, 5]);
    g.rect(13, 10, 14, 12, 'C').px('W', [13, 10]).rect(8, 9, 9, 10, 'R').rect(18, 9, 19, 10, 'R').px('C', [10, 13], [17, 13]);
    g.px('W', [7, 9], [7, 10], [7, 11], [8, 12], [8, 13], [12, 16], [12, 17], [8, 24], [9, 24]);
    return s.draw(g);
  }],

  ['shield', () => {
    const s = scene(S, S, 'S');
    for (let y = 3; y < S; y += 6) s.rect(0, y, 27, y, 'W');
    for (let y = 0, k = 0; y < S; y += 6, k++) for (let x = k % 2 ? 4 : 10; x < S; x += 12) s.rect(x, y - 2, x, y + 2, 'W');
    const sword = () => {
      const w = part().where((x, y) => Math.abs(x + y - 27) <= (x - y > 21 ? 0 : 1) && x - y >= -10 && x - y <= 25, 'W').outline();
      const hilt = part().line(4, 19, 8, 23, 'Y', 2).line(5, 22, 2, 25, 'N', 2).circ(1.5, 25.5, 1.2, 'Y').outline();
      return w.draw(hilt);
    };
    const sh = part().poly([[5, 4], [22, 4], [22, 13], [20, 18], [17, 21.5], [13.5, 24], [10, 21.5], [7, 18], [5, 13]], 'Y');
    sh.outline().shade('Y', 'O');
    const inner = [[7, 6], [20, 6], [20, 13], [18.5, 17], [16, 20], [13.5, 21.5], [11, 20], [8.5, 17], [7, 13]];
    inpoly(sh, inner, 'R');
    sh.where((x, y) => sh.get(x, y) === 'R' && (x > 13) !== (y > 12), 'B');
    sh.rows(10, 10, ['Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY', '.YYYYYY.']);
    sh.px('W', [8, 7], [9, 7], [8, 8], [5, 4], [6, 4], [5, 5]);
    return s.draw(sword()).draw(sword().flipX()).draw(sh);
  }],

  ['perfume bottle', () => {
    const s = scene(S, S, 'A').dots('W', 7, 7, { x0: 3, y0: 2 }).band(24, 27, 'W');
    const pump = part().curve([13, 9], [19, 5], [22, 10], 'P').ell(22, 12.5, 3, 3.2, 'P').outline();
    pump.shade('P', 'V').px('W', [21, 11]);
    const tassel = part().px('K', [23, 17], [23, 18]).rows(22, 19, ['YYY', 'YYY', 'Y.Y']).outline();
    const b = part().ell(11.5, 17, 8, 7, 'M').rect(7, 23, 16, 24, 'M').outline();
    b.shade('M', 'R').glint(6, 13, 'W', 3).px('W', [5, 15], [5, 16]);
    b.rows(9, 15, ['WW.WW', 'WWWWW', '.WWW.', '..W..']);
    const neck = part().rect(9, 8, 14, 10, 'Y').outline().px('W', [9, 8]);
    const top = part().poly([[10, 1], [13, 1], [15, 4], [13, 6], [10, 6], [8, 4]], 'P').outline();
    top.shade('P', 'V').px('W', [10, 2], [11, 2], [10, 3]);
    return s.draw(pump).draw(tassel).draw(b).draw(neck).draw(top);
  }],

  ['sceptre', () => {
    const s = scene(S, S, 'R').stripes('U', 6, 1, { lean: -1 }).twinkle(5, 6, 'W').twinkle(22, 21, 'W').px('W', [11, 3], [25, 14], [15, 24]);
    const rod = part().line(4, 23, 15, 12, 'Y', 3).circ(3, 24, 2, 'Y').circ(8.5, 18.5, 2.6, 'Y').circ(14, 13, 3, 'Y').outline();
    rod.shade('Y', 'O').px('W', [2, 23], [7, 17], [12, 11], [13, 11]);
    const tip = part().circ(23.5, 3.5, 2, 'Y').circ(25.5, 1.5, 1, 'Y').outline();
    tip.shade('Y', 'O');
    const orb = part().circ(18.5, 8.5, 5.6, 'C').outline();
    orb.shade('C', 'B').glint(15, 6, 'W', 3).px('W', [16, 5]);
    return s.draw(rod).draw(tip).draw(orb);
  }],

  ['fan', () => {
    const s = scene(S, S, 'Y');
    for (const [x, y] of [[2, 2], [24, 1], [1, 22], [25, 23], [13, 1]]) s.rect(x, y, x + 1, y + 1, 'W');
    const px = 13.5, py = 26, rad = Math.PI / 180;
    const pol = (x, y) => [Math.hypot(x - px, y - py), Math.atan2(x - px, py - y) / rad];   // distance, and angle from straight up
    const sticks = part().where((x, y) => { const [r, a] = pol(x, y); return Math.abs(a) <= 37 && r <= 10; }, 'A').outline();
    for (const a of [-19, 0, 19]) sticks.line(px + Math.sin(a * rad) * 3, py - Math.cos(a * rad) * 3, px + Math.sin(a * rad) * 9, py - Math.cos(a * rad) * 9, 'N');
    const f = part().where((x, y) => { const [r, a] = pol(x, y); return Math.abs(a) <= 38 && r >= 8.5 && r <= 20.6 + 0.8 * Math.abs(Math.sin(((a + 38) * Math.PI) / 9.5)); }, 'M');
    f.where((x, y) => f.get(x, y) === 'M' && Math.floor((pol(x, y)[1] + 38) / 9.5) % 2 === 1, 'R');
    f.where((x, y) => f.get(x, y) !== null && pol(x, y)[0] >= 19, 'W');
    f.outline();
    const pin = part().circ(13.5, 25.5, 1, 'N').outline();
    return s.draw(sticks).draw(f).draw(pin);
  }],

  ['handbag', () => {
    const s = scene(S, S, 'G').dots('W', 7, 7, { x0: 3, y0: 2 });
    const handle = part().arc(13.5, 11, 6, 8, 180, 360, 'U', 2.4).outline();
    handle.px('R', [8, 6], [9, 4], [11, 3]);
    const body = part().poly([[6, 12], [21, 12], [24, 22], [23, 25], [4, 25], [3, 22]], 'M').outline();
    body.shade('M', 'R').px('W', [6, 22], [10, 22], [14, 22], [18, 22], [22, 22], [8, 24], [12, 24], [16, 24], [20, 24]);
    const flap = part().poly([[5, 11], [22, 11], [23, 14], [13.5, 19], [4, 14]], 'M').outline();
    flap.shade('M', 'R').px('W', [6, 12], [7, 12], [6, 13]);
    const clasp = part().rect(12, 17, 15, 20, 'Y').outline().px('O', [15, 18], [15, 19], [15, 20], [12, 20], [13, 20], [14, 20]).px('W', [12, 17]);
    const rings = part().rect(6, 10, 8, 11, 'Y').rect(19, 10, 21, 11, 'Y').outline();
    return s.draw(handle).draw(body).draw(flap).draw(clasp).draw(rings);
  }],

  ['glass slipper', () => {
    const s = scene(S, S, 'B');
    s.twinkle(4, 4, 'W').twinkle(11, 2, 'W').px('W', [8, 9], [15, 5], [1, 12], [26, 2], [26, 14]);
    const cushion = part().rrect(2, 20, 25, 25, 3, 'M').outline();
    cushion.shade('M', 'R').px('W', [4, 21], [5, 21]);
    const tassels = part().rect(1, 23, 2, 26, 'Y').rect(25, 23, 26, 26, 'Y').outline();
    const shoe = part().poly([[2, 18], [3, 15], [6, 13], [10, 12], [12, 13], [12, 17], [10, 19], [3, 19]], 'C');
    shoe.poly([[10, 19], [12, 16], [16, 13], [20, 9], [22, 9], [18, 14], [14, 18], [12, 19]], 'C');
    shoe.poly([[19, 9], [20, 5], [23, 4], [24, 8], [23, 10]], 'C').poly([[21, 10], [24, 9], [23.5, 19], [22, 19]], 'C');
    shoe.outline().shade('C', 'B');
    shoe.px('W', [4, 15], [5, 14], [6, 14], [7, 13], [4, 16], [21, 6], [21, 7], [22, 12], [22, 13], [22, 14], [13, 16], [15, 14]);
    return s.draw(cushion).draw(tassels).draw(shoe);
  }],

  ['magic mirror', () => {
    const s = scene(S, S, 'P');
    s.twinkle(3, 5, 'W').twinkle(24, 7, 'W').twinkle(3, 22, 'W').px('W', [24, 21], [1, 13], [26, 15], [6, 1], [21, 1]);
    const f = part().ell(13.5, 14.5, 8.6, 10.2, 'Y').circ(13.5, 3, 2.4, 'Y').circ(9, 4.5, 1.6, 'Y').circ(18, 4.5, 1.6, 'Y').circ(13.5, 25.5, 1.8, 'Y');
    f.outline();
    f.shade('Y', 'O').px('M', [13, 2], [14, 2], [13, 3], [14, 3]).px('W', [6, 9], [7, 8], [7, 7]);
    const glass = part().ell(13.5, 14.5, 6, 7.6, 'C').outline();
    glass.shade('C', 'B').px('W', [9, 11], [10, 10], [11, 9], [9, 12], [10, 11], [11, 10], [12, 9], [16, 19], [17, 18]);
    glass.face(13.5, 15, { gap: 4, eyes: 'tall', mouth: 'smile', blush: 'M' });
    return s.draw(f).draw(glass);
  }],

  ["knight's helmet", () => {
    const s = scene(S, S, 'O').dots('Y', 7, 7, { x0: 3, y0: 2 });
    const plume = part().ell(17, 4.5, 5, 3, 'R').ell(21.5, 8, 3.6, 4.5, 'R').ell(23, 13, 2.4, 3, 'R').outline();
    plume.shade('R', 'U').px('M', [14, 3], [15, 2], [16, 2], [19, 6], [20, 5]);
    const h = part().ell(12.5, 14, 8.5, 9.5, 'S').rect(0, 15, 27, 27, '.').poly([[4, 14], [21, 14], [21, 20], [18, 24], [7, 24], [4, 20]], 'S').outline();
    h.shade('S', 'V').rect(12, 5, 13, 23, 'Y').rect(5, 10, 20, 11, 'Y').px('O', [13, 6], [13, 7], [13, 8], [13, 9], [13, 14], [13, 15], [13, 16], [13, 17], [13, 18], [13, 19], [13, 20], [13, 21], [13, 22], [13, 23]);
    h.rect(6, 12, 19, 13, 'K').rect(12, 12, 13, 13, 'Y').px('O', [13, 12], [13, 13], [20, 11], [19, 11], [18, 11], [17, 11], [16, 11], [15, 11], [14, 11]);
    h.px('K', [8, 17], [8, 18], [8, 19], [10, 17], [10, 18], [10, 19], [15, 17], [15, 18], [15, 19], [17, 17], [17, 18], [17, 19]);
    h.px('W', [6, 8], [7, 7], [7, 6], [8, 5], [6, 15], [6, 16]);
    return s.draw(plume).draw(h);
  }],

  ['candelabra', () => {
    const s = scene(S, S, 'V');
    for (const [x, y] of [[5.5, 5.5], [13.5, 2.5], [21.5, 5.5]]) s.circ(x, y, 4.2, 'B');
    s.px('W', [1, 14], [26, 13], [9, 22], [19, 21], [2, 24], [25, 25]);
    const c = part().rect(13, 15, 14, 24, 'Y').ell(13.5, 20, 2.5, 1.5, 'Y').ell(13.5, 25.2, 6.5, 1.5, 'Y').rect(11, 23, 16, 24, 'Y');
    c.curve([13, 19], [5, 21], [5, 16], 'Y', 2).rect(3, 15, 8, 15, 'Y').mirror(13.5).rect(11, 13, 16, 14, 'Y');
    c.outline().shade('Y', 'O').px('W', [3, 15], [11, 13], [19, 15], [8, 25], [9, 25]);
    const candles = part().rect(4, 9, 6, 14, 'W').rect(21, 9, 23, 14, 'W').rect(12, 6, 15, 12, 'W').outline();
    candles.px('S', [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [23, 10], [23, 11], [23, 12], [23, 13], [23, 14], [15, 7], [15, 8], [15, 9], [15, 10], [15, 11], [15, 12]);
    const flames = part();
    for (const [x, y] of [[4, 3], [21, 3]]) flames.rows(x, y, ['.O.', 'OYO', 'OYO', 'OWO', '.O.']);
    flames.rows(12, 0, ['.OO.', 'OYYO', 'OYYO', 'OWWO', '.OO.']);
    return s.draw(c).draw(candles).draw(flames);
  }],

  ['ball gown', () => {
    const s = scene(S, S, 'C').band(26, 27, 'W');
    s.twinkle(3, 4, 'W').twinkle(24, 7, 'W').px('W', [22, 2], [2, 13], [25, 14], [5, 10]);
    const stand = part().rect(12, 1, 15, 5, 'N').outline().px('A', [12, 1], [13, 1], [12, 2]);
    const skirt = part().poly([[10, 12], [17, 12], [21, 15], [24, 19], [25.5, 23], [25.5, 25], [1.5, 25], [1.5, 23], [3, 19], [6, 15]], 'M').outline();
    skirt.shade('M', 'R').line(10, 14, 7, 22, 'R').line(17, 14, 20, 22, 'R').line(13, 15, 13, 21, 'R');
    skirt.rect(2, 24, 25, 25, 'W');
    for (let x = 3; x <= 24; x += 3) skirt.px('W', [x, 23], [x + 1, 23]);
    const top = part().circ(8, 7.5, 2.7, 'M').circ(19, 7.5, 2.7, 'M').poly([[10, 5], [17, 5], [17, 8], [16, 12], [11, 12], [10, 8]], 'M').px('.', [13, 5], [14, 5]).outline();
    top.shade('M', 'R').px('W', [7, 6], [7, 7], [11, 6]);
    const bow = part().rows(10, 11, ['YY....YY', 'YYYYYYYY', 'YY....YY', '..Y..Y..', '.Y....Y.']).outline();
    return s.draw(stand).draw(skirt).draw(top).draw(bow);
  }],

  ['tower', () => {
    const s = scene(S, S, 'V');
    s.circ(4.5, 5.5, 3.2, 'W').px('S', [4, 5], [5, 7], [3, 6]).twinkle(23, 4, 'Y').px('Y', [1, 13], [25, 12], [22, 18], [3, 17], [9, 1], [19, 8]);
    s.ell(13.5, 28, 17, 5, 'D');
    const body = part().rect(8, 12, 19, 26, 'S').outline();
    body.rect(8, 12, 9, 26, 'W').edge('S', 'V', 'r', { depth: 2, against: 'K' });
    body.rect(12, 21, 15, 26, 'N').px('N', [13, 20], [14, 20]).px('K', [11, 21], [16, 21], [11, 22], [16, 22], [11, 23], [16, 23], [11, 24], [16, 24], [11, 25], [16, 25], [11, 26], [16, 26], [12, 20], [15, 20], [13, 19], [14, 19]).px('Y', [14, 23]);
    body.px('V', [11, 13], [12, 13], [15, 17], [16, 17], [10, 18], [11, 18]);
    const top = part().rect(6, 10, 21, 12, 'S').rect(6, 8, 8, 9, 'S').rect(11, 8, 13, 9, 'S').rect(16, 8, 18, 9, 'S').rect(20, 8, 21, 9, 'S').outline();
    top.px('W', [6, 8], [6, 9], [6, 10], [6, 11], [6, 12], [11, 8], [16, 8]).px('V', [21, 9], [21, 10], [21, 11], [21, 12], [20, 12], [19, 12], [18, 12]);
    const win = part().rect(12, 14, 15, 17, 'Y').px('Y', [13, 13], [14, 13]).outline();
    const roof = part().poly([[13.5, 2], [8, 9], [19, 9]], 'M').outline();
    roof.shade('M', 'R');
    const flag = part().rect(13, 0, 13, 1, 'K').poly([[14, 0], [19, 1], [14, 2]], 'Y').outline();
    return s.draw(body).draw(roof).draw(top).draw(win).draw(flag);
  }],

  ['treasure chest', () => {
    const s = scene(S, S, 'D').dots('G', 7, 7, { x0: 3, y0: 2 }).band(24, 27, 'S');
    const lid = part().ell(13.5, 10, 10.5, 7, 'N').rect(0, 11, 27, 27, '.').rect(3, 10, 24, 13, 'N').outline();
    lid.arc(13.5, 10, 10, 6.5, 180, 360, 'Y', 1).rect(3, 9, 4, 13, 'Y').rect(23, 9, 24, 13, 'Y').rect(13, 4, 14, 13, 'Y');
    const gold = part().ell(13.5, 14, 9.5, 4.5, 'Y').outline();
    gold.px('O', [7, 13], [8, 12], [9, 13], [12, 11], [13, 10], [14, 11], [17, 13], [18, 12], [19, 13], [10, 15], [11, 14], [15, 15], [16, 14], [20, 15], [6, 15]);
    gold.rows(9, 10, ['.R.', 'RRR', '.R.']).rows(16, 10, ['CC', 'CC']).px('W', [16, 10], [10, 10], [5, 14], [21, 13], [13, 13]);
    const box = part().rect(3, 15, 24, 25, 'N').outline();
    box.rect(3, 15, 24, 16, 'Y').rect(3, 17, 4, 25, 'Y').rect(23, 17, 24, 25, 'Y').rect(12, 17, 15, 21, 'Y').px('K', [13, 18], [14, 18], [13, 19], [14, 19], [13, 20]);
    box.shade('Y', 'O').px('O', [5, 21], [6, 21], [7, 21], [8, 21], [9, 21], [10, 21], [11, 21], [16, 21], [17, 21], [18, 21], [19, 21], [20, 21], [21, 21], [22, 21]);
    const coins = part().circ(4.5, 25.5, 1.4, 'Y').circ(23, 26, 1.4, 'Y').outline();
    return s.draw(lid).draw(gold).draw(box).draw(coins);
  }],

  ['jewellery box', () => {
    const s = scene(S, S, 'A').band(24, 27, 'N');
    const lid = part().rrect(5, 2, 22, 13, 1, 'M').outline();
    lid.shade('M', 'R').rect(7, 4, 20, 11, 'C').rect(7, 4, 20, 4, 'B').rect(7, 4, 7, 11, 'B').px('W', [9, 8], [10, 7], [11, 6], [10, 9], [11, 8], [12, 7], [17, 9], [18, 8]);
    const stuff = part().circ(8.5, 13.5, 1.5, 'W').circ(11.5, 13, 1.5, 'W').circ(14.5, 13.5, 1.5, 'W').circ(18.5, 12.5, 2, 'Y').outline();
    stuff.px('R', [18, 12], [19, 12], [18, 13], [19, 13]);
    const box = part().rrect(4, 15, 23, 24, 1, 'M').outline();
    box.shade('M', 'R').rect(4, 15, 23, 15, 'Y').rect(8, 18, 19, 22, 'R').rect(9, 19, 18, 21, 'M').rect(13, 19, 14, 20, 'Y');
    box.px('W', [5, 17], [5, 18], [6, 17]);
    const feet = part().rect(5, 25, 6, 25, 'Y').rect(21, 25, 22, 25, 'Y').outline();
    const pearls = part();
    for (const [x, y] of [[20, 15], [21, 17], [22, 19], [22, 21], [21, 23]]) pearls.px('W', [x, y]);
    return s.draw(lid).draw(feet).draw(box).draw(stuff).draw(pearls);
  }],

  ['throne', () => {
    const s = scene(S, S, 'P').band(23, 27, 'V');
    s.rect(9, 23, 18, 27, 'R');
    const back = part().rrect(7, 4, 20, 18, 3, 'Y').rect(5, 6, 7, 20, 'Y').circ(6, 4.5, 1.5, 'Y').mirror(13.5).circ(13.5, 2.5, 2, 'Y').outline();
    back.shade('Y', 'O').rrect(9, 6, 18, 16, 2, 'M').px('R', [11, 8], [16, 8], [13, 10], [14, 10], [11, 12], [16, 12], [13, 14], [14, 14]).px('R', [13, 2], [14, 2], [13, 3], [14, 3]);
    back.edge('M', 'R', 'br');
    const seat = part().rect(4, 20, 23, 22, 'Y').rect(4, 23, 6, 25, 'Y').rect(21, 23, 23, 25, 'Y').outline();
    seat.shade('Y', 'O');
    const cushion = part().rrect(7, 17, 20, 19, 1, 'M').outline();
    cushion.shade('M', 'R').px('W', [8, 17], [9, 17]);
    const arms = part().rect(2, 14, 5, 20, 'Y').circ(3.5, 13.5, 2, 'Y').mirror(13.5).outline();
    arms.shade('Y', 'O').px('W', [3, 12], [23, 12]);
    return s.draw(back).draw(seat).draw(cushion).draw(arms);
  }],

  ['chandelier', () => {
    const s = scene(S, S, 'U');
    for (const x of [3.5, 10, 17, 23.5]) s.circ(x, 7.5, 3, 'R');
    const chains = part().line(13, 1, 3, 13, 'Y').line(14, 1, 24, 13, 'Y').rect(13, 0, 14, 13, 'Y');
    const hoop = part().rrect(1, 14, 26, 17, 1, 'Y').rect(12, 18, 15, 19, 'Y').outline();
    hoop.shade('Y', 'O').px('C', [5, 15], [5, 16], [13, 15], [14, 15], [13, 16], [14, 16], [22, 15], [22, 16]).px('W', [2, 14], [3, 14], [9, 15], [18, 15]);
    const candles = part().rect(3, 10, 4, 13, 'W').rect(9, 10, 10, 13, 'W').rect(17, 10, 18, 13, 'W').rect(23, 10, 24, 13, 'W').outline();
    const flames = part();
    for (const x of [3, 9, 17, 23]) flames.rows(x, 6, ['Y.', 'YY', 'OY']);
    const drops = part();
    for (const [x, y] of [[3, 19], [8, 20], [18, 20], [23, 19]]) drops.rows(x, y, ['.C.', 'CWC', 'CCC', '.C.']);
    drops.rows(12, 20, ['.CC.', 'CWCC', 'CWCC', 'CCCC', '.CC.', '.CC.']);
    return s.draw(chains).draw(hoop).draw(candles).draw(flames).draw(drops);
  }],

  ['royal pony', () => {
    const s = scene(S, S, 'C').band(22, 27, 'G').cloud(22, 6, 9, 'W');
    s.px('D', [2, 23], [3, 23], [14, 26], [15, 26], [25, 24]).px('Y', [5, 25], [24, 26]).px('M', [16, 24], [2, 26]);
    const tail = part().ell(24, 15, 2.2, 4.5, 'M').circ(24.5, 19.5, 1.8, 'M').outline();
    tail.shade('M', 'R');
    const far = part().rect(12, 18, 13, 23, 'S').rect(17, 18, 18, 23, 'S').outline();
    const p = part().ell(15, 15, 7.5, 4.8, 'W').rect(9, 17, 11, 24, 'W').rect(19, 17, 21, 24, 'W');
    p.poly([[8, 14], [6, 8], [10, 6], [13, 11]], 'W').ell(6.5, 7, 4.2, 3.8, 'W').ell(3.2, 9, 2.6, 2.4, 'W').poly([[8, 4], [9, 1], [10.5, 4]], 'W');
    p.outline().shade('W', 'S');
    p.where((x, y) => 'WS'.includes(p.get(x, y) || '.') && x >= 13 && x <= 19 && y >= 9 && y <= 16, 'P').where((x, y) => p.get(x, y) === 'P' && (y === 16 || x === 13 || x === 19), 'Y');
    p.rect(9, 23, 11, 24, 'Y').rect(19, 23, 21, 24, 'Y').px('K', [6, 6], [6, 7], [1, 9]).px('M', [4, 10], [5, 10], [9, 3]);
    const mane = part().circ(7, 3, 1.6, 'M').circ(10.5, 5.5, 2, 'M').circ(11.5, 8, 2.2, 'M').circ(12.3, 10.5, 1.8, 'M').outline();
    mane.shade('M', 'R');
    return s.draw(tail).draw(far).draw(p).draw(mane);
  }],
];
