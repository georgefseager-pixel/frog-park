// Rae Rabbit: a worn tan plush bunny in a black "EMOTIONAL + SUPPORT BEAR" T-shirt.
// The model comes from Meshy (models/rae.glb). It is rigged here with a few bones so her
// ears, arms and legs can flop on their own.
// Model space: feet at y = 0, about 1.1 tall, facing +Z.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

// ---------------------------------------------------------------- skeleton

// Joint positions measured on the Meshy model once it is scaled to 1.1 tall with feet at y = 0.
// "r" is roughly how fat the body part is: it decides which bone each bit of the mesh follows.
const J = {
  hips: [0, 0.36, -0.03], chest: [0, 0.7, -0.03],
  neck: [0, 0.72, -0.02], headA: [0, 0.8, 0], headB: [0, 0.96, 0],
  shoulder: [0.19, 0.67, -0.03], hand: [0.43, 0.49, -0.03],
  hip: [0.115, 0.36, -0.03], foot: [0.13, 0.02, -0.03],
  ear: [[0.13, 1.04, -0.07], [0.27, 0.99, -0.08], [0.355, 0.85, -0.08], [0.39, 0.69, -0.08]],
};
const HEAD_C = [0, 0.875, 0.01], HEAD_R = [0.165, 0.175, 0.19];
const vec = (a, sx = 1) => new THREE.Vector3(a[0] * sx, a[1], a[2]);

function segDist(p, a, b) {
  const ab = _v2.copy(b).sub(a), t = Math.max(0, Math.min(1, _v3.copy(p).sub(a).dot(ab) / ab.lengthSq()));
  return _v3.copy(a).addScaledVector(ab, t).distanceTo(p);
}

