import { describe, expect, it } from 'vitest';
import { generate } from '../src/sim/gen';
import { ALL_FOES, type FoeId } from '../src/sim/foes';
import { hunted, kerb, sent, squad, SQUADS, whose } from '../src/sim/hit';
import { twist, type Level } from '../src/sim/level';
import { crooks } from '../src/sim/police';
import { CALLS, newRun } from '../src/sim/run';
import { checkWin, cloneWorld, down, newWorld, noise, step, type World } from '../src/sim/sim';
import { T } from '../src/sim/tuning';
import { obituary, standby, twists } from '../src/sim/week';
import { headline, tally } from '../src/headline';

const still = { mx: 0, my: 0 }, go = (w: World, s: number, each?: (w: World) => void) => { for (let i = 0; i < s * 60 && !w.over; i++) { step(w, still); each?.(w); } return w; };
/** Nobody else about, and you can't be hurt. */
const empty = (code: string, by: FoeId, x?: number, y = 0): World => { const w = newWorld(twist(generate(code), [`hit-${by}`]), []); w.guards.forEach((g) => { g.st = 'ko'; g.tied = true; g.found = true; }); w.hero.inv = 1e9; if (x !== undefined) Object.assign(w.hero, { x, px: x, y, py: y }); return w; };
const loud = (w: World) => noise(w, w.hero.x, w.hero.y, 40, 'smash');
const ROAD = 'bank-1xu5-2', AIR = 'flats-x8fc-1';

