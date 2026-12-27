import { describe, expect, it } from 'vitest';
import { at, BAT, cast, HOT, N, names, run, st, tap, till, Y } from './ground';
import { SPOILS, MORE } from './more';
import { FOES } from '../src/sim/foes';
import { giggly, shuntView, spearAt, spearView } from '../src/sim/spoils';
import { UPS } from '../src/sim/ups';
import { cloneWorld, step, works, type Cmd, type World } from '../src/sim/sim';
const seen = new Set<string>(), up = (n: string, f: () => void) => { n.split(' ').forEach((k) => seen.add(k)); it(n, f); }, turn = (w: World, f: number) => { w.hero.f = f; step(w, N); return names(w); }, wall = (w: World, x: number) => { w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: x, x1: x + 0.3, y0: Y - 3.1, y1: Y }] }; return w; };

it('each villain leaves you the thing he was using', () => expect([FOES.whaler.power, FOES.clown.power, FOES.inspector.power, FOES.foreman.power]).toEqual(SPOILS));

describe('the harpoon', () => {
  const first = (u: string[] = [], men: Parameters<typeof at>[3] = [[3, 15], [4, 22]]) => { const w = at(['spear'], u, 18, men); cast(w, 'spear', -5, 0.2); run(w, 0.4); return w; };
  it('one end in him and the other in him, and they meet in the middle', () => {
    const w = first(); expect([st(w), w.hero.ammo.spear, w.hero.tool, w.k.rope!.ends.length]).toEqual(['stun', 1, 'spear', 1]); expect(cast(w, 'spear', 5, 0.2)).toContain('winding'); run(w, 1.4); expect([st(w), st(w, 4), w.hero.ammo.spear, w.k.rope, w.hero.tool]).toEqual(['ko', 'ko', 1, null, null]); expect(Math.abs(w.guards[3].x - w.guards[4].x)).toBeLessThan(1.4);
  });
  it('or into the scenery, and he goes to that', () => {
    const w = first([], [[3, 15]]); cast(w, 'spear', -1.5, -5); let top = 0; till(w, 1.4, () => { top = Math.min(top, w.guards[3].y); return false; }); expect(top).toBeLessThan(Y - 1.5); expect([st(w), w.guards[3].hung]).toEqual(['ko', '']);
    const o = at(['spear'], [], 18, [[4, 22]]); cast(o, 'spear', -5, -1); run(o, 0.4); expect(o.k.rope!.ends[0].g).toBe(-1); cast(o, 'spear', 5, 0.2); run(o, 1.4); expect(st(o, 4)).toBe('ko'); expect(o.guards[4].x).toBeLessThan(15);
  });
  it('two walls won\u2019t come any closer together', () => { const w = at(['spear'], [], 18); cast(w, 'spear', -5, -1); run(w, 0.4); expect(spearAt(w, 5, -1).ok).toBe(false); expect(cast(w, 'spear', 5, -1)).toContain('empty'); expect(w.k.rope!.ends.length).toBe(1); });
  it('leave it too long and it goes slack, and he\u2019s cross', () => { const w = first([], [[3, 15]]); w.hero.inv = 99; expect(run(w, 6)).toContain('slack'); expect([w.k.rope, w.hero.tool, w.hero.ammo.spear]).toEqual([null, null, 1]); expect(st(w)).not.toBe('ko'); });
  up('spear.hang', () => { const go = (u: string[]) => { const w = first(u, [[3, 15]]); cast(w, 'spear', -1.5, -5); run(w, 3); return w.guards[3]; }; expect(go([]).hung).toBe(''); const g = go(['spear.hang']); expect([g.hung, g.st]).toEqual(['rope', 'ko']); expect(g.y).toBeLessThan(Y - 0.4); });
  up('spear.three', () => {
    const w = at(['spear'], ['spear.three'], 18, [[3, 15], [4, 22], [5, 24]]); expect(w.hero.ammo.spear).toBe(1); cast(w, 'spear', -5, 0.2); run(w, 0.4); expect(cast(w, 'spear', 5, 0.2)).not.toContain('winding'); run(w, 0.4); w.guards[4].x += 20; const x = w.guards[4].x; w.guards[4].x = 500; cast(w, 'spear', 5, 0.2); w.guards[4].x = x - 20; expect(w.k.rope!.pull).toBeGreaterThan(0); run(w, 1.5); expect([st(w), st(w, 4), st(w, 5)]).toEqual(['ko', 'ko', 'ko']);
    const o = at(['spear'], ['spear.three'], 18, [[3, 15], [4, 22]]); cast(o, 'spear', -5, 0.2); run(o, 0.4); cast(o, 'spear', 5, 0.2); expect(run(o, 5)).toContain('winding'); expect([st(o), st(o, 4)]).toEqual(['ko', 'ko']); // two will do
  });
  it('shows you what you\u2019d get', () => { const w = first(), v = spearView(w, 5, 0.2)!; expect([v.out, v.dead]).toEqual([[3, 4], []]); expect(v.pts.length).toBeGreaterThan(5); cast(w, 'spear', 5, 0.2); run(w, 1.5); expect([st(w), st(w, 4)]).toEqual(['ko', 'ko']); });
});

