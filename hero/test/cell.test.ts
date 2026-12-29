import { describe, expect, it } from 'vitest';
import { generate, isCode, newCode } from '../src/sim/gen';
import { JAILS, snags, type Jail } from '../src/sim/cell';
import { ALL_POWERS, AMMO, type PowerId } from '../src/sim/powers';
import { targets, SLIPS, down, newWorld, route, spanOf, step, type Cmd, type World } from '../src/sim/sim';
import { firsts, lock, newRun, rewards, seized, take } from '../src/sim/run';
import { TAKEN } from '../src/sim/ease';
import { headline, tally } from '../src/headline';
const N = { mx: 0, my: 0 }, wake = (k: Jail, i = 0, n = 2, kit: [] = [], wounds = 1) => newWorld(generate(`${k}-c${i}-${n}`), kit, [], [], 0, [], wounds);
const run = (w: World, s: number, c: Cmd = N) => { const said: string[] = []; for (let i = 0; i < s * 60 && !w.over; i++) { step(w, c); for (const e of w.ev) if (e.k === 'say') said.push(e.text); } return said; }, out = (w: World) => w.guards.forEach((g) => Object.assign(g, { st: 'ko', found: true, x: 900 }));
/** Walk to the street, taking the stairs. */
function walk(w: World) {
  const h = w.hero, e = w.lv.exits[0]; for (let i = 0; i < 60 * 150 && !w.over; i++) { const a = spanOf(w, h.x, h.y), b = spanOf(w, e.x, e.y), r = route(w, a, b); let c: Cmd = { mx: 0, my: 0 }; if (h.st === 'bound') c = { mx: 1, my: 0 }; else if (h.st === 'ground') { const s = r && w.lv.stairs[r.stair], x = s ? (r!.dir > 0 ? s.x0 : s.x1) : e.x + Math.sign(e.x) * 3; c = s && Math.abs(x - h.x) < 0.5 ? { mx: 0, my: r!.dir > 0 ? -1 : 1 } : { mx: Math.sign(x - h.x), my: 0 }; } step(w, c); } return w;
}
describe('places to wake up', () => {
  for (const k of JAILS) it(`${k}: nothing wrong with any of them, and there's always a way to walk out`, () => {
    for (let i = 0; i < 60; i++) { const c = `${k}-w${i}-${i % 6}`; expect(isCode(c)).toBe(true); const l = generate(c); expect(snags(l), c).toEqual([]); expect(l.panes.filter((p) => !p.flat).length).toBeLessThan(5); if (i < 24) { const w = newWorld(l, [], [], [], 0, [], 1); out(w); expect(walk(w).over, c).toBe(2); } }
  });
});
describe('tied to a chair', () => {
  it('work the ropes loose: quietly, a bit at a time', () => { const w = wake('den'); out(w); expect(w.hero.st).toBe('bound'); run(w, 1.5, { mx: 1, my: 0 }); expect(w.hero.st).toBe('bound'); run(w, 2); expect(w.hero.tie).toBeGreaterThan(0.4); run(w, 1.7, { mx: 1, my: 0 }); expect(w.hero.st).toBe('ground'); expect(w.stats.noise).toBeLessThan(4); });
  it('not while he\u2019s watching', () => { const w = wake('den'), g = w.guards[0], d = Math.sign(g.x - w.hero.x); Object.assign(g, { x: w.hero.x + d * 4, f: -d, waitT: 99 }); const s = run(w, 1, { mx: 1, my: 0 }); expect(s.some((t) => /still|Hands|see you/.test(t))).toBe(true); expect([w.hero.st, w.hero.tie, g.st, w.stats.spotted]).toEqual(['bound', 0, 'calm', 0]); });
  it('or use a power that would do it. The rest are no help', () => {
    const go = (k: PowerId, ups: string[] = []) => { const w = newWorld(generate('den-c0-2'), [k], ups, [], 0, [], 1); out(w); step(w, { ...N, pick: k }); return w; };
    for (const k of ALL_POWERS) { const w = go(k), how = SLIPS[k]; expect([k, w.hero.st]).toEqual([k, how === 'go' || how === 'cut' ? 'ground' : 'bound']); const n = AMMO[k]; if (how === 'cut' && n) expect([k, w.hero.ammo[k]]).toEqual([k, n - 1]); if (!how && n) expect([k, w.hero.ammo[k]]).toEqual([k, n]); if (how === 'cut' && k !== 'blast') expect(w.stats.noise, k).toBeLessThan(4); run(w, 1); expect([k, Number.isFinite(w.hero.x)]).toEqual([k, true]); }
    const b = go('blink'), x = b.hero.x; step(b, { ...N, cast: [Math.sign(b.hero.f) * 3, 0] }); expect(b.hero.st).toBe('ground'); expect(Math.abs(b.hero.x - x)).toBeGreaterThan(1.5);
    const s = go('speed'); run(s, 0.2, { mx: 1, my: 0 }); expect(s.hero.st).toBe('bound'); expect(s.hero.tie).toBeGreaterThan(0);
  });
  it('your voice, your head and your animals don\u2019t need your hands', () => {
    const go = (k: PowerId, ups: string[] = []) => { const w = newWorld(generate('den-c0-2'), [k], ups, [], 0, [], 1), g = w.guards.filter((q) => Math.abs(q.y - w.hero.y) < 1).sort((a, b) => Math.abs(a.x - w.hero.x) - Math.abs(b.x - w.hero.x))[0]; run(w, 0.5); step(w, { ...N, pick: k }); if (w.hero.tool === k) step(w, { ...N, cast: [g.x - w.hero.x, g.y - 1 - (w.hero.y - w.hero.h * 0.8)] }); if (k === 'talk') run(w, 7); return { w, g }; };
    for (const [k, ok] of [['talk', (g) => g.st === 'yield'], ['hex', (g) => g.frog > 0], ['mind', (g) => g.mind > 0], ['roar', (g) => ['search', 'stun', 'fight'].includes(g.st)], ['voice', (g) => g.st === 'curious']] as [PowerId, (g: ReturnType<typeof go>['g']) => boolean][]) { const { w, g } = go(k); expect([k, w.hero.st, ok(g)]).toEqual([k, 'bound', true]); }
    const { w } = go('chair'); expect([w.hero.st, w.hero.seat >= 0]).toEqual(['ground', true]);
    const { w: a, g } = go('soul'), x = a.hero.x, mx = Math.sign(g.x - x); run(a, 1, { mx, my: 0 }); expect([a.hero.st, !!a.hero.soul, a.hero.tie]).toEqual(['bound', true, 0]); expect((a.hero.soul!.x - x) * mx).toBeGreaterThan(2); step(a, { ...N, pick: 'soul' }); expect([a.hero.st, a.hero.soul, a.hero.x]).toEqual(['bound', null, x]);
    const b = go('soul', ['soul.there']).w; run(b, 1, { mx, my: 0 }); step(b, { ...N, pick: 'soul' }); expect(b.hero.st).not.toBe('bound'); expect((b.hero.x - x) * mx).toBeGreaterThan(1);
  });
  it('swap, and it\u2019s his turn in the chair. Whoever looks in is none the wiser', () => {
    const w = newWorld(generate('den-c0-2'), ['swap'], [], [], 0, [], 1), g = w.guards[0], d = w.hero.f, x = w.hero.x; w.guards.forEach((q, i) => { if (i > 1) Object.assign(q, { st: 'ko', found: true, x: 900 }); }); Object.assign(g, { x: x + d * 2.5, px: x + d * 2.5, y: w.hero.y, f: -d, waitT: 99, helm: false }); step(w, { ...N, pick: 'swap' }); step(w, { ...N, cast: [d * 5, 0] });
    expect([w.hero.st, g.st, g.tied]).toEqual(['ground', 'ko', true]); expect(Math.abs(g.x - x)).toBeLessThan(0.1); w.hero.hid = 999; w.check = 0.1; expect(run(w, 25)).toContain('Still here. Good.'); expect(w.loose).toBe(false);
  });
  it('or snap them, and be heard', () => { const w = wake('den'); step(w, { mx: 0, my: 0, leap: [3, -6] }); expect(w.hero.st).toBe('air'); expect(w.stats.noise).toBeGreaterThan(9); run(w, 1); expect(w.guards[0].st).not.toBe('calm'); });
  it('somebody looks in. If you\u2019ve gone, they put the lights on', () => { const w = wake('cells', 1); w.hero.hid = 999; w.check = 1; let s = run(w, 14); expect(s).toContain('Still here. Good.'); expect(w.loose).toBe(false); w.hero.st = 'ground'; w.hero.x = w.hero.px = w.lv.building.x1 - w.lv.start.x; w.check = 0.1; s = run(w, 14); expect(s.some((t) => /He\u2019s out/.test(t))).toBe(true); expect(w.loose).toBe(true); expect(w.lights.every(Boolean)).toBe(true); });
  it('police count as police', () => { const w = wake('cells'); w.guards[0].st = 'calm'; const g = w.guards[0], d = Math.sign(g.x - w.hero.x); w.hero.st = 'ground'; w.hero.h = 1.7; w.hero.x = w.hero.px = g.x - d; g.f = d; step(w, { mx: 0, my: 0, use: ['guard', 0] }); run(w, 3); expect(down(g)).toBe(true); w.over = 2; const t = tally(w, 0, 0, 0); expect([t.men, t.ko, t.dead, t.copDown, t.cops, t.left]).toEqual([0, 0, 0, 1, true, false]); expect(headline(t)[0]).toBeTruthy(); });
});
describe('taken alive', () => {
  it('once a week, now and then; a Lucky Break makes sure of it, even the second time', () => { const r = newRun(); expect(seized(r, 'den', TAKEN.normal - 0.01)).toBe('den'); expect(seized(r, 'den', TAKEN.normal + 0.01)).toBe(''); expect(seized(r, '', 0)).toBe(''); expect(seized(r, 'cells', 0.99, true)).toBe('cells'); r.held = true; expect(seized(r, 'den', 0)).toBe(''); expect(seized(r, 'cells', 0, true)).toBe(''); r.luck = true; expect(seized(r, 'den', 0.99)).toBe('den'); expect(seized(r, '', 0.99)).toBe('cells'); lock(r, 'den', 2, true, { dead: 0, saved: 0, lost: 0, judged: [] }, Math.random); expect([r.luck, r.held, r.hurt, isCode(r.cell!.id)]).toEqual([false, true, true, true]); expect(newCode('den', 5, Math.random)).toMatch(/^den-/); });
  it('wounded, unless there\u2019s a reason not to be', () => { const go = (o: object, where: Jail = 'den') => { const r = Object.assign(newRun(), o); lock(r, where, 2, true, { dead: 0, saved: 0, lost: 0, judged: [] }, Math.random); return r.hurt; }; expect([go({}), go({ kit: ['regrow'] }), go({ rep: 60 }), go({ rep: 60 }, 'cells')]).toEqual([true, false, true, false]); });
  it('one-off rewards: rest only when you\u2019re wounded, and neither takes a slot', () => { let rest = 0, luck = 0; for (let i = 0; i < 600; i++) { const r = newRun(); r.origin = 'none'; take(r, firsts('none', Math.random)[0]); r.hurt = i % 2 === 0; r.done.length = 0; const l = rewards(r, Math.random); expect(new Set(l).size).toBe(l.length); if (!r.hurt) expect(l).not.toContain('rest'); if (l.includes('rest')) { rest++; take(r, 'rest'); expect([r.hurt, r.kit.length]).toEqual([false, 1]); } if (l.includes('luck')) { luck++; take(r, 'luck'); expect([r.luck, r.kit.length]).toEqual([true, 1]); } } expect(rest).toBeGreaterThan(100); expect(luck).toBeGreaterThan(20); });
});

