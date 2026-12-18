// Rae Rabbit: a worn tan plush bunny in a black "EMOTIONAL + SUPPORT BEAR" T-shirt.
// Built from sculpted shapes so every part can flop on its own.
// Model space: feet at y = 0, about 1.1 tall, facing +Z.
import * as THREE from '../vendor/three.module.min.js';

const COL = {
  fur: 0xd2b48c,
  pink: 0xd9b9b6,      // dusky pink of the ear linings and foot pads
  nose: 0xe2907a,
  shirt: 0x141414,
};
const FUR = { shells: 8, len: 0.017, density: 105 };
const DOWN = new THREE.Vector3(0, -1, 0);

// ---------------------------------------------------------------- fur

function furPatch(mat, h, maskFront) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.furH = { value: h };
    sh.uniforms.furLen = { value: FUR.len };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float furH; uniform float furLen;
        varying vec3 vFurP; varying float vFurFront;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFurP = position;
        vFurFront = normal.z;
        transformed += normalize(normal) * furLen * furH;
        transformed.y -= furLen * 0.3 * furH * furH;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float furH;
        varying vec3 vFurP; varying float vFurFront;
        float furHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          // Clumpy terry: strands live in a 3D grid, lean a little as they rise.
          vec3 fp = (vFurP + vec3(0.0, 0.012, 0.0) * furH) * ${FUR.density.toFixed(1)};
          vec3 cell = floor(fp);
          float rnd = furHash(cell);
          float clump = furHash(floor(fp * 0.31) + 7.0);
          float d = length(fract(fp) - 0.5) * 2.0;
          float strand = 0.4 + 0.6 * rnd;
          if (furH > 0.0) {
            if (furH > strand || d > 1.25 * (1.0 - 0.7 * furH / strand)) discard;
            ${maskFront ? 'if (vFurFront > 0.05) discard;' : ''}
          }
          diffuseColor.rgb *= mix(0.74, 1.08, furH) * (0.86 + 0.2 * rnd) * (0.9 + 0.16 * clump);
        }`);
  };
  mat.customProgramCacheKey = () => 'fur' + (maskFront ? 'F' : '') ;
  return mat;
}

function furBase() {
  return new THREE.MeshStandardMaterial({ color: COL.fur, roughness: 1, metalness: 0 });
}

// Turns a mesh into a furry one: patches its material and stacks shell layers on top.
function addFur(mesh, { maskFront = false, skinned = false } = {}) {
  mesh.material = furPatch(furBase(), 0, maskFront);
  mesh.castShadow = true;
  const shells = [];
  for (let i = 1; i <= FUR.shells; i++) {
    const mat = furPatch(furBase(), i / FUR.shells, maskFront);
    let s;
    if (skinned) {
      s = new THREE.SkinnedMesh(mesh.geometry, mat);
      s.bind(mesh.skeleton, mesh.bindMatrix);
      s.frustumCulled = false;
      mesh.parent.add(s);
    } else {
      s = new THREE.Mesh(mesh.geometry, mat);
      mesh.add(s);
    }
    shells.push(s);
  }
  return shells;
}

// ---------------------------------------------------------------- textures

function shirtTexture() {
  const W = 2048, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#151515'; g.fillRect(0, 0, W, H);
  // Front of the shirt sits at u = 0.25. The sphere squashes text vertically, so stretch it.
  const cx = W * 0.25, VS = 1.42;
  const font = px => `900 ${px}px "DIN Condensed","Avenir Next Condensed","HelveticaNeue-CondensedBold","Arial Narrow","Liberation Sans Narrow",Impact,sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f1ede6';
  const line = (text, y, width, px) => {
    g.save(); g.font = font(px);
    const m = g.measureText(text).width;
    g.translate(cx, y); g.scale(width / m, VS * (px ? 1 : 1));
    g.fillText(text, 0, 0); g.restore();
  };
  line('EMOTIONAL', 300, 470, 120);
  line('SUPPORT', 590, 380, 120);
  line('BEAR', 760, 250, 120);
  // red cross
  g.fillStyle = '#e23a3a';
  g.fillRect(cx - 14, 445 - 60, 28, 120); g.fillRect(cx - 44, 445 - 19, 88, 38);
  // worn print: scuff the lettering
  g.fillStyle = '#151515';
  for (let i = 0; i < 2600; i++) {
    const x = cx + (Math.random() - 0.5) * 520, y = 200 + Math.random() * 660;
    g.globalAlpha = 0.35 + Math.random() * 0.5;
    g.fillRect(x, y, 1 + Math.random() * 4, 1 + Math.random() * 3);
  }
  // lint
  g.fillStyle = '#d8d2c6';
  for (let i = 0; i < 2200; i++) {
    g.globalAlpha = 0.25 + Math.random() * 0.5;
    g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 2, 2 + Math.random() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function pawTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  g.fillStyle = '#efe6d8';
  g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.fillStyle = '#e8545a';
  // heart pad
  g.beginPath();
  g.moveTo(128, 232);
  g.bezierCurveTo(20, 170, 40, 96, 92, 100);
  g.bezierCurveTo(112, 102, 124, 114, 128, 126);
  g.bezierCurveTo(132, 114, 144, 102, 164, 100);
  g.bezierCurveTo(216, 96, 236, 170, 128, 232);
  g.fill();
  // toes
  for (const [x, y] of [[64, 66], [128, 44], [192, 66]]) { g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.font = '900 40px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('B·A·B', 128, 160);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- geometry

function headGeometry() {
  const geo = new THREE.SphereGeometry(1, 44, 30);
  const p = geo.attributes.position, v = new THREE.Vector3();
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const cheeks = 1 + 0.13 * ss(0.35, -0.45, v.y);          // chubby lower face
    const crown = 1 - 0.06 * ss(0.3, 1, v.y);
    let x = v.x * 0.228 * cheeks * crown;
    let y = v.y * 0.205;
    let z = v.z * 0.2 * crown;
    if (v.z > 0) z += 0.05 * Math.exp(-(v.x * v.x * 4.5 + (v.y + 0.28) * (v.y + 0.28) * 6.5));   // soft muzzle
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// A flat teardrop hanging down -Y from the origin, face normal +Z.
function earGeometry(len, halfW, thick) {
  const geo = new THREE.SphereGeometry(1, 18, 20);
  const p = geo.attributes.position;
  const skinI = [], skinW = [];
  const SEG = 3;
  for (let i = 0; i < p.count; i++) {
    const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i);
    const t = (1 - uy) / 2;                                   // 0 at the root, 1 at the tip
    const w = halfW * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.78)), 0.8));
    const ring = Math.sqrt(Math.max(0, 1 - uy * uy)) || 1;    // un-pinch the sphere so the profile sets the width
    const x = (ux / ring) * w * Math.min(1, ring * 2.6);
    const z = (uz / ring) * thick * Math.min(1, ring * 2.6) - 0.55 * x * x / halfW * 0.5;   // slight cup
    p.setXYZ(i, x, -t * len, z);
    const f = Math.min(SEG - 1e-4, t * SEG), b = Math.floor(f), fr = f - b;
    const blend = Math.max(0, Math.min(1, (fr - 0.25) / 0.5));
    const b2 = Math.min(SEG - 1, b + 1);
    skinI.push(b, b2, 0, 0); skinW.push(1 - blend, blend, 0, 0);
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinI, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinW, 4));
  geo.computeVertexNormals();
  return geo;
}

