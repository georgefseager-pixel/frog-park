import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Euler, Box3, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { COUNTER, HEIGHT, HOME } from '../src/house/plan';
import { outOf, walkTo } from '../src/player/walk';
import { DRAWER } from '../src/tuning';
import { makeRng } from '../src/rng';
import { UNITS } from '../src/scene/units';
import { pick } from '../src/world/pick';
import type { Aim, Spot } from '../src/world/spot';
import { standIn } from '../src/world/view';
import { FOLDED, restCount, SPREAD, World } from '../src/world/world';

beforeAll(async () => {
  await RAPIER.init();
});

const { rooms: ROOMS } = HOME;
const CHIMNEY = HOME.houses[0]!.chimney!;
/** Everything you can pick up, which is all but the kitchen units. */
const LIFTED = TYPE_KEYS.filter((type) => !typeOf(type).fixed);
const empty = () => new World(RAPIER, new ItemStore());

/** Standing at x, z and looking at a point. */
function lookAt(x: number, z: number, at: [number, number, number]): Aim {
  const eye = new Vector3(x, 1.6, z);
  const way = new Vector3(...at).sub(eye).normalize();
  return { eye, way, yaw: Math.atan2(-way.x, -way.z), reach: 2.7 };
}

function hold(world: World, type: TypeKey, rest = 0) {
  return world.store.add(type, 0, { place: 'hands', rest });
}

/** Puts something down where you're looking, and lets it settle. */
function put(world: World, type: TypeKey, aim: Aim, rest = 0, spin = 0): { id: string; spot: Spot } {
  const item = hold(world, type, rest);
  const spot = world.spotFor(item, rest, spin, aim);
  if (!spot) throw new Error(`Nowhere to put ${type}`);
  world.place(item.id, spot, rest);
  world.settleNow();
  return { id: item.id, spot };
}

const placed = (world: World, id: string) => {
  const { location } = world.store.get(id);
  if (location.place !== 'world') throw new Error(`${id} isn't out`);
  return location;
};

