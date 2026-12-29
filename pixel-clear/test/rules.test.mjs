// Run: node --test pixel-clear/test/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createState, tap, whyNot, legalTaps, validateLevel, analyse, exposed, freeSlots } from '../js/rules.js';
import { LEVEL_COUNT, LEVEL_SIGS } from '../js/levels/index.js';
import { CHAPTERS, DLC } from '../js/chapters.js';
import { RANKS, XP_FOR, BEYOND, rankAt, gateFor } from '../js/ranks.js';
import { composer, SCALE, CHORDS, BPM, chimeStep, homeStep } from '../js/music.js';
import { PAGES, PROPS, RATIO, BASE, SIZES, FULL, stickerSrc, tidy, onSticker } from '../js/book.js';
import { replay } from '../tools/generate.mjs';

// Every shipped level, chapter by chapter in menu order. A chapter whose
// pictures are not drawn yet has no file.
const SHIPPED = {};
for (const ch of CHAPTERS) {
  const there = existsSync(new URL(`../js/levels/${ch.id}.js`, import.meta.url));
  SHIPPED[ch.id] = there ? (await import(`../js/levels/${ch.id}.js`)).LEVELS : [];
}
const LEVELS = CHAPTERS.flatMap((ch) => SHIPPED[ch.id]);

const PAL = { R: '#d33', G: '#3a3', B: '#36c' };
const DOC_LEVEL = {
  id: 1, entry: 'all', slots: 3, palette: PAL,
  picture: ['RRBB', 'RGGB', '.GG.'],
  columns: [
    [{ id: 'r1', c: 'R', n: 3 }, { id: 'g1', c: 'G', n: 2 }],
    [{ id: 'b1', c: 'B', n: 2 }, { id: 'g2', c: 'G', n: 2 }],
    [{ id: 'b2', c: 'B', n: 1 }],
  ],
  links: [['g2', 'b2']],
};
const lvl = (o) => ({ id: 't', palette: PAL, links: [], ...o });
const box = (id, c, n) => ({ id, c, n });

test('the example level from the design document is won in the stated order', () => {
  const s = createState(DOC_LEVEL);
  assert.equal(tap(s, 0).ok, true); // r1
  assert.equal(tap(s, 0).ok, true); // g1
  assert.equal(tap(s, 1).ok, true); // b1
  assert.equal(tap(s, 1).ok, true); // g2 + b2
  assert.equal(s.status, 'won');
  assert.equal(s.pixels, 0);
});

test('an enclosed pocket stays closed until a border pixel is removed', () => {
  const grid = [...'RRRRR' + 'RRGRR' + 'RR.RR' + 'RRGRR' + 'RRRRR'].map((c) => (c === '.' ? null : c));
  let a = analyse(grid, 5, 5, 'all');
  assert.equal(a.flooded[12], 0);
  assert.equal(a.rmask[7], 0);
  assert.equal(a.rmask[17], 0);
  grid[10] = null; grid[11] = null; // dig in from the left edge to the pocket
  a = analyse(grid, 5, 5, 'all');
  assert.equal(a.flooded[12], 1);
  assert.equal(a.rmask[7], 1);
  assert.equal(a.rmask[17], 1);
});

test('diagonal gaps are not open', () => {
  // The G is only diagonal to the open corners.
  const grid = [...'.R.' + 'RGR' + '.R.'].map((c) => (c === '.' ? null : c));
  assert.equal(analyse(grid, 3, 3, 'all').rmask[4], 0);
});

test('entry "bottom" only opens the picture from below', () => {
  const s = createState(lvl({ entry: 'bottom', picture: ['GG', 'RR'], columns: [[box('g', 'G', 2)], [box('r', 'R', 2)]] }));
  assert.equal(s.reach.G, 0);
  assert.equal(s.reach.R, 2);
  tap(s, 0); // g stalls
  assert.equal(s.boxes.g.r, 2);
  tap(s, 1); // r clears the bottom row, which wakes g in the same move
  assert.equal(s.status, 'won');
});

test('incremental reachability always matches a fresh flood fill', () => {
  for (const level of LEVELS) {
    const s = createState(level);
    let seed = 7;
    while (s.status === 'play') {
      const moves = legalTaps(s);
      seed = (seed * 1103515245 + 12345) >>> 0;
      tap(s, moves[seed % moves.length]);
      const a = analyse(s.grid, s.w, s.h, s.entry, s.frozen);
      assert.deepEqual(s.rmask, a.rmask);
      assert.deepEqual(s.flooded, a.flooded);
    }
  }
});

test('the same level and the same taps always give the same state', () => {
  const run = () => {
    const s = createState(LEVELS[LEVELS.length - 1]);
    const log = [];
    let seed = 99;
    while (s.status === 'play') {
      const moves = legalTaps(s);
      seed = (seed * 1103515245 + 12345) >>> 0;
      log.push(tap(s, moves[seed % moves.length]).events);
    }
    return JSON.stringify([s, log]);
  };
  assert.equal(run(), run());
});

