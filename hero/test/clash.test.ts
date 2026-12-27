import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { things } from '../src/sim/wreck';
import { PAIRS } from '../src/sim/ups';
import { down, newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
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
/** Two upgrades for the same power, both owned. Neither of them gets to cancel the other. */
describe('upgrades that share a power', () => {
  it('Good speech: he talks to one more man, and that man doesn\u2019t start', () => {
    const w = cast(at(['talk'], ['talk.two'], 14, [[3, 17], [4, 19], [5, 21], [2, 23]]), 'talk', 3); run(w, 50); expect([3, 4, 5, 2].filter((i) => st(w, i) === 'yield')).toEqual([3, 4]);
  });
  it('Good speech and Knock off early: he goes and talks to two of them', () => {
    const go = (u: string[]) => { const w = at(['talk', 'guise'], u, 14, [[3, 17, { f: -1 }], [4, 19, { f: -1 }], [5, 21, { f: -1 }], [2, 23, { f: -1 }]]); w.hero.guise = 99; cast(w, 'talk', 3); for (let i = 0; i < 3600; i++) { w.hero.guise = 9; tick(w); } return [3, 4, 5, 2].filter((i) => st(w, i) === 'yield').length; }; expect([go([]), go(['talk.two']), go(['x.shift']), go(['talk.two', 'x.shift'])]).toEqual([1, 2, 2, 3]);
  });
  it('Between you and me and Knock off early: they fight, and whoever wins goes home', () => {
    const go = (u: string[]) => { const w = at(['talk', 'guise'], u, 14, [[3, 17, { f: -1 }], [4, 21, { f: -1 }]]); w.hero.guise = 99; cast(w, 'talk', 3); for (let i = 0; i < 1500; i++) { w.hero.guise = 9; tick(w); } return [3, 4].map((i) => st(w, i)).sort(); }; expect(go(['talk.row', 'x.shift'])).toEqual(['ko', 'yield']); expect(go(['talk.row'])).not.toContain('yield');
  });
  it('Between you and me and Conscience: it\u2019s his conscience that tells on his friend', () => {
    const w = at(['behind', 'talk'], ['talk.row', 'x.inner'], 14, [[3, 15.2, { a: 15.2, b: 24, goal: 1, waitT: 0 }], [4, 24]]); tap(w, 'behind'); run(w, 1); cast(w, 'talk', 1); run(w, 14); expect(did(w)).toContain('x.inner'); expect([3, 4].some((i) => out(w, i))).toBe(true);
  });
  it('Boo and Body snatcher: touch one, possess another, in one trip', () => {
    const w = tap(at(['soul', 'mind'], ['soul.boo', 'x.snatch'], 12, [[3, 15], [4, 20]]), 'soul'); for (let i = 0; i < 90 && w.guards[3].boo <= 0; i++) tick(w, { mx: 1, my: 0.1 }); expect([w.guards[3].boo > 0, w.guards[3].mind > 0, w.hero.ammo.mind, !!w.hero.soul]).toEqual([true, false, 1, true]);
    let t; for (let i = 0; i < 200 && !(t = targets(w).find((q) => q.kind === 'possess' && q.id === 4)); i++) tick(w, { mx: 0.7 }); expect(t).toBeTruthy(); tick(w, { use: ['possess', 4] }); expect([w.guards[4].mind > 0, w.hero.ammo.mind, !!w.hero.soul]).toEqual([true, 0, true]);
  });
  it('Meet you there and Body snatcher: possess him, and still turn up where the ghost is', () => {
    const w = tap(at(['soul', 'mind'], ['soul.there', 'x.snatch'], 12, [[3, 16], [4, 23]]), 'soul'); for (let i = 0; i < 90 && !targets(w).some((q) => q.kind === 'possess'); i++) tick(w, { mx: 1, my: 0.1 }); tick(w, { use: ['possess', 3] }); expect(w.guards[3].mind).toBeGreaterThan(0); run(w, 0.4, { mx: 1 }); const x = w.hero.soul!.x; tap(w, 'soul'); expect(Math.abs(w.hero.x - x)).toBeLessThan(1.7);
  });
  it('Frozen goods with the one that knocks him out: frozen, then out when he thaws', () => {
    const go = (u: string[]) => { const w = at(['abduct', 'ice'], u, 22, [[3, 32, { y: 0, py: 0, top: 0, homeY: 0 }]]); cast(w, 'abduct', 10, 6); run(w, 1.5); cast(w, 'abduct', 10); run(w, 1); away(w, 12); const ice = w.guards[3].ice > 0; for (let i = 0; i < 1500 && w.guards[3].ice > 0; i++) tick(w); run(w, 0.2); return [ice, out(w)]; }; expect(go(['abduct.out', 'x.freight'])).toEqual([true, true]); expect(go(['x.freight'])).toEqual([true, false]);
  });
  it('Run-up and going through walls: hold up to run up it', () => {
    const go = (my: number) => { const w = at(['bull', 'crawl'], ['bull.wall', 'x.ramp'], 13, []); w.lv = { ...w.lv, solids: [...w.lv.solids.filter((s) => !(s.k === 'slab' && Math.abs(s.y0 - F[3]) < 0.1)), { k: 'wall', x0: 18, x1: 18.4, y0: F[2] - 5.4, y1: F[2] }] }; tap(w, 'bull'); let top = 0; for (let i = 0; i < 100; i++) { tick(w, { my }); top = Math.min(top, w.hero.y); } return [did(w).includes('x.ramp'), top < F[2] - 3, w.hero.x > 18.4]; }; expect(go(-1).slice(0, 2)).toEqual([true, true]); expect(go(0)).toEqual([false, false, true]);
  });
  it('What did I come in here for? with the one that makes you staff', () => {
    const go = (u: string[]) => { const w = at(['portal', 'forget'], u, 14, [[3, 21, { ...HOT, kind: 'thug' }]]); w.hero.inv = 99; cast(w, 'portal', 3.5, 0.4); run(w, 0.35); cast(w, 'portal', 10, 0.4); for (let n = 0; n < 240 && !w.stats.ported; n++) tick(w); run(w, 0.1); return !!w.k.hired?.ids.includes(3); }; expect([go(['x.what']), go(['x.what', 'forget.new'])]).toEqual([false, true]);
  });
  it('Soapbox derby and No bottom: faster than either', () => { const go = (u: string[]) => { const w = tap(at(['box', 'chair'], u, 11, []), 'box'); run(w, 0.8, { mx: 1 }); return w.hero.vx; }, a = go(['box.run']), b = go(['x.derby']), c = go(['box.run', 'x.derby']); expect(c).toBeGreaterThan(Math.max(a, b) + 1); });
  it('Hand luggage with the flying ones: he\u2019s picked up, and his friend isn\u2019t', () => {
    for (const u of ['fly.swoop', 'fly.ram']) { const w = tap(at(['fly', 'lift'], ['x.hand', u], 13, [[3, 16.5], [4, 20.5]]), 'fly'); w.hero.hid = 9; for (let i = 0; i < 150 && w.hero.x < 22; i++) tick(w, { mx: 1, my: Math.max(-0.3, Math.min(0.3, F[2] - 0.45 - w.hero.y)) }); expect([u, w.hero.lug]).toEqual([u, 3]); if (u === 'fly.ram') expect(out(w, 4)).toBe(true); w.hero.fuel = 0; run(w, 0.2); expect([u, st(w) === 'held', out(w)]).toEqual([u, false, u === 'fly.swoop']); }
  });
  it('Hang time in smoke, and they come back to a magnet', () => {
    const go = (u: string[]) => { const w = tap(at(['blade', 'stop', 'smoke', 'magnet'], u, 13, [[3, 17, HOT]]), 'stop'); w.smoke = [{ x: 13, y: F[2] - 1, r: 2, t: 9 }] as World['smoke']; cast(w, 'blade', 4); for (let i = 0; i < 400 && w.hero.stop > 0; i++) tick(w); tick(w); return [out(w), w.x.blades.length]; }; expect(go(['x.hang'])).toEqual([false, 0]); expect(go(['x.hang', 'x.nowhere', 'x.return'])).toEqual([true, 1]);
  });
  it('Fastball: he bounces on to the second man, and ties up who he lands on', () => {
    const go = (u: string[]) => { const w = cast(at(['toss', 'side'], u, 14, [[3, 18, HOT], [4, 21, HOT]]), 'toss', 4); run(w, 0.6); return [out(w), out(w, 4), w.guards[3].tied]; }; expect(go(['x.fast'])).toEqual([true, false, false]); expect(go(['x.fast', 'toss.skip'])).toEqual([true, true, false]); expect(go(['x.fast', 'side.tidy'])).toEqual([true, false, true]);
  });
  it('Under the bed: the lights go there, too', () => { const w = at(['shadow', 'peek', 'volt'], ['x.bed', 'x.night'], 14, []); w.lights.fill(true); w.hero.hid = 1; tick(w); const i = w.lv.rooms.findIndex((r) => 17 > r.x0 && 17 < r.x1 && F[2] - 1 > r.y0 && F[2] - 1 < r.y1); w.lights[i] = false; cast(w, 'shadow', 3.2, 0); expect([w.hero.nook >= 0, w.blown[i] > 0]).toEqual([true, true]); });
  it('Interior design and lifting men: you get whichever you pointed at', () => {
    const go = (dx: number) => { const w = at(['tele', 'haunt'], ['x.moving', 'tele.lift'], 14.6, [[3, 21, { kind: 'thug' }]]), q = things(w.lv).find((o) => Math.abs(o.x - 17.2) < 0.5 && Math.abs(o.y1 - F[2]) < 0.2)!; cast(w, 'tele', dx || q.x - w.hero.x, 0.35); return [w.hero.grip, did(w).includes('x.moving')]; }; expect([go(0), go(6.4)]).toEqual([[-1, true], [3, false]]);
  });
  it('Goat launcher and Hold on tight: you ride it, and the goat still gets out', () => { const w = cast(at(['rocket', 'hook', 'herd'], ['x.ride', 'x.goat'], 12, [[4, 24]]), 'rocket', 8, -0.3); run(w, 0.35); expect(w.hero.tow).toBe(1); tick(w, { leap: [-2, -4] }); run(w, 1.5); expect([did(w).includes('boom'), w.goats.length]).toEqual([true, 1]); });
  it('Hold on tight and portals: in one, out of the other, both of you', () => { const w = at(['rocket', 'hook', 'portal'], ['x.ride'], 12, []); cast(w, 'portal', 4, 0.1); run(w, 0.4); cast(w, 'portal', 11, 0.1); run(w, 0.4); expect(w.k.gates.length).toBe(2); const g = w.k.gates; cast(w, 'rocket', 3, 0.1); let far = 0, n = 0; for (; n < 90 && w.hero.tow === 1; n++) { tick(w); far = Math.max(far, w.hero.x); } expect(g[1].x - g[0].x).toBeGreaterThan(5); expect([did(w).includes('warp'), n < 60, far > g[1].x]).toEqual([true, true, true]); });
});
