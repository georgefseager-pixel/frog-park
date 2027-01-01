/** Stairs: a carpeted flight with a banister, boxed in underneath, and the rail round the hole at the top. */
import { Group, type Material, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { wood } from '../art/surfaces';
import { climbAt, HEIGHT, RAIL, STEPS, STOREY, treadsOf, wellOf, type RoomPlan, type StairPlan } from '../house/plan';
import { box, brass, gloss, paintwork } from './kit';
import { carpet } from './outdoors';

const RISE = STOREY / STEPS;
/** Where the banister's posts and rail run, from the edge of the steps. */
const LINE = RAIL.thick / 2;
const SPINDLE = 0.028;

/** Along z, tilted to follow the stairs: from one end to the other, by the middle of each. */
function slope(x: number, a: readonly [z: number, y: number], b: readonly [z: number, y: number], wide: number, tall: number, material: Material): Mesh {
  const [dz, dy] = [b[0] - a[0], b[1] - a[1]];
  const mesh = box([wide, tall, Math.hypot(dz, dy)], [x, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], material);
  mesh.rotation.x = -Math.atan2(dy, dz);
  return mesh;
}

function newel(x: number, z: number, foot: number, high: number): Group {
  const group = new Group();
  const cap = new Mesh(new SphereGeometry(0.052, 18, 12), paintwork);
  cap.position.set(x, foot + high + 0.05, z);
  cap.castShadow = true;
  group.add(box([0.085, high, 0.085], [x, foot + high / 2, z], paintwork), box([0.11, 0.025, 0.11], [x, foot + high + 0.008, z], paintwork), cap);
  return group;
}

/** A runner up the middle of each step, in whatever's on the floor. */
function runnerOf({ floorTint }: RoomPlan): MeshStandardMaterial {
  return new MeshStandardMaterial({ map: carpet(), roughness: 1, color: floorTint ?? '#ffffff' });
}

/** Everything you see of it from downstairs. */
export function flight(stair: StairPlan, room: RoomPlan, paper: Material): Group {
  const group = new Group();
  const { x0, x1, from, to, open } = stair;
  const way = Math.sign(to - from);
  const deep = Math.abs(to - from) / (STEPS - 1);
  const edge = open > 0 ? x1 : x0;
  const wall = open > 0 ? x0 : x1;
  const rail = edge + open * LINE;
  const outer = edge + open * RAIL.thick;
  const middle = (x0 + x1) / 2;
  const wide = x1 - x0;
  const runner = runnerOf(room);
  const strip = wide - 0.24;
  const shaded = gloss('#c9c3b1');

  treadsOf(stair).forEach(({ a, b, height }, i) => {
    const front = way > 0 ? a : b;
    const mid = (a + b) / 2;
    // The step itself, its front edge a little proud, and the carpet over both.
    group.add(
      box([wide + RAIL.thick + 0.012, 0.032, deep + 0.022], [(wall + outer + open * 0.012) / 2, height - 0.016, mid - way * 0.011], paintwork),
      box([wide + RAIL.thick - 0.003, RISE - 0.026, 0.018], [(wall + outer - open * 0.003) / 2, height - 0.018 - RISE / 2, front + way * 0.0115], shaded),
      box([strip, 0.012, deep + 0.027], [middle, height + 0.003, mid - way * 0.0165], runner),
      box([strip, RISE - 0.006, 0.01], [middle, height - RISE / 2 - 0.004, front + way * 0.001], runner),
      box([strip + 0.07, 0.009, 0.009], [middle, height - RISE + 0.015, front - way * 0.007], brass),
    );
    // Boxed in below, flush with the wall under the banister.
    group.add(box([0.02, height - 0.03, deep], [outer - open * 0.01, (height - 0.03) / 2, mid], paintwork));
    for (const off of [0.25, 0.75]) {
      const z = a + deep * off;
      const top = climbAt({ from, to }, z) + RAIL.high - 0.02;
      if (top > HEIGHT) continue;
      group.add(box([SPINDLE, top - height, SPINDLE], [rail, (top + height) / 2, z], paintwork));
    }
    if (i % 2 === 0) group.add(box([0.006, Math.max(height - 0.17, 0.05), 0.012], [outer + open * 0.002, 0.13 + Math.max(height - 0.17, 0.05) / 2, a + 0.006], shaded));
  });
  // The last step up is the edge of the landing.
  const top = to - way * 0.009;
  group.add(
    box([wide + RAIL.thick, RISE, 0.018], [(wall + outer) / 2, STOREY - RISE / 2, top], shaded),
    box([strip, RISE, 0.01], [middle, STOREY - RISE / 2, top - way * 0.012], runner),
  );
  // Skirting along the bottom of the box, and round its back, which goes up to the ceiling.
  group.add(box([0.02, 0.13, Math.abs(to - from)], [outer + open * 0.008, 0.065, (from + to) / 2], paintwork));
  group.add(box([wide + RAIL.thick, HEIGHT, 0.02], [(wall + outer) / 2, HEIGHT / 2, to + way * 0.013], paper, room));
  group.add(box([wide + RAIL.thick, 0.13, 0.016], [(wall + outer) / 2, 0.065, to + way * 0.028], paintwork));

  // Where the handrail meets the ceiling.
  const start: [number, number] = [from - way * 0.05, climbAt(stair, from - way * 0.05) + RAIL.high];
  const steep = STOREY / (Math.abs(to - from) + 0.15);
  const reach = (HEIGHT - 0.02 - start[1]) / steep;
  const end: [number, number] = [start[0] + way * reach, HEIGHT - 0.02];
  const oak = wood('oak');
  group.add(slope(rail, start, end, 0.06, 0.05, oak), newel(rail, from - way * 0.06, 0, 1.02));
  // And a handrail's worth of string up the wall side.
  const climb = (z: number) => climbAt(stair, z) + 0.1;
  group.add(slope(wall + open * 0.01, [from, climb(from)], [to, climb(to)], 0.02, 0.24, paintwork));
  return group;
}

/** The hole it comes up through: what lines it, and the rail round it. Measured from the floor upstairs. */
export function gallery(stair: StairPlan, room: RoomPlan, paper: Material): Group {
  const group = new Group();
  const { from, to, open } = stair;
  const way = Math.sign(to - from);
  const { x0, x1, z0, z1 } = wellOf(stair);
  const deep = STOREY - HEIGHT;
  const edge = open > 0 ? x1 : x0;
  const wall = open > 0 ? x0 : x1;
  const back = from - way * RAIL.thick;
  const rail = edge + open * LINE;
  const long = z1 - z0;
  const mid = (z0 + z1) / 2;
  // Between one floor and the next: paper up the wall, and boards on the sides you can walk round.
  group.add(
    box([0.02, deep + 0.004, long], [wall - open * 0.008, -deep / 2, mid], paper, room),
    box([0.02, deep + 0.006, long - 0.006], [edge + open * 0.007, -deep / 2 - 0.003, mid], paintwork),
    box([x1 - x0, deep + 0.006, 0.02], [(x0 + x1) / 2, -deep / 2 - 0.003, from - way * 0.007], paintwork),
  );
  // A lip for the floor to finish against.
  group.add(box([RAIL.thick + 0.02, 0.022, long + RAIL.thick], [rail, 0.011, (back + to) / 2], paintwork), box([x1 - x0, 0.022, RAIL.thick + 0.02], [(x0 + x1) / 2, 0.011, (from + back) / 2], paintwork));
  const oak = wood('oak');
  const across = from - (way * RAIL.thick) / 2;
  const high = RAIL.high;
  group.add(box([0.06, 0.05, long + 0.016], [rail, high - 0.025, (across + to) / 2], oak), box([x1 - x0 + 0.02, 0.05, 0.06], [(x0 + x1) / 2, high - 0.025, across], oak));
  const spindle = (x: number, z: number) => group.add(box([SPINDLE, high - 0.06, SPINDLE], [x, (high - 0.05) / 2 + 0.01, z], paintwork));
  const many = Math.round(long / 0.125);
  for (let i = 1; i < many; i++) spindle(rail, across + (way * i * long) / many);
  const few = Math.round((x1 - x0) / 0.125);
  for (let i = 1; i < few; i++) spindle(x0 + (i * (x1 - x0)) / few, across);
  group.add(newel(rail, across, 0, high + 0.06), newel(rail, to - way * 0.045, 0, high + 0.06));
  return group;
}