// Give every vertex up to four bones to follow, by how close it is to each bone.
function autoSkin(geo, segs, headIndex) {
  const pos = geo.attributes.position, n = pos.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const p = new THREE.Vector3(), w = new Float32Array(segs.length);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i);
    for (let k = 0; k < segs.length; k++) w[k] = Math.pow(segs[k].r / Math.max(0.008, segDist(p, segs[k].a, segs[k].b)), 5);
    // anything inside the head belongs to the head
    const e = Math.hypot((p.x - HEAD_C[0]) / HEAD_R[0], (p.y - HEAD_C[1]) / HEAD_R[1], (p.z - HEAD_C[2]) / HEAD_R[2]);
    const keep = ss(0.9, 1.12, e);
    let sum = 0; for (let k = 0; k < w.length; k++) sum += w[k];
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
    const gltf = await new GLTFLoader().loadAsync(url);
    let src = null;
    gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
    return new Rae(src, scale);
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
    this.sq = 0; this.sqV = 0; this.stillT = 0; this.sit = 0;
    this.nextTwitch = 2;
    this._build(src);
    this.setCentreHeight(0.3);
  }

  setCentreHeight(h) { this.offset.position.y = -h; }

  _build(src) {
    // normalise the model: feet on y = 0, 1.1 tall, centred
    const geo = src.geometry.clone();
    geo.computeBoundingBox();
    const bb = geo.boundingBox, k = 1.1 / (bb.max.y - bb.min.y);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, 0);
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
    segs.push({ bone: iTorso, a: hips, b: vec(J.chest), r: 0.2 });
    const iHead = bone(neck, this.torso, hips);
    this.head = bones[iHead];
    segs.push({ bone: iHead, a: vec(J.headA), b: vec(J.headB), r: 0.19 });

    for (const sx of [-1, 1]) {
      // ear: a chain of three bones
      const pts = J.ear.map(a => vec(a, sx));
      const chain = [];
      for (let i = 0; i < 3; i++) {
        const idx = bone(pts[i], i ? chain[i - 1] : this.head, i ? pts[i - 1] : neck);
        chain.push(bones[idx]);
        segs.push({ bone: idx, a: pts[i], b: pts[i + 1], r: 0.06 });
      }
      const bind = [0, 1, 2].map(i => pts[i + 1].clone().sub(pts[i]).normalize());
      // hanging shape: out past the cheek, then down
      const rest = [new THREE.Vector3(sx * 0.8, -0.6, 0), new THREE.Vector3(sx * 0.3, -0.95, -0.05), new THREE.Vector3(sx * 0.12, -0.98, -0.08)].map(v => v.normalize());
      const back = [new THREE.Vector3(sx * 0.55, 0.3, -0.8), new THREE.Vector3(sx * 0.3, 0.1, -0.95), new THREE.Vector3(sx * 0.1, -0.2, -0.97)].map(v => v.normalize());
      this.ears.push({ root: chain[0], bones: chain, bind, rest, back, seg: pts[1].distanceTo(pts[0]), pts: null, prev: null });
    }
    for (const sx of [-1, 1]) {
      const a = vec(J.shoulder, sx), b = vec(J.hand, sx);
      const idx = bone(a, this.torso, hips);
      segs.push({ bone: idx, a, b, r: 0.075 });
      const rest = new THREE.Vector3(sx * 0.42, -0.9, 0.08).normalize();
      this.limbs.push({ kind: 'arm', sx, pivot: bones[idx], bind: b.clone().sub(a).normalize(), L: a.distanceTo(b), rest, target: rest.clone(), pos: null, prev: null });
    }
    for (const sx of [-1, 1]) {
      const a = vec(J.hip, sx), b = vec(J.foot, sx);
      const idx = bone(a, this.squashG);
      segs.push({ bone: idx, a, b, r: 0.11 });
      const rest = b.clone().sub(a).normalize();
      this.limbs.push({ kind: 'leg', sx, pivot: bones[idx], bind: rest.clone(), L: a.distanceTo(b), rest, target: rest.clone(), pos: null, prev: null });
    }

    autoSkin(geo, segs, iHead);
    const mat = new THREE.MeshStandardMaterial({ map: src.material.map, roughness: 1, metalness: 0 });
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
    const hang = s.mode === 'held' && s.hang != null ? Math.min(1, s.hang / 9) : -1;      // hanging off a bus or a train: 0 still .. 1 flat out
    const loose = s.mode === 'fling' || s.mode === 'tumble' || (s.mode === 'held' && hang < 0);
    const riding = s.mode === 'ride';
    const c = s.mode === 'charge' || riding ? s.charge : 0;
    const run = s.mode === 'walk' && s.grounded ? Math.min(1, s.speed / 3.2) : 0;

    // left alone for a while, she flops down to sit, looks about, and now and then gives a little wave
    this.stillT = s.mode === 'walk' && run < 0.03 && c === 0 && hang < 0 ? this.stillT + dt : 0;
    this.sit += ((this.stillT > 5 ? 1 : 0) - this.sit) * Math.min(1, (this.stillT > 5 ? 5 : 12) * dt);
    const sit = this.sit, legL = this.limbs.find(l => l.kind === 'leg').L, wave = sit > 0.9 && (this.stillT % 9) > 6.5 && (this.stillT % 9) < 8.2;
    if (this.stillT > 5 && this.stillT - dt <= 5) this.kick(-2.5);      // a little bounce as she lands
    const sqTarget = -0.34 * c;
    this.sqV += (-(this.sq - sqTarget) * 260 - this.sqV * 15) * dt;
    this.sq = Math.max(-0.55, Math.min(0.6, this.sq + this.sqV * dt));
    const sy = 1 + this.sq, sxz = 1 / Math.sqrt(Math.max(0.3, sy));
    this.squashG.scale.set(sxz, sy, sxz);

    // charging: she shakes harder and harder
    const shake = c * c;
    const n1 = Math.sin(t * 83) + Math.sin(t * 131 + 1.3), n2 = Math.sin(t * 97 + 2) + Math.sin(t * 149);
    this.squashG.position.set(n1 * 0.011 * shake, -sit * legL * 0.82, n2 * 0.011 * shake + sit * legL * 0.1);
    this.squashG.rotation.set(0, 0, n1 * 0.035 * shake);

    // hopping walk
    this.phase += dt * (5 + 7 * run) * (run > 0.02 ? 1 : 0);
    const sw = Math.sin(this.phase), bob = Math.abs(sw);
    const breathe = Math.sin(t * 2.1) * 0.012 * (1 - run);
    this.torso.position.y = J.hips[1] + bob * 0.05 * run;
    this.torso.rotation.set(0.2 * run + 0.22 * c - 0.12 * sit, 0, sw * 0.08 * run);
    this.torso.scale.set(1, 1 + breathe, 1);
    const idleTilt = (1 - run) * (1 - c) * (loose ? 0 : 1);
    if (hang >= 0) { this.torso.rotation.set(-0.12 + Math.sin(t * 3.1) * 0.05, 0, (s.hangTrail || 0) * hang * 0.35 + Math.sin(t * 2.3) * 0.08); }
    this.head.rotation.set(-0.12 * run + 0.3 * c + Math.sin(t * 0.7) * 0.04 * idleTilt, Math.sin(t * 0.43) * 0.12 * idleTilt, Math.sin(t * 0.9 + 1) * 0.05 * idleTilt - sw * 0.05 * run);
    if (sit > 0.01) { this.head.rotation.y += sit * Math.sin(t * 0.31) * 0.5; this.head.rotation.x += sit * (Math.sin(t * 0.53) * 0.12 - 0.05); }

    // limb targets (directions in the parent's frame)
    for (const l of this.limbs) {
      const tg = l.target.copy(l.rest);
      if (l.kind === 'leg') {
        const a = sw * l.sx * 0.8 * run;
        tg.set(l.sx * 0.05, -Math.cos(a), Math.sin(a));
        if (c > 0) tg.set(l.sx * (0.04 + 0.3 * c), -1, 0.25 * c);
        if (hang >= 0) { const tr = (s.hangTrail || 0) * hang; tg.set(l.sx * 0.14 + tr * 0.9, -1 + hang * 0.35, -0.2 + Math.sin(t * (7 + hang * 6) + l.sx * 1.7) * (0.3 + 0.25 * hang)); }      // legs kick about in the wind
        if (sit > 0.01) tg.lerp(_v4.set(l.sx * 0.22, -0.18, 1), sit);      // legs stuck out in front
        if (riding) { const k = Math.min(1, s.speed / 4), ph = t * (5 + s.speed) + (l.sx > 0 ? 0 : Math.PI); tg.set(l.sx * (0.5 + 0.15 * Math.sin(ph * 0.7)), -0.55 + 0.4 * Math.sin(ph) * k, 0.5 + 0.45 * Math.cos(ph) * k); }   // nowhere near the pedals: legs windmilling
      } else {
        const a = -sw * l.sx * 0.6 * run;
        tg.set(l.sx * (0.42 + 0.15 * run), -Math.cos(a), Math.sin(a) + 0.08);
        if (c > 0) tg.set(l.sx * (0.3 + 0.5 * c), -1 + 0.7 * c, -0.6 * c);   // arms wind back
        if (hang >= 0) tg.set(l.sx * 0.22 + Math.sin(t * 5 + l.sx) * 0.04, 1, 0.45);      // both arms up, gripping on
        if (sit > 0.01) tg.lerp(wave && l.sx > 0 ? _v4.set(0.5 + Math.sin(t * 9) * 0.35, 0.9, 0.3) : _v4.set(l.sx * 0.75, -1, 0.15), sit);      // hands on the ground, or waving
        if (riding && c <= 0) tg.set(l.sx * 0.5, 0.35 + Math.sin(t * 17 + l.sx) * 0.05, 0.9);   // at full stretch for the handlebars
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
      const Lw = e.seg * this.scale;
      e.root.getWorldPosition(jp);
      if (!e.pts) {
        e.pts = []; e.prev = [];
        const at = jp.clone();
        for (let i = 0; i < 3; i++) { at.add(tw.copy(e.rest[i]).applyQuaternion(hq).multiplyScalar(Lw)); e.pts.push(at.clone()); e.prev.push(at.clone()); }
      }
      if (twitch === ei) e.pts[2].addScaledVector(tw.set(0, 1, 0.4), Lw * 0.9);
      const anchor = _v4.copy(jp);
      for (let i = 0; i < 3; i++) {
        const p = e.pts[i], pr = e.prev[i];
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
