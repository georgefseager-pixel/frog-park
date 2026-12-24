// Small helpers for building models out of simple shapes.
import * as THREE from '../lib/three.module.min.js';

// A matrix that moves, scales and turns a shape. Turning is spin (ry) after tilt (rx).
export function mat(x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
    new THREE.Vector3(sx, sy, sz),
  );
}

// A ball of radius r at (x, y, z), optionally stretched.
export function ball(r, x, y, z, sx = 1, sy = 1, sz = 1, extra = {}) {
  return { g: new THREE.SphereGeometry(1, extra.w ?? 14, extra.h ?? 10), m: mat(x, y, z, r * sx, r * sy, r * sz), ...extra };
}

// Joins shapes into one. Each part is { g, m, color, group }: geometry, optional
// matrix, optional colour, and optional material number.
export function merge(parts) {
  const sorted = [...parts].sort((a, b) => (a.group ?? 0) - (b.group ?? 0));
  let nv = 0, ni = 0;
  for (const p of sorted) {
    nv += p.g.attributes.position.count;
    ni += p.g.index ? p.g.index.count : p.g.attributes.position.count;
  }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3);
  const useColor = sorted.some((p) => p.color !== undefined);
  const useGroups = sorted.some((p) => p.group !== undefined);
  const col = useColor ? new Float32Array(nv * 3) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const out = new THREE.BufferGeometry();
  const v = new THREE.Vector3(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  let vo = 0, io = 0, groupStart = 0, group = sorted[0]?.group ?? 0;
  for (const p of sorted) {
    const pa = p.g.attributes.position, na = p.g.attributes.normal;
    const pg = p.group ?? 0;
    if (useGroups && pg !== group) {
      out.addGroup(groupStart, io - groupStart, group);
      groupStart = io;
      group = pg;
    }
    if (p.m) n3.getNormalMatrix(p.m);
    c.set(p.color ?? 0xffffff);
    for (let i = 0; i < pa.count; i++) {
      const j = (vo + i) * 3;
      v.fromBufferAttribute(pa, i);
      if (p.m) v.applyMatrix4(p.m);
      pos[j] = v.x; pos[j + 1] = v.y; pos[j + 2] = v.z;
      v.fromBufferAttribute(na, i);
      if (p.m) v.applyMatrix3(n3).normalize();
      nor[j] = v.x; nor[j + 1] = v.y; nor[j + 2] = v.z;
      if (col) { col[j] = c.r; col[j + 1] = c.g; col[j + 2] = c.b; }
    }
    if (p.g.index) for (let i = 0; i < p.g.index.count; i++) idx[io++] = p.g.index.getX(i) + vo;
    else for (let i = 0; i < pa.count; i++) idx[io++] = vo + i;
    vo += pa.count;
  }
  if (useGroups) out.addGroup(groupStart, io - groupStart, group);
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// A flat outline lying on the ground at the given height, facing up.
// The outline's (x, y) are meadow coordinates.
export function flat(shape, height, curveSegments = 12) {
  const g = new THREE.ShapeGeometry(shape, curveSegments);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, p.getX(i), height, p.getY(i));
    n.setXYZ(i, 0, 1, 0);
  }
  const idx = g.index.array;
  for (let i = 0; i < idx.length; i += 3) {
    const t = idx[i + 1];
    idx[i + 1] = idx[i + 2];
    idx[i + 2] = t;
  }
  return g;
}

export function outline(points) {
  return new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, p.y)));
}

