// ILC: winter wonderland. 34 x 34.
import { scene, layer } from './draw.mjs';

const S = 34;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Copies the top half onto the bottom, about a horizontal line (16.5 mirrors rows 0..16 onto 33..17).
const mirrorY = (l, axis) => {
  for (let y = 0; y < axis; y++) { const m = Math.round(2 * axis - y); if (m !== y && m < l.h) l.g[m] = l.g[y].slice(); }
  return l;
};

// A fluffy ball: a circle with little bumps all round its edge.
const fluff = (l, cx, cy, r, c, n = 8, bump = 1.3) => {
  l.circ(cx, cy, r, c);
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) * 2 * Math.PI) / n; l.circ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, bump, c); }
  return l;
};

// Rolling snow: fills everything below a gentle wave whose mean height is row y.
const drift = (l, y, c, amp = 1.2, freq = 0.4, phase = 0) => l.where((x, yy) => yy >= y + Math.round(amp * Math.sin(x * freq + phase)), c);

// Round shading: every `base` cell outside an ellipse (give one a little smaller than the
// shape and pulled up and left) turns into `to`, which leaves a crescent on the lower right.
const moon = (l, base, to, cx, cy, rx, ry) => l.where((x, y) => l.get(x, y) === base && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1, to);

export const pictures = [
  ['mittens', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 2 });
    const mitten = (flip) => {
      const thumb = capsule(part(), 6, 20, 3.4, 15.5, 2.1, 'R');
      const hand = capsule(part(), 10.2, 8.5, 11.2, 21.5, 5, 'R');
      hand.rows(7, 10, ['...W...', '.W.W.W.', '..WWW..', 'WWWWWWW', '..WWW..', '.W.W.W.', '...W...']);
      const cuff = part().poly([[5.5, 25], [16.5, 24], [17, 29], [6, 30]], 'W');
      cuff.where((x, y) => cuff.get(x, y) === 'W' && x % 3 === 1, 'S');
      if (flip) { thumb.flipX(); hand.flipX(); cuff.flipX(); }
      thumb.outline().shade('R', 'U');
      hand.outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
      hand.swap('R', 'G', (x, y) => y >= 20 && y <= 21).swap('U', 'D', (x, y) => y >= 20 && y <= 21);
      hand.px('M', flip ? [20, 6] : [8, 6], flip ? [20, 7] : [8, 7], flip ? [21, 5] : [9, 5]);
      cuff.outline().edge('W', 'S', 'b', { against: 'K' });
      return part().draw(thumb).draw(hand).draw(cuff);
    };
    return s.draw(mitten(false)).draw(mitten(true));
  }],

  ['bobble hat', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 });
    const hat = part().ell(16.5, 22, 11.5, 13, 'P').rect(0, 25, 33, 33, '.');
    hat.swap('P', 'M', (x, y) => y === 13 || y === 14 || y === 21 || y === 22);
    hat.where((x, y) => hat.get(x, y) === 'P' && y >= 16 && y <= 19 && (y - 16 === [2, 1, 0, 1][x % 4] || y - 17 === [2, 1, 0, 1][x % 4]), 'W');
    hat.outline();
    for (const [c, lo] of [['P', 'V'], ['M', 'R'], ['W', 'S']]) moon(hat, c, lo, 14.5, 21, 11, 13);
    hat.px('M', [9, 12], [10, 11], [11, 10]);
    const brim = part().rrect(3, 24, 30, 31, 2, 'M');
    brim.where((x, y) => brim.get(x, y) === 'M' && x % 3 === 1, 'R').outline();
    brim.edge('M', 'R', 'b', { against: 'K' });
    const pom = fluff(part(), 16.5, 6, 4, 'W', 9, 1.2).outline();
    moon(pom, 'W', 'S', 15.5, 5, 4.2, 4.2);
    return s.draw(hat).draw(brim).draw(pom);
  }],

  ['ear muffs', () => {
    const s = scene(S, S, 'D').dots('G', 8, 7, { x0: 3, y0: 2, y1: 27 });
    drift(s, 30, 'W', 0.8, 0.35, 0);
    s.twinkle(16, 18, 'W').twinkle(29, 5, 'W').twinkle(4, 7, 'W');
    const band = part().arc(16.5, 22, 10, 15.5, 180, 360, 'S', 2.8).outline();
    band.arc(16.5, 22, 10.8, 16.3, 205, 262, 'W').rect(5, 12, 8, 17, 'K').rect(25, 12, 28, 17, 'K').rect(6, 13, 7, 16, 'Y').rect(26, 13, 27, 16, 'Y');
    const pad = (cx) => {
      const p = fluff(part(), cx, 22.5, 5.6, 'M', 10, 1.4).outline();
      moon(p, 'M', 'R', cx - 1, 21.5, 5.9, 5.9).px('W', [cx - 3, 19], [cx - 2, 19], [cx - 3, 20], [cx - 4, 21]);
      return p;
    };
    return s.draw(band).draw(pad(7)).draw(pad(26));
  }],

  ['snowflake', () => {
    const s = scene(S, S, 'V').band(25, 27, 'P');
    drift(s, 28, 'B', 1.2, 0.3, 0);
    s.circ(4.5, 4.5, 3, 'Y').circ(6, 3.4, 2.5, 'V').px('Y', [28, 3], [30, 8], [1, 13], [32, 14], [9, 1], [24, 1]);
    const pines = part().rows(1, 23, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']).rows(26, 24, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']);
    pines.px('C', [4, 23], [3, 24], [2, 25], [29, 24], [28, 25], [27, 26]);
    const f = part().rect(16, 2, 17, 16, 'W');
    for (let k = 0; k <= 13; k++) f.rect(17 + k, 15 - (k >> 1), 17 + k, 16 - (k >> 1), 'W');
    f.line(18, 6, 22, 4, 'W').rect(26, 7, 26, 10, 'W').px('W', [27, 13], [28, 13], [29, 14], [30, 14]);
    f.flipX().mirror(16.5);
    mirrorY(f, 16.5);
    f.circ(16.5, 16.5, 3, 'W').outline();
    f.shade('W', 'C').px('C', [16, 16], [17, 17]).px('B', [17, 16], [16, 17]);
    return s.draw(pines).draw(f);
  }],

  ['snow boots', () => {
    const s = scene(S, S, 'O').dots('Y', 8, 7, { x0: 3, y0: 3, y1: 22 });
    drift(s, 27, 'W', 1, 0.3, 0);
    s.rect(0, 31, 4, 31, 'S').rect(27, 32, 33, 32, 'S');
    const boot = (dx, dy) => {
      const b = part().rect(12, 8, 21, 21, 'B').rrect(12, 17, 30, 26, 4, 'B').rect(12, 22, 16, 26, 'B').rrect(11, 27, 31, 29, 1, 'V').outline();
      b.edge('B', 'V', 'r', { against: 'K', depth: 2 }).rect(12, 26, 30, 26, 'V').px('K', [14, 29], [18, 29], [22, 29], [26, 29], [30, 29]);
      b.where((x, y) => 'BV'.includes(b.get(x, y) || '.') && x >= 26 && y <= 25, 'C').rect(25, 19, 25, 25, 'K').px('W', [27, 19], [28, 19], [27, 20]);
      for (let y = 11; y <= 17; y += 3) b.rect(18, y, 21, y, 'Y').px('K', [17, y]);
      b.rect(22, 18, 24, 18, 'Y').px('C', [13, 11], [13, 12], [13, 13], [13, 14]);
      const fur = part().ell(16.5, 7.5, 6, 2.4, 'W');
      for (const x of [11, 14, 17, 20, 22]) fur.circ(x, 9.6, 1.3, 'W');
      fur.outline().shade('W', 'S');
      return b.draw(fur).shift(dx, dy);
    };
    return s.draw(boot(-8, -3)).draw(boot(1, 1));
  }],

  ['ice skates', () => {
    const s = scene(S, S, 'P').dots('M', 8, 7, { x0: 3, y0: 3, y1: 24 }).band(27, 33, 'C');
    s.rect(1, 31, 9, 31, 'W').rect(20, 32, 30, 32, 'W').rect(12, 30, 16, 30, 'W').rect(0, 27, 33, 27, 'W');
    const sk = part().rect(9, 4, 18, 22, 'W').poly([[18, 10], [25, 15], [18, 19]], 'W').circ(24.5, 18.5, 4, 'W').rect(9, 18, 25, 22, 'W');
    sk.rect(8, 23, 28, 23, 'N').rect(8, 24, 13, 25, 'N').rect(10, 26, 12, 27, 'S').rect(22, 24, 24, 27, 'S');
    sk.rect(6, 28, 30, 28, 'S').rect(7, 29, 29, 29, 'S').px('S', [31, 27], [30, 27]).outline();
    sk.shade('W', 'S', { depth: 2 }).rect(9, 4, 18, 5, 'M');
    sk.rect(15, 7, 17, 7, 'R').rect(15, 9, 17, 9, 'R').rect(15, 11, 17, 11, 'R').rect(18, 13, 20, 13, 'R').rect(21, 15, 23, 15, 'R');
    sk.rect(6, 28, 30, 28, 'W').px('W', [31, 27]);
    return s.draw(sk).twinkle(30, 5, 'Y').twinkle(4, 12, 'Y');
  }],

  ['snowman', () => {
    const s = scene(S, S, 'C').dots('W', 8, 7, { x0: 3, y0: 3, y1: 22 });
    drift(s, 29, 'W', 1.5, 0.22, 2);
    s.ell(21, 32.6, 9, 1.2, 'S');
    const arms = part().line(9, 23, 3, 16, 'N', 1.6).line(5, 18, 2, 19, 'N').line(24, 23, 30, 16, 'N', 1.6).line(28, 18, 31, 19, 'N');
    const body = part().circ(16.5, 24.5, 8.5, 'W').outline();
    moon(body, 'W', 'S', 15, 23, 8, 8).rect(16, 23, 17, 24, 'K').rect(16, 27, 17, 28, 'K');
    const head = part().circ(16.5, 12.5, 6.5, 'W').outline();
    moon(head, 'W', 'S', 15.5, 11.5, 6.2, 6.2).rect(13, 10, 14, 11, 'K').rect(19, 10, 20, 11, 'K');
    head.rows(16, 13, ['OOOOO', 'OOOR.']).px('K', [13, 15], [15, 16], [17, 16], [19, 15]).px('M', [10, 14], [11, 14], [12, 14], [21, 14], [22, 14]);
    const scarf = part().rrect(10, 18, 23, 19, 1, 'R').rect(20, 20, 22, 25, 'R').px('R', [20, 26], [22, 26]).outline();
    scarf.shade('R', 'U').rect(20, 22, 22, 22, 'W').rect(20, 24, 22, 24, 'W');
    const hat = part().rect(10, 5, 23, 6, 'V').rect(12, 1, 21, 4, 'V').outline();
    hat.rect(12, 3, 21, 4, 'R').px('S', [13, 1], [14, 1], [13, 2], [11, 5], [12, 5]);
    return s.draw(arms).draw(body).draw(head).draw(scarf).draw(hat);
  }],

  ['igloo', () => {
    const s = scene(S, S, 'O');
    s.circ(5.5, 9.5, 4.2, 'Y').rect(17, 3, 28, 3, 'M').rect(21, 5, 33, 5, 'M').rect(0, 2, 6, 2, 'M').rect(24, 9, 33, 9, 'M');
    drift(s, 27, 'W', 1, 0.3, 1);
    s.ell(27, 31, 7, 1.2, 'C').rect(1, 30, 4, 30, 'C').rect(6, 32, 10, 32, 'C');
    const dome = part().ell(16.5, 27, 14, 15, 'W').rect(0, 28, 33, 33, '.').outline();
    for (const y of [16, 20, 24]) dome.where((x, yy) => yy === y && dome.get(x, yy) === 'W', 'S');
    dome.rect(16, 13, 16, 15, 'S').rect(10, 17, 10, 19, 'S').rect(23, 17, 23, 19, 'S').rect(6, 21, 6, 23, 'S').rect(27, 21, 27, 23, 'S').rect(5, 25, 5, 27, 'S').rect(28, 25, 28, 27, 'S');
    moon(dome, 'W', 'C', 14.5, 25, 13.5, 14.5);
    const arch = part().rrect(9, 17, 24, 27, 7, 'W').outline();
    arch.rrect(12, 20, 21, 27, 5, 'K').ell(16.5, 27.5, 3.6, 3, 'O').ell(16.5, 28, 2.2, 2, 'Y');
    arch.px('S', [16, 17], [16, 18], [16, 19], [10, 22], [11, 22], [22, 22], [23, 22]);
    const flag = part().rect(16, 5, 16, 11, 'K').poly([[17, 5], [21, 6.5], [17, 8]], 'R').outline();
    return s.draw(flag).draw(dome).draw(arch);
  }],

  ['penguin', () => {
    const s = scene(S, S, 'M').band(22, 33, 'B');
    s.circ(28, 5.5, 3.2, 'Y').cloud(6, 7, 9, 'W').rows(0, 18, ['..W...', '.WWC..', 'WWWCC.', 'WWWCCC']).rows(27, 19, ['..W...', '.WWC..', 'WWWCCC']);
    s.rect(1, 25, 4, 25, 'C').rect(28, 24, 32, 24, 'C').rect(0, 28, 2, 28, 'C').rect(30, 27, 33, 27, 'C');
    const floe = part().ell(16.5, 31, 15, 3, 'W').outline();
    floe.shade('W', 'C');
    const feet = part().ell(12, 30.5, 3, 1.6, 'O').ell(21, 30.5, 3, 1.6, 'O').outline();
    const wings = part();
    rell(wings, 6.5, 20, 2.6, 6.5, 18, 'V');
    rell(wings, 26.5, 20, 2.6, 6.5, -18, 'V');
    wings.outline();
    const b = part().ell(16.5, 17.5, 10, 12.5, 'V').outline();
    b.arc(16.5, 17.5, 8.4, 10.8, 195, 250, 'B').ell(16.5, 21, 7, 8.5, 'W').circ(13, 13, 3.8, 'W').circ(20, 13, 3.8, 'W');
    moon(b, 'W', 'S', 15, 19, 7.2, 10);
    b.rect(12, 11, 13, 13, 'K').rect(20, 11, 21, 13, 'K').px('W', [12, 11], [20, 11]).rows(15, 14, ['OOOO', 'OOOO', '.OO.']).px('Y', [15, 14], [16, 14]);
    b.px('M', [10, 15], [11, 15], [22, 15], [23, 15]);
    return s.draw(floe).draw(feet).draw(wings).draw(b);
  }],

  ['pine tree', () => {
    const s = scene(S, S, 'C').dots('W', 8, 6, { x0: 1, y0: 13, y1: 25 });
    s.circ(5.5, 5.5, 3.2, 'Y').cloud(27, 8, 9, 'W');
    drift(s, 28, 'W', 1.2, 0.3, 2);
    s.ell(21, 31.6, 10, 1.3, 'S');
    const trunk = part().rect(15, 27, 18, 31, 'N').outline();
    trunk.rect(18, 27, 18, 31, 'K');
    const tier = (ay, by, hw) => {
      const t = part().poly([[16.5, ay], [16.5 - hw, by], [16.5 + hw, by]], 'G');
      t.where((x, y) => y === by && (x + 1) % 4 === 0, '.').outline();
      t.where((x, y) => t.get(x, y) === 'G' && x - 16.5 > (y - ay) * 0.15 + 0.5, 'D');
      t.edge('G', 'W', 't', { against: 'K', depth: 3 }).edge('D', 'W', 't', { against: 'K', depth: 2 }).edge('D', 'S', 't', { against: 'W' });
      return t;
    };
    return s.draw(trunk).draw(tier(14, 27, 13.5)).draw(tier(7, 19, 10)).draw(tier(1, 11, 6.5));
  }],

  ['polar bear', () => {
    const s = scene(S, S, 'B').dots('C', 8, 7, { x0: 2, y0: 2, y1: 24 });
    s.twinkle(29, 4, 'Y').twinkle(4, 15, 'Y').px('W', [29, 4], [4, 15]);
    drift(s, 29, 'C', 1, 0.3, 0);
    s.rect(1, 31, 5, 31, 'W').rect(27, 32, 32, 32, 'W');
    const ears = part().circ(8.5, 5.5, 3.2, 'W').circ(24.5, 5.5, 3.2, 'W').outline();
    ears.circ(8.5, 5.5, 1.5, 'M').circ(24.5, 5.5, 1.5, 'M');
    const body = part().ell(16.5, 26.5, 11.5, 9, 'W').outline();
    moon(body, 'W', 'S', 14.5, 24.5, 11.5, 9);
    const arms = part().ell(8.5, 26, 2.8, 4.5, 'W').ell(24.5, 26, 2.8, 4.5, 'W').outline();
    arms.shade('W', 'S');
    const paws = part().ell(11.5, 31.5, 3.6, 2.2, 'W').ell(21.5, 31.5, 3.6, 2.2, 'W').outline();
    paws.px('S', [10, 32], [12, 32], [21, 32], [23, 32]);
    const head = part().ell(16.5, 11.5, 10, 8, 'W').outline();
    moon(head, 'W', 'S', 15.5, 10.5, 9.8, 7.8);
    head.rect(11, 9, 12, 10, 'K').rect(21, 9, 22, 10, 'K').px('W', [11, 9], [21, 9]);
    head.rows(15, 12, ['KKKK', '.KK.']).px('M', [8, 13], [9, 13], [10, 13], [23, 13], [24, 13], [25, 13]);
    const fish = part().ell(15, 17.5, 6.5, 2.6, 'O').poly([[20, 17.5], [25, 14.5], [25, 20.5]], 'O').outline();
    fish.px('K', [11, 17]).px('W', [11, 16]).rect(11, 19, 19, 19, 'Y').px('Y', [12, 18], [13, 18], [14, 18], [24, 16], [24, 19]);
    return s.draw(ears).draw(body).draw(arms).draw(paws).draw(head).draw(fish);
  }],

  ['arctic fox', () => {
    const s = scene(S, S, 'P').dots('W', 8, 7, { x0: 5, y0: 3, y1: 26 });
    s.circ(28.5, 5.5, 3, 'Y').circ(27.2, 4.6, 2.4, 'P');
    drift(s, 29, 'C', 1.2, 0.3, 0);
    s.rect(0, 32, 5, 32, 'B').rect(27, 31, 33, 31, 'B');
    const tail = capsule(part(), 25, 29, 28, 16, 4.4, 'W').outline();
    tail.shade('W', 'S', { depth: 2 }).px('S', [25, 19], [26, 20], [27, 19], [28, 20], [29, 19]);
    const body = capsule(part(), 15, 17, 17, 27, 5.5, 'W').circ(21.5, 27, 5.5, 'W').ell(12, 31.5, 3, 1.6, 'W').ell(18, 31.5, 3, 1.6, 'W').outline();
    body.shade('W', 'S').px('S', [14, 30], [14, 31]).arc(22, 28.5, 5, 5, 195, 265, 'S');
    const ears = part().poly([[7, 8], [7.5, 1], [12, 5.5]], 'W').poly([[13.5, 5.5], [17, 1], [19, 9]], 'W').outline();
    ears.px('M', [8, 4], [8, 5], [9, 5], [8, 6], [9, 6], [16, 4], [16, 5], [17, 5], [17, 6], [16, 6]);
    const head = part().circ(12.5, 12, 6.5, 'W').poly([[8, 10], [1.5, 15.5], [2, 17], [10, 19]], 'W').poly([[14, 17], [12, 21], [17.5, 18]], 'W').outline();
    head.where((x, y) => head.get(x, y) === 'W' && x > 9 && ((x - 11.5) / 7.2) ** 2 + ((y - 11) / 7.2) ** 2 > 1, 'S');
    head.px('K', [8, 11], [8, 12], [13, 11], [13, 12], [2, 15], [3, 15], [2, 16], [3, 16], [5, 18], [6, 18], [7, 19]).px('M', [10, 15], [11, 15], [15, 14], [16, 14]);
    return s.draw(tail).draw(body).draw(ears).draw(head);
  }],

  ['seal', () => {
    const s = scene(S, S, 'Y').band(19, 33, 'B');
    s.circ(27.5, 5.5, 3.4, 'W').rect(2, 4, 10, 4, 'W').rect(5, 6, 16, 6, 'W').rect(0, 21, 4, 21, 'C').rect(26, 22, 31, 22, 'C').rect(12, 20, 16, 20, 'C');
    const floe = part().ell(16.5, 30, 16.5, 3.6, 'W').outline();
    floe.shade('W', 'C');
    const tail = part();
    rell(tail, 29, 14.5, 4.2, 2, -55, 'S');
    rell(tail, 31, 19, 3.6, 1.9, -10, 'S');
    tail.outline().shade('S', 'V');
    const body = part();
    rell(body, 18, 23, 12.5, 6, -12, 'S');
    body.circ(9, 16.5, 6.5, 'S').poly([[3, 19], [6, 27], [16, 18], [12, 12]], 'S').outline();
    body.where((x, y) => body.get(x, y) === 'S' && ((x - 17) / 12.5) ** 2 + ((y - 20.5) / 7) ** 2 > 1 && y > 20, 'W');
    body.shade('W', 'C').px('V', [18, 18], [19, 18], [22, 17], [24, 19], [25, 19], [20, 20], [15, 13], [14, 14]);
    body.ell(9, 19.5, 3.6, 2.2, 'W').rect(5, 14, 6, 16, 'K').rect(11, 14, 12, 16, 'K').px('W', [5, 14], [11, 14]).rows(8, 18, ['KKK', '.K.']);
    body.px('K', [8, 21], [10, 21], [4, 19], [3, 20], [14, 19], [15, 20], [3, 18], [15, 18]).px('M', [4, 17], [13, 17], [14, 17], [3, 17], [4, 18], [14, 18]);
    const flip = part();
    rell(flip, 15, 28.5, 4.5, 2, 15, 'S');
    flip.outline().shade('S', 'V');
    return s.draw(floe).draw(tail).draw(body).draw(flip);
  }],

  ['scarf', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 2, y0: 3 });
    const antler = part().rows(1, 1, ['.N...N..', '.N...N..', '.NN.NN..', '..NNN...', '...NN...', '...NNN..', '....NNN.', '.....NNN']).mirror(16.5).outline();
    const body = part().ell(16.5, 32, 12, 6, 'G').outline();
    moon(body, 'G', 'D', 14.5, 30, 12, 7);
    const head = part().ell(16.5, 16.5, 10.5, 7.5, 'G').circ(11, 10, 4, 'G').circ(22, 10, 4, 'G').outline();
    moon(head, 'G', 'D', 15, 14, 11.5, 9.5);
    head.circ(11, 10, 2.6, 'W').circ(22, 10, 2.6, 'W').rect(11, 9, 12, 11, 'K').rect(21, 9, 22, 11, 'K').px('W', [11, 9], [21, 9]);
    head.curve([11, 18], [16.5, 22], [22, 18], 'K').px('M', [7, 17], [8, 17], [25, 17], [26, 17]).px('D', [15, 15], [18, 15]);
    const sc = part().rrect(4, 22, 29, 27, 2, 'R').rect(20, 26, 25, 31, 'R');
    sc.where((x, y) => sc.get(x, y) === 'R' && (x + y) % 6 < 2, 'W');
    sc.px('Y', [20, 32], [22, 32], [24, 32], [20, 33], [22, 33], [24, 33]).outline();
    sc.shade('R', 'U');
    return s.draw(antler).draw(body).draw(head).draw(sc);
  }],

  ['hot chocolate', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 2, y1: 26 }).band(28, 33, 'A').band(28, 28, 'N');
    const steam = part().rows(6, 1, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']).rows(22, 0, ['.W..', '..W.', '...W', '...W', '..W.', '.W..']);
    const handle = part().arc(25, 21.5, 4.2, 5, -90, 90, 'R', 2.4).outline();
    handle.shade('R', 'U');
    const mug = part().rrect(6, 15, 25, 30, 3, 'R').ell(15.5, 15, 10, 3.4, 'R').outline();
    mug.edge('R', 'U', 'br', { against: 'K', depth: 2 }).ell(15.5, 15, 10, 3.4, 'M').ell(15.5, 15.2, 8.8, 2.5, 'N');
    mug.rect(7, 27, 24, 27, 'W').px('M', [8, 20], [8, 21], [8, 22]);
    mug.face(15.5, 23, { gap: 6, blush: 'M' });
    const marsh = part().rect(8, 12, 12, 15, 'W').rect(19, 12, 23, 15, 'W').outline();
    marsh.shade('W', 'S');
    const top = part().rect(13, 9, 18, 14, 'W').outline();
    top.shade('W', 'S').rect(13, 9, 17, 9, 'M');
    const loose = part().rect(28, 28, 31, 31, 'W').rect(1, 29, 4, 31, 'W').outline();
    loose.shade('W', 'S').rect(1, 29, 3, 29, 'M');
    return s.draw(steam).draw(handle).draw(mug).draw(marsh).draw(top).draw(loose);
  }],

  ['lantern', () => {
    const s = scene(S, S, 'P').dots('W', 8, 7, { x0: 2, y0: 2 });
    s.circ(16.5, 17, 12.5, 'M').circ(16.5, 17, 8.5, 'Y');
    drift(s, 30, 'W', 1, 0.3, 0);
    s.ell(16.5, 31, 9, 1.2, 'Y');
    const handle = part().arc(16.5, 9, 6.5, 7, 180, 360, 'K');
    const l = part().rect(15, 4, 18, 6, 'R').poly([[12, 7], [21, 7], [24, 10], [9, 10]], 'R').rect(11, 11, 22, 22, 'Y').rect(9, 23, 24, 25, 'R').rrect(7, 26, 26, 29, 1, 'R').outline();
    l.shade('R', 'U').px('M', [12, 8], [13, 8], [8, 26], [9, 26], [10, 23]);
    l.ell(16.5, 17, 4.6, 5, 'W').rows(15, 13, ['.O..', '.OO.', 'OOOO', 'OYYO', 'OYYO', '.OO.']).rect(16, 19, 17, 21, 'K');
    l.rect(13, 11, 13, 22, 'K').rect(20, 11, 20, 22, 'K').rect(11, 11, 22, 11, 'K').rect(11, 22, 22, 22, 'K');
    return s.draw(handle).draw(l);
  }],

  ['skis', () => {
    const s = scene(S, S, 'B');
    s.poly([[7, 16], [-4, 28], [18, 28]], 'C').poly([[27, 14], [15, 28], [39, 28]], 'C').px('W', [7, 16], [6, 17], [7, 17], [8, 17], [27, 14], [26, 15], [27, 15], [28, 15], [25, 16], [27, 16], [29, 16]);
    s.dots('W', 9, 8, { x0: 4, y0: 3, y1: 9 });
    const poles = part().line(3, 9, 5, 30, 'K').line(30, 9, 28, 30, 'K').rect(2, 5, 4, 9, 'O').rect(29, 5, 31, 9, 'O').rect(3, 25, 7, 25, 'S').rect(26, 25, 30, 25, 'S');
    poles.px('Y', [2, 5], [29, 5], [2, 6], [29, 6]);
    const ski = (flip) => {
      const k = capsule(part(), 9, 32, 25, 4, 2.3, 'R'), t = (x, y) => ((x - 9) * 16 + (y - 32) * -28) / (16 * 16 + 28 * 28);
      k.where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.7 && t(x, y) < 0.76, 'Y').where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.8 && t(x, y) < 0.84, 'W');
      k.where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.2 && t(x, y) < 0.3, 'S');
      if (flip) k.flipX();
      k.outline().edge('R', 'U', 'r', { against: 'K' });
      return k;
    };
    const snow = drift(part(), 29, 'W', 1.3, 0.35, 1);
    snow.edge('W', 'S', 't', { against: '.' });
    return s.draw(poles).draw(ski(false)).draw(ski(true)).draw(snow);
  }],

  ['sledge', () => {
    const s = scene(S, S, 'Y');
    s.circ(6.5, 5.5, 3.4, 'W').rect(14, 3, 22, 3, 'W').rect(18, 5, 27, 5, 'W');
    drift(s, 15, 'W', 1.6, 0.25, 0.5);
    s.rows(0, 8, ['...D...', '..WDD..', '.WWDDD.', '..DDD..', '.WDDDD.', 'WWDDDDD', '..DDDD.', 'WWDDDDD', '...N...']).rows(26, 6, ['...D...', '..WDD..', '.WWDDD.', '..DDD..', '.WDDDD.', 'WWDDDDD', '..DDDD.', 'WWDDDDD', '...N...']);
    s.ell(16, 30, 14, 1.4, 'S').rect(0, 26, 1, 26, 'S').rect(0, 29, 0, 29, 'S');
    const sl = part().rect(3, 27, 23, 28, 'R').px('R', [2, 26], [3, 26]).curve([23, 27.5], [30.5, 28], [27, 21], 'R', 2);
    sl.rect(7, 22, 8, 26, 'R').rect(19, 22, 20, 26, 'R').poly([[8, 12], [29, 12], [25, 19], [4, 19]], 'A').rect(4, 20, 25, 21, 'N').outline();
    sl.shade('R', 'U');
    sl.where((x, y) => sl.get(x, y) === 'A' && (y === 14 || y === 17), 'N').px('W', [9, 12], [10, 12], [11, 12], [8, 13]);
    sl.where((x, y) => sl.get(x, y) === 'A' && sl.get(x + 1, y) === 'K', 'N').px('K', [10, 20], [10, 21], [18, 20], [18, 21]);
    const rope = part().curve([26, 23], [31, 31], [22, 31.5], 'N').curve([22, 31.5], [17, 32], [16, 30], 'N');
    return s.draw(sl).draw(rope);
  }],

  ['icicles', () => {
    const s = scene(S, S, 'M');
    s.circ(25.5, 24, 4.2, 'Y').rect(0, 14, 5, 14, 'W').rect(22, 17, 30, 17, 'W');
    drift(s, 27, 'P', 1.6, 0.35, 2);
    drift(s, 30, 'W', 1, 0.3, 0);
    s.rows(1, 24, ['..D..', '.DDD.', '.DDD.', 'DDDDD', '.DDD.', 'DDDDD', '..D..']).rows(7, 26, ['..D..', '.DDD.', 'DDDDD', '.DDD.', 'DDDDD']);
    const ice = part();
    for (const [x0, x1, len] of [[1, 5, 13], [7, 9, 6], [11, 17, 20], [19, 22, 10], [24, 26, 6], [28, 32, 15]]) ice.poly([[x0, 8], [x1, 8], [(x0 + x1) / 2, 8 + len]], 'C');
    ice.outline();
    ice.edge('C', 'B', 'r', { against: 'K' }).edge('C', 'W', 'l', { against: 'K' });
    const drops = part().px('C', [14, 31], [3, 24], [30, 26]).px('W', [14, 30]);
    const eave = part().rect(0, 4, 33, 7, 'N').outline();
    eave.rect(0, 4, 33, 4, 'A').px('K', [8, 5], [8, 6], [20, 6], [20, 7], [29, 5], [29, 6]);
    const snow = part().rect(0, 0, 33, 2, 'W').ell(5, 2.5, 4.5, 1.8, 'W').ell(16, 2.5, 5, 2, 'W').ell(28, 2.5, 5, 1.8, 'W').outline();
    snow.shade('W', 'S');
    return s.draw(ice).draw(drops).draw(eave).draw(snow);
  }],

  ['walrus', () => {
    const s = scene(S, S, 'C').band(24, 33, 'B');
    s.circ(5, 5, 3.2, 'Y').cloud(27, 7, 9, 'W').rect(0, 26, 3, 26, 'C').rect(29, 27, 33, 27, 'C');
    const floe = part().ell(16.5, 31.5, 16.5, 3, 'W').outline();
    floe.shade('W', 'C');
    const flips = part();
    rell(flips, 5, 29, 5, 2.4, -18, 'N');
    rell(flips, 28, 29, 5, 2.4, 18, 'N');
    flips.outline().shade('N', 'U');
    const body = part().ell(16.5, 23, 12.5, 10, 'N').outline();
    moon(body, 'N', 'U', 14.5, 21, 12.5, 10).arc(16.5, 25, 7, 5, 30, 150, 'U').arc(16.5, 28, 5, 3, 30, 150, 'U');
    const tusks = part().rect(12, 19, 13, 27, 'W').px('W', [12, 28]).rect(20, 19, 21, 27, 'W').px('W', [21, 28]).outline();
    tusks.px('S', [13, 22], [13, 23], [13, 24], [13, 25], [13, 26], [13, 27], [21, 22], [21, 23], [21, 24], [21, 25], [21, 26], [21, 27]);
    const head = part().ell(16.5, 12, 9.5, 8.5, 'N').outline();
    moon(head, 'N', 'U', 15.5, 11, 9.4, 8.4).px('A', [10, 6], [11, 5], [12, 5], [9, 7]);
    head.rect(11, 9, 12, 10, 'K').rect(21, 9, 22, 10, 'K').px('W', [11, 9], [21, 9]);
    const pads = part().circ(12.5, 16.5, 4.3, 'A').circ(20.5, 16.5, 4.3, 'A').outline();
    pads.shade('A', 'O').px('K', [10, 15], [12, 16], [10, 18], [13, 18], [14, 15], [19, 15], [21, 16], [23, 15], [20, 18], [23, 18]);
    const nose = part().rows(15, 12, ['KKKK', 'KKKK', '.KK.']).px('S', [15, 12]);
    return s.draw(floe).draw(flips).draw(body).draw(head).draw(tusks).draw(pads).draw(nose);
  }],

  ['snowy mountain', () => {
    const s = scene(S, S, 'M');
    s.circ(27.5, 6.5, 4, 'Y').rect(0, 6, 7, 6, 'W').rect(2, 8, 11, 8, 'W').rect(22, 13, 33, 13, 'W');
    const zig = (x) => [0, 1, 2, 3, 2, 1][((x % 6) + 6) % 6];
    const back = part().poly([[27, 13], [14, 30], [40, 30]], 'B').outline();
    back.where((x, y) => back.get(x, y) === 'B' && x > 27 + (y - 13) * 0.2, 'V').where((x, y) => 'BV'.includes(back.get(x, y) || '.') && y <= 16 + zig(x + 2), 'W');
    const m = part().poly([[14.5, 3], [-1, 30], [30, 30]], 'B').outline();
    m.where((x, y) => m.get(x, y) === 'B' && x > 14.5 + (y - 3) * 0.25, 'V');
    m.where((x, y) => m.get(x, y) === 'B' && y <= 10 + zig(x), 'W').where((x, y) => m.get(x, y) === 'V' && y <= 10 + zig(x), 'C');
    m.px('W', [8, 17], [9, 18], [7, 19], [11, 21], [5, 23]).px('C', [20, 17], [21, 19], [23, 22]);
    const woods = part();
    for (let x = 1; x < S; x += 5) woods.poly([[x + 1, 24 + (x % 2)], [x - 2, 30], [x + 4, 30]], 'D');
    woods.outline();
    const snow = drift(part(), 31, 'W', 0.8, 0.4, 0);
    return s.draw(back).draw(m).draw(woods).draw(snow);
  }],

  ['narwhal', () => {
    const s = scene(S, S, 'V');
    s.poly([[4, 3], [10, 3], [2, 33], [-8, 33]], 'B').poly([[19, 3], [24, 3], [20, 33], [12, 33]], 'B').poly([[30, 3], [34, 3], [34, 33], [30, 33]], 'B');
    s.rect(0, 0, 33, 1, 'W').ell(6, 1.5, 6, 2, 'W').ell(22, 1.5, 7, 2.4, 'W').ell(32, 1.5, 4, 2, 'W');
    s.where((x, y) => s.get(x, y) !== 'W' && s.get(x, y - 1) === 'W', 'C');
    for (const [x, y] of [[28, 6], [30, 25], [3, 27], [6, 31]]) s.rect(x, y, x + 1, y + 1, 'C').px('W', [x, y]);
    s.px('C', [26, 4], [31, 29], [2, 23], [9, 30]);
    const tusk = part().line(8, 14, 1.5, 4, 'Y', 2).outline();
    tusk.where((x, y) => tusk.get(x, y) === 'Y' && (y % 3 === 0), 'O');
    const tail = capsule(part(), 24, 21, 29.5, 15.5, 2.5, 'C');
    rell(tail, 27.2, 12, 4, 1.8, 50, 'C');
    rell(tail, 31.4, 12.4, 4, 1.8, -55, 'C');
    tail.outline().shade('C', 'B');
    const body = part().ell(15, 20, 11.5, 8, 'C').outline();
    body.where((x, y) => body.get(x, y) === 'C' && ((x - 15) / 12) ** 2 + ((y - 16.5) / 8) ** 2 > 1, 'W');
    body.shade('W', 'S').px('B', [15, 14], [16, 14], [19, 15], [22, 17], [23, 17], [18, 17], [12, 13], [20, 13]).px('W', [9, 14], [10, 13], [11, 13]);
    body.rect(8, 18, 9, 19, 'K').px('W', [8, 18]).px('K', [5, 22], [6, 23], [7, 23], [8, 23], [9, 22]).px('M', [10, 21], [11, 21], [12, 21], [11, 22], [12, 22]);
    const fin = part();
    rell(fin, 16, 26.5, 3.6, 1.8, 25, 'C');
    fin.outline().shade('C', 'B');
    return s.draw(tusk).draw(tail).draw(body).draw(fin);
  }],

  ['husky', () => {
    const s = scene(S, S, 'G').stripes('D', 8, 2);
    const ears = part().poly([[4, 14], [6, 2], [14, 9]], 'S').poly([[7, 11], [7.6, 5.5], [11, 9]], 'M').mirror(16.5).outline();
    const chest = part().ell(16.5, 33, 13, 7, 'S').outline();
    chest.poly([[9, 28], [24, 28], [16.5, 38]], 'W').rect(6, 28, 27, 29, 'R').rect(6, 30, 27, 30, 'K').rect(15, 30, 18, 32, 'Y').rect(14, 30, 14, 32, 'K').rect(19, 30, 19, 32, 'K').rect(15, 33, 18, 33, 'K');
    const head = part().ell(16.5, 17, 12, 10, 'S').poly([[5, 18], [1.5, 23.5], [8, 25]], 'S').poly([[28, 18], [31.5, 23.5], [25, 25]], 'S').outline();
    const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    head.where((x, y) => head.get(x, y) === 'S' && (inE(x, y, 10.5, 16.5, 4.6, 4.6) || inE(x, y, 22.5, 16.5, 4.6, 4.6) || inE(x, y, 16.5, 22.5, 10.5, 5.2)), 'W');
    head.edge('S', 'V', 'br', { against: 'K' }).px('W', [10, 10], [11, 10], [22, 10], [23, 10]);
    head.rows(8, 14, ['.KKK.', 'KWCCK', 'KCKCK', 'KCCCK', '.KKK.']).rows(21, 14, ['.KKK.', 'KWCCK', 'KCKCK', 'KCCCK', '.KKK.']);
    head.rows(14, 19, ['.KKKK.', 'KKKKKK', '.KKKK.', '..KK..']).px('S', [15, 20]).px('K', [11, 22], [12, 23], [13, 24], [14, 24], [15, 24], [16, 23], [17, 23], [18, 24], [19, 24], [20, 24], [21, 23], [22, 22]);
    const tongue = part().rect(15, 25, 18, 27, 'M').px('M', [16, 28], [17, 28]).outline();
    tongue.rect(15, 24, 18, 24, 'K').px('R', [16, 25], [16, 26], [17, 25], [17, 26]);
    return s.draw(ears).draw(chest).draw(head).draw(tongue);
  }],

  ['snowy owl', () => {
    const s = scene(S, S, 'V');
    s.circ(23, 10, 9.5, 'Y').px('O', [27, 6], [28, 6], [27, 7], [29, 12], [30, 12], [24, 3], [26, 15], [27, 15]);
    s.px('W', [2, 2], [7, 5], [3, 12], [11, 1], [31, 22], [1, 22], [5, 18], [30, 26]);
    const branch = part().rect(0, 29, 33, 31, 'N').rect(0, 28, 12, 28, 'W').rect(21, 28, 33, 28, 'W').rect(2, 27, 8, 27, 'W').rect(24, 27, 31, 27, 'W').outline();
    branch.rect(0, 31, 33, 31, 'U').px('A', [4, 30], [5, 30], [12, 29], [13, 29], [22, 30], [23, 30], [29, 29]);
    const wings = part();
    rell(wings, 8, 19.5, 3.2, 8.5, 10, 'W');
    rell(wings, 25, 19.5, 3.2, 8.5, -10, 'W');
    wings.outline().shade('W', 'S').px('S', [7, 18], [8, 21], [7, 24], [25, 18], [26, 21], [25, 24]);
    const b = part().ell(16.5, 17, 9, 11.5, 'W').outline();
    moon(b, 'W', 'S', 15.5, 16, 8.6, 11.2);
    for (let y = 18, r = 0; y <= 25; y += 3, r++) for (let x = 10 + (r % 2) * 3; x <= 20; x += 6) b.px('S', [x, y], [x + 1, y + 1], [x + 2, y]);
    b.circ(12.5, 12, 3.3, 'K').circ(20.5, 12, 3.3, 'K').circ(12.5, 12, 2.3, 'Y').circ(20.5, 12, 2.3, 'Y').rect(12, 11, 13, 12, 'K').rect(20, 11, 21, 12, 'K').px('W', [12, 11], [20, 11]);
    b.rows(16, 14, ['KK', 'KK']).px('S', [10, 7], [13, 6], [19, 6], [22, 7], [16, 8]);
    const feet = part().px('O', [12, 28], [13, 28], [14, 28], [19, 28], [20, 28], [21, 28], [12, 29], [14, 29], [19, 29], [21, 29]);
    return s.draw(branch).draw(wings).draw(b).draw(feet);
  }],

  ['cardinal', () => {
    const s = scene(S, S, 'W').dots('C', 7, 6, { x0: 2, y0: 2, y1: 24 });
    const branch = part().line(0, 30, 33, 26, 'N', 3).line(22, 27, 30, 19, 'N', 2).outline();
    branch.px('W', [1, 28], [2, 28], [3, 28], [4, 28], [5, 28], [2, 27], [3, 27], [24, 25], [25, 24], [26, 23], [27, 22], [28, 21], [29, 20], [30, 24], [31, 24], [32, 24], [31, 23]);
    const berries = part().circ(4.5, 31, 1.6, 'R').circ(8, 32, 1.6, 'R').rows(0, 24, ['.GG..', 'GGGG.', '.GGGG', '..GG.']).outline();
    berries.px('M', [4, 30], [8, 31]);
    const tail = part().poly([[21, 19], [32, 27], [29, 30], [19, 23]], 'R').outline();
    tail.shade('R', 'U', { depth: 2 }).line(24, 22, 30, 28, 'U');
    const legs = part().rect(13, 23, 13, 27, 'K').rect(18, 24, 18, 27, 'K').px('K', [12, 27], [14, 27], [17, 27], [19, 27]);
    const body = part();
    rell(body, 16, 16.5, 8.5, 6.5, 20, 'R');
    body.circ(11, 10.5, 5.2, 'R').poly([[10, 6], [16, 1], [15.5, 9]], 'R').outline();
    moon(body, 'R', 'U', 14, 14, 10.5, 8.5);
    body.poly([[5.5, 9.5], [9, 9], [10.5, 12], [9, 14.5], [6, 14]], 'K').px('W', [9, 10]).px('M', [9, 6], [10, 5], [11, 4], [7, 16], [8, 17], [9, 18]);
    const wing = part();
    rell(wing, 18.5, 17, 6, 3.4, 25, 'U');
    wing.outline().line(14, 15, 22, 19, 'R').line(16, 18, 21, 21, 'R');
    const beak = part().poly([[6, 10.5], [1.5, 12], [6, 14]], 'O').outline();
    return s.draw(branch).draw(berries).draw(tail).draw(legs).draw(body).draw(wing).draw(beak);
  }],

  ['campfire', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [9, 7], [27, 2], [31, 9], [22, 5], [6, 14], [1, 20]).px('Y', [11, 4], [24, 9], [20, 2], [8, 11], [26, 13]).px('O', [13, 2], [22, 12], [10, 9]);
    s.poly([[2.5, 12], [-3, 27], [8, 27]], 'D').poly([[31.5, 14], [26, 27], [37, 27]], 'D').px('W', [2, 12], [3, 12], [1, 15], [3, 16], [0, 19], [2, 20], [4, 20], [31, 14], [32, 14], [30, 17], [32, 18], [29, 21], [31, 22]);
    drift(s, 27, 'W', 1, 0.3, 0);
    s.ell(16.5, 30, 13, 3, 'A');
    const tongue = (l, cx, base, w, h, lean, c) => l.poly([[cx - w / 2, base], [cx - w / 2, base - h * 0.4], [cx + lean, base - h], [cx + w / 2, base - h * 0.4], [cx + w / 2, base]], c).ell(cx, base - h * 0.3, w / 2, h * 0.3, c);
    const fire = part();
    tongue(fire, 16.5, 27, 11, 22, 1, 'R');
    tongue(fire, 10.5, 27, 7, 13, -2, 'R');
    tongue(fire, 23, 27, 7, 15, 2, 'R');
    fire.outline();
    tongue(fire, 16.5, 27, 8, 16, 0.5, 'O');
    tongue(fire, 11, 27, 4, 8, -1, 'O');
    tongue(fire, 22.5, 27, 4, 9, 1, 'O');
    tongue(fire, 16.5, 27, 5, 10, 0, 'Y').px('W', [16, 24], [17, 24], [16, 25], [17, 25], [16, 23]);
    const log1 = capsule(part(), 7, 30.5, 25, 25, 2, 'N').outline(), log2 = capsule(part(), 26, 30.5, 8, 25, 2, 'N').outline();
    log1.px('A', [6, 30], [7, 31], [6, 31], [7, 30]).px('K', [14, 28], [15, 28], [19, 27]);
    log2.px('A', [26, 30], [27, 31], [26, 31], [27, 30]).px('K', [13, 27], [18, 28], [19, 28]);
    const stones = part();
    for (const [x, y] of [[3, 30.5], [9.5, 32.5], [16.5, 33], [23.5, 32.5], [30, 30.5]]) stones.ell(x, y, 2.6, 1.8, 'S');
    stones.outline().px('W', [2, 30], [9, 32], [16, 32], [23, 32], [29, 30]);
    const stick = part().line(33, 17, 26, 13, 'N').rect(23, 11, 26, 14, 'W').outline();
    stick.px('S', [26, 14], [25, 14], [26, 13]);
    return s.draw(fire).draw(log1).draw(log2).draw(stones).draw(stick);
  }],

  ['cable car', () => {
    const s = scene(S, S, 'C');
    s.poly([[6, 14], [-6, 33], [18, 33]], 'B').poly([[26, 11], [11, 33], [41, 33]], 'B');
    s.poly([[6, 14], [2.5, 19.5], [9.5, 19.5]], 'W').poly([[26, 11], [21, 18.5], [31, 18.5]], 'W').px('W', [3, 20], [5, 20], [8, 20], [21, 19], [24, 19], [25, 20], [28, 19], [30, 19]);
    s.cloud(5, 6, 9, 'W').rect(24, 3, 31, 3, 'W');
    for (let x = 0; x < S; x += 6) s.poly([[x + 2, 27 + (x % 4)], [x - 1, 34], [x + 5, 34]], 'D').px('W', [x + 2, 27 + (x % 4)], [x + 1, 28 + (x % 4)]);
    const cable = part().line(0, 7, 33, 3, 'K');
    const far = part().rect(27, 5, 30, 8, 'R').outline();
    far.rect(27, 6, 30, 6, 'C');
    const arm = part().rect(16, 6, 17, 11, 'S').rect(13, 3, 20, 5, 'S').outline();
    arm.px('K', [14, 4], [19, 4]).px('W', [13, 3], [14, 3]);
    const cab = part().rrect(6, 12, 27, 27, 4, 'R').outline();
    cab.edge('R', 'U', 'br', { against: 'K', depth: 2 }).rect(6, 22, 27, 23, 'W').rect(26, 22, 27, 23, 'S');
    cab.rect(8, 15, 25, 20, 'K').rect(9, 15, 13, 20, 'B').rect(15, 15, 18, 20, 'B').rect(20, 15, 24, 20, 'B').rect(8, 14, 25, 14, 'K').rect(8, 21, 25, 21, 'K');
    cab.px('C', [9, 17], [10, 16], [11, 15], [9, 19], [10, 18], [11, 17], [12, 16], [20, 17], [21, 16], [22, 15], [15, 16], [16, 15]).rect(8, 12, 25, 12, 'M').rect(8, 25, 10, 25, 'Y').rect(23, 25, 25, 25, 'Y');
    return s.draw(cable).draw(far).draw(arm).draw(cab);
  }],

  ['log cabin', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 2], [10, 5], [15, 1], [30, 3], [20, 4], [7, 10]).twinkle(12, 3, 'Y').px('Y', [31, 9], [1, 6]);
    s.poly([[2.5, 9], [-3, 26], [8, 26]], 'D').poly([[30.5, 8], [25, 26], [36, 26]], 'D');
    s.px('W', [2, 9], [3, 9], [1, 12], [2, 13], [4, 13], [0, 16], [1, 17], [3, 17], [30, 8], [31, 8], [29, 11], [30, 12], [32, 12], [31, 16], [33, 16], [29, 15]);
    drift(s, 30, 'W', 1, 0.3, 0);
    s.poly([[14, 31], [19, 31], [23, 33], [10, 33]], 'S');
    const smoke = part().circ(24, 4.5, 1.7, 'S').circ(26.5, 2.5, 2, 'S').circ(29.5, 1, 1.6, 'S').px('W', [26, 1], [27, 1], [26, 2], [23, 4], [24, 3]);
    const chim = part().rect(22, 8, 25, 17, 'S').rect(21, 6, 26, 7, 'W').outline();
    chim.px('V', [23, 9], [25, 11], [22, 12], [24, 13]);
    const wall = part().rect(4, 20, 29, 30, 'N').poly([[16.5, 10], [5, 20], [28, 20]], 'N');
    wall.where((x, y) => wall.get(x, y) === 'N' && y % 3 === 1, 'U').where((x, y) => wall.get(x, y) === 'N' && (x === 4 || x === 29), 'A').outline();
    for (const x of [5, 22]) wall.rect(x, 21, x + 6, 27, 'K').rect(x + 1, 22, x + 5, 26, 'Y').rect(x + 3, 22, x + 3, 26, 'N').rect(x + 1, 24, x + 5, 24, 'N').px('W', [x + 1, 22]);
    wall.rect(13, 22, 20, 30, 'K').rect(14, 23, 19, 30, 'R').rect(19, 23, 19, 30, 'U').rect(14, 26, 18, 26, 'U').px('Y', [17, 27]);
    wall.rect(15, 14, 18, 17, 'K').rect(16, 15, 17, 16, 'Y');
    const roof = part().line(16.5, 9, 1, 21.5, 'W', 3.6).line(16.5, 9, 32, 21.5, 'W', 3.6).outline();
    roof.shade('W', 'S');
    return s.draw(smoke).draw(chim).draw(wall).draw(roof);
  }],

  ['moonlit forest', () => {
    const s = scene(S, S, 'B');
    s.px('W', [2, 3], [29, 2], [31, 9], [1, 13], [4, 1]).twinkle(29, 14, 'Y').twinkle(5, 8, 'Y');
    s.circ(16.5, 12.5, 11.2, 'C').circ(16.5, 12.5, 10, 'W').px('S', [12, 7], [13, 7], [12, 8], [21, 9], [22, 9], [22, 10], [18, 5], [11, 13], [10, 13]);
    for (const x of [7, 11, 20, 24]) s.poly([[x + 1.5, 17 + (x % 3)], [x - 1.5, 27], [x + 4.5, 27]], 'V');
    s.ell(16.5, 34, 22, 11, 'W').rect(4, 30, 9, 30, 'C').rect(24, 31, 29, 31, 'C').rect(13, 32, 20, 32, 'C').rect(11, 27, 15, 27, 'C').rect(18, 28, 22, 28, 'C');
    const pine = (cx, top, base, hw) => {
      const t = part().rect(cx - 0.5, base, cx + 0.5, base + 2, 'K'), n = 3, h = (base - top) / n;
      for (let i = n - 1; i >= 0; i--) {
        const tier = part().poly([[cx, top + i * h * 0.8], [cx - hw * (0.5 + i * 0.25), top + (i + 1) * h], [cx + hw * (0.5 + i * 0.25), top + (i + 1) * h]], 'D').outline();
        tier.edge('D', 'W', 't', { against: 'K', depth: 2 }).where((x, y) => tier.get(x, y) === 'W' && x > cx + 1, 'S').where((x, y) => tier.get(x, y) === 'D' && x < cx - 1, 'G');
        t.draw(tier);
      }
      return t;
    };
    const deer = part().rows(12, 11, ['K..K.......', 'K.KK.......', '.KK........', '.KKK.......', 'KKKK.......', '..KKK......', '..KKKKKKKKK', '..KKKKKKKKK', '..KKKKKKKK.', '..K.K...K.K', '..K.K...K.K', '..K.K...K.K']);
    return s.draw(deer).draw(pine(4.5, 6, 29, 6)).draw(pine(28.5, 9, 30, 6));
  }],

  ['northern lights', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 1], [9, 2], [16, 0], [23, 2], [30, 1], [5, 22], [14, 20], [20, 23], [28, 21], [32, 24], [1, 17]);
    for (let x = 0; x < S; x++) {
      const bot = Math.round(15 + 3.2 * Math.sin(x * 0.3 + 0.8) - (x - 16) * 0.1), top = Math.round(bot - 10 - 1.5 * Math.sin(x * 0.2)) - (x % 3 === 1 ? 1 : 0);
      for (let y = top; y <= bot; y++) s.set(x, y, y === bot ? 'W' : y >= bot - 2 ? 'C' : y <= top + (x % 3 === 1 ? 1 : 0) ? 'M' : y <= top + 3 ? 'P' : x % 3 === 0 ? 'D' : 'G');
    }
    drift(s, 26, 'B', 1.5, 0.3, 0);
    drift(s, 29, 'W', 1.2, 0.3, 1);
    s.rect(3, 31, 10, 31, 'C').rect(20, 32, 30, 32, 'C').rect(12, 30, 16, 30, 'G').rect(22, 30, 25, 30, 'G');
    const tree = ['...K...', '..KKK..', '.KKKKK.', '..KKK..', '.KKKKK.', 'KKKKKKK', '.KKKKK.', 'KKKKKKK', '...K...'];
    const woods = part().rows(0, 20, tree).rows(26, 19, tree).rows(6, 23, tree.slice(2));
    woods.px('W', [3, 20], [2, 22], [29, 19], [28, 21], [9, 23]);
    const hut = part().rect(15, 24, 22, 28, 'K').poly([[18.5, 20], [13, 24], [24, 24]], 'K').rect(17, 25, 19, 27, 'Y').poly([[18.5, 20], [14, 23], [23, 23]], 'W').px('K', [18, 26]);
    return s.draw(woods).draw(hut);
  }],
];
