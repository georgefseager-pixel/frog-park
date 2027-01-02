/**
 * Tools for bodywork: a skin made by bending an outline, seen from the side, over a width that changes along it, and ways of laying
 * glass, rubber and trim along that. `along` is metres forward from the back of whatever it is, so z is minus that.
 */
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';

export type Flat = readonly [number, number];
/** From a place on a surface, in metres each way, to where that is. `inside` is somewhere that's certainly on the inside, near a place on it. Without one, it faces backwards. */
export type Skin = ((u: number, v: number) => Vector3) & { readonly inside?: (at: Vector3) => Vector3 };

export const smooth = (a: number, b: number, t: number) => {
  const k = Math.min(Math.max((t - a) / (b - a), 0), 1);
  return k * k * (3 - 2 * k);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Point = { readonly s: number; readonly f: number; readonly y: number; readonly nf: number; readonly ny: number };
export type Line = {
  readonly points: readonly Point[];
  /** How far along it the middle of each corner is. */
  readonly marks: readonly number[];
  readonly at: (s: number) => Omit<Point, 's'>;
};

/** An outline from the side, each corner given as along, up, and how round it is, smoothed into places every few millimetres. */
export function lineOf(outline: readonly (readonly [number, number, number])[]): Line {
  const raw: [number, number][] = [];
  const at: number[] = [];
  outline.forEach(([f, y, r], i) => {
    const [before, after] = [outline[i - 1], outline[i + 1]];
    if (!before || !after) {
      at.push(raw.length);
      raw.push([f, y]);
      return;
    }
    const [ax, ay] = [before[0] - f, before[1] - y];
    const [bx, by] = [after[0] - f, after[1] - y];
    const [la, lb] = [Math.hypot(ax, ay), Math.hypot(bx, by)];
    const bend = Math.PI - Math.acos((ax * bx + ay * by) / (la * lb));
    const back = Math.min(r * Math.tan(bend / 2), la * 0.48, lb * 0.48);
    const [p, q] = [[f + (ax / la) * back, y + (ay / la) * back], [f + (bx / lb) * back, y + (by / lb) * back]] as const;
    at.push(raw.length + 8);
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      raw.push([(1 - t) ** 2 * p[0]! + 2 * t * (1 - t) * f + t * t * q[0]!, (1 - t) ** 2 * p[1]! + 2 * t * (1 - t) * y + t * t * q[1]!]);
    }
  });
  let s = 0;
  const lengths = raw.map(([f, y], i) => (i ? (s += Math.hypot(f - raw[i - 1]![0], y - raw[i - 1]![1])) : 0));
  const points: Point[] = raw.map(([f, y], i) => {
    const [a, b] = [raw[Math.max(i - 1, 0)]!, raw[Math.min(i + 1, raw.length - 1)]!];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { s: lengths[i]!, f, y, nf: -(b[1] - a[1]) / long, ny: (b[0] - a[0]) / long };
  });
  return { points, marks: at.map((i) => lengths[i]!), at: (where) => between(points, where) };
}

function between(points: readonly Point[], s: number): Omit<Point, 's'> {
  let [i, end] = [1, points.length - 1];
  while (i < end) {
    const m = (i + end) >> 1;
    if (points[m]!.s < s) i = m + 1;
    else end = m;
  }
  const [a, b] = [points[i - 1]!, points[i]!];
  const t = Math.min(Math.max((s - a.s) / Math.max(b.s - a.s, 1e-9), 0), 1);
  const [nf, ny] = [mix(a.nf, b.nf, t), mix(a.ny, b.ny, t)];
  const long = Math.hypot(nf, ny);
  return { f: mix(a.f, b.f, t), y: mix(a.y, b.y, t), nf: nf / long, ny: ny / long };
}

