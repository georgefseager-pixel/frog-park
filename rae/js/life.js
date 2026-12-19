// Everything that moves or can be knocked over in Ealing: street clutter, people, buses, cars, trains, pigeons.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { Builder, C, hash, nearestOnSeg, canvasTexture } from './geo.js';

const TRENCH = -5.5;
const BUS_FLIP = true, CAR_FLIP = true, BIKE_FLIP = true;      // which way each model came out facing
const FLEE = ['She\'s going to blow!', 'Uh oh.', 'RUN!', 'Not the bear!', 'Leg it!', 'Nope nope nope'];
const AWW = ['Aww!', 'Is that a bear?', 'So cute!', 'Whose is this?', '*takes photo*', 'Look, a bunny!', 'Emotional support what?'];
const QUEUE = ['I was here first!', 'There\'s a QUEUE.', 'Typical.', 'Forty minutes I\'ve waited!'];
const SHOUTS = ['Oi!', 'Mind out!', 'My latte!', 'Is that a rabbit?!', 'Not again…', 'Blimey!', 'Excuse me!', 'My shopping!', 'Rude.', 'I\'m calling the council!', 'Watch it!', 'Oh for heaven\'s sake', 'That bear\'s a menace!'];

// Bus routes that really serve Ealing Broadway: [number, blind, double-decker?, which road]
const BUSES = [
  ['207', 'White City', true, 'ew'], ['SL8', 'Uxbridge', true, 'we'], ['65', 'Kingston', true, 'sn'], ['E2', 'Brentford', true, 'ns'],
  ['483', 'Harrow', true, 'we'], ['E1', 'Greenford', true, 'ns'], ['112', 'North Finchley', false, 'sn'], ['226', 'Golders Green', false, 'ns'],
  ['297', 'Willesden', true, 'sn'], ['E9', 'Yeading', true, 'ew'],
];

