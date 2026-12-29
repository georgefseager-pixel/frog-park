import { describe, expect, it } from 'vitest';
import { mercer, F } from '../src/sim/level';
import { canLeap, cloneWorld, down, forecast, leapVel, letGo, newWorld, sees, step, targets, type Cmd, type World } from '../src/sim/sim';
import { load, quantise, Recorder } from '../src/sim/replay';

const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Cmd = N) => { const seen: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); for (const e of w.ev) seen.push(e.k === 'fx' ? e.name : e.k); } return seen; };
const fresh = () => newWorld(mercer());
const solo = (...keep: number[]) => { const w = fresh(); w.guards.forEach((g) => { if (!keep.includes(g.id)) { g.st = 'ko'; g.found = true; } }); return w; };
const put = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', peak: y }); return w; };

describe('moving', () => {
  it('stands still at the start and nobody can see you', () => { const w = fresh(); run(w, 20); expect(w.hero.st).toBe('ground'); expect(w.stats.spotted).toBe(0); expect(w.hero.x).toBeCloseTo(-10); });
  it('reaches full speed in under 0.1 s', () => { const w = fresh(); run(w, 0.1, { mx: 1, my: 0 }); expect(w.hero.vx).toBeCloseTo(6); });
  it('the arc shown is exactly the leap you get', () => {
    let n = 0;
    for (const at of [[-7, F[0] - 8.3], [-3, 0], [4, F[1]], [15, F[4]], [27, F[2]], [20, F[3]]]) for (let a = -170; a <= -10; a += 16) for (const p of [0.3, 0.7, 1]) {
      const w = put(fresh(), at[0], at[1]); run(w, 0.3); if (!canLeap(w.hero)) continue;
      const v = leapVel(w, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), p), f = forecast(w, v);
      step(w, { ...N, leap: v }); for (let i = 0; i < 150 && (w.hero.st === 'air' || (w.hero.st === 'ground' && w.hero.leapt && Math.abs(w.hero.vx) > 0.5)); i++) step(w, N);
      expect(w.hero.st === 'mantle' ? w.hero.mx1 : w.hero.x).toBe(f.x); n++;
    }
    expect(n).toBeGreaterThan(150);
  });
  it('never ends up inside a wall, whatever you do', () => {
    let s = 5; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let k = 0; k < 12; k++) {
      const w = fresh(); let c: Cmd = N;
      for (let i = 0; i < 3600; i++) {
        if (i % 17 === 0) c = { mx: rnd() * 2 - 1, my: rnd() * 2 - 1 };
        const e: Cmd = { ...c }; if (rnd() < 0.03 && canLeap(w.hero)) e.leap = leapVel(w, rnd() * 2 - 1, -rnd(), rnd()); if (rnd() < 0.05) { const t = targets(w)[0]; if (t) e.use = [t.kind, t.id]; e.hit = true; }
        w.hero.wounds = 0; w.over = 0; w.gone = 0; step(w, e);
        const h = w.hero; if (!Number.isFinite(h.x + h.y) || h.y > 0.2) throw new Error(`lost: ${h.st} ${h.x},${h.y}`);
        if (h.st === 'ground' || h.st === 'air') for (const b of w.lv.solids) { const m = 0.06; if (h.x + 0.29 - m > b.x0 && h.x - 0.29 + m < b.x1 && h.y - m > b.y0 && h.y - h.h + m < b.y1) throw new Error(`${h.st} in wall at ${h.x},${h.y}`); }
      }
    }
  });
  it('falling never wounds you, but a big drop is loud', () => { const w = put(solo(), -7, -8.3); const s = run(w, 3, { mx: 0.5, my: 0 }); expect(s).toContain('land'); expect(w.hero.wounds).toBe(0); expect(w.stats.noise).toBeGreaterThanOrEqual(5); });
  it('holds a wall until you choose to slide, and never climbs it', () => {
    const w = put(solo(), -0.31, -5); Object.assign(w.hero, { st: 'cling', side: 1, f: 1, h: 1.4 }); w.lv.panes.forEach((_, i) => (w.panes[i].st = 0));
    run(w, 10); expect(w.hero.st).toBe('cling'); expect(w.hero.y).toBe(-5); run(w, 1, { mx: 0, my: -1 }); expect(w.hero.y).toBe(-5);
    run(w, 0.4, { mx: 0, my: 1 }); expect(w.hero.y).toBeGreaterThan(-4); run(w, 2, { mx: 0, my: 1 }); expect(w.hero.st).toBe('ground'); expect(w.hero.wounds).toBe(0);
  });
  it('slides from brick over glass and past the sill to the street', () => {
    const w = put(solo(), -0.19, -5); Object.assign(w.hero, { st: 'cling', side: 1, f: 1, h: 1.4 }); run(w, 3, { mx: 0, my: 1 }); expect(w.hero.st).toBe('ground'); expect(w.hero.y).toBeCloseTo(0);
    const r = put(solo(), -0.29, F[3] - 0.2); Object.assign(r.hero, { st: 'cling', side: 1, f: 1, h: 1.4 }); for (let i = 0; i < 60; i++) { step(r, { mx: 0, my: 1 }); expect(r.hero.st).toBe('cling'); }
  });
  it('stairs, the drainpipe and windows all lead somewhere', () => {
    let w = put(solo(), 4.4, 0); run(w, 1, { mx: 0, my: -1 }); expect(w.hero.y).toBeCloseTo(F[1]);
    w = put(solo(), 29.2, 0); run(w, 5, { mx: 0, my: -1 }); expect(w.hero.y).toBeCloseTo(F[3], 1);
    w = put(solo(), -0.5, 0); expect(targets(w).some((t) => t.kind === 'door')).toBe(true); run(w, 1, { mx: 0.6, my: 0 }); expect(w.hero.x).toBeGreaterThan(0.5);
  });
});

