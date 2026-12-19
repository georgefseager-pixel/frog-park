// What the items look like on Rae, and the sword itself.
import * as THREE from 'three';
import { HEAD, BODY } from './rae.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };

// Head bone sits at the neck (0, 0.72, -0.02) in model space; torso bone at the hips (0, 0.36, -0.03).
// Outfit positions are written for a head about 0.17 across and are fitted onto Rae's real head (and
// torso) by the two groups made in applyLooks.
const HEAD_TOP = 0.335, FACE_Z = 0.2, EYE_Y = 0.125;

const HATS = {
  crown() {
    const g = new THREE.Group(), gold = M(0xffd23f, { metalness: 0.5, roughness: 0.35 });
    g.add(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.05, 12, 1, true), gold, 0, 0.025, 0));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.ConeGeometry(0.025, 0.07, 6), gold, Math.cos(a) * 0.075, 0.08, Math.sin(a) * 0.075)); }
    g.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), M(0xff4d6d), 0, 0.03, 0.085));
    return { g, h: 0.07 };
  },
  prop() {
    const g = new THREE.Group();
    const cap = mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xff5a4e)); g.add(cap);
    g.add(mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI, 0, Math.PI / 2), M(0x4ea8ff)));
    g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06), M(0xffd23f), 0, 0.12, 0));
    const blades = new THREE.Group(); blades.position.y = 0.15;
    blades.add(mesh(new THREE.BoxGeometry(0.3, 0.008, 0.04), M(0xffd23f)), mesh(new THREE.BoxGeometry(0.04, 0.008, 0.3), M(0x6fdc8c)));
    g.add(blades);
    return { g, h: 0.1, spin: blades };
  },
  wizard() {
    const g = new THREE.Group(), p = M(0x7b4fd6);
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 18), p, 0, 0.006, 0));
    const cone = mesh(new THREE.ConeGeometry(0.11, 0.3, 14), p, 0, 0.16, 0); cone.rotation.z = 0.12; g.add(cone);
    g.add(mesh(new THREE.OctahedronGeometry(0.03), M(0xffe66d, { emissive: 0xffe66d, emissiveIntensity: 0.6 }), 0.03, 0.12, 0.09));
    return { g, h: 0.2 };
  },
  cake() {
    const g = new THREE.Group();
    g.add(mesh(new THREE.ConeGeometry(0.07, 0.2, 12), M(0xff8fc7), 0, 0.1, 0));
    g.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0xffffff), 0, 0.21, 0));
    return { g, h: 0.14 };
  },
};

