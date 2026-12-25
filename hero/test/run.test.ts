import { describe, expect, it } from 'vitest';
import { generate, isCode } from '../src/sim/gen';
import { adapt, CALLS, scout, newRun, firsts, rewards, secret, slotsAt, take } from '../src/sim/run';
import { ALL_ORIGINS, ALL_POWERS, POWERS, slotted, type PowerId } from '../src/sim/powers';
import { fromOf, UPS } from '../src/sim/ups';
import { LEVELS, regroup } from '../src/sim/level';
import { newWorld, spanOf, step } from '../src/sim/sim';
describe('a week', () => {
  it('always has three different rewards, never both roads, never too many powers', () => {
    const seen = new Set<string>(); let fused = 0;
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let n = 0; n < 6000; n++) {
      const r = newRun(); r.origin = ALL_ORIGINS[n % 6]; r.knows = n % 2 ? ALL_POWERS.filter(secret) : []; r.foe = 'lord'; const o = firsts(r.origin, rnd, r.knows); expect(new Set(o).size).toBe(3); expect(o.every((k) => POWERS[k].from === r.origin)).toBe(true); take(r, o[Math.floor(n / 6) % 3]);
      for (let i = 0; i < CALLS; i++) {
r.done.push({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false }); if (i === CALLS - 1) break;
        const q = rewards(r, rnd); expect(new Set(q).size).toBe(3); expect(q.filter((k) => { const f = fromOf(k); return f && f !== r.origin && !r.kit.includes(UPS[k]?.p as PowerId); }).length).toBeLessThanOrEqual(2); q.forEach((k) => seen.add(k)); if (i === 0) expect(q.filter((k) => UPS[k]?.p === r.kit[0]).length).toBeGreaterThanOrEqual(2); if (q.some((k) => UPS[k]?.and)) fused++;
        const pick = q[Math.floor(rnd() * 3)]; expect(r.kit.includes(pick as PowerId) || r.ups.includes(pick)).toBe(false); take(r, pick); expect(slotted(r.kit).length).toBeLessThanOrEqual(slotsAt(r.done.length)); for (const u of r.ups) { if (UPS[u].not) expect(r.ups).not.toContain(UPS[u].not); if (UPS[u].needs) expect(r.ups).toContain(UPS[u].needs); }
      }
    }
    for (const u of Object.keys(UPS).filter((k) => !seen.has(k) && UPS[k].and)) for (let i = 0; i < 400 && !seen.has(u); i++) { const r = newRun(); r.origin = 'any'; r.kit = [UPS[u].p!, UPS[u].and!]; r.ups = r.kit.map((k) => Object.keys(UPS).find((q) => UPS[q].p === k && !UPS[q].and)!); r.done.length = 3; rewards(r, rnd).forEach((k) => seen.add(k)); } // the rarest pairs, looked for on purpose
    for (const u of Object.keys(UPS)) expect(seen, u).toContain(u); expect(fused).toBeGreaterThan(10);
  }, 30000);
  it('always offers two different jobs in two different sorts of place, and on Saturday only the Landlord', () => {
    for (let n = 0; n < 30; n++) { const r = newRun(); r.done.length = n % 6; const c = scout(r, Math.random); expect(c.every(isCode)).toBe(true); expect(scout(r, Math.random)).toBe(c); expect(r.asks.length).toBe(c.length); if (n % 6 === 5) { expect(c.length).toBe(1); expect(c[0]).toMatch(/^lord/); continue; } expect(new Set(c.map((q) => q.split('-')[0])).size).toBe(2); expect(new Set(c.map((q) => generate(q).goal!.k)).size).toBe(2); expect(r.asks.filter(Boolean).length).toBeLessThan(2); }
  }, 20000);
  it('the city answers what you do most, once each', () => { const r = newRun(); expect(adapt(r, { glass: 1, dark: 0, dead: 0, hard: 0 })).toBe(''); expect(adapt(r, { glass: 3, dark: 0, dead: 5, hard: 1 })).toBe('boards'); expect(adapt(r, { glass: 9, dark: 0, dead: 9, hard: 0 })).toBe(''); expect(adapt(r, { glass: 0, dark: 4, dead: 0, hard: 0 })).toBe('torch'); expect(adapt(r, { glass: 0, dark: 0, dead: 0, hard: 99 })).toBe('helmet'); expect(r.city).toEqual(['boards', 'torch', 'helmet']); });
  it('the loved get four rewards', () => { const r = newRun(); take(r, 'force'); r.done.length = 0; r.rep = 60; for (let i = 0; i < 200; i++) expect(new Set(rewards(r, Math.random)).size).toBe(4); });
  it('every road points both ways and every step has something under it', () => { for (const [k, u] of Object.entries(UPS)) { if (u.not) expect(UPS[u.not].not, k).toBe(k); if (u.needs) expect(UPS[u.needs], k).toBeTruthy(); if (u.p) expect(POWERS[u.p]).toBeTruthy(); } });
  it('a code always gives the same building', () => { const a = JSON.stringify(generate('tower-7k3f-3')); for (let i = 0; i < 45; i++) generate(`flats-${i}-1`); expect(JSON.stringify(generate('tower-7k3f-3'))).toBe(a); expect(isCode('tower-7k3f-9')).toBe(false); expect(isCode('bank-<b>-1')).toBe(false); });
  it('regrouping adds two men who stand on real floor and walk their beat', () => { for (const id of ['mercer', 'bank', 'flats']) { const a = LEVELS[id](), l = regroup(a), w = newWorld(l); expect(l.guards.length).toBe(a.guards.length + 2); w.hero.x = w.lv.bounds.x0 + 0.7; for (let i = 0; i < 900; i++) step(w, { mx: 0, my: 0 }); w.guards.slice(-2).forEach((q, i) => { const d = l.guards[a.guards.length + i]; expect(q.y).toBeCloseTo(d.y, 1); expect(q.st).toBe('calm'); expect(Math.abs(l.spans[spanOf(w, d.x, d.y)].y - d.y)).toBeLessThan(0.1); }); } });
});
import { standing } from '../src/sim/rep';
it('the middle is Unknown until the city has had an opinion of you', () => { expect([standing(0, false).name, standing(0, true).name, standing(60, true).name, standing(-60, true).name]).toEqual(['Unknown', 'Divisive', 'Loved', 'Feared']); expect(newRun().seen).toBe(false); });
