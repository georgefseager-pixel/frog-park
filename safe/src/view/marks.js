// What's drawn on the ground to help you decide: how far you can go, the way there, who is picked, what a blast would cover.
import * as THREE from 'three';
const flat = (c, k = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: k, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export class Marks {
  constructor(stage, field) { this.f = field; this.g = new THREE.Group(); stage.scene.add(this.g); this.parts = {}; this.t = 0; }
  y(x, z) { return Math.max(0, this.f.standAt(x, z)) + 0.05; }
  put(name, m) { this.drop(name); if (m) { m.renderOrder = 3; m.traverse(o => { o.renderOrder = 3; }); this.g.add(m); this.parts[name] = m; } return m; }
  drop(...names) { for (const n of names) if (this.parts[n]) { this.g.remove(this.parts[n]); this.parts[n].traverse(o => o.geometry?.dispose()); delete this.parts[n]; } }
  clear() { this.drop(...Object.keys(this.parts).filter(n => !n.startsWith('ring'))); }
  // a line round a set of tiles, with a faint wash inside
  area(name, tiles, color, o = {}) {
    const set = new Set(tiles), W = this.f.w, pos = [], wash = [], w = o.w || 0.05, e = 0.5 - w, quad = (a, x0, z0, x1, z1, y) => a.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1);
    for (const i of set) { const x = i % W, z = Math.floor(i / W), y = this.y(x, z), cx = x + 0.5, cz = z + 0.5, has = (a, b) => a >= 0 && a < W && set.has(b * W + a) && Math.abs(this.y(a, b) - y) < 0.4; const n = has(x, z - 1), s = has(x, z + 1), l = has(x - 1, z), r = has(x + 1, z); quad(wash, x, z, x + 1, z + 1, y - 0.01);
      if (!n) quad(pos, cx - (l ? 0.5 : e + w), cz - 0.5, cx + (r ? 0.5 : e + w), cz - e, y); if (!s) quad(pos, cx - (l ? 0.5 : e + w), cz + e, cx + (r ? 0.5 : e + w), cz + 0.5, y); if (!l) quad(pos, cx - 0.5, cz - 0.5, cx - e, cz + 0.5, y); if (!r) quad(pos, cx + e, cz - 0.5, cx + 0.5, cz + 0.5, y); }
    const g = new THREE.Group(), mk = (a, m) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.add(new THREE.Mesh(q, m)); }; mk(wash, flat(color, o.wash ?? 0.07)); mk(pos, flat(color, o.k ?? 0.85)); return this.put(name, g);
  }
  // arrows bobbing over things: tiles to stand on get a lit square as well
  arrows(name, list, color) { const g = new THREE.Group(); g.tips = []; for (const [x, z, y, tile] of list) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false })); a.position.set(x + 0.5, y + (tile ? 0.75 : 2.5), z + 0.5); a.base = a.position.y; g.tips.push(a); g.add(a); if (tile) { const q = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.64, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), flat(color, 0.95)), w = new THREE.Mesh(new THREE.CircleGeometry(0.62, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), flat(color, 0.3)); q.position.set(x + 0.5, y + 0.07, z + 0.5); w.position.copy(q.position); g.add(q, w); } } return this.put(name, list.length ? g : null); }
  ring(name, color, r = 0.42, k = 0.9) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.RingGeometry(r - 0.055, r, 40).rotateX(-Math.PI / 2), flat(color, k))); return this.put(name, g); }
  pick(color) { const g = this.ring('ringPick', color, 0.52, 1); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.1, 3).rotateX(-Math.PI / 2), flat(color)); m.position.set(Math.cos(k * Math.PI / 2) * 0.64, 0, Math.sin(k * Math.PI / 2) * 0.64); m.rotation.y = -k * Math.PI / 2 + Math.PI; g.add(m); } return g; }
  path(points, color) {
    const g = new THREE.Group(), m = flat(color, 0.95), P = points.map(([x, z]) => new THREE.Vector3(x + 0.5, this.y(x, z) + 0.03, z + 0.5)); for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], L = a.distanceTo(b), n = Math.max(1, Math.round(L / 0.33)); for (let j = 0; j < n; j++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.055, 8).rotateX(-Math.PI / 2), m); d.position.lerpVectors(a, b, (j + 0.5) / n); d.position.y = Math.max(a.y, b.y) * (Math.abs(a.y - b.y) > 0.3 ? (j / n < 0.5 ? a.y : b.y) / Math.max(a.y, b.y) : 1); g.add(d); } }
    const e = P[P.length - 1], t = new THREE.Group(); t.add(new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), m), new THREE.Mesh(new THREE.CircleGeometry(0.12, 4).rotateX(-Math.PI / 2), m)); t.position.copy(e); g.add(t); g.tip = t; return this.put('path', g);
  }
  disc(name, x, z, r, color, y = 0) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.RingGeometry(r - 0.07, r, 56).rotateX(-Math.PI / 2), flat(color, 0.95)), new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), flat(color, 0.14))); g.position.set(x + 0.5, y + 0.07, z + 0.5); return this.put(name, g); }
  tick(dt) { this.t += dt; const p = this.parts.path; if (p) p.tip.scale.setScalar(1 + Math.sin(this.t * 6) * 0.07); const r = this.parts.ringPick; if (r) r.rotation.y = this.t * 0.5; for (const a of this.parts.ringGuide?.tips || []) { a.position.y = a.base + Math.abs(Math.sin(this.t * 4)) * 0.3; a.rotation.y = this.t * 2; } }
}