describe('putting things down', () => {
  it('leaves each thing exactly where it was shown', () => {
    for (const type of LIFTED) {
      const world = empty();
      for (let rest = typeOf(type).cloth ? FOLDED : 0; rest < restCount(type); rest++) {
        const { id, spot } = put(world, type, lookAt(4.6, 2.2, [4.6, 0, 0.6]), rest, 0.4);
        const now = placed(world, id);
        if (spot.stable) expect(now.at, `${type} ${rest}`).toEqual(spot.at.toArray());
        expect(Math.abs(world.boxOf(id).low.y), `${type} ${rest} on the floor`).toBeLessThan(0.004);
        world.remove(id, { place: 'hands', rest });
        world.store.move({ [id]: { place: 'world', at: [0, -9, 0], turn: [0, 0, 0, 1], rest, wall: false } });
      }
    }
  });

  it('stands everything up safely on the floor in its usual way', () => {
    const wobbly: string[] = [];
    for (const type of LIFTED) {
      if (typeOf(type).cloth) continue;
      const { spot } = put(empty(), type, lookAt(4.6, 2.2, [4.6, 0, 0.6]));
      if (!spot.stable) wobbly.push(type);
    }
    // These lean back, so they only stand up against something.
    expect(wobbly).toEqual(['cushion', 'picture', 'mirror', 'roadSign', 'guitar', 'pubSign']);
    for (const type of wobbly as TypeKey[]) {
      const { spot } = put(empty(), type, lookAt(0, 1, [0, 0, 2.3]));
      expect(spot.stable, `${type} against a wall`).toBe(true);
    }
  });

  it('puts small things on a table, and on top of each other', () => {
    const world = empty();
    const table = put(world, 'diningTable', lookAt(4.6, 2.4, [4.6, 0, 0.8]));
    const top = world.boxOf(table.id).high.y;
    const book = put(world, 'book', lookAt(4.6, 2, [4.6, top, 0.9]));
    expect(world.boxOf(book.id).low.y).toBeCloseTo(top, 2);
    const mug = put(world, 'mug', lookAt(4.6, 2, [4.6, world.boxOf(book.id).high.y, 0.9]));
    expect(world.boxOf(mug.id).low.y).toBeCloseTo(world.boxOf(book.id).high.y, 2);
    expect(mug.spot.stable).toBe(true);
  });

  it('uses shelves, the mantelpiece, the worktop and the window board', () => {
    const world = empty();
    const shelves = put(world, 'bookcase', lookAt(0, 0.6, [0, 0, 2.3]));
    const box = world.boxOf(shelves.id);
    // It backs onto the wall by itself.
    expect(box.high.z).toBeGreaterThan(2.44);
    const middle = (box.low.x + box.high.x) / 2;
    for (const height of [0.45, 0.78, 1.1, 1.41]) {
      const { id, spot } = put(world, 'mug', lookAt(middle, 1, [middle, height, 2.32]));
      expect(world.boxOf(id).low.y, `shelf at ${height}`).toBeCloseTo(height, 2);
      expect(spot.stable).toBe(true);
    }
    const living = ROOMS[1]!;
    const mantel = put(world, 'gnome', lookAt(living.x0 + 1.4, CHIMNEY.z, [living.x0 + CHIMNEY.depth + 0.08, CHIMNEY.mantel, CHIMNEY.z]));
    expect(world.boxOf(mantel.id).low.y).toBeCloseTo(CHIMNEY.mantel, 2);
    const counter = living.x1 - COUNTER.depth;
    const kettle = put(world, 'kettle', lookAt(counter - 0.6, 3.6, [counter + 0.25, COUNTER.height, 3.6]));
    expect(world.boxOf(kettle.id).low.y).toBeCloseTo(COUNTER.height, 2);
    const sill = put(world, 'mug', lookAt(0.6, -1.6, [0.6, 0.8255, -2.52]));
    expect(world.boxOf(sill.id).low.y).toBeCloseTo(0.8255, 2);
  });

  it('lets a shelf be crammed', () => {
    const world = empty();
    const shelves = put(world, 'bookcase', lookAt(0, 0.6, [0, 0, 2.3]));
    const box = world.boxOf(shelves.id);
    const rng = makeRng(5);
    let onShelf = 0;
    for (let i = 0; i < 30; i++) {
      const x = box.low.x + 0.06 + rng() * (box.high.x - box.low.x - 0.12);
      const item = hold(world, 'book', 2);
      const spot = world.spotFor(item, 2, 0, lookAt(0, 1, [x, 0.785, 2.32]));
      if (spot?.stable && Math.abs(spot.at.y - 0.78) < 0.01) {
        world.place(item.id, spot, 2);
        onShelf++;
      } else world.store.move({ [item.id]: { place: 'world', at: [0, -9, 0], turn: [0, 0, 0, 1], rest: 2, wall: false } });
    }
    expect(world.anyMoving).toBe(false);
    // Twenty-two and a half books' width. Pushed in anyhow, most of it should get used.
    expect(onShelf).toBeGreaterThan(15);
  });

  it('lets nothing small sink into the floor, however it’s dropped', () => {
    const rng = makeRng(5);
    for (const type of LIFTED.filter((type) => !typeOf(type).cloth && typeOf(type).kind !== 'furniture')) {
      const world = empty();
      for (let i = 0; i < 6; i++) {
        const item = hold(world, type);
        world.toss(item.id, new Vector3(3.5 + rng(), 0.9 + rng() * 0.6, 0.6 + rng()), new Quaternion().setFromEuler(new Euler(rng() * 6, rng() * 6, rng() * 6)), 0, new Vector3());
        world.settleNow();
        expect(world.boxOf(item.id).low.y, type).toBeGreaterThan(-0.015);
        world.vanish(item.id);
      }
      world.free();
    }
  }, 30000);

  it('never puts anything through a wall, the ceiling or another thing', () => {
    const rng = makeRng(17);
    const world = empty();
    const kinds = LIFTED.filter((type) => !typeOf(type).cloth && !typeOf(type).under);
    for (let i = 0; i < 130; i++) {
      const type = kinds[Math.floor(rng() * kinds.length)]!;
      const room = ROOMS[i % 2]!;
      const [x, z] = [room.x0 + 0.5 + rng() * (room.x1 - room.x0 - 1), room.z0 + 0.5 + rng() * (room.z1 - room.z0 - 1)];
      const aim = lookAt(x, z, [x + rng() * 4 - 2, rng() * 2.2, z + rng() * 4 - 2]);
      const item = hold(world, type);
      const spot = world.spotFor(item, 0, rng() * 6, aim);
      if (!spot) {
        world.store.move({ [item.id]: { place: 'world', at: [0, -9, 0], turn: [0, 0, 0, 1], rest: 0, wall: false } });
        continue;
      }
      const sunk = world.solids.overlap(spot.posed, spot.at, spot.turn, false, (tag) => (spot.wall && tag.kind === 'wall') || false);
      expect(sunk?.deep ?? 0, `${type} sinks in`).toBeLessThan(0.0125);
      world.place(item.id, spot, 0);
      world.settleNow();
      const { low, high } = world.boxOf(item.id);
      expect(low.x, type).toBeGreaterThan(ROOMS[0]!.x0 - 0.03);
      expect(high.x, type).toBeLessThan(ROOMS[1]!.x1 + 0.13);
      expect(low.z, type).toBeGreaterThan(ROOMS[0]!.z0 - 0.13);
      expect(high.z, type).toBeLessThan(ROOMS[1]!.z1 + 0.03);
      expect(low.y, type).toBeGreaterThan(-0.02);
      expect(high.y, type).toBeLessThan(HEIGHT + 0.02);
    }
  });

  it('never puts furniture out through a wall or a window to make it fit', () => {
    const rng = makeRng(5);
    const kinds = LIFTED.filter((type) => !typeOf(type).cloth && !typeOf(type).under && typeOf(type).kind === 'furniture');
    const out: string[] = [];
    for (let i = 0; i < 800; i++) {
      const world = empty();
      const type = kinds[i % kinds.length]!;
      const room = ROOMS[i % 2]!;
      const [x, z] = [room.x0 + 0.5 + rng() * (room.x1 - room.x0 - 1), room.z0 + 0.5 + rng() * (room.z1 - room.z0 - 1)];
      const spot = world.spotFor(hold(world, type), 0, rng() * 6, lookAt(x, z, [x + rng() * 4 - 2, rng() * 2.2, z + rng() * 4 - 2]));
      if (spot && !ROOMS.some(({ x0, x1, z0, z1 }) => spot.at.x > x0 && spot.at.x < x1 + 0.14 && spot.at.z > z0 && spot.at.z < z1)) out.push(`${type} ${i}`);
      world.free();
    }
    expect(out).toEqual([]);
  }, 60000);
});