function noseGeometry() {
  const s = new THREE.Shape();
  const w = 0.033, top = 0.022, bot = -0.026, r = 0.013;
  s.moveTo(-w + r, top);
  s.lineTo(w - r, top);
  s.quadraticCurveTo(w, top, w - r * 0.5, top - r);
  s.lineTo(r * 0.6, bot + r * 0.7);
  s.quadraticCurveTo(0, bot, -r * 0.6, bot + r * 0.7);
  s.lineTo(-w + r * 0.5, top - r);
  s.quadraticCurveTo(-w, top, -w + r, top);
  return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 });
}

// ---------------------------------------------------------------- Rae

export class Rae {
  constructor(scale = 0.55) {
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
    this._build();
    this.setCentreHeight(0.3);
  }

  setCentreHeight(h) { this.offset.position.y = -h; }

  _build() {
    const pinkMat = new THREE.MeshStandardMaterial({ color: COL.pink, roughness: 0.95 });
    const shirtMat = new THREE.MeshStandardMaterial({ map: shirtTexture(), roughness: 0.96, side: THREE.DoubleSide });
    const blackMat = new THREE.MeshStandardMaterial({ color: COL.shirt, roughness: 0.96, side: THREE.DoubleSide });
    const furry = [];   // meshes to fur once everything is parented

    // torso: pivots at the hips
    const torso = this.torso = new THREE.Group();
    torso.position.set(0, 0.36, 0);
    this.squashG.add(torso);

    // lower body (the part that shows under the shirt)
    const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44).scale(0.2, 0.25, 0.175));
    belly.position.y = 0.17;
    torso.add(belly); furry.push([belly]);

    // T-shirt
    const shirt = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI * 0.13, Math.PI * 0.5).scale(0.222, 0.268, 0.2), shirtMat);
    shirt.position.y = 0.17; shirt.castShadow = true;
    torso.add(shirt);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.206, 0.214, 0.05, 40, 1, true).scale(1, 1, 0.9), blackMat);
    hem.position.y = 0.105; torso.add(hem);

    // head: pivots at the neck
    const head = this.head = new THREE.Group();
    head.position.set(0, 0.39, 0.005);
    torso.add(head);
    const skull = new THREE.Mesh(headGeometry());
    skull.position.y = 0.165; skull.scale.setScalar(1.07);
    head.add(skull); furry.push([skull]);

    // face: find the surface by raycasting the skull from the front
    const sp = skull.geometry.attributes.position, sn = skull.geometry.attributes.normal;
    const surface = (x, y) => {
      let best = -1, bd = 1e9;
      for (let i = 0; i < sp.count; i++) {
        if (sp.getZ(i) <= 0) continue;
        const d = (sp.getX(i) - x) ** 2 + (sp.getY(i) - y) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
      return { p: new THREE.Vector3().fromBufferAttribute(sp, best), n: new THREE.Vector3().fromBufferAttribute(sn, best).normalize() };
    };
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.12, metalness: 0.1 });
    for (const sx of [-1, 1]) {
      const { p, n } = surface(sx * 0.1, 0.022);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), eyeMat);
      eye.position.copy(p).addScaledVector(n, 0.004);
      skull.add(eye);
    }
    {
      const { p, n } = surface(0, -0.052);
      const nose = new THREE.Mesh(noseGeometry(), new THREE.MeshStandardMaterial({ color: COL.nose, roughness: 0.9 }));
      nose.position.copy(p).addScaledVector(n, 0.011);
      nose.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      skull.add(nose);
    }

    // ears: three-bone floppy teardrops with a pink lining
    const EAR_LEN = 0.47, SEG = EAR_LEN / 3;
    for (const sx of [-1, 1]) {
      const root = new THREE.Group();
      root.position.set(sx * 0.14, 0.295, -0.005);
      head.add(root);
      const bones = [];
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Bone();
        b.position.y = i === 0 ? 0 : -SEG;
        if (i) bones[i - 1].add(b);
        bones.push(b);
      }
      const skeleton = new THREE.Skeleton(bones);
      const outer = new THREE.SkinnedMesh(earGeometry(EAR_LEN, 0.1, 0.02));
      root.add(outer); outer.add(bones[0]); outer.bind(skeleton); outer.frustumCulled = false;
      const lining = new THREE.SkinnedMesh(earGeometry(EAR_LEN * 0.93, 0.082, 0.012), pinkMat);
      lining.geometry.translate(0, -0.012, 0.017);
      root.add(lining); lining.bind(skeleton, outer.bindMatrix); lining.frustumCulled = false;
      furry.push([outer, { maskFront: true, skinned: true }]);
      // Hanging shape: out to the side, then down.
      const rest = [new THREE.Vector3(sx * 0.78, -0.62, 0.02), new THREE.Vector3(sx * 0.22, -0.97, 0.03), new THREE.Vector3(sx * 0.02, -1, 0.05)].map(v => v.normalize());
      const back = [new THREE.Vector3(sx * 0.55, 0.25, -0.8), new THREE.Vector3(sx * 0.3, 0.1, -0.95), new THREE.Vector3(sx * 0.1, -0.2, -0.97)].map(v => v.normalize());
      this.ears.push({ root, bones, rest, back, seg: SEG, pts: null, prev: null });
    }

    // arms
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.19, 0.325, 0);
      torso.add(pivot);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.2, 6, 16).translate(0, -0.165, 0));
      pivot.add(arm); furry.push([arm]);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.1, 0.14, 20, 1, true), blackMat);
      sleeve.position.y = -0.055; sleeve.castShadow = true; pivot.add(sleeve);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.089, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), blackMat);
      cap.position.y = 0.005; pivot.add(cap);
      if (sx < 0) {   // her right paw has the heart paw-print
        const paw = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), new THREE.MeshStandardMaterial({ map: pawTexture(), transparent: true, roughness: 0.8 }));
        paw.position.set(0, -0.275, 0.074); pivot.add(paw);
      }
      const rest = new THREE.Vector3(sx * 0.3, -0.95, 0.06).normalize();
      this.limbs.push({ kind: 'arm', sx, pivot, L: 0.3, rest, target: rest.clone(), pos: null, prev: null });
    }

    // legs and feet
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.098, 0.37, 0);
      this.squashG.add(pivot);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.19, 6, 16).translate(0, -0.15, 0));
      pivot.add(leg); furry.push([leg]);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(0.096, 0.075, 0.15));
      foot.position.set(0, -0.295, 0.055);
      pivot.add(foot); furry.push([foot]);
      const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12).scale(0.092, 0.06, 0.145), pinkMat);
      sole.position.set(0, -0.318, 0.1);
      pivot.add(sole);
      const rest = new THREE.Vector3(sx * 0.04, -1, 0).normalize();
      this.limbs.push({ kind: 'leg', sx, pivot, L: 0.3, rest, target: rest.clone(), pos: null, prev: null });
    }

    this.furShells = [];
    for (const [mesh, opts] of furry) this.furShells.push(...addFur(mesh, opts));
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
    this.torso.position.y = 0.36 + bob * 0.05 * run;
    this.torso.rotation.set(0.2 * run + 0.22 * c, 0, sw * 0.08 * run);
    this.torso.scale.set(1, 1 + breathe, 1);
    const idleTilt = (1 - run) * (1 - c) * (loose ? 0 : 1);
    this.head.rotation.set(-0.12 * run + 0.3 * c + Math.sin(t * 0.7) * 0.04 * idleTilt, Math.sin(t * 0.43) * 0.12 * idleTilt, Math.sin(t * 0.9 + 1) * 0.05 * idleTilt - sw * 0.05 * run);

    // limb targets (directions in the parent's frame)
    for (const l of this.limbs) {
      const tg = l.target.copy(l.rest);
      if (l.kind === 'leg') {
        const a = sw * l.sx * 0.8 * run;
        tg.set(l.sx * 0.04, -Math.cos(a), Math.sin(a));
        if (c > 0) tg.set(l.sx * (0.04 + 0.3 * c), -1, 0.25 * c);
      } else {
        const a = -sw * l.sx * 0.6 * run;
        tg.set(l.sx * (0.3 + 0.15 * run), -Math.cos(a), Math.sin(a) + 0.06);
        if (c > 0) tg.set(l.sx * (0.3 + 0.5 * c), -1 + 0.7 * c, -0.6 * c);   // arms wind back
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
      l.pivot.quaternion.setFromUnitVectors(DOWN, d.normalize().applyQuaternion(pq.invert()));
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
        bone.quaternion.setFromUnitVectors(DOWN, d.normalize().applyQuaternion(pq.invert()));
        anchor.copy(p);
      }
    });
  }
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