// A rounded lump: a stretched ball with smooth bumps swelling out of it, so
// features blend into the surface instead of sitting on top of it.
//   bumps  [{ x, y, z, amp, sigma or width }]: direction, height (as a fraction) and spread (radians)
//   shape  (point, direction) => void, for any further bending of the surface
//   paint  (direction) => [skin, belly, dark, pink], how much of each colour is there
export function blob({ rx, ry, rz, w = 32, h = 22, bumps = [], shape, paint }) {
  const g = new THREE.SphereGeometry(1, w, h);
  const pos = g.attributes.position, nor = g.attributes.normal;
  for (const b of bumps) {
    const l = Math.hypot(b.x, b.y, b.z);
    b.x /= l; b.y /= l; b.z /= l;
  }
  const surf = (d, out) => {
    let r = 1;
    for (const b of bumps) {
      const th = Math.acos(Math.max(-1, Math.min(1, d.x * b.x + d.y * b.y + d.z * b.z)));
      if (b.width) {
        // A nub: a rounded dome with a definite edge that still blends in at its base.
        if (th < b.width) r += b.amp * (1 - (th / b.width) ** 2) ** 2;
      } else {
        r += b.amp * Math.exp(-(th * th) / (2 * b.sigma * b.sigma));
      }
    }
    out.set(d.x * rx * r, d.y * ry * r, d.z * rz * r);
    if (shape) shape(out, d);
    return out;
  };
  const d = new THREE.Vector3(), p = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), q = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const weights = paint ? new Float32Array(pos.count * 4) : null;
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    surf(d, p);
    // The surface normal, found by stepping a little way in two directions.
    t1.crossVectors(d, Math.abs(d.y) < 0.9 ? Y : X).normalize();
    t2.crossVectors(d, t1);
    surf(q.copy(d).addScaledVector(t1, 0.02).normalize(), a).sub(p);
    surf(q.copy(d).addScaledVector(t2, 0.02).normalize(), b).sub(p);
    a.cross(b).normalize();
    if (a.dot(d) < 0) a.negate();
    pos.setXYZ(i, p.x, p.y, p.z);
    nor.setXYZ(i, a.x, a.y, a.z);
    if (weights) weights.set(paint(d), i * 4);
  }
  g.deleteAttribute('uv');
  g.userData.weights = weights;
  g.userData.surf = surf;
  return g;
}

// A copy of a painted lump in one frog's colours. The shape itself is shared.
export function tinted(geo, palette) {
  const out = new THREE.BufferGeometry();
  // Attributes of its own over the same numbers, so disposing this copy never frees
  // buffers that other copies of the shape are still drawing with.
  const own = (a) => new THREE.BufferAttribute(a.array, a.itemSize, a.normalized);
  out.setAttribute('position', own(geo.attributes.position));
  out.setAttribute('normal', own(geo.attributes.normal));
  if (geo.index) out.setIndex(own(geo.index));
  const w = geo.userData.weights, n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let r = 0, g = 0, b = 0, sum = 0;
    for (let k = 0; k < 4; k++) {
      const x = w[i * 4 + k];
      r += palette[k].r * x; g += palette[k].g * x; b += palette[k].b * x; sum += x;
    }
    col[i * 3] = r / sum; col[i * 3 + 1] = g / sum; col[i * 3 + 2] = b / sum;
  }
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.boundingSphere = geo.boundingSphere ?? (geo.computeBoundingSphere(), geo.boundingSphere);
  return out;
}

