import { describe, expect, it } from 'vitest';
import { find } from './find';
import { bullet, chain, gateSpot, inch, packMen, packSlab, rush, slab, trampSpot } from '../src/sim/kit';
import { F, LEVELS } from '../src/sim/level';
import { runsOut, type PowerId } from '../src/sim/powers';
import { UPS } from '../src/sim/ups';
import { cloneWorld, down, forecast, newWorld, sees, shotLine, step, targets, works, type Cmd, type World } from '../src/sim/sim';
import { MORE } from './more';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) { if (e.k === 'fx') f.push(e.name); if (e.k === 'say') f.push(e.text); } } return f; };
type Man = [number, number, Record<string, unknown>?];
/** A lit room from x 10 to 25.7 with a whole floor, a door at 9.85 and another at 25.85, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], f = 2) {
  const y = F[f], w = newWorld(LEVELS.mercer(), kit, ups); w.lv = { ...w.lv, solids: [...w.lv.solids.filter((s) => s.k !== 'slab' || Math.abs(s.y0 - F[2]) > 0.01 || s.x1 < 9 || s.x0 > 26), { k: 'slab', x0: 0, x1: 26, y0: F[2], y1: F[2] + 0.3 }], spans: [...w.lv.spans.filter((s) => Math.abs(s.y - F[2]) > 0.01), { y: F[2], x0: 0.6, x1: 28.7 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = g.tallied = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0, to?: number) => { if (w.hero.tool !== k) tap(w, k); step(w, { ...N, cast: to === undefined ? [dx, dy] : [dx, dy, to] }); return w; }, st = (w: World, i = 3) => w.guards[i].st;
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); }, HOT = { st: 'fight', seen: true, aware: 1, f: -1 }, BAT = { ...HOT, kind: 'thug' }, Y = F[2];
/** Down the sight at (x, y), steady, and bang. */
const aim = (w: World, x: number, y = Y - 1.1) => { if (!w.k.scope) tap(w, 'rifle'); step(w, N); Object.assign(w.k.scope!, { x, y }); run(w, 0.8); return w; }, fire = (w: World, x: number, y?: number) => { aim(w, x, y); step(w, { ...N, cast: [1, 0] }); return w; };

