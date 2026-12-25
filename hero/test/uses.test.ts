import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { AMMO, POWERS, ALL_POWERS, type PowerId } from '../src/sim/powers';
import { carry, open, UPS } from '../src/sim/ups';
import { checkWin, newWorld, noise, quiet, step, type Cmd, type World } from '../src/sim/sim';
import { judge, nobody, shun, type Feat } from '../src/sim/titles';
import { MORE } from './more';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60; i++) step(w, { ...N, ...c }); return w; };
/** Alone on Mercer Street's lit gallery floor, but for the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: [number, number, Record<string, unknown>?][]) {
  const w = newWorld(LEVELS.mercer(), kit, ups), y = F[2]; w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 13.2, y0: y, y1: y + 0.3 }] }; w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, wait: 99, waitT: 99, kind: 'gun', look: 'gun', ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = 60; g.y = 0; } });
  Object.assign(w.hero, { x, y, px: x, py: y, peak: y, st: 'ground' }); step(w, N); return w;
}
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0) => { if (w.hero.tool !== k) tap(w, k); step(w, { ...N, cast: [dx, dy] }); return w; };

describe('limited uses', () => {
  it('nothing that beats a man for you comes back by waiting', () => { const free = ALL_POWERS.filter((k) => !AMMO[k] && POWERS[k].from !== 'skill'); expect(free.sort()).toEqual(['blink', 'claw', 'crawl', 'fly', 'force', 'glide', 'hook', 'recall', 'shadow', 'side', 'skin', 'tele', 'voice']); });
  it('the beam runs out, and says so', () => { const w = at(['laser'], [], 14, [[3, 24]]); for (let i = 0; i < 6; i++) { cast(w, 'laser', 0.1, -5); run(w, 1.2); } expect(w.stats.burnt).toBe(0); expect(w.hero.ammo.laser).toBe(0); expect(w.hero.tool).toBeNull(); run(w, 60); tap(w, 'laser'); expect(w.hero.tool).toBeNull(); expect(w.ev.some((e) => e.k === 'fx' && e.name === 'empty')).toBe(true); });
  it('speed runs out; tapping while it lasts costs nothing', () => { const w = at(['speed'], [], 14, []); tap(w, 'speed'); expect(w.hero.ammo.speed).toBe(1); tap(w, 'speed'); expect(w.hero.ammo.speed).toBe(1); run(w, 8); tap(w, 'speed'); expect(w.hero.haste).toBeGreaterThan(0); run(w, 30); tap(w, 'speed'); expect(w.hero.haste).toBeLessThanOrEqual(0); });
  it('a miss at nobody costs nothing', () => { const w = at(['mind'], [], 14, []); cast(w, 'mind', 5); expect(w.hero.ammo.mind).toBe(2); });
  it('growing back early is always allowed', () => { const w = at(['shrink'], [], 14, []); w.hero.ammo.shrink = 1; tap(w, 'shrink'); run(w, 0.5); expect(w.hero.tiny).toBeGreaterThan(1); tap(w, 'shrink'); run(w, 0.1); expect(w.hero.tiny).toBeLessThanOrEqual(0); });
  it('you can put a power away while it charges', () => { const w = at(['laser'], [], 14, [[3, 24]]); cast(w, 'laser', 0.1, -5); expect(w.hero.tool).toBe('laser'); expect(w.hero.wait.laser!).toBeGreaterThan(0.5); tap(w, 'laser'); expect(w.hero.tool).toBeNull(); });
  it('every upgrade that promises more uses gives them', () => { expect(MORE.length).toBeGreaterThan(25); for (const u of MORE) { const k = UPS[u].p!; expect(UPS[u].does).toBe(UPS[u].uses === 1 ? 'One more use.' : 'Two more uses.'); expect(newWorld(LEVELS.mercer(), [k], [u]).hero.ammo[k]).toBe(AMMO[k]! + UPS[u].uses!); } });
  it('p.belt, and who gets offered it', () => { expect(carry('smoke', ['p.belt'])).toBe(4); expect(carry('laser', ['p.belt'])).toBe(3); expect(open('p.belt', ['laser'], [])).toBe(false); expect(open('p.belt', ['smoke'], [])).toBe(true); expect(open('p.sun', ['fly'], [])).toBe(false); expect(open('p.sun', ['laser'], [])).toBe(true); });
  const beat = (kit: PowerId[], ups: string[], lit: boolean, how: 'choke' | 'fist') => { const w = at(kit, ups, 14, [[3, 14.9, {}]]); if (how === 'fist') { w.guards[3].st = 'pinned'; Object.assign(w.hero, { st: 'pin', g: 3, hits: 0, x: 14.6 }); } if (!lit) w.lights.fill(false); for (const k of kit) w.hero.ammo[k] = 0; if (how === 'choke') { step(w, { ...N, use: ['guard', 3] }); run(w, 3); } else for (let i = 0; i < 20 && w.guards[3].st === 'pinned'; i++) { step(w, { ...N, hit: true }); run(w, 0.2); } expect(['ko'], `${how} ${w.guards[3].st}`).toContain(w.guards[3].st); return kit.map((k) => w.hero.ammo[k]); };
  it('the occult feeds in the dark, and nothing else does', () => { expect(beat(['mind', 'laser'], [], false, 'choke')).toEqual([1, 0]); expect(beat(['mind'], [], true, 'choke')).toEqual([0]); });
  it('p.sun p.stalk', () => { expect(beat(['laser'], ['p.sun'], true, 'fist')).toEqual([1]); expect(beat(['laser'], ['p.sun'], false, 'fist')).toEqual([0]); expect(beat(['roar'], ['p.stalk'], true, 'choke')).toEqual([1]); expect(beat(['roar'], ['p.stalk'], true, 'fist')).toEqual([0]); });
  it('p.rage', () => { const go = (u: string[]) => { const w = at(['speed', 'blast'], u, 14, [[3, 18, { f: -1, st: 'fight', aware: 1, seen: true, lx: 14, ly: F[2] }]]); w.hero.ammo = { speed: 0, blast: 1 }; for (let i = 0; i < 400 && !w.hero.wounds; i++) step(w, N); expect(w.hero.wounds).toBe(1); return w.hero.ammo; }; expect(go(['p.rage'])).toEqual({ speed: 1, blast: 2 }); expect(go([])).toEqual({ speed: 0, blast: 1 }); });
});
describe('getting away', () => {
  it('nobody shoots you once you\u2019ve left', () => { const w = at([], [], 14, [[3, 18, { f: -1, st: 'fight', aware: 1, seen: true, lx: 14, ly: F[2] }]]); w.hero.wounds = 1; w.over = 2; run(w, 6); expect(w.over).toBe(2); expect(w.hero.st).not.toBe('dead'); });
  it('no getaway to make if it was quiet and nobody\u2019s coming; otherwise walk', () => {
    const go = (loud: boolean, here = false) => { const w = newWorld({ ...generate('bank-7k3f-1'), police: { x: -5, here } }); step(w, N); if (loud) noise(w, w.hero.x, w.hero.y, 60, 'shot'); w.guards.forEach((g) => { if (!g.cop) { g.st = 'ko'; g.found = true; } }); checkWin(w); step(w, N); expect(w.cleared).toBeGreaterThan(0); const q = quiet(w); step(w, { ...N, use: ['exit', -1] }); expect(w.over).toBe(q ? 2 : 0); return q; };
    expect([go(false), go(true), go(false, true)]).toEqual([true, false, false]);
  });
  it('a pipe on the wall you catch is the pipe you climb', () => { const lv = LEVELS.mercer(), p = lv.pipes[1]; for (const y of [-2.5, -4, -6]) { const w = newWorld(lv); w.guards.forEach((g) => (g.waitT = 999)); Object.assign(w.hero, { x: p.x - p.side * 2, px: p.x - p.side * 2, y, py: y, peak: y, st: 'air', leapt: true, vx: p.side * 9, vy: -3, h: 1.4 }); let n = 0; while (w.hero.st === 'air' && n++ < 60) step(w, N); expect(w.hero.st).toBe('climb'); const y0 = w.hero.y; run(w, 0.5, { my: -1 }); expect(w.hero.y).toBeLessThan(y0 - 0.5); } });
});
describe('Friend of the Force', () => {
  const f = (o: Partial<Feat> = {}): Feat => ({ men: 5, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [], cops: true, copDown: 0, copKill: 0, copLost: 0, ...o });
  it('is not for the feared', () => {
    expect(judge(judge(nobody(), f()), f()).won).toContain('badge'); expect(judge(judge(nobody(), f(), true), f(), true).won).not.toContain('badge'); expect(judge(judge(nobody(), f()), f(), true).won).not.toContain('badge');
    const has = { ...nobody(), worn: ['badge' as const] }; expect(judge(has, f()).worn).toEqual(['badge']); const l = judge(has, f({ cops: false }), true); expect(l.worn).toEqual([]); expect(l.news).toContainEqual(['badge', false]);
    expect(shun(has).worn).toEqual([]); expect(shun(has).news).toEqual([['badge', false]]); expect(shun(nobody()).news).toEqual([]);
  });
});