test('two boxes of one colour share pixels in turn, left to right', () => {
  const s = createState(lvl({
    slots: 3, entry: 'bottom', picture: ['RRRR', 'GGGG'],
    columns: [[box('a', 'R', 2)], [box('b', 'R', 2)], [box('g', 'G', 4)]],
  }));
  tap(s, 0); tap(s, 1); // both stall behind the green row
  const takes = tap(s, 2).events.filter((e) => e.t === 'take' && e.c === 'R').map((e) => [e.id, e.i]);
  assert.deepEqual(takes, [['a', 0], ['b', 1], ['a', 2], ['b', 3]]);
  assert.equal(s.status, 'won');
});

test('a linked pair needs both boxes at the front and two free slots', () => {
  const s = createState(lvl({
    slots: 2, picture: ['RRG', 'BBB'],
    columns: [[box('x', 'G', 1), box('a', 'R', 2)], [box('b', 'B', 3)]],
    links: [['a', 'b']],
  }));
  assert.equal(whyNot(s, 1), 'partner'); // a is behind x
  assert.equal(tap(s, 1).ok, false);
  tap(s, 0); // x takes G and leaves
  assert.equal(whyNot(s, 1), null);
  const r = tap(s, 1);
  assert.deepEqual(r.events.slice(0, 2).map((e) => [e.id, e.slot]), [['a', 0], ['b', 1]]);
  assert.equal(s.status, 'won');
});

test('a linked pair is refused when only one slot is free', () => {
  const s = createState(lvl({
    slots: 2, entry: 'bottom', picture: ['GR', 'RB', 'GG'],
    columns: [[box('g', 'G', 3)], [box('a', 'R', 1)], [box('b', 'B', 1)], [box('z', 'R', 1)]],
    links: [['a', 'b']],
  }));
  tap(s, 0); // g takes 2 of 3 and stays: the last G is under the R
  assert.equal(s.status, 'play'); // z can still be placed
  assert.equal(whyNot(s, 1), 'slots');
  assert.deepEqual(legalTaps(s), [3]);
});

test('a finished half is held until its partner is done, then both leave together', () => {
  const s = createState(lvl({
    slots: 3, entry: 'bottom', picture: ['G', 'B', 'R'],
    columns: [[box('a', 'R', 1)], [box('b', 'G', 1), box('c', 'B', 1)]],
    links: [['a', 'b']],
  }));
  const first = tap(s, 0).events;
  assert.equal(s.boxes.a.r, 0);
  assert.equal(s.boxes.a.where, 'slot'); // held
  assert.equal(s.boxes.b.r, 1);
  assert.equal(first.some((e) => e.t === 'free'), false);
  const second = tap(s, 1).events; // c opens the G
  assert.deepEqual(second.filter((e) => e.t === 'free').map((e) => e.id).sort(), ['a', 'b', 'c']);
  assert.equal(s.status, 'won');
});

test('lost when every slot holds a stalled box', () => {
  const s = createState(lvl({
    slots: 1, picture: ['RRR', 'RGR', 'RRR'],
    columns: [[box('g', 'G', 1)], [box('r', 'R', 8)]],
  }));
  assert.equal(tap(s, 0).events.at(-1).t, 'lost');
  assert.equal(s.status, 'lost');
  assert.equal(tap(s, 1).ok, false);
});

test('lost when the columns are empty and a stalled box still waits', () => {
  const s = createState(lvl({
    slots: 3, picture: ['RRR', 'RGR', 'RRR'],
    columns: [[box('g', 'G', 1)]],
  }), { checkCapacity: false });
  tap(s, 0);
  assert.equal(s.status, 'lost');
});

test('a level whose links wait on each other in a circle is dead from the start', () => {
  const s = createState(lvl({
    picture: ['RGB', 'RGB'], palette: PAL,
    columns: [[box('x', 'R', 1), box('a', 'G', 1)], [box('b', 'G', 1), box('y', 'R', 1)]],
    links: [['x', 'y'], ['b', 'a']],
  }), { checkCapacity: false });
  assert.equal(s.status, 'lost');
});

test('won the moment the picture is empty, even with boxes left over', () => {
  const s = createState(lvl({ picture: ['R'], columns: [[box('a', 'R', 5), box('z', 'R', 2)]] }));
  tap(s, 0);
  assert.equal(s.status, 'won');
  assert.equal(s.boxes.a.r, 4);
});

test('the loader names the level and the rule broken', () => {
  const bad = (o, re) => assert.throws(() => validateLevel(lvl({ picture: ['R'], columns: [[box('a', 'R', 1)]], ...o })), re);
  bad({ picture: ['RR', 'R'] }, /Level t: picture rows must have equal length/);
  bad({ picture: ['X'] }, /not in the palette/);
  bad({ columns: [[box('a', 'R', 1), box('a', 'R', 1)]] }, /used twice/);
  bad({ columns: [[box('a', 'R', 1), box('b', 'R', 1)]], links: [['a', 'b']] }, /different columns/);
  bad({ links: [['a', 'nope']] }, /does not exist/);
  bad({ picture: ['RR'] }, /cannot hold the whole picture \(1 pixels too many\)/);
  bad({ entry: 'top' }, /entry must be/);
});

// ---------- the extras of the later chapters ----------

