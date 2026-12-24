// The rabbits as glossy jelly toys, made the same way as the frogs: smooth lumps with
// the muzzle and blush painted on, big shiny eyes with a glint, and little arms and legs.
// They stand up on their back feet like people. Each kind has its own coat and get-up:
// a scout in a leaf scarf, a raider in a spotted bandana, a scowling bruiser with a
// sticking plaster, and a digger with goggles pushed up on its forehead.
// Nothing here changes the game.
import * as THREE from '../lib/three.module.min.js';
import { merge, mat, blob, tinted } from './geo.js';
import { RABBITS } from './rabbits.js';

const TAU = Math.PI * 2;
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z);
  return new THREE.Vector3(x / l, y / l, z / l);
};
const angle = (d, c) => Math.acos(Math.max(-1, Math.min(1, d.x * c.x + d.y * c.y + d.z * c.z)));

// fur, muzzle and belly, inner ear and paw pads, blush.
const COATS = {
  scout: { fur: 0xe7c08e, pale: 0xfff3e0, pink: 0xffa9b4, blush: 0xff8f9e },
  raider: { fur: 0xa88a74, pale: 0xf3e4d2, pink: 0xffa2ae, blush: 0xff8496 },
  bruiser: { fur: 0x7c7a8c, pale: 0xc9c6d6, pink: 0xe59aa8, blush: 0xe88294 },
  digger: { fur: 0xd98f4e, pale: 0xffe3bd, pink: 0xffa79a, blush: 0xff8a84, paw: 0x7a5236 },
};
const palette = (kind) => {
  const c = COATS[kind];
  return [new THREE.Color(c.fur), new THREE.Color(c.pale), new THREE.Color(c.pink), new THREE.Color(c.blush)];
};

// In rabbit units: a raider stands about 2 frogs tall to the tips of its ears.
const NECK = 19.5; // the head turns about here
const HEAD = { x: 0, y: 27, z: 1.2 }; // the middle of the head
// The face is on the upper front of the head, and the head is tipped back, so it
// looks up at the camera the way the frogs do.
const FACE_UP = 0.1;
const MUZZLE = unit(0, -0.24 + FACE_UP, 0.97);
const CHEEKS = [unit(-0.66, -0.14 + FACE_UP, 0.72), unit(0.66, -0.14 + FACE_UP, 0.72)];
const EYES = [unit(-0.36, 0.24 + FACE_UP, 0.9), unit(0.36, 0.24 + FACE_UP, 0.9)];
const HEAD_TILT = -0.28;

// The head: round, wider than tall, with puffy cheeks and a pale muzzle.
function headGeo(kind) {
  const wide = kind === 'bruiser' ? 1.1 : 1;
  return blob({
    rx: 10.4 * wide, ry: 9.2, rz: 9.4, w: 48, h: 32,
    bumps: [
      ...CHEEKS.map((d) => ({ x: d.x, y: d.y, z: d.z, amp: 0.13, sigma: 0.36 })),
      { x: MUZZLE.x, y: MUZZLE.y, z: MUZZLE.z, amp: 0.08, sigma: 0.3 },
    ],
    paint: (d) => {
      const muzzle = 1 - smooth(0.3, 0.46, angle(d, MUZZLE));
      let blush = 0;
      for (const c of CHEEKS) blush = Math.max(blush, 0.8 * (1 - smooth(0.12, 0.26, angle(d, c))));
      blush = Math.min(blush, 1 - muzzle);
      return [Math.max(0, 1 - muzzle - blush), muzzle, 0, blush];
    },
  });
}

// The body: a soft pear with a pale tummy.
function bodyGeo(kind) {
  const wide = kind === 'bruiser' ? 1.16 : kind === 'scout' ? 0.92 : 1;
  return blob({
    rx: 8.4 * wide, ry: 9.4, rz: 7.8 * wide, w: 36, h: 24,
    shape: (p, d) => {
      const k = 1 - 0.17 * d.y;
      p.x *= k; p.z *= k;
    },
    paint: (d) => {
      const belly = d.z > 0 ? 1 - smooth(0.55, 0.75, Math.hypot(d.x / 0.85, (d.y + 0.1) / 0.95)) : 0;
      return [1 - belly, belly, 0, 0];
    },
  });
}