export type Shell = {
  /** Where the top stops and the side starts, so far round the outline. */
  readonly edgeAt: (s: number) => { readonly f: number; readonly y: number; readonly half: number; readonly flat: number; readonly round: number };
  /** The same place, as somewhere on the side. */
  readonly edgeOf: (s: number) => Flat;
  /** Half the way over the top, along the skin, from the middle to the side. */
  readonly reachAt: (s: number) => number;
  /** Over the top and down the ends: how far round the outline, and how far across along the skin. */
  readonly over: Skin;
  /** Down one side: metres along, and up. */
  readonly beside: (side: -1 | 1) => Skin;
  /** How far round the outline the edge is this far along, looking between two places. */
  readonly cutAt: (f: number, most: number, least?: number) => number;
};

/** `half` is half the width at a place on the side, `round` how round the edge between that and the top is, and `bow` how far the middle bows out. */
export function shellOf({ line, half: halfAt, round: roundAt, bow: bowAt, inside }: { readonly line: Line; readonly half: (f: number, y: number) => number; readonly round: (s: number) => number; readonly bow: (s: number) => number; readonly inside?: (at: Vector3) => Vector3 }): Shell {
  const edgeAt: Shell['edgeAt'] = (s) => {
    const { f, y, nf, ny } = line.at(s);
    const round = roundAt(s);
    const [ef, ey] = [f - nf * round, y - ny * round];
    const half = halfAt(ef, ey);
    return { f: ef, y: ey, half, flat: half - round, round };
  };
  const over = (s: number, across: number) => {
    const { f, y, nf, ny } = line.at(s);
    const { f: ef, y: ey, flat, round } = edgeAt(s);
    const [side, a] = [Math.sign(across), Math.abs(across)];
    if (a <= flat) {
      const bow = bowAt(s) * (1 - (a / flat) ** 2);
      return new Vector3(side * a, y + ny * bow, -(f + nf * bow));
    }
    const turn = (a - flat) / round;
    return new Vector3(side * (flat + round * Math.sin(turn)), ey + ny * round * Math.cos(turn), -(ef + nf * round * Math.cos(turn)));
  };
  const from = (skin: (u: number, v: number) => Vector3): Skin => (inside ? Object.assign(skin, { inside }) : skin);
  return {
    edgeAt,
    edgeOf: (s) => {
      const { f, y } = edgeAt(s);
      return [f, y];
    },
    reachAt: (s) => {
      const { flat, round } = edgeAt(s);
      return flat + (round * Math.PI) / 2;
    },
    over: from(over),
    beside: (side) => from((f, y) => new Vector3(side * halfAt(f, y), y, -f)),
    cutAt: (f, most, least = 0) => {
      let [a, b] = [least, most];
      for (let i = 0; i < 40; i++) {
        const m = (a + b) / 2;
        if (edgeAt(m).f < f) a = m;
        else b = m;
      }
      return a;
    },
  };
}

/** The way out from a surface. */
export function outward(skin: Skin, u: number, v: number): Vector3 {
  const h = 0.004;
  const n = skin(u + h, v).sub(skin(u - h, v)).cross(skin(u, v + h).sub(skin(u, v - h))).normalize();
  const at = skin(u, v);
  const middle = skin.inside?.(at) ?? at.clone().setZ(at.z - 1);
  return n.dot(at.sub(middle)) < 0 ? n.negate() : n;
}

export type Sheet = { readonly position: number[]; readonly uv: number[]; readonly index: number[] };

