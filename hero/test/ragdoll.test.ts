import { describe, expect, it } from 'vitest';
import { pose } from '../src/view/figure';
import { walkPose } from '../src/view/motion';
import { HEAD, HIP, joints, KNEE_L, NECK, Rag, type Around, type Box, type Lead } from '../src/view/ragdoll';
const FLOOR: Box = { x0: -50, y0: 0, x1: 50, y1: 1 }, WALL: Box = { x0: 6, y0: -4, x1: 6.3, y1: 0 }, room: Around = { boxes: [FLOOR] };
/** Which way up his front is: 1 on his back, -1 on his face. */
const front = (p: ReturnType<typeof pose>) => Math.sign(p.hip[0] - p.neck[0]) * +(Math.abs(p.hip[1] - p.neck[1]) < 0.2);
const man = (f = 1, p = pose()) => { const j = joints(p, 0, 0, f); return new Rag(j, j, f, 0, 0); };
/** The game's idea of him: a low box that flies, lands and slides. */
const sim = (vx: number, vy: number, wall = Infinity) => { const l: Lead = { x: 0, y: -0.05, vx, vy, down: false }; return { l, go: (dt: number) => { l.vy += 22 * dt; l.vx -= Math.sign(l.vx) * Math.min(Math.abs(l.vx), 9 * dt); l.x += l.vx * dt; if (l.x > wall - 0.3) { l.x = wall - 0.3; l.vx = 0; } l.y += l.vy * dt; l.down = l.y >= 0; if (l.down) { l.y = 0; l.vy = 0; } l.land = l.down ? 0 : (-l.vy + Math.sqrt(l.vy * l.vy - 44 * l.y)) / 22; } }; };
const span = (r: Rag, a: number, b: number) => Math.hypot(r.x[a] - r.x[b], r.y[a] - r.y[b]);
describe('a body with nobody in it', () => {
  it('falls over, stays in one piece, stays above the floor and lies still', () => {
    for (const f of [1, -1]) for (const [vx, vy] of [[0, 0], [3, 0], [-3, 0], [15, -4], [-15, -4], [8, 1]]) {
      const r = man(f), s = sim(vx, vy), tag = `${f} ${vx} ${vy}`; r.keep(1, 0.12); r.launch(vx, vy, -Math.sign(vx) * 0.1, -1.4); let worst = 0, deep = 0;
      for (let i = 0; i < 300; i++) { s.go(1 / 60); r.go(1 / 60, s.l, room); worst = Math.max(worst, Math.abs(span(r, HIP, NECK) - 0.53), Math.abs(span(r, HIP, KNEE_L) - 0.44)); for (let k = 0; k < 11; k++) { deep = Math.max(deep, r.y[k]); expect(Number.isFinite(r.x[k] + r.y[k]), tag).toBe(true); } }
      expect(worst, tag).toBeLessThan(0.09); expect(deep, tag).toBeLessThan(0.02); expect(r.asleep, tag).toBe(true); expect(-r.y[HIP], tag).toBeLessThan(0.3); expect(-r.y[HEAD], tag).toBeLessThan(0.45); expect(Math.abs(r.centre()[0] - s.l.x), tag).toBeLessThan(0.6);
    }
  });
  it('goes where he was knocked: hit in the face he ends up on his back', () => {
    for (const f of [1, -1]) { const r = man(f), s = sim(-3 * f, 0), p = pose(); r.launch(-3 * f, -1.5, 0.1 * f, -1.6, 0.45); r.land(-f, 0.4, 0); for (let i = 0; i < 200; i++) { s.go(1 / 60); r.go(1 / 60, s.l, room); } r.pose(p, s.l.x, 0); expect(front(p), String(f)).toBe(1); }
    for (const f of [1, -1]) { const r = man(f), s = sim(3 * f, 0), p = pose(); r.launch(3 * f, -1.5, -0.1 * f, -1.6, 0.45); r.land(f, 0.4, 0); for (let i = 0; i < 200; i++) { s.go(1 / 60); r.go(1 / 60, s.l, room); } r.pose(p, s.l.x, 0); expect(front(p), String(f)).toBe(-1); }
  });
  it('hits a wall, says so, and does not go through it', () => {
    const r = man(1), s = sim(15, -4, 6); r.launch(15, -4, -0.1, -1.3); let wall = 0, floor = 0, far = 0; for (let i = 0; i < 240; i++) { s.go(1 / 60); r.go(1 / 60, s.l, { boxes: [FLOOR, WALL] }); if (r.thud) { if (r.thud.wall) wall = Math.max(wall, r.thud.v); else floor = Math.max(floor, r.thud.v); r.thud = null; } for (let k = 0; k < 11; k++) far = Math.max(far, r.x[k]); }
    expect(wall).toBeGreaterThan(5); expect(far).toBeLessThan(6.01); expect(r.asleep).toBe(true);
  });
  it('is drawn exactly where it is', () => {
    const r = man(-1, walkPose(1, 1)), s = sim(9, -3), p = pose(); r.launch(9, -3, 0, -1.4); for (let i = 0; i < 25; i++) { s.go(1 / 60); r.go(1 / 60, s.l, room); } r.pose(p, s.l.x, s.l.y); const j = joints(p, s.l.x, s.l.y, -1);
    for (let k = 0; k < 11; k++) { const q = r.at(k); expect(Math.hypot(j[k * 2] - q[0], j[k * 2 + 1] - q[1]), String(k)).toBeLessThan(0.002); } expect(span(r, NECK, HEAD)).toBeLessThan(0.25);
  });
  it('never stays propped up on his knees, and never creeps along the floor', () => {
    let up = 0; for (let n = 0; n < 240; n++) {
      const R = (k: number) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, f = R(1) < 0.5 ? -1 : 1, vx = (R(6) - 0.5) * 16, vy = -R(7) * 6, r = man(f, pose({ rot: (R(2) - 0.5) * 2.4, fl: [-0.18 + R(3) * 0.2, R(4) * 0.2], fr: [0.16, R(5) * 0.3] })), s = sim(vx, vy); let at = 0;
      r.keep(R(8), 0.05 + R(9) * 0.3); r.launch(vx, vy, 0, -R(10) * 1.7, 0.6); if (n % 2) r.land(Math.sign(vx) || 1, Math.max(0.24, -vy / 11), 5); for (let i = 0; i < 420; i++) { s.go(1 / 60); r.go(1 / 60, s.l, room); if (i === 240) at = r.x[HIP]; } expect(Math.abs(r.x[HIP] - at), String(n)).toBeLessThan(0.3); expect(r.asleep, String(n)).toBe(true); up += +(-r.y[HIP] > 0.25);
    } expect(up).toBeLessThan(3);
  });
  it('is the same body at any frame rate, and does not mind slow motion', () => {
    const run = (dt: number) => { const r = man(1), s = sim(7, -4), end = 3; r.launch(7, -4, 0, -1.4); for (let t = 0; t < end; t += dt) { s.go(dt); r.go(dt, s.l, room); } return r.centre()[0]; };
    const a = run(1 / 60), b = run(1 / 120), c = run(1 / 900); expect(Math.abs(a - b)).toBeLessThan(0.35); expect(Math.abs(a - c)).toBeLessThan(0.4);
  });
});
