import { describe, expect, it } from 'vitest';
import { generate, isCode } from '../src/sim/gen';
import { adapt, CALLS, scout, newRun, origins, rewards, slotsAt, take } from '../src/sim/run';
import { POWERS, slotted, type PowerId } from '../src/sim/powers';
import { UPS } from '../src/sim/ups';
import { LEVELS, regroup } from '../src/sim/level';
import { newWorld, spanOf, step } from '../src/sim/sim';
describe('a night', () => {
  it('always has three different rewards, never both roads, never too many powers', () => {
    const seen = new Set<string>(); let fused = 0;
    for (let n = 0; n < 3000; n++) {
      const r = newRun(), o = origins(Math.random); expect(new Set(o.map((k) => POWERS[k].family)).size).toBe(3); take(r, o[n % 3]);
      for (let i = 0; i < CALLS; i++) {
        const c = scout(r, Math.random); expect(new Set(c.map((q) => q.split('-')[0])).size).toBe(3); expect(c.every(isCode)).toBe(true); expect(scout(r, Math.random)).toBe(c); r.next = []; r.done.push({ id: c[n % 3], a: '', b: '', dead: 0, saved: 0, lost: 0, left: false }); if (i === CALLS - 1) break;
        const q = rewards(r, Math.random); expect(new Set(q).size).toBe(3); q.forEach((k) => seen.add(k)); if (i === 0) expect(q.filter((k) => UPS[k]?.p === r.kit[0]).length).toBeGreaterThanOrEqual(2); if (q.some((k) => UPS[k]?.and)) fused++;
        const pick = q[Math.floor(Math.random() * 3)]; expect(r.kit.includes(pick as PowerId) || r.ups.includes(pick)).toBe(false); take(r, pick); expect(slotted(r.kit).length).toBeLessThanOrEqual(slotsAt(r.done.length)); for (const u of r.ups) { if (UPS[u].not) expect(r.ups).not.toContain(UPS[u].not); if (UPS[u].needs) expect(r.ups).toContain(UPS[u].needs); }
      }
    }
    for (const u of Object.keys(UPS)) expect(seen, u).toContain(u); expect(fused).toBeGreaterThan(10);
  });
  it('the city answers what you do most, once each', () => { const r = newRun(); expect(adapt(r, { glass: 1, dark: 0, dead: 0, hard: 0 })).toBe(''); expect(adapt(r, { glass: 3, dark: 0, dead: 5, hard: 1 })).toBe('boards'); expect(adapt(r, { glass: 9, dark: 0, dead: 9, hard: 0 })).toBe(''); expect(adapt(r, { glass: 0, dark: 4, dead: 0, hard: 0 })).toBe('torch'); expect(adapt(r, { glass: 0, dark: 0, dead: 0, hard: 99 })).toBe('helmet'); expect(r.city).toEqual(['boards', 'torch', 'helmet']); });
  it('the loved get four rewards', () => { const r = newRun(); take(r, 'force'); r.done.length = 0; r.rep = 60; for (let i = 0; i < 200; i++) expect(new Set(rewards(r, Math.random)).size).toBe(4); });
  it('every road points both ways and every step has something under it', () => { for (const [k, u] of Object.entries(UPS)) { if (u.not) expect(UPS[u.not].not, k).toBe(k); if (u.needs) expect(UPS[u.needs], k).toBeTruthy(); if (u.p) expect(POWERS[u.p]).toBeTruthy(); } });
  it('a code always gives the same building', () => { const a = JSON.stringify(generate('tower-7k3f-3')); for (let i = 0; i < 45; i++) generate(`flats-${i}-1`); expect(JSON.stringify(generate('tower-7k3f-3'))).toBe(a); expect(isCode('tower-7k3f-9')).toBe(false); expect(isCode('bank-<b>-1')).toBe(false); });
  it('regrouping adds two men who stand on real floor and walk their beat', () => { for (const id of ['mercer', 'bank', 'flats']) { const a = LEVELS[id](), l = regroup(a), w = newWorld(l); expect(l.guards.length).toBe(a.guards.length + 2); w.hero.x = -300; for (let i = 0; i < 900; i++) step(w, { mx: 0, my: 0 }); w.guards.slice(-2).forEach((q, i) => { const d = l.guards[a.guards.length + i]; expect(q.y).toBeCloseTo(d.y, 1); expect(q.st).toBe('calm'); expect(Math.abs(l.spans[spanOf(w, d.x, d.y)].y - d.y)).toBeLessThan(0.1); }); } });
});
