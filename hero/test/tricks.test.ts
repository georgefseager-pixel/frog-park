import { describe, expect, it } from 'vitest';
import { finAt, smelt } from '../src/sim/beasts';
import { LEVELS } from '../src/sim/level';
import { knock } from '../src/sim/police';
import { newWorld, sees, step, swarm } from '../src/sim/sim';
import { dropView, setDown, skyward, spewView, swapAt } from '../src/sim/tricks';
import { T } from '../src/sim/tuning';
import { UPS } from '../src/sim/ups';
import { TRICKS, MORE } from './more';
import { at, cast, HOT, N, run, st, STREET, tap, till, Y } from './ground';

const seen = new Set<string>(), up = (keys: string, says: string, f: () => void) => { keys.split(' ').forEach((k) => seen.add(k)); it(`${keys}: ${says}`, f); };
describe('Wolf', () => {
  it('fetches him, without his gun, and leaves him at your feet', () => { const w = at(['wolf'], [], 14, [[3, 25]]); cast(w, 'wolf', 11); const t = till(w, 9, () => st(w) === 'stun' && Math.abs(w.guards[3].x - 14) < 2.4); expect(t).toBeLessThan(8); expect(w.guards[3].bare).toBe(true); expect(st(w)).not.toBe('ko'); expect(w.hero.ammo.wolf).toBe(1); });
  it('opens doors, and has the sense to use the stairs', () => { const w = at(['wolf'], [], 20, [[3, 16, { y: Y + 3.4, homeY: Y + 3.4, top: Y + 3.4, py: Y + 3.4 }]], false); tap(w, 'wolf'); cast(w, 'wolf', -4, 3.4); const t = till(w, 14, () => Math.abs(w.guards[3].x - w.hero.x) < 2.6 && Math.abs(w.guards[3].y - w.hero.y) < 1); expect(t).toBeLessThan(13); });
  up('wolf.two wolf.drag', 'both of them, and neither gets up', () => { const w = at(['wolf'], ['wolf.two', 'wolf.drag'], 14, [[3, 25], [4, 20]]); cast(w, 'wolf', 6); run(w, 14); expect([st(w), st(w, 4)]).toEqual(['ko', 'ko']); expect([3, 4].every((i) => Math.abs(w.guards[i].x - 14) < 3)).toBe(true); });
});

describe('Bees', () => {
  it('get to him however they can', () => { const w = at(['bees'], [], 14, [[3, 22]]); expect(smelt(w, w.guards[3])).toBe(true); cast(w, 'bees', 8); run(w, 2); expect(w.guards[3].bare).toBe(true); expect(w.hero.ammo.bees).toBe(1); });
  it('and leave a man alone once he\u2019s out cold, whoever did it', () => { const w = at(['bees'], [], 14, [[3, 20]]); swarm(w, w.guards[3], 1); expect(w.guards[3].bees).toBeGreaterThan(5); knock(w, w.guards[3]); expect([st(w), w.guards[3].bees]).toEqual(['ko', 0]); });
  it('but not through a shut door', () => { const w = at(['bees'], [], 14, [[3, 6]]); expect(smelt(w, w.guards[3])).toBe(false); cast(w, 'bees', -8); expect(w.hero.ammo.bees).toBe(2); const i = w.lv.doors.findIndex((d) => Math.abs(d.x - 9.85) < 0.1 && d.y === Y); w.doors[i].open = true; step(w, N); expect(smelt(w, w.guards[3])).toBe(true); });
});

describe('Bees, grown up', () => {
  up('bees.out bees.more', 'worse for him, or worse for his friends', () => { const go = (u: string[]) => { const w = at(['bees'], u, 11, [[3, 16, { f: -1 }], [4, 20, { f: -1 }]]); cast(w, 'bees', 5); const l: number[] = []; run(w, 1); for (let i = 0; i < 60 * 8; i++) { step(w, N); if (w.guards[4].bees > 0) l.push(1); } return [st(w) === 'ko', l.length > 0]; }; expect([go([]), go(['bees.out']), go(['bees.more'])]).toEqual([[false, false], [true, false], [false, true]]); });
});

