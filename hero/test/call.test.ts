import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { newWorld, step, type World } from '../src/sim/sim';
const N = { mx: 0, my: 0 }, run = (w: World, s: number) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, N); for (const e of w.ev) if (e.k === 'say') said.push(e.text); } return said; };
/** A man with a bat who sees you at 20, and a friend further along. */
function two(x: number, o: object = {}) {
  const w = newWorld(LEVELS.mercer(), [], []); w.guards.forEach((g) => Object.assign(g, { st: 'ko', found: true, x: 500, y: 0 })); const at = (i: number, X: number, q: object) => Object.assign(w.guards[i], { st: 'calm', found: false, kind: 'thug', x: X, px: X, y: F[2], py: F[2], top: F[2], homeY: F[2], a: X, b: X, waitT: 999, f: -1, ...q });
  at(3, 19.5, {}); at(4, x, { f: 1, ...o }); Object.assign(w.hero, { x: 14, px: 14, y: F[2], py: F[2], peak: F[2], st: 'ground' }); return w;
}
describe('they look out for each other', () => {
  it('a man who\u2019s seen you calls the others, and they come', () => { const w = two(25); const s = run(w, 1.6); expect(w.guards[3].st).toBe('fight'); expect(s).toContain('On my way!'); expect(['search', 'fight']).toContain(w.guards[4].st); });
  it('not if you get to him first', () => { const w = two(25); let i = 0; while (w.guards[3].st !== 'fight' && i++ < 200) step(w, N); w.guards[3].st = 'ko'; w.guards[3].found = true; w.hero.hid = 99; run(w, 2); expect(['calm', 'curious']).toContain(w.guards[4].st); });
  it('doesn\u2019t bother if there\u2019s nobody to call', () => { const w = two(500, { st: 'ko', found: true, y: 0 }); expect(run(w, 1.4).some((t) => /here!|help!/.test(t))).toBe(false); });
  it('a man in a hurry takes a friend along, once', () => { const w = two(23); w.hero.hid = 999; Object.assign(w.guards[3], { st: 'search', urge: 1, delay: 0.1, tx: 15, ty: F[2], t: 0 }); const s = run(w, 1); expect(s).toContain('You. With me.'); expect([w.guards[4].st, w.guards[4].tx]).toEqual(['search', 15]); expect(run(w, 40).filter((t) => t === 'You. With me.').length).toBeLessThan(2); expect(w.guards[4].st).toBe('calm'); });
  it('a body brings everyone in earshot', () => { const w = two(25); w.hero.hid = 999; Object.assign(w.guards[5], { st: 'ko', found: false, x: 16, y: F[2] }); expect(run(w, 1.2)).toContain('Man down!'); expect(w.guards[4].st).toBe('search'); });
});
