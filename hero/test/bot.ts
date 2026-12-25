import { check } from './gen';
import { onward } from '../src/demo';
import { crooks } from '../src/sim/police';
import { expect, it } from 'vitest';
import { levelOf, type Sort } from '../src/sim/gen';
import type { Outside } from '../src/sim/out';
import { quantise } from '../src/sim/replay';
import { regroup } from '../src/sim/level';
import { canLeap, down, forecast, leapVel, newWorld, route, quiet, spanOf, step, targets, type Cmd, type World } from '../src/sim/sim';
/** A blunt player: pounces whenever a pounce is on, otherwise wanders towards the nearest gunman. Shows the building can be beaten, and roughly how hard it is. */
export function play(id: string, seed: number, late = false, tough = false, seen?: (w: World, c: Cmd) => void) {
  let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const w = late ? newWorld(regroup(levelOf(id)), [], [], ['boards', 'torch', 'helmet', 'grim']) : newWorld(levelOf(id)); let c: Cmd = { mx: 0, my: 0 }, hold = 0;
  for (let i = 0; i < 60 * (tough ? 200 : 110) && !w.over; i++) {
    const h = w.hero; if (tough) h.inv = 9; let e: Cmd = { ...c };
    if (h.st === 'pin') e = { mx: 0, my: 0, hit: w.guards[h.g].st === 'pinned' };
    if (canLeap(h) && i % 10 === 0 && (h.st !== 'pin' || down(w.guards[h.g]))) {
      const g = targets(w).find((t) => t.kind === 'guard' || t.kind === 'hostage'); if (g) e.use = [g.kind, g.id];
      else { let hit: [number, number] | null = null; for (let a = 0; a < 18 && !hit; a++) { const q = -rnd() * Math.PI, v = leapVel(w, Math.cos(q), Math.sin(q), 0.35 + rnd() * 0.65), f = forecast(w, v); if (f.end === 'pin') hit = v; } if (hit) e.leap = hit; else if (rnd() < 0.05) e.leap = leapVel(w, rnd() * 2 - 1, -rnd(), rnd()); }
    }
    if (--hold < 0) { hold = 20 + rnd() * 60; const t = [...w.guards.filter((g) => !g.cop && !down(g) && g.st !== 'away'), ...w.hostages.filter((q) => q.st === 'held')].sort((a, b) => Math.hypot(a.x - h.x, (a.y - h.y) * 2) - Math.hypot(b.x - h.x, (b.y - h.y) * 2))[0]; if (t) {
      const r = route(w, spanOf(w, h.x, h.y), spanOf(w, t.x, t.y)); let x = t.x, my = 0; if (r) { const s = w.lv.stairs[r.stair]; x = r.dir > 0 ? s.x0 : s.x1; my = r.dir > 0 ? -1 : 1; if (Math.abs(x - h.x) < 0.8) { c = { mx: 0, my }; hold = 50; } }
      if (!r || Math.abs(x - h.x) >= 0.8) { hold = Math.min(hold, Math.max(4, Math.abs(x - h.x) / 3 * 60)); c = { mx: (rnd() < 0.9 ? Math.sign(x - h.x) : -Math.sign(x - h.x)) * 0.6, my: 0 }; }
    } }
    if (w.lv.out?.road && i % 6 === 0 && !e.use && !e.leap) { const t = [...w.guards.filter((g) => !g.cop && !down(g) && g.st !== 'away'), ...w.hostages.filter((q) => q.st === 'held')].sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], q = t && onward(w, t, rnd); if (q) { e = q; c = q.leap ? { mx: 0, my: 0 } : q; hold = 8; } }
    if (h.st === 'untie') e = { mx: 0, my: 0 };
    if (quiet(w)) e.use = ['exit', -1]; else if (w.cleared) { w.over = 2; break; } // it can't find its own way out
    if (seen) e = quantise(e); step(w, e); seen?.(w, e);
  }
  return w;
}
/** Turn it loose on buildings nobody has seen, with no powers. It should get somewhere in every one, and it shouldn't be a walkover. */
export function roam(sort: Sort | Outside, n: number) {
  it(`${n} new buildings, ${sort}`, () => {
    const l = Array.from({ length: n }, (_, i) => { const c = `${sort}-${(i * 7919 + 101).toString(36)}-${i % 6}`, w = play(c, i + 1); return { c, w, got: crooks(w).filter(down).length / crooks(w).length }; });
    console.log(`new ${sort}: ${l.filter((q) => q.w.over === 2).length} wins, ${l.filter((q) => q.w.over === 1).length} deaths of ${n}; ${l.map((q) => `${q.c}${q.w.over === 2 ? ' won ' + Math.round(q.w.cleared / 60) + 's' : q.w.over === 1 ? ' died' : ' ran out'} ${Math.round(q.got * 100)}%`).join(', ')}`);
    expect(l.reduce((a, q) => a + q.got, 0) / n).toBeGreaterThan(0.35); expect(l.some((q) => q.w.over !== 2 || q.w.cleared > 60 * 20)).toBe(true);
  }, 100000);
}
export function batch(id: string, from: number, runs = 5, late = false) {
  it(`${id}${late ? ' late in the night' : ''} can be beaten (runs from ${from})`, () => {
    const r = Array.from({ length: runs }, (_, i) => play(id, from + i, late)), win = r.filter((w) => w.over === 2).length, dead = r.filter((w) => w.over === 1).length, n = r.reduce((a, w) => a + crooks(w).filter(down).length, 0) / runs;
    console.log(`bot ${id}${late ? ' late' : ''}: ${win} wins, ${dead} deaths, ${runs - win - dead} out of time; ${n.toFixed(1)} of ${crooks(r[0]).length} down; hostages ${r.reduce((a, w) => a + w.hostages.filter((q) => q.st === 'dead').length, 0)} dead ${r.reduce((a, w) => a + w.hostages.filter((q) => q.st === 'safe' || q.st === 'free').length, 0)} freed`); const q = r.find((w) => !w.over); if (q) console.log(id, 'stuck', q.hero.st, q.hero.x.toFixed(1), q.hero.y.toFixed(1), q.guards.filter((g) => !down(g)).map((g) => `${g.kind}@${g.x.toFixed(1)},${g.y.toFixed(1)}:${g.st}`).join(' '), q.hostages.map((o) => o.st).join()); expect(n).toBeGreaterThan(1.5);
  }, 60000);
}
/** Each villain with the clumsiest player there is, and nothing that can stop them: they have to be beatable without a single power. */
export function lairs(foes: string[]) { for (const v of foes) it(`${v} can be beaten`, () => { const l = [1, 2, 3].map((i) => { const c = `${v}-7k${i}f-5`; return { c, bad: check(c), w: play(c, i, false, true), real: play(c, i + 9) }; }); console.log(`${v}: ${l.map((q) => `${q.w.over === 2 ? 'won ' + Math.round(q.w.cleared / 60) + 's' : q.w.done ? 'boss down' : 'no'} (mortal: ${q.real.over === 2 ? 'won' : q.real.over === 1 ? 'died' : 'ran out'})`).join(', ')}`); expect(l.flatMap((q) => q.bad)).toEqual([]); expect(l.filter((q) => q.w.done || q.w.cleared).length).toBeGreaterThan(1); }, 100000); }