describe('laughing gas', () => {
  const go = (u: string[] = [], men: Parameters<typeof at>[3] = [[3, 21, { f: -1 }]]) => { const w = at(['laugh'], u, 12, men); w.hero.hid = 99; w.hero.inv = 99; cast(w, 'laugh', 6, -1); return w; };
  it('somebody always comes and pokes it', () => { const w = go(); expect([w.hero.ammo.laugh, !!w.k.balloon]).toEqual([0, true]); const l = run(w, 4); expect(l).toContain('poked'); expect(l).toContain('pop'); expect([st(w), w.k.balloon]).toEqual(['stun', null]); expect(w.k.giddy.map((q) => q.id)).toEqual([3]); });
  it('not if he\u2019s got his back to it, or he\u2019s fighting you', () => { const w = go([], [[3, 21, { f: 1 }]]); run(w, 4); expect([!!w.k.balloon, st(w)]).toEqual([true, 'calm']); });
  it('tap it and it pops, once it\u2019s out', () => { const w = go([], [[3, 18]]); run(w, 0.6); expect(works(w, 'laugh')).toBe(true); expect(tap(w, 'laugh')).toContain('pop'); run(w, 0.1); expect([st(w), w.hero.ammo.laugh, w.hero.tool]).toEqual(['stun', 0, null]); });
  it('they stop when it\u2019s cleared, and he hasn\u2019t been hurt', () => { const w = go([], [[3, 18]]); run(w, 0.6); tap(w, 'laugh'); const t = till(w, 12, () => st(w) !== 'stun' && w.k.fumes.length === 0); expect(t).toBeGreaterThan(6); expect(t).toBeLessThan(10); expect([w.k.giddy.length, w.k.fumes.length]).toEqual([0, 0]); });
  it('you can hear yourself, if you\u2019re in it', () => { const w = go([], []); run(w, 0.6); tap(w, 'laugh'); w.hero.x = w.hero.px = 18; expect(run(w, 1)).toContain('giggle'); });
  it('doesn\u2019t go through a wall', () => { const w = wall(at(['laugh'], [], 12, [[3, 19.6]]), 18.6); cast(w, 'laugh', 5, -1); run(w, 0.6); tap(w, 'laugh'); run(w, 1); expect(st(w)).not.toBe('stun'); });
  up('laugh.catch', () => { const f = (u: string[]) => { const w = go(u, [[3, 18], [4, 23, { f: -1, st: 'curious' }]]); run(w, 0.6); tap(w, 'laugh'); return run(w, 3); }; expect(f([])).not.toContain('caughtit'); expect(f(['laugh.catch'])).toContain('caughtit'); });
  up('laugh.long', () => { const f = (u: string[]) => { const w = go(u, [[3, 18]]); run(w, 0.6); tap(w, 'laugh'); run(w, 0.2); w.k.fumes = []; return till(w, 12, () => st(w) !== 'stun'); }; expect(f(['laugh.long'])).toBeGreaterThan(f([]) * 1.8); expect(giggly(go(['laugh.long']))).toBeCloseTo(giggly(go()) * 2); });
});

describe('shoving the building', () => {
  it('everyone goes over, and slides', () => { const w = at(['shunt'], [], 12, [[3, 15, HOT], [4, 18]]); expect(cast(w, 'shunt', 3)).toContain('shunt'); run(w, 0.5); expect([st(w), st(w, 4), w.hero.ammo.shunt, w.hero.st]).toEqual(['stun', 'stun', 0, 'ground']); run(w, 1); expect(w.guards[3].x).toBeGreaterThan(17.5); expect(w.hero.x).toBeCloseTo(12, 0); expect(w.k.shove).toBeNull(); });
  it('upstairs as well', () => { const w = at(['shunt'], [], 12, [[3, 15, { y: -3.4, py: -3.4, top: -3.4, homeY: -3.4 }]]); cast(w, 'shunt', 3); expect(st(w)).toBe('stun'); });
  it('a wall keeps him down for longer', () => { const go = (b: boolean) => { const w = at(['shunt'], [], 12, [[3, 15]]); w.hero.hid = 99; if (b) wall(w, 16.4); cast(w, 'shunt', 3); return till(w, 9, () => st(w) !== 'stun'); }; expect(go(true)).toBeGreaterThan(go(false) + 1.5); });
  it('and there\u2019s no wall there', () => { const w = at(['shunt'], [], 12, [[3, 24]]), v = shuntView(w, 1); expect(v.dead).toEqual([3]); cast(w, 'shunt', 3); run(w, 3); expect(st(w)).toBe('dead'); });
  it('not in mid-air: you\u2019ve nothing to shove with', () => { const w = at(['shunt'], [], 12, [[3, 15]]); Object.assign(w.hero, { st: 'air', y: Y - 1, vy: 0 }); cast(w, 'shunt', 3); expect([w.hero.ammo.shunt, st(w)]).toEqual([1, 'calm']); });
  up('shunt.hard', () => { const go = (u: string[]) => { const w = at(['shunt'], u, 12, [[3, 15]]); cast(w, 'shunt', 3); run(w, 1.8); return w.guards[3].x; }; expect(go(['shunt.hard'])).toBeGreaterThan(go([]) + 3); });
  up('shunt.back', () => { const go = (u: string[]) => { const w = at(['shunt'], u, 12, [[3, 15]]); w.hero.hid = 99; cast(w, 'shunt', 3); run(w, 2.4); return w; }; expect(go([]).guards[3].x).toBeGreaterThan(18); const w = go(['shunt.back']); expect([Math.abs(w.guards[3].x - 15) < 1, st(w)]).toEqual([true, 'stun']); });
});

