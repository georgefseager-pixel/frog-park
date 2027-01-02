/** Everyone in one place who isn't you: what they can hear, where they come from, and how they get about. */
import { Vector3 } from 'three';
import { around, fromVan, GLASS, houseAt, houseBlocks, linesOf, lowWalls, onVan, OUTER, outhouseAt, plotAt, roomUnder, STOREY, storeyOf, tallIn, vanBlock, VAN_OUT, YARD, type Plan, type VanPose } from '../house/plan';
import type { Site } from '../items/store';
import { floorAt, outOf, walkTo, type Block, type Ground } from '../player/walk';
import type { Rng } from '../rng';
import { typeOf } from '../items/catalogue';
import type { Mood } from '../life/unrest';
import { DRIVING, NOISE_METRES, RAMMING, UNREST, WAYS, WEATHER, ZOMBIES } from '../tuning';
import { besideVan, seatIn } from '../van/driver';
import type { World } from '../world/world';
import { awayFrom, Zombie, type Around, type Beating, type Blow, type Cry, type Over, type SavedZombie } from './mind';
import { Nav, WALL, WINDOW, type Field, type Gate, type Link, type Spot, type Work } from './nav';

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
export type Seen = Spot & { readonly dark: boolean; /** Carrying a light, which everyone can see. */ readonly lit?: boolean; readonly busy: boolean; readonly held: boolean; /** In the van, and how fast it's going. */ readonly driving?: number | null };

/** A weapon, as far as they're concerned. */
export type Weapon = { readonly hurts: number; readonly pushes: number; readonly reach: number };
/** What came of a blow. */
export type Landed = { readonly zombie: Zombie; readonly did: 'hit' | 'floored' | 'killed'; readonly high: boolean } | null;

/** How many metres' detour each kind of door is worth to one of them, rather than beating it down. */
const GATE_COSTS = { front: 20, back: 17, inside: 7, gate: 8, shed: 9, greenhouse: 8, shutter: 26 } as const;

/** Different people, so that two together don't look the same. */
export const LOOKS = 6;

export class Horde {
  readonly zombies: Zombie[] = [];
  readonly plan: Plan;
  readonly site: Site;
  #nav: Nav | null = null;
  /** What's in their way, downstairs and up. */
  #grounds: readonly [Ground, Ground] | null = null;
  /** What the map was drawn from, to know when it's out of date. */
  #from: unknown = null;
  #drawnFrom: { readonly things: unknown; readonly ways: string } | null = null;
  /** Ways to wherever anybody's going, the latest used last. */
  #fields: Field[] = [];
  /** The same from before something moved, which will do while the new ones are being worked out. */
  #stale: Field[] = [];
  /** How much more working out there's time for before the next picture. */
  readonly #work: Work = { left: Infinity };
  #base: Nav | null = null;
  /** Which windows could be got through last time anyone looked, and from where to where. */
  #ways = new Map<number, { readonly of: unknown; readonly inside: Spot | null; readonly outside: Spot | null }>();
  /** How close another one is to turning up: one comes at 1. */
  #drawn = 0;
  /** Seconds left of being let off lightly. */
  #grace = 0;
  /** The way from where you arrive to the first front door, while it's being kept clear. */
  #wayIn: { readonly along: readonly Spot[]; readonly front: number; left: number } | null = null;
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

  /** How many there are next to the usual, for how often you've been here. */
  mood: Mood = 0;

