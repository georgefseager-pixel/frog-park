/** Walking about: where feet can go, with nothing here about thumbs or drawing. */
export type Block = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };

/** Something low enough to stand on, turned about its middle. */
export type Step = {
  readonly x: number;
  readonly z: number;
  readonly halfX: number;
  readonly halfZ: number;
  readonly angle: number;
  readonly height: number;
};

export type Ground = { readonly inside: Block; readonly blocks: readonly Block[]; readonly steps: readonly Step[] };

/** Moves a circle, sliding along whatever it meets. */
export function walkTo(ground: Ground, x: number, z: number, radius: number): { x: number; z: number } {
  // Twice, so being pushed out of one thing can't leave you inside another.
  for (let pass = 0; pass < 2; pass++) {
    for (const block of ground.blocks) {
      const nearX = Math.min(Math.max(x, block.x0), block.x1);
      const nearZ = Math.min(Math.max(z, block.z0), block.z1);
      const dx = x - nearX;
      const dz = z - nearZ;
      const away = Math.hypot(dx, dz);
      if (away >= radius) continue;
      if (away > 1e-6) {
        x = nearX + (dx / away) * radius;
        z = nearZ + (dz / away) * radius;
        continue;
      }
      // Right inside it: leave by the shortest way.
      const ways = [x - block.x0, block.x1 - x, z - block.z0, block.z1 - z];
      const shortest = ways.indexOf(Math.min(...ways));
      if (shortest === 0) x = block.x0 - radius;
      if (shortest === 1) x = block.x1 + radius;
      if (shortest === 2) z = block.z0 - radius;
      if (shortest === 3) z = block.z1 + radius;
    }
    x = Math.min(Math.max(x, ground.inside.x0 + radius), ground.inside.x1 - radius);
    z = Math.min(Math.max(z, ground.inside.z0 + radius), ground.inside.z1 - radius);
  }
  return { x, z };
}

export function floorAt(ground: Ground, x: number, z: number): number {
  let high = 0;
  for (const step of ground.steps) {
    const dx = x - step.x;
    const dz = z - step.z;
    const lx = dx * Math.cos(step.angle) - dz * Math.sin(step.angle);
    const lz = dx * Math.sin(step.angle) + dz * Math.cos(step.angle);
    if (Math.abs(lx) < step.halfX && Math.abs(lz) < step.halfZ) high = Math.max(high, step.height);
  }
  return high;
}
