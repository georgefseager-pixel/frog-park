/**
 * A house with 500 things out on show, for measuring how fast it draws. It's built the way a player
 * would: furniture first, then everything set down wherever there's room.
 */
import { Vector3 } from 'three';
import { HOME } from '../house/plan';
import { TYPE_KEYS, typeOf, type TypeKey } from '../items/catalogue';
import { drawerOf, ItemStore } from '../items/store';
import { makeRng } from '../rng';
import type { Home } from '../save';
import { BODY } from '../tuning';
import type { Rapier } from './solids';
import { fit, lower } from './furnish';
import { FOLDED, restCount, SPREAD, World } from './world';

export const TEST_COUNT = 500;

export function buildTestHome(rapier: Rapier): Home {
  const rng = makeRng(500);
  const world = new World(rapier, new ItemStore());
  const { store } = world;
  fit(world);
  const pickOne = <T,>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const shelves: { x: number; z: number; face: number }[] = [];

  const put = (type: TypeKey, x: number, z: number, face = 0, from = 0.6) =>
    lower(world, type, Math.floor(rng() * typeOf(type).variations.length), { x, z, face, from }).id;
  const books = (x: number, z: number, face: number) => {
    put('bookcase', x, z, face);
    shelves.push({ x, z, face });
  };

  put('rug', 0.2, 0.6, 90);
  put('rug', 4.8, 0.4, 90);
  put('mattress', 1.32, -1.2);
  put('chest', -1.916, -0.72, 90);
  put('television', -1.9, -0.72, 90, 1.1);
  for (const x of [-1.76, -0.9, -0.04, 0.82]) books(x, 2.32, 180);
  put('longcase', 1.62, 2.32, 180);
  put('armchair', -1.55, 0.7, 100);
  put('sofa', 4.7, -1.88);
  put('coffeeTable', 4.7, -0.9);
  put('armchair', 3.35, 0.45, 60);
  put('diningTable', 5, 1.5);
  put('chair', 5, 2.2, 180);
  put('chair', 5, 0.85, 0);
  put('chest', 2.624, 2.25, 90);
  for (const x of [2.9, 3.76, 4.62, 5.48]) books(x, 3.92, 180);
  for (const z of [-0.85, 0, 0.85]) books(7.16, z, 270);
  put('wardrobe', 6.0, -2.17 + 0.03, 0);
  store.add('bigLampshade', 0, { place: 'container', container: drawerOf(put('floorLamp', 3, -2, 0), 0) });

  const small = TYPE_KEYS.filter((type) => typeOf(type).kind !== 'furniture');
  const onShelves = small.filter((type) => !typeOf(type).cloth && Math.max(...typeOf(type).size) < 0.33);
  const hanging = small.filter((type) => typeOf(type).hangs && !typeOf(type).cloth);
  const cloths = small.filter((type) => typeOf(type).cloth);
  const flat = store.inWorld().filter(({ type }) => ['diningTable', 'coffeeTable', 'chest', 'sofa', 'mattress', 'armchair'].includes(type));

  /** Tries to set something down where a line of sight lands. Says whether it stayed. */
  const attempt = (type: TypeKey, rest: number, eye: Vector3, to: Vector3): boolean => {
    const variation = Math.floor(rng() * typeOf(type).variations.length);
    const item = store.add(type, variation, { place: 'hands', rest });
    const way = to.clone().sub(eye).normalize();
    const aim = { eye, way, yaw: Math.atan2(-way.x, -way.z), reach: BODY.placeReach + 1 };
    const spot = world.spotFor(item, rest, rng() * 0.5 - 0.25, aim);
    if (spot?.stable && spot.at.distanceTo(to) < 0.4) {
      if (typeOf(type).cloth && rest === SPREAD) {
        spot.at.y += 0.04;
        world.toss(item.id, spot.at, spot.turn, rest, new Vector3());
        world.settleNow();
      } else world.place(item.id, spot, rest);
      return true;
    }
    // Nowhere for it. Out of the way until something else can use the space.
    world.discard(item.id);
    return false;
  };

  for (let i = 0; i < 170 && store.inWorld().filter(({ location }) => location.wall).length < 34; i++) {
    const room = HOME.rooms[i % 2]!;
    const [z, height] = [room.z0 + 0.4 + rng() * (room.z1 - room.z0 - 0.8), 1.2 + rng() * 0.9];
    const left = rng() < 0.5;
    const x = left ? room.x0 : room.x1;
    attempt(pickOne(hanging), 0, new Vector3(x + (left ? 1.6 : -1.6), 1.6, z), new Vector3(x, height, z));
  }
  for (let i = 0, cloth = 0; i < 80 && cloth < 40; i++) {
    const on = flat[i % flat.length]!;
    const { low, high } = world.boxOf(on.id);
    const over = i % 3 === 0;
    const to = over
      ? new Vector3(low.x + rng() * (high.x - low.x), high.y * 0.6, low.z + rng() * (high.z - low.z))
      : new Vector3(pickOne([0, 1]) ? 0.4 : 5.6, 0, rng() * 3 - 0.8);
    if (attempt(pickOne(cloths), rng() < 0.3 ? FOLDED : SPREAD, new Vector3(to.x, 1.7, to.z + 0.5), to)) cloth++;
  }
  const HEIGHTS = [0.12, 0.45, 0.785, 1.11, 1.44, 1.72];
  for (let i = 0; i < 9000 && store.inWorld().length < TEST_COUNT; i++) {
    const type = pickOne(i % 12 ? onShelves : small.filter((key) => !typeOf(key).cloth));
    const rest = Math.floor(rng() * restCount(type));
    if (i % 4) {
      const { x, z, face } = pickOne(shelves);
      const turn = (face * Math.PI) / 180;
      const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
      const across = (rng() - 0.5) * 0.66;
      const height = pickOne(HEIGHTS);
      attempt(
        type,
        rest,
        new Vector3(x + sin * 1.2 + cos * across, height + 0.12, z + cos * 1.2 - sin * across),
        new Vector3(x + cos * across, height, z - sin * across),
      );
    } else {
      const on = pickOne(flat);
      const { low, high } = world.boxOf(on.id);
      const to = new Vector3(low.x + rng() * (high.x - low.x), high.y, low.z + rng() * (high.z - low.z));
      attempt(type, rest, new Vector3(to.x, high.y + 1, to.z + 0.5), to);
    }
  }
  world.settleNow();
  return { seed: 500, person: { x: 4.9, z: 3, yaw: 0.2, pitch: -0.18 }, store: store.save(), falling: [], shapes: world.shapes, heaps: new Map() };
}
