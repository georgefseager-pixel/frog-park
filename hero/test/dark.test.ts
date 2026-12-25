import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 };
/** A gunman in a fight who saw you at x a moment ago; you're somewhere he can't see. */
const lost = (kind: 'gun' | 'shot', at: number, me: number, more?: (w: World) => void) => { const w = newWorld(LEVELS.mercer()), g = w.guards[3]; w.guards.forEach((q) => { if (q !== g) Object.assign(q, { st: 'away', x: 900, y: 900 }); }); w.lights = w.lights.map(() => false); Object.assign(g, { kind, x: 15, px: 15, y: F[2], py: F[2], top: F[2], f: 1, st: 'fight', lx: at, ly: F[2], blind: kind === 'shot' ? 1 : 2, cd: 0, aimT: 0 }); if (me < 40) Object.assign(w.hero, { x: me, px: me, y: F[2], py: F[2], peak: F[2], st: 'ground' }); /* or still outside */ more?.(w); return w; };
const run = (w: World, s: number) => { let shots = 0, said = ''; for (let i = 0; i < s * 60 && !w.over; i++) { step(w, N); shots += w.ev.filter((e) => e.k === 'shot').length; for (const e of w.ev) if (e.k === 'say') said ||= e.text; } return [shots, said, w.guards[3].st] as const; };
describe('losing them in the dark', () => {
  it('they shoot where you were, twice, then come and look', () => { const w = lost('gun', 20, 50), [n, s] = run(w, 1.2); expect(n).toBe(1); expect(w.guards[3].x).toBeCloseTo(15, 0); expect(s).toBe(''); const [m, t] = run(w, 2); expect(m).toBe(1); expect(t).toBe('Did I get him?'); run(w, 4); expect(w.guards[3].st).toBe('search'); });
  it('so don\u2019t stand still', () => { const w = lost('gun', 20, 20, (q) => { q.hero.hid = 99; }); run(w, 1.4); expect(w.hero.wounds + +(w.hero.st === 'dead')).toBeGreaterThan(0); });
  it('not through a wall or a friend, but a hostage had better duck', () => {
    const wall = lost('gun', 20, 50); wall.guards[3].ly = F[1]; expect(run(wall, 1.2)[0]).toBe(0);
    const pal = lost('gun', 20, 50, (w) => Object.assign(w.guards[4], { x: 17.5, px: 17.5, y: F[2], py: F[2], top: F[2], st: 'calm', waitT: 99, f: 1 })); expect(run(pal, 0.4)[0]).toBe(0);
    const host = lost('gun', 20, 50, (w) => { w.hostages = newWorld(LEVELS.bank()).hostages.slice(0, 1); Object.assign(w.hostages[0], { x: 18, px: 18, y: F[2], py: F[2], st: 'held' }); }); expect(run(host, 1.5)[0]).toBe(1); expect(host.hostages[0].st).toBe('dead');
  });
});
