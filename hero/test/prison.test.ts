import { describe, expect, it } from 'vitest';
import { generate } from '../src/sim/gen';
import { H, type Crime, type Level } from '../src/sim/level';
import { cloneWorld, down, free, goTo, lightAt, knockOut, newWorld, sees, spot, step, targets, under, use, type Cmd, type Guard, type World } from '../src/sim/sim';
import { headline, tally } from '../src/headline';
import { beamed, lampAt, SHUT, WARN } from '../src/sim/nick';
import { HELLO, lagOf, turnsOut } from '../src/sim/lags';
import { MILES } from '../src/sim/miles';
import { verdict } from '../src/sim/rep';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Cmd = N, each?: () => boolean | void) => { for (let i = 0; i < s * 60; i++) { step(w, c); if (each?.()) return; } };
const made: Level[] = [], nth = (i: number) => (made[i] ??= generate(`prison-${((i + 1) * 131 + 7).toString(36)}-${(i + 1) % 6}`));
const all = (ok: (l: Level) => boolean, n = 160): Level[] => Array.from({ length: n }, (_, i) => nth(i)).filter(ok), find = (ok: (l: Level) => boolean): Level => { for (let i = 0; i < 400; i++) if (ok(nth(i))) return nth(i); throw new Error('none'); };
/** Somebody we've decided about. */
let fixed: [number, Crime] | null = null;
/** Everybody out of it but these, and you put somewhere. The prisoners stay where they are. */
const set = (l: Level, x: number, y: number, men: [number, number, number][] = [], kit: never[] = []) => {
  const w = newWorld(l, kit); if (fixed) { w.mob!.lags.find((q) => q.cell === fixed![0])!.crime = fixed[1]; fixed = null; } const keep = w.guards.filter((g) => !g.cop && !g.boss && !g.tail && g.kind === 'gun').slice(0, men.length); w.cops = null; w.shift = []; w.meets = []; if (keep.length < men.length) throw new Error('short of men');
  for (const g of w.guards) if (!g.tail && !keep.includes(g)) Object.assign(g, { st: 'dead', x: -900, y: 900, found: true }); keep.forEach((g, i) => { const [X, Y, f] = men[i]; Object.assign(g, { x: X, px: X, y: Y, py: Y, top: Y, homeY: Y, a: X, b: X, f, wait: 99, waitT: 99, helm: false }); });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground' }); return { w, men: keep };
};
const has = (w: World, kind: string) => targets(w).find((t) => t.kind === kind), said = (w: World, l: string[]) => () => { for (const e of w.ev) if (e.k === 'say') l.push(e.text); };
/** Room to stand each side of a gate. */
const span = (l: Level, x: number, y: number) => l.spans.find((s) => Math.abs(s.y - y) < 0.1 && x > s.x0 && x < s.x1)!;
const gated = (l: Level, i = 0, d = 3) => { const g = l.nick!.gates[i], s = g && span(l, g.x, g.y); return !!g && g.x - s.x0 > d && s.x1 - g.x > d && !l.doors.some((q) => Math.abs(q.y - g.y) < 0.1 && Math.abs(q.x - g.x) < d); };
const pull = (w: World, i = 0) => { const q = w.lv.nick!.alarms[i]; Object.assign(w.hero, { x: q.x, px: q.x, y: q.y, py: q.y, peak: q.y, st: 'ground' }); const t = has(w, 'alarm'); expect(t).toBeTruthy(); use(w, 'alarm', t!.id); };

