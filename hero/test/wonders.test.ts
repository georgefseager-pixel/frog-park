import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { ALL_MILES, GROUPS, MILES, type MileId } from '../src/sim/miles';
import type { PowerId } from '../src/sim/powers';
import { newRun, rewards } from '../src/sim/run';
import { UPS } from '../src/sim/ups';
import { fresh, showOff } from '../src/sim/week';
import { tally, type Tally } from '../src/headline';
import { AIMS, breathTo, justABox, TAPS } from '../src/sim/wonders';
import { cloneWorld, sees, down, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { MORE } from './more';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) if (e.k === 'fx') f.push(e.name); } return f; };
type Man = [number, number, Record<string, unknown>?];
/** A lit room from x 10 to 25.7 with a whole floor, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = []) {
  const y = F[2], w = newWorld(LEVELS.mercer(), kit, ups); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: F[2], y1: F[2] + 0.3 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = g.tallied = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0) => { tap(w, k); step(w, { ...N, cast: [dx, dy] }); return w; }, st = (w: World, i = 3) => w.guards[i].st;
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); }, HOT = { st: 'fight', seen: true, aware: 1, f: -1 };
describe('the powers you show off for', () => {
  up('sense.long', () => {
    const go = (kit: PowerId[], ups: string[] = []) => { const w = at(kit, ups, 14, [[3, 19, HOT]]); let slow = 0, shot = 0; const f: string[] = []; for (let i = 1; i < 60 * 9 && !shot; i++) { step(w, N); if (w.hero.dread > 0) slow++; if (w.ev.some((e) => e.k === 'shot')) shot = i; for (const e of w.ev) if (e.k === 'fx') f.push(e.name); } return { w, slow, shot, f }; };
    const a = go([]), b = go(['sense']), c = go(['sense'], ['sense.long']); expect(a.slow).toBe(0); expect(b.f.filter((q) => q === 'dread').length).toBe(1); expect(b.shot - a.shot).toBeGreaterThan(80); expect(c.shot).toBeGreaterThanOrEqual(b.shot); expect(b.w.hero.ammo.sense).toBe(0); expect(b.slow).toBeGreaterThan(90);
    const d = at(['sense'], [], 14, [[3, 19, HOT]]); while (!(d.hero.dread > 0)) step(d, N); const x = d.hero.x; run(d, 1, { mx: 1 }); expect(d.hero.x - x).toBeGreaterThan(3); expect(d.stats.shots + d.stats.fired).toBe(0); // you still move at your own pace
    const e = at(['sense'], [], 14, [[3, 19, HOT]]); run(e, 12); expect(e.hero.st).toBe('dead'); // once is once
  });
  up('box.run box.burst', () => {
    const go = (u: string[], d = 5, o: object = {}) => at(['box'], u, 14, [[3, 14 + d, { f: -1, ...o }]]), seen = (w: World) => sees(w, w.guards[3]); const a = go([]); expect(seen(a)).toBe(2); tap(a, 'box'); run(a, 0.3); expect([a.hero.box, a.hero.ammo.box, seen(a), justABox(a)]).toEqual([true, 2, 0, true]); run(a, 6); expect(a.stats.spotted).toBe(0); expect(a.guards[3].st).not.toBe('fight');
    const b = go([]); tap(b, 'box'); const x = b.hero.x; run(b, 1, { mx: 1 }); expect(b.hero.x - x).toBeGreaterThan(0.8); expect(b.hero.x - x).toBeLessThan(1.7); expect(b.guards[3].aware + +(b.guards[3].st === 'fight')).toBeGreaterThan(0.2); // it moved
    const c = go(['box.run'], 12); tap(c, 'box'); const x2 = c.hero.x; run(c, 1, { mx: -1 }); expect(x2 - c.hero.x).toBeGreaterThan(2.5); const d = go([], 5, { st: 'fight', seen: true, aware: 1, lx: 14, ly: 0 }); tap(d, 'box'); run(d, 0.1); expect(seen(d)).toBe(2); // he watched you get in
    const e = (u: string[]) => { const w = go(u, 1.4, { f: 1 }); tap(w, 'box'); run(w, 0.6); tap(w, 'box'); run(w, 0.2); expect([w.hero.box, w.hero.ammo.box]).toEqual([false, 2]); return w.guards[3].st; }; expect(e([])).not.toBe('stun'); expect(e(['box.burst'])).toBe('stun'); const l = go([]); tap(l, 'box'); run(l, 0.3); step(l, { ...N, leap: [-4, -6] }); run(l, 0.05); expect(l.hero.box).toBe(false);
  });
  up('huff.both huff.wall', () => {
    const go = (u: string[]) => { const w = tap(at(['huff'], u, 14, [[3, 18], [4, 12.5], [2, 29]]), 'huff'); run(w, 0.3); return w; }, a = go([]); expect(st(at(['huff'], [], 14, [[4, 12.5]]), 4)).toBe('calm'); expect([st(a), st(a, 4), st(a, 2) === 'ko', a.hero.ammo.huff]).toEqual(['ko', 'fight', true, 1]); expect(a.guards[3].x).toBeGreaterThan(20); expect(st(go(['huff.both']), 4)).toBe('ko'); void go(['huff.wall']);
    const w = (u: string[]) => { const q = newWorld(LEVELS.roof(), ['huff'], u), s = q.lv.solids.find((o) => o.k === 'wall' && o.x0 > 14)!; q.guards.forEach((g) => { g.st = 'ko'; g.x = 500; }); Object.assign(q.guards[0], { st: 'calm', x: s.x1 + 2, px: s.x1 + 2, y: 0, py: 0, top: 0, homeY: 0, a: s.x1 + 2, b: s.x1 + 2, waitT: 99, helm: false }); Object.assign(q.hero, { x: s.x0 - 2, px: s.x0 - 2, y: 0, py: 0, peak: 0, st: 'ground', f: 1, hid: 99 }); step(q, N); tap(q, 'huff'); return q.guards[0].st === 'ko'; }; expect([w([]), w(['huff.wall'])]).toEqual([false, true]);
  });
  it('blows them out of the windows', () => { let out = 0; for (const s of ['bank', 'tower', 'flats', 'house', 'hospital']) for (let i = 0; i < 6 && !out; i++) { const w = newWorld(generate(`${s}-hf${i}-3`), ["huff"], ["huff.both"]); for (const g of w.guards.filter((q) => !q.boss)) for (const f of [1, -1]) { const c = cloneWorld(w); c.ghost = false; Object.assign(c.hero, { x: g.x - f, px: g.x - f, y: g.y, py: g.y, peak: g.y, st: 'ground', f, hid: 9 }); tap(c, 'huff'); run(c, 2.5); out = Math.max(out, c.stats.outed); expect(c.guards.every((q) => Number.isFinite(q.x + q.y))).toBe(true); } } expect(out).toBeGreaterThan(0); });
  up('herd.back herd.up', () => {
    const go = (u: string[], x = 14) => { const w = tap(at(['herd'], u, x, [[3, 18], [4, 21, HOT]]), 'herd'); w.hero.inv = 99; run(w, 3); return w; }, a = go([]); expect([st(a), st(a, 4), a.herd.length]).toEqual(['ko', 'ko', 0]);
    const b = at(['herd'], [], 14, [[3, 18]]); tap(b, 'herd'); expect(b.herd.length).toBe(1); expect(tap(at(['herd'], ['herd.up'], 14, [[3, 18]]), 'herd').herd.length).toBeGreaterThan(1);
    const c = (u: string[]) => { const w = at(['herd'], u, 20, []); tap(w, 'herd'); let turned = false; for (let i = 0; i < 240; i++) { step(w, N); turned ||= w.herd.some((q) => q.f < 0); } return turned; }; expect([c([]), c(['herd.back'])]).toEqual([false, true]);
  });
  up('pact.all pact.free', () => {
    const go = (u: string[], o = {}) => { const w = at(['pact'], u, 14, [[3, 18], [4, 22]]); Object.assign(w.guards[5], { st: 'calm', x: 14, px: 14, y: F[0], py: F[0], top: F[0], homeY: F[0], a: 14, b: 14, waitT: 99, helm: false }); Object.assign(w.hero, o); tap(w, 'pact'); return w; }, a = go([]); expect([st(a), st(a, 4), st(a, 5), a.hero.wounds, a.hero.ammo.pact]).toEqual(['ko', 'ko', 'calm', 1, 0]);
    const h = go([], { wounds: 1 }); expect([st(h), h.hero.wounds, h.hero.ammo.pact]).toEqual(['calm', 1, 1]); expect(st(go(['pact.all']), 5)).toBe('ko'); expect(go(['pact.free']).hero.wounds).toBe(0); const s = at(['pact'], ['pact.free'], 14, [[3, 18]]); s.stats.spotted = 1; tap(s, 'pact'); expect(s.hero.wounds).toBe(1);
  });
  up('hole.wide hole.gone', () => {
    const go = (u: string[]) => cast(at(['hole'], u, 11, [[3, 15], [4, 21], [2, 25.2, { st: 'stun', t: 9 }]]), 'hole', 7, -0.3), a = go([]); a.hero.hid = 99; expect(a.hole).not.toBeNull(); run(a, 1.3); expect(Math.abs(a.guards[3].x - a.guards[4].x)).toBeLessThan(1); expect(a.guards[3].bare).toBe(true); run(a, 1); expect([st(a), st(a, 4), st(a, 2) === 'ko', a.hole]).toEqual(['ko', 'ko', false, null]);
    for (const g of [a.guards[3], a.guards[4]]) expect(g.y).toBeLessThan(F[2] + 0.1); const b = go(['hole.wide']); run(b, 2); expect(st(b, 2)).toBe('ko'); const c = go(['hole.gone']); run(c, 2); expect([st(c), c.guards[3].x]).toEqual(['dead', -900]);
  });
  up('rang.far rang.hard', () => {
    const men: Man[] = [[0, 15], [1, 17], [2, 18.5], [3, 20], [4, 22], [5, 24]], go = (u: string[], m = men) => cast(at(['rang'], u, 12, m), 'rang', 5, -0.1), n = (w: World) => w.guards.filter((g) => g.x < 400 && down(g)).length; expect([n(go([])), n(go(['rang.far'])), go([]).hero.ammo.rang]).toEqual([4, 6, 1]); expect(st(go([], [[3, 16, HOT]]))).toBe('stun'); expect(st(go(['rang.hard'], [[3, 16, HOT]]))).toBe('ko');
  });
  up('breath.far breath.tie', () => {
    const go = (u: string[]) => cast(at(['breath'], u, 11, [[3, 14, HOT], [4, 17]]), 'breath', 5), a = go([]); expect(a.hero.x).toBeCloseTo(20, 0); expect([st(a), st(a, 4), a.hero.focus]).toEqual(['stun', 'stun', 1]); run(a, 1); expect([st(a), st(a, 4), a.guards[3].tied]).toEqual(['ko', 'ko', false]);
    expect(breathTo(at(['breath'], ['breath.far'], 11, []), 5).x).toBeGreaterThan(22); const c = go(['breath.tie']); run(c, 1); expect(c.guards[3].tied).toBe(true);
  });
  up('sink.deep sink.two', () => {
    const go = (u: string[], men: Man[] = [[3, 17, HOT]]) => { const w = at(['sink'], u, 14, men); cast(w, 'sink', 5); run(w, 2.5); return w; }, a = go([]);
    expect([st(a), a.hero.ammo.sink, a.holes.length > 0]).toEqual(['ko', 2, true]); expect(a.guards[3].y).toBeCloseTo(F[1], 1); const b = go(['sink.deep']); expect(st(b)).toBe('dead'); expect(b.guards[3].y).toBeCloseTo(F[0], 1); expect(b.stats.plunge).toBeGreaterThan(6.5);
    const men: Man[] = [[3, 16.4, HOT], [4, 12]]; expect(st(go([], men), 4)).not.toBe('ko'); expect(st(go(['sink.two'], men), 4)).toBe('ko');
    const c = at(['sink'], [], 14, [[3, 17]]); Object.assign(c.guards[5], { st: 'calm', x: 17, px: 17, y: F[1], py: F[1], top: F[1], homeY: F[1], a: 17, b: 17, waitT: 99, helm: false }); cast(c, 'sink', 5); run(c, 2); expect([st(c), st(c, 5)]).toEqual(['ko', 'ko']); // and the man downstairs
  });
  up('row.both row.far', () => {
    const go = (u: string[], men: Man[] = [[3, 17, HOT], [4, 20]]) => { const w = at(['row'], u, 14, men); tap(w, 'row'); return w; }, a = go([]); expect([a.guards[3].f, a.guards[4].f, a.hero.focus]).toEqual([1, -1, 1]); const f = run(a, 2.7); expect(f.filter((q) => q === 'slap').length).toBeGreaterThan(3); expect([st(a), st(a, 4)].sort()).toEqual(['ko', 'stun']); expect(a.stats.fired).toBe(0);
    const b = go(['row.both']); run(b, 2.7); expect([st(b), st(b, 4)]).toEqual(['ko', 'ko']); expect(go([], [[3, 17]]).hero.focus).toBe(2); const far: Man[] = [[3, 24], [4, 25]]; expect(go([], far).hero.focus).toBe(2); expect(go(['row.far'], far).hero.focus).toBe(1);
  });
  up('wet.mop wet.wax', () => {
    const go = (u: string[], men: Man[] = [[3, 12.5, { a: 12.5, b: 20 }], [4, 17.4]]) => { const w = at(['wet'], u, 15, men); tap(w, 'wet'); w.hero.x = w.hero.px = -300; w.guards[3].waitT = 0; run(w, 6); return w; }, a = go([]);
    const solo: Man[] = [[3, 12.5, { a: 12.5, b: 20 }]]; expect([st(a), st(a, 4), a.hero.ammo.wet, a.wet[0].n]).toEqual(['ko', 'ko', 1, 2]); expect(a.guards[3].x).toBeGreaterThan(16); expect(go(['wet.mop']).wet[0].n).toBe(98); expect(go(['wet.wax'], solo).guards[3].x).toBeGreaterThan(go([], solo).guards[3].x + 1.5);
    const c = at(['wet'], [], 15, [[3, 15.4]]); tap(c, 'wet'); c.hero.x = -300; run(c, 1); expect(st(c)).toBe('calm'); // standing still's quite safe
  });
  it('the boomerang brings things back', () => { const w = newWorld(generate('museum-pol-3'), ['rang'], []); const q = w.lv.items![0]; w.guards.forEach((g) => { g.st = 'ko'; g.x = 500; }); Object.assign(w.hero, { x: q.x - 2, px: q.x - 2, y: q.y, py: q.y, peak: q.y, st: 'ground' }); step(w, N); cast(w, 'rang', 5, 0); expect(w.items[0]).toBe(true); });
  it('none left out', () => { const all = [...TAPS, ...AIMS, 'sense']; expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => all.includes(UPS[u].p as PowerId) && !MORE.includes(u)).sort()); });
  it('danger sense is an Animal thing, there from the start', () => { const got = (o: 'beast' | 'alien') => { for (let i = 0; i < 300; i++) if (rewards({ ...newRun(), origin: o, kit: ['claw', 'web', 'roar'], done: Array(5).fill({}) } as never, Math.random).includes('sense')) return true; return false; }; expect([got('beast'), got('alien')]).toEqual([true, false]); });
  it('survives nonsense, and a copy plays out the same', () => {
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, all: PowerId[] = [...TAPS, ...AIMS, 'sense'];
    for (let n = 0; n < 16; n++) { const kit = [all[n % 11], all[(n + 3) % 11], all[(n + 5) % 11]], ups = Object.keys(UPS).filter((u) => kit.includes(UPS[u].p as PowerId) && rnd() < 0.5), w = newWorld(n % 4 ? generate(`${['bank', 'site', 'train', 'docks', 'tower'][n % 5]}-n${n}-3`) : LEVELS.flats(), kit, ups); let c = cloneWorld(w); const log: Cmd[] = [];
      for (let i = 0; i < 1200 && !w.over; i++) { if (i === 500) { c = cloneWorld(w); c.ghost = false; log.length = 0; } w.hero.wounds = 0; w.hero.focus = 3; for (const k of kit) w.hero.ammo[k] = 2; const m: Cmd = { mx: Math.sin(i / 80 + n), my: rnd() < 0.05 ? -1 : 0, ...(rnd() < 0.03 ? { pick: kit[Math.floor(rnd() * 3)] } : {}), ...(rnd() < 0.03 ? { cast: [rnd() * 12 - 6, rnd() * 4 - 2] as [number, number] } : {}), ...(rnd() < 0.01 ? { leap: [rnd() * 16 - 8, -9] as [number, number] } : {}) }; log.push(m); step(w, m); for (const b of [w.hero, ...w.guards]) if (![b.x, b.y, b.vx, b.vy].every(Number.isFinite)) throw new Error(`${kit} ${i}`); }
      if (!w.over) { for (const m of log) { c.hero.wounds = 0; c.hero.focus = 3; for (const k of kit) c.hero.ammo[k] = 2; step(c, m); } expect([c.hero.x, c.hero.y, c.guards.map((g) => [g.x, g.st])], kit.join()).toEqual([w.hero.x, w.hero.y, w.guards.map((g) => [g.x, g.st])]); } }
  });
});
describe('showing off', () => {
  const calls = ALL_MILES.filter((m) => MILES[m].call), base = () => { const w = at([], [], 14, [[3, 18]]); return { ...tally(w, 0, 0, 0), inside: true, leaps: 1, time: 90, spotted: 1, up: 2, men: 7 } as Tally; }, got = (o: Partial<Tally>) => showOff(fresh(), { ...base(), ...o })[1];
  it('each is won by its own feat, there and then, and only once', () => {
    expect(got({})).toEqual([]); const want: [MileId, Partial<Tally>][] = [['late', { time: 19.9 }], ['spare', { flurry: 5 }], ['rain', { outed: 3 }], ['deep', { plunge: 10.2 }], ['feet', { leaps: 0, inside: true }], ['goal', { friendly: 3 }], ['hands', { spotted: 0, up: 0 }], ['sofa', { inside: false }], ['limp', { hurtful: 6 }]]; expect(want.map(([m]) => m).sort()).toEqual([...calls].sort());
    for (const [m, o] of want) { expect(got(o), m).toEqual([m]); const [p] = showOff(fresh(), { ...base(), ...o }); expect(p.looks).toEqual([MILES[m].look]); expect(showOff(p, { ...base(), ...o })[1]).toEqual([]); }
    expect(got({ time: 21 })).toEqual([]); expect(got({ spotted: 0, up: 0, used: 1 })).toEqual([]); expect(got({ plunge: 6.8 })).toEqual([]); expect(GROUPS.find(([n]) => n === 'Show off')![1].slice().sort()).toEqual([...calls].sort());
  });
  it('the game keeps count', () => {
    const p = at(['force'], [], 14, [[3, 18]]), q = p.guards[3]; Object.assign(q, { st: 'ko', x: -3, px: -3, y: F[3], py: F[3], top: F[3] }); run(p, 3); expect(p.stats.plunge).toBeGreaterThan(10); expect(q.st).toBe('dead');
    const w = at(['blade'], [], 14, [[0, 16], [1, 17], [2, 18], [3, 19], [4, 20]]); w.hero.wounds = 1; cast(w, 'blade', 5, -0.1); expect(w.stats.used).toBe(1); for (const g of w.guards) if (g.x < 400) g.st = 'ko'; step(w, N); expect([w.stats.flurry, w.stats.hurtful]).toEqual([5, 5]); expect(w.went).toBe(true); expect(newWorld(LEVELS.mercer()).went).toBe(false); run(w, 0.5); expect(w.stats.flurry).toBe(5);
    const z = newWorld(LEVELS.mercer()); run(z, 0.2); expect(tally(z, 0, 0, 0).inside).toBe(false);
  });
});
