import { describe, expect, it } from 'vitest';
import { generate, SORTS } from '../src/sim/gen';
import { isOutside } from '../src/sim/out';
import { ALL_FOES, FOES } from '../src/sim/foes';
import { LEVELS, type Level } from '../src/sim/level';
import { boarded, newWorld, roomAt, step, targets, type Cmd } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 };
/** Stand in the street with nothing in your pockets, walk at the wall, open whatever's there and get in. */
const back = (l: Level, side: -1 | 1) => { const w = newWorld({ ...l, extra: ['boards'] }), B = l.building; w.guards.forEach((g) => Object.assign(g, { st: 'away', x: 900, y: 900 })); w.cops = null as never; const x = side < 0 ? B.x0 - 1.2 : B.x1 + 1.2; Object.assign(w.hero, { x, px: x, y: 0, py: 0, peak: 0, st: 'ground' }); for (let i = 0; i < 60 * 8; i++) { const t = targets(w).find((q) => (q.kind === 'door' || q.kind === 'pane') && q.label !== 'Close'); step(w, { ...N, mx: -side, my: 0, ...(t && i % 20 === 5 ? { use: [t.kind, t.id] } : i > 90 && i % 120 === 95 ? { leap: [-side * 5, -4] } : {}) }); if (roomAt(l, w.hero.x, w.hero.y - 0.8) >= 0) return true; } return false; };
describe('ending up outside', () => {
  it('there\u2019s always a way back in off the street, both sides', () => { for (const s of [...SORTS, ...ALL_FOES.filter((f) => !isOutside(FOES[f].home))]) for (let i = 0; i < 14; i++) { const l = generate(`${s}-s${i}-${i % 6}`); expect([l.id, back(l, -1), back(l, 1)]).toEqual([l.id, true, true]); } }, 60000);
  it('in the hand-made ones too', () => { for (const [k, f] of Object.entries(LEVELS)) if (!f().out?.road) expect([k, back(f(), -1), back(f(), 1)]).toEqual([k, true, true]); });
  it('street windows are never boarded', () => { for (let i = 0; i < 20; i++) { const w = newWorld({ ...generate(`flats-s${i}-2`), extra: ['boards'] }); w.lv.panes.forEach((p, k) => { if (!p.flat && p.y1 > -1.5 && p.y1 <= 0 && Math.min(Math.abs(p.x0), Math.abs(p.x0 - w.lv.building.x1)) < 0.7) expect(boarded(w, k)).toBe(false); }); } });
});