// Dress Rae up to match what she owns. `rae.props` remembers what to take off next time.
export function applyLooks(rae, owned, S) {
  for (const p of rae.props || []) p.parent.remove(p);
  rae.props = []; rae.spinners = [];
  const headG = new THREE.Group(), bodyG = new THREE.Group();
  headG.scale.setScalar(HEAD.r / 0.18); headG.position.set(0, HEAD.top - HEAD_TOP * HEAD.r / 0.18, 0);
  bodyG.scale.setScalar(1.2); bodyG.position.set(0, BODY.chestY - 0.27 * 1.2, 0);
  rae.head.add(headG); rae.torso.add(bodyG);
  rae.props.push(headG, bodyG);
  const add = (parent, obj) => { parent = parent === rae.head ? headG : parent === rae.torso ? bodyG : parent; parent.add(obj); if (parent !== headG && parent !== bodyG) rae.props.push(obj); return obj; };
  const has = id => owned.includes(id);

  let hatY = HEAD_TOP;
  for (const id of owned) if (HATS[id]) {
    const { g, h, spin } = HATS[id]();
    g.position.set(0, hatY, 0.01); hatY += h;
    add(rae.head, g); if (spin) rae.spinners.push(spin);
  }
  if (has('shades')) {
    const g = new THREE.Group(), k = M(0x16161d, { roughness: 0.2 });
    g.add(mesh(new THREE.BoxGeometry(0.1, 0.06, 0.02), k, -0.065, 0, 0), mesh(new THREE.BoxGeometry(0.1, 0.06, 0.02), k, 0.065, 0, 0), mesh(new THREE.BoxGeometry(0.34, 0.015, 0.015), k, 0, 0.02, -0.01));
    g.position.set(0, EYE_Y, FACE_Z); add(rae.head, g);
  }
  if (has('fangs')) {
    for (const sx of [-1, 1]) { const f = mesh(new THREE.ConeGeometry(0.014, 0.05, 6), M(0xffffff), sx * 0.03, 0.085, FACE_Z - 0.01); f.rotation.x = Math.PI; add(rae.head, f); }
    const cape = mesh(new THREE.BoxGeometry(0.42, 0.4, 0.015), M(0xc2243b), 0, 0.2, -0.17); cape.rotation.x = 0.2; add(rae.torso, cape);
  }
  if (has('daisy')) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0xffc93c)));
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const p = mesh(new THREE.SphereGeometry(0.028, 8, 6), M(0xffffff), Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045); p.scale.y = 0.4; g.add(p); }
    g.position.set(0.14, 0.31, 0.08); g.rotation.set(0.5, 0, -0.5); add(rae.head, g);
  }
  if (has('clover')) {
    const g = new THREE.Group(), gr = M(0x39b54a);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const p = mesh(new THREE.SphereGeometry(0.03, 8, 6), gr, Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03); p.scale.y = 0.35; g.add(p); }
    g.position.set(-0.14, 0.31, 0.08); g.rotation.set(0.5, 0, 0.5); add(rae.head, g);
  }
  if (has('feather')) { const f = mesh(new THREE.ConeGeometry(0.03, 0.26, 5), M(0xf4f9ff), -0.1, 0.36, -0.08); f.rotation.set(-0.5, 0, 0.3); f.scale.z = 0.3; add(rae.head, f); }
  if (has('locket')) { const h = mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0xff3d6e, { roughness: 0.3, emissive: 0xff3d6e, emissiveIntensity: 0.25 }), 0, 0.27, 0.19); h.scale.set(1, 1, 0.5); add(rae.torso, h); }
  if (has('bell')) add(rae.torso, mesh(new THREE.SphereGeometry(0.04, 10, 8), M(0xffd23f, { metalness: 0.6, roughness: 0.3 }), 0, 0.34, 0.17));
  if (has('collar')) {
    const g = new THREE.Group(), sp = M(0xdfe6ee, { metalness: 0.6, roughness: 0.3 });
    g.add(mesh(new THREE.TorusGeometry(0.165, 0.02, 6, 16), M(0x2b2b33)).rotateX(Math.PI / 2));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = mesh(new THREE.ConeGeometry(0.022, 0.08, 6), sp, Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19); c.rotation.set(Math.PI / 2, 0, 0); c.lookAt(Math.cos(a) * 2, 0, Math.sin(a) * 2); c.rotateX(Math.PI / 2); g.add(c); }
    g.position.set(0, 0.36, 0.01); add(rae.torso, g);
  }
  if (has('shoes')) for (const l of rae.limbs) if (l.kind === 'leg') {
    const s = mesh(new THREE.SphereGeometry(0.125, 10, 8), M(0xff3b30), l.foot.x, l.foot.y + 0.05, l.foot.z + 0.03); s.scale.set(1, 0.8, 1.3); add(l.pivot, s);
    add(l.pivot, mesh(new THREE.BoxGeometry(0.2, 0.025, 0.28), M(0xffffff), l.foot.x, l.foot.y - 0.01, l.foot.z + 0.04));
  }
  if (has('zap')) { const e = rae.ears[0]; const s = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), M(0x4ea8ff)); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.bind[2]); s.position.copy(e.bind[2]).multiplyScalar(e.seg * 0.6); add(e.bones[2], s); }
  if (has('heavy')) add(rae.head, mesh(new THREE.TorusGeometry(0.165, 0.025, 6, 18), M(0xff5a4e), 0, 0.24, 0.01)).rotation.x = Math.PI / 2 - 0.15;

  const tint = new THREE.Color(1, 1, 1);
  if (S.fire) tint.multiply(new THREE.Color(1, 0.86, 0.8));
  if (S.ice) tint.multiply(new THREE.Color(0.82, 0.92, 1));
  if (S.sour) tint.multiply(new THREE.Color(0.86, 1, 0.78));
  rae.mesh.material.color.copy(tint);
}

