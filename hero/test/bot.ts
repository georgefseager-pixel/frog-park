import { expect, it } from 'vitest';
import { LEVELS, regroup } from '../src/sim/level';
import { canLeap, down, forecast, leapVel, newWorld, route, spanOf, step, targets, type Cmd } from '../src/sim/sim';
/** A blunt player: pounces whenever a pounce is on, otherwise wanders towards the nearest gunman. Shows the building can be beaten, and roughly how hard it is. */
function play(id: string, seed: number, late = false) {
  let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const w = late ? newWorld(regroup(LEVELS[id]()), [], [], ['boards', 'torch', 'helmet', 'grim']) : newWorld(LEVELS[id]()); let c: Cmd = { mx: 0, my: 0 }, hold = 0;
  for (let i = 0; i < 60 * 110 && !w.over; i++) {
    const h = w.hero; let e: Cmd = { ...c };
    if (h.st === 'pin') e = { mx: 0, my: 0, hit: w.guards[h.g].st === 'pinned' };
    if (canLeap(h) && i % 10 === 0 && (h.st !== 'pin' || down(w.guards[h.g]))) {
      const g = targets(w).find((t) => t.kind === 'guard' || t.kind === 'hostage'); if (g) e.use = [g.kind, g.id];
      else { let hit: [number, number] | null = null; for (let a = 0; a < 18 && !hit; a++) { const q = -rnd() * Math.PI, v = leapVel(w, Math.cos(q), Math.sin(q), 0.35 + rnd() * 0.65), f = forecast(w, v); if (f.end === 'pin') hit = v; } if (hit) e.leap = hit; else if (rnd() < 0.05) e.leap = leapVel(w, rnd() * 2 - 1, -rnd(), rnd()); }
    }
    if (--hold < 0) { hold = 20 + rnd() * 60; const t = [...w.guards.filter((g) => !down(g)), ...w.hostages.filter((q) => q.st === 'held')].sort((a, b) => Math.hypot(a.x - h.x, (a.y - h.y) * 2) - Math.hypot(b.x - h.x, (b.y - h.y) * 2))[0]; if (t) {
      const r = route(w, spanOf(w, h.x, h.y), spanOf(w, t.x, t.y)); let x = t.x, my = 0; if (r) { const s = w.lv.stairs[r.stair]; x = r.dir > 0 ? s.x0 : s.x1; my = r.dir > 0 ? -1 : 1; if (Math.abs(x - h.x) < 0.8) { c = { mx: 0, my }; hold = 50; } }
      if (!r || Math.abs(x - h.x) >= 0.8) { hold = Math.min(hold, Math.max(4, Math.abs(x - h.x) / 3 * 60)); c = { mx: (rnd() < 0.9 ? Math.sign(x - h.x) : -Math.sign(x - h.x)) * 0.6, my: 0 }; }
    } }
    if (h.st === 'untie') e = { mx: 0, my: 0 };
    if (w.cleared) e.use = ['exit', -1];
    step(w, e);
  }
  return w;
}
export function batch(id: string, from: number, runs = 5, late = false) {
  it(`${id}${late ? ' late in the night' : ''} can be beaten (runs from ${from})`, () => {
    const r = Array.from({ length: runs }, (_, i) => play(id, from + i, late)), win = r.filter((w) => w.over === 2).length, dead = r.filter((w) => w.over === 1).length, n = r.reduce((a, w) => a + w.guards.filter(down).length, 0) / runs;
    console.log(`bot ${id}${late ? ' late' : ''}: ${win} wins, ${dead} deaths, ${runs - win - dead} out of time; ${n.toFixed(1)} of ${r[0].guards.length} down; hostages ${r.reduce((a, w) => a + w.hostages.filter((q) => q.st === 'dead').length, 0)} dead ${r.reduce((a, w) => a + w.hostages.filter((q) => q.st === 'safe' || q.st === 'free').length, 0)} freed`); const q = r.find((w) => !w.over); if (q) console.log(id, 'stuck', q.hero.st, q.hero.x.toFixed(1), q.hero.y.toFixed(1), q.guards.filter((g) => !down(g)).map((g) => `${g.kind}@${g.x.toFixed(1)},${g.y.toFixed(1)}:${g.st}`).join(' '), q.hostages.map((o) => o.st).join()); expect(n).toBeGreaterThan(1.5);
  }, 60000);
}
