/** One room's floor, while it's being furnished: what's taken, what has to stay clear, and whether you can still get about. */
import { BATH, COUNTER, houseOf, inGarden, isShutter, LAVATORY, LUMPS, RAIL, roomOf, upright, wellOf, windowsOf, type Plan, type RoomPlan, type Side } from '../house/plan';
import { BODY } from '../tuning';

export type Rect = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
/** Something standing on the floor. `face` is which way its front looks, in degrees: 0 is towards the back of the house. */
export type Stood = { readonly x: number; readonly z: number; readonly face: number; readonly wide: number; readonly deep: number; readonly high: number };

const CELL = 0.1;
/** Everybody needs this much room, and a little over. */
const GIRTH = BODY.radius + 0.03;
/** Nothing stands right up against the skirting. */
export const GAP = 0.035;

const overlap = (a: Rect, b: Rect, slack = 0) => a.x0 < b.x1 - slack && a.x1 > b.x0 + slack && a.z0 < b.z1 - slack && a.z1 > b.z0 + slack;
const around = (x: number, z: number, wide: number, deep: number): Rect => ({ x0: x - wide / 2, x1: x + wide / 2, z0: z - deep / 2, z1: z + deep / 2 });

/** The box round something turned any way at all. */
export function outlineOf({ x, z, face, wide, deep }: Stood): Rect {
  const a = (face * Math.PI) / 180;
  const [c, s] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  return around(x, z, wide * c + deep * s, wide * s + deep * c);
}

/** The strip of floor in front of something, where you'd stand to use it. */
export function frontOf({ x, z, face, wide, deep }: Stood, reach: number, side = 0): Rect {
  const a = (face * Math.PI) / 180;
  const off = deep / 2 + reach / 2;
  return outlineOf({ x: x + Math.sin(a) * off, z: z + Math.cos(a) * off, face, wide: wide + side, deep: reach, high: 0 });
}

/** Which way something faces with its back to this wall. */
export const FACES: Readonly<Record<Side, number>> = { front: 0, back: 180, left: 90, right: 270 };

export class Floor {
  readonly room: RoomPlan;
  /** What can't be walked through. */
  readonly #solid: Rect[] = [];
  /** What can't be stood on by furniture, because somebody has to be able to get past. */
  readonly #clear: Rect[] = [];
  /** What the doors sweep. */
  readonly #swings: Rect[] = [];
  /** Small things already lying about. */
  readonly #litter: Rect[] = [];
  /** Glass, with how high its sill is. Nothing taller goes in front. */
  readonly #glass: { readonly rect: Rect; readonly sill: number }[] = [];
  /** Places that must all still be reached from each other. */
  readonly #stops: { readonly x: number; readonly z: number }[] = [];
  readonly #cols: number;
  readonly #rows: number;
  /** How many things are in the way of standing in each cell. */
  readonly #crowd: Uint8Array;

