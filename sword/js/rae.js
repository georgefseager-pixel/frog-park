// Rae Rabbit: a chunky soft-toy bunny in a black "EMOTIONAL" T-shirt (see art/STYLE.md).
// The model comes from Meshy (models/rae.glb, made by art/make_art.py). It is rigged here with a few bones so her
// ears, arms and legs can flop on their own.
// Model space: feet at y = 0, about 1.1 tall, facing +Z.
// (Started as a copy of the Rae feel prototype, with a sword-holding pose added.)
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

// ---------------------------------------------------------------- skeleton

// Joint positions measured on the Meshy model once it is scaled to 1.1 tall, feet at y = 0, centred.
// "r" is roughly how fat the body part is: it decides which bone each bit of the mesh follows.
const J = {
  hips: [0, 0.22, 0], chest: [0, 0.45, 0],
  neck: [0, 0.55, 0], headA: [0, 0.66, 0], headB: [0, 0.98, 0],
  shoulder: [0.2, 0.47, 0], hand: [0.36, 0.36, 0.04],
  hip: [0.11, 0.2, 0], foot: [0.17, 0.05, 0.03],
  ear: [[0.17, 1.03, -0.04], [0.33, 0.92, -0.04], [0.42, 0.68, -0.04], [0.41, 0.41, -0.05]],
};
export const HEAD = { top: 0.55, eyeY: 0.235, faceZ: 0.27, r: 0.27 };   // head-bone space, for hats and glasses
export const BODY = { neckY: 0.33, chestY: 0.2, frontZ: 0.21, backZ: -0.21, r: 0.2 };   // torso-bone space
const HEAD_C = [0, 0.83, 0], HEAD_R = [0.26, 0.26, 0.27];
const vec = (a, sx = 1) => new THREE.Vector3(a[0] * sx, a[1], a[2]);

function segDist(p, a, b) {
  const ab = _v2.copy(b).sub(a), t = Math.max(0, Math.min(1, _v3.copy(p).sub(a).dot(ab) / ab.lengthSq()));
  return _v3.copy(a).addScaledVector(ab, t).distanceTo(p);
}

// Which body part each vertex belongs to, measured along the surface rather than in a straight line,
// so an ear tip hanging next to a hand still belongs to the ear.
function surfaceParts(geo, segs) {
  const pos = geo.attributes.position, n = pos.count, idx = geo.index;
  // vertices split by UV seams share a position: join them
  const key = new Map(), root = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 2e3) + ',' + Math.round(pos.getY(i) * 2e3) + ',' + Math.round(pos.getZ(i) * 2e3); if (!key.has(k)) key.set(k, i); root[i] = key.get(k); }
  const adj = Array.from({ length: n }, () => []);
  const P = i => _v4.fromBufferAttribute(pos, i);
  const link = (a, b) => { a = root[a]; b = root[b]; if (a === b) return; const d = P(a).distanceTo(_v1.fromBufferAttribute(pos, b)); adj[a].push(b, d); adj[b].push(a, d); };
  for (let t = 0; t < idx.count; t += 3) { const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2); link(a, b); link(b, c); link(c, a); }
  // seeds: the core of each part, close to its bone
  const parts = [...new Set(segs.map(s => s.part))], dist = new Float32Array(n).fill(1e9), label = new Int16Array(n).fill(-1);
  const heap = [];
  const push = (d, i, l) => { heap.push([d, i, l]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    if (root[i] !== i) continue;
    p.fromBufferAttribute(pos, i);
    let best = -1, bd = 1e9;
    for (const s of segs) { const d = segDist(p, s.a, s.b) / s.r; if (d < bd) { bd = d; best = s.part; } }
    if (bd < 1.15) push(0, i, parts.indexOf(best));
  }
  while (heap.length) {
    const [d, i, l] = pop();
    if (label[i] !== -1) continue;
    label[i] = l; dist[i] = d;
    const a = adj[i];
    for (let k = 0; k < a.length; k += 2) if (label[a[k]] === -1) push(d + a[k + 1], a[k], l);
  }
  const out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = parts[label[root[i]]] ?? null;
  return out;
}

