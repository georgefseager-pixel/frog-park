import { generate, type Sort } from '../src/sim/gen';
import type { Level } from '../src/sim/level';
import type { Jail } from '../src/sim/cell';
import type { Outside } from '../src/sim/out';
/** The first place of its sort with what the test needs in it. They're all made by rule, so which one that is changes whenever the rules do. */
export function find(sort: Sort | Outside | Jail, step: number, ok: (l: Level) => unknown): Level {
  for (let i = 0; i < 400; i++) { const l = generate(`${sort}-t${i.toString(36)}-${step}`); if (ok(l)) return l; } throw new Error(`no ${sort} like that`);
}
/** Open water you could fall straight into, with nothing over it or just under it. */
export function brink(l: Level): number | null {
  for (const q of l.out!.water ?? []) if (q.y0 === l.out!.sea) for (let x = Math.max(l.bounds.x0 + 3, q.x0 + 1.3); x < Math.min(l.bounds.x1 - 3, q.x1 - 1.3); x += 0.2) if (!l.solids.some((s) => s.x1 > x - 1.3 && s.x0 < x + 1.3 && s.y1 > -14 && s.y0 < q.y0 + 2.4 && s.k !== 'out')) return x;
  return null;
}
