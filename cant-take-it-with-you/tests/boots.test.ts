/** Parked cars, and what's in the back of them. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Group, Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { carAt, carOf, CAR_PAINTS, CAR_STYLES, footOf, houseBlocks, LUMPS, type Lump } from '../src/house/plan';
import { packable, typeOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore, type Item } from '../src/items/store';
import { outOf } from '../src/player/walk';
import { carShape } from '../src/scene/carbody';
import { swing, UNITS } from '../src/scene/units';
import { boots, bootFor } from '../src/street/boots';
import { furnish } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { BODY, BOOTS, DRAWER } from '../src/tuning';
import { fitBoots, furnishStreet } from '../src/world/furnish';
import { World } from '../src/world/world';

beforeAll(async () => {
  await RAPIER.init();
});

function street(seed: number) {
  const { plan, kinds } = streetFrom(seed);
  const left = furnish(plan, kinds, seed);
  const world = new World(RAPIER, new ItemStore(), new Map(), plan, left, left.windows);
  const cars = plan.lumps.filter(({ kind }) => kind === 'car');
  return { plan, left, world, cars };
}
const bootsIn = (world: World) => world.items().filter(({ type }) => type === 'carBoot');
const inside = (world: World, { id }: Item) => world.store.inContainer(`${id}/0`);

describe('what’s in them', () => {
  it('is usually behind a lock, and always something that fits', () => {
    const seen = { locked: 0, cars: 0, shut: 0, open: 0, cans: 0, bare: 0 };
    for (let seed = 1; seed <= 300; seed++) {
      const { plan } = streetFrom(seed);
      const things = boots(plan, seed);
      const units = things.filter(({ type }) => type === 'carBoot');
      expect(units.length).toBe(plan.lumps.filter(({ kind }) => kind === 'car').length);
      for (const unit of units) {
        const found = things.filter(({ at }) => at.how === 'in' && at.unit === unit);
        seen.cars++;
        seen[unit.locked ? 'shut' : 'open'] += found.length;
        if (unit.locked) seen.locked++;
        if (unit.locked && !found.length) seen.bare++;
        for (const { type, level } of found) {
          expect(packable(type)).toBe(true);
          expect(typeOf(type).size[0]).toBeLessThan(DRAWER.width);
          if (type === 'jerrycan') {
            seen.cans++;
            expect(level?.fuel).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(seen.locked / seen.cars).toBeGreaterThan(0.72);
    expect(seen.locked / seen.cars).toBeLessThan(0.88);
    // Worth a few goes with a crowbar, and the ones that were left open have been gone through.
    expect(seen.shut / seen.locked).toBeGreaterThan(2.8);
    expect(seen.bare / seen.locked).toBeGreaterThan(0.15);
    expect(seen.bare / seen.locked).toBeLessThan(0.35);
    expect(seen.open / (seen.cars - seen.locked)).toBeLessThan(2);
    expect(seen.cans / seen.cars).toBeGreaterThan(0.1);
    expect(seen.cans / seen.cars).toBeLessThan(0.4);
  });

  it('only names things there are', () => {
    for (const { of } of [BOOTS.shut, BOOTS.open, BOOTS.shopping]) for (const type of Object.keys(of)) expect(typeOf(type as TypeKey)).toBeTruthy();
  });
});

describe('on a street', () => {
  it('is the back of its own car, and what you’re pointing at from behind it and not from beside it', () => {
    for (const seed of [3, 11, 29]) {
      const { plan, left, world, cars } = street(seed);
      furnishStreet(world, left.things);
      const made = bootsIn(world);
      expect(made.length).toBe(cars.length);
      cars.forEach((lump, i) => {
        const { x, z, yaw } = carOf(lump);
        const back = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        const boot = made.find(({ location: { at } }) => Math.hypot(at[0] - x, at[2] - z) < 0.6)!;
        expect(boot.variation).toBe(bootFor(lump));
        const planned = left.things.filter(({ type }) => type === 'carBoot')[i]!;
        expect(!!boot.locked).toBe(!!planned.locked);
        expect(inside(world, boot).length).toBe(left.things.filter(({ at }) => at.how === 'in' && at.unit === planned).length);

        const eye = new Vector3(x, footOf(lump) + 1.6, z).addScaledVector(back, 1);
        const to = new Vector3(x, footOf(lump) + 0.75, z);
        expect(world.solids.ray(eye, to.clone().sub(eye).normalize(), 2)?.id).toBe(boot.id);
        // Beside it, by the back wheel, is where the tank is.
        const side = new Vector3(back.z, 0, -back.x);
        const flank = new Vector3(x, footOf(lump) + 0.6, z).addScaledVector(back, -1.3);
        const from = flank.clone().addScaledVector(side, 1.8).setY(footOf(lump) + 1.6);
        const way = flank.clone().sub(from).normalize();
        const hit = world.solids.ray(from, way, 2.2)!;
        expect(hit.id).toBeNull();
        expect(plan.lumps[carAt(plan, from.x + way.x * hit.away, from.z + way.z * hit.away)!]).toBe(lump);
      });
    }
  });

  it('always has somewhere to stand behind it', () => {
    const stuck: string[] = [];
    for (let seed = 1; seed <= 200; seed++) {
      const { plan } = streetFrom(seed);
      const blocks = houseBlocks(plan);
      for (const lump of plan.lumps) {
        if (lump.kind !== 'car') continue;
        const { x, z, yaw } = carOf(lump);
        const spots = [0.5, 0.7].flatMap((back) => [-0.35, 0, 0.35].map((side) => [x + Math.sin(yaw) * back + Math.cos(yaw) * side, z + Math.cos(yaw) * back - Math.sin(yaw) * side] as const));
        if (!spots.some(([a, b]) => blocks.every((block) => outOf(block, a, b).away > BODY.radius))) stuck.push(`${seed}: ${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
    }
    expect(stuck).toEqual([]);
  });

  it('turns up, locked and empty, on a street that was saved before cars had any', () => {
    const { world, cars } = street(11);
    expect(bootsIn(world)).toEqual([]);
    fitBoots(world);
    const ids = bootsIn(world).map(({ id }) => id);
    expect(ids.length).toBe(cars.length);
    for (const boot of bootsIn(world)) expect([boot.locked, inside(world, boot)]).toEqual([true, []]);
    fitBoots(world);
    expect(bootsIn(world).map(({ id }) => id)).toEqual(ids);
  });

  it('is as solid as it ever was all the way round', () => {
    const [long, , wide] = LUMPS.car;
    for (const seed of [3, 11]) {
      const { plan, cars } = street(seed);
      const blocks = houseBlocks(plan, false);
      for (const { x, z, turn } of cars) {
        const [w, d] = turn ? [wide, long] : [long, wide];
        const whole = blocks.some((block) => {
          const [xs, zs] = [block.map(([a]) => a), block.map(([, b]) => b)];
          return [Math.min(...xs) - (x - w / 2), Math.max(...xs) - (x + w / 2), Math.min(...zs) - (z - d / 2), Math.max(...zs) - (z + d / 2)].every((off) => Math.abs(off) < 0.02);
        });
        expect(whole).toBe(true);
      }
    }
  });
});

describe('driving into the back of one', () => {
  it('never knocks the boot off it', () => {
    const { world, cars } = street(3);
    fitBoots(world);
    for (const car of cars) {
      const { x, z, yaw } = carOf(car);
      for (const near of [0.3, 0, -0.4]) expect(world.againstVan(0.5, { x: x + Math.sin(yaw) * near, z: z + Math.cos(yaw) * near, yaw: yaw + Math.PI })).toEqual([]);
    }
    world.free();
  });
});

describe('the lid', () => {
  it.each(CAR_STYLES)('of a %s lies flush with the car, and clears your head when it’s up', (style) => {
    const unit = UNITS.carBoot!(`${style}-${CAR_PAINTS[0]}`);
    const scene = new Group().add(unit.group);
    const { deep } = { deep: 0.6 };
    const corner = (share: number) => {
      swing(unit, share, unit.leaves.map(() => Infinity));
      scene.updateMatrixWorld(true);
      const { pivot } = unit.leaves[0]!;
      const { lid, over } = carShape(style);
      const edge = over(lid.from, 0);
      // Where the bottom edge of it is, as if it had never been hung.
      const shut = new Vector3(0, edge.y, edge.z + deep).sub(pivot.position);
      return shut.applyQuaternion(pivot.getWorldQuaternion(new Quaternion())).add(pivot.getWorldPosition(new Vector3()));
    };
    const { lid, over } = carShape(style);
    const edge = over(lid.from, 0);
    expect(corner(0).distanceTo(new Vector3(0, edge.y, edge.z + deep))).toBeLessThan(1e-6);
    expect(corner(1).y).toBeGreaterThan(style === 'saloon' ? 1.4 : 1.25);
  });

  it('comes in every kind and colour there is a car in', () => {
    const { variations } = typeOf('carBoot');
    const looks = new Set(Array.from({ length: 21 }, (_, seed) => variations[bootFor({ x: 0, z: 0, turn: 0, seed } as unknown as Lump)]!.look));
    expect(looks.size).toBe(CAR_STYLES.length * CAR_PAINTS.length);
    expect(variations.length).toBe(looks.size);
  });
});
