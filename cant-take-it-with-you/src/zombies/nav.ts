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

/** A window or a garden wall, as a step from one side to the other. `glazed` is one with the glass still in the way. */
export type Link = { readonly index: number; readonly a: Spot; readonly b: Spot; readonly cost: number; readonly glazed?: boolean };

/** The floor above: what's in the way up there, where there is any floor, and the stairs up to it. */
export type Upper = { readonly blocks: readonly Block[]; readonly floors: readonly Area[]; readonly flights: readonly StairPlan[] };

/** Ways through are known by one number, whichever kind they are: doors as they're numbered, and windows from here up, and then places to get over a garden wall. */
export const WINDOW = 1000;
export const WALL = 2000;

/** The size of a square. Small enough to find the way between a suitcase and a cabinet in a narrow hall. */
export const CELL = 0.15;
/** A step to the side, and a step across a corner. */
const [STRAIGHT, ACROSS] = [5, 7];
const FAR = 65535;
/** A power of two, and more than any one step can cost. */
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

/** How much more working out there's time for, in squares. */
export type Work = { left: number };
const ALL_DAY: Work = { left: Infinity };

/**
 * Working outwards from somewhere, as far as it's got. Costs are small whole numbers, so squares wait in
 * buckets instead of being sorted. Each bucket is a chain, threaded through two flat lists.
 */
type Wave = { readonly first: Int32Array; cells: Int32Array; after: Int32Array; used: number; spare: number; now: number; waiting: number };
/** Lists from fields nobody wants any more, since making them is half the work. */
const spares: { readonly far: Uint16Array; readonly wave: Wave }[] = [];

/** How far everywhere is from one place. Only worked out as far as anybody asks, since most of a street is too far off to matter. */
export class Field {
  constructor(
    readonly nav: Nav,
    readonly to: Spot,
    readonly far: Uint16Array,
    readonly wave: Wave,
    /** Whether it goes through windows that would have to be broken. */
    readonly smashes = true,
  ) {}

  /** Whether it's certain how far off somewhere is, after doing what there's time for towards finding out. */
  knows(at: Spot, work: Work = { left: 0 }): boolean {
    const cell = this.nav.nearest(at);
    return cell < 0 || this.nav.spread(this, cell, work);
  }

  /** Nobody's going to ask it anything else, so what it's written on can be used again. */
  done(): void {
    if (spares.length < 8) spares.push({ far: this.far, wave: this.wave });
  }

  /** Metres to walk, or Infinity if there's no way. */
  from(at: Spot): number {
    const cell = this.nav.nearest(at);
    if (cell >= 0) this.nav.spread(this, cell);
    const far = cell < 0 ? FAR : this.far[cell]!;
    return far >= FAR ? Infinity : (far * CELL) / STRAIGHT;
  }