describe('the plank', () => {
  const go = (u: string[] = [], men: Parameters<typeof at>[3] = [[3, 16.8], [4, 19.2]]) => { const w = at(['plank'], u, 18, men); w.hero.inv = 99; tap(w, 'plank'); run(w, 0.4); return w; };
  it('turn round, and it goes with you', () => { const w = go(); expect([w.hero.ammo.plank, w.k.plank!.held]).toEqual([0, true]); expect([st(w), st(w, 4)]).not.toContain('ko'); expect(turn(w, -1)).toContain('planked'); expect([st(w), st(w, 4), w.k.plank!.left]).toEqual(['ko', 'ko', 1]); });
  it('it breaks on the third of them', () => { const w = go([], [[3, 16.8], [4, 19.2], [5, 19.6], [2, 16.4]]); const l = turn(w, -1); expect(l).toContain('planksnap'); expect([2, 3, 4, 5].filter((i) => st(w, i) === 'ko').length).toBe(3); expect([w.k.plank, works(w, 'plank')]).toEqual([null, false]); });
  it('put it down and pick it up again for nothing', () => { const w = go(); tap(w, 'plank'); expect(w.k.plank!.held).toBe(false); expect(works(w, 'plank')).toBe(true); tap(w, 'plank'); expect(w.k.plank!.held).toBe(true); tap(w, 'plank'); w.hero.x = w.hero.px = 23; step(w, N); expect(works(w, 'plank')).toBe(false); tap(w, 'plank'); expect(w.k.plank!.held).toBe(false); });
  it('get hit and you drop it', () => { const w = go(); w.hero.wounds++; step(w, N); expect(w.k.plank!.held).toBe(false); });
  it('running past somebody with it does nothing', () => { const w = go([], [[3, 21, BAT]]); w.hero.f = 1; run(w, 0.8, { mx: 1 }); expect(st(w)).not.toBe('ko'); });
  up('plank.long', () => { const f = (u: string[]) => { const w = go(u, [[3, 20.6]]); turn(w, -1); return st(w); }; expect(f([])).not.toBe('ko'); expect(f(['plank.long'])).toBe('ko'); });
  up('plank.thick', () => { expect([go().k.plank!.left, go(['plank.thick']).k.plank!.left]).toEqual([3, 5]); });
});

it('none left out', () => expect([...seen].sort()).toEqual(Object.keys(UPS).filter((u) => SPOILS.includes(UPS[u].p!) && !UPS[u].and && !MORE.includes(u)).sort()));
it('looking ahead touches nothing, and the same thing happens twice', () => {
  const S = (w: World) => JSON.stringify(w, (k, v: unknown) => (k === 'past' || k === 'ev' || k === 'lv' ? undefined : v)); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, UP = ['spear.three', 'laugh.catch', 'shunt.back', 'plank.long', 'x.earth'], KIT = ['spear', 'laugh', 'shunt', 'plank', 'volt'] as const;
  for (let n = 0; n < 8; n++) {
    const make = () => { const w = at([...KIT], UP, 16, [[3, 19], [4, 22, HOT], [2, 13.5]]); Object.assign(w.hero.ammo, { spear: 3, laugh: 3, shunt: 3, plank: 2 }); return w; }, go = (w: World, m: Cmd) => { w.hero.wounds = 0; step(w, m); }, w = make(), log: Cmd[] = [];
    for (let i = 0; i < 700; i++) {
      const m: Cmd = { mx: Math.sin(i / 25 + n), my: 0, ...(rnd() < 0.05 ? { pick: KIT[Math.floor(rnd() * 5)] } : {}), ...(rnd() < 0.08 ? { cast: [rnd() * 10 - 5, rnd() * 3 - 1.5] as [number, number] } : {}), ...(rnd() < 0.02 ? { leap: [rnd() * 14 - 7, -5] as [number, number] } : {}) };
      if (i % 60 === 30) { const a = S(w); spearView(w, 5, 0); shuntView(w, 1); const c = cloneWorld(w); for (let k = 0; k < 60; k++) step(c, { mx: 1, my: 0, ...(k === 5 ? { cast: [4, 0] } : {}) }); expect([n, i, S(w) === a]).toEqual([n, i, true]); }
      log.push(m); go(w, m); for (const b of [w.hero, ...w.guards]) if (!Number.isFinite(b.x + b.y + b.vx + b.vy)) throw new Error('lost somebody');
    }
    const v = make(); log.forEach((m) => go(v, m)); expect([n, S(v) === S(w)]).toEqual([n, true]);
  }
});
