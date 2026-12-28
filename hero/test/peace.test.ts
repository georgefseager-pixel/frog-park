import { describe, expect, it } from 'vitest';
import { tally } from '../src/headline';
import { ALL_FOES, FOES } from '../src/sim/foes';
import { flaws, isOutside } from '../src/sim/out';
import { generate, faults, newCode, plain } from '../src/sim/gen';
import { goalLine, twist } from '../src/sim/level';
import { gentle, newRun, scout } from '../src/sim/run';
import { caught, newWorld, quiet, step, targets, type Cmd, type World } from '../src/sim/sim';
import { judge, nobody } from '../src/sim/titles';
import { twists, unlock, fresh } from '../src/sim/week';
const N: Cmd = { mx: 0, my: 0 }; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
describe('Pacifist', () => {
  it('two calls in a row with nobody on the floor; one punch loses it', () => {
    const w = newWorld(plain('bank-7k3f-1')), t = tally(w, 0, 0, 0); expect(t.felled).toBe(0); const n = judge(judge(nobody(), t), t); expect(n.won).toContain('pacifist'); expect(judge(judge(nobody(), t), { ...t, felled: 1 }).won).not.toContain('pacifist'); expect(judge(judge(nobody(), t), { ...t, left: true }).won).not.toContain('pacifist');
    const v = newWorld(plain('bank-7k3f-1'), [], [], [], 0, ['pacifist']), g = v.guards[0]; Object.assign(v.hero, { x: g.x, px: g.x, y: g.y, py: g.y, st: 'pin', g: 0, hits: 0 }); g.st = 'pinned'; for (let i = 0; i < 30 && g.st === 'pinned'; i++) step(v, { ...N, hit: true }); expect(v.stats.felled).toBe(1); expect(v.titles).toEqual([]); expect(v.broke).toEqual(['pacifist']);
  });
  it('there is always a call that can be done that way, every day of the week, whatever else has gone wrong', () => {
    const seen: string[] = []; for (let n = 0; n < 150; n++) {
      const r = newRun(), quit = n % 3 === 0; r.done = Array.from({ length: n % 6 }, () => ({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false })); if (quit) r.names.bad = ['quitter']; if (n % 7 === 0) r.woes = ['monday'];
      const c = scout(r, rnd, seen), k = c.map((q) => generate(q).goal!.k); expect(k.some(gentle), k.join()).toBe(true); expect(k[0]).not.toBe(k[1]); if (quit) expect(gentle(k[0]), k.join()).toBe(true); expect(c[0].split('-')[0]).not.toBe(c[1].split('-')[0]); seen.push(...c.map((q) => generate(q).plan!)); }
  }, 120000);
  it('and neither looking after somebody nor chasing somebody counts', () => { expect(['keep', 'courier', 'clear', 'boss'].map(gentle)).toEqual([false, false, false, false]); });
  it('and a way to win on Saturday, in every lair', () => {
    for (const v of ALL_FOES) for (let n = 0; n < 6; n++) {
      const l = twist(generate(newCode(v, 5, rnd)), ['proof']), at = l.goal!.proof!, q = l.items!.slice(at); expect(q.length, l.id).toBe(3); expect((isOutside(FOES[v].home) ? flaws(l) : faults(l)).filter((f) => v !== 'lord' || f !== 'nothing to do'), l.id).toEqual([]); expect(goalLine(l)).toContain('evidence'); for (let i = 0; i < l.items!.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(l.items![i].x - l.items![j].x, l.items![i].y - l.items![j].y), l.id).toBeGreaterThan(1.3);
      const w: World = newWorld(l, [], [], [], 0, ['pacifist']); w.guards.forEach((g) => { if (!g.boss) { g.st = 'away'; g.y = 900; } else g.waitT = 999; });
      q.forEach((p, i) => { Object.assign(w.hero, { x: p.x, px: p.x, y: p.y, py: p.y, peak: p.y, st: 'ground', inv: 99, wounds: 0 }); expect(targets(w).find((o) => o.kind === 'item')?.label, l.id).toBe('Take it'); step(w, { ...N, use: ['item', at + i] }); for (let k = 0; k < 30; k++) { w.hero.inv = 99; step(w, N); } expect(w.items[at + i], l.id).toBe(true); });
      expect([caught(w), !!w.done, quiet(w)], l.id).toEqual([true, true, false]); expect(tally(w, 0, 0, 0)).toMatchObject({ boss: 'ko', felled: 0 });
    }
  }, 30000);
  it('the evidence is never anywhere you can\u2019t walk to', () => { for (const c of ['foreman-hwdk-5', 'foreman-5vvy-5']) expect(flaws(twist(generate(c), ['proof'])), c).toEqual([]); });
  it('only if you still are one by then', () => { const r = newRun(); r.done = Array.from({ length: 6 }, () => ({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false })); expect(twists(r)).not.toContain('proof'); r.names.worn = ['pacifist']; expect(twists(r)).toContain('proof'); r.done.push({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false, boss: 'ko' }); expect(unlock(fresh(), r, true)[1].miles).toContain('pacifist'); });
});
