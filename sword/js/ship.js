// The Carrot: Rae's ship, where she waits between runs, out on the pond. A big carrot hull with a deck of
// planks, a rail round the edge, its leafy top for sails at the back, and the ship's wheel at the point
// (walk to it to set sail on a new run: the ship sails off down the pond). The rabbits she has saved hop
// about on deck, and there's room for the buildings they put up (deck.js).
import * as THREE from 'three';
import { iconTexture } from './room.js';

const M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });

// The deck's outline: how wide it is (half) at z. Round at the back (z0, the leafy end), widest a little
// way down, then tapering to a point (z1).
export function deckShape(z0, z1, half) {
  return z => {
    const t = (z - z0) / (z1 - z0);
    if (t < 0 || t > 1) return 0;
    if (t < 0.14) return half * Math.sqrt(1 - ((0.14 - t) / 0.14) ** 2);
    return half * (1 - 0.85 * ((t - 0.14) / 0.86) ** 2);
  };
}

function planks() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#f6d7a8', '#efcd9a', '#f3d3a2', '#ecc893'][i]; g.fillRect(i * 32, 0, 32, 128); }
  g.strokeStyle = '#c99b66'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke(); }
  for (let i = 0; i < 4; i++) { const y = (i * 53 + 20) % 128; g.beginPath(); g.moveTo(i * 32, y); g.lineTo(i * 32 + 32, y); g.stroke(); }   // plank ends
  g.fillStyle = '#b88a58'; for (let i = 0; i < 4; i++) for (const y of [(i * 53 + 14) % 128, (i * 53 + 26) % 128]) { g.beginPath(); g.arc(i * 32 + 6, y, 1.6, 0, 7); g.arc(i * 32 + 26, y, 1.6, 0, 7); g.fill(); }   // nails
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); t.anisotropy = 4;
  return t;
}
function waterTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#7fcfdf'; g.fillRect(0, 0, 256, 256);
  let s = 5; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, w = 8 + r() * 14; g.beginPath(); g.arc(x, y, w, 3.6, 5.8); g.stroke(); }
  g.fillStyle = 'rgba(90,184,205,0.5)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 20, 4 + r() * 6, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14);
  return t;
}

