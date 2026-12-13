// The frog as a soft toy: a big head with bead eyes on top, a round body with a
// pale belly, stubby arms with mitten hands and big three-toed feet. Each piece is
// placed every frame from the nine body points in ragdoll.js.
import * as THREE from '../lib/three.module.min.js';
import { merge, mat, ball } from './geo.js';
import { HEAD, SHL, SHR, HIPL, HIPR, HANDL, HANDR, FOOTL, FOOTR, UNIT } from './ragdoll.js';

// Half-sizes of the head, in frog units: across, up, front to back.
const R = { x: 17, y: 13.5, z: 14.5 };
const HEAD_TILT = 0.22; // the face is tipped up a little, towards the camera

// A matrix that sticks a small shape onto the head's surface, facing outwards.
function stick(dx, dy, dz, sx, sy, sz, lift = 0) {
  const l = Math.hypot(dx, dy, dz);
  dx /= l; dy /= l; dz /= l;
  const n = new THREE.Vector3(dx / R.x, dy / R.y, dz / R.z).normalize();
  const p = new THREE.Vector3(R.x * dx, R.y * dy, R.z * dz).addScaledVector(n, lift);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  return new THREE.Matrix4().compose(p, q, new THREE.Vector3(sx, sy, sz));
}

// The direction to a point on the front of the head, given how far across and up it is.
function front(x, y) {
  const dx = x / R.x, dy = y / R.y;
  return [dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))];
}

const SMILE_Y = -4.2;
const dot = () => new THREE.SphereGeometry(1, 12, 8);

// Materials: 0 skin, 1 darker skin, 2 cheek pink, 3 mouth.
function headGeo(pattern) {
  const parts = [
    { g: new THREE.SphereGeometry(1, 32, 22), m: mat(0, 0, 0, R.x, R.y, R.z), group: 0 },
    ball(6.8, -8.6, 10.3, 3.2, 1, 1, 1, { group: 0, w: 18, h: 14 }),
    ball(6.8, 8.6, 10.3, 3.2, 1, 1, 1, { group: 0, w: 18, h: 14 }),
  ];
  for (const side of [-1, 1]) {
    parts.push({ g: dot(), m: stick(...front(side * 12.4, -3.4), 3.3, 2.5, 0.7, -0.15), group: 2 });
    parts.push({ g: dot(), m: stick(...front(side * 2.3, 1.6), 0.75, 0.75, 0.35), group: 3 });
  }
  // The smile is a thin tube laid along the surface.
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const x = -8 + (16 * i) / 12;
    const y = SMILE_Y + 3.3 * (x / 8) ** 2;
    const d = front(x, y);
    pts.push(new THREE.Vector3(x, y, R.z * d[2] + 0.15));
  }
  parts.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.8, 6, false), group: 3 });
  for (const p of [pts[0], pts[12]]) parts.push(ball(1.15, p.x, p.y, p.z, 1, 1, 1, { group: 3, w: 8, h: 6 }));

  if (pattern === 'spots') {
    const spots = [[-0.5, 0.75, -0.3, 3.3], [0.45, 0.8, -0.45, 2.7], [0, 0.6, -0.8, 3.5], [-0.78, 0.3, -0.55, 2.5],
      [0.8, 0.25, -0.5, 2.9], [0.05, 0.97, 0.12, 2.2], [0.62, 0.1, -0.78, 2.1], [-0.3, 0.2, -0.93, 2.6]];
    for (const [x, y, z, r] of spots) parts.push({ g: dot(), m: stick(x, y, z, r, r, 0.55, -0.2), group: 1 });
  } else if (pattern === 'freckles') {
    for (const side of [-1, 1]) {
      for (const [x, y] of [[8.2, 1.4], [10.6, 0.3], [9.2, -1.2], [6.6, -0.2]]) {
        parts.push({ g: dot(), m: stick(...front(side * x, y), 0.8, 0.8, 0.3), group: 1 });
      }
    }
  }
  return merge(parts);
}

