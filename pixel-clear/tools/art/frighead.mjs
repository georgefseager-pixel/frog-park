// Frighead: gadgets for talking, listening and looking. 28 x 28.
import { scene, layer } from './draw.mjs';

const S = 28;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A thick straight bar with flat ends: within hw of the line from (x0, y0) to (x1, y1).
const bar = (l, x0, y0, x1, y1, hw, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), t = ((x - x0) * dx + (y - y0) * dy) / (len * len);
  return t >= 0 && t <= 1 && Math.abs((x - x0) * dy - (y - y0) * dx) / len <= hw;
}, c);

// A tin can lying on its side with its open end to the left, top left of the body at (x0, y0).
const tinCan = (x0, y0, label) => {
  const can = part().rect(x0 + 1, y0, x0 + 10, y0 + 10, 'S').ell(x0 + 1.5, y0 + 5, 2.6, 5.4, 'S').outline();
  can.rect(x0 + 6, y0, x0 + 8, y0 + 10, label);
  can.rect(x0 + 2, y0 + 1, x0 + 10, y0 + 1, 'W').rect(x0 + 2, y0 + 9, x0 + 10, y0 + 10, 'V');
  can.ell(x0 + 1.5, y0 + 5, 2.6, 5.4, 'W').ell(x0 + 1.7, y0 + 5, 1.6, 4.2, 'K');
  return can;
};