// A bendy tube for an arm or leg, closed with a rounded cap at each end so there is
// never a hole to see into. Its shape is recalculated every frame.
const CAP = Math.SQRT1_2;
export class Tube {
  constructor(material, rings = 7, sides = 9) {
    this.rings = rings;
    this.sides = sides;
    // Two extra rings at each end make the caps.
    const total = rings + 4, n = total * sides;
    this.pos = new Float32Array(n * 3);
    this.nor = new Float32Array(n * 3);
    const idx = [];
    for (let i = 0; i < total - 1; i++) {
      for (let j = 0; j < sides; j++) {
        const a = i * sides + j, b = i * sides + ((j + 1) % sides), c = a + sides, d = b + sides;
        idx.push(a, b, c, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.end = [0, 0, 1];
  }

  // Curves from s to e, pulled towards c. `ref` is any direction not along the tube.
  // The direction the tube is heading at its far end is left in `this.end`.
  // `endCap` flattens the far cap, for an end that is buried in something thin.
  bend(s, c, e, r0, r1, ref, endCap = 1) {
    const { rings, sides, pos, nor } = this;
    const total = rings + 4;
    let tx = 0, ty = 0, tz = 1;
    for (let i = 0; i < total; i++) {
      // Where along the tube this ring is, how far it is pushed out past the end
      // (as a share of the radius), and how much it has shrunk towards the cap's tip.
      const m = i - 2;
      const t = Math.min(1, Math.max(0, m / (rings - 1)));
      let out = 0, shrink = 1;
      if (m < 0) { out = m === -2 ? -1 : -CAP; shrink = m === -2 ? 0 : CAP; }
      else if (m > rings - 1) { out = (m === rings + 1 ? 1 : CAP) * endCap; shrink = m === rings + 1 ? 0 : CAP; }
      const u = 1 - t;
      let px = u * u * s[0] + 2 * u * t * c[0] + t * t * e[0];
      let py = u * u * s[1] + 2 * u * t * c[1] + t * t * e[1];
      let pz = u * u * s[2] + 2 * u * t * c[2] + t * t * e[2];
      const dx = u * (c[0] - s[0]) + t * (e[0] - c[0]);
      const dy = u * (c[1] - s[1]) + t * (e[1] - c[1]);
      const dz = u * (c[2] - s[2]) + t * (e[2] - c[2]);
      let l = Math.hypot(dx, dy, dz);
      if (l > 1e-6) { tx = dx / l; ty = dy / l; tz = dz / l; }
      // Two directions square to the tube.
      let xx = ref[1] * tz - ref[2] * ty, xy = ref[2] * tx - ref[0] * tz, xz = ref[0] * ty - ref[1] * tx;
      l = Math.hypot(xx, xy, xz);
      if (l < 0.05) { xx = ty; xy = -tx; xz = 0; l = Math.hypot(xx, xy, xz) || 1; }
      xx /= l; xy /= l; xz /= l;
      const yx = ty * xz - tz * xy, yy = tz * xx - tx * xz, yz = tx * xy - ty * xx;
      // A slight swell in the middle keeps it soft-looking.
      const full = (r0 + (r1 - r0) * t) * (1 + 0.1 * Math.sin(Math.PI * t));
      const r = full * shrink;
      px += tx * out * full; py += ty * out * full; pz += tz * out * full;
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = xx * ca + yx * sa, ny = xy * ca + yy * sa, nz = xz * ca + yz * sa;
        const k = (i * sides + j) * 3;
        pos[k] = px + nx * r; pos[k + 1] = py + ny * r; pos[k + 2] = pz + nz * r;
        nor[k] = nx * shrink + tx * out; nor[k + 1] = ny * shrink + ty * out; nor[k + 2] = nz * shrink + tz * out;
      }
    }
    this.end[0] = tx; this.end[1] = ty; this.end[2] = tz;
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.normal.needsUpdate = true;
  }
}

// ---- shapes that buildings are made of ----

export const TAU = Math.PI * 2;

export const cyl = (rt, rb, h, x, y, z, color, seg = 16, rx = 0, ry = 0, rz = 0, group) => (
  { g: new THREE.CylinderGeometry(rt, rb, h, seg), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color, group }
);
export const box = (w, h, d, x, y, z, color, ry = 0, rx = 0, rz = 0) => (
  { g: new THREE.BoxGeometry(w, h, d), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color }
);
export const dome = (rx, ry, x, y, z, color, seg = 24) => (
  { g: new THREE.SphereGeometry(1, seg, 12, 0, TAU, 0, Math.PI / 2), m: mat(x, y, z, rx, ry, rx), color }
);
export const lump = (r, x, y, z, sx, sy, sz, color) => ball(r, x, y, z, sx, sy, sz, { color, w: 10, h: 7 });

// A round window on a round wall: at angle `a` round from the front, `r` out from the middle, `y` up.
export function porthole(parts, a, r, y, size, frame) {
  const x = Math.sin(a) * r, z = Math.cos(a) * r;
  parts.push(cyl(size + 2.6, size + 2.6, 3, x, y, z, frame, 16, Math.PI / 2, a));
  parts.push(cyl(size, size, 4.4, x, y, z, 0xffffff, 16, Math.PI / 2, a, 0, 1));
}

// An arched door on the front of a round wall.
export function doorway(parts, r, w, h, color, knob = 0xffd84a) {
  parts.push(box(w, h - w / 2, 6, 0, (h - w / 2) / 2, r, color));
  parts.push(cyl(w / 2, w / 2, 6, 0, h - w / 2, r, color, 16, Math.PI / 2));
  parts.push(lump(1.9, w * 0.26, h * 0.42, r + 3.4, 1, 1, 1, knob));
}
