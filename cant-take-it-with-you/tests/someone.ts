/** Somebody to send into a street, who can walk about, look in things and fight, by the same rules as a player. */
import type RAPIER from '@dimforge/rapier3d-compat';
import { Quaternion, Vector3 } from 'three';
import { Danger } from '../src/danger';
import { houseBlocks, linesOf, type Region } from '../src/house/plan';
import { typeOf, type TypeKey } from '../src/items/catalogue';
import { Journey } from '../src/journey';
import { Life, type Body } from '../src/life/body';
import { floorAt, walkTo } from '../src/player/walk';
import { makeRng, type Rng } from '../src/rng';
import type { Sound } from '../src/sound';
import { BODY, FIGHT, LIFE, NOISE_METRES, WINDOWS } from '../src/tuning';
import { stepNoise } from '../src/world/noise';
import type { World } from '../src/world/world';
import { awayFrom, Zombie } from '../src/zombies/mind';
import { Nav, WINDOW, type Field, type Spot } from '../src/zombies/nav';

export const STEP = 1 / 30;

/** Every sound there is, and none of them heard. */
export const silent = new Proxy({}, { get: () => () => {} }) as Sound;

/** A street, as you'd find it on a given trip. */
export function street(physics: typeof RAPIER, seed = 7, trip = 1, bound: Region = 'suburbs'): { world: World; journey: Journey } {
  const journey = Journey.begin(seed);
  let world = journey.arrive(physics);
  for (let i = 0; i < trip * 2 - 1; i++) {
    // The trips before went somewhere else, as it fills up if you keep going back.
    journey.bound = i < trip * 2 - 2 ? (bound === 'suburbs' ? 'highStreet' : 'suburbs') : bound;
    journey.leave(world);
    world.free();
    world = journey.arrive(physics);
  }
  return { journey, world };
}

/** The middle of the pavement, with nothing in the way. */
export const pavement = (world: World) => {
  const { pavement: near, kerb } = linesOf(world.plan);
  return (near + kerb) / 2 + 0.5;
};

/** Somewhere well out of it all. */
export const NOWHERE = { x: 999, z: 999 };

/** Whatever in a place is inside something else, or about to fall over. */
export function unsound(world: World): string[] {
  const wrong: string[] = [];
  for (const { id, type, location } of world.items()) {
    if (typeOf(type).cloth) continue;
    const posed = world.solids.posedOf(id);
    const turn = new Quaternion(...location.turn);
    // Units are built right up against the wall, which counts as being in it or not by chance, and a sink hangs down into its own.
    const fixed = !!typeOf(type).fixed;
    const clear = new Vector3(0, 0, fixed ? 0.002 : 0).applyQuaternion(turn);
    const deep = world.solids.overlap(posed, new Vector3(...location.at).add(clear), turn, false, (tag) => tag.id === id || (fixed && tag.kind === 'fixture'));
    if ((deep?.deep ?? 0) > 0.0085) wrong.push(`${id} sinks into something by ${deep!.deep.toFixed(3)}`);
    if (!fixed && !location.wall && !world.steadyNow(id)) wrong.push(`${id} is unsteady at ${location.at.map((v) => v.toFixed(2)).join()}`);
  }
  for (const [id, { low }] of world.loose) if (low.y < -0.2) wrong.push(`${id} has gone through the floor`);
  return wrong;
}

export class Someone {
  readonly life: Life;
  readonly danger: Danger;
  readonly rng: Rng;
  /** Where its feet are. */
  readonly at: { x: number; y: number; z: number };
  yaw = 0;
  weapon: TypeKey | null = null;
  laden = false;
  seconds = 0;
  /** How many times each thing has happened. */
  readonly count = { grabs: 0, bites: 0, claws: 0, caught: 0, beaten: 0, struck: 0, broken: [] as number[] };
  #tap = 0;
  #last: { readonly grounds: World['grounds']; readonly costs: string; readonly to: Spot; readonly field: Field } | null = null;
  #blink = 0;
  #everywhere: Set<number>;