test('a box leaves early once the picture has none of its colour left', () => {
  const s = createState(lvl({ slots: 1, entry: 'bottom', picture: ['B', 'R'], columns: [[box('a', 'R', 4), box('b', 'B', 1)]] }));
  const ev = tap(s, 0).events;
  assert.equal(s.boxes.a.r, 3);
  assert.equal(s.boxes.a.where, 'gone'); // it could never be filled, so it does not block the slot
  assert.ok(ev.some((e) => e.t === 'free' && e.id === 'a'));
  tap(s, 0);
  assert.equal(s.status, 'won');
});

test('a rainbow box eats any colour, lowest row first, then leftmost', () => {
  const s = createState(lvl({ slots: 2, entry: 'bottom', picture: ['RG', 'BR', 'GB'], columns: [[box('w', '*', 4)], [box('r', 'R', 2), box('g', 'G', 2), box('b', 'B', 2)]] }));
  const takes = tap(s, 0).events.filter((e) => e.t === 'take');
  assert.deepEqual(takes.map((e) => e.i), [4, 5, 2, 3]);
  assert.deepEqual(takes.map((e) => e.c), ['G', 'B', 'B', 'R']);
  assert.equal(s.boxes.w.where, 'gone');
  // the red and green boxes find one treat each where they had room for two, and leave when their colour is gone
  tap(s, 1);
  assert.equal(s.boxes.r.r, 1);
  assert.equal(s.boxes.r.where, 'gone');
  tap(s, 1);
  assert.equal(s.status, 'won'); // with the blue box never sent: the rainbow ate its treats
});

test('rainbow boxes are a bonus: the coloured boxes must cover the picture without them', () => {
  assert.equal(validateLevel(lvl({ picture: ['RG'], columns: [[box('w', '*', 1), box('r', 'R', 1), box('g', 'G', 1)]] })), true);
  assert.throws(() => validateLevel(lvl({ picture: ['RG'], columns: [[box('w', '*', 1), box('r', 'R', 1)]] })), /1 pixels too many/);
});

test('however a rainbow box is used, no treat is left that nothing can eat', () => {
  // every shipped level with a rainbow frog, played at random: whenever no
  // move is left, it is for want of lily pads and never for want of a frog
  for (const level of LEVELS.filter((l) => l.columns.flat().some((b) => b.c === '*'))) {
    let seed = 11;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let game = 0; game < 3; game++) {
      const s = createState(level);
      while (s.status === 'play') { const moves = legalTaps(s); tap(s, moves[Math.floor(rnd() * moves.length)]); }
      const waiting = Object.values(s.boxes).filter((b) => b.where !== 'gone' && b.c !== '*');
      for (const c of Object.keys(s.left)) {
        if (s.left[c] > 0) assert.ok(waiting.filter((b) => b.c === c).reduce((sum, b) => sum + b.r, 0) >= s.left[c], `${level.id}: ${c} is stranded`);
      }
    }
  }
});

test('a timer box opens after that many taps made while it waits at the front', () => {
  const s = createState(lvl({
    slots: 5, entry: 'bottom', picture: ['GGGG', 'RRRR'],
    columns: [[box('a', 'R', 1), { id: 't', c: 'G', n: 4, g: { k: 'timer', n: 2 } }], [box('b', 'R', 1), box('c', 'R', 1), box('d', 'R', 1)]],
  }));
  tap(s, 1);                                   // t is not at the front yet: no tick
  assert.equal(s.boxes.t.g.left, 2);
  tap(s, 0);                                   // the tap that brings it to the front does not count either
  assert.equal(s.boxes.t.g.left, 2);
  assert.equal(whyNot(s, 0), 'gate');
  assert.deepEqual(legalTaps(s), [1]);
  assert.deepEqual(tap(s, 1).events.find((e) => e.t === 'tick'), { t: 'tick', id: 't', left: 1 });
  assert.equal(tap(s, 0).ok, false);
  tap(s, 1);
  assert.equal(s.boxes.t.g.open, true);
  assert.equal(whyNot(s, 0), null);
  tap(s, 0);
  assert.equal(s.status, 'won');
});

test('lost when the only boxes left to send are behind gates that cannot open', () => {
  const s = createState(lvl({ slots: 3, picture: ['RG'], columns: [[box('a', 'R', 1)], [{ id: 't', c: 'G', n: 1, g: { k: 'timer', n: 2 } }]] }));
  tap(s, 0);
  assert.equal(s.status, 'lost');
});

test('a locked box opens when the key on the picture is eaten', () => {
  const s = createState(lvl({
    slots: 2, entry: 'bottom', picture: ['GR', 'RR'],
    columns: [[{ id: 'l', c: 'G', n: 1, g: { k: 'lock', i: 1 } }], [box('a', 'R', 2), box('b', 'R', 1)]],
  }));
  assert.equal(whyNot(s, 0), 'gate');
  assert.equal(tap(s, 1).events.some((e) => e.t === 'key'), false); // the key is on the top right pixel
  assert.equal(whyNot(s, 0), 'gate');
  assert.deepEqual(tap(s, 1).events.find((e) => e.t === 'key'), { t: 'key', i: 1, id: 'l' });
  assert.equal(whyNot(s, 0), null);
  tap(s, 0);
  assert.equal(s.status, 'won');
  assert.throws(() => validateLevel(lvl({ picture: ['R.'], columns: [[{ id: 'l', c: 'R', n: 1, g: { k: 'lock', i: 1 } }]] })), /key is not on the picture/);
});