// Materials: 0 black, 1 white.
function eyeGeo() {
  return merge([
    ball(4.2, 0, 0, 0, 1, 1, 1, { group: 0, w: 16, h: 12 }),
    ball(1.25, -1.3, 1.7, 3.2, 1, 1, 1, { group: 1, w: 8, h: 6 }),
  ]);
}

// Materials: 0 skin, 1 belly.
function bodyGeo() {
  return merge([
    { g: new THREE.SphereGeometry(1, 24, 16), m: mat(0, 0, 0, 12, 12.5, 10.5), group: 0 },
    { g: new THREE.SphereGeometry(1, 20, 14), m: mat(0, -0.8, 5.1, 9.4, 10.2, 6.4), group: 1 },
  ]);
}

// Materials: 0 skin, 1 belly (the pads on the sole).
function footGeo() {
  const o = { group: 0 }, pad = { group: 1, w: 10, h: 6 };
  return merge([
    ball(1, 0, 0, 2.6, 5.6, 3.5, 7, o),
    ball(3, -4.3, -0.5, 8.4, 1, 0.85, 1, o), ball(3, 0, -0.5, 10, 1, 0.85, 1, o), ball(3, 4.3, -0.5, 8.4, 1, 0.85, 1, o),
    ball(1, 0, -3.15, 2.4, 3.6, 0.7, 4.4, pad),
    ball(1.7, -4.3, -2.75, 8.6, 1, 0.4, 1, pad), ball(1.7, 0, -2.75, 10.2, 1, 0.4, 1, pad), ball(1.7, 4.3, -2.75, 8.6, 1, 0.4, 1, pad),
  ]);
}

let shared = null;
function getShared() {
  if (shared) return shared;
  const std = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
  shared = {
    heads: { plain: headGeo('plain'), spots: headGeo('spots'), freckles: headGeo('freckles') },
    eye: eyeGeo(),
    body: bodyGeo(),
    foot: footGeo(),
    limb: new THREE.CylinderGeometry(0.86, 1, 1, 12, 1, true).translate(0, 0.5, 0),
    ball: new THREE.SphereGeometry(1, 16, 12),
    black: std(0x1a1d24, 0.12),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    pink: std(0xff9aa6, 0.5),
    mouth: std(0x3a2530, 0.5),
    inside: std(0x8a2f45, 0.5),
  };
  return shared;
}

// Fills a piece's matrix: where it is, its three axes, and how much to scale each.
function place(o, px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz, sa, sb, sc) {
  const e = o.matrix.elements;
  e[0] = ax * sa; e[1] = ay * sa; e[2] = az * sa; e[3] = 0;
  e[4] = bx * sb; e[5] = by * sb; e[6] = bz * sb; e[7] = 0;
  e[8] = cx * sc; e[9] = cy * sc; e[10] = cz * sc; e[11] = 0;
  e[12] = px; e[13] = py; e[14] = pz; e[15] = 1;
  o.matrixWorldNeedsUpdate = true;
}

const P = new Float64Array(27);