describe('a lockdown', () => {
  it('starts with a warning, and then every gate comes down, stays down and goes up again', () => {
    const l = find((q) => gated(q) && q.nick!.alarms.length > 0), { w } = set(l, 0, 0), spans = w.lv.spans.length, g = l.nick!.gates[0]; pull(w); expect(w.nick!.st).toBe(1); run(w, WARN * 0.8); expect(w.nick!.down).toBe(0); run(w, 1); expect(w.nick!.st).toBe(3); expect(w.nick!.down).toBe(1);
    expect(w.cars.filter((q) => q.k === 'gate')).toHaveLength(l.nick!.gates.length); expect(free(w, g.x, g.y - 0.01, 1.7)).toBe(false); expect(w.lv.spans.length).toBe(spans + l.nick!.gates.length); expect(has(w, 'alarm')).toBeFalsy();
    run(w, SHUT + 2); expect(w.nick!.st).toBe(0); expect(w.lv.spans.length).toBe(spans); expect(w.lv.spans.map((s) => [s.y, s.x0, s.x1])).toEqual(l.spans.map((s) => [s.y, s.x0, s.x1])); expect(free(w, g.x, g.y - 0.01, 1.7)).toBe(true); run(w, 11); pull(w);
  });
  it('knocks out a man who\u2019s standing under one, and pushes him to one side', () => {
    const l = find((q) => gated(q) && q.nick!.alarms.length > 0), g = l.nick!.gates[0], { w, men: [m] } = set(l, 0, 0, [[g.x + 0.1, g.y, 1]]); w.hero.x = 0; pull(w); m.waitT = 99; for (let i = 0; i < 130; i++) { if (w.nick!.st < 2) Object.assign(m, { x: g.x + 0.1, y: g.y, st: 'calm' }); step(w, N); } expect(down(m)).toBe(true); expect(Math.abs(m.x - g.x)).toBeGreaterThan(0.3); expect(m.put).toBe(2);
  });
  it('isn\u2019t your doing if you didn\u2019t pull it', () => {
    const l = find((q) => gated(q)), g = l.nick!.gates[0], { w, men: [m] } = set(l, l.start.x, l.start.y, [[g.x, g.y, 1]]); w.titles = ['pacifist']; w.nick!.st = 1; w.nick!.by = 3; run(w, WARN + 0.4, N, () => { if (w.nick!.st < 2) Object.assign(m, { x: g.x, st: 'calm' }); }); expect(down(m)).toBe(true); expect(m.put).toBe(0); expect(w.titles).toContain('pacifist');
  });
  it('hurts you as well, but not if you can go through bars', () => {
    const l = find((q) => gated(q)), g = l.nick!.gates[0]; for (const tiny of [false, true]) { const { w } = set(l, g.x, g.y); w.hero.tiny = tiny ? 20 : 0; w.nick!.st = 1; run(w, WARN + 0.5); expect(w.hero.wounds).toBe(tiny ? 0 : 1); if (tiny) { Object.assign(w.hero, { x: g.x - 1, st: 'ground' }); run(w, 1.2, { mx: 1, my: 0 }); expect(w.hero.x).toBeGreaterThan(g.x + 0.3); } else { const side = Math.sign(w.hero.x - g.x); run(w, 1.5, { mx: -side, my: 0 }); expect(Math.sign(w.hero.x - g.x)).toBe(side); } }
  });
  it('keeps him off you, but he can see through it', () => {
    const l = find((q) => gated(q, 0, 4)), g = l.nick!.gates[0], { w, men: [m] } = set(l, g.x - 2.5, g.y, [[g.x + 2.5, g.y, -1]]); w.nick!.st = 2; run(w, 0.4); m.kind = 'thug'; m.bare = true; w.lights = w.lights.map(() => true); expect(sees(w, m)).toBeGreaterThan(0); w.hero.inv = 99; spot(w, m); run(w, 5); expect(m.x).toBeGreaterThan(g.x + 0.2); expect(w.hero.wounds).toBe(0);
  });
  it('is what a man does about you if there\u2019s a handle near him, unless you get to him first', () => {
    const fits = (q: Level, a: { x: number; y: number }) => { const s = span(q, a.x, a.y); return !!s && a.x - 8.5 > s.x0 && !q.doors.some((d) => Math.abs(d.y - a.y) < 0.1 && d.x > a.x - 9 && d.x < a.x + 0.5); }, l = find((q) => q.nick!.gates.length > 0 && q.nick!.alarms.some((a) => fits(q, a))), a = l.nick!.alarms.find((q) => fits(l, q))!;
    for (const stop of [false, true]) { const { w, men: [m] } = set(l, a.x - 8, a.y, [[a.x - 3, a.y, -1]]); w.lights = w.lights.map(() => true); w.hero.inv = 99; spot(w, m); let keen = false; run(w, 4, N, () => { keen ||= w.nick!.keen === m.id; if (stop && w.nick!.keen === m.id) { Object.assign(m, { st: 'ko', t: 0 }); } return w.nick!.st > 0; }); expect(keen).toBe(true); expect(w.nick!.st > 0).toBe(!stop); if (!stop) expect(w.nick!.by).toBe(m.id); }
  });
  it('can\u2019t happen without any electricity, and stops if it goes off', () => {
    const l = find((q) => gated(q) && q.nick!.alarms.length > 0), { w } = set(l, 0, 0); pull(w); run(w, 3); expect(w.nick!.st).toBe(3); w.blown = w.blown.map(() => 30); run(w, 2); expect(w.nick!.st).toBe(0); w.nick!.cd = 0; expect(has(w, 'alarm')).toBeFalsy();
  });
  it('doesn\u2019t stop somebody strong enough to bend it', () => {
    const l = find((q) => gated(q, 0, 4)), g = l.nick!.gates[0], { w } = set(l, g.x - 2.4, g.y, [], ['force'] as never[]); w.nick!.st = 2; run(w, 0.4); Object.assign(w.hero, { st: 'air', vx: 11, vy: -1, y: g.y - 0.6, mighty: 1, leapt: true }); run(w, 0.6); expect(w.nick!.bent[0]).toBe(true); expect(w.hero.x).toBeGreaterThan(g.x); expect(w.lv.spans.some((s) => Math.abs(s.y - g.y) < 0.1 && s.x0 < g.x && s.x1 > g.x)).toBe(true);
  });
  it('leaves a forecast alone', () => { const l = find((q) => gated(q) && q.nick!.alarms.length > 0), { w } = set(l, 0, 0); pull(w); run(w, 3); const c = cloneWorld(w), t = w.nick!.t; for (let i = 0; i < 60; i++) step(c, N); expect(w.nick!.t).toBe(t); expect(w.nick!.down).toBe(1); });
});

