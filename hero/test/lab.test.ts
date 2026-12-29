import { describe, expect, it } from 'vitest';
import { lockup, TOP, type Source, YARD } from '../src/sim/lab';
import { AMMO, FOCUS, trained, type PowerId } from '../src/sim/powers';
import { cloneWorld, newWorld, step, upright, type World } from '../src/sim/sim';
import { ALL_POWERS, hands } from './hands';

const N = { mx: 0, my: 0 }, WHOSE: Source[] = ['gadget', 'alien', 'rad', 'occult', 'beast', 'skill', 'none'];
const open = (k: PowerId, whose: Source = 'gadget') => newWorld(lockup(k, whose), [k], [], [], 0, [], 0, [], []), wait = (w: World, s: number) => { for (let i = 0; i < s * 60; i++) step(w, N); };
/** Somebody has a go with it for this long. */
function trial(k: PowerId, secs: number, look?: (w: World) => void) { const w = open(k), f = hands(k); let uses = 0; for (let i = 0; i < secs * 60; i++) { const u = w.stats.used; step(w, f(w)); uses += w.stats.used - u; look?.(w); } return { w, uses }; }

describe('the lock-up', () => {
  it('is somewhere you can get round, for every power and whoever\u2019s place it is', () => {
    for (const k of ALL_POWERS) for (const o of WHOSE) { const l = lockup(k, o), id = `${k} ${o}`; expect(l.solids.some((s) => l.start.x > s.x0 - 0.3 && l.start.x < s.x1 + 0.3 && s.y0 < l.start.y - 0.2 && s.y1 > l.start.y - 1.7), id).toBe(false); expect(l.guards.length, id).toBeGreaterThan(0); expect(l.lab, id).toBe(k); expect(l.hostages, id).toEqual([]); for (const g of l.guards) { expect(l.spans.some((s) => s.y === g.y && g.x > s.x0 && g.x < s.x1), id).toBe(true); expect(l.solids.some((s) => g.x > s.x0 - 0.2 && g.x < s.x1 + 0.2 && s.y0 < g.y - 0.2 && s.y1 > g.y - 1.6), id).toBe(false); } }
  });
  it('looks like whoever\u2019s it is', () => { const seen = new Set(WHOSE.map((o) => lockup('laser', o).props!.map((p) => p.k).join())); expect(seen.size).toBe(WHOSE.length); });
  it('every power does what it does in there, over and over, and nothing gets hurt, ends or runs out', () => {
    const low: string[] = []; for (const k of ALL_POWERS) {
      const { w, uses } = trial(k, ['behind', 'keys'].includes(k) ? 60 : 24, (q) => { expect(q.over, k).toBe(0); expect(q.hero.st, k).not.toBe('dead'); expect(q.hero.x + q.hero.y, k).not.toBeNaN(); for (const g of q.guards) expect(g.x + g.y, k).not.toBeNaN(); expect(q.cops, k).toBe(null); });
      expect(w.hero.x > YARD - 1 && w.hero.x < 29 && w.hero.y > TOP - 9 && w.hero.y < 0.5, `${k} ${w.hero.x} ${w.hero.y}`).toBe(true); if (!['side', 'skin', 'sense', 'force'].includes(k) && uses < (AMMO[k] ? AMMO[k]! + 1 : trained(k) ? Math.floor(FOCUS.max) + 1 : 2)) low.push(`${k} ${uses}`);
    }
    expect(low).toEqual([]);
  }, 60000);
  it('there\u2019s always another robot: leave it alone and they\u2019re all back on their feet', () => {
    for (const k of ALL_POWERS) { const { w } = trial(k, 12); w.ev = []; wait(w, 26); const l = w.lab!.base; w.guards.forEach((g, i) => { if (!l.guards[i] || ['guise', 'raise'].includes(k)) return; if (['snare', 'tea', 'peek', 'side'].includes(k)) return; /* those carry on without you */ expect(upright(g) && g.st !== 'away', `${k} ${i} ${g.st} ${g.x.toFixed(1)},${g.y.toFixed(1)}`).toBe(true); }); }
  }, 60000);
  it('somebody changes the bulb', () => { const w = open('volt'), lit = w.lights.slice(), f = hands('volt'); let dark = false; for (let i = 0; i < 100; i++) { step(w, f(w)); dark ||= !w.lights[0]; } expect(dark).toBe(true); wait(w, 4); expect(w.lights).toEqual(lit); });
  it('the place mends itself', () => {
    for (const k of ['blast', 'rocket', 'bomb', 'crane', 'inch', 'laser', 'melt'] as const) { const { w } = trial(k, 12); wait(w, 26); expect(w.holes, k).toEqual([]); expect(w.panes.every((p) => !p.st), k).toBe(true); expect(w.lv.solids.length, k).toBe(w.lab!.base.solids.length); expect(w.lights, k).toEqual(w.lab!.base.rooms.map((r) => r.on)); }
    const w = open('trip'); step(w, N); step(w, { ...N, pick: 'trip' }); wait(w, 1); expect(w.lights.every((l) => !l)).toBe(true); wait(w, 20); expect(w.lights).toEqual(w.lab!.base.rooms.map((r) => r.on));
  }, 30000);
});
describe('the robots', () => {
  it('see you, point a gun at you and don\u2019t shoot you', () => {
    const w = open('decoy'); let flags = 0, shots = 0; w.hero.x = 5; for (let i = 0; i < 60 * 20; i++) { step(w, N); for (const e of w.ev) { if (e.k === 'fx' && e.name === 'flag') flags++; if (e.k === 'shot') shots++; } } expect(flags).toBeGreaterThan(0); expect(shots).toBe(0); expect(w.hero.wounds).toBe(0);
  });
  it('serve tennis balls when it\u2019s a power about being shot at, and those don\u2019t hurt either', () => {
    for (const k of ['field', 'pan', 'skin', 'sense', 'stop', 'roll', 'phase', 'hard'] as const) { const w = open(k); let balls = 0, real = 0; for (let i = 0; i < 60 * 12; i++) { step(w, N); for (const e of w.ev) if (e.k === 'shot') { if (e.ball) balls++; else real++; } } expect(balls, k).toBeGreaterThan(0); expect(real, k).toBe(0); expect(w.hero.wounds, k).toBe(0); }
  });
  it('sting for the one that mends you, so there\u2019s something to mend', () => {
    const w = open('regrow'); expect(w.hero.wounds).toBe(1); step(w, N); step(w, { ...N, pick: 'regrow' }); wait(w, 0.5); expect(w.hero.wounds).toBe(0); let hurt = false; for (let i = 0; i < 900; i++) { step(w, N); hurt ||= w.hero.wounds > 0; } expect(hurt).toBe(true); expect(w.hero.wounds).toBeLessThan(2);
  });
  it('get up where they fell, or come down through the hatch if there isn\u2019t enough left of them', () => {
    const names = (k: PowerId) => { const l = new Set<string>(); trial(k, 20, (w) => w.ev.forEach((e) => e.k === 'fx' && l.add(e.name))); return l; }; const a = names('nerve'), b = names('laser'); expect(a.has('reboot')).toBe(true); expect(b.has('scrap') && b.has('hatch')).toBe(true);
  });
  it('and anybody who isn\u2019t one talks like himself', () => { const w = open('mate'), said: string[] = []; for (let i = 0; i < 900; i++) { step(w, { ...N, ...(i === 40 ? { pick: 'mate' as const } : {}) }); for (const e of w.ev) if (e.k === 'say' && (e.g ?? -1) >= w.lab!.base.guards.length) said.push(e.text); } expect(said.length).toBeGreaterThan(0); for (const s of said) expect(s).not.toBe(s.toUpperCase()); });
  it('talk like robots', () => { const w = open('laser'), said: string[] = []; const f = hands('laser'); for (let i = 0; i < 1200; i++) { step(w, f(w)); for (const e of w.ev) if (e.k === 'say' && e.g !== undefined && e.g >= 0) said.push(e.text); } expect(said.length).toBeGreaterThan(0); for (const s of said) { expect(s).toBe(s.toUpperCase()); expect(s).not.toMatch(/[!?]/); } });
});
describe('nothing in there counts', () => {
  it('no police, no way out and nothing to win', () => { const w = open('blast'), f = hands('blast'); for (let i = 0; i < 60 * 40; i++) step(w, f(w)); expect(w.over).toBe(0); expect(w.lv.exits).toEqual([]); expect(w.hostages).toEqual([]); });
  it('the same go comes out the same, and looking ahead doesn\u2019t touch it', () => {
    const run = () => { const w = open('blast'), f = hands('blast'); for (let i = 0; i < 900; i++) { const c = f(w); step(w, c); if (i % 60 === 0) { const q = cloneWorld(w); step(q, { mx: 1, my: 0 }); wait(q, 1); } } return JSON.stringify([w.guards.map((g) => [g.st, g.x, g.y]), w.lab!.rest, w.lab!.out]); }; expect(run()).toBe(run());
  });
});