describe('the sniper rifle', () => {
  it('looks where the stick points it, and he stays where he is', () => {
    const w = tap(at(['rifle'], [], 12, [[3, 24]]), 'rifle'); step(w, N); const x = w.k.scope!.x; run(w, 0.5, { mx: 0.5 }); expect(w.k.scope!.x).toBeGreaterThan(x + 5); expect([w.hero.x, w.hero.st, st(w)]).toEqual([12, 'ground', 'calm']); tap(w, 'rifle'); step(w, N); expect([w.k.scope, w.hero.tool, w.hero.ammo.rifle]).toEqual([null, null, 2]);
    const l = tap(at(['rifle'], [], 12), 'rifle'); step(l, N); step(l, { ...N, leap: [4, -4] }); expect([l.hero.st, l.k.scope]).toEqual(['air', null]);
  });
  it('one bullet, and everybody in the way of it', () => {
    const w = fire(at(['rifle'], [], 12, [[3, 24], [4, 18]]), 24); expect([st(w), st(w, 4), w.hero.ammo.rifle, w.stats.fired]).toEqual(['dead', 'dead', 1, 1]); expect(w.stats.far).toBeGreaterThan(5); const o = fire(at(['rifle'], [], 12, [[3, 24], [4, 18]]), 24, Y - 3); expect([st(o), st(o, 4)]).not.toContain('dead');
    const g = at(['rifle'], [], 6.4, [[3, 18]]), door = g.lv.doors.findIndex((d) => Math.abs(d.x - 9.85) < 0.1 && d.y === Y); fire(g, 18); expect(st(g)).not.toBe('dead'); expect(door).toBeGreaterThanOrEqual(0); // the door's shut
    const b = newWorld(LEVELS.bank(), ['rifle']), q = b.hostages[0]; b.guards.forEach((o) => { o.st = 'ko'; o.x = o.px = 500; }); Object.assign(b.hero, { x: q.x - 2, px: q.x - 2, y: q.y, py: q.y, st: 'ground', f: 1 }); step(b, N); expect(bullet(b, q.x, q.y - 0.6).hostages).toEqual([q.id]);
  });
  it('through glass, and out goes the light', () => {
    const w = at(['rifle'], [], 12, [], 2), pane = w.lv.panes.findIndex((p) => !p.flat && Math.abs(p.x0 - 0.1) < 0.1 && p.y0 < Y - 1 && p.y1 > Y - 3); expect(pane).toBeGreaterThanOrEqual(0); const o = at(['rifle'], [], 4, []); o.lv = { ...o.lv, panes: [{ ...o.lv.panes[pane], x0: 7, x1: 7.1, y0: Y - 2.4, y1: Y - 0.2 }] }; o.panes = [{ ...o.panes[pane], st: 0 }]; Object.assign(o.hero, { f: 1 }); fire(o, 9); expect(o.panes[0].st).toBe(2);
    const r = w.lv.rooms.findIndex((q) => q.x0 < 18 && q.x1 > 18 && q.y0 < Y - 1 && q.y1 > Y - 1), l = w.lv.rooms[r]; expect(w.lights[r]).toBe(true); fire(w, (l.x0 + l.x1) / 2, l.y0 + 0.3); const lit = w.lights[r]; if (lit) for (let x = l.x0 + 0.5; x < l.x1 && w.lights[r] && w.hero.ammo.rifle; x += 0.1) if (bullet(w, x, l.y0 + 0.25).lamps.includes(r)) fire(w, x, l.y0 + 0.25); expect([w.lights[r], w.blown[r] > 0]).toEqual([false, true]);
  });
  up('rifle.wall', () => { const go = (u: string[]) => st(fire(at(['rifle'], u, 6.4, [[3, 18]]), 18)); expect(go([])).not.toBe('dead'); expect(go(['rifle.wall'])).toBe('dead'); });
  up('rifle.dart', () => { const w = fire(at(['rifle'], ['rifle.dart'], 12, [[3, 24], [4, 18]]), 24); expect([st(w), st(w, 4)]).toEqual(['calm', 'calm']); run(w, 5); expect(st(w, 4)).toBe('ko'); expect(['dead', 'ko']).not.toContain(st(w)); fire(w, 24); run(w, 5); expect(st(w)).toBe('ko'); });
});

