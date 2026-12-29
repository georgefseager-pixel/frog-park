import { describe, expect, it } from 'vitest';
import { generate, newPlace } from '../src/sim/gen';
import { snags } from '../src/sim/cell';
import { spanAt, twist } from '../src/sim/level';
import { ALL_FOES, type FoeId } from '../src/sim/foes';
import { cloneWorld, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { HEAD, HIM, lecture, setting, TOO, TRAPS, turned } from '../src/sim/trap';
import { ALL_POWERS, type PowerId } from '../src/sim/powers';
import { CALLS, lock, newRun, rack, site, type Run } from '../src/sim/run';
import { obituary, twists } from '../src/sim/week';
import { headline, tally } from '../src/headline';
import { T } from '../src/sim/tuning';
const N: Cmd = { mx: 0, my: 0 }, dens = ['den-id0x-5', 'den-uofz-5'];
const at = (f: FoeId, code = dens[0], kit: PowerId[] = []) => newWorld(twist(generate(code), [`trap-${f}`]), kit, [], [], 0, [], 1);
const run = (w: World, s: number, c: Cmd | ((w: World) => Cmd) = N) => { const said: { g: number; text: string }[] = [], fx: string[] = []; for (let i = 0; i < s * 60 && !w.over; i++) { step(w, typeof c === 'function' ? c(w) : c); for (const e of w.ev) if (e.k === 'say') said.push(e); else if (e.k === 'fx') fx.push(e.name); } return { said, fx }; };
const mine = (w: World) => { while (lecture(w)) step(w, { ...N, hit: w.tick % 20 === 0 }); return w; }, clear = (w: World) => w.guards.forEach((g) => Object.assign(g, { st: 'ko', found: true, x: 900 }));
/** Wriggle, then go and stand by the door. */
const flee = (w: World): Cmd => { const L = w.lv.trap!; return w.hero.st === 'bound' ? { mx: 1, my: 0 } : { mx: Math.abs(L.lift - w.hero.x) < 0.2 ? 0 : Math.sign(L.lift - w.hero.x), my: 0 }; };
describe('what he\u2019s set up for you', () => {
  it('fits in every hideout, whichever way round it is, with somebody outside the door', () => {
    let l = 0, r = 0; for (let i = 0; i < 120; i++) { let k = i * 7919 + 13; const c = newPlace('den', 6, () => ((k = (k * 16807) % 2147483647) - 1) / 2147483646, []), v = twist(generate(c), [`trap-${ALL_FOES[i % ALL_FOES.length]}`]), q = v.trap!, s = setting(v), g = v.guards[0]; if (q.f > 0) l++; else r++; expect(snags(v), c).toEqual([]); expect(s.x0 < s.x && s.x < s.lift && s.lift < s.x1, c).toBe(true); expect(s.lift - s.x, c).toBeGreaterThan(2); expect(g.b - g.a, c).toBeGreaterThan(1); expect((g.x - (q.f > 0 ? q.x1 : q.x0)) * q.f, c).toBeGreaterThan(0); expect(spanAt(v, g.a, g.y), c).toBe(spanAt(v, g.b, g.y)); }
    expect(l).toBeGreaterThan(20); expect(r).toBeGreaterThan(20);
  });
  it('only in a hideout. The police haven\u2019t got one', () => { expect(twist(generate('cells-c0-5'), ['trap-lord']).trap).toBeUndefined(); expect(newWorld(generate('den-c0-5'), [], [], [], 0, [], 1).trap).toBeNull(); });
  for (const f of ALL_FOES) it(`${f}: says two things, starts it, goes to the lift, says one more, and he\u2019s gone`, () => {
    for (const d of dens) { const w = at(f, d), P = TRAPS[f], { said, fx } = run(w, 40, (q) => (lecture(q) ? { mx: 1, my: 0, leap: [3, -6] } : N)); expect(said.filter((e) => e.g <= HIM).map((e) => [e.g, e.text])).toEqual([[HIM, P.says[0]], [f === 'twins' ? TOO : HIM, P.says[1]], [HIM, P.bye]].filter((e) => e[1])); expect(fx.filter((n) => ['trapon', 'liftopen', 'liftshut', 'yours', 'trapend'].includes(n))).toEqual(['trapon', 'liftopen', 'liftshut', 'yours', 'trapend']); }
  });
  it('nothing you do counts until he\u2019s gone, and nobody looks in meanwhile', () => { for (const f of ALL_FOES) { const w = at(f, dens[1], ['blink', 'rewind']), c = w.check; let s = 0; for (; lecture(w) && s < 60 * 40; s++) { step(w, { mx: -1, my: 0, leap: [4, -6], pick: 'blink' }); expect([w.hero.st, w.hero.tie, w.over]).toEqual(['bound', 0, 0]); } expect(s, f).toBeGreaterThan(60 * 6); expect(s, f).toBeLessThan(60 * 17); expect(w.check).toBeCloseTo(c, 1); expect(w.trap!.k).toBeCloseTo(HEAD, 2); } });
  it('or tap, and he gets on with it', () => { for (const f of ALL_FOES) { const w = at(f); let s = 0; for (; lecture(w) && s < 6000; s++) step(w, { ...N, hit: s % 20 === 0 }); expect(s, f).toBeLessThan(60 * 4); expect([w.trap!.st, w.trap!.lift]).toEqual(['on', 0]); expect(w.trap!.k).toBeCloseTo(HEAD, 2); } });
  it('stay where you are and it gets you', () => { for (const f of ALL_FOES) for (const d of dens) { const w = mine(at(f, d)), { fx } = run(w, T.trap + 3); expect([f, w.over, w.hero.st, w.trap!.got]).toEqual([f, 1, 'dead', true]); expect(fx.indexOf('death')).toBeGreaterThanOrEqual(fx.indexOf('trapend')); expect(w.trap!.run).toBeGreaterThan(T.trap - 0.1); } });
  it('there\u2019s time to work the ropes loose and get out of the way of all of them', () => { for (const f of ALL_FOES) for (const d of dens) { const w = mine(at(f, d)); clear(w); const { fx } = run(w, T.trap + 4, f === 'whaler' ? (q) => (q.hero.st === 'bound' ? { mx: 1, my: 0 } : { mx: q.lv.trap!.f, my: 0 }) : flee); expect([f, w.over, w.trap!.st, w.trap!.got]).toEqual([f, 0, 'done', false]); expect(fx).toContain('freed'); expect(fx).toContain(f === 'whaler' ? 'drained' : 'trapend'); } });
  it('or jump, and snap them, with a second to spare', () => { for (const f of ALL_FOES) { if (f === 'whaler') continue; const w = mine(at(f)); clear(w); while (w.trap!.k < 0.93) step(w, N); const d = w.lv.trap!.f; step(w, { ...N, leap: [6 * d, -5] }); run(w, 4, { mx: d, my: 0 }); expect([f, w.over, w.trap!.st]).toEqual([f, 0, 'done']); } });
  it('the shark goes when the water does, and the water goes when the door opens', () => { const w = mine(at('whaler')); clear(w); expect(w.trap!.dry).toBe(false); const i = w.lv.doors.findIndex((d) => Math.abs(d.y - w.hero.y) < 0.2 && Math.abs(turned(w.lv, d.x) - setting(w.lv).x1) < 0.5); expect(i).toBeGreaterThanOrEqual(0); w.doors[i].open = true; const { fx } = run(w, T.trap + 3); expect(fx).toContain('drained'); expect([w.over, w.hero.st, w.trap!.st, w.trap!.dry]).toEqual([0, 'bound', 'done', true]); });
  it('a wall\u2019s a wall, and so are the bars. The laser hurts', () => {
    for (const d of dens) for (const f of ['lord', 'major', 'surgeon'] as FoeId[]) { const w = mine(at(f, d)); clear(w); Object.assign(w.hero, { st: 'ground', h: 1.7 }); const n = w.hero.wounds; for (let i = 0; i < 60 * 5; i++) { step(w, { mx: -w.lv.trap!.f, my: 0 }); if (f !== 'surgeon') expect(turned(w.lv, w.hero.x), f).toBeGreaterThan(setting(w.lv).x0 + 0.6); } expect([f, w.hero.wounds > n]).toEqual([f, f === 'surgeon']); if (f === 'surgeon') expect([w.over, w.trap!.got]).toEqual([1, true]); }
  });
  it('one of his own men under the piano counts as his own fault', () => { const w = mine(at('switch')); clear(w); Object.assign(w.hero, { st: 'ground', h: 1.7, x: w.lv.trap!.lift }); Object.assign(w.guards[1], { st: 'ko', x: w.lv.trap!.x, y: w.lv.trap!.y, px: w.lv.trap!.x, py: w.lv.trap!.y, top: w.lv.trap!.y, vy: 0, hp: 1 }); run(w, T.trap + 2); expect(w.guards[1].st).toBe('dead'); expect([w.stats.felled, w.guards[1].by]).toEqual([0, 0]); expect(w.over).toBe(0); });
  it('can\u2019t be got out of by rewinding past him, or broken by any power', () => { for (const k of ALL_POWERS) { const w = at(ALL_FOES[ALL_POWERS.indexOf(k) % 12], dens[ALL_POWERS.indexOf(k) % 2], [k]); mine(w); step(w, { ...N, pick: k }); step(w, { ...N, cast: [w.lv.trap!.f * 3, 0] }); run(w, 4, flee); expect([k, lecture(w), Number.isFinite(w.hero.x)]).toEqual([k, false, true]); } });
  it('copies of a world don\u2019t share it, and the same buttons give the same evening', () => { const w = at('lord'), a = cloneWorld(w); run(a, 14); expect([w.trap!.step, w.trap!.t]).toEqual([0, 0]); const go = () => { const v = at('major'); run(v, 30, (q) => (lecture(q) ? { ...N, hit: q.tick % 31 === 0 } : flee(q))); return JSON.stringify([v.trap, v.hero.x, v.hero.y, v.tick, v.over]); }; expect(go()).toBe(go()); });
  it('see him again, and he\u2019s got something to say about it. Once', () => { for (const f of ALL_FOES) { const w = newWorld(twist(generate(`${f}-ab2d-5`), [`back-${f}`]), [], [], [], 0, [], 3), h = w.hero, g = w.guards.find((o) => o.boss && !o.fake)!; expect(w.trap!.st, f).toBe('back'); h.inv = 1e9; const x = g.x + (g.f || 1) * 2.2; Object.assign(h, { x, px: x, y: g.y, py: g.y }); const { said } = run(w, 12); expect([f, w.trap!.st, said.filter((e) => e.text === TRAPS[f].back).length]).toEqual([f, 'told', TRAPS[f].back ? 1 : 0]); } });
});
describe('when it happens', () => {
  const week = (n: number): Run => ({ ...newRun(), done: Array.from({ length: n }, () => ({})) as Run['done'] }), put = (r: Run, where: 'cells' | 'den') => lock(r, where, 1, false, { kit: [], ups: [] } as never, () => 0.4);
  it('only if you\u2019re caught on the last night, by his lot, and only once', () => {
    for (let n = 0; n < CALLS; n++) for (const k of ['cells', 'den'] as const) { const r = week(n); put(r, k); const yes = k === 'den' && n === CALLS - 1; expect([n, k, !!r.cell!.trap, !!r.sore, rack(r)]).toEqual([n, k, yes, yes, yes ? [`trap-${r.foe}`] : []]); if (yes) { put(r, 'den'); expect(r.cell!.trap).toBeUndefined(); expect(rack(r)).toEqual([]); } }
  });
  it('he remembers, if you go back', () => { const r = week(CALLS - 1); expect(twists(r)).not.toContain(`back-${r.foe}`); r.sore = true; expect(twists(r)).toContain(`back-${r.foe}`); r.done.pop(); expect(twists(r)).not.toContain(`back-${r.foe}`); expect(site(week(CALLS - 1), `${r.foe}-ab2d-5`).sore).toBeUndefined(); });
  it('the papers have something for each of them, dead or alive', () => {
    const all: string[] = []; for (const f of ALL_FOES) { const r = { ...week(CALLS - 1), foe: f }; all.push(obituary(r, 'trap').join('|')); const w = mine(at(f)); clear(w); w.over = 2; all.push(headline(tally(w, 0, 0, 0)).join('|')); }
    expect(new Set(all).size).toBe(24); for (const t of all) for (const s of t.split('|')) { expect(s.length, s).toBeLessThan(48); expect(s, s).toMatch(/^[A-Z0-9]/); }
    for (const f of ALL_FOES) for (const s of [...TRAPS[f].says, TRAPS[f].bye, TRAPS[f].back]) expect(s.length, s).toBeLessThan(50);
  });
});
