import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { mood } from '../src/sim/police';
import { ALL_POWERS, POWERS, trained, type PowerId } from '../src/sim/powers';
import { free, newWorld, step, targets, upright, type Cmd, type Guard, type World } from '../src/sim/sim';

/** Every power there is, used on a man in every state he can be in, and used in every state you can be in. Each of these was once a bug somewhere. */
const N: Cmd = { mx: 0, my: 0 }, y = F[2], HOT = { st: 'fight', seen: true, aware: 1, f: -1, lx: 14, ly: y };
type Some = Partial<Guard> | Record<string, unknown>;
const go = (w: World, c: Partial<Cmd> = {}, n = 1) => { for (let i = 0; i < n; i++) { w.hero.inv = 99; step(w, { ...N, ...(i ? { mx: c.mx ?? 0, my: c.my ?? 0 } : c) }); } };
/** One man, three metres off, on an open floor. Everybody else is out of it. */
function room(kit: PowerId[], g: Some, o: { cop?: boolean; stair?: boolean; d?: number; ups?: string[] } = {}): [World, Guard] {
  const base = LEVELS.mercer(), d = o.d ?? 3, X = 14 + d, lv = { ...base, solids: [...base.solids, { k: 'slab' as const, x0: 10, x1: 25.7, y0: y, y1: y + 0.3 }], police: { x: -5, here: true }, ...(o.stair ? { stairs: [{ x0: X - 1.6, y0: y, x1: X + 1.6, y1: y - 3.4 }] } : {}) }, w = newWorld(lv, kit, o.ups ?? []);
  const id = o.cop ? w.guards.findIndex((q) => q.cop) : 3; Object.assign(w.cops!, { in: true, heat: 0, eta: 0 });
  for (const q of w.guards) Object.assign(q, q.id === id ? { x: X, px: X, y, py: y, top: y, homeY: y, a: X, b: X, waitT: 99, kind: 'gun', look: 'gun', helm: false, ...g } : q.cop ? { st: 'away', x: -900, y: 900 } : { st: 'ko', found: true, x: 500, px: 500 });
  const m = w.guards[id]; if (o.stair) Object.assign(m, { stair: 0, sdir: 1, go: 0.45, x: X - 0.16, px: X - 0.16, y: y - 1.53, py: y - 1.53 });
  Object.assign(w.hero, { x: 14, px: 14, y, py: y, peak: y, st: 'ground', f: 1, focus: 3, inv: 99 }); w.lights.fill(true); return [w, m];
}
const CLOSE: PowerId[] = ['claw', 'nerve', 'drain', 'volt', 'pan', 'shadow', 'box'];
function use(w: World, k: PowerId, g: Guard) {
  const h = w.hero; go(w, { pick: k }); if (POWERS[k].use === 'aim') go(w, { cast: k === 'glide' ? [8, 0] : k === 'chair' || k === 'breath' ? [5, 0] : [g.x - h.x, g.y - 1 - (h.y - h.h * (k === 'hook' || k === 'rang' || k === 'blade' ? 0.7 : 0.8))] });
  if (k === 'bomb') { w.charge = { x: g.x - 2.6, y: h.y - 0.1 }; go(w, { pick: k }); } if (k === 'quick') { for (let i = 0; i < 3 && w.bead; i++) go(w, { cast: [g.x - h.x, g.y - 1.2 - (h.y - 1.2)] }); go(w, { pick: k }); } if (k === 'hole') { go(w, {}, 70); go(w, { cast: [1, 0] }); }
  if (['speed', 'phase', 'grow', 'armour', 'bull', 'fly'].includes(k)) for (let i = 0; i < 60 && h.x < g.x + 0.4; i++) go(w, { mx: 1 });
}
const MEN: Record<string, [Some, { cop?: boolean; stair?: boolean }?]> = {
  frozen: [{ st: 'stun', t: 9, ice: 9 }], webbed: [{ st: 'stun', t: 8, web: 8 }], 'a frog': [{ st: 'stun', t: 12, frog: 12 }], 'covered in bees': [{ st: 'stun', t: 6.2, bees: 6, kind: 'thug', f: 1 }], floating: [{ st: 'stun', t: 6.4, float: 2.4, kind: 'thug' }],
  'giving up': [{ st: 'yield', kind: 'thug', f: -1, quietT: -60 }], 'on your side': [{ st: 'search', f: 1 }, { cop: true }], 'on the stairs': [HOT, { stair: true }], fighting: [HOT],
};
/** What nobody should ever be seen doing. */
const odd = (g: Guard) => (upright(g) && g.st !== 'stun' && g.st !== 'pinned' && g.st !== 'held' && g.st !== 'lift' ? ([[g.ice, 'walks about frozen'], [g.web, 'walks about in a web'], [g.frog, 'fights as a frog'], [g.bees, 'ignores the bees'], [g.float, 'walks on air']] as const).filter(([n]) => n > 0).map(([, t]) => t) : []);
/** You have to point these at somebody, so it's your own fault. */
const YOURS: PowerId[] = ['blade', 'toss', 'rang', 'laser', 'bomb', 'rocket', 'melt', 'coin', 'quick', 'force'];
describe('every power on a man in every state', () => {
  for (const [name, [g, o]] of Object.entries(MEN)) it(name, { timeout: 30000 }, () => {
    const wrong = new Set<string>(); for (const k of ALL_POWERS) {
      if (POWERS[k].use === 'keep') continue; const [w, m] = room([k], { ...g }, { ...o, d: CLOSE.includes(k) ? 1.3 : k === 'melt' ? 2 : 3 }); go(w); use(w, k, m);
      for (let i = 0; i < 420; i++) { go(w); for (const e of odd(m)) wrong.add(`${k}: ${e}`); if (name === 'giving up' && m.st === 'fight') wrong.add(`${k}: fights after giving up`); }
      if (upright(m) && m.st !== 'away' && m.stair < 0 && !free(w, m.x, m.y - 0.02, 1)) wrong.add(`${k}: ends up in a wall`); if (!Number.isFinite(m.x + m.y)) wrong.add(`${k}: is nowhere`); if (o?.cop && !YOURS.includes(k) && (mood(w) < 0 || w.stats.copDown + w.stats.copKill)) wrong.add(`${k}: picks on the police`);
    } expect([...wrong]).toEqual([]);
  });
  it('nobody who\u2019s frozen solid gets called out, or thinks anything', () => { for (const k of ['duel', 'mind'] as PowerId[]) for (const s of ['frozen', 'webbed']) { const [w, g] = room([k], { ...MEN[s][0] }), n = w.hero.focus, a = w.hero.ammo[k]; use(w, k, g); expect([k, s, g.st, g.mind > 0, w.hero.focus, w.hero.ammo[k]]).toEqual([k, s, 'stun', false, n, a]); } });
  it('you can turn into a giant in mid-air, even with your head on the ceiling', () => { const [w] = room(['fly', 'grow'], HOT); go(w, { pick: 'fly' }); go(w, { my: -1 }, 60); expect(w.hero.st).toBe('fly'); go(w, { pick: 'grow' }); expect([w.hero.giant > 0, w.hero.st]).toEqual([true, 'air']); });
  it('two men you brought back don\u2019t fight each other', () => {
    const [w, a] = room([], { st: 'stun', t: 0, mind: 15, risen: true }), b = w.guards[4]; Object.assign(b, { ...a, id: 4, x: 18.5, px: 18.5 }); go(w, {}, 400); expect([a.st, b.st]).toEqual(['stun', 'stun']);
  });
  it('a policeman without a gun doesn\u2019t fire it', () => {
    const shots = (g: Some) => { const [w] = room([], { ...HOT, quietT: 5, ...g }, { cop: true }); w.rep = -2; w.cops!.heat = 2; let n = 0; for (let i = 0; i < 400; i++) { Object.assign(w.hero, { x: 14, y }); go(w); n += w.ev.filter((e) => e.k === 'shot').length; } return n; };
    expect(shots({})).toBeGreaterThan(0); expect(shots({ kind: 'thug', bare: true })).toBe(0);
  });
});
/** Things you can be in the middle of, and how you get there. */
const YOU: Record<string, [PowerId[], (w: World) => void, string[]?]> = {
  giant: [['grow'], (w) => go(w, { pick: 'grow' })], tiny: [['shrink'], (w) => go(w, { pick: 'shrink' })], 'in a box': [['box'], (w) => go(w, { pick: 'box' })], charging: [['bull'], (w) => { go(w, { pick: 'bull' }); go(w, { mx: 1 }, 4); }], rolling: [['roll'], (w) => go(w, { pick: 'roll' }, 3)], 'playing dead': [['sham'], (w) => go(w, { pick: 'sham' }, 40)],
  flying: [['fly'], (w) => go(w, { pick: 'fly' }, 10)], 'behind a pan': [['pan'], (w) => go(w, { pick: 'pan' })], 'in the chair': [['chair'], (w) => { go(w, { pick: 'chair' }); const q = targets(w).find((t) => t.kind === 'chair'); if (q) go(w, { use: ['chair', q.id] }); }], 'on the goat': [['herd'], (w) => { go(w, { pick: 'herd' }, 5); w.goats[0].x = w.hero.x; go(w, { use: ['goat', w.goats[0].id] }); }, ['herd.back']],
};
const both = (w: World): string[] => {
  const h = w.hero, on: Record<string, boolean> = { giant: h.giant > 0, tiny: h.tiny > 0, box: h.box, charging: h.rush > 0, rolling: h.roll > 0, dead: h.sham > 0, pan: h.pan > 0, chair: h.seat >= 0, goat: h.mount >= 0, clip: h.guise > 0, soul: !!h.soul, flying: h.st === 'fly' || h.st === 'zip', busy: ['pin', 'choke', 'cling', 'climb', 'hang'].includes(h.st) };
  return ([['box', 'giant', 'tiny', 'charging', 'rolling', 'dead', 'pan', 'chair', 'goat', 'clip', 'soul', 'flying', 'busy'], ['giant', 'tiny', 'chair', 'goat', 'clip', 'soul'], ['tiny', 'chair', 'goat', 'soul'], ['charging', 'rolling', 'dead', 'chair', 'goat', 'flying', 'busy'], ['rolling', 'dead', 'chair', 'goat', 'flying', 'busy'], ['dead', 'pan', 'chair', 'goat', 'flying', 'busy'], ['chair', 'goat', 'flying', 'busy'], ['goat', 'flying', 'busy']] as const).flatMap(([a, ...l]) => (on[a] ? l.filter((b) => on[b]).map((b) => `${a} and ${b}`) : []));
};
describe('every power, whatever you\u2019re in the middle of', () => {
  for (const [name, [kit, start, ups]] of Object.entries(YOU)) it(name, { timeout: 30000 }, () => {
    const wrong = new Set<string>(); for (const k of ALL_POWERS) {
      if (POWERS[k].use === 'keep' || k === 'side') continue; const [w] = room([...new Set([...kit, k])], { ...HOT }, { ups }), h = w.hero; go(w); start(w); h.ammo[k] = Math.max(2, h.ammo[k] ?? 0); h.focus = 3; delete h.wait[k]; const a = h.ammo[k], f = h.focus; let empty = false, held: Record<string, number> = {};
      const see = () => { empty ||= w.ev.some((e) => e.k === 'fx' && e.name === 'empty'); const now = both(w); held = Object.fromEntries(now.map((q) => [q, (held[q] ?? 0) + 1])); for (const q of now) if (held[q] === 4) wrong.add(`${k}: ${q}`); };
      go(w, { pick: k }); see(); if (h.tool === k && POWERS[k].use === 'aim') { go(w, { cast: k === 'glide' || k === 'hook' ? [7, -2.5] : [2.6, 0.2] }); see(); } if (empty && (h.ammo[k]! < a! || (trained(k) && h.focus < f))) wrong.add(`${k}: charged for nothing`); for (let i = 0; i < 90; i++) { go(w); see(); }
    } expect([...wrong]).toEqual([]);
  });
  it('you can use your hands on the stairs, and keep your feet', () => {
    for (const [k, works] of [['laser', true], ['blade', true], ['ice', true], ['hook', false], ['blink', false]] as const) { const [w, g] = room([k], HOT, { stair: true }); Object.assign(g, { x: 20, px: 20, y: y - 3.4, py: y - 3.4, stair: -1 }); Object.assign(w.hero, { st: 'stairs', stair: 0, sdir: 1, t: 0.2, push: 0 }); go(w, { pick: k }); const n = w.hero.ammo[k]; go(w, { cast: [3, -2] }); expect([k, w.hero.st, k === 'hook' || k === 'blink' ? works : w.hero.ammo[k]! < n!]).toEqual([k, 'stairs', works]); }
  });
});