/** One set of shading for all of it, so there's no seam where two pieces meet. */
export function shaded(sheets: readonly Sheet[]): BufferGeometry[] {
  const key = (p: readonly number[], i: number) => `${Math.round(p[i * 3]! * 2e4)},${Math.round(p[i * 3 + 1]! * 2e4)},${Math.round(p[i * 3 + 2]! * 2e4)}`;
  const sums = new Map<string, Vector3>();
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (const { position, index } of sheets) {
    for (let t = 0; t < index.length; t += 3) {
      const [i, j, k] = [index[t]!, index[t + 1]!, index[t + 2]!];
      a.fromArray(position, i * 3);
      b.fromArray(position, j * 3).sub(a);
      c.fromArray(position, k * 3).sub(a);
      const n = b.cross(c);
      for (const corner of [i, j, k]) {
        const at = key(position, corner);
        const sum = sums.get(at);
        if (sum) sum.add(n);
        else sums.set(at, n.clone());
      }
    }
  }
  return sheets.map(({ position, uv, index }) => {
    const normal = new Float32Array(position.length);
    for (let i = 0; i < position.length / 3; i++) (sums.get(key(position, i)) ?? a.set(0, 1, 0)).clone().normalize().toArray(normal, i * 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute('normal', new BufferAttribute(normal, 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    geometry.setIndex(index);
    return geometry;
  });
}

/** Rows of points made into triangles. `flip` is for when it comes out facing the wrong way. */
export function grid(rows: readonly (readonly Vector3[])[], uvs: readonly (readonly Flat[])[], flip: boolean): Sheet {
  const sheet: Sheet = { position: [], uv: [], index: [] };
  const across = rows[0]!.length;
  rows.forEach((row, i) => row.forEach((p, j) => (sheet.position.push(p.x, p.y, p.z), sheet.uv.push(...uvs[i]![j]!))));
  for (let i = 0; i + 1 < rows.length; i++) {
    for (let j = 0; j + 1 < across; j++) {
      const [a, b, c, d] = [i * across + j, i * across + j + 1, (i + 1) * across + j, (i + 1) * across + j + 1];
      if (flip) sheet.index.push(a, c, b, b, c, d);
      else sheet.index.push(a, b, c, b, d, c);
    }
  }
  return sheet;
}

export function merged(parts: readonly BufferGeometry[]): BufferGeometry {
  const sheet: Sheet = { position: [], uv: [], index: [] };
  const normal: number[] = [];
  for (const part of parts) {
    const from = sheet.position.length / 3;
    for (const i of part.index!.array) sheet.index.push(i + from);
    for (const v of part.getAttribute('position').array) sheet.position.push(v);
    for (const v of part.getAttribute('normal').array) normal.push(v);
    for (const v of part.getAttribute('uv').array) sheet.uv.push(v);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(sheet.position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(sheet.uv), 2));
  geometry.setIndex(sheet.index);
  return geometry;
}

/** The same line with more places along it, so that it keeps to a curved surface. */
export function finer(path: readonly Flat[], closed: boolean, most = 0.11): Flat[] {
  const out: Flat[] = [];
  path.forEach(([u, v], i) => {
    out.push([u, v]);
    const next = closed ? path[(i + 1) % path.length]! : path[i + 1];
    if (!next) return;
    const count = Math.ceil(Math.hypot(next[0] - u, next[1] - v) / most - 1e-6);
    for (let k = 1; k < count; k++) out.push([mix(u, next[0], k / count), mix(v, next[1], k / count)]);
  });
  return out;
}

/** A straight line in so many pieces, and a shape with four corners. */
export const line = (from: Flat, to: Flat, count: number): Flat[] => Array.from({ length: count + 1 }, (_, i) => [from[0] + ((to[0] - from[0]) * i) / count, from[1] + ((to[1] - from[1]) * i) / count]);
export const oblong = (u0: number, u1: number, v0: number, v1: number, r: number): Flat[] => rounded([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], r);

/** An outline with its corners taken off. */
export function rounded(corners: readonly Flat[], radius: number | readonly number[], steps = 5): Flat[] {
  const out: Flat[] = [];
  corners.forEach(([x, y], i) => {
    const r = typeof radius === 'number' ? radius : radius[i]!;
    const [a, b] = [corners[(i + corners.length - 1) % corners.length]!, corners[(i + 1) % corners.length]!];
    const [ax, ay, bx, by] = [a[0] - x, a[1] - y, b[0] - x, b[1] - y];
    const [la, lb] = [Math.hypot(ax, ay), Math.hypot(bx, by)];
    const back = [Math.min(r, la * 0.49) / la, Math.min(r, lb * 0.49) / lb] as const;
    if (r < 1e-5) return void out.push([x, y]);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const [p, q] = [(1 - t) ** 2, t * t];
      out.push([x + ax * back[0] * p + bx * back[1] * q, y + ay * back[0] * p + by * back[1] * q]);
    }
  });
  return out;
}

/** Where a place on a surface is in a picture. */
type Painted = (u: number, v: number) => Flat;

/** A piece laid on a surface: `rise` is how far it stands off, and `soft` how much of it is taken up by rounding the edge over. Its UVs run 0 to 1 across it, unless told otherwise. */
export function laid(skin: Skin, shape: readonly Flat[], { rise = 0.002, soft = 0, rings = 4, base = 0, paint = undefined as Painted | undefined } = {}): BufferGeometry {
  const outline = finer(shape, true);
  const us = outline.map(([u]) => u);
  const vs = outline.map(([, v]) => v);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const [cu, cv] = [(u0 + u1) / 2, (v0 + v1) / 2];
  const steps: [number, number][] = [];
  if (soft > 0) for (let i = 0; i < 4; i++) steps.push([1 - soft * (1 - Math.cos((i / 4) * (Math.PI / 2))), base + (rise - base) * Math.sin((i / 4) * (Math.PI / 2))]);
  for (let i = 0; i < rings; i++) steps.push([(1 - soft) * (1 - i / rings), rise]);
  steps.push([0, rise]);
  const sheet: Sheet = { position: [], uv: [], index: [] };
  for (const [scale, up] of steps) {
    for (const [u, v] of scale ? outline : [[cu, cv] as const]) {
      const [a, b] = [cu + (u - cu) * scale, cv + (v - cv) * scale];
      const p = skin(a, b).addScaledVector(outward(skin, a, b), up);
      sheet.position.push(p.x, p.y, p.z);
      sheet.uv.push(...(paint ? paint(a, b) : [(a - u0) / (u1 - u0), (b - v0) / (v1 - v0)]));
    }
  }
  const n = outline.length;
  for (let r = 0; r < steps.length - 1; r++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (r === steps.length - 2) sheet.index.push(r * n + i, r * n + j, (r + 1) * n);
      else sheet.index.push(r * n + i, r * n + j, (r + 1) * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i);
    }
  }
  return faced(sheet, outward(skin, cu, cv));
}

/** Turns it the right way out, if it isn't. */
function faced(sheet: Sheet, out: Vector3): BufferGeometry {
  const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(sheet.position, sheet.index[sheet.index.length - 3 + k]! * 3)) as [Vector3, Vector3, Vector3];
  if (b.sub(a).cross(c.sub(a)).dot(out) < 0) for (let t = 0; t < sheet.index.length; t += 3) [sheet.index[t + 1], sheet.index[t + 2]] = [sheet.index[t + 2]!, sheet.index[t + 1]!];
  return shaded([sheet])[0]!;
}