describe('walls', () => {
  const wallAim = lookAt(-0.8, 1.4, [ROOMS[0]!.x0, 1.55, 1.4]);

  it('falls past an open drawer and never through it, then the rest of the way once it shuts', () => {
    const low = new Vector3(-0.3, 0.3, -0.22);
    const high = new Vector3(0.3, 0.45, 0.22);
    const at = new Vector3(0, 0, 0.5);
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.4);
    const back = turn.clone().invert();
    const within = (world: World, id: string) => {
      const loose = world.loose.get(id)?.points;
      const points = loose ? Array.from({ length: loose.length / 3 }, (_, i) => new Vector3().fromArray(loose, i * 3)) : world.solids.points(id);
      return Math.max(...points.map((p) => p.sub(at).applyQuaternion(back)).map((p) => Math.min(p.x - low.x, high.x - p.x, p.y - low.y, high.y - p.y, p.z - low.z, high.z - p.z)));
    };
    for (const type of ['jumper', 'tin', 'crowbar', 'bear'] as const) {
      for (const guarded of [true, false]) {
        const world = empty();
        if (guarded) world.guard([{ low, high }], at, turn);
        const { id } = hold(world, type);
        // Dropped half over the edge.
        world.toss(id, new Vector3(0.3, 0.52, 0).applyQuaternion(turn).add(at), turn, 0, new Vector3());
        let deepest = -1;
        for (let i = 0; i < 400 && world.anyMoving; i++) {
          world.step(1 / 60);
          deepest = Math.max(deepest, within(world, id));
        }
        if (guarded) expect(deepest, type).toBeLessThan(0.025);
        else expect(deepest, `${type}, with nothing there`).toBeGreaterThan(0.03);
        world.unguard();
        world.settleNow();
        expect(world.boxOf(id).low.y, type).toBeLessThan(0.03);
      }
    }
  });

  const OPENING = TYPE_KEYS.filter((type) => typeOf(type).drawers);

  it('has the drawers and shelves the catalogue says, each with room for a heap', () => {
    expect(OPENING.length).toBeGreaterThan(9);
    for (const type of OPENING) {
      // A bag's soft, and spreads out as it's opened.
      const soft = typeOf(type).wear;
      const { model, drawers, variations } = typeOf(type);
      for (const { look } of variations) {
        const { bays, width, height } = UNITS[model]!(look);
        expect(bays.length, type).toBe(drawers);
        for (const { x, floor } of bays) {
          expect(floor, type).toBeGreaterThan(0.01);
          if (soft) continue;
          expect(Math.abs(x) + DRAWER.width / 2, type).toBeLessThan(width / 2);
          expect(floor + DRAWER.height, type).toBeLessThan(height + 0.001);
          for (const other of bays) {
            if (other.floor > floor && Math.abs(other.x - x) < DRAWER.width) expect(other.floor - floor, type).toBeGreaterThan(DRAWER.height + 0.012);
          }
        }
      }
    }
  });

  it('opens things exactly where they stand', () => {
    for (const [i, type] of OPENING.entries()) {
      const face = i * 1.1;
      const world = empty();
      const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), face);
      const { id } = world.store.add(type, 0, { place: 'world', at: [0.3, 0.0004, 0.4], turn: [turn.x, turn.y, turn.z, turn.w], rest: 0, wall: false });
      world.appear(world.store.get(id));
      const { group: copy, hulls } = UNITS[typeOf(type).model]!(typeOf(type).variations[0]!.look);
      standIn(copy, world, id);
      copy.updateMatrixWorld(true);
      // The boot of a car goes further in than you'd bump into, and says what's solid itself.
      const { min: low, max: high } = hulls ? new Box3().setFromPoints(hulls.flat().map((p) => new Vector3(...p).applyMatrix4(copy.matrixWorld))) : new Box3().setFromObject(typeOf(type).wear ? copy.children[0]! : copy, true);
      const box = world.boxOf(id);
      // Knobs and mouldings aren't solid, so it's a little bigger than what you bump into, but in the same place.
      expect(low.clone().add(high).multiplyScalar(0.5).distanceTo(box.low.clone().add(box.high).multiplyScalar(0.5)), type).toBeLessThan(0.04);
    }
  });

  it('never rests anything on a skirting board', () => {
    const [bedroom] = ROOMS;
    const corner: [number, number, number] = [bedroom!.x0 + 0.02, 0.1, bedroom!.z1 - 0.02];
    const world = empty();
    for (const type of LIFTED.filter((key) => !typeOf(key).under && !typeOf(key).cloth)) {
      for (const at of [corner, [bedroom!.x0, 0.08, 1.2], [bedroom!.x0, 0.6, 1.2]] as [number, number, number][]) {
        for (const spin of [0, 0.7]) {
          const { id } = put(world, type, lookAt(-0.6, 0.9, at), 0, spin);
          if (!placed(world, id).wall) expect(world.boxOf(id).low.y, `${type} at ${at}`).toBeLessThan(0.006);
          world.remove(id, { place: 'hands', rest: 0 });
          world.store.discard(id);
        }
      }
    }
  });

  it('brings down anything a skirting board was holding up in an older save', () => {
    const store = new ItemStore();
    const { id } = store.add('mattress', 0, { place: 'world', at: [ROOMS[0]!.x0 + 0.5, 0.155, ROOMS[0]!.z1 - 0.95], turn: [0, 0, 0, 1], rest: 0, wall: false });
    const world = new World(RAPIER, store);
    world.settleNow();
    expect(world.boxOf(id).low.y).toBeLessThan(0.02);
    expect(Math.abs(new Quaternion(...placed(world, id).turn).angleTo(new Quaternion()))).toBeLessThan(0.05);
  });

  it('hangs pictures, signs and heads flat on the wall, at any angle', () => {
    for (const type of TYPE_KEYS.filter((key) => typeOf(key).hangs)) {
      const world = empty();
      const { id, spot } = put(world, type, wallAim, 0, 0.3);
      expect(spot.wall, type).toBe(true);
      expect(world.boxOf(id).low.x, type).toBeCloseTo(ROOMS[0]!.x0, 1);
      expect(placed(world, id).wall).toBe(true);
    }
  });

  it('won’t hang anything across a window', () => {
    const world = empty();
    const item = hold(world, 'picture');
    const spot = world.spotFor(item, 0, 0, lookAt(1.2, -0.8, [1.16, 1.5, -2.5]));
    expect(spot?.wall ?? false).toBe(false);
  });

  it('slides one picture beside another instead of through it', () => {
    const world = empty();
    put(world, 'picture', wallAim);
    const aim = lookAt(-0.8, 1.4, [ROOMS[0]!.x0, 1.5, 1.2]);
    const item = hold(world, 'picture');
    const spot = world.spotFor(item, 0, 0, aim)!;
    expect(spot.wall).toBe(true);
    expect(world.solids.overlap(spot.posed, spot.at, spot.turn, false, (tag) => tag.kind === 'wall')?.deep ?? 0).toBeLessThan(0.009);
  });
});