export class FrogView {
  constructor(f, parent) {
    const S = getShared();
    const h = (((f.hue % 360) + 360) % 360) / 360, s = f.sat / 100, l = f.light / 100;
    const gloss = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 });
    const skin = gloss(new THREE.Color().setHSL(h, s, l));
    const dark = gloss(new THREE.Color().setHSL(h, s, l * 0.72));
    const belly = gloss(new THREE.Color().setHSL(h + 0.02, s * 0.75, 0.9));
    this.group = new THREE.Group();

    const fixed = (o) => { o.matrixAutoUpdate = false; this.group.add(o); return o; };
    this.head = fixed(new THREE.Group());
    this.head.add(new THREE.Mesh(S.heads[f.pattern] ?? S.heads.plain, [skin, dark, S.pink, S.mouth]));
    this.eyes = [-1, 1].map((side) => {
      const eye = new THREE.Mesh(S.eye, [S.black, S.white]);
      eye.position.set(side * 8.6, 11.3, 7.1);
      this.head.add(eye);
      return eye;
    });
    // An open mouth for surprise, and a throat that puffs out for a croak.
    this.gasp = new THREE.Mesh(S.ball, S.inside);
    this.gasp.position.set(0, SMILE_Y + 0.4, R.z * front(0, SMILE_Y)[2] - 0.9);
    this.gasp.scale.set(3.6, 3.1, 1.6);
    this.head.add(this.gasp);
    this.sac = new THREE.Mesh(S.ball, belly);
    this.sac.position.set(0, -9.5, 8.2);
    this.head.add(this.sac);

    this.body = fixed(new THREE.Mesh(S.body, [skin, belly]));
    this.arms = [fixed(new THREE.Mesh(S.limb, skin)), fixed(new THREE.Mesh(S.limb, skin))];
    this.legs = [fixed(new THREE.Mesh(S.limb, skin)), fixed(new THREE.Mesh(S.limb, skin))];
    this.hands = [fixed(new THREE.Mesh(S.ball, skin)), fixed(new THREE.Mesh(S.ball, skin))];
    this.feet = [fixed(new THREE.Mesh(S.foot, [skin, belly])), fixed(new THREE.Mesh(S.foot, [skin, belly]))];
    parent.add(this.group);

    // The middle of the body and the top of the head, in meadow coordinates.
    this.cx = f.x; this.cy = f.y; this.cz = 0;
    this.topX = f.x; this.topY = f.y; this.topZ = 0;
  }

  update(f) {
    const p = f.rag.pos, s = f.size * UNIT;
    // Meadow (x, y, z-up) becomes scene (x, y-up, z).
    for (let i = 0; i < 9; i++) { P[i * 3] = p[i * 3]; P[i * 3 + 1] = p[i * 3 + 2]; P[i * 3 + 2] = p[i * 3 + 1]; }

    // The torso's own directions: up (hips to shoulders), across, and forward.
    const smx = (P[3] + P[6]) / 2, smy = (P[4] + P[7]) / 2, smz = (P[5] + P[8]) / 2;
    const hmx = (P[9] + P[12]) / 2, hmy = (P[10] + P[13]) / 2, hmz = (P[11] + P[14]) / 2;
    let ux = smx - hmx, uy = smy - hmy, uz = smz - hmz;
    const ulen = Math.hypot(ux, uy, uz) || 1;
    ux /= ulen; uy /= ulen; uz /= ulen;
    let rx = P[6] - P[3], ry = P[7] - P[4], rz = P[8] - P[5];
    let d = rx * ux + ry * uy + rz * uz;
    rx -= ux * d; ry -= uy * d; rz -= uz * d;
    d = Math.hypot(rx, ry, rz) || 1;
    rx /= d; ry /= d; rz /= d;
    const fx = ry * uz - rz * uy, fy = rz * ux - rx * uz, fz = rx * uy - ry * ux;

    const cx = (smx + hmx) / 2, cy = (smy + hmy) / 2, cz = (smz + hmz) / 2;
    const stretch = Math.min(1.35, Math.max(0.65, ulen / (16 * s)));
    const wide = 1 / Math.sqrt(stretch);
    place(this.body, cx, cy, cz, rx, ry, rz, ux, uy, uz, fx, fy, fz, s * wide, s * stretch, s * wide);

    // The head sits on its own point and leans the way the neck does.
    let ax = P[0] - smx, ay = P[1] - smy, az = P[2] - smz;
    d = Math.hypot(ax, ay, az) || 1;
    ax /= d; ay /= d; az /= d;
    let bx = rx, by = ry, bz = rz;
    d = bx * ax + by * ay + bz * az;
    bx -= ax * d; by -= ay * d; bz -= az * d;
    d = Math.hypot(bx, by, bz) || 1;
    bx /= d; by /= d; bz /= d;
    const gx = by * az - bz * ay, gy = bz * ax - bx * az, gz = bx * ay - by * ax;
    const ct = Math.cos(HEAD_TILT), st = Math.sin(HEAD_TILT);
    const hux = ax * ct - gx * st, huy = ay * ct - gy * st, huz = az * ct - gz * st;
    const hfx = gx * ct + ax * st, hfy = gy * ct + ay * st, hfz = gz * ct + az * st;
    const hw = s * (1 + f.sq * 0.2), hh = s * (1 - f.sq * 0.3);
    place(this.head, P[0], P[1], P[2], bx, by, bz, hux, huy, huz, hfx, hfy, hfz, hw, hh, hw);

    for (let k = 0; k < 2; k++) {
      this.limb(this.arms[k], (SHL + k) * 3, (HANDL + k) * 3, 3.3 * s, fx, fy, fz, ux, uy, uz);
      const hi = (HANDL + k) * 3;
      place(this.hands[k], P[hi], P[hi + 1], P[hi + 2], rx, ry, rz, ux, uy, uz, fx, fy, fz, 4.9 * s, 4.9 * s, 4.9 * s);

      const a = (HIPL + k) * 3, b = (FOOTL + k) * 3;
      this.limb(this.legs[k], a, b, 4.3 * s, fx, fy, fz, ux, uy, uz);
      // A foot lies flat when the leg hangs below the body, and shows its sole when the leg sticks out in front.
      let lx = P[b] - P[a], ly = P[b + 1] - P[a + 1], lz = P[b + 2] - P[a + 2];
      d = Math.hypot(lx, ly, lz) || 1;
      lx /= d; ly /= d; lz /= d;
      const w = Math.min(1, Math.max(0, -(lx * ux + ly * uy + lz * uz) * 1.3));
      let yx = -lx + (ux + lx) * w, yy = -ly + (uy + ly) * w, yz = -lz + (uz + lz) * w;
      d = Math.hypot(yx, yy, yz) || 1;
      yx /= d; yy /= d; yz /= d;
      let tx = fx + ux * 0.6, ty = fy + uy * 0.6, tz = fz + uz * 0.6;
      d = tx * yx + ty * yy + tz * yz;
      tx -= yx * d; ty -= yy * d; tz -= yz * d;
      d = Math.hypot(tx, ty, tz) || 1;
      tx /= d; ty /= d; tz /= d;
      const xx = yy * tz - yz * ty, xy = yz * tx - yx * tz, xz = yx * ty - yy * tx;
      place(this.feet[k], P[b], P[b + 1], P[b + 2], xx, xy, xz, yx, yy, yz, tx, ty, tz, s, s, s);
    }

    // The face.
    const surprised = f.state === 'held' || f.state === 'air';
    const open = f.blink < 0 ? 0.12 : f.state === 'dizzy' ? 0.55 : 1;
    const big = surprised ? 1.14 : 1;
    for (const eye of this.eyes) eye.scale.set(big, big * open, big);
    this.gasp.visible = surprised;
    const croak = f.croakT > 0 ? Math.sin(Math.PI * Math.min(1, f.croakT / 0.75)) : 0;
    this.sac.visible = croak > 0.02;
    if (this.sac.visible) this.sac.scale.setScalar(2 + croak * 5.5);

    this.cx = cx; this.cy = cz; this.cz = cy;
    this.topX = P[0] + hux * 20 * s; this.topY = P[2] + huz * 20 * s; this.topZ = P[1] + huy * 20 * s;
  }

  // Stretches a limb from one body point to another.
  limb(o, a, b, thick, fx, fy, fz, ux, uy, uz) {
    let dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2];
    const len = Math.hypot(dx, dy, dz) || 1;
    dx /= len; dy /= len; dz /= len;
    // Any direction square to the limb will do for its sides.
    let x = fy * dz - fz * dy, y = fz * dx - fx * dz, z = fx * dy - fy * dx;
    let d = Math.hypot(x, y, z);
    if (d < 0.05) { x = uy * dz - uz * dy; y = uz * dx - ux * dz; z = ux * dy - uy * dx; d = Math.hypot(x, y, z) || 1; }
    x /= d; y /= d; z /= d;
    const cx = y * dz - z * dy, cy = z * dx - x * dz, cz = x * dy - y * dx;
    place(o, P[a], P[a + 1], P[a + 2], x, y, z, dx, dy, dz, cx, cy, cz, thick, len, thick);
  }
}