describe('portals', () => {
  const two = (w: World, a: [number, number], b: [number, number]) => { cast(w, 'portal', ...a); run(w, 0.35); cast(w, 'portal', ...b); return w; };
  it('two for the price of one', () => {
    const w = at(['portal'], [], 12); cast(w, 'portal', 2, 0.8); expect([w.k.gates.length, w.hero.ammo.portal, w.hero.tool]).toEqual([1, 0, 'portal']); run(w, 0.35); expect(works(w, 'portal')).toBe(true); cast(w, 'portal', 8, 0.5); expect([w.k.gates.length, w.hero.ammo.portal, w.hero.tool]).toEqual([2, 0, null]);
    run(w, 1, { mx: 1 }); expect(w.hero.x).toBeGreaterThan(19); expect(w.stats.ported).toBe(1); run(w, 12); expect(w.k.gates).toEqual([]);
  });
  it('in at a run, out at a run, even with a wall behind the far one', () => { const w = two(at(['portal'], [], 12), [2, 0.8], [13.2, 0.5]); expect(w.k.gates[1].x).toBeGreaterThan(24.5); run(w, 0.55, { mx: 1 }); expect(w.stats.ported).toBe(1); expect(w.hero.x).toBeGreaterThan(20); });
  it('leaping into one', () => { const w = two(at(['portal'], [], 12, [[3, 21.5]]), [2, 0.8], [7.4, 0.5]); step(w, { ...N, leap: [9, -3] }); run(w, 0.6); expect([w.hero.st, st(w)]).toEqual(['pin', 'pinned']); });
  it('whoever comes after you comes through as well, once', () => { const w = two(at(['portal'], [], 12, [[3, 17.5, BAT]]), [3, 0.8], [12, 0.3]); w.hero.inv = 99; for (let i = 0; i < 180 && !w.stats.ported; i++) { w.hero.inv = 99; step(w, N); } expect(w.stats.ported).toBe(1); expect(w.guards[3].x).toBeGreaterThan(18); });
  it('and so does anything you throw, or fire', () => {
    for (const k of ['blade', 'toss', 'rang', 'laser', 'rocket', 'gun'] as const) for (const open of [false, true]) {
      const w = at(k === 'gun' ? [] : [k], [], 12, [[3, 20, { y: F[1], py: F[1], top: F[1], homeY: F[1] }]]); if (open) { w.k.gates = [{ x: 14, y: Y, flat: false }, { x: 16.95, y: F[1], flat: false }]; w.k.gateT = 9; }
      const s = shotLine(w, 1, 0); expect([k, s.guard, !!s.pre]).toEqual([k, open ? 3 : -1, open]); if (k === 'gun') { Object.assign(w.hero, { gun: true, rounds: 1 }); step(w, { ...N, shoot: [1, 0] }); } else cast(w, k, 1, 0);
      expect([k, down(w.guards[3]) || w.guards[3].st === 'stun']).toEqual([k, open]); const l = w.ev.filter((e) => (e.k === 'beam' || e.k === 'shot') && e.x < e.x2) as { x: number; y: number; x2: number }[]; if (open) { expect(l.length).toBeGreaterThan(1); expect([l[0].x2, l[1].x]).toEqual([14, expect.closeTo(16.98, 3)]); }
    }
  });
  it('nobody goes in one without a reason', () => { const w = two(at(['portal'], [], 11, [[3, 16, { f: 1, waitT: 0, a: 15.5, b: 24, goal: 1 }]]), [8.5, 0.5], [1.2, 0.9]); w.hero.hid = 99; const f = run(w, 5); expect(w.stats.ported).toBe(0); expect(f.some((q) => ['Nope.', 'I\u2019m not going in there.', 'That\u2019s new.', 'Not my job.'].includes(q))).toBe(true); });
  it('out of a lower one isn\u2019t a fall: not on top of him, not in a chair, not knocked out on the way in, not on his own two feet', () => {
    const go = (how: string) => { const w = at(how === 'chair' ? ['chair', 'portal'] : ['portal'], [], 12, [[3, how === 'feet' ? 17.5 : 15.5, how === 'feet' ? BAT : { f: 1 }]]); w.k.gates = [{ x: how === 'feet' ? 15 : 16.3, y: Y, flat: false }, { x: 12, y: F[0], flat: false }]; w.k.gateT = 9; w.hero.inv = 99;
      if (how === 'chair') cast(w, 'chair', 3, 0); else if (how !== 'feet') step(w, { ...N, leap: [10, -5] }); let n = 0; for (let i = 0; i < 300 && !w.stats.ported && Math.abs(w.guards[3].y - F[0]) > 1.5; i++) { w.hero.inv = 99; const pin = w.hero.st === 'pin'; step(w, { ...N, hit: how === 'out' && pin && ++n > 0 }); }
      expect([how, w.guards[3].y > F[0] - 1.5]).toEqual([how, true]); w.hero.inv = 99; run(w, 1.2); return [how, st(w), w.stats.plunge < 2.5]; };
    expect(go('ride')).toEqual(['ride', 'pinned', true]); expect(go('chair')).toEqual(['chair', 'stun', true]); expect(go('out')).toEqual(['out', 'ko', true]); expect(['fight', 'search']).toContain(go('feet')[1]);
    const w = at(['portal'], [], 12, [[3, 15.5, { f: 1 }]]); w.k.gates = [{ x: 16.3, y: Y, flat: false }, { x: 30, y: F[0] - 6, flat: false }]; w.k.gateT = 9; step(w, { ...N, leap: [10, -5] }); run(w, 2.5); expect([w.stats.plunge > 5.5, w.stats.plunge < 7, st(w)]).toEqual([true, true, 'dead']); // it opened a long way up, though
  });
  up('portal.trap', () => {
    const spot = (u: string[]) => gateSpot(at(['portal'], u, 12, [[3, 17, HOT]]), 5, 1.2).flat; expect([spot([]), spot(['portal.trap'])]).toEqual([false, true]);
    const w = at(['portal'], ['portal.trap'], 12, [[3, 17, { f: 1 }]]); cast(w, 'portal', 1.4, 0.05); run(w, 0.35); for (let d = 3; d < 7 && w.k.gates.length < 2; d += 0.1) { const p = gateSpot(w, d, 1.15); if (p.flat && p.ok && Math.abs(p.x - 17) < 0.3) cast(w, 'portal', d, 1.15); } expect(w.k.gates.map((g) => g.flat)).toEqual([false, true]); run(w, 0.5); expect(w.guards[3].x).toBeLessThan(15);
  });
  up('portal.fast', () => { const go = (u: string[]) => { const w = two(at(['portal'], u, 12), [2, 0.8], [6, 0.5]); let v = 0; for (let i = 0; i < 40; i++) { step(w, { ...N, mx: 1 }); if (w.stats.ported) { v = w.hero.vx; break; } } return v; }; expect(go(['portal.fast'])).toBeGreaterThan(go([]) * 1.7); });
});

