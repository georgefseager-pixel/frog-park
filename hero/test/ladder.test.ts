import { describe, expect, it } from 'vitest';
import { along, H, lap, LEVELS, type Level } from '../src/sim/level';
import { loose, tracked } from '../src/sim/beasts';
import { canShoot, cloneWorld, down, forecast, knockOut, leapVel, newWorld, spanOf, step, stun, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c = N) => { for (let i = 0; i < Math.round(s * 60); i++) step(w, c); };
/** Mercer Street, with a ladder where the first stairs were. */
function rig(kit: Parameters<typeof newWorld>[1] = []) {
  const l = { ...LEVELS.mercer(), hostages: [{ x: 3, y: 0 }] }, s0 = l.stairs[0], lv: Level = { ...l, stairs: l.stairs.map((s, i) => (i ? s : { ...s, x1: s.x0 + 0.55, ladder: true })) }, w = newWorld(lv, kit), s = lv.stairs[0]; expect(s0.y0 - s0.y1).toBeCloseTo(H, 5);
  w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = 500; }); return { w, s };
}
const stand = (w: World, x: number, y: number) => Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground' });
const put = (w: World, i: number, o: object) => { const g = Object.assign(w.guards[i], { vy: 0, st: 'calm', found: false, helm: false, wary: 0, urge: 0, delay: 0 }, o); g.px = g.x; g.py = g.y; g.top = g.y; return g; };
describe('ladders', () => {
  it('goes straight up, and across at the top', () => { const { s } = rig(); for (const t of [0, 0.3, 0.8]) expect(along(s, t)[0]).toBe(s.x0); expect(along(s, 1)).toEqual([s.x1, s.y1]); });
  it('you climb up and back down', () => {
    const { w, s } = rig(); stand(w, s.x0 + 0.3, s.y0); for (let i = 0; i < 180 && w.hero.y > s.y1 + 0.01; i++) step(w, { mx: 0, my: -1 }); expect(w.hero.st).toBe('ground'); expect([w.hero.x, w.hero.y]).toEqual([s.x1, s.y1]);
    run(w, 0.2); for (let i = 0; i < 180 && w.hero.y < s.y0; i++) step(w, { mx: 0, my: 1 }); expect(w.hero.st).toBe('ground'); expect(w.hero.x).toBe(s.x0); });
  it('sliding down is a bit quicker than climbing up, for everybody', () => { const { s } = rig(); for (const base of [0.75, 0.95, 1.7]) { const r = lap(s, base, -1) / lap(s, base, 1); expect(r).toBeGreaterThan(0.5); expect(r).toBeLessThan(0.75); } });
  it('you can jump off it', () => { const { w, s } = rig(); stand(w, s.x0, s.y0); run(w, 0.5, { mx: 0, my: -1 }); expect(w.hero.st).toBe('stairs'); const v = leapVel(w, -1, -0.2, 0.6), f = forecast(w, v); expect(f.pts.length).toBeGreaterThan(3); step(w, { ...N, leap: v }); expect(w.hero.st).toBe('air'); expect(canShoot(w.hero)).toBe(w.hero.gun); });
  it('a gunman climbs it with both hands, and only shoots once he\u2019s off', () => {
    const { w, s } = rig(); stand(w, s.x1 + 4, s.y1); const g = put(w, 0, { kind: 'gun', st: 'fight', x: s.x0 - 1, y: s.y0, homeY: s.y0, lx: s.x1 + 4, ly: s.y1, tx: s.x1 + 4, ty: s.y1, aware: 1 }); let on = 0;
    for (let i = 0; i < 60 * 14 && !w.stats.shots; i++) { step(w, N); if (g.stair >= 0) { on++; expect(g.aimT).toBe(0); } } expect(on).toBeGreaterThan(40); expect(w.stats.shots).toBeGreaterThan(0); expect(g.stair).toBe(-1); expect(g.y).toBeCloseTo(s.y1, 1); });
  it('hit him on it and he falls off', () => { for (const how of ['stun', 'ko'] as const) { const { w, s } = rig(); stand(w, 400, 0); const g = put(w, 0, { stair: 0, sdir: 1, go: 0.78, x: s.x0, y: along(s, 0.78)[1] }); if (how === 'stun') stun(g, 2); else knockOut(w, g, true); run(w, 1.2); expect(g.stair).toBe(-1); expect(g.slip).toBe(-1); expect(g.y).toBeCloseTo(s.y0, 1); expect(down(g), how).toBe(true); expect(g.st).toBe('ko'); } });
  it('land on him on it and you both drop', () => { const { w, s } = rig(); put(w, 0, { stair: 0, sdir: 1, go: 0.4, x: s.x0, y: along(s, 0.4)[1] }); step(w, N); let v: [number, number] | null = null; for (const d of [-3, 3, -2, 2]) { if (v) break; stand(w, s.x0 + d, s.y0); for (let a = 0.1; a < 1.4 && !v; a += 0.1) for (const p of [0.4, 0.6, 0.8, 1]) { const u = leapVel(w, -Math.sign(d) * Math.cos(a), -Math.sin(a), p); if (forecast(w, u).end === 'pin') v = u; } } expect(v).not.toBeNull(); step(w, { ...N, leap: v! }); let pin = false; for (let i = 0; i < 90; i++) { step(w, N); pin ||= w.hero.st === 'pin'; } expect(pin).toBe(true); expect(w.hero.y).toBeCloseTo(s.y0, 1); });
  it('hostages can use it, and a wolf can\u2019t', () => {
    const { w, s } = rig(['wolf']), q = w.hostages[0]; Object.assign(q, { st: 'free', x: s.x1 + 0.6, y: s.y1, px: s.x1, py: s.y1 }); stand(w, 400, 0); const only = { ...w.lv, stairs: [s] }; w.lv = only; let on = 0; for (let i = 0; i < 60 * 6; i++) { step(w, N); if (q.stair === 0) on++; } expect(on).toBeGreaterThan(20); expect(q.y).toBeCloseTo(s.y0, 1);
    const g = put(w, 0, { x: s.x1 + 1, y: s.y1, homeY: s.y1, a: s.x1 + 0.8, b: s.x1 + 3 }); stand(w, s.x0, s.y0); expect(tracked(w, g)).toBe(false); w.hero.st = 'ground'; loose(w, g); run(w, 3); if (w.wolf) expect(w.wolf.y).toBeCloseTo(s.y0, 1); expect(spanOf(w, g.x, g.y)).not.toBe(spanOf(w, s.x0, s.y0)); });
  it('your sidekick comes up after you', () => { const { w, s } = rig(['side']); stand(w, s.x0 - 1, s.y0); Object.assign(w.pal!, { x: s.x0 - 2, y: s.y0, px: s.x0 - 2, py: s.y0, path: [] }); run(w, 0.3); for (let i = 0; i < 60 * 3; i++) step(w, w.hero.y > s.y1 + 0.01 ? (Math.abs(w.hero.x - s.x0) > 0.4 && w.hero.st === 'ground' ? { mx: 0.6, my: 0 } : { mx: 0, my: -1 }) : { mx: 0.8, my: 0 }); run(w, 2); expect(w.pal!.y).toBeCloseTo(s.y1, 1); });
  it('plays out the same twice', () => { const go = () => { const { w, s } = rig(); stand(w, s.x0, s.y0); run(w, 0.4, { mx: 0, my: -1 }); const c = cloneWorld(w); run(c, 0.5); run(w, 0.5); expect([c.hero.x, c.hero.y, c.hero.st]).toEqual([w.hero.x, w.hero.y, w.hero.st]); return w.hero.y; }; expect(go()).toBe(go()); });
});
