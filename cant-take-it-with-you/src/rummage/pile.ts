/**
 * A heap of things in a drawer. It's worked out from above as a height map: things
 * are laid down from the bottom up, cloth drapes over whatever is under it, and
 * solid things tilt to rest on it. Pull one out and the rest settle.
 */
import type { Rng } from '../rng';
import { between } from '../rng';
import { DRAWER } from '../tuning';
import type { Body } from './body';

const CELL = 0.01;
const WALL = 0.004;
const SETTLE_EVERY = 0.028;
/** The drawer's front stands a little taller than its sides. */
const RIM = 0.014;
const RIM_SLOPE = 1.6;

export class Pile {
  readonly nx: number;
  readonly nz: number;
  /** Height of the heap, square by square. */
  readonly field: Float32Array;
  /** The same, smoothed: how high the surroundings are, for shading. */
  readonly around: Float32Array;
  /** Bottom of the heap first. */
  readonly bodies: Body[] = [];
  #tent: Float32Array;
  #scratch: Float32Array;
  #cells: Int32Array;
  #tops: Float32Array;
  #bottoms: Float32Array;
  /** Heights of the cloth being laid, before the heap is pressed down. */
  #raised = new Float32Array(0);
  #restless = true;
  #sinceSettled = SETTLE_EVERY;

  constructor(
    readonly width: number,
    readonly depth: number,
    readonly height: number,
  ) {
    this.nx = Math.round(width / CELL);
    this.nz = Math.round(depth / CELL);
    const count = this.nx * this.nz;
    this.field = new Float32Array(count);
    this.around = new Float32Array(count);
    this.#tent = new Float32Array(count);
    this.#scratch = new Float32Array(count);
    this.#cells = new Int32Array(count);
    this.#tops = new Float32Array(count);
    this.#bottoms = new Float32Array(count);
  }

  /** Lays something on top. */
  add(body: Body): void {
    this.bodies.push(body);
    this.#restless = true;
  }