// A long ear, standing on its base, pink inside.
function earGeo(kind) {
  const len = kind === 'scout' ? 10.5 : kind === 'bruiser' ? 6.8 : 9;
  return blob({
    rx: 2.7, ry: len, rz: 1.7, w: 20, h: 18,
    shape: (p) => { p.y += len - 1; },
    paint: (d) => {
      const inner = d.z > 0.2 ? 1 - smooth(0.45, 0.62, Math.hypot(d.x / 0.75, d.y * 0.62)) : 0;
      return [1 - inner, 0, inner, 0];
    },
  });
}

// A leg: a round thigh and a big flat back foot with pink pads.
function legParts(kind) {
  const c = COATS[kind];
  const paw = c.paw ?? c.pale;
  return merge([
    { g: new THREE.SphereGeometry(1, 20, 14), m: mat(0, -1.2, -0.4, 3.6, 3.8, 3.8), color: c.fur },
    { g: new THREE.SphereGeometry(1, 20, 14), m: mat(0, -5, 2.4, 2.9, 1.7, 5.1), color: c.fur },
    { g: new THREE.SphereGeometry(1, 12, 8), m: mat(0, -6.4, 3.4, 1.7, 0.5, 2.6), color: paw },
    ...[-1, 0, 1].map((i) => ({ g: new THREE.SphereGeometry(1, 10, 6), m: mat(i * 1.1, -5.9, 6.6, 0.75, 0.6, 0.75), color: c.pink })),
  ]);
}

// An arm: a short soft tube ending in a round paw.
function armParts(kind) {
  const c = COATS[kind];
  return merge([
    { g: new THREE.SphereGeometry(1, 16, 12), m: mat(0, -2.8, 0.4, 2.2, 3.6, 2.2), color: c.fur },
    { g: new THREE.SphereGeometry(1, 16, 12), m: mat(0, -6, 0.9, 2.5, 2.4, 2.5), color: c.paw ?? c.pale },
  ]);
}

const onHead = (surf, d, out = 0) => {
  const p = surf(d, new THREE.Vector3());
  return p.addScaledVector(d, out).add(new THREE.Vector3(HEAD.x, HEAD.y - NECK, HEAD.z));
};
const facing = (n) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
const at = (p, q, s) => new THREE.Matrix4().compose(p, q, s);

// The face: a pink button nose, a little "w" of a mouth and two buck teeth.
function faceParts(surf, kind) {
  const parts = [];
  const nose = unit(0, -0.06 + FACE_UP, 1);
  parts.push({ g: new THREE.SphereGeometry(1, 14, 10), m: at(onHead(surf, nose, 0.2), facing(nose), new THREE.Vector3(1.5, 1.05, 1)), color: 0xff7f95 });
  const frown = kind === 'bruiser';
  for (const side of [-1, 1]) {
    const d = unit(side * 0.075, -0.22 + FACE_UP, 0.96);
    const q = facing(d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), frown ? 0 : Math.PI));
    parts.push({ g: new THREE.TorusGeometry(0.95, 0.24, 6, 14, Math.PI), m: at(onHead(surf, d, 0.05), q, new THREE.Vector3(1, 1, 1)), color: 0x4a2f3a });
  }
  for (const side of [-1, 1]) {
    const d = unit(side * 0.045, -0.36 + FACE_UP, 0.92);
    parts.push({ g: new THREE.BoxGeometry(1, 1.4, 0.5), m: at(onHead(surf, d, -0.05), facing(d), new THREE.Vector3(1, 1, 1)), color: 0xffffff });
  }
  return parts;
}