  /** The street as you find it: some in the houses, some round the back, some in the road, and none of them near you. */
  settle(trip: number, you: Spot): void {
    const { rng, plan } = this;
    this.#grace = ZOMBIES.grace[trip <= 1 ? 0 : 1]!;
    // The first trip has as few as there can be.
    const about = ZOMBIES.about[plan.region ?? 'suburbs'];
    const times = UNREST.times[this.mood + 1]!;
    const count = ([least, most]: readonly [number, number]) => {
      if (trip <= 1) return least;
      const usual = Math.min(least + Math.floor((trip - 1) / 3) + Math.floor(rng() * 1.8), most);
      return times === 1 ? usual : Math.floor(usual * times + rng());
    };
    const away = ZOMBIES.startsAway[trip <= 1 ? 0 : 1]!;
    const nav = this.#map();
    const first = plan.houses[plotAt(plan, you.x)]!;
    const door = plan.doors.find(({ kind, x }) => kind === 'front' && x > first.plot.x0 && x < first.plot.x1);
    const { pavement: path } = linesOf(plan);
    this.#wayIn = door ? { along: [you, { x: first.gate, z: path - 1 }, { x: first.gate, z: path + 1 }, door], front: first.outer.z0, left: ZOMBIES.wayInSeconds } : null;
    const apart = (spot: Spot) => this.zombies.every((other) => awayFrom(other, spot) > 1.6);
    // And nobody's in the first house you come to, so what goes wrong there is your own doing. After that there might be, but not looking out at the front.
    const [low, high] = first.rooms;
    const kept = (i: number) => i >= low && i < high && (trip <= 1 || (!plan.rooms[i]!.y && !!plan.rooms[i]!.openings.front?.length));
    const rooms = plan.rooms.map((_, i) => i).filter((i) => !['hall', 'passage', 'landing'].includes(plan.rooms[i]!.name) && !kept(i));
    for (let i = count(about.inside); i > 0 && rooms.length; i--) {
      const [room] = rooms.splice(Math.floor(rng() * rooms.length), 1);
      const { x0, x1, z0, z1, y = 0 } = plan.rooms[room!]!;
      const at = this.#clearSpot(nav, () => ({ x: x0 + 0.5 + rng() * (x1 - x0 - 1), z: z0 + 0.5 + rng() * (z1 - z0 - 1), y }), () => true);
      if (at) this.#add(at);
    }
    for (let i = count(about.behind); i > 0; i--) {
      const { plot, outer } = plan.houses[Math.floor(rng() * plan.houses.length)]!;
      if (plot.z1 - outer.z1 < 2) continue;
      const at = this.#clearSpot(nav, () => ({ x: plot.x0 + 0.5 + rng() * (plot.x1 - plot.x0 - 1), z: outer.z1 + 1 + rng() * (plot.z1 - outer.z1 - 1.5) }), (spot) => apart(spot) && !outhouseAt(plan, spot.x, spot.z));
      if (at) this.#add(at);
    }
    const { left, right, far, pavement } = linesOf(plan);
    // Not along the way in.
    const [from, to] = [plan.exit === -1 ? plan.houses[0]!.plot.x0 - 4 : left + 0.8, plan.exit === 1 ? plan.houses.at(-1)!.plot.x1 + 4 : right - 0.8];
    for (let i = count(about.outside); i > 0; i--) {
      const at = this.#clearSpot(nav, () => ({ x: from + rng() * (to - from), z: far - 1 + rng() * (pavement - far + 0.5) }), (spot) => awayFrom(spot, you) > away && !this.#inTheWay(spot) && apart(spot));
      // Its back to you, more or less: you see it before it sees you.
      if (at) this.#add(at, Math.atan2(at.x - you.x, at.z - you.z) + (rng() - 0.5) * 1.8);
    }
  }

