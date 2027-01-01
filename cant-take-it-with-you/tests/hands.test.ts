/** What they're beating on stops them: nothing of them comes through a door, a window or the side of the van. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { PerspectiveCamera, SkinnedMesh, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { onVan, VAN_OUT } from '../src/house/plan';
import { RAMMING } from '../src/tuning';
import { WINDOW, type Spot } from '../src/zombies/nav';
import type { Zombie } from '../src/zombies/mind';
import { houseIn, Someone, STEP, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

type Flat = { readonly x: number; readonly z: number; readonly nx: number; readonly nz: number };
/** How far the nearest bit of one is from something flat, in metres, and less than nothing if it's through it. */
function nearest(me: Someone, zombie: Zombie, face: Flat): number {
  const root = me.danger.crowd.root.children[me.horde.zombies.indexOf(zombie)]!;
  const mesh = root.children.find((each): each is SkinnedMesh => each instanceof SkinnedMesh)!;
  root.updateMatrixWorld(true);
  const at = new Vector3();
  let best = Infinity;
  for (let i = 0; i < mesh.geometry.getAttribute('position').count; i += 3) {
    mesh.localToWorld(mesh.getVertexPosition(i, at));
    best = Math.min(best, (at.x - face.x) * face.nx + (at.z - face.z) * face.nz);
  }
  return best;
}
/** Watches one beating on something from close to, and says how near it gets, blow by blow. */
function watch(me: Someone, one: Zombie, flat: () => Flat, seconds: number, driving = false): { blows: number; through: number; short: number } {
  const camera = new PerspectiveCamera(70, 1, 0.05, 60);
  camera.position.set(one.x + 1, 1.6, one.z + 1);
  camera.lookAt(one.x, 1.3, one.z);
  camera.updateMatrixWorld(true);
  let [blows, through, short, closest] = [0, Infinity, -Infinity, Infinity];
  for (let t = 0; t < seconds; t += STEP) {
    const was = one.thumps;
    if (driving) me.danger.step(STEP, { ...me.at, yaw: 0, busy: false, weapon: null, laden: false, stride: 0, pace: 0, seen: new Set([-1]), driving: 0 }, false);
    else me.step();
    me.danger.draw(STEP, camera);
    if (one.mood !== 'thump' && one.mood !== 'beat') continue;
    const near = nearest(me, one, flat());
    if (one.thumps > 1) through = Math.min(through, near);
    closest = Math.min(closest, near);
    if (one.thumps === was) continue;
    blows++;
    if (blows > 1) short = Math.max(short, closest);
    closest = Infinity;
  }
  return { blows, through, short };
}

describe('beating on things', () => {
  it('stops at a door, whichever side of it they’re on', () => {
    for (const [seed, outside] of [[7, true], [3, true], [7, false]] as const) {
      const { world, journey } = street(RAPIER, seed);
      const it = houseIn(world, 0);
      const inside = world.plan.doors.findIndex(({ kind, x, z, y = 0 }, i) => kind === 'inside' && y === 0 && i !== it.front && Math.hypot(x - it.hall.x, z - it.hall.z) < 9);
      const index = outside ? it.front : inside;
      const door = world.plan.doors[index]!;
      const off = (by: number): Spot => (door.along === 'x' ? { x: door.x, z: door.z + by } : { x: door.x + by, z: door.z });
      const me = new Someone(world, journey, off(1.6), seed);
      const from = off(-0.9);
      const one = me.meet(from.x, from.z, true);
      one.goal = { ...me.at };
      const found = watch(me, one, () => me.horde.flatBy(one)!, 9);
      const name = `${seed} ${outside ? 'front' : 'inside'}`;
      expect(found.blows, name).toBeGreaterThan(4);
      expect(found.through, name).toBeGreaterThan(-0.012);
      // And it does reach it.
      expect(found.short, name).toBeLessThan(0.05);
      world.free();
    }
  }, 40000);

  it('stops at the glass', () => {
    const { world, journey } = street(RAPIER, 7);
    const it = houseIn(world, 0);
    const index = it.windows.find((i) => world.windows.plans[i]!.climbs && world.windows.plans[i]!.y === 0 && world.windows.plans[i]!.along === 'x' && world.windows.plans[i]!.out < 0)!;
    const { x, z } = world.windows.plans[index]!;
    const me = new Someone(world, journey, { x, z: z + 1.5 }, 7);
    const one = me.meet(x, z - 0.8, true);
    one.goal = { ...me.at };
    Object.assign(one, { mood: 'thump', gate: WINDOW + index });
    const found = watch(me, one, () => me.horde.flatBy(one) ?? { x, z, nx: 0, nz: -1 }, 6);
    expect(found.blows).toBeGreaterThan(1);
    expect(found.through).toBeGreaterThan(-0.012);
    world.free();
  }, 30000);

  it('stops at the side of the van', () => {
    const { world, journey } = street(RAPIER, 7);
    const { van } = world;
    const beside = onVan(van, VAN_OUT.half + RAMMING.arm, -3.15);
    const me = new Someone(world, journey, onVan(van, 0.4, -2.95), 7);
    const one = me.meet(beside.x, beside.z, true);
    const at = onVan(van, VAN_OUT.half, -3.15);
    const found = watch(me, one, () => ({ ...at, nx: Math.cos(van.yaw), nz: -Math.sin(van.yaw) }), 7, true);
    expect(found.blows).toBeGreaterThan(3);
    expect(found.through).toBeGreaterThan(-0.012);
    expect(found.short).toBeLessThan(0.06);
    world.free();
  }, 30000);
});
