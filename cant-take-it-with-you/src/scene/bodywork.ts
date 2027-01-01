/**
 * The shape of the van's bodywork, as one skin: where any point on it is, and the tools for laying
 * glass, rubber and trim along it. `along` is metres forward from its back edge, so z is minus that.
 */
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { VAN } from '../house/plan';

export type Flat = readonly [number, number];
/** From a place on a surface, in metres each way, to where that is. */
export type Skin = (u: number, v: number) => Vector3;

const NOSE = VAN.long;
const smooth = (a: number, b: number, t: number) => {
  const k = Math.min(Math.max((t - a) / (b - a), 0), 1);
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Wheels and the arches cut round them. */
export const WHEEL = { radius: 0.33, arch: 0.405, at: [0.78, 3.63] as const, up: 0.33 } as const;
/** How low the sides come. */
const SILL = 0.31;
/** Where it's widest, and where the colour changes, which is close to it. */
const WAIST = 0.98;
export const SPLIT = 0.985;

/** The outline from the side: along, up, and how round the corner is there. */
const OUTLINE = [
  [0, 2.165, 0],
  [NOSE + 0.36, 2.17, 0.24],
  [NOSE + 1, 1.335, 0.05],
  [NOSE + 1.37, 1.212, 0.5],
  [NOSE + 1.525, 1.05, 0.15],
  [NOSE + 1.55, 0.6, 0.5],
  [NOSE + 1.52, 0.33, 0],
] as const;

type Point = { readonly s: number; readonly f: number; readonly y: number; readonly nf: number; readonly ny: number };

/** The outline with its corners rounded, every few millimetres, and where along it each corner's middle is. */
const { points: LINE, marks: MARKS } = (() => {
  const raw: [number, number][] = [];
  const at: number[] = [];
  OUTLINE.forEach(([f, y, r], i) => {
    const [before, after] = [OUTLINE[i - 1], OUTLINE[i + 1]];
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
  return { points, marks: at.map((i) => lengths[i]!) };
})();

/** How far round the outline things come: the back, the top of the screen, its foot, the lip of the bonnet, the front edge of it, and the bottom. */
export const ROUND = { back: 0, header: MARKS[1]!, foot: MARKS[2]!, lip: MARKS[3]!, edge: MARKS[4]!, chin: MARKS[5]!, end: MARKS[6]! } as const;

function onLine(s: number): Omit<Point, 's'> {
  let [i, end] = [1, LINE.length - 1];
  while (i < end) {
    const m = (i + end) >> 1;
    if (LINE[m]!.s < s) i = m + 1;
    else end = m;
  }
  const [a, b] = [LINE[i - 1]!, LINE[i]!];
  const t = Math.min(Math.max((s - a.s) / Math.max(b.s - a.s, 1e-9), 0), 1);
  const [nf, ny] = [mix(a.nf, b.nf, t), mix(a.ny, b.ny, t)];
  const long = Math.hypot(nf, ny);
  return { f: mix(a.f, b.f, t), y: mix(a.y, b.y, t), nf: nf / long, ny: ny / long };
}

/** Half its width at the side, which bellies out at the waist and leans in above it, more so round the cab. */
function halfAt(f: number, y: number): number {
  const wide = 1.068 - 0.1 * smooth(NOSE + 0.8, NOSE + 1.75, f);
  const lean = mix(0.018, 0.075, smooth(NOSE - 0.15, NOSE + 0.6, f));
  return y > WAIST ? wide - lean * ((y - WAIST) / 1.05) ** 2 : wide - 0.03 * ((WAIST - y) / 0.65) ** 2;
}

/** How round the edge is between the side and the top, and how far the middle bows out. */
const roundAt = (s: number) => mix(mix(0.135, 0.055, smooth(ROUND.header - 0.35, ROUND.header + 0.1, s)), 0.11, smooth(ROUND.foot, ROUND.lip, s));
const bowAt = (s: number) => mix(mix(0.03, 0.045, smooth(ROUND.header - 0.3, ROUND.header + 0.2, s)), 0.06, smooth(ROUND.foot, ROUND.edge, s));

/** Where the top stops and the side starts. */
function edgeAt(s: number): { f: number; y: number; half: number; flat: number; round: number } {
  const { f, y, nf, ny } = onLine(s);
  const round = roundAt(s);
  const [ef, ey] = [f - nf * round, y - ny * round];
  const half = halfAt(ef, ey);
  return { f: ef, y: ey, half, flat: half - round, round };
}

/** Half the way over the top, along the skin, from the middle to the side. */
export const reachAt = (s: number) => {
  const { flat, round } = edgeAt(s);
  return flat + (round * Math.PI) / 2;
};

/** Over the top and down the front: how far round the outline, and how far across along the skin. */
export const over: Skin = (s, across) => {
  const { f, y, nf, ny } = onLine(s);
  const { f: ef, y: ey, flat, round } = edgeAt(s);
  const [side, a] = [Math.sign(across), Math.abs(across)];
  if (a <= flat) {
    const bow = bowAt(s) * (1 - (a / flat) ** 2);
    return new Vector3(side * a, y + ny * bow, -(f + nf * bow));
  }
  const turn = (a - flat) / round;
  return new Vector3(side * (flat + round * Math.sin(turn)), ey + ny * round * Math.cos(turn), -(ef + nf * round * Math.cos(turn)));
};

/** Down one side: metres along, and up. */
export const beside = (side: -1 | 1): Skin => (f, y) => new Vector3(side * halfAt(f, y), y, -f);

/** The way out from a surface. `out` is somewhere that's certainly on the outside of it. */
function outward(skin: Skin, u: number, v: number): Vector3 {
  const h = 0.004;
  const n = skin(u + h, v).sub(skin(u - h, v)).cross(skin(u, v + h).sub(skin(u, v - h))).normalize();
  const at = skin(u, v);
  const middle = new Vector3(0, 1.1, Math.min(Math.max(at.z, -NOSE - 0.9), -0.8));
  return n.dot(at.sub(middle)) < 0 ? n.negate() : n;
}

type Sheet = { readonly position: number[]; readonly uv: number[]; readonly index: number[] };

/** One set of shading for all of it, so there's no seam where two pieces meet. */
function shaded(sheets: readonly Sheet[]): BufferGeometry[] {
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
function grid(rows: readonly (readonly Vector3[])[], uvs: readonly (readonly Flat[])[], flip: boolean): Sheet {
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

/** How high the bottom edge is, over the wheels and between them. */
function bottomAt(f: number): number {
  for (const at of WHEEL.at) {
    const off = Math.abs(f - at);
    if (off < WHEEL.arch - 0.0005) return Math.max(SILL, WHEEL.up + Math.sqrt(WHEEL.arch ** 2 - off ** 2));
  }
  return SILL;
}

/**
 * Where each part of the skin is on the one big picture of its paint: over the top across the top of it, a side in
 * the middle, and the back doors at the bottom. In pixels, `SHEET` of them each way.
 */
export const SHEET = 2048;
export const PAINT = {
  top: { x: 0, y: 300, wide: 370, tall: 250 },
  side: { x: 0, y: 620 + 2.08 * 384, each: 384 },
  door: { x: 8, y: 1356 + 2.2 * 384, each: 384, apart: 432 },
  over: (s: number, across: number): Flat => [(s * PAINT.top.wide) / SHEET, 1 - (PAINT.top.y + across * PAINT.top.tall) / SHEET],
  beside: (f: number, y: number): Flat => [(f * PAINT.side.each) / SHEET, 1 - (PAINT.side.y - y * PAINT.side.each) / SHEET],
  /** `across` is from its hinges. */
  doors: (leaf: 0 | 1, across: number, y: number): Flat => [(PAINT.door.x + leaf * PAINT.door.apart + across * PAINT.door.each) / SHEET, 1 - (PAINT.door.y - y * PAINT.door.each) / SHEET],
} as const;

export type Body = { readonly lid: BufferGeometry; readonly cab: BufferGeometry; readonly sides: BufferGeometry; /** What you see of it from the seat: the roof and pillars over you, and the bonnet. */ readonly over: BufferGeometry; readonly bonnet: BufferGeometry };

/** The whole skin, in the pieces it's drawn in: the roof of the load space, the rest of the top, and both sides. */
export function buildBody(): Body {
  // How far round each cut goes. The sides are cut at the same places, and at either edge of each arch.
  const turned = ROUND.edge + 0.085;
  const cuts: number[] = [];
  const spread = (from: number, to: number, most: number) => {
    const count = Math.ceil((to - from) / most);
    for (let i = 0; i <= count; i++) cuts.push(mix(from, to, i / count));
  };
  const roof = onLineAt(NOSE);
  spread(0, roof, 0.34);
  spread(roof, ROUND.header - 0.2, 0.12);
  spread(ROUND.header - 0.18, ROUND.header + 0.12, 0.032);
  spread(ROUND.header + 0.15, ROUND.foot - 0.06, 0.1);
  spread(ROUND.foot - 0.045, ROUND.foot + 0.045, 0.012);
  spread(ROUND.foot + 0.07, ROUND.edge - 0.1, 0.055);
  spread(ROUND.edge - 0.085, turned, 0.021);
  const arches = WHEEL.at.flatMap((at) => Array.from({ length: 21 }, (_, i) => at - WHEEL.arch * Math.cos((i / 20) * Math.PI)).flatMap((f, i) => (i === 0 ? [f - 0.0006, f + 0.0006] : i === 20 ? [f - 0.0006, f + 0.0006] : [f])));
  const exact = arches.map((f) => cutAt(f, turned));
  const keep = [...new Set(cuts.map((s) => +s.toFixed(5)))].filter((s) => s === +roof.toFixed(5) || exact.every((e) => Math.abs(e - s) > 0.009));
  const top = [...keep, ...exact].sort((a, b) => a - b);
  const down: number[] = [];
  for (let i = 1; i <= 15; i++) down.push(mix(turned, ROUND.end, i / 15));
  // One cut exactly where the colour changes, so the line goes round the corner without a step in it.
  let [above, below] = [ROUND.lip as number, ROUND.end as number];
  for (let i = 0; i < 40; i++) {
    const m = (above + below) / 2;
    if (edgeAt(m).y > SPLIT) above = m;
    else below = m;
  }
  const into = above > turned ? down : top;
  const near = into.reduce((best, s, i) => (Math.abs(s - above) < Math.abs(into[best]! - above) ? i : best), 0);
  if (into === top && near === top.length - 1) top.splice(near, 0, above);
  else into[near] = above;
  const all = [...top, ...down];

  const overRow = (s: number): [Vector3[], Flat[]] => {
    const { flat, round } = edgeAt(s);
    const offs = [-1, 1].flatMap((side) => {
      const one = [0, 0.3, 0.55, 0.75, 0.9, 1].map((t) => t * flat);
      for (let i = 1; i <= 6; i++) one.push(flat + (round * Math.PI * i) / 12);
      return side < 0 ? one.slice(1).reverse().map((v) => -v) : one;
    });
    return [offs.map((a) => over(s, a)), offs.map((a) => PAINT.over(s, a))];
  };
  const strip = (from: number, to: number) => {
    const rows = all.filter((s) => s >= from - 1e-4 && s <= to + 1e-4).map(overRow);
    return grid(rows.map(([p]) => p), rows.map(([, uv]) => uv), false);
  };

  const last = edgeAt(turned);
  const end = edgeAt(ROUND.end);
  const downs = [0, ...down.map((s) => (last.y - edgeAt(s).y) / (last.y - end.y))];
  const sides = ([-1, 1] as const).map((side) => {
    const skin = beside(side);
    const columns = top.map((s, k) => {
      const edge = edgeAt(s);
      if (k === top.length - 1) return [turned, ...down].map((each) => [edgeAt(each).f, edgeAt(each).y] as const);
      const low = bottomAt(edge.f);
      return downs.map((t) => [edge.f, mix(edge.y, low, t)] as const);
    });
    return grid(columns.map((column) => column.map(([f, y]) => skin(f, y))), columns.map((column) => column.map(([f, y]) => PAINT.beside(f, y))), side < 0);
  });
  const [lid, cab, left, right] = shaded([strip(0, roof), strip(roof, ROUND.end), ...sides]);
  const both = merged([left!, right!]);
  const join = all.find((s) => s > ROUND.foot + 0.005)!;
  const [canopy, bonnet] = shaded([strip(roof, join), strip(join, ROUND.end)]);
  return { lid: lid!, cab: cab!, sides: both, over: canopy!, bonnet: bonnet! };
}

/** How far round the outline you are when you're this far along the roof. */
function onLineAt(f: number): number {
  let [a, b] = [0, ROUND.edge];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (onLine(m).f < f) a = m;
    else b = m;
  }
  return +a.toFixed(5);
}

/** How far round the outline you are this high up the front. */
export function frontAt(y: number): number {
  let [a, b] = [ROUND.edge as number, ROUND.end as number];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (onLine(m).y > y) a = m;
    else b = m;
  }
  return a;
}

/** The edge between the top and the side, as somewhere on the side. */
export const edgeOf = (s: number): Flat => {
  const { f, y } = edgeAt(s);
  return [f, y];
};

/** And when the top of the side is this far along. */
function cutAt(f: number, most: number): number {
  let [a, b] = [0, most];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (edgeAt(m).f < f) a = m;
    else b = m;
  }
  return a;
}

function merged(parts: readonly BufferGeometry[]): BufferGeometry {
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
function finer(path: readonly Flat[], closed: boolean, most = 0.11): Flat[] {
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

/** Windows and doors on it, all measured along the skin. */
const lean = (y: number) => NOSE + 0.36 + ((2.17 - y) / 0.835) * 0.64;
export const [SCREEN_FROM, SCREEN_TO] = [ROUND.header + 0.085, ROUND.foot - 0.04];
export const SCREEN: readonly Flat[] = rounded([[SCREEN_FROM, -0.87], [SCREEN_TO, -0.935], [SCREEN_TO, 0.935], [SCREEN_FROM, 0.87]], 0.09);
export const SIDE_WINDOW: readonly Flat[] = rounded([[NOSE + 0.13, 1.405], [lean(1.405) - 0.13, 1.405], [lean(1.93) - 0.13, 1.93], [NOSE + 0.13, 1.93]], [0.05, 0.05, 0.07, 0.07]);
/** The front doors, round the top of the window and the back of the wheel. */
export const FRONT_DOOR: readonly Flat[] = (() => {
  const [, at] = WHEEL.at;
  const [back, front, r] = [NOSE + 0.035, NOSE + 0.985, WHEEL.arch + 0.04];
  const turn = Math.PI - Math.acos((front - at) / r);
  const arch: Flat[] = Array.from({ length: 12 }, (_, i) => [at + Math.cos(Math.PI - (i / 11) * turn) * r, WHEEL.up + Math.sin(Math.PI - (i / 11) * turn) * r]);
  return rounded(
    [[back, 1.985], [back, 0.37], [at - r, 0.37], ...arch, [front, 1.24], [lean(1.37) - 0.088, 1.37], [lean(1.985) - 0.088, 1.985]],
    [0.1, 0.04, 0.02, ...arch.map(() => 0), 0.1, 0.05, 0.1],
  );
})();

/** The dark band inside an arch, from the edge of the skin to `deep` from the middle. */
export function wellOver(side: -1 | 1, at: number, deep: number): BufferGeometry {
  const skin = beside(side);
  const r = WHEEL.arch - 0.001;
  const rows = Array.from({ length: 25 }, (_, i) => {
    const way = Math.PI * (1 - i / 24);
    const edge = skin(at + Math.cos(way) * r, WHEEL.up + Math.sin(way) * r);
    return [edge.clone().setX(edge.x - side * 0.002), edge.clone().setX(side * deep)];
  });
  return shaded([grid(rows, rows.map((row) => row.map((): Flat => [0, 0])), side > 0)])[0]!;
}