export function createLife(scene, RAPIER, physics, world, hud, kit = null) {
  const data = world.data, [X0, X1, Y0, Y1] = data.bounds;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const life = { chaos: 0, onChaos: null, onEvent: null, props: [], people: [], vehicles: [] };
  const emit = (type, a, b) => { if (life.onEvent) life.onEvent(type, a, b); };
  life.score = (n, why) => { life.chaos += n; if (life.onChaos) life.onChaos(life.chaos, why); };
  const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const free = (x, y, m = 0.3) => x > X0 + 2 && x < X1 - 2 && y > Y0 + 2 && y < Y1 - 2 && !world.inBuilding(x, y) && !world.inCutting(x, y) && !world.onRoad(x, y, m);

  // A model, scaled so it is `len` long, sat on the ground, pointing along +z. flip: the model came out facing backwards.
  const gltf = new GLTFLoader();
  life.loadModel = (url, len, flip, done) => gltf.load(url, g => {
    const m = g.scene, box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const longX = size.x > size.z, k = len / (longX ? size.x : size.z), inner = new THREE.Group(), outer = new THREE.Group();
    m.position.set(-c.x, -box.min.y, -c.z); inner.add(m); inner.rotation.y = (longX ? -Math.PI / 2 : 0) + (flip ? Math.PI : 0);
    outer.add(inner); outer.scale.setScalar(k);
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.metalness = 0; o.material.roughness = 0.75; } });
    done(outer, { W: (longX ? size.z : size.x) * k, H: size.y * k });
  });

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
    const prop = { mesh, body, points: o.points ?? 10, scored: false, name: o.name };
    life.props.push(prop);
    return prop;
  }
  life.addProp = addProp;
  const black = C('#1d1f22'), gold = C('#c9a227');
  const bin = (x, y) => addProp('bin', b => { b.cyl(0, -0.5, 0, 0.27, 0.3, 0.8, black, 10); b.cyl(0, 0.3, 0, 0.31, 0.31, 0.08, gold, 10); b.cyl(0, 0.38, 0, 0.3, 0.2, 0.14, black, 10); },
    RAPIER.ColliderDesc.cylinder(0.5, 0.3), x, y, 0.5, 0, { density: 30, points: 10, name: 'bin' });
  const bench = (x, y, rot) => addProp('bench', b => { const w = C('#6b4a2e'), ir = C('#22252a'); b.box(0, 0.02, 0, 1.8, 0.07, 0.5, w); b.box(0, 0.32, -0.24, 1.8, 0.4, 0.06, w); for (const e of [-0.8, 0.8]) { b.box(e, -0.2, 0, 0.08, 0.45, 0.5, ir); } },
    RAPIER.ColliderDesc.cuboid(0.9, 0.42, 0.27), x, y, 0.43, rot, { density: 60, points: 15, name: 'bench' });
  const bike = (x, y, rot, lime) => addProp(lime ? 'lime' : 'bike' + Math.floor(rnd() * 4), b => {
    const f = lime ? C('#3ddc3d') : C(['#2f4f8f', '#a33', '#333', '#d4d4d4'][Math.floor(rnd() * 4)]), t = C('#1a1a1a');
    const w = lime ? 0.1 : 0.06, fw = lime ? 0.11 : 0.06;
    for (const e of [-0.52, 0.52]) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.box(e + Math.cos(a) * 0.3, -0.2 + Math.sin(a) * 0.3, 0, 0.2, 0.06, w, t, 0); } b.box(e, -0.2, 0, 0.1, 0.1, w + 0.04, C('#9aa1a8')); }
    b.box(0, 0.0, 0, 0.9, fw, fw, f); b.box(-0.2, 0.2, 0, fw, 0.5, fw, f); b.box(0.42, 0.25, 0, fw, 0.6, fw, f);
    b.box(-0.2, 0.47, 0, 0.3, 0.07, 0.18, t); b.box(0.42, 0.56, 0, 0.06, 0.05, 0.5, t);
    if (lime) { b.box(0.55, 0.3, 0, 0.25, 0.22, 0.3, C('#e9e9e9')); b.box(-0.5, 0.12, 0, 0.3, 0.05, 0.14, f); b.box(0.05, 0.1, 0, 0.35, 0.16, 0.13, C('#2b2b2b')); }
  }, RAPIER.ColliderDesc.cuboid(0.85, 0.5, 0.24), x, y, 0.52, rot, { density: 25, points: 10, name: lime ? 'Lime bike' : 'bike' });
  const postbox = (x, y) => addProp('postbox', b => { const r = C('#c8102e'); b.cyl(0, -0.8, 0, 0.3, 0.3, 0.12, black, 12); b.cyl(0, -0.68, 0, 0.26, 0.26, 1.25, r, 12); b.cyl(0, 0.57, 0, 0.3, 0.12, 0.2, r, 12); b.box(0, 0.25, 0.26, 0.22, 0.05, 0.03, black); },
    RAPIER.ColliderDesc.cylinder(0.8, 0.28), x, y, 0.8, 0, { density: 120, points: 30, name: 'post box' });
  const table = (x, y) => addProp('table', b => { const m = C('#b9bcc0'); b.cyl(0, 0.33, 0, 0.36, 0.36, 0.04, m, 12); b.cyl(0, -0.36, 0, 0.04, 0.04, 0.7, m, 6); b.cyl(0, -0.37, 0, 0.22, 0.22, 0.03, m, 10); b.cyl(0.1, 0.37, 0.05, 0.04, 0.035, 0.1, C('#f4f1ea'), 6); },
    RAPIER.ColliderDesc.cylinder(0.37, 0.34), x, y, 0.37, 0, { density: 20, points: 10, name: 'café table' });
  const chair = (x, y, rot) => addProp('chair', b => { const m = C('#8f9498'); b.box(0, 0, 0, 0.4, 0.04, 0.4, m); b.box(0, 0.22, -0.19, 0.4, 0.4, 0.04, m); for (const [ex, ez] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) b.box(ex, -0.22, ez, 0.03, 0.44, 0.03, m); },
    RAPIER.ColliderDesc.cuboid(0.2, 0.43, 0.2), x, y, 0.44, rot, { density: 15, points: 5, name: 'chair' });
  const aboard = (x, y, rot, k) => addProp('aboard' + k % 4, b => { const c = C(['#263238', '#7a1c1c', '#1f4d3a', '#3d2f5b'][k % 4]); b.box(0, 0, 0.12, 0.6, 0.95, 0.04, c); b.box(0, 0, -0.12, 0.6, 0.95, 0.04, c); b.box(0, 0.1, 0.145, 0.46, 0.55, 0.01, C('#f1ede2')); b.box(0, 0.1, -0.145, 0.46, 0.55, 0.01, C('#f1ede2')); },
    RAPIER.ColliderDesc.cuboid(0.3, 0.48, 0.16), x, y, 0.48, rot, { density: 15, points: 5, name: 'A-board' });
  const crate = (x, y, h, k) => Object.assign(addProp('crate' + k % 3, b => { b.box(0, 0, 0, 0.6, 0.3, 0.4, C('#3c6e47')); b.box(0, 0.17, 0, 0.54, 0.08, 0.34, C(['#e8502a', '#f2c230', '#7fb23a'][k % 3])); },
    RAPIER.ColliderDesc.cuboid(0.3, 0.17, 0.2), x, y, h, 0, { density: 20, points: 5, name: 'fruit crate' }), { fruit: ['#e8502a', '#f2c230', '#7fb23a'][k % 3] });
  const cone = (x, y) => addProp('cone', b => { b.box(0, -0.31, 0, 0.42, 0.04, 0.42, C('#ff6a13')); b.cyl(0, -0.3, 0, 0.17, 0.03, 0.62, C('#ff6a13'), 10); b.cyl(0, -0.08, 0, 0.115, 0.085, 0.14, C('#f4f4f4'), 10, false); },
    RAPIER.ColliderDesc.cone(0.32, 0.2), x, y, 0.33, 0, { density: 20, points: 5, name: 'cone' });
  const barrier = (x, y, rot) => addProp('barrier', b => { b.box(0, 0.25, 0, 1.9, 0.28, 0.05, C('#e23b2e')); b.box(0, 0.25, 0.03, 0.5, 0.28, 0.01, C('#f4f4f4')); b.box(0, -0.05, 0, 1.9, 0.1, 0.05, C('#f4f4f4')); for (const e of [-0.85, 0.85]) { b.box(e, -0.15, 0, 0.06, 0.8, 0.06, C('#e23b2e')); b.box(e, -0.52, 0, 0.1, 0.06, 0.5, C('#333')); } },
    RAPIER.ColliderDesc.cuboid(0.95, 0.55, 0.2), x, y, 0.56, rot, { density: 12, points: 10, name: 'barrier' });

  const trolley = (x, y, rot) => addProp('trolley', b => {
    const m = C('#aeb4b9'), r = C('#d2202f');
    for (const z of [-0.26, 0.26]) { b.box(0, 0.12, z, 0.85, 0.5, 0.03, m); b.box(0, -0.38, z, 0.8, 0.04, 0.04, m); }
    b.box(0.42, 0.12, 0, 0.03, 0.5, 0.52, m); b.box(-0.42, 0.14, 0, 0.03, 0.54, 0.52, m); b.box(0, -0.12, 0, 0.85, 0.03, 0.52, m);
    b.box(-0.52, 0.45, 0, 0.05, 0.05, 0.6, r); for (const z of [-0.26, 0.26]) b.box(-0.47, 0.42, z, 0.12, 0.04, 0.04, m);
    for (const x of [-0.36, 0.36]) for (const z of [-0.24, 0.24]) b.cyl(x, -0.5, z, 0.06, 0.06, 0.1, black, 6);
  }, RAPIER.ColliderDesc.cuboid(0.45, 0.5, 0.28), x, y, 0.5, rot, { density: 18, points: 10, name: 'trolley', friction: 0.3 });
  // things people drop: a small pool that gets reused
  const drops = [];
  life.drop = (kind, x, h, z, vx, vy, vz) => {
    let d;
    if (drops.length < 36) {
      d = kind === 'cup'
        ? addProp('cup', b => { b.cyl(0, -0.07, 0, 0.04, 0.05, 0.14, C('#f4f1ea'), 8); b.cyl(0, 0.07, 0, 0.052, 0.052, 0.02, C('#2b2b2b'), 8); }, RAPIER.ColliderDesc.cylinder(0.08, 0.05), x, -z, h, 0, { density: 30, points: 5, name: 'coffee' })
        : addProp('orange', b => b.blob(0, 0, 0, 0.075, 0.075, 0.075, C('#f08a1c'), 7, 5), RAPIER.ColliderDesc.ball(0.075), x, -z, h, 0, { density: 30, points: 2, name: 'orange', restitution: 0.5 });
      d.kind = kind; drops.push(d);
    } else {
      d = drops.find(q => q.kind === kind && q.body.isSleeping()) || drops.find(q => q.kind === kind) || drops[0];
      d.body.setTranslation({ x, y: h, z }, true);
    }
    d.scored = true; d.mesh.visible = true;
    d.body.setLinvel({ x: vx, y: vy, z: vz }, true); d.body.setAngvel({ x: rnd() * 8, y: rnd() * 8, z: rnd() * 8 }, true); d.body.wakeUp();
  };

  for (const p of data.bins) if (free(p[0], p[1], 0)) bin(p[0], p[1]);
  for (const p of data.benches) if (!world.inBuilding(p[0], p[1]) && !world.inCutting(p[0], p[1])) bench(p[0], p[1], p[2] >= 0 ? -p[2] * Math.PI / 180 : hash(p[0]) * 6);
  for (const p of data.postboxes) if (free(p[0], p[1], 0)) postbox(p[0], p[1]);
  let bikes = 0;
  for (const p of data.bikes) {
    if (bikes > 48 || !free(p[0], p[1], 0)) continue;
    const n = Math.min(4, Math.max(1, Math.round(p[2] / 3))), rot = hash(p[0] + p[1]) * Math.PI;
    for (let i = 0; i < n; i++) { bike(p[0] + Math.sin(rot) * i * 0.7, p[1] + Math.cos(rot) * i * 0.7, rot + (rnd() - 0.5) * 0.3, true).ride = 'lime'; bikes++; }
  }
  // Lime bikes: left in a heap wherever people felt like it
  const limeAt = (cx, cy, n) => { for (let i = 0; i < n; i++) { const x = cx + (rnd() - 0.5) * 2.5, y = cy + (rnd() - 0.5) * 2.5; if (free(x, y, 0)) bike(x, y, rnd() * 6, true).ride = 'lime'; } };
  for (const p of data.hire) limeAt(p[0], p[1], 3);
  limeAt(world.spawn[0] - 3, world.spawn[1] + 5, 2);      // and a couple dumped right outside the station, obviously
  limeAt(world.spawn[0] - 40, world.spawn[1] - 70, 2);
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
    if (/morrisons|sainsbury|tesco|m&s|marks|waitrose|lidl|iceland|tk maxx|primark|boots/i.test(poi.n)) {
      const t = px(2.4, 2.2); if (free(t[0], t[1], 0.5)) trolley(t[0], t[1], Math.atan2(dy, dx) + rnd()).ride = 'trolley';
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
  let lastShout = 0;
  function shout(pos, text, quiet) {
    if (quiet && time - lastShout < 0.5) return;
    lastShout = time;
    const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text;
    hud.appendChild(el); bubbles.push({ el, pos: pos.clone(), t: 0 });
    if (bubbles.length > 6) { bubbles[0].el.remove(); bubbles.shift(); }
  }
  life.shout = shout;
  life.addPerson = (i, o) => addPerson(i, o);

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
  function addPerson(i, o = {}) {
    // most people are near the station and The Broadway
    let start = walkNodes[Math.floor(rnd() * walkNodes.length)];
    for (let tries = 0; tries < 4 && Math.hypot(start.p[0] + 60, start.p[1] + 40) > 110; tries++) start = walkNodes[Math.floor(rnd() * walkNodes.length)];
    const coat = C(o.coat || COAT[i % COAT.length]), skin = C(SKIN[i % SKIN.length]), hair = C(['#2b1d14', '#111', '#7a5a3a', '#bfbfbf', '#a0522d'][i % 5]);
    const tall = 0.92 + rnd() * 0.16;
    if (kit && kit.ready) return addFigure(i, o, start, tall);
    const b = new Builder();
    b.box(0, 0.32, 0, 0.5, 0.75, 0.3, coat);                                  // torso
    b.blob(0, 0.9, 0, 0.17, 0.19, 0.18, skin, 8, 5);                          // head
    b.blob(0, 0.96, -0.03, 0.18, 0.15, 0.18, hair, 8, 4);                     // hair
    for (const s of [-1, 1]) b.box(s * 0.31, 0.3, 0, 0.11, 0.66, 0.14, coat);  // arms
    const bag = !o.kind && i % 3 === 0, cup = !o.kind && i % 4 === 1;
    if (bag) b.box(0.36, -0.05, 0.05, 0.1, 0.3, 0.26, C(['#e8c46a', '#eee', '#c0392b'][i % 3]));   // shopping bag
    if (cup) b.box(0.31, 0.02, 0.2, 0.09, 0.14, 0.09, C('#f4f1ea'));  // coffee cup
    if (o.kind === 'busker') { b.box(0.05, 0.25, 0.2, 0.34, 0.42, 0.1, C('#b5651d')); b.box(-0.3, 0.42, 0.2, 0.5, 0.06, 0.05, C('#3b2a1a')); b.cyl(0, 1.02, 0, 0.26, 0.2, 0.08, C('#3a3a3a'), 10); }
    if (o.kind === 'warden') { b.box(0, 0.32, 0, 0.52, 0.2, 0.32, C('#c9ccd0')); b.cyl(0, 1.03, 0, 0.2, 0.2, 0.08, C('#14213d'), 10); b.box(0, 1.03, 0.17, 0.3, 0.03, 0.14, C('#14213d')); }
    const g = new THREE.Group(), top = b.mesh(mat);
    top.castShadow = true; g.add(top);
    const legs = [-1, 1].map(s => { const l = new THREE.Mesh(legGeo, legMats[i % LEGS.length]); l.position.set(s * 0.12, -0.05, 0); l.castShadow = true; g.add(l); return l; });
    g.scale.setScalar(tall);
    scene.add(g);
    const sx = o.home ? o.home[0] : start.p[0], sy = o.home ? o.home[1] : start.p[1];
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(sx, (o.base || 0) + 0.86 * tall, -sy));
    physics.createCollider(RAPIER.ColliderDesc.capsule(0.55 * tall, 0.27 * tall).setDensity(55).setRestitution(0.3).setFriction(0.8), body);
    const p = { g, legs, body, tall, bag, cup, kind: o.kind || 'walker', home: o.home || null, face: o.face || 0, from: start, to: start.next[Math.floor(rnd() * start.next.length)], t: 0, side: (rnd() - 0.5) * 1.6, speed: 1.1 + rnd() * 0.7, phase: rnd() * 6,
      base: o.base || 0, state: o.home ? 'stand' : 'walk', standT: Infinity, timer: 0, cool: rnd() * 10, x: sx, y: sy, yaw: o.face || 0, gx: 0, gy: 0, gspeed: 0, then: null, moving: false };
    life.people.push(p);
    return p;
  }
  // the proper people: a Meshy body each, dressed differently (see people.js)
  function addFigure(i, o, start, tall) {
    const fig = kit.make({ kind: o.kind, coat: o.coat, rnd });
    const g = new THREE.Group(); fig.root.position.y = -0.86; g.add(fig.root); g.scale.setScalar(tall); scene.add(g);
    const sx = o.home ? o.home[0] : start.p[0], sy = o.home ? o.home[1] : start.p[1];
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(sx, (o.base || 0) + 0.86 * tall, -sy));
    physics.createCollider(RAPIER.ColliderDesc.capsule(0.55 * tall, 0.27 * tall).setDensity(55).setRestitution(0.3).setFriction(0.8), body);
    const p = { g, fig, legs: null, body, tall, bag: fig.acc.bag, cup: fig.acc.cup, kind: o.kind || 'walker', home: o.home || null, face: o.face || 0, from: start, to: start.next[Math.floor(rnd() * start.next.length)], t: 0, side: (rnd() - 0.5) * 1.6, speed: 1.1 + rnd() * 0.7, phase: rnd() * 6,
      base: o.base || 0, state: o.home ? 'stand' : 'walk', standT: Infinity, timer: 0, cool: rnd() * 10, x: sx, y: sy, yaw: o.face || 0, gx: 0, gy: 0, gspeed: 0, then: null, moving: false };
    life.people.push(p);
    return p;
  }
  const nearestNode = (x, y) => { let best = walkNodes[0], bd = Infinity; for (const n of walkNodes) { const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < bd) { bd = d; best = n; } } return best; };
  // send someone somewhere off the paths; then: 'rejoin' the paths, 'stand' for a bit, or 'home'
  const go = (p, x, y, speed, then, standT = 3) => { p.state = 'go'; p.gx = x; p.gy = y; p.gspeed = speed; p.then = then; p.standT = standT; p.timer = 0; };
  const rejoin = p => {
    if (p.home) return go(p, p.home[0], p.home[1], 1.6, 'home');
    const n = nearestNode(p.x, p.y); p.join = n; go(p, n.p[0], n.p[1], p.speed, 'node');
  };
  const flee = (p, fx, fy, line) => {
    if (p.state === 'down' || p.kind === 'warden' || p.kind === 'queue') return;      // nothing moves a British bus queue
    const d = Math.hypot(p.x - fx, p.y - fy) || 1, a = Math.atan2(p.y - fy, p.x - fx) + (Math.random() - 0.5) * 0.9;
    go(p, p.x + Math.cos(a) * 11, p.y + Math.sin(a) * 11, 4.4, 'rejoin');
    if (line && Math.random() < 0.5) shout(p.g.position, line, true);
  };
  life.scare = (x, y, r, chance = 1) => { for (const p of life.people) if (p.state !== 'down' && Math.abs(p.x - x) < r && Math.hypot(p.x - x, p.y - y) < r && Math.random() < chance) flee(p, x, y, FLEE[Math.floor(Math.random() * FLEE.length)]); };
  life.attract = (x, y, r, line) => {
    let n = 0;
    for (const p of life.people) if (p.state !== 'down' && p.kind === 'walker' && Math.hypot(p.x - x, p.y - y) < r && n < 12) {
      const a = Math.random() * 6.3; go(p, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 4, 'stand', 4 + Math.random() * 3);
      if (n++ < 3) shout(p.g.position, line);
    }
  };
  // something worth filming: a loose ring of passers-by gathers and gets their phones out
  life.gawk = (x, y, r = 22, lines = ['Are you getting this?', 'No way…', 'That\'s going on TikTok', 'Is it OK?!']) => {
    let n = 0;
    for (const p of life.people) if (p.state !== 'down' && p.kind === 'walker' && !p.chasing && Math.abs(p.x - x) < r && Math.hypot(p.x - x, p.y - y) < r && Math.random() < 0.6 && n < 7) {
      const a = Math.atan2(p.y - y, p.x - x) + (Math.random() - 0.5) * 0.8, d = 3 + Math.random() * 2.5;
      const gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d; if (world.inBuilding(gx, gy) || world.inCutting(gx, gy)) continue;
      go(p, gx, gy, 2.6, 'stand', 6 + Math.random() * 4); p.gawk = true;
      if (n++ < 2) setTimeout(() => shout(p.g.position, lines[Math.floor(Math.random() * lines.length)], true), 600 + Math.random() * 1200);
    }
  };
  if (walkNodes.length > 4) {
    for (let i = 0; i < 70; i++) addPerson(i);
    // queues at the bus stops nearest the station: stood in a neat line, begging to be bowled over
    const stops = [...world.stopsInfo].sort((a, b) => Math.hypot(a.at[0] - world.spawn[0], a.at[1] - world.spawn[1]) - Math.hypot(b.at[0] - world.spawn[0], b.at[1] - world.spawn[1])).slice(0, 5);
    let k = 70;
    for (const s of stops) for (let i = 0; i < 4; i++) {
      const x = s.at[0] + s.out[0] * 0.9 - s.dir[0] * (1.3 + i * 0.85), y = s.at[1] + s.out[1] * 0.9 - s.dir[1] * (1.3 + i * 0.85);
      if (free(x, y, -0.2)) addPerson(k++, { home: [x, y], face: Math.atan2(s.dir[0], -s.dir[1]), kind: 'queue' });
    }
    if (world.station) for (const w of world.station.waiting) addPerson(k++, { home: [w[0], w[1]], base: w[2], face: w[3], kind: 'queue' });      // waiting for trains
    // a busker outside the station, and the warden (who only cares once things get out of hand)
    const spot = (r0, a0) => { for (let r = r0; r < r0 + 14; r += 2) for (let a = a0; a < a0 + 6.3; a += 0.5) { const x = world.spawn[0] + Math.cos(a) * r, y = world.spawn[1] + Math.sin(a) * r; if (free(x, y, 1) && !life.people.some(q => q.home && Math.hypot(q.home[0] - x, q.home[1] - y) < 3)) return [x, y]; } return null; };
    const bs = spot(6, 2), ws = spot(11, 4.5);
    if (bs) life.busker = addPerson(k++, { home: bs, face: Math.atan2(world.spawn[0] - bs[0], -(world.spawn[1] - bs[1])), kind: 'busker', coat: '#6b3fa0' });
    if (ws) life.warden = addPerson(k++, { home: ws, face: Math.atan2(world.spawn[0] - ws[0], -(world.spawn[1] - ws[1])), kind: 'warden', coat: '#d4ea1c' });
  }
  const knocks = [];

  function knock(p, vx, vy, vz, byRae) {
    if (p.state === 'down') return;
    p.state = 'down'; p.timer = 0; p.chasing = false;
    if (life.fx) life.fx.thump({ x: p.x, y: (p.base || 0) + 0.2, z: -p.y }, Math.min(1, Math.hypot(vx, vz) / 10));
    const spin = { x: (rnd() - 0.5) * 8, y: (rnd() - 0.5) * 4, z: (rnd() - 0.5) * 8 };
    if (p.fig && !p.g.visible) p.fig.pose(0, false);
    if (p.fig && kit.ragdoll(p.fig, { x: vx, y: vy, z: vz }, spin)) p.body.setEnabled(false);       // floppy
    else {
      p.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
      p.body.setLinvel({ x: vx, y: vy, z: vz }, true);
      p.body.setAngvel(spin, true);
    }
    const lines = p.kind === 'queue' ? QUEUE : p.kind === 'busker' ? ['Everyone\'s a critic.'] : p.kind === 'warden' ? ['Right, that\'s IT.', 'Assaulting an officer!'] : SHOUTS;
    shout(p.g.position, lines[Math.floor(Math.random() * lines.length)]);
    const t = p.body.translation();
    if (p.bag) for (let i = 0; i < 3; i++) life.drop('orange', t.x, t.y + 0.2, t.z, vx * 0.5 + (Math.random() - 0.5) * 4, 3 + Math.random() * 3, vz * 0.5 + (Math.random() - 0.5) * 4);
    if (p.cup) life.drop('cup', t.x, t.y + 0.4, t.z, vx * 0.6, 5, vz * 0.6);
    if (byRae) {
      life.score(p.kind === 'warden' ? 60 : 25, 'pedestrian');
      if (p.kind === 'queue') knocks.push(time); while (knocks.length && time - knocks[0] > 2.5) knocks.shift();
      life.scare(p.x, p.y, 7, 0.6);
    }
    emit('knock', p, { byRae, row: knocks.length });
  }
  life.knock = knock;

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
  // round the corners off so vehicles sweep round bends instead of snapping
  const smooth = pts => { for (let k = 0; k < 3; k++) { const out = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } out.push(pts[pts.length - 1]); pts = out; } return pts; };
  for (const k of Object.keys(routes)) if (routes[k] && routes[k].length > 2) routes[k] = smooth(routes[k]);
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
    return { m, L, W, H, blind, back };
  }
  function carMesh(i) {
    const cab = i % 4 === 0, col = cab ? C('#16181b') : C(['#c9ccd1', '#7d1f1f', '#22406b', '#e9e9e4', '#3d3f43', '#2f5d50'][i % 6]), b = new Builder(), L = 4.3, W = 1.8;
    b.box(0, 0.62, 0, W, 0.7, L, col); b.box(0, cab ? 1.3 : 1.2, -0.2, W - 0.2, cab ? 0.75 : 0.55, cab ? 2.7 : 2.2, C('#1c242c'), 0, col);
    for (const z of [-1.4, 1.4]) for (const x of [-1, 1]) b.box(x * (W / 2 - 0.05), 0.33, z, 0.2, 0.66, 0.66, black);
    if (cab) b.box(0, 1.72, 0.4, 0.5, 0.14, 0.2, C('#f2c230'));
    const m = b.mesh(mat); m.castShadow = true; return { m, L, W, H: 1.5, tint: cab ? '#1b1d20' : ['#d9dce0', '#a32a2a', '#2b4f86', '#f2f2ee', '#55585e', '#33705f', '#c7a23a', '#7a2f6b'][i % 8] };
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
      v.s = (n * 47 + hash(i) * 12) % v.len; v.max = v.bus ? 6.5 : 7.5 + hash(i + 'v') * 2; v.cur = v.max; v.seg = 0;
      v.vel = new THREE.Vector3(); v.dwell = 0; v.honk = 0; v.held = false; v.wait = 0; v.k = 0; v.stops = [];
      if (v.bus) {      // where along its route this bus pulls in: stops on its left, close to the line
        const o2 = {};
        for (const st of world.stopsInfo) {
          let best = null;
          for (let q = 0; q < v.len; q += 3) { along(v.pts, v.acc, q, o2); const d = Math.hypot(o2.x - st.at[0], o2.y - st.at[1]); if (!best || d < best.d) best = { d, q, left: (st.at[0] - o2.x) * -o2.dy + (st.at[1] - o2.y) * o2.dx }; }
          if (best && best.d < 7 && best.left > 0) v.stops.push(best.q);
        }
        v.stops.sort((a, b) => a - b);
        v.k = Math.max(0, v.stops.findIndex(q => q > v.s));
      }
      v.box = v.m; v.m = new THREE.Group(); v.m.add(v.box); scene.add(v.m);
      v.body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -50, 0));
      // car roofs and bonnets are springy; buses are not, so she can stand on them
      const cd = RAPIER.ColliderDesc.cuboid(v.W / 2, v.H / 2 - 0.03, v.L / 2).setTranslation(0, v.H / 2 + 0.03, 0).setFriction(0.6).setDensity(60).setRestitution(v.bus ? 0.3 : 0.85);
      if (!v.bus) cd.setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max);
      v.col = physics.createCollider(cd, v.body);
      v.yaw = null; v.roll = 0; v.pitch = 0; v.off = 0; v.offT = 0; v.pass = 0; v.hitCool = 0; v.wild = 0; v.rec = null; v.decided = false; v.sig = [];
      v.pos = new THREE.Vector3(); v.dir = new THREE.Vector3(0, 0, 1);
      life.vehicles.push(v);
    });
  }
  // the real models arrive a moment later and replace the boxes
  life.loadModel('models/bus.glb', 10.3, BUS_FLIP, (model, dim) => {
    for (const v of life.vehicles) {
      if (!v.bus) continue;
      const k = v.L / 10.3, m = model.clone(true); m.scale.multiplyScalar(k);
      v.m.remove(v.box); v.m.add(m);
      for (const [bl, z, ry, w] of [[v.blind, v.L / 2 * 0.985, 0, 1.7], [v.back, -v.L / 2 * 0.99, Math.PI, 0.8]]) { bl.scale.set(w / 2, 1, 1); bl.position.set(ry ? 0.45 : 0, dim.H * k * (ry ? 0.86 : 0.565), z); bl.rotation.y = ry; v.m.add(bl); }
    }
  });
  life.loadModel('models/car.glb', 4.3, CAR_FLIP, model => {
    for (const v of life.vehicles) {
      if (v.bus) continue;
      const m = model.clone(true), col = new THREE.Color(v.tint);
      m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.copy(col); } });
      v.m.remove(v.box); v.m.add(m);
    }
  });
  life.loadModel('models/bike.glb', 1.75, BIKE_FLIP, model => {
    const empty = new THREE.BufferGeometry();
    for (const p of life.props) {
      if (p.ride !== 'lime') continue;
      const m = model.clone(true); m.rotation.y = Math.PI / 2; m.position.y = -0.5;      // the prop's front is +x and its middle is half a metre up
      p.mesh.geometry = empty; p.mesh.add(m);
    }
  });
  // traffic lights: junctions take turns; a lone set of lights is a crossing that goes red now and then
  const junctions = [];
  for (const sg of data.signals) { let j = junctions.find(q => Math.hypot(q.x - sg[0], q.y - sg[1]) < 30); if (!j) junctions.push(j = { x: sg[0], y: sg[1], pts: [], fams: new Set(), phase: junctions.length * 5, lamps: [] }); j.pts.push(sg); }
  {
    const o2 = {}, lampGeo = new THREE.BoxGeometry(0.27, 0.27, 0.4);
    for (const [name, pts] of usable) {
      const acc = pathLen(pts), len = acc[acc.length - 1], fam = name === 'ew' || name === 'we' ? 0 : 1, list = [];
      for (const j of junctions) {
        let best = null;
        for (let q = 0; q < len; q += 2) { along(pts, acc, q, o2); const d = Math.hypot(o2.x - j.x, o2.y - j.y); if (!best || d < best.d) best = { d, q }; }
        if (best && best.d < 22 && best.q > 14) { list.push({ s: best.q - 12, j, fam }); j.fams.add(fam); }
      }
      for (const v of life.vehicles) if (v.pts === pts) v.sig = list;
    }
    for (const j of junctions) {
      j.f0 = j.fams.has(0) ? 0 : 1;
      if (!j.fams.size) continue;
      for (const p of j.pts) { const l = new THREE.Mesh(lampGeo, new THREE.MeshBasicMaterial({ color: 0xff3b30 })); l.position.set(p[0], 3.9, -p[1]); scene.add(l); j.lamps.push(l); }
    }
  }
  const isGreen = (j, fam) => { const t = (time + j.phase) % 20; return j.fams.size > 1 ? (fam === 0 ? t > 1 && t < 9 : t > 11 && t < 19) : t > 5; };
  // lost control: the vehicle becomes a real physics object and skids wherever it likes, then gets put back
  function goWild(v, side, kick = 5.5) {
    if (v.wild > 0 || v.rec) return false;
    v.wild = 0.001; v.still = 0; v.lastSp = v.cur; v.decided = false; v.pass = 0; v.off = 0; v.offT = 0; v.dwell = 0;
    const b = v.body;
    b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    b.setLinvel({ x: v.dir.x * v.cur - v.dir.z * side * kick, y: 0.3, z: v.dir.z * v.cur + v.dir.x * side * kick }, true);
    b.setAngvel({ x: 0, y: -side * (1.1 + Math.random()), z: 0 }, true);
    b.setLinearDamping(0.15); b.setAngularDamping(0.9); v.col.setFriction(0.1);
    return true;
  }
  life.goWild = goWild;
  function wildStep(v, dt) {
    const b = v.body, t = b.translation(), r = b.rotation(), lv = b.linvel();
    v.wild += dt;
    v.pos.set(t.x, t.y, t.z); v.m.position.copy(v.pos); v.m.quaternion.set(r.x, r.y, r.z, r.w);
    v3.set(0, 0, 1).applyQuaternion(v.m.quaternion); v.dir.set(v3.x, 0, v3.z).normalize(); v.vel.set(lv.x, lv.y, lv.z);
    const sp = Math.hypot(lv.x, lv.z);
    if (v.lastSp - sp > 1.6) emit('crash', v, v.lastSp - sp);
    v.lastSp = sp; v.cur = sp; v.still = sp < 0.5 ? v.still + dt : 0;
    if (v.still > 3.5 || v.wild > 12 || t.y < -3) {
      v.wild = 0; v.cur = 0; v.rec = { t: 0, p: v.pos.clone(), q: v.m.quaternion.clone() };
      b.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true); v.col.setFriction(0.6);
      let bd = Infinity;
      for (let q = 0; q < v.len; q += 3) { along(v.pts, v.acc, q, o); const d = Math.hypot(o.x - t.x, o.y + t.z); if (d < bd) { bd = d; v.s = q; } }
      v.k = Math.max(0, v.stops.findIndex(q => q > v.s));
      emit('recover', v);
    }
  }
  function pose(v, dt, snap, accel) {
    along(v.pts, v.acc, Math.min(v.len, v.s + v.L * 0.3), o); const fx = o.x, fy = o.y;
    along(v.pts, v.acc, Math.max(0, v.s - v.L * 0.3), o);
    let dx = fx - o.x, dy = fy - o.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const cx = (fx + o.x) / 2 + dy * v.off, cy = (fy + o.y) / 2 - dx * v.off;
    const want = Math.atan2(dx, -dy) - Math.max(-0.3, Math.min(0.3, (v.offT - v.off) * 0.13)) * Math.min(1, v.cur);
    if (v.yaw === null || snap) v.yaw = want;
    let d = want - v.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    const turn = d * Math.min(1, 10 * dt); v.yaw += turn;
    const k = Math.min(1, 6 * dt);
    v.roll += (Math.max(-0.1, Math.min(0.1, turn / Math.max(dt, 0.004) * v.cur * -0.012)) - v.roll) * k;
    if (!(Math.abs(v.roll) < 1)) v.roll = 0; if (!(Math.abs(v.pitch) < 1)) v.pitch = 0;
    v.pitch += (Math.max(-0.05, Math.min(0.07, -accel * 0.007)) - v.pitch) * k;
    v.pos.set(cx, 0, -cy); v.dir.set(dx, 0, -dy); v.vel.set(dx * v.cur, 0, -dy * v.cur);
    q4.setFromEuler(e4.set(v.pitch, v.yaw, v.roll, 'YXZ'));
    if (v.rec) {      // being put back on the road
      v.rec.t += dt / 2.5; const u = Math.min(1, v.rec.t), ease = u * u * (3 - 2 * u);
      v.m.position.lerpVectors(v.rec.p, v.pos, ease); v.m.quaternion.slerpQuaternions(v.rec.q, q4, ease);
      v.pos.copy(v.m.position);
      v.body.setNextKinematicTranslation(v.pos); v.body.setNextKinematicRotation(v.m.quaternion);
      if (u >= 1) v.rec = null;
    } else {
      v.m.position.copy(v.pos); v.m.quaternion.copy(q4);
      v.body.setNextKinematicTranslation(v.pos); v.body.setNextKinematicRotation(q4.setFromAxisAngle(UP, v.yaw));
    }
  }
  const byHandle = new Map(life.vehicles.map(v => [v.body.handle, v]));
  life.vehicleOf = body => byHandle.get(body.handle) || null;

  // ------------------------------------------------------------ trains
  // Four main-line tracks run through the station. Elizabeth line trains call at platforms 3 and 4; a fast one goes straight through on the far pair.
  const trains = [], trainCars = [];
  {
    const R = data.rails, east = p => p[0][0] < p[p.length - 1][0] ? p : [...p].reverse();
    const join = (w, e) => { const a = east(R[w].p), b2 = east(R[e].p); return [[a[0][0] - 260, a[0][1] - 22], ...a, ...b2, [b2[b2.length - 1][0] + 260, b2[b2.length - 1][1] + 10]]; };
    const ok = [9, 10, 11, 12, 15, 16, 17, 18].every(i => R[i] && R[i].k === 'rail');
    if (ok) {
      const CAR = 15.5, mk = (pts, dir, o) => {
        const acc = pathLen(pts), len = acc[acc.length - 1], t = { pts, acc, len, dir, cars: [], n: o.n, s: -999, v: 0, state: 'away', wait: o.wait, max: o.max, stopX: o.stopX, vel: new THREE.Vector3(), dirv: new THREE.Vector3(), fast: !o.stopX, horn: false };
        if (o.stopX) { let bd = 1e9; for (let q = 0; q < len; q += 2) { along(pts, acc, q, o2); if (Math.abs(o2.x - o.stopX) < bd) { bd = Math.abs(o2.x - o.stopX); t.stopS = q; } } }
        for (let i = 0; i < o.n; i++) {
          const g = new THREE.Group(), bx = new Builder();
          bx.box(0, 2.3, 0, 2.8, 3.4, CAR - 0.4, C('#eeeeee'), 0, C('#c9ccd0')); bx.box(0, 1.25, 0, 2.84, 0.9, CAR - 0.4, C('#6950a1'));
          const ph = bx.mesh(mat); g.add(ph); g.visible = false; scene.add(g);
          const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -80 - trainCars.length * 8, 0));
          physics.createCollider(RAPIER.ColliderDesc.cuboid(1.4, 1.75, CAR / 2 - 0.1).setTranslation(0, 2.2, 0).setRestitution(0.55).setFriction(0.8), body);
          const car = { m: g, ph, body, t, flip: i % 2 === 1, vel: t.vel, train: true, pos: g.position, dir: new THREE.Vector3(0, 0, 1), L: CAR - 0.4, W: 2.8, base: TRENCH, cur: 0 };
          t.cars.push(car); trainCars.push(car);
        }
        trains.push(t); return t;
      };
      const o2 = {};
      mk(join(9, 18), 1, { n: 6, max: 17, stopX: 150, wait: 5 });            // eastbound, platform 4
      mk(join(10, 15), -1, { n: 6, max: 17, stopX: 62, wait: 22 });          // westbound, platform 3
      const f1 = mk(join(12, 16), 1, { n: 4, max: 33, wait: 14 }), f2 = join(11, 17);      // the fast one: there on one track, back on the other
      f1.alt = { pts: f2, acc: pathLen(f2) }; f1.alt.len = f1.alt.acc[f1.alt.acc.length - 1];
      life.loadModel('models/train.glb', CAR, true, model => {
        for (const [x, y, r, h, flip] of world.parkedCars || []) { const m = model.clone(true); m.position.set(x, h, -y); m.rotation.y = Math.atan2(Math.cos(r), -Math.sin(r)) + (flip ? Math.PI : 0); scene.add(m); }      // stabled trains in the Underground platforms
        for (const c of trainCars) { const m = model.clone(true); if (c.flip) m.rotation.y = Math.PI; m.position.y = 0.25; c.m.remove(c.ph); c.m.add(m); } });
    }
  }
  life.trains = trains; life.trainCars = trainCars;
  for (const c of trainCars) byHandle.set(c.body.handle, c);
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
    life.pigeons = inst; life.flockCount = flocks.length;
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
      if (!p.scored && time > 4) { const v = p.body.linvel(); if (v.x * v.x + v.y * v.y + v.z * v.z > 2.2) { p.scored = true; life.chaos += p.points; if (life.onChaos) life.onChaos(life.chaos, p.name); emit('prop', p); } }
      if (t.y < TRENCH - 20) p.body.sleep();
    }
    if (tick % 20 === 0) for (const p of life.props) p.mesh.visible = !p.hidden && Math.abs(p.mesh.position.x - px) < 130 && Math.abs(-p.mesh.position.z - py) < 130;

    // traffic: follow the route, queue, obey the lights, pull in at stops, brake for Rae if there is time, swerve or hit her if not
    for (const j of junctions) { const g0 = isGreen(j, j.f0); for (const l of j.lamps) { l.material.color.setHex(g0 ? 0x35e06a : 0xff3b30); l.position.y = g0 ? 3.3 : 3.9; } }
    let heldCount = 0;
    const raeLow = player.pos.y < 1.7 && player.mode !== 'held';
    for (const v of life.vehicles) {
      v.hitCool -= dt; v.honk -= dt;
      if (v.wild > 0) { wildStep(v, dt); continue; }
      let target = v.rec ? 0 : v.max, held = false;
      for (const w of life.vehicles) {
        if (w === v || w.pts !== v.pts || w.wild > 0) continue;
        const gap = (w.s - v.s + v.len) % v.len, room = v.L / 2 + w.L / 2 + 2.5;
        if (gap < room + 7) { target = Math.min(target, Math.max(0, (gap - room) * 1.4)); if (w.held && gap < room + 3) held = true; }
      }
      // anything else in the way, whatever route it is on: a vehicle from another route sharing this lane, one cutting across, a crashed one
      for (let wi = 0; wi < life.vehicles.length; wi++) {
        const w = life.vehicles[wi];
        if (w === v || (w.pts === v.pts && !(w.wild > 0))) continue;
        const rx = w.pos.x - v.pos.x, rz = w.pos.z - v.pos.z, f = rx * v.dir.x + rz * v.dir.z, room = v.L / 2 + w.L / 2 + 2;
        if (f < -1 || f > room + 8) continue;
        const along = w.dir.x * v.dir.x + w.dir.z * v.dir.z, sd = Math.abs(rx * -v.dir.z + rz * v.dir.x);
        const reach = v.W / 2 + 0.4 + (Math.abs(along) > 0.8 ? w.W / 2 : w.L / 2);       // side on, it is as wide as it is long
        if (sd > reach || along < -0.8) continue;                                         // clear of it, or oncoming in the other lane
        const mine = life.vehicles.indexOf(v);
        const wf = -(rx * w.dir.x + rz * w.dir.z);                                        // how far ahead of it this one is
        if (!(w.wild > 0) && !w.rec && (f < 0.5 || (along < 0.8 && wf > 0)) && mine < wi) continue;   // side by side or crossing: the lower number goes first
        target = Math.min(target, Math.max(0, (f - room) * 1.4)); if ((w.held || w.wild > 0 || w.rec) && f < room + 3) held = true;
      }
      for (const st of v.sig) { const d = st.s - v.s; if (d > 0.5 && d < 22 && !isGreen(st.j, st.fam)) target = Math.min(target, Math.max(0, (d - 1.5) * 0.9)); }
      const near = Math.abs(v.pos.x - px) < 60 && Math.abs(-v.pos.z - py) < 60;
      if (v.pass > 0) { v.pass -= dt; target = Math.min(target, 3.5); if (v.pass <= 0) v.offT = 0; }
      if (near) {
        const rx = player.pos.x - v.pos.x, rz = player.pos.z - v.pos.z, f = rx * v.dir.x + rz * v.dir.z, sd = rx * -v.dir.z + rz * v.dir.x;
        const ahead = f - v.L / 2, inPath = raeLow && ahead > -0.4 && Math.abs(sd) < v.W / 2 + 0.45;
        const beep = () => { if (v.honk <= 0) { v.honk = 2.5 + Math.random() * 2; emit('honk', v); shout(v.pos, v.bus ? 'BEEEEP' : 'BEEP!', true); } };
        if (v.pass > 0) { /* edging round her */ }
        else if (inPath && ahead < 5 + v.cur * 1.3) {
          const stop = v.cur * v.cur / 16 + 0.8;      // how far it needs to pull up
          if (ahead > stop || v.cur < 2.5 || v.decided) { target = 0; held = true; beep(); }
          else {
            v.decided = true; target = 0;
            if (Math.random() < (v.bus ? 0.3 : 0.65) && goWild(v, sd > 0 ? -1 : 1)) { emit('swerve', v); continue; }
            beep();
          }
          if (v.cur < 0.2) { v.wait += dt; if (v.wait > 4.5) { v.wait = 0; v.pass = 5; v.offT = sd > 0 ? -2.3 : 2.3; } }
        } else { v.decided = false; v.wait = 0; }
        if (raeLow && v.cur > 3 && ahead > -0.8 && ahead < 0.5 && Math.abs(sd) < v.W / 2 + 0.25 && v.hitCool <= 0) { v.hitCool = 1.5; emit('hit', v); }
        if (target > 0 && v.pass <= 0) for (const p of life.people) {
          if (p.state === 'down') continue;
          const qx = p.x - v.pos.x, qz = -p.y - v.pos.z, pf = qx * v.dir.x + qz * v.dir.z;
          if (pf > v.L / 2 && pf < v.L / 2 + 3 + v.cur * 0.6 && Math.abs(qx * -v.dir.z + qz * v.dir.x) < v.W / 2 + 0.3) { target = 0; break; }
        }
      }
      if (v.stops.length) {
        if (v.dwell > 0) { v.dwell -= dt; target = 0; }
        else {
          const d = (v.stops[v.k] - v.s + v.len) % v.len;
          if (d < 14) target = Math.min(target, Math.max(1, d * 0.8));
          if (d < 1.2) { v.dwell = 3 + Math.random() * 2; v.k = (v.k + 1) % v.stops.length; if (near) emit('busstop', v); }
        }
      }
      v.held = held; if (held && v.cur < 0.3) heldCount++;
      const before = v.cur;
      v.cur += Math.max(-8 * dt, Math.min(3 * dt, target - v.cur));
      v.s += v.cur * dt; let wrapped = false; if (v.s > v.len) { v.s -= v.len; wrapped = true; }
      v.off += (v.offT - v.off) * Math.min(1, 1.6 * dt);
      pose(v, dt, wrapped, (v.cur - before) / Math.max(dt, 0.001));
    }
    if (heldCount >= 3) emit('jam', heldCount);
    // trains
    for (const t of trains) {
      if (t.state === 'away') {
        t.wait -= dt;
        if (t.wait <= 0) {
          if (t.alt) { const sw = { pts: t.pts, acc: t.acc, len: t.len }; t.pts = t.alt.pts; t.acc = t.alt.acc; t.len = t.alt.len; t.alt = sw; t.dir *= -1; }
          t.state = 'run'; t.s = t.dir > 0 ? 0 : t.len; t.v = t.max; t.horn = false; t.called = false;
        }
      } else {
        let target = t.max;
        if (t.state === 'dwell') { target = 0; t.wait -= dt; if (t.wait <= 0) { t.state = 'run'; t.called = true; emit('traindoors', t); } }
        else if (t.stopS !== undefined && !t.called) {
          const d = (t.stopS - t.s) * t.dir;                       // metres still to run to the stopping mark
          if (d < 0.6) { t.state = 'dwell'; t.wait = 9; t.v = 0; target = 0; emit('trainstop', t); }
          else target = Math.min(t.max, Math.sqrt(2 * 1.5 * d) + 0.6);
        }
        t.v += Math.max(-4 * dt, Math.min(1.3 * dt, target - t.v));
        t.s += t.dir * t.v * dt;
        const span = t.n * 15.5;
        if ((t.dir > 0 && t.s - span > t.len) || (t.dir < 0 && t.s + span < 0)) { t.state = 'away'; t.wait = t.fast ? 16 + Math.random() * 18 : 12 + Math.random() * 14; t.v = 0; }
      }
      const gone = t.state === 'away';
      for (let i = 0; i < t.cars.length; i++) {
        const c = t.cars[i], sc = t.s - t.dir * (i * 15.5 + 7.75);
        if (gone || sc < 0 || sc > t.len) { if (c.m.visible) { c.m.visible = false; c.body.setNextKinematicTranslation({ x: 0, y: -80 - i * 8, z: 0 }); } continue; }
        along(t.pts, t.acc, sc, o);
        const yaw = Math.atan2(o.dx * t.dir, -o.dy * t.dir);
        c.m.visible = true; c.m.position.set(o.x, TRENCH, -o.y); c.m.rotation.y = yaw;
        c.dir.set(Math.sin(yaw), 0, Math.cos(yaw)); c.cur = t.v;
        c.body.setNextKinematicTranslation(c.m.position); c.body.setNextKinematicRotation(q4.setFromAxisAngle(UP, yaw));
        if (i === 0) {
          t.dirv.set(o.dx * t.dir, 0, -o.dy * t.dir); t.vel.copy(t.dirv).multiplyScalar(t.v);
          const rx = player.pos.x - o.x, rz = player.pos.z + o.y, f = rx * t.dirv.x + rz * t.dirv.z, sd = Math.abs(rx * -t.dirv.z + rz * t.dirv.x);
          if (t.fast && !t.horn && f > 0 && f < 170 && sd < 60) { t.horn = true; emit('trainhorn', t); }
          // on the track in front of it
          if (t.v > 3 && sd < 1.7 && f > 7.2 && f < 9.4 + t.v * dt * 2 && player.pos.y < TRENCH + 3.6 && player.mode !== 'held' && !(t.hitCool > time)) { t.hitCool = time + 2; emit('hit', { train: true, bus: false, cur: t.v, dir: t.dirv, pos: c.m.position }); }
        }
      }
    }

    // people
    const calm = player.mode === 'walk' && raeSpeed < 4.8, charging = (player.mode === 'charge' || player.mode === 'ride') && player.charge > 0.3;
    let pi = 0;
    for (const p of life.people) {
      pi++;
      const dxp = p.x - px, dyp = p.y - py, far = Math.abs(dxp) > 110 || Math.abs(dyp) > 110;
      p.g.visible = !far && !p.hidden;
      if (p.hidden) continue;
      if (p.state === 'down') {
        p.timer += dt;
        const rag = p.fig && p.fig.rag;
        let t, speed;
        if (rag) { t = kit.ragAt(p.fig); speed = kit.ragSpeed(p.fig); p.g.position.set(t.x, t.y, t.z); if (p.g.visible) kit.syncRagdoll(p.fig); }
        else {
          t = p.body.translation(); const r = p.body.rotation(), v = p.body.linvel(); speed = Math.hypot(v.x, v.y, v.z);
          p.g.position.set(t.x, t.y, t.z); p.g.quaternion.set(r.x, r.y, r.z, r.w);
          if (p.fig) p.fig.pose(0, false, 1, time + pi);       // no ragdoll free: flail
        }
        p.x = t.x; p.y = -t.z;
        if ((p.timer > 5 && speed < 0.6) || p.timer > 12 || t.y < TRENCH - 3 || t.y < p.base - 8) {
          // dust off and carry on
          const lost = t.y < -1 || world.inCutting(p.x, p.y) || world.inBuilding(p.x, p.y);
          if (lost) { const n = p.home ? { p: p.home } : walkNodes[Math.floor(Math.random() * walkNodes.length)]; p.x = n.p[0]; p.y = n.p[1]; }
          if (rag) { kit.unragdoll(p.fig); p.body.setEnabled(true); p.g.quaternion.identity(); }
          p.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
          p.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
          p.body.setTranslation({ x: p.x, y: p.base + 0.86 * p.tall, z: -p.y }, true);
          p.g.rotation.set(0, p.yaw, 0);
          if (p.chaseAfter) { p.chasing = true; p.state = 'go'; p.then = 'rejoin'; } else rejoin(p);
        }
        continue;
      }
      let moving = true;
      if (p.state === 'walk') {
        const a = p.from.p, b = p.to.p, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
        p.t += p.speed * dt / len;
        if (p.t >= 1) { const opts = p.to.next.filter(n => n !== p.from); const nx = opts.length ? opts[Math.floor(Math.random() * opts.length)] : p.from; p.from = p.to; p.to = nx; p.t = 0; }
        const dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
        // ease back onto the line after wandering off it
        const tx = a[0] + (b[0] - a[0]) * p.t - dy * p.side, ty = a[1] + (b[1] - a[1]) * p.t + dx * p.side, k = Math.min(1, 6 * dt);
        p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
        if (Math.hypot(tx - p.x, ty - p.y) > 30) { p.x = tx; p.y = ty; }
        p.want = Math.atan2(dx, -dy); p.pace = p.speed;
      } else if (p.state === 'go') {
        if (p.chasing) { p.gx = px; p.gy = py; }
        const dx = p.gx - p.x, dy = p.gy - p.y, d = Math.hypot(dx, dy);
        p.timer += dt;
        const step = p.gspeed * dt, nx = p.x + dx / (d || 1) * step, ny = p.y + dy / (d || 1) * step;
        const blocked = (pi + tick) % 4 === 0 && (world.inBuilding(nx, ny) || world.inCutting(nx, ny));
        if (p.carry) {      // marching Rae off: never give up, and edge round buildings rather than stopping
          p.timer = 0;
          if (d >= 0.5) {
            const bad = (x, y) => world.inBuilding(x, y) || world.inCutting(x, y);
            if (!bad(nx, ny)) { p.x = nx; p.y = ny; }
            else { const sx = p.x + Math.sign(dx) * step, sy = p.y + Math.sign(dy) * step; if (!bad(sx, p.y)) p.x = sx; else if (!bad(p.x, sy)) p.y = sy; }
            p.want = Math.atan2(dx, -dy);
          } else moving = false;
        } else if (d < 0.5 || blocked || (p.timer > 9 && !p.chasing)) {
          if (p.chasing && !blocked) { moving = false; }
          else if (p.then === 'node' && !blocked) { p.from = p.join; p.to = p.join.next[Math.floor(Math.random() * p.join.next.length)]; p.t = 0; p.state = 'walk'; }
          else if (p.then === 'home' && d < 0.5) { p.state = 'stand'; p.standT = Infinity; p.want = p.face; }
          else if (p.then === 'stand' && !blocked) { p.state = 'stand'; p.timer = 0; }
          else if (p.then === 'rejoin' || blocked || p.timer > 9) { if (blocked && p.then === 'node') { p.x = p.join.p[0]; p.y = p.join.p[1]; } p.chasing = false; const h = p.home; if (blocked && h && p.then === 'home') { p.x = h[0]; p.y = h[1]; } rejoin(p); }
        } else { p.x = nx; p.y = ny; p.want = Math.atan2(dx, -dy); }
        p.pace = p.gspeed;
      } else {      // stand
        moving = false; p.timer += dt;
        if (p.gawk) { p.watch = true; if (p.timer > p.standT - 0.1) p.gawk = false; }
        if (p.watch) p.want = Math.atan2(px - p.x, -(py - p.y));
        if (p.timer > p.standT) { p.watch = false; rejoin(p); }
        if (p.kind === 'busker' && !far && tick % 150 === pi % 150) shout(p.g.position, ['♪ ♫', '♫ Wonderwall ♪', '♪'][tick % 3], true);
      }
      // and round trees, lamp posts and bollards (and each other, a little)
      if (moving && !far && p.base < 1 && world.obstacleNear) {
        for (const o of world.obstacleNear(p.x, p.y)) { const ox = p.x - o[0], oy = p.y - o[1], d = Math.hypot(ox, oy), r = o[2] + 0.28; if (d < r && d > 1e-4) { p.x = o[0] + ox / d * r; p.y = o[1] + oy / d * r; } }
      }
      // step round cars and buses rather than through them
      if (moving || p.state !== 'stand') for (const v of life.vehicles) {
        if (Math.abs(v.pos.x - p.x) > 8 || Math.abs(v.pos.z + p.y) > 8 || p.base > 1) continue;
        const rx = p.x - v.pos.x, rz = -p.y - v.pos.z; let f = rx * v.dir.x + rz * v.dir.z, s = rx * -v.dir.z + rz * v.dir.x;
        const ef = v.L / 2 + 0.4, es = v.W / 2 + 0.4;
        if (Math.abs(f) < ef && Math.abs(s) < es) {
          if (ef - Math.abs(f) < es - Math.abs(s)) f = Math.sign(f || 1) * ef; else s = Math.sign(s || 1) * es;
          p.x = v.pos.x + f * v.dir.x - s * v.dir.z; p.y = -(v.pos.z + f * v.dir.z + s * v.dir.x);
        }
      }
      let dy2 = (p.want ?? p.yaw) - p.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); p.yaw += dy2 * Math.min(1, 8 * dt);
      if (far) { if (tick % 30 === 0) p.body.setNextKinematicTranslation({ x: p.x, y: (p.base || 0) + 0.86 * p.tall, z: -p.y }); continue; }
      if (moving) p.phase += dt * p.pace * 5.5;
      const sw = moving ? Math.sin(p.phase) : 0;
      const dist2 = dxp * dxp + dyp * dyp;
      p.g.position.set(p.x, (p.base || 0) + 0.86 * p.tall + (p.fig ? 0 : Math.abs(sw) * 0.03), -p.y); p.g.rotation.set(0, p.yaw, 0);
      if (p.fig) { p.fig.mesh.castShadow = dist2 < 1600; if (dist2 < 3600) p.fig.pose(p.phase, moving, p.carry ? 3 : p.state === 'go' && p.gspeed > 3 && !p.chasing ? 1 : p.watch ? 2 : 0, time + pi); }
      else { p.legs[0].rotation.x = sw * 0.6; p.legs[1].rotation.x = -sw * 0.6; }
      p.body.setNextKinematicTranslation({ x: p.x, y: (p.base || 0) + 0.86 * p.tall, z: -p.y });
      // bowled over by Rae?
      const dist = Math.hypot(dxp, dyp), dh = player.pos.y - (p.base || 0) - 0.86 * p.tall;
      if (dist < 0.8 && Math.abs(dh) < 1.2 && raeSpeed > 3.2 && !player.surfing && !p.carry && !(p.safe > performance.now())) { knock(p, player.vel.x * 0.9, 3 + raeSpeed * 0.25, player.vel.z * 0.9, true); continue; }
      if (p.chasing && dist < 0.85 && Math.abs(dh) < 1 && (player.mode === 'walk' || player.mode === 'charge')) emit('caught', p);
      let hit = false;
      for (const v of life.vehicles) {
        if (v.cur < 2) continue;
        const rx = p.x - v.pos.x, rz = -p.y - v.pos.z, f = rx * v.dir.x + rz * v.dir.z, s = rx * -v.dir.z + rz * v.dir.x;
        if (f > 0 && f < v.L / 2 + 0.6 && Math.abs(s) < v.W / 2 + 0.2) { knock(p, v.dir.x * 9 + s * 3, 5, v.dir.z * 9, false); hit = true; break; }
      }
      if (hit) continue;
      // reactions, a few people per frame
      p.cool -= dt;
      if ((pi + tick) % 8 === 0 && dist < 7 && p.kind !== 'warden' && Math.abs(dh) < 2.5) {
        if (charging && p.state !== 'go') flee(p, px, py, FLEE[Math.floor(Math.random() * FLEE.length)]);
        else if (calm && dist < 3.2 && p.cool <= 0 && p.state === 'walk') {
          p.cool = 18 + Math.random() * 20;
          if (Math.random() < 0.6) { p.state = 'stand'; p.timer = 0; p.standT = 2 + Math.random() * 1.5; p.watch = true; shout(p.g.position, AWW[Math.floor(Math.random() * AWW.length)], true); emit('aww', p); }
        }
      }
    }

    // pigeons: peck about, then scatter when Rae gets close
    if (life.pigeons) {
      for (const f of flocks) for (let i = 0; i < f.birds.length; i++) {
        const b = f.birds[i], d = Math.hypot(b.x - px, b.y - py);
        if (b.fly <= 0 && d < 4.5 && player.pos.y < 3) { if (!f.up || time - f.up > 6) { f.up = time; emit('pigeons', f); } b.fly = 5 + Math.random() * 3; const a = Math.atan2(b.y - py, b.x - px) + (Math.random() - 0.5); b.vx = Math.cos(a) * (5 + Math.random() * 3); b.vy = Math.sin(a) * (5 + Math.random() * 3); }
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
