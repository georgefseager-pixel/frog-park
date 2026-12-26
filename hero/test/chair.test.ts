import { describe, expect, it } from 'vitest';
import { chairView } from '../src/sim/chair';
import { generate } from '../src/sim/gen';
import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { booView } from '../src/sim/soul';
import { T } from '../src/sim/tuning';
import { UPS } from '../src/sim/ups';
import { cloneWorld, down, newWorld, step, targets, works, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }; type Man = [number, number, object?];
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : e.k); } return said; };
/** Mercer Street, one floor of it, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], fl = 1) {
  const w = newWorld(LEVELS.mercer(), kit, ups); w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); if (m) Object.assign(g, { kind: 'gun', x: m[1], px: m[1], y: F[fl], py: F[fl], top: F[fl], homeY: F[fl], waitT: 99, f: 1, a: m[1], b: m[1], helm: false, ...m[2] }); else Object.assign(g, { st: 'ko', found: true, x: 500, y: 0 }); });
  Object.assign(w.hero, { x, px: x, y: F[fl], py: F[fl], peak: F[fl], st: 'ground', f: 1, hid: 999 }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, shove = (w: World, dx: number) => { tap(w, 'chair'); step(w, N); step(w, { ...N, cast: [dx, 0] }); return w; }, st = (w: World, i = 3) => w.guards[i].st;
const take = (w: World) => { tap(w, 'chair'); step(w, N); step(w, { ...N, use: ['chair', targets(w).find((t) => t.kind === 'chair')!.id] }); return w; };
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); };
describe('office chair', () => {
  it('takes the first man it meets along with it, and the next one gets knocked over', () => {
    const w = shove(at(['chair'], [], 11, [[3, 13]]), 5); expect(w.hero.ammo.chair).toBe(0); const s = run(w, 0.4); expect([w.chairs[0].who, w.guards[3].seat, st(w)]).toEqual([3, w.chairs[0].id, 'stun']); expect(s).toContain('scoop'); expect(run(w, 3)).toContain('burst'); expect(w.guards[3].x).toBeGreaterThan(17); expect([w.chairs[0].who, down(w.guards[3])]).toEqual([-1, false]); // through the door, and he's back on his feet
    const b = shove(at(['chair'], [], 11, [[3, 13], [4, 15.2]]), 5); run(b, 0.7); expect([b.chairs[0].who, st(b, 4), b.guards[4].seat]).toEqual([3, 'stun', -1]);
  });
  it('goes down the stairs and out of the window, and says so first', () => {
    const go = (x: number, m: number, dx: number, fl: number) => { const w = at(['chair'], [], x, [[3, m]], fl); tap(w, 'chair'); step(w, N); const v = chairView(w, dx)!; step(w, { ...N, cast: [dx, 0] }); const s = run(w, 4); return { w, v, s, st: st(w) }; };
    const a = go(11, 8.6, -5, 1); expect([a.st, a.v.out, a.v.dead]).toEqual(['ko', [3], []]); expect(a.s).toContain('clack'); expect(a.w.guards[3].y).toBeCloseTo(F[0], 1);
    const b = go(21, 23, 5, 1); expect([b.st, b.v.out, b.v.dead]).toEqual(['ko', [3], []]); expect(b.s).toContain('glass'); expect(b.w.guards[3].x).toBeGreaterThan(26.5);
    const c = go(6, 3, -5, 2); expect([c.st, c.v.out, c.v.dead]).toEqual(['dead', [], [3]]); expect(c.w.guards[3].x).toBeLessThan(-0.5); // two floors
  });
  it('never stops at a sill, however it meets it', () => { for (let i = 0; i < 24; i++) { const o = i * 0.013, w = shove(at(['chair'], [], 6 + o, [[3, 3 + o]], 2), -5); run(w, 2.5); expect(w.guards[3].x).toBeLessThan(-0.5); } });
  it('what it says is what happens', () => {
    let n = 0, hit = 0; for (const s of ['bank', 'tower', 'flats', 'house', 'hospital']) for (let k = 0; k < 3; k++) { const l = newWorld(generate(`${s}-ch${k}-3`), ['chair'], []); for (const g of l.guards.slice(0, 5)) for (const f of [1, -1]) { const w = cloneWorld(l); w.ghost = false; Object.assign(w.hero, { x: g.x - f * 2, px: g.x - f * 2, y: g.y, py: g.y, peak: g.y, st: 'ground', f, hid: 999, inv: 99 }); tap(w, 'chair'); if (w.hero.tool !== 'chair' || w.hero.st !== 'ground') continue; const v = chairView(w, f * 5); if (!v) continue; n++; if (!(v.out.length + v.dead.length)) continue; hit++; const fell = new Set<number>(); step(w, { ...N, cast: [f * 5, 0] }); for (let i = 0; i < 276; i++) { step(w, N); for (const q of w.guards) if (down(q)) fell.add(q.id); } for (const i of [...v.out, ...v.dead]) expect(fell.has(i)).toBe(true); for (const i of v.dead) expect(w.guards[i].st).toBe('dead'); expect(w.guards.every((q) => Number.isFinite(q.x + q.y))).toBe(true); } }
    expect(n).toBeGreaterThan(60); expect(hit).toBeGreaterThan(10);
  }, 20000);
  it('stays where it stopped, and it\u2019s yours to fetch', () => {
    const w = shove(at(['chair'], [], 11, []), 5); run(w, 3); const x = w.chairs[0].x; expect(w.chairs[0].vx).toBe(0); expect(works(w, 'chair')).toBe(false); tap(w, 'chair'); expect(w.hero.tool).toBeNull(); while (Math.abs(w.hero.x - x) > 1) step(w, { ...N, mx: 1 }); run(w, 0.4); expect(works(w, 'chair')).toBe(true); tap(w, 'chair'); expect(w.hero.tool).toBe('chair'); step(w, N); step(w, { ...N, cast: [-5, 0] }); run(w, 0.5); expect(w.chairs.length).toBe(1); expect(w.chairs[0].x).toBeLessThan(x - 2);
  });
  it('you can sit in it: it\u2019s quicker than running, and it isn\u2019t fussy about people', () => {
    const w = take(at(['chair'], [], 11, [[3, 15]])); expect([w.hero.seat, w.hero.tool, w.hero.jet]).toEqual([w.chairs[0].id, null, 0]); const s = run(w, 1.2, { mx: 1 }); expect(s).toContain('pounce'); expect(st(w)).toBe('stun'); expect(w.hero.vx).toBeGreaterThan(6.5); expect(w.chairs[0].x).toBeCloseTo(w.hero.x, 5); step(w, { ...N, leap: [3, -8] }); expect([w.hero.seat, w.hero.st]).toEqual([-1, 'air']); const x = w.chairs[0].x; run(w, 0.4); expect(w.chairs[0].x).toBeGreaterThan(x); // it carries on without you
    const b = take(at(['chair'], [], 9, [])); for (let i = 0; i < 240 && b.hero.y > F[0] - 0.1 === false; i++) step(b, { mx: b.hero.x > 7.2 ? -1 : 0, my: 1 }); expect(b.hero.y).toBeCloseTo(F[0], 0); // and it does stairs
  });
  up('chair.back', () => {
    const box = (u: string[]) => { const q = at(['chair'], u, 13, [[3, 15]], 0); q.lv = { ...q.lv, solids: [...q.lv.solids, { k: 'wall' as const, x0: 16.6, y0: -3.1, x1: 16.9, y1: 0 }] }; return shove(q, 5); }, b = box(['chair.back']), n = box([]); run(b, 0.35); run(n, 0.35); expect([b.chairs[0].who, n.chairs[0].who]).toEqual([3, -1]); expect(b.chairs[0].vx).toBeLessThan(-4); expect(down(n.guards[3])).toBe(true); expect(run(b, 1)).toContain('caught'); expect(Math.abs(b.chairs[0].x - b.hero.x)).toBeLessThan(1); run(b, 1); expect(down(b.guards[3])).toBe(true);
  });
  up('chair.jet', () => {
    const w = take(at(['chair'], ['chair.jet'], 12, [[3, 10.6]])); expect(w.hero.jet).toBe(T.chairJets); step(w, { ...N, leap: [11, -5] }); expect([w.hero.seat >= 0, w.hero.jet, w.hero.st, st(w)]).toEqual([true, 2, 'air', 'stun']); run(w, 0.4); expect(w.hero.x).toBeGreaterThan(15); step(w, { ...N, leap: [-11, 0] }); step(w, { ...N, leap: [-11, 0] }); expect(w.hero.jet).toBe(0); expect(w.hero.vx).toBeLessThan(-9); while (w.hero.st !== 'ground') step(w, N); step(w, { ...N, leap: [-3, -8] }); expect([w.hero.seat, w.chairs[0].tank]).toEqual([-1, 0]);
    const o = take(at(['chair'], ['chair.jet'], -10, [], 0)); expect(o.hero.seat).toBeGreaterThan(-1); step(o, { ...N, leap: [4, -13] }); run(o, 0.5); expect(o.hero.y).toBeLessThan(-3); // up in the air on it
  });
  up('chair.more', () => { expect([at(['chair'], [], 12).hero.ammo.chair, at(['chair'], ['chair.more'], 12).hero.ammo.chair]).toEqual([1, 2]); const w = shove(at(['chair'], ['chair.more'], 11), 5); run(w, 3); shove(w, 5); expect([w.chairs.length, w.hero.ammo.chair]).toEqual([2, 0]); });
});
describe('out of body', () => {
  it('goes through walls for ten seconds while the rest of you stays put', () => {
    const w = tap(at(['soul'], [], 12), 'soul'); expect(w.hero.soul).not.toBeNull(); expect(w.hero.ammo.soul).toBe(0); run(w, 2, { mx: 1, my: 0.4 }); expect(w.hero.soul!.x).toBeGreaterThan(20); expect(w.hero.x).toBeCloseTo(12, 1); expect(targets(w).every((t) => ['door', 'switch', 'drop'].includes(t.kind))).toBe(true); run(w, 8.2); expect(w.hero.soul).toBeNull(); expect(w.hero.x).toBeCloseTo(12, 1);
    const b = tap(at(['soul'], [], 12), 'soul'); run(b, 1); tap(b, 'soul'); expect([b.hero.soul, b.hero.ammo.soul]).toEqual([null, 0]); // whenever you like
  });
  it('slams doors and flicks lights', () => {
    const w = at(['soul'], [], 14, [[3, 17.3, { f: -1 }]]); w.doors[4].open = false; tap(w, 'soul'); while (w.hero.soul!.x < 16) step(w, { ...N, mx: 1 }); const d = targets(w).find((t) => t.kind === 'door')!; expect(d.label).toBe('Slam'); step(w, { ...N, use: ['door', d.id] }); expect(w.doors[d.id].open).toBe(true); expect(st(w)).toBe('stun'); step(w, { ...N, use: ['door', d.id] }); expect(w.doors[d.id].open).toBe(false);
    const s = targets(w).find((t) => t.kind === 'switch')!, on = w.lights[s.id]; step(w, { ...N, use: ['switch', s.id] }); expect(w.lights[s.id]).toBe(!on); expect(w.hero.x).toBeCloseTo(14, 1);
  });
  it('if anyone finds your body you\u2019re straight back in it, and you can\u2019t leave with somebody watching', () => {
    const w = at(['soul'], [], 14, [[3, 10, { f: 1 }]]); w.hero.hid = 0; tap(w, 'soul'); const s = run(w, 2.5, { my: -1 }); expect(w.hero.soul).toBeNull(); expect(s).toContain('soulback'); expect(s).toContain('spotted'); const b = at(['soul'], [], 14, [[3, 10, { f: 1, st: 'fight', seen: true, aware: 1 }]]); b.guards[3].seen = true; tap(b, 'soul'); expect([b.hero.soul, b.hero.ammo.soul]).toEqual([null, 1]);
  });
  up('soul.boo', () => {
    const go = (u: string[], x: number, fl = 1, dx = 1) => { const w = at(['soul'], u, x, [[3, x + 5 * dx], [4, x + 7 * dx]], fl); w.guards[4].x = 500; w.guards[4].st = 'ko'; tap(w, 'soul'); let v: ReturnType<typeof booView> = null; for (let i = 0; i < 90 && w.guards[3].boo <= 0; i++) { v = booView(w) ?? v; step(w, { ...N, mx: dx, my: 0.1 }); } return { w, v }; };
    const a = go(['soul.boo'], 15); expect(a.w.guards[3].boo).toBeGreaterThan(0); expect(a.w.guards[3].flee).toBe(1); expect(a.v!.out).toEqual([3]); run(a.w, 2.5); expect(down(a.w.guards[3])).toBe(true); expect(a.w.guards[3].x).toBeGreaterThan(26); // out of the window, first floor
    const b = go(['soul.boo'], 8, 2, -1); expect(b.v!.dead).toEqual([3]); run(b.w, 2.5); expect(st(b.w)).toBe('dead'); expect(go([], 15).w.guards[3].boo).toBe(0);
    const c = at(['soul'], ['soul.boo'], 12, [[3, 15], [4, 15.4]]); tap(c, 'soul'); for (let i = 0; i < 60; i++) { step(c, { ...N, mx: 1, my: 0.1 }); expect(c.guards.filter((g) => g.boo > 0).length).toBeLessThan(2); } // one at a time
  });
  up('soul.there', () => {
    const go = (u: string[]) => { const w = tap(at(['soul'], u, 12), 'soul'); run(w, 1.4, { mx: 1, my: 1 }); const q = w.hero.soul!, p = [q.x, q.y]; tap(w, 'soul'); return { w, p }; }, a = go(['soul.there']), b = go([]); expect(a.p[1]).toBeGreaterThan(F[1]); expect(Math.hypot(a.w.hero.x - a.p[0], a.w.hero.y - 0.9 - a.p[1])).toBeLessThan(1.7); run(a.w, 0.5); expect(a.w.hero.y).toBeCloseTo(F[0], 1); expect([b.w.hero.x, b.w.hero.y].map(Math.round)).toEqual([12, Math.round(F[1])]);
  });
  it('comes out somewhere there\u2019s room for you, wherever you stop', () => { for (let i = 0; i < 40; i++) { const w = tap(at(['soul'], ['soul.there'], 12), 'soul'), a = i * 0.7; run(w, 0.3 + (i % 9) * 0.35, { mx: Math.cos(a), my: Math.sin(a) }); tap(w, 'soul'); run(w, 0.1); const h = w.hero; expect(w.lv.solids.some((q) => h.x > q.x0 + 0.1 && h.x < q.x1 - 0.1 && h.y - 0.4 > q.y0 && h.y - 0.4 < q.y1)).toBe(false); } });
  up('soul.more', () => expect([at(['soul'], [], 12).hero.ammo.soul, at(['soul'], ['soul.more'], 12).hero.ammo.soul]).toEqual([1, 2]));
});
it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => (!UPS[u].and || seen.has(u)) && (['chair', 'soul'].includes(UPS[u].p!))).sort()));