  constructor(
    readonly plan: Plan,
    readonly index: number,
  ) {
    const room = (this.room = plan.rooms[index]!);
    this.#cols = Math.ceil((room.x1 - room.x0) / CELL);
    this.#rows = Math.ceil((room.z1 - room.z0) / CELL);
    this.#crowd = new Uint8Array(this.#cols * this.#rows);
    const { x0, x1, z0, z1 } = room;
    // Nobody stands inside the walls either.
    for (const wall of [around((x0 + x1) / 2, z0 - 0.5, 30, 1), around((x0 + x1) / 2, z1 + 0.5, 30, 1), around(x0 - 0.5, (z0 + z1) / 2, 1, 30), around(x1 + 0.5, (z0 + z1) / 2, 1, 30)]) this.#stamp(wall);

    const leaves: Rect[] = [];
    for (const side of ['front', 'back', 'left', 'right'] as const) {
      for (const { kind, at, width } of room.openings[side] ?? []) {
        if (kind !== 'doorway') continue;
        const line = { front: z0, back: z1, left: x0, right: x1 }[side];
        const inwards = side === 'front' || side === 'left' ? 1 : -1;
        const door = plan.doors.find(({ x, z, along, kind: sort, y = 0 }) => !inGarden(sort) && Math.abs(y - (room.y ?? 0)) < 1 && Math.abs((along === 'x' ? x : z) - at) < 0.1 && Math.abs((along === 'x' ? z : x) - line) < 0.32 && (along === 'x') === !upright(side));
        // A door swings through a square as deep as it's wide. Without one, or on its other side, you only need to get by.
        // Shutters go up out of the way, but nobody stands anything in front of one.
        const swings = door && door.into === inwards && !isShutter(door);
        const deep = swings ? width + 0.06 : door && isShutter(door) && width > 2 ? 2.2 : 0.72;
        const [a, b] = [at - width / 2 - 0.06, at + width / 2 + 0.06];
        const [near, far] = [line, line + inwards * deep].sort((p, q) => p - q) as [number, number];
        const rect = upright(side) ? { x0: near, x1: far, z0: a, z1: b } : { x0: a, x1: b, z0: near, z1: far };
        this.#clear.push(rect);
        if (swings) {
          this.#swings.push(rect);
          const [hung, tip] = [at + (door.hinge * width) / 2, line + inwards * width];
          leaves.push(upright(side) ? { x0: Math.min(line, tip), x1: Math.max(line, tip), z0: hung - 0.025, z1: hung + 0.025 } : { x0: hung - 0.025, x1: hung + 0.025, z0: Math.min(line, tip), z1: Math.max(line, tip) });
        }
        const stand = line + inwards * 0.42;
        this.#stops.push(upright(side) ? { x: stand, z: at } : { x: at, z: stand });
      }
    }
    for (const { room: where, side, opening, climbs } of windowsOf(plan)) {
      if (where !== index) continue;
      const { at, width, bottom } = opening;
      const deep = 0.3;
      const line = { front: z0, back: z1 - deep, left: x0, right: x1 - deep }[side];
      const rect = upright(side) ? { x0: line, x1: line + deep, z0: at - width / 2 - 0.05, z1: at + width / 2 + 0.05 } : { x0: at - width / 2 - 0.05, x1: at + width / 2 + 0.05, z0: line, z1: line + deep };
      // One you could climb out of has room left under it to do that.
      this.#glass.push({ rect, sill: climbs ? 0 : bottom - 0.02 });
    }
    for (const stair of plan.stairs ?? []) {
      if (index !== stair.hall && index !== stair.landing) continue;
      const well = wellOf(stair);
      const { from, to, open } = stair;
      const way = Math.sign(to - from);
      const [a, b] = [open > 0 ? well.x0 : well.x0 - RAIL.thick, open > 0 ? well.x1 + RAIL.thick : well.x1];
      const back = from - way * RAIL.thick;
      // Room to get on at the bottom, and off at the top.
      const [end, out] = index === stair.hall ? [from, -way] : [to, way];
      this.#block(index === stair.hall ? { ...well, x0: a, x1: b } : { x0: a, x1: b, z0: Math.min(well.z0, back), z1: Math.max(well.z1, back) });
      this.keep({ x0: a, x1: b, z0: Math.min(end, end + out * 0.84), z1: Math.max(end, end + out * 0.84) });
    }
    const house = plan.houses[houseOf(plan, index)]!;
    if (house.chimney?.room === index) {
      const { side, z, width, depth } = house.chimney;
      const [near, far] = side === 'left' ? [x0, x0 + depth] : [x1 - depth, x1];
      this.#block({ x0: near, x1: far, z0: z - width / 2, z1: z + width / 2 });
      // You can't walk through the mantelpiece either, though things can go under the ends of it.
      const shelf = 0.19;
      this.#stamp({ x0: side === 'left' ? near : near - shelf, x1: side === 'left' ? far + shelf : far, z0: z - width / 2 - 0.05, z1: z + width / 2 + 0.05 });
      const hearth = side === 'left' ? { x0: far, x1: far + 0.62 } : { x0: near - 0.62, x1: near };
      this.#clear.push({ ...hearth, z0: z - width / 2 + 0.1, z1: z + width / 2 - 0.1 });
      this.#built.push({ ...(side === 'left' ? { x0: far, x1: far + 0.38 } : { x0: near - 0.38, x1: near }), z0: z - 0.55, z1: z + 0.55 });
    }
    for (const { room: where, side, at, width } of plan.radiators) {
      if (where !== index) continue;
      const deep = 0.14;
      const line = { front: z0, back: z1 - deep, left: x0, right: x1 - deep }[side];
      this.#block(upright(side) ? { x0: line, x1: line + deep, z0: at - width / 2, z1: at + width / 2 } : { x0: at - width / 2, x1: at + width / 2, z0: line, z1: line + deep });
    }
    for (const { room: where, side, from, to } of plan.counters) {
      if (where !== index) continue;
      const deep = COUNTER.depth + 0.02;
      const line = { front: z0, back: z1 - deep, left: x0, right: x1 - deep }[side];
      const rect = upright(side) ? { x0: line, x1: line + deep, z0: from, z1: to } : { x0: from, x1: to, z0: line, z1: line + deep };
      this.#block(rect);
      // Room to stand at it, and to open what's under it.
      const reach = 0.66;
      this.keep(side === 'back' ? { ...rect, z0: rect.z0 - reach, z1: rect.z0 } : side === 'front' ? { ...rect, z0: rect.z1, z1: rect.z1 + reach } : side === 'left' ? { ...rect, x0: rect.x1, x1: rect.x1 + reach } : { ...rect, x0: rect.x0 - reach, x1: rect.x0 });
    }
    for (const lump of plan.lumps) {
      if (roomOf(plan, lump) !== index) continue;
      const [long, , wide] = LUMPS[lump.kind];
      this.#block(lump.turn ? around(lump.x, lump.z, wide, long) : around(lump.x, lump.z, long, wide));
    }
    if (house.bathroom === index) {
      if (!house.washroom) this.#block({ x0, x1, z0: z1 - BATH.wide, z1 });
      const z = LAVATORY.z({ z0, z1 }, house.washroom);
      this.#block({ x0: x1 - LAVATORY.out - 0.24, x1, z0: z - 0.22, z1: z + 0.22 });
    }
    // Doors get left standing open, and there has to be a way round them. Some small rooms haven't one, so those go without.
    for (const leaf of leaves) {
      this.#stamp(leaf);
      if (!this.#joined()) this.#stamp(leaf, -1);
    }
  }

  /** Floor that has to stay empty, and that you have to be able to stand on. */
  keep(rect: Rect): void {
    this.#clear.push(rect);
    this.#stops.push({ x: (rect.x0 + rect.x1) / 2, z: (rect.z0 + rect.z1) / 2 });
  }

  readonly #built: Rect[] = [];
  #block(rect: Rect): void {
    this.#built.push(rect);
    this.#solid.push(rect);
    this.#stamp(rect);
  }

