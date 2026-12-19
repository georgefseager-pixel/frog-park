// The people of Ealing. Three bodies from Meshy (a man, a woman, an older man), each modelled
// in colour-coded clothes: green top, blue trousers, brown hair. A mask made from those colours
// (img/mask_person_*.png) lets every person get their own clothes, skin, hair and stripes here.
// The bodies are rigged in code, walk, and fall over as ragdolls.
// Figure space: metres, feet at y = 0, facing +z.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { Builder, C } from './geo.js';

// Joints as fractions of height, measured on the models: [shoulder x, hip x, hand x, hand y, height in metres]
const BASES = {
  man: { sh: 0.1, hip: 0.055, hand: [0.27, 0.48], H: 1.78 },
  woman: { sh: 0.088, hip: 0.052, hand: [0.26, 0.475], H: 1.66 },
  older: { sh: 0.12, hip: 0.068, hand: [0.32, 0.47], H: 1.72 },
};
const KIT = Object.keys(BASES);

const TOPS = ['#2c3e50', '#7b241c', '#1e5631', '#555b61', '#b9770e', '#5b2c6f', '#2e86c1', '#1c1c1c', '#c0392b', '#d5d8dc', '#16a085', '#e6b0aa', '#f4d03f', '#784212', '#a9cce3', '#f0ebe0', '#283747', '#922b21', '#6c3483', '#1abc9c', '#d35400', '#839192', '#e8daef', '#145a32'];
const BOTS = ['#1f2f4f', '#22303c', '#3b3b3b', '#4a3b2a', '#2c3e50', '#5d6d7e', '#121212', '#7e6b55', '#3d4f7d', '#8a8a8a', '#c2b280', '#273746'];
const SKINS = ['#f3d2b3', '#e8b98f', '#d9a77c', '#c08a5e', '#a8734d', '#8a5a3c', '#6f4a30', '#4e3322'];
const HAIRS = ['#1a1410', '#2b1d14', '#4a3020', '#7a5a3a', '#a0522d', '#c9a066', '#e0c890', '#8c8c8c', '#d8d8d8', '#111111', '#5c3a21', '#b5651d'];
const STRIPE = ['#f0ebe0', '#1c1c1c', '#c0392b', '#2e86c1', '#f4d03f'];
// colours the models were made in, in linear light: the green top, blue trousers, brown hair, skin
const REF = { top: 0.337, bot: 0.095, hair: 0.028, skin: new THREE.Color('#f8b18b') };

const pick = (a, r) => a[Math.floor(r() * a.length) % a.length];