// Each kind's get-up, in the head's own space (or the body's, for the scarf).
function kitParts(surf, kind) {
  const p = [];
  const ring = (r, tube, y, z, rx, color, scale = [1, 1, 1]) => ({ g: new THREE.TorusGeometry(r, tube, 8, 28), m: mat(0, y, z, scale[0], scale[1], scale[2], rx), color });
  if (kind === 'raider') {
    // A red bandana with white spots over the top of its head, knotted at the back.
    p.push({ g: new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, 1.12), m: mat(HEAD.x, HEAD.y - NECK + 0.3, HEAD.z - 0.4, 10.9, 9.9, 10.1, -0.45), color: 0xe0483f });
    for (const [x, y, z] of [[0, 0.75, 0.66], [-0.55, 0.78, 0.3], [0.55, 0.78, 0.3], [-0.3, 0.95, -0.1], [0.32, 0.93, -0.2], [0, 0.88, -0.48], [-0.62, 0.6, -0.45], [0.62, 0.62, -0.42]]) {
      // The same stretch and tip as the cap, so each spot lies on it.
      const turn = new THREE.Matrix4().makeRotationX(-0.45);
      const d = unit(x, y, z);
      const c = new THREE.Vector3(d.x * 10.98, d.y * 9.98, d.z * 10.18).applyMatrix4(turn).add(new THREE.Vector3(HEAD.x, HEAD.y - NECK + 0.3, HEAD.z - 0.4));
      const n = new THREE.Vector3(d.x / 10.9, d.y / 9.9, d.z / 10.1).applyMatrix4(turn).normalize();
      p.push({ g: new THREE.CircleGeometry(1.15, 12), m: at(c, facing(n), new THREE.Vector3(1, 1, 1)), color: 0xffffff });
    }
    p.push({ g: new THREE.SphereGeometry(1, 10, 8), m: mat(0, HEAD.y - NECK - 0.6, HEAD.z - 10.4, 1.8, 1.6, 1.4), color: 0xe0483f });
    p.push({ g: new THREE.SphereGeometry(1, 10, 8), m: mat(-1.6, HEAD.y - NECK - 2.6, HEAD.z - 10.4, 1, 2.6, 0.6, 0, 0, 0.5), color: 0xe0483f });
    p.push({ g: new THREE.SphereGeometry(1, 10, 8), m: mat(1.6, HEAD.y - NECK - 2.4, HEAD.z - 10.4, 1, 2.4, 0.6, 0, 0, -0.4), color: 0xe0483f });
  } else if (kind === 'bruiser') {
    // A heavy scowling brow and a sticking plaster on its head.
    for (const side of [-1, 1]) {
      const d = unit(side * 0.34, 0.6 + FACE_UP, 0.72);
      const q = facing(d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), side * 0.42));
      p.push({ g: new THREE.CapsuleGeometry(0.95, 3.8, 4, 8), m: at(onHead(surf, d, 0.6), q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)), new THREE.Vector3(1, 1, 1)), color: 0x3e3b4a });
    }
    const pd = unit(0.55, 0.72, 0.42);
    for (const turn of [0.75, -0.75]) {
      const q = facing(pd).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), turn));
      p.push({ g: new THREE.BoxGeometry(6, 1.8, 0.5), m: at(onHead(surf, pd, 0.15), q, new THREE.Vector3(1, 1, 1)), color: 0xf2d3a8 });
    }
  } else if (kind === 'digger') {
    // Goggles pushed up on its forehead.
    p.push(ring(9.6, 0.9, HEAD.y - NECK + 3.6, HEAD.z - 0.4, Math.PI / 2 - 0.25, 0x6b4a32, [1.06, 1, 0.98]));
    for (const side of [-1, 1]) {
      const d = unit(side * 0.32, 0.5, 0.8);
      const c = onHead(surf, d, 0.9);
      p.push({ g: new THREE.TorusGeometry(2.1, 0.65, 8, 18), m: at(c, facing(d), new THREE.Vector3(1, 1, 1)), color: 0x4c4a52 });
      p.push({ g: new THREE.CircleGeometry(2.1, 18), m: at(c.clone().addScaledVector(d, 0.1), facing(d), new THREE.Vector3(1, 1, 1)), color: 0x8fd6f0 });
    }
  }
  return p;
}

// The scout's leaf-green scarf, round its neck, with a knot in front.
function scarfParts() {
  return merge([
    { g: new THREE.TorusGeometry(6.4, 1.7, 8, 28), m: mat(0, 19.2, 0.4, 1, 1, 0.9, Math.PI / 2), color: 0x6fbf5e },
    { g: new THREE.SphereGeometry(1, 10, 8), m: mat(1.5, 17.6, 6.6, 1.6, 2.4, 0.9, 0.2, 0, -0.4), color: 0x6fbf5e },
    { g: new THREE.SphereGeometry(1, 10, 8), m: mat(-1, 17.3, 6.8, 1.4, 2.2, 0.9, 0.2, 0, 0.5), color: 0x5aa94b },
  ]);
}