describe('the pounce', () => {
  const dive = () => {
    const w = put(solo(3), -6.6, -8.3); let best: [number, number] | null = null;
    for (let t = 0; t < 900 && !best; t++) { for (let a = -60; a <= 0 && !best; a += 4) { const v = leapVel(w, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), 1), f = forecast(w, v); if (f.end === 'pin') best = v; } if (!best) step(w, N); }
    return { w, best };
  };
  it('works through a window from the rooftop opposite', () => {
    const { w, best } = dive(); expect(best).not.toBeNull(); step(w, { ...N, leap: best! }); const s = run(w, 1.2);
    expect(s).toContain('glass'); expect(s).toContain('pounce'); expect(w.hero.st).toBe('pin');
    step(w, { ...N, hit: true }); expect(w.guards[3].st).toBe('ko');
    for (let i = 0; i < 3; i++) { run(w, 0.3); step(w, { ...N, hit: true }); } expect(w.guards[3].st).toBe('dead');
  });
});

describe('gunmen', () => {
  it('spot you in the light, warn you, then wound, then kill', () => {
    const w = put(solo(2), 3, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, waitT: 50 }); let first = 0;
    for (let i = 0; i < 600 && !w.over; i++) { step(w, N); if (w.hero.wounds && !first) first = i / 60; }
    expect(first).toBeGreaterThan(1); expect(first).toBeLessThan(2.2); expect(w.over).toBe(1);
  });
  it('do not see you in the dark', () => { const w = put(solo(2), 3, F[1]); w.lights[3] = false; Object.assign(w.guards[2], { x: 9, f: -1, waitT: 50 }); run(w, 5); expect(w.stats.spotted).toBe(0); });
  it('go and turn the lights back on', () => { const w = put(solo(5), 3.8, F[3]); put(w, 9.4, F[3]); w.guards[5].f = 1; step(w, { ...N, use: ['switch', 8] }); expect(w.lights[8]).toBe(false); put(w, 18, F[4]); run(w, 12); expect(w.lights[8]).toBe(true); });
  it('can be taken down silently from behind', () => { const w = put(solo(2), 8, F[1]); Object.assign(w.guards[2], { x: 9, f: 1, waitT: 9 }); const t = targets(w)[0]; expect(t.label).toBe('Take down'); step(w, { ...N, use: ['guard', 2] }); run(w, 1); expect(w.guards[2].st).toBe('ko'); expect(w.stats.noise).toBeLessThanOrEqual(1); expect(w.cleared).toBeGreaterThan(0); });
  it('shoot each other if you duck out of the way', () => {
    const w = put(solo(2, 3), 4, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, st: 'fight', aware: 1, aimT: 0.65, adx: -1, ady: 0 }); Object.assign(w.guards[3], { x: 2, y: F[1], py: F[1], f: 1, waitT: 9 }); put(w, 14, F[1]); step(w, N); run(w, 0.3); expect(down(w.guards[3])).toBe(true);
  });
  it('hold their fire while a friend is in the way', () => {
    const w = put(solo(2, 3), 2, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, st: 'fight', aware: 1 }); Object.assign(w.guards[3], { x: 6, y: F[1], py: F[1], top: F[1], homeY: F[1], a: 6, b: 6, f: 1, waitT: 99 }); for (let i = 0; i < 90; i++) { w.hero.inv = 1; step(w, N); } expect(down(w.guards[3])).toBe(false); expect(w.stats.shots).toBe(0);
  });
  it('come upstairs to a gunshot', () => { const w = put(solo(0), 20, F[4]); const g = w.guards[0]; Object.assign(g, { st: 'search', urge: 1, tx: 12, ty: F[3], t: 0, delay: 0 }); let top = 0; for (let i = 0; i < 60 * 25; i++) { step(w, N); top = Math.min(top, g.y); } expect(top).toBeCloseTo(F[3], 1); });
});

it('replays play back identically', () => {
  let s = 9; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; const w = fresh(), r = new Recorder(); let m = 0;
  for (let i = 0; i < 2400; i++) { if (i % 23 === 0) m = rnd() * 2 - 1; const c = quantise({ mx: m, my: 0 }); if (rnd() < 0.02 && canLeap(w.hero)) c.leap = leapVel(w, rnd() * 2 - 1, -rnd(), rnd()); if (rnd() < 0.05) { const t = targets(w)[0]; if (t) c.use = [t.kind, t.id]; } r.push(c); step(w, c); }
  const w2 = fresh(); for (const c of load(r.save()).cmds) step(w2, c); expect(w2.hero).toEqual(w.hero); expect(w2.guards).toEqual(w.guards); expect(r.save().length).toBeLessThan(12000);
});
it('copying the world leaves the original alone', () => { const w = fresh(), c = cloneWorld(w); run(c, 3, { mx: 1, my: 0 }); expect(w.tick).toBe(0); expect(w.hero.x).toBe(-10); expect(sees(w, w.guards[0])).toBe(0); });
it.each(['strike', 'tie', 'untie', 'work', 'pin', 'choke'] as const)('knocked off your feet in the middle of %s, you stop', (st) => { const w = fresh(); Object.assign(w.hero, { st, g: 0, push: 1, t: 0 }); letGo(w); run(w, 1); expect(w.hero.g).toBe(-1); expect(w.hero.st).toBe('ground'); });