describe('falling', () => {
  it('drops what was on a table when the table goes, and what was on that', () => {
    const world = empty();
    const table = put(world, 'diningTable', lookAt(4.6, 2.4, [4.6, 0, 0.8]));
    const top = world.boxOf(table.id).high.y;
    const book = put(world, 'book', lookAt(4.6, 2, [4.6, top, 0.9]));
    const mug = put(world, 'mug', lookAt(4.6, 2, [4.6, world.boxOf(book.id).high.y, 0.9]));
    const picture = put(world, 'picture', lookAt(3.6, 3.2, [2.34, 1.5, 3.2]));
    expect(world.restingOn(table.id).sort()).toEqual([book.id, mug.id].sort());
    const hung = placed(world, picture.id);
    world.remove(table.id, { place: 'hands', rest: 0 });
    expect(world.isMoving(book.id) && world.isMoving(mug.id)).toBe(true);
    world.settleNow();
    expect(world.boxOf(book.id).low.y).toBeLessThan(0.02);
    expect(world.boxOf(mug.id).low.y).toBeLessThan(0.05);
    expect(placed(world, picture.id)).toEqual(hung);
  });

  it('knows what’s on a lid, and sends it clear of the box', () => {
    const world = empty();
    const box = put(world, 'blanketBox', lookAt(4.6, 2.6, [4.6, 0, 1.2])).id;
    const top = world.boxOf(box).high.y;
    const aim = lookAt(4.6, 2.6, [4.6, top, 1.2]);
    const bear = put(world, 'bear', aim).id;
    const mug = put(world, 'mug', lookAt(4.6, 2.6, [4.85, top, 1.2])).id;
    const sock = hold(world, 'sock').id;
    world.toss(sock, new Vector3(4.4, top + 0.05, 1.2), new Quaternion(), SPREAD, new Vector3());
    world.settleNow();
    const beside = put(world, 'gnome', lookAt(4.6, 2.6, [5.3, 0, 1.3])).id;
    expect(world.onLid(box).sort()).toEqual([bear, mug, sock].sort());
    for (const id of world.onLid(box)) world.knock(id, new Vector3(-2.2, 1.6, 0), new Vector3(0, 0, 4));
    world.settleNow();
    expect(world.onLid(box)).toEqual([]);
    for (const id of [bear, mug, sock]) expect(world.boxOf(id).low.y, id).toBeLessThan(0.02);
    expect(world.onLid(beside)).toEqual([]);
  });

  it('leaves alone anything that was only standing beside it', () => {
    const world = empty();
    const first = put(world, 'gnome', lookAt(4.6, 2.2, [4.6, 0, 0.8]));
    const second = put(world, 'gnome', lookAt(4.6, 2.2, [4.72, 0, 0.8]));
    const before = placed(world, second.id);
    world.remove(first.id, { place: 'hands', rest: 0 });
    world.settleNow();
    expect(placed(world, second.id)).toBe(before);
  });

  it('lets go of something that has been eaten, and of what was on it', () => {
    const world = empty();
    const tin = put(world, 'tin', lookAt(4.6, 2.2, [4.6, 0, 0.8]));
    const towel = hold(world, 'sock').id;
    world.toss(towel, new Vector3(4.6, 0.3, 0.8), new Quaternion(), SPREAD, new Vector3());
    world.settleNow();
    // Whatever's drawing it has to find that it's gone, and not go looking for where it is.
    const told: [string, boolean][] = [];
    world.onMoved = (id) => told.push([id, world.store.has(id)]);
    world.useUp(tin.id);
    expect(told[0]).toEqual([tin.id, false]);
    world.settleNow();
    expect(world.boxOf(towel).high.y).toBeLessThan(0.1);
  });

  it('tips a thing off the edge of a table', () => {
    const world = empty();
    const table = put(world, 'diningTable', lookAt(4.6, 2.4, [4.6, 0, 0.8]));
    const box = world.boxOf(table.id);
    const mug = world.store.add('mug', 0, { place: 'hands', rest: 0 });
    const at = new Vector3(4.6, box.high.y, box.high.z + 0.025);
    world.place(mug.id, { at, turn: new Quaternion(), posed: world.posedFor(mug, 0), wall: false, stable: false }, 0);
    world.settleNow();
    expect(world.boxOf(mug.id).low.y).toBeLessThan(0.05);
  });

  it('lands thrown things inside the house, whatever they hit', () => {
    const rng = makeRng(23);
    const world = empty();
    const small = TYPE_KEYS.filter((type) => typeOf(type).kind !== 'furniture' && !typeOf(type).cloth);
    for (let i = 0; i < 60; i++) {
      const item = hold(world, small[i % small.length]!);
      const room = ROOMS[i % 2]!;
      const at = new Vector3(room.x0 + 1 + rng() * 2, 0.7 + rng(), room.z0 + 1 + rng() * 2.5);
      const velocity = new Vector3(rng() * 10 - 5, rng() * 3, rng() * 10 - 5);
      world.toss(item.id, at, new Quaternion(), 0, velocity, new Vector3(rng() * 9, rng() * 9, rng() * 9));
      world.settleNow();
      const { low, high } = world.boxOf(item.id);
      expect(low.y, item.id).toBeGreaterThan(-0.03);
      expect(high.y, item.id).toBeLessThan(HEIGHT);
      expect(low.x, item.id).toBeGreaterThan(ROOMS[0]!.x0 - 0.05);
      expect(high.x, item.id).toBeLessThan(ROOMS[1]!.x1 + 0.15);
    }
    expect(world.store.inWorld()).toHaveLength(60);
  });
});