export function buildShip(room, W, H) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);   // g: the ship itself (it sails off); root: the ship and the pond
  const z0 = -H / 2 + 0.4, z1 = H / 2 - 0.2, half = Math.min(W / 2, 4.6), width = deckShape(z0, z1, half);
  const pts = []; const N = 60;
  for (let i = 0; i <= N; i++) { const z = z0 + (z1 - z0) * i / N; pts.push([width(z), z]); }
  const outline = new THREE.Shape();
  pts.forEach(([x, z], i) => i ? outline.lineTo(x, z) : outline.moveTo(x, z));
  for (let i = pts.length - 1; i >= 0; i--) outline.lineTo(-pts[i][0], pts[i][1]);
  // the hull: the outline pushed down, rounded at the top edge, carrot orange
  const hullGeo = new THREE.ExtrudeGeometry(outline, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.16, bevelSegments: 4, curveSegments: 4 }).rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, M(0xff8a2a, { emissive: 0xff6a00, emissiveIntensity: 0.08 })); hull.position.y = -0.12; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  // carrot ridges round the hull
  for (let k = 1; k < 14; k++) {
    const z = z0 + (z1 - z0) * (0.08 + k * 0.065), w = width(z) + 0.17;
    if (w < 0.25) continue;
    const r = new THREE.Mesh(new THREE.BoxGeometry(w * 2 + 0.02, 0.05, 0.07), M(0xe0661a)); r.position.set(0, -0.45 - (k % 2) * 0.15, z); g.add(r);
  }
  // the deck
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(outline, 24).rotateX(Math.PI / 2), M(0xffffff, { map: planks(), side: THREE.DoubleSide }));   // uv = x, z: planks run along the ship
  deck.position.y = 0.005; deck.receiveShadow = true; g.add(deck);
  // a rail round the edge: little posts with a rope along the top (a gap at the back for the leaves)
  const post = new THREE.CylinderGeometry(0.045, 0.055, 0.42, 8), postM = M(0xc98a55), railPts = [];
  for (let i = 4; i <= N - 1; i += 2) { const [x, z] = pts[i]; if (x < 0.2) continue; for (const sx of [-1, 1]) { const m = new THREE.Mesh(post, postM); m.position.set(sx * (x - 0.08), 0.21, z); m.castShadow = true; g.add(m); } }
  for (let i = N - 1; i >= 4; i--) railPts.push(new THREE.Vector3(-(pts[i][0] - 0.08), 0.42, pts[i][1]));
  for (let i = 4; i <= N - 1; i++) railPts.push(new THREE.Vector3(pts[i][0] - 0.08, 0.42, pts[i][1]));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 160, 0.035, 6), M(0xfff1d6)); rail.castShadow = true; g.add(rail);
  // its leafy top: the sails, at the back
  const leafM = M(0x4cc35b), darkM = M(0x3a9f48);
  [[-0.9, 2.3, -0.35, 0.5], [0, 2.9, 0, 0.55], [0.9, 2.3, 0.35, 0.5], [-0.45, 1.8, -0.15, 0.4], [0.45, 1.8, 0.15, 0.4]].map(([x, h, t, w]) => [x * 1.35, h * 1.3, t, w * 1.3]).forEach(([x, h, tilt, w], i) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), i < 3 ? leafM : darkM);
    leaf.scale.set(w, h / 2, 0.12); leaf.position.set(x * 0.8, h / 2 + 0.2, z0 + 0.25 + (i < 3 ? 0 : 0.2)); leaf.rotation.z = -tilt; leaf.castShadow = true; g.add(leaf);
    const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, h * 0.9, 6), darkM); vein.position.copy(leaf.position); vein.position.z += 0.11; vein.rotation.z = -tilt; g.add(vein);
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), M(0xff7fb0, { side: THREE.DoubleSide })); flag.position.set(0.35, 4.1, z0 + 0.25); g.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), M(0xffffff)); pole.position.set(0, 3.95, z0 + 0.25); g.add(pole);
  // the ship's wheel, on a little stand right up at the point
  const wheel = { x: 0, z: z1 - 1.5 };
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.7, 10), M(0x8a5a3b)); stand.position.set(wheel.x, 0.35, wheel.z - 0.05); stand.castShadow = true; g.add(stand);
  const wg = new THREE.Group(); wg.position.set(wheel.x, 0.78, wheel.z); g.add(wg);
  const wood = M(0x9a6438), gold = M(0xffc93d, { emissive: 0xffa000, emissiveIntensity: 0.25, metalness: 0.3, roughness: 0.4 });
  wg.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 28), wood));
  wg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 14).rotateX(Math.PI / 2), gold));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), wood); sp.rotation.z = a; wg.add(sp);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.14, 8), wood); h.position.set(Math.sin(a) * 0.43, Math.cos(a) * 0.43, 0); h.rotation.z = -a; wg.add(h);
  }
  wg.traverse(o => { o.castShadow = true; });
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture('map'), transparent: true })); sign.scale.setScalar(0.75); sign.position.set(wheel.x, 1.75, wheel.z); g.add(sign);
  // the pond all round, and lily pads drifting on it
  const wt = waterTexture();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.3 })); water.position.y = -0.45; water.receiveShadow = true; root.add(water);
  const pads = [];
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 18, 1, false, 0.3, Math.PI * 2 - 0.6), M(0x5fb84a));
    const side = i % 2 ? 1 : -1; p.position.set(side * (half + 1.2 + Math.random() * 3), -0.43, z0 + Math.random() * (z1 - z0)); p.rotation.y = Math.random() * 6; p.scale.setScalar(0.7 + Math.random() * 0.7); root.add(p); pads.push(p);
    if (i % 3 === 0) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0xff8fb8)); f.scale.y = 0.6; f.position.y = 0.06; p.add(f); }
  }
  return {
    group: root, doors: {}, theme: { name: 'The Carrot', bg: 0x7fcfdf },
    ship: { z0, z1, width, wheel, wg, sign, wt, pads, vessel: g, off: 0 },
  };
}