  /** Whether it's less than so many metres to walk. Doesn't look any further than that. */
  within(at: Spot, metres: number): boolean {
    const cell = this.nav.nearest(at);
    return cell >= 0 && this.nav.spread(this, cell, ALL_DAY, (metres * STRAIGHT) / CELL) && (this.far[cell]! * CELL) / STRAIGHT < metres;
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
  /** The squares each thing takes up, for as long as it's where it is. */
  readonly #stamps: WeakMap<Block, Int32Array>;
  /** What to add to get from a square to each of those next to it, sides first, and to the two either side of each corner. */
  readonly #steps: Int32Array;
  readonly #corners: Int32Array;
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
    this.#stamps = base ? base.#stamps : new WeakMap();
    this.#steps = Int32Array.from(STEPS, ([dc, dr]) => dr * this.cols + dc);
    this.#corners = Int32Array.from(STEPS.slice(4).flatMap(([dc, dr]) => [dc, dr * this.cols]));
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
        let stamp = this.#stamps.get(block);
        if (!stamp) {
          const found: number[] = [];
          const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
          this.#each(Math.min(...xs) - room, Math.max(...xs) + room, Math.min(...zs) - room, Math.max(...zs) + room, (cell, x, z) => {
            if (outOf(block, x, z).away < room) found.push(cell);
          });
          this.#stamps.set(block, (stamp = Int32Array.from(found)));
        }
        for (let i = 0; i < stamp.length; i++) this.shut[stamp[i]! + sheet] = 1;
      }
    };
    fill(blocks, 0);
    if (upper) fill(upper.blocks, this.sheet);
    // Nobody stands right at the edge, so nothing that's next to a square is ever off the map.
    if (!base) {
      const { cols, rows, sheet, shut } = this;
      for (let from = 0; from < size; from += sheet) {
        shut.fill(1, from, from + cols).fill(1, from + sheet - cols, from + sheet);
        for (let r = 0; r < rows; r++) shut[from + r * cols] = shut[from + r * cols + cols - 1] = 1;
      }
    }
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
  linkAt(far: Uint16Array, cell: number, smashes: boolean): Link | null {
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
  downhill(far: Uint16Array, cell: number): number {
    const { shut, sheet } = this;
    const flights = this.#flights;
    let best = cell;
    if (flights === null || flights[cell >= sheet ? cell - sheet : cell]! < 0) {
      const [steps, corners] = [this.#steps, this.#corners];
      for (let k = 0; k < 8; k++) {
        const next = cell + steps[k]!;
        if (shut[next] || far[next]! >= far[best]!) continue;
        if (k > 3 && (shut[cell + corners[k * 2 - 8]!] || shut[cell + corners[k * 2 - 7]!])) continue;
        best = next;
      }
      return best;
    }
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
    const size = this.shut.length;
    const at = spares.findIndex(({ far }) => far.length === size);
    const [old] = at < 0 ? [] : spares.splice(at, 1);
    const far = (old?.far ?? new Uint16Array(size)).fill(FAR);
    const wave: Wave = old?.wave ?? { first: new Int32Array(BUCKETS), cells: new Int32Array(4096), after: new Int32Array(4096), used: 0, spare: -1, now: 0, waiting: 0 };
    wave.first.fill(-1);
    Object.assign(wave, { used: 0, spare: -1, now: 0, waiting: 0 });
    const start = this.nearest(to);
    if (start >= 0) {
      far[start] = 0;
      this.#wait(wave, start, 0);
    }
    return new Field(this, to, far, wave, smashes);
  }

  /** Puts a square in the queue, to be seen to when everything nearer has been. */
  #wait(wave: Wave, cell: number, far: number): void {
    let at = wave.spare;
    if (at >= 0) wave.spare = wave.after[at]!;
    else {
      at = wave.used++;
      if (at === wave.cells.length) {
        const [cells, after] = [new Int32Array(at * 2), new Int32Array(at * 2)];
        cells.set(wave.cells);
        after.set(wave.after);
        Object.assign(wave, { cells, after });
      }
    }
    const bucket = far & (BUCKETS - 1);
    wave.cells[at] = cell;
    wave.after[at] = wave.first[bucket]!;
    wave.first[bucket] = at;
    wave.waiting++;
  }

  /**
   * Carries on outwards until it's certain how far off a square is, or there's no more time. Everything nearer
   * than that is certain too, and nothing's looked at past `most`. Returns whether it's certain. This is the slowest thing the game does, so it's
   * written for speed: no lists made on the way, and nothing unpacked.
   */
  spread({ far, wave, smashes }: Field, until: number, work: Work = ALL_DAY, most = Infinity): boolean {
    const { shut, sheet } = this;
    const [flights, gates, costs, steps, corners, links] = [this.#flights, this.#gates, this.#costs, this.#steps, this.#corners, this.#links];
    const some = links.size > 0;
    while (wave.waiting > 0 && far[until]! > wave.now) {
      if (work.left <= 0 || wave.now > most) return false;
      const { now } = wave;
      const bucket = now & (BUCKETS - 1);
      let at = wave.first[bucket]!;
      wave.first[bucket] = -1;
      while (at >= 0) {
        const cell = wave.cells[at]!;
        const following = wave.after[at]!;
        wave.after[at] = wave.spare;
        wave.spare = at;
        at = following;
        wave.waiting--;
        if (far[cell] !== now) continue;
        work.left--;
        const gate = gates[cell]!;
        if (flights !== null && flights[cell >= sheet ? cell - sheet : cell]! >= 0) this.#climb(far, wave, cell, now);
        else {
          for (let k = 0; k < 8; k++) {
            const next = cell + steps[k]!;
            if (shut[next]) continue;
            // No squeezing between two corners.
            if (k > 3 && (shut[cell + corners[k * 2 - 8]!] || shut[cell + corners[k * 2 - 7]!])) continue;
            let so = now + (k > 3 ? ACROSS : STRAIGHT);
            const through = gates[next]!;
            if (through >= 0 && through !== gate) {
              const toll = costs[through]!;
              if (toll === Infinity) continue;
              so += tollOf(toll);
            }
            if (so >= far[next]!) continue;
            far[next] = so;
            this.#wait(wave, next, so);
          }
        }
        if (!some) continue;
        const windows = links.get(cell);
        if (!windows) continue;
        for (const { link, to: next, toll } of windows) {
          if ((link.glazed && !smashes) || now + toll >= far[next]!) continue;
          far[next] = now + toll;
          this.#wait(wave, next, now + toll);
        }
      }
      wave.now++;
    }
    return true;
  }

  /** One square of a flight of stairs, where what's next to it might be on the other sheet. */
  #climb(far: Uint16Array, wave: Wave, cell: number, now: number): void {
    for (const [dc, dr, cost] of STEPS) {
      const next = this.#beside(cell, dc, dr);
      if (next < 0 || this.shut[next]) continue;
      if (dc && dr && (this.shut[this.#beside(cell, dc, 0)] || this.shut[this.#beside(cell, 0, dr)])) continue;
      const gate = this.#gates[next]!;
      const toll = gate >= 0 && this.#gates[cell] !== gate ? this.#costs[gate]! : 0;
      if (toll === Infinity) continue;
      const so = now + cost + tollOf(toll);
      if (so >= far[next]!) continue;
      far[next] = so;
      this.#wait(wave, next, so);
    }
  }
}