describe('Monkey', () => {
  it('covers his eyes, and he goes for a walk with it on', () => { const w = at(['ape'], [], 14, [[3, 17]]); cast(w, 'ape', 3); const t = till(w, 3, () => w.guards[3].ape > 0); expect(t).toBeLessThan(1.5); expect([st(w), w.hero.ammo.ape]).toEqual(['stun', 1]); const x = w.guards[3].x; let saw = 0; Object.assign(w.hero, { x: 19.5, px: 19.5 }); for (let i = 0; i < 150; i++) { step(w, N); if (w.guards[3].seen || sees(w, w.guards[3])) saw++; } expect(saw).toBe(0); expect(w.guards[3].x - x).toBeGreaterThan(1.5); });
  it('gets bored after eight seconds, and comes home', () => { const w = at(['ape'], [], 14, [[3, 17, { f: -1 }]]); w.hero.hid = 99; cast(w, 'ape', 3); till(w, 3, () => w.guards[3].ape > 0); const t = till(w, 12, () => w.guards[3].ape <= 0); expect(t).toBeGreaterThan(7.4); expect(t).toBeLessThan(8.6); expect(st(w)).not.toBe('ko'); run(w, 6); expect(w.k.apes).toEqual([]); expect(st(w)).not.toBe('stun'); });
  it('his friend hits him, not it', () => { const w = at(['ape'], [], 11, [[3, 18], [4, 21, { f: -1 }]]); w.hero.hid = 99; cast(w, 'ape', 7); const l = run(w, 7); expect(l).toContain('swat'); expect([st(w), st(w, 4)]).toEqual(['ko', expect.stringMatching(/search|calm|curious/)]); expect(w.stats.felled).toBe(0); expect(w.k.apes).toEqual([]); });
  it('turns round at walls, opens doors, and doesn\u2019t look where he\u2019s going', () => { const w = at(['ape'], [], 20, [[3, 14, { f: -1 }]]); w.hero.hid = 99; cast(w, 'ape', -6); const l = run(w, 7.5); expect(l).toContain('bonk'); expect(w.guards[3].x).toBeLessThan(9.8); const o = at(['ape'], [], 20, [[3, 24.5, { f: 1 }]]); o.hero.hid = 99; o.doors[o.lv.doors.findIndex((d) => Math.abs(d.x - 25.85) < 0.1 && d.y === Y)].open = true; cast(o, 'ape', 4); run(o, 8); expect(o.guards[3].y).toBeGreaterThan(Y + 1); expect(['ko', 'dead']).toContain(st(o)); });
  it('stops at a shut door, and lets go of a man who\u2019s out cold', () => { const w = at(['ape'], [], 14, [[3, 6], [4, 17]]); cast(w, 'ape', -8); expect(w.hero.ammo.ape).toBe(2); cast(w, 'ape', 3); till(w, 3, () => w.guards[4].ape > 0); knock(w, w.guards[4]); run(w, 0.1); expect([st(w, 4), w.guards[4].ape]).toEqual(['ko', 0]); expect(w.k.apes[0].st).toBe('off'); });
  up('ape.hop ape.gun', 'on to whoever hit him, or off with his gun', () => { const go = (u: string[]) => { const w = at(['ape'], u, 11, [[3, 18], [4, 21, { f: -1 }]]); w.hero.hid = 99; cast(w, 'ape', 7); let on = false; for (let i = 0; i < 60 * 8; i++) { step(w, N); on ||= w.guards[4].ape > 0; } return [st(w) === 'ko', on, w.guards[3].bare]; }; expect(go([])).toEqual([true, false, false]); expect(go(['ape.hop'])).toEqual([true, true, false]); const w = at(['ape'], ['ape.gun'], 14, [[3, 17]]); cast(w, 'ape', 3); till(w, 3, () => w.guards[3].ape > 0); expect([w.guards[3].bare, w.k.apes[0].gun]).toEqual([true, 'gun']); });
});

