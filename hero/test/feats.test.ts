import { describe, expect, it } from 'vitest';
import { jolt, lugs, pounceView, watching, webSpot } from '../src/sim/feats';
import { LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { cloneWorld, newWorld, step, stun } from '../src/sim/sim';
import { T } from '../src/sim/tuning';
import { things } from '../src/sim/wreck';
import { UPS } from '../src/sim/ups';
import { FEATS, MORE } from './more';
import { at, BAT, cast, HOT, N, names, run, st, tap, till, Y } from './ground';

const seen = new Set<string>(), up = (keys: string, says: string, f: () => void) => { keys.split(' ').forEach((k) => seen.add(k)); it(`${keys}: ${says}`, f); };
describe('Electric touch', () => {
  it('goes down the wires to the light you point at, and drops it on whoever is underneath', () => {
    const w = at(['volt'], [], 14, [[3, 19], [4, 24.5, { f: -1 }]]), q = jolt(w, 5, 0)!; expect(q.men.map((m) => m.id)).toEqual([3]); cast(w, 'volt', 5); expect([st(w), w.hero.ammo.volt]).toEqual(['stun', 1]); expect(st(w, 4)).not.toBe('stun'); expect(w.lights[q.q.room]).toBe(false); expect(w.blown[q.q.room]).toBeGreaterThan(T.voltDark - 1); expect(w.guards[3].t).toBeGreaterThan(3);
  });
  it('gets a light on another floor, and nothing at all in the street', () => { const w = at(['volt'], [], 14); cast(w, 'volt', 0, 4); expect(w.hero.ammo.volt).toBe(1); const o = at(['volt'], [], 14); Object.assign(o.hero, { x: -5, px: -5, y: 0, py: 0 }); step(o, N); expect(jolt(o, -5, 0)).toBeNull(); cast(o, 'volt', -5); expect(o.hero.ammo.volt).toBe(2); });
  up('volt.chain volt.out', 'man to man, and the first one stays down', () => { const w = at(['volt'], ['volt.chain', 'volt.out'], 14, [[3, 19], [4, 22, { f: -1 }], [5, 25.5]]); cast(w, 'volt', 5); expect([st(w), st(w, 4), st(w, 5), w.hero.ammo.volt]).toEqual(['ko', 'stun', 'stun', 0]); });
  up('volt.live', 'whoever goes to put it back on gets the rest', () => { const w = at(['volt'], ['volt.live'], 14, [[3, 18.5], [4, 24]], false); cast(w, 'volt', 5); expect(w.k.live.length).toBe(1); Object.assign(w.hero, { x: -4, px: -4, y: 0, py: 0, peak: 0, hid: 99 }); const l = run(w, 14); expect(l).toContain('zapped'); expect([st(w), st(w, 4)]).toContain('ko'); expect(w.k.live).toEqual([]); });
});

describe('Forget me', () => {
  it('only works on the ones who were looking', () => { const w = at(['forget'], [], 14, [[3, 19, HOT], [4, 22, { st: 'search', t: 0, urge: 0, delay: 9, f: 1 }], [5, 25.5, HOT]]); expect(watching(w).map((g) => g.id)).toEqual([3, 5]); tap(w, 'forget'); expect(['fight', 'stun', 'search']).not.toContain(st(w)); expect(st(w, 4)).toBe('search'); expect(w.hero.ammo.forget).toBe(0); });
  it('needs somebody to be looking at all', () => { const w = at(['forget'], [], 14, [[3, 19]]); tap(w, 'forget'); expect(w.hero.ammo.forget).toBe(1); });
  up('forget.new', 'straight past them, for ten seconds', () => { const w = at(['forget'], ['forget.new'], 14, [[3, 19, HOT], [5, 23, HOT]]), n = w.stats.spotted; tap(w, 'forget'); run(w, 6, { mx: 0.5 }); expect(w.hero.x).toBeGreaterThan(20); expect(w.stats.spotted).toBe(n); expect(['calm', 'curious']).toContain(st(w)); run(w, 7); expect(w.k.hired).toBeNull(); });
  up('forget.gun', 'what is this for?', () => { const w = at(['forget'], ['forget.gun'], 14, [[3, 19, HOT]]); tap(w, 'forget'); run(w, 0.5); expect(w.guards[3].bare).toBe(true); });
});

describe('Roar', () => {
  it('guns down, away they run, and back they come without them', () => {
    const w = at(['roar'], [], 14, [[3, 17, HOT], [4, 19, HOT], [5, 11.5, { ...HOT, f: 1 }]]); w.hero.inv = 99; tap(w, 'roar'); run(w, 0.4); expect([3, 4, 5].map((i) => w.guards[i].bare)).toEqual([true, true, true]); run(w, 1.8); expect(w.guards[3].x).toBeGreaterThan(20); expect(w.guards[5].x).toBeLessThan(10); expect([st(w), st(w, 4)]).not.toContain('ko');
    till(w, 9, () => ['search', 'fight'].includes(st(w))); expect(['search', 'fight']).toContain(st(w)); expect(w.guards[3].bare).toBe(true);
  });
  it('a man who\u2019d already given up still has, once he\u2019s stopped shaking', () => { const w = at(['roar'], [], 14, [[3, 17, { ...HOT, st: 'yield', kind: 'thug', quietT: -60 }]]); w.hero.inv = 99; tap(w, 'roar'); run(w, 0.5); expect(st(w)).toBe('stun'); const l = new Set<string>(); for (let i = 0; i < 6; i++) { run(w, 1); l.add(st(w)); } expect([...l]).toEqual(['stun', 'yield']); });
  up('roar.yield', 'the nearest one gives up on the spot', () => { const w = at(['roar'], ['roar.yield'], 14, [[3, 17, HOT], [4, 19, HOT]]); tap(w, 'roar'); run(w, 0.3); expect(st(w)).toBe('yield'); expect(st(w, 4)).not.toBe('yield'); });
  up('roar.far', 'right down to the end', () => { const far = (u: string[]) => { const w = at(['roar'], u, 12, [[3, 24, HOT]]); w.hero.inv = 99; tap(w, 'roar'); run(w, 0.4); return !!w.guards[3].bare; }; expect([far([]), far(['roar.far'])]).toEqual([false, true]); });
});

describe('Zero gravity', () => {
  it('bump him and he goes, all the way to the wall', () => { const w = at(['lift'], [], 14, [[3, 17, HOT]]); w.hero.inv = 99; tap(w, 'lift'); run(w, 0.8); expect(w.guards[3].float).toBeGreaterThan(0); const l = run(w, 2.2, { mx: 1 }); expect(l).toContain('shoved'); expect(st(w)).toBe('ko'); });
  it('leave him alone and he comes down again', () => { const w = at(['lift'], [], 14, [[3, 19, HOT]]); w.hero.inv = 99; tap(w, 'lift'); run(w, 5); expect(['ko', 'dead', 'stun']).not.toContain(st(w)); });
  up('lift.float', 'so do you, in a straight line', () => { const w = at(['lift'], ['lift.float'], 14, [[3, 17, HOT], [4, 21, HOT]]); w.hero.inv = 99; tap(w, 'lift'); run(w, 0.8); step(w, { ...N, leap: [9, -3] }); const v = [w.hero.vx, w.hero.vy]; const l = run(w, 0.15); expect([w.hero.vx, w.hero.vy].map((q, i) => Math.abs(q - v[i]) < 0.6)).toEqual([true, true]); expect(l.concat(run(w, 2.4))).toContain('shoved'); });
  up('lift.long', 'twice as long', () => { const t = (u: string[]) => { const w = at(['lift'], u, 14, [[3, 18, HOT]]); w.hero.inv = 99; tap(w, 'lift'); run(w, 0.3); return till(w, 9, () => w.guards[3].float <= 0); }; expect(t(['lift.long'])).toBeGreaterThan(t([]) * 1.6); });
});

describe('Magnet', () => {
  it('keeps their guns, then throws the lot at somebody', () => { const w = at(['magnet'], [], 14, [[3, 18, HOT], [4, 21, HOT]]); w.hero.inv = 99; tap(w, 'magnet'); expect([w.guards[3].bare, w.guards[4].bare, w.hero.scrap, w.hero.tool, w.hero.ammo.magnet]).toEqual([true, true, 2, 'magnet', 0]); run(w, 0.4); cast(w, 'magnet', 6); run(w, 0.5); expect(st(w)).toBe('ko'); expect([w.hero.tool, w.hero.scrap]).toEqual([null, 0]); });
  up('magnet.far', 'the ordinary one rattles the furniture; this one brings it with it', () => {
    const go = (u: string[]) => { const w = at(['magnet'], u, 14, [[3, 17, HOT]]); w.lv = { ...w.lv, props: [...w.lv.props, { k: 'lockers', x: 20, y: Y }] as typeof w.lv.props }; const q = things(w.lv).find((o) => o.k === 'lockers' && o.x === 20); w.hero.inv = 99; if (u.length) expect(lugs(w).map((o) => [o.q.i, o.men])).toEqual([[q!.i, [3]]]); tap(w, 'magnet'); run(w, 0.9); return [(w.harm[q!.i] ?? 0) >= q!.hp, st(w)]; };
    expect(go([])[0]).toBe(false); expect(go(['magnet.far'])).toEqual([true, 'ko']);
  });
  up('magnet.men', 'over they come', () => { const w = at(['magnet'], ['magnet.men'], 14, [[3, 20, HOT]]); w.hero.inv = 99; tap(w, 'magnet'); run(w, 0.8); expect(w.guards[3].x).toBeLessThan(17); });
});

describe('Pounce', () => {
  it('takes him with you, and shows you how it ends', () => { const w = at(['lunge'], [], 14, [[3, 18, HOT], [4, 21, HOT]]); w.hero.inv = 99; tap(w, 'lunge'); const v = pounceView(w, 4, 0)!; expect([v.out, v.dead]).toEqual([[3], []]); cast(w, 'lunge', 4); const l = run(w, 2.4); expect(st(w)).toBe('ko'); expect(l).toContain('punch'); expect(w.guards[3].x).toBeGreaterThan(20); expect(w.hero.x).toBeGreaterThan(20); expect(st(w, 4)).not.toBe('ko'); });
  it('over the edge is a long way down, for him', () => { const w = at(['lunge'], [], 22, [[3, 25, HOT]]); w.hero.inv = 99; tap(w, 'lunge'); const v = pounceView(w, 3, 0)!; cast(w, 'lunge', 3); run(w, 3.4); expect(st(w)).toBe(v.dead.includes(3) ? 'dead' : 'ko'); expect(w.hero.y).toBeGreaterThan(Y + 1); expect(w.hero.st).not.toBe('dead'); });
});

describe('Pounce, grown up', () => {
  up('lunge.far', 'twice the jump', () => { const go = (u: string[]) => { const w = at(['lunge'], u, 10.4, [[3, 24.6, { f: 1 }]]); cast(w, 'lunge', 5); run(w, 2.4); return st(w) === 'calm'; }; expect([go([]), go(['lunge.far'])]).toEqual([true, false]); });
  up('lunge.chain', 'if he never saw you, the next one is free', () => { const go = (u: string[], o: Record<string, unknown>) => { const w = at(['lunge'], u, 11, [[3, 15, o], [4, 24, { f: 1 }]]); w.hero.inv = 99; cast(w, 'lunge', 4); till(w, 3, () => w.hero.st === 'ground' && !w.k.carry); run(w, 0.5); cast(w, 'lunge', 24 - w.hero.x); return w.hero.ammo.lunge; }; expect([go([], { f: 1 }), go(['lunge.chain'], { f: 1 }), go(['lunge.chain'], HOT)]).toEqual([0, 1, 0]); });
});

describe('Webs', () => {
  it('one man, for a while', () => { const w = at(['web'], [], 14, [[3, 19]]); cast(w, 'web', 5); expect(w.guards[3].web).toBeGreaterThan(T.webTime - 0.5); expect(w.hero.ammo.web).toBe(1); run(w, T.webTime + 0.6); expect(w.guards[3].web).toBeLessThanOrEqual(0); expect(st(w)).not.toBe('ko'); });
  it('or string one up and wait', () => { const w = at(['web'], [], 14, [[3, 23, { a: 12, b: 24.5, goal: 1, waitT: 0, f: 1 }]]); tap(w, 'web'); expect(webSpot(w, 4, 0)).not.toBeNull(); cast(w, 'web', 4); expect(w.k.webs.length).toBe(1); Object.assign(w.hero, { x: 2, px: 2 }); const t = till(w, 22, () => w.guards[3].web > 0); expect(t).toBeLessThan(21); expect(w.guards[3].x).toBeCloseTo(18, 0); expect(w.k.webs).toEqual([]); });
  it('no good if he watched you do it: he stops, and pulls it down', () => { const w = at(['web'], [], 14, [[3, 23, { ...BAT }]]); w.hero.inv = 99; tap(w, 'web'); cast(w, 'web', 4, -0.9); expect(w.k.webs.length).toBe(1); const l = run(w, 6); expect(l).toContain('torn'); expect(l).not.toContain('stuck'); });
  up('web.stay', 'for good, and whoever helps is next', () => { const w = at(['web'], ['web.stay'], 14, [[3, 19], [4, 24, { f: -1 }]]); cast(w, 'web', 5); Object.assign(w.hero, { x: 2, px: 2 }); expect(w.guards[3].web).toBeGreaterThan(0); expect(till(w, 14, () => w.guards[4].web > 0)).toBeLessThan(13); run(w, T.webTime + 2); expect(w.guards[3].web).toBeGreaterThan(0); });
  up('web.burst', 'everybody in front of you', () => { const w = at(['web'], ['web.burst'], 14, [[3, 17, HOT], [4, 18.5, HOT]]); w.hero.inv = 99; cast(w, 'web', 5); expect([w.guards[3].web > 0, w.guards[4].web > 0, w.hero.ammo.web]).toEqual([true, true, 0]); });
});

describe('Huff and puff', () => {
  it('for as long as you stand there, they go backwards', () => { const w = at(['huff'], [], 11, [[3, 14, HOT], [4, 16, HOT]]); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: 25.7, x1: 26, y0: Y - 3.4, y1: Y }] }; w.hero.inv = 99; tap(w, 'huff'); run(w, 2.6); expect(w.guards[3].x).toBeGreaterThan(18); expect(w.guards[4].x).toBeGreaterThan(18); expect([st(w), st(w, 4)]).not.toContain('ko'); run(w, 0.5); expect(w.k.gale).toBeNull(); });
  it('and it does blow them out of the windows', () => { let out = 0; for (const s of ['bank', 'tower', 'flats', 'house', 'hospital']) for (let i = 0; i < 6 && !out; i++) { const w = newWorld(generate(`${s}-hf${i}-3`), ['huff'], ['huff.both']); for (const g of w.guards.filter((q) => !q.boss && !q.cop)) for (const f of [1, -1]) { const c = cloneWorld(w); c.ghost = false; Object.assign(c.hero, { x: g.x - f, px: g.x - f, y: g.y, py: g.y, peak: g.y, st: 'ground', f, hid: 9 }); tap(c, 'huff'); run(c, 4); out = Math.max(out, c.stats.outed); expect(c.guards.every((q) => Number.isFinite(q.x + q.y))).toBe(true); } } expect(out).toBeGreaterThan(0); });
  it('stops when you move', () => { const w = at(['huff'], [], 11, [[3, 14, HOT]]); w.hero.inv = 99; tap(w, 'huff'); run(w, 0.5); expect(w.k.gale).not.toBeNull(); run(w, 0.3, { mx: 1 }); expect(w.k.gale).toBeNull(); });
  it('the first one goes out, and the next one hangs on', () => { const w = at(['huff'], [], 21, [[3, 24, HOT], [4, 25, HOT], [5, 23, HOT]]); w.hero.inv = 99; tap(w, 'huff'); const l = run(w, 5); const out = [3, 4, 5].filter((i) => w.guards[i].y > Y + 1); expect(out.length).toBe(1); expect(l).toContain('gripped'); });
  up('huff.both', 'behind you as well', () => { const w = at(['huff'], ['huff.both'], 17, [[3, 20, HOT], [4, 14, { ...HOT, f: 1 }]]); w.hero.inv = 99; tap(w, 'huff'); run(w, 1.5); expect(w.guards[3].x).toBeGreaterThan(22); expect(w.guards[4].x).toBeLessThan(12.5); });
  up('huff.straw', 'there goes the wall', () => { const n = (u: string[]) => { const w = at(['huff'], u, 14, []); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: 18, x1: 18.2, y0: Y - 3.4, y1: Y }] }; tap(w, 'huff'); run(w, 2); return w.lv.solids.some((s) => s.k === 'wall' && s.x0 === 18 && s.y1 - s.y0 > 2); }; expect([n([]), n(['huff.straw'])]).toEqual([true, false]); });
});

