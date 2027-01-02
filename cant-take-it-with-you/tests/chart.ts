/** Whether a street can be walked about, and has everything in its own place. */
import { arriveAt, houseBlocks, houseOf, isUpstairs, linesOf, outhousesOf, waysOf, windowsOf, type Plan } from '../src/house/plan';
import { typeOf } from '../src/items/catalogue';
import { outOf, type Block } from '../src/player/walk';
import { outlineOf, type Rect } from '../src/street/floor';
import type { Furnishing, Thing } from '../src/street/furnish';
import { BODY } from '../src/tuning';

export type Street = { readonly seed: number; readonly plan: Plan; readonly left: Furnishing };
type Say = (seed: number, what: string) => void;

/** A plan drawn on squares: 1 is somewhere you can stand. */
export class Chart {
  readonly cols: number;
  readonly rows: number;
  readonly cells: Uint8Array;
  readonly x0: number;
  readonly z0: number;

  constructor(plan: Plan, blocks: readonly Block[], radius: number, readonly cell: number) {
    const CELL = cell;
    const { left, right, far } = linesOf(plan);
    const back = Math.max(...plan.houses.map(({ plot }) => plot.z1));
    [this.x0, this.z0] = [left - 1, far - 1];
    this.cols = Math.ceil((right + 1 - this.x0) / CELL);
    this.rows = Math.ceil((back + 1 - this.z0) / CELL);
    this.cells = new Uint8Array(this.cols * this.rows).fill(1);
    for (const block of blocks) {
      const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
      const [a, b] = [this.#col(Math.min(...xs) - radius), this.#col(Math.max(...xs) + radius) + 1];
      const [c, d] = [this.#row(Math.min(...zs) - radius), this.#row(Math.max(...zs) + radius) + 1];
      for (let row = Math.max(0, c); row <= Math.min(this.rows - 1, d); row++) {
        for (let col = Math.max(0, a); col <= Math.min(this.cols - 1, b); col++) {
          const at = row * this.cols + col;
          if (this.cells[at] && outOf(block, this.x0 + (col + 0.5) * CELL, this.z0 + (row + 0.5) * CELL).away < radius) this.cells[at] = 0;
        }
      }
    }
  }
  #col = (x: number) => Math.floor((x - this.x0) / this.cell);
  #row = (z: number) => Math.floor((z - this.z0) / this.cell);

  /** Everywhere that can be walked to from here. */
  from(x: number, z: number): (x: number, z: number, near?: number) => boolean {
    const { cols, rows, cells } = this;
    const seen = new Uint8Array(cells.length);
    const start = this.#row(z) * cols + this.#col(x);
    const queue = [start];
    seen[start] = 1;
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i]!;
      const col = at % cols;
      for (const next of [col > 0 ? at - 1 : -1, col < cols - 1 ? at + 1 : -1, at - cols, at + cols]) {
        if (next < 0 || next >= cols * rows || seen[next] || !cells[next]) continue;
        seen[next] = 1;
        queue.push(next);
      }
    }
    return (px, pz, near = 0.25) => {
      const reach = Math.ceil(near / this.cell);
      for (let dr = -reach; dr <= reach; dr++) for (let dc = -reach; dc <= reach; dc++) if (seen[(this.#row(pz) + dr) * cols + this.#col(px) + dc]) return true;
      return false;
    };
  }
}

export const shapeOf = ({ type, at }: Thing) => {
  const [wide, high, deep] = typeOf(type).size;
  return at.how === 'stand' ? { x: at.x, z: at.z, face: at.face, wide, deep, high } : null;
};
function corners(thing: Thing): Block {
  const { x, z, face, wide, deep } = shapeOf(thing)!;
  const [s, c] = [Math.sin((face * Math.PI) / 180), Math.cos((face * Math.PI) / 180)];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a! * wide * c + b! * deep * s) / 2, z + (-a! * wide * s + b! * deep * c) / 2]);
}
const inTheWay = (thing: Thing) => {
  const { kind, walkOn } = typeOf(thing.type);
  return thing.at.how === 'stand' && kind === 'furniture' && !walkOn;
};
export const inHouse = (plan: Plan, { things }: Furnishing, house: number) => things.filter(({ room }) => houseOf(plan, room) === house);

