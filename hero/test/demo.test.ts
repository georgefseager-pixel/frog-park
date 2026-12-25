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