export function createPeopleKit(RAPIER, physics) {
  const kit = { ready: false, bases: {} };
  const loader = new GLTFLoader(), tl = new THREE.TextureLoader();
  const accMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });

  kit.load = () => Promise.all(KIT.map(name => new Promise(res => loader.load(`models/${name}.glb`, g => {
    let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh && !src) src = o; });
    const B = BASES[name], geo = src.geometry.clone();
    geo.applyMatrix4(src.matrixWorld); geo.computeBoundingBox();
    const bb = geo.boundingBox, k = B.H / (bb.max.y - bb.min.y);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); geo.scale(k, k, k);
    const H = B.H, J = {
      hips: [0, 0.53 * H, 0], spine: [0, 0.62 * H, 0], neck: [0, 0.835 * H, 0], top: [0, H, 0],
      sh: [B.sh * H, 0.815 * H, 0], hand: [B.hand[0] * H, B.hand[1] * H, 0.01 * H],
      hip: [B.hip * H, 0.52 * H, 0], knee: [B.hip * H * 1.05, 0.285 * H, 0.01 * H], ankle: [B.hip * H * 1.1, 0.045 * H, 0],
    };
    J.elbow = J.sh.map((v, i) => (v + J.hand[i]) / 2);
    autoSkin(geo, J, H);
    const mask = tl.load(`img/mask_person_${name}.png`); mask.flipY = false; mask.colorSpace = THREE.NoColorSpace;
    kit.bases[name] = { geo, J, H, map: src.material.map, mask };
    res();
  }, undefined, () => res())))).then(() => { kit.ready = Object.keys(kit.bases).length > 0; return kit; });

  // ---------------------------------------------------------------- one person
  // o: { kind, rnd, coat, base } -> figure { root, pose(...), bones, acc }
  kit.make = (o = {}) => {
    const r = o.rnd || Math.random;
    const names = Object.keys(kit.bases);
    let name = o.base || (r() < 0.22 ? 'older' : r() < 0.5 ? 'man' : 'woman');
    if (!kit.bases[name]) name = names[0];
    const base = kit.bases[name], J = base.J, H = base.H;
    const v3 = a => new THREE.Vector3(a[0], a[1], a[2]), mirror = (a, s) => [a[0] * s, a[1], a[2]];

    // skeleton (same layout as autoSkin's bone order)
    const bones = [], mk = (at, parent, parentAt) => { const b = new THREE.Bone(); b.position.copy(v3(at)).sub(parentAt ? v3(parentAt) : new THREE.Vector3()); if (parent) parent.add(b); bones.push(b); return b; };
    const hips = mk(J.hips), spine = mk(J.spine, hips, J.hips), head = mk(J.neck, spine, J.spine);
    const arm = [], fore = [], thigh = [], shin = [];
    for (const s of [-1, 1]) { const a = mk(mirror(J.sh, s), spine, J.spine); arm.push(a); fore.push(mk(mirror(J.elbow, s), a, mirror(J.sh, s))); }
    for (const s of [-1, 1]) { const t = mk(mirror(J.hip, s), hips, J.hips); thigh.push(t); shin.push(mk(mirror(J.knee, s), t, mirror(J.hip, s))); }

    // clothes and colouring
    const warden = o.kind === 'warden', busker = o.kind === 'busker';
    const top = C(o.coat || pick(TOPS, r)), bot = C(warden ? '#1c2230' : pick(BOTS, r));
    const skin = C(pick(SKINS, r)), hair = C(name === 'older' && r() < 0.7 ? pick(['#8c8c8c', '#d8d8d8', '#b0aca5'], r) : pick(HAIRS, r));
    const stripes = warden ? [C('#c7ccd0'), 3.2] : r() < 0.22 ? [C(pick(STRIPE, r)), 14 + r() * 16] : [top, 0];
    const mat = new THREE.MeshStandardMaterial({ map: base.map, roughness: 0.9, metalness: 0 });
    const U = { uMask: { value: base.mask }, uTop: { value: top }, uBot: { value: bot }, uHair: { value: hair }, uSkin: { value: new THREE.Color(skin.r / REF.skin.r, skin.g / REF.skin.g, skin.b / REF.skin.b) }, uStripe: { value: new THREE.Vector4(stripes[0].r, stripes[0].g, stripes[0].b, stripes[1]) } };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPy = position.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPy;\nuniform sampler2D uMask; uniform vec3 uTop, uBot, uHair, uSkin; uniform vec4 uStripe;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          {
            vec4 mk = texture2D(uMask, vMapUv);
            vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11));
            vec3 t = uTop; if (uStripe.w > 0.0) t = mix(uTop, uStripe.rgb, step(0.62, fract(vPy * uStripe.w)));
            c = mix(c, t * clamp(l / ${REF.top}, 0.55, 1.3), mk.r);
            c = mix(c, uBot * clamp(l / ${REF.bot}, 0.55, 1.35), mk.g);
            c = mix(c, uHair * clamp(l / ${REF.hair}, 0.6, 1.5), mk.b);
            c = mix(c, c * uSkin, mk.a);
            diffuseColor.rgb = c;
          }`);
    };
    mat.customProgramCacheKey = () => 'person';
    const mesh = new THREE.SkinnedMesh(base.geo, mat);
    mesh.add(hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones));
    mesh.castShadow = true;
    const root = new THREE.Group(); root.add(mesh);
    // a bit of variety in build
    const wide = 0.92 + r() * 0.2; mesh.scale.set(wide, 1, 0.95 + (wide - 0.92) * 0.6);

    // ---- things they wear and carry
    const acc = { bag: false, cup: false };
    const add = (bone, build, at = [0, 0, 0]) => { const b = new Builder(); build(b); const m = new THREE.Mesh(b.geometry(), accMat); m.position.set(at[0], at[1], at[2]); bone.add(m); return m; };
    const hy = H * 0.94 - J.neck[1], hr = H * 0.068, crown = H - J.neck[1];      // top of the head, relative to the neck joint
    const hand = [mirror(J.hand, -1), J.hand].map((h, i) => [h[0] - J.elbow[0] * (i ? 1 : -1), h[1] - J.elbow[1], h[2] - J.elbow[2]]);
    if (warden) {
      add(head, b => { b.cyl(0, 0, 0, hr * 1.2, hr * 1.25, 0.08, C('#14213d'), 12); b.box(0, -0.02, hr * 1.1, hr * 1.5, 0.02, hr * 0.9, C('#14213d')); b.box(0, 0.01, hr * 1.23, hr * 2.5, 0.035, 0.01, C('#e8e8e8')); }, [0, crown - hr * 0.5, 0.01]);
    } else if (busker) {
      add(spine, b => { b.blob(0, 0, 0, 0.17, 0.22, 0.06, C('#b5651d'), 10, 4); b.blob(0, 0.22, 0, 0.12, 0.13, 0.055, C('#b5651d'), 10, 4); b.box(0, 0.5, 0, 0.05, 0.42, 0.03, C('#3b2a1a')); b.cyl(0, 0.08, 0.06, 0.05, 0.05, 0.01, C('#1a1a1a'), 10); }, [0.02, -0.06, 0.2]);
      add(head, b => { b.cyl(0, 0, 0, hr * 1.5, hr * 1.5, 0.02, C('#3a3a3a'), 12); b.cyl(0, 0.06, 0, hr * 1.05, hr * 1.1, 0.12, C('#3a3a3a'), 12); }, [0, crown - hr * 0.55, 0]);
    } else {
      const roll = r();
      if (roll < 0.14) add(head, b => b.blob(0, 0, 0, hr * 1.1, hr * 0.8, hr * 1.12, C(pick(['#c0392b', '#1c1c1c', '#2e86c1', '#f4d03f', '#7d8590', '#1e5631'], r)), 10, 5), [0, crown - hr * 0.45, -0.01]);           // beanie
      else if (roll < 0.24) add(head, b => { const c = C(pick(['#1c1c1c', '#2c3e50', '#c0392b', '#f0ebe0'], r)); b.blob(0, 0, 0, hr * 1.08, hr * 0.6, hr * 1.08, c, 10, 4); b.box(0, -hr * 0.2, hr * 1.05, hr * 1.4, 0.015, hr * 0.9, c); }, [0, crown - hr * 0.4, -0.005]);   // cap
      else if (roll < 0.3) add(head, b => { const c = C('#111'); b.box(0, hr * 0.95, 0, hr * 2.3, 0.025, 0.04, c); for (const s of [-1, 1]) b.blob(s * hr * 1.12, 0, 0, 0.03, 0.05, 0.045, c, 8, 4); }, [0, hy - hr * 0.95, -0.01]);  // headphones
      if (r() < 0.2) add(head, b => { const c = C('#151515'); for (const s of [-1, 1]) b.box(s * hr * 0.42, 0, 0, hr * 0.62, hr * 0.32, 0.012, c); b.box(0, 0.005, 0, hr * 0.3, 0.01, 0.01, c); }, [0, hy - hr * 0.35, hr * 1.02]);   // glasses
      if (r() < 0.15) add(spine, b => b.blob(0, 0, 0, 0.13, 0.045, 0.12, C(pick(['#c0392b', '#f4d03f', '#2c3e50', '#f0ebe0', '#16a085'], r)), 10, 4), [0, J.neck[1] - J.spine[1] - 0.02, 0.01]);      // scarf
      if (r() < 0.2) add(spine, b => { b.box(0, 0, 0, 0.3, 0.38, 0.16, C(pick(['#1c1c1c', '#2c3e50', '#c0392b', '#556b2f', '#d35400'], r))); b.box(0, -0.06, 0.08, 0.22, 0.16, 0.04, C('#333')); }, [0, 0.06, -0.17]);   // backpack
      const item = r(), side = 1, h = hand[side];
      if (item < 0.22) { acc.bag = true; add(fore[side], b => { const c = C(pick(['#e8c46a', '#eeeeee', '#c0392b', '#f39c12', '#7d3c98'], r)); b.box(0, -0.2, 0, 0.1, 0.3, 0.27, c); b.box(0, -0.03, 0, 0.012, 0.07, 0.12, C('#555')); }, h); }           // shopping bag
      else if (item < 0.4) { acc.cup = true; add(fore[side], b => { b.cyl(0, 0, 0, 0.04, 0.032, 0.12, C('#f4f1ea'), 8); b.cyl(0, 0.065, 0, 0.042, 0.042, 0.018, C('#3a2418'), 8); }, [h[0], h[1] + 0.02, h[2] + 0.03]); }   // coffee
      else if (item < 0.5) add(fore[side], b => { b.box(0, 0, 0, 0.012, 0.15, 0.075, C('#111')); }, [h[0], h[1] + 0.04, h[2] + 0.04]);      // phone
      else if (item < 0.56) add(fore[side], b => { b.cyl(0, -0.35, 0, 0.012, 0.035, 0.75, C(pick(['#1c1c1c', '#7b241c', '#1f2f4f'], r)), 6); b.box(0, 0.04, 0.03, 0.02, 0.02, 0.08, C('#222')); }, h);   // umbrella
      if (r() < 0.1) add(fore[0], b => { b.box(0, -0.16, 0, 0.12, 0.3, 0.34, C(pick(['#1c1c1c', '#7b241c', '#c19a6b'], r))); }, hand[0]);      // handbag
    }

    // ---- poses
    const fig = { root, mesh, bones, hips, spine, head, arm, fore, thigh, shin, H, J, acc, name, mat, rag: null };
    const rest = bones.map(b => b.quaternion.clone());
    const DROP = 0.42;      // brings the A-pose arms down by the sides
    fig.pose = (phase, moving, mood = 0, t = 0) => {
      const sw = moving ? Math.sin(phase) : 0, k = moving ? 1 : 0;
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1, a = i ? sw : -sw;
        thigh[i].rotation.set(-a * 0.5, 0, 0);
        shin[i].rotation.set(moving ? Math.max(0, Math.sin(phase + (i ? 0 : Math.PI) - 1.1)) * 0.8 : 0, 0, 0);
        if (mood === 1) { const fl = Math.sin(t * 13 + i * 2); arm[i].rotation.set(-1.25 + fl * 0.22, 0, -s * 0.05 + fl * 0.08 * s); fore[i].rotation.set(-1.0 - fl * 0.25, 0, 0); }    // hands up and flapping, kept within what the skin can bend
        else if (mood === 3) { arm[i].rotation.set(-1.15 + Math.sin(t * 9 + i) * 0.08, 0, -s * 0.12); fore[i].rotation.set(-0.75, 0, 0); }      // carrying something in front
        else if (mood === 2) { arm[i].rotation.set(i ? -0.3 : 0.1, 0, -s * (DROP - 0.1)); fore[i].rotation.set(i ? -1.3 : -0.2, 0, 0); }   // looking at a phone / filming
        else { arm[i].rotation.set(a * 0.45 * k, 0, -s * DROP); fore[i].rotation.set(-0.15 - Math.max(0, a) * 0.35 * k, 0, 0); }
      }
      spine.rotation.set((mood === 3 ? -0.14 : 0.04 * k) + Math.sin(t * 1.7) * 0.015, sw * 0.08, 0);
      head.rotation.set(mood === 2 ? 0.35 : 0, 0, 0);
      hips.position.y = J.hips[1] + Math.abs(sw) * 0.025;
      hips.rotation.set(0, -sw * 0.06, 0);
    };
    fig.reset = () => { bones.forEach((b, i) => b.quaternion.copy(rest[i])); hips.position.set(J.hips[0], J.hips[1], J.hips[2]); };
    fig.pose(0, false);
    return fig;
  };

  // ---------------------------------------------------------------- ragdolls
  // Built when someone is knocked flying, taken apart when they get up. Their parts do not collide with each other.
  const GROUP = (0x0002 << 16) | 0xfffd;
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  let live = 0;
  kit.MAX_RAGDOLLS = 10;
  kit.canRagdoll = () => live < kit.MAX_RAGDOLLS;
  kit.ragdoll = (fig, vel, spin) => {
    if (fig.rag || live >= kit.MAX_RAGDOLLS) return false;
    live++;
    fig.root.updateMatrixWorld(true);
    const { J, H } = fig, sc = new THREE.Vector3(); fig.mesh.matrixWorld.decompose(_p, _q, sc);
    const s = sc.y, wq = _q.clone(), M = fig.mesh.matrixWorld;
    const world = a => new THREE.Vector3(a[0], a[1], a[2]).applyMatrix4(M);
    const parts = [];
    const part = (centre, desc, bonesDriven, extra = 1) => {
      const c = world(centre);
      const body = physics.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(c.x, c.y, c.z).setRotation(wq).setLinearDamping(0.15).setAngularDamping(1.2).setCcdEnabled(true));
      physics.createCollider(desc.setCollisionGroups(GROUP).setFriction(0.7).setRestitution(0.25), body);
      body.setLinvel({ x: vel.x * extra, y: vel.y * extra, z: vel.z * extra }, true);
      const inv = new THREE.Matrix4().compose(c, wq, ONE).invert();
      const drive = bonesDriven.map(b => ({ b, off: inv.clone().multiply(b.matrixWorld) }));
      const p = { body, c: centre, drive }; parts.push(p); return p;
    };
    const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * s;
    const w = fig.mesh.scale.x;
    const pelvis = part(J.hips, RAPIER.ColliderDesc.cuboid(0.16 * s * w, 0.11 * s, 0.11 * s).setDensity(300), [fig.hips]);
    const chestC = [0, (J.spine[1] + J.neck[1] + 0.1 * H) / 2, 0];
    const torso = part(chestC, RAPIER.ColliderDesc.cuboid(0.17 * s * w, ((J.neck[1] + 0.16 * H - J.spine[1]) / 2) * s, 0.11 * s).setDensity(260), [fig.spine], 1.15);
    const arms = [0, 1].map(i => { const sx = i ? 1 : -1, a = [J.sh[0] * sx, J.sh[1], 0], h = [J.hand[0] * sx, J.hand[1], J.hand[2]]; const p = part(mid(a, h), RAPIER.ColliderDesc.ball(Math.max(0.05, len(a, h) / 2 - 0.02)).setDensity(140), [fig.arm[i]], 1.25); p.a = a; return p; });
    const thighs = [0, 1].map(i => { const sx = i ? 1 : -1, a = [J.hip[0] * sx, J.hip[1], 0], k = [J.knee[0] * sx, J.knee[1], J.knee[2]]; const p = part(mid(a, k), RAPIER.ColliderDesc.capsule(len(a, k) / 2 - 0.07 * s, 0.07 * s).setDensity(250), [fig.thigh[i]]); p.a = a; p.k = k; return p; });
    const shins = [0, 1].map(i => { const sx = i ? 1 : -1, k = [J.knee[0] * sx, J.knee[1], J.knee[2]], f = [J.ankle[0] * sx, J.ankle[1], J.ankle[2]]; const p = part(mid(k, f), RAPIER.ColliderDesc.capsule(len(k, f) / 2 - 0.055 * s, 0.055 * s).setDensity(250), [fig.shin[i]], 0.85); p.k = k; return p; });
    const joints = [];
    const local = (p, at) => ({ x: (at[0] - p.c[0]) * s, y: (at[1] - p.c[1]) * s, z: (at[2] - p.c[2]) * s });
    const ball = (p1, p2, at) => joints.push(physics.createImpulseJoint(RAPIER.JointData.spherical(local(p1, at), local(p2, at)), p1.body, p2.body, true));
    const hinge = (p1, p2, at, lo, hi) => { const j = physics.createImpulseJoint(RAPIER.JointData.revolute(local(p1, at), local(p2, at), { x: 1, y: 0, z: 0 }), p1.body, p2.body, true); try { j.setLimits(lo, hi); } catch (e) { /* older Rapier */ } joints.push(j); };
    ball(pelvis, torso, J.spine.map((v, i) => i === 1 ? v : 0));
    arms.forEach(a => ball(torso, a, a.a));
    thighs.forEach(t => ball(pelvis, t, t.a));
    shins.forEach((sh, i) => hinge(thighs[i], sh, thighs[i].k, -0.05, 2.4));
    if (spin) torso.body.setAngvel(spin, true);
    fig.rag = { parts, joints, pelvis, torso };
    fig.mesh.frustumCulled = false;
    return true;
  };
  // put the bones where the bodies are
  const ordered = f => f.rag.parts;     // pelvis first, then torso, arms, thighs, shins: parents always before children
  kit.syncRagdoll = fig => {
    fig.root.updateMatrixWorld(true);
    for (const p of ordered(fig)) {
      const t = p.body.translation(), q = p.body.rotation();
      _m.compose(_p.set(t.x, t.y, t.z), _q.set(q.x, q.y, q.z, q.w), ONE);
      for (const d of p.drive) {
        _m2.copy(d.b.parent.matrixWorld).invert().multiply(_m).multiply(d.off);
        _m2.decompose(d.b.position, d.b.quaternion, _s);
        d.b.updateMatrixWorld(true);
      }
    }
  };
  kit.ragSpeed = fig => { const v = fig.rag.pelvis.body.linvel(); return Math.hypot(v.x, v.y, v.z); };
  kit.ragAt = fig => fig.rag.pelvis.body.translation();
  kit.unragdoll = fig => {
    if (!fig.rag) return;
    for (const j of fig.rag.joints) physics.removeImpulseJoint(j, true);
    for (const p of fig.rag.parts) physics.removeRigidBody(p.body);
    fig.rag = null; live--;
    fig.reset(); fig.mesh.frustumCulled = true;
  };
  kit.push = (fig, v) => { if (fig.rag) for (const p of fig.rag.parts) p.body.applyImpulse({ x: v.x * p.body.mass(), y: v.y * p.body.mass(), z: v.z * p.body.mass() }, true); };
  return kit;
}

// ---------------------------------------------------------------- skinning
// Which bone moves each vertex: by distance to each bone's segment, as for Rae.
function autoSkin(geo, J, H) {
  const V = a => new THREE.Vector3(a[0], a[1], a[2]), M = (a, s) => [a[0] * s, a[1], a[2]];
  // bone order: hips, spine, head, armL, foreL, armR, foreR, thighL, shinL, thighR, shinR
  const segs = [
    [0, J.hips, [0, J.hips[1] - 0.06 * H, 0], 0.07 * H], [1, J.spine, [0, 0.79 * H, 0], 0.08 * H], [2, [0, 0.87 * H, 0], [0, 0.97 * H, 0], 0.06 * H],
  ];
  [[-1, 3, 4], [1, 5, 6]].forEach(([s, a, f]) => { segs.push([a, M(J.sh, s), M(J.elbow, s), 0.022 * H], [f, M(J.elbow, s), M(J.hand, s), 0.02 * H], [f, M(J.hand, s), [J.hand[0] * s * 1.08, J.hand[1] - 0.05 * H, J.hand[2]], 0.02 * H]); });
  [[-1, 7, 8], [1, 9, 10]].forEach(([s, t, k]) => { segs.push([t, M(J.hip, s), M(J.knee, s), 0.04 * H], [k, M(J.knee, s), M(J.ankle, s), 0.035 * H], [k, M(J.ankle, s), [J.ankle[0] * s, 0.01, 0.07 * H], 0.03 * H]); });
  const S = segs.map(([bone, a, b, r]) => ({ bone, a: V(a), b: V(b), r }));
  const pos = geo.attributes.position, n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const p = new THREE.Vector3(), ab = new THREE.Vector3(), ap = new THREE.Vector3(), w = new Float32Array(11);
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i); w.fill(0);
    for (const s of S) {
      ab.copy(s.b).sub(s.a); const t = Math.max(0, Math.min(1, ap.copy(p).sub(s.a).dot(ab) / ab.lengthSq()));
      const d = ap.copy(s.a).addScaledVector(ab, t).distanceTo(p);
      w[s.bone] += Math.pow(s.r / Math.max(0.004, d), 5);
    }
    if (p.y > 0.86 * H && Math.abs(p.x) < 0.12 * H) { w.fill(0); w[2] = 1; }     // the head is all head
    const top = [...w.keys()].sort((x, y) => w[y] - w[x]).slice(0, 4), tot = top.reduce((a, k) => a + w[k], 0) || 1;
    top.forEach((k, j) => { si[i * 4 + j] = k; sw[i * 4 + j] = w[k] / tot; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
}
