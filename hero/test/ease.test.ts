import { describe, expect, it } from 'vitest';
import { ALL_FOES } from '../src/sim/foes';
import { CHOICE, DIFFS, EASE, easeOf, howHard, odds, TAKEN, WORSE, type Ease } from '../src/sim/ease';
import { faults, levelOf, PLACES, tonightAt } from '../src/sim/gen';
import { SQUADS } from '../src/sim/hit';
import { LEVELS, type Level, type Twist } from '../src/sim/level';
import { MILES } from '../src/sim/miles';
import { flaws } from '../src/sim/out';
import { load, Recorder } from '../src/sim/replay';
import { steady, swing, threatTime } from '../src/sim/rep';
import { CALLS, lock, newRun, rack, seized, site } from '../src/sim/run';
import { cloneWorld, fuse, newWorld, noise, step, type World } from '../src/sim/sim';
import { T } from '../src/sim/tuning';
import { fresh, twists, unlock } from '../src/sim/week';
import { ALL_WOES } from '../src/sim/woes';

const N = { mx: 0, my: 0 }, BOTH: Ease[] = ['easy', 'hard'], here = (l: Level) => l.guards.filter((g) => !g.fake && !g.off).length;
const codes = [...PLACES, ...ALL_FOES, 'cells', 'den'].flatMap((s) => Array.from({ length: 6 }, (_, i) => `${s}-${(i * 733 + 57).toString(36)}-${(ALL_FOES as string[]).includes(s) ? 5 : i % 6}`));
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen'], count = (s: string) => WORDS.indexOf(/([A-Z][a-z]+) men\b/.exec(s)?.[1] ?? '');
const spotted = (l: Level) => { const w = newWorld(l); const g = w.guards[0]; w.guards.forEach((o) => { if (o !== g) Object.assign(o, { st: 'ko', found: true, tied: true, x: 400, px: 400 }); }); return { w, g }; };

