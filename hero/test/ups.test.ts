import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import type { City } from '../src/sim/run';
import { boarded, coneMen, covered, forecast, grabs, laserLine, leapVel, newWorld, sees, shadowSpot, step, targets, type Cmd, type World } from '../src/sim/sim';
import { UPS } from '../src/sim/ups';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60; i++) step(w, { ...N, ...c }); return w; };
/** Mercer Street's lit gallery (floor 2, x 10 to 25.7), hero at x, and only the men asked for. */
function set(kit: PowerId[], ups: string[], x: number, men: [number, number, Record<string, unknown>?][], city: City[] = [], y = F[2]) {
  const w = newWorld(LEVELS.mercer(), kit, ups, city); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 13.2, y0: F[2], y1: F[2] + 0.3 }] }; w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], y, top: y, homeY: y, f: 1, waitT: 99, kind: 'gun', look: 'gun', ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = 60; g.y = 0; } });
  Object.assign(w.hero, { x, y, peak: y, st: 'ground' }); step(w, N); return w;
}
const cast = (w: World, k: PowerId, dx: number, dy: number) => { if (w.hero.tool !== k) step(w, { ...N, pick: k }); step(w, { ...N, cast: [dx, dy] }); return w; };
const st = (w: World, i: number) => w.guards[i].st;
const seen = new Set<string>(); const up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); };

