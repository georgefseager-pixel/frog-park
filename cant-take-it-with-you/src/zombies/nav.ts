/**
 * Finding the way. The floor is cut into squares, and every square knows how far it is to walk from
 * there to somewhere. Going downhill on that is the shortest way round whatever's in the way.
 */
import { climbAt, HALFWAY, STOREY, storeyOf, type StairPlan } from '../house/plan';
import { outOf, type Block } from '../player/walk';

/** Somewhere to stand. `y` is how high the floor is, for anywhere but downstairs. */
export type Spot = { readonly x: number; readonly z: number; readonly y?: number };
export type Area = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };

/** A shut door, as the squares it fills. */
export type Gate = {
  readonly index: number;
  readonly x: number;
  readonly z: number;
  readonly y?: number;
  readonly along: 'x' | 'z';
  readonly width: number;
  /** How many metres' detour it's worth to avoid. Infinite can't be got through at all. */
  readonly cost: number;
};

/** A window, as a step from one side of a wall to the other. `glazed` is one with the glass still in the way. */
export type Link = { readonly index: number; readonly a: Spot; readonly b: Spot; readonly cost: number; readonly glazed?: boolean };

/** The floor above: what's in the way up there, where there is any floor, and the stairs up to it. */
export type Upper = { readonly blocks: readonly Block[]; readonly floors: readonly Area[]; readonly flights: readonly StairPlan[] };

/** Ways through are known by one number, whichever kind they are: doors as they're numbered, and windows from here up. */
export const WINDOW = 1000;

/** The size of a square. Small enough to find the way between a suitcase and a cabinet in a narrow hall. */
export const CELL = 0.15;
/** A step to the side, and a step across a corner. */
const [STRAIGHT, ACROSS] = [5, 7];
const FAR = 0x3fffffff;
const BUCKETS = 2048;

const STEPS = [
  [1, 0, STRAIGHT],
  [-1, 0, STRAIGHT],
  [0, 1, STRAIGHT],
  [0, -1, STRAIGHT],
  [1, 1, ACROSS],
  [1, -1, ACROSS],
  [-1, 1, ACROSS],
  [-1, -1, ACROSS],
] as const;

const tollOf = (metres: number): number => Math.min(Math.round((metres * STRAIGHT) / CELL), BUCKETS - ACROSS - 1);

/** Working outwards from somewhere, as far as it's got. */
type Wave = { readonly buckets: number[][]; now: number; waiting: number };

/** How far everywhere is from one place. Only worked out as far as anybody asks, since most of a street is too far off to matter. */
export class Field {
  constructor(
    readonly nav: Nav,
    readonly to: Spot,
    readonly far: Int32Array,
    readonly wave: Wave,
    /** Whether it goes through windows that would have to be broken. */
    readonly smashes = true,
  ) {}

  /** Metres to walk, or Infinity if there's no way. */
  from(at: Spot): number {
    const cell = this.nav.nearest(at);
    if (cell >= 0) this.nav.spread(this, cell);
    const far = cell < 0 ? FAR : this.far[cell]!;
    return far >= FAR ? Infinity : (far * CELL) / STRAIGHT;
  }

  /** Where to head for next, and the shut door in the way if there is one. */
  next(at: Spot): { readonly at: Spot; readonly gate: number | null } | null {
    const { nav, far, smashes } = this;
    let cell = nav.nearest(at);
    if (cell < 0) return null;
    nav.spread(this, cell);
    if (far[cell]! >= FAR) return null;
    let best: Spot = this.to;
    // Cuts corners: as far along the way as can be walked to in a straight line.
    for (let i = 0; i < 20; i++) {
      const link = nav.linkAt(far, cell, smashes);
      if (link) {
        const spot = nav.spot(cell);
        if (i > 0 && !nav.clear(at, spot)) return { at: best, gate: null };
        return { at: spot, gate: WINDOW + link.index };
      }
      const down = nav.downhill(far, cell);
      if (down === cell) break;
      const gate = nav.gateAt(down);
      const spot = nav.spot(down);
      if (gate !== null) return { at: spot, gate };
      if (i > 0 && !nav.clear(at, spot)) return { at: best, gate: null };
      best = spot;
      cell = down;
    }
    return { at: far[cell] === 0 && nav.clear(at, this.to) ? this.to : best, gate: null };
  }
}