export const pictures = [
  ['walkie-talkie', () => {
    const s = scene(S, S, 'B');
    s.arc(8.5, 5, 4, 4, -55, 40, 'C').arc(8.5, 5, 7, 7, -45, 12, 'C').arc(8.5, 5, 4, 4, 140, 235, 'C').arc(8.5, 5, 7, 7, 150, 225, 'C');
    s.px('C', [3, 24], [25, 25], [24, 3], [1, 26], [25, 15], [20, 1]);
    const aerial = part().rect(8, 4, 9, 12, 'S').outline();
    aerial.px('W', [8, 4], [8, 5]).px('V', [9, 8], [9, 9], [9, 10], [9, 11]);
    const knob = part().rect(15, 9, 19, 12, 'S').outline();
    knob.px('W', [15, 9], [16, 9]).px('V', [19, 10], [17, 10]);
    const ptt = part().rect(3, 15, 6, 20, 'Y').outline();
    const body = part().rrect(6, 12, 21, 25, 2, 'O').outline();
    body.shade('O', 'R').rect(7, 25, 20, 25, 'R').glint(7, 13, 'Y', 2);
    body.rect(8, 13, 19, 17, 'K').rect(9, 14, 18, 14, 'S').rect(9, 16, 18, 16, 'S');
    body.rect(8, 19, 15, 23, 'K').rect(9, 20, 14, 22, 'C').px('W', [9, 20], [10, 20], [9, 21]);
    body.rect(17, 19, 19, 20, 'Y').rect(17, 22, 19, 23, 'W');
    return s.draw(aerial).draw(knob).draw(ptt).draw(body);
  }],

  ['radio', () => {
    const s = scene(S, S, 'A').dots('W', 7, 6, { x0: 3, y0: 2, y1: 20 }).band(23, 27, 'N').band(23, 23, 'K');
    s.rows(2, 2, ['..U.', '..UU', '..U.', '.UU.', 'UUU.', '.U..']).rows(9, 0, ['..U.', '..UU', '..U.', '.UU.', 'UUU.', '.U..']);
    const aerial = part().line(19, 9, 25, 3, 'S').rect(25, 1, 26, 2, 'S').outline();
    const handle = part().arc(11.5, 10, 6.5, 4, 180, 360, 'S', 2).outline();
    const feet = part().rect(5, 24, 7, 25, 'K').rect(20, 24, 22, 25, 'K');
    const body = part().rrect(3, 10, 24, 23, 2, 'R').outline();
    body.shade('R', 'U').rect(4, 23, 23, 23, 'U').rect(5, 11, 13, 11, 'M');
    body.circ(9.5, 17, 5.2, 'K').circ(9.5, 17, 4.2, 'S').where((x, y) => body.get(x, y) === 'S' && x % 2 === 0 && y % 2 === 0, 'K');
    body.rect(16, 12, 23, 16, 'K').rect(17, 13, 22, 15, 'W').rect(20, 13, 20, 15, 'R').px('S', [17, 15], [18, 15], [22, 15], [22, 14]);
    body.rows(15, 18, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']).rows(19, 18, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']);
    return s.draw(feet).draw(handle).draw(aerial).draw(body);
  }],

  ['headphones', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 3 });
    const band = part().arc(13.5, 15, 9.5, 12, 180, 360, 'P', 3).outline();
    band.edge('P', 'V', 'br', { against: 'K' }).px('M', [8, 5], [9, 4], [10, 4], [11, 3]);
    const cups = part().rrect(2, 13, 6, 25, 2, 'P').rect(7, 15, 9, 23, 'S').mirror(13.5).outline();
    cups.shade('P', 'V').shade('S', 'V').px('M', [3, 15], [3, 16], [21, 15], [21, 16]).px('W', [7, 16], [18, 16]);
    const note = part().rows(9, 7, ['...RRRRRR', '...RRRRRR', '...R....R', '...R....R', '...R....R', '.RRR..RRR', 'RRRR.RRRR', 'RRRR.RRRR', '.RR...RR.']);
    return s.draw(note).draw(band).draw(cups);
  }],

  ['megaphone', () => {
    const s = scene(S, S, 'Y').dots('W', 7, 6, { x0: 2, y0: 2 });
    const mouth = part().rect(2, 11, 5, 16, 'S').outline();
    mouth.rect(2, 15, 5, 16, 'V').px('W', [2, 11], [3, 11]);
    const grip = part().rect(9, 18, 11, 25, 'S').outline();
    grip.rect(11, 18, 11, 25, 'V');
    const cone = part().poly([[6, 11], [19, 5], [19, 22], [6, 16]], 'R').outline();
    cone.edge('R', 'U', 'b', { against: 'K' }).rect(10, 3, 12, 24, '.').where((x, y) => x >= 10 && x <= 12 && cone.get(x - 3, y) && cone.get(x + 3, y) && cone.get(x - 3, y) !== 'K', 'W');
    const bell = part().ell(21, 13.5, 3.2, 11, 'W').outline();
    bell.shade('W', 'S').ell(21, 13.5, 1.7, 8.6, 'U').ell(21.4, 13.5, 0.9, 6, 'K');
    s.px('Y', [23, 2], [23, 26]).px('O', [25, 6], [26, 5], [27, 4], [26, 13], [27, 13], [26, 14], [27, 14], [25, 21], [26, 22], [27, 23]);
    return s.draw(mouth).draw(grip).draw(cone).draw(bell);
  }],

  ['tin can telephone', () => {
    const s = scene(S, S, 'P');
    const a = tinCan(3, 2, 'R');
    const b = tinCan(3, 2, 'G').flipX().shift(0, 13);
    const both = part().draw(a).draw(b);
    s.dots('M', 5, 5, { x0: 1, y0: 1 });
    s.curve([14, 7], [25, 6], [16, 14], 'W').curve([16, 14], [5, 21], [13, 20], 'W');
    return s.draw(both);
  }],

  ['mobile phone', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 3, y0: 3 });
    s.px('W', [4, 10], [3, 11], [3, 12], [3, 13], [3, 14], [3, 15], [3, 16], [4, 17], [2, 7], [1, 8], [1, 9], [0, 10], [0, 11], [0, 12], [0, 13], [0, 14], [0, 15], [0, 16], [0, 17], [1, 18], [1, 19], [2, 20]).mirror(13.5);
    const ph = part().rrect(7, 2, 20, 25, 2, 'V').outline();
    ph.rect(8, 4, 19, 21, 'C').rect(12, 3, 15, 3, 'S').rect(13, 23, 14, 24, 'S');
    const cols = ['R', 'Y', 'G', 'W', 'G', 'R', 'Y', 'W', 'R', 'W', 'Y', 'G'];
    cols.forEach((c, i) => { const x = 9 + (i % 3) * 4, y = 6 + Math.floor(i / 3) * 4; ph.rect(x, y, x + 1, y + 1, c); });
    return s.draw(ph);
  }],

  ['satellite dish', () => {
    const s = scene(S, S, 'B').band(23, 27, 'R').band(23, 23, 'K');
    s.where((x, y) => y > 23 && ((y === 25 && true) || (x + (y > 25 ? 2 : 0)) % 5 === 0), 'U');
    s.arc(19, 5, 4, 4, -95, 5, 'Y').arc(19, 5, 7.2, 7.2, -44, 6, 'Y');
    const post = part().rect(9, 16, 11, 22, 'S').rect(6, 21, 14, 22, 'S').outline();
    post.rect(11, 16, 11, 20, 'V').rect(6, 22, 14, 22, 'V');
    const back = rell(part(), 10, 14, 10, 5.2, 45, 'S').outline();
    back.edge('S', 'V', 'br', { against: 'K' });
    const face = rell(part(), 11.5, 12.5, 10, 5.2, 45, 'W').outline();
    face.edge('W', 'S', 'br', { against: 'K' });
    rell(face, 12.5, 13.5, 6.5, 2.8, 45, 'S');
    rell(face, 11.3, 12.3, 6.5, 2.8, 45, 'W');
    face.line(12, 12, 18, 6, 'K');
    const ball = part().circ(18.5, 5.5, 1.2, 'R').outline();
    const all = part().draw(back).draw(face).draw(ball).draw(post);
    s.sprinkle('W', 7, 5, { only: 'B', avoid: all, clear: 2, y1: 21 });
    return s.draw(post).draw(back).draw(face).draw(ball);
  }],

  ['satellite', () => {
    const s = scene(S, S, 'V');
    s.circ(13.5, 44, 21, 'C').ell(6, 27, 5, 2.6, 'G').ell(20, 26, 3.5, 1.5, 'G').rect(11, 24, 15, 24, 'W').rect(22, 27, 26, 27, 'W');
    const strut = part().rect(8, 12, 19, 13, 'S');
    const panels = part().rect(1, 8, 7, 17, 'B').mirror(13.5).outline();
    panels.rect(4, 8, 4, 17, 'C').rect(1, 11, 7, 11, 'C').rect(1, 14, 7, 14, 'C').mirror(13.5);
    panels.px('W', [1, 8], [2, 8], [1, 9], [20, 8], [21, 8], [20, 9]);
    const dish = part().ell(13.5, 3, 4, 1.8, 'W').rect(13, 4, 14, 7, 'S').outline();
    dish.px('S', [15, 4], [16, 4], [17, 3], [14, 4]);
    const body = part().rrect(11, 7, 16, 18, 1, 'Y').rect(12, 19, 15, 20, 'S').outline();
    body.shade('Y', 'O').rect(11, 10, 16, 10, 'O').circ(13.5, 14, 1.6, 'K').px('C', [13, 13]).px('W', [11, 8], [12, 8]);
    const all = part().draw(panels).draw(dish).draw(body);
    s.sprinkle('W', 9, 11, { only: 'V', avoid: all, clear: 1 }).twinkle(4, 3, 'W').twinkle(23, 21, 'W');
    return s.draw(strut).draw(panels).draw(dish).draw(body);
  }],

  ['television', () => {
    const s = scene(S, S, 'G').dots('D', 6, 5, { x0: 2, y0: 2 }).band(25, 27, 'D');
    const ears = part().line(13, 7, 8, 2, 'K').line(14, 7, 19, 2, 'K').rect(11, 7, 16, 7, 'K');
    ears.rows(6, 0, ['.K.', 'KYK', '.K.']).rows(19, 0, ['.K.', 'KYK', '.K.']);
    const legs = part().rect(6, 24, 7, 26, 'K').rect(20, 24, 21, 26, 'K').px('K', [5, 26], [22, 26]);
    const tv = part().rrect(3, 9, 24, 23, 2, 'A').outline();
    tv.shade('A', 'N').rect(4, 23, 23, 23, 'N').px('W', [4, 10], [5, 10], [4, 11]);
    tv.rrect(4, 10, 17, 22, 2, 'K').rrect(5, 11, 16, 21, 1, 'C');
    tv.px('W', [6, 12], [7, 12], [6, 13], [8, 12], [6, 14], [15, 20], [14, 20], [15, 19]);
    tv.rect(8, 14, 8, 16, 'K').rect(13, 14, 13, 16, 'K').px('K', [9, 18], [10, 19], [11, 19], [12, 18]);
    tv.rows(19, 10, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']).rows(19, 15, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']);
    tv.rect(20, 21, 22, 21, 'K');
    return s.draw(ears).draw(legs).draw(tv);
  }],

  ['binoculars', () => {
    const s = scene(S, S, 'O').dots('Y', 7, 7, { x0: 0, y0: 3 });
    const b = part().rect(5, 2, 9, 4, 'S').rect(4, 5, 10, 12, 'V').rrect(2, 11, 11, 21, 2, 'V').ell(6.5, 21, 5, 4, 'S');
    b.rect(11, 8, 13, 14, 'V').rect(12, 5, 13, 7, 'Y').mirror(13.5).outline();
    b.rect(4, 12, 10, 12, 'K').rect(5, 6, 5, 10, 'B').rect(3, 14, 3, 18, 'B').rect(18, 6, 18, 10, 'B').rect(17, 14, 17, 18, 'B');
    b.rect(11, 11, 16, 11, 'K').px('O', [12, 7], [13, 7], [14, 7], [15, 7], [15, 6], [15, 5]).px('W', [5, 2], [6, 2], [18, 2], [19, 2]);
    for (const cx of [6.5, 20.5]) {
      b.ell(cx, 21, 5, 4, 'S').ell(cx, 21, 3.7, 2.8, 'K').ell(cx, 21, 3, 2.1, 'C');
      b.px('W', [cx - 1.5, 20], [cx - 0.5, 20], [cx - 2.5, 21]).px('B', [cx + 1.5, 22], [cx + 0.5, 22], [cx + 2.5, 21], [cx - 0.5, 22]);
    }
    return s.draw(b);
  }],

  ['telescope', () => {
    const s = scene(S, S, 'V').ell(13.5, 30, 20, 6, 'G');
    s.circ(4.5, 5.5, 3.6, 'Y').circ(6.3, 4.3, 3.2, 'V');
    const legs = part().line(13, 15, 7, 25, 'N', 2).line(14, 15, 20, 25, 'N', 2).rect(13, 15, 14, 25, 'N').outline();
    legs.rect(12, 13, 15, 15, 'S');
    const tube = part();
    bar(tube, 3.5, 21.5, 8, 17, 1.1, 'S');
    bar(tube, 7, 18, 19.5, 5.5, 2.4, 'W');
    bar(tube, 7.5, 17.5, 9, 16, 3, 'Y');
    bar(tube, 18.5, 6.5, 22.5, 2.5, 3.3, 'W');
    bar(tube, 18, 7, 19.5, 5.5, 3.3, 'Y');
    tube.outline();
    tube.edge('W', 'S', 'br', { against: 'K' }).edge('Y', 'N', 'br', { against: 'K' });
    const all = part().draw(legs).draw(tube);
    s.sprinkle('W', 8, 2, { only: 'V', avoid: all, clear: 2 }).twinkle(24, 13, 'W').twinkle(12, 3, 'W');
    return s.draw(legs).draw(tube);
  }],

  ['periscope', () => {
    const s = scene(S, S, 'C').cloud(4, 9, 8, 'W').cloud(23, 15, 8, 'W').band(19, 27, 'B');
    s.where((x, y) => y === 18 && x % 4 < 2, 'B');
    const tube = part().rect(10, 6, 16, 24, 'Y').rrect(10, 3, 20, 10, 2, 'Y').outline();
    tube.shade('Y', 'O').rect(10, 13, 16, 14, 'S').rect(16, 13, 16, 14, 'V').px('W', [11, 4], [12, 4], [11, 5]);
    const lens = part().ell(20.5, 6.5, 2.2, 3.6, 'S').outline();
    lens.ell(20.8, 6.5, 1.2, 2.5, 'C').px('W', [20, 5]);
    s.draw(tube).draw(lens);
    s.rect(7, 22, 19, 25, 'B').ell(13, 27, 11, 2.6, 'V');
    s.arc(13, 21.2, 5.6, 1.7, -10, 190, 'W');
    s.px('W', [2, 22], [3, 22], [4, 22], [22, 23], [23, 23], [24, 23], [25, 21], [1, 25], [2, 25]);
    return s;
  }],

  ['torch', () => {
    const s = scene(S, S, 'V');
    s.poly([[19, 8], [27, 1], [27, 26], [19, 19]], 'Y').poly([[19, 11], [27, 8], [27, 19], [19, 16]], 'W');
    const t = part().rect(1, 10, 11, 17, 'R').poly([[11, 10], [14, 8], [18, 8], [18, 19], [14, 19], [11, 17]], 'S').rect(5, 8, 8, 9, 'Y').outline();
    t.edge('R', 'U', 'b', { against: 'K', depth: 2 }).edge('S', 'V', 'b', { against: 'K', depth: 2 });
    t.rect(2, 11, 10, 11, 'M').rect(12, 10, 17, 10, 'W').px('W', [14, 9], [15, 9], [16, 9], [17, 9]);
    t.rect(1, 10, 1, 17, 'S').px('V', [1, 16], [1, 17]).rect(3, 12, 3, 17, 'U').rect(5, 12, 5, 17, 'U');
    t.rect(11, 10, 11, 17, 'K').rect(18, 8, 18, 19, 'W').rect(19, 9, 19, 18, 'W').px('Y', [19, 8], [19, 19]);
    s.sprinkle('W', 6, 3, { only: 'V', avoid: t, clear: 2 });
    return s.draw(t);
  }],

  ['light bulb', () => {
    const s = scene(S, S, 'P');
    s.px('Y', [3, 2], [2, 1], [4, 3], [0, 10], [1, 10], [2, 10], [3, 19], [2, 20], [4, 18], [1, 21], [1, 0]).mirror(13.5);
    const b = part().circ(13.5, 10.5, 8, 'Y').poly([[8, 14], [19, 14], [17, 20], [10, 20]], 'Y').rect(10, 21, 17, 24, 'S').rect(12, 25, 15, 25, 'K').outline();
    b.shade('Y', 'O').rect(10, 22, 17, 22, 'V').rect(10, 24, 17, 24, 'V').px('W', [10, 21], [11, 21], [10, 23]);
    b.px('W', [9, 6], [10, 5], [11, 4], [9, 7], [10, 6], [8, 8]);
    b.face(13.5, 11, { gap: 5, eyes: 'tall', mouth: 'smile', blush: 'M' });
    return s.draw(b);
  }],

  ['keys', () => {
    const s = scene(S, S, 'B');
    const key = (px, py, deg, len, bow, shaft, sign) => {
      const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
      const uv = (x, y) => [(x - px) * co + (y - py) * si, -(x - px) * si + (y - py) * co];
      const k = part();
      k.where((x, y) => { const [u, v] = uv(x, y); return u >= 5 && u <= len && Math.abs(v) <= 0.95; }, shaft);
      k.where((x, y) => { const [u, v] = uv(x, y), w = v * sign; return w > 0.9 && w <= 3.1 && ((u >= len - 4.7 && u <= len - 3.1) || (u >= len - 1.7 && u <= len)); }, shaft);
      k.where((x, y) => { const [u, v] = uv(x, y); return (u - 2.9) ** 2 + v ** 2 <= 3.3 ** 2; }, bow);
      k.outline();
      k.where((x, y) => { const [u, v] = uv(x, y); return (u - 1.7) ** 2 + v ** 2 <= 1.1 ** 2; }, 'K');
      return k;
    };
    const ring = part().circ(13.5, 5.5, 4.6, 'S').outline();
    ring.circ(13.5, 5.5, 3.1, 'K').circ(13.5, 5.5, 2.1, 'B').px('W', [10, 4], [11, 3], [10, 5]).px('V', [17, 6], [17, 7], [16, 8]);
    const kl = key(10.6, 8.9, 130, 13, 'S', 'S', 1);
    kl.edge('S', 'V', 'br', { against: 'K' });
    const kr = key(16.4, 8.9, 50, 13, 'R', 'S', -1);
    kr.edge('R', 'U', 'br', { against: 'K' }).edge('S', 'V', 'br', { against: 'K' });
    const km = key(13.5, 10, 90, 15, 'Y', 'Y', -1);
    km.edge('Y', 'O', 'br', { against: 'K' }).px('W', [11, 12], [12, 11]);
    const all = part().draw(ring).draw(kl).draw(kr).draw(km);
    s.sprinkle('W', 7, 6, { only: 'B', avoid: all, clear: 2 }).twinkle(3, 3, 'W').twinkle(24, 24, 'W');
    return s.draw(ring).draw(kl).draw(kr).draw(km);
  }],

  ['door', () => {
    const s = scene(S, S, 'A').band(26, 27, 'S').band(26, 26, 'K');
    s.rows(0, 3, ['NN']).rows(24, 5, ['NNN']).rows(0, 13, ['NNN']).rows(25, 14, ['NNN']).rows(1, 21, ['NN']).rows(25, 22, ['NN']).rows(1, 8, ['N']).rows(26, 9, ['N']);
    const frame = part().rect(4, 10, 23, 25, 'S').ell(13.5, 10, 9.5, 8.4, 'S').outline();
    frame.edge('S', 'V', 'r', { against: 'K' }).px('K', [4, 14], [5, 14], [4, 20], [5, 20], [22, 14], [23, 14], [22, 20], [23, 20], [13, 2], [14, 2], [13, 3], [14, 3], [7, 5], [8, 6], [20, 5], [19, 6]);
    const door = part().rect(6, 11, 21, 25, 'R').ell(13.5, 11, 7.5, 6.4, 'R').outline();
    door.shade('R', 'U').rect(10, 5, 10, 25, 'U').rect(17, 5, 17, 25, 'U');
    door.rect(6, 12, 8, 12, 'S').rect(6, 22, 8, 22, 'S').px('K', [9, 12], [9, 22], [6, 13], [7, 13], [8, 13], [6, 23], [7, 23], [8, 23]);
    door.rrect(11, 11, 16, 21, 2, 'K').rrect(12, 12, 15, 20, 1, 'Y').rect(15, 13, 15, 19, 'O').rect(12, 20, 15, 20, 'O');
    door.rows(12, 14, ['.KK.', 'KKKK', '.KK.', '.KK.', 'KKKK']);
    return s.draw(frame).draw(door);
  }],

  ['sunglasses', () => {
    const s = scene(S, S, 'C').band(20, 27, 'A').cloud(6, 5, 9, 'W');
    s.circ(22.5, 3.5, 2.8, 'Y').px('Y', [18, 3], [17, 3], [19, 7], [18, 8], [26, 7], [27, 8], [22, 0]);
    s.ell(13.5, 22.5, 11.5, 1.6, 'N').px('N', [2, 25], [8, 26], [20, 25], [25, 26], [14, 26]);
    const g = part().rrect(2, 7, 12, 19, 4, 'R').rect(2, 7, 12, 11, 'R').mirror(13.5).rect(12, 9, 15, 10, 'R').rect(0, 8, 2, 9, 'R').rect(25, 8, 27, 9, 'R').outline();
    g.edge('R', 'U', 'b', { against: 'K' });
    for (const ox of [0, 13]) {
      g.rrect(3 + ox, 8, 11 + ox, 18, 3, 'V').rect(3 + ox, 8, 11 + ox, 10, 'V');
      g.where((x, y) => g.get(x, y) === 'V' && x >= 3 + ox && x <= 11 + ox && [16, 17, 20].includes(x - ox + y), 'B');
      g.px('W', [4 + ox, 9], [5 + ox, 9], [4 + ox, 10]);
    }
    return s.draw(g);
  }],

  ['loudspeaker', () => {
    const s = scene(S, S, 'P');
    s.px('W', [4, 11], [3, 12], [3, 13], [3, 14], [3, 15], [3, 16], [4, 17], [2, 8], [1, 9], [1, 10], [0, 11], [0, 12], [0, 13], [0, 14], [0, 15], [0, 16], [0, 17], [1, 18], [1, 19], [2, 20]).mirror(13.5);
    s.px('M', [2, 3], [3, 24], [1, 25]).mirror(13.5);
    const c = part().rrect(6, 2, 21, 24, 1, 'N').rect(7, 25, 9, 25, 'K').rect(18, 25, 20, 25, 'K').outline();
    c.rect(7, 2, 20, 2, 'A').rect(6, 3, 6, 23, 'A');
    c.circ(13.5, 6.5, 3, 'K').circ(13.5, 6.5, 2, 'S').px('W', [12, 5], [13, 5]).px('V', [14, 8], [15, 7], [13, 8]);
    c.circ(13.5, 16.5, 6.5, 'K').circ(13.5, 16.5, 5.5, 'S').circ(13.5, 16.5, 3.7, 'V').circ(13.5, 16.5, 2.3, 'K');
    c.px('W', [9, 14], [10, 13], [11, 12], [9, 15], [13, 15]).px('A', [8, 4], [19, 4], [8, 22], [19, 22]);
    return s.draw(c);
  }],
];
