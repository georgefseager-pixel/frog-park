/** Everyone in one place who isn't you: what they can hear, where they come from, and how they get about. */
import { Vector3 } from 'three';
import { houseAt, houseBlocks, linesOf, onVan, plotAt, roomUnder, STOREY, storeyOf, vanBlock, VAN_OUT, type Plan, type VanPose } from '../house/plan';
import type { Site } from '../items/store';
import { floorAt, outOf, walkTo, type Block, type Ground } from '../player/walk';
import type { Rng } from '../rng';
import { typeOf } from '../items/catalogue';
import { NOISE_METRES, RAMMING, ZOMBIES } from '../tuning';
import { besideVan, seatIn } from '../van/driver';
import type { World } from '../world/world';
import { awayFrom, Zombie, type Around, type Beating, type Blow, type Cry, type Over, type SavedZombie } from './mind';
import { Nav, WINDOW, type Field, type Gate, type Link, type Spot } from './nav';

/** What it has to tell the rest of the game. */
export type Told = {
  /** One of them has got to you. Whether it has hold of you now, rather than another of them. */
  readonly grab: (zombie: Zombie) => boolean;
  readonly bite: (zombie: Zombie) => void;
  readonly cry: (zombie: Zombie, cry: Cry) => void;
  /** A blow on a door or a window, and what came of it. */
  readonly thump: (gate: number, zombie: Zombie, came: 'held' | 'hurt' | 'through') => void;
  /** And on the van, while you're in it. */
  readonly beat?: (zombie: Zombie) => void;
};

/** How you are, as far as they're concerned. */
export type Seen = Spot & { readonly dark: boolean; readonly busy: boolean; readonly held: boolean; /** In the van, and how fast it's going. */ readonly driving?: number | null };

/** A weapon, as far as they're concerned. */
export type Weapon = { readonly hurts: number; readonly pushes: number; readonly reach: number };
/** What came of a blow. */
export type Landed = { readonly zombie: Zombie; readonly did: 'hit' | 'floored' | 'killed'; readonly high: boolean } | null;

/** How many metres' detour each kind of door is worth to one of them, rather than beating it down. */
const GATE_COSTS = { front: 20, back: 17, inside: 7, gate: 8 } as const;

/** Different people, so that two together don't look the same. */
export const LOOKS = 6;
const KEPT_FIELDS = 8;

export class Horde {
  readonly zombies: Zombie[] = [];
  readonly plan: Plan;
  readonly site: Site;
  #nav: Nav | null = null;
  /** What's in their way, downstairs and up. */
  #grounds: readonly [Ground, Ground] | null = null;
  /** What the map was drawn from, to know when it's out of date. */
  #from: unknown = null;
  #fields: { readonly key: string; field: Field }[] = [];
  #mayFind = true;
  #base: Nav | null = null;
  /** Which windows could be got through last time anyone looked, and from where to where. */
  #ways = new Map<number, { readonly of: unknown; readonly inside: Spot | null; readonly outside: Spot | null }>();
  /** How close another one is to turning up: one comes at 1. */
  #drawn = 0;
  /** Seconds left of being let off lightly. */
  #grace = 0;
  #you: Seen = { x: 0, z: 0, dark: false, busy: false, held: false };
  /** Where you're sitting, if you're in the van. They come for the door of it, and not straight through the side. */
  #seat: Spot | null = null;
  #door: { at: Spot; left: number } | null = null;
  #nextLook: number;