/** Two sheets of squares, one for each floor. Stairs are on the one below up to half way, and the one above from there. */
export class Nav {
  readonly cols: number;
  readonly rows: number;
  /** How many squares to a floor. */
  readonly sheet: number;
  /** Which floor each square of a flight of stairs is on, or -1 where there aren't any. */
  readonly #flights: Int8Array | null;
  readonly #stairs: readonly StairPlan[];
  /** 1 where there isn't room to stand. */
  readonly shut: Uint8Array;
  /** Which gate fills each square, or -1. */
  readonly #gates: Int8Array;
  readonly #costs: readonly number[];
  /** Windows, from the square on either side. */
  readonly #links = new Map<number, { readonly link: Link; readonly to: number; readonly toll: number }[]>();

  constructor(
    readonly area: Area,
    blocks: readonly Block[],
    readonly gates: readonly Gate[],
    /** How much room a body needs, from its middle. */
    room: number,
    links: readonly Link[] = [],
    /** One of the same area with what never moves already on it. */
    base: Nav | null = null,
    upper: Upper | null = null,
  ) {
    this.cols = Math.ceil((area.x1 - area.x0) / CELL);
    this.rows = Math.ceil((area.z1 - area.z0) / CELL);
    this.sheet = this.cols * this.rows;
    const size = this.sheet * (upper ? 2 : 1);
    this.shut = base ? base.shut.slice() : new Uint8Array(size);
    this.#gates = new Int8Array(size).fill(-1);
    this.#stairs = upper?.flights ?? [];
    if (base || !upper) this.#flights = base ? base.#flights : null;
    else {
      const { sheet, shut } = this;
      const flights = (this.#flights = new Int8Array(sheet).fill(-1));
      shut.fill(1, sheet);
      for (const { x0, x1, z0, z1 } of upper.floors) this.#each(x0, x1, z0, z1, (cell) => (shut[cell + sheet] = 0));
      for (const stair of upper.flights) {
        this.#each(stair.x0, stair.x1, Math.min(stair.from, stair.to), Math.max(stair.from, stair.to), (cell, _, z) => {
          flights[cell] = climbAt(stair, z) > HALFWAY ? 1 : 0;
          shut[cell + (flights[cell] ? 0 : sheet)] = 1;
        });
      }
    }
    const fill = (list: readonly Block[], sheet: number) => {
      for (const block of list) {
        const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
        this.#each(Math.min(...xs) - room, Math.max(...xs) + room, Math.min(...zs) - room, Math.max(...zs) + room, (cell, x, z) => {
          if (!this.shut[cell + sheet] && outOf(block, x, z).away < room) this.shut[cell + sheet] = 1;
        });
      }
    };
    fill(blocks, 0);
    if (upper) fill(upper.blocks, this.sheet);
    gates.forEach(({ x, z, y = 0, along, width }, i) => {
      // Only the squares in the doorway that could be stood in if it were open.
      const [half, deep] = [width / 2 - room, CELL * 0.75];
      const [w, d] = along === 'x' ? [half, deep] : [deep, half];
      const sheet = storeyOf(y) * this.sheet;
      this.#each(x - w, x + w, z - d, z + d, (cell) => (this.#gates[cell + sheet] = i));
    });
    this.#costs = gates.map(({ cost }) => cost);
    for (const link of links) {
      const [a, b] = [this.nearest(link.a), this.nearest(link.b)];
      if (a < 0 || b < 0 || a === b) continue;
      const toll = tollOf(link.cost);
      for (const [from, to] of [[a, b], [b, a]] as const) this.#links.set(from, [...(this.#links.get(from) ?? []), { link, to, toll }]);
    }
  }

  /** The window to go through from a square, if that's the best way on from it. */
  linkAt(far: Int32Array, cell: number, smashes: boolean): Link | null {
    return this.#links.get(cell)?.find(({ link, to, toll }) => (smashes || !link.glazed) && far[to]! + toll === far[cell]!)?.link ?? null;
  }

  #each(x0: number, x1: number, z0: number, z1: number, visit: (cell: number, x: number, z: number) => void): void {
    const { area, cols, rows } = this;
    const [c0, c1] = [Math.max(Math.ceil((x0 - area.x0) / CELL - 0.5), 0), Math.min(Math.floor((x1 - area.x0) / CELL - 0.5), cols - 1)];
    const [r0, r1] = [Math.max(Math.ceil((z0 - area.z0) / CELL - 0.5), 0), Math.min(Math.floor((z1 - area.z0) / CELL - 0.5), rows - 1)];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) visit(r * cols + c, area.x0 + (c + 0.5) * CELL, area.z0 + (r + 0.5) * CELL);
  }

  cell({ x, z, y = 0 }: Spot): number {
    const c = Math.floor((x - this.area.x0) / CELL);
    const r = Math.floor((z - this.area.z0) / CELL);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
    const flat = r * this.cols + c;
    const flights = this.#flights;
    if (!flights) return flat;
    return flat + (flights[flat]! >= 0 ? flights[flat]! : storeyOf(y)) * this.sheet;
  }

  spot(cell: number): Spot {
    const flat = cell % this.sheet;
    const at = { x: this.area.x0 + ((flat % this.cols) + 0.5) * CELL, z: this.area.z0 + (Math.floor(flat / this.cols) + 0.5) * CELL };
    if (!this.#flights) return at;
    if (this.#flights[flat]! < 0) return { ...at, y: cell === flat ? 0 : STOREY };
    const stair = this.#stairs.find(({ x0, x1, from, to }) => at.x > x0 && at.x < x1 && at.z > Math.min(from, to) && at.z < Math.max(from, to));
    return { ...at, y: stair ? climbAt(stair, at.z) : 0 };
  }

  /** The square next to one, up or down the stairs if that's where it leads, or -1 off the edge. */
  #beside(cell: number, dc: number, dr: number): number {
    const { cols, rows, sheet } = this;
    const flights = this.#flights;
    const flat = cell >= sheet ? cell - sheet : cell;
    const [c, r] = [(flat % cols) + dc, ((flat / cols) | 0) + dr];
    if (c < 0 || r < 0 || c >= cols || r >= rows) return -1;
    const next = r * cols + c;
    if (!flights) return next;
    return next + (flights[flat]! >= 0 && flights[next]! >= 0 ? flights[next]! * sheet : cell - flat);
  }

  /** The shut door in a square, by its place in the plan. */
  gateAt(cell: number): number | null {
    const gate = this.#gates[cell]!;
    return gate < 0 ? null : this.gates[gate]!.index;
  }

  /** The square something's in, or the closest one with room to stand, or -1. */
  nearest(at: Spot): number {
    const middle = this.cell(at);
    if (middle < 0) return -1;
    if (!this.shut[middle]) return middle;
    const flat = middle % this.sheet;
    const [c, r] = [flat % this.cols, Math.floor(flat / this.cols)];
    let best = -1;
    let least = Infinity;
    for (let ring = 1; ring <= 6; ring++) {
      for (let dr = -ring; dr <= ring; dr++) {
        for (let dc = -ring; dc <= ring; dc++) {
          if (Math.max(Math.abs(dr), Math.abs(dc)) !== ring) continue;
          const [nc, nr] = [c + dc, r + dr];
          if (nc < 0 || nr < 0 || nc >= this.cols || nr >= this.rows) continue;
          const cell = nr * this.cols + nc + middle - flat;
          if (this.shut[cell]) continue;
          const spot = this.spot(cell);
          const away = Math.hypot(spot.x - at.x, spot.z - at.z);
          if (away < least) [best, least] = [cell, away];
        }
      }
      if (best >= 0) return best;
    }
    return -1;
  }

  /** The neighbouring square that's closest to the end. */
  downhill(far: Int32Array, cell: number): number {
    const { shut } = this;
    let best = cell;
    for (const [dc, dr] of STEPS) {
      const next = this.#beside(cell, dc, dr);
      if (next < 0 || shut[next] || far[next]! >= far[best]!) continue;
      if (dc && dr && (shut[this.#beside(cell, dc, 0)] || shut[this.#beside(cell, 0, dr)])) continue;
      best = next;
    }
    return best;
  }

  /** Whether you could walk straight from one place to another. */
  clear(a: Spot, b: Spot): boolean {
    const long = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.ceil(long / (CELL * 0.5));
    const flights = this.#flights;
    const { sheet } = this;
    let was = flights ? this.cell(a) : 0;
    for (let i = 1; i < steps; i++) {
      let cell = this.cell({ x: a.x + ((b.x - a.x) * i) / steps, z: a.z + ((b.z - a.z) * i) / steps });
      if (cell < 0) return false;
      if (flights) {
        const flat = cell % sheet;
        // Only stairs go from one floor to the other.
        cell = flat + (flights[flat]! >= 0 && flights[was % sheet]! >= 0 ? flights[flat]! : was >= sheet ? 1 : 0) * sheet;
        was = cell;
      }
      if (this.shut[cell] || this.#gates[cell]! >= 0) return false;
    }
    return !flights || (was >= sheet) === (this.cell(b) >= sheet);
  }

  /** How far it is to walk to somewhere from everywhere. */
  field(to: Spot, smashes = true): Field {
    const far = new Int32Array(this.shut.length).fill(FAR);
    const start = this.nearest(to);
    // Costs are small whole numbers, so squares can wait in buckets instead of being sorted.
    const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);
    if (start >= 0) {
      far[start] = 0;
      buckets[0]!.push(start);
    }
    return new Field(this, to, far, { buckets, now: 0, waiting: start < 0 ? 0 : 1 }, smashes);
  }

  /** Carries on outwards until it's certain how far off a square is. Everything nearer than that is certain too. */
  spread({ far, wave, smashes }: Field, until: number): void {
    const { cols, rows, shut, sheet } = this;
    const flights = this.#flights;
    const { buckets } = wave;
    for (; wave.waiting > 0 && far[until]! > wave.now; wave.now++) {
      const { now } = wave;
      const bucket = buckets[now % BUCKETS]!;
      for (let i = 0; i < bucket.length; i++) {
        const cell = bucket[i]!;
        wave.waiting--;
        if (far[cell] !== now) continue;
        const flat = cell >= sheet ? cell - sheet : cell;
        const up = cell - flat;
        const climbing = flights !== null && flights[flat]! >= 0;
        const [c, r] = [flat % cols, (flat / cols) | 0];
        for (const [dc, dr, cost] of STEPS) {
          const [nc, nr] = [c + dc, r + dr];
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          const beside = nr * cols + nc;
          const next = climbing && flights[beside]! >= 0 ? beside + flights[beside]! * sheet : beside + up;
          if (shut[next]) continue;
          // No squeezing between two corners.
          if (dc && dr && (climbing ? shut[this.#beside(cell, dc, 0)] || shut[this.#beside(cell, 0, dr)] : shut[r * cols + nc + up] || shut[nr * cols + c + up])) continue;
          const gate = this.#gates[next]!;
          let toll = 0;
          if (gate >= 0 && this.#gates[cell] !== gate) {
            toll = this.#costs[gate]!;
            if (toll === Infinity) continue;
            toll = tollOf(toll);
          }
          const so = now + cost + toll;
          if (so >= far[next]!) continue;
          far[next] = so;
          buckets[so % BUCKETS]!.push(next);
          wave.waiting++;
        }
        const windows = this.#links.get(cell);
        if (!windows) continue;
        for (const { link, to: next, toll } of windows) {
          if ((link.glazed && !smashes) || now + toll >= far[next]!) continue;
          far[next] = now + toll;
          buckets[(now + toll) % BUCKETS]!.push(next);
          wave.waiting++;
        }
      }
      bucket.length = 0;
    }
  }
}