  /** Takes something out. Returns what was lying on it, so that can be dragged along. */
  remove(body: Body): Body[] {
    const at = this.bodies.indexOf(body);
    if (at < 0) return [];
    const under = new Set(this.#cells.subarray(0, this.#cover(body)));
    const above = this.bodies.slice(at + 1).filter((other) => {
      const count = this.#cover(other);
      let shared = 0;
      for (let i = 0; i < count; i++) if (under.has(this.#cells[i]!)) shared++;
      return shared > 3;
    });
    this.bodies.splice(at, 1);
    this.#restless = true;
    return above;
  }

  /** Drags things sideways, turning them if they're caught off centre. */
  tug(bodies: readonly Body[], fromX: number, fromZ: number, dx: number, dz: number): void {
    for (const body of bodies) {
      const { target } = body;
      const armX = fromX - target.x;
      const armZ = fromZ - target.z;
      const arm = Math.hypot(armX, armZ);
      const share = DRAWER.tug * Math.max(0, 1 - arm / 0.3);
      target.x += dx * share;
      target.z += dz * share;
      target.angle += (armZ * dx - armX * dz) * share * 9;
    }
    this.#restless = true;
  }

  wake(): void {
    this.#restless = true;
  }

  step(dt: number): boolean {
    let sliding = false;
    for (const body of this.bodies) {
      if (!body.vx && !body.vz && !body.spin) continue;
      body.target.x += body.vx * dt;
      body.target.z += body.vz * dt;
      body.target.angle += body.spin * dt;
      const drag = Math.exp(-7 * dt);
      body.vx *= drag;
      body.vz *= drag;
      body.spin *= drag;
      if (Math.hypot(body.vx, body.vz) < 0.004 && Math.abs(body.spin) < 0.02) body.vx = body.vz = body.spin = 0;
      else sliding = true;
    }
    if (sliding) this.#restless = true;
    this.#sinceSettled += dt;
    // Everything eases into place, so working it out half as often doesn't show.
    if (this.#restless && this.#sinceSettled >= SETTLE_EVERY) {
      this.settle();
      this.#restless = false;
      this.#sinceSettled = 0;
    }
    let moving = sliding || this.#restless;
    for (const body of this.bodies) if (body.ease(dt, 15)) moving = true;
    return moving;
  }

  /** Works out where everything rests, bottom of the heap first. */
  settle(): void {
    this.field.fill(0);
    for (const body of this.bodies) {
      this.#keepInside(body);
      const count = this.#cover(body);
      if (body.cloth) this.#drape(body, count);
      else this.#rest(body, count);
    }
    this.#blur(this.field, this.around, 4);
  }

  /** Everything in its place at once, for a drawer nobody has opened yet. */
  settleNow(): void {
    this.settle();
    for (const body of this.bodies) body.arrive();
    this.#restless = false;
  }

  /** The topmost thing at a point, or null for bare drawer. */
  topAt(x: number, z: number): Body | null {
    for (let i = this.bodies.length - 1; i >= 0; i--) if (covers(this.bodies[i]!, x, z)) return this.bodies[i]!;
    return null;
  }

  /**
   * What a thumb landing here means. A small thing within reach beats a big one
   * directly underneath, as long as some of it is showing.
   */
  pick(x: number, z: number, reach: number): Body | null {
    const direct = this.topAt(x, z);
    let best = direct;
    let bestSize = direct ? sizeOf(direct) * 0.4 : Infinity;
    for (let ring = 1; ring <= 3; ring++) {
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const near = this.topAt(x + (Math.cos(angle) * reach * ring) / 3, z + (Math.sin(angle) * reach * ring) / 3);
        if (!near || near === direct || sizeOf(near) >= bestSize) continue;
        best = near;
        bestSize = sizeOf(near);
      }
    }
    return best;
  }

  heightAt(x: number, z: number): number {
    return squash(this.#sample(this.field, x, z), this.height);
  }

  /** Highest point under a circle: what a held thing must clear. */
  clearance(x: number, z: number, radius: number): number {
    let high = 0;
    for (let i = 0; i < 9; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const out = i === 8 ? 0 : radius;
      high = Math.max(high, this.#sample(this.field, x + Math.cos(angle) * out, z + Math.sin(angle) * out));
    }
    return squash(high, this.height);
  }

  /**
   * How high something reaching this far must be to clear the drawer's edge. Past the edge it
   * stays that high, which clears the backpack's rim too. The back is left out: it's under the chest.
   */
  rimAt(x: number, z: number, reach = 0): number {
    const past = Math.max(Math.abs(x) - this.width / 2, z - this.depth / 2) + reach;
    return this.height + RIM + Math.min(past, 0) * RIM_SLOPE;
  }

  /** The surface that held cloth trails over. */
  trailAt(x: number, z: number): number {
    const inside = Math.abs(x) < this.width / 2 && Math.abs(z) < this.depth / 2;
    return Math.max(this.rimAt(x, z), inside ? this.heightAt(x, z) : -Infinity);
  }

  /** How open a point is to the light, from 0 to 1. */
  light(x: number, y: number, z: number): number {
    const edge = Math.min(this.width / 2 - Math.abs(x), this.depth / 2 - Math.abs(z));
    const wall = 0.3 * Math.exp(-Math.max(edge, 0) / 0.035) * Math.max(0, 1 - y / this.height);
    const sunk = Math.max(0, this.#sample(this.around, x, z) - y);
    return Math.max(0.28, 1 - sunk * 17 - wall);
  }

  #sample(field: Float32Array, x: number, z: number): number {
    const u = Math.min(Math.max((x + this.width / 2) / CELL - 0.5, 0), this.nx - 1.001);
    const v = Math.min(Math.max((z + this.depth / 2) / CELL - 0.5, 0), this.nz - 1.001);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const fu = u - i;
    const fv = v - j;
    const at = j * this.nx + i;
    return (
      (field[at]! * (1 - fu) + field[at + 1]! * fu) * (1 - fv) +
      (field[at + this.nx]! * (1 - fu) + field[at + this.nx + 1]! * fu) * fv
    );
  }

  /** Lists the squares a body covers into the scratch arrays. Returns how many. */
  #cover(body: Body): number {
    const { profile, target } = body;
    const cos = Math.cos(target.angle);
    const sin = Math.sin(target.angle);
    const reach = profile.radius + CELL;
    const from = (at: number, half: number) => Math.max(0, Math.floor((at - reach + half) / CELL));
    const to = (at: number, half: number, n: number) => Math.min(n - 1, Math.ceil((at + reach + half) / CELL));
    const maxCol = to(target.x, this.width / 2, this.nx);
    const maxRow = to(target.z, this.depth / 2, this.nz);
    let count = 0;
    for (let row = from(target.z, this.depth / 2); row <= maxRow; row++) {
      const dz = (row + 0.5) * CELL - this.depth / 2 - target.z;
      for (let col = from(target.x, this.width / 2); col <= maxCol; col++) {
        const dx = (col + 0.5) * CELL - this.width / 2 - target.x;
        const at = profileCell(profile, dx * cos - dz * sin, dx * sin + dz * cos);
        if (at < 0 || profile.high[at] === -Infinity) continue;
        this.#cells[count] = row * this.nx + col;
        this.#tops[count] = profile.high[at]!;
        this.#bottoms[count] = profile.low[at]!;
        count++;
      }
    }
    return count;
  }

  #keepInside(body: Body): void {
    const { target, profile, cloth } = body;
    const cos = Math.abs(Math.cos(target.angle));
    const sin = Math.abs(Math.sin(target.angle));
    // Cloth can ruck up against the side, so it only has to be mostly in.
    const give = cloth ? 0.72 : 1;
    const roomX = Math.max(0, this.width / 2 - WALL - (cos * profile.halfX + sin * profile.halfZ) * give);
    const roomZ = Math.max(0, this.depth / 2 - WALL - (sin * profile.halfX + cos * profile.halfZ) * give);
    if (Math.abs(target.x) > roomX) {
      target.x = Math.sign(target.x) * roomX;
      body.vx *= -0.25;
    }
    if (Math.abs(target.z) > roomZ) {
      target.z = Math.sign(target.z) * roomZ;
      body.vz *= -0.25;
    }
  }

  /** Finds the plane that best fits what's underneath, then lifts it clear. */
  #rest(body: Body, count: number): void {
    const { target } = body;
    let sum = 0;
    let sumX = 0;
    let sumZ = 0;
    let sumXX = 0;
    let sumZZ = 0;
    let slopeX = 0;
    let slopeZ = 0;
    const place = (i: number) => {
      const at = this.#cells[i]!;
      const dx = ((at % this.nx) + 0.5) * CELL - this.width / 2 - target.x;
      const dz = (Math.floor(at / this.nx) + 0.5) * CELL - this.depth / 2 - target.z;
      return { at, dx, dz };
    };
    for (let i = 0; i < count; i++) sum += this.field[this.#cells[i]!]!;
    const mean = sum / Math.max(count, 1);
    for (let i = 0; i < count; i++) {
      const { at, dx, dz } = place(i);
      const up = this.field[at]! - mean;
      sumX += up * dx;
      sumZ += up * dz;
      sumXX += dx * dx;
      sumZZ += dz * dz;
    }
    const limit = 0.32;
    // Narrow things have nothing to measure a sideways slope against, so they stay level that way.
    if (sumXX > count * 2e-4) slopeX = Math.min(Math.max(sumX / sumXX, -limit), limit);
    if (sumZZ > count * 2e-4) slopeZ = Math.min(Math.max(sumZ / sumZZ, -limit), limit);
    let lift = 0;
    for (let i = 0; i < count; i++) {
      const { at, dx, dz } = place(i);
      lift = Math.max(lift, this.field[at]! - slopeX * dx - slopeZ * dz - this.#bottoms[i]!);
    }
    // Pressing the heap down flattens a tilt by as much as it squashes that height.
    const flatten = squash(lift + 0.005, this.height) / 0.005 - squash(lift, this.height) / 0.005;
    let y = Infinity;
    for (let i = 0; i < count; i++) {
      const { at, dx, dz } = place(i);
      const tilt = slopeX * dx + slopeZ * dz;
      const top = lift + tilt + this.#tops[i]!;
      this.field[at] = Math.max(this.field[at]!, top);
      // It can't be squashed itself, so go by its top and let it nestle into what's under it.
      // Going by its base would push it up through whatever is lying on it.
      y = Math.min(y, squash(top, this.height) - tilt * flatten - this.#tops[i]!);
    }
    target.y = Math.max(0, count ? y : squash(lift, this.height));
    target.slopeX = slopeX * flatten;
    target.slopeZ = slopeZ * flatten;
  }

  #drape(body: Body, count: number): void {
    const cloth = body.cloth!;
    const wanted = body.wanted!;
    if (this.#raised.length < cloth.count) this.#raised = new Float32Array(cloth.count);
    const raised = this.#raised;
    const { target, profile } = body;
    const { drape, thickness } = cloth.spec;
    this.#pitchTent(target.x, target.z, profile.radius + 0.03, drape);

    const cos = Math.cos(target.angle);
    const sin = Math.sin(target.angle);
    const limitX = this.width / 2 - WALL;
    const limitZ = this.depth / 2 - WALL;
    for (let i = 0; i < cloth.count; i++) {
      const lx = cloth.loose[i * 2]!;
      const lz = cloth.loose[i * 2 + 1]!;
      const x = target.x + lx * cos + lz * sin;
      const z = target.z - lx * sin + lz * cos;
      const inX = Math.min(Math.max(x, -limitX), limitX);
      const inZ = Math.min(Math.max(z, -limitZ), limitZ);
      // Whatever would poke through the side goes up it instead.
      const spare = Math.min(Math.abs(x - inX) + Math.abs(z - inZ), 0.07);
      const own = cloth.edge[i] ? 0.0012 : thickness + cloth.crease[i]!;
      wanted[i * 3] = inX - Math.sign(x - inX) * spare * 0.12;
      const y = this.#sample(this.#tent, inX, inZ) + own + spare * 0.6;
      wanted[i * 3 + 1] = squash(y, this.height);
      raised[i] = y;
      wanted[i * 3 + 2] = inZ - Math.sign(z - inZ) * spare * 0.12;
    }
    body.follow!.fill(15);
    target.y = squash(this.#sample(this.#tent, target.x, target.z), this.height);
    target.slopeX = target.slopeZ = 0;
    for (let i = 0; i < count; i++) {
      const at = this.#cells[i]!;
      this.field[at] = Math.max(this.field[at]!, this.#tent[at]! + thickness);
    }
    // The real creases too, or they'd show through whatever is laid on top.
    for (let i = 0; i < cloth.count; i++) {
      const col = Math.min(Math.floor((wanted[i * 3]! + this.width / 2) / CELL), this.nx - 1);
      const row = Math.min(Math.floor((wanted[i * 3 + 2]! + this.depth / 2) / CELL), this.nz - 1);
      const at = Math.max(row, 0) * this.nx + Math.max(col, 0);
      this.field[at] = Math.max(this.field[at]!, raised[i]!);
    }
  }

  /** Stretches a cover over the heap near a point, no steeper than `slope`. */
  #pitchTent(x: number, z: number, reach: number, slope: number): void {
    const { nx, nz, field } = this;
    const tent = this.#tent;
    const c0 = Math.max(0, Math.floor((x - reach + this.width / 2) / CELL));
    const c1 = Math.min(nx - 1, Math.ceil((x + reach + this.width / 2) / CELL));
    const r0 = Math.max(0, Math.floor((z - reach + this.depth / 2) / CELL));
    const r1 = Math.min(nz - 1, Math.ceil((z + reach + this.depth / 2) / CELL));
    // One square wider than the heap itself, so corners don't poke through between points.
    const wide = this.#scratch;
    for (let r = Math.max(r0 - 1, 0); r <= Math.min(r1 + 1, nz - 1); r++) {
      for (let c = c0; c <= c1; c++) {
        const at = r * nx + c;
        let high = field[at]!;
        if (c > 0 && field[at - 1]! > high) high = field[at - 1]!;
        if (c < nx - 1 && field[at + 1]! > high) high = field[at + 1]!;
        wide[at] = high;
      }
    }
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const at = r * nx + c;
        let high = wide[at]!;
        if (r > 0 && wide[at - nx]! > high) high = wide[at - nx]!;
        if (r < nz - 1 && wide[at + nx]! > high) high = wide[at + nx]!;
        tent[at] = high;
      }
    }
    const step = slope * CELL;
    const diagonal = step * Math.SQRT2;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const at = r * nx + c;
        let high = tent[at]!;
        if (c > c0) high = Math.max(high, tent[at - 1]! - step);
        if (r > r0) {
          high = Math.max(high, tent[at - nx]! - step);
          if (c > c0) high = Math.max(high, tent[at - nx - 1]! - diagonal);
          if (c < c1) high = Math.max(high, tent[at - nx + 1]! - diagonal);
        }
        tent[at] = high;
      }
    }
    for (let r = r1; r >= r0; r--) {
      for (let c = c1; c >= c0; c--) {
        const at = r * nx + c;
        let high = tent[at]!;
        if (c < c1) high = Math.max(high, tent[at + 1]! - step);
        if (r < r1) {
          high = Math.max(high, tent[at + nx]! - step);
          if (c < c1) high = Math.max(high, tent[at + nx + 1]! - diagonal);
          if (c > c0) high = Math.max(high, tent[at + nx - 1]! - diagonal);
        }
        tent[at] = high;
      }
    }
  }

  #blur(from: Float32Array, to: Float32Array, reach: number): void {
    const { nx, nz } = this;
    const half = this.#scratch;
    for (let r = 0; r < nz; r++) {
      for (let c = 0; c < nx; c++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += from[r * nx + Math.min(Math.max(c + k, 0), nx - 1)]!;
        half[r * nx + c] = sum / (reach * 2 + 1);
      }
    }
    for (let c = 0; c < nx; c++) {
      for (let r = 0; r < nz; r++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += half[Math.min(Math.max(r + k, 0), nz - 1) * nx + c]!;
        to[r * nx + c] = sum / (reach * 2 + 1);
      }
    }
  }
}