describe('hard light', () => {
  const wall = (w: World, dx = 2) => cast(w, 'hard', dx, 0, packSlab(true, 2.6));
  it('a wall they can\u2019t get through or shoot through', () => {
    const w = wall(at(['hard'], [], 12, [[3, 18, BAT], [4, 20, HOT]])); expect(w.k.light.length).toBe(1); run(w, 8); expect([w.hero.wounds, w.guards[3].x > 14]).toEqual([0, true]); run(w, 2.5); expect(w.k.light).toEqual([]); run(w, 4); expect(w.hero.wounds + +(w.hero.st === 'dead')).toBeGreaterThan(0);
    const b = wall(at(['hard'], [], 12)); run(b, 1, { mx: 1 }); expect(b.hero.x).toBeLessThan(14);
  });
  it('a bridge you can stand on, until you can\u2019t', () => { const w = at(['hard'], [], 27, [], 4); Object.assign(w.hero, { x: 25, px: 25 }); step(w, N); const s = slab(w, 3.5, 1.2, packSlab(false, 4))!; expect(s.ok).toBe(true); cast(w, 'hard', 3.5, 1.2, packSlab(false, 4)); run(w, 0.55, { mx: 1 }); expect([w.hero.st, Math.abs(w.hero.y - F[4]) < 0.05, w.hero.x > 26.3]).toEqual(['ground', true, true]); run(w, 10.5); expect(w.hero.y).toBeGreaterThan(F[4] + 2); });
  it('goes in beside people, never through them', () => { const w = at(['hard'], [], 12, [[3, 14, BAT], [4, 14.7, { ...HOT, st: 'yield' }]]); wall(w, 2); const s = w.k.light[0]; expect(s).toBeTruthy(); for (const o of [w.hero, w.guards[3], w.guards[4]]) expect(o.x + 0.29 <= s.x0 + 0.02 || o.x - 0.29 >= s.x1 - 0.02).toBe(true); });
  it('one across a drainpipe stops you there, and letting go leaves you where you were', () => {
    const w = newWorld(find('tower', 2, (l) => l.pipes.some((p) => Math.abs(p.x + 5.67) < 0.4 && p.y0 < -4)), ['hard'], []), i = w.lv.pipes.findIndex((p) => Math.abs(p.x + 5.67) < 0.4), h = w.hero; Object.assign(h, { x: -5.67, px: -5.67, y: -1, py: -1, peak: -1, st: 'climb', pipe: i, h: 1.7 }); w.k.light = [{ x0: -5.97, x1: -0.02, y0: -2.73, y1: -2.59, t: 9, up: false, v: 0 } as World['k']['light'][number]];
    for (let q = 0; q < 60; q++) step(w, { mx: 0, my: -1 }); expect(h.y - 1.6).toBeGreaterThan(-2.6); step(w, { ...N, leap: [6.3, -11.4] }); for (let q = 0; q < 60; q++) { step(w, N); expect(h.y).toBeLessThan(0.05); } });
  up('hard.pass', () => { const go = (u: string[]) => { const w = wall(at(['hard'], u, 12, [[3, 18, BAT]])); run(w, 0.8, { mx: 1 }); return w.hero.x > 14.2; }; expect([go([]), go(['hard.pass'])]).toEqual([false, true]); const w = wall(at(['hard'], ['hard.pass'], 12, [[3, 18, BAT]])); run(w, 4); expect([w.hero.wounds, w.guards[3].x > 14]).toEqual([0, true]); });
  up('hard.long', () => { const go = (u: string[]) => { const w = wall(at(['hard'], u, 12)); run(w, 20); return w.k.light.length; }; expect([go([]), go(['hard.long'])]).toEqual([0, 1]); });
});

