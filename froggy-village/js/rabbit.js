// The rabbits as toy models: big, round and fluffy, with long ears and small blank eyes.
// Each kind has its own coat and build. Nothing here changes the game.
import * as THREE from '../lib/three.module.min.js';
import { merge, mat, ball } from './geo.js';
import { RABBITS } from './rabbits.js';

const TAU = Math.PI * 2;
const lump = (r, x, y, z, sx, sy, sz, color) => ball(r, x, y, z, sx, sy, sz, { color, w: 12, h: 9 });

const COATS = {
  scout: { fur: 0xd8b68c, belly: 0xf6e8d2, ear: 0xf2b8b0, eye: 0x1c1a1e },
  raider: { fur: 0x9a8676, belly: 0xd9cbbb, ear: 0xd99a94, eye: 0x1c1a1e },
  bruiser: { fur: 0x5f5a63, belly: 0x8f8890, ear: 0xb47c84, eye: 0xd8463c, scar: 0xc9a7a0 },
  digger: { fur: 0xc48a52, belly: 0xedd2a8, ear: 0xe8a38a, eye: 0x1c1a1e, dirt: 0x7a5532 },
};

const bodies = new Map();
// The body, without its ears and eyes, in rabbit units: a raider is about 2 frogs tall.
function bodyGeo(kind) {
  if (bodies.has(kind)) return bodies.get(kind);
  const c = COATS[kind];
  const p = [];
  // A round body, sitting back on big haunches, covered in tufts.
  p.push(lump(12, 0, 11, -2, 1, 0.92, 1.12, c.fur));
  p.push(lump(8.5, 0, 9, 6, 0.9, 0.9, 0.7, c.belly));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    p.push(lump(3.6, Math.sin(a) * 10.5, 12 + Math.cos(a * 2) * 4, -2 + Math.cos(a) * 11, 1, 1, 1, c.fur));
  }
  // Haunches and big flat feet.
  p.push(lump(6, -8, 6, -5, 0.8, 1, 1.1, c.fur));
  p.push(lump(6, 8, 6, -5, 0.8, 1, 1.1, c.fur));
  p.push(lump(3.6, -7, 1.6, 4, 0.9, 0.5, 1.7, c.belly));
  p.push(lump(3.6, 7, 1.6, 4, 0.9, 0.5, 1.7, c.belly));
  // Little front paws.
  p.push(lump(2.4, -4, 4, 10, 1, 1, 1.2, kind === 'digger' ? c.dirt : c.belly));
  p.push(lump(2.4, 4, 4, 10, 1, 1, 1.2, kind === 'digger' ? c.dirt : c.belly));
  // The head, round and puffy-cheeked, up front.
  p.push(lump(8.6, 0, 22, 6, 1.05, 0.95, 1, c.fur));
  p.push(lump(4.2, -4, 19.5, 12, 1, 0.85, 0.9, c.belly));
  p.push(lump(4.2, 4, 19.5, 12, 1, 0.85, 0.9, c.belly));
  p.push(lump(1.7, 0, 21.4, 14.6, 1.2, 0.9, 0.9, 0xe98a92));
  // A cotton tail.
  p.push(lump(4, 0, 11, -15, 1, 1, 1, 0xffffff));
  if (kind === 'bruiser') {
    // A scar over one eye and a torn ear-stump, and a heavy brow.
    p.push({ g: new THREE.BoxGeometry(1.2, 7, 1), m: mat(3.6, 24.5, 13.8, 1, 1, 1, 0.3, 0, 0.5), color: c.scar });
    p.push(lump(7.5, 0, 26.5, 8, 1.15, 0.35, 0.8, c.fur));
  }
  if (kind === 'digger') {
    // Claws for digging, and earth on its nose.
    for (const x of [-5.2, -4, -2.8, 2.8, 4, 5.2]) p.push({ g: new THREE.ConeGeometry(0.6, 2.4, 4), m: mat(x, 3.2, 12.4, 1, 1, 1, Math.PI / 2), color: 0xf2ead8 });
    p.push(lump(1.6, 1.5, 23.5, 13.6, 1, 0.7, 0.7, c.dirt));
  }
  const g = merge(p);
  bodies.set(kind, g);
  return g;
}

