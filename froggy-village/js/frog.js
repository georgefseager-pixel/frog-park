// The frog as a soft jelly toy. Its head, body and feet are smooth lumps with the
// eye bumps and toes swelling out of them and the belly, blush and spots painted on.
// The body stretches between the hips and the head, and the arms and legs are bendy
// tubes rooted on it, so the pieces can never come apart. Everything is placed each
// frame from the nine body points in ragdoll.js.
import * as THREE from '../lib/three.module.min.js';
import { merge, blob, tinted, Tube } from './geo.js';
import { HEAD, SHL, SHR, HIPL, HIPR, HANDL, HANDR, FOOTL, FOOTR, UNIT } from './ragdoll.js';

// Half-sizes of the head, in frog units: across, up, front to back.
const R = { x: 17, y: 13.5, z: 14.5 };
const HEAD_TILT = 0.22; // the face is tipped up a little, towards the camera
const SMILE_Y = -4.2;
const BODY_HALF = 14.75; // half the body's height when standing
const ARM = 15, LEG = 13; // how long the limbs are when straight

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const angle = (d, c) => Math.acos(Math.max(-1, Math.min(1, d.x * c[0] + d.y * c[1] + d.z * c[2])));
const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};

// The direction to a point on the front of the head, given how far across and up it is.
function front(x, y) {
  const dx = x / R.x, dy = y / R.y;
  return [dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))];
}

const EYE_BUMP = [unit(-0.5, 0.78, 0.26), unit(0.5, 0.78, 0.26)];
const EYE_SPOT = [unit(-0.47, 0.62, 0.56), unit(0.47, 0.62, 0.56)];
const CHEEKS = [unit(...front(-12.2, -3.2)), unit(...front(12.2, -3.2))];
const SPOTS = [[-0.5, 0.75, -0.3, 0.2], [0.45, 0.8, -0.45, 0.17], [0, 0.6, -0.8, 0.22], [-0.78, 0.3, -0.55, 0.16],
  [0.8, 0.25, -0.5, 0.18], [0.62, 0.1, -0.78, 0.14], [-0.3, 0.2, -0.93, 0.17]].map(([x, y, z, r]) => [...unit(x, y, z), r]);
const FRECKLES = [];
for (const side of [-1, 1]) {
  for (const [x, y] of [[8.4, 1.2], [10.8, 0.2], [9.4, -1.3], [6.8, -0.3]]) FRECKLES.push([...unit(...front(side * x, y)), 0.055]);
}

// The head: a smooth lump with two gentle swellings for the eyes.
function headGeo(pattern) {
  const marks = pattern === 'spots' ? SPOTS : pattern === 'freckles' ? FRECKLES : [];
  return blob({
    rx: R.x, ry: R.y, rz: R.z, w: 56, h: 36,
    bumps: EYE_BUMP.map(([x, y, z]) => ({ x, y, z, amp: 0.2, sigma: 0.36 })),
    paint: (d) => {
      let pink = 0, dark = 0;
      for (const c of CHEEKS) pink = Math.max(pink, 0.85 * (1 - smooth(0.1, 0.24, angle(d, c))));
      for (const m of marks) dark = Math.max(dark, 1 - smooth(m[3] * 0.7, m[3] * 1.15, angle(d, m)));
      return [Math.max(0, 1 - pink - dark), 0, dark, pink];
    },
  });
}

// The smile and nostrils: thin dark lines set into the surface. Materials: 0 mouth.
function faceGeo(surf) {
  const p = new THREE.Vector3(), d = new THREE.Vector3();
  const at = (x, y, sink) => {
    surf(d.set(...front(x, y)).normalize(), p);
    return p.clone().multiplyScalar(1 - sink / p.length());
  };
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const x = -8 + (16 * i) / 14;
    pts.push(at(x, SMILE_Y + 3.3 * (x / 8) ** 2, 0.2));
  }
  const parts = [{ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.5, 6, false) }];
  for (const end of [pts[0], pts[14]]) {
    parts.push({ g: new THREE.SphereGeometry(0.62, 8, 6), m: new THREE.Matrix4().makeTranslation(end.x, end.y, end.z) });
  }
  for (const side of [-1, 1]) {
    const n = at(side * 2.2, 1.4, 0.25);
    parts.push({ g: new THREE.SphereGeometry(0.55, 8, 6), m: new THREE.Matrix4().makeTranslation(n.x, n.y, n.z) });
  }
  return merge(parts);
}

