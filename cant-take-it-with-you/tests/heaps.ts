/** Measures how far hard things in a drawer go into each other, with their real shapes. */
import { CONTENTS, DRAWER } from '../src/tuning';
import { solidOf } from '../src/art/shapes';
import { typeOf, type TypeKey } from '../src/items/catalogue';
import { makeRng } from '../src/rng';
import { Body } from '../src/rummage/body';
import { makeCloth } from '../src/rummage/cloth';
import { fillContainer, type ContentKind } from '../src/rummage/fill';
import { Pile, scatter } from '../src/rummage/pile';

export function realBody(type: TypeKey, variation: number, id: string, seed: number): Body {
  const { cloth, footprint } = typeOf(type);
  if (!cloth) return new Body(id, solidOf(type, variation).profile(), null);
  const room = { width: footprint.cols * DRAWER.square - 0.012, length: footprint.rows * DRAWER.square - 0.012, height: 0.056 };
  const made = makeCloth(cloth, room, makeRng(seed));
  return new Body(id, made.profile, made);
}

export const typeIn = (body: Body) => body.id.split('-')[0]!;

export function heapOf(kind: ContentKind, seed: number): Pile {
  const rng = makeRng(seed);
  const pile = new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);
  scatter(pile, fillContainer(rng, kind).map(({ type, variation }, i) => realBody(type, variation, `${type}-${i}`, seed * 100 + i)), rng);
  return pile;
}

export const KINDS = Object.keys(CONTENTS) as ContentKind[];

const CELL = 0.004;
const COLS = Math.round(DRAWER.width / CELL);
const ROWS = Math.round(DRAWER.depth / CELL);

/** The top and underside of one hard thing over each bit of the drawer. */
function spanOf({ target, profile: p }: Body): { top: Float32Array; bottom: Float32Array } {
  const top = new Float32Array(COLS * ROWS).fill(-Infinity);
  const bottom = new Float32Array(COLS * ROWS).fill(Infinity);
  const [cos, sin] = [Math.cos(target.angle), Math.sin(target.angle)];
  for (let i = 0; i < top.length; i++) {
    const dx = ((i % COLS) + 0.5) * CELL - DRAWER.width / 2 - target.x;
    const dz = (Math.floor(i / COLS) + 0.5) * CELL - DRAWER.depth / 2 - target.z;
    const col = Math.floor((dx * cos - dz * sin) / p.cell + p.nx / 2);
    const row = Math.floor((dx * sin + dz * cos) / p.cell + p.nz / 2);
    if (col < 0 || row < 0 || col >= p.nx || row >= p.nz) continue;
    const at = row * p.nx + col;
    if (p.top[at] === -Infinity) continue;
    const y = target.y + dx * target.slopeX + dz * target.slopeZ;
    top[i] = y + p.top[at]!;
    bottom[i] = y + p.bottom[at]!;
  }
  return { top, bottom };
}

export type Clash = { readonly a: string; readonly b: string; readonly deep: number; readonly area: number };

/** Every pair of hard things that go into each other by more than `slack`, over more than a few squares. */
export function clashes(pile: Pile, slack = 0.002): Clash[] {
  const hard = pile.bodies.filter(({ cloth }) => !cloth).map((body) => ({ id: body.id, ...spanOf(body) }));
  const out: Clash[] = [];
  hard.forEach((a, i) => {
    for (const b of hard.slice(i + 1)) {
      let deep = 0;
      let area = 0;
      for (let k = 0; k < a.top.length; k++) {
        if (a.top[k] === -Infinity || b.top[k] === -Infinity) continue;
        const into = Math.min(a.top[k]! - b.bottom[k]!, b.top[k]! - a.bottom[k]!);
        if (into <= slack) continue;
        deep = Math.max(deep, into);
        area += CELL * CELL;
      }
      if (area > 4e-5) out.push({ a: a.id, b: b.id, deep, area });
    }
  });
  return out;
}

/** How high the highest hard thing stands. */
export const highest = (pile: Pile) => Math.max(0, ...pile.bodies.filter(({ cloth }) => !cloth).map((body) => Math.max(...spanOf(body).top)));