describe('cloth', () => {
  it('drapes over the edge of a table without going through it', () => {
    const world = empty();
    const table = put(world, 'coffeeTable', lookAt(4.6, 2.2, [4.6, 0, 0.8]));
    const box = world.boxOf(table.id);
    const towel = hold(world, 'teaTowel', SPREAD);
    const at = new Vector3(4.6, box.high.y + 0.05, box.high.z - 0.08);
    world.toss(towel.id, at, new Quaternion(), SPREAD, new Vector3());
    world.settleNow();
    const { points, low, high } = world.loose.get(towel.id)!;
    expect(high.y).toBeGreaterThan(box.high.y);
    expect(high.y).toBeLessThan(box.high.y + 0.05);
    expect(low.y).toBeLessThan(box.high.y - 0.06);
    let inside = 0;
    for (let i = 0; i < points.length; i += 3) {
      const [x, y, z] = [points[i]!, points[i + 1]!, points[i + 2]!];
      if (y < box.high.y - 0.004 && y > box.high.y - 0.022 && x > box.low.x && x < box.high.x && z < box.high.z - 0.012 && z > box.low.z) inside++;
    }
    expect(inside).toBe(0);
  });

  it('lands on other cloth, not in it', () => {
    const world = empty();
    const [first, second] = [0, 1].map(() => {
      const towel = hold(world, 'teaTowel', SPREAD);
      world.toss(towel.id, new Vector3(4.6, 0.3, 0.8), new Quaternion(), SPREAD, new Vector3());
      world.settleNow();
      return world.loose.get(towel.id)!;
    });
    let under = 0;
    let checked = 0;
    for (let i = 0; i < second!.points.length; i += 3) {
      for (let j = 0; j < first!.points.length; j += 3) {
        if (Math.hypot(second!.points[i]! - first!.points[j]!, second!.points[i + 2]! - first!.points[j + 2]!) > 0.006) continue;
        checked++;
        if (second!.points[i + 1]! < first!.points[j + 1]!) under++;
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(under / checked).toBeLessThan(0.02);
  });

  it('falls when what it was lying on is taken away', () => {
    const world = empty();
    const table = put(world, 'coffeeTable', lookAt(4.6, 2.2, [4.6, 0, 0.8]));
    const jumper = hold(world, 'jumper', SPREAD);
    const box = world.boxOf(table.id);
    world.toss(jumper.id, new Vector3(4.6, box.high.y + 0.05, (box.low.z + box.high.z) / 2), new Quaternion(), SPREAD, new Vector3());
    world.settleNow();
    expect(world.boxOf(jumper.id).high.y).toBeGreaterThan(0.38);
    world.remove(table.id, { place: 'hands', rest: 0 });
    world.settleNow();
    expect(world.boxOf(jumper.id).high.y).toBeLessThan(0.08);
  });

  it('stays the size it is, however often you look at it', () => {
    const world = empty();
    const { id } = put(world, 'letter', lookAt(0, 0.6, [0, 0, 1.4]));
    const camera = new PerspectiveCamera(60, 0.5, 0.05, 50);
    camera.position.set(0, 1.6, 0.6);
    camera.lookAt(0, 0, 1.4);
    camera.updateMatrixWorld();
    const before = world.boxOf(id).low.clone();
    for (let i = 0; i < 50; i++) expect(pick(world, camera, 195, 422, 390, 844)?.id).toBe(id);
    expect(world.boxOf(id).low.distanceTo(before)).toBe(0);
  });

  it('is pressed flat by whatever is put on it', () => {
    const world = empty();
    const towel = hold(world, 'teaTowel', SPREAD);
    world.toss(towel.id, new Vector3(4.6, 0.05, 0.8), new Quaternion(), SPREAD, new Vector3());
    world.settleNow();
    const book = put(world, 'book', lookAt(4.6, 2.2, [4.6, 0, 0.8]));
    const box = world.boxOf(book.id);
    const { points } = world.loose.get(towel.id)!;
    for (let i = 0; i < points.length; i += 3) {
      const over = points[i]! > box.low.x + 0.03 && points[i]! < box.high.x - 0.03 && points[i + 2]! > box.low.z + 0.03 && points[i + 2]! < box.high.z - 0.03;
      if (over) expect(points[i + 1]).toBeLessThan(box.low.y + 0.002);
    }
  });
});

describe('walking round furniture', () => {
  it('stops you walking through it, and lets you walk over rugs and the mattress', () => {
    const world = empty();
    const sofa = put(world, 'sofa', lookAt(4.6, 2.4, [4.6, 0, 0.6]), 0, 0.5);
    put(world, 'rug', lookAt(0, 1.6, [0, 0, 0.4]));
    const [ground] = world.grounds;
    expect(ground.steps.length).toBe(1);
    const rng = makeRng(9);
    let at = { x: 4.6, z: 2.6 };
    for (let i = 0; i < 3000; i++) {
      at = walkTo(ground, at.x, at.z, at.x + rng() * 0.5 - 0.25, at.z + rng() * 0.5 - 0.27, 0.27);
      for (const block of ground.blocks) expect(outOf(block, at.x, at.z).away).toBeGreaterThan(0.1);
    }
    expect(world.boxOf(sofa.id).high.y).toBeGreaterThan(0.7);
  });
});