test('a sleeping box wakes once enough of its colour has been eaten', () => {
  const s = createState(lvl({
    slots: 2, entry: 'bottom', picture: ['G', 'R', 'B', 'R'],
    columns: [[{ id: 'z', c: 'G', n: 1, g: { k: 'nap', c: 'R', n: 2 } }], [box('a', 'R', 1), box('b', 'B', 1), box('c', 'R', 1)]],
  }));
  tap(s, 1);
  assert.equal(whyNot(s, 0), 'gate');
  tap(s, 1);                                   // blue does not count
  assert.equal(whyNot(s, 0), 'gate');
  assert.ok(tap(s, 1).events.some((e) => e.t === 'wake' && e.id === 'z'));
  assert.equal(whyNot(s, 0), null);
  assert.throws(() => validateLevel(lvl({ picture: ['RG'], columns: [[{ id: 'z', c: 'G', n: 1, g: { k: 'nap', c: 'R', n: 2 } }, box('a', 'R', 1)]] })), /sleeps for more/);
});

test('a frozen wall cannot be eaten, and seals what is behind it, until enough has been eaten', () => {
  const s = createState(lvl({
    slots: 3, entry: 'bottom', picture: ['GG', 'RR', 'BB', 'BB'],
    walls: [{ rect: [0, 1, 1, 1], n: 3 }],
    columns: [[box('r', 'R', 2)], [box('b', 'B', 4)], [box('g', 'G', 2)]],
  }));
  assert.equal(s.reach.R, 0);
  let ev = tap(s, 0).events;                   // red can do nothing yet
  assert.equal(ev.filter((e) => e.t === 'take').length, 0);
  ev = tap(s, 1).events;                       // the third blue melts the wall; red then eats in the same tap
  const order = ev.filter((e) => e.t === 'take' || e.t === 'melt').map((e) => (e.t === 'melt' ? 'melt' : e.c)).join(' ');
  assert.equal(order, 'B B B melt R B R');
  assert.equal(s.walls[0].open, true);
  tap(s, 2);
  assert.equal(s.status, 'won');
});

test('reachability stays right with walls: incremental always matches a fresh flood fill', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let round = 0; round < 30; round++) {
    const w = 6, h = 6, letters = 'RGB';
    const picture = Array.from({ length: h }, () => Array.from({ length: w }, () => letters[Math.floor(rnd() * 3)]).join(''));
    const count = { R: 0, G: 0, B: 0 };
    for (const row of picture) for (const ch of row) count[ch]++;
    const y0 = 1 + Math.floor(rnd() * 3), x0 = Math.floor(rnd() * 4);
    const s = createState(lvl({
      slots: 3, entry: 'bottom', picture, walls: [{ rect: [x0, y0, x0 + 2, y0 + 1], n: 4 + Math.floor(rnd() * 8) }],
      columns: [[box('w1', '*', 6), box('r', 'R', count.R)], [box('w2', '*', 6), box('g', 'G', count.G)], [box('w3', '*', 6), box('b', 'B', count.B)]],
    }));
    while (s.status === 'play') {
      const moves = legalTaps(s);
      tap(s, moves[Math.floor(rnd() * moves.length)]);
      const fresh = analyse(s.grid, s.w, s.h, s.entry, s.frozen);
      assert.deepEqual(s.rmask, fresh.rmask);
      assert.equal(s.open, fresh.rmask.reduce((a, b) => a + b, 0));
      for (const c of letters) assert.equal(s.reach[c], s.grid.filter((v, i) => v === c && fresh.rmask[i]).length);
    }
  }
});

test('a closed slot cannot be used until enough has been eaten', () => {
  const s = createState(lvl({
    slots: 3, entry: 'bottom', picture: ['GG', 'RB', 'RR'], closed: [2, 3],
    columns: [[box('g', 'G', 2)], [box('r1', 'R', 1), box('r2', 'R', 2)], [box('b', 'B', 1)]],
  }));
  assert.deepEqual(s.shut, [0, 3, 2]);
  assert.equal(freeSlots(s), 1);
  tap(s, 0);                                   // green takes the one open slot and can eat nothing
  assert.equal(s.status, 'lost');
  const t = createState(lvl({
    slots: 3, entry: 'bottom', picture: ['GG', 'RB', 'RR'], closed: [2, 3],
    columns: [[box('g', 'G', 2)], [box('r1', 'R', 1), box('r2', 'R', 2)], [box('b', 'B', 1)]],
  }));
  tap(t, 1);
  assert.equal(freeSlots(t), 1);               // one eaten: both still shut
  assert.deepEqual(tap(t, 1).events.filter((e) => e.t === 'bloom').map((e) => e.slot), [2, 1]);
  assert.equal(freeSlots(t), 3);
  tap(t, 2); tap(t, 0);
  assert.equal(t.status, 'won');
});

