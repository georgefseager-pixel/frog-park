import { describe, expect, it } from 'vitest';
import { generate, levelOf } from '../src/sim/gen';
import { F, LEVELS, twist } from '../src/sim/level';
import { shielded } from '../src/sim/lord';
import { ALL_POWERS, POWERS, type PowerId } from '../src/sim/powers';
import { rearOf, TAR } from '../src/sim/road';
import { cloneWorld, DT, down, forecast, newWorld, step, type Cmd, type Guard, type World } from '../src/sim/sim';
import { UPS } from '../src/sim/ups';

/** Two things that each worked, and didn't work together. */
const N: Cmd = { mx: 0, my: 0 }, y = F[2], run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) if (e.k === 'fx') f.push(e.name); } return f; };
/** An open floor with these men on it, and nobody else. */
function room(kit: PowerId[], men: [number, Partial<Guard>?][], ups: string[] = []): World {
  const base = LEVELS.mercer(), w = newWorld({ ...base, solids: [...base.solids, { k: 'slab' as const, x0: 10, x1: 25.7, y0: y, y1: y + 0.3 }] }, kit, ups); w.guards.forEach((g, i) => { const m = men[i]; Object.assign(g, m ? { x: m[0], px: m[0], y, py: y, top: y, homeY: y, a: m[0], b: m[0], waitT: 99, wait: 99, kind: 'gun', look: 'gun', helm: false, f: 1, ...m[1] } : { st: 'ko', found: true, x: 500, px: 500 }); });
  Object.assign(w.hero, { x: 14, px: 14, y, py: y, peak: y, st: 'ground', f: 1, focus: 3 }); if (w.pal) Object.assign(w.pal, { x: 13, px: 13, y, py: y, path: [], st: 'follow' }); w.lights.fill(true); return w;
}
const lair = (v: string, kit: PowerId[] = ['skin'], ups: string[] = []) => { const w = newWorld(generate(`${v}-7k31-5`), kit, ups); w.hero.x = w.lv.bounds.x0 + 0.7; return w; };

