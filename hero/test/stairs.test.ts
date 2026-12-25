import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { cloneWorld, down, forecast, kill, knockOut, leapVel, newWorld, noise, step, stun, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number) => { for (let i = 0; i < Math.round(s * 60); i++) step(w, N); };
/** Standing by the top of a staircase with men who know you're there coming up it, a little apart. */
function queue(n: number, kind = 'gun') {
  const w = newWorld(LEVELS.mercer()), s = w.lv.stairs.find((q) => Math.abs(q.y0 - F[1]) < 0.1)!, d = Math.sign(s.x1 - s.x0);
  w.guards.forEach((g, i) => { if (i < n) Object.assign(g, { kind, look: kind, helm: false, x: s.x0 + d * i * 1.2, px: s.x0 + d * i * 1.2, y: s.y0, py: s.y0, top: s.y0, homeY: s.y0, st: 'search', urge: 1, delay: 0, t: 0, tx: s.x1 + d * 2, ty: s.y1, f: d, wary: 1 }); else { g.st = 'ko'; g.found = true; g.x = 500; } });
  Object.assign(w.hero, { x: s.x1 + d * 2, px: s.x1 + d * 2, y: s.y1, py: s.y1, peak: s.y1, st: 'ground', f: -d }); return { w, s, d };
}
/** Leap at whoever is nearest as soon as he can be reached, hit him, and do it again. */
function spam(w: World, secs: number, react = 0.2) {
  const said: string[] = []; let was = '', since = 0; for (let i = 0; i < secs * 60 && w.hero.st !== 'dead'; i++) {
    const h = w.hero, c: Cmd = { ...N }, g = w.guards.filter((q) => !down(q) && Math.abs(q.y - h.y) < 1.2).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
    if (h.st === 'pin') { if (w.guards[h.g].st === 'pinned') c.hit = true; else if (g) c.leap = leapVel(w, g.x - h.x, -0.6, 0.6); else c.mx = -h.f; } else if (h.st === 'ground' && g && Math.abs(g.x - h.x) < 6) c.leap = leapVel(w, g.x - h.x, -0.6, 0.6);
    const now = h.st + h.g + (h.st === 'pin' ? w.guards[h.g].st : g?.id); if (now !== was) { was = now; since = 0; } since += 1 / 60; if (since < react) { delete c.leap; delete c.hit; } // nobody's thumbs are instant
    step(w, c); for (const e of w.ev) if (e.k === 'say') said.push(e.text);
  } return said;
}
describe('stairs are not a conveyor belt', () => {
  it('a gunman coming up can see you, stop and fire', () => { const { w } = queue(1); let shot = -1; for (let i = 0; i < 60 * 4 && shot < 0; i++) { step(w, N); if (w.stats.shots) shot = i; } expect(shot).toBeGreaterThan(20); expect(w.hero.wounds).toBe(1); expect(w.guards[0].y).toBeLessThan(F[1] - 2.3); });
  it('a man with a bat swings from the stairs', () => { const { w, s, d } = queue(1, 'thug'); w.hero.x = s.x1 + d * 0.4; let y = 0; for (let i = 0; i < 200 && !w.hero.wounds; i++) { step(w, N); y = w.guards[0].stair; } expect(w.hero.wounds).toBe(1); expect(y).toBeGreaterThanOrEqual(0); });
  it('the rest hang back when one goes down, then come up together', () => {
    const { w } = queue(4); w.hero.hid = 99; w.ambush.fill(3.5); const said: string[] = []; let early = 0, most = 0;
    w.guards[0].x = w.guards[0].px = w.lv.stairs.find((q) => Math.abs(q.y0 - F[1]) < 0.1)!.x0 + 3; for (let i = 0; i < 60 * 9; i++) { step(w, N); const n = w.guards.filter((g) => g.stair >= 0).length; if (i < 60 * 3) early += n; else most = Math.max(most, n); for (const e of w.ev) if (e.k === 'say') said.push(e.text); }
    expect(said.filter((t) => t === 'He\u2019s at the top!').length).toBe(1); expect(early).toBe(0); expect(most).toBeGreaterThanOrEqual(2);
  });
  it('jump on him on the stairs and you both go to the bottom', () => {
    const { w, s, d } = queue(1), v = leapVel(w, -d * 2.4, -0.6, 0.6); Object.assign(w.guards[0], { stair: w.lv.stairs.indexOf(s), sdir: 1, go: 0.8, st: 'calm' }); step(w, N); const f = forecast(w, v); expect([f.end, f.x, f.y]).toEqual(['pin', s.x0, s.y0]);
    step(w, { ...N, leap: v }); let fell = 0; for (let i = 0; i < 90; i++) { step(w, { ...N, leap: [0, -5] }); if (w.hero.tumble > 0) fell++; if (fell && !w.hero.tumble) break; } expect(fell).toBeGreaterThan(20); expect(w.hero.y).toBeCloseTo(s.y0, 1); expect(w.guards[0].st).not.toBe('dead'); expect(w.hero.wounds).toBe(0);
  });
  it('leaping at six of them one after another costs you', () => { let hurt = 0; for (const kind of ['gun', 'thug', 'shot']) for (const gap of [0, 0.6]) { const { w } = queue(6, kind); w.guards.slice(0, 6).forEach((g, i) => { g.delay = i * gap; }); spam(w, 25); if (w.hero.wounds) hurt++; } expect(hurt).toBeGreaterThanOrEqual(4); });
  it('one alone, unaware, is still yours', () => { const { w, s } = queue(1); Object.assign(w.guards[0], { st: 'calm', homeY: s.y1, a: s.x1, b: s.x1 + 3, waitT: 0, wary: 0 }); spam(w, 5); expect(down(w.guards[0])).toBe(true); expect(w.hero.wounds).toBe(0); });
  it('plays out the same twice', () => { const go = () => { const { w } = queue(5); spam(w, 6); return JSON.stringify([w.hero.x, w.guards.map((g) => [g.x, g.y, g.st])]); }; expect(go()).toBe(go()); const { w } = queue(3), c = cloneWorld(w); c.ambush[0] = 5; expect(w.ambush[0]).toBe(-9); });
  it('nothing that happens to a man on the stairs moves him anywhere but along them', () => {
    for (const how of ['noise', 'stun', 'shout', 'ko', 'kill'] as const) { const { w, s } = queue(1), g = w.guards[0]; Object.assign(g, { stair: w.lv.stairs.indexOf(s), sdir: 1, go: 0.5, st: 'calm' }); w.hero.x = 400; w.hero.y = 0; run(w, 0.05); const y = g.y;
      if (how === 'noise') noise(w, s.x0, s.y0, 30, 'glass'); if (how === 'stun') stun(g, 1); if (how === 'shout') { g.st = 'search'; g.t = 0; } if (how === 'ko') knockOut(w, g, true); if (how === 'kill') kill(w, g, 'kill');
      let far = 0, went = 0; for (let i = 0; i < 200; i++) { const a = g.x, b = g.y; run(w, 1 / 60); far = Math.max(far, Math.hypot(g.x - a, g.y - b)); went = Math.max(went, Math.abs(g.y - y)); if (how === 'stun' && i < 30) expect(g.y).toBe(y); } expect(far, how).toBeLessThan(0.16); if (how === 'ko' || how === 'kill') { expect(g.y).toBeCloseTo(s.y0, 1); expect(g.st).toBe(how === 'ko' ? 'ko' : 'dead'); } else expect(went, how).toBeGreaterThan(1); } });
  it('your sidekick never stops halfway up', () => { for (const up of [1, -1]) { const w = newWorld(LEVELS.mercer(), ['side']), s = w.lv.stairs[0], p = w.pal!, from = up > 0 ? [s.x0, s.y0] : [s.x1, s.y1], to = up > 0 ? s.y1 : s.y0; w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = 500; });
    Object.assign(w.hero, { x: from[0], px: from[0], y: from[1], py: from[1], peak: from[1], st: 'ground' }); Object.assign(p, { x: from[0] - 0.8, y: from[1], path: [] }); for (let i = 0; i < 40; i++) step(w, { ...N, my: -up }); expect(w.hero.st).not.toBe('air'); run(w, 3); expect(w.hero.y).toBeCloseTo(to, 1); expect(p.y).toBeCloseTo(to, 1); expect(p.as).toBe('ground'); } });
});