describe('the trampoline', () => {
  const peak = (u: string[]) => { const w = at(['bounce'], u, 30, [], 0); cast(w, 'bounce', 0.6, 0.9); Object.assign(w.hero, { x: w.k.tramps[0].x, px: w.k.tramps[0].x, y: -5, py: -5, st: 'air', peak: -5, vy: 0, leapt: true }); let top = 0, hit = false; for (let i = 0; i < 200; i++) { step(w, N); hit ||= w.stats.bounced > 0; if (hit) top = Math.min(top, w.hero.y); if (hit && w.hero.vy > 0) break; } return -top; };
  it('back up nearly as high as you came down from', () => { const p = peak([]); expect(p).toBeGreaterThan(4); expect(p).toBeLessThan(6); });
  up('bounce.high', () => expect(peak(['bounce.high'])).toBeGreaterThan(peak([]) * 1.6));
  up('bounce.fold', () => { const go = (u: string[]) => { const w = at(['bounce'], u, 12); cast(w, 'bounce', 1, 0.8); run(w, 0.2); return w; }; expect(targets(go([])).some((q) => q.kind === 'tramp')).toBe(false); const w = go(['bounce.fold']), t = targets(w).find((q) => q.kind === 'tramp')!; expect(t.label).toBe('Fold it up'); step(w, { ...N, use: ['tramp', t.id] }); expect([w.k.tramps.length, w.hero.ammo.bounce]).toEqual([0, 1]); });
  it('a man who runs into it goes over it', () => { const w = at(['bounce'], [], 12, [[3, 20, BAT]]); cast(w, 'bounce', 3, 0.8); let air = 0, stun = false; for (let i = 0; i < 180; i++) { w.hero.inv = 9; step(w, N); air = Math.min(air, w.guards[3].y - Y); stun ||= st(w) === 'stun'; } expect(air).toBeLessThan(-1); expect(stun).toBe(true); });
  it('you don\u2019t go up and down for ever on a man who\u2019s out cold', () => { const w = at(['bounce'], [], 30, [[3, 34, { ...HOT, st: 'ko', t: 0 }]], 0); cast(w, 'bounce', 0.6, 0.9); const t = w.k.tramps[0]; Object.assign(w.guards[3], { x: t.x, px: t.x, y: -4, py: -4, top: -4, st: 'ko' }); Object.assign(w.hero, { x: t.x, px: t.x, y: -4, py: -4, peak: -4, st: 'pin', g: 3, vy: 1 }); expect(run(w, 3)).toContain('boing'); expect([w.hero.st, w.hero.g]).toEqual(['air', -1]); run(w, 3, { mx: 1 }); expect(w.hero.st).toBe('ground'); });
  it('needs a floor', () => { const w = at(['bounce'], [], 12); expect(trampSpot(w, 3, 0.8).ok).toBe(true); expect(trampSpot(at(['bounce'], [], 25.4), 0.3, 0.8).x).toBeLessThan(25.4); });
});

