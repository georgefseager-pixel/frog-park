import { describe, expect, it } from 'vitest';
import { blank, close, pace, pick, Scout, type Clip, type Reel } from '../src/reel';
import { F, LEVELS } from '../src/sim/level';
import { levelOf } from '../src/sim/gen';
import { load, Recorder } from '../src/sim/replay';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { play } from './bot';
const N: Cmd = { mx: 0, my: 0 };
const watch = (w: World, s: number, c: (n: number) => Partial<Cmd> = () => ({})) => { const q = new Scout(); for (let n = 0; n < s * 60; n++) { step(w, { ...N, ...c(n) }); q.see(w, n); } return q; };
const stage = (id: string, men: Record<number, object>) => { const w = newWorld(LEVELS[id]()); w.guards.forEach((g, i) => { if (men[i]) Object.assign(g, { waitT: 99, wait: 99, ...men[i] }); else Object.assign(g, { st: 'away', x: 900, px: 900, y: 900, py: 900 }); }); return w; };
describe('what counts', () => {
  it('knocking a man out of a window', () => { const lv = LEVELS.mercer(), i = lv.panes.findIndex((p) => !p.flat && p.x0 > 15 && p.y1 < -3), p = lv.panes[i], y = lv.spans.map((s) => s.y).filter((v) => v >= p.y1 - 0.1).sort((a, b) => a - b)[0]; const w = stage('mercer', {}); Object.assign(w.guards[4], { x: p.x0 - 1.5, px: p.x0 - 1.5, y, py: y, top: y, st: 'ko', flung: 2, vx: 14, vy: -5 }); const q = watch(w, 2); expect(q.beats.map((b) => b.kind)).toContain('window'); const c = q.cut(0)[0]; expect(c.kind).toBe('window'); expect(c.n).toBeGreaterThan(c.from); expect(c.to).toBeGreaterThan(c.n + 60); });
  it('two men in a moment beat one, and one alone isn\u2019t worth a clip', () => { const go = (n: number) => { const w = stage('mercer', { 3: { x: 16 }, 4: { x: 18 } }); w.guards.slice(3, 5).forEach((g) => Object.assign(g, { y: F[2], top: F[2] })); const q = new Scout(); for (let i = 0; i < 100; i++) { step(w, N); if (i === 20) w.guards[3].st = 'ko'; if (i === 50 && n > 1) w.guards[4].st = 'ko'; q.see(w, i); } return q.cut(0); }; expect(go(1)).toEqual([]); expect(go(2)[0]).toMatchObject({ kind: 'many', line: 'Two at once' }); });
  it('nothing with a dead hostage in it', () => { const q = new Scout(); q.beats = [{ n: 100, v: 90, kind: 'window', line: 'a', x: 0, y: 0 }, { n: 130, v: -200, kind: 'lost', line: '', x: 0, y: 0 }]; expect(q.cut(0)).toEqual([]); });
  it('the best of the week: not all alike, not all from one night, in order', () => {
    const c = (call: number, v: number, kind: string, n = 100): Clip => ({ call, v, kind, line: '', x: 0, y: 0, n, from: n - 50, to: n + 50 }), r: Reel = { v: '', calls: [], clips: [c(0, 80, 'window'), c(0, 78, 'window', 400), c(0, 76, 'window', 900), c(1, 50, 'drop'), c(2, 60, 'many'), c(5, 95, 'villain')] };
    const l = pick(r, 4); expect(l.map((q) => q.call)).toEqual([0, 1, 2, 5]); expect(pick(blank(''))).toEqual([]); const k = c(0, 1, 'x'); expect(pace(k, 100)).toBeLessThan(0.3); expect([pace(k, 40), pace(k, 190)]).toEqual([1, 1]); expect(close(k, 100)).toBeGreaterThan(0.95); expect(close(k, 20)).toBe(0);
  });
  it('every clip plays back as it happened', () => {
    const ids = ['mercer', 'bank-7k3f-1', 'house-aa1-2', 'depot-1q-3', 'flats-ab12-4', 'tower-7k3f-3'], r = blank('test');
    ids.forEach((id, call) => { const eyes = new Scout(), rec = new Recorder(id, [], []); play(id, call + 2, false, false, (w, c) => { rec.push(c); eyes.see(w, rec.n - 1); }); const clips = eyes.cut(call); r.calls.push({ day: call, name: levelOf(id).place ?? id, s: clips.length ? rec.save() : '' }); r.clips.push(...clips);
      const d = load(rec.save()), w = newWorld(levelOf(d.lv), d.kit, d.ups, d.city, d.rep, d.titles, d.wounds), again = new Scout(); d.cmds.forEach((c, n) => { step(w, c); again.see(w, n); }); expect(again.cut(call)).toEqual(clips); });
    const l = pick(r); expect(l.length).toBeGreaterThan(3); console.log(l.map((c) => `${r.calls[c.call].name}: ${c.line} ${Math.round(c.v)}`).join('\n')); if (import.meta.env.VITE_REEL) console.log(`REEL${JSON.stringify(r)}`);
  }, 60000);
});
