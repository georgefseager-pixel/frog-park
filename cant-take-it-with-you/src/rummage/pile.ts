/**
 * A heap of things in a drawer. It's worked out from above as a height map: things
 * are laid down from the bottom up, cloth drapes over whatever is under it, and
 * solid things tilt to rest on it. Pull one out and the rest settle. Only cloth can
 * be pressed flatter: solid things never go into each other, and lie elsewhere if
 * there's no room on top.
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
/** Nothing solid stands higher than this share of the drawer, or it wouldn't shut. Cloth stops a little lower. */
const FULL = 0.96;
const CLOTH_FULL = 0.9;
/** The flattest cloth can be pressed. */
const PRESSED = 0.12;
/** Nobody can stuff any more in once it's this full, all over, with cloth pressed as flat as a hand can press it. */
const STUFFED = 0.7;
const BY_HAND = 0.55;
/** The steepest anything leans, and how far over the top of it may go. Something tall has to stay all but upright. */
const LEAN = 0.32;
const LEAN_OVER = 0.007;
/** Anything narrower than this has nothing to balance on sideways. */
const NARROW = 0.018;
/** Gaps smaller than this count as touching. */
const TOUCH = 0.0006;
/** How far apart to look for somewhere with room, and ways round to try: as it was, then square to the sides. */
const LOOK_EVERY = 0.022;
const WAYS_ROUND = [null, 0, Math.PI / 2, Math.PI, -Math.PI / 2] as const;
/** How much of that to do at a time with somebody watching, in square metres of trying, so the picture never stops. It carries on a moment later. */
const AT_ONCE = 1.5;
/** How far something may have been pushed meanwhile for the search to carry on. */
const SAME_PLACE = 0.012;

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
  /** How thick cloth is at the moment, from 1 down to pressed flat. */
  #loft = 1;
  #overfull = false;
  /** How hard to look for room for something, as square metres of trying, before giving up. */
  patience = Infinity;
  /** Searches that aren't finished: what for, where it was, and how far they've got. */
  readonly #searches = new Map<Body, { readonly x: number; readonly z: number; readonly out: number; readonly i: number; readonly best: Found }>();
  /** Whether there's somebody waiting. */
  #inPlay = false;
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
    this.#searches.delete(body);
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
    const settled = this.#restless && this.#sinceSettled >= SETTLE_EVERY;
    if (settled) {
      this.#inPlay = true;
      this.settle();
      this.#inPlay = false;
      this.#restless = this.#searches.size > 0;
      this.#sinceSettled = 0;
    }
    // The shade under things has changed even if there's nothing left to move, as when the last one's taken out.
    let moving = sliding || this.#restless || settled;
    for (const body of this.bodies) if (body.ease(dt, 15)) moving = true;
    return moving;
  }

  /** Whether something solid has nowhere to go but out of the top. */
  get overfull(): boolean {
    return this.#overfull;
  }

  /** Works out where everything rests, bottom of the heap first. */
  settle(): void {
    // Loose if there's room, and otherwise pressed down just enough to shut the drawer on it.
    const full = this.height * CLOTH_FULL;
    this.#loft = 1;
    if (this.bodies.some(({ cloth }) => cloth)) {
      const loose = this.#layAll(false);
      if (loose > full) {
        this.#loft = PRESSED;
        const flat = this.#layAll(false);
        this.#loft = loose > flat ? Math.min(Math.max(PRESSED + ((1 - PRESSED) * (full - flat)) / (loose - flat), PRESSED), 1) : PRESSED;
      }
    }
    this.#layAll(true);
    this.#blur(this.field, this.around, 4);
  }

  /** Lays everything down in turn. Returns how high it comes. */
  #layAll(move: boolean): number {
    this.field.fill(0);
    this.#overfull = false;
    let high = 0;
    for (const body of this.bodies) high = Math.max(high, this.#lay(body, move));
    return high;
  }

  /** Lays one thing on top of what's there. Solid things move over to where there's room, if they may. */
  #lay(body: Body, move: boolean): number {
    this.#keepInside(body);
    if (body.cloth) return this.#drape(body, this.#cover(body));
    let rest = this.#rest(body);
    if (!rest.fits && move) {
      rest = this.#findRoom(body, rest);
      if (!rest.fits) this.#overfull = true;
    }
    const { target } = body;
    target.y = rest.y;
    target.slopeX = rest.slopeX;
    target.slopeZ = rest.slopeZ;
    const count = this.#cover(body);
    for (let i = 0; i < count; i++) {
      const at = this.#cells[i]!;
      this.field[at] = Math.max(this.field[at]!, rest.y + this.#leanAt(at, target) + this.#tops[i]!);
    }
    return rest.top;
  }

  /** The closest place it can lie without sticking out of the drawer or leaning over. */
  #findRoom(body: Body, was: Rest): Rest {
    const { target } = body;
    const { x, z, angle } = target;
    const so = this.#searches.get(body);
    const going = this.#inPlay && so && Math.hypot(so.x - x, so.z - z) < SAME_PLACE ? so : null;
    this.#searches.delete(body);
    let best: Found = going?.best ?? { rest: was, x, z, angle };
    const reach = Math.hypot(this.width, this.depth);
    let tries = this.#inPlay ? AT_ONCE : this.patience;
    for (let out = going?.out ?? 0; out < reach; out += LOOK_EVERY) {
      const around = Math.max(1, Math.round((Math.PI * 2 * out) / LOOK_EVERY));
      for (let i = going?.out === out ? going.i : 0; i < around; i++) {
        if (tries < 0) {
          if (!this.#inPlay) {
            out = reach;
            break;
          }
          this.#searches.set(body, { x, z, out, i, best });
          Object.assign(target, { x, z, angle });
          return was;
        }
        const way = (i / around) * Math.PI * 2 + out * 40;
        const [tryX, tryZ] = [x + Math.cos(way) * out, z + Math.sin(way) * out];
        if (Math.abs(tryX) > this.width / 2 || Math.abs(tryZ) > this.depth / 2) continue;
        for (const round of WAYS_ROUND) {
          Object.assign(target, { x: tryX, z: tryZ, angle: round === null ? angle : angle + Math.atan2(Math.sin(round - angle), Math.cos(round - angle)) });
          this.#keepInside(body);
          if (!this.#mightFit(body)) continue;
          const rest = this.#rest(body, best.rest.top);
          if (!rest) continue;
          if (rest.fits) return rest;
          // Small things are quicker to try, so they get more goes.
          tries -= body.profile.halfX * body.profile.halfZ;
          if (rest.top < best.rest.top) best = { rest, x: target.x, z: target.z, angle: target.angle };
        }
      }
    }
    Object.assign(target, { x: best.x, z: best.z, angle: best.angle });
    return best.rest;
  }

  /** A quick look that rules out most places: whether anything under it is so high that it couldn't fit on top. */
  #mightFit({ profile, target }: Body): boolean {
    const { field, nx, nz } = this;
    const most = this.height * FULL - profile.tall + Math.min(LEAN, LEAN_OVER / profile.tall) * profile.radius * 2;
    const [cos, sin] = [Math.cos(target.angle), Math.sin(target.angle)];
    for (let row = 2; row < profile.nz; row += 4) {
      for (let col = 2; col < profile.nx; col += 4) {
        const at = row * profile.nx + col;
        if (profile.top[at] === -Infinity) continue;
        const [x, z] = [(col + 0.5 - profile.nx / 2) * profile.cell, (row + 0.5 - profile.nz / 2) * profile.cell];
        const c = Math.floor((target.x + x * cos + z * sin + this.width / 2) / CELL);
        const r = Math.floor((target.z - x * sin + z * cos + this.depth / 2) / CELL);
        if (c >= 0 && r >= 0 && c < nx && r < nz && field[r * nx + c]! - profile.bottom[at]! > most) return false;
      }
    }
    return true;
  }

  /** Whether something else would go in. */
  hasRoomFor(body: Body): boolean {
    const { bodies } = this;
    const before = [...bodies, body].map(({ target }) => ({ ...target }));
    const was = { overfull: this.#overfull };
    bodies.push(body);
    this.settle();
    // Solid things need somewhere to lie, and cloth can only be squashed in so far.
    const lies = !this.#overfull || was.overfull;
    this.#loft = BY_HAND;
    this.#layAll(false);
    const room = lies && this.field.reduce((sum, y) => sum + y, 0) / this.field.length < this.height * STUFFED;
    bodies.forEach(({ target }, i) => Object.assign(target, before[i]));
    bodies.pop();
    this.settle();
    return room;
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
    return this.#sample(this.field, x, z);
  }

  /** Highest point under a circle: what a held thing must clear. */
  clearance(x: number, z: number, radius: number): number {
    let high = 0;
    for (let i = 0; i < 9; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const out = i === 8 ? 0 : radius;
      high = Math.max(high, this.#sample(this.field, x + Math.cos(angle) * out, z + Math.sin(angle) * out));
    }
    return high;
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
    const reach = profile.radius + CELL * 2;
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

  #leanAt(at: number, { x, z, slopeX, slopeZ }: { readonly x: number; readonly z: number; readonly slopeX: number; readonly slopeZ: number }): number {
    return (((at % this.nx) + 0.5) * CELL - this.width / 2 - x) * slopeX + ((Math.floor(at / this.nx) + 0.5) * CELL - this.depth / 2 - z) * slopeZ;
  }

  /**
   * How something would come to rest where it is. It sinks as low as it can, which leaves it on
   * three points with its weight somewhere between them, or two if it's long and narrow.
   */
  #rest(body: Body): Rest;
  #rest(body: Body, than: number): Rest | null;
  #rest(body: Body, than = Infinity): Rest | null {
    const { target, profile } = body;
    const { nx, width, depth, field } = this;
    const count = this.#cover(body);
    const cos = Math.cos(target.angle);
    const sin = Math.sin(target.angle);
    // Everything from here on is measured from where its weight is.
    const offX = profile.weightX * cos + profile.weightZ * sin;
    const offZ = profile.weightZ * cos - profile.weightX * sin;
    const [midX, midZ] = [target.x + offX, target.z + offZ];
    if (this.#xs.length < count) [this.#xs, this.#zs, this.#needs] = [new Float32Array(count * 2), new Float32Array(count * 2), new Float32Array(count * 2)];
    const [xs, zs, needs] = [this.#xs, this.#zs, this.#needs];
    const limitTop = this.height * FULL;
    let most = 0;
    for (let i = 0; i < count; i++) {
      const at = this.#cells[i]!;
      xs[i] = ((at % nx) + 0.5) * CELL - width / 2 - midX;
      zs[i] = (Math.floor(at / nx) + 0.5) * CELL - depth / 2 - midZ;
      needs[i] = field[at]! - this.#bottoms[i]!;
      most = Math.max(most, needs[i]!);
      // However it tips, it can't get lower than what's under it, so there's no need to work out how it would lie.
      if (than < Infinity && needs[i]! + this.#tops[i]! > limitTop && needs[i]! + this.#tops[i]! >= than) return null;
    }
    const narrow = Math.min(profile.halfX, profile.halfZ) < NARROW;
    const long = profile.halfX > profile.halfZ ? ([cos, -sin] as const) : ([sin, cos] as const);
    let [slopeX, slopeZ] = most < TOUCH ? [0, 0] : narrow ? balance(xs, zs, needs, count, long) : settleOn(xs, zs, needs, count);
    const lean = Math.hypot(slopeX, slopeZ);
    const limit = Math.min(LEAN, LEAN_OVER / Math.max(profile.tall, 0.001));
    if (lean > limit) [slopeX, slopeZ] = [(slopeX * limit) / lean, (slopeZ * limit) / lean];
    let lift = 0;
    for (let i = 0; i < count; i++) lift = Math.max(lift, needs[i]! - slopeX * xs[i]! - slopeZ * zs[i]!);
    let top = 0;
    for (let i = 0; i < count; i++) top = Math.max(top, lift + slopeX * xs[i]! + slopeZ * zs[i]! + this.#tops[i]!);
    return { y: lift - slopeX * offX - slopeZ * offZ, slopeX, slopeZ, top, fits: top <= this.height * FULL && lean < limit * 1.25 + 0.01 };
  }
  #xs = new Float32Array(0);
  #zs = new Float32Array(0);
  #needs = new Float32Array(0);

  /** Returns how high it comes. */
  #drape(body: Body, count: number): number {
    const cloth = body.cloth!;
    const wanted = body.wanted!;
    const { target, profile } = body;
    const { drape } = cloth.spec;
    const loft = this.#loft;
    const thickness = cloth.spec.thickness * loft;
    const ceiling = this.height - 0.002;
    let high = 0;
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
      const own = cloth.edge[i] ? 0.0012 : thickness + cloth.crease[i]! * loft;
      wanted[i * 3] = inX - Math.sign(x - inX) * spare * 0.12;
      const y = this.#sample(this.#tent, inX, inZ) + own + spare * 0.6 * loft;
      high = Math.max(high, y);
      wanted[i * 3 + 1] = Math.min(y, ceiling);
      wanted[i * 3 + 2] = inZ - Math.sign(z - inZ) * spare * 0.12;
    }
    body.follow!.fill(15);
    target.y = Math.min(this.#sample(this.#tent, target.x, target.z), ceiling);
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
      this.field[at] = Math.max(this.field[at]!, wanted[i * 3 + 1]!);
    }
    return high;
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

/** A place tried, and how it would lie there. */
type Found = { readonly rest: Rest; readonly x: number; readonly z: number; readonly angle: number };

type Rest = { readonly y: number; readonly slopeX: number; readonly slopeZ: number; readonly top: number; readonly fits: boolean };

/** The slopes of a narrow thing on the two points it balances on, one each side of its weight. */
function balance(xs: Float32Array, zs: Float32Array, needs: Float32Array, count: number, [longX, longZ]: readonly [number, number]): [number, number] {
  const along = (i: number) => xs[i]! * longX + zs[i]! * longZ;
  let [low, high] = [0, 0];
  for (let i = 1; i < count; i++) {
    if (along(i) < along(low)) low = i;
    if (along(i) > along(high)) high = i;
  }
  let slope = 0;
  for (let turn = 0; turn < 16; turn++) {
    const [a, b] = [along(low), along(high)];
    if (b - a < CELL) return [0, 0];
    slope = (needs[high]! - needs[low]!) / (b - a);
    const middle = needs[low]! - slope * a;
    let [worst, by] = [-1, TOUCH];
    for (let i = 0; i < count; i++) {
      const over = needs[i]! - middle - slope * along(i);
      if (over > by) [worst, by] = [i, over];
    }
    if (worst < 0) break;
    if (along(worst) < 0) low = worst;
    else high = worst;
  }
  return [slope * longX, slope * longZ];
}

/**
 * The slopes of something resting on three points. It starts from three at its edges. Wherever it
 * would go into something, that becomes one of the three, as long as its weight stays between them.
 */
function settleOn(xs: Float32Array, zs: Float32Array, needs: Float32Array, count: number): [number, number] {
  const cross = (a: number, b: number) => xs[a]! * zs[b]! - xs[b]! * zs[a]!;
  /** Whether its weight, at 0, 0, is inside these three. */
  const holds = (a: number, b: number, c: number) => {
    const [p, q, r] = [cross(a, b), cross(b, c), cross(c, a)];
    return (p >= -1e-9 && q >= -1e-9 && r >= -1e-9) || (p <= 1e-9 && q <= 1e-9 && r <= 1e-9);
  };
  const furthest = (way: number) => {
    const [x, z] = [Math.cos(way), Math.sin(way)];
    let best = 0;
    for (let i = 1; i < count; i++) if (xs[i]! * x + zs[i]! * z > xs[best]! * x + zs[best]! * z) best = i;
    return best;
  };
  let three: readonly [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 4 && three[1] === three[2]; i++) {
    const [a, b, c] = [0, 1, 2].map((k) => furthest((i / 12 + k / 3) * Math.PI * 2)) as [number, number, number];
    if (holds(a, b, c) && Math.abs(cross(a, b) + cross(b, c) + cross(c, a)) > 1e-4) three = [a, b, c];
  }
  if (three[1] === three[2]) return [0, 0];
  let slopes: [number, number] = [0, 0];
  for (let turn = 0; turn < 24; turn++) {
    const [a, b, c]: readonly [number, number, number] = three;
    const [abX, abZ, abY] = [xs[b]! - xs[a]!, zs[b]! - zs[a]!, needs[b]! - needs[a]!];
    const [acX, acZ, acY] = [xs[c]! - xs[a]!, zs[c]! - zs[a]!, needs[c]! - needs[a]!];
    const area = abX * acZ - acX * abZ;
    if (Math.abs(area) < 1e-7) break;
    const slopeX = (abY * acZ - acY * abZ) / area;
    const slopeZ = (acY * abX - abY * acX) / area;
    slopes = [slopeX, slopeZ];
    const middle = needs[a]! - slopeX * xs[a]! - slopeZ * zs[a]!;
    let [worst, by] = [-1, TOUCH];
    for (let i = 0; i < count; i++) {
      const over = needs[i]! - middle - slopeX * xs[i]! - slopeZ * zs[i]!;
      if (over > by) [worst, by] = [i, over];
    }
    if (worst < 0) break;
    const next: readonly [number, number, number] | undefined = ([[worst, a, b], [worst, b, c], [worst, c, a]] as const).find(([p, q, r]) => holds(p, q, r));
    if (!next) break;
    three = [next[0], next[1], next[2]];
  }
  return slopes;
}

/** How many times to throw it all in before packing it properly. */
const ANYHOW = 3;

/** Drops things in: finds anywhere, cloth spread about so it covers the drawer. */
export function scatter(pile: Pile, bodies: readonly Body[], rng: Rng): void {
  const already = pile.bodies.length;
  // Most drawers go in any old how. A few are so full that it takes another go, or some care.
  for (let go = 0; go < ANYHOW + 3; go++) {
    const neatly = go >= ANYHOW;
    pile.bodies.length = already;
    pile.patience = neatly ? Infinity : 1.2;
    const order = neatly ? [...bodies].sort((a, b) => Number(!!a.cloth) - Number(!!b.cloth) || sizeOf(b) * b.profile.tall - sizeOf(a) * a.profile.tall) : bodies;
    order.forEach((body, i) => {
      // A golden-ratio walk spreads things evenly without looking arranged.
      const u = (0.31 + (i + go) * 0.618034 + rng() * 0.18) % 1;
      const v = (0.17 + (i + go) * 0.414214 + rng() * 0.22) % 1;
      body.target.x = ((neatly && !body.cloth ? 0 : u) - 0.5) * pile.width * 0.86;
      body.target.z = ((neatly && !body.cloth ? 0 : v) - 0.5) * pile.depth * 0.86;
      // Top to tail, and then all turned the other way.
      body.target.angle = neatly && !body.cloth ? (i % 2) * Math.PI + ((go - ANYHOW) * Math.PI) / 2 : between(rng, -Math.PI, Math.PI);
      pile.add(body);
    });
    pile.settleNow();
    if (!pile.overfull) break;
  }
  pile.patience = Infinity;
}
