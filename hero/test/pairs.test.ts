import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { pushed } from '../src/sim/pairs';
import { things, whole } from '../src/sim/wreck';
import { packMen, packSlab } from '../src/sim/kit';
import { PAIRS, UPS } from '../src/sim/ups';
import { cloneWorld, down, forecast, hurt, leapVel, newWorld, sees, step, targets, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, logs = new WeakMap<World, string[]>();
/** Everything anybody did or said, and which pairs went off. */
const did = (w: World) => logs.get(w) ?? [];
const tick = (w: World, c: Partial<Cmd> = {}) => { step(w, { ...N, ...c }); const l = did(w); logs.set(w, l); for (const e of w.ev) { if (e.k === 'fx') l.push(e.name === 'pair' ? PAIRS[e.v!] : e.name); if (e.k === 'say') l.push(e.text); if (e.k === 'beam') l.push(`beam ${e.what}`); } return w; };
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < Math.round(s * 60); i++) tick(w, c); return w; };
type Man = [number, number, Record<string, unknown>?];
/** A lit room from x 10 to 25.7 with a whole floor, a statue at 17.2 and a pot plant at 25, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], whole = true) {
  const y = F[2], w = newWorld(LEVELS.mercer(), kit, ups); if (whole) w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: F[2], y1: F[2] + 0.3 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = g.tallied = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); if (w.pal) Object.assign(w.pal, { x: x - 1.1, px: x - 1.1, y, py: y }); return tick(w);
}
const tap = (w: World, k: PowerId) => tick(w, { pick: k }), cast = (w: World, k: PowerId, dx: number, dy = 0) => { if (w.hero.tool !== k) tap(w, k); return tick(w, { cast: [dx, dy] }); };
const st = (w: World, i = 3) => w.guards[i].st, out = (w: World, i = 3) => down(w.guards[i]), HOT = { st: 'fight', seen: true, aware: 1, f: -1 }, away = (w: World, x = 23.5) => { w.hero.x = w.hero.px = x; w.hero.hid = 99; return w; };
const seen = new Set<string>();
/** The same thing twice: once without it, once with. `both` has to be true only when it's there. */
const up = (k: string, f: (u: string[], on: boolean) => void) => { seen.add(k); it(`${UPS[k]?.name} (${k})`, () => { f([], false); f([k], true); }); };
const went = (w: World, k: string, on: boolean) => expect([k, did(w).includes(k)]).toEqual([k, on]);