/** Something long laid along a surface, like rubber round a window or the gap round a door. Flat if it has no height. */
export function along(skin: Skin, points: readonly Flat[], wide: number, high: number, { closed = false, lift = 0.0015, sides = 4, most = 0.11, paint = undefined as Painted | undefined } = {}): BufferGeometry {
  const path = finer(points, closed, most);
  const n = path.length;
  const steps = high ? sides : 1;
  const sheet: Sheet = { position: [], uv: [], index: [] };
  for (let i = 0; i < n; i++) {
    const [a, b] = [path[closed ? (i + n - 1) % n : Math.max(i - 1, 0)]!, path[closed ? (i + 1) % n : Math.min(i + 1, n - 1)]!];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [pu, pv] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
    for (let k = 0; k <= steps; k++) {
      const t = -Math.cos((k / steps) * Math.PI);
      const [u, v] = [path[i]![0] + (pu * t * wide) / 2, path[i]![1] + (pv * t * wide) / 2];
      const up = high ? high * Math.sqrt(Math.max(1 - t * t, 0)) : lift;
      const p = skin(u, v).addScaledVector(outward(skin, u, v), up);
      sheet.position.push(p.x, p.y, p.z);
      sheet.uv.push(...(paint ? paint(u, v) : [i * 0.1, k / steps]));
    }
  }
  const across = steps + 1;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const next = (i + 1) % n;
    for (let k = 0; k < steps; k++) sheet.index.push(i * across + k, next * across + k, i * across + k + 1, i * across + k + 1, next * across + k, next * across + k + 1);
  }
  const middle = path[n - 1]!;
  const out = outward(skin, middle[0], middle[1]);
  // Judged from the top of it, where it lies flat on the surface.
  const flat: Sheet = { ...sheet, index: [...sheet.index] };
  const k = Math.floor(steps / 2);
  const probe = [(n - 2) * across + k, (n - 1) * across + k, (n - 2) * across + Math.min(k + 1, steps)].map((i) => new Vector3().fromArray(sheet.position, i * 3)) as [Vector3, Vector3, Vector3];
  if (probe[1].sub(probe[0]).cross(probe[2].sub(probe[0])).dot(out) < 0) for (let t = 0; t < flat.index.length; t += 3) [flat.index[t + 1], flat.index[t + 2]] = [flat.index[t + 2]!, flat.index[t + 1]!];
  return shaded([flat])[0]!;
}