describe('Shark', () => {
  const sea = (u: string[] = [], men: Parameters<typeof at>[3] = [[3, 17, { a: 12, b: 24.5, goal: 0, waitT: 0 }], [4, 22], [5, 24.6, { f: -1 }]]) => { const w = at(['shark'], u, 14, men); w.hero.x = w.hero.px = 2; tap(w, 'shark'); expect(finAt(w, 10, 0)).not.toBeNull(); cast(w, 'shark', 10); return w; };
  it('goes for whoever moves, and leaves when it has had enough', () => { const w = sea(); run(w, 12); expect(st(w)).toBe('dead'); expect([st(w, 4), st(w, 5)]).not.toContain('dead'); expect(w.k.fin).toBeNull(); expect(w.hero.ammo.shark).toBe(0); });
  up('shark.tame', 'it goes for you, too, otherwise', () => { const go = (u: string[]) => { const w = at(['shark'], u, 14); tap(w, 'shark'); cast(w, 'shark', 6); run(w, 0.4); run(w, 3, { mx: 1 }); return w.hero.wounds; }; expect(go([])).toBeLessThanOrEqual(3); const a = go([]), b = go(['shark.tame']); expect(a).toBe(1); expect(b).toBe(0); });
  up('shark.veg', 'up they come again', () => { const w = sea(['shark.veg']); run(w, 12); expect(st(w)).not.toBe('dead'); });
});

describe('Abduction', () => {
  it('takes anyone who is outside, and you say where he goes', () => {
    const w = at(['abduct'], [], 22, [[3, 32, STREET], [5, 19]]); expect([skyward(w, w.guards[3]), skyward(w, w.guards[5])]).toEqual([true, false]); cast(w, 'abduct', 10, 6); expect([w.k.beam?.id, w.hero.tool, w.hero.ammo.abduct]).toEqual([3, 'abduct', 1]); run(w, 1.5); expect(st(w)).toBe('away');
    const p = setDown(w, 7)!, v = dropView(w, 7)!; expect([v.x, v.y]).toEqual([p.x, p.y]); cast(w, 'abduct', 7); expect([w.hero.tool, w.hero.ammo.abduct]).toEqual([null, 1]); run(w, 1); expect([w.guards[3].x, w.guards[3].y]).toEqual([p.x, p.y]); expect(st(w)).toBe('stun'); run(w, 3); expect(st(w)).not.toBe('stun');
  });
  it('not on a man who is indoors', () => { const w = at(['abduct'], [], 22, [[5, 19]]); cast(w, 'abduct', -3); expect([w.hero.ammo.abduct, w.k.beam]).toEqual([2, null]); });
  it('on top of somebody else is two for one', () => { const w = at(['abduct'], [], 22, [[3, 33, STREET], [4, 31, { ...STREET, f: -1 }]]); cast(w, 'abduct', 11, 6); run(w, 1.5); const p = setDown(w, w.guards[4].x - 22)!; expect(p.on).toBe(4); cast(w, 'abduct', w.guards[4].x - 22); run(w, 1.2); expect([st(w), st(w, 4)]).toEqual(['ko', 'ko']); });
  it('forget about him and he comes back where he was', () => { const w = at(['abduct'], [], 22, [[3, 32, STREET]]); cast(w, 'abduct', 10, 6); run(w, 12); expect([w.guards[3].x, w.guards[3].y]).toEqual([32, 0]); expect([w.hero.tool, w.k.beam]).toEqual([null, null]); });
  up('abduct.out', 'he has had a long night', () => { const w = at(['abduct'], ['abduct.out'], 22, [[3, 32, STREET]]); cast(w, 'abduct', 10, 6); run(w, 1.5); cast(w, 'abduct', 10); run(w, 1.5); expect(st(w)).toBe('ko'); });
  up('abduct.roof', 'straight through the top of the building', () => { const top = -10.2, go = (u: string[]) => { const w = at(['abduct'], u, 14, [[3, 12, { y: top, py: top, top, homeY: top }]], false); cast(w, 'abduct', -2, -4); run(w, 1.5); return st(w); }; expect([go([]), go(['abduct.roof'])]).toEqual(['calm', 'away']); });
  up('x.fair', 'fair is fair', () => { const w = at(['abduct', 'herd'], ['x.fair'], 22, [[3, 32, STREET]]); cast(w, 'abduct', 10, 6); expect(w.goats.length).toBe(1); expect(Math.abs(w.goats[0].x - 32)).toBeLessThan(1); });
  up('x.freight', 'put him down gently', () => { const w = at(['abduct', 'ice'], ['x.freight'], 22, [[3, 32, STREET]]); cast(w, 'abduct', 10, 6); run(w, 1.5); cast(w, 'abduct', 10); run(w, 1); expect(w.guards[3].ice).toBeGreaterThan(0); });
});

