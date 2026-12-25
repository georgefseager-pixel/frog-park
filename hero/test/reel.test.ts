import { describe, expect, it } from 'vitest';
import { blank, close, frame, lean, pace, pick, Scout, SHOWN, TALL, until, type Clip, type Reel } from '../src/reel';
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
  it('two men in a moment beat one, and one alone isn\u2019t worth a clip', () => { const go = (n: number) => { const w = stage('mercer', { 3: { x: 16 }, 4: { x: 18 } }); w.guards.slice(3, 5).forEach((g) => Object.assign(g, { y: F[2], top: F[2] })); const q = new Scout(); for (let i = 0; i < 100; i++) { step(w, N); if (i === 20) w.guards[3].st = 'ko'; if (i === 50 && n > 1) w.guards[4].st = 'ko'; q.see(w, i); } return q.cut(0); }; expect(go(1)).toEqual([]); expect(go(2)[0]).toMatchObject({ kind: 'many', line: 'Two down' }); });
  it('nothing with a dead hostage in it', () => { const q = new Scout(); q.beats = [{ n: 100, v: 90, kind: 'window', line: 'a', x: 0, y: 0 }, { n: 130, v: -200, kind: 'lost', line: '', x: 0, y: 0 }]; expect(q.cut(0)).toEqual([]); });
  it('the best of the week: not all alike, not all from one night, in order', () => {
    const c = (call: number, v: number, kind: string, n = 100): Clip => ({ call, v, kind, line: '', x: 0, y: 0, n, from: n - 50, to: n + 50 }), r: Reel = { v: '', calls: [], clips: [c(0, 80, 'window'), c(0, 78, 'window', 400), c(0, 76, 'window', 900), c(1, 50, 'drop'), c(2, 60, 'many'), c(5, 95, 'villain')] };
    const l = pick(r, 4); expect(l.map((q) => q.call)).toEqual([0, 1, 2, 5]); expect(pick(blank(''))).toEqual([]); const k = c(0, 1, 'x'); expect(pace(k, 100)).toBeLessThan(0.3); expect([pace(k, 40), pace(k, 190)]).toEqual([1, 1]); expect(close(k, 100)).toBeGreaterThan(0.95); expect(close(k, 20)).toBe(0);
  });
  it('a man sent flying is worth following, and one who takes another with him more so', () => {
    const go = (f: number, d: number, men: Record<number, object>) => { const y = F[f], w = stage('mercer', men); w.guards.forEach((g) => { if (g.st !== 'away') Object.assign(g, { px: g.x, y, py: y, top: y }); }); Object.assign(w.guards[3], { st: 'ko', flung: 2, vx: 15 * d, vy: -4 }); w.guards[3].y -= 0.05; return watch(w, 3).beats; };
    const far = go(1, 1, { 3: { x: 4 } }).find((b) => b.kind === 'flight')!; expect(far).toMatchObject({ n: 0, who: 3 }); expect(far.line).toMatch(/^1\d metres$/); // along the floor
    const down = go(2, -1, { 3: { x: 4 } }).find((b) => b.kind === 'flight')!; expect(down.line).toBe('Two floors'); expect(down.v).toBeGreaterThan(20);
    const strike = go(1, 1, { 3: { x: 4 }, 4: { x: 7 } }).find((b) => b.kind === 'bowl')!; expect(strike).toMatchObject({ line: 'Strike', who: 4 }); expect(strike.n).toBeGreaterThan(0); // the one who didn\u2019t see it coming
  });
  it('time all but stops for the hit, and it\u2019s soon over', () => { const c: Clip = { call: 0, v: 90, kind: 'drop', line: '', x: 0, y: 0, n: 200, from: 100, to: 300, hits: [{ n: 150, v: 40, x: 0, y: 0 }, { n: 200, v: 90, x: 0, y: 0 }] }; expect(pace(c, 200)).toBeLessThan(0.1); expect(pace(c, 150)).toBeGreaterThan(0.2); expect(pace(c, 150)).toBeLessThan(0.45); for (let n = 100; n < 300; n += 0.25) expect(Math.abs(pace(c, n + 0.25) - pace(c, n))).toBeLessThan(0.12); let t = 0; for (let n = 100; n < 300; n++) t += 1 / 60 / pace(c, n); expect(t).toBeLessThan(8); expect(until(c, 199)).toBeLessThan(0.25); expect(pace(c, 195, true)).toBeLessThanOrEqual(0.22); });
  it('says something else the second time', () => { const c = (call: number): Clip => ({ call, v: 70, kind: 'bowl', line: 'Strike', x: 0, y: 0, n: 100, from: 50, to: 150 }); expect(pick({ v: '', calls: [], clips: [c(0), c(3)] }).map((q) => q.line)).toEqual(['Strike', 'Strike two']); });
  it('every clip plays back as it happened, with whoever it\u2019s about in the picture', () => {
    const ids = ['mercer', 'bank-7k3f-1', 'house-aa1-2', 'depot-1q-3', 'flats-ab12-4', 'tower-7k3f-3'], r = blank('test'), last: number[][] = [], moved: number[] = [];
    ids.forEach((id, call) => { const eyes = new Scout(), rec = new Recorder(id, [], []); play(id, call + 2, false, false, (w, c) => { rec.push(c); eyes.see(w, rec.n - 1); }); const clips = eyes.cut(call); r.calls.push({ day: call, name: levelOf(id).place ?? id, s: clips.length ? rec.save() : '' }); r.clips.push(...clips);
      const d = load(rec.save()), w = newWorld(levelOf(d.lv), d.kit, d.ups, d.city, d.rep, d.titles, d.wounds), again = new Scout(); const cut: number[] = []; d.cmds.forEach((c, n) => { step(w, c); again.see(w, n);
        clips.forEach((k, i) => { if (n < k.from || n > k.to) return; for (const asp of [740 / 340, 568 / 320]) { const q = frame(k, n, w.hero, (j) => w.guards[j], asp), b = lean(q.tilt, asp), inside = (o: { x: number; y: number }) => Math.abs(o.x - q.x) < ((TALL * asp) / 2 / b) * q.z && Math.abs(o.y - 0.9 - q.y) < ((TALL * SHOWN) / 2 / b) * q.z, m = k.who === undefined ? null : w.guards[k.who]; expect(q.z).toBeGreaterThan(0.3); expect(q.z).toBeLessThan(1.25); expect(n <= k.n || !m ? inside(w.hero) : inside(w.hero) || inside(m)).toBe(true); if (asp > 2) { if (n > k.from) cut.push(Math.hypot(q.x - last[i][0], q.y - last[i][1])); last[i] = [q.x, q.y]; } } }); }); expect(again.cut(call)).toEqual(clips); moved.push(...cut); });
    moved.sort((a, b) => a - b); console.log('camera, metres a tick: half', moved[moved.length >> 1].toFixed(2), '99%', moved[Math.floor(moved.length * 0.99)].toFixed(2), 'most', moved[moved.length - 1].toFixed(2)); expect(moved[moved.length - 1]).toBeLessThan(2);
    const l = pick(r); expect(l.length).toBeGreaterThan(3); console.log(l.map((c) => `${r.calls[c.call].name}: ${c.line} ${Math.round(c.v)}`).join('\n'));
  }, 60000);
});
