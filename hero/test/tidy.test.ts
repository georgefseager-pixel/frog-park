import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { LAMPS, SHUTS } from '../src/sim/tidy';
import { cloneWorld, lightsOut, newWorld, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, L = LEVELS.mercer(), y = F[2];
/** One man in a quiet building, and you out of it. */
const alone = (x: number, f: number, Y = y, at: Record<string, unknown> = {}) => {
  const w = newWorld(L); w.shift = []; w.meets = []; w.guards.forEach((g, i) => { if (i) Object.assign(g, { st: 'ko', found: true, tallied: true, x: 500, px: 500 }); }); Object.assign(w.guards[0], { x, px: x, y: Y, py: Y, top: Y, homeY: Y, a: x, b: x, f, waitT: 99, wait: 99, kind: 'gun', helm: false, st: 'calm', ...at }); Object.assign(w.hero, { x: -60, px: -60, hid: 1e9 }); return w;
};
const run = (w: World, s: number, each?: () => boolean | void) => { const l: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, N); for (const e of w.ev) if (e.k === 'say') l.push(e.text); if (each?.()) break; } return l; };
/** A window at the end of a run of floor, and a room with the lights on and a bit of width. */
const W = L.panes.findIndex((q) => !q.flat && L.spans.some((s) => Math.abs(s.y - q.y1 - 0.3) < 0.1 && s.x0 < q.x0 - 4 && s.x1 > q.x0 - 0.5)), P = L.panes[W], R = L.rooms.findIndex((r) => r.on && r.x1 - r.x0 > 6), K = L.rooms[R];

describe('a window that was shut', () => {
  const go = (tick: number, st: 1 | 2 = 1) => { const w = alone(P.x0 - 3.5, 1, P.y1 + 0.3); w.tick = tick; w.panes[W].st = st; return w; };
  it('gets shut again more often than not, by a man who walks over to it', () => {
    let shut = 0; const n = 60; for (let i = 0; i < n; i++) { const w = go(100 + i * 37), l = run(w, 9, () => w.panes[W].st === 0); expect(l[0]).toBe('That was shut.'); if (w.panes[W].st === 0) { shut++; expect(Math.abs(w.guards[0].x - P.x0)).toBeLessThan(1); expect(w.panes[W].noted).toBe(false); } else expect(w.guards[0].st).toBe('calm'); }
    expect(shut / n).toBeGreaterThan(SHUTS - 0.17); expect(shut / n).toBeLessThan(SHUTS + 0.17);
  });
  it('stays open if you’re in it, and there’s nothing he can do about a broken one', () => {
    const w = go(100); while (w.guards[0].job !== 'window') { w.panes[W].noted = false; w.guards[0].st = 'calm'; step(w, N); } run(w, 1.4); Object.assign(w.hero, { x: P.x0, px: P.x0, y: P.y1, py: P.y1, vx: 0, vy: 0 }); run(w, 6, () => { Object.assign(w.hero, { x: P.x0, y: P.y1, vx: 0, vy: 0, hid: 1e9 }); }); expect(w.panes[W].st).toBe(1); expect(['calm', 'curious']).toContain(w.guards[0].st);
    const b = go(100, 2); expect(run(b, 9)[0]).toBe('Who broke that?'); expect(b.panes[W].st).toBe(2);
  });
  it('comes out the same twice', () => { for (let i = 0; i < 6; i++) { const w = go(50 + i * 91), v = cloneWorld(w); run(w, 8); run(v, 8); expect([v.panes[W].st, v.guards[0].x, v.seed]).toEqual([w.panes[W].st, w.guards[0].x, w.seed]); } });
});
describe('the lights', () => {
  const into = (tick: number) => { const w = alone(K.x0 + 1.5, 1, K.y1); w.tick = tick; w.lights[R] = false; return w; };
  it('are seen to by some of the men who walk in on them, and the rest leave it to somebody else', () => {
    let on = 0; const n = 80; for (let i = 0; i < n; i++) { const w = into(100 + i * 41); run(w, 12, () => w.lights[R]); if (w.lights[R]) { on++; run(w, 1); expect(w.shrug).toHaveLength(0); } else { expect(w.guards[0].st).toBe('calm'); expect(w.shrug).toEqual([R * 1000]); run(w, 10); expect(w.lights[R]).toBe(false); } }
    expect(on / n).toBeGreaterThan(LAMPS - 0.17); expect(on / n).toBeLessThan(LAMPS + 0.17);
  });
  it('are left alone if they were never on, or if there’s no power', () => {
    for (let i = 0; i < 12; i++) { const w = into(100 + i * 41); w.lv = { ...w.lv, rooms: w.lv.rooms.map((r, k) => (k === R ? { ...r, on: false } : r)) }; run(w, 5); expect(w.lights[R]).toBe(false); expect(w.guards[0].st).toBe('calm'); const v = into(100 + i * 41); v.blown[R] = 99; run(v, 5); expect(v.guards[0].st).toBe('calm'); }
  });
  it('are always seen to by whoever was in there when they went, as before', () => { for (let i = 0; i < 8; i++) { const w = into(100 + i * 41); w.lights[R] = true; step(w, N); w.lights[R] = false; lightsOut(w, R); run(w, 14, () => w.lights[R]); expect(w.lights[R]).toBe(true); } });
});
