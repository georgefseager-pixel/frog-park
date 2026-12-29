import { describe, expect, it } from 'vitest';
import { levelOf, PLACES } from '../src/sim/gen';
import { OUTSIDE } from '../src/sim/out';
import { crooks } from '../src/sim/police';
import { ALL_POWERS } from '../src/sim/powers';
import { FLOAT, going } from '../src/sim/place';
import { harm, things } from '../src/sim/wreck';
import { DT, forecast, leapVel, newWorld, noise, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, CODES = Array.from({ length: 36 }, (_, i) => `mech-${(i * 131 + 40).toString(36)}-${i % 6}`);
const run = (w: World, s: number, c = N) => { for (let i = 0; i < s / DT; i++) step(w, c); return w; };
const make = (code = CODES[3], kit: string[] = [], titles: string[] = []) => { const w = newWorld(levelOf(code), kit as never[], [], [], 0, titles as never[]); w.guards.forEach((g, i) => { if (i) { g.st = 'ko'; g.x = 500; } g.found = true; }); w.guards[0].x = 500; step(w, { mx: 0.01, my: 0 }); return w; };
const M = (w: World) => w.lv.out!.mech!, put = (w: World, x: number, y: number, st = 'ground') => { Object.assign(w.hero, { x, y, st, peak: y, vx: 0, vy: 0 }); return w; };
const goal = (k: string) => { for (const c of CODES) if (levelOf(c).goal!.k === k) return c; throw new Error(k); }, ends = (w: World) => { const B = w.lv.building; return [B.x0 - 1.4, B.x1 + 1.4]; };
describe('the walking mech', () => {
  it('turns up in the week, and it\u2019s never the same one twice', () => {
    expect([...PLACES, ...OUTSIDE]).toContain('mech'); const L = CODES.map((c) => levelOf(c)), plans = new Set(L.map((l) => l.plan)); expect(plans.size).toBeGreaterThan(CODES.length * 0.8); expect(new Set(L.map((l) => l.out!.mech!.body)).size).toBe(4); expect(new Set(L.map((l) => l.out!.mech!.f)).size).toBe(2); expect(new Set(L.map((l) => l.goal!.k)).size).toBeGreaterThan(3);
    for (const l of L) { const m = l.out!.mech!, r = l.rooms.filter((q) => !['deck'].includes(q.style)); expect(r.length, l.id).toBeGreaterThan(4); expect(l.balconies.length, l.id).toBeGreaterThan(0); expect(m.legs.length % 2).toBe(0); for (const x of m.legs) expect(l.solids.some((s) => s.k === 'hull' && x > s.x0 && x < s.x1), l.id).toBe(true); expect((l.start.x - (l.building.x0 + l.building.x1) / 2) * m.f, l.id).toBeLessThan(0); } // you get on at the back
  });
  it('off the front, off the back or off the top of its head, you\u2019ve left', () => {
    for (const c of CODES.slice(0, 10)) for (const e of [0, 1]) for (const done of [false, true]) { const w = make(c); if (done) { w.done = 1; w.cleared = 1; w.items = w.items.map(() => true); w.hostages.forEach((q) => (q.st = 'safe')); w.guards.forEach((g) => (g.st = 'ko')); } put(w, ends(w)[e], -9, 'air'); const x = w.hero.x; run(w, 5); expect(w.over, c).toBe(done ? 2 : 3); expect(w.hero.st).toBe('ground'); expect(w.hero.y).toBe(M(w).street); expect((w.hero.x - x) * M(w).f, c).toBeLessThan(-10); expect(w.hero.wounds).toBe(0); }
  });
  it('the way out is a jump off the back', () => { for (const c of CODES.slice(0, 12)) { const w = make(c), e = w.lv.exits[0]; w.done = 1; w.cleared = 1; w.items = w.items.map(() => true); w.hostages.forEach((q) => (q.st = 'safe')); w.guards.forEach((g) => (g.st = 'ko')); put(w, e.x, e.y); run(w, 0.2); step(w, { ...N, use: ['exit', 0] }); run(w, 5); expect(w.over, c).toBe(2); expect(w.hero.y).toBe(M(w).street); } });
  it('the aim says when a leap would take you off it, and only then', () => {
    let off = 0, on = 0; for (const c of CODES.slice(0, 8)) for (const a of [0.3, 0.8, 1.3, 1.8, 2.3, 2.8]) for (const p of [0.5, 1]) { const w = make(c), v = leapVel(w, Math.cos(a), -Math.sin(a), p), f = forecast(w, v); step(w, { ...N, leap: v }); for (let i = 0; i < 60 * 4 && !w.over; i++) step(w, N); expect(f.end === 'off', `${c} ${a} ${p}`).toBe(w.over > 0); if (w.over) off++; else on++; } expect(off).toBeGreaterThan(8); expect(on).toBeGreaterThan(20);
  });
  it('a man over the side is dead in the road, and it walks on without him', () => { for (const o of [{}, { helm: true }, { st: 'ko', by: 1, found: true }, { cop: true }]) { const w = newWorld(levelOf(CODES[4])); step(w, { mx: 0.01, my: 0 }); const g = w.guards[0]; Object.assign(g, { x: ends(w)[1], y: -3, top: -3, vy: 0.1, ...o }); run(w, 3); expect(g.st, JSON.stringify(o)).toBe('dead'); expect(g.y).toBeCloseTo(M(w).street, 1); const x = g.x; run(w, 1); expect((g.x - x) * M(w).f).toBeLessThan(-4); } });
  it('nobody strolls off it by accident, and once the job\u2019s done they can', () => {
    for (const c of CODES.slice(0, 14)) for (const done of [false, true]) { const w = make(c), e = w.lv.exits[0], d = -M(w).f; if (done) { w.done = 1; w.cleared = 1; w.items = w.items.map(() => true); w.hostages.forEach((q) => (q.st = 'safe')); w.guards.forEach((g) => (g.st = 'ko')); } put(w, e.x, e.y); run(w, 3, { mx: d, my: 0 }); expect(w.over, `${c} ${done}`).toBe(done ? 2 : 0); if (!done) { expect(w.hero.st).toBe('ground'); step(w, { ...N, leap: { x: d * 5, y: -4 } as never }); } }
  });
  it('smash the controls and it stops, and not before', () => {
    let n = 0; for (const c of CODES) { const w = make(c), q = things(w.lv).find((o) => o.k === 'cockpit' || o.k === 'helm'); if (!q) continue; n++; run(w, 1); expect(going(w)).toBe(M(w).v); harm(w, q, 9, 0, 0, true); run(w, 1); expect(going(w)).toBeLessThan(M(w).v); expect(going(w)).toBeGreaterThan(0); run(w, 3); expect(going(w)).toBe(0); if (n > 5) break; } expect(n).toBeGreaterThan(3);
  });
  it('hostages go by parachute', () => {
    const w = make(goal('free')), n = w.hostages.length; expect(n).toBeGreaterThan(0); w.over = 0; w.hostages.forEach((q) => { q.st = 'free'; }); let fast = 0, t = 0; const was = w.hostages.map(() => 0); while (t++ < 60 * 70 && !w.hostages.every((q) => q.st === 'safe' && q.y >= M(w).street)) { step(w, N); w.hostages.forEach((q, i) => { if (q.st === 'safe' && q.out > 1.6) fast = Math.max(fast, q.vy); if (q.st === 'safe' && !was[i]) { was[i] = 1; expect(Math.abs(q.x - w.lv.safe.x)).toBeLessThan(3); } }); } expect(t).toBeLessThan(60 * 70); expect(fast).toBeLessThan(FLOAT + 0.5); expect(w.hostages.every((q) => q.st === 'safe')).toBe(true);
  });
  it('you can\u2019t jump off and leave it to somebody else', () => { const w = make(goal('stop')); w.fuse = 20; put(w, ends(w)[0], -4, 'air'); run(w, 6); expect(w.over).toBe(3); expect(w.boom).toBe(true); });
  it('the police come by helicopter, and end up where you are', () => { let met = 0; for (const c of CODES.slice(5, 9)) { const w = newWorld(levelOf(c)); step(w, { mx: 0.01, my: 0 }); noise(w, w.hero.x, w.hero.y, 60, 'shot'); expect(w.cops!.eta).toBeGreaterThan(0); crooks(w).forEach((g) => { g.st = 'ko'; g.found = true; g.x = 500; }); let near = 1e9; for (let i = 0; i < 60 * 55 && near > 4; i++) { w.hero.inv = 9; w.cleared = 0; step(w, N); for (const g of w.guards) if (g.cop && g.st !== 'away') near = Math.min(near, Math.hypot(g.x - w.hero.x, g.y - w.hero.y)); } if (near <= 4) met++; } expect(met).toBeGreaterThan(2); }, 30000);
  it('every power there is works on it, or does nothing', () => { ALL_POWERS.forEach((k, i) => { const w = newWorld(levelOf(CODES[i % CODES.length]), [k], [], [], 0, []); w.hero.focus = 3; step(w, { mx: 0.01, my: 0 }); const r = w.lv.rooms.filter((q) => q.style !== 'deck')[i % 3]; put(w, (r.x0 + r.x1) / 2, r.y1); for (let t = 0; t < 60 * 12 && !w.over; t++) { w.hero.inv = 9; const c: Cmd = { mx: t % 200 > 150 ? 0.6 : 0, my: 0 }; if (t % 90 === 10) c.pick = k; if (t % 90 === 16 && w.hero.tool) c.cast = [t % 180 > 90 ? 5 : -5, -1]; step(w, c); expect(Number.isFinite(w.hero.x + w.hero.y), k).toBe(true); expect(w.hero.y, k).toBeLessThan(M(w).street + 0.2); } }); }, 60000);
});
