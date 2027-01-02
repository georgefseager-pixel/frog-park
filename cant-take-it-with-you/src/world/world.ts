/**
 * Everything out in the open. Joins the record of what's where to what's solid, and works
 * out what happens to things when what they were resting on is taken away.
 */
import { Quaternion, Vector3 } from 'three';
import { hangingPose, outline, pose, restingPose, seedOf, type Posed } from '../art/shapes';
import { CATALOGUE, restsOf, typeOf, type TypeKey } from '../items/catalogue';
import { drawerOf, type Item, type ItemStore, type Location, type Placed, type Site } from '../items/store';
import { COMPOUND, type Fence, floorsOf, HOME, houseBlocks, linesOf, lowWalls, onVan, parkedAt, type Plan, plotAt, rectangle, roomAt, solids as houseSolids, STOREY, storeyOf, VAN, VAN_OUT, vanBlock, type VanPose, wellOf, windowsOf, YARD } from '../house/plan';
import { floorAt, outlineOf, outOf, roomFor, type Block, type Ground } from '../player/walk';
import { hungOf, type Cloth } from '../rummage/cloth';
import { clothOf } from '../rummage/look';
import { BODY, DRIVING, SCALE, SIEGE, WORK } from '../tuning';
import { apart } from '../van/drive';
import { Falling, pack, PATCH, patchOf, press, unpack } from './fabric';
import { Doors, type ByStorey, type SavedDoors } from './doors';
import { Solids, type Box, type Rapier } from './solids';
import { findSpot, seekSpot, steady, type Aim, type Held, type Questions, type Spot } from './spot';
import { Windows } from './windows';

export const SPREAD = 0;
export const FOLDED = 1;
const STILL = new Vector3();
/** Which way something falls out of your hands, in radians round from the way you're facing, best first. */
const ROUND_YOU = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI];
const UP = new Vector3(0, 1, 0);

/** Ways an item can be set down. Cloth is spread out or folded. */
export const restCount = (type: TypeKey) => (typeOf(type).cloth ? 2 : restsOf(type).length);

/** The way it lies in a drawer, for when it's thrown out of one. */
export function lyingRest(type: TypeKey): number {
  if (typeOf(type).cloth) return SPREAD;
  const flat = restsOf(type).findIndex(({ turn, model }) => !model && turn.every((angle) => angle === 0));
  return Math.max(flat, 0);
}

/** Loose cloth has a shape of its own instead of a solid one. */
export const isSpread = (type: TypeKey, rest: number) => !!typeOf(type).cloth && rest === SPREAD;

/** Something's outline on the floor, how high its top is, and which floors it's in the way on. */
type Outline = { readonly of: Location; readonly shape: Block | null; readonly high: number; readonly on: readonly (0 | 1)[] };

export type Loose = {
  readonly cloth: Cloth;
  points: Float32Array;
  falling: Falling | null;
  low: Vector3;
  high: Vector3;
};

export class World {
  readonly solids: Solids;
  readonly doors: Doors;
  readonly windows: Windows;
  readonly loose = new Map<string, Loose>();
  /** How something looks just now, for its model: with its drawers left open, or switched on. Nothing, if it's as it was made. */
  looks: (id: string) => readonly number[] = (id) => this.store.get(id).ajar ?? [];
  /** Told whenever something appears, moves or goes. */
  onMoved: (id: string) => void = () => {};
  /** Told when something comes to rest and its record is up to date. */
  onSettled: (id: string) => void = () => {};
  readonly #questions: Questions;
  /** Of the house itself, on each floor. */
  readonly #houseBlocks: ByStorey<readonly Block[]>;
  readonly #floors: ByStorey<NonNullable<Ground['floors']>>;
  readonly #site: Pick<Placed, 'site'>;
  readonly #cut = new Map<string, Posed>();
  /** Where something was before it was let go, in case it never really moved. */
  readonly #before = new Map<string, Placed>();
  /** Where the van is, and the ground it takes up while it's standing still. */
  #van: VanPose;
  #vanOn: Block | null = null;
  #gateShut: Block | null = null;
  /** What can't be driven through, whatever else is about. */
  readonly #forWheels: readonly Block[];
  #grounds: ByStorey<Ground> | null = null;
  #footprints: ByStorey<Block[]> = [[], []];