/** The same section all the way along a line seen from above, like a bumper. The section goes outwards and up, and is closed at both ends. */
export function swept(path: readonly Flat[], section: readonly Flat[]): BufferGeometry {
  const sheet: Sheet = { position: [], uv: [], index: [] };
  const [n, m] = [path.length, section.length];
  for (let i = 0; i < n; i++) {
    const [a, b] = [path[Math.max(i - 1, 0)]!, path[Math.min(i + 1, n - 1)]!];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ox, oz] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
    for (const [out, up] of section) {
      sheet.position.push(path[i]![0] + ox * out, up, path[i]![1] + oz * out);
      sheet.uv.push(path[i]![0], up);
    }
  }
  for (let i = 0; i + 1 < n; i++) {
    for (let k = 0; k < m; k++) {
      const l = (k + 1) % m;
      sheet.index.push(i * m + k, i * m + l, (i + 1) * m + k, i * m + l, (i + 1) * m + l, (i + 1) * m + k);
    }
  }
  // The ends are shaded on their own, or the edge round each would look rolled over.
  const ends: Sheet = { position: [], uv: [], index: [] };
  for (const end of [0, n - 1]) {
    const from = ends.position.length / 3;
    ends.position.push(...sheet.position.slice(end * m * 3, (end + 1) * m * 3));
    ends.uv.push(...sheet.uv.slice(end * m * 2, (end + 1) * m * 2));
    for (let k = 1; k + 1 < m; k++) ends.index.push(...(end ? [from, from + k, from + k + 1] : [from, from + k + 1, from + k]));
  }
  // Whichever way round it was drawn, the outside is the outside.
  let volume = 0;
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (const { position, index } of [sheet, ends]) {
    for (let t = 0; t < index.length; t += 3) {
      a.fromArray(position, index[t]! * 3);
      b.fromArray(position, index[t + 1]! * 3);
      c.fromArray(position, index[t + 2]! * 3);
      volume += a.dot(b.cross(c));
    }
  }
  if (volume < 0) for (const { index } of [sheet, ends]) for (let t = 0; t < index.length; t += 3) [index[t + 1], index[t + 2]] = [index[t + 2]!, index[t + 1]!];
  return merged([...shaded([sheet]), ...shaded([ends])]);
}

/** The dark there always is underneath, sun or no sun. Without it, it looks as if it's floating. */
export function shadeUnder(wide: number, long: number): Mesh {
  const [cols, rows, spill] = [48, 96, 0.5];
  const data = new Uint8Array(cols * rows * 4);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const out = (at: number, count: number, size: number) => Math.max((Math.abs((at + 0.5) / count - 0.5) * (size + spill * 2) - size / 2 + 0.22) / (spill + 0.22), 0);
      const away = Math.min(Math.hypot(out(i, cols, wide), out(j, rows, long)), 1);
      data[(j * cols + i) * 4 + 3] = 150 * (1 - away) ** 1.6;
    }
  }
  const map = new DataTexture(data, cols, rows);
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  const made = new Mesh(new PlaneGeometry(wide + spill * 2, long + spill * 2), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  made.rotation.x = -Math.PI / 2;
  made.position.y = 0.012;
  return made;
}
