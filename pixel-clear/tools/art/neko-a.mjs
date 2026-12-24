// Neko (Life in the Corner), first half: good places to hide. 36 x 36. Every Neko comes from corner-kit.mjs.
import { scene, layer } from './draw.mjs';
import { mid } from './corner-kit.mjs';

const S = 36;
const part = () => layer(S, S);

// Everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Neko from the kit, with the middle on column cx and the ear tips on row y; whatever is hiding the rest goes in front.
const head = (cx, y) => { const n = mid('neko', { arms: 'none' }); return part().draw(n, cx - n.cx, y); };
// A white-toed paw hanging over an edge, 5 wide.
const paw = (l, x, y) => l.rows(x, y, ['.KKK.', 'KWWWK', 'KWWWK', 'KSWSK', '.KKK.']);

export const pictures = [
  ['cardboard box with ears', () => {
    const s = scene(S, S, 'C');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x, 25, 'W');
    s.band(26, 26, 'K').band(27, 35, 'G').dots('D', 6, 3, { y0: 28 });
    const inside = part().poly([[8, 14], [27, 14], [29, 18], [6, 18]], 'N').outline();
    const ears = head(18, 6);
    const flaps = part().poly([[6, 17], [1, 11], [1, 15], [6, 22]], 'A').poly([[29, 17], [34, 11], [34, 15], [29, 22]], 'A').outline().shade('A');
    const box = part().rect(6, 18, 29, 32, 'A').outline().shade('A', 'N', { depth: 2 });
    box.rect(16, 18, 19, 23, 'Y').rect(19, 18, 19, 23, 'O').px('Y', [16, 24], [18, 24]).rows(8, 23, ['.M.M.', 'MMMMM', 'MMMMM', '.MMM.', '..M..']).rect(7, 18, 14, 18, 'W');
    return s.draw(inside).draw(ears).draw(flaps).draw(box);
  }],

  ['neko in a plant pot', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => y < 28 && (x + y) % 8 === 0 && y % 4 < 2, 'W');
    s.band(28, 28, 'K').band(29, 35, 'W').rect(0, 32, 35, 32, 'S');
    const leaf = (x0, y0, x1, y1) => {
      const l = part(), dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy);
      l.where((x, y) => { const t = ((x - x0) * dx + (y - y0) * dy) / (n * n), d = Math.abs((x - x0) * dy - (y - y0) * dx) / n; return t >= 0 && t <= 1 && d <= 3.6 * Math.sin(Math.PI * t ** 0.8) + 0.3; }, 'G');
      return l.outline().shade('G').line(x0, y0, x0 + dx * 0.8, y0 + dy * 0.8, 'D');
    };
    for (const p of [[16, 20, 11, 1], [19, 20, 25, 1], [12, 22, 1, 8], [23, 22, 34, 8], [11, 22, 0, 17], [24, 22, 35, 17]]) s.draw(leaf(...p));
    s.draw(head(18, 7));
    const pot = part().rect(6, 20, 30, 23, 'B').poly([[8, 24], [28, 24], [25, 33], [11, 33]], 'B').outline();
    pot.rect(7, 24, 29, 24, 'K').shade('B', 'V', { depth: 2 }).rect(7, 20, 15, 20, 'C').where((x, y) => pot.get(x, y) === 'B' && y >= 27 && y <= 29 && (x + (y === 28 ? 0 : 2)) % 4 === 0, 'Y').glint(11, 25, 'C');
    s.draw(pot);
    return paw(paw(s, 11, 18), 21, 18);
  }],

  ['ball of string', () => {
    const s = scene(S, S, 'V');
    s.where((x, y) => y < 25 && x % 7 === 3 && y % 6 === 2, 'P').band(25, 25, 'K').band(26, 35, 'N').rect(0, 30, 35, 30, 'K').px('A', [3, 28], [4, 28], [5, 28], [27, 33], [28, 33], [29, 33], [8, 33], [9, 33]);
    const t = part().curve([20, 29], [30, 34], [33, 29], 'M', 2).curve([33, 29], [34, 24], [30, 25], 'M', 2).outline();
    const b = part().circ(16, 16, 13.4, 'M').outline();
    b.swap('M', 'R', (x, y) => Math.hypot(x - 13, y - 13) > 13.2);
    // three bundles of winding, each curving its own way, with a dark line between the bundles
    b.where((x, y) => {
      if (!'MR'.includes(b.get(x, y) ?? '.')) return false;
      const d = Math.hypot(x - 38, y - 36);
      if (d > 22 && d < 32) return d % 3.33 < 1 || d < 23 || d > 31;
      return d >= 32 ? Math.hypot(x - 32, y + 8) % 4 < 1 : Math.hypot(x - 8, y - 40) % 4 < 1;
    }, 'U');
    b.where((x, y) => b.get(x, y) === 'M' && Math.hypot(x - 9, y - 9) < 2.1, 'W');
    return s.draw(t).draw(b).twinkle(32, 5, 'Y', 1).twinkle(3, 3, 'Y', 1);
  }],

  ['fish-shaped biscuit tin', () => {
    const s = scene(S, S, 'Y');
    s.checker(0, 24, 4, 'Y', 'W').band(25, 25, 'K').band(26, 35, 'R').where((x, y) => y > 26 && (x + y) % 6 === 0, 'U');
    // the tin, a fish from the side, with its lid tipped up
    const tin = part().ell(14, 23, 12.5, 7.5, 'B').poly([[24, 23], [33, 17], [33, 30]], 'B').outline();
    tin.shade('B', 'V', { depth: 2 }).ell(6, 22, 1.5, 1.5, 'W').px('K', [6, 22], [6, 23], [5, 22]).line(3, 26, 6, 26, 'K');
    for (const [x, y] of [[13, 22], [17, 22], [21, 22], [15, 25], [19, 25], [13, 28], [17, 28]]) tin.px('C', [x - 1, y], [x, y + 1], [x + 1, y]);
    tin.line(10, 21, 10, 28, 'V').line(28, 22, 31, 20, 'C').line(28, 25, 31, 27, 'C');
    const hole = part().ell(14, 17.5, 10.5, 2.6, 'K');
    const biscuit = (x, y) => part().circ(x, y, 3.3, 'A').outline().shade('A').px('N', [x - 1, y - 1], [x + 1, y]);
    const lid = part().where((x, y) => { const u = (x - 15) * 0.94 - (y - 7) * 0.34, v = (x - 15) * 0.34 + (y - 7) * 0.94; return (u / 13) ** 2 + (v / 3.3) ** 2 <= 1; }, 'C').outline().shade('C', 'B');
    lid.where((x, y) => lid.get(x, y) === 'C' && (x + 2 * y) % 7 === 0, 'W');
    s.draw(part().circ(13, 3.5, 1.7, 'R').outline());
    s.draw(tin).draw(hole).draw(biscuit(9, 16)).draw(biscuit(19, 16)).draw(biscuit(14, 15)).draw(lid);
    return s;
  }],

  ['paper bag with a tail', () => {
    const s = scene(S, S, 'G');
    s.where((x, y) => y < 22 && (x * 3 + y * 5) % 23 === 0, 'Y').band(22, 22, 'K').band(23, 35, 'C').where((x, y) => y > 23 && (x - y + 36) % 8 < 2, 'B');
    const tail = part(); 
    tail.curve([23, 24], [35, 29], [31, 9], 'N', 5).outline();
    tail.edge('N', 'O', 'l', { against: 'K' });
    const bag = part().poly([[3, 13], [21, 10], [23, 30], [4, 30]], 'A').outline();
    const mouth = part().poly([[21, 10], [25, 14], [25, 28], [23, 30], [20, 28], [19, 14]], 'N').outline();
    bag.shade('A', 'N', { depth: 2 }).line(4, 21, 18, 19, 'N').line(6, 15, 9, 20, 'N').line(12, 13, 14, 18, 'W').line(8, 24, 6, 28, 'N').line(13, 23, 16, 27, 'N').line(5, 14, 16, 12, 'W');
    mouth.poly([[21, 14], [23, 15], [24, 26], [22, 28]], 'K');
    return s.draw(bag).draw(mouth).draw(tail);
  }],

  ['neko behind the curtain', () => {
    const s = scene(S, S, 'A');
    s.band(28, 28, 'K').band(29, 35, 'N').px('A', [2, 31], [3, 31], [4, 31], [8, 33], [9, 33], [10, 33]);
    s.draw(part().rect(1, 5, 15, 25, 'C').rect(1, 21, 15, 25, 'G').outline().px('W', [3, 7], [4, 7], [5, 7], [4, 6]));
    s.draw(head(12, 7));
    const feet = part().rrect(16, 28, 22, 33, 2, 'W').rrect(25, 28, 31, 33, 2, 'W').outline();
    feet.rect(16, 32, 22, 33, 'W').rect(25, 32, 31, 33, 'W').px('K', [18, 33], [20, 33], [27, 33], [29, 33], [16, 33], [22, 33], [25, 33], [31, 33], [18, 32], [20, 32], [27, 32], [29, 32]);
    s.draw(feet);
    const c = part().poly([[17, 4], [34, 4], [34, 29], [12, 29], [14, 18]], 'P').outline();
    for (const x of [20, 25, 30]) c.curve([x, 5], [x, 18], [x - 2, 28], 'V');
    c.shade('P', 'V', { sides: 'r', against: 'K' });
    for (const [x, y] of [[17, 10], [23, 7], [28, 11], [33, 8], [17, 21], [22, 15], [27, 19], [32, 16], [21, 24], [32, 23], [26, 25]]) c.where((a, b) => c.get(a, b) === 'P' && Math.abs(a - x) + Math.abs(b - y) <= 1, 'Y');
    c.where((x, y) => c.get(x, y) !== null && c.get(x, y) !== 'K' && y > 27, 'M');
    s.draw(c).draw(part().rect(1, 1, 34, 2, 'Y').outline());
    return paw(s, 12, 21);
  }],

  ['cat tree', () => {
    const s = scene(S, S, 'P');
    s.where((x, y) => y < 30 && x % 6 === 0 && y % 6 < 2, 'M').band(30, 30, 'K').band(31, 35, 'Y');
    // rope-wound post, carpeted base, a bed on top and a den with someone in it
    const post = part().rect(6, 6, 11, 31, 'A').outline();
    post.where((x, y) => post.get(x, y) === 'A' && (y * 2 + x) % 6 < 2, 'N');
    const bed = part().rrect(2, 3, 26, 7, 2, 'C').outline().shade('C', 'B', { depth: 2 }).rect(4, 3, 23, 3, 'W').rect(3, 4, 24, 4, 'W');
    const shelf = part().rrect(2, 18, 17, 20, 1, 'C').outline().shade('C').rect(3, 18, 8, 18, 'W');
    const den = part().rrect(15, 18, 33, 31, 3, 'C').outline().shade('C', 'B', { depth: 2 }).circ(24, 25, 5.4, 'K').rect(18, 19, 23, 19, 'W');
    for (const x of [20, 25]) den.rect(x, 23, x + 2, 26, 'W').rect(x + 1, 24, x + 1, 26, 'K');
    s.draw(post).draw(shelf).draw(den).draw(bed).draw(part().rect(2, 31, 33, 33, 'C').outline().shade('C').rect(3, 31, 12, 31, 'W'));
    // the dangling toy
    s.line(22, 9, 22, 11, 'K');
    return s.draw(part().circ(22, 13.5, 2.4, 'R').outline().px('W', [21, 12], [21, 13]));
  }],

  ['feather on a stick', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => (x + y) % 9 < 3, 'A');
    const stick = part(); capsule(stick, 3, 32, 13, 4, 1.4, 'N').outline();
    stick.where((x, y) => stick.get(x, y) === 'N' && y > 23, 'B').px('A', [12, 5], [11, 8], [10, 11], [9, 14], [8, 17]).px('C', [5, 25], [4, 28]);
    s.draw(stick).curve([13, 2], [24, -2], [24, 6], 'K');
    // a long soft plume: `bend` bows the quill, and barbs slant off it
    const plume = (x0, y0, x1, y1, bend, w, c, lo, quill) => {
      const l = part(), dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy);
      const at = (x, y) => { const u = ((x - x0) * dx + (y - y0) * dy) / (n * n); return [u, ((x - x0) * dy - (y - y0) * dx) / n - bend * Math.sin(Math.PI * u)]; };
      l.where((x, y) => { const [u, d] = at(x, y); return u >= 0 && u <= 1 && Math.abs(d) <= w * Math.sin(Math.PI * u ** 1.25) ** 0.8 + 0.3; }, c);
      l.outline().where((x, y) => { const [u, d] = at(x, y); return l.get(x, y) === c && (((Math.round(u * n - Math.abs(d))) % 5) + 5) % 5 === 0; }, lo).shade(c, lo, { against: 'K' });
      return l.where((x, y) => { const [u, d] = at(x, y); return l.get(x, y) !== null && l.get(x, y) !== 'K' && u < 0.86 && Math.abs(d) < 0.55; }, quill);
    };
    s.draw(plume(23, 10, 11, 27, 1, 3.4, 'C', 'B', 'B')).draw(plume(25, 10, 33, 28, -1, 3.2, 'G', 'D', 'D'));
    s.draw(plume(24, 10, 23, 34, -1.5, 4.2, 'M', 'R', 'W'));
    const bell = part().circ(24, 8, 3.6, 'Y').outline().shade('Y', 'N', { against: 'K' });
    return s.draw(bell.rect(21, 9, 27, 9, 'N').rect(24, 10, 24, 11, 'K').glint(22, 6));
  }],

  ['hiding in the bookcase', () => {
    const s = scene(S, S, 'D');
    s.where((x, y) => y % 6 === 2 && x % 6 === 2, 'G').band(33, 35, 'A');
    const c = part().rect(2, 2, 33, 33, 'N').outline().rect(4, 4, 31, 12, 'K').rect(4, 15, 31, 23, 'K').rect(4, 26, 31, 32, 'K');
    c.rect(2, 2, 33, 2, 'A').rect(4, 13, 31, 13, 'A').rect(4, 24, 31, 24, 'A').rect(2, 3, 2, 32, 'A');
    // books: left edge, width, top, base, colour, shadow
    const books = (list, base) => { for (const [x, w, y, col, lo] of list) { c.rect(x, y, x + w - 1, base, col).rect(x + w - 1, y, x + w - 1, base, lo); if (w > 2) c.rect(x, y + 2, x + w - 1, y + 2, 'Y'); } };
    books([[4, 4, 5, 'R', 'V'], [9, 3, 7, 'C', 'B'], [13, 4, 5, 'Y', 'O'], [18, 3, 6, 'B', 'V'], [22, 4, 7, 'R', 'V'], [27, 5, 5, 'C', 'B']], 12);
    books([[4, 4, 16, 'B', 'V'], [9, 2, 17, 'Y', 'O'], [26, 2, 17, 'C', 'B'], [29, 3, 16, 'R', 'V']], 23);
    books([[4, 3, 28, 'Y', 'O'], [8, 4, 27, 'R', 'V'], [21, 4, 27, 'B', 'V'], [26, 2, 28, 'R', 'V'], [29, 3, 27, 'Y', 'O']], 32);
    c.rect(13, 30, 19, 32, 'C').rect(13, 32, 19, 32, 'B').rect(13, 27, 18, 28, 'W').rect(13, 29, 19, 29, 'K');
    // two eyes in the gap
    for (const x of [12, 19]) c.rrect(x, 17, x + 4, 21, 1, 'W').rect(x + 2, 18, x + 2, 20, 'K').px('W', [x + 1, 18]);
    return s.draw(c);
  }],

  ['neko in a teacup', () => {
    const s = scene(S, S, 'G');
    s.where((x, y) => y < 27 && (x % 8 < 4) !== (y % 8 < 4), 'Y').band(27, 27, 'K').band(28, 35, 'N').px('Y', [0, 30], [1, 30], [2, 30], [32, 34], [33, 34], [34, 34]);
    s.draw(part().ell(17, 31.5, 15.5, 2.4, 'W').outline().shade('W', 'S', { depth: 1 }));
    s.draw(part().arc(28, 21, 4.6, 4, -100, 110, 'W', 2.6).outline().shade('W'));
    s.draw(head(16, 4));
    const cup = part().where((x, y) => y >= 16 && y <= 31 && Math.abs(x - 16) <= 13 * Math.sqrt(Math.max(0, 1 - ((y - 16) / 17) ** 2.6)), 'W').outline();
    cup.shade('W', 'S', { depth: 2 }).where((x, y) => 'WS'.includes(cup.get(x, y) ?? '.') && y > 16 && y < 19, 'B');
    for (const x of [8, 16, 24]) cup.px('M', [x - 1, 23], [x + 1, 23], [x, 22], [x, 24]).px('Y', [x, 23]);
    cup.where((x, y) => 'WS'.includes(cup.get(x, y) ?? '.') && y === 27, 'B');
    s.draw(cup);
    return paw(paw(s, 8, 14), 20, 14);
  }],

  ['saucer of milk', () => {
    const s = scene(S, S, 'O');
    s.dots('Y', 6, 4, { x0: 2, y0: 1 });
    for (const [x, y] of [[0, 0], [28, 0], [0, 29], [28, 29]]) s.rect(x, y, x + 7, y + 6, 'O').rows(x, y + 1, ['..N.N..', 'N.N.N.N', 'N.....N', '..NNN..', '.NNNNN.', '.NN.NN.']);
    const dish = part().ell(17.5, 20, 15.6, 11, 'B').outline().shade('B', 'V', { depth: 2 }).ell(17.5, 19, 15.6, 10.6, 'C').ell(17.5, 19.5, 12, 7.8, 'K').ell(17.5, 19.8, 11.2, 7, 'W');
    dish.where((x, y) => dish.get(x, y) === 'C' && ((x - 16) / 15) ** 2 + ((y - 17) / 10) ** 2 > 1, 'B');
    const ring = (rx, ry) => { const o = part().ell(17.5, 19.8, rx, ry, 'S'), i = part().ell(17.5, 19.8, rx - 1, ry - 1, 'S'); dish.where((x, y) => o.get(x, y) && !i.get(x, y) && dish.get(x, y) === 'W', 'S'); };
    ring(8.6, 5.2); ring(4, 2.4);
    for (const [x, y] of [[4, 15], [4, 24], [31, 24], [31, 15], [10, 11], [25, 11], [10, 28], [25, 28]]) dish.rect(x, y, x + 1, y + 1, 'M');
    // the last drop, still falling
    const drop = part().rows(16, 2, ['.W..', '.WW.', 'WWWW', 'WWWS', '.SS.']).outline();
    return s.draw(dish).draw(drop);
  }],

  ['umbrella stand with whiskers', () => {
    const s = scene(S, S, 'G');
    s.where((x, y) => y < 29 && x % 8 === 3, 'D').band(29, 29, 'K').band(30, 35, 'A').rect(0, 33, 35, 33, 'N');
    // furled umbrellas: a crook on top, then the folded cloth
    const brolly = (x, lean, c, lo, hook) => {
      const l = part().poly([[x - 0.5, 9], [x + 0.5, 9], [x + 3 + lean, 25], [x - 3 + lean, 25]], c).outline().shade(c, lo).line(x, 11, x + lean, 25, lo);
      const h = part().rect(x, 2, x, 7, 'N').px('N', [x + hook, 1], [x + 2 * hook, 1], [x + 3 * hook, 1], [x + 4 * hook, 2], [x + 4 * hook, 3]).outline();
      return l.draw(h);
    };
    s.draw(brolly(5, 0, 'C', 'V', 1)).draw(brolly(18, 0, 'R', 'V', 1)).draw(brolly(31, 0, 'R', 'V', -1));
    s.draw(head(18, 11));
    for (const d of [-1, 1]) for (const [y0, y1] of [[18, 17], [20, 21]]) s.line(18 + d * 8, y0, 18 + d * 14, y1, 'W');
    const stand = part().rect(4, 24, 32, 33, 'B').outline().shade('B', 'V', { depth: 2 });
    stand.rect(4, 24, 30, 24, 'C').rect(4, 32, 30, 32, 'C').where((x, y) => x > 4 && x < 30 && Math.abs((x - 5) % 8 - 4) + Math.abs(y - 28) < 3, 'W');
    s.draw(stand);
    return paw(paw(s, 10, 22), 22, 22).swap('M', 'R').swap('S', 'W');
  }],

  ['warm radiator', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => y < 28 && y % 3 === 1 && (x + y) % 6 === 0, 'O').band(28, 28, 'K').band(29, 35, 'D').rect(0, 33, 35, 33, 'G');
    const rad = part();
    for (let x = 2; x < 33; x += 5) rad.rrect(x, 5, x + 3, 28, 1, 'W');
    rad.rrect(2, 4, 33, 7, 1, 'W').rect(3, 23, 32, 25, 'W').rect(3, 29, 4, 31, 'W').rect(28, 29, 29, 31, 'W').outline().edge('W', 'S', 'r', { against: 'K', depth: 1 });
    s.draw(rad);
    const sock = (x, c, d) => { const l = part().rect(x, 4, x + 4, 15, c).rrect(x, 13, x + 8, 17, 2, c).outline(); return l.rect(x, 4, x + 4, 5, d).rect(x, 8, x + 4, 8, d).rect(x, 11, x + 4, 11, d).rect(x + 7, 14, x + 8, 16, d); };
    s.draw(sock(4, 'R', 'W')).draw(sock(20, 'C', 'B'));
    // a plump cushion with a corner tuft at each end and a dent where someone sleeps
    const c = part().ell(17.5, 27, 9, 5.6, 'P').rect(10, 23, 25, 31, 'P').poly([[7, 21], [12, 23], [9, 27]], 'P').poly([[28, 21], [23, 23], [26, 27]], 'P').poly([[7, 33], [12, 31], [9, 27]], 'P').poly([[28, 33], [23, 31], [26, 27]], 'P').outline();
    c.shade('P', 'V').px('W', [10, 24], [11, 24], [10, 25]);
    for (const [x, y] of [[14, 25], [21, 25], [14, 30], [21, 30], [17, 27]]) c.rect(x, y, x + 1, y + 1, 'Y');
    return s.draw(c);
  }],

  ['neko under a hat', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 7, 9, 'W').cloud(31, 5, 8, 'W').band(27, 35, 'G').where((x, y) => y > 28 && (x * 5 + y * 3) % 17 === 0, 'D');
    const tail = part(); tail.curve([28, 29], [36, 26], [31, 14], 'N', 4).outline();
    tail.edge('N', 'O', 'l', { against: 'K' });
    s.draw(tail);
    s.draw(part().rrect(8, 20, 26, 30, 3, 'W').outline().shade('W', 'S').rect(8, 22, 26, 24, 'K'));
    const feet = part().rrect(7, 27, 13, 32, 2, 'W').rrect(20, 27, 26, 32, 2, 'W').outline();
    feet.rect(8, 31, 12, 32, 'W').rect(21, 31, 25, 32, 'W').px('K', [9, 32], [11, 32], [22, 32], [24, 32]);
    // straw hat: a pinched crown, a ribbon tied at the side, and a wide wavy brim
    const straw = (l) => l.outline().where((x, y) => l.get(x, y) === 'Y' && y % 3 === 0 && x % 4 < 2, 'A').where((x, y) => l.get(x, y) === 'Y' && y % 3 === 1 && (x + 2) % 4 < 2, 'A').edge('Y', 'N', 'br', { against: 'K' }).edge('A', 'N', 'br', { against: 'K' });
    const crown = straw(part().poly([[11, 3], [14, 2], [16, 4], [18, 4], [20, 2], [23, 3], [26, 18], [8, 18]], 'Y'));
    crown.where((x, y) => 'YAN'.includes(crown.get(x, y) ?? '.') && y > 11 && y < 16, 'B').where((x, y) => crown.get(x, y) === 'B' && y === 15, 'V');
    const brim = straw(part().where((x, y) => Math.abs(x - 17) <= 16 && Math.abs(y - (19.5 - ((x - 17) / 16) ** 2 * 3.5)) <= 3.2 * Math.sqrt(Math.max(0, 1 - ((x - 17) / 16.4) ** 2)) + 0.4, 'Y'));
    const bow = part().poly([[12, 13], [6, 9], [5, 14]], 'B').poly([[12, 13], [9, 18], [5, 17]], 'B').rect(11, 12, 12, 14, 'B').outline().shade('B');
    const hat = part().draw(crown).draw(brim).draw(bow);
    return s.draw(feet).draw(hat);
  }],

  ['toy fish on wheels', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => y < 27 && x % 6 < 2, 'W').band(27, 27, 'K').band(28, 35, 'B').where((x, y) => y > 28 && (x + (y % 4 < 2 ? 0 : 3)) % 6 === 0, 'C');
    s.curve([3, 19], [-1, 24], [2, 32], 'K').draw(part().circ(3, 32, 1.6, 'R').outline());
    const fin = part().poly([[12, 9], [18, 2], [23, 9]], 'R').outline().shade('R', 'N').line(17, 5, 16, 8, 'N');
    const tail = part().poly([[25, 16], [33, 7], [34, 16], [33, 25]], 'R').outline().shade('R', 'N').line(29, 13, 32, 11, 'N').line(29, 19, 32, 21, 'N');
    const fish = part().ell(15, 16, 12.5, 9, 'A').outline().shade('A', 'N', { depth: 2 });
    fish.where((x, y) => 'AN'.includes(fish.get(x, y) ?? '.') && Math.abs(x - 13.5) < 1.2, 'G').where((x, y) => 'AN'.includes(fish.get(x, y) ?? '.') && Math.abs(x - 22.5) < 1.2, 'G');
    fish.circ(8, 13.5, 2.2, 'W').rect(8, 13, 9, 14, 'K').px('K', [4, 19], [5, 20], [6, 20], [7, 19]).px('M', [9, 18], [10, 18], [9, 17], [10, 17]);
    for (const [x, y] of [[17, 12], [17, 17], [19, 14], [19, 20]]) fish.px('N', [x, y], [x + 1, y + 1], [x, y + 2]);
    s.draw(fin).draw(tail).draw(fish);
    for (const x of [8, 23]) s.draw(part().circ(x, 27.5, 4.4, 'Y').outline().shade('Y', 'O').circ(x, 27.5, 1.2, 'K'));
    return s;
  }],
];
