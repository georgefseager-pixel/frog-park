// Run: node --test pixel-clear/test/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, tap, whyNot, legalTaps, validateLevel, analyse } from '../js/rules.js';
import { LEVELS } from '../js/levels.js';
import { replay } from '../tools/generate.mjs';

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
      const a = analyse(s.grid, s.w, s.h, s.entry);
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
    slots: 2, picture: ['RB', 'GG'],
    columns: [[box('g', 'G', 3)], [box('a', 'R', 1)], [box('b', 'B', 1)], [box('z', 'R', 1)]],
    links: [['a', 'b']],
  }));
  tap(s, 0); // g takes 2 of 3 and stays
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
  bad({ picture: ['RR'] }, /colour R has 2 pixels but box capacity of only 1/);
  bad({ entry: 'top' }, /entry must be/);
});

test('every shipped level loads and its recorded solution wins', () => {
  const solutions = JSON.parse(readFileSync(new URL('../tools/solutions.json', import.meta.url)));
  assert.ok(LEVELS.length > 0);
  for (const level of LEVELS) {
    assert.equal(validateLevel(level), true);
    assert.equal(replay(level, solutions[level.id]), true, `level ${level.id}`);
  }
});
