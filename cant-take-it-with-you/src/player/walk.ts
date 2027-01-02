/** Walking about: where feet can go, with nothing here about thumbs or drawing. */
import { BODY, LOAD } from '../tuning';

/** An outline seen from above: corners as x, z, bulging outwards all the way round. */
export type Block = readonly (readonly [x: number, z: number])[];

/** Something low enough to stand on. A slope goes up along z, from nothing to its full height. */
export type Step = { readonly outline: Block; readonly height: number; readonly slope?: { readonly from: number; readonly to: number } };

export type Ground = {
  readonly blocks: readonly Block[];
  /** Things lying on the floor that you walk over. */
  readonly steps: readonly Step[];
  /** The floor itself, where it isn't all at 0. */
  readonly floors?: readonly Step[];
};

/** Roughly where a block is, to pass over the ones that are nowhere near. */
const bounds = new WeakMap<Block, readonly [number, number, number, number]>();
function boundsOf(block: Block): readonly [number, number, number, number] {
  let known = bounds.get(block);
  if (!known) {
    const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
    bounds.set(block, (known = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]));
  }
  return known;
}
const nearTo = (block: Block, x: number, z: number, reach: number): boolean => {
  const [x0, x1, z0, z1] = boundsOf(block);
  return x > x0 - reach && x < x1 + reach && z > z0 - reach && z < z1 + reach;
};

const middleOf = (block: Block): [number, number] => {
  let x = 0;
  let z = 0;
  for (const p of block) {
    x += p[0] / block.length;
    z += p[1] / block.length;
  }
  return [x, z];
};

/** How far a point is outside a block, and which way is out. Negative means inside it. */
export function outOf(block: Block, x: number, z: number): { away: number; nx: number; nz: number } {
  const [cx, cz] = middleOf(block);
  let near = Infinity;
  let nx = 0;
  let nz = 0;
  let within = true;
  let least = Infinity;
  let leastX = 0;
  let leastZ = 0;
  for (let i = 0; i < block.length; i++) {
    const [ax, az] = block[i]!;
    const [bx, bz] = block[(i + 1) % block.length]!;
    const ex = bx - ax;
    const ez = bz - az;
    const long = Math.hypot(ex, ez);
    if (long < 1e-6) continue;
    // Outwards is whichever side the middle isn't on, so corners can be listed either way round.
    let ox = ez / long;
    let oz = -ex / long;
    if ((cx - ax) * ox + (cz - az) * oz > 0) {
      ox = -ox;
      oz = -oz;
    }
    const out = (x - ax) * ox + (z - az) * oz;
    if (out > 0) within = false;
    if (-out < least) {
      least = -out;
      leastX = ox;
      leastZ = oz;
    }
    const t = Math.min(Math.max(((x - ax) * ex + (z - az) * ez) / (long * long), 0), 1);
    const dx = x - (ax + ex * t);
    const dz = z - (az + ez * t);
    const away = Math.hypot(dx, dz);
    if (away < near) {
      near = away;
      nx = away > 1e-6 ? dx / away : ox;
      nz = away > 1e-6 ? dz / away : oz;
    }
  }
  return within ? { away: -least, nx: leastX, nz: leastZ } : { away: near, nx, nz };
}

/** Whether a circle touches nothing. */
export const roomFor = (blocks: readonly Block[], x: number, z: number, radius: number): boolean =>
  blocks.every((block) => !nearTo(block, x, z, radius) || outOf(block, x, z).away >= radius);

/** Moves a circle, sliding along whatever it meets. */
export function walkTo(ground: Ground, fromX: number, fromZ: number, toX: number, toZ: number, radius: number): { x: number; z: number } {
  // In short hops, so a long frame can't carry you through a wall.
  const hops = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / (radius * 0.6)));
  let x = fromX;
  let z = fromZ;
  const reach = Math.hypot(toX - fromX, toZ - fromZ) + radius * 3;
  const blocks = ground.blocks.filter((block) => nearTo(block, fromX, fromZ, reach));
  for (let hop = 0; hop < hops; hop++) {
    x += (toX - fromX) / hops;
    z += (toZ - fromZ) / hops;
    // Several times, so being pushed out of one thing can't leave you inside another.
    for (let pass = 0; pass < 4; pass++) {
      let clear = true;
      for (const block of blocks) {
        const { away, nx, nz } = outOf(block, x, z);
        if (away >= radius - 1e-6) continue;
        clear = false;
        x += nx * (radius - away);
        z += nz * (radius - away);
      }
      if (clear) break;
    }
  }
  // Wedged where there isn't room to stand: better not to move at all.
  const room = (px: number, pz: number) => Math.min(...blocks.map((block) => outOf(block, px, pz).away), radius);
  const left = room(x, z);
  return left < radius * 0.4 && room(fromX, fromZ) > left ? { x: fromX, z: fromZ } : { x, z };
}

/** How fast you go with something in your arms, walking and as quick as you can, and how heavy it feels. What has a handle feels lighter, and so does anything at home. */
export function pacesWith(kilograms: number, handle = false, home = false): { readonly walk: number; readonly run: number; readonly feels: number } {
  const feels = kilograms * (handle ? LOAD.handled : 1) * (home ? LOAD.atHome : 1);
  return { walk: BODY.walkSpeed / (1 + Math.max(feels - LOAD.free, 0) / LOAD.halves), run: LOAD.run - LOAD.runLess * feels, feels };
}

export function floorAt(ground: Ground, x: number, z: number): number {
  const floors = (ground.floors ?? []).filter(({ outline }) => nearTo(outline, x, z, 0.001) && outOf(outline, x, z).away <= 0);
  const heightOf = ({ height, slope }: Step) => (slope ? height * Math.min(Math.max((z - slope.from) / (slope.to - slope.from), 0), 1) : height);
  let high = floors.length ? Math.max(...floors.map(heightOf)) : 0;
  for (const { outline, height } of ground.steps) if (height > high && nearTo(outline, x, z, 0.001) && outOf(outline, x, z).away <= 0) high = height;
  return high;
}

/** The outline of a cloud of points seen from above. */
export function outlineOf(points: readonly (readonly [number, number])[]): Block {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: typeof sorted) => {
    const out: (readonly [number, number])[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [ax, az] = out[out.length - 2]!;
        const [bx, bz] = out[out.length - 1]!;
        if ((bx - ax) * (p[1] - az) - (bz - az) * (p[0] - ax) > 1e-9) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}
