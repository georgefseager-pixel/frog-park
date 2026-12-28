import { describe, expect, it } from 'vitest';
import { ALL_FOES } from '../src/sim/foes';
import { generate, newCode, PLACES } from '../src/sim/gen';
import type { Level } from '../src/sim/level';
import { BACKSTAGE } from '../src/view/backstage';
import { USUAL } from '../src/view/decor';
import { Draw, FURNITURE } from '../src/view/furniture';
import { GRAND } from '../src/view/grand';
const paper: unknown = new Proxy(() => 0, { get: () => paper, apply: () => paper });
/** Draws nothing, and remembers how far it got. */
class Tape extends Draw {
  top = 1e9; left = 1e9; right = -1e9; constructor() { super(paper as never); }
  private at(x0: number, y0: number, x1: number) { this.top = Math.min(this.top, y0); this.left = Math.min(this.left, x0); this.right = Math.max(this.right, x1); return this; }
  override r(x: number, y: number, w: number) { return this.at(x, y, x + w); } override rr(x: number, y: number, w: number) { return this.at(x, y, x + w); } override c(x: number, y: number, r: number) { return this.at(x - r, y - r, x + r); } override e(x: number, y: number, p: number, q: number) { return this.at(x - p, y - q, x + p); }
  override o(x: number, y: number, r: number) { return this.at(x - r, y - r, x + r); } override p(l: number[]) { for (let i = 0; i < l.length; i += 2) this.at(l[i], l[i + 1], l[i]); return this; } override l(l: number[]) { return this.p(l); }
}
const ART: Record<string, (d: never, x: number, y: number, style?: string) => void> = { ...BACKSTAGE, ...GRAND, ...FURNITURE, ...USUAL };
/** Whatever goes through the ceiling, a gallery or a wall. */
function pokes(l: Level): string[] {
  const out: string[] = []; for (const p of l.props) {
    if (p.k === 'van') continue; const f = ART[p.k], r = l.rooms.find((q) => p.x > q.x0 && p.x < q.x1 && Math.abs(q.y1 - p.y) < 0.3); expect(f, p.k).toBeTruthy(); if (!r) continue; const d = new Tape(); f(d as never, p.x, p.y, r.style);
    const lid = Math.max(r.y0, ...l.solids.filter((s) => s.y1 < p.y - 0.6 && s.x0 < p.x + 0.3 && s.x1 > p.x - 0.3).map((s) => s.y1)); if (d.top < lid - 0.12) out.push(`${l.id} ${r.name}: ${p.k} through the ceiling`); if (d.left < r.x0 - 0.32 || d.right > r.x1 + 0.32) out.push(`${l.id} ${r.name}: ${p.k} through the wall`);
  } return out;
}
let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
describe('the furniture', () => {
  for (const [name, all] of [['places', PLACES], ['villains', ALL_FOES], ['mechs', ['mech', 'mech', 'mech', 'mech']]] as const) it(`fits in the room it\u2019s in: ${name}`, () => { for (const v of all) for (let n = 0; n < 14; n++) expect(pokes(generate(newCode(v, n % 6, rnd)))).toEqual([]); }, 60000);
  it('a torpedo room has torpedoes in it', () => { let n = 0; for (let i = 0; i < 60; i++) { const l = generate(newCode('docks', i % 6, rnd)), r = l.rooms.find((q) => q.name === 'Torpedo room'); if (r) { n++; expect(l.props.some((p) => p.k === 'torpedo' && p.x > r.x0 && p.x < r.x1)).toBe(true); } } expect(n).toBeGreaterThan(2); }, 60000);
});
