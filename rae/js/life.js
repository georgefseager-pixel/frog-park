// Everything that moves or can be knocked over in Ealing: street clutter, people, buses, cars, trains, pigeons.
import * as THREE from 'three';
import { Builder, C, hash, nearestOnSeg, canvasTexture } from './geo.js';

const TRENCH = -5.5;
const SHOUTS = ['Oi!', 'Mind out!', 'My latte!', 'Is that a rabbit?!', 'Not again…', 'Blimey!', 'Excuse me!', 'My shopping!', 'Rude.', 'I\'m calling the council!', 'Watch it!', 'Oh for heaven\'s sake', 'That bear\'s a menace!'];

// Bus routes that really serve Ealing Broadway: [number, blind, double-decker?, which road]
const BUSES = [
  ['207', 'White City', true, 'ew'], ['SL8', 'Uxbridge', true, 'we'], ['65', 'Kingston', true, 'sn'], ['E2', 'Brentford', true, 'ns'],
  ['483', 'Harrow', true, 'we'], ['E1', 'Greenford', true, 'ns'], ['112', 'North Finchley', false, 'sn'], ['226', 'Golders Green', false, 'ns'],
  ['297', 'Willesden', true, 'sn'], ['E9', 'Yeading', true, 'ew'],
];

export function createLife(scene, RAPIER, physics, world, hud) {
  const data = world.data, [X0, X1, Y0, Y1] = data.bounds;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const life = { chaos: 0, onChaos: null, props: [], people: [], vehicles: [] };
  const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const free = (x, y, m = 0.3) => x > X0 + 2 && x < X1 - 2 && y > Y0 + 2 && y < Y1 - 2 && !world.inBuilding(x, y) && !world.inCutting(x, y) && !world.onRoad(x, y, m);

  // ------------------------------------------------------------ props
  const geoCache = {};
  const geo = (key, make) => geoCache[key] || (geoCache[key] = (() => { const b = new Builder(); make(b); return b.geometry(); })());
  function addProp(key, make, desc, x, y, h, rotY, o = {}) {
    const mesh = new THREE.Mesh(geo(key, make), mat);
    mesh.castShadow = true;
    mesh.position.set(x, h, -y); mesh.rotation.y = rotY;
    scene.add(mesh);
    const q = mesh.quaternion;
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, h, -y).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }));
    physics.createCollider(desc.setDensity(o.density ?? 40).setRestitution(o.restitution ?? 0.25).setFriction(o.friction ?? 0.7), body);
    body.sleep();
    life.props.push({ mesh, body, points: o.points ?? 10, scored: false, name: o.name });
  }
  const black = C('#1d1f22'), gold = C('#c9a227');
  const bin = (x, y) => addProp('bin', b => { b.cyl(0, -0.5, 0, 0.27, 0.3, 0.8, black, 10); b.cyl(0, 0.3, 0, 0.31, 0.31, 0.08, gold, 10); b.cyl(0, 0.38, 0, 0.3, 0.2, 0.14, black, 10); },
    RAPIER.ColliderDesc.cylinder(0.5, 0.3), x, y, 0.5, 0, { density: 30, points: 10, name: 'bin' });
  const bench = (x, y, rot) => addProp('bench', b => { const w = C('#6b4a2e'), ir = C('#22252a'); b.box(0, 0.02, 0, 1.8, 0.07, 0.5, w); b.box(0, 0.32, -0.24, 1.8, 0.4, 0.06, w); for (const e of [-0.8, 0.8]) { b.box(e, -0.2, 0, 0.08, 0.45, 0.5, ir); } },
    RAPIER.ColliderDesc.cuboid(0.9, 0.42, 0.27), x, y, 0.43, rot, { density: 60, points: 15, name: 'bench' });
  const bike = (x, y, rot, lime) => addProp(lime ? 'lime' : 'bike' + Math.floor(rnd() * 4), b => {
    const f = lime ? C('#3ddc3d') : C(['#2f4f8f', '#a33', '#333', '#d4d4d4'][Math.floor(rnd() * 4)]), t = C('#1a1a1a');
    for (const e of [-0.52, 0.52]) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.box(e + Math.cos(a) * 0.3, -0.2 + Math.sin(a) * 0.3, 0, 0.2, 0.05, 0.05, t, 0); } }
    b.box(0, 0.0, 0, 0.9, 0.06, 0.06, f); b.box(-0.2, 0.2, 0, 0.06, 0.5, 0.06, f); b.box(0.42, 0.25, 0, 0.06, 0.6, 0.06, f);
    b.box(-0.2, 0.47, 0, 0.26, 0.06, 0.14, t); b.box(0.42, 0.56, 0, 0.06, 0.05, 0.5, t);
    if (lime) b.box(0.55, 0.3, 0, 0.25, 0.22, 0.3, C('#e9e9e9'));
  }, RAPIER.ColliderDesc.cuboid(0.85, 0.5, 0.24), x, y, 0.52, rot, { density: 25, points: 10, name: lime ? 'Lime bike' : 'bike' });
  const postbox = (x, y) => addProp('postbox', b => { const r = C('#c8102e'); b.cyl(0, -0.8, 0, 0.3, 0.3, 0.12, black, 12); b.cyl(0, -0.68, 0, 0.26, 0.26, 1.25, r, 12); b.cyl(0, 0.57, 0, 0.3, 0.12, 0.2, r, 12); b.box(0, 0.25, 0.26, 0.22, 0.05, 0.03, black); },
    RAPIER.ColliderDesc.cylinder(0.8, 0.28), x, y, 0.8, 0, { density: 120, points: 30, name: 'post box' });
  const table = (x, y) => addProp('table', b => { const m = C('#b9bcc0'); b.cyl(0, 0.33, 0, 0.36, 0.36, 0.04, m, 12); b.cyl(0, -0.36, 0, 0.04, 0.04, 0.7, m, 6); b.cyl(0, -0.37, 0, 0.22, 0.22, 0.03, m, 10); b.cyl(0.1, 0.37, 0.05, 0.04, 0.035, 0.1, C('#f4f1ea'), 6); },
    RAPIER.ColliderDesc.cylinder(0.37, 0.34), x, y, 0.37, 0, { density: 20, points: 10, name: 'café table' });
  const chair = (x, y, rot) => addProp('chair', b => { const m = C('#8f9498'); b.box(0, 0, 0, 0.4, 0.04, 0.4, m); b.box(0, 0.22, -0.19, 0.4, 0.4, 0.04, m); for (const [ex, ez] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) b.box(ex, -0.22, ez, 0.03, 0.44, 0.03, m); },
    RAPIER.ColliderDesc.cuboid(0.2, 0.43, 0.2), x, y, 0.44, rot, { density: 15, points: 5, name: 'chair' });
  const aboard = (x, y, rot, k) => addProp('aboard' + k % 4, b => { const c = C(['#263238', '#7a1c1c', '#1f4d3a', '#3d2f5b'][k % 4]); b.box(0, 0, 0.12, 0.6, 0.95, 0.04, c); b.box(0, 0, -0.12, 0.6, 0.95, 0.04, c); b.box(0, 0.1, 0.145, 0.46, 0.55, 0.01, C('#f1ede2')); b.box(0, 0.1, -0.145, 0.46, 0.55, 0.01, C('#f1ede2')); },
    RAPIER.ColliderDesc.cuboid(0.3, 0.48, 0.16), x, y, 0.48, rot, { density: 15, points: 5, name: 'A-board' });
  const crate = (x, y, h, k) => addProp('crate' + k % 3, b => { b.box(0, 0, 0, 0.6, 0.3, 0.4, C('#3c6e47')); b.box(0, 0.17, 0, 0.54, 0.08, 0.34, C(['#e8502a', '#f2c230', '#7fb23a'][k % 3])); },
    RAPIER.ColliderDesc.cuboid(0.3, 0.17, 0.2), x, y, h, 0, { density: 20, points: 5, name: 'fruit crate' });
  const cone = (x, y) => addProp('cone', b => { b.box(0, -0.31, 0, 0.42, 0.04, 0.42, C('#ff6a13')); b.cyl(0, -0.3, 0, 0.17, 0.03, 0.62, C('#ff6a13'), 10); b.cyl(0, -0.08, 0, 0.115, 0.085, 0.14, C('#f4f4f4'), 10, false); },
    RAPIER.ColliderDesc.cone(0.32, 0.2), x, y, 0.33, 0, { density: 20, points: 5, name: 'cone' });
  const barrier = (x, y, rot) => addProp('barrier', b => { b.box(0, 0.25, 0, 1.9, 0.28, 0.05, C('#e23b2e')); b.box(0, 0.25, 0.03, 0.5, 0.28, 0.01, C('#f4f4f4')); b.box(0, -0.05, 0, 1.9, 0.1, 0.05, C('#f4f4f4')); for (const e of [-0.85, 0.85]) { b.box(e, -0.15, 0, 0.06, 0.8, 0.06, C('#e23b2e')); b.box(e, -0.52, 0, 0.1, 0.06, 0.5, C('#333')); } },
    RAPIER.ColliderDesc.cuboid(0.95, 0.55, 0.2), x, y, 0.56, rot, { density: 12, points: 10, name: 'barrier' });

  for (const p of data.bins) if (free(p[0], p[1], 0)) bin(p[0], p[1]);
  for (const p of data.benches) if (!world.inBuilding(p[0], p[1]) && !world.inCutting(p[0], p[1])) bench(p[0], p[1], p[2] >= 0 ? -p[2] * Math.PI / 180 : hash(p[0]) * 6);
  for (const p of data.postboxes) if (free(p[0], p[1], 0)) postbox(p[0], p[1]);
  let bikes = 0;
  for (const p of data.bikes) {
    if (bikes > 70 || !free(p[0], p[1], 0)) continue;
    const n = Math.min(4, Math.max(1, Math.round(p[2] / 3))), rot = hash(p[0] + p[1]) * Math.PI;
    for (let i = 0; i < n; i++) { bike(p[0] + Math.sin(rot) * i * 0.55, p[1] + Math.cos(rot) * i * 0.55, rot + (rnd() - 0.5) * 0.3, false); bikes++; }
  }
  // Lime bikes: left in a heap wherever people felt like it
  for (const p of data.hire) for (let i = 0; i < 3; i++) { const x = p[0] + (rnd() - 0.5) * 2.5, y = p[1] + (rnd() - 0.5) * 2.5; if (free(x, y, 0)) bike(x, y, rnd() * 6, true); }
  // pavement clutter outside the real shops
  let sets = 0, boards = 0, k = 0;
  for (const s of world.signs || []) {
    const { e, len, at, poi } = s;
    const dx = (e.c[0] - e.a[0]) / len, dy = (e.c[1] - e.a[1]) / len, nx = dy, ny = -dx;
    const px = (o, along = 0) => [e.a[0] + dx * (at + along) + nx * o, e.a[1] + dy * (at + along) + ny * o];
    const food = ['cafe', 'restaurant', 'pub', 'bar', 'fast_food'].includes(poi.c);
    k++;
    if (food && sets < 26 && (poi.os === 'yes' || hash(poi.n) < 0.6)) {
      const t = px(2), c1 = px(2, -0.75), c2 = px(2, 0.75);
      if (free(t[0], t[1], 0.5) && free(px(3)[0], px(3)[1], 0.5)) { table(t[0], t[1]); chair(c1[0], c1[1], Math.atan2(dy, dx) + Math.PI / 2); chair(c2[0], c2[1], Math.atan2(dy, dx) - Math.PI / 2); sets++; }
    } else if (boards < 40 && hash(poi.n + 'b') < 0.45) {
      const t = px(1.5, 1.2);
      if (free(t[0], t[1], 0.5)) { aboard(t[0], t[1], Math.atan2(dy, dx) + (rnd() - 0.5) * 0.4, k); boards++; }
    }
    if (/morrisons|costcutter|sainsbury|tesco|food|grocer|market/i.test(poi.n) || poi.s === 'convenience' || poi.s === 'greengrocer') {
      for (let i = 0; i < 3; i++) { const t = px(0.9, -1 + i * 0.7); if (free(t[0], t[1], 0.3)) for (let j = 0; j < 2 + (i % 2); j++) crate(t[0], t[1], 0.17 + j * 0.36, i + j + k); }
    }
  }
  // roadworks that have been "nearly finished" for months
  {
    const at = world.spawn, bx = at[0] - 14, by = at[1] - 16;
    for (let i = 0; i < 6; i++) { const x = bx + Math.cos(i) * 2.2, y = by + Math.sin(i) * 2.2; if (free(x, y, 0)) cone(x, y); }
    for (let i = 0; i < 3; i++) { const x = bx + (i - 1) * 2, y = by - 2.6; if (free(x, y, 0)) barrier(x, y, 0); }
  }

  // ------------------------------------------------------------ shouts (little speech bubbles)
  const bubbles = [];
  function shout(pos, text) {
    const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text;
    hud.appendChild(el); bubbles.push({ el, pos: pos.clone(), t: 0 });
    if (bubbles.length > 5) { bubbles[0].el.remove(); bubbles.shift(); }
  }

  // ------------------------------------------------------------ people
  // Walk along the real footways. Build a graph from the path lines.
  const nodes = new Map();
  const node = p => { const key = p[0] + ',' + p[1]; let n = nodes.get(key); if (!n) { n = { p, next: [] }; nodes.set(key, n); } return n; };
  for (const path of data.paths) {
    if (path.k === 'steps') continue;
    for (let i = 0; i < path.p.length - 1; i++) {
      const a = path.p[i], b = path.p[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (mx < X0 + 6 || mx > X1 - 6 || my < Y0 + 6 || my > Y1 - 6 || world.inBuilding(mx, my) || world.inCutting(mx, my) || world.inCutting(a[0], a[1]) || world.inCutting(b[0], b[1])) continue;
      const na = node(a), nb = node(b); na.next.push(nb); nb.next.push(na);
    }
  }
  const walkNodes = [...nodes.values()].filter(n => n.next.length);
  const SKIN = ['#f1cfa9', '#d9a77c', '#a8734d', '#6f4a30', '#f5d7bd'], COAT = ['#34495e', '#7b241c', '#1e5631', '#555', '#b9770e', '#5b2c6f', '#2e86c1', '#1c1c1c', '#c0392b', '#d5d8dc', '#16a085'], LEGS = ['#22303c', '#3b3b3b', '#4a3b2a', '#1f2f4f'];
  const legGeo = new THREE.BoxGeometry(0.17, 0.8, 0.2).translate(0, -0.4, 0);
  const legMats = LEGS.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
  function addPerson(i) {
    // most people are near the station and The Broadway
    let start = walkNodes[Math.floor(rnd() * walkNodes.length)];
    for (let tries = 0; tries < 4 && Math.hypot(start.p[0] + 60, start.p[1] + 40) > 110; tries++) start = walkNodes[Math.floor(rnd() * walkNodes.length)];
    const coat = C(COAT[i % COAT.length]), skin = C(SKIN[i % SKIN.length]), hair = C(['#2b1d14', '#111', '#7a5a3a', '#bfbfbf', '#a0522d'][i % 5]);
    const tall = 0.92 + rnd() * 0.16;
    const b = new Builder();
    b.box(0, 0.32, 0, 0.5, 0.75, 0.3, coat);                                  // torso
    b.blob(0, 0.9, 0, 0.17, 0.19, 0.18, skin, 8, 5);                          // head
    b.blob(0, 0.96, -0.03, 0.18, 0.15, 0.18, hair, 8, 4);                     // hair
    for (const s of [-1, 1]) b.box(s * 0.31, 0.3, 0, 0.11, 0.66, 0.14, coat);  // arms
    if (i % 3 === 0) b.box(0.36, -0.05, 0.05, 0.1, 0.3, 0.26, C(['#e8c46a', '#eee', '#c0392b'][i % 3]));   // shopping bag
    if (i % 4 === 1) b.box(0.31, 0.02, 0.2, 0.09, 0.14, 0.09, C('#f4f1ea'));  // coffee cup
    const g = new THREE.Group(), top = b.mesh(mat);
    top.castShadow = true; g.add(top);
    const legs = [-1, 1].map(s => { const l = new THREE.Mesh(legGeo, legMats[i % LEGS.length]); l.position.set(s * 0.12, -0.05, 0); l.castShadow = true; g.add(l); return l; });
    g.scale.setScalar(tall);
    scene.add(g);
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.p[0], 0.86 * tall, -start.p[1]));
    physics.createCollider(RAPIER.ColliderDesc.capsule(0.55 * tall, 0.27 * tall).setDensity(55).setRestitution(0.3).setFriction(0.8), body);
    life.people.push({ g, legs, body, tall, from: start, to: start.next[Math.floor(rnd() * start.next.length)], t: 0, side: (rnd() - 0.5) * 1.6, speed: 1.1 + rnd() * 0.7, phase: rnd() * 6, state: 'walk', timer: 0, x: start.p[0], y: start.p[1], yaw: 0 });
  }
  if (walkNodes.length > 4) for (let i = 0; i < 70; i++) addPerson(i);

  function knock(p, vx, vy, vz, byRae) {
    if (p.state !== 'walk') return;
    p.state = 'down'; p.timer = 0;
    p.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    p.body.setLinvel({ x: vx, y: vy, z: vz }, true);
    p.body.setAngvel({ x: (rnd() - 0.5) * 8, y: (rnd() - 0.5) * 4, z: (rnd() - 0.5) * 8 }, true);
    shout(p.g.position, SHOUTS[Math.floor(Math.random() * SHOUTS.length)]);
    if (byRae) { life.chaos += 25; if (life.onChaos) life.onChaos(life.chaos, 'pedestrian'); }
  }

  // ------------------------------------------------------------ traffic
  // Road graph, then routes across the map along the real roads. Vehicles keep left.
  const rn = new Map();
  const rnode = p => { const key = p[0] + ',' + p[1]; let n = rn.get(key); if (!n) { n = { p, next: [] }; rn.set(key, n); } return n; };
  for (const r of data.roads) { if (!r.bus) continue; for (let i = 0; i < r.p.length - 1; i++) { const a = rnode(r.p[i]), b = rnode(r.p[i + 1]), d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]); a.next.push([b, d, r]); b.next.push([a, d, r]); a.name = a.name || r.n; b.name = b.name || r.n; } }
  const all = [...rn.values()];
  const pick = (score) => all.reduce((best, n) => (score(n) > score(best) ? n : best), all[0]);
  function route(a, b) {
    const dist = new Map([[a, 0]]), prev = new Map(), open = [a];
    while (open.length) {
      open.sort((x, y) => dist.get(x) - dist.get(y));
      const n = open.shift(); if (n === b) break;
      for (const [m, d] of n.next) { const nd = dist.get(n) + d; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); if (!open.includes(m)) open.push(m); } }
    }
    if (!prev.has(b)) return null;
    const pts = []; for (let n = b; n; n = prev.get(n)) pts.unshift(n.p);
    // keep left: shift the line 2.4 m to the left of travel
    return pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * 2.4, p[1] + tx / l * 2.4]; });
  }
  const ends = all.length ? {
    e: pick(n => n.p[0] + (/Mall|Uxbridge/.test(n.name || '') ? 1000 : 0)), w: pick(n => -n.p[0] + (/New Broadway|Uxbridge/.test(n.name || '') ? 1000 : 0)),
    n: pick(n => n.p[1] - Math.abs(n.p[0] + 20) * 2), s: pick(n => -n.p[1] - Math.abs(n.p[0] + 180) * 1.5),
  } : null;
  const routes = {};
  if (ends) { routes.ew = route(ends.e, ends.w); routes.we = route(ends.w, ends.e); routes.ns = route(ends.n, ends.s); routes.sn = route(ends.s, ends.n); }
  const pathLen = pts => { let l = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(l); } return acc; };
  function busMesh(numberText, dest, dbl) {
    const L = dbl ? 10.3 : 9.6, H = dbl ? 4.3 : 3, W = 2.5, red = C('#d6101f'), glass = C('#1c242c'), b = new Builder();
    b.box(0, H / 2 + 0.3, 0, W, H, L, red, 0, C('#ece9e2'));
    b.box(0, 1.75, 0, W + 0.04, 0.95, L - 0.9, glass);
    if (dbl) b.box(0, 3.75, 0, W + 0.04, 0.85, L - 0.5, glass);
    b.box(0, 1.6, L / 2 + 0.01, W - 0.3, 1.5, 0.03, glass);
    for (const z of [-L / 2 + 1.8, L / 2 - 2.2]) for (const x of [-1, 1]) b.cyl(x * (W / 2 - 0.12), 0, z, 0.5, 0.5, 0.01, black, 10), b.box(x * (W / 2 - 0.1), 0.5, z, 0.3, 1, 1, black);
    const m = b.mesh(mat); m.castShadow = true;
    const tex = canvasTexture(256, 64, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffc928'; g.font = '800 44px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText(numberText, 8, 34); g.font = '700 26px Arial, sans-serif'; const w = g.measureText(dest).width; g.save(); g.translate(250, 34); g.scale(Math.min(1, 150 / w), 1); g.textAlign = 'right'; g.fillText(dest, 0, 0); g.restore(); }, false);
    const blind = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.5, 0.55), new THREE.MeshBasicMaterial({ map: tex }));
    blind.position.set(0, dbl ? 2.72 : 2.6, L / 2 + 0.03); m.add(blind);
    const back = blind.clone(); back.position.z = -L / 2 - 0.03; back.rotation.y = Math.PI; back.scale.set(0.45, 1, 1); back.position.x = 0; m.add(back);
    return { m, L, W, H };
  }
  function carMesh(i) {
    const cab = i % 4 === 0, col = cab ? C('#16181b') : C(['#c9ccd1', '#7d1f1f', '#22406b', '#e9e9e4', '#3d3f43', '#2f5d50'][i % 6]), b = new Builder(), L = 4.3, W = 1.8;
    b.box(0, 0.62, 0, W, 0.7, L, col); b.box(0, cab ? 1.3 : 1.2, -0.2, W - 0.2, cab ? 0.75 : 0.55, cab ? 2.7 : 2.2, C('#1c242c'), 0, col);
    for (const z of [-1.4, 1.4]) for (const x of [-1, 1]) b.box(x * (W / 2 - 0.05), 0.33, z, 0.2, 0.66, 0.66, black);
    if (cab) b.box(0, 1.72, 0.4, 0.5, 0.14, 0.2, C('#f2c230'));
    const m = b.mesh(mat); m.castShadow = true; return { m, L, W, H: 1.5 };
  }
  const usable = Object.entries(routes).filter(([, r]) => r && r.length > 2);
  if (usable.length) {
    const made = [];
    BUSES.forEach((bd, i) => { const r = routes[bd[3]] || usable[i % usable.length][1]; made.push({ ...busMesh(bd[0], bd[1], bd[2]), pts: r, bus: bd[0] }); });
    for (let i = 0; i < 12; i++) made.push({ ...carMesh(i), pts: usable[i % usable.length][1] });
    const perRoute = new Map();
    made.forEach((v, i) => {
      v.acc = pathLen(v.pts); v.len = v.acc[v.acc.length - 1];
      const n = perRoute.get(v.pts) || 0; perRoute.set(v.pts, n + 1);
      v.s = (n * 47 + hash(i) * 12) % v.len; v.speed = 7; v.seg = 0;
      scene.add(v.m);
      v.body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -50, 0));
      physics.createCollider(RAPIER.ColliderDesc.cuboid(v.W / 2, v.H / 2, v.L / 2).setTranslation(0, v.H / 2 + 0.3, 0).setFriction(0.6).setRestitution(0.4), v.body);
      v.pos = new THREE.Vector3(); v.dir = new THREE.Vector3(0, 0, 1);
      life.vehicles.push(v);
    });
  }

  // ------------------------------------------------------------ Elizabeth line train in the cutting
  let train = null;
  {
    const line = [...data.rails].filter(r => r.k === 'rail').sort((a, b) => (Math.max(...b.p.map(p => p[0])) - Math.min(...b.p.map(p => p[0]))) - (Math.max(...a.p.map(p => p[0])) - Math.min(...a.p.map(p => p[0]))))[0];
    if (line) {
      const pts = line.p[0][0] < line.p[line.p.length - 1][0] ? line.p : [...line.p].reverse();
      const ext = [[pts[0][0] - 220, pts[0][1] - 18], ...pts, [pts[pts.length - 1][0] + 220, pts[pts.length - 1][1] + 8]];
      const cars = [];
      for (let i = 0; i < 5; i++) {
        const b = new Builder(), L = 22;
        b.box(0, 2.1, 0, 2.8, 3.4, L, C('#eeeeee'), 0, C('#c9ccd0'));
        b.box(0, 2.6, 0, 2.84, 1, L - 1.2, C('#1b2026'));
        b.box(0, 1.05, 0, 2.84, 0.5, L, C('#6950a1'));
        if (i === 0 || i === 4) b.box(0, 2.2, (i ? -1 : 1) * (L / 2 + 0.01), 2.6, 2.6, 0.04, C('#15181c'));
        const m = b.mesh(mat); scene.add(m);
        const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -80, 0));
        physics.createCollider(RAPIER.ColliderDesc.cuboid(1.4, 1.7, L / 2).setTranslation(0, 2.1, 0).setRestitution(0.5), body);
        cars.push({ m, body });
      }
      const acc = pathLen(ext);
      train = { cars, pts: ext, acc, len: acc[acc.length - 1], s: 0, dir: 1, wait: 6 };
    }
  }
  function along(pts, acc, s, out) {
    let i = 0; while (i < acc.length - 2 && acc[i + 1] < s) i++;
    const t = Math.max(0, Math.min(1, (s - acc[i]) / (acc[i + 1] - acc[i] || 1)));
    out.x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t; out.y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    out.dx = pts[i + 1][0] - pts[i][0]; out.dy = pts[i + 1][1] - pts[i][1];
    const l = Math.hypot(out.dx, out.dy) || 1; out.dx /= l; out.dy /= l; return out;
  }

  // ------------------------------------------------------------ pigeons
  const flocks = [];
  {
    const spots = [[world.spawn[0] - 6, world.spawn[1] + 6], [world.spawn[0] - 60, world.spawn[1] + 55], [world.spawn[0] - 110, world.spawn[1] + 70], [world.spawn[0] - 40, world.spawn[1] - 95]].filter(s => free(s[0], s[1], 0));
    const N = 9, b = new Builder(), grey = C('#7d8590');
    b.blob(0, 0.09, 0, 0.07, 0.07, 0.12, grey, 6, 4); b.blob(0, 0.17, 0.1, 0.04, 0.045, 0.045, C('#56606b'), 6, 3); b.box(0, 0.09, -0.13, 0.07, 0.015, 0.1, C('#4a5058'));
    const inst = new THREE.InstancedMesh(b.geometry(), mat, spots.length * N);
    inst.frustumCulled = false; scene.add(inst);
    spots.forEach((s, f) => { const birds = []; for (let i = 0; i < N; i++) birds.push({ hx: s[0] + (rnd() - 0.5) * 5, hy: s[1] + (rnd() - 0.5) * 5, x: 0, y: 0, h: 0, yaw: rnd() * 6, fly: 0, vx: 0, vy: 0, peck: rnd() * 6 }); birds.forEach(b => { b.x = b.hx; b.y = b.hy; }); flocks.push({ s, birds, base: f * N }); });
    life.pigeons = inst;
  }

  // ------------------------------------------------------------ per-frame
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1), o = {};
  const UP = new THREE.Vector3(0, 1, 0);
  let tick = 0, time = 0;
  life.update = (dt, player, camera) => {
    time += dt; tick++;
    const px = player.pos.x, py = -player.pos.z, raeSpeed = player.vel.length();

    for (const p of life.props) {
      if (p.body.isSleeping()) continue;
      const t = p.body.translation(), r = p.body.rotation();
      p.mesh.position.set(t.x, t.y, t.z); p.mesh.quaternion.set(r.x, r.y, r.z, r.w);
      if (!p.scored) { const v = p.body.linvel(); if (v.x * v.x + v.y * v.y + v.z * v.z > 2.2) { p.scored = true; life.chaos += p.points; if (life.onChaos) life.onChaos(life.chaos, p.name); } }
      if (t.y < TRENCH - 20) p.body.sleep();
    }
    if (tick % 20 === 0) for (const p of life.props) p.mesh.visible = Math.abs(p.mesh.position.x - px) < 130 && Math.abs(-p.mesh.position.z - py) < 130;

    // vehicles
    for (const v of life.vehicles) {
      v.s += v.speed * dt; if (v.s > v.len) v.s -= v.len;
      along(v.pts, v.acc, v.s, o);
      const yaw = Math.atan2(o.dx, -o.dy);
      v.pos.set(o.x, 0, -o.y); v.dir.set(o.dx, 0, -o.dy);
      v.m.position.copy(v.pos); v.m.rotation.y = yaw;
      q4.setFromAxisAngle(UP, yaw);
      v.body.setNextKinematicTranslation(v.pos); v.body.setNextKinematicRotation(q4);
    }
    // train
    if (train) {
      if (train.wait > 0) { train.wait -= dt; if (train.wait <= 0) train.s = train.dir > 0 ? 0 : train.len; }
      else { train.s += train.dir * 20 * dt; if (train.s > train.len + 130 || train.s < -130) { train.dir *= -1; train.wait = 14 + Math.random() * 14; } }
      train.cars.forEach((c, i) => {
        const s = train.s - train.dir * i * 23;
        if (train.wait > 0 || s < 0 || s > train.len) { c.m.visible = false; c.body.setNextKinematicTranslation({ x: 0, y: -80, z: 0 }); return; }
        along(train.pts, train.acc, s, o);
        const yaw = Math.atan2(o.dx, -o.dy);
        c.m.visible = true; c.m.position.set(o.x, TRENCH, -o.y); c.m.rotation.y = yaw;
        c.body.setNextKinematicTranslation(c.m.position); c.body.setNextKinematicRotation(q4.setFromAxisAngle(UP, yaw));
      });
    }

    // people
    for (const p of life.people) {
      const dxp = p.x - px, dyp = p.y - py, far = Math.abs(dxp) > 110 || Math.abs(dyp) > 110;
      p.g.visible = !far;
      if (p.state === 'walk') {
        const a = p.from.p, b = p.to.p, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
        p.t += p.speed * dt / len;
        if (p.t >= 1) { const opts = p.to.next.filter(n => n !== p.from); const nx = opts.length ? opts[Math.floor(Math.random() * opts.length)] : p.from; p.from = p.to; p.to = nx; p.t = 0; }
        const dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
        p.x = a[0] + (b[0] - a[0]) * p.t - dy * p.side; p.y = a[1] + (b[1] - a[1]) * p.t + dx * p.side;
        const yaw = Math.atan2(dx, -dy); let d = yaw - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, 8 * dt);
        if (far) { if (tick % 30 === 0) p.body.setNextKinematicTranslation({ x: p.x, y: 0.86 * p.tall, z: -p.y }); continue; }
        p.phase += dt * p.speed * 5.5;
        const sw = Math.sin(p.phase);
        p.g.position.set(p.x, 0.86 * p.tall + Math.abs(sw) * 0.03, -p.y); p.g.rotation.set(0, p.yaw, 0);
        p.legs[0].rotation.x = sw * 0.6; p.legs[1].rotation.x = -sw * 0.6;
        p.body.setNextKinematicTranslation({ x: p.x, y: 0.86 * p.tall, z: -p.y });
        // bowled over by Rae?
        const dist = Math.hypot(dxp, dyp), dh = player.pos.y - 0.86 * p.tall;
        if (dist < 0.75 && Math.abs(dh) < 1.2 && raeSpeed > 3.2) knock(p, player.vel.x * 0.9, 3 + raeSpeed * 0.25, player.vel.z * 0.9, true);
        else for (const v of life.vehicles) {
          const rx = p.x - v.pos.x, rz = -p.y - v.pos.z, f = rx * v.dir.x + rz * v.dir.z, s = rx * -v.dir.z + rz * v.dir.x;
          if (f > 0 && f < v.L / 2 + 0.6 && Math.abs(s) < v.W / 2 + 0.2) { knock(p, v.dir.x * 9 + s * 3, 5, v.dir.z * 9, false); break; }
        }
      } else {
        p.timer += dt;
        const t = p.body.translation(), r = p.body.rotation();
        p.g.position.set(t.x, t.y, t.z); p.g.quaternion.set(r.x, r.y, r.z, r.w);
        p.x = t.x; p.y = -t.z;
        const v = p.body.linvel();
        if ((p.timer > 6 && Math.hypot(v.x, v.y, v.z) < 0.6) || p.timer > 14 || t.y < TRENCH - 3) {
          // dust off and carry on from the nearest bit of pavement
          let best = walkNodes[0], bd = Infinity;
          const lost = t.y < -1 || world.inCutting(p.x, p.y) || world.inBuilding(p.x, p.y);
          if (lost) best = walkNodes[Math.floor(Math.random() * walkNodes.length)];
          else for (const n of walkNodes) { const d = Math.hypot(n.p[0] - p.x, n.p[1] - p.y); if (d < bd) { bd = d; best = n; } }
          p.from = best; p.to = best.next[Math.floor(Math.random() * best.next.length)]; p.t = 0; p.state = 'walk';
          p.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
          p.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
          p.g.rotation.set(0, p.yaw, 0);
        }
      }
    }

    // pigeons: peck about, then scatter when Rae gets close
    if (life.pigeons) {
      for (const f of flocks) for (let i = 0; i < f.birds.length; i++) {
        const b = f.birds[i], d = Math.hypot(b.x - px, b.y - py);
        if (b.fly <= 0 && d < 4.5 && player.pos.y < 3) { b.fly = 5 + Math.random() * 3; const a = Math.atan2(b.y - py, b.x - px) + (Math.random() - 0.5); b.vx = Math.cos(a) * (5 + Math.random() * 3); b.vy = Math.sin(a) * (5 + Math.random() * 3); }
        if (b.fly > 0) {
          b.fly -= dt;
          const up = b.fly > 2.5;
          b.x += b.vx * dt * (up ? 1 : 0.4); b.y += b.vy * dt * (up ? 1 : 0.4);
          b.h += ((up ? 7 : 0) - b.h) * Math.min(1, (up ? 1.5 : 1.2) * dt);
          if (!up) { b.vx += (b.hx - b.x) * dt; b.vy += (b.hy - b.y) * dt; }
          b.yaw = Math.atan2(b.vx, -b.vy);
          if (b.fly <= 0) { b.h = 0; b.hx = b.x; b.hy = b.y; if (!free(b.x, b.y, 0)) { b.x = b.hx = f.s[0] + (Math.random() - 0.5) * 4; b.y = b.hy = f.s[1] + (Math.random() - 0.5) * 4; } }
        } else b.peck += dt;
        const flap = b.fly > 0 ? Math.sin(time * 30 + i) * 0.5 : 0, peck = b.fly > 0 ? 0 : Math.max(0, Math.sin(b.peck * 3 + i)) * 0.5;
        m4.compose(v3.set(b.x, b.h + 0.02, -b.y), q4.setFromEuler(e4.set(peck, b.yaw, flap, 'YXZ')), s3);
        life.pigeons.setMatrixAt(f.base + i, m4);
      }
      life.pigeons.instanceMatrix.needsUpdate = true;
    }

    // speech bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.t += dt;
      v3.copy(b.pos); v3.y += 1.4 + b.t * 0.5; v3.project(camera);
      const vis = v3.z < 1 && b.t < 2.2;
      b.el.style.display = vis ? 'block' : 'none';
      b.el.style.transform = `translate(-50%, -100%) translate(${(v3.x * 0.5 + 0.5) * innerWidth}px, ${(-v3.y * 0.5 + 0.5) * innerHeight}px)`;
      b.el.style.opacity = Math.min(1, (2.2 - b.t) * 2);
      if (b.t > 2.4) { b.el.remove(); bubbles.splice(i, 1); }
    }
  };
  return life;
}