/** A prison with one of those in it, on a floor with room on it. */
const inside = (who: Crime, d = 3) => find((l) => l.nick!.cells.some((c) => { void who; const s = c.who && span(l, c.x, c.y); return s && c.x - s.x0 > d && s.x1 - c.x > d && !l.nick!.gates.some((g) => Math.abs(g.y - c.y) < 0.1 && Math.abs(g.x - c.x) < 1) && !l.doors.some((q) => Math.abs(q.y - c.y) < 0.1 && q.x > c.x && q.x < c.x + d + 0.5); }));
/** Whoever's in there, and what he'll turn out to be: nobody can tell from outside. */
const cell = (l: Level, who: Crime) => { const at = (d: number) => l.nick!.cells.find((o) => { const s = o.who && span(l, o.x, o.y); return s && o.x - s.x0 > d && s.x1 - o.x > d && !l.nick!.gates.some((g) => Math.abs(g.y - o.y) < 0.1 && Math.abs(g.x - o.x) < 1) && !l.doors.some((q) => Math.abs(q.y - o.y) < 0.1 && q.x > o.x && q.x < o.x + d + 0.5); }), c = (at(4) ?? at(3))!; fixed = [l.nick!.cells.indexOf(c), who]; return c; }, lag = (w: World, who: Crime): Guard => w.guards[w.mob!.lags.find((q) => q.crime === who)!.id];
const open = (w: World) => { const t = has(w, 'cell'); expect(t?.label).toBe('Let him out'); use(w, 'cell', t!.id); };
describe('the prisoners', () => {
  it('have a word with you when you go past, once', () => { const l = inside('fraud'), c = cell(l, 'fraud'), { w } = set(l, c.x + 0.4, c.y), out: string[] = []; run(w, 6, N, said(w, out)); expect(out).toHaveLength(1); expect(HELLO).toContain(out[0]); });
  it('hit whoever\u2019s nearest, if that\u2019s what they\u2019re in for, and it isn\u2019t held against you', () => {
    const l = inside('assault', 4), c = cell(l, 'assault'), { w, men: [m] } = set(l, c.x, c.y, [[c.x + 3, c.y, 1]]); w.titles = ['pacifist']; open(w); run(w, 4, N, () => down(m)); expect(m.st).toBe('ko'); expect(m.put).toBe(0); expect(w.titles).toContain('pacifist');
  });
  it('and then have a go at you, once', () => { const l = inside('assault', 4), c = cell(l, 'assault'), { w } = set(l, c.x, c.y), out: string[] = []; open(w); run(w, 5, N, said(w, out)); expect(out).toContain('You put me in here.'); expect(w.hero.wounds).toBe(1); expect(out).toContain('We\u2019re even.'); });
  it('get shot at by the gang, and can only take so much of it', () => { const l = inside('assault', 4), c = cell(l, 'assault'), { w, men } = set(l, c.x, c.y, [[c.x + 3, c.y, -1]]); w.hero.hid = 99; open(w); const g = lag(w, 'assault'), q = lagOf(w, g)!; let hits = 0; run(w, 6, N, () => { hits = Math.max(hits, 3 - q.hp); }); expect(hits > 0 || down(men[0])).toBe(true); });
  it('talk a man out of his gun', () => {
    const l = inside('fraud', 4), c = cell(l, 'fraud'), { w, men: [m] } = set(l, c.x, c.y, [[c.x + 3, c.y, 1]]), out: string[] = []; w.hero.hid = 99; open(w); run(w, 14, N, said(w, out)); expect(m.kind).toBe('thug'); expect(m.bare).toBe(true); expect(upright(m)).toBe(true); expect(out).toContain('Hang on. Where\u2019s my gun?'); expect(w.stats.disarmed).toBe(0);
  });
  it('don\u2019t let him look at anything else in the meantime', () => { const l = inside('fraud', 4), c = cell(l, 'fraud'), { w, men: [m] } = set(l, c.x, c.y, [[c.x + 3, c.y, 1]]); w.hero.hid = 99; open(w); run(w, 6, N, () => w.mob!.con !== null && w.mob!.con.t > 0.3); expect(w.mob!.con?.man).toBe(m.id); w.hero.hid = 0; w.lights = w.lights.map(() => true); run(w, 2); expect(m.st).toBe('calm'); expect(w.stats.spotted).toBe(0); });
  it('run for it', () => { const l = inside('escape'), c = cell(l, 'escape'), { w } = set(l, c.x, c.y); open(w); run(w, 40, N, () => w.mob!.free > 0); expect(w.mob!.free).toBe(1); run(w, 2); expect(lag(w, 'escape').st).toBe('away'); });
  it('tell somebody where you are, and go home', () => {
    const l = inside('informing', 4), c = cell(l, 'informing'), { w, men: [m] } = set(l, c.x, c.y, [[c.x + 3.5, c.y, 1]]), out: string[] = []; w.hero.hid = 99; open(w); run(w, 4, N, said(w, out)); expect(out).toContain('He\u2019s in here. I\u2019ll show you.'); expect(m.wary).toBe(1); run(w, 14); expect(w.mob!.lags.find((q) => q.crime === 'informing')!.st).toBe('in');
  });
  it('won\u2019t come out, some of them', () => { const l = inside('stay'), c = cell(l, 'stay'), { w } = set(l, c.x, c.y), out: string[] = []; open(w); run(w, 1, N, said(w, out)); expect(w.mob!.lags.find((q) => q.crime === 'stay')!.st).toBe('in'); expect(has(w, 'cell')).toBeFalsy(); });
  it('are nobody you\u2019d want to meet, one of them', () => {
    const l = inside('quiet', 4), c = cell(l, 'quiet'), { w, men: [m] } = set(l, c.x, c.y, [[c.x + 4, c.y, -1]]), out: string[] = []; w.hero.hid = 99; open(w); let ran = false, kind = m.kind; run(w, 5, N, () => { said(w, out)(); ran ||= m.boo > 0; }); expect(ran).toBe(true); expect(m.kind).toBe(kind); expect(w.stats.disarmed).toBe(0); expect(out.some((s) => /HIM|No\. No|Who opened|Put him back/.test(s))).toBe(true); run(w, 90, N, () => w.mob!.free > 0); expect(w.mob!.free).toBe(1); expect(w.hero.wounds).toBe(0);
  });
  it('all come out at once, if you find the lever', () => { const l = find((q) => !!q.nick!.panel && q.nick!.cells.filter((c) => c.who).length >= 5), p = l.nick!.panel!, { w } = set(l, p.x, p.y); const t = has(w, 'cells'); expect(t).toBeTruthy(); use(w, 'cells', 0); expect(w.mob!.lags.every((q) => (q.crime === 'stay' ? q.st === 'in' : q.st === 'out'))).toBe(true); expect(w.nick!.riot).toBe(true); expect(MILES.open.call!(tally(w, 0, 0, 0))).toBe(true); expect(MILES.open.call!(tally(newWorld(l), 0, 0, 0))).toBe(false); run(w, 0.5); expect(has(w, 'cells')).toBeFalsy(); });
  it('cost you a bit of your good name, one point each, unless he won\u2019t come out', () => {
    const l = find((q) => q.nick!.cells.filter((c) => c.who).length >= 4), w = newWorld(l), all = w.mob!.lags, bits = () => verdict(tally(w, 0, 0, 0)).filter(([q]) => /risoner/.test(q)), door = (i: number) => { const c = l.nick!.cells[all[i].cell]; Object.assign(w.hero, { x: c.x, px: c.x, y: c.y, py: c.y, peak: c.y, st: 'ground' }); use(w, 'cell', all[i].id); }; all.forEach((q, i) => (q.crime = i ? 'escape' : 'stay')); expect(bits()).toEqual([]);
    door(0); expect(bits()).toEqual([]); door(1); expect(bits()).toEqual([['Prisoner freed', -1]]); door(2); expect(bits()).toEqual([['2 prisoners freed', -2]]); knockOut(w, w.guards[all[1].id], false); expect(bits()).toEqual([['2 prisoners freed', -2]]);
    const p = newWorld(find((q) => !!q.nick!.panel && q.nick!.cells.filter((c) => c.who).length >= 5)); p.mob!.lags.forEach((q) => (q.crime = 'fraud')); const at = p.lv.nick!.panel!; Object.assign(p.hero, { x: at.x, px: at.x, y: at.y, py: at.y, peak: at.y, st: 'ground' }); use(p, 'cells', 0); const n = p.mob!.lags.length; expect(verdict(tally(p, 0, 0, 0))).toContainEqual([`${n} prisoners freed`, -n]);
    all[3].crime = 'informing'; door(3); expect(bits()).toEqual([['3 prisoners freed', -3]]); all[3].st = 'in'; all[3].done = 1; expect(bits()).toEqual([['2 prisoners freed', -2]]); // gone back in and shut the door
    const m = newWorld(l, ['mate'] as never[]); expect(tally(m, 0, 0, 0).loosed).toBeUndefined();
  });
  it('are a riot if you let out every one of them, however long it takes you', () => { const l = find((q) => q.nick!.cells.filter((c) => c.who).length >= 4), w = newWorld(l), all = w.mob!.lags; all.forEach((q, i) => { expect(w.nick!.riot).toBe(false); const c = l.nick!.cells[q.cell]; Object.assign(w.hero, { x: c.x, px: c.x, y: c.y, py: c.y, peak: c.y, st: 'ground' }); use(w, 'cell', q.id); expect(w.nick!.riot).toBe(i === all.length - 1); }); expect(w.nick!.thrown).toBe(false); expect(MILES.open.call!(tally(w, 0, 0, 0))).toBe(true); });
  it('are in nearly every prison, three or more as a rule', () => { const n = Array.from({ length: 160 }, (_, i) => nth(i).nick!.cells.filter((c) => c.who).length); expect(n.filter((q) => !q).length).toBeLessThan(6); expect(n.filter((q) => q > 2).length).toBeGreaterThan(115); });
  it('don\u2019t include somebody you know from another one', () => { const l = find((q) => !!q.nick!.panel && q.nick!.cells.filter((c) => c.who).length >= 5), w = newWorld(l, ['mate']), p = l.nick!.panel!; Object.assign(w.hero, { x: p.x, px: p.x, y: p.y, py: p.y, peak: p.y, st: 'ground' }); expect(w.mob!.lags.filter((q) => q.cell < 0)).toHaveLength(4); use(w, 'cells', 0); expect(w.mob!.lags.every((q) => (q.cell < 0 ? q.st === 'in' && !q.crime : !!q.crime))).toBe(true); });
  it('could turn out to be anybody, and it\u2019s different every time', () => {
    const l = find((q) => q.nick!.cells.filter((c) => c.who).length >= 5), seen: Record<string, number> = {}, N1 = 900; for (let i = 0; i < N1; i++) { const w = newWorld(l); w.tick = 100 + i * 7; const k = turnsOut(w, w.mob!.lags[0]); seen[k] = (seen[k] ?? 0) + 1; const v = cloneWorld(w); expect(turnsOut(v, v.mob!.lags[0])).toBe(turnsOut(w, w.mob!.lags[0])); }
    const share = (k: Crime) => (seen[k] ?? 0) / N1; for (const [k, p] of [['assault', 0.3], ['fraud', 0.22], ['escape', 0.18], ['informing', 0.12], ['stay', 0.1], ['quiet', 0.08]] as [Crime, number][]) expect([k, Math.abs(share(k) - p) < 0.05]).toEqual([k, true]);
    for (let i = 0; i < 60; i++) { const w = newWorld(l); w.tick = 50 + i * 31; for (const q of w.mob!.lags) q.crime = turnsOut(w, q); for (const k of ['informing', 'stay', 'quiet']) expect(w.mob!.lags.filter((q) => q.crime === k).length).toBeLessThan(2); expect(new Set(w.mob!.lags.map((q) => q.crime)).size).toBeGreaterThan(1); }
  });
  it('doesn\u2019t show, from outside', () => { const l = find((q) => q.nick!.cells.filter((c) => c.who).length >= 4), w = newWorld(l); expect(w.mob!.lags.every((q) => q.crime === null)).toBe(true); expect(new Set(w.mob!.lags.map((q) => q.wear)).size).toBeGreaterThan(3); });
  it('aren\u2019t offered to you as somebody to hit, unless they\u2019re telling on you or after you', () => {
    for (const [who, yes] of [['fraud', false], ['escape', false], ['informing', true]] as const) { const l = inside(who, 4), c = cell(l, who), { w } = set(l, c.x, c.y, [[c.x + 3.4, c.y, 1]]); w.hero.hid = 99; open(w); run(w, 0.3); const g = lag(w, who); expect(upright(g)).toBe(true); expect(targets(w).some((t) => t.kind === 'guard' && t.id === g.id)).toBe(yes); }
    const l = inside('assault', 4), c = cell(l, 'assault'), { w } = set(l, c.x, c.y); open(w); const g = lag(w, 'assault'), on = () => targets(w).some((t) => t.kind === 'guard' && t.id === g.id); run(w, 0.3); expect(on()).toBe(false); let ever = false; run(w, 3, N, () => { ever ||= on(); }); expect(ever).toBe(true);
  });
  it('can be let out by a ghost', () => {
    const l = inside('fraud'), c = cell(l, 'fraud'), { w } = set(l, c.x + 1.5, c.y, [], ['soul'] as never[]); step(w, { ...N, pick: 'soul' }); run(w, 0.4); expect(w.hero.soul).toBeTruthy(); Object.assign(w.hero.soul!, { x: c.x, y: c.y - 0.9 }); const t = has(w, 'cell'); expect(t?.label).toBe('Let him out'); step(w, { ...N, use: ['cell', t!.id] }); run(w, 0.5); expect(w.mob!.lags.find((q) => q.crime === 'fraud')!.st).toBe('out');
  });
  it('don\u2019t count towards the job', () => { const l = inside('assault'), { w } = set(l, l.start.x, l.start.y); run(w, 0.2); expect(w.mob!.lags.length).toBeGreaterThan(0); expect(w.guards.filter((g) => g.tail).every((g) => g.st === 'away')).toBe(true); });
});
const upright = (g: Guard) => !down(g) && g.st !== 'away';

