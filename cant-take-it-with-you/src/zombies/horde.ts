/** Everyone in one place who isn't you: what they can hear, where they come from, and how they get about. */
import { Vector3 } from 'three';
import { houseBlocks, linesOf, outsideAt, roomAt, type Plan } from '../house/plan';
import type { Site } from '../items/store';
import { floorAt, walkTo, type Ground } from '../player/walk';
import type { Rng } from '../rng';
import { typeOf } from '../items/catalogue';
import { ZOMBIES } from '../tuning';
import type { World } from '../world/world';
import { awayFrom, Zombie, type Around, type Cry, type SavedZombie } from './mind';
import { Nav, type Field, type Gate, type Spot } from './nav';

/** What it has to tell the rest of the game. */
export type Told = {
  readonly strike: (zombie: Zombie) => void;
  readonly cry: (zombie: Zombie, cry: Cry) => void;
  readonly thump: (door: number, zombie: Zombie) => void;
};

/** How you are, as far as they're concerned. */
export type Seen = Spot & { readonly dark: boolean; readonly busy: boolean };

/** Different people, so that two together don't look the same. */
export const LOOKS = 6;
const KEPT_FIELDS = 6;

export class Horde {
  readonly zombies: Zombie[] = [];
  readonly plan: Plan;
  readonly site: Site;
  #nav: Nav | null = null;
  #ground: Ground | null = null;
  /** What the map was drawn from, to know when it's out of date. */
  #from: unknown = null;
  #fields: { readonly key: string; field: Field }[] = [];
  #mayFind = true;
  /** How close another one is to turning up: one comes at 1. */
  #drawn = 0;
  #you: Seen = { x: 0, z: 0, dark: false, busy: false };
  #nextLook: number;

  constructor(
    readonly world: World,
    readonly rng: Rng,
    readonly told: Told,
    saved: readonly SavedZombie[] = [],
  ) {
    this.plan = world.plan;
    this.site = world.site;
    for (const each of saved) this.zombies.push(Zombie.from(each, rng));
    this.#nextLook = Math.floor(rng() * LOOKS);
  }

  save(): SavedZombie[] {
    return this.zombies.map((zombie) => zombie.save());
  }

  get upright(): Zombie[] {
    return this.zombies.filter(({ up }) => up);
  }

  // Who's here --------------------------------------------------------------------------

  #add(at: Spot, yaw = this.rng() * Math.PI * 2): Zombie {
    const zombie = new Zombie({ ...at, yaw }, this.#nextLook++ % LOOKS, this.rng);
    this.zombies.push(zombie);
    return zombie;
  }

  /** The street as you find it: some in the house, some outside, none of them near you. */
  settle(trip: number, you: Spot): void {
    const { rng, plan } = this;
    // The first trip has as few as there can be.
    const count = ([least, most]: readonly [number, number]) => (trip <= 1 ? least : Math.min(least + Math.floor((trip - 1) / 2) + Math.floor(rng() * 1.5), most));
    const away = ZOMBIES.startsAway[trip <= 1 ? 0 : 1]!;
    const nav = this.#map();
    const rooms = plan.rooms.map((_, i) => i).filter((i) => plan.rooms[i]!.name !== 'hall');
    for (let i = count(ZOMBIES.inside); i > 0 && rooms.length; i--) {
      const [room] = rooms.splice(Math.floor(rng() * rooms.length), 1);
      const { x0, x1, z0, z1 } = plan.rooms[room!]!;
      const at = this.#clearSpot(nav, () => ({ x: x0 + 0.5 + rng() * (x1 - x0 - 1), z: z0 + 0.5 + rng() * (z1 - z0 - 1) }), () => true);
      if (at) this.#add(at);
    }
    const { left, right, far, pavement } = linesOf(plan);
    for (let i = count(ZOMBIES.outside); i > 0; i--) {
      const at = this.#clearSpot(nav, () => ({ x: left + 0.8 + rng() * (right - left - 1.6), z: far - 1 + rng() * (pavement - far + 0.5) }), (spot) => awayFrom(spot, you) > away && this.zombies.every((other) => awayFrom(other, spot) > 2));
      // Its back to you, more or less: you see it before it sees you.
      if (at) this.#add(at, Math.atan2(at.x - you.x, at.z - you.z) + (rng() - 0.5) * 1.8);
    }
  }