describe('two things at once', () => {
  it('a sidekick doesn\u2019t shatter the man you froze', () => { const w = room(['side', 'ice'], [[15.5, { st: 'stun', t: 9, ice: 9 }]], ['side.keen']); w.hero.inv = 99; run(w, 6); expect(w.guards[0].st).toBe('stun'); expect(w.stats.shattered).toBe(0); });
  it('he catches up when you stop time and walk off', () => { const w = room(['side', 'stop'], []); run(w, 0.5); step(w, { ...N, pick: 'stop' }); run(w, 1.4, { mx: 1 }); const d = w.hero.x - w.pal!.x; expect(d).toBeGreaterThan(3); run(w, 7); expect(Math.abs(w.hero.x - w.pal!.x)).toBeLessThan(3); });
  it('nobody gets a beaten villain back on his feet', () => { const w = lair('hush'), b = w.guards[w.lv.goal!.boss!], m = w.guards.find((g) => !g.boss && !g.cop)!; Object.assign(b, { st: 'ko', t: 0, found: false, tied: false }); for (const g of w.guards) if (g !== b && g !== m) Object.assign(g, { st: 'ko', found: true, x: 500 }); Object.assign(m, { x: b.x - 1.5, px: b.x - 1.5, y: b.y, py: b.y, top: b.y, homeY: b.y, f: 1, st: 'calm', stair: -1 }); w.hero.hid = 999; run(w, 30); expect(b.st).toBe('ko'); });
  it('nothing you throw gets past the Landlord\u2019s shield', () => { const w = lair('lord', ['toss', 'rang', 'blade']), b = w.guards[w.lv.goal!.boss!], h = w.hero; expect(shielded(w, b)).toBe(true); for (const g of w.guards) if (g !== b) Object.assign(g, { st: 'ko', found: true, x: 500 }); Object.assign(b, { f: 1, waitT: 99, st: 'calm' }); Object.assign(h, { x: b.x - 2, px: b.x - 2, y: b.y, py: b.y, peak: b.y, st: 'ground', f: 1, focus: 3, hid: 999 });
    for (const k of ['toss', 'rang', 'blade'] as PowerId[]) { const was = [b.hp, b.kind]; step(w, { ...N, pick: k }); step(w, { ...N, cast: [2, 0.3] }); run(w, 0.4); expect([k, b.st === 'stun', down(b), b.hp, b.kind]).toEqual([k, false, false, ...was]); run(w, 2); } });
  it('a twin has to be up herself to get the other one up', () => { const w = lair('twins'), { boss: a, two: b } = w.lv.goal!, A = w.guards[a!], B = w.guards[b!]; w.hero.hid = 999; Object.assign(A, { st: 'ko', t: 0, found: true }); for (let i = 0; i < 60 * 16; i++) { B.st = 'stun'; B.t = 5; step(w, N); } expect(A.st).toBe('ko'); expect(run(w, 20)).toContain('rise'); });
  it('Super strength and Glide are powers too', () => { const g = room(['glide'], []); step(g, { ...N, pick: 'glide' }); step(g, { ...N, leap: [8, -3] }); expect(g.stats.used).toBe(1); const s = room(['force'], [[15]]); Object.assign(s.guards[0], { st: 'pinned' }); Object.assign(s.hero, { st: 'pin', g: 0, x: 14.6, tool: 'force' }); step(s, { ...N, cast: [5, -4] }); expect(s.stats.used).toBe(1); });
});
describe('on the move', () => {
  /** On a small one, a second before it changes speed. */
  const aboard = (kit: PowerId[]) => { const w = newWorld(levelOf('road-153-3'), kit); w.guards.forEach((g, i) => { if (i) g.st = 'ko'; g.found = true; g.x = 500; }); step(w, { mx: 0.01, my: 0 }); const c = w.lv.out!.road!.cars[1], top = TAR + (c.k === 'van' ? -2.35 : c.k === 'hatch' ? -1.5 : -0.9), dx = c.k === 'pickup' ? 1 : 1.6; w.place!.t = c.goes[0][0] - 1; const x = rearOf(c, w.place!.t) + dx; Object.assign(w.hero, { x, px: x, y: top, py: top, peak: top, st: 'ground', vx: 0, vy: 0, focus: 3 }); step(w, N); return { w, at: () => rearOf(c, w.place!.t) }; };
  it('what you leave on a car goes with the car', () => { const { w, at } = aboard(['wet', 'snare', 'recall', 'bomb']); for (const k of ['wet', 'snare', 'recall', 'bomb'] as PowerId[]) { step(w, { ...N, pick: k }); run(w, 0.1); } const l = () => [w.wet[0], w.snares[0], w.mark!, w.charge!].map((q) => q.x - at()), was = l(), x = at(); run(w, 3); expect(Math.abs(at() - x)).toBeGreaterThan(0.4); l().forEach((q, i) => expect(q, `${i}`).toBeCloseTo(was[i], 3)); });
  it('looking ahead doesn\u2019t change anything', () => { const { w } = aboard(['side', 'wet', 'recall', 'snare']); for (const k of ['wet', 'snare', 'recall'] as PowerId[]) step(w, { ...N, pick: k }); run(w, 0.8); w.hero.hid = 9; const p = w.pal!; p.path = Array.from({ length: 6 }, () => ({ ...p.path[0], x: w.hero.x, y: w.hero.y })); p.x = p.px = w.hero.x - 0.6; p.y = p.py = w.hero.y; w.place!.t += 0.6; const all = () => JSON.stringify([w.pal, w.wet, w.snares, w.mark, w.charge, w.guards, w.hero]), was = all(); forecast(w, [6, -7]); const c = cloneWorld(w); for (let i = 0; i < 2 / DT; i++) step(c, N); expect(all()).toBe(was); });
});
describe('what they say, and what there is', () => {
  it('every sort of place has something worth stealing in it', () => { for (const p of ['flats', 'club', 'hospital', 'site', 'fair', 'docks', 'road', 'theatre', 'zoo', 'blimp', 'prison']) { let i = 0; while (i < 90 && generate(`${p}-s${i}k-${i % 6}`).goal!.k !== 'steal') i++; expect([p, i < 90]).toEqual([p, true]); } }, 60000);
  it('no windows, nothing about windows', () => { const bare = Array.from({ length: 40 }, (_, i) => generate(`site-w${i}q-${i % 6}`)).find((l) => !l.panes.length || l.panes.every((p) => p.flat))!; expect(twist(bare, ['boards']).brief).not.toContain('Windows'); expect(twist(generate('tower-w0q-0'), ['boards']).brief).toContain('Windows boarded'); });
  it('no two things on offer have the same name', () => { const l = [...ALL_POWERS.map((k) => POWERS[k].name), ...Object.values(UPS).map((u) => u.name)].map((s) => s.toLowerCase()); expect(l.filter((s, i) => l.indexOf(s) !== i)).toEqual([]); });
});