describe('Passenger', () => {
  const eat = (u: string[] = [], men: Parameters<typeof at>[3] = [[3, 16.5, HOT]]) => { const w = at(['goo'], u, 14, men); w.hero.inv = 99; tap(w, 'goo'); till(w, 3, () => st(w) === 'ko' || st(w) === 'dead', { mx: 0.6 }); run(w, 0.5); return w; };
  it('down he goes, and out he comes, at somebody', () => { const w = eat([], [[3, 16.5, HOT], [4, 21, HOT]]); expect([w.guards[3].nook, w.k.gut?.id, w.hero.tool, w.hero.ammo.goo]).toEqual([-2, 3, 'goo', 1]); const v = spewView(w, 5, -0.4)!; expect(v.out).toContain(4); expect(v.dead).toEqual([]); cast(w, 'goo', 5, -0.4); run(w, 1.5); expect([st(w), st(w, 4), w.k.gut]).toEqual(['ko', 'ko', null]); expect(w.guards[3].nook).toBe(-1); expect(w.hero.ammo.goo).toBe(1); });
  it('it cannot keep him down for ever', () => { const w = eat(); run(w, T.gutTime + 1); expect([w.k.gut, w.hero.tool, st(w)]).toEqual([null, null, 'ko']); expect(Math.abs(w.guards[3].x - w.hero.x)).toBeLessThan(3); });
  up('goo.keep', 'not a crumb', () => { const w = at(['goo'], ['goo.keep'], 14, [[3, 16.5, HOT]]); w.hero.wounds = 1; w.hero.inv = 99; tap(w, 'goo'); run(w, 2, { mx: 0.6 }); expect([st(w), w.hero.wounds, w.k.gut, w.hero.tool]).toEqual(['dead', 0, null, null]); });
  up('goo.long', 'from over here', () => { const go = (u: string[]) => { const w = at(['goo'], u, 14, [[3, 19, HOT]]); w.hero.inv = 99; tap(w, 'goo'); run(w, 1.5); return st(w); }; expect([go([]), go(['goo.long'])]).toEqual(['fight', 'ko']); });
  up('x.bite', 'it does not like it when they shoot you', () => { const w = at(['goo', 'skin'], ['x.bite'], 14, [[3, 18, HOT]]); const l = run(w, 3); expect(l).toContain('gobble'); expect(st(w)).toBe('ko'); expect(w.hero.st).not.toBe('dead'); });
});

describe('Clipboard', () => {
  it('they see you coming and remember something', () => { const w = at(['clip'], [], 8, [[3, 13, { f: -1 }], [4, 15, { f: -1 }]]), n = w.stats.spotted; tap(w, 'clip'); run(w, 5, { mx: 0.5 }); expect(w.guards[3].x).toBeGreaterThan(17); expect(w.guards[4].x).toBeGreaterThan(18); expect(w.guards[3].f).toBe(1); expect(w.stats.spotted).toBe(n); });
  up('clip.close', 'back one into a corner and he will read it, unless it has a lanyard', () => { const go = (u: string[]) => { const w = at(['clip'], u, 12, [[3, 24, { f: -1 }]]); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: 25.7, x1: 26, y0: Y - 3.4, y1: Y }] }; tap(w, 'clip'); const l = run(w, 10, { mx: 0.55 }); return l.some((q) => /menu|blank|say\?/.test(q)); }; expect([go([]), go(['clip.close'])]).toEqual([true, false]); });
});

