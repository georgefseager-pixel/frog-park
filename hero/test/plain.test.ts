import { hitPal } from '../src/sim/pal';
import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { ALL_POWERS, POWERS, type PowerId } from '../src/sim/powers';
import { bury, firsts, isBoon, newRun, plain, pool, rewards, secret, take, wild, type Run } from '../src/sim/run';
import { mileOf, MILES } from '../src/sim/miles';
import { UPS } from '../src/sim/ups';
import { cloneWorld, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { judge, nobody } from '../src/sim/titles';
import { EIGHT, REDONE } from './more';
import { FAMOUS } from '../src/sim/famous';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : ''); } return said; };
/** Mercer Street's lit gallery, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: [number, number, object?][] = []) {
  const w = newWorld(LEVELS.mercer(), kit, ups); w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); if (m) Object.assign(g, { kind: 'gun', x: m[1], px: m[1], y: F[2], py: F[2], top: F[2], homeY: F[2], waitT: 99, f: 1, a: m[1], b: m[1], ...m[2] }); else Object.assign(g, { st: 'ko', found: true, x: 500, y: 0 }); });
  Object.assign(w.hero, { x, px: x, y: F[2], py: F[2], peak: F[2], st: 'ground', f: 1 }); if (w.pal) Object.assign(w.pal, { x: x - 1.3, px: x - 1.3, y: F[2], py: F[2] }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0.3) => { tap(w, k); step(w, { ...N, cast: [dx, dy] }); return w; };
const HOT = { st: 'fight', seen: true, aware: 1 };
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); };
describe('sidekick', () => {
  it('goes where you go: through the window, down the wall, along the street', () => {
    const w = newWorld(LEVELS.mercer(), ['side'], []); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); const p = w.pal!; step(w, N); step(w, { ...N, leap: [9, -7] }); run(w, 4); run(w, 1.5, { mx: 1 }); run(w, 3); const h = w.hero; expect(Math.hypot(p.x - h.x, p.y - h.y)).toBeLessThan(3.6); expect(w.hero.x).not.toBeCloseTo(w.lv.start.x, 0);
  });
  it('won\u2019t lay a finger on anyone until you have', () => { const w = at(['side'], [], 18, [[3, 21]]); run(w, 4); expect(w.guards[3].st).toBe('calm'); w.lead = 1; run(w, 3); expect(w.guards[3].st).toBe('ko'); expect(w.stats.felled).toBe(1); });
  it('kills once you have', () => { const w = at(['side'], [], 18, [[3, 21]]); w.titles = ['nokill']; w.lead = 2; run(w, 3); expect(w.guards[3].st).toBe('dead'); expect(w.titles).toEqual([]); });
  it('learns by watching', () => { const w = at(['side'], [], 18, [[3, 18.8]]); step(w, { ...N, hit: true }); expect(w.lead).toBe(0); for (let i = 0; i < 6 && w.guards[3].st !== 'ko'; i++) run(w, 0.4, { hit: true }); if (w.guards[3].st === 'ko') expect(w.lead).toBe(1); });
  it('leaves a man who\u2019s facing him alone, unless there\u2019s trouble', () => { const go = (o: object) => { const w = at(['side'], [], 18, [[3, 23, { f: -1, kind: 'thug', ...o }]]); w.hero.hid = 99; w.lead = 1; const s = run(w, 3); return [w.guards[3].st === 'ko', s.includes('palhit')]; }; expect(go({})).toEqual([false, false]); expect(go({ ...HOT, lx: 18, ly: F[2] })[1]).toBe(true); });
  it('stays put when told', () => { const w = at(['side'], [], 14); run(w, 0.5); tap(w, 'side'); const x = w.pal!.x; run(w, 1.2, { mx: 1 }); expect(w.pal!.x).toBeCloseTo(x, 1); tap(w, 'side'); run(w, 3); expect(Math.abs(w.pal!.x - w.hero.x)).toBeLessThan(2.5); });
  it('nobody notices him until he joins in, and then he can be killed', () => { const go = (shown: number) => { const w = at(['side'], [], 14, [[3, 24, { f: -1 }]]); w.hero.hid = 99; w.pal!.hold = true; w.pal!.x = 18; for (let i = 0; i < 600; i++) { w.pal!.shown = shown; step(w, N); } return w; }; expect([go(0).pal!.st, go(0).stats.shots]).toEqual(['up', 0]); const w = go(9); expect(w.pal!.st).toBe('dead'); expect(w.over).toBe(0); });
  it('a man who\u2019s already fighting will shoot him, joined in or not', () => { const w = at(['side'], [], 14, [[3, 24, { ...HOT, f: -1 }]]); w.hero.hid = 99; w.pal!.hold = true; w.pal!.x = 18; for (let i = 0; i < 400 && w.pal!.st === 'up'; i++) { w.pal!.shown = 0; step(w, N); } expect(w.pal!.st).toBe('dead'); });
  up('side.keen side.tidy side.tough', () => { const k = at(['side'], ['side.keen'], 18, [[3, 21]]); run(k, 3); expect(k.guards[3].st).toBe('ko'); const t = at(['side'], ['side.tidy'], 18, [[3, 21]]); t.lead = 1; run(t, 3); expect(t.guards[3].tied).toBe(true); const hit = (u: string[], n: number) => { const w = at(['side'], u, 14); hitPal(w, w.pal, 1, n); const a = w.pal!.st; w.pal!.hurt = 0; hitPal(w, w.pal, 1, n); return [a, w.pal!.st]; }; for (const n of [1, 2]) expect([hit([], n), hit(['side.tough'], n)]).toEqual([['dead', 'dead'], ['up', 'dead']]); });
  it('looking ahead doesn\u2019t move him, and nobody else brings one', () => { const w = at(['side'], [], 14); run(w, 1, { mx: 1 }); const a = JSON.stringify(w.pal), c = cloneWorld(w); run(c, 2, { mx: 1 }); expect(JSON.stringify(w.pal)).toBe(a); expect(at(['fly'], [], 14).pal).toBe(null); });
  it('he can be replaced, but there\u2019s no milestone for the new one', () => { const r = newRun(); r.origin = 'none'; r.kit = ['side', 'pan']; r.ups = ['side.keen', 'pan.back']; expect(MILES.pal.met(r)).toBe(true); bury(r); expect([r.kit, r.ups, pool(r).includes('side'), MILES.pal.met(r)]).toEqual([['pan'], ['pan.back'], true, false]); });
});
describe('things anybody could do', () => {
  up('coin.hard coin.loud coin.more', () => { const go = (u: string[], dx = 5, x = 22) => cast(at(['coin'], u, 12, [[3, x]]), 'coin', dx); const a = go([]); expect([a.guards[3].st, a.hero.ammo.coin]).toEqual(['curious', 2]); expect(a.guards[3].tx).toBeLessThan(19); expect(go([], 2, 24).guards[3].st).toBe('calm'); expect(go(['coin.loud'], 2, 24).guards[3].st).toBe('search'); expect(go(['coin.hard'], 9, 18).guards[3].st).toBe('stun'); expect(at(['coin'], ['coin.more'], 12).hero.ammo.coin).toBe(4); });
  up('pan.back pan.hit pan.more', () => { const go = (u: string[], pan: boolean, f = 1) => { const w = at(['pan'], u, 14, [[3, 20, { ...HOT, f: -1, lx: 14, ly: F[2] }]]); w.hero.f = f; if (pan) tap(w, 'pan'); for (let i = 0; i < 240 && !w.stats.shots; i++) { step(w, N); w.hero.f = f; } step(w, N); return w; }; expect(go([], false).hero.wounds).toBe(1); const a = go([], true); expect([a.hero.wounds, a.hero.pan, a.guards[3].st]).toEqual([0, 0, 'fight']); expect(go([], true, -1).hero.wounds).toBe(1); expect(go(['pan.back'], true).guards[3].st).toBe('dead'); const b = tap(at(['pan'], ['pan.hit'], 14, [[3, 15.2]]), 'pan'); expect(b.guards[3].st).toBe('ko'); expect(at(['pan'], ['pan.more'], 14).hero.ammo.pan).toBe(3); });
  up('trip.long trip.jump trip.more', () => { const go = (u: string[]) => tap(newWorld(LEVELS.mercer(), ['trip'], u), 'trip'); const a = go([]); expect(a.lights.some(Boolean)).toBe(false); expect(go(['trip.long']).blown[0]).toBeGreaterThan(a.blown[0] * 1.9); const j = go(['trip.jump']), off = j.guards.filter((g) => g.scared); expect(off.length).toBeGreaterThan(0); expect(j.guards.some((g) => g.st === 'stun')).toBe(false); for (const g of off) expect(Math.hypot(g.tx - g.x, g.ty - g.y)).toBeGreaterThan(1.2); expect(a.guards.some((g) => g.scared)).toBe(false); expect(newWorld(LEVELS.mercer(), ['trip'], ['trip.more']).hero.ammo.trip).toBe(2); });
  up('drone.long drone.out drone.more', () => { const go = (u: string[], o: object) => { const w = at(['drone'], u, 14, [[3, 19, o]]); tap(w, 'drone'); expect(w.hero.ammo.drone).toBe(u.includes('drone.more') ? 1 : 0); run(w, 0.8); return w; }; expect(go([], { ...HOT, f: -1 }).guards[3].st).toBe('stun'); expect(go([], {}).guards[3].st).toBe('calm'); expect(go(['drone.out'], { ...HOT, f: -1 }).guards[3].st).toBe('ko'); expect(go(['drone.long'], {}).drone!.t).toBeGreaterThan(26); expect(go(['drone.more'], {}).drone).toBeTruthy(); });
  it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => (!UPS[u].and || seen.has(u)) && (UPS[u].p && (plain(UPS[u].p!) && ![...FAMOUS, ...EIGHT, ...REDONE, 'box', 'wet', 'chair', 'mate'].includes(UPS[u].p!) || UPS[u].p === 'drone'))).sort()));
});
describe('nothing', () => {
  const day = (r: Run) => r.done.push({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false });
  it('starts with something ordinary and never sees anything else, all week', () => { for (let i = 0; i < 300; i++) { const r = newRun(); r.origin = 'none'; if (i % 2) r.knows = ALL_POWERS.filter(secret); const o = firsts('none', Math.random, r.knows); expect(new Set(o).size).toBe(3); expect(o.every(plain)).toBe(true); take(r, o[i % 3]); for (let n = 1; n < 6; n++) { day(r); const l = rewards(r, Math.random); expect(l.length).toBeGreaterThan(1); for (const k of l) { expect(wild(r, k)).toBe(false); if (isBoon(k)) continue; if (k in POWERS) expect(plain(k), k).toBe(true); else expect([undefined, 'none'].includes(UPS[k].p ? POWERS[UPS[k].p!].from : UPS[k].from), k).toBe(true); } take(r, l[i % l.length]); } } });
  it('other people are offered ordinary things now and then, and never as the wildcard', () => { let n = 0; for (let i = 0; i < 400; i++) { const r = newRun(); r.origin = 'rad'; take(r, 'blast'); day(r); day(r); const l = rewards(r, Math.random); expect(l.length).toBe(3); expect(plain(l[2])).toBe(false); if (l.some(plain)) n++; } expect(n).toBeGreaterThan(60); expect(n).toBeLessThan(200); });
  it('has milestones', () => { expect([mileOf('trip'), mileOf('drone')]).toEqual(['none', 'pal']); void generate; void judge; void nobody; });
});