/** Nothing over it for a couple of floors. */
const high = (l: Level, o: { x0: number; x1: number; y: number }) => o.x1 - o.x0 > 2.4 && !l.solids.some((s) => s.k === 'slab' && s.x0 < o.x1 && s.x1 > o.x0 && s.y1 < o.y - 0.2 && s.y0 > o.y - 5);
describe('the rest of it', () => {
  it('has nets that bounce, and save whoever lands on them', () => {
    const l = find((q) => q.nick!.nets.some((o) => high(q, o))), o = l.nick!.nets.find((q) => high(l, q))!, x = (o.x0 + o.x1) / 2, { w, men: [m] } = set(l, l.start.x, l.start.y, [[x, o.y - 2.6, 1]]); m.top = m.y; let boing = false; run(w, 5, N, () => { boing ||= w.ev.some((e) => e.k === 'fx' && e.name === 'boing'); }); expect(boing).toBe(true); expect(upright(m)).toBe(true); expect(Math.abs(m.y - o.y)).toBeLessThan(0.5);
    Object.assign(w.hero, { x, y: o.y - 2.5, peak: o.y - 2.5, st: 'air', vx: 0, vy: 3 }); boing = false; m.x = -900; run(w, 1, N, () => { boing ||= w.ev.some((e) => e.k === 'fx' && e.name === 'boing'); }); expect(boing).toBe(true); expect(under(w, x, o.y)).toBe(true);
  });
  it('and you can drop one on a man', () => {
    const l = find((q) => q.nick!.nets.some((o) => Math.abs(o.y + H - 0.1) < 0.05 && !q.stairs.some((s) => Math.min(s.x0, s.x1) < o.x1 && Math.max(s.x0, s.x1) > o.x0 && s.y0 === 0) && q.spans.some((s) => Math.abs(s.y + H) < 0.1 && Math.abs(s.x1 + 0.3 - o.x0) < 0.4))), i = l.nick!.nets.findIndex((o) => Math.abs(o.y + H - 0.1) < 0.05), o = l.nick!.nets[i];
    const { w, men: [m] } = set(l, o.x0 - 0.5, -H, [[(o.x0 + o.x1) / 2, 0, 1]]); w.hero.hid = 9; const t = has(w, 'net'); expect(t?.label).toBe('Cut the net down'); use(w, 'net', t!.id); expect(m.st).toBe('stun'); expect(m.web).toBeGreaterThan(5); expect(w.cars.some((q) => q.k === 'net')).toBe(l.nick!.nets.length > 1); expect(under(w, (o.x0 + o.x1) / 2, o.y)).toBe(false);
  });
  it('has a searchlight that gives you away', () => {
    const l = find((q) => !!q.nick!.lamp), { w } = set(l, l.start.x, l.start.y); const q = l.nick!.lamp!, v = newWorld(l); v.cops = null; for (const g of v.guards) if (g.id !== q.man && !g.tail) Object.assign(g, { st: 'dead', x: -900, y: 900, found: true }); w.lights = w.lights.map(() => false); v.lights = v.lights.map(() => false);
    let lit = 0, sides = new Set<number>(); run(v, 20, N, () => { sides.add(v.nick!.side); for (const s of v.lv.spans) for (let x = s.x0; x < s.x1; x += 1) if (beamed(v, x, s.y - 0.9)) { lit++; if (lit === 1) expect(lightAt(v, x, s.y)).toBe('lit'); } }); expect(lit).toBeGreaterThan(50); expect(sides.size).toBe(2);
    v.nick!.dark = 0; v.nick!.a = q.lo; const a = lampAt(v); let hit = false; for (let k = q.lo; k < q.hi && !hit; k += 0.02) { v.nick!.a = k; for (const s of v.lv.spans) for (let x = s.x0; x < s.x1; x += 0.5) if (!hit && Math.hypot(x - a.x, s.y - a.y) > 3 && beamed(v, x, s.y - 1)) { hit = true; Object.assign(v.hero, { x, px: x, y: s.y, py: s.y, st: 'ground' }); } } expect(hit).toBe(true); const at = v.nick!.a, X = v.hero.x; run(v, 1.2, N, () => { v.nick!.a = at; Object.assign(v.hero, { x: X, inv: 9 }); return v.nick!.st > 0; }); expect(v.nick!.st).toBe(1); expect(v.guards[q.man].st).toBe('fight');
  });
  it('if you stand about in it', () => {
    let caught = 0, n = 0; for (const l of all((q) => !!q.nick!.lamp, 60)) { const q = l.nick!.lamp!, { w } = set(l, l.start.x, l.start.y), g = w.guards[q.man]; Object.assign(g, { st: 'calm', ...{ x: q.at.x, px: q.at.x, y: q.at.y, py: q.at.y, top: q.at.y }, found: false }); const side = w.nick!.side, a = lampAt(w), x = a.x + side * 5, s = l.spans.find((o) => Math.abs(o.y) < 0.1 && x > o.x0 + 1 && x < o.x1 - 1); if (!s || !free(w, x, -0.01, 1.7)) continue;
      Object.assign(w.hero, { x, px: x, y: 0, py: 0, peak: 0 }); w.nick!.a = q.lo; let lit = false; run(w, 8, N, () => { lit ||= beamed(w, x, -1); return g.st === 'fight'; }); if (!lit) continue; n++; if (g.st === 'fight') caught++; }
    expect(n).toBeGreaterThan(5); expect(caught).toBe(n);
  });
  it('which stops where it is when there\u2019s nobody working it, and has a switch', () => { const l = find((q) => !!q.nick!.lamp), q = l.nick!.lamp!, { w } = set(l, q.at.x, q.at.y); w.nick!.dark = 0; const a = w.nick!.a; run(w, 1); expect(w.nick!.a).toBe(a); const t = has(w, 'beam'); expect(t?.label).toBe('Searchlight off'); use(w, 'beam', 0); expect(w.nick!.on).toBe(false); });
  it('has a tunnel that goes both ways', () => {
    for (const l of all((q) => !!q.nick!.dig, 60)) { const d = l.nick!.dig!, e = d[d.length - 1], { w } = set(l, d[0].x, d[0].y); use(w, 'dig', 0); expect(w.hero.st).toBe('zip'); run(w, 12, N, () => w.hero.st !== 'zip'); expect(w.hero.st).toBe('ground'); expect(Math.hypot(w.hero.x - e.x, w.hero.y - e.y)).toBeLessThan(0.3); use(w, 'dig', 1); run(w, 12, N, () => w.hero.st !== 'zip'); expect(w.hero.st).toBe('ground'); expect(Math.hypot(w.hero.x - d[0].x, w.hero.y - d[0].y)).toBeLessThan(0.3); }
  });
  it('has a laundry chute, for you or for somebody who\u2019s asleep', () => {
    const l = find((q) => !!q.nick!.chute), [a, b] = l.nick!.chute!, { w, men: [m] } = set(l, a.x, a.y, [[a.x + 0.5, a.y, 1]]); m.st = 'ko'; expect(has(w, 'chute')?.label).toBe('Send him down'); use(w, 'chute', 1); expect(Math.hypot(m.x - b.x, m.y - b.y)).toBeLessThan(0.1); run(w, 0.5); expect(has(w, 'chute')?.label).toBe('Down the chute'); use(w, 'chute', 0); run(w, 4, N, () => w.hero.st !== 'zip'); expect(w.hero.st).toBe('ground'); expect(Math.hypot(w.hero.x - b.x, w.hero.y - b.y)).toBeLessThan(0.3); expect(m.st).toBe('ko');
  });
});
describe('the paper', () => {
  it('has something to say about whoever got out', () => {
    const l = find((q) => q.goal!.k === 'clear'), { w } = set(l, l.start.x, l.start.y), t = tally(w, 0, 0, 0); expect(t.nick).toEqual({ free: 0, riot: false, flat: 0, quiet: false }); const q = { ...t, up: 0, ko: t.men, dead: 0, left: false, spotted: 1 };
    expect(headline({ ...q, nick: { free: 3, riot: true, flat: 0, quiet: false } })[0]).toBe(`Riot at ${l.place}`); expect(headline({ ...q, nick: { free: 1, riot: false, flat: 0, quiet: true } })[0]).toBe('Wrong man let out'); expect(headline({ ...q, nick: { free: 1, riot: false, flat: 0, quiet: false } })[0]).toBe(`One prisoner missing from ${l.place}`);
  });
});
void goTo;
