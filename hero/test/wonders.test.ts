import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { ALL_MILES, GROUPS, MILES, type MileId } from '../src/sim/miles';
import type { PowerId } from '../src/sim/powers';
import { newRun, rewards } from '../src/sim/run';
import { UPS } from '../src/sim/ups';
import { fresh, showOff } from '../src/sim/week';
import { tally, type Tally } from '../src/headline';
import { AIMS, breathTo, debaters, justABox, spitView, TAPS } from '../src/sim/wonders';
import { cloneWorld, sees, down, newWorld, step, targets, works, type Cmd, type World } from '../src/sim/sim';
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
    const go = (u: string[]) => { const w = tap(at(['huff'], u, 14, [[3, 19.5], [4, 12.5], [5, 29]]), 'huff'); run(w, 0.3); return w; }, a = go([]); expect([st(a), st(a, 4), a.hero.ammo.huff]).toEqual(['stun', 'fight', 1]); expect(a.guards[3].x).toBeGreaterThan(19.8); const b = tap(at(['huff'], [], 14, [[3, 16.5]]), 'huff'); run(b, 0.5); expect(st(b)).toBe('ko'); expect(b.guards[3].x).toBeGreaterThan(18);
    expect(st(go(['huff.both']), 4)).toBe('ko'); expect(st(go(['huff.wall']))).toBe('ko');
  });
  it('blows them out of the windows', () => { let out = 0; for (const s of ['bank', 'tower', 'flats', 'house', 'hospital']) for (let i = 0; i < 6 && !out; i++) { const w = newWorld(generate(`${s}-hf${i}-3`), ["huff"], ["huff.both"]); for (const g of w.guards.filter((q) => !q.boss)) for (const f of [1, -1]) { const c = cloneWorld(w); c.ghost = false; Object.assign(c.hero, { x: g.x - f, px: g.x - f, y: g.y, py: g.y, peak: g.y, st: 'ground', f, hid: 9 }); tap(c, 'huff'); run(c, 2.5); out = Math.max(out, c.stats.outed); expect(c.guards.every((q) => Number.isFinite(q.x + q.y))).toBe(true); } } expect(out).toBeGreaterThan(0); });
  up('herd.back herd.up', () => {
    const pace = { a: 18, b: 24, waitT: 0, goal: 1 }, off = (w: World) => { w.hero.hid = 999; return w; }, go = (u: string[] = [], men: Man[] = [[3, 20, pace]]) => tap(at(['herd'], u, 14, men), 'herd');
    const a = off(go()); expect([a.goats.length, a.hero.ammo.herd]).toEqual([1, 0]); const f = run(a, 4); expect(down(a.guards[3])).toBe(true); expect(f).toContain('butt'); expect(a.goats[0].n).toBeLessThan(4);
    const b = off(go([], [[3, 18], [4, 21]])); run(b, 3); expect([st(b), st(b, 4), b.goats[0].n]).toEqual(['calm', 'calm', 4]); // keep still and it's got no interest
    const c = go([], []); let far = 0; for (let i = 0; i < 90; i++) { step(c, { ...N, mx: i < 40 ? 1 : 0 }); far = Math.max(far, Math.abs(c.hero.x - 14)); } expect(far).toBeGreaterThan(4); expect([c.hero.wounds, c.hero.st === 'dead']).toEqual([0, false]); // you're not special
    const d = off(go([], [[3, 18, { a: 18, b: 24, waitT: 0, goal: 1 }], [4, 11]])); while (!down(d.guards[3])) step(d, N); expect(d.guards[4].wise).toBe(true); run(d, 6); expect(st(d, 4)).toBe('calm'); expect(go(['herd.up']).goats.map((q) => q.f).sort()).toEqual([-1, 1]);
    const e = go(['herd.back'], [[3, 20]]), t = targets(e).find((q) => q.kind === 'goat')!; expect(targets(go()).some((q) => q.kind === 'goat')).toBe(false); step(e, { ...N, use: ['goat', t.id] }); expect(e.hero.mount).toBe(t.id); const g = run(e, 1.2, { mx: 1 }); expect(down(e.guards[3])).toBe(true); expect(g).toContain('butt'); run(e, 6, { mx: 1 }); expect(e.hero.mount).toBe(-1);
    const h = go(['herd.back'], []); step(h, { ...N, use: ['goat', targets(h).find((q) => q.kind === 'goat')!.id] }); run(h, 0.3, { mx: 1 }); step(h, { ...N, leap: [3, -8] }); expect([h.hero.mount, h.hero.st]).toEqual([-1, 'air']);
  });
  up('pact.all pact.free', () => {
    const go = (u: string[], o = {}) => { const w = at(['pact'], u, 14, [[3, 18], [4, 22]]); Object.assign(w.guards[5], { st: 'calm', x: 14, px: 14, y: F[0], py: F[0], top: F[0], homeY: F[0], a: 14, b: 14, waitT: 99, helm: false }); Object.assign(w.hero, o); tap(w, 'pact'); return w; }, a = go([]); expect([st(a), st(a, 4), st(a, 5), a.hero.wounds, a.hero.ammo.pact]).toEqual(['ko', 'ko', 'calm', 1, 0]);
    const h = go([], { wounds: 1 }); expect([st(h), h.hero.wounds, h.hero.ammo.pact]).toEqual(['calm', 1, 1]); expect(st(go(['pact.all']), 5)).toBe('ko'); expect(go(['pact.free']).hero.wounds).toBe(0); const s = at(['pact'], ['pact.free'], 14, [[3, 18]]); s.stats.spotted = 1; tap(s, 'pact'); expect(s.hero.wounds).toBe(1);
  });
  up('hole.wide hole.gone', () => {
    const men: Man[] = [[3, 15.5], [4, 20.5], [2, 25.2]], go = (u: string[] = [], m = men) => cast(at(['hole'], u, 11, m), 'hole', 7, -0.3), ko = (w: World) => w.guards.filter((g) => g.x > -400 && g.x < 400 && down(g)).length;
    const a = go(); a.hero.hid = 99; expect(a.hole).not.toBeNull(); run(a, 1.3); expect(Math.abs(a.guards[3].x - a.guards[4].x)).toBeLessThan(1); expect([a.guards[3].bare, a.guards[4].bare, a.hole!.guns > 1, ko(a)]).toEqual([true, true, true, 0]); run(a, 3); expect([a.hole, ko(a)]).toEqual([null, 0]); // nobody chose, so nobody's hurt
    const b = go(); run(b, 1.2); const v = spitView(b, 5, 0)!; expect(v.out.length + v.dead.length).toBeGreaterThan(1); step(b, { ...N, cast: [5, 0] }); expect(b.hole).toBeNull(); expect(b.guards[3].spat).toBeGreaterThan(0); run(b, 2); expect(ko(b)).toBeGreaterThan(1); expect(st(b, 2)).toBe('ko'); // into the man at the end
    const c = go([], [[3, 17], [4, 19]]); run(c, 1.2); step(c, { ...N, cast: [0, 5] }); run(c, 1); expect(ko(c)).toBe(0); expect(st(c)).toBe('stun'); // the floor's right there: he gets up again
    expect(run(go([], [[3, 12]]), 1)).toBeDefined(); const wide = (u: string[]) => { const w = go(u, [[3, 24.6]]); run(w, 0.25); return w.guards[3].sucked; }; expect([wide([]), wide(['hole.wide'])]).toEqual([false, true]);
    const d = go(['hole.gone']); run(d, 1.4); expect([ko(d), d.guards.filter((g) => g.x === -900).length]).toEqual([0, 1]); expect(d.stats.felled).toBe(1);
    const e = go([], [[3, 23.8, HOT]]); e.hero.inv = 99; for (let i = 0; i < 100 && !e.hole?.lead; i++) step(e, N); expect(e.hero.wounds).toBe(0);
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
    const pickTwo = (w: World, a: number, b: number) => { tap(w, 'row'); for (const x of [a, b]) step(w, { ...N, cast: [x - w.hero.x, 0.3] }); return w; }, go = (u: string[], men: Man[] = [[3, 17, HOT], [4, 21]], a = 17, b = 21) => pickTwo(at(['row'], u, 14, men), a, b);
    const a = go([]); expect([a.guards[3].f, a.guards[4].f, a.hero.focus, a.hero.tool]).toEqual([1, -1, 1, null]); const f = run(a, 7.6); expect(f.filter((q) => q === 'slap').length).toBeGreaterThan(3); expect([st(a), st(a, 4)].sort()).toEqual(['ko', 'stun']); expect(a.stats.fired).toBe(0);
    const b = go(['row.both']); run(b, 7.6); expect([st(b), st(b, 4)]).toEqual(['ko', 'ko']); expect(works(at(['row'], [], 14, [[3, 17]]), 'row')).toBe(false); const one = at(['row'], [], 14, [[3, 17], [4, 21]]); tap(one, 'row'); step(one, { ...N, cast: [3, 0.3] }); expect([one.hero.first, one.hero.focus]).toEqual([3, 2]); step(one, { ...N, cast: [-3, 0.3] }); expect([one.hero.first, one.hero.focus, one.guards[3].row]).toEqual([-1, 2, 0]);
    const far: Man[] = [[3, 24], [4, 25]], w = at(['row'], [], 1, far), v = at(['row'], ['row.far'], 1, far); expect([debaters(w).length, debaters(v).length]).toEqual([0, 2]);
    const c = go([], [[3, 13.5], [4, 17.5], [2, 22], [5, 23]], 13.5, 17.5); c.hero.hid = 99; run(c, 5.5); expect(Math.abs(c.guards[2].x - c.guards[4].x)).toBeLessThan(3.5); expect([st(c, 2), st(c, 5), c.guards[2].f, c.guards[5].f]).toEqual(['curious', 'curious', -1, -1]); run(c, 3); expect(c.guards.filter((g) => g.x < 400 && g.st === 'ko').length).toBe(1); // everyone came to watch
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