  #stamp(rect: Rect, by = 1): void {
    const { x0, z0 } = this.room;
    const first = (v: number, from: number) => Math.max(0, Math.ceil((v - GIRTH - from) / CELL - 0.5));
    const last = (v: number, from: number, most: number) => Math.min(most - 1, Math.floor((v + GIRTH - from) / CELL - 0.5));
    for (let row = first(rect.z0, z0); row <= last(rect.z1, z0, this.#rows); row++) {
      for (let col = first(rect.x0, x0); col <= last(rect.x1, x0, this.#cols); col++) this.#crowd[row * this.#cols + col]! += by;
    }
  }

  /** Whether there's nothing in the way of putting something here. It can go under `table`, if there is one. */
  free(rect: Rect, high: number, table: Rect | null = null): boolean {
    const { x0, x1, z0, z1 } = this.room;
    if (rect.x0 < x0 || rect.x1 > x1 || rect.z0 < z0 || rect.z1 > z1) return false;
    if (this.#solid.some((other) => overlap(rect, other, 0.002) && !(table && overlap(other, table) && other.x0 === table.x0 && other.z0 === table.z0)) || this.#clear.some((other) => overlap(rect, other, 0.01))) return false;
    return !this.#glass.some(({ rect: other, sill }) => high > sill && overlap(rect, other));
  }

  /** Whether a stretch of floor could be stood on, as it is now. */
  open(rect: Rect): boolean {
    const { x0, x1, z0, z1 } = this.room;
    return rect.x0 >= x0 - 0.02 && rect.x1 <= x1 + 0.02 && rect.z0 >= z0 - 0.02 && rect.z1 <= z1 + 0.02 && !this.#solid.some((other) => overlap(rect, other, 0.02));
  }

  /** Whether a door comes this way. */
  swung(rect: Rect): boolean {
    return this.#swings.some((other) => overlap(rect, other));
  }

  /** Whether a stretch of floor is free of doors, the hearth and the walls, whatever's standing on it. */
  bare(rect: Rect): boolean {
    const { x0, x1, z0, z1 } = this.room;
    return rect.x0 >= x0 + 0.04 && rect.x1 <= x1 - 0.04 && rect.z0 >= z0 + 0.04 && rect.z1 <= z1 - 0.04 && !this.swung(rect) && !this.#built.some((other) => overlap(rect, other)) && !this.#litter.some((other) => overlap(rect, other));
  }

  litter(rect: Rect): void {
    this.#litter.push(rect);
  }

  /** Puts something down, if it fits and nobody's shut in by it. `reach` is how much room it needs in front. */
  put(stood: Stood, reach: number, table: Rect | null = null): boolean {
    const rect = outlineOf(stood);
    if (!this.free(rect, stood.high, table)) return false;
    const front = reach ? frontOf(stood, reach, -0.1) : null;
    // Nobody can search a chest from behind a door.
    if (front && (!this.open(front) || (reach >= 0.6 && this.swung(front)))) return false;
    this.#stamp(rect);
    this.#solid.push(rect);
    if (front) this.keep(front);
    if (this.#joined()) return true;
    this.#stamp(rect, -1);
    this.#solid.pop();
    if (front) {
      this.#clear.pop();
      this.#stops.pop();
    }
    return false;
  }

  /** Whether you can walk from every doorway to everything you'd want to stand in front of. */
  #joined(): boolean {
    const { x0, z0 } = this.room;
    const [cols, rows] = [this.#cols, this.#rows];
    const cellOf = ({ x, z }: { x: number; z: number }): number => {
      const [col, row] = [Math.min(cols - 1, Math.max(0, Math.floor((x - x0) / CELL))), Math.min(rows - 1, Math.max(0, Math.floor((z - z0) / CELL)))];
      // The nearest place to stand, if it isn't quite there.
      for (let ring = 0; ring <= 3; ring++) {
        for (let r = Math.max(0, row - ring); r <= Math.min(rows - 1, row + ring); r++) {
          for (let c = Math.max(0, col - ring); c <= Math.min(cols - 1, col + ring); c++) if (!this.#crowd[r * cols + c]) return r * cols + c;
        }
      }
      return -1;
    };
    const wanted = this.#stops.map(cellOf);
    if (wanted.includes(-1)) return false;
    const seen = new Uint8Array(cols * rows);
    const queue = [wanted[0]!];
    seen[wanted[0]!] = 1;
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i]!;
      const col = at % cols;
      if (col > 0) this.#visit(at - 1, seen, queue);
      if (col < cols - 1) this.#visit(at + 1, seen, queue);
      if (at >= cols) this.#visit(at - cols, seen, queue);
      if (at < cols * (rows - 1)) this.#visit(at + cols, seen, queue);
    }
    return wanted.every((cell) => seen[cell]);
  }

  #visit(cell: number, seen: Uint8Array, queue: number[]): void {
    if (seen[cell] || this.#crowd[cell]) return;
    seen[cell] = 1;
    queue.push(cell);
  }
}
