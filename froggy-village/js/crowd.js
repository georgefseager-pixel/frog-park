// Draws all the frogs together. Each part of a frog (head, body, feet, eyes, hat...) is the
// same shape for every frog, so instead of asking the phone to draw each frog's parts one by
// one, every head on the screen is drawn in one go, then every body, and so on. Each frog's
// own colours go along with it. Arms and legs are bent on the graphics chip.
import * as THREE from '../lib/three.module.min.js';

const spot = new THREE.Matrix4();

// The same shape with instance attributes of its own (the numbers themselves are shared).
function shareShape(geo, weights) {
  const g = new THREE.BufferGeometry();
  const own = (a) => new THREE.BufferAttribute(a.array, a.itemSize, a.normalized);
  g.setAttribute('position', own(geo.attributes.position));
  g.setAttribute('normal', own(geo.attributes.normal));
  if (geo.attributes.color) g.setAttribute('color', own(geo.attributes.color));
  if (geo.attributes.uv) g.setAttribute('uv', own(geo.attributes.uv));
  if (geo.index) g.setIndex(own(geo.index));
  for (const s of geo.groups) g.addGroup(s.start, s.count, s.materialIndex);
  if (weights) {
    // How much of each of the frog's colours is at each point, adding up to one.
    const w = geo.userData.weights, n = new Float32Array(w.length);
    for (let i = 0; i < w.length; i += 4) {
      const sum = w[i] + w[i + 1] + w[i + 2] + w[i + 3];
      for (let k = 0; k < 4; k++) n[i + k] = w[i + k] / sum;
    }
    g.setAttribute('aPaint', new THREE.BufferAttribute(n, 4));
  }
  return g;
}

// Every copy of one part. `colour`: each copy has a colour; `paint`: each has three.
class Batch {
  constructor(scene, geo, material, { colour = false, paint = false, fade = false, order = 0 } = {}) {
    Object.assign(this, { scene, geo, material, colour, paint, fade, order, n: 0, room: 0, mesh: null });
  }
  grow() {
    const old = this.mesh, was = this.arrays;
    this.room = Math.max(24, this.room * 2);
    const g = shareShape(this.geo, this.paint);
    const mesh = new THREE.InstancedMesh(g, this.material, this.room);
    const slot = (size) => new THREE.InstancedBufferAttribute(new Float32Array(this.room * size), size).setUsage(THREE.DynamicDrawUsage);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const list = [mesh.instanceMatrix];
    if (this.colour || this.paint) list.push(mesh.instanceColor = slot(3));
    if (this.paint) { const b = slot(3), m = slot(3); g.setAttribute('iBelly', b); g.setAttribute('iMark', m); list.push(b, m); }
    if (this.fade) { const f = slot(1); g.setAttribute('iFade', f); list.push(f); }
    if (was) list.forEach((a, i) => a.array.set(was[i].array));
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.renderOrder = this.order;
    if (old) { this.scene.remove(old); old.geometry.dispose(); old.dispose(); }
    this.scene.add(mesh);
    this.mesh = mesh;
    this.arrays = list;
  }
  // `c` is a palette of colours [skin, belly, mark], or a single one, or a fade.
  add(m, c) {
    if (this.n === this.room) this.grow();
    const i = this.n++, a = this.arrays;
    m.toArray(a[0].array, i * 16);
    if (this.paint) { c[0].toArray(a[1].array, i * 3); c[1].toArray(a[2].array, i * 3); c[2].toArray(a[3].array, i * 3); }
    else if (this.colour) c.toArray(a[1].array, i * 3);
    else if (this.fade) a[1].array[i] = c;
  }
  end() {
    if (!this.mesh) return;
    this.mesh.visible = this.n > 0;
    this.mesh.count = this.n;
    if (this.n) for (const a of this.arrays) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; }
    this.n = 0;
  }
}

// ---- arms and legs ----

const RINGS = 7, CAP = Math.SQRT1_2;
// Kept by each frog: where its arm or leg runs, for the chip to bend. Same shape as geo.js's Tube.
export class Limb {
  constructor() { this.d = new Float32Array(16); this.end = [0, 0, 1]; }
  bend(s, c, e, r0, r1, ref, endCap = 1) {
    const d = this.d;
    d[0] = s[0]; d[1] = s[1]; d[2] = s[2]; d[3] = r0;
    d[4] = c[0]; d[5] = c[1]; d[6] = c[2]; d[7] = r1;
    d[8] = e[0]; d[9] = e[1]; d[10] = e[2]; d[11] = endCap;
    d[12] = ref[0]; d[13] = ref[1]; d[14] = ref[2];
    const x = e[0] - c[0], y = e[1] - c[1], z = e[2] - c[2], l = Math.hypot(x, y, z);
    if (l > 1e-6) { this.end[0] = x / l; this.end[1] = y / l; this.end[2] = z / l; }
  }
}

function limbMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; attribute vec4 iTint;
      varying vec3 vTint; vec3 limbAt;`)
      .replace('#include <beginnormal_vertex>', `
      // position: how far along, how far out past the end, how much shrunk towards the tip.
      float t = position.x, u = 1.0 - t, push = position.y, shrink = position.z;
      if (push > 0.0) push *= iC.w;
      vec3 way = u * (iB.xyz - iA.xyz) + t * (iC.xyz - iB.xyz);
      float wl = length(way);
      way = wl > 1e-6 ? way / wl : vec3(0.0, 0.0, 1.0);
      vec3 ax = cross(iD.xyz, way);
      if (length(ax) < 0.05) ax = vec3(way.y, -way.x, 0.0001);
      ax = normalize(ax);
      vec3 ay = cross(way, ax);
      float full = mix(iA.w, iB.w, t) * (1.0 + 0.1 * sin(3.14159265 * t));
      vec3 rim = ax * normal.x + ay * normal.y;
      vec3 objectNormal = rim * shrink + way * push;
      limbAt = u * u * iA.xyz + 2.0 * u * t * iB.xyz + t * t * iC.xyz + way * push * full + rim * full * shrink;
      limbAt = vec3(limbAt.x + iTint.w, limbAt.y * iD.w, limbAt.z);
      vTint = iTint.rgb;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = limbAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTint;');
  };
  m.customProgramCacheKey = () => 'limb';
  return m;
}

class Limbs {
  constructor(scene) { this.scene = scene; this.material = limbMaterial(); this.n = 0; this.room = 0; this.mesh = null; this.sides = 9; }
  grow() {
    const { sides } = this, total = RINGS + 4, was = this.arrays, old = this.mesh;
    this.room = Math.max(96, this.room * 2);
    const g = new THREE.InstancedBufferGeometry(), pos = [], nor = [], idx = [];
    for (let i = 0; i < total; i++) {
      const m = i - 2, t = Math.min(1, Math.max(0, m / (RINGS - 1)));
      let out = 0, shrink = 1;
      if (m < 0) { out = m === -2 ? -1 : -CAP; shrink = m === -2 ? 0 : CAP; }
      else if (m > RINGS - 1) { out = m === RINGS + 1 ? 1 : CAP; shrink = m === RINGS + 1 ? 0 : CAP; }
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        pos.push(t, out, shrink); nor.push(Math.cos(a), Math.sin(a), 0);
        if (i < total - 1) { const p = i * sides + j, q = i * sides + ((j + 1) % sides); idx.push(p, q, p + sides, q, q + sides, p + sides); }
      }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    this.arrays = ['iA', 'iB', 'iC', 'iD', 'iTint'].map((name, i) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(this.room * 4), 4).setUsage(THREE.DynamicDrawUsage);
      if (was) a.array.set(was[i].array);
      g.setAttribute(name, a);
      return a;
    });
    if (old) { this.scene.remove(old); old.geometry.dispose(); }
    this.mesh = new THREE.Mesh(g, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.scene.add(this.mesh);
  }
  add(limb, colour, dx, dz, flat) {
    if (this.n === this.room) this.grow();
    const o = this.n++ * 4, a = this.arrays, d = limb.d;
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) a[k].array[o + i] = d[k * 4 + i];
    if (dz) for (let k = 0; k < 3; k++) a[k].array[o + 2] += dz;
    a[3].array[o + 3] = flat;
    colour.toArray(a[4].array, o);
    a[4].array[o + 3] = dx;
  }
  end() {
    if (!this.mesh) return;
    this.mesh.visible = this.n > 0;
    this.mesh.geometry.instanceCount = this.n;
    if (this.n) for (const a of this.arrays) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; }
    this.n = 0;
  }
}

// ---- the whole crowd ----

