import { describe, expect, it } from 'vitest';
import { generate } from '../src/sim/gen';
import { H, type Level, type Play } from '../src/sim/level';
import { cloneWorld, down, kill, knockOut, newWorld, noise, sees, spot, step, targets, type Cmd, type Guard, type World } from '../src/sim/sim';
import { BLACK, hushed, inView, onStage, TRAP } from '../src/sim/show';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Cmd = N, each?: () => void) => { for (let i = 0; i < s * 60; i++) { step(w, c); each?.(); } };
/** A theatre with that on, and room for what's being tested. */
const made: Level[] = [], nth = (i: number) => (made[i] ??= generate(`theatre-${((i + 1) * 131 + 7).toString(36)}-${(i + 1) % 6}`));
const find = (play: Play | null, ok: (l: Level) => boolean = () => true): Level => { for (let i = 0; i < 160; i++) { const l = nth(i); if ((!play || l.show!.play === play) && ok(l)) return l; } throw new Error('none'); };
/** Everybody out of it but these, and you put somewhere. */
const set = (l: Level, x: number, y: number, men: [number, number, number][] = [], kit: never[] = []) => {
  const w = newWorld(l, kit); w.cops = null; w.guards = w.guards.filter((g) => !g.cop && !g.boss).slice(0, men.length); if (w.guards.length < men.length) throw new Error('short of men'); w.guards.forEach((g, i) => { const [X, Y, f] = men[i]; Object.assign(g, { id: i, x: X, px: X, y: Y, py: Y, top: Y, homeY: Y, a: X, b: X, tx: X, ty: Y, f, kind: 'gun', helm: false, waitT: 99, wait: 99 }); });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground' }); return w;
};
const clearRun = (l: Level) => { const s = l.show!, p = s.stage; return p.x1 - p.x0 > 8 && s.traps.every((t) => t.x0 > p.x0 + 4.5); };
const mid = (l: Level) => (l.show!.stage.x0 + l.show!.stage.x1) / 2, floor = (l: Level) => l.show!.stage.y1;