describe('getting out for real', () => {
  it('running for it blindly usually fails, but not always', { timeout: 30000 }, () => { const r: Record<string, number[]> = {}; for (const k of JAILS) for (let n = 0; n < 6; n += 1) { let ok = 0; for (let i = 0; i < 12; i++) if (walk(newWorld(generate(`${k}-z${i}-${n}`), [], [], [], 0, [], 1)).over === 2) ok++; (r[k] ??= []).push(ok); } console.log('dash out of 12:', JSON.stringify(r)); const all = Object.values(r).flat().reduce((a, b) => a + b, 0) / 144; expect(all).toBeGreaterThan(0.02); expect(all).toBeLessThan(0.6); });
  it('the skylight over the shaft has to be opened', () => { for (const code of ['cells-q1-2', 'den-q2-3']) { const w = newWorld(generate(code)), p = w.lv.pipes[0]; w.guards.forEach((g) => (g.st = 'away')); w.check = 999; Object.assign(w.hero, { st: 'climb', pipe: 0, x: p.x, y: p.y1 - 0.5, peak: p.y1 }); for (let i = 0; i < 900; i++) step(w, { mx: 0, my: -1 }); expect([w.hero.st, w.panes[0].st], code).toEqual(['climb', 0]); const t = targets(w).find((q) => q.kind === 'pane')!; expect(t.label).toBe('Slide open'); step(w, { mx: 0, my: 0, use: ['pane', t.id] }); for (let i = 0; i < 90; i++) step(w, { mx: 0, my: i < 40 ? -1 : 0 }); expect(w.hero.st, code).toBe('ground'); expect(w.hero.y).toBeCloseTo(0, 1); } });
});