export class Crowd {
  // `S` is frog.js's shared shapes and materials.
  constructor(scene, S, shadowGeo, shadowMap) {
    this.scene = scene;
    this.S = S;
    this.batches = new Map();
    this.limbs = new Limbs(scene);
    this.lo = false;
    // The frog's own colours, mixed at each point as painted on the shape.
    this.painted = new THREE.MeshStandardMaterial({ roughness: 0.25 });
    this.painted.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPaint; attribute vec3 iBelly; attribute vec3 iMark;')
        .replace('#include <color_vertex>', `vColor = instanceColor * aPaint.x + iBelly * aPaint.y + iMark * aPaint.z + vec3(${new THREE.Color(0xff93a2).toArray().map((v) => v.toFixed(5)).join(', ')}) * aPaint.w;`);
    };
    this.painted.customProgramCacheKey = () => 'painted-frog';
    this.plain = new THREE.MeshStandardMaterial({ roughness: 0.25 });
    this.shade = new THREE.MeshBasicMaterial({ map: shadowMap, color: 0x0d3a1e, transparent: true, depthWrite: false });
    this.shade.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iFade; varying float vFade;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = iFade;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vFade;');
    };
    this.shade.customProgramCacheKey = () => 'frog-shade';
    this.shadows = new Batch(scene, shadowGeo, this.shade, { fade: true, order: 2 });
    this.m = new THREE.Matrix4();
    this.h = new THREE.Matrix4();
    this.e = new THREE.Matrix4();
  }

  part(key, geo, material, how) {
    let b = this.batches.get(key);
    if (!b) this.batches.set(key, b = new Batch(this.scene, geo, material, how));
    return b;
  }

  // Puts one frog, already posed by its FrogView, in with the rest.
  add(v) {
    const S = this.S, L = this.lo ? S.lo : S, d = this.lo ? 'lo-' : '';
    const { x: dx, z: dz } = v.group.position, flat = v.group.scale.y;
    const put = (o) => {
      const m = this.m.copy(o.matrix), e = m.elements;
      if (flat !== 1) { e[1] *= flat; e[5] *= flat; e[9] *= flat; e[13] *= flat; }
      e[12] += dx; e[14] += dz;
      return m;
    };
    const paint = { paint: true }, tint = { colour: true };
    const mark = S.heads[v.pattern] ? v.pattern : 'plain', back = S.bodies[v.pattern] ? v.pattern : 'plain';
    this.part(`${d}body-${back}`, L.bodies[back], this.painted, paint).add(put(v.body), v.palette);
    const foot = this.part(`${d}foot`, L.foot, this.painted, paint), hand = this.part(`${d}hand`, L.ball, this.plain, tint);
    for (let k = 0; k < 2; k++) {
      foot.add(put(v.feet[k]), v.palette);
      hand.add(put(v.hands[k]), v.palette[0]);
      this.limbs.add(v.arms[k], v.palette[0], dx, dz, flat);
      this.limbs.add(v.legs[k], v.palette[0], dx, dz, flat);
    }
    if (v.tool.visible) this.part(`tool-${v.dress.tool}`, v.tool.geometry, S.kit).add(put(v.tool));
    // The head, and everything on it.
    const head = this.h.copy(put(v.head));
    this.part(`${d}head-${mark}`, L.heads[mark], this.painted, paint).add(head, v.palette);
    this.part(`${d}face`, L.face, S.mouthMat).add(head);
    if (v.hat.visible) this.part(`hat-${v.dress.hat}`, v.hat.geometry, S.kit).add(head);
    if (v.thermo.visible) this.part('thermo', S.thermo, S.kit).add(head);
    const on = (o) => { o.updateMatrix(); return this.e.multiplyMatrices(head, o.matrix); };
    v.eyes.forEach((eye, k) => this.part(`${d}eye${k}-${v.look}`, L.eyes[k][v.look], [S.black, S.white]).add(on(eye.holder)));
    if (v.tongue.visible) this.part('tongue', S.tongue, S.tongueMat).add(on(v.tongue));
    if (v.sac.visible) this.part(`${d}sac`, L.ball, this.plain, tint).add(on(v.sac), v.palette[1]);
  }

  // The soft shadow under a frog.
  shadow(x, y, z, size, fade) {
    const e = spot.elements;
    e[0] = size; e[5] = 1; e[10] = size; e[12] = x; e[13] = y; e[14] = z; e[15] = 1;
    this.shadows.add(spot, fade);
  }

  end() {
    for (const b of this.batches.values()) b.end();
    this.limbs.end();
    this.shadows.end();
  }
}