describe('gadgets', () => {
  up('x.parcel', (u, on) => { const w = tap(at(['decoy', 'bomb'], u, 14, [[3, 20, { f: -1 }]]), 'decoy'); away(w, 11); run(w, 3.2); if (on) expect([!!w.decoy, did(w).includes('Is that ticking?')]).toEqual([true, true]); tap(w, 'bomb'); went(w, 'x.parcel', on); expect([!!w.charge, out(w), w.hero.wounds]).toEqual([!on, on, 0]); });
  up('x.sticky', (u, on) => { const w = tap(at(['bomb', 'magnet'], u, 14, [[3, 18], [4, 24]]), 'bomb'); went(w, 'x.sticky', on); expect(w.charge!.on).toBe(on ? 3 : undefined); w.guards[3].x = 20; tick(w); expect(w.charge!.x > 19).toBe(on); w.hero.x = on ? 14 : 24; tap(w, 'bomb'); expect([out(w), w.hero.wounds]).toEqual([on, 0]); });
  up('x.ride', (u, on) => { const w = cast(at(['rocket', 'hook'], u, 12, [[4, 24]]), 'rocket', 5, -0.3); went(w, 'x.ride', on); run(w, 0.35); expect([w.hero.x > 15, w.hero.tow]).toEqual([on, on ? 1 : 0]); if (!on) return; tick(w, { leap: [-2, -4] }); expect([w.hero.tow, w.hero.st]).toEqual([0, 'air']); run(w, 1.5); expect([w.hero.wounds, did(w).includes('boom'), w.x.ride]).toEqual([0, true, null]); });
  up('x.lift', (u, on) => { const w = cast(at(['crane', 'hook'], u, 14, [[3, 18]]), 'crane', 6); run(w, 2.6); went(w, 'x.lift', on); expect([w.hero.x > 17, w.hero.wounds]).toEqual([on, 0]); run(w, 1.5); expect(w.hero.tow).toBe(0); });
  up('x.return', (u, on) => { const w = cast(at(['blade', 'magnet'], u, 12, [[3, 16], [4, 24]]), 'blade', 5); expect(w.x.blades.length).toBe(on ? 1 : 0); w.guards[4].x = w.guards[4].px = 14; tick(w); tap(w, 'magnet'); run(w, 0.5); went(w, 'x.return', on); expect([out(w, 4), w.hero.ammo.blade]).toEqual([on, on ? 2 : 1]); });
  up('x.fetch', (u, on) => { const w = cast(at(['rang', 'magnet'], u, 12, [[3, 15, HOT], [4, 18, HOT]]), 'rang', 6); went(w, 'x.fetch', on); expect([w.guards[3].kind, w.guards[4].kind]).toEqual(on ? ['thug', 'thug'] : ['gun', 'gun']); });
  up('x.strings', (u, on) => { const w = tap(tap(at(['decoy', 'drone'], u, 19, [[3, 14]]), 'decoy'), 'drone'); away(w, 11); run(w, 1.6); went(w, 'x.strings', on); const x = w.decoy?.x ?? 19; expect(x > 20).toBe(on); if (!on) return; for (let i = 0; i < 400 && !did(w).includes('yanked'); i++) tick(w); expect(did(w)).toContain('yanked'); run(w, 0.4); expect(w.decoy).toBeTruthy(); });
  up('x.paps', (u, on) => { const w = tap(at(['drone', 'bang'], u, 14, [[3, 19, HOT], [4, 21, HOT]]), 'drone'); run(w, 0.4); went(w, 'x.paps', on); expect([st(w), st(w, 4) === 'stun']).toEqual(['stun', on]); });
  up('x.nowhere', (u, on) => { const w = cast(at(['smoke', 'blade'], u, 12, [[3, 16.5, HOT]]), 'smoke', 0.4); Object.assign(w.guards[3], HOT, { t: 0 }); cast(w, 'blade', 5); went(w, 'x.nowhere', on); expect(out(w)).toBe(on); });
  up('x.strafe', (u, on) => { const w = tap(at(['glide', 'blade'], u, 12, [[3, 17]]), 'glide'); tick(w, { leap: leapVel(w, 1, -0.5, 1) }); w.hero.y -= 1.95; w.hero.vy = 0; run(w, 1); went(w, 'x.strafe', on); expect([out(w), w.hero.ammo.blade]).toEqual([on, on ? 1 : 2]); });
  // out over the hole in the floor, at a man underneath it
  up('x.spot', (u, on) => { const w = tap(at(['rifle', 'drone'], u, 14.2, [[3, 16.4, { y: F[1], py: F[1], top: F[1], homeY: F[1] }]], false), 'drone'); run(w, 0.5); tap(w, 'rifle'); tick(w); Object.assign(w.k.scope!, { x: 11.6, y: F[2] - 0.6 }); run(w, 0.9); tick(w, { cast: [1, 0] }); went(w, 'x.spot', on); expect(st(w) === 'dead').toBe(on); expect(out(w)).toBe(on); });
  up('x.zip', (u, on) => { const w = tap(at(['rifle', 'hook'], u, 12, []), 'rifle'); tick(w); Object.assign(w.k.scope!, { x: 25.8, y: F[2] - 2.4 }); run(w, 0.8); tick(w, { cast: [1, 0] }); went(w, 'x.zip', on); run(w, 1.3); const q = targets(w).find((o) => o.kind === 'wire'); expect([!!w.k.wire, !!q]).toEqual([on, on]); if (!q) return; tick(w, { use: ['wire', q.id] }); run(w, 1.4); expect(w.hero.x).toBeGreaterThan(22); });
  up('x.mid', (u, on) => { const w = at(['rifle', 'glide'], u, 14, []); Object.assign(w.hero, { st: 'air', y: F[2] - 2, peak: F[2] - 2, vy: 0, h: 1.1 }); tap(w, 'rifle'); tick(w); went(w, 'x.mid', on); expect(!!w.k.scope).toBe(on); });
});
describe('alien', () => {
  up('x.steam', (u, on) => { const w = cast(at(['laser', 'ice'], u, 13, [[3, 15.5], [4, 24]]), 'ice', 3); expect(w.guards[3].ice).toBeGreaterThan(0); run(w, 0.4); cast(w, 'laser', 3); went(w, 'x.steam', on); expect([st(w), w.smoke.some((s) => s.steam)]).toEqual([on ? 'ko' : 'dead', on]); });
  up('x.slap', (u, on) => { const w = cast(at(['ice', 'force'], u, 24, [[3, 22.8], [4, 18]]), 'ice', -2); run(w, 0.6); tap(w, 'force'); tick(w, { use: ['guard', 3] }); run(w, 2); went(w, 'x.slap', on); expect(out(w, 4)).toBe(true); expect([st(w), did(w).includes('skated')]).toEqual([on ? 'ko' : 'dead', on]); });
  up('x.hockey', (u, on) => { const w = tap(at(['lift', 'force'], u, 14, [[3, 15.2], [4, 18]]), 'lift'); run(w, 0.5); tap(w, 'force'); tick(w, { use: ['guard', 3] }); run(w, 0.3); went(w, 'x.hockey', on); if (on) { expect(w.guards[3].puck).toBeGreaterThan(0); for (let i = 0; i < 300 && w.guards[3].puck > 0; i++) tick(w); expect(did(w).filter((q) => q === 'bonk').length).toBeGreaterThan(2); } expect(out(w)).toBe(true); });
  up('x.hand', (u, on) => { const w = tap(at(['fly', 'lift'], u, 14, [[3, 17]]), 'fly'); run(w, 0.8, { mx: 1, my: -0.1 }); went(w, 'x.hand', on); expect([w.hero.lug, w.guards[3].kind]).toEqual(on ? [3, 'thug'] : [-1, 'gun']); if (!on) return; const x = w.hero.x; run(w, 0.5, { mx: 1, my: -0.3 }); expect(Math.abs(w.guards[3].x - w.hero.x)).toBeLessThan(0.1); expect(w.hero.x).toBeGreaterThan(x + 1); w.hero.fuel = 0; run(w, 0.1); expect([w.hero.lug, st(w) === 'held']).toEqual([-1, false]); });
  up('x.thrust', (u, on) => { const w = at(['huff', 'fly'], u, 20, [[3, 23]]); Object.assign(w.hero, { st: 'air', y: F[2] - 1.2, peak: F[2] - 1.2, h: 1.1 }); tap(w, 'huff'); went(w, 'x.thrust', on); expect(w.hero.vx < -8).toBe(on); if (on) { run(w, 0.4); expect(w.guards[3].x).toBeGreaterThan(23.3); } });
  up('x.bite', (u, on) => { const w = at(['goo', 'skin'], u, 14, [[3, 19, { ...HOT, lx: 14, ly: F[2] }]]); for (let i = 0; i < 200 && w.hero.skin > 0; i++) tick(w); run(w, 1); went(w, 'x.bite', on); expect([w.hero.skin, w.k.gut?.id ?? -1]).toEqual([0, on ? 3 : -1]); });
  up('x.trade', (u, on) => { const w = tap(at(['recall', 'swap'], u, 13, [[3, 14.5, { f: 1 }]]), 'recall'); away(w); run(w, 0.5); w.hero.wait.recall = 0; tap(w, 'recall'); went(w, 'x.trade', on); expect([Math.abs(w.hero.x - 13) < 0.2, w.guards[3].x > 22]).toEqual([true, on]); });
  up('x.hot', (u, on) => { const w = tap(at(['huff', 'laser'], u, 13, [[3, 18]]), 'huff'); run(w, 1); went(w, 'x.hot', on); expect(!!w.guards[3].bare).toBe(on); });
  up('x.freight', (u, on) => { const w = at(['abduct', 'ice'], u, 22, [[3, 32, { y: 0, py: 0, top: 0, homeY: 0 }]]); cast(w, 'abduct', 10, 6); run(w, 1.5); cast(w, 'abduct', 10); run(w, 1); went(w, 'x.freight', on); expect(w.guards[3].ice > 0).toBe(on); });
  up('x.what', (u, on) => { const w = at(['portal', 'forget'], u, 14, [[3, 21, { ...HOT, kind: 'thug' }]]); w.hero.inv = 99; cast(w, 'portal', 3.5, 0.4); run(w, 0.35); cast(w, 'portal', 10, 0.4); expect(w.k.gates.length).toBe(2); let n = 0; for (; n < 240 && !w.stats.ported; n++) tick(w); run(w, 0.2); went(w, 'x.what', on); expect(w.stats.ported).toBeGreaterThan(0); expect(st(w) === 'fight').toBe(!on); });
  up('x.fair', (u, on) => { const w = at(['abduct', 'herd'], u, 22, [[3, 32, { y: 0, py: 0, top: 0, homeY: 0 }]]); cast(w, 'abduct', 10, 6); went(w, 'x.fair', on); expect(w.goats.length).toBe(on ? 1 : 0); });
});
describe('radiation', () => {
  up('x.static', (u, on) => { const w = cast(at(['blink', 'volt'], u, 14, [[3, 15, HOT], [4, 22]]), 'blink', 4); went(w, 'x.static', on); expect(did(w).includes('zapped')).toBe(on); });
  up('x.fence', (u, on) => { const w = tap(at(['field', 'volt'], u, 14, [[3, 17, { ...HOT, kind: 'thug', lx: 14, ly: F[2] }]]), 'field'); run(w, 1); went(w, 'x.fence', on); expect(did(w).includes('zapped')).toBe(on); });
  up('x.bank', (u, on) => { const w = tap(at(['blast', 'field'], u, 14, [[3, 20, { ...HOT, lx: 14, ly: F[2] }]]), 'field'); run(w, 3.2); expect(w.x.bank > 0).toBe(on); cast(w, 'blast', 5); went(w, 'x.bank', on); expect(w.x.bank).toBe(0); });
  up('x.boom', (u, on) => { const w = tap(at(['speed', 'blast'], u, 14, [[3, 17]]), 'speed'); w.hero.haste = 0.1; run(w, 0.3); went(w, 'x.boom', on); expect(st(w) === 'stun').toBe(on); });
  up('x.tunnel', (u, on) => { const w = at(['speed', 'phase'], u, 13, []); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: 18, x1: 18.4, y0: F[2] - 3.1, y1: F[2] }] }; tap(w, 'speed'); run(w, 0.7, { mx: 1 }); went(w, 'x.tunnel', on); expect(w.hero.x > 18.5).toBe(on); const q = w.hero; q.x = 18.2; q.haste = 0.01; run(w, 0.2); if (on) expect(Math.abs(q.x - 18.2)).toBeGreaterThan(0.45); });
  up('x.lap', (u, on) => { const w = at(['rewind', 'speed'], u, 14, [[3, 24]]); w.hero.inv = 99; run(w, 2.6, { mx: 0.6 }); const x = w.hero.x; tap(w, 'rewind'); went(w, 'x.lap', on); expect([w.hero.x < 15, !!w.decoy]).toEqual([true, on]); if (on) { run(w, 2.5); expect(w.decoy!.x).toBeGreaterThan(x - 1.5); } });
  up('x.load', (u, on) => { const w = tap(at(['grow', 'sink'], u, 17, [], false), 'grow'); tick(w, { leap: [0.5, -6] }); run(w, 1.5); went(w, 'x.load', on); expect(w.hero.y > F[2] + 2).toBe(on); });
  up('x.paper', (u, on) => { const w = tap(at(['shrink', 'sink'], u, 18, [[3, 18, HOT]]), 'shrink'); Object.assign(w.hero, { st: 'air', y: F[2] - 2.5, peak: F[2] - 2.5, vx: 0, vy: 2, leapt: true, h: 0.5 }); run(w, 0.3); went(w, 'x.paper', on); expect(st(w) === 'ko').toBe(on); });
  up('x.china', (u, on) => { const w = tap(at(['melt', 'sink'], u, 18, [], false), 'melt'); run(w, 3); went(w, 'x.china', on); expect([w.hero.y > F[1] + 1, did(w).filter((q) => q === 'melt').length > 2, w.x.core, w.hero.wounds]).toEqual([on, on, 0, 0]); });
  up('x.every', (u, on) => { const w = tap(at(['blink', 'stop'], u, 14, []), 'stop'); cast(w, 'blink', 3); run(w, 0.1); cast(w, 'blink', 3); run(w, 0.1); cast(w, 'blink', 3); went(w, 'x.every', on); expect(w.hero.x > 20).toBe(on); });
  up('x.trip', (u, on) => { const w = cast(at(['hole', 'blink'], u, 13, [[3, 19.4], [4, 24]]), 'hole', 4.5, -0.3); run(w, 0.4); cast(w, 'blink', 4.5, -0.3); run(w, 0.8); went(w, 'x.trip', on); expect(w.hero.tow).toBe(on ? 3 : 0); w.hero.tool = null; tick(w, { cast: [6, -1] }); run(w, 0.05); expect(w.hero.vx > 8).toBe(on); run(w, 1.5); expect([w.hero.tow, w.hero.wounds]).toEqual([0, 0]); });
  up('x.plough', (u, on) => { const w = at(['hard', 'blast'], u, 14, [[3, 19, HOT], [4, 21, HOT]]); w.hero.inv = 99; tap(w, 'hard'); tick(w, { cast: [2, 0, packSlab(true, 2.6)] }); expect(w.k.light.length).toBe(1); run(w, 0.4); cast(w, 'blast', 4); run(w, 1); went(w, 'x.plough', on); expect([out(w), out(w, 4)]).toEqual([on, on]); });
});
describe('occult', () => {
  up('x.words', (u, on) => { const w = cast(at(['voice', 'mind'], u, 13, [[3, 18], [4, 20]]), 'voice', 5, -0.4); went(w, 'x.words', on); away(w, 11); run(w, 3); expect([out(w), w.hero.ammo.mind]).toEqual([on, on ? 0 : 1]); });
  up('x.psst', (u, on) => { const w = at(['voice', 'peek'], u, 12, [[3, 21, { f: -1 }]]); cast(w, 'voice', 5.2, -0.2); away(w, 11); run(w, 4); went(w, 'x.psst', on); expect([st(w) === 'ko', w.guards[3].nook !== -1, w.hero.ammo.peek]).toEqual([on, on, on ? 1 : 2]); });
  up('x.moving', (u, on) => { const w = at(['tele', 'haunt'], u, 14.6, [[3, 21, { kind: 'thug' }]]), q = things(w.lv).find((o) => Math.abs(o.x - 17.2) < 0.5 && Math.abs(o.y1 - F[2]) < 0.2)!; cast(w, 'tele', q.x - w.hero.x, 0.35); went(w, 'x.moving', on); run(w, 0.8); expect([whole(w, q), out(w)]).toEqual([!on, on]); });
  up('x.waste', (u, on) => { const w = at(['drain', 'raise'], u, 14, [[3, 15], [4, 21]]); tap(w, 'drain'); went(w, 'x.waste', on); expect([w.guards[3].mind > 0, w.guards[3].risen]).toEqual([on, on]); run(w, 3); if (on) expect(out(w, 4)).toBe(true); });
  up('x.doll', (u, on) => { const w = cast(at(['link', 'drain'], u, 14, [[3, 18], [4, 20]]), 'link', 4); expect(w.guards[3].bond).toBeGreaterThan(0); hurt(w, 1); expect([out(w) || out(w, 4), w.hero.wounds]).toEqual([on, on ? 0 : 1]); });
  up('x.snatch', (u, on) => { const w = tap(at(['soul', 'mind'], u, 14, [[3, 19], [4, 23]]), 'soul'); for (let i = 0; i < 90 && Math.abs(w.hero.soul!.x - 17.6) > 0.3; i++) tick(w, { mx: 1, my: 0.1 }); const t = targets(w).find((q) => q.kind === 'possess'); expect([!!t, t?.label]).toEqual([on, on ? 'Possess' : undefined]); if (t) tick(w, { use: ['possess', t.id] }); went(w, 'x.snatch', on); expect([w.guards[3].mind > 0, w.hero.ammo.mind, !!w.hero.soul]).toEqual([on, on ? 0 : 1, true]); });
  up('x.pin', (u, on) => { const w = tap(at(['voice', 'hush'], u, 14, [[3, 24], [4, 10, { y: 0, py: 0, top: 0, homeY: 0 }]]), 'hush'); cast(w, 'voice', 4, 0); went(w, 'x.pin', on); expect(st(w, 4) !== 'calm').toBe(on); });
  up('x.catch', (u, on) => { const w = cast(at(['hex', 'link'], u, 14, [[3, 18], [4, 18.8], [5, 24]]), 'hex', 4); run(w, 0.2); went(w, 'x.catch', on); expect([w.guards[3].frog > 0, w.guards[4].frog > 0, w.guards[5].frog > 0]).toEqual([true, on, false]); });
  up('x.bed', (u, on) => { const w = at(['shadow', 'peek'], u, 14, [[3, 21, { f: -1, a: 15, b: 21, waitT: 0.5 }]]); w.lights.fill(false); w.hero.hid = 1; tick(w); cast(w, 'shadow', 3.2, 0); went(w, 'x.bed', on); expect(w.hero.nook >= 0).toBe(on); run(w, 6); if (on) expect(st(w)).toBe('ko'); });
});
describe('animal', () => {
  up('x.mouth', (u, on) => { const w = tap(at(['roar', 'bees'], u, 14, [[3, 17], [4, 18], [5, 24.5]]), 'roar'); went(w, 'x.mouth', on); expect([w.guards[3].bees > 0, w.guards[4].bees > 0]).toEqual([on, on]); });
  up('x.bait', (u, on) => { const w = at(['sham', 'shark'], u, 20, [[3, 14, { ...HOT, f: 1, cd: 9, lx: 20, ly: F[2] }], [4, 24.5]]); tap(w, 'sham'); run(w, 7); went(w, 'x.bait', on); expect([3, 4].filter((i) => st(w, i) === 'dead').length).toBe(on ? 1 : 0); });
  up('x.shed', (u, on) => { const w = at(['sham', 'regrow'], u, 20, [[3, 15, { ...HOT, f: 1, cd: 9, lx: 20, ly: F[2] }]]); tap(w, 'sham'); for (let i = 0; i < 480 && Math.abs(w.guards[3].x - w.hero.x) > 1.6; i++) tick(w); run(w, 0.6); run(w, 0.8, { mx: 1 }); went(w, 'x.shed', on); if (on) expect([w.guards[3].agog > 0, sees(w, w.guards[3])]).toEqual([true, 0]); });
  up('x.meat', (u, on) => { const w = at(['claw', 'regrow'], u, 14, [[3, 15]]); w.hero.wounds = 1; tap(w, 'claw'); went(w, 'x.meat', on); expect([st(w), w.hero.wounds]).toEqual(['dead', on ? 0 : 1]); });
  up('x.wood', (u, on) => { const w = tap(at(['claw', 'crawl'], u, 21, [], false), 'crawl'); run(w, 0.4); for (let i = 0; i < 60 && w.hero.st !== 'hang'; i++) tick(w, { my: -1 }); expect(w.hero.st).toBe('hang'); run(w, 0.2); tap(w, 'claw'); went(w, 'x.wood', on); run(w, 1.2, { mx: 0.2 }); expect(w.hero.y < F[2] - 3).toBe(on); });
  up('x.yoyo', (u, on) => { const w = cast(at(['lunge', 'web'], u, 14, [[3, 18, { f: 1 }]]), 'lunge', 5, -0.6); run(w, 1.4); went(w, 'x.yoyo', on); expect(out(w)).toBe(true); expect(Math.abs(w.hero.x - 14) < 0.4).toBe(on); });
  up('x.call', (u, on) => { const w = tap(at(['roar', 'wolf'], u, 14, [[3, 19], [4, 24]]), 'roar'); went(w, 'x.call', on); expect(!!w.wolf).toBe(on); });
  up('x.jockey', (u, on) => { const w = tap(at(['herd', 'ape'], u, 14, [[3, 19, { a: 17, b: 24, goal: 0, waitT: 0 }], [4, 10.8, { f: -1 }]]), 'herd'); w.hero.hid = 99; let sat = false; for (let i = 0; i < 60 * 8; i++) { run(w, 1 / 60); sat ||= w.guards[4].ape > 0; } went(w, 'x.jockey', on); expect(sat).toBe(on); });
  up('x.sheep', (u, on) => { const w = cast(at(['wolf', 'herd'], u, 14, [[3, 18], [4, 23]]), 'wolf', 4); went(w, 'x.sheep', on); expect(w.goats.length).toBe(on ? 1 : 0); });
  up('x.ramp', (u, on) => { const w = at(['bull', 'crawl'], u, 13, []); w.lv = { ...w.lv, solids: [...w.lv.solids.filter((s) => !(s.k === 'slab' && Math.abs(s.y0 - F[3]) < 0.1)), { k: 'wall', x0: 18, x1: 18.4, y0: F[2] - 5.4, y1: F[2] }] }; tap(w, 'bull'); let top = 0; for (let i = 0; i < 100; i++) { tick(w); top = Math.min(top, w.hero.y); } went(w, 'x.ramp', on); expect(top < F[2] - 3).toBe(on); });
  up('x.reflex', (u, on) => { const w = at(['lunge', 'sense'], u, 14, [[3, 18.5, { ...HOT, lx: 14, ly: F[2] }]]); for (let i = 0; i < 200 && w.hero.dread <= 0; i++) tick(w); expect(w.hero.dread).toBeGreaterThan(0); cast(w, 'lunge', 4, 0); went(w, 'x.reflex', on); expect((w.hero.wait.lunge ?? 0) > 0).toBe(!on); });
});
describe('trained', () => {
  up('x.fingers', (u, on) => { const w = tap(at(['roll', 'toss'], u, 14, [[3, 17]]), 'roll'); run(w, 0.6); went(w, 'x.fingers', on); expect(w.guards[3].kind).toBe(on ? 'thug' : 'gun'); });
  up('x.shift', (u, on) => { const w = at(['talk', 'guise'], u, 14, [[3, 18, { f: -1 }], [4, 23, { f: -1 }], [5, 14.6, { st: 'ko' }]]); w.hero.guise = 99; cast(w, 'talk', 4); run(w, 26); went(w, 'x.shift', on); expect([3, 4].filter((i) => st(w, i) === 'yield').length).toBe(on ? 2 : 1); });
  up('x.trail', (u, on) => { const w = tap(at(['roll', 'snare'], u, 14, []), 'roll'); went(w, 'x.trail', on); expect(w.snares.length).toBe(on ? 1 : 0); });
  up('x.change', (u, on) => { const w = at(['flurry', 'guise'], u, 12, [[3, 15, HOT], [4, 18, HOT]]); tap(w, 'flurry'); tick(w, { cast: [5, 0, packMen([3, 4])] }); run(w, 1.4); went(w, 'x.change', on); expect([out(w), out(w, 4), w.hero.guise > 0, w.hero.garb]).toEqual([true, true, on, on ? 4 : w.hero.garb]); });
  up('x.domino', (u, on) => { const w = tap(at(['inch', 'counter'], u, 14, [[3, 16, { ...HOT, kind: 'thug' }], [4, 18.6, { ...HOT, kind: 'thug' }]]), 'counter'); for (let i = 0; i < 180 && !did(w).includes('parry'); i++) tick(w); run(w, 0.2); went(w, 'x.domino', on); expect([out(w), out(w, 4)]).toEqual([true, on]); });
  up('x.inner', (u, on) => { const w = at(['behind', 'talk'], u, 14, [[3, 15.2, { a: 15.2, b: 24, goal: 1, waitT: 0 }], [4, 24]]); tap(w, 'behind'); expect(w.k.tail).not.toBeNull(); run(w, 1); cast(w, 'talk', 1); run(w, 10); went(w, 'x.inner', on); expect(st(w) === 'yield').toBe(on); });
});
describe('nothing in particular', () => {
  up('x.manager', (u, on) => { const w = tap(at(['chair', 'clip'], u, 14, [[3, 19, { f: -1 }]]), 'chair'); tick(w, { use: ['chair', w.chairs[0].id] }); expect(w.hero.seat).toBeGreaterThanOrEqual(0); expect(sees(w, w.guards[3]) === 0).toBe(on); });
  up('x.push', (u, on) => { const w = tap(at(['chair', 'side'], u, 13, [[3, 21]]), 'chair'); tick(w, { use: ['chair', w.chairs[0].id] }); expect(w.hero.seat).toBeGreaterThanOrEqual(0); run(w, 0.4); expect(pushed(w)).toBe(on); run(w, 1.4, { mx: 1 }); went(w, 'x.push', on); expect(st(w) === 'ko').toBe(on); });
  up('x.sign', (u, on) => { const w = at(['wet', 'trip'], u, 18, [[3, 22, { f: -1, a: 14.5, b: 22, waitT: 0.1 }]]); tap(w, 'wet'); w.hero.hid = 99; w.hero.x = 24; w.lights.fill(false); run(w, 5); went(w, 'x.sign', on); expect(w.wet[0].n).toBe(on ? 3 : 2); });
  up('x.sparky', (u, on) => { const w = at(['trip', 'clip'], u, 14, [[3, 17, { f: -1 }]]); w.blown.fill(20); w.hero.gun = false; expect(sees(w, w.guards[3]) === 0).toBe(on); });
  up('x.serve', (u, on) => { const w = cast(at(['coin', 'pan'], u, 14, [[3, 20]]), 'coin', 6, 0); run(w, 0.3); went(w, 'x.serve', on); expect(out(w)).toBe(on); });
  up('x.derby', (u, on) => { const w = tap(at(['box', 'chair'], u, 14, [[3, 22, { f: -1 }]]), 'box'); run(w, 0.6, { mx: 1 }); expect([w.hero.vx > 4, sees(w, w.guards[3]) === 0]).toEqual([on, on]); run(w, 1.2, { mx: 1 }); went(w, 'x.derby', on); });
  up('x.double', (u, on) => { const w = at(['bounce', 'side'], u, 12, []); expect(!!w.pal).toBe(true); cast(w, 'bounce', 3, 0.8); const q = w.k.tramps[0]; Object.assign(w.hero, { x: q.x, px: q.x, y: F[2] - 1.5, py: F[2] - 1.5, st: 'air', peak: F[2] - 1.5, vy: 6, h: 1.1, leapt: true }); let up = 0; for (let i = 0; i < 60 && !w.stats.bounced; i++) tick(w); for (let i = 0; i < 6; i++) { tick(w); up = Math.min(up, w.hero.vy); } went(w, 'x.double', on); expect(up < -13).toBe(on); });
  up('x.wedge', (u, on) => { const w = at(['keys', 'chair'], u, 24.4, []); tap(w, 'chair'); run(w, 0.3); expect(w.chairs.length).toBe(1); if (w.hero.seat >= 0) { tap(w, 'chair'); run(w, 0.2); } w.hero.seat = -1; w.hero.st = 'ground'; Object.assign(w.hero, { x: 25.1, px: 25.1 }); Object.assign(w.chairs[0], { x: 24.4, px: 24.4, y: F[2], py: F[2], vx: 0 }); tick(w); tap(w, 'keys'); went(w, 'x.wedge', on); expect(w.k.locks.map((l) => l.hp > 1e6)).toEqual([on]); });
});
describe('odd couples', () => {
  up('x.goat', (u, on) => { const w = cast(at(['rocket', 'herd'], u, 12, [[3, 21], [4, 23]]), 'rocket', 6); went(w, 'x.goat', on); expect(w.goats.length).toBe(on ? 1 : 0); });
  up('x.nado', (u, on) => { const w = tap(at(['huff', 'shark'], u, 14, [[3, 21], [4, 23]]), 'huff'); went(w, 'x.nado', on); expect(w.guards.filter((g) => g.x < 100 || g.x === -900).filter((g) => g.st === 'dead').length).toBe(on ? 1 : 0); });
  up('x.deep', (u, on) => { const w = tap(at(['wet', 'shark'], u, 18, [[3, 22, { f: -1, a: 14.5, b: 22, waitT: 0.1 }]]), 'wet'); w.hero.hid = 99; w.hero.x = 24; run(w, 5); went(w, 'x.deep', on); expect([st(w) === 'dead', w.guards[3].x]).toEqual([on, on ? -900 : w.guards[3].x]); });
  up('x.safety', (u, on) => { const w = tap(at(['volt', 'wet'], u, 13, [[3, 22]]), 'wet'); w.wet[0].x = 21.4; cast(w, 'volt', -2); went(w, 'x.safety', on); expect(st(w) === 'stun').toBe(on); });
  up('x.thunder', (u, on) => { const w = cast(at(['smoke', 'volt'], u, 13, [[3, 17]]), 'smoke', 4); run(w, 2); went(w, 'x.thunder', on); expect(did(w).includes('zapped')).toBe(on); });
  up('x.fast', (u, on) => { const w = cast(at(['toss', 'side'], u, 14, [[3, 19, HOT]]), 'toss', 5); went(w, 'x.fast', on); expect(did(w).includes('beam toss')).toBe(true); run(w, 1); if (on) expect([w.pal!.x > 16, w.pal!.st, out(w)]).toEqual([true, 'up', true]); });
  up('x.inside', (u, on) => { const w = tap(at(['box', 'lucky'], u, 14, [[3, 24]]), 'box'); run(w, 0.8); tap(w, 'box'); went(w, 'x.inside', on); });
  up('x.thisway', (u, on) => { const w = tap(at(['box', 'bees'], u, 16, [[3, 23]]), 'box'); run(w, 0.8); tap(w, 'box'); went(w, 'x.thisway', on); expect(w.x.crates.length).toBe(on ? 1 : 0); away(w, 11); w.guards[3].f = -1; run(w, 7); expect(did(w).includes('opened')).toBe(on); });
  up('x.bee', (u, on) => { const w = tap(at(['shrink', 'bees'], u, 14, []), 'shrink'); tick(w, { leap: [4, -4] }); run(w, 1, { mx: 1, my: -0.4 }); went(w, 'x.bee', on); expect(w.hero.st === 'fly').toBe(on); run(w, 3); expect(w.hero.st).not.toBe('fly'); });
  up('x.nap', (u, on) => { const w = at(['hush', 'trip'], u, 14, [[3, 19], [4, 22]]); w.lights.fill(false); w.blown.fill(30); tap(w, 'hush'); run(w, 4); went(w, 'x.nap', on); expect(out(w)).toBe(on); });
  up('x.hang', (u, on) => { const w = tap(at(['blade', 'stop'], u, 13, [[3, 17], [4, 19], [5, 22]]), 'stop'); for (let i = 0; i < 3; i++) { cast(w, 'blade', 5); run(w, 0.25); } expect(w.x.air.length > 0).toBe(on); for (let i = 0; i < 300 && w.hero.stop > 0; i++) tick(w); tick(w); if (on) expect([out(w), w.x.air.length]).toEqual([true, 0]); went(w, 'x.hang', on); });
  up('x.earth', (u, on) => { const w = cast(at(['spear', 'volt'], u, 18, [[3, 14], [4, 22], [5, 20, { y: F[2] }]]), 'spear', -5, 0.2); run(w, 0.4); w.hero.x = 20.6; expect(st(w, 5)).not.toBe('ko'); cast(w, 'spear', 5, 0.1); went(w, 'x.earth', on); expect([st(w), st(w, 4), st(w, 5)]).toEqual(['ko', 'ko', on ? 'stun' : st(w, 5)]); expect(st(w, 5) === 'stun').toBe(on); });
  up('x.helium', (u, on) => { const w = cast(at(['laugh', 'lift'], u, 12, [[3, 18]]), 'laugh', 6, -1); run(w, 0.5); tap(w, 'laugh'); tick(w); run(w, 1); went(w, 'x.helium', on); expect(w.guards[3].y < F[2] - 0.8).toBe(on); });
  up('x.loose', (u, on) => { const w = cast(at(['shunt', 'haunt'], u, 20, [[3, 22], [4, 24], [2, 17]]), 'shunt', 3); went(w, 'x.loose', on); expect(did(w).includes('hefted')).toBe(on); });
  up('x.tome', (u, on) => { const w = tap(at(['plank', 'side'], u, 18, [[3, 21], [4, 15]]), 'plank'); Object.assign(w.pal!, { st: 'up', x: 17, px: 17, y: F[2], py: F[2] }); run(w, 0.4); w.hero.f = -1; tick(w); went(w, 'x.tome', on); expect(out(w)).toBe(on); expect(w.k.plank!.left).toBe(on ? 2 : 3); });
  up('x.rest', (u, on) => { const w = at(['side', 'raise'], u, 14, []); Object.assign(w.pal!, { st: 'dead', t: 0 }); run(w, 2.2); went(w, 'x.rest', on); expect(w.pal!.st).toBe(on ? 'up' : 'dead'); });
});

