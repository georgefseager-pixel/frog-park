import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { down, newWorld, shoot, step, type Cmd, type World } from '../src/sim/sim';
import { hitPal } from '../src/sim/pal';
import type { PowerId } from '../src/sim/powers';
const N: Cmd = { mx: 0, my: 0 }, Y = -6.8;
/** Two men in a corridor: one of ours on the left, and one who isn't. */
const pair = (ours: object, theirs: object = {}): World => { const w = newWorld(LEVELS.mercer(), ['mind', 'raise']); w.guards.forEach((g, i) => { if (i > 1) Object.assign(g, { st: 'ko', x: 500, px: 500, found: true }); }); w.hostages.length = 0; Object.assign(w.hero, { x: -5, px: -5, y: 0, hid: 999 }); Object.assign(w.guards[0], { kind: 'gun', x: 15, px: 15, y: Y, top: Y, st: 'stun', t: 0, f: 1, mind: 6, wild: true, cd: 9, stair: -1, ...ours }); Object.assign(w.guards[1], { kind: 'gun', x: 19, px: 19, y: Y, top: Y, st: 'fight', t: 0, f: -1, cd: 0, stair: -1, lx: 15, ly: Y, ...theirs }); return w; };
const gone = (w: World, secs = 6) => { for (let i = 0; i < secs * 60 && !down(w.guards[0]); i++) { w.guards[0].cd = 9; w.guards[0].mind = 6; step(w, N); } return w; };
describe('nobody who fights for you takes two hits', () => {
  it('one bullet for a possessed man, and for a dead one', () => { for (const o of [{}, { risen: true }, { helm: true, onto: true }]) { const w = pair(o), g = w.guards[1]; g.adx = -1; g.ady = 0; shoot(w, g); expect([Object.keys(o)[0], w.guards[0].st]).toEqual([Object.keys(o)[0], 'dead']); expect(w.guards[0].risen).toBe(false); } });
  it('one swing of a bat', () => { for (const o of [{}, { risen: true }, { helm: true, onto: true }]) { const w = gone(pair(o, { kind: 'thug', x: 16.5, px: 16.5 })); expect(w.ev.length + w.tick).toBeGreaterThan(0); expect([o, down(w.guards[0])]).toEqual([o, true]); expect(w.guards[1].cd).toBeGreaterThan(0.5); } });
  it('one of anything for everyone who follows you about', () => { for (const t of [['badge', 'home'], ['copkiller', 'nomercy']] as const) { const w = newWorld(LEVELS.mercer(), [], [], [], 0, [...t]); expect(w.crew.length).toBe(2); hitPal(w, w.crew[0], 1); expect(w.crew[0].st).toBe('dead'); } });
});
describe('finishing a man off', () => {
  it('takes three punches, or one if you\u2019re super-strong; and from a pin, four or three', () => {
    const go = (kit: PowerId[], st: 'ko' | 'pinned') => { const w = pair({ mind: 0, wild: false, st, t: 0 }, { st: 'ko' }), h = w.hero; h.kit = kit; Object.assign(h, { x: 15, px: 15, y: Y, py: Y, peak: Y, st: st === 'ko' ? 'ground' : 'pin', g: st === 'ko' ? -1 : 0, hits: 0, still: 0, t: 0 }); if (st === 'ko') step(w, { ...N, use: ['finish', 0] }); let n = 0; for (let i = 0; i < 300 && w.guards[0].st !== 'dead'; i++) { step(w, { ...N, hit: i > 12 && i % 20 === 0 }); n += w.ev.filter((e) => e.k === 'fx' && e.name === 'punch').length; } return n; };
    expect([go([], 'ko'), go(['force'], 'ko'), go([], 'pinned'), go(['force'], 'pinned')]).toEqual([3, 1, 4, 3]);
  });
});
