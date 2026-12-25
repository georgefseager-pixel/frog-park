import { expect, it } from 'vitest';
import { bag, Understudy, venue } from '../src/demo';
import { levelOf } from '../src/sim/gen';
import { down, newWorld, step } from '../src/sim/sim';
const SHOW = !!(globalThis as unknown as { process?: { env: Record<string, string> } }).process?.env.SHOW;
it('somebody else has a go: he uses what he has, puts men down, and as often as not it kills him', () => {
  let dead = 0, men = 0, used = 0, stuck = 0, secs = 0; const N = 40, log: string[] = [];
  for (let i = 0; i < N; i++) {
    const code = venue(), kit = bag(), w = newWorld(levelOf(code), kit, [], [], 0, [], 1), u = new Understudy(); let t = 0; while (!u.done && t++ < 9999) { step(w, u.think(w)); u.mind(w); if (w.ev.some((e) => e.k === 'fx' && (kit as string[]).includes(e.name))) used++; }
    const n = w.guards.filter(down).length; dead += +(w.over === 1); men += n; secs += t / 60; stuck += +(!w.over && !w.cleared && t < 3290); log.push(`${code} ${kit.join()} ${w.over === 1 ? 'dead' : w.over || w.cleared ? 'won' : 'cut'} ${(t / 60).toFixed(0)}s down${n} ${w.hero.st} ${w.hero.x.toFixed(1)},${w.hero.y.toFixed(1)}`);
  }
  if (SHOW) throw new Error(`dead ${dead} men ${(men / N).toFixed(1)} used ${(used / N).toFixed(1)} stuck ${stuck} avg ${(secs / N).toFixed(0)}s\n${log.join('\n')}`);
  expect(dead).toBeGreaterThan(N * 0.25); expect(men / N).toBeGreaterThan(1.5); expect(used).toBeGreaterThan(N);
}, 60000);
it('and he gets on with it: hardly any of it is spent going back and forth on the spot', () => {
  let all = 0, bad = 0; for (let i = 0; i < 40; i++) { const w = newWorld(levelOf(venue()), bag(), [], [], 0, [], 1), u = new Understudy(), l: [number, number, number, number][] = []; let t = 0, f = 0, n = 0;
    while (!u.done && t++ < 9999) { const c = u.think(w); step(w, c); u.mind(w); const d = Math.abs(w.hero.vx) > 1 ? Math.sign(w.hero.vx) : 0; if (d && d !== f) { f = d; n++; } if (c.leap) n++; l.push([w.hero.x, w.hero.y, n, w.guards.filter(down).length + w.hostages.filter((q) => q.st !== 'held').length]); }
    for (let k = 240; k < l.length; k += 30) { all++; const s = l.slice(k - 240, k), r = (j: number) => Math.max(...s.map((q) => q[j])) - Math.min(...s.map((q) => q[j])); if (r(0) < 7 && r(1) < 4 && r(2) > 2 && !r(3)) bad++; } }
  expect(bad / all).toBeLessThan(0.08);
}, 60000);