  #clearSpot(nav: Nav, guess: () => Spot, fits: (spot: Spot) => boolean): Spot | null {
    for (let i = 0; i < 40; i++) {
      const spot = guess();
      const cell = nav.cell(spot);
      if (cell >= 0 && !nav.shut[cell] && fits(spot)) return nav.spot(cell);
    }
    return null;
  }

  /** One comes in along the pavement, out of the fog. */
  stray(towards: Spot | null = null): Zombie | null {
    const most = ZOMBIES.most[this.site][this.#you.dark ? 1 : 0];
    if (this.upright.length >= most) return null;
    const { kerb, pavement } = linesOf(this.plan);
    const side = this.rng() < 0.5 ? -1 : 1;
    const at = { x: this.plan.gate + side * ZOMBIES.fog, z: kerb + 0.4 + this.rng() * (pavement - kerb - 0.8) };
    const zombie = this.#add(at, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    if (towards) zombie.hear(towards);
    else {
      zombie.goal = { x: this.plan.gate + (this.rng() - 0.5) * 9, z: kerb + 0.3 + this.rng() * (pavement - kerb - 0.6) };
      zombie.mood = 'seek';
    }
    return zombie;
  }

  /** The night has been through, and taken everyone with it. */
  clear(): void {
    this.zombies.length = 0;
    this.#drawn = 0;
  }

  // Noise -------------------------------------------------------------------------------

  /** Something made a noise that carries this far. `share` is how much it counts towards bringing another one, for noises that go on. */
  noise(at: Spot, metres: number, share = 1): void {
    for (const zombie of this.zombies) {
      const away = awayFrom(zombie, at);
      if (away > metres || (away > metres * ZOMBIES.muffled && this.#walled(at, zombie))) continue;
      // The further off, the vaguer it is about where.
      const vague = Math.min(away * 0.12, 1.2);
      zombie.hear({ x: at.x + (this.rng() - 0.5) * vague, z: at.z + (this.rng() - 0.5) * vague });
    }
    if (metres < ZOMBIES.loud) return;
    // Only what gets as far as the street is heard out there.
    const reach = metres - Math.max(0, at.z - this.plan.outer.z0);
    if (reach <= 0) return;
    this.#drawn += (reach / 30) * (this.site === 'home' ? 0.3 : 0.45) * share;
    if (this.#drawn >= 1) {
      this.#drawn = 0;
      this.stray(at);
    }
  }

  /** Whether there's a wall or a shut door between two places. Furniture doesn't count. */
  #walled(from: Spot, to: Spot): boolean {
    const a = new Vector3(from.x, this.floor(from) + ZOMBIES.eyes, from.z);
    const way = new Vector3(to.x, this.floor(to) + ZOMBIES.eyes, to.z).sub(a);
    const far = way.length();
    return far > 0.3 && !!this.world.solids.ray(a, way.divideScalar(far), far - 0.1, ({ id, kind }) => id !== null || kind === 'guard' || kind === 'limit' || kind === 'van');
  }

  // Getting about -----------------------------------------------------------------------

  #map(): Nav {
    const { world } = this;
    const { ground } = world;
    if (this.#nav && this.#from === ground) return this.#nav;
    this.#from = ground;
    const blocks = [...(this.#house ??= houseBlocks(this.plan, false)), ...world.footprints];
    const shut = world.doors.shutOnes;
    const gates: Gate[] = shut.map(({ index, plan: { x, z, along, width }, locked, blocked }) => ({ index, x, z, along, width, cost: locked ? Infinity : blocked ? 20 : 3 }));
    const standing = world.doors.openBlocks;
    const { left, right, far } = linesOf(this.plan);
    const { outer } = this.plan;
    this.#nav = new Nav({ x0: left - 1, x1: right + 1, z0: far - 1.7, z1: outer.z1 + 0.5 }, [...blocks, ...standing], gates, ZOMBIES.radius - 0.05);
    // Shut doors are got through by way of their gates, and until then they're as solid as a wall.
    this.#ground = { ...ground, blocks: [...blocks, ...world.doors.blocks] };
    this.#fields = [];
    return this.#nav;
  }
  #house: ReturnType<typeof houseBlocks> | null = null;

  /** Draws the map a few times over. The first goes are the slow ones, and this is done while it's dark. */
  warm(): void {
    for (let i = 0; i < 4; i++) {
      this.#nav = null;
      this.walkingDistance({ x: this.plan.gate, z: linesOf(this.plan).pavement - 0.6 }, { x: this.plan.safe[0], z: this.plan.safe[2] });
    }
  }

  /** How to get somewhere. Working it out takes a moment, so it's only done once a frame, and remembered. */
  #fieldTo(goal: Spot): Field | null {
    const nav = this.#map();
    const key = `${Math.round(goal.x / 0.5)},${Math.round(goal.z / 0.5)}`;
    const at = this.#fields.findIndex((each) => each.key === key);
    if (at >= 0) {
      const [found] = this.#fields.splice(at, 1);
      this.#fields.push(found!);
      return found!.field;
    }
    if (!this.#mayFind) {
      // Near enough will do until next time.
      const close = this.#fields.reduce<{ field: Field } | null>((best, each) => (!best || awayFrom(each.field.to, goal) < awayFrom(best.field.to, goal) ? each : best), null);
      return close && awayFrom(close.field.to, goal) < 1.5 ? close.field : null;
    }
    this.#mayFind = false;
    const field = nav.field(goal);
    this.#fields.push({ key, field });
    if (this.#fields.length > KEPT_FIELDS) this.#fields.shift();
    return field;
  }

  /** Metres to walk from one place to another, or Infinity. */
  walkingDistance(from: Spot, to: Spot): number {
    return this.#map().field(to).from(from);
  }

  #next(from: Spot, goal: Spot): { readonly at: Spot; readonly gate: number | null } | null {
    const nav = this.#map();
    const { left, right, kerb, pavement } = linesOf(this.plan);
    // Out in the fog there's only the pavement to follow.
    const side = from.x < left ? -1 : from.x > right ? 1 : 0;
    if (side) {
      const middle = (kerb + pavement) / 2;
      const inside = { x: (side < 0 ? left : right) - side * 0.5, z: Math.min(Math.max(from.z, kerb + 0.5), pavement - 0.5) };
      return { at: (side < 0 ? goal.x < left : goal.x > right) ? { x: goal.x, z: middle } : inside, gate: null };
    }
    if (goal.x < left || goal.x > right) return this.#next(from, { x: goal.x < left ? left + 0.3 : right - 0.3, z: (kerb + pavement) / 2 });
    if (awayFrom(from, goal) < 6 && nav.cell(goal) >= 0 && !nav.shut[nav.cell(goal)] && nav.clear(from, goal)) return { at: goal, gate: null };
    const field = this.#fieldTo(goal);
    // Nobody knows the way yet: stay put for a frame.
    if (!field) return { at: from, gate: null };
    return field.next(from);
  }

  #walk(mover: Zombie, from: Spot, to: Spot): Spot {
    const { left, right } = linesOf(this.plan);
    const at = { ...to };
    for (const other of this.zombies) {
      if (other === mover || !other.up) continue;
      const away = awayFrom(other, at);
      const room = ZOMBIES.radius * 2.1;
      if (away >= room) continue;
      const share = (room - away) * 0.5;
      at.x += ((at.x - other.x) / Math.max(away, 0.01)) * share;
      at.z += ((at.z - other.z) / Math.max(away, 0.01)) * share;
    }
    const you = awayFrom(this.#you, at);
    const least = ZOMBIES.radius + 0.24;
    if (you < least) {
      at.x += ((at.x - this.#you.x) / Math.max(you, 0.01)) * (least - you);
      at.z += ((at.z - this.#you.z) / Math.max(you, 0.01)) * (least - you);
    }
    if (from.x < left - 0.5 || from.x > right + 0.5) return at;
    return walkTo(this.#ground!, from.x, from.z, at.x, at.z, ZOMBIES.radius - 0.03);
  }

  /** Keeps you from walking through them. */
  pushOut(at: Spot, radius: number): Spot {
    let { x, z } = at;
    for (const zombie of this.zombies) {
      if (!zombie.up) continue;
      const away = Math.hypot(x - zombie.x, z - zombie.z);
      const room = ZOMBIES.radius + radius;
      if (away >= room) continue;
      x += ((x - zombie.x) / Math.max(away, 0.01)) * (room - away);
      z += ((z - zombie.z) / Math.max(away, 0.01)) * (room - away);
    }
    return { x, z };
  }

  /** How high the ground is under one. */
  floor({ x, z }: Spot): number {
    const { left, right } = linesOf(this.plan);
    return floorAt(this.world.ground, Math.min(Math.max(x, left - 3), right + 3), z);
  }

  #clearTo(from: Spot): boolean {
    const { world } = this;
    const a = new Vector3(from.x, this.floor(from) + ZOMBIES.eyes, from.z);
    const b = new Vector3(this.#you.x, this.floor(this.#you) + 1.5, this.#you.z);
    const way = b.sub(a);
    const far = way.length();
    if (far < 0.3) return true;
    // Ornaments don't hide anyone, but a wardrobe does.
    return !world.solids.ray(a, way.divideScalar(far), far - 0.1, ({ id, kind }) => kind === 'guard' || kind === 'limit' || (id !== null && typeOf(world.store.get(id).type).kind !== 'furniture'));
  }

  #nearby(from: Spot): Spot | null {
    const nav = this.#map();
    const { rng } = this;
    const outside = outsideAt(this.plan, from.z);
    return this.#clearSpot(
      nav,
      () => {
        const [way, far] = [rng() * Math.PI * 2, 0.8 + rng() * (outside ? 4.5 : 2.2)];
        return { x: from.x + Math.sin(way) * far, z: from.z + Math.cos(way) * far };
      },
      (spot) => nav.clear(from, spot),
    );
  }

  step(dt: number, you: Seen): void {
    this.#you = you;
    this.#mayFind = true;
    if (!this.zombies.length && this.site === 'home') {
      this.#wait(dt, you.dark);
      return;
    }
    this.#map();
    const around: Omit<Around, 'walk'> = {
      you,
      sight: you.dark ? ZOMBIES.sightInDark : ZOMBIES.sight,
      busy: you.busy,
      clearTo: (from) => this.#clearTo(from),
      next: (from, goal) => this.#next(from, goal),
      nearby: (from) => this.#nearby(from),
      push: (gate, from) => this.world.doors.push(gate, from),
      thump: (gate, zombie) => this.told.thump(gate, zombie),
      strike: this.told.strike,
      cry: this.told.cry,
    };
    for (const zombie of this.zombies) zombie.step(dt, { ...around, walk: (from, to) => this.#walk(zombie, from, to) });
    this.#wait(dt, you.dark);
    this.#part(dt);
  }

  /** Now and then another one wanders by. */
  #wait(dt: number, dark: boolean): void {
    const every = ZOMBIES.strayEvery[this.site][dark ? 1 : 0];
    if (this.rng() < dt / every) this.stray();
  }

  /** At home they lose interest, and wander off again. */
  #part(dt: number): void {
    if (this.site !== 'home') return;
    const { left, right } = linesOf(this.plan);
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const zombie = this.zombies[i]!;
      if (!zombie.up) continue;
      const gone = zombie.x < left - 8 || zombie.x > right + 8;
      if (gone && zombie.quiet > 30) this.zombies.splice(i, 1);
      else if (!zombie.roused && zombie.quiet > 50 && this.rng() < dt / 12) {
        zombie.goal = { x: zombie.x < this.plan.gate ? left - 14 : right + 14, z: zombie.z };
        zombie.mood = 'seek';
      }
    }
  }

  // Fighting back -----------------------------------------------------------------------

  /** Whoever's within reach in front of you, nearest first. */
  before(at: Spot, yaw: number, reach: number): Zombie[] {
    const [x, z] = [-Math.sin(yaw), -Math.cos(yaw)];
    return this.upright
      .filter((zombie) => {
        const away = awayFrom(zombie, at);
        return away < reach && ((zombie.x - at.x) * x + (zombie.z - at.z) * z) / Math.max(away, 0.01) > Math.cos(ZOMBIES.side);
      })
      .filter((zombie) => this.#clearTo(zombie))
      .sort((a, b) => awayFrom(a, at) - awayFrom(b, at));
  }

  /** Pushes back whoever's in front of you. Returns how many. */
  shove(at: Spot, yaw: number): number {
    const caught = this.before(at, yaw, ZOMBIES.shoveReach).slice(0, ZOMBIES.shoves);
    for (const zombie of caught) {
      zombie.knock(at, ZOMBIES.shoved, ZOMBIES.pushed);
      this.told.cry(zombie, 'hurt');
    }
    return caught.length;
  }

  /** Hits the nearest one. `blows` is how many it takes to put one down with this. */
  swing(at: Spot, yaw: number, blows: number): 'missed' | 'hit' | 'down' {
    const [zombie] = this.before(at, yaw, ZOMBIES.swingReach);
    if (!zombie) return 'missed';
    zombie.blows++;
    if (zombie.blows >= blows) {
      zombie.fall(at);
      this.told.cry(zombie, 'fall');
      return 'down';
    }
    zombie.knock(at, ZOMBIES.struck, ZOMBIES.pushed * 0.55);
    this.told.cry(zombie, 'hurt');
    return 'hit';
  }

  /** The nearest one that's on to you, and how far off it is. */
  threat(at: Spot): { readonly zombie: Zombie; readonly away: number } | null {
    let best: { zombie: Zombie; away: number } | null = null;
    for (const zombie of this.zombies) {
      if (!zombie.roused) continue;
      const away = awayFrom(zombie, at);
      if (!best || away < best.away) best = { zombie, away };
    }
    return best;
  }

  /** Which room one is in, or -1 outside. */
  roomOf(zombie: Zombie): number {
    return roomAt(this.plan, zombie.x, zombie.z);
  }
}
