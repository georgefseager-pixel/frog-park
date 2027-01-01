/** The shape of something seen from above: how high its top and underside are, square by square. */
export type Profile = {
  readonly cell: number;
  readonly nx: number;
  readonly nz: number;
  /** -Infinity where there's nothing. */
  readonly top: Float32Array;
  readonly bottom: Float32Array;
  /** The same, grown by a square each way, so thin ends and edges still count when things are stacked. */
  readonly high: Float32Array;
  readonly low: Float32Array;
  /** Half extents, and the radius that covers everything. */
  readonly halfX: number;
  readonly halfZ: number;
  readonly radius: number;
  /** How tall it is, and where its weight is: roughly the middle of what's there. */
  readonly tall: number;
  readonly weightX: number;
  readonly weightZ: number;
};

/** Reads a profile off a mesh, so a new item needs no hand-drawn outline. Positions are x, y, z triples. */
export function profileOf(positions: ArrayLike<number>, index: ArrayLike<number> | null, cell = 0.006): Profile {
  let halfX = 0;
  let halfZ = 0;
  for (let i = 0; i < positions.length; i += 3) {
    halfX = Math.max(halfX, Math.abs(positions[i]!));
    halfZ = Math.max(halfZ, Math.abs(positions[i + 2]!));
  }
  // With a square to spare all round, to grow into.
  const nx = Math.max(1, Math.ceil((halfX * 2) / cell)) + 2;
  const nz = Math.max(1, Math.ceil((halfZ * 2) / cell)) + 2;
  const top = new Float32Array(nx * nz).fill(-Infinity);
  const bottom = new Float32Array(nx * nz).fill(Infinity);
  const mark = (col: number, row: number, y: number) => {
    const at = Math.min(Math.max(row, 0), nz - 1) * nx + Math.min(Math.max(col, 0), nx - 1);
    top[at] = Math.max(top[at]!, y);
    bottom[at] = Math.min(bottom[at]!, y);
  };
  const colOf = (x: number) => x / cell + nx / 2;
  const rowOf = (z: number) => z / cell + nz / 2;

  const count = index ? index.length : positions.length / 3;
  for (let t = 0; t < count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (index ? index[t + k]! : t + k) * 3) as [number, number, number];
    const ax = colOf(positions[a]!);
    const az = rowOf(positions[a + 2]!);
    const bx = colOf(positions[b]!);
    const bz = rowOf(positions[b + 2]!);
    const cx = colOf(positions[c]!);
    const cz = rowOf(positions[c + 2]!);
    const ay = positions[a + 1]!;
    const by = positions[b + 1]!;
    const cy = positions[c + 1]!;
    // Corners too, or anything thinner than a square would vanish.
    mark(Math.floor(ax), Math.floor(az), ay);
    mark(Math.floor(bx), Math.floor(bz), by);
    mark(Math.floor(cx), Math.floor(cz), cy);
    const area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    if (Math.abs(area) < 1e-6) continue;
    for (let row = Math.floor(Math.min(az, bz, cz)); row <= Math.max(az, bz, cz); row++) {
      for (let col = Math.floor(Math.min(ax, bx, cx)); col <= Math.max(ax, bx, cx); col++) {
        const x = col + 0.5;
        const z = row + 0.5;
        const v = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / area;
        const w = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / area;
        if (v >= -0.001 && w >= -0.001 && v + w <= 1.001) mark(col, row, ay + (by - ay) * v + (cy - ay) * w);
      }
    }
  }
  const high = new Float32Array(nx * nz).fill(-Infinity);
  const low = new Float32Array(nx * nz).fill(Infinity);
  for (let row = 0; row < nz; row++) {
    for (let col = 0; col < nx; col++) {
      const at = row * nx + col;
      for (let r = Math.max(row - 1, 0); r <= Math.min(row + 1, nz - 1); r++) {
        for (let c = Math.max(col - 1, 0); c <= Math.min(col + 1, nx - 1); c++) {
          high[at] = Math.max(high[at]!, top[r * nx + c]!);
          low[at] = Math.min(low[at]!, bottom[r * nx + c]!);
        }
      }
    }
  }
  let [tall, sumX, sumZ, squares] = [0, 0, 0, 0];
  for (let at = 0; at < top.length; at++) {
    if (top[at] === -Infinity) continue;
    tall = Math.max(tall, top[at]!);
    sumX += ((at % nx) + 0.5 - nx / 2) * cell;
    sumZ += (Math.floor(at / nx) + 0.5 - nz / 2) * cell;
    squares++;
  }
  return { cell, nx, nz, top, bottom, high, low, halfX, halfZ, radius: Math.hypot(halfX, halfZ), tall, weightX: sumX / Math.max(squares, 1), weightZ: sumZ / Math.max(squares, 1) };
}