describe('Clipboard, for longer', () => { up('clip.long', 'twice the paperwork', () => { const t = (u: string[]) => { const w = at(['clip'], u, 14); tap(w, 'clip'); return w.hero.guise; }; expect(t(['clip.long'])).toBeGreaterThan(t([]) * 1.9); }); });

describe('Switch places', () => {
  it('with a man: he is where you were', () => { const w = at(['swap'], [], 14, [[3, 20]]); cast(w, 'swap', 6); expect([Math.round(w.hero.x), Math.round(w.guards[3].x)]).toEqual([20, 14]); });
  it('with a hostage: on your knees, and nobody counts them', () => {
    const w = newWorld(LEVELS.bank(), ['swap'], []); step(w, N); const q = w.hostages.find((o) => o.st === 'held')!, x = [3, -3, 4, -4, 5, -5].map((d) => q.x + d).find((v) => w.lv.spans.some((s) => Math.abs(s.y - q.y) < 0.1 && v > s.x0 + 0.5 && v < s.x1 - 0.5))!; Object.assign(w.hero, { x, px: x, y: q.y, py: q.y, peak: q.y, st: 'ground' }); w.guards.forEach((g, i) => { if (i) Object.assign(g, { st: 'ko', x: 500, px: 500, found: true }); });
    const g = w.guards[0]; Object.assign(g, { x: q.x + (x > q.x ? -1.2 : 1.2), y: q.y, py: q.y, homeY: q.y, st: 'calm', f: x > q.x ? 1 : -1, waitT: 99, kind: 'gun' }); g.px = g.x; tap(w, 'swap'); expect(swapAt(w, q.x - x, 0.5).q).toBe(q.id); const X = q.x; cast(w, 'swap', q.x - x, 0.5); expect([Math.round(w.hero.x), Math.round(q.x), w.k.knelt]).toEqual([Math.round(X), Math.round(x), q.id]); expect(sees(w, g)).toBe(0); run(w, 2); expect(st(w, 0)).toBe('calm'); run(w, 0.3, { mx: 1 }); expect(w.k.knelt).toBe(-1);
  });
});

describe('two of them together', () => {
  up('x.shift', 'he takes a friend with him', () => { const w = at(['guise', 'talk'], ['x.shift'], 14, [[3, 18, { f: -1 }], [4, 23, { f: -1 }], [5, 14.6, { st: 'ko' }]]); w.hero.guise = 99; cast(w, 'talk', 4); const l = run(w, 26); expect(l).toContain('x.shift'); expect([st(w), st(w, 4)]).toEqual(['yield', 'yield']); });
  up('x.inner', 'is that you, conscience?', () => { const w = at(['behind', 'talk'], ['x.inner'], 14, [[3, 15.2, { a: 15.2, b: 24, goal: 1, waitT: 0 }], [4, 24]]); tap(w, 'behind'); expect(w.k.tail).not.toBeNull(); run(w, 1); tap(w, 'talk'); const l = cast(w, 'talk', 1).concat(run(w, 10)); expect(l).toContain('x.inner'); expect(st(w)).toBe('yield'); expect(w.stats.spotted).toBe(0); });
  up('x.sign', 'come quickly', () => { const go = (u: string[]) => { const w = at(['wet', 'trip'], u, 18, [[3, 21], [4, 22.5], [5, 23.5], [2, 24.6], [1, 25.1]]); tap(w, 'wet'); tap(w, 'trip'); Object.assign(w.hero, { x: -4, px: -4, y: 0, py: 0, peak: 0, hid: 99 }); const l = run(w, 7); return [l.filter((q) => q === 'skid').length, w.guards.filter((g) => g.x < 400 && g.st === 'ko').length]; }; const a = go([]), b = go(['x.sign']); expect(a[0]).toBeLessThanOrEqual(3); expect(b[0]).toBeGreaterThanOrEqual(5); expect(b[1]).toBe(3); });
});
it('none left out', () => expect([...seen].filter((u) => !u.startsWith('x.')).sort()).toEqual(Object.keys(UPS).filter((u) => TRICKS.includes(UPS[u].p!) && !UPS[u].and && !MORE.includes(u)).sort()));