  /** Whether somewhere out at the front is too near the way in, while that's being kept clear. */
  #inTheWay({ x, z }: Spot): boolean {
    if (!this.#wayIn || z > this.#wayIn.front) return false;
    const { along } = this.#wayIn;
    return along.slice(1).some((b, i) => {
      const a = along[i]!;
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const t = Math.min(Math.max(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0), 1);
      return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < ZOMBIES.keepsClear;
    });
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
    for (; came < many && this.zombies.filter(({ alive }) => alive).length < ZOMBIES.most[you.dark ? 1 : 0] + UNREST.room[this.mood + 1]!; came++) {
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

  /** What it's doing outside: how hard it's raining and how thick the fog is, from 0 to 1, and whether there's a clap of thunder over everything. */
  weather = { rain: 0, fog: 0, thunder: false };

  /** How much of the way a noise carries. */
  get carries(): number {
    const { rain, thunder } = this.weather;
    return (1 - WEATHER.rainHides * rain) * (thunder ? WEATHER.under : 1);
  }
  /** How much of the way they can see. */
  get sees(): number {
    const { rain, fog } = this.weather;
    return (1 - WEATHER.rainBlurs * rain) * (1 - WEATHER.fogBlurs * fog);
  }

  /**
   * Something made a noise that carries this far. `share` is how much it counts towards bringing more of
   * them, for noises that go on. One of their own noises brings the others to where it's going.
   */
  noise(at: Spot, loud: number, share = 1, by: Zombie | null = null, hum = false): void {
    if (this.site === 'home') return;
    const metres = loud * this.carries;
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
    // Shut doors are got through by way of their gates, and until then they're as solid as a wall.
    this.#grounds = [0, 1].map((storey) => ({ ...grounds[storey]!, blocks: [...fixed[storey]!, ...world.footprints[storey]!, ...world.doors.blocks[storey]!] })) as unknown as readonly [Ground, Ground];
    const tall = plan.houses.filter(({ storeys = 1 }) => storeys > 1);
    const shut = world.doors.shutAmong(world.footprints);
    const gates: Gate[] = shut.map(({ index, plan: { x, z, y = 0, along, width, kind }, locked, blocked }) => ({ index, x, z, y, along, width, cost: blocked ? 55 : GATE_COSTS[kind] * (locked ? 1.3 : 1) * (1 - world.doors.hurtOf(index) * 0.6) }));
    const standing = world.doors.openBlocks;
    const links = this.#links();
    // A tin being picked up, or a door halfway through opening, is nothing to do with the way anywhere.
    const ways = [...gates.map(({ index, cost }) => `${index}:${cost}`), ...standing.flat().map(([a]) => a!.join()), ...links.map(({ index, cost }) => `w${index}:${cost}`)].join(' ');
    if (this.#nav && this.#drawnFrom?.things === world.footprints && this.#drawnFrom.ways === ways) return this.#nav;
    this.#drawnFrom = { things: world.footprints, ways };
    const { left, right, far } = linesOf(this.plan);
    const area = { x0: left - 1, x1: right + 1, z0: far - 1.7, z1: Math.max(...this.plan.houses.map(({ plot }) => plot.z1)) + 0.5 };
    const room = ZOMBIES.radius - 0.05;
    const upper = tall.length ? { floors: tall.flatMap((house) => around(house.outer, tallIn(plan, house))), flights: plan.stairs ?? [] } : null;
    this.#base ??= new Nav(area, fixed[0], [], room, [], null, upper && { ...upper, blocks: fixed[1] });
    const [down, up] = world.footprints;
    this.#nav = new Nav(area, [...down, ...standing[0]], gates, room, links, this.#base, upper && { ...upper, blocks: [...up, ...standing[1]] });
    if (this.#fields.length) {
      for (const field of this.#stale) field.done();
      this.#stale = this.#fields;
      this.#fields = [];
    }
    return this.#nav;
  }
  #house: readonly [readonly Block[], readonly Block[]] | null = null;

  /** Every window one of them could get through, and how much trouble it would be. */
  #links(): Link[] {
    const { windows } = this.world;
    const through = windows.plans.flatMap(({ climbs, y }, index) => {
      // None of them has the sense to jump out of one upstairs.
      const way = climbs && !y ? this.#wayThrough(index) : null;
      if (!way?.inside || !way.outside) return [];
      return [{ index, a: way.outside, b: way.inside, glazed: !windows.passable(index), cost: windows.passable(index) ? 9 : (windows.isDrawn(index) ? 30 : 22) * (1 - windows.hurtOf(index) * 0.6) }];
    });
    return [...through, ...this.#crossings().map(({ a, b }, i) => ({ index: WALL - WINDOW + i, a, b, cost: ZOMBIES.wall }))];
  }

  /** Places to get over the front walls, near enough together that one's never far from where it wants to go. */
  #crossings(): readonly { readonly a: Spot; readonly b: Spot; readonly z: number }[] {
    const { world } = this;
    const of = world.footprints;
    if (this.#walls?.of === of) return this.#walls.at;
    const { wall, pavement } = linesOf(this.plan);
    const off = ZOMBIES.radius + 0.12;
    const at = lowWalls(this.plan).flatMap(([from, to]) => {
      const count = Math.max(Math.round((to - from) / 1.3), 1);
      return Array.from({ length: count }, (_, i) => {
        const x = from + ((i + 0.5) / count) * (to - from);
        return { a: { x, z: wall + off }, b: { x, z: pavement - off }, z: (wall + pavement) / 2 };
      }).filter(({ a, b }) => world.standsClear(a.x, a.z, ZOMBIES.radius) && world.standsClear(b.x, b.z, ZOMBIES.radius));
    });
    this.#walls = { of, at };
    return at;
  }
  #walls: { readonly of: unknown; readonly at: readonly { readonly a: Spot; readonly b: Spot; readonly z: number }[] } | null = null;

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
    if (gate >= WALL) {
      const at = this.#crossings()[gate - WALL];
      if (!at) return null;
      const nz = from.z > at.z ? -1 : 1;
      const { thick, height } = YARD.wall;
      return { from: { x: from.x, z: from.z, y: 0 }, to: nz < 0 ? at.b : at.a, sill: { x: at.a.x, z: at.z, nx: 0, nz, half: thick / 2 + 0.03, high: YARD.ground + height + 0.06 } };
    }
    const index = gate - WINDOW;
    const { windows } = this.world;
    const way = this.#wayThrough(index);
    if (!windows.passable(index) || !way.inside || !way.outside) return null;
    const { opening, x, z, along, out } = windows.plans[index]!;
    const coming = houseAt(this.plan, from.x, from.z) < 0;
    const towards = coming ? -out : out;
    return {
      from: { x: from.x, z: from.z, y: from.y ?? 0 },
      to: coming ? way.inside : way.outside,
      sill: { x, z, nx: along === 'x' ? 0 : towards, nz: along === 'x' ? towards : 0, half: OUTER / 2, high: opening.bottom },
    };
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
      const many = this.zombies.filter((each) => each.mood === 'thump' && each.gate === gate).length;
      const did = world.doors.strike(gate, zombie, Math.max(many, 1));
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
      this.#nav = this.#from = null;
      this.walkingDistance({ x: this.plan.van, z: linesOf(this.plan).pavement - 0.6 }, { x: this.plan.safe[0], z: this.plan.safe[2] });
    }
  }

  /** The one of these that goes nearest to somewhere, if any come within `least` metres of it. */
  #closest(fields: readonly Field[], goal: Spot, smashes: boolean, least: number, fits: (field: Field) => boolean): Field | null {
    let best: Field | null = null;
    for (const field of fields) {
      const off = awayFrom(field.to, goal);
      if (field.smashes !== smashes || off >= least || !fits(field)) continue;
      [best, least] = [field, off];
    }
    return best;
  }

  /**
   * The way somewhere, or null while it's being worked out. That's slow, so it's spread over as many frames
   * as it takes. One to somewhere close by will do, and the further off somebody is, the less it matters.
   */
  #wayTo(from: Spot, goal: Spot, smashes: boolean): Field | null {
    const nav = this.#map();
    const near = Math.min(Math.max(awayFrom(from, goal) * WAYS.near, WAYS.nearest), WAYS.furthest);
    // But not if it's on the other side of a wall.
    const beside = (field: Field) => awayFrom(field.to, goal) < 0.05 || nav.clear(field.to, goal);
    const known = this.#closest(this.#fields, goal, smashes, near, (field) => field.knows(from) && beside(field));
    if (known) {
      if (this.#fields.at(-1) !== known) {
        this.#fields.splice(this.#fields.indexOf(known), 1);
        this.#fields.push(known);
      }
      return known;
    }
    if (this.#work.left <= 0) return null;
    let field = this.#closest(this.#fields, goal, smashes, near, beside);
    if (!field) {
      this.#fields.push((field = nav.field(goal, smashes)));
      if (this.#fields.length > WAYS.kept) this.#fields.shift()!.done();
    }
    return field.knows(from, this.#work) ? field : null;
  }

  /** Metres to walk from one place to another, or Infinity. */
  walkingDistance(from: Spot, to: Spot): number {
    const field = this.#map().field(to);
    const metres = field.from(from);
    field.done();
    return metres;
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
    const field = this.#wayTo(from, goal, from.sure);
    if (field) return field.next(from);
    // Nobody knows the way yet. However it went a moment ago will do until they do.
    const old = (fields: readonly Field[]) => this.#closest(fields, goal, from.sure, WAYS.meanwhile, (each) => each.knows(from));
    const step = (old(this.#fields) ?? old(this.#stale))?.next(from);
    return { at: step?.at ?? from, gate: null };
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

  /** What one has its hands against, if it's a shut door, a window or the van: a place on the flat of it, and which way that faces. */
  flatBy(zombie: Zombie): { readonly x: number; readonly z: number; readonly nx: number; readonly nz: number } | null {
    const { mood, gate, x, z } = zombie;
    const { world, plan } = this;
    if (!zombie.up || mood === 'clamber') return null;
    if (mood === 'beat') {
      const { van } = world;
      const side = Math.sign((x - van.x) * Math.cos(van.yaw) - (z - van.z) * Math.sin(van.yaw)) || 1;
      const at = onVan(van, side * (VAN_OUT.half + 0.01), -3.15);
      return { x: at.x, z: at.z, nx: side * Math.cos(van.yaw), nz: -side * Math.sin(van.yaw) };
    }
    if (gate === null || gate < WINDOW || gate >= WALL) return world.doors.flatNear(zombie, 0.95);
    const { along, out, room, side, ...at } = world.windows.plans[gate - WINDOW]!;
    if (world.windows.isBroken(gate - WINDOW)) return null;
    const back = out * (plan.rooms[room]!.thick[side] / 2 - GLASS);
    const way = Math.sign(along === 'x' ? z - at.z : x - at.x) || 1;
    return along === 'x' ? { x: at.x, z: at.z - back + way * 0.03, nx: 0, nz: way } : { x: at.x - back + way * 0.03, z: at.z, nx: way, nz: 0 };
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
    const spot = this.#clearSpot(
      nav,
      () => {
        const [way, off] = [rng() * Math.PI * 2, 0.8 + rng() * (most - 0.8)];
        return { x: from.x + Math.sin(way) * off, z: from.z + Math.cos(way) * off, y: storeyOf(from.y ?? 0) * STOREY };
      },
      // Less than it would cost to go through a door.
      (spot) => (this.#grace <= 0 || awayFrom(spot, this.#you) > ZOMBIES.startsAway[1]) && !this.#inTheWay(spot) && (field ? field.within(spot, GATE_COSTS.inside + 1) && awayFrom(spot, from) > 1 : nav.clear(from, spot)),
    );
    field?.done();
    return spot;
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

  /** The van has got to where some of them are. Says who it hit, and how hard, how many it's leaning on, and how many times a wheel has gone over one. */
  meetVan(van: VanPose, speed: number, dt: number): { readonly met: readonly { readonly zombie: Zombie; readonly speed: number }[]; readonly leaning: number; readonly over: number } {
    const met: { zombie: Zombie; speed: number }[] = [];
    let leaning = 0;
    if (this.site === 'home') return { met, leaning, over: 0 };
    const over = this.#rollOver(van);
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
      if (fast >= RAMMING.floors) {
        zombie.floor(from, hard, { side: this.rng() - 0.5, hard: 1 });
        this.told.cry(zombie, 'fall');
        met.push({ zombie, speed: fast });
        continue;
      }
      // Too slow to knock one flying. It's pushed along until it loses its footing.
      leaning++;
      zombie.x += nx * (ZOMBIES.radius - away);
      zombie.z += nz * (ZOMBIES.radius - away);
      if (zombie.leant === null) {
        const [least, most] = RAMMING.gives;
        zombie.knock(from, ZOMBIES.shoved, 0.6, { side: this.rng() - 0.5 });
        zombie.leant = least + this.rng() * (most - least);
        this.told.cry(zombie, 'hurt');
        met.push({ zombie, speed: fast });
      } else if ((zombie.leant -= dt) <= 0) {
        zombie.floor(from, 1.6, { side: this.rng() - 0.5 });
        this.told.cry(zombie, 'fall');
      }
    }
    return { met, leaning, over };
  }

  /** Anyone on the ground under the wheels doesn't get up again. It's a bump for each axle, whoever it was. */
  #rollOver(van: VanPose): number {
    const was = this.#rolled ?? van;
    this.#rolled = van;
    let bumps = 0;
    if (Math.hypot(van.x - was.x, van.z - was.z) > 2) return bumps;
    for (const zombie of this.zombies) {
      if (zombie.up) continue;
      const at = zombie.lies ?? zombie;
      if (Math.abs(at.x - van.x) > 6 || Math.abs(at.z - van.z) > 6) continue;
      const [now, before] = [fromVan(van, at), fromVan(was, at)];
      if (Math.abs(now.across) > VAN_OUT.half) continue;
      const wheels = [-DRIVING.axle, -DRIVING.axle - DRIVING.wheelbase].filter((axle) => now.along < axle !== before.along < axle).length;
      if (!wheels) continue;
      bumps += wheels;
      if (zombie.alive) zombie.crush();
    }
    return bumps;
  }
  #rolled: VanPose | null = null;

  step(dt: number, given: Seen): void {
    const seated = typeof given.driving === 'number' && this.site !== 'home';
    this.#seat = seated ? { ...seatIn(this.world.van), y: 0 } : null;
    const you: Seen = (this.#you = seated ? { ...given, ...this.#doorOf(dt) } : given);
    this.#work.left = WAYS.squares;
    // Nearly all of it's for once you've got out.
    const passes = seated ? dt * ZOMBIES.graceDriving : dt;
    this.#grace -= passes;
    if (this.#wayIn && ((this.#wayIn.left -= passes) < 0 || houseAt(this.plan, you.x, you.z) >= 0)) this.#wayIn = null;
    if (this.site === 'home') return;
    this.#map();
    const around: Omit<Around, 'walk'> = {
      you,
      // It's the engine that brings them. They don't know there's somebody in there until it's stopped and they're up against the glass.
      sight: seated ? (Math.abs(given.driving!) > RAMMING.beats ? 0 : ZOMBIES.sightIntoVan) : ((you.dark && !you.lit) || this.#grace > 0 ? ZOMBIES.sightInDark : ZOMBIES.sight) * this.sees,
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
    if (this.#grace > 0 || this.#wayIn || this.rng() >= (dt * UNREST.times[this.mood + 1]!) / ZOMBIES.strayEvery[this.plan.region ?? 'suburbs'][dark ? 1 : 0]!) return;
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

  /** Whoever's on the floor and near enough to put a boot into, nearest first. */
  underfoot(at: Spot, yaw: number, reach: number = ZOMBIES.stompReach): Zombie[] {
    const [x, z] = [-Math.sin(yaw), -Math.cos(yaw)];
    const away = ({ lies, x, z, y }: Zombie) => Math.min(lies ? awayFrom(lies, at) : Infinity, awayFrom({ x, z, y }, at));
    return this.zombies
      .filter((zombie) => {
        // Halfway up is too late.
        if (zombie.mood !== 'floored' || away(zombie) > reach) return false;
        const to = this.treadOn(zombie, at);
        const far = Math.hypot(to.x - at.x, to.z - at.z);
        return far < 0.45 || ((to.x - at.x) * x + (to.z - at.z) * z) / far > Math.cos(ZOMBIES.stompSide);
      })
      .filter((zombie) => this.#line(zombie, 0.5, 0.9, false))
      .sort((a, b) => away(a) - away(b));
  }

  /** The nearest bit of one lying down that's worth stamping on. */
  treadOn({ lies, x, z, y }: Zombie, at: Spot): Spot {
    const feet = { x, z, y };
    return lies && awayFrom(lies, at) < awayFrom(feet, at) + 0.5 ? lies : feet;
  }

  /** Brings your foot down on one. */
  stomp(at: Spot, yaw: number, strength = 1): Landed {
    const [zombie] = this.underfoot(at, yaw, ZOMBIES.stompNear);
    if (!zombie) return null;
    zombie.hurt += ZOMBIES.stomped * strength * (0.85 + this.rng() * 0.3);
    const blow: Partial<Blow> = { side: this.rng() - 0.5, high: false, hard: 0.55 + 0.45 * strength, trod: true };
    if (zombie.hurt >= zombie.tough) {
      zombie.die(at, 0, blow);
      this.told.cry(zombie, 'fall');
      return { zombie, did: 'killed', high: false };
    }
    zombie.jolt(at, blow);
    this.told.cry(zombie, 'hurt');
    return { zombie, did: 'hit', high: false };
  }

  /** Pushes back whoever's in front of you. `strength` is less when you're worn out. Returns who. */
  shove(at: Spot, yaw: number, strength = 1): Zombie[] {
    const caught = this.before(at, yaw, ZOMBIES.shoveReach).slice(0, ZOMBIES.shoves);
    for (const zombie of caught) this.push(zombie, at, strength);
    return caught;
  }

  /**
   * Shutting a door with somebody in the doorway. Lean on it from the side it's standing on and it takes
   * them with it, two at the most. You can't pull one through them. Says who was sent back, or null if it won't go.
   */
  slam(index: number, you: Spot, strength: number): Zombie[] | null {
    const { doors } = this.world;
    const { x, z, y = 0, along, width } = this.plan.doors[index]!;
    const leaf = doors.leafSide(index);
    // One that comes down only needs there to be nobody under it.
    if (!leaf) return this.zombies.some((each) => each.alive && storeyOf(each.y) === storeyOf(y) && Math.abs(along === 'x' ? each.x - x : each.z - z) < width / 2 && Math.abs(along === 'x' ? each.z - z : each.x - x) < 0.34) ? null : [];
    const through = (at: Spot) => (along === 'x' ? at.z - z : at.x - x) * leaf;
    const aside = (at: Spot) => Math.abs(along === 'x' ? at.x - x : at.z - z);
    const caught = this.zombies.filter((each) => {
      if (!each.alive || storeyOf(each.y) !== storeyOf(y)) return false;
      const at = each.lies ?? each;
      // In the doorway, or where the door has to swing.
      return aside(at) < width / 2 + 0.15 && through(at) > -0.32 && through(at) < width + 0.15;
    });
    if (!caught.length) return [];
    const pushing = through(you) > 0.1;
    if (!pushing || caught.length > ZOMBIES.shoves || caught.some((each) => each.prone || through(each) > 0.3 || through(each) > through(you))) return null;
    for (const each of caught) this.push(each, along === 'x' ? { x: each.x, z: z + leaf, y } : { x: x + leaf, z: each.z, y }, strength);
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

  /** The nearest one that's on to you, and how far off it is. Ones on the floor only count if you ask. */
  threat(at: Spot, prone = true): { readonly zombie: Zombie; readonly away: number } | null {
    let best: { zombie: Zombie; away: number } | null = null;
    for (const zombie of this.zombies) {
      if (!zombie.roused || (!prone && zombie.mood === 'floored')) continue;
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
