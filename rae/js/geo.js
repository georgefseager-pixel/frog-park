// Small geometry and texture helpers for building the level from map data.
// Map space: x = east, y = north (metres). Game space: x = east, z = -north.
import * as THREE from 'three';

// Collects triangles with positions, colours and UVs, then makes one mesh.
export class Builder {
  constructor() { this.pos = []; this.col = []; this.uv = []; this.idx = []; }
  get count() { return this.pos.length / 3; }
  vert(x, y, z, c, u = 0, v = 0) {
    this.pos.push(x, y, z); this.col.push(c.r, c.g, c.b); this.uv.push(u, v);
    return this.pos.length / 3 - 1;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
  // axis-aligned box centred at (x, y, z), optionally turned about Y
  box(x, y, z, sx, sy, sz, c, rotY = 0, top = null) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2, cs = Math.cos(rotY), sn = Math.sin(rotY);
    const P = (px, py, pz, col) => this.vert(x + px * cs + pz * sn, y + py, z - px * sn + pz * cs, col);
    const faces = [
      [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]],
      [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]],
      [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]],
      [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]],
      [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]],
      [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]],
    ];
    faces.forEach((f, i) => { const col = i === 4 && top ? top : c; const v = f.map(p => P(p[0], p[1], p[2], col)); this.quad(v[0], v[1], v[2], v[3]); });
  }
  // upright cylinder (or cone when r1 = 0), base at y
  cyl(x, y, z, r0, r1, h, c, seg = 10, capTop = true) {
    const base = this.count;
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      this.vert(x + cs * r0, y, z + sn * r0, c); this.vert(x + cs * r1, y + h, z + sn * r1, c);
    }
    for (let i = 0; i < seg; i++) { const a = base + i * 2, b = base + ((i + 1) % seg) * 2; this.quad(a, a + 1, b + 1, b); }
    if (capTop && r1 > 0) { const cidx = this.vert(x, y + h, z, c); for (let i = 0; i < seg; i++) this.tri(cidx, base + ((i + 1) % seg) * 2 + 1, base + i * 2 + 1); }
  }
  // squashed ball
  blob(x, y, z, rx, ry, rz, c, seg = 8, rings = 5) {
    const base = this.count;
    for (let j = 0; j <= rings; j++) {
      const t = j / rings * Math.PI, sy = Math.cos(t), sr = Math.sin(t);
      for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; this.vert(x + Math.cos(a) * sr * rx, y + sy * ry, z + Math.sin(a) * sr * rz, c); }
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = base + j * seg + i, b = base + j * seg + (i + 1) % seg;
      this.quad(a, b, b + seg, a + seg);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    return g;
  }
  mesh(material) { return new THREE.Mesh(this.geometry(), material); }
}

export const C = hex => new THREE.Color(hex);

// Deterministic 0..1 from anything.
export function hash(n) {
  let h = 2166136261;
  const s = String(n);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 100000) / 100000;
}

export function polyArea(p) {   // signed, map space
  let a = 0;
  for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; }
  return a / 2;
}
export function centroid(p) { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; }
export function pointInPoly(x, y, p) {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
  }
  return inside;
}
// Closest point on segment a-b to p. Returns { t, x, y, d }.
export function nearestOnSeg(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2));
  const x = a[0] + dx * t, y = a[1] + dy * t;
  return { t, x, y, d: Math.hypot(px - x, py - y) };
}

// Flat polygon (map-space points) at height h.
export function addPoly(b, pts, h, c, uvScale = 0) {
  const contour = pts.map(p => new THREE.Vector2(p[0], p[1]));
  if (THREE.ShapeUtils.isClockWise(contour)) contour.reverse();
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const base = b.count;
  for (const p of contour) b.vert(p.x, h, -p.y, c, p.x * uvScale, p.y * uvScale);
  for (const t of tris) b.tri(base + t[0], base + t[1], base + t[2]);
}

// Flat ribbon along a polyline (map-space points).
export function addRibbon(b, pts, width, h, c, caps = true) {
  const n = pts.length, hw = width / 2, base = b.count;
  let run = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], d = pts[Math.min(n - 1, i + 1)];
    let tx = d[0] - a[0], ty = d[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = -ty, ny = tx;
    if (i) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    b.vert(pts[i][0] + nx * hw, h, -(pts[i][1] + ny * hw), c, 0, run);
    b.vert(pts[i][0] - nx * hw, h, -(pts[i][1] - ny * hw), c, 1, run);
  }
  for (let i = 0; i < n - 1; i++) { const k = base + i * 2; b.quad(k, k + 1, k + 3, k + 2); }
  if (caps) for (const p of [pts[0], pts[n - 1]]) addDisc(b, p[0], p[1], hw, h, c);
}
export function addDisc(b, x, y, r, h, c, seg = 10) {
  const ctr = b.vert(x, h, -y, c), base = b.count;
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; b.vert(x + Math.cos(a) * r, h, -(y + Math.sin(a) * r), c); }
  for (let i = 0; i < seg; i++) b.tri(ctr, base + i, base + (i + 1) % seg);
}

// Walls of a polygon from y0 to y1. uScale: metres per texture tile along the wall; vScale: metres per tile up it.
export function addWalls(b, pts, y0, y1, c, uScale = 1, vScale = 1, vOffset = 0, uUnit = 1) {
  const ccw = polyArea(pts) > 0;
  const ring = ccw ? pts : [...pts].reverse();
  let run = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (len < 0.05) continue;
    // whole number of bays per wall so windows never get cut in half
    const bays = Math.max(1, Math.round(len / uScale));
    const u0 = Math.round(run) * uUnit, u1 = u0 + bays * uUnit; run += bays;
    const v0 = vOffset, v1 = vOffset + (y1 - y0) / vScale;
    const a = b.vert(p[0], y0, -p[1], c, u0, v0), bb = b.vert(q[0], y0, -q[1], c, u1, v0);
    const cc = b.vert(q[0], y1, -q[1], c, u1, v1), d = b.vert(p[0], y1, -p[1], c, u0, v1);
    b.quad(a, bb, cc, d);
  }
}

export function canvasTexture(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
