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

  ['tiara', () => {
    const s = scene(S, S, 'V');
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
    const rod = part().line(4, 23, 15, 12, 'Y', 3).circ(3, 24, 2, 'Y').circ(8.5, 18.5, 2.6, 'Y').circ(14, 13, 3, 'Y').rect(10, 6, 11, 11, 'Y').rect(16, 15, 21, 16, 'Y').outline();
    rod.shade('Y', 'O').px('W', [2, 23], [7, 17], [12, 11], [13, 11]);
    const tip = part().circ(23.5, 3.5, 2, 'Y').circ(25.5, 1.5, 1, 'Y').outline();
    tip.shade('Y', 'O');
    const orb = part().circ(18.5, 8.5, 5.6, 'C').outline();
    orb.shade('C', 'B').glint(15, 6, 'W', 3).px('W', [16, 5]);
    return s.draw(rod).draw(tip).draw(orb);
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

  ['handbag', () => {
    const s = scene(S, S, 'G').dots('W', 7, 7, { x0: 3, y0: 2 });
    const handle = part().ell(13.5, 10, 6.6, 7.6, 'U').ell(13.5, 10.6, 4.2, 5.6, '.').rect(0, 12, 27, 27, '.').outline();
    handle.px('R', [8, 7], [8, 6], [9, 5], [10, 4], [11, 3]);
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
    const stand = part().rect(12, 1, 15, 5, 'N').outline();
    const skirt = part().poly([[10, 12], [17, 12], [21, 15], [24, 19], [25.5, 23], [25.5, 25], [1.5, 25], [1.5, 23], [3, 19], [6, 15]], 'M').outline();
    skirt.shade('M', 'R').line(10, 14, 7, 22, 'R').line(17, 14, 20, 22, 'R').line(13, 15, 13, 21, 'R');
    skirt.rect(2, 24, 25, 25, 'W');
    for (let x = 3; x <= 24; x += 3) skirt.px('W', [x, 23], [x + 1, 23]);
    const top = part().circ(8, 7.5, 2.7, 'M').circ(19, 7.5, 2.7, 'M').poly([[10, 5], [17, 5], [17, 8], [16, 12], [11, 12], [10, 8]], 'M').px('.', [13, 5], [14, 5]).outline();
    top.shade('M', 'R').px('W', [7, 6], [7, 7], [11, 6]);
    const bow = part().rows(10, 11, ['YY....YY', 'YYYYYYYY', 'YY....YY', '..Y..Y..', '.Y....Y.']).outline();
    return s.draw(stand).draw(skirt).draw(top).draw(bow);
  }],

  ['treasure chest', () => {
    const s = scene(S, S, 'D').band(24, 27, 'S');
    s.twinkle(3, 3, 'W').twinkle(24, 4, 'W');
    const lid = part().ell(13.5, 10, 10.5, 7, 'N').rect(0, 11, 27, 27, '.').rect(3, 10, 24, 13, 'N').outline();
    lid.arc(13.5, 10, 10, 6.5, 180, 360, 'Y', 1).rect(3, 9, 4, 13, 'Y').rect(23, 9, 24, 13, 'Y').rect(13, 4, 14, 8, 'Y');
    const gold = part().ell(13.5, 13, 9.5, 5, 'Y').outline();
    gold.px('O', [6, 13], [7, 12], [8, 13], [16, 12], [17, 11], [18, 12], [19, 14], [20, 13], [21, 14], [9, 15], [10, 14], [11, 15], [14, 15], [15, 14], [16, 15]);
    gold.rows(10, 9, ['.R.', 'RRR', 'RRR', '.R.']).rows(14, 9, ['.CC', 'CCC', 'CC.']).px('W', [10, 10], [14, 10], [5, 14], [12, 13], [13, 13], [18, 9]);
    const box = part().rect(3, 15, 24, 25, 'N').outline();
    box.rect(3, 15, 24, 16, 'Y').rect(3, 17, 4, 25, 'Y').rect(23, 17, 24, 25, 'Y').rect(12, 17, 15, 21, 'Y').px('K', [13, 18], [14, 18], [13, 19], [14, 19], [13, 20]);
    box.shade('Y', 'O').px('O', [5, 21], [6, 21], [7, 21], [8, 21], [9, 21], [10, 21], [11, 21], [16, 21], [17, 21], [18, 21], [19, 21], [20, 21], [21, 21], [22, 21]);
    const coins = part().circ(4.5, 25.5, 1.4, 'Y').circ(23, 26, 1.4, 'Y').outline();
    return s.draw(lid).draw(gold).draw(box).draw(coins);
  }],

  ['tower', () => {
    const s = scene(S, S, 'V');
    s.circ(4, 5, 3.2, 'W').px('S', [3, 4], [5, 6], [3, 6]).twinkle(24, 5, 'Y').px('Y', [1, 13], [25, 13], [23, 19], [3, 18], [9, 1], [21, 10]);
    s.ell(13.5, 28, 17, 4.5, 'D');
    const body = part().rect(8, 13, 19, 27, 'S').rect(7, 13, 20, 14, 'S').outline();
    body.rect(8, 15, 9, 27, 'W').px('W', [7, 13], [7, 14], [8, 13], [8, 14]).edge('S', 'V', 'r', { depth: 2, against: 'K' });
    body.px('V', [11, 20], [12, 20], [15, 21], [16, 21], [10, 24], [17, 25]).px('W', [15, 19], [16, 19], [11, 22]);
    const door = part().rect(12, 24, 15, 27, 'N').px('N', [13, 23], [14, 23]).outline().px('Y', [14, 25]);
    const win = part().rect(13, 16, 14, 18, 'Y').outline();
    const roof = part().poly([[13.5, 4], [5, 12], [22, 12]], 'M').outline();
    inpoly(roof, [[14, 4], [22.5, 12.5], [17, 12.5]], 'R');
    roof.swap('R', 'M', (x, y) => roof.get(x, y) === 'R' && y < 6).px('W', [12, 6], [11, 7], [10, 8]).rect(6, 12, 21, 12, 'R');
    const flag = part().rect(13, 0, 13, 2, 'K').poly([[14, 0], [19, 1], [14, 2]], 'Y').outline();
    return s.draw(body).draw(door).draw(win).draw(flag).draw(roof);
  }],

  ['jewellery box', () => {
    const s = scene(S, S, 'A').band(24, 27, 'N');
    const lid = part().rrect(5, 2, 22, 13, 1, 'M').outline();
    lid.shade('M', 'R').rect(7, 4, 20, 11, 'C').rect(7, 4, 20, 4, 'B').rect(7, 4, 7, 11, 'B').px('W', [9, 8], [10, 7], [11, 6], [9, 9], [10, 8], [11, 7], [12, 6], [17, 10], [18, 9]);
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
    s.rect(9, 23, 18, 27, 'R').px('W', [2, 3], [25, 2], [1, 9], [26, 8]);
    const back = part().rrect(7, 4, 20, 18, 3, 'Y').rect(5, 6, 7, 20, 'Y').circ(6, 4.5, 1.5, 'Y').mirror(13.5).circ(13.5, 2.5, 2, 'Y').outline();
    back.shade('Y', 'O').rrect(9, 6, 18, 16, 2, 'M').px('R', [11, 8], [16, 8], [11, 11], [16, 11], [11, 14], [16, 14]).px('R', [13, 2], [14, 2], [13, 3], [14, 3]);
    back.edge('M', 'R', 'br').px('W', [10, 7], [11, 6], [8, 5]);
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
    s.twinkle(8, 2, 'W').twinkle(19, 2, 'W').px('W', [1, 24], [26, 25], [9, 26], [18, 26], [1, 1], [26, 1]);
    const stem = part().rect(12, 0, 15, 1, 'Y').rect(13, 2, 14, 15, 'Y').ell(13.5, 7, 2.6, 2.2, 'Y').ell(13.5, 12, 1.8, 1.4, 'Y').outline();
    stem.shade('Y', 'O').px('W', [12, 6]);
    const hoop = part().curve([2, 14], [13.5, 20], [25, 14], 'Y', 3.2).outline();
    hoop.shade('Y', 'O').px('C', [7, 16], [8, 16], [13, 17], [14, 17], [19, 16], [20, 16]).px('W', [2, 13], [3, 14]);
    const candles = part().rect(2, 8, 3, 12, 'W').rect(7, 10, 8, 14, 'W').rect(19, 10, 20, 14, 'W').rect(24, 8, 25, 12, 'W').outline();
    const flames = part();
    for (const [x, y] of [[1, 3], [6, 5], [18, 5], [23, 3]]) flames.rows(x, y, ['.Y..', '.YY.', 'YYYY', '.OO.']);
    const drops = part();
    for (const [x, y] of [[3, 18], [8, 20], [18, 20], [23, 18]]) drops.rows(x, y, ['.C.', 'CWC', 'CCC', '.C.']);
    drops.rows(12, 20, ['.CC.', '.CC.', 'CWCC', 'CWCC', 'CCCC', '.CC.', '.CC.']);
    return s.draw(stem).draw(candles).draw(hoop).draw(flames).draw(drops);
  }],

  ['royal pony', () => {
    const s = scene(S, S, 'C').band(22, 27, 'G').cloud(22, 6, 9, 'W');
    s.px('Y', [5, 25], [24, 26], [15, 26]).px('M', [16, 24], [2, 26], [25, 23]);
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

  ['cute dragon', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 3, y0: 1 }).band(25, 27, 'S');
    const wings = part().poly([[9, 15], [3, 9], [1, 12], [1, 17], [5, 19]], 'O').mirror(13.5).outline();
    wings.px('K', [3, 11], [3, 12], [4, 13], [4, 14], [5, 15], [24, 11], [24, 12], [23, 13], [23, 14], [22, 15]).px('Y', [2, 13], [2, 14], [25, 13], [25, 14]);
    const tail = part().curve([19, 23], [26, 26], [25, 20], 'G', 2.4).poly([[23, 20], [25, 17], [27, 20]], 'O').outline();
    const body = part().ell(13.5, 20, 6, 5, 'G').ell(9.5, 25, 2.6, 1.4, 'G').ell(17.5, 25, 2.6, 1.4, 'G').outline();
    body.shade('G', 'D').ell(13.5, 21, 3.6, 3.6, 'Y').px('O', [11, 20], [12, 20], [13, 20], [14, 20], [15, 20], [16, 20], [11, 22], [12, 22], [13, 22], [14, 22], [15, 22], [16, 22]);
    body.px('W', [8, 25], [10, 25], [17, 25], [19, 25]);
    const arms = part().ell(8, 19.5, 1.5, 2, 'G').ell(19, 19.5, 1.5, 2, 'G').outline();
    const horns = part().poly([[7, 5], [8, 1], [10, 4]], 'W').mirror(13.5).poly([[12.5, 4], [13.5, 1.5], [14.5, 4]], 'O').outline();
    const head = part().ell(13.5, 10.5, 8, 6.5, 'G').outline();
    head.shade('G', 'D').rect(9, 8, 10, 10, 'K').rect(17, 8, 18, 10, 'K').px('W', [9, 8], [17, 8]);
    head.px('K', [12, 12], [15, 12], [10, 13], [11, 14], [12, 14], [13, 14], [14, 14], [15, 14], [16, 14], [17, 13]).px('W', [12, 15], [15, 15]).px('O', [7, 12], [8, 12], [19, 12], [20, 12]);
    return s.draw(wings).draw(tail).draw(body).draw(arms).draw(horns).draw(head);
  }],

  ['castle', () => {
    const s = scene(S, S, 'C').cloud(4, 7, 8, 'W').cloud(23, 13, 7, 'W');
    s.ell(13.5, 27, 16, 5, 'G');
    const spire = part().rect(11, 7, 16, 12, 'W').outline();
    spire.shade('W', 'S').rect(13, 9, 14, 11, 'K');
    const cone = (cx, top, w) => { const c = part().poly([[cx, top], [cx - w / 2, top + w * 0.9], [cx + w / 2, top + w * 0.9]], 'M').outline(); return c.shade('M', 'R'); };
    const side = (x) => {
      const t = part().rect(x, 10, x + 4, 23, 'W').outline();
      t.shade('W', 'S').rect(x + 2, 13, x + 2, 15, 'K');
      return t;
    };
    const keep = part().rect(8, 14, 19, 23, 'W').rect(8, 12, 9, 13, 'W').rect(11, 12, 12, 13, 'W').rect(15, 12, 16, 13, 'W').rect(18, 12, 19, 13, 'W').outline();
    keep.shade('W', 'S').rect(12, 19, 15, 23, 'N').px('N', [13, 18], [14, 18]).px('K', [13, 21], [10, 16], [10, 17], [17, 16], [17, 17]).px('Y', [14, 21]);
    const flags = part().px('K', [13, 0], [5, 3], [22, 3], [5, 2], [22, 2]).px('Y', [14, 0], [15, 0], [6, 2], [7, 2], [6, 3], [23, 2], [24, 2], [23, 3]);
    return s.draw(spire).draw(cone(13.5, 1, 8)).draw(side(3)).draw(side(20)).draw(cone(5, 4, 8)).draw(cone(22, 4, 8)).draw(keep).draw(flags);
  }],

  ['drawbridge', () => {
    const s = scene(S, S, 'O').band(20, 27, 'B');
    s.circ(13.5, 5, 3, 'Y').rect(0, 22, 3, 22, 'C').rect(24, 21, 27, 21, 'C').rect(1, 25, 3, 25, 'C').rect(23, 24, 26, 24, 'C').rect(0, 20, 27, 20, 'V');
    const wall = part().rect(5, 10, 22, 19, 'S');
    for (let x = 7; x <= 20; x += 4) wall.rect(x, 8, x + 1, 9, 'S');
    wall.outline().px('W', [8, 11], [9, 11], [19, 11], [20, 11]);
    const turret = (x) => {
      const t = part().rect(x, 6, x + 5, 19, 'S').rect(x - 1, 4, x + 6, 6, 'S').rect(x - 1, 2, x, 3, 'S').rect(x + 2, 2, x + 3, 3, 'S').rect(x + 5, 2, x + 6, 3, 'S').outline();
      t.edge('S', 'V', 'r', { against: 'K' }).rect(x, 7, x, 19, 'W').px('W', [x - 1, 2], [x - 1, 3], [x - 1, 4], [x - 1, 5]).rect(x + 2, 9, x + 3, 12, 'K').px('W', [x + 2, 16], [x + 3, 16]);
      return t;
    };
    const gate = part().ell(13.5, 14.5, 4.5, 3.5, 'V').rect(9, 14, 18, 19, 'V').outline();
    for (let x = 10; x <= 17; x += 2) gate.rect(x, 12, x, 14, 'S').px('S', [x, 15]);
    gate.rect(10, 13, 17, 13, 'S');
    const bridge = part().poly([[9, 19], [18, 19], [22, 27], [5, 27]], 'N').outline();
    for (let x = 8; x <= 19; x++) bridge.px('K', [x, 22]);
    for (let x = 6; x <= 21; x++) bridge.px('K', [x, 25]);
    const chains = part();
    for (let i = 0; i <= 12; i++) { const x = Math.round(9 - (i * 3) / 12), y = 12 + i; chains.px(i % 2 ? 'K' : 'Y', [x, y], [27 - x, y]); }
    return s.draw(wall).draw(gate).draw(turret(1)).draw(turret(21)).draw(bridge).draw(chains);
  }],

  ['royal coach', () => {
    const s = scene(S, S, 'B').band(25, 27, 'V');
    s.twinkle(3, 3, 'W').twinkle(24, 4, 'W').px('W', [8, 1], [19, 2], [1, 12], [26, 14]);
    const frame = part().rect(3, 17, 24, 18, 'Y').px('Y', [2, 16], [2, 15], [25, 16], [25, 15]).outline();
    frame.px('O', [3, 18], [4, 18], [23, 18], [24, 18]);
    const wheel = (cx, cy, r) => {
      const w = part().circ(cx, cy, r, 'Y').outline();
      w.shade('Y', 'O').circ(cx, cy, r - 1.5, 'B');
      for (let d = -r + 1.5; d <= r - 1.5; d += 0.5) w.px('Y', [Math.round(cx + d), Math.round(cy)], [Math.round(cx), Math.round(cy + d)]);
      return w.px('K', [Math.round(cx), Math.round(cy)]);
    };
    const body = part().ell(13.5, 11, 8.5, 6.5, 'W').outline();
    body.shade('W', 'S').rrect(10, 6, 17, 13, 1, 'K').rrect(11, 7, 16, 12, 1, 'M').px('R', [16, 8], [16, 9], [16, 10], [16, 11], [16, 12], [15, 12], [14, 12]).px('W', [11, 8], [12, 7]);
    body.rect(5, 14, 22, 14, 'Y').px('Y', [8, 6], [8, 7], [7, 8], [7, 9], [7, 10], [19, 6], [19, 7], [20, 8], [20, 9], [20, 10], [13, 15], [14, 15]).px('O', [22, 14], [21, 14], [20, 14], [19, 14]);
    const crown = part().rows(11, 1, ['Y.YY.Y', 'YYYYYY', 'YRYYRY']).outline();
    return s.draw(frame).draw(wheel(7, 21, 4.6)).draw(wheel(20, 22, 3.6)).draw(body).draw(crown);
  }],

  ['four-poster bed', () => {
    const s = scene(S, S, 'G').band(25, 27, 'A');
    const posts = part().rect(2, 3, 3, 25, 'N').rect(24, 3, 25, 25, 'N').circ(2.5, 1.5, 1.3, 'Y').circ(24.5, 1.5, 1.3, 'Y').outline();
    const board = part().ell(13.5, 12.5, 6, 3.6, 'N').rect(8, 12, 19, 17, 'N').outline();
    board.rows(12, 10, ['Y..Y', 'YYYY', '.YY.']);
    const pillows = part().rrect(8, 14, 19, 17, 1, 'W').outline();
    const pillow2 = part().rows(12, 14, ['M..M', 'MMMM', 'MMMM', '.MM.']);
    const bed = part().rect(6, 18, 21, 22, 'P').rect(6, 23, 21, 24, 'N').outline();
    bed.rect(6, 18, 21, 19, 'W').px('W', [8, 21], [12, 22], [16, 21], [20, 22]).px('M', [10, 22], [14, 21], [18, 22]);
    const drape = part().poly([[4, 7], [9, 7], [7, 10], [5, 13], [4, 13]], 'M').poly([[4, 15], [6, 15], [7, 22], [4, 22]], 'M').mirror(13.5).outline();
    drape.shade('M', 'R').rect(4, 14, 5, 14, 'Y').rect(22, 14, 23, 14, 'Y');
    const canopy = part().rect(1, 3, 26, 5, 'M');
    for (let x = 1; x <= 26; x += 5) canopy.rect(x, 6, x + 3, 6, 'M').rect(x + 1, 7, x + 2, 7, 'M');
    canopy.outline().shade('M', 'R').rect(1, 3, 26, 3, 'W');
    return s.draw(board).draw(pillows).draw(pillow2).draw(bed).draw(drape).draw(posts).draw(canopy);
  }],

  ['portrait', () => {
    const s = scene(S, S, 'Y').rect(3, 3, 24, 24, 'K').rect(4, 4, 23, 23, 'B');
    s.rect(0, 0, 27, 0, 'O').rect(0, 27, 27, 27, 'O').rect(0, 0, 0, 27, 'O').rect(27, 0, 27, 27, 'O').rect(2, 25, 25, 25, 'O').rect(25, 2, 25, 25, 'O');
    s.px('W', [1, 1], [2, 1], [1, 2], [26, 1], [1, 26], [26, 26], [13, 1], [14, 1], [1, 13], [1, 14]);
    s.ell(13.5, 13.5, 10.4, 10.4, 'C').rect(3, 3, 24, 3, 'K').rect(3, 3, 3, 24, 'K').rect(24, 3, 24, 24, 'K').rect(3, 24, 24, 24, 'K');
    const cut = (l) => l.where((x, y) => l.get(x, y) !== null && (x < 4 || x > 23 || y < 4 || y > 23), '.');
    const dress = part().ell(13.5, 24, 8.5, 5, 'M').outline();
    dress.shade('M', 'R');
    const head = part().ell(13.5, 14, 8.5, 5.5, 'M').circ(9, 9.5, 3, 'M').circ(18, 9.5, 3, 'M').outline();
    head.shade('M', 'R');
    head.rect(7, 9, 11, 9, 'R').rect(7, 10, 11, 10, 'K').px('W', [7, 11], [10, 11]).px('K', [8, 11], [9, 11], [6, 9]);
    head.rect(16, 9, 20, 9, 'R').rect(16, 10, 20, 10, 'K').px('W', [17, 11], [20, 11]).px('K', [18, 11], [19, 11], [21, 9]);
    head.px('K', [12, 13], [15, 13], [10, 15], [11, 16], [12, 16], [13, 16], [14, 16], [15, 16], [16, 16], [17, 15]).rect(6, 14, 7, 15, 'R').rect(20, 14, 21, 15, 'R');
    const ruffle = part().rows(7, 20, ['.WW.WW..WW.WW.', 'WWWWWWWWWWWWWW', '.WW.WW..WW.WW.']).outline();
    ruffle.rows(12, 20, ['R..R', 'RRRR', 'R..R']);
    const tiara = part().rows(11, 4, ['Y.YY.Y', 'YYRRYY', 'YYYYYY']).outline();
    return s.draw(cut(dress)).draw(cut(head)).draw(cut(ruffle)).draw(cut(tiara));
  }],
];