test('a state with every extra in it survives being saved and loaded', () => {
  const level = lvl({
    slots: 3, entry: 'bottom', picture: ['GGB', 'RRB', 'BBR'], walls: [{ rect: [0, 0, 2, 0], n: 2 }], closed: [1],
    columns: [[box('b', 'B', 4), { id: 'g', c: 'G', n: 2, g: { k: 'nap', c: 'R', n: 3 } }], [box('w', '*', 1), { id: 'r', c: 'R', n: 3, g: { k: 'lock', i: 6 } }]],
  });
  const a = createState(level);
  tap(a, 0);
  const b = JSON.parse(JSON.stringify(a));
  for (const col of [1, 1, 0]) { tap(a, col); tap(b, col); }
  assert.deepEqual(b, JSON.parse(JSON.stringify(a)));
  assert.equal(a.status, 'won');
});

test('every shipped level loads and is won by its recorded solution', () => {
  assert.ok(LEVELS.length > 0);
  for (const ch of CHAPTERS) {
    const levels = SHIPPED[ch.id];
    assert.equal(LEVEL_COUNT[ch.id] || 0, levels.length, ch.id);
    assert.equal((LEVEL_SIGS[ch.id] || []).length, levels.length, `${ch.id}: one stamp per level`);
    // a chapter has all 30 of its levels, or none yet: one still being drawn stays out of the game (see CHAPTERS in ui.js)
    assert.ok(levels.length === 30 || levels.length === 0, `${ch.id} should have all 30 of its levels, or none yet`);
    if (!levels.length) continue;
    const solutions = JSON.parse(readFileSync(new URL(`../tools/solutions/${ch.id}.json`, import.meta.url)));
    levels.forEach((level, k) => {
      assert.equal(level.id, `${ch.id}-${k + 1}`);
      assert.equal(validateLevel(level), true);
      assert.equal(replay(level, solutions[level.id]), true, `level ${level.id}`);
    });
  }
});

test('levels use only the twists their chapter lists, and each chapter opens with plain levels', () => {
  for (const ch of CHAPTERS) {
    SHIPPED[ch.id].forEach((level, k) => {
      const all = level.columns.flat(), used = new Set();
      if (level.links.length) used.add('links');
      if (all.some((b) => b.q)) used.add('mystery');
      for (const b of all) { if (b.g) used.add(b.g.k); if (b.c === '*') used.add('rainbow'); }
      if (level.closed) used.add('closed');
      if (level.walls) used.add('wall');
      for (const x of used) assert.ok(ch.extras.includes(x), `${level.id} uses ${x}`);
      // three plain levels to settle in; the four and five star chapters get going sooner
      const plain = ch.stars >= 5 ? 1 : ch.stars === 4 ? 2 : 3;
      if (k < plain) assert.equal(used.size, 0, `${level.id} should be plain`);
    });
  }
});

test('chapters get harder down the menu', () => {
  const main = CHAPTERS.filter((ch) => !ch.dlc), full = main.filter((ch) => SHIPPED[ch.id].length === 30);
  // Gecko is listed before Fraggle (the villain closes the single frogs), but Gecko's levels are the harder of the
  // two and were left as they are: for this check the pair stand in the order of their levels.
  const g = full.findIndex((ch) => ch.id === 'gecko');
  if (g >= 0 && full[g + 1] && full[g + 1].id === 'fraggle') [full[g], full[g + 1]] = [full[g + 1], full[g]];
  // Two measures grade a level: how often the best simple way of playing wins
  // it (how forgiving it is), and how often the planner does (whether thinking
  // ahead is enough). A level never put to the planner is one it always wins.
  const mean = (ch, f) => SHIPPED[ch.id].reduce((sum, l) => sum + f(l.meta), 0) / 30;
  const ease = full.map((ch) => mean(ch, (m) => m.ease)), plan = full.map((ch) => mean(ch, (m) => m.plan ?? 1));
  // Between them they fall, chapter after chapter. The scores come from a
  // limited number of games, so neighbours may sit a point or two apart either way.
  for (let i = 1; i < full.length; i++) {
    const now = ease[i] + plan[i], before = ease[i - 1] + plan[i - 1];
    // (two chapters on the same rung, as the two skull chapters are, are meant to be as hard as each other)
    const level = full[i].rung != null && full[i].rung === full[i - 1].rung;
    assert.ok(now < before + (level ? 0.08 : 0.02), `${full[i].id} ${now.toFixed(2)} vs ${full[i - 1].id} ${before.toFixed(2)}`);
  }
  // a DLC's chapters are of any difficulty: each must be about as hard as the chapters with as many stars
  for (const ch of CHAPTERS.filter((c) => c.dlc && SHIPPED[c.id].length === 30)) {
    const peers = full.map((c, i) => (c.stars === ch.stars ? ease[i] + plan[i] : null)).filter((v) => v !== null);
    const now = mean(ch, (m) => m.ease) + mean(ch, (m) => m.plan ?? 1);
    assert.ok(now > Math.min(...peers) - 0.05 && now < Math.max(...peers) + 0.05, `${ch.id} ${now.toFixed(2)}, others of its difficulty ${peers.map((v) => v.toFixed(2)).join(' ')}`);
    ease.push(mean(ch, (m) => m.ease)); plan.push(mean(ch, (m) => m.plan ?? 1)); full.push(ch); // and it answers to the same limits below
  }
  full.forEach((ch, i) => {
    // One and two star chapters already need thought (the player knows this
    // kind of game) but always fall to planning; five star ones do not.
    if (ch.stars <= 2) assert.ok(ease[i] > 0.25 && ease[i] < 0.6 && plan[i] === 1, `${ch.id}: the best simple player wins ${(ease[i] * 100).toFixed(0)}%`);
    if (ch.stars >= 5) assert.ok(plan[i] < 0.85, `${ch.id}: the planner wins ${(plan[i] * 100).toFixed(0)}%`);
    if (ch.stars >= 8) assert.ok(plan[i] < 0.12 && ease[i] < 0.02, `${ch.id}: the three-skull chapter is the hardest there is; the planner wins ${(plan[i] * 100).toFixed(0)}%`);
    if (ch.stars >= 7) assert.ok(plan[i] < 0.3, `${ch.id}: a two-skull chapter must be harder again; the planner wins ${(plan[i] * 100).toFixed(0)}%`);
    if (ch.stars >= 6) assert.ok(plan[i] < 0.5, `${ch.id}: the skull chapter must be the hardest by a clear step; the planner wins ${(plan[i] * 100).toFixed(0)}%`);
  });
  // and the pictures never shrink
  const shipped = main.filter((ch) => SHIPPED[ch.id].length);
  const sizes = shipped.map((ch) => SHIPPED[ch.id][0].picture.length);
  for (let i = 1; i < sizes.length; i++) assert.ok(sizes[i] >= sizes[i - 1]);
  // the stars on the menu never go down either
  for (let i = 1; i < main.length; i++) assert.ok(main[i].stars >= main[i - 1].stars);
});