const kinds = new Map();
function kindShapes(kind) {
  if (kinds.has(kind)) return kinds.get(kind);
  const pal = palette(kind);
  const head = headGeo(kind);
  const surf = head.userData.surf;
  const extra = [...faceParts(surf, kind), ...kitParts(surf, kind)];
  const eyes = EYES.map((d) => {
    const n = d.clone();
    return { pos: onHead(surf, d, -0.35), q: facing(n), n };
  });
  const s = {
    head: tinted(head, pal),
    body: tinted(bodyGeo(kind), pal),
    ear: tinted(earGeo(kind), pal),
    leg: legParts(kind),
    arm: armParts(kind),
    extra: merge(extra),
    scarf: kind === 'scout' ? scarfParts() : null,
    eyes,
  };
  kinds.set(kind, s);
  return s;
}

let shared = null;
function parts() {
  if (shared) return shared;
  const flush = (m, by = -2) => { m.polygonOffset = true; m.polygonOffsetFactor = by; m.polygonOffsetUnits = by; return m; };
  shared = {
    kit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }),
    black: flush(new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.1 })),
    white: flush(new THREE.MeshBasicMaterial({ color: 0xffffff }), -6),
    eye: new THREE.SphereGeometry(1, 18, 14),
    glint: new THREE.SphereGeometry(1, 10, 8),
    cross: new THREE.BoxGeometry(3.6, 0.75, 0.6),
    tail: merge([[0, 0, 0, 3.2], [1.6, 1.2, -0.6, 2], [-1.5, 1, -0.5, 2], [0.2, -1.6, -0.4, 2]].map(([x, y, z, r]) => (
      { g: new THREE.SphereGeometry(1, 14, 10), m: mat(x, y, z, r), color: 0xffffff }))),
    sack: merge([
      { g: new THREE.SphereGeometry(6, 16, 12), m: mat(0, 0, 0, 1, 0.85, 1), color: 0xe2c690 },
      { g: new THREE.CylinderGeometry(1.4, 2.2, 3, 10), m: mat(0, 5.4, 0), color: 0xb08a50 },
      { g: new THREE.SphereGeometry(1.2, 8, 6), m: mat(-2, 3, 5), color: 0x2c2f3a },
      { g: new THREE.SphereGeometry(1.2, 8, 6), m: mat(2.5, 1, 5.3), color: 0x2c2f3a },
    ]),
  };
  return shared;
}