const ears = new Map();
function earGeo(kind) {
  if (ears.has(kind)) return ears.get(kind);
  const c = COATS[kind];
  const len = kind === 'bruiser' ? 0.7 : 1;
  const g = merge([
    { g: new THREE.SphereGeometry(1, 12, 10), m: mat(0, 8 * len, 0, 2.9, 8.5 * len, 1.4), color: c.fur },
    { g: new THREE.SphereGeometry(1, 10, 8), m: mat(0, 8 * len, 0.9, 1.7, 6.8 * len, 0.8), color: c.ear },
  ]);
  ears.set(kind, g);
  return g;
}

let shared = null;
function parts() {
  if (shared) return shared;
  shared = {
    paint: new THREE.MeshLambertMaterial({ vertexColors: true }),
    eye: new THREE.SphereGeometry(1.5, 10, 8),
    cross: new THREE.BoxGeometry(3.6, 0.8, 0.6),
    sack: merge([
      { g: new THREE.SphereGeometry(6, 12, 9), m: mat(0, 0, 0, 1, 0.85, 1), color: 0xd8c08a },
      { g: new THREE.CylinderGeometry(1.4, 2.2, 3, 8), m: mat(0, 5.4, 0), color: 0xb08a50 },
      { g: new THREE.SphereGeometry(1.2, 6, 5), m: mat(-2, 3, 5), color: 0x2c2f3a },
      { g: new THREE.SphereGeometry(1.2, 6, 5), m: mat(2.5, 1, 5.3), color: 0x2c2f3a },
    ]),
  };
  return shared;
}