test('the chapters of a DLC stand together at the end of the list, gentlest first, and name a DLC there is', () => {
  const at = CHAPTERS.findIndex((ch) => ch.dlc);
  if (at < 0) return;
  assert.ok(CHAPTERS.slice(at).every((ch) => ch.dlc), 'no ordinary chapter after a DLC one');
  for (const ch of CHAPTERS.slice(at)) assert.ok(DLC.some((d) => d.id === ch.dlc), `${ch.id}: no DLC called ${ch.dlc}`);
  for (const d of DLC) { const stars = CHAPTERS.filter((ch) => ch.dlc === d.id).map((ch) => ch.stars); assert.deepEqual(stars, [...stars].sort((a, b) => a - b), d.id); }
});

test('every frog has several things to say at each moment', () => {
  for (const ch of CHAPTERS) {
    for (const when of ['hello', 'win', 'lose', 'start', 'tight', 'cheer']) {
      assert.ok(Array.isArray(ch[when]) && ch[when].length >= 2, `${ch.id} needs at least two "${when}" lines`);
      assert.equal(new Set(ch[when]).size, ch[when].length, `${ch.id} repeats a "${when}" line`);
    }
    assert.ok(ch.done && ch.done.length >= 1, `${ch.id} needs a line for finishing the chapter`);
  }
  const tiggle = CHAPTERS.find((ch) => ch.id === 'tiggle');
  for (const when of ['win', 'lose']) assert.ok(tiggle[when].some((line) => /big brother/i.test(line)), `Tiggle talks about his big brother when you ${when}`);
});

test('ranks: every difficulty has a gate, and each gate can be reached from what is open below it', () => {
  assert.equal(RANKS[0].xp, 0);
  for (let i = 1; i < RANKS.length; i++) assert.ok(RANKS[i].xp > RANKS[i - 1].xp, `${RANKS[i].name} must need more than ${RANKS[i - 1].name}`);
  assert.equal(new Set(RANKS.map((r) => r.id)).size, RANKS.length);
  const inGame = CHAPTERS.filter((ch) => !ch.dlc || DLC.find((d) => d.id === ch.dlc).live); // a DLC still under wraps earns nothing
  const worth = (stars) => inGame.filter((ch) => ch.stars === stars).length * 30 * XP_FOR[stars];
  let open = 0, total = 0;
  for (const stars of [...new Set(inGame.map((ch) => ch.stars))].sort()) {
    const gate = RANKS[gateFor(stars)];
    assert.equal(gate.opens, stars, `no rank opens the ${stars}-star chapters`);
    assert.ok(XP_FOR[stars] > 0, `${stars}-star levels must be worth something`);
    // a gate may ask for most of what came before, never for all of it
    assert.ok(gate.xp <= open * 0.8, `${gate.name} needs ${gate.xp} XP but only ${open} can be earned before it`);
    open += worth(stars); total += worth(stars);
  }
  assert.equal(rankAt(0), 0);
  assert.equal(rankAt(RANKS[1].xp - 1), 0);
  assert.equal(rankAt(RANKS[1].xp), 1);
  // finishing everything reaches the last rank with room to spare, and still stops short of the mystery rank above it
  assert.equal(rankAt(total), RANKS.length - 1);
  assert.ok(total < BEYOND && RANKS[RANKS.length - 1].xp < total);
});

test('the tongues climb the scale: runs that rise, never too high, and end at home', () => {
  for (let from = 0; from < 4; from++) {
    const steps = Array.from({ length: 80 }, (_, n) => chimeStep(n, from));
    assert.equal(steps[0], from);
    steps.forEach((s, n) => {
      assert.ok(Number.isInteger(s) && s >= 0 && s <= 13, `note ${n}: step ${s}`);
      if (n % 7) assert.equal(s, steps[n - 1] + 1, 'one step at a time within a run');
      if (n >= 7) assert.ok(s >= steps[n - 7], 'no run is lower than the one before');
      assert.ok(homeStep(s) % 5 === 0 && homeStep(s) > s, 'the last note is an F, and the highest');
    });
  }
});