describe('right behind you', () => {
  const men: Man[] = [[3, 13, { f: 1, waitT: 0.4, a: 12, b: 22, goal: 0 }], [4, 21, { f: -1 }]];
  it('where he goes, you go, and nobody sees a thing', () => { const w = tap(at(['behind'], [], 12, men), 'behind'); expect(w.hero.focus).toBe(1); run(w, 5); expect(w.guards[3].x).toBeGreaterThan(16); expect(Math.abs(w.hero.x - w.guards[3].x)).toBeLessThan(0.9); expect([w.stats.spotted, st(w, 4)]).toEqual([0, 'calm']); expect(sees(w, w.guards[4])).toBe(0); step(w, { ...N, use: ['guard', 3] }); run(w, 0.2); expect(w.k.tail).toBeNull(); expect(['held', 'ko', 'pinned']).toContain(st(w)); });
  it('not from the front, and not for ever', () => { expect(tap(at(['behind'], [], 14.4, [[3, 13.4]]), 'behind').k.tail).toBeNull(); const w = tap(at(['behind'], [], 12, [[3, 13]]), 'behind'); run(w, 15); expect(w.k.tail).toBeNull(); const o = tap(at(['behind'], [], 12, [[3, 13]]), 'behind'); run(o, 0.4, { mx: -1 }); expect(o.k.tail).toBeNull(); });
  up('behind.swap', () => { const go = (u: string[]) => { const w = tap(at(['behind'], u, 12, [[3, 13], [4, 14.4, { f: -1 }]]), 'behind'); run(w, 0.3); tap(w, 'behind'); step(w, N); return w.k.tail?.id; }; expect([go([]), go(['behind.swap'])]).toEqual([undefined, 4]); });
  up('behind.pocket', () => { const go = (u: string[]) => { const w = tap(at(['behind'], u, 12, [[3, 13]]), 'behind'); run(w, 1.3); step(w, { ...N, leap: [-5, -2] }); run(w, 0.3); Object.assign(w.guards[3], HOT); w.hero.inv = 0; run(w, 4); return w.stats.shots; }; expect(go([])).toBeGreaterThan(0); expect(go(['behind.pocket'])).toBe(0); });
});