// ---------------------------------------------------------------- sword

const ELEM = { fire: 0xff5a1e, ice: 0x6fd3ff, zap: 0xfff04a, sour: 0x8fe04a };
export function elementColor(S) {
  const c = new THREE.Color(0, 0, 0); let n = 0;
  for (const k in ELEM) if (S[k]) { c.add(new THREE.Color(ELEM[k])); n++; }
  return n ? c.multiplyScalar(1 / n) : null;
}

// One blade, pointing along +Z, starting at z = start.
function buildBlade(S, start, len, w) {
  const g = new THREE.Group();
  const glow = elementColor(S);
  const extra = glow ? { emissive: glow, emissiveIntensity: 0.55 } : {};
  if (S.glass) Object.assign(extra, { transparent: true, opacity: 0.55, roughness: 0.05 });
  const flat = (shape, depth, mat) => { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, depth / 2, 0); return mesh(geo, mat); };

  if (S.blade === 'carrot') {
    const c = mesh(new THREE.ConeGeometry(w * 1.1, len, 12), M(0xff8a2a, extra), 0, 0, start + len / 2); c.rotation.x = Math.PI / 2; g.add(c);
    for (let i = 0; i < 3; i++) { const l = mesh(new THREE.ConeGeometry(0.05, 0.3, 6), M(0x4cc35b), (i - 1) * 0.08, 0.02, start - 0.1); l.rotation.x = -Math.PI / 2 + (i - 1) * 0.2; l.rotation.z = (i - 1) * 0.5; g.add(l); }
  } else {
    const knife = S.blade === 'knife';
    const col = S.glass ? 0xbfe9ff : S.rubber ? 0xff7fb8 : knife ? 0xe9edf2 : 0xf2f6ff;
    const sh = new THREE.Shape();
    if (knife) { sh.moveTo(-w * 0.9, 0); sh.lineTo(-w * 0.9, len * 0.7); sh.quadraticCurveTo(-w * 0.9, len, 0, len); sh.quadraticCurveTo(w * 0.9, len, w * 0.9, len * 0.7); sh.lineTo(w * 0.9, 0); }
    else { sh.moveTo(-w, 0); sh.lineTo(-w, len * 0.78); sh.lineTo(0, len); sh.lineTo(w, len * 0.78); sh.lineTo(w, 0); }
    const blade = flat(sh, 0.05, M(col, { metalness: S.rubber ? 0 : 0.35, roughness: S.rubber ? 0.9 : 0.25, ...extra }));
    blade.position.z = start; g.add(blade);
    if (!knife && !S.glass) g.add(mesh(new THREE.BoxGeometry(w * 0.3, 0.065, len * 0.72), M(S.rubber ? 0xff5fa2 : 0xc9d6ee, extra), 0, 0, start + len * 0.38));
    const big = S.heavy ? 1.6 : 1;
    g.add(mesh(new THREE.BoxGeometry(w * 3.2 * big, 0.09 * big, 0.1 * big), M(S.heavy ? 0x3a3a48 : knife ? 0xffe07a : 0xff8fc7), 0, 0, start));
    g.add(mesh(new THREE.SphereGeometry(0.06 * big, 10, 8), M(S.heavy ? 0x3a3a48 : 0xffd23f, { metalness: 0.4 }), 0, 0, start - 0.2));
  }
  const h = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), M(0x8a5a3c), 0, 0, start - 0.1); h.rotation.x = Math.PI / 2; g.add(h);
  if (S.beam) g.add(mesh(new THREE.OctahedronGeometry(0.1), M(0xffe66d, { emissive: 0xffe66d, emissiveIntensity: 0.8 }), 0, 0.02, start + len));
  return g;
}

// All of a carrier's blades in one group. Rotate the group to aim.
export function buildSwords(S, size, lenMult) {
  const g = new THREE.Group();
  for (const b of S.blades) {
    const one = buildBlade(S, 0.4 * size, S.len * S.swordSize * b.len * lenMult, S.width * 0.5 * Math.max(0.6, Math.min(1.3, S.swordSize * lenMult)) * (b.dmg < 1 ? 0.8 : 1));
    one.rotation.y = b.off; g.add(one);
  }
  return g;
}