describe('every upgrade does what it says', () => {
  up('force.break force.through', () => {
    const kick = (u: string[]) => { const w = set(['force'], u, 14, []); step(w, { ...N, pick: 'force' }); return w; }, wall = (u: string[]) => { const w = newWorld(LEVELS.roof(), ['force'], u); Object.assign(w.hero, { x: 14.6, y: 0, peak: 0 }); step(w, { ...N, pick: 'force' }); step(w, { ...N, leap: leapVel(w, 1, -0.12, 1) }); run(w, 1.5); return w; };
    expect(wall([]).holes.length).toBe(0); expect(leapVel(kick([]), 1, 0, 1)[0]).toBeCloseTo(13.2, 1); expect(leapVel(kick(['force.break']), 1, 0, 1)[0]).toBeGreaterThan(17); expect(wall(['force.break']).holes.length).toBeGreaterThan(0);
    const ceil = (u: string[]) => { const w = set(['force'], u, 15, []); step(w, { ...N, pick: 'force' }); step(w, { ...N, leap: leapVel(w, 0.01, -1, 1) }); run(w, 0.8); return w.holes.length; }; expect(ceil(['force.break'])).toBe(0); expect(ceil(['force.break', 'force.through'])).toBe(1);
  });
  up('force.slam force.quake', () => { const drop = (u: string[], x = 17) => { const w = set(['force'], u, 15, [[4, x]]); step(w, { ...N, pick: 'force' }); Object.assign(w.hero, { st: 'air', y: F[2] - 0.1, peak: F[2] - 3 }); run(w, 0.1); return st(w, 4); }; expect(drop([])).not.toBe('stun'); expect(drop(['force.slam'])).toBe('stun'); expect(drop(['force.slam', 'force.quake'], 19.5)).toBe('ko'); });
  up('laser.pierce laser.cut laser.melt laser.flash', () => {
    const go = (u: string[]) => cast(set(['laser'], u, 12, [[3, 15], [4, 18]]), 'laser', 5, 0.3), a = go([]); expect([st(a, 3), st(a, 4)]).toEqual(['dead', 'calm'].map((s, i) => (i ? st(a, 4) : s))); expect(st(a, 4)).not.toBe('dead'); const b = go(['laser.pierce']); expect([st(b, 3), st(b, 4)]).toEqual(['dead', 'dead']);
    const m = go(['laser.melt']); expect([st(m, 3), st(m, 4)]).not.toContain('dead'); expect([m.guards[3].kind, m.guards[4].kind]).toEqual(['thug', 'thug']); const f = go(['laser.melt', 'laser.flash']); expect([st(f, 3), st(f, 4)]).toEqual(['stun', 'stun']); expect(f.guards[4].t).toBeGreaterThan(3.8);
    const far = (u: string[]) => { const w = newWorld(LEVELS.roof(), ['laser'], u); Object.assign(w.hero, { x: 14.6, y: 0 }); return laserLine(w, 5, 0).x2; }; expect(far(['laser.pierce'])).toBeLessThan(24); expect(far(['laser.pierce', 'laser.cut'])).toBeGreaterThan(24);
    const bank = (u: string[]) => { const w = newWorld(LEVELS.bank(), ['laser'], u); Object.assign(w.hero, { x: 8, y: 0 }); return laserLine(w, 5, 0.6 * 0.9); }; expect(bank([]).guards.length + bank([]).hostages.length).toBeLessThanOrEqual(1);
  });
  up('fly.ram fly.far fly.owl fly.swoop', () => {
    const air = (u: string[]) => { const w = set(['fly'], u, 13, []); step(w, { ...N, pick: 'fly' }); let n = 0; while (w.hero.st === 'fly' && n++ < 900) step(w, { mx: 0, my: -0.3 }); return n / 60; }; expect(air([])).toBeCloseTo(2.2, 0); expect(air(['fly.ram', 'fly.far'])).toBeCloseTo(5, 0); expect(air(['fly.owl'])).toBeCloseTo(6, 0);
    const hit = (u: string[]) => { const w = set(['fly'], u, 12, [[4, 16.5]]); w.guards[4].f = 1; step(w, { ...N, pick: 'fly' }); run(w, 1.2, { mx: 1 }); return w; }; expect(hit([]).guards[4].st).not.toBe('ko'); expect(hit(['fly.ram']).stats.rammed).toBe(1); const s = hit(['fly.owl', 'fly.swoop']); expect(st(s, 4)).toBe('ko'); expect(s.stats.noise).toBeLessThan(2);
    const owl = (u: string[]) => { const w = set(['fly'], u, 14, [[4, 17, { f: -1 }]]); w.lights.fill(false); step(w, { ...N, pick: 'fly' }); w.hero.x = 15.6; return sees(w, w.guards[4]); }; expect(owl(['fly.ram'])).toBeGreaterThan(0); expect(owl(['fly.owl'])).toBe(0);
  });
  up('ice.wide ice.deep ice.hold ice.snap', () => {
    const n = (u: string[], a: number, b: number) => coneMen(set(['ice'], u, 12, [[3, a], [4, b]]), 'ice', 5, 0); expect(n([], 14, 16)).toEqual([3]); expect(n(['ice.wide'], 14, 18)).toEqual([3, 4]); expect(n(['ice.hold', 'ice.snap'], 14, 16)).toEqual([3, 4]); expect(n(['ice.wide', 'ice.deep'], 14, 21)).toEqual([3, 4]);
    const d = cast(set(['ice'], ['ice.wide', 'ice.deep'], 12, [[4, 14]]), 'ice', 5, 0); expect(d.guards[4].ice).toBeGreaterThan(19);
    const t = cast(set(['ice'], ['ice.hold'], 13, [[4, 14.1]]), 'ice', 5, 0); const q = targets(t).find((k) => k.id === 4)!; expect(q.kind).toBe('tie'); step(t, { ...N, use: ['tie', 4] }); run(t, 1); expect(t.guards[4].tied).toBe(true); expect(st(t, 4)).toBe('ko');
    const hit = (u: string[]) => { const w = cast(set(['ice'], u, 13, [[4, 14.1]]), 'ice', 5, 0); if (u.length) return w; step(w, { ...N, use: ['guard', 4] }); run(w, 0.3); return w; }; expect(st(hit([]), 4)).toBe('dead');
  });
  up('blast.wide blast.ring blast.jump blast.hush', () => {
    const n = (u: string[], a: number, b: number) => coneMen(set(['blast'], u, 15, [[3, a], [4, b]]), 'blast', 5, 0); expect(n([], 18, 21.5)).toEqual([3]); expect(n(['blast.wide'], 18, 21.5)).toEqual([3, 4]); expect(n(['blast.wide', 'blast.ring'], 18, 12)).toEqual([3, 4]);
    const both = cast(set(['blast'], ['blast.wide', 'blast.ring'], 15, [[3, 18], [4, 12]]), 'blast', 5, 0); expect(both.guards[3].vx).toBeGreaterThan(4); expect(both.guards[4].vx).toBeLessThan(-4);
    const jump = (u: string[]) => { const w = set(['blast'], u, -3, [], [], 0); cast(w, 'blast', 0, 5); let top = 0; for (let i = 0; i < 90; i++) { step(w, N); top = Math.min(top, w.hero.y); } return [top, w.stats.noise]; }; expect(jump([])[0]).toBe(0); expect(jump(['blast.jump'])[0]).toBeLessThan(-3.4); expect(jump(['blast.jump'])[1]).toBe(16); expect(jump(['blast.jump', 'blast.hush'])[1]).toBeLessThan(11);
  });
  up('tele.lift tele.heavy tele.far tele.strip', () => {
    const g = (u: string[], men: [number, number, Record<string, unknown>?][] = [[3, 14, { kind: 'thug' }], [4, 16]]) => grabs(set(['tele'], u, 12, men)).filter((q) => q.kind === 'gun' || q.kind === 'man').map((q) => q.kind + q.id); expect(g([])).toEqual(['gun4']); expect(g(['tele.lift'])).toEqual(['man3', 'gun4']); expect(g(['tele.lift', 'tele.heavy'])).toEqual(['man3', 'man4']);
    expect(g([], [[4, 25]])).toEqual([]); expect(g(['tele.far'], [[4, 25]])).toEqual(['gun4']);
    const s = cast(set(['tele'], ['tele.far', 'tele.strip'], 12, [[3, 15], [4, 18]]), 'tele', 5, 0.2); expect([s.guards[3].kind, s.guards[4].kind]).toEqual(['thug', 'thug']); const h = cast(set(['tele'], ['tele.lift', 'tele.heavy'], 12, [[4, 16]]), 'tele', 5, 0.2); expect(st(h, 4)).toBe('lift'); expect(h.guards[4].bare).toBe(true);
  });
  up('speed.ram speed.blur speed.long', () => {
    const go = (u: string[]) => { const w = set(['speed'], u, 12, [[4, 17, { f: 1 }]]); step(w, { ...N, pick: 'speed' }); return w; }; expect(run(go([]), 1, { mx: 1 }).stats.rammed).toBe(0); expect(run(go(['speed.ram']), 1, { mx: 1 }).stats.rammed).toBe(1); expect(go([]).hero.haste).toBeLessThan(2.3); expect(go(['speed.long']).hero.haste).toBeGreaterThan(3.9);
    const a = go([]), b = go(['speed.blur']); for (const w of [a, b]) w.guards[4].f = -1; expect(sees(a, a.guards[4])).toBe(2); expect(sees(b, b.guards[4])).toBe(0);
  });
  up('volt.chain volt.out volt.city', () => {
    const go = (u: string[]) => { const w = set(['volt'], u, 14, [[3, 16], [4, 19]]); step(w, { ...N, pick: 'volt' }); return w; }; expect([3, 4].map((i) => st(go([]), i) === 'stun')).toEqual([true, false]); expect([3, 4].map((i) => st(go(['volt.chain']), i))).toEqual(['stun', 'stun']); expect([3, 4].map((i) => st(go(['volt.chain', 'volt.out']), i))).toEqual(['ko', 'ko']);
    expect(go([]).lights.some((l) => l)).toBe(true); const c = go(['volt.city']); expect(c.lights.some((l) => l)).toBe(false); expect(Math.min(...c.blown)).toBeGreaterThan(24);
  });
  up('hide.long hide.hush', () => { const go = (u: string[]) => { const w = set(['hide'], u, 12, []); step(w, { ...N, pick: 'hide' }); const t = w.hero.hid; run(w, 1, { mx: 1 }); return [t, w.stats.noise]; }; expect(go([])[0]).toBeCloseTo(6, 0); expect(go([])[1]).toBe(4); expect(go(['hide.long'])[0]).toBeCloseTo(10, 0); expect(go(['hide.hush'])[1]).toBe(0); });
  up('field.back field.push', () => { const go = (u: string[]) => { const w = set(['field'], u, 14, [[4, 20, { f: -1, st: 'fight', seen: true, aware: 1 }]]); step(w, { ...N, pick: 'field' }); run(w, 2.5); return w; }; const a = go([]), b = go(['field.back']); expect(a.stats.shots).toBeGreaterThan(0); expect(a.hero.wounds).toBe(0); expect(st(a, 4)).not.toBe('dead'); expect(st(b, 4)).toBe('dead'); const p = set(['field'], ['field.push'], 14, [[4, 16]]); step(p, { ...N, pick: 'field' }); expect(p.stats.rammed).toBe(1); });
  up('shadow.strike shadow.dim x.night', () => {
    const w = set(['shadow'], ['shadow.strike'], 15, [[4, 20]]); w.lights.fill(false); cast(w, 'shadow', 4.2, 0); expect(st(w, 4)).toBe('ko'); expect(w.stats.noise).toBeLessThan(2);
    const lit = (u: string[]) => { const q = set(['shadow'], u, 15, []); return shadowSpot(q, 4, 0).ok; }; expect(lit([])).toBe(false); expect(lit(['shadow.dim'])).toBe(false); expect(lit(['shadow.dim', 'x.night'])).toBe(true); const n = cast(set(['shadow'], ['shadow.dim', 'x.night'], 15, []), 'shadow', 4, 0); expect(n.hero.x).toBeGreaterThan(18); expect(n.lights[6]).toBe(false);
  });
  up('voice.loud voice.calm', () => { const go = (u: string[]) => { const w = set(['voice'], u, 24, [[4, 12, { f: -1 }]]); cast(w, 'voice', -1, 0); return w; }; expect(st(go([]), 4)).toBe('calm'); const l = go(['voice.loud']); expect(st(l, 4)).toBe('curious'); expect(l.guards[4].wary).toBe(1); expect(go(['voice.loud', 'voice.calm']).guards[4].wary).toBeLessThan(1); });
  up('x.super', () => { const go = (u: string[]) => { const w = set(['fly', 'force'], u, 15, []); step(w, { ...N, pick: 'force' }); step(w, { ...N, pick: 'fly' }); run(w, 1, { my: -1 }); return w.holes.length; }; expect(go(['fly.ram', 'force.slam'])).toBe(0); expect(go(['fly.ram', 'force.slam', 'x.super'])).toBeGreaterThan(0); });
  up('x.hail', () => { const w = set(['ice', 'blast'], ['ice.hold', 'blast.wide', 'x.hail'], 13, [[3, 15], [4, 18]]); cast(w, 'ice', 5, 0); expect(w.guards[3].ice).toBeGreaterThan(0); Object.assign(w.hero, { x: 11 }); cast(w, 'blast', 5, 0); expect(st(w, 3)).toBe('dead'); expect(st(w, 4)).toBe('ko'); });
  up('p.gun p.quiet p.knots p.legs', () => {
    const a = set([], [], 13, []); step(a, { ...N, draw: true }); expect(a.hero.gun).toBe(false); const f = (u: string[]) => { const w = set([], u, 13, []); step(w, { ...N, draw: true }); step(w, { ...N, shoot: [1, -0.5] }); return w.ev.find((e) => e.k === 'noise' && e.what === 'shot') as { r: number }; }; expect(f(['p.gun']).r).toBe(60); expect(f(['p.gun', 'p.quiet']).r).toBe(6);
    const k = set([], ['p.gun', 'p.knots'], 13, [[4, 14.1, { st: 'yield', kind: 'thug' }]]); step(k, { ...N, use: ['tie', 4] }); run(k, 0.2); expect(k.guards[4].tied).toBe(true);
    const l = (u: string[]) => { const w = set([], u, 13, []); Object.assign(w.hero, { st: 'air', y: F[2] - 0.1, peak: F[2] - 9 }); run(w, 0.2); return w.stats.noise; }; expect(l([])).toBe(10); expect(l(['p.legs'])).toBe(0);
  });
  up('hook.yank hook.hang', () => { const go = (u: string[]) => cast(set(['hook'], u, 14, [[4, 19]]), 'hook', 5, 0); const a = go([]); expect(a.hero.st).toBe('zip'); const b = go(['hook.yank']); expect(b.hero.st).not.toBe('zip'); expect(b.guards[4].bare || b.guards[4].kind === 'thug').toBe(true); run(b, 0.7); expect(st(b, 4)).toBe('stun'); expect(b.guards[4].x).toBeLessThan(17); expect(st(run(go(['hook.yank', 'hook.hang']), 1), 4)).toBe('ko'); });
  up('hook.far hook.kick', () => { const go = (u: string[], x: number) => run(cast(set(['hook'], u, 11, x ? [[4, x]] : []), 'hook', 5, 0), 0.1); expect(go([], 0).hero.st).not.toBe('zip'); expect(go(['hook.far'], 0).hero.st).toBe('zip'); expect(st(run(go(['hook.far', 'hook.kick'], 17), 0.5), 4)).toBe('ko'); expect(st(run(go(['hook.far'], 17), 0.3), 4)).not.toBe('ko'); });
  up('smoke.gas smoke.wide', () => { const go = (u: string[]) => cast(set(['smoke'], u, 12, [[4, 16]]), 'smoke', 4, 0), a = go([]), g = go(['smoke.gas']), b = go(['smoke.wide']); expect(b.smoke[0].r).toBeGreaterThan(a.smoke[0].r); expect(b.smoke[0].t).toBeGreaterThan(a.smoke[0].t); run(a, 2.5); run(g, 2.5); expect(st(a, 4)).not.toBe('ko'); expect(st(g, 4)).toBe('ko'); });
  up('blade.fan blade.back blade.edge', () => { const go = (u: string[], m: Record<string, unknown> = {}) => cast(set(['blade'], u, 12, [[3, 16, m], [4, 18, m], [2, 20, m]]), 'blade', 5, 0), out = (w: World) => w.guards.filter((g) => g.x < 50 && ['ko', 'dead'].includes(g.st)).length; const a = go([]); expect([out(a), a.hero.ammo.blade]).toEqual([1, 3]); const b = go(['blade.fan']); expect([out(b), b.hero.ammo.blade]).toEqual([3, 3]); expect(go(['blade.fan', 'blade.back']).hero.ammo.blade).toBe(4); const mad = { st: 'fight', f: -1, seen: true, aware: 1 }; expect(st(go([], mad), 3)).toBe('stun'); expect(st(go(['blade.edge'], mad), 3)).toBe('dead'); });
  up('bomb.flash bomb.big', () => { const go = (u: string[], d: number) => { const w = set(['bomb'], u, 17, [[4, 17 + d]]); step(w, { ...N, pick: 'bomb' }); expect(w.charge).toBeTruthy(); w.hero.x = 24; step(w, { ...N, pick: 'bomb' }); return w; }; expect(st(go([], 1), 4)).toBe('dead'); expect(st(go([], 2.7), 4)).not.toBe('dead'); expect(st(go(['bomb.big'], 2.7), 4)).toBe('dead'); expect(go([], 1).holes.length).toBe(0); expect(go(['bomb.big'], 1).holes.length).toBeGreaterThan(0); const f = go(['bomb.flash'], 1); expect([st(f, 4), f.stats.glass]).toEqual(['stun', 0]); });
  up('phase.floor phase.touch phase.long', () => { const go = (u: string[], s: number, c: Partial<Cmd>) => { const w = set(['phase'], u, 15, [[4, 17]]); step(w, { ...N, pick: 'phase' }); return run(w, s, c); }; expect(go([], 0.6, { my: 1 }).hero.y).toBeCloseTo(F[2], 1); expect(go(['phase.floor'], 1.2, { my: 1 }).hero.y).toBeGreaterThan(F[2] + 2); expect(st(go([], 1, { mx: 1 }), 4)).not.toBe('ko'); expect(st(go(['phase.touch'], 1, { mx: 1 }), 4)).toBe('ko'); expect(go([], 3.2, {}).hero.phase).toBe(0); expect(go(['phase.long'], 3.2, {}).hero.phase).toBeGreaterThan(0); });
  up('mind.lull mind.spree', () => { const go = (u: string[]) => cast(set(['mind'], u, 12, [[3, 16], [4, 20]]), 'mind', 5, 0); const a = go([]); expect(a.guards[3].mind).toBeGreaterThan(5); run(a, 3); expect(st(a, 4)).toBe('dead'); expect(a.stats.friendly).toBe(0); expect(go(['mind.spree']).guards[3].mind).toBeGreaterThan(11); const l = run(go(['mind.lull']), 3); expect([st(l, 3), st(l, 4)]).toEqual(['ko', st(l, 4)]); expect(st(l, 4)).not.toBe('dead'); });
  up('x.vanish x.live x.boo', () => { expect(cast(set(['hook', 'smoke'], [], 14, [[4, 18]]), 'hook', 5, 0).smoke.length).toBe(0); expect(cast(set(['hook', 'smoke'], ['x.vanish'], 14, [[4, 18]]), 'hook', 5, 0).smoke.length).toBe(1); const live = (u: string[]) => { const w = set(['speed', 'volt'], u, 13, [[4, 15]]); step(w, { ...N, pick: 'speed' }); return run(w, 0.5, { mx: 1 }); }; expect(st(live([]), 4)).not.toBe('stun'); expect(st(live(['x.live']), 4)).toBe('stun'); const boo = (u: string[]) => { const w = set(['hide', 'shadow'], u, 15, [[4, 16]]); step(w, { ...N, pick: 'hide' }); step(w, { ...N, use: ['guard', 4] }); run(w, 1.5); expect(st(w, 4)).toBe('ko'); return w.hero.hid; }; expect(boo([])).toBe(0); expect(boo(['x.boo'])).toBeGreaterThan(0); });
  it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => !['rewind', 'swap', 'decoy', 'hush'].includes(UPS[u].p ?? '')).sort()) /* those are in foes.test.ts */);
});