  constructor(
    readonly world: World,
    readonly rng: Rng,
    readonly told: Told,
    saved: readonly SavedZombie[] = [],
  ) {
    this.plan = world.plan;
    this.site = world.site;
    // Home is where there aren't any.
    if (this.site === 'street') for (const each of saved) this.zombies.push(Zombie.from(each, rng));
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

  /** The street as you find it: some in the houses, some round the back, some in the road, and none of them near you. */
  settle(trip: number, you: Spot): void {
    const { rng, plan } = this;
    this.#grace = ZOMBIES.grace[trip <= 1 ? 0 : 1]!;
    // The first trip has as few as there can be.
    const count = ([least, most]: readonly [number, number]) => (trip <= 1 ? least : Math.min(least + Math.floor((trip - 1) / 3) + Math.floor(rng() * 1.8), most));
    const away = ZOMBIES.startsAway[trip <= 1 ? 0 : 1]!;
    const nav = this.#map();
    const apart = (spot: Spot) => this.zombies.every((other) => awayFrom(other, spot) > 1.6);
    // And nobody's in the first house you come to, so what goes wrong there is your own doing.
    const near = trip <= 1 ? plan.houses[plotAt(plan, you.x)]!.rooms : [0, 0];
    const rooms = plan.rooms.map((_, i) => i).filter((i) => !['hall', 'passage', 'landing'].includes(plan.rooms[i]!.name) && (i < near[0]! || i >= near[1]!));
    for (let i = count(ZOMBIES.inside); i > 0 && rooms.length; i--) {
      const [room] = rooms.splice(Math.floor(rng() * rooms.length), 1);
      const { x0, x1, z0, z1, y = 0 } = plan.rooms[room!]!;
      const at = this.#clearSpot(nav, () => ({ x: x0 + 0.5 + rng() * (x1 - x0 - 1), z: z0 + 0.5 + rng() * (z1 - z0 - 1), y }), () => true);
      if (at) this.#add(at);
    }
    for (let i = count(ZOMBIES.behind); i > 0; i--) {
      const { plot, outer } = plan.houses[Math.floor(rng() * plan.houses.length)]!;
      if (plot.z1 - outer.z1 < 2) continue;
      const at = this.#clearSpot(nav, () => ({ x: plot.x0 + 0.5 + rng() * (plot.x1 - plot.x0 - 1), z: outer.z1 + 1 + rng() * (plot.z1 - outer.z1 - 1.5) }), apart);
      if (at) this.#add(at);
    }
    const { left, right, far, pavement } = linesOf(plan);
    // Not along the way in.
    const [from, to] = [plan.exit === -1 ? plan.houses[0]!.plot.x0 - 4 : left + 0.8, plan.exit === 1 ? plan.houses.at(-1)!.plot.x1 + 4 : right - 0.8];
    for (let i = count(ZOMBIES.outside); i > 0; i--) {
      const at = this.#clearSpot(nav, () => ({ x: from + rng() * (to - from), z: far - 1 + rng() * (pavement - far + 0.5) }), (spot) => awayFrom(spot, you) > away && apart(spot));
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

  /** Some come in along the road, out of the fog. */
  stray(towards: Spot | null = null, many = 1): number {
    if (this.site === 'home') return 0;
    const { kerb, pavement, road, left, right } = linesOf(this.plan);
    const you = this.#you;
    // From whichever end is further off, or either if they both are.
    const ends = [Math.min(left - 3, you.x - ZOMBIES.fog), Math.max(right + 3, you.x + ZOMBIES.fog)] as const;
    const end = ends[this.rng() < 0.5 ? 0 : 1];
    let came = 0;
    for (; came < many && this.zombies.filter(({ alive }) => alive).length < ZOMBIES.most[you.dark ? 1 : 0]; came++) {
      const back = end < you.x ? -1 : 1;
      const at = { x: end + back * came * (0.9 + this.rng()), z: road - 1 + this.rng() * (pavement - road + 0.4) };
      const zombie = this.#add(at, back < 0 ? Math.PI / 2 : -Math.PI / 2);
      if (towards) zombie.hear(towards);
      else {
        const house = this.plan.houses[Math.floor(this.rng() * this.plan.houses.length)]!;
        zombie.goal = { x: house.gate + (this.rng() - 0.5) * 6, z: kerb - 1 + this.rng() * (pavement - kerb + 0.6) };
        zombie.mood = 'seek';
      }
    }
    return came;
  }

  /** The night has been through, and taken everyone with it. */
  clear(): void {
    this.zombies.length = 0;
    this.#drawn = 0;
  }

  // Noise -------------------------------------------------------------------------------

  /**
   * Something made a noise that carries this far. `share` is how much it counts towards bringing more of
   * them, for noises that go on. One of their own noises brings the others to where it's going.
   */
  noise(at: Spot, metres: number, share = 1, by: Zombie | null = null, hum = false): void {
    if (this.site === 'home') return;
    for (const zombie of this.zombies) {
      if (zombie === by || (by && zombie.hunting)) continue;
      const away = awayFrom(zombie, at);
      if (away > metres || (away > metres * ZOMBIES.muffled && this.#walled(at, zombie))) continue;
      // The further off, the vaguer it is about where.
      const vague = Math.min(away * 0.12, 1.2);
      const where = by?.goal ?? at;
      zombie.hear({ x: where.x + (this.rng() - 0.5) * vague, z: where.z + (this.rng() - 0.5) * vague, y: where.y ?? 0 }, !!by, hum);
    }
    if (metres < ZOMBIES.loud) return;
    // Walls keep some of it in.
    const reach = houseAt(this.plan, at.x, at.z) < 0 ? metres : metres * 0.7;
    this.#drawn += (reach / 30) * 0.5 * share;
    if (this.#drawn < 1) return;
    this.#drawn = 0;
    const [least, most] = ZOMBIES.together;
    this.stray(at, least + Math.floor(this.rng() * (most - least + 1)));
  }

  /** Whether there's a wall or a shut door between two places. Furniture doesn't count. */
  #walled(from: Spot, to: Spot): boolean {
    const a = new Vector3(from.x, this.floor(from) + ZOMBIES.eyes, from.z);
    const way = new Vector3(to.x, this.floor(to) + ZOMBIES.eyes, to.z).sub(a);
    const far = way.length();
    return far > 0.3 && !!this.world.solids.ray(a, way.divideScalar(far), far - 0.1, ({ id, kind }) => id !== null || kind === 'guard' || kind === 'limit' || kind === 'van' || kind === 'glass' || kind === 'rail');
  }

  // Getting about -----------------------------------------------------------------------

  #map(): Nav {
    const { world } = this;
    const { grounds } = world;
    if (this.#nav && this.#from === grounds) return this.#nav;
    this.#from = grounds;
    const { plan } = this;
    const fixed = (this.#house ??= [houseBlocks(plan, false), houseBlocks(plan, false, 1)]);
    const tall = plan.houses.filter(({ storeys = 1 }) => storeys > 1);
    const shut = world.doors.shutOnes;
    const gates: Gate[] = shut.map(({ index, plan: { x, z, y = 0, along, width, kind }, locked, blocked }) => ({ index, x, z, y, along, width, cost: blocked ? 55 : GATE_COSTS[kind] * (locked ? 1.3 : 1) * (1 - world.doors.hurtOf(index) * 0.6) }));
    const standing = world.doors.openBlocks;
    const { left, right, far } = linesOf(this.plan);
    const area = { x0: left - 1, x1: right + 1, z0: far - 1.7, z1: Math.max(...this.plan.houses.map(({ plot }) => plot.z1)) + 0.5 };
    const room = ZOMBIES.radius - 0.05;
    const upper = tall.length ? { floors: tall.map(({ outer }) => outer), flights: plan.stairs ?? [] } : null;
    this.#base ??= new Nav(area, fixed[0], [], room, [], null, upper && { ...upper, blocks: fixed[1] });
    const [down, up] = world.footprints;
    this.#nav = new Nav(area, [...down, ...standing[0]], gates, room, this.#links(), this.#base, upper && { ...upper, blocks: [...up, ...standing[1]] });
    // Shut doors are got through by way of their gates, and until then they're as solid as a wall.
    this.#grounds = [0, 1].map((storey) => ({ ...grounds[storey]!, blocks: [...fixed[storey]!, ...world.footprints[storey]!, ...world.doors.blocks[storey]!] })) as unknown as readonly [Ground, Ground];
    this.#fields = [];
    return this.#nav;
  }
  #house: readonly [readonly Block[], readonly Block[]] | null = null;

  /** Every window one of them could get through, and how much trouble it would be. */
  #links(): Link[] {
    const { windows } = this.world;
    return windows.plans.flatMap(({ climbs, y }, index) => {
      // None of them has the sense to jump out of one upstairs.
      const way = climbs && !y ? this.#wayThrough(index) : null;
      if (!way?.inside || !way.outside) return [];
      return [{ index, a: way.outside, b: way.inside, glazed: !windows.passable(index), cost: windows.passable(index) ? 9 : (windows.isDrawn(index) ? 30 : 22) * (1 - windows.hurtOf(index) * 0.6) }];
    });
  }

  #wayThrough(index: number) {
    const { world } = this;
    const of = world.footprints;
    const known = this.#ways.get(index);
    if (known?.of === of) return known;
    const way = { of, inside: world.landing(index, false), outside: world.landing(index, true) };
    this.#ways.set(index, way);
    return way;
  }

  /** How to get over the sill of a window, or null while there's still glass in the way. */
  #over(gate: number, from: Spot): Over | null {
    const index = gate - WINDOW;
    const { windows } = this.world;
    const way = this.#wayThrough(index);
    if (!windows.passable(index) || !way.inside || !way.outside) return null;
    const { opening } = windows.plans[index]!;
    const out = houseAt(this.plan, from.x, from.z) < 0;
    return { from: { x: from.x, z: from.z, y: from.y ?? 0 }, to: out ? way.inside : way.outside, sill: opening.bottom - 0.12 };
  }

  #thump(gate: number, zombie: Zombie): boolean {
    const { world } = this;
    let came: 'held' | 'hurt' | 'through';
    let at: Spot;
    if (gate >= WINDOW) {
      const index = gate - WINDOW;
      came = world.windows.strike(index) || world.windows.passable(index) ? 'through' : 'hurt';
      at = world.windows.plans[index]!;
    } else {
      const did = world.doors.strike(gate, zombie);
      came = did === 'falls' ? 'through' : did === 'holds' ? 'held' : 'hurt';
      at = world.plan.doors[gate]!;
    }
    this.told.thump(gate, zombie, came);
    this.noise(at, came === 'through' ? (gate >= WINDOW ? NOISE_METRES.smash : NOISE_METRES.doorFalls) : NOISE_METRES.thump, came === 'through' ? 1 : 0.1, zombie);
    return came === 'through';
  }

  /** Draws the map a few times over. The first goes are the slow ones, and this is done while it's dark. */
  warm(): void {
    if (this.site === 'home') return;
    for (let i = 0; i < 4; i++) {
      this.#nav = null;
      this.walkingDistance({ x: this.plan.van, z: linesOf(this.plan).pavement - 0.6 }, { x: this.plan.safe[0], z: this.plan.safe[2] });
    }
  }

  /** How to get somewhere. Working it out takes a moment, so it's only done once a frame, and remembered. */
  #fieldTo(goal: Spot, smashes: boolean): Field | null {
    const nav = this.#map();
    const key = `${Math.round(goal.x / 0.5)},${Math.round(goal.z / 0.5)},${storeyOf(goal.y ?? 0)},${smashes}`;
    const at = this.#fields.findIndex((each) => each.key === key);
    if (at >= 0) {
      const [found] = this.#fields.splice(at, 1);
      this.#fields.push(found!);
      return found!.field;
    }
    if (!this.#mayFind) {
      // Near enough will do until next time.
      const close = this.#fields.reduce<{ field: Field } | null>((best, each) => (each.field.smashes === smashes && (!best || awayFrom(each.field.to, goal) < awayFrom(best.field.to, goal)) ? each : best), null);
      return close && awayFrom(close.field.to, goal) < 1.5 ? close.field : null;
    }
    this.#mayFind = false;
    const field = nav.field(goal, smashes);
    this.#fields.push({ key, field });
    if (this.#fields.length > KEPT_FIELDS) this.#fields.shift();
    return field;
  }

  /** Metres to walk from one place to another, or Infinity. */
  walkingDistance(from: Spot, to: Spot): number {
    return this.#map().field(to).from(from);
  }

  #next(from: Zombie, goal: Spot): { readonly at: Spot; readonly gate: number | null } | null {
    const nav = this.#map();
    const { left, right, road, pavement } = linesOf(this.plan);
    // Out in the fog there's only the road to follow.
    const side = from.x < left ? -1 : from.x > right ? 1 : 0;
    const clamp = (z: number) => Math.min(Math.max(z, road - 3.5), pavement - 0.5);
    if (side) return { at: { x: (side < 0 ? left : right) - side * 0.6, z: clamp(from.z) }, gate: null };
    if (goal.x < left || goal.x > right) return this.#next(from, { x: goal.x < left ? left + 0.3 : right - 0.3, z: clamp(goal.z) });
    if (awayFrom(from, goal) < 6 && nav.cell(goal) >= 0 && !nav.shut[nav.cell(goal)] && nav.clear(from, goal)) return { at: goal, gate: null };
    // Only one that knows you're in there goes through the glass. The rest go round to a door.
    const field = this.#fieldTo(goal, from.sure);
    // Nobody knows the way yet: stay put for a frame.
    if (!field) return { at: from, gate: null };
    return field.next(from);
  }

  #walk(mover: Zombie, from: Spot, to: Spot): Spot {
    const { left, right } = linesOf(this.plan);
    const at = { x: to.x, z: to.z };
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
    const least = mover.mood === 'hold' || mover.mood === 'lunge' ? 0.42 : ZOMBIES.radius + 0.24;
    // In the van, it's the van that's in the way, and not you.
    if (!this.#seat && you < least) {
      at.x += ((at.x - this.#you.x) / Math.max(you, 0.01)) * (least - you);
      at.z += ((at.z - this.#you.z) / Math.max(you, 0.01)) * (least - you);
    }
    // Nobody walks through the van, whether it's moving or not.
    if (!this.world.vanParked) {
      const { away, nx, nz } = outOf(vanBlock(this.world.van), at.x, at.z);
      if (away < ZOMBIES.radius) {
        at.x += nx * (ZOMBIES.radius - away);
        at.z += nz * (ZOMBIES.radius - away);
      }
    }
    if (from.x < left - 0.3 || from.x > right + 0.3) return at;
    // The barriers don't stop them.
    if (Math.abs(from.x - left) < 0.7 || Math.abs(from.x - right) < 0.7) return at;
    const ground = this.#grounds![storeyOf(from.y ?? 0)];
    const stood = walkTo(ground, from.x, from.z, at.x, at.z, ZOMBIES.radius - 0.03);
    return { ...stood, y: floorAt(ground, stood.x, stood.z) };
  }

  /** Keeps you from walking through them. */
  pushOut(at: Spot, radius: number): Spot {
    let { x, z } = at;
    for (const zombie of this.zombies) {
      if (!zombie.up || zombie.mood === 'hold') continue;
      const away = Math.hypot(x - zombie.x, z - zombie.z);
      if (Math.abs((at.y ?? 0) - zombie.y) > 1) continue;
      const room = ZOMBIES.radius + radius;
      if (away >= room) continue;
      x += ((x - zombie.x) / Math.max(away, 0.01)) * (room - away);
      z += ((z - zombie.z) / Math.max(away, 0.01)) * (room - away);
    }
    return { x, z };
  }

  /** How high the ground is under one. */
  floor({ x, z, y = 0 }: Spot): number {
    const { left, right } = linesOf(this.plan);
    return floorAt(this.world.groundAt(y), Math.min(Math.max(x, left - 3), right + 3), z);
  }

  #clearTo(from: Spot): boolean {
    const { world } = this;
    const you = this.#you;
    if (world.windows.hides(from, you)) return false;
    return this.#line(from, ZOMBIES.eyes, 1.5, true);
  }

  /** Whether nothing's in the way between one of them and you, at some height. Ornaments don't hide anyone, but a wardrobe does. */
  #line(from: Spot, high: number, to: number, throughGlass: boolean): boolean {
    const { world } = this;
    const a = new Vector3(from.x, this.floor(from) + high, from.z);
    const you = this.#seat ?? this.#you;
    const b = new Vector3(you.x, this.floor(you) + to, you.z);
    const way = b.sub(a);
    const far = way.length();
    if (far < 0.3) return true;
    return !world.solids.ray(a, way.divideScalar(far), far - 0.1, ({ id, kind }) => kind === 'guard' || kind === 'limit' || kind === 'rail' || (!!this.#seat && kind === 'van') || (throughGlass && kind === 'glass') || (id !== null && typeOf(world.store.get(id).type).kind !== 'furniture'));
  }

  /** Whether one could get its hands on you from where it is. */
  #reaches(from: Spot): 'walk' | 'over' | null {
    if (this.#seat) return null;
    const nav = this.#map();
    const you = this.#you;
    if (nav.clear(from, you)) return 'walk';
    return awayFrom(from, you) < ZOMBIES.over && this.#line(from, 1.3, 1.3, false) ? 'over' : null;
  }

  #nearby(from: Spot, far = 0): Spot | null {
    const nav = this.#map();
    const { rng } = this;
    const outside = houseAt(this.plan, from.x, from.z) < 0;
    // Going through a place, it goes round corners. Wandering about, it doesn't.
    const field = far ? nav.field(from) : null;
    const most = far || (outside ? 5.3 : 3);
    return this.#clearSpot(
      nav,
      () => {
        const [way, off] = [rng() * Math.PI * 2, 0.8 + rng() * (most - 0.8)];
        return { x: from.x + Math.sin(way) * off, z: from.z + Math.cos(way) * off, y: storeyOf(from.y ?? 0) * STOREY };
      },
      // Less than it would cost to go through a door.
      (spot) => (this.#grace <= 0 || awayFrom(spot, this.#you) > ZOMBIES.startsAway[1]) && (field ? field.from(spot) < GATE_COSTS.inside + 1 && awayFrom(spot, from) > 1 : nav.clear(from, spot)),
    );
  }

  /** Where they'd go to get at you, sitting in the van. */
  #doorOf(dt: number): Spot {
    if (!this.#door || (this.#door.left -= dt) <= 0) this.#door = { at: besideVan(this.world) ?? onVan(this.world.van, 0, 0.4), left: 0.25 };
    return this.#door.at;
  }

  /** Where one that's got to the van beats on it from, with you in it and not going anywhere. An arm's length from the window, if it's round that side. */
  #beats(from: Spot): Beating | null {
    if (!this.#seat || Math.abs(this.#you.driving ?? 0) > RAMMING.beats) return null;
    const { van } = this.world;
    const { away } = outOf(vanBlock(van), from.x, from.z);
    if (away > RAMMING.arm + 0.45) return null;
    const [dx, dz] = [from.x - van.x, from.z - van.z];
    const across = dx * Math.cos(van.yaw) - dz * Math.sin(van.yaw);
    const aside = Math.abs(across) > VAN_OUT.half;
    return { seat: this.#seat, at: aside ? { ...onVan(van, Math.sign(across) * (VAN_OUT.half + RAMMING.arm), -3.15), y: 0 } : from, close: away < RAMMING.arm + 0.14 };
  }

  /** The van has got to where some of them are. Says who it hit, and how hard. */
  meetVan(van: VanPose, speed: number): { readonly zombie: Zombie; readonly speed: number }[] {
    const met: { zombie: Zombie; speed: number }[] = [];
    if (this.site === 'home') return met;
    const outline = vanBlock(van);
    const fast = Math.abs(speed);
    const way = { x: -Math.sin(van.yaw) * Math.sign(speed), z: -Math.cos(van.yaw) * Math.sign(speed) };
    for (const zombie of this.zombies) {
      if (!zombie.up || Math.abs(zombie.x - van.x) > 6 || Math.abs(zombie.z - van.z) > 6) continue;
      const { away, nx, nz } = outOf(outline, zombie.x, zombie.z);
      if (away >= ZOMBIES.radius) continue;
      // Brushing along the side of one isn't running into it.
      const head = nx * way.x + nz * way.z;
      if (fast < 0.35 || head < 0.35) {
        zombie.x += nx * (ZOMBIES.radius - away);
        zombie.z += nz * (ZOMBIES.radius - away);
        continue;
      }
      const from = { x: zombie.x - way.x - nx * 0.4, z: zombie.z - way.z - nz * 0.4, y: zombie.y };
      const hard = Math.min(1.6 + fast * 0.75, 6);
      if (fast >= RAMMING.floors) zombie.floor(from, hard, { side: this.rng() - 0.5, hard: 1 });
      else zombie.knock(from, ZOMBIES.shoved, 1.5, { side: this.rng() - 0.5 });
      this.told.cry(zombie, fast >= RAMMING.floors ? 'fall' : 'hurt');
      met.push({ zombie, speed: fast });
    }
    return met;
  }

  step(dt: number, given: Seen): void {
    const seated = typeof given.driving === 'number' && this.site !== 'home';
    this.#seat = seated ? { ...seatIn(this.world.van), y: 0 } : null;
    const you: Seen = (this.#you = seated ? { ...given, ...this.#doorOf(dt) } : given);
    this.#mayFind = true;
    // Nearly all of it's for once you've got out.
    this.#grace -= seated ? dt * ZOMBIES.graceDriving : dt;
    if (this.site === 'home') return;
    this.#map();
    const around: Omit<Around, 'walk'> = {
      you,
      // It's the engine that brings them. They don't know there's somebody in there until it's stopped and they're up against the glass.
      sight: seated ? (Math.abs(given.driving!) > RAMMING.beats ? 0 : ZOMBIES.sightIntoVan) : you.dark || this.#grace > 0 ? ZOMBIES.sightInDark : ZOMBIES.sight,
      busy: you.busy,
      held: you.held,
      clearTo: (from) => this.#clearTo(from),
      reaches: (from) => this.#reaches(from),
      next: (from, goal) => this.#next(from, goal),
      nearby: (from, far) => this.#nearby(from, far),
      thump: (gate, zombie) => this.#thump(gate, zombie),
      beats: (from) => this.#beats(from),
      beat: (zombie) => {
        this.told.beat?.(zombie);
        this.noise(zombie, NOISE_METRES.thump, 0.1, zombie);
      },
      over: (gate, from) => this.#over(gate, from),
      grab: this.told.grab,
      bite: this.told.bite,
      cry: (zombie, cry) => {
        this.told.cry(zombie, cry);
        // The others hear it, and know what it means.
        if (cry === 'notice') this.noise(zombie, ZOMBIES.calls, 0, zombie);
      },
    };
    for (const zombie of this.zombies) zombie.step(dt, { ...around, walk: (from, to) => this.#walk(zombie, from, to) });
    this.#wait(dt, you.dark);
  }

  /** Now and then a few more wander by. */
  #wait(dt: number, dark: boolean): void {
    if (this.#grace > 0 || this.rng() >= dt / ZOMBIES.strayEvery[dark ? 1 : 0]) return;
    const [least, most] = ZOMBIES.together;
    this.stray(null, least + Math.floor(this.rng() * (most - least + 1)));
  }

  // Fighting back -----------------------------------------------------------------------

  /** Whoever's within reach in front of you, nearest first. Ones on the floor only count if you ask. */
  before(at: Spot, yaw: number, reach: number, prone = false): Zombie[] {
    const [x, z] = [-Math.sin(yaw), -Math.cos(yaw)];
    return this.zombies
      .filter((zombie) => {
        if (!(zombie.up || (prone && zombie.prone))) return false;
        const away = awayFrom(zombie, at);
        return away < reach && (away < 0.5 || ((zombie.x - at.x) * x + (zombie.z - at.z) * z) / Math.max(away, 0.01) > Math.cos(ZOMBIES.side));
      })
      .filter((zombie) => this.#clearTo(zombie) && this.#line(zombie, 1.2, 1.2, false))
      .sort((a, b) => Number(b.up) - Number(a.up) || awayFrom(a, at) - awayFrom(b, at));
  }

  /** Pushes back whoever's in front of you. `strength` is less when you're worn out. Returns who. */
  shove(at: Spot, yaw: number, strength = 1): Zombie[] {
    const caught = this.before(at, yaw, ZOMBIES.shoveReach).slice(0, ZOMBIES.shoves);
    for (const zombie of caught) this.push(zombie, at, strength);
    return caught;
  }

  /** Pushes one back, and sometimes over. */
  push(zombie: Zombie, at: Spot, strength = 1): void {
    const coming = zombie.mood === 'lunge' || zombie.mood === 'coil' || zombie.dizzy > 0.15;
    const speed = ZOMBIES.pushed * (0.5 + 0.5 * strength);
    if (this.rng() < (coming ? ZOMBIES.topplesLunging : ZOMBIES.topples) * strength) {
      zombie.floor(at, speed, { side: this.rng() - 0.5 });
      this.told.cry(zombie, 'fall');
    } else {
      zombie.knock(at, ZOMBIES.shoved * (0.5 + 0.5 * strength), speed, { side: this.rng() - 0.5 });
      this.told.cry(zombie, 'hurt');
    }
  }

  /** Hits the nearest one. Which side it comes from is -1 or 1. */
  swing(at: Spot, yaw: number, weapon: Weapon, strength = 1, side = 1): Landed {
    const [zombie] = this.before(at, yaw, ZOMBIES.swingReach + weapon.reach, true);
    if (!zombie) return null;
    const { prone } = zombie;
    const hard = strength * (0.85 + this.rng() * 0.3);
    zombie.hurt += weapon.hurts * hard * (prone ? ZOMBIES.onFloor : 1);
    zombie.dizzy += weapon.hurts * hard;
    const high = prone || this.rng() < 0.6;
    const blow: Partial<Blow> = { side: -side, high, hard: weapon.pushes * strength };
    const speed = ZOMBIES.pushed * weapon.pushes * (0.4 + 0.6 * strength);
    if (zombie.hurt >= zombie.tough) {
      zombie.die(at, speed, blow);
      this.told.cry(zombie, 'fall');
      return { zombie, did: 'killed', high };
    }
    if (prone) {
      zombie.jolt(at, blow);
      return { zombie, did: 'hit', high };
    }
    if (zombie.dizzy >= ZOMBIES.floors) {
      zombie.floor(at, speed, blow);
      this.told.cry(zombie, 'fall');
      return { zombie, did: 'floored', high };
    }
    zombie.knock(at, ZOMBIES.struck * (0.5 + 0.5 * strength), speed * 0.55, blow);
    this.told.cry(zombie, 'hurt');
    return { zombie, did: 'hit', high };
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
    return roomUnder(this.plan, zombie);
  }
}