// A bead eye: a shallow glossy dome with a small highlight. Materials: 0 black, 1 white.
function eyeGeo() {
  const m = (x, y, z, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
  return merge([
    { g: new THREE.SphereGeometry(1, 20, 14), m: m(0, 0, 0, 4, 4.3, 1.7), group: 0 },
    { g: new THREE.SphereGeometry(1, 10, 8), m: m(-1.2, 1.5, 1.25, 1.05, 1.05, 0.45), group: 1 },
  ]);
}

// The body: a pear, one unit tall each way, with the pale belly painted on the front.
function bodyGeo() {
  return blob({
    rx: 1, ry: 1, rz: 1, w: 32, h: 22,
    shape: (p, d) => {
      const k = 1 - 0.14 * d.y;
      p.x *= k; p.z *= k;
    },
    paint: (d) => {
      const belly = d.z > 0 ? 1 - smooth(0.52, 0.72, Math.hypot(d.x / 0.9, (d.y + 0.12) / 0.95)) : 0;
      return [1 - belly, belly, 0, 0];
    },
  });
}

// A foot: a flat-bottomed pad whose front swells into three webbed toes, with a pale sole.
function footGeo() {
  return blob({
    rx: 6, ry: 3.4, rz: 7.4, w: 28, h: 18,
    bumps: [[-0.68, 0, 0.74], [0, 0, 1], [0.68, 0, 0.74]].map(([x, y, z]) => ({ x, y, z, amp: 0.24, sigma: 0.2 })),
    shape: (p) => {
      p.z += 2.4;
      if (p.y < -2.5) p.y = -2.5 + (p.y + 2.5) * 0.2;
    },
    paint: (d) => {
      const sole = smooth(-0.45, -0.7, d.y);
      return [1 - sole, sole, 0, 0];
    },
  });
}

let shared = null;
function getShared() {
  if (shared) return shared;
  const std = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
  const heads = { plain: headGeo('plain'), spots: headGeo('spots'), freckles: headGeo('freckles') };
  const surf = heads.plain.userData.surf;
  // Where each eye sits on the head, and which way it faces.
  const eyes = EYE_SPOT.map(([x, y, z]) => {
    const d = new THREE.Vector3(x, y, z), p = surf(d, new THREE.Vector3());
    const e = 0.02, a = new THREE.Vector3(), b = new THREE.Vector3();
    const t1 = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
    const t2 = new THREE.Vector3().crossVectors(d, t1);
    surf(d.clone().addScaledVector(t1, e).normalize(), a).sub(p);
    surf(d.clone().addScaledVector(t2, e).normalize(), b).sub(p);
    const n = a.cross(b).normalize();
    if (n.dot(d) < 0) n.negate();
    const across = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), n).normalize();
    const up = new THREE.Vector3().crossVectors(n, across);
    return {
      position: p.addScaledVector(n, -0.45),
      quaternion: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, up, n)),
    };
  });
  const mouth = surf(new THREE.Vector3(...front(0, SMILE_Y + 0.5)).normalize(), new THREE.Vector3());
  shared = {
    heads, eyes, mouth,
    face: faceGeo(surf),
    eye: eyeGeo(),
    body: bodyGeo(),
    foot: footGeo(),
    ball: new THREE.SphereGeometry(1, 18, 14),
    // Head, body and feet are painted with each frog's own colours, so they share one glossy finish.
    painted: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }),
    black: std(0x1a1d24, 0.1),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouthMat: std(0x4a2f3a, 0.45),
    inside: std(0x8a2f45, 0.5),
  };
  return shared;
}

