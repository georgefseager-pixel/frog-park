import { describe, expect, it } from 'vitest';
import { headline, tally } from '../src/headline';
import { extras } from '../src/sim/extras';
import { levelOf } from '../src/sim/gen';
import { flaws } from '../src/sim/out';
import { goalLine, twist, type Twist } from '../src/sim/level';
import { BOUND } from '../src/sim/panels';
import { ahead, going } from '../src/sim/place';
import type { PowerId } from '../src/sim/powers';
import { load, Recorder } from '../src/sim/replay';
import { gentle } from '../src/sim/run';
import { harm, things } from '../src/sim/wreck';
import { checkWin, cloneWorld, DT, down, newWorld, quiet, settled, step, targets, type Cmd, type World } from '../src/sim/sim';
import { ALL_WOES } from '../src/sim/woes';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s / DT && !w.over; i++) step(w, { ...N, ...c }); return w; };
const ALL = Array.from({ length: 90 }, (_, i) => `mech-${(i * 257 + 40).toString(36)}-${i % 6}`).map((c) => levelOf(c)), JOBS = ALL.filter((l) => l.goal!.k === 'stop');
/** The hero aboard, and everybody else held where he is with his back turned. */
const still = (l = JOBS[0], kit: PowerId[] = [], ups: string[] = []) => { const w = newWorld(l, kit, ups); w.guards.forEach((g) => { g.x = g.px = 400 + g.id * 9; g.st = 'held'; g.waitT = 999; }); step(w, N); return w; };
const stand = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', vx: 0, vy: 0 }); step(w, N); return w; };
const press = (w: World, i: number) => { const q = w.loot[i]; stand(w, q.x, q.y); step(w, { ...N, use: ['item', i] }); return run(w, 1.2); };
const ends = (w: World) => { const B = w.lv.building, f = w.lv.out!.mech!.f; return f > 0 ? B.x0 - 1.4 : B.x1 + 1.4; };
describe('stop the mech', () => {
  it('a mech gets the four jobs that suit it, and this one most', () => {
    const n: Record<string, number> = {}; for (const l of ALL) n[l.goal!.k] = (n[l.goal!.k] ?? 0) + 1; expect(Object.keys(n).sort()).toEqual(['boss', 'clear', 'free', 'stop']); expect(n.stop).toBeGreaterThan(Math.max(n.boss, n.clear, n.free)); expect(new Set(JOBS.map((l) => l.goal!.what))).toEqual(new Set(BOUND));
  });
  it('two or three panels you can get to, one of them where he drives from, and the time to do it', () => {
    for (const l of JOBS) { const q = l.items!, p = things(l).filter((o) => o.k === 'panel'); expect(q.length, l.id).toBe(l.danger ? 3 : 2); expect(p.length, l.id).toBe(q.length); expect(things(l).some((o) => o.k === 'cockpit' || o.k === 'helm'), l.id).toBe(false); expect(flaws(l), l.id).toEqual([]); expect(new Set(q.map((o) => o.y + ':' + l.rooms.findIndex((r) => o.x > r.x0 && o.x < r.x1 && Math.abs(r.y1 - o.y) < 0.2))).size, l.id).toBe(q.length); expect(l.goal!.secs! % 5).toBe(0); expect(l.goal!.secs, l.id).toBeGreaterThanOrEqual(60); expect(l.goal!.secs, l.id).toBeLessThanOrEqual(110); expect(l.call).toContain(`${l.goal!.secs} seconds`); expect(goalLine(l)).toBe('Stop the mech'); }
  });
  it('the clock starts when you do, seen or not', () => { const w = still(), s = w.lv.goal!.secs!; run(w, 10); expect(w.stats.spotted).toBe(0); expect(w.fuse).toBeCloseTo(s - 10, 0); });
  it('switch them all off and it stops, short of it, however late', () => {
    for (const l of JOBS.slice(0, 8)) for (const late of [false, true]) {
      const w = still(l), n = l.items!.length; for (let i = 0; i < n - 1; i++) press(w, i); expect(w.done, l.id).toBe(0); expect(going(w)).toBe(l.out!.mech!.v); if (late) w.fuse = 1.3; const was = ahead(w); press(w, n - 1); expect(w.done, l.id).toBeGreaterThan(0); expect(settled(w)).toBe(true); expect(w.fuse).toBeGreaterThan(0);
      let v = going(w), hops = 0; for (let i = 0; i < 60 * 4; i++) { step(w, N); const g = going(w); if (g > v + 1e-9) hops++; v = g; } expect([v, hops], l.id).toEqual([0, 0]); expect(ahead(w), l.id).toBeGreaterThan(1); expect(ahead(w)).toBeLessThan(was); const f = w.fuse; run(w, 3); expect(w.fuse).toBe(f); expect([w.over, w.boom]).toEqual([0, false]);
      const e = w.lv.exits[0]; stand(w, e.x, e.y); step(w, { ...N, use: ['exit', 0] }); run(w, 5); expect(w.over, l.id).toBe(2); expect(headline(tally(w, 0, 0, 0))[0]).toMatch(/stop/i);
    }
  });
  it('everyone up but you goes flying, and three of them have something to say about it', () => {
    const w = newWorld(JOBS.find((l) => l.guards.length > 8)!); step(w, N); w.guards.forEach((g) => { g.waitT = 999; }); w.items = w.items.map((_, i) => i > 0); const q = w.loot[0]; w.guards.forEach((g) => { if (Math.hypot(g.x - q.x, g.y - q.y) < 9) { g.st = 'ko'; g.found = true; } }); w.stats.spotted = 0; harm(w, things(w.lv).find((o) => o.k === 'panel' && Math.abs(o.x - q.x) < 0.2 && Math.abs(o.y - q.y) < 0.2)!, 9, 0, 0, true); step(w, N); step(w, N);
    expect(w.done).toBeGreaterThan(0); const up = w.guards.filter((g) => !down(g) && g.st !== 'away'); expect(up.length).toBeGreaterThan(2); expect(up.map((g) => g.st)).toEqual(up.map(() => 'stun')); expect(w.hero.st).not.toBe('stun'); run(w, 6); expect(w.place!.asked).toBeGreaterThan(0); expect(w.place!.asked).toBeLessThanOrEqual(3); expect(w.guards.every((g) => g.st !== 'dead')).toBe(true);
  });
  it('broken is as good as off', () => { const w = still(); for (const o of things(w.lv).filter((q) => q.k === 'panel')) harm(w, o, 9, 0, 0, true); run(w, 0.1); expect(w.items.every(Boolean)).toBe(true); expect(w.done).toBeGreaterThan(0); });
  it('too late: it gets there, and so do you', () => {
    const w = still(JOBS[1]); w.fuse = 0.5; run(w, 1); expect(w.place!.crash).toBeGreaterThan(0); expect([w.boom, w.over]).toEqual([false, 0]); w.items = w.items.map(() => true); run(w, 4); expect([w.boom, w.over, w.done]).toEqual([true, 1, 0]); expect(ahead(w)).toBeLessThan(0.5); expect(headline(tally(w, 0, 0, 0)).join()).not.toMatch(/undefined|NaN/); // it doesn't count once it's too late
  });
  it('nobody left standing doesn\u2019t stop it', () => { const w = still(); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); checkWin(w); run(w, 2); expect(w.cleared).toBeGreaterThan(0); expect(w.done).toBe(0); expect(settled(w)).toBe(false); expect(quiet(w)).toBe(false); expect(going(w)).toBeGreaterThan(0); });
  it('get off early and it goes without you', () => { const w = still(), t = w.lv.goal!.what; Object.assign(w.hero, { x: ends(w), px: ends(w), y: -4, py: -4, peak: -4, st: 'air' }); for (let i = 0; i < 9 / DT; i++) step(w, N); expect([w.over, w.boom, w.hero.st]).toEqual([3, true, 'ground']); const T = tally(w, 0, 0, 0); expect(T.fled).toBe(true); expect(headline(T).join(' ').toLowerCase()).toContain(t); });
  it('rewind takes the clock back, dead stop holds it and super speed slows it', () => {
    const s = still(JOBS[0], ['stop']); step(s, { ...N, pick: 'stop' }); const a = s.fuse; run(s, 1); expect(a - s.fuse).toBeLessThan(0.1); const h = still(); h.hero.haste = 9; const b = h.fuse; run(h, 3); expect(b - h.fuse).toBeCloseTo(0.5, 1); const w = still(), c = cloneWorld(w); run(c, 3); expect(c.fuse).toBeLessThan(w.fuse); expect(c.place).not.toBe(w.place);
  });
  it('powers that reach things reach the switch', () => {
    const w = still(JOBS[0], ['tele', 'ice', 'volt', 'laser', 'web', 'hook']), q = w.loot[0]; stand(w, q.x + (w.lv.rooms.some((r) => q.x + 1.6 > r.x0 && q.x + 1.6 < r.x1 && Math.abs(r.y1 - q.y) < 0.2) ? 1.4 : -1.4), q.y); let n = 0; for (const k of w.hero.kit) { const l = extras(w, k).filter((o) => o.kind === 'panel'); if (l.length) { n++; expect(l[0].label, k).toBeTruthy(); } } expect(n).toBeGreaterThan(2); stand(w, q.x, q.y); expect(targets(w).find((o) => o.kind === 'item')!.label).toBe('Switch it off');
  });
  it('a Pacifist can do it, and last night\u2019s trouble doesn\u2019t spoil it', () => {
    expect(gentle('stop')).toBe(true); for (const l of JOBS.slice(0, 12)) for (const t of [['man'], ['gun'], ['helmet', 'torch'], ['cut'], ['boards'], ['snipe'], ['bait'], ['hunt']] as Twist[][]) { const o = twist(l, t); expect(flaws(o).filter((f) => f !== 'wrong danger'), `${l.id} ${t}`).toEqual([]); expect(o.goal).toEqual(l.goal); expect(o.items).toEqual(l.items); expect(o.call, `${l.id} ${t}`).toContain(`${l.goal!.secs} seconds`); expect(newWorld(o).fuse).toBe(l.goal!.secs); }
  });
  it('whatever\u2019s wrong with you, it can be done', () => { for (const k of ALL_WOES) { const w = newWorld(JOBS[2], [], [], [], 0, [], 0, [k]); w.guards.forEach((g) => { g.x = g.px = 400 + g.id * 9; g.st = 'held'; }); step(w, N); w.items.forEach((_, i) => { for (let t = 0; t < 6 && !w.items[i]; t++) press(w, i); }); run(w, 0.2); expect(w.done, k).toBeGreaterThan(0); } });
  it('a recording of it plays back the same', () => {
    const l = JOBS[3], w = newWorld(l, []), r = new Recorder(l.id); for (let i = 0; i < 600; i++) { const c = { ...N, mx: i % 240 < 120 ? 1 : -1, ...(i % 50 === 20 ? { use: ['item', 0] as Cmd['use'] } : {}) }; r.push(c); step(w, c); } const d = load(r.save()), v = newWorld(levelOf(d.lv), d.kit, d.ups); for (const c of d.cmds) step(v, c); expect([v.fuse, v.hero.x, v.items]).toEqual([w.fuse, w.hero.x, w.items]);
  });
});
