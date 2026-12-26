import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { type PowerId } from '../src/sim/powers';
import { newWorld, step, type Cmd, type Guard, type World } from '../src/sim/sim';

/** What they say about it. It mustn't change anything, and nobody should say the same thing twice in a night. */
const N: Cmd = { mx: 0, my: 0 }, y = F[2];
function room(kit: PowerId[], men: [number, Partial<Guard>][]): World {
  const base = LEVELS.mercer(), lv = { ...base, solids: [...base.solids, { k: 'slab' as const, x0: 10, x1: 25.7, y0: y, y1: y + 0.3 }] }, w = newWorld(lv, kit, []);
  w.guards.forEach((q, i) => { const m = men[i]; Object.assign(q, m ? { x: m[0], px: m[0], y, py: y, top: y, homeY: y, a: m[0], b: m[0], waitT: 99, f: -1, kind: 'gun', look: 'gun', helm: false, ...m[1] } : { st: 'ko', found: true, x: 500, px: 500 }); });
  Object.assign(w.hero, { x: 14, px: 14, y, py: y, peak: y, st: 'ground', f: 1, focus: 3 }); w.lights.fill(true); return w;
}
const run = (w: World, c: Partial<Cmd>, n = 1) => { const said: string[] = []; for (let i = 0; i < n; i++) { w.hero.inv = 9; step(w, { ...N, ...(i ? {} : c) }); for (const e of w.ev) if (e.k === 'say') said.push(e.text); } return said; };
const FROG = ['Don\u2019t tread on him!', 'He owes me twenty quid.'], hex = (w: World, x: number) => { run(w, { pick: 'hex' }, 3); return run(w, { cast: [x - 14, 0.3] }, 90); };
describe('what they make of it', () => {
  it('somebody has something to say about a frog, once', () => {
    const w = room(['hex'], [[17, {}], [19, {}], [21, {}]]), a = hex(w, 17); expect(a.filter((q) => FROG.includes(q))).toHaveLength(1); expect(w.guards[0].frog).toBeGreaterThan(0);
    run(w, {}, 400); Object.assign(w.guards[0], { st: 'ko', x: 500, frog: 0 }); Object.assign(w.guards[1], { x: 17, y, st: 'calm' }); Object.assign(w.guards[2], { x: 20, y, st: 'calm' }); w.hero.x = 14; w.hero.y = y; w.hero.wait.hex = 0; w.hero.ammo.hex = 3; const b = hex(w, 17); expect(w.guards[1].frog + w.guards[2].frog).toBeGreaterThan(0); expect(b.filter((q) => FROG.includes(q))).toHaveLength(0);
  });
  it('nobody says a word if nobody else is there to see it', () => { const w = room(['hex'], [[17, {}]]); expect(hex(w, 17).filter((q) => FROG.includes(q))).toHaveLength(0); });
  it('doesn\u2019t change what anybody does', () => {
    for (const k of ['hex', 'wolf', 'grow', 'lift', 'blink', 'bees', 'coin', 'ice'] as PowerId[]) {
      const a = room([k], [[17, {}], [19, { f: 1 }], [21, {}]]), b = room([k], [[17, {}], [19, { f: 1 }], [21, {}]]); b.mum = Infinity; const talk: string[][] = [];
      for (const w of [a, b]) talk.push([...run(w, { pick: k }, 3), ...run(w, { cast: [4, 0.3] }, 300)]);
      const strip = (w: World) => JSON.stringify([w.hero, w.guards, w.stats, w.tick]); expect(strip(a), k).toBe(strip(b)); if (k === 'hex') expect(talk[0].length).toBeGreaterThan(talk[1].length);
    }
  });
});