export class RabbitView {
  constructor(r, scene, shadowGeo, shadowMap) {
    const S = parts();
    const K = RABBITS[r.kind];
    const c = COATS[r.kind];
    this.id = r.id;
    this.kind = r.kind;
    this.size = K.size;
    this.group = new THREE.Group();
    this.pose = new THREE.Group(); // squash, tilt and roll
    this.group.add(this.pose);
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x000000 });
    this.body = new THREE.Mesh(bodyGeo(r.kind), this.material);
    this.pose.add(this.body);
    this.ears = [-1, 1].map((side) => {
      const e = new THREE.Mesh(earGeo(r.kind), this.material);
      e.position.set(side * 4, 28, 3);
      e.rotation.z = side * -0.18;
      this.pose.add(e);
      return e;
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: c.eye });
    this.eyes = [-1, 1].map((side) => {
      const e = new THREE.Mesh(S.eye, eyeMat);
      e.position.set(side * 4.4, 24, 13.2);
      e.scale.set(0.8, 1, 0.6);
      this.pose.add(e);
      return e;
    });
    // Crosses for eyes, when it is dead.
    this.crosses = [-1, 1].map((side) => {
      const g = new THREE.Group();
      for (const a of [0.8, -0.8]) {
        const m = new THREE.Mesh(S.cross, eyeMat);
        m.rotation.z = a;
        g.add(m);
      }
      g.position.set(side * 4.4, 24, 13.6);
      g.visible = false;
      this.pose.add(g);
      return g;
    });
    // The flies it has stolen, in a sack on its back.
    this.sack = new THREE.Mesh(S.sack, S.paint);
    this.sack.position.set(0, 22, -8);
    this.sack.visible = false;
    this.pose.add(this.sack);
    this.group.scale.setScalar(K.size);
    scene.add(this.group);

    this.shadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowMap, color: 0x0d3a1e, transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.renderOrder = 2;
    scene.add(this.shadow);
    this.sq = 0; this.sqV = 0;
    this.lastZ = 0;
    this.dir = r.dir;
  }

  update(r, t, dt) {
    const K = RABBITS[r.kind];
    const g = this.group;
    const visible = r.state !== 'gone' && r.state !== 'wait';
    g.visible = visible;
    this.shadow.visible = visible && r.state !== 'paddle';
    if (!visible) return;
    // Squash on landing, stretch on take-off.
    if (this.lastZ > 0.5 && r.z <= 0.5) this.sqV -= 3.2;
    if (this.lastZ <= 0.5 && r.z > 0.5) this.sqV += 2;
    this.lastZ = r.z;
    this.sqV += (-260 * this.sq - 13 * this.sqV) * dt;
    this.sq = Math.max(-0.3, Math.min(0.35, this.sq + this.sqV * dt));

    let dir = r.dir;
    let roll = 0, tilt = 0, sink = 0, sy = 1 + this.sq, sxz = 1 - this.sq * 0.5;
    const dead = r.state === 'dead' || (r.state === 'air' && r.air && r.air.dead);
    if (dead) {
      roll = Math.PI / 2; // on its side, feet out
      sink = -4 * this.size;
    } else if (r.state === 'stun') {
      tilt = Math.sin(t * 7) * 0.2;
      roll = Math.sin(t * 5) * 0.15;
    } else if (r.state === 'snared') {
      roll = Math.sin(t * 13) * 0.12; // struggling
      tilt = 0.25;
    } else if (r.state === 'chew' || r.state === 'loot') {
      tilt = 0.3 + Math.sin(t * (r.state === 'chew' ? 16 : 9)) * 0.12; // head down, nibbling
    } else if (r.state === 'air') {
      roll = r.spin || 0;
    } else if (r.state === 'watch') {
      sy *= 1.08; // sitting up tall
      if (r.thump > 0) sink = Math.sin(r.thump * 20) * 2;
    } else if (r.state === 'paddle') {
      sink = -14 * this.size;
      roll = Math.sin(t * 9) * 0.2;
    } else if (r.state === 'stomp') {
      tilt = r.z > 10 ? -0.35 : 0.2;
    }
    if (r.dig) sink = -18 * this.size; // tunnelling under a hedge
    // Turn smoothly.
    let dd = dir - this.dir;
    while (dd > Math.PI) dd -= TAU;
    while (dd < -Math.PI) dd += TAU;
    this.dir += dd * Math.min(1, dt * 10);
    g.position.set(r.x, r.z + sink, r.y);
    g.rotation.y = this.dir;
    this.pose.rotation.set(tilt, 0, roll);
    this.pose.scale.set(sxz, sy, sxz);
    // Ears: they lie back when it bounds, and droop when it is dazed or dead.
    const flop = dead ? 1.2 : r.state === 'stun' ? 0.9 + Math.sin(t * 6) * 0.2 : r.z > 2 ? 0.7 : 0.08 + Math.sin(t * 2 + r.id) * 0.06;
    this.ears.forEach((e, i) => { e.rotation.x = -flop; e.rotation.z = (i ? 1 : -1) * (0.18 + (dead ? 0.4 : 0)); });
    this.eyes.forEach((e) => { e.visible = !dead; });
    this.crosses.forEach((c) => { c.visible = dead; });
    this.sack.visible = r.load > 0 && !dead;
    // A flash of red when it is hurt.
    this.material.emissive.setRGB(r.hitT > 0 ? r.hitT * 2.4 : 0, 0, 0);
    const s = Math.max(0.4, 1 - r.z / 260);
    this.shadow.position.set(r.x, 0.6, r.y + 2);
    this.shadow.scale.set(30 * K.size * s, 1, 26 * K.size * s);
  }

  dispose(scene) {
    scene.remove(this.group);
    scene.remove(this.shadow);
    this.material.dispose();
    this.shadow.material.dispose();
  }
}