describe('coming round', () => {
  it('he looks for you where he last saw you, not where you are', () => { const w = at([], [], 14, [[3, 19, { ...HOT, lx: 14, ly: Y }]]); Object.assign(w.guards[3], { st: 'stun', t: 0.5 }); Object.assign(w.hero, { x: -4, px: -4, y: 0, py: 0, peak: 0 }); const n = w.stats.spotted, l = run(w, 1.2); expect([st(w), w.stats.spotted]).toEqual(['search', n]); expect(l.some((q) => /Where|right here/.test(q))).toBe(true); expect(w.guards[3].tx).toBeCloseTo(14, 0); });
  it('even if he was bending down for a coin at the time', () => { const w = at([], [], 14, [[3, 17, HOT]]), g = w.guards[3]; g.stoop = 1.5; stun(g, 0.5); run(w, 0.8); expect(g.stoop).toBe(0); expect(g.st).toBe('fight'); });
  it('unless you are still standing there', () => { const w = at([], [], 14, [[3, 17, HOT]]); Object.assign(w.guards[3], { st: 'stun', t: 0.5 }); run(w, 0.8); expect(st(w)).toBe('fight'); });
  it('names', () => { expect(names(newWorld(LEVELS.mercer()))).toEqual([]); });
});
it('none left out', () => expect([...seen].filter((u) => !u.startsWith('x.')).sort()).toEqual(Object.keys(UPS).filter((u) => FEATS.includes(UPS[u].p!) && !UPS[u].and && !MORE.includes(u)).sort()));