describe('the audience', () => {
  it('thinks you\u2019re in it, and so does everyone who isn\u2019t on with you', () => {
    const l = find('opera', (q) => q.show!.lip.length === 1 && q.show!.stage.y1 === 0 && q.show!.stage.x1 - q.show!.stage.x0 > 8), s = l.show!, y = s.seats.find((q) => q.y > 0)!, w = set(l, s.stage.x0 + 2, 0, [[s.stage.x0 - 3, y.y, 1], [s.stage.x0 + 5, 0, -1]]);
    expect(sees(w, w.guards[0])).toBe(0); expect(sees(w, w.guards[1])).toBe(2); w.show!.on = false; expect(sees(w, w.guards[0])).toBe(2);
  });
  it('is no place for shooting: he puts his fists up, and nobody\u2019s told', () => {
    const l = find('tragedy', clearRun), x = l.show!.stage.x0 + 1, w = set(l, x, floor(l), [[x + 3.4, floor(l), -1]]); let said = ''; run(w, 4, N, () => { for (const e of w.ev) if (e.k === 'say') said ||= e.text; });
    expect(w.guards[0].kind).toBe('gun'); expect(w.stats.shots).toBe(0); expect(w.hero.wounds).toBeGreaterThan(0); expect(w.stats.spotted).toBe(0); expect(said).not.toBe('Hey!'); expect(w.show!.on).toBe(true);
  });
  it('claps when somebody goes down', () => { const l = find('opera'), w = set(l, mid(l), floor(l), [[mid(l) + 1.5, floor(l), 1]]); knockOut(w, w.guards[0], false); expect(w.show).toMatchObject({ on: true, claps: 1 }); expect(w.show!.clap).toBeGreaterThan(2); run(w, 5); expect(w.show!.clap).toBe(0); });
  it('doesn\u2019t clap when somebody dies', () => {
    const l = find('panto'), s = l.show!, w = set(l, mid(l), floor(l), [[mid(l) + 1.5, floor(l), 1], [s.stage.x0 - 2, s.seats[0].y, 1]]); w.cops = newWorld(l).cops && { ...newWorld(l).cops!, here: false }; kill(w, w.guards[0], 'kill'); expect(w.show).toMatchObject({ on: false, why: 0 }); expect(w.cops!.eta).toBeGreaterThan(5); expect(w.guards[1].st).toBe('search'); expect(w.lights.every((on, i) => on || !['stalls', 'boards'].includes(l.rooms[i].style))).toBe(true); expect(hushed(w, w.guards[1])).toBe(false);
  });
  it('knows a gun when it hears one, and an axe through the scenery when it sees one', () => {
    const l = find('opera'), w = set(l, mid(l), floor(l)); noise(w, mid(l), floor(l) - 1, 14, 'smash'); expect(w.show!.on).toBe(true); expect(w.cops).toBe(null); noise(w, mid(l), floor(l) - 1, 60, 'shot'); expect(w.show).toMatchObject({ on: false, why: 1 });
    const v = set(l, l.safe.x, 0); noise(v, l.safe.x, -1, 60, 'shot'); expect(v.show!.on).toBe(true);
  });
  it('goes on with the show for all that, afterwards: men shoot again', () => { const l = find('opera', clearRun), x = l.show!.stage.x0 + 1, w = set(l, x, floor(l), [[x + 5, floor(l), -1]]); noise(w, x, floor(l) - 1, 60, 'shot'); w.hero.inv = 99; run(w, 5, N, () => (w.hero.inv = 9)); expect(w.stats.shots).toBeGreaterThan(0); });
  it('takes a body for part of it', () => {
    const l = find('opera', (q) => q.show!.lip.length === 1 && q.show!.stage.y1 === 0 && q.show!.lip[0].x < mid(q)), s = l.show!, X = s.stage.x0 + 1.2, w = set(l, l.start.x, l.start.y, [[X, 0, 1], [s.stage.x1 + 0.5, 0, -1]]); knockOut(w, w.guards[0], true); w.guards[0].nap = 0; run(w, 3); expect(w.guards[0].found).toBe(false); expect(w.guards[1].st).toBe('calm'); if (w.guards[0].x > s.stage.x1 - 8) expect(w.show!.passed).toContain(0); w.show!.on = false; run(w, 1);
  });
});
describe('what\u2019s on', () => {
  it('panto: they tell him, he says you\u2019re not, and then he looks', () => {
    const l = find('panto', clearRun), x = l.show!.stage.x0 + 1, w = set(l, x, floor(l), [[x + 3, floor(l), 1]]), said: string[] = []; let told = 0; run(w, 1, N, () => { for (const e of w.ev) if (e.k === 'fx' && e.name === 'heckle') told++; }); expect(told).toBe(0); expect(w.guards[0].f).toBe(1); run(w, 2, N, () => { for (const e of w.ev) { if (e.k === 'fx' && e.name === 'heckle') told++; if (e.k === 'say') said.push(e.text); } });
    expect(told).toBe(1); expect(said[0]).toBe('Oh no he isn\u2019t.'); expect(w.guards[0].f).toBe(-1); expect(w.stats.spotted).toBe(0);
  });
  it('opera: nobody hears much', () => { const l = find('opera'), t = find('tragedy'), r = (q: Level) => { const w = set(q, q.start.x, q.start.y); noise(w, w.hero.x, w.hero.y, 10, 'thud'); const e = w.ev.find((o) => o.k === 'noise'); return e?.k === 'noise' ? e.r : 0; }; expect(r(l)).toBeCloseTo(4); expect(r(t)).toBe(10); });
  it('a murder mystery: they were expecting one', () => {
    const l = find('mystery'), w = set(l, mid(l), floor(l), [[mid(l) + 1.5, floor(l), 1], [mid(l) - 1.5, floor(l), 1]]); kill(w, w.guards[0], 'kill'); expect(w.show).toMatchObject({ on: true, body: true }); const on = l.rooms.findIndex((r) => r.style === 'boards'); expect(w.lights[on]).toBe(false); run(w, BLACK + 0.2); expect(w.lights[on]).toBe(true); expect(w.show!.claps).toBe(1); kill(w, w.guards[1], 'kill'); expect(w.show!.on).toBe(false);
    const v = set(l, mid(l), floor(l)); noise(v, mid(l), floor(l) - 1, 60, 'shot'); expect(v.show!.on).toBe(true); noise(v, mid(l), floor(l) - 1, 60, 'shot'); expect(v.show!.on).toBe(false);
  });
  it('a tragedy: they were expecting the lot', () => { const l = find('tragedy'), w = set(l, mid(l), floor(l), [[mid(l) + 1.5, floor(l), 1], [mid(l) - 1.5, floor(l), 1]]); for (const g of w.guards) kill(w, g, 'kill'); expect(w.show).toMatchObject({ on: true, claps: 2 }); noise(w, mid(l), floor(l) - 1, 60, 'shot'); expect(w.show!.on).toBe(false); });
});
const at = (l: Level, i = 0) => l.show!.traps[i], hx = (l: Level) => (at(l).x0 + at(l).x1) / 2;
describe('trapdoors', () => {
  it('hold a man up until they don\u2019t', () => {
    const l = find('opera'), y = floor(l), w = set(l, at(l).x0 - 0.6, y, [[hx(l), y, 1]]); run(w, 0.5); expect(w.guards[0].y).toBeCloseTo(y); expect(targets(w).some((t) => t.kind === 'trap')).toBe(true); step(w, { ...N, use: ['trap', 0] }); run(w, 1.4); expect(w.guards[0].y).toBeCloseTo(y + H); expect(down(w.guards[0])).toBe(true);
    run(w, TRAP.open); expect(w.show!.traps[0]).toBeLessThan(0); expect(targets(w).some((t) => t.kind === 'trap')).toBe(false); run(w, TRAP.wind); expect(targets(w).some((t) => t.kind === 'trap')).toBe(true);
  });
  it('work on you as well, and from underneath', () => { const l = find('opera'), y = floor(l), w = set(l, hx(l), y); step(w, { ...N, use: ['trap', 0] }); run(w, 1.5); expect(w.hero.y).toBeCloseTo(y + H); const v = set(l, hx(l), y + H, [[hx(l), y, 1]]); step(v, { ...N, use: ['trap', 0] }); expect(v.show!.traps[0]).toBeGreaterThan(0); });
  it('stop you looking through them, and don\u2019t shut on anybody', () => { const l = find('opera'), y = floor(l), w = set(l, hx(l), y); w.hero.st = 'ground'; w.show!.traps[0] = 0.1; w.hero.y = w.hero.py = y + 0.4; w.hero.st = 'air'; step(w, N); expect(w.show!.traps[0]).toBeGreaterThan(0); const c = cloneWorld(w); step(c, N); c.show!.traps[0] = 9; expect(w.show!.traps[0]).not.toBe(9); });
  it('all go at once from the wings', () => { const l = find('opera', (q) => q.show!.traps.length > 1), s = l.show!, w = set(l, s.lever.x, s.lever.y); expect(targets(w).find((t) => t.kind === 'lever')?.label).toBe('All the trapdoors'); step(w, { ...N, use: ['lever', 0] }); expect(w.show!.traps.every((t) => t > 0)).toBe(true); });
});
describe('scenery', () => {
  it('comes down on whoever\u2019s under it, and takes you up', () => {
    let n = 0; for (const near of [(l: Level) => l.show!.lip.length === 1 && l.show!.stage.y1 === 0, (l: Level) => l.show!.lip.length === 2, (l: Level) => l.show!.stage.y1 < 0]) for (let i = 0; i < 3; i++) {
      let k = 0; const l = find(null, (q) => near(q) && q.show!.play !== 'mystery' && k++ === i), s = l.show!, f = s.flies[0], w = set(l, f.rope, s.rail.y, [[f.x, f.floor, 1]]); step(w, { ...N, use: ['fly', 0] }); expect(w.hero.st).toBe('zip'); run(w, 2.5); expect(w.guards[0].st, l.id).toBe('ko'); expect(w.hero.st, l.id).toBe('ground'); expect(w.hero.y, l.id).toBeCloseTo(s.rail.up); expect(w.show!.flies[0]).toMatchObject({ st: 2, y: f.floor }); expect(targets(w).some((t) => t.kind === 'fly' && t.id === 0)).toBe(false); if (s.flies.length > 1 && Math.abs(w.hero.x - s.flies[1].rope) < 2) { expect(targets(w).some((t) => t.kind === 'fly'), l.id).toBe(true); n++; }
    } expect(n).toBeGreaterThan(2);
  });
  it('doesn\u2019t care who you are', () => { const l = find('opera'), f = l.show!.flies[0], w = set(l, f.x, f.floor); w.show!.flies = w.show!.flies.map((q, i) => (i ? q : { ...q, st: 1 })); run(w, 2); expect(w.hero.wounds).toBe(1); });
});
it('seeing you in the stalls still counts, but he keeps it down', () => { const l = find('opera', (q) => q.show!.seats[0].x1 - q.show!.seats[0].x0 > 6 && q.show!.seats[0].y > 0), q = l.show!.seats[0], w = set(l, q.x0 + 1, q.y, [[q.x0 + 4, q.y, -1]]); expect(inView(w, w.hero.x, w.hero.y)).toBe(true); expect(onStage(w, w.hero)).toBe(false); spot(w, w.guards[0] as Guard); expect(w.stats.spotted).toBe(1); expect(w.show!.on).toBe(true); });