describe('all of them together', () => {
  it('none left out', () => expect([...seen, 'x.super', 'x.hail', 'x.night', 'x.spider', 'x.flow', 'x.vanish', 'x.live', 'x.boo'].sort()).toEqual([...PAIRS].sort()));
  it.each([0, 1, 2, 3])('looking ahead touches nothing, and the same thing happens twice (%i)', (lot) => {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, bare = (k: string, v: unknown) => (k === 'past' || k === 'ev' || k === 'lv' ? undefined : v), S = (q: World) => JSON.stringify(q, bare);
    for (let n = lot; n < PAIRS.length; n += 4) {
      const l = [PAIRS[n], PAIRS[(n * 7 + 3) % PAIRS.length]], kit = [...new Set(l.flatMap((k) => [UPS[k].p!, UPS[k].and!]))], make = () => at(kit, l, 16, [[3, 19], [4, 22, HOT], [2, 13.5]]), play = (w: World, m: Cmd, i: number) => { w.hero.wounds = 0; if (i < 200) w.hero.focus = 3; step(w, m); }, w = make(), log: Cmd[] = [];
      for (let i = 0; i < 420 && !w.over; i++) {
        const m: Cmd = { mx: Math.sin(i / 40 + n), my: rnd() < 0.05 ? -1 : 0, ...(rnd() < 0.06 ? { pick: kit[Math.floor(rnd() * kit.length)] } : {}), ...(rnd() < 0.06 ? { cast: [rnd() * 10 - 5, rnd() * 4 - 2] as [number, number] } : {}), ...(rnd() < 0.02 ? { leap: [rnd() * 16 - 8, -6] as [number, number] } : {}) };
        if (i % 90 === 45) { const a = S(w); forecast(w, [5, -5]); const c = cloneWorld(w); for (let k = 0; k < 40; k++) step(c, { ...N, mx: 1 }); expect([l, S(w) === a]).toEqual([l, true]); }
        log.push(m); play(w, m, i); for (const b of [w.hero, ...w.guards]) if (!Number.isFinite(b.x + b.y + b.vx + b.vy)) throw new Error(`${l} lost somebody`);
      }
      const v = make(); log.forEach((m, i) => play(v, m, i)); expect([l, S(v) === S(w)]).toEqual([l, true]);
    }
  });
});