export class RabbitView {
  constructor(r, scene, shadowGeo, shadowMap) {
    const S = parts();
    const K = RABBITS[r.kind];
    const shapes = kindShapes(r.kind);
    this.id = r.id;
    this.kind = r.kind;
    this.size = K.size;
    this.group = new THREE.Group();
    this.pose = new THREE.Group(); // squash, tilt and roll
    this.group.add(this.pose);
    // Its own glossy finish, so it can flash red when hurt.
    this.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, emissive: 0x000000 });
    this.kitMat = S.kit;
    this.body = new THREE.Mesh(shapes.body, this.material);
    this.body.position.set(0, 11.6, 0);
    this.pose.add(this.body);
    const tail = new THREE.Mesh(S.tail, this.kitMat);
    tail.position.set(0, 8.5, -8.4);
    this.pose.add(tail);
    if (shapes.scarf) this.pose.add(new THREE.Mesh(shapes.scarf, this.kitMat));

    this.head = new THREE.Group();
    this.head.position.set(0, NECK, 0);
    this.pose.add(this.head);
    const headMesh = new THREE.Mesh(shapes.head, this.material);
    headMesh.position.set(HEAD.x, HEAD.y - NECK, HEAD.z);
    this.head.add(headMesh);
    this.head.add(new THREE.Mesh(shapes.extra, this.kitMat));
    this.ears = [-1, 1].map((side) => {
      const e = new THREE.Mesh(shapes.ear, this.material);
      e.position.set(side * 4, HEAD.y - NECK + 7, HEAD.z - 0.8);
      this.head.add(e);
      return e;
    });
    // Big glossy eyes with a glint, like the frogs'.
    this.eyes = shapes.eyes.map((e, i) => {
      const holder = new THREE.Group();
      holder.position.copy(e.pos);
      holder.quaternion.copy(e.q);
      const ball = new THREE.Mesh(S.eye, S.black);
      ball.scale.set(1.85, 2.35, 1);
      const glint = new THREE.Mesh(S.glint, S.white);
      glint.position.set(i ? -0.55 : -0.55, 0.95, 0.9);
      glint.scale.set(0.62, 0.7, 0.4);
      const open = new THREE.Group();
      open.add(ball, glint);
      const cross = new THREE.Group();
      for (const a of [0.78, -0.78]) {
        const m = new THREE.Mesh(S.cross, S.black);
        m.rotation.z = a;
        m.position.z = 0.7;
        cross.add(m);
      }
      cross.visible = false;
      holder.add(open, cross);
      this.head.add(holder);
      return { open, cross };
    });
    this.arms = [-1, 1].map((side) => {
      const g = new THREE.Group();
      g.position.set(side * 7.4, 16.4, 1.2);
      g.add(new THREE.Mesh(shapes.arm, this.material));
      this.pose.add(g);
      return g;
    });
    this.legs = [-1, 1].map((side) => {
      const g = new THREE.Group();
      g.position.set(side * 4.6, 6.6, 0);
      g.add(new THREE.Mesh(shapes.leg, this.material));
      this.pose.add(g);
      return g;
    });
    // The flies it has stolen, in a sack slung on its back.
    this.sack = new THREE.Mesh(S.sack, this.kitMat);
    this.sack.position.set(0, 17, -9);
    this.sack.rotation.z = 0.3;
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
    this.blink = 2 + (r.id % 5) * 0.7;
  }

  update(r, t, dt) {
    const K = RABBITS[r.kind];
    const g = this.group;
    const visible = r.state !== 'gone' && r.state !== 'wait' && !r.hidden;
    g.visible = visible;
    this.shadow.visible = visible && r.state !== 'paddle';
    if (!visible) return;
    // Squash on landing, stretch on take-off.
    if (this.lastZ > 0.5 && r.z <= 0.5) this.sqV -= 3.2;
    if (this.lastZ <= 0.5 && r.z > 0.5) this.sqV += 2;
    this.lastZ = r.z;
    this.sqV += (-260 * this.sq - 13 * this.sqV) * dt;
    this.sq = Math.max(-0.3, Math.min(0.35, this.sq + this.sqV * dt));

    const dead = r.state === 'dead' || (r.state === 'air' && r.air && r.air.dead);
    const up = r.z > 2;
    let roll = 0, tilt = 0, sink = 0, sy = 1 + this.sq, sxz = 1 - this.sq * 0.5;
    let nod = 0, turn = 0;
    // Arms and legs: swing forward (negative) or back (positive), and out to the side.
    let armX = [0.15, 0.15], armZ = 0.28, legX = [0, 0], legZ = 0.05;
    const wave = Math.sin(t * 9 + r.id);
    if (dead && r.held) {
      // Dangling from the finger by the scruff, swaying, limp.
      tilt = 0.12 + Math.sin(t * 2.1) * 0.06;
      roll = Math.sin(t * 2.6) * 0.14;
      sink = -34; // held by the scruff of the neck, at the finger
      nod = 0.35;
      armX = [0.1, 0.1]; armZ = 0.12; legX = [0.15, 0.1]; legZ = 0.08;
    } else if (dead) {
      tilt = -Math.PI / 2; // flat on its back, belly to the sky
      sink = 8;
      armX = [-1.4, -1.4]; armZ = 1.1; legX = [-0.5, -0.4]; legZ = 0.4;
    } else if (r.state === 'stun') {
      tilt = Math.sin(t * 7) * 0.15;
      roll = Math.sin(t * 5) * 0.18;
      turn = Math.sin(t * 4) * 0.3;
      armX = [0.3, 0.3]; armZ = 0.7 + Math.sin(t * 6) * 0.2;
    } else if (r.state === 'snared') {
      roll = Math.sin(t * 13) * 0.12; // struggling, one foot caught
      tilt = 0.15;
      armX = [-2.2 + Math.sin(t * 14) * 0.5, -2.2 - Math.sin(t * 14) * 0.5]; armZ = 0.5;
      legX = [-0.9, 0.2];
    } else if (r.state === 'chew' || r.state === 'loot') {
      // Bent over, stuffing its face (or its sack).
      const fast = r.state === 'chew' ? 16 : 9;
      tilt = 0.32;
      nod = 0.25 + Math.sin(t * fast) * 0.12;
      armX = [-1.5 + Math.sin(t * fast) * 0.35, -1.5 - Math.sin(t * fast) * 0.35]; armZ = 0.15;
    } else if (r.state === 'air') {
      roll = r.spin || 0;
      armX = [-2.6, -2.6]; armZ = 0.9; legX = [-0.5, -0.5]; legZ = 0.45; // arms up, wheee
    } else if (r.state === 'watch' && !up && !r.hop) {
      // Sitting up at the edge of the woods, looking this way and that, arms folded, now and then thumping a foot.
      sy *= 1.04;
      armX = [-1.2, -1.2]; armZ = -0.55;
      turn = Math.sin(t * 1.3) * 0.55;
      if (r.thump > 0) legX = [0, -0.6 * Math.abs(Math.sin(r.thump * 20))];
    } else if (r.state === 'paddle') {
      sink = -16;
      roll = Math.sin(t * 9) * 0.2;
      armX = [-1.6 + wave * 0.8, -1.6 - wave * 0.8]; armZ = 0.6;
    } else if (r.state === 'stomp') {
      // Up in the air with both arms raised, then down on the frog.
      tilt = up ? -0.2 : 0.2;
      armX = up ? [-2.8, -2.8] : [-0.6, -0.6]; armZ = up ? 0.4 : 0.6;
      legX = up ? [0.7, 0.7] : [0, 0];
    } else if (up) {
      // A bound: feet kick out behind, arms forward.
      tilt = 0.18;
      armX = [-1.1, -0.9]; armZ = 0.25;
      legX = [0.85, 0.85];
    } else {
      armX = [0.15 + wave * 0.08, 0.15 - wave * 0.08];
    }
    if (r.dig) sink = -18 * 1.2; // tunnelling under a hedge
    // Turn smoothly.
    let dd = r.dir - this.dir;
    while (dd > Math.PI) dd -= TAU;
    while (dd < -Math.PI) dd += TAU;
    this.dir += dd * Math.min(1, dt * 10);
    g.position.set(r.x, r.z + sink * this.size, r.y);
    g.rotation.y = this.dir;
    this.pose.rotation.set(tilt, 0, roll);
    this.pose.scale.set(sxz, sy, sxz);
    this.head.rotation.set(HEAD_TILT + nod, turn, 0);
    this.arms.forEach((a, i) => { a.rotation.set(armX[i], 0, (i ? 1 : -1) * armZ); });
    this.legs.forEach((l, i) => { l.rotation.set(legX[i], 0, (i ? 1 : -1) * legZ); });
    // Ears: they stream back when it bounds, and flop when it is dazed or dead.
    const flop = dead ? 1.3 : r.state === 'stun' ? 0.9 + Math.sin(t * 6) * 0.25 : up ? 0.75 : 0.1 + Math.sin(t * 2 + r.id) * 0.07;
    const spread = r.kind === 'bruiser' ? 0.4 : 0.16;
    this.ears.forEach((e, i) => { e.rotation.set(-flop, 0, (i ? -1 : 1) * (spread + (dead ? 0.5 : 0))); });
    // Blinking, and crosses for eyes when it is dead.
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 2.5 + ((r.id * 7 + Math.floor(t)) % 5) * 0.6;
    const shut = this.blink < 0 || r.state === 'stun' ? 0.15 : 1;
    this.eyes.forEach((e) => {
      e.open.visible = !dead;
      e.cross.visible = dead;
      e.open.scale.y = shut;
    });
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