test('music: in key, sparse, and never the same tune twice', () => {
  const key = new Set([5, 7, 9, 10, 0, 2, 4]); // F major: F G A B flat C D E
  const five = new Set(SCALE.map((note) => note % 12));
  const bars = (seed, n) => { const bar = composer(seed); return Array.from({ length: n }, (_, i) => bar(i)); };
  const tune = bars(7, 64);
  let plucks = 0, thin = 0, full = 0;
  tune.forEach((events, n) => {
    const chord = CHORDS[(n >> 1) % CHORDS.length];
    assert.equal(events.filter((e) => e.what === 'pad').length, n % 2 ? 0 : 1, 'a new chord every two bars');
    assert.ok(events.some((e) => e.what === 'low' && e.at === 0), 'a bass note starts every bar');
    for (const e of events) {
      assert.ok(e.at >= -0.01 && e.at < (4 * 60) / BPM, `bar ${n}: a note outside its bar`);
      for (const note of e.notes || [e.note]) assert.ok(key.has(note % 12), `bar ${n}: note ${note} is not in F major`);
      if (e.what !== 'pluck') continue;
      plucks++;
      assert.ok(five.has(e.note % 12) && e.note >= 65 && e.note <= 81, `bar ${n}: the tune left its five notes or its range`);
      if (e.strong) assert.ok(chord.home.includes(SCALE.findIndex((note) => note % 12 === e.note % 12)), `bar ${n}: a strong beat off the chord`);
      assert.ok(e.loud > 0 && e.loud <= 1);
    }
    const count = events.filter((e) => e.what === 'pluck').length;
    if (n % 4 === 3) thin += count; else full += count;
  });
  assert.ok(plucks / 64 > 1.2 && plucks / 64 < 4, `the tune should be sparse: ${plucks / 64} notes a bar`);
  assert.ok(thin / 16 < full / 48, 'every fourth bar breathes');
  assert.deepEqual(bars(7, 16), tune.slice(0, 16), 'the same seed plays the same tune');
  assert.notDeepEqual(bars(8, 16), tune.slice(0, 16), 'another seed plays another');
});

test('sticker book: every page and every sticker has its picture', () => {
  const here = (path) => existsSync(new URL('../' + path, import.meta.url));
  assert.equal(new Set(PAGES.map((p) => p.id)).size, PAGES.length, 'no page id twice');
  for (const page of PAGES) assert.ok(here(page.art || `art/book/${page.id}.webp`), `the page ${page.id} has no picture`);
  for (const rank of RANKS) assert.ok(here(stickerSrc('r:' + rank.id)), `no sticker for the rank ${rank.id}`);
  assert.ok(PROPS.length >= 24, 'a couple of dozen props');
  assert.equal(new Set(PROPS.map((p) => p.id)).size, PROPS.length, 'no prop id twice');
  for (const prop of PROPS) {
    assert.ok(/^[a-z0-9]+$/.test(prop.id) && prop.name, `${prop.id}: a prop needs a plain id and a name`);
    assert.ok(here(stickerSrc('p:' + prop.id)), `no picture for the prop ${prop.id}`);
    assert.ok(prop.size >= SIZES[0] && prop.size <= SIZES[1], `${prop.id}: its starting size is out of range`);
  }
  assert.deepEqual(tidy({ pages: { pond: [['p:crown', 0.5, 0.5, 0.5, 0, 0]] } }).pages.pond, [['p:crown', 0.5, 0.5, 0.5, 0, 0]], 'a prop on a page survives tidying');
  for (const ch of CHAPTERS) {
    assert.ok(/^[a-z0-9]+$/.test(ch.id), `${ch.id}: a chapter id must be letters and digits to be a sticker id`);
    for (const mood of ch.moods) assert.ok(here(stickerSrc(`${ch.id}:${mood}`)), `no sticker for ${ch.id} ${mood}`);
  }
});

test('sticker book: a saved book is made safe to use', () => {
  assert.deepEqual(tidy(undefined), { at: 0, pages: {}, seen: {} });
  assert.deepEqual(tidy('nonsense'), { at: 0, pages: {}, seen: {} });
  const book = tidy({
    at: 99, seen: { 'r:tadpole': 1 }, told: 1,
    pages: {
      pond: [['friggle:happy', 0.5, 0.25, 1, 0, 0], ['r:tadpole', -3, 7, 99, 725.4, 1], ['bad id!', 0.5, 0.5, 1, 0, 0], 'junk', ['friggle:sad', 'x', 0.5, 1, 0, 0], ['gecko:sad', '0.25', 0.75, 0.01, -30, 'yes']],
      nowhere: [['friggle:happy', 0.5, 0.5, 1, 0, 0]],
      bath: 'junk',
      sea: [],
    },
  });
  assert.equal(book.at, PAGES.length - 1);
  assert.deepEqual(book.seen, { 'r:tadpole': 1 });
  assert.equal(book.told, 1);
  assert.deepEqual(Object.keys(book.pages), ['pond'], 'only real pages with something on them are kept');
  assert.deepEqual(book.pages.pond, [['friggle:happy', 0.5, 0.25, 1, 0, 0], ['r:tadpole', 0, 1, SIZES[1], 5, 1], ['gecko:sad', 0.25, 0.75, SIZES[0], -30, 1]]);
  const crowd = tidy({ pages: { pond: Array.from({ length: FULL + 9 }, (_, i) => ['friggle:happy', 0.5, 0.5, 1, i, 0]) } });
  assert.equal(crowd.pages.pond.length, FULL);
  assert.equal(crowd.pages.pond[FULL - 1][4], FULL + 8, 'the newest are the ones kept');
  assert.deepEqual(tidy(JSON.parse(JSON.stringify(book))), book, 'tidying twice changes nothing');
});