const ALL = codes.map((c) => ({ c, l: levelOf(c), o: { easy: levelOf(c, 'easy'), hard: levelOf(c, 'hard') } }));
describe('how hard it is', () => {
  it('fewer men on Easy and more on Hard, everywhere there is, and nothing else about the place is any different', () => {
    const less: number[] = [], more: number[] = []; for (const { c, l, o: made } of ALL) {
      for (const e of BOTH) {
        const o = made[e], n = here(o) - here(l), id = `${c} ${e}`; expect(o.ease, id).toBe(e); expect(l.ease).toBe(undefined); if (e === 'easy') { expect(n, id).toBeLessThanOrEqual(0); less.push(here(o) / here(l)); expect(here(o), id).toBeGreaterThanOrEqual(3); } else { expect(n, id).toBeGreaterThanOrEqual(0); more.push(here(o) / here(l)); }
        for (const k of ['rooms', 'solids', 'panes', 'doors', 'stairs', 'spans', 'props', 'hostages', 'items', 'start', 'exits', 'plan', 'name', 'police'] as const) expect(o[k], `${id} ${k}`).toEqual(l[k]); expect(o.goal?.k, id).toBe(l.goal?.k);
        for (const [s, was] of [[o.brief, l.brief], [o.call, l.call]]) { const [m, k] = [count(s), count(was)]; expect(m < 0, id).toBe(k < 0); if (m >= 0) expect(m - k, `${id}: ${s}`).toBe(o.guards.length - l.guards.length); }
      }
    }
    const mean = (q: number[]) => q.reduce((a, b) => a + b, 0) / q.length; expect(mean(less)).toBeGreaterThan(0.6); expect(mean(less)).toBeLessThan(0.78); expect(mean(more)).toBeGreaterThan(1.18); expect(mean(more)).toBeLessThan(1.36);
  });
  it('anybody who matters is still there, and still the one who matters', () => {
    for (const { c, l, o: made } of ALL) for (const e of BOTH) {
      const o = made[e], id = `${c} ${e}`, same = (a?: number, b?: number) => { expect(a === undefined, id).toBe(b === undefined); if (a !== undefined && b !== undefined) { expect(o.guards[b], id).toBeTruthy(); expect([o.guards[b].kind, o.guards[b].y], id).toEqual([l.guards[a].kind, l.guards[a].y]); } };
      expect(o.guards[0].kind, id).toBe(l.guards[0].kind); same(l.goal?.boss, o.goal?.boss); same(l.goal?.two, o.goal?.two); same(l.parcel?.id, o.parcel?.id); same(l.nick?.lamp?.man, o.nick?.lamp?.man); for (const k of ['taker', 'look', 'snipe'] as const) expect(o.guards.filter((g) => g.kind === k).length, `${id} ${k}`).toBe(l.guards.filter((g) => g.kind === k).length); expect(o.guards.filter((g) => g.off || g.fake).length, id).toBe(l.guards.filter((g) => g.off || g.fake).length);
      if (l.lair?.pairs) { const p = o.lair!.pairs!.flat(); expect(new Set(p).size, id).toBe(p.length); for (const i of p) expect(o.guards[i], id).toBeTruthy(); expect(o.lair!.pairs![o.lair!.pairs!.length - 1], id).toEqual([o.goal!.boss, o.goal!.two]); }
      if (l.siege) { const m = o.siege!.waves.flatMap((q) => q.flatMap((p) => p.men)); expect(m.slice().sort((a, b) => a - b), id).toEqual(o.guards.map((_, i) => i)); expect(o.siege!.waves.length, id).toBe(l.siege.waves.length); for (const q of o.siege!.waves) expect(q.length, id).toBeGreaterThan(0); }
      o.rota?.forEach((q, i) => { if (q) expect(o.guards[i], id).toBeTruthy(); }); for (const m of o.meets ?? []) for (const i of m.men) expect(o.rota?.[i], id).toBeTruthy();
      const bad = (k: Level) => ((PLACES as string[]).slice(8).includes(c.split('-')[0]) ? flaws(k) : faults(k)).filter((q) => !/men|danger/.test(q)); if (!l.jail && !l.siege && !l.parcel) expect(bad(o).filter((q) => !bad(l).includes(q)), id).toEqual([]);
    }
  });
  it('the same men every time, and a call you\u2019ve recorded remembers', () => {
    expect(JSON.stringify(tonightAt(codes[9], ['hard']))).toBe(JSON.stringify(tonightAt(codes[9], ['hard']))); const tw: Twist[] = ['easy', 'snipe'], d = load(new Recorder(codes[9], [], [], [], false, 0, [], 0, tw).save()); expect(d.twist).toEqual(tw); expect(tonightAt(d.lv, d.twist).ease).toBe('easy'); expect(tonightAt(codes[9], ['snipe']).ease).toBe(undefined); expect(tonightAt('mercer', ['hard']).guards.length).toBeGreaterThan(LEVELS.mercer().guards.length);
  });
  it('longer to notice you, line you up and swing on Easy; less on Hard', () => {
    const l = levelOf('tower-i7pq-2'), at = (e?: Ease) => newWorld(levelOf('tower-i7pq-2', e)), [a, b, c] = [at('easy'), at(), at('hard')]; expect(l.ease).toBe(undefined);
    for (const f of [steady, swing, fuse, (w: World) => threatTime(w, T.threat)]) { expect(f(a)).toBeGreaterThan(f(b) * 1.2); expect(f(c)).toBeLessThan(f(b) * 0.95); } expect([fuse(a), fuse(b), fuse(c)]).toEqual([60, 45, 40]);
    const sees = (e?: Ease) => { const { w, g } = spotted(tonightAt('mercer', e ? [e] : [])), h = w.hero; let n = 0; Object.assign(g, { waitT: 99, wait: 99 }); while (g.st !== 'fight' && n++ < 600) { Object.assign(h, { x: g.x + g.f * 4, px: g.x + g.f * 4, y: g.y, py: g.y, vx: 0, vy: 0 }); step(w, N); } return n; }; const t = [sees('easy'), sees(), sees('hard')]; expect(t[0] / t[1]).toBeGreaterThan(1.4); expect(t[2] / t[1]).toBeLessThan(0.8);
  });
  it('the police and anybody else on their way take longer on Easy', () => {
    const rings = (e?: Ease) => { const { w } = spotted(tonightAt('flats-2a-0', e ? [e] : [])); noise(w, w.hero.x, w.hero.y, 20, 'shot'); step(w, N); return w.cops!.eta; }, t = [rings('easy'), rings(), rings('hard')]; expect(t[0]).toBeGreaterThan(t[1] + 10); expect(t[2]).toBeLessThan(t[1] - 5); expect(t[2]).toBeGreaterThan(20);
    for (const f of ALL_FOES) expect(SQUADS[f].kinds.length).toBeGreaterThan(2);
  });
  it('anything with a clock on it gives you longer, and says so', () => {
    let n = 0; for (const s of ['mech', 'blimp']) for (let i = 0; i < 40; i++) { const c = `${s}-${(i * 311 + 5).toString(36)}-${i % 6}`, l = levelOf(c); if (!l.goal?.secs) continue; n++; const a = levelOf(c, 'easy'), b = levelOf(c, 'hard'); expect(a.goal!.secs!).toBeGreaterThan(l.goal.secs * 1.2); expect(b.goal!.secs!).toBeLessThan(l.goal.secs); for (const q of [a, b]) expect(q.call, c).toMatch(new RegExp(`${q.goal!.secs}\\sseconds`)); } expect(n).toBeGreaterThan(8);
  });
});

