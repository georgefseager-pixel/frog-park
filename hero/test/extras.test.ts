import { describe, expect, it } from 'vitest';
import { aimed, extras } from '../src/sim/extras';
import { generate } from '../src/sim/gen';
import { powered, shielded, watched } from '../src/sim/lord';
import type { Goal } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { carry } from '../src/sim/ups';
import { clear, newWorld, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number) => { for (let i = 0; i < s * 60; i++) step(w, N); };
/** A job of this kind, nobody about, standing a few metres from what you came for with nothing in between. */
function near(goal: Goal['k'], kit: PowerId[], what: 'item' | 'rope' = 'item', d = 3.4, ups: string[] = []): { w: World; i: number; dx: number; dy: number } {
  for (let n = 0; n < 200; n++) for (const sort of goal === 'lord' ? ['lord'] : ['bank', 'depot', 'house', 'museum']) {
    const l = generate(`${sort}-e${n}-${goal === 'lord' ? 5 : 2}`); if (l.goal!.k !== goal && l.goal!.v !== goal) continue; const w = newWorld(l, kit, ups), all = what === 'item' ? l.items ?? [] : l.hostages; w.guards.forEach((g) => { if (g.boss) g.waitT = 999; else { g.st = 'ko'; g.found = true; g.x = g.px = 900; } });
    for (let i = 0; i < all.length; i++) for (const s of [-1, 1]) { const q = all[i], x = q.x + s * d; if (!l.spans.some((p) => Math.abs(p.y - q.y) < 0.1 && x > p.x0 + 0.3 && x < p.x1 - 0.3) || !clear(w, x, q.y - 1, q.x, q.y - 0.6) || (what === 'rope' && l.hostages.some((o, k) => k !== i && Math.abs(o.y - q.y) < 0.5 && Math.abs(o.x - x) < Math.abs(q.x - x)))) continue; Object.assign(w.hero, { x, px: x, y: q.y, py: q.y, peak: q.y, st: 'ground', f: -s }); return { w, i, dx: -s * 5, dy: what === 'rope' ? 0.9 : goal === 'bomb' ? 0.6 : 0.1 }; }
  } throw new Error(`nothing for ${goal}`);
}
const cast = (w: World, k: PowerId, dx: number, dy: number) => { step(w, { ...N, pick: k }); step(w, { ...N, cast: [dx, dy] }); };
describe('powers and what you came for', () => {
  it('freeze breath puts a bomb out', () => { const { w, i, dx, dy } = near('bomb', ['ice']); step(w, { ...N, pick: 'ice' }); expect(aimed(w, 'ice', dx, dy).map((q) => q.id)).toContain(i); step(w, { ...N, cast: [dx, dy] }); expect(w.items[i]).toBe(true); expect(w.iced).toContain(i); });
  it('a grapple and a web reel it in, and don\u2019t take you anywhere', () => { for (const k of ['hook', 'web'] as PowerId[]) { const { w, i, dx, dy } = near('steal', [k]), x = w.hero.x; cast(w, k, dx, dy); expect(w.items[i], k).toBe(true); expect(w.hero.x).toBeCloseTo(x, 1); expect(w.hero.st).toBe('ground'); expect(w.done, k).toBeGreaterThan(0); } });
  it('telekinesis fetches it, defuses it or unties them', () => { for (const [g, what] of [['steal', 'item'], ['bomb', 'item'], ['free', 'rope']] as const) { const { w, i } = near(g, ['tele'], what); const q = extras(w, 'tele').find((o) => o.id === i && (o.kind === 'rope') === (what === 'rope'))!; cast(w, 'tele', q.x - w.hero.x, q.y - (w.hero.y - w.hero.h * 0.8)); expect(what === 'item' ? w.items[i] : w.hostages[i].st !== 'held', g).toBe(true); } });
  it('a blade cuts the ropes and leaves the hostage alone; so do claws', () => { { const { w, i, dx, dy } = near('free', ['blade'], 'rope'); cast(w, 'blade', dx, dy); expect(w.hostages[i].st).toBe('free'); } { const { w, i } = near('free', ['claw'], 'rope', 1.3); step(w, { ...N, pick: 'claw' }); expect(w.hostages[i].st).toBe('free'); } });
  it('the Landlord\u2019s fuse boxes burn, short and get cut', () => { for (const k of ['laser', 'blade', 'volt', 'claw'] as PowerId[]) { const { w, i, dx, dy } = near('lord', [k], 'item', k === 'claw' ? 1.3 : 3); if (k === 'volt' || k === 'claw') step(w, { ...N, pick: k }); else cast(w, k, dx, dy + 0.05); expect(w.items[i], k).toBe(true); } });
  it('with every light out he has no cameras and nobody looking after him', () => { const { w } = near('lord', ['trip']), L = w.guards.find((g) => g.boss)!, r = w.lv.rooms.findIndex((_, i) => watched(w, i)); expect([powered(w), shielded(w, L), r >= 0]).toEqual([true, true, true]); step(w, { ...N, pick: 'trip' }); expect([powered(w), shielded(w, L), watched(w, r)]).toEqual([false, false, false]); run(w, 30); expect(powered(w)).toBe(true); });
  it('only the powers that would, do', () => { const { w } = near('steal', []); for (const k of ['ice', 'blast', 'laser', 'volt', 'swap', 'coin'] as PowerId[]) expect(extras(w, k).filter((q) => q.kind === 'loot'), k).toEqual([]); });
  it('super speed slows the clock, and a force field sees you through the bang', () => { for (const fast of [false, true]) { const { w } = near('bomb', ['speed']); w.fuse = 20; w.stats.spotted = 1; w.hero.haste = fast ? 9 : 0; run(w, 1); expect(20 - w.fuse).toBeCloseTo(fast ? 1 / 6 : 1, 1); } for (const on of [false, true]) { const { w } = near('bomb', ['field']); w.fuse = 0.2; w.stats.spotted = 1; w.hero.field = on ? 9 : 0; run(w, 0.5); expect(w.boom).toBe(true); expect(w.hero.st === 'dead').toBe(!on); } });
  it('heat vision: twice, once if it goes through people, and that one isn\u2019t won back', () => { expect([[], ['laser.pierce'], ['laser.pierce', 'laser.cut'], ['laser.pierce', 'laser.cut', 'laser.more'], ['laser.melt']].map((u) => carry('laser', u))).toEqual([2, 1, 1, 2, 2]); });
});
