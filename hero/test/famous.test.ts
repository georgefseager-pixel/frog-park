import { describe, expect, it } from 'vitest';
import { find } from './find';
import { FAMOUS, craneAt, hauntAt, nookAt, nookNear } from '../src/sim/famous';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import type { PowerId } from '../src/sim/powers';
import { things, whole } from '../src/sim/wreck';
import { UPS } from '../src/sim/ups';
import { cloneWorld, down, forecast, newWorld, sees, spanOf, step, upright, works, type Cmd, type Guard, type World } from '../src/sim/sim';
import { MORE, REDONE } from './more';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) { if (e.k === 'fx') f.push(e.name); if (e.k === 'say') f.push(e.text); } } return f; };
type Man = [number, number, Record<string, unknown>?];
/** A lit room from x 10 to 25.7 with a whole floor, a statue at 17.2 and a pot plant at 25, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = []) {
  const y = F[2], w = newWorld(LEVELS.mercer(), kit, ups); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: F[2], y1: F[2] + 0.3 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = g.tallied = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0) => { tap(w, k); step(w, { ...N, cast: [dx, dy] }); return w; }, st = (w: World, i = 3) => w.guards[i].st, away = (w: World) => { w.hero.x = w.hero.px = 5; w.hero.hid = 99; return w; };
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); }, HOT = { st: 'fight', seen: true, aware: 1, f: -1 };
describe('the powers you get for a name', () => {
  up('tea.pot tea.far', () => {
    const go = (u: string[], men: Man[], x = 14) => away(tap(at(['tea'], u, x, men), 'tea')); const a = go([], [[3, 20], [4, 23.5]]), f = run(a, 9); expect([st(a), a.guards[3].cup, st(a, 4), a.mugs[0].n, a.hero.ammo.tea]).toEqual(['ko', true, 'calm', 0, 1]); expect(f.filter((q) => q === 'sleep').length).toBe(1); expect(f).toContain('sip');
    const b = go(['tea.pot'], [[3, 20], [4, 18], [5, 19]]); run(b, 9); expect([st(b), st(b, 4), st(b, 5), b.mugs[0].n]).toEqual(['ko', 'ko', 'ko', 0]); const far = (u: string[]) => { const w = go(u, [[3, 23]], 12); run(w, 12); return st(w); }; expect([far([]), far(['tea.far'])]).toEqual(['calm', 'ko']);
    const c = at(['tea'], [], 14, [[3, 17, HOT]]); tap(c, 'tea'); run(c, 0.8); expect(c.guards[3].job).not.toBe('tea'); // he's got other things on his mind
    const d = tap(at(['tea'], [], 14, [[3, 19, { f: -1 }]]), 'tea'); run(d, 6); expect(d.stats.spotted).toBeGreaterThan(0); expect(st(d)).not.toBe('ko'); // and he can see you standing next to it
    const e = go([], [[3, 20], [4, 24.5, { f: -1, a: 15.5, b: 24.5, waitT: 7 }]]), g = run(e, 14); expect(st(e)).toBe('ko'); expect(g.some((q) => ['Long shift.', 'Bless him.', 'Leave him. He was on nights.'].includes(q))).toBe(true); expect(g).not.toContain('Man down!'); expect(st(e, 4)).toBe('calm');
    const h = at(['tea'], [], 14, []); tap(h, 'tea'); run(h, 1); tap(h, 'tea'); expect(h.hero.ammo.tea).toBe(1); // one cup's enough
  });
  up('haunt.drop haunt.last', () => {
    const men: Man[] = [[3, 18], [4, 21], [5, 24, { kind: 'thug' }]], go = (u: string[] = [], m = men) => cast(at(['haunt'], u, 12, m), 'haunt', 8), inn = (w: World) => w.guards.filter((g) => g.x > 10 && g.x < 25.7 && Math.abs(g.y - F[2]) < 0.5 && upright(g)).length; const a = go(); expect(a.haunt).not.toBeNull(); away(a); run(a, 5.5); expect(inn(a)).toBe(0); expect(a.guards.filter((g) => g.x < 400).every(upright)).toBe(true); expect([a.guards[3].kind, a.hero.ammo.haunt]).toEqual(['gun', 0]);
    const b = away(go(['haunt.drop'])); run(b, 2); expect([b.guards[3].kind, b.guards[4].kind, b.stats.disarmed]).toEqual(['thug', 'thug', 2]); const c = away(go(['haunt.last'])); run(c, 5); expect(c.guards.filter((g) => g.x < 400 && g.st === 'ko').length).toBe(1); const n = go([], []); run(n, 7); expect(n.haunt).toBeNull();
    const d = go([], [[3, 18, HOT]]); d.hero.inv = 99; run(d, 1); expect(d.guards[3].shy).toBeGreaterThan(3); expect(sees(d, d.guards[3])).toBe(0); expect(d.stats.shots).toBe(0); // you're the last thing on his mind
  });
  for (const places of [['flats', 'bank', 'tower', 'house'], ['hospital', 'club', 'museum'], ['depot', 'train', 'docks', 'site']]) it(`sends people out of the room, and never out of a window: ${places.join(', ')}`, () => {
    let gone = 0, all = 0, fell = 0; for (const s of places) for (let i = 0; i < 2; i++) { const w = newWorld(generate(`${s}-hn${i}-3`), ['haunt']); for (const g of w.guards.filter((q) => q.kind !== 'snipe' && q.stair < 0 && !q.cop && !(q.kind === 'look' && !w.lv.stairs.some((o) => spanOf(w, o.x0, o.y0) === spanOf(w, q.x, q.y) || spanOf(w, o.x1, o.y1) === spanOf(w, q.x, q.y))))) { /* not the ones up a roof with no way down */ const c = cloneWorld(w); c.ghost = false; Object.assign(c.hero, { x: g.x, px: g.x, y: g.y, py: g.y, peak: g.y, st: 'ground', hid: 9, inv: 99 }); cast(c, 'haunt', 0.01, 0.1); if (!c.haunt) continue; const q = { ...c.haunt }, m = c.guards[g.id]; run(c, 6.5); all++; if (m.x < q.x0 - 0.2 || m.x > q.x1 + 0.2 || Math.abs(m.y - q.y1) > 0.8 || m.stair >= 0 || m.st === 'stun') gone++; if (down(m) && m.y > -0.5 && g.y < -3) fell++; } } expect([all > 15, fell]).toEqual([true, 0]); expect(gone / all).toBeGreaterThan(0.85);
  });
  it('pointing off the end of the building still means that floor', () => {
    const w = newWorld(find('house', 1, (l) => l.spans.some((q) => q.y === -3.4 && q.x0 < 1.5 && q.x1 > 14) && l.rooms.some((q) => q.y1 === -3.4 && q.x0 < 2 && q.x1 > 3) && l.building.x1 > 15), ['haunt', 'crane']), h = w.hero; Object.assign(h, { x: 13.5, px: 13.5, y: -3.4, py: -3.4, peak: -3.4, st: 'ground' }); const q = hauntAt(w, -17, -0.4)!, r = w.lv.rooms[q.room]; expect([r.y1, r.x0 < 2]).toEqual([-3.4, true]); expect(hauntAt(w, -6, 0)!.room).toBe(q.room);
    for (const d of [-40, 40]) { const c = craneAt(w, d, 0)!; expect([c.y, Math.sign(c.side)]).toEqual([-3.4, Math.sign(d)]); expect(c.X).toBeGreaterThan(w.lv.building.x0); expect(c.X).toBeLessThan(w.lv.building.x1); }
  });
  up('peek.out peek.arms', () => {
    const go = (u: string[], men: Man[], x = 16.4) => tap(at(['peek'], u, x, men), 'peek'); const a = go([], [[3, 22, { a: 11.5, b: 22, waitT: 1, goal: 0, f: -1 }]]); expect([a.hero.nook >= 0, a.hero.ammo.peek]).toEqual([true, 1]); run(a, 0.5); expect(sees(a, a.guards[3])).toBe(0); const f = run(a, 6); expect(f).toContain('stuffed'); expect([st(a), a.guards[3].tied, a.guards[3].nook >= 0, a.hero.nook, a.hero.st]).toEqual(['ko', true, true, -1, 'ground']); expect(Math.abs(a.hero.x - 17.2)).toBeGreaterThan(0.6);
    const q = things(a.lv).find((t) => t.i === a.guards[3].nook)!; a.harm[q.i] = q.hp; run(a, 0.2); expect([a.guards[3].nook, a.guards[3].tied]).toEqual([-1, false]); // there goes the statue
    const out = go([], []); run(out, 0.2, { mx: 1 }); expect(out.hero.nook >= 0).toBe(true); run(out, 0.6, { mx: 1 }); expect(out.hero.nook).toBe(-1); expect(works(at(['peek'], [], 13), 'peek')).toBe(false); const hot = go([], [[3, 21, HOT]]); expect(sees(hot, hot.guards[3])).toBe(2); // he watched you get in
    const b = (u: string[]) => { const w = go(u, []); run(w, 0.5); step(w, { ...N, leap: [6, 0] }); return w.hero.x; }; expect(b([])).toBeLessThan(19); expect(b(['peek.out'])).toBeGreaterThan(23); const w = go(['peek.out'], []); expect(nookAt(w, 6, 0)!.x).toBeCloseTo(25, 0); const c = (u: string[]) => { const z = go(u, [[3, 20.4]]); run(z, 2); return st(z); }; expect([c([]), c(['peek.arms'])]).toEqual(['calm', 'ko']);
  });
  up('crane.far crane.roof', () => {
    const go = (u: string[], men: Man[], dx = 4) => { const w = at(['crane'], u, 14, men); w.hero.inv = 0; return cast(w, 'crane', dx); }; const a = go([], [[3, 17, HOT], [4, 22, { st: 'stun', t: 9 }], [5, 20]]); expect([a.ball!.X, a.hero.ammo.crane]).toEqual([18, 0]); const hit = craneAt(at(['crane'], [], 14, [[3, 17, HOT], [4, 22, { st: 'stun', t: 9 }], [5, 20]]), 4, 0)!.ids.slice().sort(); a.hero.hid = a.hero.inv = 99; const f = run(a, 6); expect(f).toContain('swung'); expect([hit, st(a, 4), st(a, 5) === 'ko', a.guards[5].flat, a.ball, a.hero.wounds]).toEqual([[4], 'ko', false, 0, null, 0]); // the one who can see it coming gets down
    const back = go(['crane.far'], [[3, 17, HOT], [5, 20]]), aim = craneAt(at(['crane'], ['crane.far'], 14, [[3, 17, HOT], [5, 20]]), 4, 0)!.ids; back.hero.inv = 99; run(back, 4); expect([aim, st(back), st(back, 5) === 'ko']).toEqual([[3], 'ko', false]); // the one with his mind on you doesn\u2019t
    const h = go([], [], 0.3); run(h, 4); expect(h.hero.wounds).toBe(1); // mind out
    const X = (u: string[]) => craneAt(at(['crane'], u, 14), 4, 0)!.X; expect(X([])).toBe(18); expect(X(['crane.far'])).toBeLessThan(0); const r = (u: string[]) => { const w = go(u, [], 6); run(w, 3); return w.holes.length; }; expect(r(['crane.roof'])).toBeGreaterThan(r([]));
  });
  it('the ball comes in through the wall of anything with walls, and there\u2019s nothing left standing where it\u2019s been', () => {
    for (const s of ['flats', 'bank', 'tower', 'house', 'hospital', 'club', 'museum', 'depot', 'train', 'docks', 'site', 'fair', 'zoo', 'blimp', 'prison']) { let walls = 0, broke = 0; for (let i = 0; i < 3; i++) { const w = newWorld(generate(`${s}-cr${i}-3`), ['crane'], ['crane.far']), g = w.guards.find((q) => q.stair < 0 && q.kind !== 'snipe')!; Object.assign(w.hero, { x: g.x, px: g.x, y: g.y, py: g.y, peak: g.y, st: 'ground', inv: 99, hid: 9 }); const q = craneAt(w, 3, 0.2); if (!q) continue; cast(w, 'crane', 3, 0.2); expect(w.ball).not.toBeNull(); run(w, 15); expect(w.ball).toBeNull(); for (const o of w.guards) expect(Number.isFinite(o.x + o.y)).toBe(true); walls += w.stats.walls + w.stats.glass + w.stats.burst; broke += things(w.lv).filter((t) => t.y1 > q.y - 1 && t.y0 < q.y - 0.6 && t.y1 < q.y + 0.4 && t.x > Math.min(q.x0, q.X) && t.x < Math.max(q.x0, q.X) && whole(w, t)).length; } expect([s, walls > 1 || s === 'site', broke]).toEqual([s, true, 0]); }
  }, 40000);
  it('hits you as well, and you let go of whoever you had', () => {
    for (const [mine, his] of [['pin', 'pinned'], ['choke', 'held']] as const) { const w = cast(at(['crane'], ['crane.far'], 14, [[3, 14.3, { helm: true }]]), 'crane', 6), h = w.hero, g = w.guards[3]; h.inv = 0; const hold = () => { if (w.ball!.ph < 1) { Object.assign(h, { st: mine, g: 3, t: 0 }); Object.assign(g, { st: his, x: 14.3, t: 0 }); } }; hold(); let alone = 0; for (let i = 0; i < 60 * 4 && w.ball; i++) { step(w, N); if (w.ball) hold(); if (g.st === his && !(h.st === mine && h.g === 3)) alone++; } expect([h.wounds, alone]).toEqual([1, 0]); }
  });
  it('nothing on the motorway', () => { const w = newWorld(generate('road-cr1-3'), ['crane']); expect(craneAt(w, 5, 0)).toBeNull(); });
  it('being hit puts a stop to it', () => { const w = tap(at(['peek'], [], 16.4, [[3, 21, HOT]]), 'peek'); for (let i = 0; i < 300 && !w.hero.wounds; i++) step(w, N); expect([w.hero.wounds, w.hero.nook]).toEqual([1, -1]); });
  it('looking ahead touches nothing', () => { for (const k of FAMOUS) { const w = at([k], [], 16.4, [[3, 20]]); if (['haunt', 'shark', 'crane'].includes(k)) cast(w, k, 3.6); else tap(w, k); run(w, 0.4); const s = (q: World) => JSON.stringify([q.mugs, q.haunt, q.traps, q.ball, q.guards, q.hero, q.doors, q.harm]), a = s(w); forecast(w, [5, -5]); const c = cloneWorld(w); run(c, 3); expect([k, s(w) === a]).toEqual([k, true]); } });
  it('the same thing happens twice', () => { for (const k of FAMOUS) { const go = () => { const w = at([k], [], 16.4, [[3, 20], [4, 23, HOT]]); if (['haunt', 'shark', 'crane'].includes(k)) cast(w, k, 3.6); else tap(w, k); run(w, 5); return w.guards.map((g: Guard) => [g.x, g.y, g.st]).join(); }; expect(go()).toBe(go()); } });
  it('none left out', () => { expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => (!UPS[u].and || seen.has(u)) && (FAMOUS.includes(UPS[u].p as PowerId) && !REDONE.includes(UPS[u].p!) && !MORE.includes(u))).sort()); expect(nookNear(at(['peek'], [], 13))).toBeNull(); });
});