  constructor(
    rapier: Rapier,
    readonly store: ItemStore,
    /** Shapes of loose cloth as they're saved, in every place. */
    readonly shapes: Map<string, Int16Array> = new Map(),
    readonly plan: Plan = HOME,
    doors: SavedDoors = {},
    windows: readonly number[] = [],
  ) {
    this.solids = new Solids(rapier, houseSolids(plan));
    this.#houseBlocks = [houseBlocks(plan), plan.stairs?.length ? houseBlocks(plan, true, 1) : []];
    this.#floors = [floorsOf(plan), plan.stairs?.length ? floorsOf(plan, 1) : []];
    this.#site = plan.name === 'home' ? {} : { site: plan.name };
    this.doors = new Doors(this.solids, plan.doors, doors, plan.name === 'home');
    this.doors.onMoved = () => (this.#grounds = null);
    this.doors.heavy = (id) => store.weightOf(id) >= SIEGE.holds;
    this.windows = new Windows(this.solids, windowsOf(plan), windows);
    this.windows.onMoved = () => (this.#grounds = null);
    this.#questions = {
      solids: this.solids,
      isRug: (id) => !!typeOf(store.get(id).type).under,
      onWall: (id) => {
        const { location } = store.get(id);
        return location.place === 'world' && location.wall;
      },
    };
    this.#forWheels = houseBlocks(plan, false);
    this.#van = parkedAt(plan);
    this.parkVan();
    this.shutGate(true);
    for (const item of this.items()) this.#settleIn(item, item.location);
    this.#grounds = null;
    // Homes saved when skirting could still hold things up have them hanging in the air.
    for (const id of [...this.solids.ids()]) {
      const { y } = this.solids.box(id).low;
      if (y > 0.1 && y < 0.17 && !this.#questions.onWall(id) && !this.#propped(id) && !this.steadyNow(id)) this.#release(id);
    }
  }

  /** Whether there's some other thing right underneath, which it came to rest on. */
  #propped(id: string): boolean {
    const item = this.store.get(id);
    if (item.location.place !== 'world') return false;
    const { at, turn, rest } = item.location;
    const under = this.solids.touching(this.posedFor(item, rest), new Vector3(...at).setY(at[1] - 0.004), new Quaternion(...turn));
    return [...under].some((other) => other !== id && !this.#questions.isRug(other));
  }

  /** Everything out in the open here. */
  items(): (Item & { readonly location: Placed })[] {
    return this.store.inWorld(this.site);
  }

  get site(): Site {
    return this.plan.name;
  }

  readonly #cloths = new Map<string, Cloth>();
  clothFor(id: string): Cloth {
    let cloth = this.#cloths.get(id);
    if (!cloth) this.#cloths.set(id, (cloth = clothOf(id, this.store.get(id).type)));
    return cloth;
  }

  /** How something is shaped when it's this way up. */
  posedFor({ id, type, variation }: Pick<Item, 'id' | 'type' | 'variation'>, rest: number, wall = false): Posed {
    if (!typeOf(type).cloth) return wall ? hangingPose(type, variation)! : restingPose(type, variation, rest);
    const key = `${id}/${wall ? 'hung' : 'folded'}`;
    let posed = this.#cut.get(key);
    if (!posed) {
      posed = pose(key, [outline(wall ? hungOf(this.clothFor(id), seedOf(id)) : this.clothFor(id).folded)], [0, 0, 0], wall);
      this.#cut.set(key, posed);
    }
    return posed;
  }

  // Putting down ------------------------------------------------------------------------

  /** Where a thing in your hands would go if you let go now. */
  spotFor(item: Item, rest: number, spin: number, aim: Aim): Spot | null {
    return findSpot(this.#questions, this.#held(item, rest, spin), aim);
  }

  /** The same, a bit at a time. */
  seekSpot(item: Item, rest: number, spin: number, aim: Aim): Generator<undefined, Spot | null> {
    return seekSpot(this.#questions, this.#held(item, rest, spin), aim);
  }

  #held(item: Item, rest: number, spin: number): Held {
    const { turn } = typeOf(item.type).cloth ? { turn: [0, 0, 0] } : restsOf(item.type)[rest % restsOf(item.type).length]!;
    const leans = turn.some((angle) => angle % 90 !== 0);
    return { type: item.type, variation: item.variation, posed: this.posedFor(item, rest), hung: typeOf(item.type).hangs ? this.posedFor(item, rest, true) : null, leans, spin };
  }

  /** Leaves a thing exactly there. If it can't stay there, it falls. */
  place(id: string, spot: Spot, rest: number): void {
    // Cloth on a wall has a shape of its own, and it isn't any way up.
    const lies = spot.wall && typeOf(this.store.get(id).type).cloth ? FOLDED : rest;
    this.#put(id, { place: 'world', at: spot.at.toArray(), turn: turnOf(spot.turn), rest: lies, wall: spot.wall, ...this.#site });
    if (!spot.stable) this.#release(id);
  }

  /** Something has been added straight into this place, such as a kitchen unit. */
  appear(item: Item): void {
    if (item.location.place !== 'world') return;
    this.#settleIn(item, item.location);
    this.#grounds = null;
    this.onMoved(item.id);
  }

  /** Lets go of anything that isn't really held up by something, as when the house has changed underneath it. */
  unsettle(): void {
    for (const id of [...this.solids.ids()]) {
      if (!typeOf(this.store.get(id).type).fixed && !this.#questions.onWall(id) && !this.steadyNow(id)) this.#release(id);
    }
  }

  /** Lets go of the physics, when leaving for somewhere else. */
  free(): void {
    this.solids.free();
  }

  /** Lets go of a thing in mid-air. Loose cloth needs to say where all of it is. */
  toss(id: string, at: Vector3, turn: Quaternion, rest: number, velocity: Vector3, spin = STILL, points?: Float32Array): void {
    const item = this.store.get(id);
    const placed: Placed = { place: 'world', at: at.toArray(), turn: turnOf(turn), rest, wall: false, ...this.#site };
    if (isSpread(item.type, rest)) {
      const cloth = this.clothFor(id);
      this.store.move({ [id]: placed });
      const from = points ?? spreadAt(cloth, at, turn);
      this.loose.set(id, { cloth, points: Float32Array.from(from), falling: new Falling(cloth, this.solids, from, velocity, this.#clothTops(id)), ...boundsOf(from) });
      this.onMoved(id);
      return;
    }
    this.store.move({ [id]: placed });
    this.solids.add(id, this.posedFor(item, rest), at, turn, { velocity, spin });
    this.onMoved(id);
  }

  /** Drops something beside whoever had it, wherever there's room for it. `yaw` is the way they're facing. */
  spill(id: string, rest: number, feet: Vector3, yaw: number, turn: Quaternion): void {
    this.toss(id, this.#besides(id, rest, feet, yaw, turn), turn, rest, STILL);
  }

  #besides(id: string, rest: number, feet: Vector3, yaw: number, turn: Quaternion): Vector3 {
    const item = this.store.get(id);
    const posed = this.posedFor(item, isSpread(item.type, rest) ? FOLDED : rest);
    const half = Math.hypot(posed.high.x - posed.low.x, posed.high.z - posed.low.z) / 2;
    // In front of you if there's space, then round to either side. Closer in, if there isn't any.
    for (const near of [1, 0.6]) {
      const away = (BODY.radius + half + 0.05) * near;
      for (const round of ROUND_YOU) {
        const way = new Vector3(-Math.sin(yaw + round), 0, -Math.cos(yaw + round));
        const wall = [0.35, 1.1].some((up) => this.solids.ray(new Vector3(feet.x, feet.y + up, feet.z), way, away));
        const at = feet.clone().addScaledVector(way, away).setY(feet.y + 0.6);
        if (!wall && !this.solids.overlap(posed, at, turn, true)) return at;
      }
    }
    return new Vector3(feet.x, feet.y + 0.6, feet.z);
  }

  // Picking up --------------------------------------------------------------------------

  /** Takes something away. Whatever was resting on it falls. */
  remove(id: string, to: Location): void {
    const box = this.boxOf(id);
    this.store.move({ [id]: to });
    this.solids.remove(id);
    this.loose.delete(id);
    this.shapes.delete(id);
    this.#before.delete(id);
    this.#grounds = null;
    this.#disturb(box.low, box.high);
    // If it's only being put somewhere else, there's nowhere to say it is until it gets there.
    if (to.place !== 'world') this.onMoved(id);
  }

  /** Where something would be left if it took another thing's place: folded up if it's cloth, and hung up if that was. */
  inPlaceOf(id: string, old: Item): Placed {
    const placed = this.#placed(id);
    const { low, high } = this.boxOf(id);
    const facing = new Quaternion(...placed.turn);
    const turn = turnOf(new Quaternion().setFromAxisAngle(UP, 2 * Math.atan2(facing.y, facing.w)));
    const rest = typeOf(old.type).cloth ? FOLDED : 0;
    if (placed.wall && typeOf(old.type).hangs) return { ...placed, turn, rest };
    return { place: 'world', at: [(low.x + high.x) / 2, low.y, (low.z + high.z) / 2], turn, rest, wall: false, ...this.#site };
  }

  /** You've changed into something that was out here. What you had on is left where it was, or beside you if it won't go there. */
  change(id: string, moves: Readonly<Record<string, Location>>, off: string | null, feet: Vector3, yaw: number): void {
    const box = this.boxOf(id);
    this.solids.remove(id);
    for (const known of [this.loose, this.shapes, this.#before]) known.delete(id);
    this.store.move(moves);
    this.#grounds = null;
    this.onMoved(id);
    this.#disturb(box.low, box.high);
    const to = off === null ? null : this.store.get(off).location;
    if (off === null || to?.place !== 'world') return;
    const turn = new Quaternion(...to.turn);
    const at = new Vector3(...to.at);
    const stuck = to.wall ? null : this.solids.overlap(this.posedFor(this.store.get(off), to.rest), at, turn, true);
    if (stuck && stuck.deep > 0.02) {
      this.spill(off, to.rest, feet, yaw, turn);
      return;
    }
    this.#put(off, to);
    if (!to.wall && !this.steadyNow(off)) this.#release(off);
  }

  /** Takes furniture apart into boxes, which are left where it stood, or as near as there's room. None if there isn't any. */
  takeApart(id: string): string[] {
    const { type, variation, location } = this.store.get(id);
    const { apart } = typeOf(type);
    if (!apart || location.place !== 'world') return [];
    const { boxes: count } = apart;
    const looks = CATALOGUE.flatBox.variations;
    const flat = this.posedFor({ id: '', type: 'flatBox', variation: 0 }, 0);
    const { low, high } = this.boxOf(id);
    const facing = new Quaternion(...location.turn);
    const yaw = 2 * Math.atan2(facing.y, facing.w);
    const whole = this.solids.posedOf(id);
    const [wide, deep] = [whole.high.x - whole.low.x, whole.high.z - whole.low.z];
    const [short, tall] = [flat.high.x - flat.low.x + 0.005, flat.high.y - flat.low.y + 0.012];
    // As many next to each other as its own width allows, and the rest on top.
    const beside = Math.min(Math.max(Math.floor((Math.min(wide, deep) + 0.06) / short), 1), count);
    const middle = low.clone().add(high).multiplyScalar(0.5);
    const room = roomAt(this.plan, middle.x, middle.z, middle.y);
    const lay = (x: number, z: number, angle: number) => {
      if (roomAt(this.plan, x, z, middle.y) !== room) return null;
      const turn = new Quaternion().setFromAxisAngle(UP, angle);
      const spots = Array.from({ length: count }, (_, i) =>
        new Vector3(((i % beside) - (beside - 1) / 2) * short, low.y + 0.006 + Math.floor(i / beside) * tall, 0).applyQuaternion(turn).add(new Vector3(x, 0, z)),
      );
      const clear = spots.every((at) => !this.solids.overlap(flat, at, turn, true, (tag) => tag.id === id));
      return clear ? { turn, spots } : null;
    };
    // Long side along its long side, if they'll go that way.
    const ways = wide > deep ? [yaw + Math.PI / 2, yaw] : [yaw, yaw + Math.PI / 2];
    let found: ReturnType<typeof lay> = null;
    for (let out = 0; out < 1.3 && !found; out += 0.08) {
      for (let i = 0; i < (out ? 16 : 1) && !found; i++) {
        const way = yaw + (i * Math.PI) / 8;
        for (const angle of ways) found ??= lay(middle.x + Math.sin(way) * out, middle.z + Math.cos(way) * out, angle);
      }
    }
    if (!found) return [];
    const { turn, spots } = found;
    const look = Math.max(looks.findIndex((each) => each.look === type), 0);
    const made = this.store.become(
      [id],
      spots.map((at, i) => ({
        type: 'flatBox' as const,
        variation: look,
        part: { of: type, variation, n: i + 1, count },
        location: { place: 'world' as const, at: at.toArray(), turn: turnOf(turn), rest: 0, wall: false, ...this.#site },
      })),
    );
    this.#forget(id);
    made.forEach((box, i) => {
      this.solids.add(box.id, this.posedFor(box, 0), spots[i]!, turn, { velocity: new Vector3(), spin: new Vector3() });
      this.onMoved(box.id);
    });
    this.#disturb(low, high);
    return made.map((box) => box.id);
  }

  /** The rest of the boxes that go with this one, if they're near it, and the numbers of any that aren't. */
  setOf(id: string): { readonly ids: string[]; readonly missing: number[] } {
    const { part } = this.store.get(id);
    if (!part) return { ids: [], missing: [] };
    const here = this.boxOf(id);
    const middle = here.low.add(here.high).multiplyScalar(0.5);
    const away = (other: string) => {
      const { low, high } = this.boxOf(other);
      return low.add(high).multiplyScalar(0.5).distanceTo(middle);
    };
    const same = this.items().filter((item) => item.part?.of === part.of && item.part.variation === part.variation && away(item.id) < WORK.nearby);
    const ids: string[] = [];
    const missing: number[] = [];
    for (let n = 1; n <= part.count; n++) {
      const [best] = same.filter((item) => item.part!.n === n).sort((a, b) => away(a.id) - away(b.id));
      if (n === part.n) ids.push(id);
      else if (best) ids.push(best.id);
      else missing.push(n);
    }
    return { ids, missing };
  }

  /** Puts a set of boxes back together. What they make is in your hands. */
  putTogether(ids: readonly string[]): string {
    const { of, variation } = this.store.get(ids[0]!).part!;
    const boxes = ids.map((id) => this.boxOf(id));
    const [made] = this.store.become(ids, [{ type: of, variation, location: { place: 'hands', rest: 0 } }]);
    for (const id of ids) this.#forget(id);
    for (const { low, high } of boxes) this.#disturb(low, high);
    return made!.id;
  }

  /** It doesn't exist any more. The store has to have heard already. */
  #forget(id: string): void {
    this.solids.remove(id);
    this.loose.delete(id);
    this.shapes.delete(id);
    this.#before.delete(id);
    this.#grounds = null;
    this.onMoved(id);
  }

  /** It's been eaten, or used up. */
  useUp(id: string): void {
    const { low, high } = this.boxOf(id);
    this.vanish(id);
    this.#disturb(low, high);
  }

  /** It was never there: there wasn't room for it. */
  vanish(id: string): void {
    // Out of the list first, so that anyone told about it finds it gone.
    this.discard(id);
    this.#forget(id);
  }

  /** For building the test scene: a thing that never found a place. */
  discard(id: string): void {
    this.#cloths.delete(id);
    for (const way of ['folded', 'hung']) this.#cut.delete(`${id}/${way}`);
    this.store.discard(id);
  }

  /** What's in the air now, so it can carry on falling after a reload. */
  falling(): string[] {
    const { guarded } = this.solids;
    // Anything propped against an open drawer will need to find its feet again too.
    const propped = (id: string) => !!guarded && touches(this.boxOf(id), guarded);
    return this.items().filter(({ id, location }) => this.isMoving(id) || (!location.wall && propped(id))).map(({ id }) => id);
  }

  /** Makes room taken up by an open drawer and the backpack solid, so things fall past them. */
  guard(boxes: readonly Box[], at: Vector3, turn: Quaternion): void {
    this.solids.guard(boxes, at, turn);
  }

  /** They're away. Whatever was leaning on them falls the rest of the way. */
  unguard(): void {
    const was = this.solids.unguard();
    if (was) this.#disturb(was.low, was.high);
  }

  letFall(ids: readonly string[]): void {
    for (const id of ids) {
      const loose = this.loose.get(id);
      if (loose) loose.falling ??= new Falling(loose.cloth, this.solids, loose.points, STILL, this.#clothTops(id));
      else if (this.solids.has(id)) this.#release(id);
    }
  }

  boxOf(id: string): { low: Vector3; high: Vector3 } {
    const loose = this.loose.get(id);
    const { low, high } = loose ?? this.solids.box(id);
    return { low: low.clone(), high: high.clone() };
  }

  /** Things whose weight is on this one, or on something that is. */
  restingOn(id: string): string[] {
    const without = new Set([id]);
    const found: string[] = [];
    for (let grew = true; grew; ) {
      grew = false;
      for (const other of this.solids.ids()) {
        if (without.has(other) || this.#questions.onWall(other) || !this.#touches(other, without)) continue;
        if (this.steadyNow(other, without)) continue;
        without.add(other);
        found.push(other);
        grew = true;
      }
    }
    return found;
  }

  /** Everything on top of something with a lid, cloth included, with the lowest first. */
  onLid(id: string): string[] {
    const { low, high } = this.boxOf(id);
    const on = this.restingOn(id);
    for (const [cloth, loose] of this.loose) {
      const over = loose.low.x < high.x - 0.03 && loose.high.x > low.x + 0.03 && loose.low.z < high.z - 0.03 && loose.high.z > low.z + 0.03;
      if (over && loose.high.y > high.y && loose.low.y < high.y + 0.4) on.push(cloth);
    }
    return on.sort((a, b) => this.boxOf(a).low.y - this.boxOf(b).low.y);
  }

  /** Sends something flying from where it is. */
  knock(id: string, velocity: Vector3, spin: Vector3): void {
    const { location } = this.store.get(id);
    if (location.place !== 'world') return;
    const at = new Vector3(...location.at);
    const turn = new Quaternion(...location.turn);
    const points = this.loose.get(id)?.points;
    if (points) for (let i = 1; i < points.length; i += 3) points[i]! += 0.02;
    else this.solids.where(id, at, turn);
    this.toss(id, at, turn, location.rest, velocity, spin, points);
  }

  #touches(id: string, others: ReadonlySet<string>): boolean {
    for (const other of others) if (this.solids.close(id, other, 0.012)) return true;
    return false;
  }

  /** Whether it would stay put, without some of the things around it. */
  steadyNow(id: string, without?: ReadonlySet<string>): boolean {
    const at = new Vector3();
    const turn = new Quaternion();
    this.solids.where(id, at, turn);
    return steady(this.#questions, this.solids.posedOf(id), at, turn, new Set([id, ...(without ?? [])]));
  }

  /** Something in this box has gone. Lets go of anything it was holding up. */
  #disturb(low: Vector3, high: Vector3): void {
    const near = (b: Box) => touches(b, { low, high });
    const going = new Set<string>();
    for (let grew = true; grew; ) {
      grew = false;
      for (const id of this.solids.ids()) {
        if (going.has(id) || this.solids.isMoving(id) || this.#questions.onWall(id)) continue;
        if (!near(this.solids.box(id)) && !(going.size && this.#touches(id, going))) continue;
        if (this.steadyNow(id, going)) continue;
        going.add(id);
        grew = true;
      }
    }
    const loosened = [low, high];
    for (const id of going) {
      const box = this.solids.box(id);
      loosened.push(box.low, box.high);
      this.#release(id);
    }
    const all = { low: loosened[0]!.clone(), high: loosened[1]!.clone() };
    for (const point of loosened) {
      all.low.min(point);
      all.high.max(point);
    }
    for (const [id, loose] of this.loose) {
      const over = loose.low.x < all.high.x && loose.high.x > all.low.x && loose.low.z < all.high.z && loose.high.z > all.low.z;
      if (loose.falling || !over || loose.high.y < all.low.y - 0.02 || loose.low.y > all.high.y + 0.05) continue;
      this.#before.set(id, this.#placed(id));
      loose.falling = new Falling(loose.cloth, this.solids, loose.points, STILL, this.#clothTops(id));
    }
  }

  /** How high other cloth lies, so that one jumper lands on another and not in it. */
  #clothTops(id: string): Map<number, number> {
    const tops = new Map<number, number>();
    for (const [other, { points, falling }] of this.loose) {
      if (other === id || falling) continue;
      for (let i = 0; i < points.length; i += 3) {
        for (const [dx, dz] of [[0, 0], [PATCH, 0], [-PATCH, 0], [0, PATCH], [0, -PATCH]] as const) {
          const key = patchOf(points[i]! + dx, points[i + 2]! + dz);
          tops.set(key, Math.max(tops.get(key) ?? -Infinity, points[i + 1]!));
        }
      }
    }
    return tops;
  }

  #release(id: string): void {
    this.#before.set(id, this.#placed(id));
    this.solids.release(id);
    this.#grounds = null;
  }

  #placed(id: string): Placed {
    const { location } = this.store.get(id);
    if (location.place !== 'world') throw new Error(`${id} isn't out in the open`);
    return location;
  }

  // Each frame --------------------------------------------------------------------------

  get anyMoving(): boolean {
    if (this.solids.anyMoving) return true;
    for (const loose of this.loose.values()) if (loose.falling) return true;
    return false;
  }

  isMoving(id: string): boolean {
    return this.solids.isMoving(id) || !!this.loose.get(id)?.falling;
  }

  step(dt: number): void {
    const settled = this.solids.step(dt);
    for (const id of this.solids.ids()) if (this.solids.isMoving(id)) this.onMoved(id);
    for (const id of settled) this.#cameToRest(id);
    for (const [id, loose] of this.loose) {
      if (!loose.falling) continue;
      const done = loose.falling.step(dt);
      loose.points.set(loose.falling.points);
      Object.assign(loose, boundsOf(loose.points));
      if (done) this.#layFlat(id, loose);
      this.onMoved(id);
      if (done) this.onSettled(id);
    }
  }

  /** Lets everything finish falling at once. */
  settleNow(): void {
    for (let i = 0; i < 900 && this.anyMoving; i++) this.step(1 / 60);
  }

  /** Whatever has been squeezed out of the world once already. */
  readonly #lost = new Set<string>();

  #cameToRest(id: string): void {
    const at = new Vector3();
    const turn = new Quaternion();
    this.solids.where(id, at, turn);
    const item = this.store.get(id);
    const was = this.#before.get(id);
    this.#before.delete(id);
    const now = this.#placed(id);
    let to: Placed = { ...now, at: at.toArray(), turn: turnOf(turn) };
    if (was && was.rest === now.rest) {
      const turned = turn.angleTo(new Quaternion(...was.turn));
      // It only looked as if it might fall. Leave it exactly as it was put.
      if (at.distanceTo(new Vector3(...was.at)) < 0.004 && turned < 0.012) to = was;
    }
    if (at.y < YARD.road - 0.25) {
      // Squeezed out of the world somehow. Never lose a thing: bring it back in, or if it was the van that did it, put it down beside that.
      const [x, , z] = now.at;
      const pushed = !this.#lost.has(id) && roomAt(this.plan, x, z) < 0 && Math.hypot(x - this.#van.x, z - this.#van.z) < 9;
      this.#lost.add(id);
      if (pushed) {
        this.#standBeside(id, turn);
        return;
      }
      to = { ...now, at: this.plan.safe, turn: [0, 0, 0, 1] };
      this.store.move({ [id]: to });
      this.solids.add(id, this.posedFor(item, to.rest), new Vector3(...to.at), new Quaternion(), { velocity: STILL.clone(), spin: STILL });
      return;
    }
    this.#put(id, to);
    this.onSettled(id);
  }

  /** Writes down where something is and makes it solid there. */
  #put(id: string, to: Placed): void {
    this.store.move({ [id]: to });
    this.#settleIn(this.store.get(id), to);
    this.#grounds = null;
    if (!isSpread(this.store.get(id).type, to.rest)) this.#pressDown(id);
    this.onMoved(id);
  }

  #settleIn(item: Item, placed: Placed): void {
    const at = new Vector3(...placed.at);
    const turn = new Quaternion(...placed.turn);
    if (!isSpread(item.type, placed.rest)) {
      this.solids.add(item.id, this.posedFor(item, placed.rest, placed.wall), at, turn, null);
      return;
    }
    const cloth = this.clothFor(item.id);
    const shape = this.shapes.get(item.id);
    if (shape?.length === cloth.count * 3) {
      const points = unpack(shape, placed.at);
      this.loose.set(item.id, { cloth, points, falling: null, ...boundsOf(points) });
      return;
    }
    const points = spreadAt(cloth, at, turn);
    this.loose.set(item.id, { cloth, points, falling: new Falling(cloth, this.solids, points, STILL, this.#clothTops(item.id)), ...boundsOf(points) });
  }

  /** Keeps the shape a cloth landed in, to the tenth of a millimetre it will be saved to. */
  #layFlat(id: string, loose: Loose): void {
    loose.falling = null;
    const was = this.#before.get(id);
    this.#before.delete(id);
    const middle = loose.low.clone().add(loose.high).multiplyScalar(0.5);
    let at = middle.toArray().map((v) => Math.round(v * 10000) / 10000) as [number, number, number];
    let shape = pack(loose.points, at);
    const old = this.shapes.get(id);
    if (was && old) {
      const then = unpack(old, was.at);
      let moved = 0;
      for (let i = 0; i < then.length; i++) moved = Math.max(moved, Math.abs(then[i]! - loose.points[i]!));
      if (moved < 0.012) {
        at = [...was.at];
        shape = old;
      }
    }
    this.shapes.set(id, shape);
    loose.points = unpack(shape, at);
    Object.assign(loose, boundsOf(loose.points));
    this.store.move({ [id]: { ...this.#placed(id), at, turn: [0, 0, 0, 1] } });
  }

  #pressDown(id: string): void {
    const box = this.solids.box(id);
    let outside: Block | null = null;
    for (const [other, loose] of this.loose) {
      if (loose.falling || loose.low.x > box.high.x || loose.high.x < box.low.x || loose.low.z > box.high.z || loose.high.z < box.low.z) continue;
      if (loose.low.y > box.high.y || loose.high.y < box.low.y) continue;
      outside ??= outlineOf(this.solids.points(id).filter((p) => p.y < box.low.y + 0.05).map((p) => [p.x, p.z]));
      const footprint = outside;
      if (footprint.length < 3) return;
      if (!press(loose.points, (x, z) => outOf(footprint, x, z).away < 0.004, box.low.y, box.low.y + 0.03)) continue;
      const { at } = this.#placed(other);
      const shape = pack(loose.points, at);
      this.shapes.set(other, shape);
      loose.points = unpack(shape, at);
      this.onMoved(other);
      this.onSettled(other);
    }
  }

  // The van -----------------------------------------------------------------------------

  get van(): VanPose {
    return this.#van;
  }

  get vanParked(): boolean {
    return this.#vanOn !== null;
  }

  /** How high the ground is under it, and how it leans: nose up is more than nothing, and so is right side down. */
  get vanSits(): { readonly y: number; readonly pitch: number; readonly roll: number } {
    const ground = { ...this.grounds[0], steps: [] };
    const under = (across: number, along: number) => {
      const { x, z } = onVan(this.#van, across, along);
      return floorAt(ground, x, z) || YARD.ground;
    };
    const [back, front, half] = [-DRIVING.axle, -DRIVING.axle - DRIVING.wheelbase, VAN.wide / 2 - 0.06];
    const [bl, br, fl, fr] = [under(-half, back), under(half, back), under(-half, front), under(half, front)];
    const [rear, fore] = [(bl + br) / 2, (fl + fr) / 2];
    const pitch = Math.atan2(fore - rear, DRIVING.wheelbase);
    return { y: rear - Math.sin(pitch) * DRIVING.axle, pitch, roll: Math.atan2((bl + fl - br - fr) / 2, half * 2) };
  }

  /** Leaves the van somewhere. It's in the way there, like anything else. */
  parkVan(at: VanPose = this.#van): void {
    this.solids.plough(null);
    this.#van = at;
    this.#vanOn = vanBlock(at);
    this.#grounds = null;
    const { y } = this.vanSits;
    const { half, front } = VAN_OUT;
    const turn = new Quaternion().setFromAxisAngle(UP, at.yaw);
    this.solids.prop('van', { low: new Vector3(-half, 0.2, front + 0.1), high: new Vector3(half, VAN.floor + VAN.high + VAN.skin, 0) }, new Vector3(at.x, y, at.z), turn, 'van');
  }

  /** It's on the move, so it isn't in anyone's way until it gets there. */
  rollVan(at: VanPose): void {
    if (this.#vanOn) {
      this.#vanOn = null;
      this.#grounds = null;
      this.solids.prop('van', null);
    }
    this.#van = at;
    const { half, front, back } = VAN_OUT;
    // It goes down into the road, so that nothing's ever pushed down under it.
    this.solids.plough({ low: new Vector3(-half, -1, front), high: new Vector3(half, VAN.high, back) }, new Vector3(at.x, YARD.road, at.z), new Quaternion().setFromAxisAngle(UP, at.yaw));
  }

  /** The gate at home. Anywhere else, there isn't one. */
  shutGate(shut: boolean): void {
    const { fence } = this.plan;
    if (!fence || shut === !!this.#gateShut) return;
    const { gateWide, high, thick } = COMPOUND;
    const [x0, x1] = [fence.gate - gateWide / 2, fence.gate + gateWide / 2];
    this.#gateShut = shut ? rectangle(x0, x1, fence.z0 - thick / 2, fence.z0 + thick / 2) : null;
    this.#grounds = null;
    this.solids.prop('gate', shut ? { low: new Vector3(x0, YARD.ground, fence.z0 - thick / 2), high: new Vector3(x1, YARD.ground + high, fence.z0 + thick / 2) } : null, new Vector3(), new Quaternion(), 'rail');
  }

  /** Everything the van can't go through: walls, fences, and what's in the road. Anything you've left about gets shoved out of the way. */
  get vanWay(): readonly Block[] {
    return [...this.#forWheels, ...this.doors.blocks[0], ...(this.#gateShut ? [this.#gateShut] : [])];
  }

  /** Furniture left out of doors that it's up against, or will be within `more` metres. Not the boots of cars, which are going nowhere. */
  againstVan(more: number, at: VanPose = this.#van): string[] {
    const outline = vanBlock(at, more);
    const found: string[] = [];
    for (const id of this.solids.ids()) {
      const { kind, walkOn, fixed } = typeOf(this.store.get(id).type);
      if (kind !== 'furniture' || walkOn || fixed) continue;
      const { low, high } = this.solids.box(id);
      const [x, z] = [(low.x + high.x) / 2, (low.z + high.z) / 2];
      if (Math.abs(x - at.x) > 7 || Math.abs(z - at.z) > 7 || low.y > 1.2 || roomAt(this.plan, x, z) >= 0) continue;
      const known = this.#outlines.get(id);
      const shape = (!this.solids.isMoving(id) && known?.of === this.store.get(id).location && known.shape) || rectangle(low.x, high.x, low.z, high.z);
      if (apart(outline, shape)) found.push(id);
    }
    return found;
  }

  /** Shoves a piece of furniture out from in front of the van, whether it was standing still or already on its way. */
  shove(id: string, way: Vector3, spin: Vector3): void {
    if (!this.solids.isMoving(id)) {
      const { at, turn, rest } = this.#placed(id);
      this.remove(id, this.store.get(id).location);
      this.toss(id, new Vector3(...at), new Quaternion(...turn), rest, way, spin);
    }
    this.solids.shove(id, way, spin);
  }

  /** Small things it's about to go over, lying out of doors. */
  underVan(at: VanPose = this.#van): string[] {
    const outline = vanBlock(at);
    return this.items()
      .filter(({ id, type, location }) => {
        const [x, y, z] = location.at;
        if (Math.abs(x - at.x) > 5 || Math.abs(z - at.z) > 5 || y > 1 || this.isMoving(id)) return false;
        return (typeOf(type).kind !== 'furniture' || !!typeOf(type).walkOn) && outOf(outline, x, z).away < 0.1;
      })
      .map(({ id }) => id);
  }

  /** Knocks something out from in front of it. */
  knockAside(id: string, way: Vector3): void {
    const { at, turn, rest } = this.#placed(id);
    const from = new Vector3(...at);
    const quaternion = new Quaternion(...turn);
    this.remove(id, this.store.get(id).location);
    this.toss(id, from.setY(from.y + 0.05), quaternion, rest, way, new Vector3(way.z, 0, -way.x).multiplyScalar(1.5));
  }

  /** Home wasn't always laid out like this. Whatever was left outside before is set down in the yard as it is now. */
  squareUp(): void {
    const { fence } = this.plan;
    if (!fence) {
      this.clearVan([this.#van], true);
      return;
    }
    for (const { id, type, location } of this.items()) {
      const [x, y, z] = location.at;
      if (roomAt(this.plan, x, z) >= 0) continue;
      const { low, high } = this.boxOf(id);
      const keep = (v: number, a: number, b: number, from: number, to: number) => v + Math.max(from - a, 0) - Math.max(b - to, 0);
      const at: [number, number, number] = [keep(x, low.x, high.x, fence.x0 + 0.1, fence.x1 - 0.1), y + Math.max(YARD.ground - low.y, 0), keep(z, low.z, high.z, fence.z0 + 0.1, fence.z1 - 0.1)];
      if (Math.hypot(at[0] - x, at[1] - y, at[2] - z) > 0.02) {
        const turn = new Quaternion(...location.turn);
        this.remove(id, location);
        this.toss(id, new Vector3(at[0], at[1] + 0.02, at[2]), turn, location.rest, STILL);
      } else if (!typeOf(type).cloth && this.solids.has(id) && !this.#questions.onWall(id) && !this.steadyNow(id)) this.#release(id);
    }
    this.clearVan();
  }

  /** What furniture is standing between the van and the gate, if any. Small things only get knocked aside. */
  inVansWay(van: VanPose, until: number): string | null {
    for (const { id, type } of this.items()) {
      if (typeOf(type).kind !== 'furniture' || typeOf(type).walkOn) continue;
      const { low, high } = this.boxOf(id);
      if (high.x > van.x - VAN_OUT.half && low.x < van.x + VAN_OUT.half && low.z < van.z - 0.3 && high.z > until - 1) return id;
    }
    return null;
  }

  /** Whatever's standing where the van is, or only what's on top of it, gets stood beside it, on whichever side it's nearer to. */
  clearVan(places: readonly VanPose[] = [this.#van], onTop = false): void {
    for (const van of places) this.#clearFrom(van, onTop);
  }

  /** Something the van has squashed up against a wall, with nowhere to go, is put down beside it. False if it isn't squashed. */
  unsquash(id: string): boolean {
    const van = this.#van;
    const { low, high } = this.boxOf(id);
    const middle = low.clone().add(high).multiplyScalar(0.5);
    if (outOf(vanBlock(van), middle.x, middle.z).away > (Math.min(high.x - low.x, high.z - low.z) / 2) * 0.6) return false;
    const turn = new Quaternion(...this.#placed(id).turn);
    if (this.solids.isMoving(id)) this.solids.where(id, new Vector3(), turn);
    this.#standBeside(id, turn);
    return true;
  }

  /** Puts something down beside the van, on the nearer side if there's room there. */
  #standBeside(id: string, turn: Quaternion): void {
    const van = this.#van;
    const at = new Vector3();
    this.solids.where(id, at, new Quaternion());
    const { low, high } = this.boxOf(id);
    const middle = low.clone().add(high).multiplyScalar(0.5);
    const posed = this.solids.posedOf(id);
    const { rest } = this.#placed(id);
    const reach = Math.hypot(high.x - low.x, high.z - low.z) / 2;
    const across = (middle.x - van.x) * Math.cos(van.yaw) - (middle.z - van.z) * Math.sin(van.yaw);
    const near = across < 0 ? -1 : 1;
    const spots = [near, -near].flatMap((side) =>
      [-1.2, -2.2, -3.2].map((along) => {
        const to = onVan(van, side * (VAN_OUT.half + reach + 0.1), along);
        return new Vector3(at.x + to.x - middle.x, at.y + YARD.ground - low.y + 0.04, at.z + to.z - middle.z);
      }),
    );
    this.remove(id, this.store.get(id).location);
    this.toss(id, spots.find((spot) => !this.solids.overlap(posed, spot, turn, false)) ?? spots[0]!, turn, rest, STILL);
  }

  #clearFrom(van: VanPose, onTop: boolean): void {
    const outline = vanBlock(van);
    const [cos, sin] = [Math.cos(van.yaw), Math.sin(van.yaw)];
    for (const { id, location } of this.items()) {
      const [x, y, z] = location.at;
      if (Math.hypot(x - van.x, z - van.z) > 7) continue;
      const { low, high } = this.boxOf(id);
      if (onTop && low.y < VAN.floor + 0.5) continue;
      const [wide, deep] = [(high.x - low.x) / 2, (high.z - low.z) / 2];
      const [mx, mz] = [low.x + wide, low.z + deep];
      if (outOf(outline, mx, mz).away > Math.min(wide, deep)) continue;
      const across = (mx - van.x) * cos - (mz - van.z) * sin;
      const out = (across < 0 ? -1 : 1) * (VAN_OUT.half + Math.hypot(wide, deep) + 0.12) - across;
      const turn = new Quaternion(...location.turn);
      this.remove(id, location);
      this.toss(id, new Vector3(x + cos * out, YARD.ground + y - low.y + 0.02, z - sin * out), turn, location.rest, STILL);
    }
  }

  // Walking -----------------------------------------------------------------------------

  /** What furniture stops you walking, on its own, on each floor. As up to date as `grounds`. */
  get footprints(): ByStorey<readonly Block[]> {
    void this.grounds;
    return this.#footprints;
  }

  /** What's underfoot for somebody whose feet are this high. */
  groundAt(y = 0): Ground {
    return this.grounds[storeyOf(y)];
  }

  /** Downstairs, and up. The same pair for as long as nothing has moved. */
  get grounds(): ByStorey<Ground> {
    if (this.#grounds) return this.#grounds;
    const blocks: ByStorey<Block[]> = [[], []];
    const steps: ByStorey<{ outline: Block; height: number }[]> = [[], []];
    for (const id of this.solids.ids()) {
      const { type } = this.store.get(id);
      const { walkOn, kind } = typeOf(type);
      if (kind !== 'furniture' || this.solids.isMoving(id)) continue;
      const { location } = this.store.get(id);
      const known = this.#outlines.get(id);
      // Nearly everything is where it was last time.
      const { shape, high, on } = known?.of === location ? known : this.#outlineOf(id, location);
      if (!shape) continue;
      for (const storey of on) {
        const over = high - storey * STOREY;
        if (walkOn && over < 0.45) steps[storey].push({ outline: shape, height: storey * STOREY + Math.min(over, 0.18) });
        else blocks[storey].push(shape);
      }
    }
    if (this.#vanOn) blocks[0].push(this.#vanOn);
    // The same lists for as long as nothing in them has moved, so that maps drawn from them can be kept.
    if ([0, 1].some((s) => blocks[s]!.length !== this.#footprints[s]!.length || blocks[s]!.some((block, i) => block !== this.#footprints[s]![i]))) this.#footprints = blocks;
    const all = (storey: 0 | 1): Ground => ({
      blocks: [...this.#houseBlocks[storey], ...this.doors.blocks[storey], ...blocks[storey], ...(!storey && this.#gateShut ? [this.#gateShut] : [])],
      steps: steps[storey],
      floors: this.#floors[storey],
    });
    return (this.#grounds = [all(0), all(1)]);
  }
  readonly #outlines = new Map<string, Outline>();

  #outlineOf(id: string, of: Location): Outline {
    const box = this.solids.box(id);
    const middle = box.low.clone().add(box.high).multiplyScalar(0.5);
    // Left on the stairs, it's in the way from above and below.
    const stairs = (this.plan.stairs ?? []).some((stair) => {
      const { x0, x1, z0, z1 } = wellOf(stair);
      return middle.x > x0 && middle.x < x1 && middle.z > z0 && middle.z < z1 && box.low.y < STOREY;
    });
    const on: readonly (0 | 1)[] = stairs ? [0, 1] : [box.low.y > STOREY - 0.05 ? 1 : 0];
    const top = on.at(-1)! * STOREY + 1.55;
    const standing = this.solids.points(id).filter((p) => stairs || p.y < top);
    const shape = box.low.y > top - 0.05 || !standing.length ? [] : outlineOf(standing.map((p) => [p.x, p.z]));
    const found = { of, shape: shape.length < 3 ? null : shape, high: box.high.y, on };
    this.#outlines.set(id, found);
    return found;
  }

  /** Whether there's room for somebody to stand. */
  standsClear(x: number, z: number, radius: number, y = 0): boolean {
    return roomFor(this.groundAt(y).blocks, x, z, radius);
  }

  /** Where you'd come down on one side of a window, or null if there isn't room. Nearest to `like` along the wall, if it's given. */
  landing(window: number, outside: boolean, like: { x: number; z: number } | null = null): { x: number; z: number } | null {
    const { along, x, y, z, out, opening, sash, room } = this.windows.plans[window]!;
    // Out of one upstairs is down to the ground.
    const level = outside ? 0 : y;
    const broken = this.windows.isBroken(window);
    const [from, to] = broken ? [opening.at - opening.width / 2, opening.at + opening.width / 2] : sash;
    const middle = like ? Math.min(Math.max(along === 'x' ? like.x : like.z, from + 0.25), to - 0.25) : (from + to) / 2;
    const way = outside ? out : -out;
    for (let off = 0.44; off < 1.5; off += 0.1) {
      for (const aside of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.75, -0.75]) {
        const at = along === 'x' ? { x: middle + aside, z: z + way * off } : { x: x + way * off, z: middle + aside };
        if (roomAt(this.plan, at.x, at.z, level) !== (outside ? -1 : room) || !this.standsClear(at.x, at.z, BODY.radius + 0.01, level)) continue;
        return at;
      }
    }
    return null;
  }

  /** Where you'd come down on the other side of the garden wall you're facing, or null if there isn't one that near, or there's something there. */
  overWall(at: { readonly x: number; readonly z: number; readonly y?: number }, way: { readonly x: number; readonly z: number }, reach: number, radius: number = BODY.radius): { x: number; z: number } | null {
    if (storeyOf(at.y ?? 0)) return null;
    const { wall, pavement } = linesOf(this.plan);
    const towards = at.z > wall ? -1 : at.z < pavement ? 1 : 0;
    const off = towards < 0 ? at.z - wall : pavement - at.z;
    if (!towards || off > reach + radius || way.z * towards < 0.7 * Math.hypot(way.x, way.z)) return null;
    const stretch = lowWalls(this.plan).find(([a, b]) => at.x > a - 0.35 && at.x < b + 0.35);
    if (!stretch) return null;
    const z = towards < 0 ? pavement - radius - 0.08 : wall + radius + 0.08;
    for (const aside of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5]) {
      const x = Math.min(Math.max(at.x + aside, stretch[0]), stretch[1]);
      if (this.standsClear(x, z, radius, 0)) return { x, z };
    }
    return null;
  }

  /** Where you'd come down on the other side of the tall fence or yard wall you're up against, or null if there isn't one, or there's no room. Only ever from one garden into another. */
  overFence(at: { readonly x: number; readonly z: number; readonly y?: number }, way: { readonly x: number; readonly z: number }, reach: number = SCALE.reach, radius: number = BODY.radius): { x: number; z: number; fence: Fence } | null {
    const { plan } = this;
    if (plan.fence || storeyOf(at.y ?? 0) || roomAt(plan, at.x, at.z) >= 0) return null;
    const far = Math.hypot(way.x, way.z) || 1;
    const half = YARD.fence.thick / 2 + 0.015;
    for (const fence of plan.fences) {
      const { kind, along, at: line, from, to } = fence;
      // A hedge only gives way, and there are spikes on a steel one.
      if (kind !== 'panels' && kind !== 'wall') continue;
      const [off, on, towards] = along === 'x' ? [at.z - line, at.x, -way.z / far] : [at.x - line, at.z, -way.x / far];
      const side = Math.sign(off);
      if (!side || Math.abs(off) - half > reach + radius || towards * side < SCALE.facing || on < from + 0.1 || on > to - 0.1) continue;
      for (const aside of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5]) {
        const beside = Math.min(Math.max(on + aside, from + radius), to - radius);
        const over = line - side * (half + radius + 0.1);
        const spot = along === 'x' ? { x: beside, z: over } : { x: over, z: beside };
        const { plot } = plan.houses[plotAt(plan, spot.x)]!;
        const within = spot.x > plot.x0 + radius && spot.x < plot.x1 - radius && spot.z > plan.wall && spot.z < plot.z1 - radius;
        if (within && roomAt(plan, spot.x, spot.z) < 0 && this.standsClear(spot.x, spot.z, radius, 0)) return { ...spot, fence };
      }
    }
    return null;
  }

  /** Whether any of these drawers' owners would lose things by being moved. They don't: contents travel with them. */
  drawersOf(id: string): string[] {
    return Array.from({ length: typeOf(this.store.get(id).type).drawers ?? 0 }, (_, i) => drawerOf(id, i));
  }
}

/** Whether two boxes meet, or all but. */
const touches = (a: Box, b: Box) =>
  a.low.x < b.high.x + 0.02 && a.high.x > b.low.x - 0.02 && a.low.y < b.high.y + 0.02 && a.high.y > b.low.y - 0.02 && a.low.z < b.high.z + 0.02 && a.high.z > b.low.z - 0.02;

/** Adding 0 gets rid of minus zero, which a save can't hold. */
const turnOf = (q: Quaternion): [number, number, number, number] => [q.x + 0, q.y + 0, q.z + 0, q.w + 0];

export function boundsOf(points: ArrayLike<number>): { low: Vector3; high: Vector3 } {
  const low = new Vector3(Infinity, Infinity, Infinity);
  const high = low.clone().negate();
  for (let i = 0; i < points.length; i += 3) {
    low.set(Math.min(low.x, points[i]!), Math.min(low.y, points[i + 1]!), Math.min(low.z, points[i + 2]!));
    high.set(Math.max(high.x, points[i]!), Math.max(high.y, points[i + 1]!), Math.max(high.z, points[i + 2]!));
  }
  return { low, high };
}

/** A cloth laid out flat and level with its middle at a point. */
export function spreadAt(cloth: Cloth, at: Vector3, turn: Quaternion): Float32Array {
  const out = new Float32Array(cloth.count * 3);
  const p = new Vector3();
  for (let i = 0; i < cloth.count; i++) {
    p.set(cloth.loose[i * 2]!, cloth.crease[i]! * 1.4 + 0.004, cloth.loose[i * 2 + 1]!)
      .applyQuaternion(turn)
      .add(at)
      .toArray(out, i * 3);
  }
  return out;
}
