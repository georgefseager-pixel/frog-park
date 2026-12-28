import { describe, expect, it } from 'vitest';
import { generate, levelOf, SORTS } from '../src/sim/gen';
import { type Level } from '../src/sim/level';
import { load, Recorder } from '../src/sim/replay';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, P: Cmd = { ...N, plan: true }, first = (kinds: string[], ok: (l: Level) => boolean): Level => { for (let i = 0; i < 400; i++) { let l: Level; try { l = levelOf(`${kinds[i % kinds.length]}-${(i * 7 + 3).toString(36)}-${i % 6}`); } catch { continue; } if (ok(l)) return l; } throw new Error('none'); };
const run = (w: World, s: number, c: Cmd) => { for (let i = 0; i < s * 60; i++) step(w, c); return w; }, places = (w: World) => w.guards.map((g) => [g.x, g.y, g.f]);

describe('looking at the plan', () => {
  it('the mech\u2019s clock and the blimp\u2019s wait for you', () => {
    for (const kind of ['mech', 'blimp']) { const l = first([kind], (q) => q.goal?.k === 'stop'), w = newWorld(l, []); expect(w.fuse).toBe(l.goal!.secs); run(w, 20, P); expect([kind, w.fuse, w.over, w.stats.spotted]).toEqual([kind, l.goal!.secs, 0, 0]); run(w, 2, N); expect(w.fuse).toBeCloseTo(l.goal!.secs! - 2, 3); }
  });
  it('so does whoever\u2019s coming for the witness', () => {
    let l: Level | null = null; for (let i = 0; i < 300 && !l; i++) { const q = generate(`${SORTS[i % SORTS.length]}-${(2000 + i * 131).toString(36)}-${1 + (i % 5)}`); if (q.siege) l = q; } if (!l) throw new Error('none'); const w = newWorld(l, []), t = w.siege!.t; run(w, t + 5, P); expect([w.siege!.t, w.siege!.n]).toEqual([t, 0]); run(w, 2, N); expect(w.siege!.t).toBeCloseTo(t - 2, 3);
  });
  it('and the hiccups', () => { const w = newWorld(levelOf('office-3-1'), [], [], [], 0, [], 0, ['hiccups']), t = w.hic; run(w, t + 5, P); expect(w.hic).toBe(t); run(w, 1, N); expect(w.hic).toBeCloseTo(t - 1, 3); });
  it('everybody else carries on just the same', () => { for (const id of ['bank-2j-1', 'office-3-1', 'docks-8-2', 'zoo-5-2']) { const a = newWorld(levelOf(id), []), b = newWorld(levelOf(id), []), was = places(a); run(a, 15, P); run(b, 15, N); expect(places(a)).toEqual(places(b)); expect(places(a)).not.toEqual(was); } });
  it('a recording knows how long you looked, and one half finished picks up where it was', () => {
    const l = first(['mech'], (q) => q.goal?.k === 'stop'), w = newWorld(l, []); let r = new Recorder(l.id); const go = (c: Cmd, n: number) => { for (let i = 0; i < n; i++) { r.push(c); step(w, c); } }; go(P, 500); r = Recorder.from(r.save()); go(P, 100); go({ ...N, mx: 0.5 }, 200); r = Recorder.from(r.save()); go(N, 100);
    const d = load(r.save()), b = newWorld(l, []); expect(d.cmds.filter((c) => c.plan).length).toBe(600); d.cmds.forEach((c) => step(b, c)); expect([b.fuse, b.hero.x, places(b)]).toEqual([w.fuse, w.hero.x, places(w)]);
    const old = JSON.parse(r.save()); delete old.plan; expect(load(JSON.stringify(old)).cmds.some((c) => c.plan)).toBe(false);
  });
});
