import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { ALL_ORIGINS, FOCUS, POWERS, type PowerId } from '../src/sim/powers';
import { MORE, REDONE } from './more';
import { UPS } from '../src/sim/ups';
import { mileOf } from '../src/sim/miles';
import { choices, fresh } from '../src/sim/week';
import { firsts, newRun, pool, rewards, take, wild } from '../src/sim/run';
import { forecast, leapVel, newWorld, sees, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) if (e.k === 'fx') f.push(e.name); } return f; };
/** Mercer Street's lit gallery (floor 2, x 10 to 25.7), with only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: [number, number, Record<string, unknown>?][] = [], fl = 2) {
  const y = F[fl], w = newWorld(LEVELS.mercer(), kit, ups); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 13.2, y0: F[2], y1: F[2] + 0.3 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0.4) => { tap(w, k); step(w, { ...N, cast: [dx, dy] }); return w; }, st = (w: World, i = 3) => w.guards[i].st;
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); }, HOT = { st: 'fight', seen: true, aware: 1 };
describe('Animal', () => {
  up('claw.tear claw.pad', () => {
    const go = (u: string[]) => tap(at(['claw'], u, 14, [[3, 15.5], [4, 12.2]]), 'claw'); expect(st(go([]))).toBe('dead'); expect(st(go([]), 4)).not.toBe('dead'); expect(st(go(['claw.pad']))).toBe('ko'); expect(go([]).hero.wait.claw).toBeGreaterThan(1);
    const wall = (u: string[]) => { const w = newWorld(LEVELS.roof(), ['claw'], u); const s = w.lv.solids.find((q) => q.k === 'wall' && q.x0 > 14)!; Object.assign(w.hero, { x: s.x0 - 0.5, px: s.x0 - 0.5, y: 0, f: 1 }); tap(w, 'claw'); return w.holes.length; }; expect(wall([])).toBe(0); expect(wall(['claw.tear'])).toBe(1);
  });
  it('crawls up a wall, along the ceiling, unseen, and drops', () => {
    const w = at(['crawl'], [], 25, [[3, 20, { f: -1 }]]); run(w, 0.5, { my: -1 }); expect(w.hero.st).toBe('ground'); tap(w, 'crawl'); run(w, 0.6, { my: -1 }); expect(w.hero.st).toBe('hang'); expect(w.hero.y).toBeLessThan(F[2] - 1.5); const y = w.hero.y; run(w, 1.2, { mx: -1 }); expect(w.hero.st).toBe('hang'); expect(w.hero.x).toBeLessThan(23); expect(w.hero.y).toBeCloseTo(y, 1); w.guards[3].f = 1; expect(sees(w, w.guards[3])).toBe(0); expect(w.stats.spotted).toBe(0);
    const o = at(['crawl'], ['crawl.long'], 23); tap(o, 'crawl'); run(o, 0.5, { my: -1 }); run(o, 1.6, { mx: 1 }); expect(o.hero.x).toBeGreaterThan(26.5); expect(o.hero.st).toBe('hang'); expect(o.hero.y).toBeCloseTo(w.hero.y, 0);
    run(w, 0.5, { my: 1 }); expect(['ground', 'air', 'pin']).toContain(w.hero.st); const c = at(['crawl'], [], 16); tap(c, 'crawl'); step(c, { ...N, leap: leapVel(c, 0.2, -1, 0.7) }); run(c, 0.5); expect(c.hero.st).toBe('hang'); const f = forecast(c, leapVel(c, 1, 0.3, 0.6)); expect(f.end).not.toBe('cling'); run(c, 11); expect(c.hero.st).toBe('ground');
  });
  up('crawl.long crawl.drop', () => { expect(tap(at(['crawl'], ['crawl.long'], 16), 'crawl').hero.crawl).toBeGreaterThan(19); const go = (u: string[]) => { const w = at(['crawl'], u, 16, [[3, 18]]); tap(w, 'crawl'); step(w, { ...N, leap: leapVel(w, 0.01, -1, 0.7) }); run(w, 0.4); expect(w.hero.st).toBe('hang'); w.hero.x = 18; run(w, 0.6, { my: 1 }); return st(w); }; expect(go([])).toBe('pinned'); expect(go(['crawl.drop'])).toBe('ko'); });
  up('x.spider', () => { const w = at(['web', 'crawl'], ['x.spider'], 16, [[3, 19]]); tap(w, 'crawl'); step(w, { ...N, leap: leapVel(w, 0.01, -1, 0.7) }); run(w, 0.4); cast(w, 'web', 5, 2); expect([st(w), w.guards[3].found]).toEqual(['ko', true]); });
});
describe('Glide', () => {
  const go = (u: string[], x: number, men: [number, number, Record<string, unknown>?][], tool = true) => { const w = at(['glide'], u, x, men); if (tool) tap(w, 'glide'); return w; }, off = (w: World, y: number) => { Object.assign(w.hero, { st: 'air', y: F[2] - y, py: F[2] - y, peak: F[2] - y, coyote: 1, h: 1.1 }); return w; };
  it('goes further and flatter than a leap, and the picture matches', () => {
    const far = (tool: boolean) => { const w = off(go([], 14, [[3, 25]], tool), 1.6), v = leapVel(w, 1, -0.02, 0.7), f = forecast(w, v); step(w, { ...N, leap: v }); let x = w.hero.x; for (let i = 0; i < 240 && w.hero.st === 'air'; i++) { step(w, N); x = w.hero.x; } if (f.end !== 'fall') expect(f.x).toBeCloseTo(w.hero.st === 'ground' ? f.x : x, 0); return x; }; expect(far(true)).toBeGreaterThan(far(false) + 2);
    const u = go([], 14, []); u.lv = { ...u.lv, solids: [] , panes: [], doors: [], spans: [] }; u.panes = []; u.doors = []; const y0 = u.hero.y; step(u, { ...N, leap: [2, -14] }); let top = y0; for (let i = 0; i < 90; i++) { step(u, N); top = Math.min(top, u.hero.y); } expect(y0 - top).toBeLessThan(7);
  });
  up('glide.through glide.far', () => { const hit = (u: string[]) => { const w = off(go(u, 14, [[3, 18], [4, 21]]), 0.9), v = leapVel(w, 1, 0.02, 0.8); step(w, { ...N, leap: v }); for (let i = 0; i < 120; i++) step(w, N); return [st(w), st(w, 4)]; }; expect(hit([])).toEqual(['ko', expect.not.stringMatching(/ko|dead/)]); expect(hit(['glide.through'])).toEqual(['ko', 'ko']); const q = (u: string[]) => { const w = off(go(u, 14, []), 1.5); step(w, { ...N, leap: leapVel(w, 1, 0, 0.8) }); const g = w.hero.glide; let loud = 0; for (let i = 0; i < 200; i++) { step(w, N); for (const e of w.ev) if (e.k === 'noise' && e.what === 'thud') loud++; } return [g, loud]; }; expect(q(['glide.far'])[0]).toBeGreaterThan(q([])[0] * 1.5); expect(q(['glide.far'])[1]).toBe(0); });
});
describe('Trained', () => {
  it('starts with two moves and earns more by hand', () => { const w = at(['counter', 'nerve'], [], 14, [[3, 14.9, { f: 1 }]]); expect(w.hero.focus).toBe(FOCUS.start); tap(w, 'counter'); w.hero.par = 0; tap(w, 'counter'); expect(w.hero.focus).toBe(0); w.hero.par = 0; expect(run(w, 0.02, { pick: 'counter' })).toContain('empty'); step(w, { ...N, use: ['guard', 3] }); run(w, 1); expect(st(w)).toBe('ko'); expect(w.hero.focus).toBe(1); const o = at(['laser'], [], 14, [[3, 14.9]]); o.hero.focus = 0; step(o, { ...N, use: ['guard', 3] }); run(o, 1); expect(o.hero.focus).toBe(0); });
  up('counter.far counter.long', () => { const go = (u: string[], x: number, k = 'thug') => { const w = tap(at(['counter'], u, 14, [[3, x, { ...HOT, f: -1, kind: k }]]), 'counter'); const f = run(w, 3.5); return [f.includes('parry'), st(w) === 'ko', w.hero.wounds]; }; expect(go([], 16)).toEqual([true, true, 0]); expect(go([], 21, 'gun')).toEqual([true, false, 0]); expect(go(['counter.far'], 21, 'gun')).toEqual([true, true, 0]); expect(tap(at(['counter'], ['counter.long'], 14), 'counter').hero.par).toBeGreaterThan(9); });
  up('toss.skip toss.hard', () => { const go = (u: string[]) => cast(at(['toss'], u, 13, [[3, 18], [4, 22]]), 'toss', 5, 0); const a = go([]); expect([st(a), a.guards[3].bare, st(a, 4), a.hero.focus]).toEqual(['stun', true, 'calm', 1]); const b = go(['toss.skip']); expect([b.guards[3].bare, b.guards[4].bare]).toEqual([true, true]); expect(st(go(['toss.hard']))).toBe('ko'); });
  up('guise.close guise.quick', () => {
    const go = (u: string[], body = true) => { const w = at(['guise'], u, 14, [[3, 20, { f: 1 }]]); if (body) Object.assign(w.guards[4], { st: 'ko', x: 14.5, y: F[2], found: true }); tap(w, 'guise'); w.guards[3].f = -1; return w; }; const a = go([]); expect(a.hero.guise).toBeGreaterThan(20); expect(sees(a, a.guards[3])).toBe(0); a.hero.x = 18.8; expect(sees(a, a.guards[3])).toBeGreaterThan(0); expect(go([], false).hero.guise).toBe(0); expect(go(['guise.quick'], false).hero.guise).toBeGreaterThan(20); const c = go(['guise.close']); c.hero.x = 18.8; expect(sees(c, c.guards[3])).toBe(0);
    c.guards[3].f = 1; c.hero.x = 19; step(c, { ...N, use: ['guard', 3] }); run(c, 1); expect(c.hero.guise).toBe(0);
  });
  up('nerve.two nerve.far', () => { const go = (u: string[], men: [number, number, Record<string, unknown>?][]) => { const w = tap(at(['nerve'], u, 14, men), 'nerve'); run(w, 0.6); return [st(w), men[1] ? st(w, 4) : '', w.hero.focus]; }; expect(go([], [[3, 15.4, HOT]])).toEqual(['ko', '', 1]); expect(go([], [[3, 18]])[2]).toBe(2); expect(go(['nerve.two'], [[3, 15.4], [4, 12.4]]).slice(0, 2)).toEqual(['ko', 'ko']); expect(go(['nerve.far'], [[3, 18]])).toEqual(['ko', '', 1]); });
  up('roll.trip roll.far', () => { const go = (u: string[]) => { const w = tap(at(['roll'], u, 14, [[3, 17]]), 'roll'); w.guards[3].f = -1; const s = sees(w, w.guards[3]); run(w, 1.4); return { d: w.hero.x - 14, s, g: st(w) }; }; const a = go([]); expect(a.d).toBeGreaterThan(4); expect(a.g).not.toBe('stun'); expect(go(['roll.trip']).g).toBe('stun'); const c = go(['roll.far']); expect(c.d).toBeGreaterThan(a.d + 3); expect(c.s).toBe(0); expect(a.s).toBeGreaterThan(0); });
  up('x.flow', () => { const go = (u: string[]) => { const w = tap(at(['counter', 'nerve'], u, 14, [[3, 16, { ...HOT, f: -1, kind: 'thug' }]]), 'counter'); run(w, 3); return w.hero.focus; }; expect(go([])).toBe(1); expect(go(['x.flow'])).toBe(2); });
});
it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => (!UPS[u].and || seen.has(u)) && (UPS[u].p && !MORE.includes(u) && (UPS[u].and || !REDONE.includes(UPS[u].p!)) && ['beast', 'skill'].includes(POWERS[UPS[u].p!].from) && !mileOf(UPS[u].p!) && UPS[u].p !== 'sense' || UPS[u].p === 'glide')).sort()));
it('always four to choose from, new ones first, and everything turns up', () => { const p = fresh(); expect(choices(p, Math.random)).toEqual(['gadget', 'alien', 'beast', 'skill']); p.far = 6; p.used = ['gadget', 'alien', 'rad', 'occult', 'none']; const all = new Set<string>(); for (let i = 0; i < 80; i++) { const c = choices(p, Math.random); expect(new Set(c).size).toBe(4); expect(c).toEqual(expect.arrayContaining(['beast', 'skill'])); c.forEach((o) => all.add(o)); } expect(all.size).toBe(8); p.used = ALL_ORIGINS.slice(); const sets = new Set<string>(); for (let i = 0; i < 200; i++) sets.add(choices(p, Math.random).join()); expect(sets.size).toBeGreaterThan(10); });

it('a Wildcard can be offered anything, at every step, and still gets a full hand', () => {
  const seen = new Set<string>(), from = new Set<string>(); for (let i = 0; i < 400; i++) { const r = newRun(); r.origin = 'any'; const l = firsts('any', Math.random); expect(new Set(l).size).toBe(3); l.forEach((k) => { seen.add(k); from.add(POWERS[k].from); }); take(r, l[0]);
    for (let n = 1; n < 6; n++) { r.done.push({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false }); const q = rewards(r, Math.random); expect(new Set(q).size).toBe(3); expect(q.some((k) => wild(r, k))).toBe(false); q.forEach((k) => { if (k in POWERS) seen.add(k); }); take(r, q[i % 3]); } }
  expect(from.size).toBe(7); expect([...seen].sort()).toEqual(pool({ knows: [] }).filter((k) => POWERS[k].use !== 'keep' || seen.has(k)).sort());
});