describe('taken alive, or not', () => {
  it('more likely than not on Easy, and more than once; hardly ever on Hard', () => {
    const at = (diff: (typeof DIFFS)[number], roll: number, held = false) => seized(Object.assign(newRun(), { diff, held }), 'den', roll); expect(TAKEN.easy).toBeGreaterThan(0.5); expect([odds('easy') > odds('normal'), odds('normal') > odds('hard'), odds('custom') === odds('hard'), odds() === odds('normal')]).toEqual([true, true, true, true]);
    expect([at('easy', 0.5), at('normal', 0.5), at('hard', 0.1), at('custom', 0.01)]).toEqual(['den', '', '', 'den']); expect([at('easy', 0.5, true), at('normal', 0, true), at('hard', 0, true)]).toEqual(['den', '', '']); expect(seized(Object.assign(newRun(), { diff: 'easy' }), '', 0)).toBe(''); // nobody takes a man alive who\u2019s hit the pavement
    const r = Object.assign(newRun(), { diff: 'easy' }); lock(r, 'den', 2, true, { dead: 0, saved: 0, lost: 0, judged: [] }, Math.random); expect(rack(r)).toEqual(['easy']);
  });
});

describe('what you asked for', () => {
  it('goes for every call all week, and Custom is Hard', () => {
    expect([twists(newRun()), twists(Object.assign(newRun(), { diff: 'normal' })), twists(Object.assign(newRun(), { diff: 'easy' })), twists(Object.assign(newRun(), { diff: 'custom' }))]).toEqual([[], [], ['easy'], ['hard']]); expect(DIFFS.map(easeOf)).toEqual(['easy', undefined, 'hard', 'hard']);
    const r = Object.assign(newRun(), { diff: 'hard', rep: 50, done: Array.from({ length: 4 }, () => ({ id: 'x' })) }), l = site(r as never, codes[2]); expect(l.ease).toBe('hard');
  });
  it('a worse name for every complication, and no two the same', () => {
    expect(WORSE.length).toBe(ALL_WOES.length + 1); expect(new Set(WORSE).size).toBe(WORSE.length); expect(ALL_WOES.map((_, i) => howHard('custom', i + 1))).toEqual(WORSE.slice(1)); expect([howHard(undefined, 0), howHard('easy', 0), howHard('hard', 0)]).toEqual(['Normal', 'Easy', 'Hard']); for (const s of [...WORSE, ...DIFFS.flatMap((d) => CHOICE[d].does)]) expect(s.length).toBeLessThan(32);
  });
  it('milestones, costumes and powers don\u2019t care how hard it was', () => {
    const week = (diff?: string) => { const r = Object.assign(newRun(), { diff, origin: 'gadget', foe: 'clown' }); for (let i = 0; i < CALLS; i++) r.done.push({ id: i === CALLS - 1 ? 'clown-7k31-5' : 'x', a: '', b: '', dead: 0, saved: 2, lost: 0, left: false, ...(i === CALLS - 1 ? { boss: 'ko' } : {}) } as never); return r; }, got = DIFFS.map((d) => unlock(fresh(), week(d), true)[1]); for (const g of got) expect(g).toEqual(got[1]); expect(got[1].miles.length).toBeGreaterThan(0); expect(JSON.stringify(MILES)).not.toMatch(/diff/);
  });
  it('all nine at once still works', () => {
    for (const c of codes.filter((_, i) => i % 9 === 0)) { const w = newWorld(tonightAt(c, ['hard']), ['blink'], [], [], 0, [], 0, ALL_WOES); for (let i = 0; i < 400; i++) step(w, { mx: i % 200 < 120 ? 1 : -1, my: 0, ...(i % 90 === 40 ? { leap: [6, -8] as [number, number] } : {}) }); expect(Number.isFinite(w.hero.x + w.hero.y), c).toBe(true); const k = cloneWorld(w); expect(k.lv.ease).toBe('hard'); }
  });
  it('EASE is in the right order', () => { for (const k of ['quick', 'wait', 'clock'] as const) { expect(EASE.easy[k]).toBeGreaterThan(1); expect(EASE.hard[k]).toBeLessThan(1); expect(EASE.normal[k]).toBe(1); } });
});
