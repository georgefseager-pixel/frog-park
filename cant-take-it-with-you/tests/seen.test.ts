/** Nothing that could be seen from somewhere is left out of the picture. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Matrix4, PerspectiveCamera, Sphere, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { HEIGHT, waysOf } from '../src/house/plan';
import { makeRng } from '../src/rng';
import { ALL, seenFrom, showsIn } from '../src/scene/seen';
import { street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

function camera(x: number, y: number, z: number, yaw: number, pitch: number, aspect: number) {
  const made = new PerspectiveCamera(aspect > 1 ? 56 : 76, aspect, 0.05, 80);
  made.position.set(x, y, z);
  made.rotation.set(pitch, yaw, 0, 'YXZ');
  made.updateMatrixWorld();
  return made;
}

describe('what you can see into', () => {
  it('is every room with anything in a straight line from you, and the right part of the picture', () => {
    let [met, most, rooms] = [0, 0, 0];
    for (const [seed, region] of [[3, 'suburbs'], [7, 'suburbs'], [11, 'suburbs'], [12, 'suburbs'], [21, 'suburbs'], [30, 'suburbs'], [5, 'highStreet'], [9, 'highStreet'], [17, 'highStreet'], [1, 'estate'], [2, 'estate'], [3, 'estate']] as const) {
      const { world } = street(RAPIER, seed, 1, region);
      const { plan, doors, windows } = world;
      const rng = makeRng(seed);
      // About half of them open.
      plan.doors.forEach((_, i) => {
        doors.unlock(i);
        if (rng() < 0.5) doors.force(i, { x: 0, z: 0 });
      });
      for (let t = 0; t < 3; t += 1 / 60) doors.step(1 / 60, { x: 999, z: 999 }, { x: 0, z: 0 });
      const ways = waysOf(plan);
      for (let look = 0; look < 40; look++) {
        const here = Math.floor(rng() * plan.rooms.length);
        const { x0, x1, z0, z1, y = 0 } = plan.rooms[here]!;
        const eye = { x: x0 + 0.3 + rng() * (x1 - x0 - 0.6), y: y + 1.6, z: z0 + 0.3 + rng() * (z1 - z0 - 0.6) };
        const view = camera(eye.x, eye.y, eye.z, rng() * 6.3, (rng() - 0.5) * 0.8, rng() < 0.5 ? 2.1 : 0.47);
        const region = plan.houses.findIndex(({ rooms: [from, to] }) => here >= from && here < to);
        const sight = new Matrix4().multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
        const seen = seenFrom({ plan, ways, windows: windows.plans, isOpen: (i) => doors.isOpen(i), drawn: (i) => windows.drawn(i) }, here, region, eye, sight);
        most += plan.rooms.length;
        rooms += [...seen.keys()].filter((room) => room >= 0).length;
        for (let i = 0; i < 400; i++) {
          const room = Math.floor(rng() * plan.rooms.length);
          if (room === here) continue;
          const to = plan.rooms[room]!;
          const at = new Vector3(to.x0 + 0.1 + rng() * (to.x1 - to.x0 - 0.2), (to.y ?? 0) + 0.1 + rng() * (HEIGHT - 0.3), to.z0 + 0.1 + rng() * (to.z1 - to.z0 - 0.2));
          const on = at.clone().project(view);
          if (Math.abs(on.x) > 1 || Math.abs(on.y) > 1 || on.z > 1) continue;
          const way = at.clone().sub(view.position);
          const far = way.length();
          // Only through doorways: out of one window and in at another is further than anyone could make out.
          const indoors = Array.from({ length: 60 }, (_, k) => view.position.clone().addScaledVector(way, k / 60)).every((p) => plan.houses.some(({ outer }) => p.x > outer.x0 && p.x < outer.x1 && p.z > outer.z0 && p.z < outer.z1));
          // A hand's width either side too, as there's a crack down the edge of every door.
          const aside = new Vector3(way.z, 0, -way.x).normalize();
          if (!indoors || [0, -0.03, 0.03].some((off) => world.solids.ray(view.position.clone().addScaledVector(aside, off), way.clone().divideScalar(far), far))) continue;
          met++;
          const piece = seen.get(room);
          expect(piece, `${seed}: ${here} to ${room}`).toBeDefined();
          const [a, b, c, d] = piece!;
          expect(on.x > a - 0.01 && on.x < c + 0.01 && on.y > b - 0.01 && on.y < d + 0.01, `${seed}: ${here} to ${room}, ${on.x.toFixed(2)} ${on.y.toFixed(2)} in ${piece!.map((v) => v.toFixed(2)).join()}`).toBe(true);
          expect(showsIn(new Sphere(at, 0.1), view.matrixWorldInverse, view.projectionMatrix.elements[0]!, view.projectionMatrix.elements[5]!, piece!)).toBe(true);
        }
      }
      world.free();
    }
    expect(met).toBeGreaterThan(100);
    // And most of them are left out.
    expect(rooms / most).toBeLessThan(0.3);
  }, 60000);

  it('leaves out what’s behind you, and what’s off to the side of a doorway', () => {
    const view = camera(0, 1.6, 0, 0, 0, 1);
    const shows = (x: number, y: number, z: number, r: number, piece = ALL) => showsIn(new Sphere(new Vector3(x, y, z), r), view.matrixWorldInverse, view.projectionMatrix.elements[0]!, view.projectionMatrix.elements[5]!, piece);
    expect(shows(0, 1.6, -4, 0.2)).toBe(true);
    expect(shows(0, 1.6, 4, 0.2)).toBe(false);
    expect(shows(0, 1.6, 0.1, 0.4)).toBe(true);
    expect(shows(1.5, 1.6, -4, 0.2, [-0.2, -1, 0.2, 1])).toBe(false);
    expect(shows(1.5, 1.6, -4, 1.4, [-0.2, -1, 0.2, 1])).toBe(true);
  });
});