// Give every vertex up to four bones to follow, by how close it is to each bone of its own body part
// and of the parts next to it.
function autoSkin(geo, segs, headIndex) {
  const pos = geo.attributes.position, n = pos.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const p = new THREE.Vector3(), w = new Float32Array(segs.length);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const part = surfaceParts(geo, segs);
  const near = { earL: ['earL', 'head'], earR: ['earR', 'head'], head: ['head', 'torso', 'earL', 'earR'], torso: ['torso', 'head', 'armL', 'armR', 'legL', 'legR'], armL: ['armL', 'torso'], armR: ['armR', 'torso'], legL: ['legL', 'torso'], legR: ['legR', 'torso'] };
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i);
    const ok = part[i] ? near[part[i]] : null;
    for (let k = 0; k < segs.length; k++) w[k] = ok && !ok.includes(segs[k].part) ? 0 : Math.pow(segs[k].r / Math.max(0.008, segDist(p, segs[k].a, segs[k].b)), 5);
    // anything inside the head belongs to the head (but ears stay ears)
    const e = Math.hypot((p.x - HEAD_C[0]) / HEAD_R[0], (p.y - HEAD_C[1]) / HEAD_R[1], (p.z - HEAD_C[2]) / HEAD_R[2]);
    const keep = part[i] && part[i].startsWith('ear') ? 1 : ss(0.9, 1.12, e);
    let sum = 0; for (let k = 0; k < w.length; k++) sum += w[k];
    if (sum <= 0) { w.fill(0); w[segs.findIndex(s => s.bone === headIndex)] = 1; sum = 1; }
    for (let k = 0; k < w.length; k++) w[k] = w[k] / sum * keep + (segs[k].bone === headIndex ? 1 - keep : 0);
    // merge segments that share a bone, keep the four strongest
    const byBone = new Map();
    for (let k = 0; k < w.length; k++) byBone.set(segs[k].bone, (byBone.get(segs[k].bone) || 0) + w[k]);
    const top = [...byBone.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4);
    const tot = top.reduce((s, x) => s + x[1], 0);
    top.forEach(([b, v], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = v / tot; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
}

// ---------------------------------------------------------------- Rae

export class Rae {
  // Loads the Meshy model and rigs it.
  static async load(url, scale = 0.55) {
    if (!Rae.src) {
      const gltf = await new GLTFLoader().loadAsync(url);
      gltf.scene.traverse(o => { if (o.isMesh && !Rae.src) Rae.src = o; });
    }
    return new Rae(Rae.src, scale);
  }

  constructor(src, scale = 0.55) {
    this.scale = scale;
    this.height = 1.1 * scale;
    this.group = new THREE.Group();              // placed by physics (centre of her body)
    this.offset = new THREE.Group();             // model origin (feet) relative to the body centre
    this.offset.scale.setScalar(scale);
    this.group.add(this.offset);
    this.squashG = new THREE.Group();            // squash and stretch, pivot at the feet
    this.offset.add(this.squashG);
    this.limbs = [];
    this.ears = [];
    this.t = 0; this.phase = 0;
    this.sq = 0; this.sqV = 0;
    this.nextTwitch = 2;
    this._build(src);
    this.setCentreHeight(0.3);
  }

  setCentreHeight(h) { this.offset.position.y = -h; }

  setScale(k) { if (k === this.scale) return; this.scale = k; this.height = 1.1 * k; this.offset.scale.setScalar(k); this.settle(); }

  _build(src) {
    // normalise the model: feet on y = 0, 1.1 tall, centred
    const geo = src.geometry.clone();
    geo.computeBoundingBox();
    const bb = geo.boundingBox, k = 1.1 / (bb.max.y - bb.min.y);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    geo.scale(k, k, k);

    const bones = [], segs = [];
    const bone = (at, parent, parentAt) => {
      const b = new THREE.Bone();
      b.position.copy(at); if (parentAt) b.position.sub(parentAt);
      parent.add(b); bones.push(b);
      return bones.length - 1;
    };
    const hips = vec(J.hips), neck = vec(J.neck);
    const iTorso = bone(hips, this.squashG);
    this.torso = bones[iTorso];
    segs.push({ bone: iTorso, part: 'torso', a: hips, b: vec(J.chest), r: 0.2 });
    const iHead = bone(neck, this.torso, hips);
    this.head = bones[iHead];
    segs.push({ bone: iHead, part: 'head', a: vec(J.headA), b: vec(J.headB), r: 0.26 });

    for (const sx of [-1, 1]) {
      // ear: a chain of three bones
      const pts = J.ear.map(a => vec(a, sx));
      const chain = [];
      for (let i = 0; i < 3; i++) {
        const idx = bone(pts[i], i ? chain[i - 1] : this.head, i ? pts[i - 1] : neck);
        chain.push(bones[idx]);
        segs.push({ bone: idx, part: sx < 0 ? 'earL' : 'earR', a: pts[i], b: pts[i + 1], r: 0.075 });
      }
      const bind = [0, 1, 2].map(i => pts[i + 1].clone().sub(pts[i]).normalize());
      // hanging shape: out past the cheek, then down
      const rest = [new THREE.Vector3(sx * 0.82, -0.57, -0.05), new THREE.Vector3(sx * 0.35, -0.94, -0.05), new THREE.Vector3(sx * 0.02, -1, -0.06)].map(v => v.normalize());
      const back = [new THREE.Vector3(sx * 0.55, 0.3, -0.8), new THREE.Vector3(sx * 0.3, 0.1, -0.95), new THREE.Vector3(sx * 0.1, -0.2, -0.97)].map(v => v.normalize());
      this.ears.push({ root: chain[0], bones: chain, bind, rest, back, segs: [0, 1, 2].map(i => pts[i + 1].distanceTo(pts[i])), pts: null, prev: null });
    }
    for (const sx of [-1, 1]) {
      const a = vec(J.shoulder, sx), b = vec(J.hand, sx);
      const idx = bone(a, this.torso, hips);
      segs.push({ bone: idx, part: sx < 0 ? 'armL' : 'armR', a, b, r: 0.08 });
      const rest = new THREE.Vector3(sx * 0.75, -0.65, 0.12).normalize();
      this.limbs.push({ kind: 'arm', sx, pivot: bones[idx], bind: b.clone().sub(a).normalize(), L: a.distanceTo(b), rest, target: rest.clone(), pos: null, prev: null });
    }
    for (const sx of [-1, 1]) {
      const a = vec(J.hip, sx), b = vec(J.foot, sx);
      const idx = bone(a, this.squashG);
      segs.push({ bone: idx, part: sx < 0 ? 'legL' : 'legR', a, b, r: 0.1 });
      const rest = b.clone().sub(a).normalize();
      this.limbs.push({ kind: 'leg', sx, foot: b.clone().sub(a), pivot: bones[idx], bind: rest.clone(), L: a.distanceTo(b), rest, target: rest.clone(), pos: null, prev: null });
    }

    autoSkin(geo, segs, iHead);
    const mat = new THREE.MeshStandardMaterial({ map: src.material.map, roughness: 0.75, metalness: 0 });
    const mesh = this.mesh = new THREE.SkinnedMesh(geo, mat);
    mesh.castShadow = true; mesh.frustumCulled = false;
    this.squashG.add(mesh);
    this.group.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones));
  }

  // Bounce the squash-and-stretch spring. Positive stretches her tall, negative flattens her.
  kick(v) { this.sqV += v; }

  // Forget limb momentum (after a teleport).
  settle() { for (const l of this.limbs) l.pos = null; for (const e of this.ears) e.pts = null; }

  // s: { mode, speed (m/s along the ground), charge 0..1, grounded }
  update(dt, s) {
    dt = Math.min(dt, 1 / 20);
    this.t += dt;
    const t = this.t;
    const loose = s.mode === 'fling' || s.mode === 'tumble';
    const c = s.mode === 'charge' ? s.charge : 0;
    const run = s.mode === 'walk' && s.grounded ? Math.min(1, s.speed / 3.2) : 0;

    // squash and stretch spring
    const sqTarget = -0.34 * c;
    this.sqV += (-(this.sq - sqTarget) * 260 - this.sqV * 15) * dt;
    this.sq = Math.max(-0.55, Math.min(0.6, this.sq + this.sqV * dt));
    const sy = 1 + this.sq, sxz = 1 / Math.sqrt(Math.max(0.3, sy));
    this.squashG.scale.set(sxz, sy, sxz);

    // charging: she shakes harder and harder
    const shake = c * c;
    const n1 = Math.sin(t * 83) + Math.sin(t * 131 + 1.3), n2 = Math.sin(t * 97 + 2) + Math.sin(t * 149);
    this.squashG.position.set(n1 * 0.011 * shake, 0, n2 * 0.011 * shake);
    this.squashG.rotation.set(0, 0, n1 * 0.035 * shake);

    // hopping walk
    this.phase += dt * (5 + 7 * run) * (run > 0.02 ? 1 : 0);
    const sw = Math.sin(this.phase), bob = Math.abs(sw);
    const breathe = Math.sin(t * 2.1) * 0.012 * (1 - run);
    this.torso.position.y = J.hips[1] + bob * 0.05 * run;
    this.torso.rotation.set(0.2 * run + 0.22 * c, 0, sw * 0.08 * run);
    this.torso.scale.set(1, 1 + breathe, 1);
    const idleTilt = (1 - run) * (1 - c) * (loose ? 0 : 1);
    this.head.rotation.set(-0.12 * run + 0.3 * c + Math.sin(t * 0.7) * 0.04 * idleTilt, Math.sin(t * 0.43) * 0.12 * idleTilt, Math.sin(t * 0.9 + 1) * 0.05 * idleTilt - sw * 0.05 * run);

    // limb targets (directions in the parent's frame)
    for (const l of this.limbs) {
      const tg = l.target.copy(l.rest);
      if (l.kind === 'leg') {
        const a = sw * l.sx * 0.8 * run;
        tg.set(l.sx * 0.05, -Math.cos(a), Math.sin(a));
        if (c > 0) tg.set(l.sx * (0.04 + 0.3 * c), -1, 0.25 * c);
      } else {
        const a = -sw * l.sx * 0.6 * run;
        tg.set(l.sx * (0.42 + 0.15 * run), -Math.cos(a), Math.sin(a) + 0.08);
        if (c > 0) tg.set(l.sx * (0.3 + 0.5 * c), -1 + 0.7 * c, -0.6 * c);   // arms wind back
        if (s.hold) tg.set(l.sx * 0.05, -0.15 + Math.sin(t * 9 + l.sx) * 0.05 * run, 1);    // both hands on the sword
      }
      tg.normalize();
    }

    // idle ear twitch
    this.nextTwitch -= dt;
    let twitch = null;
    if (this.nextTwitch < 0) { this.nextTwitch = 2.5 + Math.random() * 4; if (!loose && run < 0.1) twitch = Math.random() < 0.5 ? 0 : 1; }

    // floppy bits: each limb tip is a little weight on a string, pulled toward its pose
    this.group.updateMatrixWorld(true);
    const stiff = loose ? 2.5 : 26, earStiff = loose ? 1.2 : c > 0 ? 30 : 9;
    const grav = -9 * this.scale * (loose ? 1.4 : 0.5) * dt * dt;
    const damp = Math.exp(-(loose ? 2.5 : 7) * dt);
    const jp = _v1, pq = _q1, tw = _v2, d = _v3;
    for (const l of this.limbs) {
      const Lw = l.L * this.scale;
      l.pivot.parent.getWorldQuaternion(pq);
      l.pivot.getWorldPosition(jp);
      tw.copy(l.target).applyQuaternion(pq).multiplyScalar(Lw).add(jp);
      if (!l.pos) { l.pos = tw.clone(); l.prev = tw.clone(); }
      d.copy(l.pos).sub(l.prev).multiplyScalar(damp);
      l.prev.copy(l.pos);
      l.pos.add(d); l.pos.y += grav;
      l.pos.lerp(tw, 1 - Math.exp(-stiff * dt));
      d.copy(l.pos).sub(jp);
      if (d.lengthSq() < 1e-8) d.copy(tw).sub(jp);
      d.setLength(Lw); l.pos.copy(jp).add(d);
      l.pivot.quaternion.setFromUnitVectors(l.bind, d.normalize().applyQuaternion(pq.invert()));
    }
    const hq = _q2;
    this.head.getWorldQuaternion(hq);
    this.ears.forEach((e, ei) => {
      e.root.getWorldPosition(jp);
      if (!e.pts) {
        e.pts = []; e.prev = [];
        const at = jp.clone();
        for (let i = 0; i < 3; i++) { at.add(tw.copy(e.rest[i]).applyQuaternion(hq).multiplyScalar(e.segs[i] * this.scale)); e.pts.push(at.clone()); e.prev.push(at.clone()); }
      }
      if (twitch === ei) e.pts[2].addScaledVector(tw.set(0, 1, 0.4), e.segs[2] * this.scale * 0.9);
      const anchor = _v4.copy(jp);
      for (let i = 0; i < 3; i++) {
        const p = e.pts[i], pr = e.prev[i], Lw = e.segs[i] * this.scale;
        // quiver while charging
        const dir = tw.copy(e.rest[i]).lerp(e.back[i], c).normalize();
        if (c > 0) dir.x += Math.sin(t * 90 + i * 2 + ei) * 0.25 * shake;
        tw.copy(dir).applyQuaternion(hq).multiplyScalar(Lw).add(anchor);
        d.copy(p).sub(pr).multiplyScalar(damp);
        pr.copy(p);
        p.add(d); p.y += grav * 1.6;
        p.lerp(tw, 1 - Math.exp(-earStiff * (1 - i * 0.22) * dt));
        d.copy(p).sub(anchor);
        if (d.lengthSq() < 1e-8) d.copy(tw).sub(anchor);
        d.setLength(Lw); p.copy(anchor).add(d);
        const bone = e.bones[i];
        bone.parent.updateWorldMatrix(true, false);
        bone.parent.getWorldQuaternion(pq);
        bone.quaternion.setFromUnitVectors(e.bind[i], d.normalize().applyQuaternion(pq.invert()));
        anchor.copy(p);
      }
    });
  }
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
