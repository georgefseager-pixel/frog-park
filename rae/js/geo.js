// Small geometry and texture helpers for building the level from map data.
// Map space: x = east, y = north (metres). Game space: x = east, z = -north.
import * as THREE from 'three';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';

// Collects triangles with positions, colours and UVs, then makes one mesh.
export class Builder {
  constructor() { this.pos = []; this.col = []; this.uv = []; this.idx = []; }
  get count() { return this.pos.length / 3; }
  vert(x, y, z, c, u = 0, v = 0) {
    if (this.M) { _v.set(x, y, z).applyMatrix4(this.M); x = _v.x; y = _v.y; z = _v.z; }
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
  // upright cylinder (or cone when r1 = 0), base at y. Caps have their own vertices, so the rim stays crisp.
  cyl(x, y, z, r0, r1, h, c, seg = 10, capTop = true, capBottom = false) {
    const base = this.count;
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      this.vert(x + cs * r0, y, z + sn * r0, c); this.vert(x + cs * r1, y + h, z + sn * r1, c);
    }
    for (let i = 0; i < seg; i++) { const a = base + i * 2, b = base + ((i + 1) % seg) * 2; this.quad(a, a + 1, b + 1, b); }
    if (capTop && r1 > 0) { const cidx = this.vert(x, y + h, z, c), rim = this.count; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; this.vert(x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1, c); } for (let i = 0; i < seg; i++) this.tri(cidx, rim + (i + 1) % seg, rim + i); }
    if (capBottom && r0 > 0) { const cidx = this.vert(x, y, z, c), rim = this.count; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; this.vert(x + Math.cos(a) * r0, y, z + Math.sin(a) * r0, c); } for (let i = 0; i < seg; i++) this.tri(cidx, rim + i, rim + (i + 1) % seg); }
  }
  // ---- richer shapes. All of them respect place(), so a model can be written once in its own space and stamped anywhere.
  // place(x, y, z, rotY, scale): everything added until unplace() is moved there; place(matrix) also works
  place(x, y, z, ry = 0, s = 1) { this.M = x && x.isMatrix4 ? x : new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromAxisAngle(_up, ry), _s.set(s, s, s)); return this; }
  unplace() { this.M = null; return this; }
  // any three.js geometry, in colour c (or colourFn(x, y, z) per vertex, in the geometry's own space), turned (YXZ) and scaled
  geo(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, flat = false) {
    if (flat && g.index) g = g.toNonIndexed();
    const m = _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
    const P = g.attributes.position, UV = g.attributes.uv, base = this.count, fn = typeof c === 'function' ? c : null;
    for (let i = 0; i < P.count; i++) {
      _w.fromBufferAttribute(P, i); const col = fn ? fn(_w.x, _w.y, _w.z) : c; _w.applyMatrix4(m);
      this.vert(_w.x, _w.y, _w.z, col, UV ? UV.getX(i) : 0, UV ? UV.getY(i) : 0);
    }
    const flip = m.determinant() < 0;
    if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) flip ? this.tri(base + ix[i], base + ix[i + 2], base + ix[i + 1]) : this.tri(base + ix[i], base + ix[i + 1], base + ix[i + 2]); }
    else for (let i = 0; i < P.count; i += 3) flip ? this.tri(base + i, base + i + 2, base + i + 1) : this.tri(base + i, base + i + 1, base + i + 2);
    return this;
  }
  // a round bar from point a to point b (arrays [x, y, z]), radius r (r1 at b)
  rod(a, b, r, c, seg = 8, r1 = r, caps = true) {
    _p.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _p.length(); if (L < 1e-5) return this;
    _q.setFromUnitVectors(_up, _p.normalize());
    const g = new THREE.CylinderGeometry(r1, r, L, seg, 1, !caps); g.translate(0, L / 2, 0); g.applyQuaternion(_q);
    return this.geo(g, c, a[0], a[1], a[2]);
  }
  // a bent tube through 3D points (smooth curve)
  tube(pts, r, c, seg = 8, steps = 0, curveType = 'catmullrom') {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, curveType, 0.5);
    return this.geo(new THREE.TubeGeometry(curve, steps || pts.length * 8, r, seg, false), c);
  }
  // turned shape: profile [[radius, y], ...] from bottom to top
  lathe(profile, x, y, z, c, seg = 12) { return this.geo(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), seg), c, x, y, z); }
  torus(x, y, z, R, r, c, rx = 0, ry = 0, rz = 0, seg = 16, tseg = 8, arc = Math.PI * 2) { return this.geo(new THREE.TorusGeometry(R, r, tseg, seg, arc), c, x, y, z, rx, ry, rz); }
  sphere(x, y, z, r, c, ws = 10, hs = 7) { return this.geo(new THREE.SphereGeometry(r, ws, hs), c, x, y, z); }
  // box with rounded edges (radius r), turned about Y (and optionally X, Z)
  rbox(x, y, z, sx, sy, sz, r, c, ry = 0, rx = 0, rz = 0) { return this.geo(roundedBox(sx, sy, sz, r, r > 0.035 ? 2 : 1), c, x, y, z, rx, ry, rz); }
  // lumpy faceted ball of leaves: darker underneath, a little colour variation
  foliage(x, y, z, rx, ry, rz, c, seed = 1, detail = 1) {
    const ico = new THREE.IcosahedronGeometry(1, detail); ico.deleteAttribute('normal'); ico.deleteAttribute('uv');
    const g = mergeVertices(ico), P = g.attributes.position;      // shared vertices, so the canopy shades soft rather than faceted
    for (let i = 0; i < P.count; i++) { _w.fromBufferAttribute(P, i); const n = 0.78 + 0.38 * hash(Math.round(_w.x * 50) * 7 + Math.round(_w.y * 50) * 13 + Math.round(_w.z * 50) * 29 + seed); P.setXYZ(i, _w.x * n, _w.y * n, _w.z * n); }
    const dark = c.clone().multiplyScalar(0.62), lite = c.clone().lerp(new THREE.Color(1, 1, 0.8), 0.12);
    return this.geo(g, (px, py, pz) => dark.clone().lerp(lite, Math.min(1, Math.max(0, (py + 0.9) / 1.8)) * (0.88 + 0.12 * hash(Math.round(px * 40) + Math.round(pz * 40) * 31 + seed))), x, y, z, 0, seed, 0, rx, ry, rz);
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
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
// box with rounded edges: a subdivided box whose outer rows of vertices are pushed onto quarter-circles
const rbCache = new Map();
export function roundedBox(sx, sy, sz, r, k = 2) {
  const key = [sx, sy, sz, r, k].map(v => v.toFixed(3)).join();
  if (rbCache.has(key)) return rbCache.get(key);
  const h = [sx / 2, sy / 2, sz / 2]; r = Math.min(r, h[0] * 0.98, h[1] * 0.98, h[2] * 0.98);
  const n = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, val = [0, 0, 0], core = [0, 0, 0];
  for (let i = 0; i < P.count; i++) {
    for (let a = 0; a < 3; a++) { const t = P.getComponent(i, a), j = Math.round((t + 0.5) * n); val[a] = j <= k ? -h[a] + r * j / k : h[a] - r * (n - j) / k; core[a] = Math.max(-(h[a] - r), Math.min(h[a] - r, val[a])); }
    const dx = val[0] - core[0], dy = val[1] - core[1], dz = val[2] - core[2], d = Math.hypot(dx, dy, dz);
    if (d > 1e-6) P.setXYZ(i, core[0] + dx / d * r, core[1] + dy / d * r, core[2] + dz / d * r); else P.setXYZ(i, val[0], val[1], val[2]);
  }
  rbCache.set(key, g); return g;
}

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

// Split big static meshes into square tiles (world-space ground grid) so the camera and the shadow pass can skip what's
// out of view: one 270k-triangle mesh is drawn whole every frame, twice (view and shadow), even when 90% of it is behind you.
// The original mesh stays where it is (others may hold a reference to it) and becomes an empty parent of its tiles.
export function chunkStatic(root, tile = 48, minTris = 8000) {
  const uses = new Map(), todo = [];
  root.traverse(o => { if (o.isMesh) uses.set(o.geometry, (uses.get(o.geometry) || 0) + 1); });
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || uses.get(o.geometry) !== 1) return;
    const g = o.geometry; if (!g.attributes.position || g.groups.length || g.morphAttributes.position) return;
    if ((g.index ? g.index.count : g.attributes.position.count) / 3 >= minTris) todo.push(o);
  });
  let made = 0;
  for (const o of todo) {
    const g = o.geometry, P = g.attributes.position, idx = g.index ? g.index.array : null, nt = (idx ? idx.length : P.count) / 3;
    const vi = k => idx ? idx[k] : k, bins = new Map();
    for (let t = 0; t < nt; t++) {
      const a = vi(t * 3), b = vi(t * 3 + 1), c = vi(t * 3 + 2);
      const x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3;
      const k = Math.floor(x / tile) * 100003 + Math.floor(z / tile);
      let l = bins.get(k); if (!l) bins.set(k, l = []); l.push(t);
    }
    if (bins.size < 2) continue;
    const names = Object.keys(g.attributes), remap = new Int32Array(P.count);
    for (const tris of bins.values()) {
      remap.fill(-1); let n = 0; const order = [], index = new Uint32Array(tris.length * 3);
      tris.forEach((t, i) => { for (let j = 0; j < 3; j++) { const v = vi(t * 3 + j); if (remap[v] < 0) { remap[v] = n++; order.push(v); } index[i * 3 + j] = remap[v]; } });
      const sub = new THREE.BufferGeometry();
      for (const nm of names) {
        const A = g.attributes[nm], s = A.itemSize, arr = new A.array.constructor(n * s);
        for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) arr[i * s + j] = A.array[order[i] * s + j];
        sub.setAttribute(nm, new THREE.BufferAttribute(arr, s, A.normalized));
      }
      sub.setIndex(new THREE.BufferAttribute(index, 1)); sub.computeBoundingSphere(); sub.computeBoundingBox();
      const m = new THREE.Mesh(sub, o.material);
      m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.name = o.name;
      m.onBeforeRender = o.onBeforeRender; o.add(m); made++;
    }
    g.dispose();
    o.geometry = new THREE.BufferGeometry(); o.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
  }
  return { meshes: todo.length, tiles: made };
}

