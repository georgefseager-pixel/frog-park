/** Walking about: where feet can go, with nothing here about thumbs or drawing. */

/** An outline seen from above: corners as x, z, bulging outwards all the way round. */
export type Block = readonly (readonly [x: number, z: number])[];

/** Something low enough to stand on. */
export type Step = { readonly outline: Block; readonly height: number };

export type Ground = {
  readonly blocks: readonly Block[];
  /** Things lying on the floor that you walk over. */
  readonly steps: readonly Step[];
  /** The floor itself, where it isn't all at 0. */
  readonly floors?: readonly Step[];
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

/** Moves a circle, sliding along whatever it meets. */
export function walkTo(ground: Ground, fromX: number, fromZ: number, toX: number, toZ: number, radius: number): { x: number; z: number } {
  // In short hops, so a long frame can't carry you through a wall.
  const hops = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / (radius * 0.6)));
  let x = fromX;
  let z = fromZ;
  for (let hop = 0; hop < hops; hop++) {
    x += (toX - fromX) / hops;
    z += (toZ - fromZ) / hops;
    // Several times, so being pushed out of one thing can't leave you inside another.
    for (let pass = 0; pass < 4; pass++) {
      let clear = true;
      for (const block of ground.blocks) {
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
  const room = (px: number, pz: number) => Math.min(...ground.blocks.map((block) => outOf(block, px, pz).away), radius);
  const left = room(x, z);
  return left < radius * 0.4 && room(fromX, fromZ) > left ? { x: fromX, z: fromZ } : { x, z };
}

export function floorAt(ground: Ground, x: number, z: number): number {
  const floors = (ground.floors ?? []).filter(({ outline }) => outOf(outline, x, z).away <= 0);
  let high = floors.length ? Math.max(...floors.map(({ height }) => height)) : 0;
  for (const { outline, height } of ground.steps) if (height > high && outOf(outline, x, z).away <= 0) high = height;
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