test('sticker book: a touch is placed on a sticker whatever its size, turn and flip', () => {
  const near = (got, want) => got.every((v, i) => Math.abs(v - want[i]) < 1e-9);
  const plain = ['friggle:happy', 0.5, 0.5, 1, 0, 0];
  assert.ok(near(onSticker(plain, 0.5, 0.5), [0, 0]), 'its middle');
  assert.ok(near(onSticker(plain, 0.5 + BASE / 2, 0.5), [0.5, 0]), 'its right edge');
  assert.ok(near(onSticker(plain, 0.5, 0.5 + BASE / 2 / RATIO), [0, 0.5]), 'its bottom edge: a page is taller than it is wide');
  assert.ok(near(onSticker(['x:y', 0.5, 0.5, 2, 0, 0], 0.5 + BASE, 0.5), [0.5, 0]), 'twice the size: the edge is twice as far');
  assert.ok(near(onSticker(['x:y', 0.5, 0.5, 1, 0, 1], 0.5 + BASE / 4, 0.5), [-0.25, 0]), 'flipped: right is left');
  // turned a quarter clockwise, the sticker's own right-hand edge points down the page
  assert.ok(near(onSticker(['x:y', 0.5, 0.5, 1, 90, 0], 0.5, 0.5 + BASE / 2 / RATIO), [0.5, 0]));
  assert.ok(near(onSticker(['x:y', 0.5, 0.5, 1, 90, 0], 0.5 + BASE / 2, 0.5), [0, -0.5]));
  // and the other way about: a point of the sticker, put on the page as the browser draws it, is found again
  for (const [k, r, f] of [[0.6, 33, 0], [1.7, -140, 1], [2.6, 275, 0]]) {
    const u = 0.31, v = -0.22, a = (r * Math.PI) / 180, lx = (f ? -u : u) * BASE * k, ly = v * BASE * k;
    const px = 0.4 + lx * Math.cos(a) - ly * Math.sin(a), py = 0.6 + (lx * Math.sin(a) + ly * Math.cos(a)) / RATIO;
    assert.ok(near(onSticker(['x:y', 0.4, 0.6, k, r, f], px, py), [u, v]), `size ${k}, turned ${r}, flipped ${f}`);
  }
});

test('treats leave the picture front first: every take is of a pixel that is exposed when its turn comes', () => {
  // exposed() is what the renderer asks of the picture on screen before a frog may take its next treat.
  // Played in the order of the events, every take passes it, so the earliest treat still to be shown can
  // always go and no frog waits for ever; a pixel behind others does not pass it.
  const grid = ['R', 'R', 'R', 'G', 'G', 'G', 'B', 'B', 'B']; // three rows of three, eaten from the bottom
  const flat = analyse(grid, 3, 3, 'bottom').flooded;
  assert.ok([6, 7, 8].every((i) => exposed(flat, 3, 3, 'bottom', i)), 'the bottom row can be reached');
  assert.ok([0, 1, 2, 3, 4, 5].every((i) => !exposed(flat, 3, 3, 'bottom', i)), 'the rows behind it cannot');
  grid[7] = null;
  const dug = analyse(grid, 3, 3, 'bottom').flooded;
  assert.ok(exposed(dug, 3, 3, 'bottom', 4) && !exposed(dug, 3, 3, 'bottom', 3) && !exposed(dug, 3, 3, 'bottom', 1), 'only what touches the hole is uncovered');
  for (const id of ['friggle-8', 'pip-12', 'fraggle-20', 'frigglies-30']) {
    const level = LEVELS.find((l) => l.id === id), s = createState(level), shown = s.grid.slice();
    const solution = JSON.parse(readFileSync(new URL(`../tools/solutions/${level.chapter}.json`, import.meta.url)))[id];
    for (const boxId of solution) {
      const b = s.boxes[boxId];
      if (b.where !== 'col') continue;
      for (const ev of tap(s, b.col).events) {
        if (ev.t !== 'take') continue;
        assert.ok(exposed(analyse(shown, s.w, s.h, s.entry).flooded, s.w, s.h, s.entry, ev.i), `${id}: pixel ${ev.i} was taken from behind`);
        shown[ev.i] = null;
      }
    }
    assert.equal(s.status, 'won');
  }
});

test('nothing scrolls the page itself: scrollIntoView pushes the top buttons off the screen', () => {
  for (const f of ['ui.js', 'book.js', 'music.js']) {
    const code = readFileSync(new URL('../js/' + f, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('scrollIntoView'), f);
  }
});