describe('a bunch of keys', () => {
  it('they can\u2019t get in, and you can', () => {
    const w = tap(at(['keys'], [], 9.2, [[3, 16, BAT]]), 'keys'); expect([w.k.locks.length, w.hero.ammo.keys]).toEqual([1, 2]); Object.assign(w.guards[3], { lx: 9, ly: Y, seen: false }); run(w, 5); expect(w.guards[3].x).toBeGreaterThan(9.9); expect(w.k.locks.length).toBe(1); for (let i = 0; i < 5; i++) { Object.assign(w.guards[3], { st: 'fight', lx: 9, ly: Y, seen: false, t: 0 }); run(w, 1); } expect(w.k.locks.length).toBe(0);
    const c = tap(at(['keys'], [], 9.2, [[3, 12, { f: -1, waitT: 0, a: 6, b: 12, goal: 0 }]]), 'keys'); c.hero.x = c.hero.px = 1; const f = run(c, 5); expect(c.guards[3].x).toBeGreaterThan(9.9); expect(f.some((q) => /Locked|Who locked|got the keys|for\u2026/.test(q))).toBe(true); expect(c.k.locks.length).toBe(1);
    const o = tap(at(['keys'], [], 9.2), 'keys'); run(o, 0.6, { mx: 1 }); const i = o.k.locks[0]?.i; step(o, { ...N, use: ['door', i] }); run(o, 0.5, { mx: 1 }); expect(o.hero.x).toBeGreaterThan(10.2); run(o, 2); expect([o.doors[i].open, o.k.locks.length]).toEqual([false, 1]);
  });
  up('keys.all', () => { const w = tap(at(['keys'], ['keys.all'], 9.2), 'keys'); expect(w.k.locks.length).toBe(w.lv.doors.filter((d) => d.y === Y).length); expect(w.hero.ammo.keys).toBe(1); });
  up('keys.slam', () => { const go = (u: string[]) => { const w = at(['keys'], u, 9, [[3, 9.9, { f: 1 }]]), i = w.lv.doors.findIndex((d) => Math.abs(d.x - 9.85) < 0.1 && d.y === Y); w.doors[i].open = true; tap(w, 'keys'); return [st(w), w.doors[i].open]; }; expect([go([]), go(['keys.slam'])]).toEqual([['stun', false], ['ko', false]]); });
});

describe('the one-inch punch', () => {
  it('the man on the other side goes down', () => { const go = (x: number, man: number) => { const w = at(['inch'], [], x, [[3, man]]); cast(w, 'inch', 1); return [st(w), w.hero.focus]; }; expect(go(8.9, 11.5)).toEqual(['ko', 1]); expect(go(8.9, 16)).toEqual(['calm', 2]); expect(go(12, 14)).toEqual(['calm', 2]); });
  it('through the floor as well', () => { const w = at(['inch'], [], 14, [[3, 14.3]]); Object.assign(w.guards[3], { y: F[1], py: F[1], top: F[1], homeY: F[1] }); step(w, N); expect(inch(w, 0, 1)?.id).toBe(3); cast(w, 'inch', 0, 1); expect(st(w)).toBe('ko'); });
  up('inch.far', () => { const go = (u: string[]) => { const w = at(['inch'], u, 8.9, [[3, 16]]); cast(w, 'inch', 1); return st(w); }; expect([go([]), go(['inch.far'])]).toEqual(['calm', 'ko']); });
  up('inch.hole', () => { const go = (u: string[]) => { const w = at(['inch'], u, 8.9), i = w.lv.doors.findIndex((d) => Math.abs(d.x - 9.85) < 0.1 && d.y === Y); cast(w, 'inch', 1); return [w.doors[i].open, w.hero.focus]; }; expect([go([]), go(['inch.hole'])]).toEqual([[false, 2], [true, 1]]); const w = at(['inch'], ['inch.hole'], 14), n = w.lv.solids.length; cast(w, 'inch', 0, 1); run(w, 0.6); expect([w.lv.solids.length > n, w.hero.y > Y + 2]).toEqual([true, true]); });
});