describe('a hit squad', () => {
  it('only comes if you make a noise', () => {
    const w = go(empty(ROAD, 'whaler', 10), 30); expect(w.hit!.st).toBe('ready'); expect(squad(w)).toHaveLength(0); noise(w, 10, 0, 6, 'thud'); expect(w.hit!.st).toBe('ready'); loud(w); expect(w.hit!.st).toBe('called'); expect(hunted(w)).toBe(true);
    const o = newWorld(generate(ROAD), []); expect(o.hit).toBeNull(); loud(o); expect(o.hit).toBeNull();
  });
  it('is there long before the police are', () => {
    const w = empty(ROAD, 'whaler', 10); loud(w); expect(w.hit!.t).toBe(T.squad); expect(T.squad).toBeLessThan(T.police / 2); go(w, T.squad - 0.5); expect(w.hit!.st).toBe('called'); go(w, 1); expect(w.hit!.st).toBe('here'); expect(w.cops!.here).toBe(false);
  });
  it('drives up on the other side from the police, or flies if you\u2019re upstairs', () => {
    const w = empty(ROAD, 'whaler', 10); loud(w); expect(w.hit!.air).toBe(false); expect(kerb(w.lv)!.x).toBe(w.hit!.x); if (w.lv.police && !w.lv.police.air) expect(Math.abs(w.lv.police.x - w.hit!.x)).toBeGreaterThan(6);
    const h = empty(AIR, 'whaler'); expect(h.hero.y).toBeLessThan(h.lv.building.y0 * 0.5); loud(h); expect(h.hit!.air).toBe(true); go(h, 14); expect(squad(h).some((g) => g.rope || g.y < -2)).toBe(true);
    for (const c of ['train-i4p-2', 'road-l5-4', 'mech-m2b-3', 'blimp-190-2']) { const q = empty(c, 'major'); loud(q); expect(q.hit!.air, c).toBe(true); }
  });
  it.each(ALL_FOES)('%s sends their own', (by) => {
    const w = empty(ROAD, by, 10); loud(w); const seen: number[] = []; let lines = 0; go(w, 20, (q) => { for (const e of q.ev) if (e.k === 'say' && sent(q, q.guards[e.g])) lines++; const n = squad(q).filter((g) => g.st !== 'away').length; if (n !== seen[seen.length - 1]) seen.push(n); });
    const n = SQUADS[by].kinds.length; expect(seen).toEqual(Array.from({ length: n + 1 }, (_, i) => i)); expect(squad(w).map((g) => g.kind)).toEqual(SQUADS[by].kinds); expect(n).toBeGreaterThan(2); expect(whose(by)).toMatch(/^[A-Z].*\u2019s?$/);
    if (by === 'hush') expect(lines).toBe(0); else expect(lines).toBeGreaterThan(0);
  });
  it('splits up, and looks everywhere', () => {
    const w = empty(ROAD, 'overtime', 10); w.hero.hid = 1e9; loud(w); let far = 0; go(w, 75, (q) => { const l = squad(q).filter((g) => g.st !== 'away'); far = Math.max(far, ...l.flatMap((a) => l.map((b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 2))); }); expect(far).toBeGreaterThan(12); expect(w.hit!.seen.filter((t) => t > 0).length / w.hit!.seen.length).toBeGreaterThan(0.85);
  });
  it('tells the others where you are', () => {
    const w = empty(ROAD, 'overtime', 10); loud(w); let told = 0, on = 0; go(w, 60, (q) => { if (q.ev.some((e) => e.k === 'fx' && e.name === 'radio')) told++; if (told) on = Math.max(on, squad(q).filter((g) => g.st === 'fight').length); }); expect(told).toBeGreaterThan(0); expect(on).toBe(3);
  });
  it('doesn\u2019t change what you were sent to do, but you can\u2019t say it\u2019s over while they\u2019re about', () => {
    const w = empty(ROAD, 'whaler', 10); w.guards[0].st = 'calm'; w.guards[0].tied = false; const men = crooks(w).length; loud(w); go(w, 16); expect(crooks(w)).toHaveLength(men); expect(squad(w).every((g) => sent(w, g))).toBe(true); w.guards[0].st = 'ko'; checkWin(w); expect(w.cleared).toBeGreaterThan(0); expect(hunted(w)).toBe(true); squad(w).forEach((g) => { g.st = 'ko'; }); expect(hunted(w)).toBe(false);
  });
  it('isn\u2019t sent where somebody\u2019s already coming, or to his own front door', () => {
    const l = generate(ROAD), S = (q: Partial<Level>) => newWorld({ ...l, squad: 'whaler', ...q }, []).hit; expect(S({})).not.toBeNull(); expect(S({ goal: { k: 'lord', what: '', v: 'whaler' } })).toBeNull(); expect(S({ training: true } as never)).toBeNull();
  });
  it('sees you when he\u2019s standing on your toes', () => {
    const w = empty('road-mx1-0', 'hush', 27.1); loud(w); go(w, 40); expect(squad(w).every((g) => g.st === 'fight')).toBe(true);
  });
  it('keeps moving on a deck with no way off it', () => {
    const w = empty('mech-nab-5', 'everyman', 4.8, -13.6); w.hero.hid = 1e9; loud(w); go(w, T.squad + 8); const l = squad(w), lo = l.map((g) => g.x), hi = lo.slice(); expect(l.every((g) => Math.abs(g.y + 13.6) < 0.5)).toBe(true);
    go(w, 12, () => l.forEach((g, i) => { lo[i] = Math.min(lo[i], g.x); hi[i] = Math.max(hi[i], g.x); })); l.forEach((_, i) => expect(hi[i] - lo[i]).toBeGreaterThan(2));
  });
  it('finds a lorry again after it\u2019s moved', () => {
    const w = empty('road-g6d-0', 'twins', 74.9); w.hero.hid = 1e9; loud(w); go(w, 40, (q) => { if (q.hit!.st === 'here') for (const o of q.hit!.spots) expect(q.lv.spans.some((s) => Math.abs(s.y - o.y) < 0.01 && o.x > s.x0 - 1 && o.x < s.x1 + 1)).toBe(true); }); expect(w.hit!.spots.length).toBeGreaterThan(3);
  });
  it('leaves the courier\u2019s case alone', () => {
    let n = 0; for (let i = 0; i < 400 && n < 6; i++) { const c = `bank-${(i * 977).toString(36)}-2`, l = generate(c); if (!l.parcel) continue; n++; const w = empty(c, 'switch', 10); loud(w); go(w, 45); expect(w.courier!.by >= 0 && sent(w, w.guards[w.courier!.by]), c).toBe(false); } expect(n).toBeGreaterThan(3);
  });
  it('comes out the same every time, and a copy goes its own way', () => {
    const run = () => { const w = empty(ROAD, 'clown', 10); loud(w); return go(w, 30); }, a = run(), b = run(), P = (w: World) => squad(w).map((g) => [g.x, g.y, g.st]); expect(P(a)).toEqual(P(b)); const c = cloneWorld(a), was = P(a), aim = a.hit!.aim.slice(); go(c, 5); expect(P(a)).toEqual(was); expect(a.hit!.aim).toEqual(aim); go(a, 5); expect(P(a)).toEqual(P(c));
  });
  it('is one night at most, and never the first or the last', () => {
    let on = 0; for (let i = 0; i < 300; i++) { let k = i * 7919 + 1; const n = standby(() => ((k = (k * 16807 + 11) % 2147483647) / 2147483647)); expect(n === -1 || (n >= 1 && n <= CALLS - 2)).toBe(true); on += +(n > 0); } expect(on).toBeGreaterThan(150); expect(on).toBeLessThan(250);
    const r = { ...newRun(), foe: 'whaler' as const, hit: 2 }, at = (n: number) => twists({ ...r, done: Array.from({ length: n }, () => ({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false })) as never }); expect(at(1)).toEqual([]); expect(at(2)).toEqual(['hit-whaler']); expect(at(3)).toEqual([]); expect(twists(newRun())).toEqual([]);
    const l = generate(ROAD), t = twist(l, ['hit-whaler']); expect(t.squad).toBe('whaler'); expect(t.brief).toBe(l.brief); expect(t.guards).toHaveLength(l.guards.length);
  });
  it('gets in the paper', () => {
    for (const by of ALL_FOES) for (const st of ['ko', 'dead', 'calm'] as const) { const w = empty(ROAD, by, 10); loud(w); go(w, 16); squad(w).forEach((g) => { g.st = st; }); w.cleared = w.tick; w.items = w.items.map(() => true); w.over = 2; const t = tally(w, 0, 0, 0), had: [string, string][] = []; expect(t.squad).toMatchObject({ by, n: SQUADS[by].kinds.length }); expect(t.up).toBe(0); for (let i = 0; i < 2; i++) { const s = headline(t, had); expect(s.join(' ')).not.toMatch(/undefined|NaN|\u2019s\u2019s/); expect(s[0].length, s[0]).toBeLessThan(56); had.push(s); } expect(had[0].join(' ')).toMatch(/hit squad/i); expect(w.guards.filter(down).length).toBeGreaterThan(0); }
    const r = { ...newRun(), foe: 'twins' as const }; expect(obituary(r, 'squad')[0]).toMatch(/hit squad/i);
  });
});
