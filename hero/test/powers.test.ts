import { describe, expect, it } from 'vitest';
import { jolt } from '../src/sim/feats';
import { LEVELS, F, H } from '../src/sim/level';
import { canLeap, canCast, route, coneMen, laserLine, cloneWorld, down, forecast, grabAt, leapVel, lightAt, newWorld, shadowSpot, step, targets, throwForecast, type Cmd, type World } from '../src/sim/sim';
import { ALL_POWERS, type PowerId } from '../src/sim/powers';
import { FULL, lethalOf } from '../src/sim/ups';
import { load, Recorder } from '../src/sim/replay';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Cmd = N) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : e.k); } return said; };
const put = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', peak: y }); return w; };
const only = (id: string, kit: PowerId[], ...keep: number[]) => { const w = newWorld(LEVELS[id](), kit); w.guards.forEach((g) => { if (!keep.includes(g.id)) { g.st = 'ko'; g.found = true; } }); return w; };
const pick = (w: World, p: PowerId) => step(w, { ...N, pick: p });

describe('powers', () => {
  it('do nothing unless you have them', () => { const w = only('mercer', []); for (const p of ALL_POWERS) pick(w, p); expect(w.hero.st).toBe('ground'); expect(w.hero.tool).toBe(null); expect(w.stats.volts).toBe(0); });
  it('flight: loud to start, goes up, runs out, refills on the ground', () => {
    const w = only('mercer', ['fly']); pick(w, 'fly'); const y = w.hero.y; run(w, 1.2, { mx: 0, my: -1 }); expect(w.hero.st).toBe('fly'); expect(w.hero.y).toBeLessThan(y - 4); expect(w.stats.noise).toBeGreaterThan(0); run(w, 4.5); expect(w.hero.st).not.toBe('fly'); expect(w.hero.fuel).toBeLessThan(0.4); run(w, 5); expect(w.hero.fuel).toBe(1);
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
  it('electric touch: the room goes dark, the switch stays dead, and whoever was under it comes looking', () => {
    const w = put(newWorld(LEVELS.mercer(), ['volt']), 5, F[2]); w.guards.forEach((g) => (g.waitT = 99)); Object.assign(w.guards[3], { x: 7.2, px: 7.2, f: 1 }); pick(w, 'volt'); const q = jolt(w, 2.2, 0)!; expect([Math.round(q.q.x), q.men.map((m) => m.id)]).toEqual([7, [3]]); step(w, { ...N, cast: [2.2, 0] }); const on = w.lights.map((l, i) => (l ? i : -1)).filter((i) => i >= 0); expect(on).not.toContain(q.q.room); expect(on.length).toBeGreaterThan(3); expect(w.guards[3].st).toBe('stun'); run(w, 5); expect(['search', 'fight']).toContain(w.guards[3].st);
    const v = put(only('mercer', ['volt'], 4), 14, F[2]); Object.assign(v.guards[4], { waitT: 99, x: 25, px: 25, f: -1 }); pick(v, 'volt'); step(v, { ...N, cast: [2, 0] }); expect(v.lights[6]).toBe(false); put(v, 3, F[2]); expect(run(v, 9)).toContain('Power\u2019s out.'); expect(v.lights[6]).toBe(false); put(v, 14, F[2]); step(v, { ...N, use: ['switch', 6] }); expect(v.lights[6]).toBe(false); run(v, 8); step(v, { ...N, use: ['switch', 6] }); expect(v.lights[6]).toBe(true);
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
  it('super strength: up through a ceiling and on to the floor above, as forecast, and through the roof', () => {
    for (const [x, y, dx] of [[15, F[1], 0], [16, F[2], 0.15], [14, F[2], -0.2]] as const) for (const p of [0.8, 1]) { const w = put(only('mercer', ['force']), x, y); pick(w, 'force'); const v = leapVel(w, dx, -1, p), f = forecast(w, v); step(w, { ...N, leap: v }); run(w, 2.5); expect(w.holes.length).toBeGreaterThan(0); expect(w.hero.y).toBeLessThan(y - 3.3); expect(f.end).toBe('mantle'); expect(w.hero.x).toBeCloseTo(f.x, 1); expect(w.hero.y).toBeCloseTo(f.y, 1); }
    const r = put(only('roof', ['force']), 20, F[1]); pick(r, 'force'); step(r, { ...N, leap: leapVel(r, 0, -1, 1) }); run(r, 2); expect(r.hero.y).toBeCloseTo(F[2]);
    const q = put(only('mercer', []), 5, F[1]); step(q, { ...N, leap: leapVel(q, 0, -1, 1) }); run(q, 2); expect(q.hero.y).toBeCloseTo(F[1]); expect(q.holes.length).toBe(0);
  });
  it('super strength: smash every bit of floor you can, from above and below, and every staircase still works', () => {
    for (const id of ['mercer', 'bank', 'flats', 'roof']) for (const up of [false, true]) {
      const w = only(id, ['force']); pick(w, 'force'); const lv0 = w.lv;
      for (const y of [...new Set(lv0.solids.filter((s) => s.k === 'slab').map((s) => s.y0))]) for (let x = lv0.building.x0 + 0.5; x < lv0.building.x1 - 0.4; x += 0.45) { Object.assign(w.hero, { x, y: up ? y + 0.3 + 1.12 : y - 0.02, vx: 0, vy: up ? -16 : 12, st: 'air', h: 1.1, t: 0, mighty: 3, up: 0, wounds: 0 }); step(w, N); }
      expect(w.holes.length).toBeGreaterThan(3);
      for (const s of lv0.stairs) { for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y1]]) expect(w.lv.solids.some((b) => x - 0.5 > b.x0 && x + 0.5 < b.x1 && Math.abs(b.y0 - y) < 0.05), `${id} ${x},${y}`).toBe(true); const a = w.lv.spans.findIndex((p) => Math.abs(p.y - s.y0) < 0.1 && p.x0 <= s.x0 && p.x1 >= s.x0), b = w.lv.spans.findIndex((p) => Math.abs(p.y - s.y1) < 0.1 && p.x0 <= s.x1 && p.x1 >= s.x1); expect(a, id).toBeGreaterThanOrEqual(0); expect(b, id).toBeGreaterThanOrEqual(0); expect(route(w, a, b)).toBeTruthy(); }
    }
  });
  it('super strength: a punch sends him across the room, and a big landing staggers', () => { const w = put(only('mercer', ['force'], 4), 13, F[2]); Object.assign(w.guards[4], { x: 14, f: -1, waitT: 99 }); pick(w, 'force'); step(w, { ...N, use: ['guard', 4] }); run(w, 1.5); expect(down(w.guards[4])).toBe(true); expect(w.guards[4].x).toBeGreaterThan(18); });
  it('flight: flat out goes through glass and people', () => { const w = put(only('mercer', ['fly'], 3), -4, F[2]); w.hero.st = 'air'; Object.assign(w.guards[3], { x: 4, f: 1, waitT: 99 }); pick(w, 'fly'); run(w, 0.1, { mx: 0, my: -1 }); run(w, 1.2, { mx: 1, my: 0 }); expect(w.stats.glass).toBe(1); expect(down(w.guards[3])).toBe(true); });
  it('telekinesis: lifts an unarmed man and throws him as forecast; let go and he drops', () => { const w = put(only('mercer', ['tele'], 2), 4, F[1]); Object.assign(w.guards[2], { x: 9, f: 1, waitT: 99, kind: 'thug' }); pick(w, 'tele'); expect(grabAt(w, 5, 0.2)?.kind).toBe('man'); step(w, { ...N, cast: [5, 0.2] }); run(w, 0.6); expect(w.guards[2].st).toBe('lift'); expect(w.guards[2].y).toBeLessThan(F[1] - 0.8); const f = throwForecast(w, [-14, -4]); step(w, { ...N, cast: [-14, -4] }); run(w, 2.5); expect(down(w.guards[2])).toBe(true); expect(w.guards[2].x).toBeCloseTo(f.x, 0);
    const v = put(only('mercer', ['tele'], 2), 4, F[1]); Object.assign(v.guards[2], { x: 9, f: 1, waitT: 99, kind: 'thug' }); pick(v, 'tele'); step(v, { ...N, cast: [5, 0.2] }); run(v, 0.6); pick(v, 'tele'); run(v, 0.6); expect(v.guards[2].st).toBe('stun'); expect(v.guards[2].y).toBeCloseTo(F[1]); });
  it('heat vision: everyone in the line, through doors, not walls, as shown', () => { const w = put(only('mercer', ['laser'], 3, 4), 3, F[2]); Object.assign(w.guards[3], { x: 7, waitT: 99, f: 1 }); Object.assign(w.guards[4], { x: 14, waitT: 99, f: 1 }); pick(w, 'laser'); expect(laserLine(w, 1, 0.04).guards).toEqual([3, 4]); step(w, { ...N, cast: [5, 0.2] }); expect(w.guards.slice(3, 5).every((g) => g.st === 'dead')).toBe(true); const v = put(only('mercer', ['laser'], 2), 3, F[2]); expect(laserLine(v, 0.1, 1).guards).toEqual([]); });
  it('super speed: they crawl, you do not', () => { const a = newWorld(LEVELS.mercer(), ['speed']), b = newWorld(LEVELS.mercer()); for (const w of [a, b]) w.guards.forEach((g) => (g.waitT = 0)); pick(a, 'speed'); step(b, N); const d = (w: World) => w.guards.reduce((n, g, i) => n + Math.abs(g.x - LEVELS.mercer().guards[i].x), 0), x = a.hero.x; run(a, 1, { mx: 0.6, my: 0 }); run(b, 1, { mx: 0.6, my: 0 }); expect(d(a)).toBeLessThan(d(b) * 0.3); expect(a.hero.x - x).toBeGreaterThan((b.hero.x - x) * 1.3); run(a, 4); expect(a.hero.haste).toBeLessThanOrEqual(0); });
  it('super speed: running into a man sends him flying', () => { const w = put(only('mercer', ['speed'], 4), 15, F[2]); Object.assign(w.guards[4], { x: 18, f: 1, waitT: 99 }); pick(w, 'speed'); run(w, 0.6, { mx: 1, my: 0 }); expect(down(w.guards[4])).toBe(true); expect(w.hero.wounds).toBe(0); });
  it('freeze breath: solid for a while, shatters when hit, otherwise thaws angry', () => { const mk = () => { const w = put(only('mercer', ['ice'], 3), 3, F[2]); Object.assign(w.guards[3], { x: 7, f: -1, waitT: 99 }); pick(w, 'ice'); expect(coneMen(w, 'ice', 1, 0)).toEqual([3]); step(w, { ...N, cast: [5, 0] }); return w; }; const w = mk(); run(w, 3); expect(w.guards[3].ice).toBeGreaterThan(0); expect(w.hero.wounds).toBe(0); step(w, { ...N, leap: [9, -5] }); run(w, 1); expect(w.guards[3].st).toBe('dead'); expect(w.stats.shattered).toBe(1); const v = mk(); run(v, 9.3); expect(v.guards[3].st).toBe('fight'); });
  it('invisibility: unseen in the light until you hurt someone', () => { const w = put(only('mercer', ['hide'], 3), 3, F[2]); Object.assign(w.guards[3], { x: 7, f: -1, waitT: 99 }); pick(w, 'hide'); run(w, 4); expect(w.stats.spotted).toBe(0); step(w, { ...N, leap: [9, -5] }); run(w, 0.6, { ...N, hit: true }); expect(w.hero.hid).toBe(0); });
  it('energy blast: hurls them, doors and all, and launches you when aimed down', () => { const w = put(only('mercer', ['blast'], 3), 6, F[2]); Object.assign(w.guards[3], { x: 3.5, f: -1, waitT: 99 }); pick(w, 'blast'); step(w, { ...N, cast: [-5, -0.5] }); run(w, 2.5); expect(w.guards[3].st).toBe('dead'); expect(w.guards[3].x).toBeLessThan(0); const v = put(only('mercer', ['blast']), -3, 0); pick(v, 'blast'); step(v, { ...N, cast: [0, 5] }); let top = 0; for (let i = 0; i < 60; i++) { step(v, N); top = Math.min(top, v.hero.y); } expect(top).toBeLessThan(-3.4); });
  it('force field: the bullet goes back', () => { const w = put(only('mercer', ['field'], 2), 3, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, waitT: 99 }); while (w.guards[2].aimT < 0.3) step(w, N); pick(w, 'field'); run(w, 2); expect(w.guards[2].st).toBe('dead'); expect(w.hero.wounds).toBe(0); expect(w.stats.returned).toBe(1); });
  it('tough skin: takes one hit, loudly, and no more', () => { const w = put(only('mercer', ['skin'], 2), 3, F[1]); Object.assign(w.guards[2], { x: 9, f: -1, waitT: 99 }); const s = run(w, 2.2); expect(s).toContain('blocked'); expect(w.hero.wounds).toBe(0); run(w, 5); expect(w.over).toBe(1); });
  it('the training roof cannot hurt you', () => { const w = put(newWorld(LEVELS.roof()), 10, 0); run(w, 20); expect(w.hero.wounds).toBe(0); expect(w.over).toBe(0); });
  it('nothing breaks, whatever you do with all of them', () => {
    let s = 9; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let k = 0; k < 12; k++) {
      const w = newWorld(LEVELS[['mercer', 'bank', 'flats'][k % 3]](), ALL_POWERS.slice()); let c: Cmd = N, deep = w.lv.deep + 0.2;
      for (let i = 0; i < 3000; i++) {
        if (i % 17 === 0) c = { mx: rnd() * 2 - 1, my: rnd() * 2 - 1 }; const e: Cmd = { ...c }; if (rnd() < 0.03 && canLeap(w.hero)) e.leap = leapVel(w, rnd() * 2 - 1, rnd() * 1.6 - 1, rnd()); if (rnd() < 0.03) e.pick = ALL_POWERS[Math.floor(rnd() * ALL_POWERS.length)]; if (rnd() < 0.04) e.cast = [rnd() * 24 - 12, rnd() * 16 - 8]; if (rnd() < 0.05) { const t = targets(w)[0]; if (t && t.kind !== 'exit') e.use = [t.kind, t.id]; e.hit = true; }
        w.hero.wounds = 0; w.over = 0; w.gone = 0; w.hero.wait = i % 50 ? w.hero.wait : {}; step(w, e); const h = w.hero;
        if (!Number.isFinite(h.x + h.y) || h.y > deep || Math.abs(h.x) > 60) throw new Error(`lost: ${k} ${i} ${h.st} ${h.x},${h.y}`); for (const g of [...w.guards, ...w.hostages]) if (!Number.isFinite(g.x + g.y) || (g.y > deep && g.st !== 'away')) throw new Error(`someone lost: ${k} ${i} ${g.st} ${g.x},${g.y}`);
        if (h.st === 'ground' || h.st === 'air' || h.st === 'fly') for (const b of w.lv.solids) { const m = 0.06; if (h.x + 0.29 - m > b.x0 && h.x - 0.29 + m < b.x1 && h.y - m > b.y0 && h.y - h.h + m < b.y1) throw new Error(`${k} ${i} ${h.st} in wall at ${h.x},${h.y}`); }
      }
    }
  });
  it('a forecast never touches the real game', () => { const w = put(only('mercer', ALL_POWERS.slice(), 2, 3), 5, F[2]); pick(w, 'force'); const a = JSON.stringify({ ...w, lv: 0, ev: 0 }), l = w.lv; forecast(w, [0, 12]); step(cloneWorld(w), { ...N, pick: 'volt' }); expect(JSON.stringify({ ...w, lv: 0, ev: 0 })).toBe(a); expect(w.lv).toBe(l); });
  it('replays keep the kit and every power used', () => { const r = new Recorder('bank', ['tele', 'fly']), cmds: Cmd[] = [{ ...N, pick: 'tele' }, { ...N, cast: [3.25, -1] }]; cmds.forEach((c) => r.push(c)); const d = load(r.save()); expect(d.kit).toEqual(['tele', 'fly']); expect(d.cmds).toEqual(cmds); });
});
describe('lethal marks', () => {
  it('follow how you have grown it', () => {
    const l = (u: string[]) => ALL_POWERS.filter((k) => lethalOf(k, u)).sort(); const deadly = ['bomb', 'claw', 'ice', 'laser', 'mind', 'raise', 'drain', 'quick', 'melt', 'rocket', 'rifle', 'shark']; expect(l([])).toEqual(deadly.slice().sort()); expect(l(FULL)).toEqual([...deadly, 'field'].sort()); expect(l(['laser.melt', 'ice.hold', 'bomb.flash', 'mind.lull', 'claw.pad', 'drain.sip', 'quick.wing', 'melt.cool', 'rocket.soft', 'rifle.dart', 'shark.veg'])).toEqual(['raise']);
  });
  it('replays keep how it was grown and how the city was, and old ones still play', () => { const r = new Recorder('bank', ['fly'], ['fly.owl'], ['torch'], true); r.push(N); const d = load(r.save()); expect([d.ups, d.city, d.again]).toEqual([['fly.owl'], ['torch'], true]); const o = JSON.parse(r.save()); delete o.ups; delete o.city; delete o.again; const q = load(JSON.stringify(o)); expect([q.ups, q.city, q.again]).toEqual([FULL, [], false]); });
  it('drop powers that no longer exist from old replays', () => { const r = new Recorder('bank', ['see' as PowerId, 'fly']); r.push(N); expect(load(r.save()).kit).toEqual(['fly']); });
});
void H;