describe('the flurry', () => {
  const men: Man[] = [[3, 14.5, HOT], [4, 17, HOT], [5, 20, HOT], [2, 22, HOT], [1, 23.5, HOT]];
  it('all of them at once, when it\u2019s over', () => {
    const w = at(['flurry'], [], 12, men), a = [3, 4, 5]; expect(chain(w, 5, 0)).toEqual(a); cast(w, 'flurry', 5, 0, packMen(a)); expect(w.hero.focus).toBe(0); while (w.k.run) step(w, N); expect([a.map((i) => st(w, i)), w.hero.x > 20.5]).toEqual([['stun', 'stun', 'stun'], true]); run(w, 0.5); expect([1, 2, 3, 4, 5].map((i) => st(w, i))).toEqual(['fight', 'fight', 'ko', 'ko', 'ko']); expect(w.hero.wounds).toBe(0);
    const o = at(['flurry'], [], 17.8, [[3, 14.5, HOT], [4, 21, HOT]]); cast(o, 'flurry', 5, 0, packMen([4, 3])); run(o, 1); expect([st(o), st(o, 4), o.hero.x < 14.5]).toEqual(['ko', 'ko', true]); // in the order you drew it
    const f = at(['flurry'], [], 6.4, [[3, 12, HOT]]); cast(f, 'flurry', 1); expect([f.hero.focus, st(f)]).toEqual([2, 'fight']); // not through a door
  });
  up('flurry.five', () => { const go = (u: string[]) => { const w = at(['flurry'], u, 12, men); return rush(w, [3, 4, 5, 2, 1]).ids.length; }; expect([go([]), go(['flurry.five'])]).toEqual([3, 5]); });
  up('flurry.tie', () => { const go = (u: string[]) => { const w = at(['flurry'], u, 12, men); cast(w, 'flurry', 5); run(w, 1.2); return w.guards.filter((g) => g.st === 'ko' && g.tied && g.x < 400).length; }; expect([go([]), go(['flurry.tie'])]).toEqual([0, 3]); });
});

describe('all eight', () => {
  const KIT: PowerId[] = ['rifle', 'portal', 'hard', 'bounce', 'behind', 'keys', 'inch', 'flurry'], go = (k: PowerId) => { const w = at([k], [], 12, [[3, 13, { f: 1, waitT: 1, a: 12.5, b: 20, goal: 0 }], [4, 23, HOT]]); w.hero.inv = 99; if (k === 'behind') tap(w, k); else if (k === 'keys') { w.hero.x = w.hero.px = 25; step(w, N); tap(w, k); } else if (k === 'rifle') fire(w, 23); else if (k === 'portal') { cast(w, k, 2, 0.8); run(w, 0.35); cast(w, k, 6, 0.5); } else if (k === 'inch') cast(w, k, 0, 1); else if (k === 'hard') cast(w, k, 4, 0, packSlab(true, 2.6)); else cast(w, k, k === 'flurry' ? 5 : 2, k === 'bounce' ? 0.8 : 0); return w; };
  it('looking ahead touches nothing', () => { for (const k of KIT) { const w = go(k), s = (q: World) => JSON.stringify([q.k, q.guards, q.hero, q.doors]); run(w, 0.3); const a = s(w); forecast(w, [5, -5]); const c = cloneWorld(w); for (let i = 0; i < 90; i++) step(c, { ...N, mx: 1 }); expect(s(w)).toBe(a); } });
  it('the same thing happens twice', () => { for (const k of KIT) { const one = () => { const w = go(k); run(w, 4); return w.guards.map((g) => [g.x, g.y, g.st]).join() + w.hero.x; }; expect(one()).toBe(one()); } });
  it('a use is a use', () => { for (const k of KIT) { const w = go(k); if (['behind', 'inch', 'flurry'].includes(k)) expect(w.hero.focus).toBe(k === 'flurry' ? 0 : k === 'inch' ? 2 : 1); else { expect(runsOut([k])).toBe(true); expect(w.hero.ammo[k]).toBe({ rifle: 1, portal: 0, hard: 1, bounce: 0, keys: 2 }[k as 'rifle']); } } });
  it('nobody left standing about', () => { const w = go('flurry'); run(w, 2); expect(w.guards.some((g) => down(g) && g.id === 3)).toBe(true); });
  it('copying a man is quick, which it isn\u2019t past 123 fields', () => { const w = newWorld(LEVELS.mercer()); for (const o of [w, w.hero, w.guards[0], w.stats]) expect(Object.keys(o).length).toBeLessThan(121); });
  it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => !UPS[u].and && KIT.includes(UPS[u].p as PowerId) && !MORE.includes(u)).sort()));
});