function profileCell({ cell, nx, nz }: Body['profile'], x: number, z: number): number {
  const col = Math.floor(x / cell + nx / 2);
  const row = Math.floor(z / cell + nz / 2);
  return col < 0 || row < 0 || col >= nx || row >= nz ? -1 : row * nx + col;
}

function covers({ profile, target }: Body, x: number, z: number): boolean {
  const dx = x - target.x;
  const dz = z - target.z;
  const cos = Math.cos(target.angle);
  const sin = Math.sin(target.angle);
  const at = profileCell(profile, dx * cos - dz * sin, dx * sin + dz * cos);
  return at >= 0 && profile.top[at] !== -Infinity;
}

const sizeOf = ({ profile }: Body) => profile.halfX * profile.halfZ;

/** An overfull drawer presses down rather than rising out of the top. */
function squash(y: number, height: number): number {
  const free = height * 0.5;
  const rest = height * 0.38;
  return y <= free ? y : free + rest * (1 - Math.exp(-(y - free) / rest));
}

/** Drops things in: finds anywhere, cloth spread about so it covers the drawer. */
export function scatter(pile: Pile, bodies: readonly Body[], rng: Rng): void {
  bodies.forEach((body, i) => {
    // A golden-ratio walk spreads things evenly without looking arranged.
    const u = (0.31 + i * 0.618034 + rng() * 0.18) % 1;
    const v = (0.17 + i * 0.414214 + rng() * 0.22) % 1;
    body.target.x = (u - 0.5) * pile.width * 0.86;
    body.target.z = (v - 0.5) * pile.depth * 0.86;
    body.target.angle = between(rng, -Math.PI, Math.PI);
    pile.add(body);
  });
  pile.settleNow();
}