  constructor(
    readonly world: World,
    journey: Journey,
    at: Spot,
    seed = 1,
    body: Partial<Body> = {},
    /** Nobody about but whoever's put there. */
    alone = true,
  ) {
    this.at = { y: 0, ...at };
    this.rng = makeRng(seed * 97 + 13);
    this.life = new Life({ hours: 10, ...body });
    this.#everywhere = new Set([-1, ...world.plan.rooms.keys()]);
    const who = alone ? (Object.create(journey, { zombies: { value: [] }, seed: { value: journey.seed + seed }, trips: { value: journey.trips }, mood: { value: journey.mood } }) as Journey) : journey;
    this.danger = new Danger(world, who, silent, this.#you(false, 0), {
      grabbed: () => this.count.grabs++,
      hurt: (_, how) => {
        this.count[how === 'bite' ? 'bites' : 'claws']++;
        this.life.hurt(how, this.rng());
      },
      caught: () => this.count.caught++,
      jarred: () => {},
      broken: (gate) => void this.count.broken.push(gate),
      struck: () => this.count.struck++,
      splintered: () => {},
      beaten: () => this.count.beaten++,
    });
  }

  get horde() {
    return this.danger.horde;
  }

  #you(busy: boolean, pace: number) {
    const { at, yaw, weapon, laden } = this;
    return { ...at, yaw, busy, weapon, laden, stride: 0, pace, seen: this.#everywhere, driving: null };
  }

  /** Puts one of them somewhere, either minding its own business or already after you. */
  meet(x: number, z: number, after = false, yaw = 0, nature = 0.5, y = 0): Zombie {
    const zombie = new Zombie({ x, z, y, yaw }, 0, makeRng(Math.round(x * 100) + this.horde.zombies.length * 7 + 3), nature);
    if (after) Object.assign(zombie, { alarm: 1, sure: true, mood: 'chase', goal: { ...this.at } });
    this.horde.zombies.push(zombie);
    return zombie;
  }

  face(to: Spot): void {
    this.yaw = Math.atan2(this.at.x - to.x, this.at.z - to.z);
  }

  /** Called after every moment, to keep an eye on something. */
  each: () => unknown = () => {};

  /** One moment, going this way at this many metres a second. */
  step(going: Spot = { x: 0, z: 0 }, busy = false): void {
    const { world, danger, at, life } = this;
    this.seconds += STEP;
    const held = !!danger.grip;
    const slow = danger.breath.spent ? FIGHT.stagger : 1;
    const on = danger.treading;
    if (on) {
      const away = awayFrom(on, at);
      const go = Math.min(Math.max(away - FIGHT.stompFrom, 0) / STEP, FIGHT.stompSteps) / Math.max(away, 0.01);
      if (away > 0.15) this.face(on);
      going = { x: (on.x - at.x) * go, z: (on.z - at.z) * go };
    }
    const v = (!held && world.doors.stepBack(at)) || (held ? { x: 0, z: 0 } : { x: going.x * slow, z: going.z * slow });
    const shut = world.doors.walkedAt(at, v);
    if (shut >= 0) world.doors.open(shut, at);
    world.doors.step(STEP, at, v);
    const pace = Math.hypot(v.x, v.z);
    if (pace > 0) {
      const want = danger.horde.pushOut({ x: at.x + v.x * STEP, z: at.z + v.z * STEP, y: at.y }, BODY.radius);
      const ground = world.groundAt(at.y);
      Object.assign(at, walkTo(ground, at.x, at.z, want.x, want.z, BODY.radius));
      at.y = floorAt(ground, at.x, at.z);
    }
    life.pass(STEP / LIFE.secondsPerHour);
    danger.step(STEP, this.#you(busy, pace), life.dark);
    this.each();
  }

  /** Gets one off you, tapping about as fast as people do. Returns whether anything had hold of you. */
  struggle(perSecond = 5): boolean {
    if (!this.danger.grip) return false;
    if ((this.#tap -= STEP) <= 0) {
      this.#tap = 1 / perSecond;
      this.danger.fight();
    }
    return true;
  }

  /** Every way from where things are now, doors and open windows included, but not locked doors or any with one of them on the other side. */
  #wayTo(to: Spot): Field {
    const { world } = this;
    const { grounds } = world;
    const { left, right, far } = linesOf(world.plan);
    const back = Math.max(...world.plan.houses.map(({ plot }) => plot.z1));
    const gates = world.doors.shutOnes.map(({ index, plan: { x, z, along, width, y = 0 }, locked, blocked }) => ({ index, x, z, y, along, width, cost: locked || blocked || this.horde.zombies.some((each) => each.up && awayFrom(each, { x, z, y }) < 1.6) ? 300 : 0.5 }));
    // Nothing's moved and nobody's come to a door, so the way's the same as it was.
    const costs = gates.map(({ index, cost }) => `${index}:${cost}`).join();
    if (this.#last && this.#last.grounds === grounds && this.#last.costs === costs && this.#last.to === to) return this.#last.field;
    const links = world.windows.plans.flatMap(({ climbs, y }, index) => {
      const [a, b] = climbs && !y ? [world.landing(index, true), world.landing(index, false)] : [null, null];
      return a && b && world.windows.passable(index) ? [{ index, a, b, cost: 4 }] : [];
    });
    const blocks = ([0, 1] as const).map((storey) => [...houseBlocks(world.plan, false, storey), ...world.footprints[storey], ...world.doors.openBlocks[storey]]);
    const tall = world.plan.houses.filter(({ storeys = 1 }) => storeys > 1);
    const upper = tall.length ? { blocks: blocks[1]!, floors: tall.map(({ outer }) => outer), flights: world.plan.stairs ?? [] } : null;
    const field = new Nav({ x0: left - 1, x1: right + 1, z0: far - 1, z1: back + 0.5 }, blocks[0]!, gates, BODY.radius - 0.03, links, null, upper).field(to);
    this.#last = { grounds, costs, to, field };
    return field;
  }

  /** Walks somewhere, round things and through doors and open windows. Pushes off anything that gets hold on the way. Returns whether it got there. */
  walk(to: Spot, pace: number = BODY.walkSpeed, most = 60, kilograms: number | null = null): boolean {
    const until = this.seconds + most;
    const { world } = this;
    let way: Field | null = null;
    let stride = 0;
    for (let i = 0; this.seconds < until && !this.life.dead; i++) {
      if (awayFrom(to, this.at) < 0.3) return true;
      if (i % 12 === 0) way = this.#wayTo(to);
      if (this.danger.grip) {
        this.step();
        this.struggle();
        continue;
      }
      const next = way!.next(this.at);
      if (!next) return false;
      if (next.gate !== null && next.gate >= WINDOW && awayFrom(next.at, this.at) < 0.35) {
        const index = next.gate - WINDOW;
        const outside = world.windows.plans[index]!.out * (world.windows.plans[index]!.along === 'x' ? this.at.z - world.windows.plans[index]!.z : this.at.x - world.windows.plans[index]!.x) > 0;
        const landing = world.landing(index, !outside, this.at)!;
        for (let t = 0; t < WINDOWS.climbSeconds; t += STEP) this.step();
        Object.assign(this.at, landing);
        this.danger.noise(this.at, NOISE_METRES.climb);
        way = this.#wayTo(to);
        continue;
      }
      const far = Math.max(awayFrom(next.at, this.at), 0.01);
      const was = { ...this.at };
      const fast = this.danger.breath.spent ? Math.min(pace, BODY.walkSpeed) : pace;
      if (fast > BODY.walkSpeed) this.danger.breath.spend(FIGHT.run * STEP);
      this.step({ x: ((next.at.x - this.at.x) / far) * fast, z: ((next.at.z - this.at.z) / far) * fast });
      const gone = awayFrom(was, this.at);
      const steps = Math.floor(stride);
      stride += gone * 1.4;
      if (Math.floor(stride) !== steps) this.danger.noise(this.at, stepNoise(gone / STEP, fast > BODY.walkSpeed, kilograms), 0.07);
    }
    return false;
  }

  /** Stands still, doing nothing or looking into something. */
  wait(seconds: number, busy = false, each: () => void = () => {}): void {
    for (const until = this.seconds + seconds; this.seconds < until && !this.life.dead; each()) this.step(undefined, busy);
  }

  #nearest(): Zombie | null {
    const near = this.horde.zombies.filter(({ alive }) => alive).sort((a, b) => awayFrom(a, this.at) - awayFrom(b, this.at));
    return near.find(({ up }) => up) ?? near[0] ?? null;
  }

  /** Stands in one spot, hitting out at whoever's nearest as fast as the button goes. */
  stand(seconds: number): void {
    const until = this.seconds + seconds;
    while (this.seconds < until && !this.life.dead) {
      this.step();
      if (this.struggle()) continue;
      const nearest = this.#nearest();
      if (!nearest) return;
      if ((this.#blink += STEP) < 0.25) continue;
      this.face(nearest);
      if (awayFrom(nearest, this.at) > 2.1) continue;
      this.#blink = 0;
      this.danger.fight();
    }
  }

  /** Fights as somebody would who was good at it: backs off for breath, waits for it to come, and finishes it on the floor. */
  duel(seconds: number): void {
    const until = this.seconds + seconds;
    let going = { x: 0, z: 0 };
    /** Nobody sees what one's doing until a moment after it does it. */
    let lag = 0;
    while (this.seconds < until && !this.life.dead) {
      this.step(going);
      if (this.struggle()) {
        lag = 0.2;
        continue;
      }
      const nearest = this.#nearest();
      if (!nearest) return;
      this.face(nearest);
      if ((lag -= STEP) > 0) continue;
      lag = 0.1;
      const away = awayFrom(nearest, this.at);
      const way = { x: (this.at.x - nearest.x) / away, z: (this.at.z - nearest.z) / away };
      const others = this.horde.zombies.filter((each) => each !== nearest && each.up && awayFrom(each, this.at) < 2.6).length;
      const { level, spent } = this.danger.breath;
      const puffed = spent || level < 0.25;
      const go = (pace: number) => (going = { x: way.x * pace, z: way.z * pace });
      if (nearest.prone) {
        if (puffed || others) go(others ? BODY.walkSpeed : 0);
        else if (away > 1.2) go(-BODY.walkSpeed);
        else {
          go(0);
          this.danger.fight();
        }
        continue;
      }
      const coming = nearest.mood === 'coil' || nearest.mood === 'lunge';
      const soon = away - (nearest.mood === 'chase' ? 0.45 : 0);
      if (puffed) {
        if (away < 1.3) this.danger.fight(true);
        go(BODY.walkSpeed);
      } else if (soon < 1.6) {
        this.danger.fight();
        go(coming ? BODY.walkSpeed : 0);
      } else go(0);
    }
  }
}

/** The doors of one house, all shut and none of them locked, and what's where. */
export function houseIn(world: World, index = 0) {
  const { plan, doors, windows } = world;
  const house = plan.houses[index]!;
  const mine = ({ x, z }: Spot) => x > house.outer.x0 - 0.2 && x < house.outer.x1 + 0.2 && z > house.outer.z0 - 0.2 && z < house.outer.z1 + 0.2;
  const of = (kind: string) => plan.doors.findIndex((door) => door.kind === kind && mine(door));
  const [front, back] = [of('front'), of('back')];
  plan.doors.forEach((door, i) => mine(door) && doors.unlock(i));
  const glass = windows.plans.flatMap((each, i) => (each.room >= house.rooms[0] && each.room < house.rooms[1] ? [i] : []));
  const hall = { x: plan.doors[front]!.x, z: plan.doors[front]!.z + 1.3 };
  return { house, front, back, hall, windows: glass, doorstep: { x: plan.doors[front]!.x, z: plan.doors[front]!.z - 1 } };
}
