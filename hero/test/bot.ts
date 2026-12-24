import { expect, it } from 'vitest';
import { mercer } from '../src/sim/level';
import { canLeap, down, forecast, leapVel, newWorld, step, targets, type Cmd } from '../src/sim/sim';
/** A blunt player: pounces whenever a pounce is on, otherwise wanders towards the nearest gunman. Shows the building can be beaten, and roughly how hard it is. */
function play(seed: number) {
  let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const w = newWorld(mercer()); let c: Cmd = { mx: 0, my: 0 }, hold = 0;
  for (let i = 0; i < 60 * 110 && !w.over; i++) {
    const h = w.hero; let e: Cmd = { ...c };
    if (h.st === 'pin') e = { mx: 0, my: 0, hit: w.guards[h.g].st === 'pinned' };
    if (canLeap(h) && i % 10 === 0 && (h.st !== 'pin' || down(w.guards[h.g]))) {
      const g = targets(w).find((t) => t.kind === 'guard'); if (g) e.use = ['guard', g.id];
      else { let hit: [number, number] | null = null; for (let a = 0; a < 18 && !hit; a++) { const q = -rnd() * Math.PI, v = leapVel(w, Math.cos(q), Math.sin(q), 0.35 + rnd() * 0.65), f = forecast(w, v); if (f.end === 'pin') hit = v; } if (hit) e.leap = hit; else if (rnd() < 0.05) e.leap = leapVel(w, rnd() * 2 - 1, -rnd(), rnd()); }
    }
    if (--hold < 0) { hold = 20 + rnd() * 60; const t = w.guards.filter((g) => !down(g)).sort((a, b) => Math.hypot(a.x - h.x, (a.y - h.y) * 2) - Math.hypot(b.x - h.x, (b.y - h.y) * 2))[0]; if (t) c = { mx: (rnd() < 0.8 ? Math.sign(t.x - h.x) : -Math.sign(t.x - h.x)) * 0.6, my: Math.abs(t.y - h.y) > 1 ? Math.sign(t.y - h.y) : 0 }; }
    step(w, e);
  }
  return w;
}
export function batch(from: number) {
  it(`can be beaten (runs ${from}-${from + 5})`, () => {
    const r = Array.from({ length: 6 }, (_, i) => play(from + i)), win = r.filter((w) => w.over === 2).length, dead = r.filter((w) => w.over === 1).length;
    console.log(`bot: ${win} wins, ${dead} deaths, ${6 - win - dead} out of time`); expect(win).toBeGreaterThan(0);
  }, 60000);
}
