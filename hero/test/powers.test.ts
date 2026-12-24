import { describe, expect, it } from 'vitest';
import { LEVELS, F, H } from '../src/sim/level';
import { canLeap, canCast, cloneWorld, down, forecast, grabAt, leapVel, lightAt, newWorld, shadowSpot, step, targets, throwForecast, type Cmd, type World } from '../src/sim/sim';
import { ALL_POWERS, offer, POWERS, type PowerId } from '../src/sim/powers';
import { load, Recorder } from '../src/sim/replay';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Cmd = N) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : e.k); } return said; };
const put = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', peak: y }); return w; };
const only = (id: string, kit: PowerId[], ...keep: number[]) => { const w = newWorld(LEVELS[id](), kit); w.guards.forEach((g) => { if (!keep.includes(g.id)) { g.st = 'ko'; g.found = true; } }); return w; };
const pick = (w: World, p: PowerId) => step(w, { ...N, pick: p });

describe('powers', () => {
  it('do nothing unless you have them', () => { const w = only('mercer', []); for (const p of ALL_POWERS) pick(w, p); expect(w.hero.st).toBe('ground'); expect(w.hero.tool).toBe(null); expect(w.stats.volts).toBe(0); });
  it('flight: silent, goes up, runs out, refills on the ground', () => {
    const w = only('mercer', ['fly']); pick(w, 'fly'); const y = w.hero.y; run(w, 1.2, { mx: 0, my: -1 }); expect(w.hero.st).toBe('fly'); expect(w.hero.y).toBeLessThan(y - 4); expect(w.stats.noise).toBe(0); run(w, 3.5); expect(w.hero.st).not.toBe('fly'); expect(w.hero.fuel).toBeLessThan(0.4); run(w, 5); expect(w.hero.fuel).toBe(1);
    pick(w, 'fly'); pick(w, 'fly'); expect(w.hero.st).toBe('air');
  });
  it('flight: reaches a window and opens it, and you can leap from the air', () => { const w = only('mercer', ['fly']); put(w, -1, 0); pick(w, 'fly'); run(w, 0.95, { mx: 0, my: -1 }); run(w, 0.3, { mx: 0.4, my: 0 }); expect(canLeap(w.hero)).toBe(true); const t = targets(w).find((q) => q.kind === 'pane'); expect(t).toBeTruthy(); step(w, { ...N, use: ['pane', t!.id] }); expect(w.stats.glass).toBe(0); expect(w.panes[t!.id].st).toBe(1); });
  it('shadow step: dark to dark, through the floor, never into the light', () => {
    const w = put(only('mercer', ['shadow']), 21, F[1]); expect(lightAt(w, 21, F[1])).toBe('dark'); pick(w, 'shadow'); expect(shadowSpot(w, -15, -6.8).ok).toBe(true); step(w, { ...N, cast: [-15, -6.8] }); expect(w.hero.y).toBeCloseTo(F[3]); expect(w.hero.x).toBeLessThan(8.2); expect(w.stats.noise).toBe(0); pick(w, 'shadow'); expect(w.hero.tool).toBe(null);
    const v = put(only('mercer', ['shadow']), 21, F[1]); expect(shadowSpot(v, -11, 0).ok).toBe(false); put(v, 9, F[1]); expect(shadowSpot(v, 11, 0).why).toContain('light');
  });
  it('ventriloquism: draws the ones in earshot, and only them', () => { const w = newWorld(LEVELS.mercer(), ['voice']); w.guards.forEach((g) => (g.waitT = 99)); put(w, 21, F[1]); pick(w, 'voice'); step(w, { ...N, cast: [-19, 0] }); expect(w.guards[2].st).toBe('curious'); expect(w.guards[5].st).toBe('calm'); run(w, 6); expect(w.guards[2].x).toBeLessThan(5); expect(w.guards[2].wary).toBe(1); });
  it('telekinesis: takes a gun, and he can then be held up with yours', () => {
    const w = put(only('mercer', ['tele'], 2), 4, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, waitT: 99 }); pick(w, 'tele'); expect(grabAt(w, 5, 0.2)?.kind).toBe('gun'); step(w, { ...N, cast: [5, 0.2] }); expect(w.guards[2].kind).toBe('thug'); expect(w.hero.rounds).toBe(8); step(w, { ...N, draw: true }); run(w, 3); expect(w.guards[2].st).toBe('yield'); expect(w.stats.shots).toBe(0);
    const v = put(only('bank', ['tele'], 1), 9, 0); Object.assign(v.guards[1], { x: 14, f: -1, waitT: 99 }); while (v.guards[1].st !== 'threat') step(v, N); pick(v, 'tele'); step(v, { ...N, cast: [5, 0.2] }); v.hero.inv = 99; run(v, 8); expect(v.hostages.every((q) => q.st === 'held')).toBe(true);
    const s = put(only('mercer', ['tele']), 12, F[1]); pick(s, 'tele'); expect(grabAt(s, 15.9 - 12, 0.01)?.kind).toBe('switch'); step(s, { ...N, cast: [3.9, 0.01] }); expect(s.lights[3]).toBe(false);
  });
  it('electric touch: the floor goes dark, switches stay dead, neighbours are stunned then furious', () => {
    const w = put(newWorld(LEVELS.mercer(), ['volt']), 5, F[2]); w.guards.forEach((g) => (g.waitT = 99)); Object.assign(w.guards[3], { x: 6.5, f: 1 }); pick(w, 'volt'); expect([5, 6].map((i) => w.lights[i])).toEqual([false, false]); expect(w.lights[3]).toBe(true); expect(w.guards[3].st).toBe('stun'); run(w, 3); expect(w.stats.spotted).toBeGreaterThan(0);
    const v = put(only('mercer', ['volt'], 4), 3, F[2]); v.guards[4].waitT = 99; pick(v, 'volt'); expect(run(v, 9)).toContain('Power\u2019s out.'); expect(v.lights[6]).toBe(false); put(v, 14, F[2]); step(v, { ...N, use: ['switch', 6] }); expect(v.lights[6]).toBe(false); run(v, 8); step(v, { ...N, use: ['switch', 6] }); expect(v.lights[6]).toBe(true);
  });
  it('super strength: through a wall, and down through a floor, exactly as forecast', () => {
    for (const [x, y, dx, dy, p] of [[14.6, F[1], 1, -0.12, 1], [5, F[1], 0, 1, 0.8]] as const) {
      const w = put(only('roof', ['force']), x, dx ? 0 : y); w.guards.forEach((g) => (g.x = 23)); pick(w, 'force'); const n = w.lv.solids.length, v = leapVel(w, dx, dy, p), f = forecast(w, v); expect(w.lv.solids.length).toBe(n); expect(w.holes.length).toBe(0); expect(f.noises.some((q) => q.r >= 14)).toBe(true); step(w, { ...N, leap: v }); run(w, 1.6); expect(w.holes.length).toBe(1); expect(w.hero.x).toBeCloseTo(f.x, 1); expect(w.hero.y).toBeCloseTo(f.y, 1);
      if (dx) expect(w.hero.x).toBeGreaterThan(16.3); else expect(w.hero.y).toBeCloseTo(0);
    }
    const plain = put(only('roof', []), 14.6, 0); step(plain, { ...N, leap: leapVel(plain, 1, -0.12, 1) }); run(plain, 1.5); expect(plain.holes.length).toBe(0); expect(newWorld(LEVELS.roof()).holes.length).toBe(0);
  });
  it('super strength: a hole drops whoever stands on it, and guards path round it', () => {
    const w = put(only('mercer', ['force'], 2), 9, F[2]); w.guards[2].waitT = 99; w.guards[2].x = 8.4; Object.assign(w.guards[3], { st: 'calm', x: 8.3, y: F[2], waitT: 99, f: -1, found: false }); pick(w, 'force'); step(w, { ...N, leap: leapVel(w, 0, 1, 1) }); run(w, 1.5); expect(w.hero.y).toBeGreaterThan(F[2] + 3); expect(w.lv.spans.filter((s) => s.y === F[2]).every((s) => s.x1 <= 8.3 || s.x0 >= 9.1)).toBe(true); run(w, 12); for (const g of w.guards) expect(Number.isFinite(g.x + g.y)).toBe(true);
  });
  it('super strength: throwing a man knocks down whoever he hits, as forecast; out of a window kills', () => {
    const w = put(only('mercer', ['force'], 3, 4), 14, F[2]); Object.assign(w.guards[4], { x: 14, st: 'pinned', waitT: 99 }); Object.assign(w.guards[3], { x: 18, y: F[2], f: 1, waitT: 99, homeY: F[2], a: 18, b: 18 }); Object.assign(w.hero, { st: 'pin', g: 4, h: 0.8 }); pick(w, 'force'); expect(canCast(w.hero)).toBe(true); const f = throwForecast(w, [11, -3]); expect(f.end).toBe('pin'); expect(f.guard).toBe(3); expect(w.guards[3].st).toBe('calm'); step(w, { ...N, cast: [11, -3] }); run(w, 1.2); expect(w.guards.slice(3, 5).every(down)).toBe(true); expect(w.hero.st).toBe('ground');
    const v = put(only('mercer', ['force'], 3), 3, F[2]); Object.assign(v.guards[3], { x: 3, st: 'pinned' }); Object.assign(v.hero, { st: 'pin', g: 3, h: 0.8 }); pick(v, 'force'); step(v, { ...N, cast: [-12, -4] }); run(v, 2.5); expect(v.stats.glass).toBe(1); expect(v.guards[3].st).toBe('dead'); expect(v.guards[3].y).toBeGreaterThan(-0.1);
  });
  it('tough skin: takes one hit, loudly, and no more', () => { const w = put(only('mercer', ['skin'], 2), 3, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, waitT: 99 }); const s = run(w, 2.2); expect(s).toContain('blocked'); expect(w.hero.wounds).toBe(0); run(w, 5); expect(w.over).toBe(1); });
  it('the training roof cannot hurt you', () => { const w = put(newWorld(LEVELS.roof()), 10, 0); run(w, 20); expect(w.hero.wounds).toBe(0); expect(w.over).toBe(0); });
  it('nothing breaks, whatever you do with all of them', () => {
    let s = 9; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let k = 0; k < 12; k++) {
      const w = newWorld(LEVELS[['mercer', 'bank', 'flats'][k % 3]](), ALL_POWERS.slice()); let c: Cmd = N, deep = w.lv.deep + 0.2;
      for (let i = 0; i < 3000; i++) {
        if (i % 17 === 0) c = { mx: rnd() * 2 - 1, my: rnd() * 2 - 1 }; const e: Cmd = { ...c }; if (rnd() < 0.03 && canLeap(w.hero)) e.leap = leapVel(w, rnd() * 2 - 1, rnd() * 1.6 - 1, rnd()); if (rnd() < 0.03) e.pick = ALL_POWERS[Math.floor(rnd() * 8)]; if (rnd() < 0.04) e.cast = [rnd() * 24 - 12, rnd() * 16 - 8]; if (rnd() < 0.05) { const t = targets(w)[0]; if (t && t.kind !== 'exit') e.use = [t.kind, t.id]; e.hit = true; }
        w.hero.wounds = 0; w.over = 0; w.hero.wait = i % 50 ? w.hero.wait : {}; step(w, e); const h = w.hero;
        if (!Number.isFinite(h.x + h.y) || h.y > deep || Math.abs(h.x) > 60) throw new Error(`lost: ${k} ${i} ${h.st} ${h.x},${h.y}`); for (const g of [...w.guards, ...w.hostages]) if (!Number.isFinite(g.x + g.y) || g.y > deep) throw new Error(`someone lost: ${k} ${i} ${g.st} ${g.x},${g.y}`);
        if (h.st === 'ground' || h.st === 'air' || h.st === 'fly') for (const b of w.lv.solids) { const m = 0.06; if (h.x + 0.29 - m > b.x0 && h.x - 0.29 + m < b.x1 && h.y - m > b.y0 && h.y - h.h + m < b.y1) throw new Error(`${k} ${i} ${h.st} in wall at ${h.x},${h.y}`); }
      }
    }
  });
  it('a forecast never touches the real game', () => { const w = put(only('mercer', ALL_POWERS.slice(), 2, 3), 5, F[2]); pick(w, 'force'); const a = JSON.stringify({ ...w, lv: 0, ev: 0 }), l = w.lv; forecast(w, [0, 12]); step(cloneWorld(w), { ...N, pick: 'volt' }); expect(JSON.stringify({ ...w, lv: 0, ev: 0 })).toBe(a); expect(w.lv).toBe(l); });
  it('replays keep the kit and every power used', () => { const r = new Recorder('bank', ['tele', 'fly']), cmds: Cmd[] = [{ ...N, pick: 'tele' }, { ...N, cast: [3.25, -1] }]; cmds.forEach((c) => r.push(c)); const d = load(r.save()); expect(d.kit).toEqual(['tele', 'fly']); expect(d.cmds).toEqual(cmds); });
});
describe('choosing', () => {
  it('offers three from different families, none you have, one that suits what you have', () => { for (let i = 0; i < 300; i++) { const kit = ALL_POWERS.filter(() => Math.random() < 0.3).slice(0, 3), o = offer(kit, Math.random); expect(o.length).toBe(3); expect(new Set(o).size).toBe(3); expect(o.some((k) => kit.includes(k))).toBe(false); if (!kit.length) expect(new Set(o.map((k) => POWERS[k].family)).size).toBe(3); else if (ALL_POWERS.some((k) => !kit.includes(k) && kit.some((h) => POWERS[h].suits.includes(k)))) expect(o.some((k) => kit.some((h) => POWERS[h].suits.includes(k) || POWERS[k].suits.includes(h)))).toBe(true); } });
});
void H;
