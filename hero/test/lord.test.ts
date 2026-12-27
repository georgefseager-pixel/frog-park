import { describe, expect, it } from 'vitest';
import { check } from './gen';
import { faults, generate, plain } from '../src/sim/gen';
import { twist, type Twist } from '../src/sim/level';
import { newWorld, step } from '../src/sim/sim';
describe('the Landlord\u2019s building', () => {
  it('stands up, thirty times over', () => { const bad: Record<string, string[]> = {}; for (let i = 0; i < 30; i++) { const c = `lord-${(i * 7919 + 13).toString(36)}-5`; for (const q of new Set(check(c))) (bad[q] ??= []).push(c); } expect(bad).toEqual({}); }, 90000);
  it('takes whatever the week has done to it', () => {
    for (const sort of ['lord', 'bank', 'house', 'flats', 'club']) for (let i = 0; i < 8; i++) for (const t of [['man', 'gun'], ['bait', 'bait'], ['hunt', 'hunt', 'man']] as Twist[][]) {
      const a = plain(`${sort}-tw${i}-4`), l = twist(a, t), w = newWorld(l); expect(l.guards.length).toBeGreaterThan(a.guards.length); expect(a.guards.length).toBe(plain(a.id).guards.length);
      expect(faults({ ...l, danger: undefined })).toEqual([]); if (t[0] === 'bait') expect(l.hostages.length).toBe(a.hostages.length + 2);
      for (let k = 0; k < 600; k++) step(w, { mx: 0, my: 0 }); expect(w.stats.spotted, l.id).toBe(0); w.guards.filter((q) => !q.cop).forEach((q, k) => expect(q.y).toBeCloseTo(l.guards[k].y, 0));
    }
  }, 60000);
});
import { roomAt, targets, type Cmd, type World } from '../src/sim/sim';
import { shielded, watched } from '../src/sim/lord';
const N: Cmd = { mx: 0, my: 0 }, go = (w: World, s: number, each?: () => void) => { for (let i = 0; i < s * 60; i++) { step(w, N); each?.(); } };
const quietly = (w: World, keep = -1) => w.guards.forEach((g) => { if (g.id !== keep && !g.cop) { g.st = 'ko'; g.found = true; g.y = g.py = 0; g.x = g.px = -300 - g.id; } });
const put = (w: World, x: number, y: number) => Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', h: 1.7, peak: y });
const cutAll = (w: World) => w.lv.items!.forEach((q, i) => { put(w, q.x, q.y); w.hero.inv = 99; const t = targets(w).find((o) => o.kind === 'item'); expect(t?.label).toBe('Cut it'); step(w, { ...N, use: ['item', i] }); go(w, 1.2); expect(w.items[i]).toBe(true); });
describe('beating him', () => {
  const lv = generate('lord-7k3f-5');
  it('he can\u2019t be touched until all three boxes are cut, then one good leap does it', () => {
    const w = newWorld(lv), L = w.guards.find((g) => g.boss)!; quietly(w, L.id); const leap = () => { L.st = 'calm'; L.x = L.px = (L.a + L.b) / 2; L.wait = 1e9; L.waitT = 1e9; put(w, L.x - 0.9, L.y); Object.assign(w.hero, { st: 'air', leapt: true, vx: 9, vy: -1, y: L.y - 0.3, h: 1.1 }); w.hero.inv = 99; let hit = false; for (let i = 0; i < 12; i++) { step(w, N); hit ||= w.ev.some((e) => e.k === 'fx' && e.name === 'shielded'); } return hit; };
    expect(leap()).toBe(true); expect(L.st).toBe('fight'); expect(w.hero.st).not.toBe('pin'); expect(w.over).toBe(0); expect(w.stats.spotted).toBe(1);
    cutAll(w); expect(shielded(w, L)).toBe(false); expect(w.lights.some(Boolean)).toBe(false); expect(leap()).toBe(false); expect(w.hero.st).toBe('pin'); step(w, { ...N, hit: true }); go(w, 0.5); expect(L.st).toBe('ko'); expect(w.done || w.cleared).toBeTruthy();
  });
  it('a long fall with the power on doesn\u2019t finish him, or spam', () => { const w = newWorld(lv), L = w.guards.find((g) => g.boss)!; quietly(w, L.id); w.hero.x = -300; L.x = L.px = lv.building.x1 + 1.2; L.y = L.py = -10; L.top = -10; let n = 0; go(w, 4, () => { n += w.ev.filter((e) => e.k === 'fx' && e.name === 'shielded').length; }); expect(L.st).not.toBe('dead'); expect(n).toBeLessThan(4); });
  it('cameras find you if you stop, twice as slowly in the dark, and never on a floor with no power', () => {
    const at = (on: boolean) => { const w = newWorld(lv), q = lv.items![1]; quietly(w, w.guards.find((g) => g.boss)!.id); put(w, q.x, q.y); w.lights[roomAt(lv, q.x, q.y - 1)] = on; let t = 0; while (!w.called && t++ < 1200) step(w, N); return t / 60; };
    expect(at(true)).toBeCloseTo(5, 0); expect(at(false)).toBeCloseTo(10, 0);
    const w = newWorld(lv); quietly(w); w.guards.forEach((g) => { if (g.boss) g.st = 'calm'; }); const q = lv.items![0]; put(w, q.x, q.y); w.items[0] = true; expect(watched(w, roomAt(lv, q.x, q.y - 1))).toBe(false); go(w, 12); expect(w.called).toBe(0);
  });
  it('being found brings men, not police', () => { const w = newWorld(lv), q = lv.items![1]; w.guards.forEach((g) => { if (Math.abs(g.y - q.y) < 1) { g.st = 'ko'; g.found = true; } }); put(w, q.x, q.y); w.lights[roomAt(lv, q.x, q.y - 1)] = true; w.hero.inv = 1e9; go(w, 7); expect(w.called).toBeGreaterThan(0); expect(w.guards.some((g) => g.st === 'search' || g.st === 'fight')).toBe(true); });
  it('a wound from yesterday counts, but isn\u2019t today\u2019s', () => { const w = newWorld(lv, [], [], [], 0, [], 1); expect(w.hero.wounds).toBe(1); expect(tally(w, 0, 0, 0).wounded).toBe(false); });
});
import { tally } from '../src/headline';