// Swap plain, rough MeshStandardMaterials (no shader patches, not shiny, no metal) for MeshLambertMaterial, which looks the same on
// matte surfaces and costs far less per pixel on a phone GPU. Patched materials (glass, holes, people) are left alone.
export function cheapenMaterials(root) {
  const swap = new Map(); let n = 0;
  const conv = m => {
    if (!m || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.onBeforeCompile.toString() !== THREE.Material.prototype.onBeforeCompile.toString()) return m;
    if (m.roughness < 0.6 || m.metalness > 0.2 || m.envMap || m.normalMap || m.roughnessMap || m.metalnessMap) return m;
    if (swap.has(m)) return swap.get(m);
    const l = new THREE.MeshLambertMaterial();
    for (const k of ['name', 'color', 'map', 'vertexColors', 'emissive', 'emissiveMap', 'emissiveIntensity', 'aoMap', 'aoMapIntensity', 'lightMap', 'alphaMap', 'alphaTest', 'transparent', 'opacity', 'side', 'depthWrite', 'depthTest', 'blending', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'fog', 'flatShading', 'visible', 'toneMapped', 'colorWrite', 'wireframe', 'shadowSide', 'userData'])
      if (m[k] !== undefined) l[k] = m[k] && m[k].isColor ? m[k].clone() : m[k];
    swap.set(m, l); n++; return l;
  };
  root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
  return n;
}
