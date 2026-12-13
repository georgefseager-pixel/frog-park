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