// ---- small vector helpers on plain arrays ----
const V = () => new Float64Array(3);
const set = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; };
const sub = (o, a, b) => set(o, a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (o, a, b, k = 1) => set(o, a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k);
const mid = (o, a, b) => set(o, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (o, a, b) => set(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
const norm = (o) => {
  const l = Math.hypot(o[0], o[1], o[2]);
  if (l > 1e-9) { o[0] /= l; o[1] /= l; o[2] /= l; }
  return l;
};
// Removes from `o` any part that points along the unit vector `a`, then makes it one unit long.
const square = (o, a) => { add(o, o, a, -dot(o, a)); return norm(o); };

// Fills a piece's matrix: where it is, its three axes, and how much to scale each.
function place(o, p, x, y, z, sx, sy, sz) {
  const e = o.matrix.elements;
  e[0] = x[0] * sx; e[1] = x[1] * sx; e[2] = x[2] * sx; e[3] = 0;
  e[4] = y[0] * sy; e[5] = y[1] * sy; e[6] = y[2] * sy; e[7] = 0;
  e[8] = z[0] * sz; e[9] = z[1] * sz; e[10] = z[2] * sz; e[11] = 0;
  e[12] = p[0]; e[13] = p[1]; e[14] = p[2]; e[15] = 1;
  o.matrixWorldNeedsUpdate = true;
}

// Scratch space, reused every frame.
const pts = Array.from({ length: 9 }, V), vel = Array.from({ length: 9 }, V);
const smid = V(), hmid = V(), up = V(), across = V(), fwd = V(), centre = V(), bodyVel = V();
const hUp = V(), hAcross = V(), hFwd = V(), tUp = V(), tFwd = V();
const start = V(), ctrl = V(), bow = V(), lag = V(), leg = V(), fy = V(), fz = V(), fx = V(), tmp = V();

export class FrogView {
  constructor(f, parent) {
    const S = getShared();
    const h = (((f.hue % 360) + 360) % 360) / 360, s = f.sat / 100, l = f.light / 100;
    const skinC = new THREE.Color().setHSL(h, s, l);
    const palette = [
      skinC,
      new THREE.Color().setHSL(h + 0.02, s * 0.75, 0.9),
      new THREE.Color().setHSL(h, s, l * 0.74),
      new THREE.Color(0xff93a2),
    ];
    const skin = new THREE.MeshStandardMaterial({ color: skinC, roughness: 0.25 });
    this.group = new THREE.Group();
    const fixed = (o) => { o.matrixAutoUpdate = false; this.group.add(o); return o; };

    this.head = fixed(new THREE.Group());
    this.head.add(new THREE.Mesh(tinted(S.heads[f.pattern] ?? S.heads.plain, palette), S.painted));
    this.head.add(new THREE.Mesh(S.face, S.mouthMat));
    this.eyes = S.eyes.map((spot) => {
      const eye = new THREE.Mesh(S.eye, [S.black, S.white]);
      eye.position.copy(spot.position);
      eye.quaternion.copy(spot.quaternion);
      this.head.add(eye);
      return eye;
    });
    // An open mouth for surprise, and a throat that puffs out for a croak.
    this.gasp = new THREE.Mesh(S.ball, S.inside);
    this.gasp.position.copy(S.mouth).multiplyScalar(0.985);
    this.gasp.scale.set(3.3, 2.8, 0.9);
    this.head.add(this.gasp);
    this.sac = new THREE.Mesh(S.ball, new THREE.MeshStandardMaterial({ color: palette[1], roughness: 0.25 }));
    this.sac.position.set(0, -9.5, 8.2);
    this.head.add(this.sac);

    this.body = fixed(new THREE.Mesh(tinted(S.body, palette), S.painted));
    const footGeo = tinted(S.foot, palette);
    this.arms = [new Tube(skin), new Tube(skin)];
    this.legs = [new Tube(skin), new Tube(skin)];
    for (const t of [...this.arms, ...this.legs]) this.group.add(t.mesh);
    this.hands = [fixed(new THREE.Mesh(S.ball, skin)), fixed(new THREE.Mesh(S.ball, skin))];
    this.feet = [fixed(new THREE.Mesh(footGeo, S.painted)), fixed(new THREE.Mesh(footGeo, S.painted))];
    parent.add(this.group);

    // The middle of the body and the top of the head, in meadow coordinates.
    this.cx = f.x; this.cy = f.y; this.cz = 0;
    this.topX = f.x; this.topY = f.y; this.topZ = 0;
  }

  update(f) {
    const p = f.rag.pos, v = f.rag.vel, s = f.size * UNIT;
    // Meadow (x, y, z-up) becomes scene (x, y-up, z).
    for (let i = 0; i < 9; i++) {
      set(pts[i], p[i * 3], p[i * 3 + 2], p[i * 3 + 1]);
      set(vel[i], v[i * 3], v[i * 3 + 2], v[i * 3 + 1]);
    }
    mid(smid, pts[SHL], pts[SHR]);
    mid(hmid, pts[HIPL], pts[HIPR]);

    // The body is a jelly bean running from the hips up into the head, so it
    // stretches thin when pulled and bulges when squashed.
    sub(up, pts[HEAD], hmid);
    const tall = norm(up);
    sub(across, pts[SHR], pts[SHL]);
    square(across, up);
    cross(fwd, across, up);
    const half = Math.max(7 * s, (tall - 2.5 * s) / 2);
    const wide = Math.min(1.32, Math.max(0.74, Math.sqrt((BODY_HALF * s) / half)));
    add(centre, hmid, up, half - 5.5 * s);
    const bw = 12 * s * wide, bd = 10.5 * s * wide;
    place(this.body, centre, across, up, fwd, bw, half, bd);
    set(bodyVel, 0, 0, 0);
    for (let i = SHL; i <= HIPR; i++) add(bodyVel, bodyVel, vel[i], 0.25);

    // The head sits on its own point and leans the way the neck does.
    sub(hUp, pts[HEAD], smid);
    norm(hUp);
    set(hAcross, across[0], across[1], across[2]);
    square(hAcross, hUp);
    cross(hFwd, hAcross, hUp);
    const ct = Math.cos(HEAD_TILT), st = Math.sin(HEAD_TILT);
    add(tUp, set(tmp, hUp[0] * ct, hUp[1] * ct, hUp[2] * ct), hFwd, -st);
    add(tFwd, set(tmp, hFwd[0] * ct, hFwd[1] * ct, hFwd[2] * ct), hUp, st);
    const hw = s * (1 + f.sq * 0.28), hh = s * (1 - f.sq * 0.42);
    place(this.head, pts[HEAD], hAcross, tUp, tFwd, hw, hh, hw);

    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1;

      // Arm: rooted on the body's shoulder, bowing outwards when it is slack.
      const hand = pts[HANDL + k];
      add(start, centre, across, side * 0.8 * bw);
      add(start, start, up, 0.4 * half);
      add(bow, set(tmp, 0, 0, 0), across, side * 0.8);
      add(bow, bow, up, -0.3);
      add(bow, bow, fwd, -0.3);
      this.noodle(this.arms[k], start, hand, ARM * s, bow, vel[HANDL + k], 3.5 * s, 3.1 * s, fwd);
      const end = this.arms[k].end;
      cross(fx, fwd, end);
      if (norm(fx) < 0.05) { cross(fx, up, end); norm(fx); }
      cross(fz, fx, end);
      place(this.hands[k], hand, fx, end, fz, 4.9 * s, 5.5 * s, 4.5 * s);

      // Leg: rooted under the body, with the knee bowing out and forwards.
      const foot = pts[FOOTL + k];
      add(start, centre, across, side * 0.5 * bw);
      add(start, start, up, -0.7 * half);
      add(bow, set(tmp, 0, 0, 0), across, side * 0.75);
      add(bow, bow, fwd, 0.65);
      this.noodle(this.legs[k], start, foot, LEG * s, bow, vel[FOOTL + k], 4.7 * s, 4.1 * s, across);

      // A foot lies flat when the leg hangs below the body, and shows its sole when the leg sticks out in front.
      sub(leg, foot, start);
      norm(leg);
      const w = Math.min(1, Math.max(0, -dot(leg, up) * 1.3));
      set(fy, -leg[0] + (up[0] + leg[0]) * w, -leg[1] + (up[1] + leg[1]) * w, -leg[2] + (up[2] + leg[2]) * w);
      norm(fy);
      add(fz, fwd, up, 0.6);
      if (square(fz, fy) < 0.05) { set(fz, up[0], up[1], up[2]); square(fz, fy); }
      cross(fx, fy, fz);
      place(this.feet[k], foot, fx, fy, fz, s, s, s);
    }

    // The face.
    const surprised = f.state === 'held' || f.state === 'air';
    const open = f.blink < 0 ? 0.12 : f.state === 'dizzy' ? 0.55 : 1;
    const big = surprised ? 1.12 : 1;
    for (const eye of this.eyes) eye.scale.set(big, big * open, 1);
    this.gasp.visible = surprised;
    const croak = f.croakT > 0 ? Math.sin(Math.PI * Math.min(1, f.croakT / 0.75)) : 0;
    this.sac.visible = croak > 0.02;
    if (this.sac.visible) this.sac.scale.setScalar(2 + croak * 5.5);

    this.cx = centre[0]; this.cy = centre[2]; this.cz = centre[1];
    this.topX = pts[HEAD][0] + tUp[0] * 19 * s; this.topY = pts[HEAD][2] + tUp[2] * 19 * s; this.topZ = pts[HEAD][1] + tUp[1] * 19 * s;
  }

  // Bends a limb from its root to its end. A limb with slack in it bows out to the
  // side, and a fast-moving end drags the middle along behind it.
  noodle(tube, from, to, length, bowDir, endVel, r0, r1, ref) {
    sub(tmp, to, from);
    const d = Math.hypot(tmp[0], tmp[1], tmp[2]);
    const slack = Math.max(0, length - d);
    const out = Math.min(length * 0.55, 2 * Math.sqrt((3 * d * slack) / 8));
    norm(bowDir);
    mid(ctrl, from, to);
    add(ctrl, ctrl, bowDir, out);
    sub(lag, endVel, bodyVel);
    const speed = Math.hypot(lag[0], lag[1], lag[2]);
    const pull = Math.min(length * 0.45, speed * 0.016);
    if (speed > 1) add(ctrl, ctrl, lag, -pull / speed);
    tube.bend(from, ctrl, to, r0, r1, ref);
  }
}