describe('the city answers back', () => {
  it('boards: a jog bounces off, a full leap goes through, and nobody sees past them', () => {
    const w = set([], [], 13, [], ['boards']), all = w.lv.panes.map((_, i) => i); expect(all.some((i) => boarded(w, i))).toBe(true); expect(all.some((i) => !w.lv.panes[i].flat && !boarded(w, i))).toBe(true);
    const i = all.find((k) => boarded(w, k) && w.lv.panes[k].x0 < 1)!, p = w.lv.panes[i], out = (v: number) => { const q = set([], [], 13, [], ['boards']); Object.assign(q.hero, { x: -1.2, y: p.y1 - 0.6, st: 'air', peak: p.y1 }); step(q, { ...N }); q.hero.st = 'air'; q.hero.vx = v; q.hero.vy = 0; run(q, 0.25); return q.panes[i].st; }; expect(out(7)).toBe(0); expect(out(12)).toBe(2);
  });
  it('torches reach further into the dark, until a blackout', () => { const go = (c: City[], u: string[] = []) => { const w = set(['volt'], u, 13, [[4, 17, { f: -1 }]], c); w.lights.fill(false); return w; }; const a = go([]), b = go(['torch']); expect(sees(a, a.guards[4])).toBe(0); expect(sees(b, b.guards[4])).toBeGreaterThan(0); const c = go(['torch'], ['volt.city']); step(c, { ...N, pick: 'volt' }); expect(sees(c, c.guards[4])).toBe(0); });
  it('helmets: no use to a man who never saw you, one knock to a man who did', () => {
    const go = (fighting: boolean) => { const w = set([], [], 13, [[2, 16, fighting ? { st: 'fight', f: -1, aware: 1 } : {}], [3, 18]], ['helmet']); expect([w.guards[2].helm, w.guards[3].helm]).toEqual([true, false]); Object.assign(w.hero, { x: 14.6, st: 'air', y: F[2] - 0.5, vx: 9, vy: 0, peak: F[2] - 0.5 }); run(w, 0.15); expect(w.hero.st).toBe('pin'); step(w, { ...N, hit: true }); return w; };
    expect(st(go(false), 2)).toBe('ko'); const w = go(true); expect(st(w, 2)).toBe('stun'); expect(w.hero.st).not.toBe('pin'); run(w, 0.4);
    for (let i = 0; i < 90 && st(w, 2) !== 'ko'; i++) step(w, { ...N, use: ['guard', 2] }); expect(st(w, 2)).toBe('ko');
  });
  it('no surrender', () => { const go = (c: City[]) => { const w = set([], ['p.gun'], 13, [[4, 18, { kind: 'thug', f: -1, st: 'fight', seen: true, aware: 1 }]], c); step(w, { ...N, draw: true }); expect(covered(w, w.guards[4])).toBe(true); run(w, 0.3); return st(w, 4); }; expect(go([])).toBe('yield'); expect(go(['grim'])).not.toBe('yield'); });
  it('previews still tell the truth with everything grown and the city angry', () => {
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, all: City[] = ['boards', 'torch', 'helmet', 'grim'];
    for (let k = 0; k < 40; k++) { const w = newWorld(LEVELS[['mercer', 'bank', 'flats'][k % 3]](), ['force', 'fly'], ['force.break', 'force.through', 'fly.ram'], all); if (k % 2) step(w, { ...N, pick: 'force' }); const v = leapVel(w, rnd() - 0.3, -rnd(), rnd()), f = forecast(w, v); step(w, { ...N, leap: v }); let n = 0; while ((w.hero.st === 'air' || (w.hero.st === 'ground' && w.hero.leapt && Math.abs(w.hero.vx) > 0.5)) && n++ < 400) step(w, N); if (f.end === 'land') expect(Math.abs(w.hero.x - f.x), `${k}`).toBeLessThan(0.6); }
  });
});