function check({ seed, plan, left }: Street, cell: number, say: Say): void {
  const standing = left.things.filter(inTheWay);
  const chart = (storey: 0 | 1) => new Chart(plan, [...houseBlocks(plan, true, storey), ...standing.filter(({ room }) => isUpstairs(plan, room) === (storey === 1)).map(corners)], BODY.radius, cell);
  const { x, z } = arriveAt(plan);
  const reached = chart(0).from(x, z);
  const above = plan.stairs?.length ? chart(1) : null;
  // Up the stairs, and everywhere there is to go from the top of them.
  const up = new Map((plan.stairs ?? []).map(({ landing, x0, x1, from, to }) => {
    const way = Math.sign(to - from);
    if (!reached((x0 + x1) / 2, from - way * 0.4)) say(seed, `no way to the stairs up to room ${landing}`);
    return [houseOf(plan, landing), above!.from((x0 + x1) / 2, to + way * 0.4)] as const;
  }));
  plan.rooms.forEach((room, i) => {
    // Somewhere near the middle, wherever that happens to be clear.
    if (!(isUpstairs(plan, i) ? up.get(houseOf(plan, i))! : reached)((room.x0 + room.x1) / 2, (room.z0 + room.z1) / 2, Math.min(room.x1 - room.x0, room.z1 - room.z0) > 6 ? 1.3 : 0.9)) say(seed, `no way to the ${room.name} (${i})`);
  });
  plan.houses.forEach(({ rooms }, house) => {
    // Standing on both sides of each way out.
    const outs = waysOf(plan).filter(({ a, b }) => [a, b].some((r) => r < 0) && [a, b].some((r) => r >= rooms[0] && r < rooms[1]));
    const doors = outs.filter(({ x: dx, z: dz, along }) => [-0.6, 0.6].every((off) => (along === 'x' ? reached(dx, dz + off) : reached(dx + off, dz))));
    const windows = windowsOf(plan).filter(({ room, climbs, y, along, x: wx, z: wz, out }) => {
      if (!climbs || y || room < rooms[0] || room >= rooms[1]) return false;
      return [0.65, -0.65].every((off) => (along === 'x' ? reached(wx, wz + off * out, 0.55) : reached(wx + off * out, wz, 0.55)));
    });
    if (!doors.length) say(seed, `house ${house} can't be entered`);
    if (doors.length + windows.length < 2) say(seed, `house ${house} has ${doors.length} doors and ${windows.length} windows to leave by`);
    if (doors.length !== outs.length) say(seed, `house ${house} has a door that's blocked`);
  });
  // And into the sheds and greenhouses, up to the bench.
  for (const { kind, x: sx, z: sz } of outhousesOf(plan)) if (!reached(sx, sz - 0.1, 0.1)) say(seed, `the ${kind} can't be got into`);
}

/** Every room, door and way out can be got to from the van. Coarsely to begin with, and again more carefully wherever that finds something. */
export function walkable(street: Street, say: Say): void {
  for (const cell of [0.16, 0.07]) {
    let doubts = 0;
    check(street, cell, () => doubts++);
    if (!doubts) return;
  }
  check(street, 0.035, say);
}

/** Nothing's inside anything else, or outside the room it belongs to. */
export function crowding({ seed, plan, left }: Street, say: Say): void {
  for (const { room, side, from, to } of plan.counters) {
    const { x0, x1, z0, z1 } = plan.rooms[room]!;
    const [low, high] = side === 'left' || side === 'right' ? [z0, z1] : [x0, x1];
    if (from < low - 0.001 || to > high + 0.001) say(seed, `the worktop in room ${room} goes through the wall`);
  }
  const standing = left.things.filter((thing) => thing.at.how === 'stand' && typeOf(thing.type).kind === 'furniture' && !typeOf(thing.type).under);
  const boxes = standing.map((thing) => ({ thing, rect: outlineOf(shapeOf(thing)!) }));
  const meet = (a: Rect, b: Rect) => a.x0 < b.x1 - 0.003 && a.x1 > b.x0 + 0.003 && a.z0 < b.z1 - 0.003 && a.z1 > b.z0 + 0.003;
  for (let i = 0; i < boxes.length; i++) {
    const { thing, rect } = boxes[i]!;
    const { x0, x1, z0, z1 } = plan.rooms[thing.room]!;
    if (rect.x0 < x0 || rect.x1 > x1 || rect.z0 < z0 || rect.z1 > z1) say(seed, `${thing.type} goes through a wall`);
    for (let j = i + 1; j < boxes.length; j++) {
      const other = boxes[j]!;
      if (other.thing.room !== thing.room || !meet(rect, other.rect)) continue;
      // Chairs go a little way under tables.
      if (['chair,diningTable', 'chair,pubTable'].includes([thing.type, other.thing.type].sort().join())) continue;
      say(seed, `${thing.type} and ${other.thing.type} share a place in room ${thing.room}`);
    }
  }
}
