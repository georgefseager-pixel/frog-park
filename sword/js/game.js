// The game itself: Rae, her sword, rooms, fighting, items.
import * as THREE from 'three';
import { ITEM, ITEMS, SYNERGIES, computeStats } from './items.js';
import { generateFloor, makeFormation, OPP } from './dungeon.js';
import { buildRoom, makePedestal, makeHeart, makeTrapdoor, chapterOf, LAST_FLOOR, CHAPTERS, iconTexture, makeRaft, SEA_Y } from './room.js';
import { makeEnemy, prepEnemy, BOSSES, TYPES } from './enemies.js';
import { applyLooks, buildSwords, elementColor } from './looks.js';
import { Rae } from './rae.js';
import { save, store, available, unlockFor, addCarrots, addRabbit, tally } from './save.js';
import { DRINKS, drinks, worn } from './shipyard.js';
import { makeSign } from './buildings.js';
import { BossFrog, prepSkin } from './bossfrog.js';
import { makeStall, makeStand, dressPip } from './pipshop.js';
import { makeLab, makeLabStand, makePill, PILLS } from './lab.js';
import { makeIceSheet } from './ice.js';
import { frogModel, makeFrog } from './frogs.js';
import { makeRabbit, makeCage, makeBalloons, randomRabbit, loadRabbits, makeWillow, willowReady } from './rabbits.js';
import { buildShip } from './ship.js';
import { deck } from './deck.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}
const STUFFING = [0xfff3d6, 0xffffff, 0xffe9c2];   // Rae is a soft toy
const FLESH = [0xff8fa8, 0xff6f91, 0xffc2cf, 0xe8507a];   // frogs are not
const CONFETTI = [0xff5a7a, 0xffd23f, 0x5fd6c9, 0x7fb4ff, 0xb58cff];
const BASE_SCALE = 1.05;
// enemy shot shapes, all about 1 across (scaled to the shot's size)
function bulletShapes() {
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.9); heart.bezierCurveTo(-0.3, -0.55, -1.05, -0.2, -0.95, 0.3); heart.bezierCurveTo(-0.85, 0.85, -0.2, 0.95, 0, 0.45);
  heart.bezierCurveTo(0.2, 0.95, 0.85, 0.85, 0.95, 0.3); heart.bezierCurveTo(1.05, -0.2, 0.3, -0.55, 0, -0.9);
  const h = new THREE.ExtrudeGeometry(heart, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 8 });
  h.translate(0, 0, -0.25); h.rotateX(-Math.PI / 2); h.rotateY(Math.PI);   // lying flat, pointing the way it flies
  const bean = new THREE.SphereGeometry(1, 10, 8); bean.scale(0.75, 0.55, 1);
  const banana = new THREE.TorusGeometry(0.8, 0.26, 6, 12, 2.3); banana.rotateX(Math.PI / 2); banana.translate(0, 0, -0.5);   // a curved banana, lying flat
  const petal = new THREE.SphereGeometry(1, 10, 6); petal.scale(0.8, 0.22, 1.1);
  const bone = new THREE.CapsuleGeometry(0.22, 1.3, 4, 8); bone.rotateZ(Math.PI / 2);   // lying flat, crossways: it spins
  const arrow = new THREE.ConeGeometry(0.22, 2, 6); arrow.rotateX(Math.PI / 2);   // long and thin, pointing the way it flies
  return { ball: new THREE.SphereGeometry(1, 12, 8), heart: h, paper: new THREE.BoxGeometry(1.5, 0.12, 1.1), bean, cube: new THREE.BoxGeometry(1.2, 1.2, 1.2), banana, petal, bone, arrow };
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
// what a tile of ice looks like broken through (dark water with white chunks of ice round the edge).
// The pictures are made once.
const iceTex = {};
function icePic(kind) {
  if (iceTex[kind]) return iceTex[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  g.lineCap = 'round'; g.lineJoin = 'round';
  {
    g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 56 + r() * 8; g.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } g.fill();
    g.fillStyle = '#2f6fae'; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 44 + r() * 10; g.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(50, 50, 16, 6, -0.6, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return iceTex[kind] = t;
}
function iceTile(th) {
  // (the cracks are drawn for the whole pond at once: see ice.js)
  const g = new THREE.Group(), plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const hole = new THREE.Mesh(plane.clone(), new THREE.MeshBasicMaterial({ map: icePic('hole'), color: new THREE.Color(th.hole || 0x2f6fae).lerp(new THREE.Color(0xffffff), 0.35), transparent: true, depthWrite: false }));
  hole.position.y = 0.004; hole.visible = false;
  g.add(hole); g.userData = { hole };
  return g;
}

// a carrot lying on the floor (money: kept between runs)
function makeCarrot() {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 10), mat(0xff8a2a, { emissive: 0xff6a00, emissiveIntensity: 0.25 })); c.rotation.x = Math.PI; c.castShadow = true; spin.add(c);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 5), mat(0x4cc35b)); l.position.set((i - 1) * 0.04, 0.27, 0); l.rotation.z = (i - 1) * 0.45; spin.add(l); }
  spin.rotation.z = 0.35; spin.position.y = 0.45; spin.scale.setScalar(1.45); g.userData.spr = spin;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.55, depthWrite: false })); glow.position.y = 0.02; g.add(glow);
  return g;
}
// a coin (spent in Pip's shop): gold, standing on its edge, spinning
function makeCoin() {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const gold = GOLD(), face = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 24).rotateX(Math.PI / 2), gold); face.castShadow = true; spin.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.018, 6, 24), mat(0xffe27a, { emissive: 0xffb000, emissiveIntensity: 0.3, metalness: 0.3, roughness: 0.3 })); spin.add(rim);
  for (const z of [-0.025, 0.025]) { const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.08, 3, 6), mat(0xe0a020, { roughness: 0.4 })); ear.position.set(0, 0.03, z); spin.add(ear); }
  spin.position.y = 0.42; spin.scale.setScalar(1.2); g.userData.spr = spin;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.5, depthWrite: false })); glow.position.y = 0.02; g.add(glow);
  return g;
}
// a key lying on the floor (opens the locked treasure rooms, and chests)
const GOLD = () => mat(0xffc93d, { emissive: 0xffa000, emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.3 });
function makeKey() {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin); const gold = GOLD();
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 18), gold); bow.position.y = 0.17; bow.castShadow = true; spin.add(bow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), gold); shaft.position.y = -0.07; shaft.castShadow = true; spin.add(shaft);
  for (const [y, w] of [[-0.2, 0.11], [-0.12, 0.08]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.045), gold); t.position.set(w / 2, y, 0); spin.add(t); }
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(0xff5a8a, { emissive: 0xff2d6a, emissiveIntensity: 0.4 })); gem.position.y = 0.17; gem.scale.z = 0.5; spin.add(gem);
  spin.rotation.z = 0.5; spin.position.y = 0.5; spin.scale.setScalar(1.5); g.userData.spr = spin;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.55, depthWrite: false })); glow.position.y = 0.02; g.add(glow);
  return g;
}
let lidTex = null;
function lidTexture() {
  if (lidTex) return lidTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 88; const g = c.getContext('2d');
  g.fillStyle = '#7a4524'; g.fillRect(0, 0, 128, 88);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#6c3c1f' : '#83502c'; g.fillRect(8, 8 + i * 18, 112, 17); }   // planks
  g.strokeStyle = '#4a2a17'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(8, 8 + i * 18); g.lineTo(120, 8 + i * 18); g.stroke(); }
  g.fillStyle = 'rgba(40,20,10,0.35)'; for (let i = 0; i < 14; i++) { g.fillRect(14 + (i * 37) % 100, 12 + (i * 23) % 64, 10 + (i * 7) % 12, 1.5); }   // grain
  g.strokeStyle = '#ffc93d'; g.lineWidth = 7; g.strokeRect(3.5, 3.5, 121, 81);   // gold rim
  g.fillStyle = '#ffc93d'; for (const x of [40, 88]) g.fillRect(x - 4, 0, 8, 88);   // the bands carry on inside
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return lidTex = t;
}
// a treasure chest: wooden, with gold bands and a keyhole. The lid swings open on a hinge at the back.
function makeChest() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const wood = mat(0xb9773e, { roughness: 0.85 }), gold = GOLD(), W = 0.74, D = 0.5, Hb = 0.34;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W, Hb, D), wood); base.position.y = Hb / 2; base.castShadow = true; body.add(base);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, D - 0.06).rotateX(-Math.PI / 2), mat(0x4a2a17)); inside.position.y = Hb + 0.002; body.add(inside);
  const lid = new THREE.Group(); lid.position.set(0, Hb, -D / 2); body.add(lid);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(D / 2, D / 2, W, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), mat(0xb9773e, { roughness: 0.85, side: THREE.DoubleSide })); dome.position.z = D / 2; dome.castShadow = true; lid.add(dome);
  // the inside of the lid (seen once it's open): dark wooden planks with a gold rim
  const under = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: lidTexture(), roughness: 0.85 })); under.position.set(0, -0.002, D / 2); lid.add(under);
  for (const x of [-0.24, 0.24]) {   // gold bands over the lid and down the front
    const b = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + 0.015, D / 2 + 0.015, 0.07, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), gold); b.position.set(x, 0, D / 2); lid.add(b);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.07, Hb + 0.01, D + 0.03), gold); f.position.set(x, Hb / 2, 0); body.add(f);
  }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.04), gold); plate.position.set(0, Hb - 0.06, D / 2 + 0.01); body.add(plate);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), mat(0x2b1a10)); hole.position.set(0, Hb - 0.05, D / 2 + 0.032); body.add(hole);
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.06), mat(0x2b1a10)); slot.position.set(0, Hb - 0.09, D / 2 + 0.032); body.add(slot);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.4, depthWrite: false })); glow.position.y = 0.015; g.add(glow);
  g.scale.setScalar(1.15);
  g.userData = { body, lid, glow };
  return g;
}
// Good Boy: a little brown puppy in a blue bobble hat
function makePuppy() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = mat(0x9a6434), dark = mat(0x5e3a1c), hat = mat(0x3f7fe0, { roughness: 0.9 }), white = mat(0xffffff, { roughness: 0.9 });
  const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; body.add(o); return o; };
  ball(0.2, fur, 0, 0.2, -0.05, 1, 0.9, 1.2);                     // body
  const head = ball(0.17, fur, 0, 0.38, 0.13);
  ball(0.08, mat(0xc8935e), 0, 0.33, 0.27, 1.1, 0.8, 1);           // muzzle
  ball(0.03, mat(0x1d1414), 0, 0.36, 0.34);                         // nose
  for (const sx of [-1, 1]) {
    ball(0.025, mat(0x1d1414), sx * 0.065, 0.42, 0.27);             // eyes
    ball(0.07, dark, sx * 0.15, 0.36, 0.1, 0.5, 1.3, 0.8);          // floppy ears
    ball(0.06, fur, sx * 0.11, 0.06, 0.08); ball(0.06, fur, sx * 0.11, 0.06, -0.17);   // paws
  }
  const tongue = ball(0.035, mat(0xff7f9a), 0.02, 0.27, 0.3, 1, 0.5, 1.4);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat); h.position.set(0, 0.47, 0.11); h.scale.y = 1.15; body.add(h);
  ball(0.06, white, 0, 0.66, 0.11);                                  // bobble
  const tail = ball(0.04, fur, 0, 0.3, -0.27, 0.8, 0.8, 1.6);
  g.scale.setScalar(1.35);
  g.userData = { body, head, tail, tongue };
  return g;
}

// the Toy Workshop's toys: a kite, a toy soldier, a pinwheel, a boomerang, and the Reroll Die trinket
function makeKite() {
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  const sh = new THREE.Shape(); sh.moveTo(0, 0.42); sh.lineTo(0.3, 0); sh.lineTo(0, -0.5); sh.lineTo(-0.3, 0); sh.closePath();
  const half = (c, sx) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(c, { side: THREE.DoubleSide })); m.scale.x = sx; return m; };
  const a = half(0xff8fc7, 1), b = half(0x7fd0ff, -1); a.geometry = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.42), new THREE.Vector2(0.3, 0), new THREE.Vector2(0, -0.5)])); b.geometry = a.geometry; k.add(a, b);
  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 5), mat(0x8a5a3b)); spar.position.y = -0.04; k.add(spar);
  for (let i = 0; i < 3; i++) { const bow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat([0xffd23f, 0xff5a7a, 0x6fd34a][i])); bow.scale.set(1.6, 0.7, 0.6); bow.position.set(Math.sin(i * 1.7) * 0.06, -0.62 - i * 0.16, 0); k.add(bow); }
  k.rotation.x = -0.9;
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff6e8 }));
  g.userData = { k, string };
  return g;
}
// the upgraded Toy Workshop's toys: a jack-in-the-box, a spinning top and a paper plane
function makeJackBox() {
  const g = new THREE.Group(), box = new THREE.Group(); g.add(box);
  const sides = [0xff5a7a, 0xffd23f, 0x5fd6c9, 0x7fb4ff];
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.04), mat(sides[i])); const a = i * Math.PI / 2; w.position.set(Math.sin(a) * 0.23, 0.21, Math.cos(a) * 0.23); w.rotation.y = a; w.castShadow = true; box.add(w); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), mat(0xfff6e8)); base.position.y = 0.02; box.add(base);
  const lidP = new THREE.Group(); lidP.position.set(0, 0.42, -0.25); box.add(lidP);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.52), mat(0xff5a7a)); lid.position.z = 0.25; lidP.add(lid);
  const jack = new THREE.Group(); jack.position.y = 0.1; g.add(jack);
  const spring = new THREE.Mesh(new THREE.TorusKnotGeometry(0.07, 0.015, 40, 5, 1, 6).scale(1, 1, 3).rotateX(Math.PI / 2), mat(0xcfd6e0, { metalness: 0.6, roughness: 0.3 })); spring.position.y = 0.12; jack.add(spring);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(0x8fdc6a)); head.position.y = 0.38; head.scale.set(1.15, 0.9, 1); jack.add(head);
  for (const sx of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xffffff)); eye.position.set(sx * 0.08, 0.5, 0.1); jack.add(eye); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), mat(0x222222)); pu.position.set(sx * 0.08, 0.5, 0.145); jack.add(pu); }
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 10), mat(0xb58cff)); hat.position.y = 0.6; jack.add(hat);
  g.userData = { lid: lidP, jack };
  return g;
}
function makeTop() {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const cols = [0xff5a7a, 0xfff6e8, 0x5fd6c9, 0xffd23f];
  for (let i = 0; i < 4; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 16, 1, false, i * Math.PI / 2, Math.PI / 2), mat(cols[i])); seg.position.y = 0.32; spin.add(seg); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 16).rotateX(Math.PI), mat(0xff8fc7)); cone.position.y = 0.13; spin.add(cone);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.12, 16), mat(0x7fb4ff)); cap.position.y = 0.45; spin.add(cap);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), mat(0xffd23f)); knob.position.y = 0.56; spin.add(knob);
  spin.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.userData.spin = spin;
  return g;
}
function makePlane() {
  const geo = new THREE.BufferGeometry(), v = [0, 0, 0.32, -0.22, 0.02, -0.2, 0, 0, -0.12, 0, 0, 0.32, 0, 0, -0.12, 0.22, 0.02, -0.2, 0, 0, 0.32, 0, -0.08, -0.15, 0, 0, -0.12];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xfff6f0, emissive: 0xff8fc7, emissiveIntensity: 0.15, side: THREE.DoubleSide }));
  m.scale.setScalar(1.3);
  return m;
}
function makeSoldier() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const part = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; body.add(m); return m; };
  const legs = [-1, 1].map(sx => part(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 8), 0x2b3a6b, sx * 0.055, 0.1, 0));
  part(new THREE.CylinderGeometry(0.1, 0.11, 0.24, 12), 0xe8343a, 0, 0.31, 0);
  part(new THREE.BoxGeometry(0.21, 0.03, 0.2), 0xffffff, 0, 0.3, 0).rotation.z = 0.5;
  part(new THREE.SphereGeometry(0.085, 12, 10), 0xffd9c2, 0, 0.5, 0);
  for (const sx of [-1, 1]) part(new THREE.SphereGeometry(0.014, 6, 4), 0x1d1414, sx * 0.03, 0.52, 0.075);
  part(new THREE.CylinderGeometry(0.08, 0.085, 0.2, 12), 0x1d1414, 0, 0.65, 0);
  part(new THREE.SphereGeometry(0.03, 8, 6), 0xffc93d, 0, 0.6, 0.08);
  const gun = part(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), 0x8a5a3b, 0.12, 0.33, 0.04); gun.rotation.x = 1.3;
  g.scale.setScalar(1.2);
  g.userData = { body, legs, gun };
  return g;
}
function makePinwheel() {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w);
  [0xff8fc7, 0xffd23f, 0x7fd0ff, 0x8fe04a].forEach((c, i) => {
    const t = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.2, 0.02), new THREE.Vector2(0.03, 0.2)])), mat(c, { side: THREE.DoubleSide }));
    t.rotation.z = i * Math.PI / 2; w.add(t);
  });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 5), mat(0xffffff)); stick.position.y = -0.22; g.add(stick);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.2, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }));
  g.userData = { w, ring };
  return g;
}
function makeBoomerang() {
  const g = new THREE.Group(), m = mat(0xff8fc7), y = mat(0xffd23f);
  for (const a of [-0.65, 0.65]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.42), m); arm.position.set(Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17); arm.rotation.y = a; arm.castShadow = true; g.add(arm); const tip = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.055, 0.07), y); tip.position.set(Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33); tip.rotation.y = a; g.add(tip); }
  return g;
}
let dieTex = null;
function makeDie() {
  if (!dieTex) dieTex = [1, 6, 2, 5, 3, 4].map(n => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#fffaf3'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ff5a9a';
    const P = { 1: [[32, 32]], 2: [[18, 18], [46, 46]], 3: [[16, 16], [32, 32], [48, 48]], 4: [[18, 18], [46, 18], [18, 46], [46, 46]], 5: [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]], 6: [[18, 14], [46, 14], [18, 32], [46, 32], [18, 50], [46, 50]] }[n];
    for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  });
  const g = new THREE.Group(), cube = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), dieTex.map(map => new THREE.MeshStandardMaterial({ map, roughness: 0.4 })));
  cube.castShadow = true; g.add(cube);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb8dc, transparent: true, opacity: 0.45, depthWrite: false })); glow.position.y = 0.015; g.add(glow);
  g.userData = { cube, glow };
  return g;
}

export class Game {
  constructor({ scene, fx, hud, input, rae, W, H, groundAt }) {
    Object.assign(this, { scene, fx, hud, input, rae, W, H, VW: W, VH: H, groundAt });   // VW x VH: what the screen shows; W x H: this room
    this.actors = new THREE.Group(); scene.add(this.actors);
    this.enemies = []; this.bullets = []; this.shots = []; this.zones = []; this.timers = []; this.things = []; this.props = [];
    this.carriers = []; this.bees = [];
    scene.add(rae.group);
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), new THREE.MeshStandardMaterial({ color: 0xbfefff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }));
    scene.add(this.bubble);
    this.state = 'title';
    this.stop = 0; this.steamCd = 0; this.hammerN = 0;
  }

  // ------------------------------------------------------------ run / floors / rooms

  freshRae(keys = 0) { return { x: 0, z: 0, r: 0.38, hp: 6, inv: 0, angle: 0, angVel: 0, kills: 0, shield: false, beamT: 0, trailT: 0, cloudT: 1, moveSpeed: 0, aimed: 0, carrots: 0, ginger: false, keys, coins: 0, rabbits: 0 }; }

  // the trinkets she's wearing and the drinks she had before setting off (from the ship)
  wears(id) { return !!this.trinkets && this.trinkets.includes(id); }
  sipped(id) { return !!this.drinks && this.drinks.includes(id); }
  newRun(opts = {}) {
    this.runOpts = opts;
    this.floorNum = (opts.floor || 1) - 1;
    this.owned = []; this.temp = null; this.clock = 0; this.won = false;
    this.pool = available().sort(() => Math.random() - 0.5);
    // from the ship: the drink bought at the bar (drunk now), and the trinket she's wearing
    tally('runs');
    this.drinks = drinks(); this.drink = this.drinks[0] || null; if (this.drinks.length) { save.drink = save.drink2 = null; store(); }
    this.pillMods = { maxHp: 0, dmg: 1, speed: 1, luck: 0, crit: 0, len: 1, size: 1, turn: 1 };   // what love pills have done this run
    this.trinkets = worn(); this.footUsed = false;
    this.diceUsed = false; this.coinFloor = 0;
    this.p = this.freshRae((opts.keys || 0) + (this.wears('keys') ? 2 : 0) + (this.sipped('icedtea') ? 2 : 0));
    this.tally = { rooms: 0, floors: 0 };
    this.S = computeStats([]);
    this.god = !!opts.god; this.forceBoss = opts.boss; this.metBosses = [];
    for (const id of opts.items || []) if (ITEM[id]) { this.owned.push(id); this.pool = this.pool.filter(x => x !== id); }
    if (this.sipped('fizzy')) { const it = this.draw(); if (it) this.owned.push(it); }   // Fizzy Pop: a surprise item
    this.recompute(true);
    this.p.hp = this.S.maxHp;
    if (this.wears('purse')) this.p.coins = 5;   // Coin Purse
    this.hud.mode('run'); this.hud.gear(this.trinkets, null); this.hud.coins(this.p.coins); this.hud.carrots(save.carrots); this.hud.keys(this.p.keys);
    this.state = 'play';
    this.nextFloor(opts.room);
    for (const id of this.drinks) { const d = DRINKS.find(x => x.id === id); if (d) this.hud.banner(d.name, d.id === 'fizzy' && this.owned.length ? 'Surprise! ' + ITEM[this.owned[this.owned.length - 1]].name : d.desc, 2.6, false, d.id); }
  }

  draw() { return this.pool.pop() || null; }

  nextFloor(jumpTo) {
    this.floorNum++;
    const shore = this.floorNum === 1 && !jumpTo ? new URLSearchParams(location.search).get('shore') || ['n', 's', 'w', 'e'][(Math.random() * 4) | 0] : null;   // (?shore=n to choose)   // floor 1: Rae lands on a raft
    const arena = this.floorNum > LAST_FLOOR;   // under the last floor: Jiggle Jaggle's arena
    this.shape = [this.VW, this.VH];   // (the screen shape this floor is made for: main.js frames it)
    this.floor = generateFloor(this.floorNum, this.VW, this.VH, { rabbit: jumpTo === 'rabbit' || this.wears('whistle'), shop: jumpTo === 'shop', lab: jumpTo === 'lab', anyShop: this.wears('doorbell'), shore, arena });
    if (jumpTo === 'lab') jumpTo = 'shop';   // (?room=lab: start in Willow's Lab)
    if ([...this.floor.rooms.values()].some(r => r.type === 'shop' && !r.lab)) prepSkin('pip');
    if ([...this.floor.rooms.values()].some(r => r.lab)) loadRabbits();
    if ([...this.floor.rooms.values()].some(r => r.type === 'rabbit')) loadRabbits();
    tally('maxFloor', this.floorNum);
    if (this.wears('compass')) for (const r of this.floor.rooms.values()) if (r.type === 'item' || r.type === 'boss' || r.type === 'rabbit' || r.type === 'shop') r.seen = true;   // Compass
    // a boss of this chapter not met yet this run (once all are met, any of this chapter's)
    const ch = chapterOf(this.floorNum), ours = BOSSES.filter(b => (TYPES[b].ch || 1) === ch && (TYPES[b].minFloor || 1) <= this.floorNum);
    let fresh = ours.filter(b => !this.metBosses.includes(b));
    if (!fresh.length) fresh = ours;
    this.floor.boss.boss = arena ? 'jiggle' : this.forceBoss || fresh[(Math.random() * fresh.length) | 0];
    this.metBosses.push(this.floor.boss.boss);   // (the map always shows the crowned frog: no spoilers)
    prepEnemy(this.floor.boss.boss);
    if (ch >= 3) for (const t in TYPES) if (TYPES[t].ch === ch && TYPES[t].model && !TYPES[t].boss) prepEnemy(t);   // the monkeys and skeletons: rig them now, not mid-fight
    for (const r of this.floor.rooms.values()) if (r.type === 'item') { const it = this.draw(); if (it) r.pedestals.push({ x: 0, z: 0, item: it }); }
    let room = this.floor.start;
    if (jumpTo) room = [...this.floor.rooms.values()].find(r => r.type === jumpTo) || room;
    this.enterRoom(room, null);
    if (shore) this.arrive();
    if (this.S.pillbottle) this.drop('pill', 1.3, -1.1, null, { col: this.pillColour() });   // Pill Bottle: a love pill to start each floor
    if (this.floorNum > 1 && chapterOf(this.floorNum) !== chapterOf(this.floorNum - 1)) this.hud.banner('Chapter ' + ch, CHAPTERS[ch - 1].name, 2.6, true, 'sparkle');
    if (arena) return;   // (the arena: straight into his entrance)
    this.hud.banner('Floor ' + this.floorNum, this.built.theme.name, 2, false, this.built.theme.ice ? 'snowflake' : this.built.theme.jungle ? 'palm' : this.built.theme.grave ? 'tombstone' : 'lily');
  }

  enterRoom(room, dir) {
    this.W = room.W; this.H = room.H;
    const { scene, W, H, p } = this;
    if (this.built) { scene.remove(this.built.group); this.built.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
    this.actors.clear();
    this.enemies = []; this.bullets = []; this.shots = []; this.zones = []; this.timers = []; this.things = []; this.props = [];
    this.fx.clear(); this.boss = null; this.bosses = null; this.hud.boss(null);
    this.room = room; room.visited = room.seen = true;
    for (const d in room.doors) room.doors[d].seen = true;
    this.built = room.type === 'ship' ? buildShip(room, W, H) : buildRoom(room, W, H, this.floorNum);
    this.ship = this.built.ship || null;
    scene.add(this.built.group);
    // ponds: open water (pondSet, water), or in winter ice (this.ice) that cracks into open water
    const tk = t => Math.round(t.x) + ',' + Math.round(t.z);
    this.iceSheet = null;
    if (this.built.theme.ice) {
      this.ice = new Map(room.ponds.map(t => [tk(t), { x: t.x, z: t.z, crack: 0, open: 0, m: null }])); this.pondSet = new Set(); this.water = [];
      if (room.ponds.length) { this.iceSheet = makeIceSheet(room.ponds, this.built.theme.hole); this.built.group.add(this.iceSheet.mesh); }
    }
    else { this.ice = null; this.pondSet = new Set(room.ponds.map(tk)); this.water = room.ponds; }
    scene.background = new THREE.Color(this.built.theme.bg);

    p.x = 0; p.z = 0; p.vx = p.vz = p.kx = p.kz = 0;
    if (dir === 'n') p.z = H / 2 - 0.9; if (dir === 's') p.z = -H / 2 + 0.9;
    if (dir === 'w') p.x = W / 2 - 0.9; if (dir === 'e') p.x = -W / 2 + 0.9;
    if (!dir && room.type === 'boss') p.z = H / 2 - 0.9;
    p.shield = !!this.S.shield; p.inv = Math.max(p.inv, 0.4); this.snapCam = true;
    for (const c of this.carriers) { c.x = p.x; c.z = p.z; c.prev = null; if (c.rae) c.rae.settle(); }
    for (const o of this.soldiers || []) { o.x = p.x; o.z = p.z; }

    if (!room.cleared) {
      if (room.type === 'boss') {
        const T = TYPES[room.boss], b = this.spawn(room.boss, T.partner ? -1.8 : 0, room.arena ? -H / 2 + 3.5 : -H / 4, {}); this.boss = b; this.hud.boss(b.T.name, 1, T.icon);
        if (T.partner) { const c = this.spawn(T.partner, 1.8, -H / 4, {}); b.pal = c; c.pal = b; this.bosses = [b, c]; }   // a pair: one bar between them
        this.startIntro(this.bosses || [b]);
      } else for (const t of makeFormation(this.floorNum, room)) {
        const T = TYPES[t], s = T.needsPond ? this.pondSpot() : this.randomSpot(3.6);
        for (let k = 0; k < (T.pack || 1); k++) this.spawn(t, s.x + (k ? (Math.random() - 0.5) * 1.4 : 0), s.z + (k ? (Math.random() - 0.5) * 1.4 : 0), {});
      }
    }
    if (this.S.globe && this.enemies.length) {   // Snow Globe: everyone frozen solid for a moment (bosses just shiver)
      for (const e of this.enemies) e.globeT = this.S.syn.blizzard ? 5 : 2.5;
      this.fx.puff(0, 2.5, 0, 40, [0xffffff, 0xdff6ff, 0xbfefff], Math.max(W, H) / 2, 0.08); this.later(0.2, () => this.fx.sfx.block());
    }
    for (const d in this.built.doors) {
      const door = this.built.doors[d];
      door.leaf.position.y = room.cleared && !room.doors[d].locked ? -1 : door.h / 2;
      if (room.doors[d].locked) {   // a locked treasure room: a big padlock on its door
        const s = door.lock = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture('padlock'), transparent: true, depthTest: false }));
        const [nx, nz] = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[d];
        s.scale.setScalar(0.85); s.position.set(nx * 0.55, d === 's' ? 0.3 : 0.45, nz * 0.55); s.renderOrder = 5; door.leaf.add(s);
      }
    }
    for (const ped of room.pedestals) if (!ped.taken) this.addThing('ped', ped);
    for (const pk of room.pickups) if (!pk.taken) this.addThing(pk.kind, pk);
    if (room.trapdoor) this.addThing('trap', room.trapdoor);
    this.hud.map(this.floor, room);
    this.pup = null; this.tongue = null; this.boom = null; this.kite = null; this.cage = null; this.raft = null; this.arrival = null; this.fall = null; this.raeY = 0;
    if (room.shore) {   // the raft, tied up at the beach
      const [ox, oz] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[room.shore], e = ox ? W / 2 : H / 2, m = makeRaft();
      m.rotation.y = ox ? Math.PI / 2 : 0; this.actors.add(m);
      this.raft = { m, ox, oz, dock: { x: ox * (e + 0.8 + 0.78), z: oz * (e + 0.8 + 0.78) }, land: { x: ox * (e - 1.1), z: oz * (e - 1.1) } };
      m.position.set(this.raft.dock.x, SEA_Y + 0.12, this.raft.dock.z);
    }
    if (room.type === 'rabbit') this.rabbitRoom(room);
    this.pip = null; this.lab = null; if (room.type === 'shop') { if (room.lab) this.labRoom(room); else this.shopRoom(room); }
    // Christmas Cracker: a surprise item for this room only
    if (this.S.cracker && !room.cleared && this.enemies.length) {
      const ids = available().filter(id => !this.owned.includes(id) && id !== 'cracker' && id !== 'ginger');
      const id = ids[(Math.random() * ids.length) | 0];
      if (id) { this.temp = id; this.recompute(true); this.hud.banner('Cracker!', ITEM[id].name + ', just for this room', 2.2, true, id); this.later(0.3, () => { this.fx.sfx.pop(); this.fx.puff(p.x, 1, p.z, 18, CONFETTI, 3, 0.08); }); }
    }
  }

  // from: where it flies out of (a chest), in a little hop
  addThing(kind, data, from) {
    const m = kind === 'coin' ? makeCoin() : kind === 'ware' ? this.makeWare(data) : kind === 'dice' ? makeDie() : kind === 'ped' ? makePedestal(data.item) : kind === 'heart' ? makeHeart(data.rose) : kind === 'carrot' ? makeCarrot() : kind === 'pill' ? this.pillThing(data) : kind === 'key' ? makeKey() : kind === 'chest' ? makeChest() : makeTrapdoor();
    m.position.x = data.x; m.position.z = data.z; this.actors.add(m);
    if (kind === 'chest' && data.opened) { m.userData.lid.rotation.x = -1.9; m.userData.glow.visible = false; }
    const t = { kind, data, m, t: Math.random() * 6 };
    if (from) t.fly = { x: from.x, z: from.z, t: 0, dur: 0.5 + Math.random() * 0.15, h: 1 + Math.random() * 0.5 };
    this.things.push(t);
    if (kind === 'ped' && this.wears('dice') && !this.diceUsed && !this.things.some(o => o.kind === 'dice')) {   // Reroll Die: sits by the first item of the run she finds
      const q = this.dry(data.choice ? 0 : data.x + (data.x > 1 ? -1.3 : 1.3), data.choice ? data.z + 1.3 : data.z + 0.5); this.addThing('dice', q);
    }
    return t;
  }
  // Reroll Die: every item still on its stump in this room turns into another
  reroll() {
    this.diceUsed = true; const fx = this.fx;
    for (const o of this.things) {
      if (o.kind !== 'ped' || o.data.taken) continue;
      const it = this.draw(); if (!it) continue;
      this.pool.unshift(o.data.item); o.data.item = it;
      const pos = o.m.position.clone(); this.actors.remove(o.m); o.m = makePedestal(it); o.m.position.copy(pos); this.actors.add(o.m);
      fx.puff(o.data.x, 0.9, o.data.z, 14, [0xffffff, 0xff8fc7, 0xffd23f], 2.5, 0.08);
    }
    fx.sfx.pop(); this.later(0.15, () => fx.sfx.pickup()); this.hud.banner('Reroll!', 'Something else, then', 1.6, false, 'dice');
  }

  // ------------------------------------------------------------ items

  // everything Rae has: what she owns, and a cracker's item for this room
  wearing() { return this.temp ? [...this.owned, this.temp] : this.owned; }
  recompute(quiet) {
    const before = this.S, p = this.p, rae = this.rae, all = this.wearing();
    const S = this.S = computeStats(all); this.boostStats(S);
    if (!quiet) { p.hp += Math.max(0, S.maxHp - before.maxHp); }
    p.hp = Math.min(p.hp, S.maxHp); p.r = 0.38 * S.size;
    rae.setScale(BASE_SCALE * S.size);
    applyLooks(rae, all, S);
    if (p.ginger) rae.mesh.material.color.multiply(new THREE.Color(0.95, 0.62, 0.38));   // back from the dead as a biscuit

    for (const c of this.carriers) { this.scene.remove(c.sword); if (c.rae && c.rae !== rae) this.scene.remove(c.rae.group); }
    const old = Object.fromEntries(this.carriers.map(c => [c.kind, c])); this.carriers = [];
    // a carrier is anyone holding a sword: Rae, Baby Bun, the Evil Twin (who faces the other way)
    const carrier = (kind, r, size, lenMult, dmgMult, o = {}) => {
      const c = { kind, rae: r, size, lenMult, dmgMult, x: old[kind] ? old[kind].x : p.x, z: old[kind] ? old[kind].z : p.z, prev: null, tips: [], angOff: 0, ...o };
      c.sword = buildSwords(S, size, lenMult); this.scene.add(c.sword); this.carriers.push(c);
    };
    carrier('rae', rae, S.size, 1, 1, { h: 0.4 * BASE_SCALE * S.size });
    if (S.baby) {
      this.babyRae = this.babyRae || new Rae(Rae.src, 0.47);
      this.babyRae.setCentreHeight(0);
      const full = S.syn.royal;
      this.scene.add(this.babyRae.group);
      carrier('baby', this.babyRae, 0.5, full ? 1 : 0.55, full ? 1 : 0.5, { h: 0.4 * BASE_SCALE * 0.45 });
    }
    if (S.shadow) {   // Evil Twin: dressed like Rae, inky black, red eyes
      const sh = this.shadowRae = this.shadowRae || new Rae(Rae.src, 1.05);
      sh.setCentreHeight(0); sh.setScale(BASE_SCALE * S.size);
      applyLooks(sh, all, S); sh.mesh.material.color.setRGB(0.22, 0.18, 0.26);
      const eyes = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xff2030, emissive: 0xff1020, emissiveIntensity: 1.4 });
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), red); e.position.set(sx * 0.07, 0.13, 0.17); e.scale.z = 0.5; eyes.add(e); }
      sh.props[0].add(eyes);
      this.scene.add(sh.group);
      carrier('shadow', sh, S.size, 1, 1, { angOff: Math.PI, h: 0.4 * BASE_SCALE * S.size });
      if (S.baby && S.syn.twins) {
        const sb = this.shadowBaby = this.shadowBaby || new Rae(Rae.src, 0.47);
        sb.setCentreHeight(0); sb.mesh.material.color.setRGB(0.22, 0.18, 0.26); this.scene.add(sb.group);
        carrier('shadowbaby', sb, 0.5, 0.55, 0.5, { angOff: Math.PI, h: 0.4 * BASE_SCALE * 0.45 });
      }
    }
    // Good Boy, the tongue, the frost ring: made once, shown when owned
    if (S.puppy && !this.pupMesh) this.pupMesh = makePuppy();
    if (this.pupMesh) { if (S.puppy) this.scene.add(this.pupMesh); else this.scene.remove(this.pupMesh); }
    if (this.loveM && !S.ghosthug) this.scene.remove(this.loveM);   // (Little Love Ghost: added once her model is loaded, in updateToys)
    if (!this.tongueM) {
      const t = this.tongueM = new THREE.Group(), pink = mat(0xff7f9a, { roughness: 0.35 });
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0).rotateX(Math.PI / 2), pink);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), pink); t.add(rope, tip); t.userData = { rope, tip }; t.visible = false; this.scene.add(t);
    }
    if (S.frost && !this.frostM) {
      this.frostM = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.05, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcff3ff, transparent: true, opacity: 0.35, depthWrite: false }));
      this.scene.add(this.frostM);
    }
    if (this.frostM) this.frostM.visible = !!S.frost;
    // the toys: a kite on a string, toy soldiers (two with Toy Parade), a pinwheel
    if (S.kite && !this.kiteM) { this.kiteM = makeKite(); this.kiteM.add(this.kiteM.userData.string); }
    if (this.kiteM) { if (S.kite) this.scene.add(this.kiteM); else this.scene.remove(this.kiteM); this.kiteM.visible = !!S.kite; }
    if (this.topM) this.topM.visible = !!S.spintop;
    for (const o of this.soldiers || []) this.scene.remove(o.m);
    this.soldiers = S.soldier ? Array.from({ length: S.syn.march ? 2 : 1 }, (_, i) => ({ m: makeSoldier(), x: p.x, z: p.z, side: i ? -1 : 1, t: 0.5 + i * 0.5, face: 0 })) : [];
    for (const o of this.soldiers) this.scene.add(o.m);
    if (S.pinwheel && !this.pinM) this.pinM = makePinwheel();
    if (this.pinM) { if (S.pinwheel) this.scene.add(this.pinM, this.pinM.userData.ring); else this.scene.remove(this.pinM, this.pinM.userData.ring); this.pinM.visible = this.pinM.userData.ring.visible = !!S.pinwheel; }
    for (const b of this.bees) this.scene.remove(b);
    this.bees = [];
    for (let i = 0; i < S.bees; i++) {
      const b = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), mat(0xffd23f)); body.scale.z = 1.3; b.add(body);
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.03, 6, 12), mat(0x2b2320)); b.add(stripe);
      for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xffffff, { transparent: true, opacity: 0.7 })); w.scale.set(1, 0.15, 0.6); w.position.set(sx * 0.12, 0.1, 0); b.add(w); }
      body.castShadow = true; this.scene.add(b); this.bees.push(b);
    }
    if (this.cloud) { this.scene.remove(this.cloud); this.cloud = null; }
    if (S.cloud) {
      const c = this.cloud = new THREE.Group(), m = mat(S.syn.storm ? 0x8d93b8 : 0xffffff);
      for (const [x, y, z, r] of [[0, 0, 0, 0.2], [0.2, -0.03, 0, 0.15], [-0.2, -0.03, 0.02, 0.16], [0.05, 0.08, -0.08, 0.15]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); s.position.set(x, y, z); c.add(s); }
      this.scene.add(c);
    }
    this.elemCol = elementColor(S); this.tdPhase = -1;
    this.hud.items(this.owned, this.temp);
  }

  give(id) {
    const had = { ...this.S.syn };
    this.owned.push(id); this.pool = this.pool.filter(x => x !== id);
    this.recompute();
    const it = ITEM[id];
    this.hud.banner(it.name, it.desc, 3, false, it.id);
    this.fx.sfx.pickup(); this.rae.kick(4);
    this.fx.puff(this.p.x, 0.8, this.p.z, 16, CONFETTI, 3, 0.08);
    const fresh = SYNERGIES.filter(s => this.S.syn[s.id] && !had[s.id]);
    fresh.forEach((s, i) => this.hud.banner(s.name, s.desc, 3.2, true, 'sparkle'));
    if (fresh.length) this.fx.sfx.synergy();
  }

  // ------------------------------------------------------------ helpers the enemies use

  spawn(type, x, z, o = {}) {
    const e = makeEnemy(type, x, z, this.floorNum);
    if (o.quick) e.spawnT = 0.25;
    if (o.kx) { e.kx = o.kx; e.kz = o.kz; }
    this.actors.add(e.mesh); this.enemies.push(e);
    this.fx.puff(x, 0.3, z, 6, 0xffffff, 1.5, 0.08);
    return e;
  }
  // An enemy shot. o (all optional): color, r (size), shape ('ball', 'heart', 'paper', 'bean', 'cube'),
  // life, turn (curves, radians a second), accel (speed change a second), home (turns toward Rae,
  // radians a second), bounce (times it bounces off walls), stopAt/wait/go (stops after stopAt seconds,
  // waits, then flies at Rae at `go` times its speed), pop ({ n, speed, ...shot }: bursts into a ring of
  // n shots when the sword cuts it or it runs out of time).
  shoot(x, z, ang, speed, o = {}) {
    if (this.bullets.length > 170) return null;
    const color = o.color ?? 0xff3d6e, r = o.r ?? 0.17, shape = o.shape || 'ball', op = o.opacity ?? 1, mk = color + ':' + op;
    const geos = this.bulletGeos || (this.bulletGeos = bulletShapes()), mats = this.bulletMats || (this.bulletMats = new Map());
    if (!mats.has(mk)) mats.set(mk, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: color === 0xff3d6e ? 0.7 : 0.45, roughness: op < 1 ? 0.1 : 0.4, transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
    const m = new THREE.Mesh(geos[shape], mats.get(mk));
    m.scale.setScalar(r); m.position.set(x, 0.4, z); m.rotation.y = ang; m.castShadow = shape !== 'ball'; this.actors.add(m);
    const sp = speed + 0.3 * (this.floorNum - 1);
    const b = { x, z, vx: Math.sin(ang) * sp, vz: Math.cos(ang) * sp, r, life: o.life ?? 7, m, dmg: this.floorNum >= 3 ? 2 : 1, sp, age: 0, pop: o.pop, turn: o.turn || 0, accel: o.accel || 0, home: o.home || 0, bounce: o.bounce || 0, stopAt: o.stopAt, wait: o.wait ?? 0.5, go: o.go ?? 1.4, spin: shape === 'cube' || shape === 'bean' || shape === 'banana' || shape === 'bone' };
    this.bullets.push(b);
    return b;
  }
  popped(b) { if (!b.pop) return; const { n, speed, ...o } = b.pop; for (let i = 0; i < n; i++) this.shoot(b.x, b.z, i / n * Math.PI * 2 + b.age, speed, o); this.fx.puff(b.x, 0.4, b.z, 6, 0xdff6ff, 2, 0.06); }
  // Something a boss leaves about (a present, a mine, a puddle, a beam): step(dt) runs every frame
  // until it returns false. Gone when the room or the boss is.
  prop(m, step) { if (m) this.actors.add(m); const o = { m, step }; this.props.push(o); return o; }
  clearProps() { for (const o of this.props) if (o.m) { this.actors.remove(o.m); o.m.traverse(c => { if (c.isMesh) { c.geometry.dispose(); if (!c.material.userData.keep) c.material.dispose(); } }); } this.props = []; }
  shot(x, z, ang, speed, o) {
    if (this.shots.length > 120) return;
    const kind = o.kind || 'star';
    if (kind === 'water' || kind === 'plane') {   // the Water Pistol's squirts and the Paper Plane
      let m;
      if (kind === 'water') m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6).scale(0.8, 0.8, 1.8), new THREE.MeshStandardMaterial({ color: 0x7fe0ff, emissive: 0x3fb0ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.8 }));
      else m = makePlane();
      m.position.set(x, 0.42, z); m.rotation.y = ang; this.actors.add(m);
      this.shots.push({ x, z, vx: Math.sin(ang) * speed, vz: Math.cos(ang) * speed, r: kind === 'plane' ? 0.24 : 0.16, life: o.life || 1.6, dmg: o.dmg, pierce: !!o.pierce, hit: new Set(), m, kind, ang, home: !!o.home, sp: speed, slow: o.slow || 0 });
      return;
    }
    const geo = kind === 'marble' || kind === 'pea' ? new THREE.SphereGeometry(kind === 'pea' ? 0.09 : 0.12, 10, 8) : kind === 'carrot' ? new THREE.ConeGeometry(0.16, 0.6, 8).rotateX(Math.PI / 2) : kind === 'shard' ? new THREE.TetrahedronGeometry(0.14) : kind === 'bubble' ? new THREE.SphereGeometry(0.17, 12, 8) : kind === 'glitter' ? new THREE.OctahedronGeometry(0.09) : kind === 'heart' ? new THREE.SphereGeometry(0.13, 10, 8) : new THREE.OctahedronGeometry(0.15);
    const col = kind === 'marble' ? [0xff5a7a, 0x5fd6c9, 0x7fb4ff, 0xffd23f, 0xb58cff][(Math.random() * 5) | 0] : kind === 'pea' ? 0x6fd34a : kind === 'carrot' ? 0xff8a2a : kind === 'shard' ? 0xa8e6ff : kind === 'bounce' ? 0xff9ec4 : kind === 'bubble' ? 0xbfefff : kind === 'glitter' ? CONFETTI[(Math.random() * CONFETTI.length) | 0] : kind === 'heart' ? 0xff7fb8 : 0xffe66d;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: kind === 'bubble' ? 0.2 : 0.6, ...(kind === 'bubble' ? { transparent: true, opacity: 0.6, roughness: 0.1 } : {}) }));
    m.position.set(x, 0.42, z); m.rotation.y = ang; this.actors.add(m);
    this.shots.push({ x, z, vx: Math.sin(ang) * speed, vz: Math.cos(ang) * speed, r: kind === 'carrot' ? 0.26 : 0.18, life: o.life || 1.6, dmg: o.dmg, pierce: !!o.pierce, hit: new Set(), m, kind, ang, home: !!o.home, sp: speed });
  }
  zone(x, z, r, life, kind) {
    if (this.zones.length > 70) { const o = this.zones.shift(); this.actors.remove(o.m); }
    let m;
    if (kind === 'coffee' || kind === 'rainbow') {
      const col = kind === 'coffee' ? 0x6b3f22 : new THREE.Color().setHSL((this.clock * 0.6) % 1, 0.95, 0.58);
      m = new THREE.Mesh(new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthWrite: false })); m.position.set(x, 0.025 + (this.zones.length % 7) * 0.001, z);
    } else if (kind === 'honey') { m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.elemCol ? this.elemCol.clone().lerp(new THREE.Color(0xffc23d), 0.5) : 0xffc23d, transparent: true, opacity: 0.75, depthWrite: false })); m.position.set(x, 0.03, z); }
    else { const c = this.elemCol || new THREE.Color(0xc59bff); m = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.position.set(x, 0.4, z); }
    this.actors.add(m);
    this.zones.push({ x, z, r, life, max: life, kind, m });
  }
  later(t, fn) { this.timers.push({ t, fn }); }
  // ponds: Rae can't go in them; frogs swim through; shots fly over
  wet(x, z, r = 0) {
    if (!this.pondSet.size) return false;
    for (let i = Math.round(x - r); i <= Math.round(x + r); i++) for (let j = Math.round(z - r); j <= Math.round(z + r); j++) if (this.pondSet.has(i + ',' + j)) return true;
    return false;
  }
  pondSpot() { const t = this.room.ponds; if (!t.length) return this.randomSpot(3); const a = t[(Math.random() * t.length) | 0]; return { x: a.x, z: a.z }; }
  dry(x, z, r = 0.4) {   // the nearest place near (x, z) that isn't in a pond
    for (let d = 0; d < 6; d += 0.5) for (let a = 0; a < 8; a++) { const q = { x: clamp(x + Math.sin(a * 0.785) * d, -this.W / 2 + r, this.W / 2 - r), z: clamp(z + Math.cos(a * 0.785) * d, -this.H / 2 + r, this.H / 2 - r) }; if (!this.wet(q.x, q.z, r)) return q; if (!d) break; }
    return { x: 0, z: 0 };
  }
  collidePonds(o, r) {
    for (const t of this.water) {
      const nx = clamp(o.x, t.x - 0.5, t.x + 0.5), nz = clamp(o.z, t.z - 0.5, t.z + 0.5);
      let dx = o.x - nx, dz = o.z - nz; const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-6) { const d = Math.sqrt(d2); o.x += dx / d * (r - d); o.z += dz / d * (r - d); }
      else { dx = o.x - t.x; dz = o.z - t.z; if (Math.abs(dx) > Math.abs(dz)) o.x = t.x + Math.sign(dx || 1) * (0.5 + r); else o.z = t.z + Math.sign(dz || 1) * (0.5 + r); }
    }
  }
  // ---- ice (winter): Rae slides on it, and it cracks while she stands on it, then breaks into open
  // water for a while (Rae can't cross it, frogs swim through it) before it freezes over again.
  push(vx, vz, dt) { const p = this.p; p.kx = (p.kx || 0) + vx * dt * 6; p.kz = (p.kz || 0) + vz * dt * 6; const m = Math.hypot(p.kx, p.kz); if (m > 7) { p.kx *= 7 / m; p.kz *= 7 / m; } }   // wind
  iceAt(x, z) { if (!this.ice) return null; const t = this.ice.get(Math.round(x) + ',' + Math.round(z)); return t && !t.open ? t : null; }
  crackAt(x, z, r, amount) {   // bosses stomping and smashing
    if (!this.ice) return;
    for (const t of this.ice.values()) if (!t.open && Math.hypot(t.x - x, t.z - z) < r + 0.5) this.crack(t, amount * (1 - 0.5 * Math.hypot(t.x - x, t.z - z) / (r + 0.5)));
  }
  crack(t, amount) {
    const was = t.crack; t.crack = Math.min(1, t.crack + amount);
    if ((was < 0.35) !== (t.crack < 0.35) || (was < 0.7) !== (t.crack < 0.7)) { this.fx.sfx.block(); this.fx.puff(t.x, 0.05, t.z, 4, [0xffffff, 0xcfefff], 1.5, 0.05); }
    if (t.crack >= 1) {
      t.open = 7 + Math.random() * 3; this.pondSet.add(Math.round(t.x) + ',' + Math.round(t.z)); this.water.push(t);
      this.fx.sfx.pop(); this.fx.ring(t.x, t.z, 0.9, 0xdff6ff); this.fx.puff(t.x, 0.15, t.z, 12, [0xffffff, 0xbfe9ff, 0x7fc4ec], 3, 0.08); this.fx.shake = Math.max(this.fx.shake, 0.15);
    }
    this.iceLook(t);
  }
  iceLook(t) {
    if (!t.m) { t.m = iceTile(this.built.theme); t.m.position.set(t.x, 0.012, t.z); t.m.rotation.y = ((t.x * 7 + t.z * 13) % 4) * Math.PI / 2; this.built.group.add(t.m); }
    this.iceShade(t);
    t.m.userData.hole.visible = !!t.open;
  }
  iceShade() { if (this.iceSheet) this.iceSheet.draw([...this.ice.values()]); }
  updateIce(dt) {
    if (!this.ice) return;
    const p = this.p, here = this.fall ? null : this.ice.get(Math.round(p.x) + ',' + Math.round(p.z)), fx = this.fx;
    if (here && here.open && !this.S.swim) this.fallIn(here);   // smashed open under her (a boss's stomp)
    const under = here && !here.open ? here : null;
    if (under && !this.S.swim && !this.S.warm) {   // standing still it soon gives way; walking over it, only slowly
      this.crack(under, dt / (p.moveSpeed < 1 ? 1.3 : 4.5));
      if (under.open) this.fallIn(under);
      else if (under.crack > 0.6) {   // about to go: it shudders, creaks and spits chips of ice
        under.creak = (under.creak || 0) - dt;
        if (under.creak <= 0) { under.creak = 0.3 - under.crack * 0.15; fx.sfx.creak(); fx.puff(under.x + (Math.random() - 0.5) * 0.6, 0.05, under.z + (Math.random() - 0.5) * 0.6, 2, [0xffffff, 0xcfefff], 1.2, 0.04); }
        if (under.m) { const j = (under.crack - 0.6) * 0.06; under.m.position.x = under.x + (Math.random() - 0.5) * j; under.m.position.z = under.z + (Math.random() - 0.5) * j; }
      }
    }
    for (const t of this.ice.values()) if (t !== under && !t.open && t.crack > 0 && t.m) {   // cracks heal slowly when no one's on them
      t.crack = Math.max(0, t.crack - dt * 0.05); t.m.position.x = t.x; t.m.position.z = t.z;
    }
    for (const t of this.water) {
      if (!this.ice.has(Math.round(t.x) + ',' + Math.round(t.z))) continue;
      t.open -= dt;
      if (t.open <= 0) {   // freezes over again, still a bit cracked (not under Rae)
        if (Math.abs(p.x - t.x) < 0.5 + p.r && Math.abs(p.z - t.z) < 0.5 + p.r) { t.open = 0.5; continue; }
        t.open = 0; t.crack = 0.3; this.pondSet.delete(Math.round(t.x) + ',' + Math.round(t.z)); this.fx.puff(t.x, 0.05, t.z, 6, 0xffffff, 1.5, 0.06); this.iceLook(t);
      }
    }
    this.water = this.water.filter(t => !this.ice.has(Math.round(t.x) + ',' + Math.round(t.z)) || t.open > 0);
    this.iceShade();
  }
  // Through the ice! Rae falls in with a splash, loses half a heart, and scrambles out onto the nearest
  // safe ground (dry land, or ice that isn't cracked much).
  fallIn(t) {
    const p = this.p, fx = this.fx;
    this.fall = { t: 0, x: p.x, z: p.z, to: this.safeSpot(t.x, t.z), hurt: false };
    p.vx = p.vz = p.kx = p.kz = 0; p.moveSpeed = 0;
    fx.sfx.splash(); fx.shake = Math.max(fx.shake, 0.3);
    fx.puff(p.x, 0.1, p.z, 22, [0xffffff, 0xbfe9ff, 0x7fc4ec], 3.5, 0.09); fx.ring(t.x, t.z, 1.1, 0xdff6ff, 0.6, 0.02);
  }
  safeSpot(x, z) {
    const r = this.p.r, ok = (qx, qz, land) => {
      if (Math.abs(qx) > this.W / 2 - r || Math.abs(qz) > this.H / 2 - r || this.wet(qx, qz, r * 0.8) || this.blocked(qx, qz, r)) return false;
      for (let i = Math.round(qx - r); i <= Math.round(qx + r); i++) for (let j = Math.round(qz - r); j <= Math.round(qz + r); j++) { const t = this.ice && this.ice.get(i + ',' + j); if (t && (land || t.open || t.crack > 0.3)) return false; }
      return true;
    };
    // land if there's some near enough to hop to, otherwise ice that's still sound
    for (const [land, max] of [[true, 3.6], [false, 12]]) for (let d = 0.8; d < max; d += 0.4) for (let a = 0; a < 16; a++) { const qx = x + Math.sin(a * 0.3927) * d, qz = z + Math.cos(a * 0.3927) * d; if (ok(qx, qz, land)) return { x: qx, z: qz }; }
    return this.dry(x, z, r);
  }
  updateFall(dt) {
    const F = this.fall, p = this.p, fx = this.fx; F.t += dt;
    const SINK = 0.3, UNDER = 0.45, OUT = 0.45;
    if (F.t < SINK) this.raeY = -0.75 * (F.t / SINK) ** 2;   // down she goes
    else if (F.t < SINK + UNDER) {   // under the water: bubbles, and it hurts
      this.raeY = -0.75;
      if (!F.hurt) { F.hurt = true; this.hurt(1, { noDodge: true, fall: true }); if (this.state !== 'play') return; p.inv = Math.max(p.inv, 1.4); }
      if (Math.random() < dt * 12) fx.puff(F.x + (Math.random() - 0.5) * 0.4, -0.1, F.z + (Math.random() - 0.5) * 0.4, 1, 0xdff6ff, 1, 0.05);
    } else {   // a big hop out onto safe ground
      const h = Math.min(1, (F.t - SINK - UNDER) / OUT);
      p.x = F.x + (F.to.x - F.x) * h; p.z = F.z + (F.to.z - F.z) * h; this.raeY = -0.75 * (1 - h) + Math.sin(h * Math.PI) * 0.9;
      if (!F.jump) { F.jump = true; fx.sfx.door(); fx.puff(F.x, 0.1, F.z, 12, [0xffffff, 0xbfe9ff], 2.5, 0.08); this.rae.kick(5); }
      if (h >= 1) { this.raeY = 0; this.fall = null; fx.puff(p.x, 0.05, p.z, 8, 0xffffff, 1.5, 0.06); }
    }
    p.vx = p.vz = 0; p.moveSpeed = 0; p.inv -= dt;
  }
  blocked(x, z, r) { for (const b of this.room.blocks) if (Math.abs(x - b.x) < 0.47 + r && Math.abs(z - b.z) < 0.47 + r) return true; return false; }
  freeSpot(x, z, r) {
    x = clamp(x, -this.W / 2 + r, this.W / 2 - r); z = clamp(z, -this.H / 2 + r, this.H / 2 - r);
    return this.blocked(x, z, r) ? null : { x, z };
  }
  randomSpot(minDist) {
    for (let i = 0; i < 60; i++) {
      const x = (Math.random() - 0.5) * (this.W - 1.4), z = (Math.random() - 0.5) * (this.H - 1.4);
      if (Math.hypot(x - this.p.x, z - this.p.z) < minDist * (i < 40 ? 1 : 0.6) || this.blocked(x, z, 0.5) || this.wet(x, z, 0.5)) continue;
      return { x, z };
    }
    return { x: 0, z: 0 };
  }
  collide(o, r, flying) {
    const c = this.cage;
    if (c && !flying) { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { o.x = c.x + dx / d * m; o.z = c.z + dz / d * m; } }
    if (!flying) for (const b of this.room.blocks) {
      const nx = clamp(o.x, b.x - 0.47, b.x + 0.47), nz = clamp(o.z, b.z - 0.47, b.z + 0.47);
      let dx = o.x - nx, dz = o.z - nz; const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-6) { const d = Math.sqrt(d2); o.x += dx / d * (r - d); o.z += dz / d * (r - d); if (Math.abs(dx) > Math.abs(dz)) o.hitX = true; else o.hitZ = true; }
      else { dx = o.x - b.x; dz = o.z - b.z; if (Math.abs(dx) > Math.abs(dz)) { o.x = b.x + Math.sign(dx || 1) * (0.47 + r); o.hitX = true; } else { o.z = b.z + Math.sign(dz || 1) * (0.47 + r); o.hitZ = true; } }
    }
  }

  // ------------------------------------------------------------ hurting things

  damage(e, amt, o = {}) {
    if (e.dead || e.spawnT > 0 || e.hidden) return;
    const S = this.S, fx = this.fx;
    let crit = false;
    if (o.proc && Math.random() < S.crit) { amt *= S.critMult; crit = true; }
    if (o.proc && S.piggy) amt *= 1 + Math.min(0.75, this.p.coins * 0.04);   // Piggy Bank: rich and strong
    amt *= e.dmgMult ?? 1;
    if (S.jelly && e.wobT > 0) amt *= 1.3;   // Jiggle Jelly: wobbly frogs take more
    if (S.jelly && o.proc) { e.wobT = 1.5; if (!e.boss) e.slowT = Math.max(e.slowT, 1); e.sq = Math.max(e.sq, 0.35); }
    if (o.proc && S.kiss && Math.random() < 0.12) {   // Magic Kiss: back into a tadpole (bosses blush and take more)
      fx.puff(e.x, e.cap.y + 0.3, e.z, 10, [0xff8fc7, 0xff5a9a, 0xffffff], 2.5, 0.09); fx.sfx.pop();
      if (!e.T.boss && e.type !== 'tad') { e.dead = true; this.actors.remove(e.mesh); const t = this.spawn('tad', e.x, e.z, { quick: true }); t.harmless = true; t.speed *= 0.6; return; }
      amt *= 1.6;
    }
    if (e.frozen && !e.T.boss) { amt = Math.max(amt, e.hp); fx.puff(e.x, e.cap.y, e.z, 16, [0xffffff, 0xbfefff, 0x8fd8ff], 4, 0.1); }   // Frost Bite: shatters
    if (e.T.onHit) e.T.onHit(e, this, amt);
    e.hp -= amt; e.flash = 0.1; e.sq = 0.18;
    if (!o.silent) { fx.sfx.hit(); fx.puff(e.x, e.cap.y, e.z, crit ? 7 : 2, FLESH, 2.5, 0.07); }
    if (o.elem) {
      if (S.fire) e.burn = 3; if (S.ice) e.chill = 3; if (S.sour) { e.poison = Math.min(6, e.poison + 1); e.poisonT = 4; }
      if (S.tiedye) { const ph = this.tdPhase; if (ph === 0) e.burn = 3; else if (ph === 1) e.chill = 3; else if (ph === 2) { e.poison = Math.min(6, e.poison + 1); e.poisonT = 4; } else if (o.proc) this.chain(e, amt * 0.5, 2); }
    }
    if (o.proc && S.tie) {   // Office Tie: everyone in the room feels it
      let n = 0;
      for (const f of [...this.enemies]) if (f !== e && !f.dead && f.spawnT <= 0 && !f.hidden) { if (n++ < 6) fx.bolt({ x: e.x, y: 0.5, z: e.z }, { x: f.x, y: 0.5, z: f.z }, 0xe8343a); this.damage(f, amt * 0.25, { silent: true }); }
    }
    if (o.kb) { const k = o.kb * (e.boss ? 0.06 : e.T.heavy ? 0.15 : 1); e.kx += Math.sin(o.ang) * k; e.kz += Math.cos(o.ang) * k; }
    if (o.proc) {
      if (S.hammer && ++this.hammerN % 5 === 0) this.later(0.05, () => { this.aoe(e.x, e.z, 2.2, amt * 2, 0xffd23f); fx.sfx.squeak(); fx.shake = Math.max(fx.shake, 0.3); fx.puff(e.x, 0.3, e.z, 10, [0xff4d4d, 0xffd23f], 3, 0.09); });   // Squeaky Hammer
      if (S.zap) this.chain(e, amt * 0.5, S.zap);
      if (S.syn.steam && this.steamCd <= 0) { this.steamCd = 0.35; this.aoe(e.x, e.z, 1.6, amt * 0.6, 0xffffff, e); fx.puff(e.x, 0.5, e.z, 8, 0xffffff, 2, 0.14); }
      if (S.echo && Math.random() < 0.3) this.later(0.18, () => { this.aoe(e.x, e.z, 1.4, amt * 0.7, 0xffd23f); fx.sfx.block(); });
      if (crit) { fx.ring(e.x, e.z, 0.8, 0xffe66d, 0.2); if (S.syn.disco) this.aoe(e.x, e.z, 1.8, amt * 0.5, 0xff7fe0, e); }
    }
    if (e.hp <= 0) this.kill(e, o.ang ?? o.cut ?? Math.random() * 6.28);   // the top half flies the way it was hit
  }
  aoe(x, z, r, dmg, color, except) {
    this.fx.ring(x, z, r, color);
    for (const e of [...this.enemies]) if (e !== except && Math.hypot(e.x - x, e.z - z) < r + e.r) this.damage(e, dmg, { ang: Math.atan2(e.x - x, e.z - z), kb: 4, elem: true });
  }
  chain(from, dmg, n) {
    const near = this.enemies.filter(e => e !== from && !e.dead && e.spawnT <= 0 && Math.hypot(e.x - from.x, e.z - from.z) < 3.4).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z)).slice(0, n);
    for (const e of near) { this.fx.bolt({ x: from.x, y: 0.5, z: from.z }, { x: e.x, y: 0.5, z: e.z }); this.damage(e, dmg, { silent: true }); }
    if (near.length) this.fx.sfx.zap();
  }
  kill(e, cut) {
    if (e.dead) return;
    e.dead = true;
    const S = this.S, p = this.p, fx = this.fx;
    e.mesh.position.set(e.x, e.y, e.z); e.body.scale.set(1, 1, 1); e.mesh.scale.setScalar(1);
    fx.halves(e.mesh, cut, e.cap, e.boss);
    fx.puff(e.x, e.cap.y, e.z, e.boss ? 70 : 14, FLESH, e.boss ? 6 : 3.5, 0.12);
    fx.sfx.cut(); this.stop = e.boss ? 0.3 : 0.045; fx.shake = Math.max(fx.shake, e.boss ? 1 : 0.22);
    p.kills++;
    if (S.vamp && p.kills % 10 === 0) this.heal(1);
    const n = { x: Math.cos(cut), z: -Math.sin(cut) };
    if (e.T.death) e.T.death(e, this, n);
    if (S.popper) this.later(0.12, () => {
      this.aoe(e.x, e.z, 1.9, 4 + S.dmg, 0xff7fb8); fx.puff(e.x, 0.5, e.z, 18, CONFETTI, 5, 0.08); fx.sfx.pop();
      if (S.syn.fireworks) for (let i = 0; i < 6; i++) this.shot(e.x, e.z, i / 6 * Math.PI * 2 + e.seed, 8, { dmg: S.dmg * 0.6, life: 0.7 });
    });
    if (S.syn.boom && e.poison > 0) this.later(0.1, () => { this.aoe(e.x, e.z, 2.4, S.dmg * 2.5, 0xffa53c); fx.puff(e.x, 0.5, e.z, 20, [0xffa53c, 0x8fe04a], 5, 0.14); fx.sfx.pop(); fx.shake = Math.max(fx.shake, 0.4); });
    if (S.ice && e.chill > 0) for (let i = 0; i < 6; i++) this.shot(e.x, e.z, i / 6 * Math.PI * 2 + e.seed, 7, { dmg: S.dmg * 0.5, kind: 'shard', life: 0.55 });
    if (S.jar) this.zone(e.x, e.z, 0.95, 5, 'honey');
    if (!e.boss && Math.random() < 0.03 + S.luck * 0.3) this.dropHeart(e.x, e.z);
    if (!e.boss && !e.harmless && Math.random() < 0.01 * (S.sack ? 3 : 1) * (this.wears('goldcarrot') ? 2 : 1) * (this.sipped('goldjuice') ? 3 : 1)) this.dropCarrot(e.x, e.z);
    if (!e.boss && !e.harmless && Math.random() < 0.012 + S.luck * 0.04) this.drop('key', e.x, e.z);
    if (!e.boss && !e.harmless && Math.random() < 0.07 * (S.piggy ? 2 : 1) * (this.wears('luckycat') ? 2 : 1)) this.drop('coin', e.x, e.z);
    if (S.rosegarden && !e.boss && !e.harmless && Math.random() < 0.1) { const d = { ...this.dry(e.x, e.z), kind: 'heart', rose: true }; this.room.pickups.push(d); this.addThing('heart', d); }   // Rose Garden
    if (S.glitter) { const n = (e.boss ? 10 : 4) * (S.syn.party ? 2 : 1); for (let i = 0; i < n; i++) this.shot(e.x, e.z, Math.random() * 6.28, 5 + Math.random() * 2, { dmg: S.dmg * 0.5, kind: 'glitter', life: 1.8, home: true }); }
    if (this.bosses && this.bosses.includes(e)) {   // one of a pair down: the other carries on, cross
      const left = this.bosses.find(b => !b.dead);
      if (left) { this.boss = left; if (left.T.palDown) left.T.palDown(left, this); return; }
      this.boss = e;
    }
    if (e === this.boss) {
      for (let i = 0, n = (1 + (Math.random() * 2 | 0) + (this.sipped('goldjuice') ? 3 : 0)) * (S.sack ? 2 : 1); i < n; i++) this.dropCarrot(e.x + (Math.random() - 0.5) * 2, e.z + (Math.random() - 0.5) * 2);
      for (let i = 0, n = (2 + (Math.random() * 3 | 0)) * (S.piggy ? 2 : 1) * (this.wears('luckycat') ? 2 : 1); i < n; i++) this.drop('coin', e.x + (Math.random() - 0.5) * 2.4, e.z + (Math.random() - 0.5) * 2.4);
      const it = unlockFor(this.room.boss);   // beaten for the first time ever: its item turns up from now on
      if (it) {
        if (!this.owned.includes(it.id)) this.pool.splice((Math.random() * (this.pool.length + 1)) | 0, 0, it.id);
        this.hud.banner('A New Item has Surfaced...', it.name, 3.6, true, it.id); this.later(0.6, () => fx.sfx.synergy());
      }
    }
    if (e === this.boss) { this.hud.boss(null); this.boss = null; for (const o of [...this.enemies]) if (o !== e) this.kill(o, Math.random() * 6); for (const b of this.bullets) this.actors.remove(b.m); this.bullets = []; this.clearProps(); }
  }
  // something left lying in the room (it stays there if Rae leaves): heart, carrot, key, chest
  drop(kind, x, z, from, o = {}) { const d = { ...this.dry(x, z), kind, ...o }; this.room.pickups.push(d); return this.addThing(kind, d, from); }
  dropHeart(x, z) { this.drop('heart', x, z); }
  dropCarrot(x, z) { this.drop('carrot', x, z); }
  // a spot for a chest: not in front of a door (walking past it would spend the key) or in the middle
  chestSpot() {
    const doors = Object.keys(this.room.doors).map(d => ({ n: [0, -this.H / 2], s: [0, this.H / 2], w: [-this.W / 2, 0], e: [this.W / 2, 0] })[d]);
    for (let i = 0; i < 40; i++) { const s = this.randomSpot(1.5); if (Math.hypot(s.x, s.z) > 1.2 && doors.every(([x, z]) => Math.hypot(s.x - x, s.z - z) > 2.2)) return s; }
    return this.randomSpot(1.5);
  }
  // The last floor's boss is beaten: the run is won. Fireworks, a prize of carrots, then the card.
  winRun() {
    const { p, fx } = this, bonus = 20 + 2 * this.tally.rooms;
    this.won = true; tally('wins'); addCarrots(bonus); p.carrots += bonus; this.hud.carrots(save.carrots, true);
    this.later(1.2, () => { this.hud.banner('You won!', 'The frogs are beaten', 3, true, 'wincup'); fx.sfx.synergy(); });
    for (let i = 0; i < 8; i++) this.later(1 + i * 0.4, () => { const s = this.randomSpot(1); fx.puff(s.x, 1.5, s.z, 30, CONFETTI, 5, 0.1); fx.ring(s.x, s.z, 1.5, CONFETTI[i % CONFETTI.length]); fx.sfx.pop(); });
    this.later(5, async () => { this.state = 'won'; if (this.playEnding) await this.playEnding(); this.hud.win(this, bonus); });   // the ending, then the scores
  }
  // Keys: a locked door, or a chest. Without one, a little reminder (not every frame).
  noKey(sub) { if (this.hintT > 0) return false; this.hintT = 2.5; this.fx.sfx.block(); this.hud.banner('Locked', sub, 1.6, false, 'padlock'); return true; }
  unlockDoor(d) {
    const p = this.p, fx = this.fx, door = this.built.doors[d];
    if (p.keys <= 0 && !this.S.skelkey) return this.noKey('Find a key to open it');
    if (this.S.skelkey) this.hud.banner('Skeleton Key', 'Click!', 1, false, 'skelkey'); else { p.keys--; this.hud.keys(p.keys, true); }   // Skeleton Key: opens it, keeps the key
    this.room.doors[d].locked = false;
    const x = door.leaf.position.x, z = door.leaf.position.z;
    fx.sfx.pickup(); fx.puff(x, 0.6, z, 22, [0xffd23f, 0xffffff, 0xfff1a8], 3, 0.09); fx.ring(x, z, 1.2, 0xffd23f);
    const s = door.lock; door.lock = null;
    if (s) { let k = 0; this.prop(null, dt => { k += dt / 0.35; s.scale.setScalar(0.85 * (1 + k)); s.material.opacity = 1 - k; if (k >= 1) { s.parent && s.parent.remove(s); return false; } }); }
    this.hud.map(this.floor, this.room);
  }
  openChest(t) {
    const p = this.p, S = this.S, fx = this.fx, { x, z } = t.data;
    const lucky = p.keys <= 0 && !S.skelkey && this.wears('horseshoe') && this.coinFloor !== this.floorNum;   // Lucky Horseshoe: the first chest on a floor is free
    if (p.keys <= 0 && !lucky && !S.skelkey) { if (this.noKey('A key opens it')) t.wob = 0.4; return; }
    if (S.skelkey) { /* Skeleton Key: no key used */ } else if (lucky) { this.coinFloor = this.floorNum; this.hud.banner('Lucky Horseshoe!', 'This one\'s on the house', 1.6, false, 'horseshoe'); } else { p.keys--; this.hud.keys(p.keys, true); }
    t.data.opened = true; t.m.userData.glow.visible = false; tally('chests');
    fx.sfx.pickup(); this.rae.kick(3); fx.puff(x, 0.7, z, 20, [0xffd23f, 0xffffff, 0xff8a2a, 0xff5a7a], 3.5, 0.08);
    if (Math.random() < 0.04 + S.luck * 0.1) {   // now and then, an item
      const it = this.draw();
      if (it) { const s = this.dry(x + (x > 0 ? -1.4 : 1.4), z), d = { x: s.x, z: s.z, item: it }; this.room.pedestals.push(d); this.addThing('ped', d); fx.puff(s.x, 0.6, s.z, 14, CONFETTI, 3, 0.08); return; }
    }
    // a handful of pickups, flung out round the chest
    const n = 2 + ((Math.random() * 3) | 0), a0 = Math.random() * 6.28;
    for (let i = 0; i < n; i++) {
      const r = Math.random(), kind = r < 0.08 ? 'carrot' : r < 0.5 ? 'coin' : r < 0.88 ? 'heart' : 'key', a = a0 + i / n * Math.PI * 2, R = 1 + Math.random() * 0.4;   // keys only now and then
      const tx = clamp(x + Math.sin(a) * R, -this.W / 2 + 0.5, this.W / 2 - 0.5), tz = clamp(z + Math.cos(a) * R, -this.H / 2 + 0.5, this.H / 2 - 0.5);
      this.drop(kind, tx, tz, { x, z });
    }
  }
  heal(n) { if (this.wears('sunhat')) n *= 2; const p = this.p; if (p.hp >= this.S.maxHp) return false; p.hp = Math.min(this.S.maxHp, p.hp + n); this.fx.sfx.heart(); this.fx.puff(p.x, 0.9, p.z, 6, 0xff5a7a, 2, 0.07); return true; }
  hurt(n, o = {}) {
    const p = this.p, S = this.S, fx = this.fx;
    // (falling through the ice always costs half a heart, even just after a hit, and a shield can't stop it)
    if ((p.inv > 0 && !o.fall) || this.god || this.won || this.state !== 'play') return;
    if (p.shield && !o.fall) { p.shield = false; p.inv = 0.7; fx.ring(p.x, p.z, 1.3, 0x9fe8ff); fx.sfx.block(); return; }
    if (S.hanky && !o.noDodge && Math.random() < 0.33) {   // Shy Hanky: poof! somewhere quieter, and the puff goes bang
      const ox = p.x, oz = p.z; let best = null, far = -1;
      for (let i = 0; i < 12; i++) { const q = this.randomSpot(2.5), m = Math.min(9, ...this.enemies.map(e => Math.hypot(e.x - q.x, e.z - q.z))); if (m > far) { far = m; best = q; } }
      fx.puff(ox, 0.6, oz, 26, [0xb9a3ff, 0x9ff0d0, 0xffffff], 4, 0.13); fx.sfx.pop();
      p.x = best.x; p.z = best.z; p.vx = p.vz = 0; p.inv = 0.8; for (const c of this.carriers) if (c.kind === 'baby') { c.x = p.x; c.z = p.z; }
      fx.puff(p.x, 0.6, p.z, 14, [0xb9a3ff, 0x9ff0d0], 3, 0.1);
      this.later(0.15, () => this.aoe(ox, oz, 2.2, S.dmg * 3, 0xb9a3ff));
      return;
    }
    p.hp -= n * S.dmgTaken; p.inv = 1.2; fx.shake = 0.5; fx.sfx.hurt(); this.hud.hurt(); this.rae.kick(-4);
    if (S.marbles) for (let i = 0; i < 10; i++) this.shot(p.x, p.z, i / 10 * Math.PI * 2 + Math.random() * 0.3, 7 + Math.random() * 2, { dmg: S.dmg * 0.8, kind: 'marble', pierce: true, life: 1.1 });   // Bag of Marbles
    if (S.thorns) this.aoe(p.x, p.z, 3, S.dmg * 3, 0xdfe6ee);
    if (p.hp <= 0 && this.owned.includes('ginger')) {   // Gingerbread Rae: one more go, as a biscuit
      this.owned = this.owned.filter(id => id !== 'ginger'); p.ginger = true; this.recompute(true);
      p.hp = this.S.maxHp; p.inv = 2.5; fx.puff(p.x, 0.6, p.z, 40, [0xc98a55, 0xffffff, 0xff4d4d], 5, 0.13);
      this.aoe(p.x, p.z, 3.2, S.dmg * 4, 0xc98a55); this.hud.banner('Gingerbread Rae!', 'Back for more, now with icing', 2.6, true, 'ginger'); fx.sfx.synergy();
      return;
    }
    if (p.hp <= 0 && this.wears('rabbitfoot') && !this.footUsed) {   // Rabbit's Foot: once a run, saved on one heart
      this.footUsed = true; p.hp = 2; p.inv = 2; fx.puff(p.x, 0.8, p.z, 30, [0xffffff, 0xffd23f, 0xff8fc7], 4, 0.1); fx.ring(p.x, p.z, 2, 0xffd23f); fx.sfx.synergy();
      this.hud.banner("Rabbit's Foot!", 'That was lucky: hang on in there', 2.4, true, 'rabbitfoot');
      return;
    }
    if (p.hp <= 0) { p.hp = 0; this.state = 'over'; fx.sfx.gameover(); fx.puff(p.x, 0.5, p.z, 40, STUFFING, 5, 0.13); this.hud.gameOver(this); }
  }

  // ------------------------------------------------------------ arriving (floor 1)
  // A run starts with Rae drifting in from the sea on a raft; it bumps the beach and she hops off.
  arrive() {
    const R = this.raft, p = this.p;
    this.arrival = { t: 0, from: { x: R.dock.x + R.ox * 7, z: R.dock.z + R.oz * 7 } };
    p.angle = Math.atan2(-R.ox, -R.oz);   // looking at the land
    this.placeArrival(0);
  }
  placeArrival(dt) {
    const A = this.arrival, R = this.raft, p = this.p, fx = this.fx; A.t += dt;
    const SAIL = 2.4, HOP = 0.5, k = Math.min(1, A.t / SAIL), e = 1 - (1 - k) ** 3;
    const rx = A.from.x + (R.dock.x - A.from.x) * e, rz = A.from.z + (R.dock.z - A.from.z) * e;
    R.m.position.x = rx; R.m.position.z = rz;
    if (k < 1) {
      p.x = rx; p.z = rz; this.raeY = SEA_Y + 0.2 + R.m.position.y - (SEA_Y + 0.12);
      A.wake = (A.wake || 0) - dt; if (A.wake <= 0 && k < 0.9) { A.wake = 0.18; fx.ring(rx + R.ox * 0.9, rz + R.oz * 0.9, 0.8, 0xffffff, 0.7, SEA_Y + 0.02); }
      if (k > 0.97 && !A.bump) { A.bump = true; fx.sfx.block(); fx.puff(R.dock.x - R.ox * 0.8, 0, R.dock.z - R.oz * 0.8, 8, [0xffffff, 0xd9c08f], 2, 0.07); }
    } else {   // the hop ashore
      const h = Math.min(1, (A.t - SAIL) / HOP);
      p.x = R.dock.x + (R.land.x - R.dock.x) * h; p.z = R.dock.z + (R.land.z - R.dock.z) * h;
      this.raeY = (SEA_Y + 0.07) * (1 - h) + Math.sin(h * Math.PI) * 0.9;
      if (!A.hopped) { A.hopped = true; fx.sfx.door(); this.rae.kick(4); }
      if (h >= 1) { this.raeY = 0; this.arrival = null; this.settle = 1.5; fx.puff(p.x, 0.1, p.z, 10, [0xffffff, 0xd9c08f], 2, 0.07); fx.sfx.pickup(); }
    }
    for (const c of this.carriers) { c.x = p.x; c.z = p.z; }
    p.vx = p.vz = 0; p.moveSpeed = 0;
  }

  // ------------------------------------------------------------ Pip's shop
  // Now and then a shop room: Pip, a friendly purple frog, stands behind three things for sale. Step on
  // one to buy it with coins: an item, a bundle (keys, carrots, hearts), or now and then a caged rabbit
  // to set free. He watches Rae about, shows off his wares, and cheers when she buys something.
  shopRoom(room) {
    const W = this.W, H = this.H, fx = this.fx;
    // his back is to the wall opposite the door (or, with the door to the north, a side wall: he'd stand
    // in front of his wares with his back to us otherwise)
    const d = Object.keys(room.doors)[0] || 's';
    room.back = room.back || (d === 'n' ? (Math.random() < 0.5 ? 'w' : 'e') : { s: 'n', w: 'e', e: 'w' }[d]);
    const [bx, bz] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[room.back], dx = -bx, dz = -bz, E = dx ? W / 2 : H / 2;
    if (!room.wares) {   // what's for sale: made the first time she comes in
      const rnd = n => (Math.random() * n) | 0, q = new URLSearchParams(location.search);
      const BUNDLES = [{ what: 'keys', n: 2, price: 5, icon: 'keys' }, { what: 'keys', n: 1, price: 3, icon: 'key' }, { what: 'carrots', n: 3, price: 4, icon: 'carrots' }, { what: 'hearts', n: 4, price: 3, icon: 'hearts' }, { what: 'hearts', n: 2, price: 2, icon: 'heart' }];
      room.wares = [0, 1, 2].map(i => {
        const r = Math.random(), it = (i === 0 || r < 0.35) && !(i === 2 && q.has('shoprabbit')) ? this.draw() : null;
        if (it) return { kind: 'item', item: it, price: ITEM[it].boss ? 15 : ITEM[it].shop ? 13 : 10 + rnd(4) };
        if (r < 0.9 && !(i === 2 && q.has('shoprabbit'))) return { kind: 'bundle', ...BUNDLES[rnd(BUNDLES.length)] };
        return { kind: 'rabbit', rabbit: randomRabbit(), price: 15 };
      });
      if (this.wears('luckycat')) for (const w of room.wares) w.price = Math.max(1, w.price - 1);   // Lucky Cat: a coin off
      room.wares.forEach((w, i) => { const a = (i - 1) * 1.9, b = E - 3.2; w.x = -dx * b + (dx ? 0 : a); w.z = -dz * b + (dz ? 0 : a); });
    }
    if (room.wares.some(w => w.kind === 'rabbit' && !w.taken)) loadRabbits();
    for (const w of room.wares) if (!w.taken) this.addThing('ware', w);
    // Pip, at the back of the room facing the door; a striped stall behind him (when it won't hide him)
    const px = -dx * (E - 1.6), pz = -dz * (E - 1.6), face = Math.atan2(dx, dz);
    const a = new BossFrog('boss', 1.55, 'pip'); dressPip(a); const e = { mvx: 0, mvz: 0, armsUp: 0, armsFwd: 0 };
    a.group.position.set(px, 0, pz); a.group.rotation.y = face; this.actors.add(a.group);
    this.pip = { a, e, x: px, z: pz, face, gest: 1.5, g: 0, cheer: 0, hop: 0, r: 0.6 };
    {   // the stall: a counter, shelves, his sign (its awning only against the far wall: seen from above, at the side it would hide him)
      const st = makeStall({ awning: !bx, half: (dx ? H : W) / 2 }); st.position.set(px, 0, pz); st.rotation.y = face; this.actors.add(st);
      this.pip.solids = st.userData.solids;
    }
    if (!room.metPip) { room.metPip = true; this.hud.banner("Pip's Shop", room.wares.every(w => w.taken) ? 'All sold out!' : 'Psst! Got any coins?', 2.4, false, 'pip'); this.pip.cheer = 1; }
    void fx;
  }
  makeWare(w) {
    const g = new THREE.Group();
    const st = w.lab ? makeLabStand() : makeStand(); g.add(st.g); g.userData.glow = st.g.userData.glow;
    if (w.kind === 'pill') {   // a love pill, standing on her cushion
      const pill = makePill(w.col, 0.72); pill.position.y = st.top; g.add(pill); g.userData.pill = pill.userData.body; g.userData.spr = pill;
    } else if (w.kind === 'rabbit') {   // a rabbit in a little crate
      const crate = new THREE.Group(); crate.position.y = 0.44; g.add(crate);
      for (const [x, z, sx, sz] of [[0, -0.26, 0.56, 0.06], [0, 0.26, 0.56, 0.06], [-0.26, 0, 0.06, 0.56], [0.26, 0, 0.06, 0.56]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.2, sz), mat(0xd9b07a)); b.position.set(x, 0.1, z); crate.add(b); }
      const put = () => { if (g.userData.rab) crate.remove(g.userData.rab); const r = makeRabbit(w.rabbit); r.scale.setScalar(0.8); r.position.y = 0.02; crate.add(r); g.userData.rab = r; return r; };
      if (put().userData.stand) loadRabbits().then(put);
      g.userData.spr = crate;
    } else {
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture(w.kind === 'item' ? w.item : w.icon), transparent: true }));
      spr.scale.setScalar(0.9); spr.position.y = 1; g.add(spr); g.userData.spr = spr;
    }
    const tag = makeSign('coin', String(w.price)); tag.scale.set(1.2, 0.53, 1); tag.position.y = w.kind === 'rabbit' ? 1.55 : 1.7; g.add(tag);
    return g;
  }
  updateWare(t, d, i) {
    const w = t.data, p = this.p, u = t.m.userData;
    if (w.kind === 'pill') { const b = u.pill; b.position.y = Math.abs(Math.sin(t.t * 3)) * 0.1; b.rotation.z = Math.sin(t.t * 3) * 0.1; u.spr.rotation.y += wrap(Math.atan2(p.x - w.x, p.z - w.z) - u.spr.rotation.y) * 0.08; }
    else if (w.kind === 'rabbit') { const r = u.rab; if (r) { r.rotation.y += wrap(Math.atan2(p.x - w.x, p.z - w.z) - r.rotation.y) * 0.08; r.userData.body.position.y = Math.abs(Math.sin(t.t * 3)) * 0.04; } }
    else u.spr.position.y = 0.95 + Math.sin(t.t * 2.5) * 0.07;
    if (!(d < 0.5 + p.r && t.armed)) return;
    t.armed = false;   // (step off and on again to try again)
    if (p.coins < w.price) { if (this.hintT <= 0) { this.hintT = 1.5; this.fx.sfx.block(); this.hud.banner('Not enough coins', 'That\'s ' + w.price + ' coins. You have ' + p.coins, 1.6, false, 'coin'); } return; }
    if (w.kind === 'bundle' && w.what === 'hearts' && p.hp >= this.S.maxHp) { if (this.hintT <= 0) { this.hintT = 1.5; this.fx.sfx.block(); this.hud.banner('Full of stuffing', 'Come back when you\'re hurt', 1.6, false, 'heart'); } return; }
    p.coins -= w.price; this.hud.coins(p.coins, true); w.taken = true;
    this.actors.remove(t.m); this.things.splice(i, 1);
    const fx = this.fx; fx.sfx.coin(); fx.puff(w.x, 0.8, w.z, 16, CONFETTI, 3, 0.08);
    if (this.pip) { this.pip.cheer = 1; this.pip.hop = 0.01; }
    if (w.kind === 'item') this.give(w.item);
    else if (w.kind === 'pill') this.takePill(w.col, w.x, w.z);
    else if (w.kind === 'bundle') {
      if (w.what === 'keys') { p.keys += w.n; this.hud.keys(p.keys, true); fx.sfx.pickup(); }
      if (w.what === 'carrots') { addCarrots(w.n); p.carrots += w.n; this.hud.carrots(save.carrots, true); fx.sfx.pickup(); }
      if (w.what === 'hearts') this.heal(w.n);
      this.hud.banner('Thank you!', w.what === 'carrots' ? w.n + ' carrots, for the ship' : w.what === 'keys' ? w.n + ' key' + (w.n > 1 ? 's' : '') : 'Stuffing topped up', 1.6, false, w.icon);
    } else {   // a rabbit: out of the crate and home by balloon
      const r = w.rabbit; addRabbit(r); p.rabbits++;
      const m = makeRabbit(r), b = makeBalloons(); m.add(b); m.position.set(w.x, 0.4, w.z); this.actors.add(m);
      let k = 0; this.prop(null, dt => { k += dt; b.scale.setScalar(Math.min(1, k * 3)); m.position.y = 0.4 + Math.max(0, k - 0.6) ** 2 * 1.2; m.rotation.z = Math.sin(k * 2.2) * 0.12; if (m.position.y > 14) { this.actors.remove(m); return false; } });
      this.hud.banner(r.name + ' is free!', 'Off home by balloon. ' + save.rescued.length + ' rabbit' + (save.rescued.length > 1 ? 's' : '') + ' saved', 3, true, 'bunny'); this.later(0.4, () => fx.sfx.synergy());
    }
  }
  // ------------------------------------------------------------ Willow's Lab
  // Sometimes the shop room is Willow's Lab instead: Willow, a grey rabbit in a lab coat, sells three
  // love pills, cheap (1 to 3 coins), each with a random effect, good or bad, found out when you take it.
  // Now and then one of the three is the Pill Bottle item instead.
  labRoom(room) {
    const W = this.W, H = this.H;
    const d = Object.keys(room.doors)[0] || 's';
    room.back = room.back || (d === 'n' ? (Math.random() < 0.5 ? 'w' : 'e') : { s: 'n', w: 'e', e: 'w' }[d]);
    const [bx, bz] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[room.back], dx = -bx, dz = -bz, E = dx ? W / 2 : H / 2;
    if (!room.wares) {
      const bottle = this.pool.includes('pillbottle') && Math.random() < 0.3 ? (Math.random() * 3) | 0 : -1;
      room.wares = [0, 1, 2].map(i => i === bottle ? { kind: 'item', item: 'pillbottle', price: 10, lab: true } : { kind: 'pill', col: this.pillColour(), price: 1 + ((Math.random() * 3) | 0), lab: true });
      if (this.wears('luckycat')) for (const w of room.wares) w.price = Math.max(1, w.price - 1);   // Lucky Cat: a coin off
      if (bottle >= 0) this.pool = this.pool.filter(x => x !== 'pillbottle');   // (it's here now: not in a treasure room too)
      room.wares.forEach((w, i) => { const a = (i - 1) * 1.9, b = E - 3.2; w.x = -dx * b + (dx ? 0 : a); w.z = -dz * b + (dz ? 0 : a); });
    }
    loadRabbits();
    for (const w of room.wares) if (!w.taken) this.addThing('ware', w);
    const px = -dx * (E - 1.6), pz = -dz * (E - 1.6), face = Math.atan2(dx, dz);
    // Willow (her model loads in the background: put in when it has)
    const holder = new THREE.Group(); holder.position.set(px, 0, pz); holder.rotation.y = face; this.actors.add(holder);
    let wl = null; const put = () => { if (wl || this.lab !== L) return; wl = makeWillow(1.4); holder.add(wl); };
    const e = { mvx: 0, mvz: 0, armsUp: 0, armsFwd: 0 };
    const a = { group: holder, update: (dt, e) => {   // she bobs, leans in to show off her pills, and bounces when pleased
      if (!wl) return; const b = wl.userData.body, k = this.clock;
      b.scale.set(1 + Math.sin(k * 2.4) * 0.015 + e.armsUp * 0.06, 1 - Math.sin(k * 2.4) * 0.015 - e.armsUp * 0.04, 1);
      b.rotation.x = e.armsFwd * 0.25; b.rotation.z = Math.sin(k * 1.3) * 0.03;
    } };
    const L = this.lab = this.pip = { a, e, x: px, z: pz, face, gest: 1.5, g: 0, cheer: 0, hop: 0, r: 0.55 };
    if (willowReady()) put(); else loadRabbits().then(put);
    const lab = makeLab({ half: (dx ? H : W) / 2 }); lab.position.set(px, 0, pz); lab.rotation.y = face; this.actors.add(lab);
    L.solids = lab.userData.solids; L.tick = lab.userData.tick;
    if (!room.metPip) { room.metPip = true; this.hud.banner("Willow's Lab", room.wares.every(w => w.taken) ? 'All out of pills!' : 'Love pills! Only a coin or three', 2.4, false, 'willow'); L.cheer = 1; }
  }
  pillColour() { const c = Object.keys(PILLS); return c[(Math.random() * c.length) | 0]; }
  pillThing(data) { return makePill(data.col, 0.62); }
  // Take a love pill: something good (a little more often) or something bad, there and then, for the rest of the run
  takePill(col, x, z) {
    const p = this.p, P = this.pillMods, fx = this.fx;
    const good = [
      ['Heart Throb', 'One more heart', () => { P.maxHp += 2; return true; }],
      ['Warm Fuzzies', 'All your stuffing back', () => p.hp < this.S.maxHp && (p.hp = this.S.maxHp, true)],
      ['Crushing It', 'You hit harder', () => { P.dmg *= 1.15; return true; }],
      ['Head Over Heels', 'You run faster', () => { P.speed *= 1.1; return true; }],
      ['Sweet on You', 'You feel luckier', () => { P.luck += 0.08; return true; }],
      ['Heart Eyes', 'More critical hits', () => { P.crit += 0.06; return true; }],
      ['Long Distance', 'A longer sword', () => { P.len *= 1.12; return true; }],
      ['Tiny Crush', 'You shrink: harder to hit', () => { P.size *= 0.88; return true; }],
      ['Pocket Money', '4 coins!', () => { p.coins += 4; this.hud.coins(p.coins, true); return true; }],
      ['Key to My Heart', 'A key!', () => { p.keys++; this.hud.keys(p.keys, true); return true; }],
    ];
    const bad = [
      ['Heartache', 'Ouch: half a heart gone', () => p.hp > 1 && (p.hp -= 1, true)],
      ['Heartbroken', 'One heart less', () => this.S.maxHp > 2 && (P.maxHp -= 2, true)],
      ['Lovesick', 'You run slower', () => { P.speed *= 0.9; return true; }],
      ['Weak at the Knees', 'You hit softer', () => { P.dmg *= 0.88; return true; }],
      ['Butterflies', 'Your sword turns slower', () => { P.turn *= 0.85; return true; }],
      ['Short and Sweet', 'A shorter sword', () => { P.len *= 0.9; return true; }],
      ['Puppy Fat', 'You grow: easier to hit', () => { P.size *= 1.12; return true; }],
      ['Love Is Blind', 'Fewer critical hits', () => { P.crit -= 0.04; return true; }],
    ];
    const lucky = Math.random() < 0.55 + this.S.luck * 0.3, list = (lucky ? good : bad).slice().sort(() => Math.random() - 0.5);
    let fx2 = null; for (const f of list) if (f[2]()) { fx2 = f; break; }
    if (!fx2) fx2 = ['Placebo', 'Nothing happened. Hmm.', null];
    this.recompute(true);
    this.hud.hearts(p.hp, this.S.maxHp);
    this.hud.banner(fx2[0], fx2[1], 2.4, lucky && fx2[2] !== null, 'pill-' + col);
    fx.puff(x, 0.7, z, 18, lucky ? [0xff7fae, 0xffffff, PILLS[col]] : [0x8a8a9a, 0xb0b0c0, PILLS[col]], 2.6, 0.08);
    if (lucky) { fx.sfx.heart(); this.later(0.25, () => fx.sfx.synergy()); } else { fx.sfx.block(); this.rae.kick(3); }
    tally('pills');
  }
  updatePip(dt) {
    const P = this.pip; if (!P) return;
    if (P.tick) P.tick(dt);
    const p = this.p, e = P.e, a = P.a, k = this.clock;
    // he keeps an eye on Rae, and every few seconds shows off his wares
    const near = Math.hypot(p.x - P.x, p.z - P.z) < 6;
    P.gest -= dt;
    if (P.gest <= 0 && near && P.g <= 0) { P.g = 1.4; P.gest = 3 + Math.random() * 2; }
    let want = Math.atan2(p.x - P.x, p.z - P.z);
    if (P.g > 0) { P.g -= dt; const s = Math.sin((1 - P.g / 1.4) * Math.PI); e.armsFwd = s * 0.85; want = P.face + Math.sin(k * 2) * 0.5; }
    else e.armsFwd *= 0.85;
    if (P.cheer > 0) { P.cheer -= dt; e.armsUp = Math.min(1, P.cheer * 3); } else e.armsUp *= 0.85;
    if (P.hop > 0) { P.hop += dt; a.group.position.y = Math.max(0, Math.sin(P.hop * 7)) * 0.3; if (P.hop > 0.9) { P.hop = 0; a.group.position.y = 0; } }
    a.group.rotation.y += wrap(want - a.group.rotation.y) * (1 - Math.exp(-5 * dt));
    a.update(dt, e);
    // (Rae can't walk through him, or his stall: worked out in the stall's own frame)
    const c = Math.cos(P.face), s = Math.sin(P.face), wx = p.x - P.x, wz = p.z - P.z;
    let lx = wx * c - wz * s, lz = wx * s + wz * c;
    for (const o of [{ x: a.group.position.x - P.x, z: a.group.position.z - P.z, r: P.r, me: true }, ...(P.solids || [])]) {
      if (o.me) { const ox = o.x * c - o.z * s, oz = o.x * s + o.z * c, ddx = lx - ox, ddz = lz - oz, d = Math.hypot(ddx, ddz), r = o.r + p.r; if (d < r && d > 1e-4) { lx = ox + ddx / d * r; lz = oz + ddz / d * r; } continue; }
      if (o.r) { const ddx = lx - o.x, ddz = lz - o.z, d = Math.hypot(ddx, ddz), r = o.r + p.r; if (d < r && d > 1e-4) { lx = o.x + ddx / d * r; lz = o.z + ddz / d * r; } continue; }
      const ex = o.hw + p.r - Math.abs(lx - o.x), ez = o.hd + p.r - Math.abs(lz - o.z);
      if (ex > 0 && ez > 0) { if (ex < ez) lx += Math.sign(lx - o.x || 1) * ex; else lz += Math.sign(lz - o.z || 1) * ez; }
    }
    p.x = P.x + lx * c + lz * s; p.z = P.z - lx * s + lz * c;
  }

  // ------------------------------------------------------------ rabbit rooms
  // A rabbit in a cage in the middle of the room. Touch the cage and the doors shut: waves of frogs come,
  // and once the last is beaten the cage falls open and the rabbit floats home on balloons.
  rabbitRoom(room) {
    room.rabbit = room.rabbit || randomRabbit();
    const m = makeCage(), c = this.cage = { x: 0, z: 0, r: 0.82, m, t: 0 };
    this.actors.add(m);
    if (room.freed) { m.userData.lift.visible = false; c.r = 0.6; return; }
    c.rab = makeRabbit(room.rabbit); c.rab.position.y = 0.12; m.add(c.rab);
    if (c.rab.userData.stand) loadRabbits().then(() => { if (this.cage !== c || !c.rab || !c.rab.userData.stand) return; const r = makeRabbit(room.rabbit); r.position.copy(c.rab.position); r.rotation.copy(c.rab.rotation); m.remove(c.rab); c.rab = r; m.add(r); });
    if (!room.wave) this.hud.banner('Help!', room.rabbit.name + ' is stuck in a cage. Touch it to start', 2.6, true, 'cage');
  }
  startGauntlet() {
    const room = this.room, fx = this.fx;
    room.cleared = false; room.wave = 0; room.waves = chapterOf(this.floorNum) === 1 ? 3 : 4; this.waveT = 1.2;
    this.hud.banner('Gauntlet!', room.waves + ' waves of frogs. Hold on, ' + room.rabbit.name + '!', 2, true, 'gauntlet');
    fx.sfx.boss(); fx.shake = Math.max(fx.shake, 0.3);
  }
  nextWave() {
    const room = this.room, w = ++room.wave, last = w === room.waves;
    this.hud.banner('Wave ' + w + ' of ' + room.waves, last ? 'The last one!' : '', 1.4, false, 'gauntlet');
    const list = makeFormation(this.floorNum, room, w + (last ? 2 : 0));
    if (last && chapterOf(this.floorNum) === 1) list.push(Math.random() < 0.5 ? 'biggle' : 'tiggle');
    for (const t of list) { const T = TYPES[t], s = this.randomSpot(3.2); for (let k = 0; k < (T.pack || 1); k++) this.spawn(t, s.x + (k ? (Math.random() - 0.5) * 1.4 : 0), s.z + (k ? (Math.random() - 0.5) * 1.4 : 0), {}); }
    this.fx.sfx.door();
  }
  freeRabbit() {
    const room = this.room, c = this.cage, fx = this.fx, p = this.p;
    room.freed = true; addRabbit(room.rabbit); p.rabbits++;
    if (c) c.free = 0;
    const n = save.rescued.length;
    this.hud.banner(room.rabbit.name + ' is free!', 'Off home by balloon. ' + n + ' rabbit' + (n > 1 ? 's' : '') + ' saved', 3.2, true, 'bunny');
    this.later(0.4, () => fx.sfx.synergy());
    fx.puff(0, 1, 0, 30, CONFETTI, 4, 0.1);
    this.dropHeart(-1.4, 1.4); this.dropHeart(1.4, 1.4);
    if (Math.random() < 0.5) this.drop('key', 0, 1.8);
    this.hud.map(this.floor, room);
  }
  updateRabbit(dt) {
    const c = this.cage; if (!c) return;
    const { p, room, fx } = this; c.t += dt;
    const u = c.m.userData, r = c.rab;
    if (r && c.free === undefined) {   // waiting: watches Rae, hops about; panics in a fight
      const scared = !room.cleared;
      r.rotation.y += wrap(Math.atan2(p.x - c.x, p.z - c.z) - r.rotation.y) * (1 - Math.exp(-4 * dt));
      r.userData.body.position.y = Math.abs(Math.sin(c.t * (scared ? 9 : 2.5))) * (scared ? 0.1 : 0.04);
      r.userData.body.position.x = scared ? Math.sin(c.t * 37) * 0.015 : 0;
      if (!room.wave && room.cleared && Math.hypot(p.x - c.x, p.z - c.z) < c.r + p.r + 0.2) this.startGauntlet();
    }
    if (!room.cleared && room.wave < room.waves && !this.enemies.some(e => !e.dead)) { this.waveT -= dt; if (this.waveT <= 0) { this.waveT = 1.6; this.nextWave(); } }
    if (c.free !== undefined) {   // free: the bars fall open, the lid flies off, up go the balloons
      const t = c.free += dt;
      if (u.lock.visible && t > 0.05) { u.lock.visible = false; fx.puff(c.x, 0.6, c.z + 0.75, 10, 0xffc93d, 2, 0.07); fx.sfx.pop(); }
      if (u.lift.visible) {   // the cage lifts off, spinning, and is gone
        const k = Math.max(0, t - 0.15); u.lift.position.y = k * k * 9; u.lift.rotation.y = k * k * 6;
        if (t > 0.9) { u.lift.visible = false; fx.puff(c.x, u.lift.position.y + 1, c.z, 14, [0x5b3f63, 0xffffff], 3, 0.1); }
      }
      if (r) {
        if (t > 0.6 && !c.balloons) { c.balloons = makeBalloons(); r.add(c.balloons); c.balloons.scale.setScalar(0.01); fx.sfx.pop(); }
        if (c.balloons) c.balloons.scale.setScalar(Math.min(1, (t - 0.6) * 3));
        r.rotation.y += wrap(0 - r.rotation.y) * (1 - Math.exp(-3 * dt));   // turns to wave goodbye
        const up = Math.max(0, t - 1.4);
        r.position.y = 0.12 + up * up * 0.9; r.rotation.z = Math.sin(c.t * 2.2) * 0.12 * Math.min(1, up);
        r.userData.body.position.y = 0;
        if (r.position.y > 14) { c.m.remove(r); c.rab = null; }
      }
      if (t > 0.3) c.r = 0.6;
    }
  }

  // ------------------------------------------------------------ update

  update(dt) {
    const fx = this.fx;
    if (this.state !== 'play') { fx.update(dt); if (this.state === 'over') { this.rae.group.visible = false; for (const c of this.carriers) { c.sword.visible = false; c.rae.group.visible = false; } for (const m of [this.pupMesh, this.loveM, this.tongueM, this.frostM, this.kiteM, this.pinM, ...(this.soldiers || []).map(o => o.m)]) if (m) m.visible = false; } return; }
    this.rae.group.visible = true;
    if (this.trans) {
      const t = this.trans; t.t += dt;
      if (!t.done && t.t > 0.17) { t.done = true; if (t.dir === 'run') this.newRun(this.runOpts); else if (t.dir === 'down') { this.tally.floors++; this.nextFloor(); } else this.enterRoom(t.to, t.dir); this.hud.fade(false); }
      if (t.t > 0.34) this.trans = null;
      this.syncPlayer(dt * 0.2); return;
    }
    if (this.intro) { this.updateIntro(dt); return; }
    if (this.stop > 0) { this.stop -= dt; fx.update(dt * 0.15); return; }
    this.steamCd -= dt; this.clock += dt; this.hintT = (this.hintT || 0) - dt;
    for (let i = this.timers.length - 1; i >= 0; i--) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i, 1); t.fn(); } }

    if (this.built && this.built.group.userData.flies) for (const f of this.built.group.userData.flies) {   // fireflies drift and blink
      const t = this.clock * f.s + f.p; f.m.position.set(f.x + Math.sin(t) * 0.5, f.y + Math.sin(t * 1.7) * 0.15, f.z + Math.cos(t * 0.8) * 0.5); f.m.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.3));
    }
    const mist = this.built && this.built.group.userData.mist;   // the graveyard's mist drifts slowly across and wraps round
    if (mist) for (const o of mist.list) { o.x += dt * o.s; if (o.x > mist.W / 2 + 1.5) o.x -= mist.W + 3; o.m.position.x = o.x; o.m.position.z = o.z + Math.sin(this.clock * 0.3 + o.p) * 0.3; }
    if (this.raft) { const m = this.raft.m; m.position.y = SEA_Y + 0.12 + Math.sin(this.clock * 2.2) * 0.03; m.rotation.z = Math.sin(this.clock * 1.7) * 0.03; if (this.built.group.userData.sea) this.built.group.userData.sea.offset.y += dt * 0.02; }
    if (this.arrival) { this.placeArrival(dt); this.syncPlayer(dt); fx.update(dt); this.hud.hearts(this.p.hp, this.S.maxHp); return; }
    if (this.ship && this.ship.sailing) { this.sailAway(dt); this.updateShip(dt); this.syncPlayer(dt); fx.update(dt); return; }
    if (this.fall) this.updateFall(dt); else this.updatePlayer(dt);
    this.updateIce(dt);
    if (!this.ship && !this.fall) for (const c of this.carriers) this.sweep(c);   // no sword on the ship (or underwater)
    this.swooshes(dt);
    this.updateHelpers(dt);
    this.updateEnemies(dt);
    this.updateShots(dt);
    for (let i = this.props.length - 1; i >= 0; i--) { const o = this.props[i]; if (o.step(dt) === false) { this.props.splice(i, 1); if (o.m) { this.actors.remove(o.m); o.m.traverse(c => { if (c.isMesh) { c.geometry.dispose(); if (!c.material.userData.keep) c.material.dispose(); } }); } } }
    this.updateRoom(dt);
    this.updateRabbit(dt);
    this.updatePip(dt);
    if (this.ship) this.updateShip(dt);
    this.enemies = this.enemies.filter(e => !e.dead);
    this.syncPlayer(dt);
    fx.update(dt);
    this.hud.hearts(this.p.hp, this.S.maxHp);
    if (this.boss) { const bs = this.bosses || [this.boss]; const T0 = (this.bosses ? this.bosses[0] : this.boss).T; this.hud.boss(T0.name, Math.max(0, bs.reduce((a, b) => a + Math.max(0, b.dead ? 0 : b.hp), 0) / bs.reduce((a, b) => a + b.maxHp, 0)), T0.icon); }
  }

  // A boss's entrance: everything waits while the camera (js/main.js) looks the boss in the face and its
  // name card slides in. A tap skips it.
  startIntro(list) {
    this.intro = { t: 0, dur: 2.8, list };
    this.hud.intro('on', list[0].T);
  }
  updateIntro(dt) {
    const I = this.intro; I.t += dt;
    for (const e of I.list) { e.spawnT = 0; e.mesh.scale.setScalar(1); e.mesh.rotation.y = e.face = 0; e.mvx = e.mvz = 0; if (e.anim) e.anim.update(dt, e); }
    if (!I.named && I.t > 0.35) { I.named = true; this.hud.intro('named'); this.fx.sfx.boss(); }
    if (!I.out && I.t > I.dur - 0.3) { I.out = true; this.hud.intro('out'); }
    this.syncPlayer(0); this.fx.update(dt);
    // the shot is the boss's alone: Rae, her swords and her helpers step out of it
    const extra = [this.pupMesh, this.loveM, this.tongueM, this.frostM, this.kiteM, this.pinM, ...(this.soldiers || []).map(o => o.m)].filter(m => m);
    if (!I.hid) I.hid = extra.filter(m => m.visible);
    for (const m of [this.rae.group, ...this.carriers.flatMap(c => [c.sword, c.rae.group]), ...extra]) m.visible = false;
    if (I.t >= I.dur) { this.intro = null; this.hud.intro('off'); this.snapCam = true; this.p.inv = Math.max(this.p.inv, 0.6); for (const m of I.hid) m.visible = true; this.syncPlayer(0); }
  }
  skipIntro() { const I = this.intro; if (I && I.t > 0.9 && I.t < I.dur - 0.3) I.t = I.dur - 0.3; }

  updatePlayer(dt) {
    const { p, S, input, W, H, room } = this;
    const mv = input.move;
    // on ice Rae only slowly speeds up, slows down and turns: she slides
    const k = this.iceAt(p.x, p.z) ? 1 - Math.exp(-2.4 * dt) : 1;
    this.swimming = S.swim && this.wet(p.x, p.z);   // Mermaid Tail: in the water, and quicker in it
    // Wind-up Key: running winds her up, up to 60% faster; stopping lets it run down
    if (S.windup) p.wind = p.moveSpeed > 0.5 || Math.hypot(mv.x, mv.y) > 0.3 ? Math.min(1, (p.wind || 0) + dt / 2.5) : Math.max(0, (p.wind || 0) - dt * 1.5);
    const speed = S.speed * (this.swimming ? 1.35 : 1) * (S.windup ? 1 + 0.6 * p.wind : 1);
    p.vx = (p.vx || 0) + (mv.x * speed - (p.vx || 0)) * k; p.vz = (p.vz || 0) + (mv.y * speed - (p.vz || 0)) * k;
    const ox = p.x, oz = p.z;
    p.x += (p.vx + (p.kx || 0)) * dt; p.z += (p.vz + (p.kz || 0)) * dt;
    const kf = Math.exp(-(k < 1 ? 1.2 : 5) * dt); p.kx = (p.kx || 0) * kf; p.kz = (p.kz || 0) * kf;   // pushes last longer on ice
    p.moveSpeed = Math.hypot(p.vx, p.vz);
    if (p.moveSpeed > 1.6 && !this.swimming && !this.arrival) {   // little puffs of dust (or snow) from her feet as she runs
      this.dustT = (this.dustT || 0) - dt;
      if (this.dustT <= 0) { this.dustT = 0.15 + Math.random() * 0.06; const th = (this.built && this.built.theme) || {};
        this.fx.puff(p.x - p.vx * 0.05, 0.05, p.z - p.vz * 0.05, 2, th.ice ? [0xffffff, 0xdcebfa] : [0xf6eedd, th.trim || 0xd9b98a], 0.9, 0.055); }
    }
    this.collide(p, p.r, false); if (!S.swim) this.collidePonds(p, p.r);
    // walls and doorways
    const bx = W / 2 - p.r, bz = H / 2 - p.r, open = room.cleared, D = room.doors;
    const through = (d, lateral, depth) => {
      if (!open || !D[d] || Math.abs(lateral) >= 0.5) return false;
      if (D[d].locked) { this.unlockDoor(d); return false; }   // a key opens it (if she has one)
      if (depth > 0.35) this.leave(d);
      return true;
    };
    if (p.z < -bz && !through('n', p.x, -p.z - H / 2)) p.z = -bz;
    if (p.z > bz && !through('s', p.x, p.z - H / 2)) p.z = bz;
    if (p.x < -bx && !through('w', p.z, -p.x - W / 2)) p.x = -bx;
    if (p.x > bx && !through('e', p.z, p.x - W / 2)) p.x = bx;
    const sh = this.ship;
    if (sh) {   // on the ship: the rail all round, and the wheel's stand
      p.z = clamp(p.z, sh.z0 + 0.9, sh.z1 - 1.2); const w = Math.max(0, sh.width(p.z) - p.r - 0.1); p.x = clamp(p.x, -w, w);
      this.collideDeck(p);
    }
    if (dt > 0 && k < 1) { p.vx = (p.x - ox) / dt - p.kx; p.vz = (p.z - oz) / dt - p.kz; }   // on ice, bumping into something stops the slide

    // aim
    const aim = input.aim;
    let target = null;
    if (aim.active) target = Math.atan2(aim.x, aim.y);
    else if (input.mouse.active) { const g = this.groundAt(input.mouse.x, input.mouse.y); if (g) target = Math.atan2(g.x - p.x, g.z - p.z); }
    const before = p.angle;
    if (target !== null) { p.angle += wrap(target - p.angle) * (1 - Math.exp(-S.turn * dt)); p.aimed = 0.25; }
    else { p.aimed -= dt; if (S.spin && p.aimed <= 0) p.angle += S.spin * dt; }
    p.angle = wrap(p.angle);
    p.angVel = wrap(p.angle - before) / Math.max(dt, 1e-4);
    p.inv -= dt;
  }

  leave(d) {
    if (this.trans) return;
    this.trans = { t: 0, dir: d, to: d === 'down' ? null : this.room.doors[d] };
    this.hud.fade(true); if (d === 'down') this.fx.sfx.fall(); else this.fx.sfx.door();
  }

  // A soft white streak behind each of Rae's blades when she swings fast (fades out in a moment, and
  // towards the hilt). One ribbon per blade, made from where the blade was over the last few frames.
  swooshes(dt) {
    const c = this.carriers[0], S = this.S, p = this.p, N = 9;
    const R = this.swooshR || (this.swooshR = []);
    const on = c && !this.ship && !this.fall && this.state === 'play' && c.sword && c.sword.visible !== false;
    const speed = Math.abs(p.angVel || 0), k = Math.min(1, Math.max(0, (speed - 3) / 8));
    const blades = on ? S.blades.slice(0, 4) : [];
    while (R.length < blades.length) {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(N * 2 * 3), col = new Float32Array(N * 2 * 4), idx = [];
      for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m); R.push({ m, hist: [] });
    }
    R.forEach((r, bi) => {
      const b = blades[bi];
      r.m.visible = !!b;
      if (!b) { r.hist.length = 0; return; }
      const len = S.len * S.swordSize * b.len * c.lenMult, s0 = 0.1 * c.size + len * 0.45, s1 = 0.4 * c.size + len, a = p.angle + b.off + c.angOff;
      r.hist.unshift({ ix: c.x + Math.sin(a) * s0, iz: c.z + Math.cos(a) * s0, ex: c.x + Math.sin(a) * s1, ez: c.z + Math.cos(a) * s1, y: (c.h || 0.45) + 0.02, k });
      if (r.hist.length > N) r.hist.length = N;
      const P = r.m.geometry.attributes.position.array, C = r.m.geometry.attributes.color.array;
      for (let i = 0; i < N; i++) {
        const h = r.hist[Math.min(i, r.hist.length - 1)], fade = (1 - i / (N - 1)) * h.k * 0.6;
        P.set([h.ix, h.y, h.iz, h.ex, h.y, h.ez], i * 6);
        C.set([1, 0.93, 0.96, 0, 1, 1, 1, fade], i * 8);
      }
      r.m.geometry.attributes.position.needsUpdate = true; r.m.geometry.attributes.color.needsUpdate = true;
    });
  }

  // every blade of one carrier against every enemy and every enemy shot
  sweep(c) {
    const { S, p } = this;
    const a1 = p.angle, a0 = c.prev ?? a1; c.prev = a1;
    const d = wrap(a1 - a0), steps = Math.min(5, 1 + Math.floor(Math.abs(d) / 0.22));
    const power = (S.crown && p.hp >= S.maxHp ? 1.7 : 1) * (S.dizzy ? 1 + Math.min(Math.abs(p.angVel), 14) / 14 * 1.6 : 1) * c.dmgMult * (S.sack ? 1 + 0.04 * p.carrots : 1);
    const swing = clamp(p.angVel * 0.08, -1.1, 1.1);
    c.tips.length = 0;
    for (const b of S.blades) {
      const len = S.len * S.swordSize * b.len * c.lenMult, s0 = 0.1 * c.size, s1 = 0.4 * c.size + len;
      for (let k = 1; k <= steps; k++) {
        const a = a0 + d * k / steps + b.off + c.angOff, sx = Math.sin(a), cz = Math.cos(a);
        const ax = c.x + sx * s0, az = c.z + cz * s0, ex = c.x + sx * s1, ez = c.z + cz * s1;
        for (const e of this.enemies) {
          if (e.cd > 0 || e.dead || e.spawnT > 0) continue;
          if (segDist(e.x, e.z, ax, az, ex, ez) > e.r + S.width / 2) continue;
          e.cd = S.hitCd;
          this.damage(e, S.dmg * b.dmg * power, { ang: a + swing, cut: a, kb: S.kb, proc: true, elem: true });
        }
        for (let i = this.bullets.length - 1; i >= 0; i--) {
          const bl = this.bullets[i];
          if (segDist(bl.x, bl.z, ax, az, ex, ez) > bl.r + S.width / 2 + 0.06) continue;
          this.actors.remove(bl.m); this.bullets.splice(i, 1); this.fx.sfx.block(); this.popped(bl);
          this.fx.puff(bl.x, 0.4, bl.z, 3, 0xff8fb0, 2, 0.06);
          if (S.mirror) this.shot(bl.x, bl.z, a, 9, { dmg: S.dmg * 1.5, kind: 'bounce' });
        }
        if (k === steps) c.tips.push({ x: ex, z: ez, a, dmg: b.dmg * c.dmgMult });
      }
    }
  }

  updateHelpers(dt) {
    const { S, p, fx } = this;
    // Baby Bun trots after Rae
    const baby = this.carriers.find(c => c.kind === 'baby');
    this.carriers[0].x = p.x; this.carriers[0].z = p.z;
    // Evil Twin (and her bun): the mirror image of Rae through the middle of the room
    for (const c of this.carriers) {
      if (c.kind === 'shadow') { c.x = clamp(-p.x, -this.W / 2 + p.r, this.W / 2 - p.r); c.z = clamp(-p.z, -this.H / 2 + p.r, this.H / 2 - p.r); }
      if (c.kind === 'shadowbaby' && baby) { c.x = -baby.x; c.z = -baby.z; c.speed = baby.speed; }
    }
    this.updateExtras(dt);
    this.updateToys(dt);
    if (baby) {
      const tx = p.x - Math.sin(p.angle + 2.4) * 0.9, tz = p.z - Math.cos(p.angle + 2.4) * 0.9;
      const dx = tx - baby.x, dz = tz - baby.z, d = Math.hypot(dx, dz), sp = Math.min(d * 5, S.speed * 1.3);
      baby.speed = d > 0.05 ? sp : 0;
      if (d > 0.05) { baby.x += dx / d * sp * dt; baby.z += dz / d * sp * dt; }
    }
    // stars from the sword tips
    if (S.beam) {
      p.beamT -= dt;
      if (p.beamT <= 0 && this.enemies.length) {
        p.beamT = 0.8;
        for (const c of this.carriers) for (const t of c.tips) {
          if (S.syn.cannon) this.shot(t.x, t.z, t.a, 8, { dmg: S.dmg * 1.3 * t.dmg, kind: 'carrot', pierce: true, life: 2 });
          else this.shot(t.x, t.z, t.a, 9, { dmg: S.dmg * 0.6 * t.dmg });
        }
      }
    }
    // magic trail
    if (S.trail) { p.trailT -= dt; if (p.trailT <= 0 && this.enemies.length) { p.trailT = 0.07; for (const t of this.carriers[0].tips) this.zone(t.x, t.z, 0.32, 1.3, 'trail'); } }
    // bees
    this.beeA = (this.beeA || 0) + dt * 3.2;
    this.bees.forEach((b, i) => {
      const a = this.beeA + i / this.bees.length * Math.PI * 2, R = 1.25 + 0.2 * Math.sin(this.beeA * 0.7 + i);
      const x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R;
      b.position.set(x, 0.5 + Math.sin(this.beeA * 3 + i) * 0.06, z); b.rotation.y = a + Math.PI / 2;
      for (const e of this.enemies) if (e.cdB <= 0 && Math.hypot(e.x - x, e.z - z) < e.r + 0.2) { e.cdB = 0.4; this.damage(e, S.dmg * 0.5, { ang: a + Math.PI / 2, kb: 2, elem: true }); if (S.zap) this.chain(e, S.dmg * 0.3, 1); }
      for (let j = this.bullets.length - 1; j >= 0; j--) { const bl = this.bullets[j]; if (Math.hypot(bl.x - x, bl.z - z) < 0.35) { this.actors.remove(bl.m); this.bullets.splice(j, 1); this.popped(bl); } }
    });
    // cloud
    if (this.cloud) {
      const c = this.cloud; c.position.lerp(new THREE.Vector3(p.x + 0.5, 1.5 * Math.max(1, S.size), p.z - 0.4), 1 - Math.exp(-4 * dt));
      p.cloudT -= dt;
      if (p.cloudT <= 0) {
        const live = this.enemies.filter(e => e.spawnT <= 0);
        if (live.length) {
          p.cloudT = S.syn.storm ? 0.55 : 1.7;
          const e = live[(Math.random() * live.length) | 0];
          fx.bolt(c.position, { x: e.x, y: 0.4, z: e.z }, S.syn.storm ? 0xfff04a : 0xbfe9ff); fx.sfx.zap();
          this.damage(e, S.dmg * 1.3, { elem: true, silent: true });
          if (S.syn.storm) this.chain(e, S.dmg * 0.6, 2);
        }
      }
    }
  }

  // the drinks from the Juice Bar, for this run
  boostStats(S) {
    const P = this.pillMods;
    if (P) { S.maxHp = Math.max(2, Math.min(20, S.maxHp + P.maxHp)); S.dmg *= P.dmg; S.speed *= P.speed; S.luck += P.luck; S.crit = Math.max(0, S.crit + P.crit); S.len *= P.len; S.size *= P.size; S.turn *= P.turn; }
    const d = id => this.sipped(id);
    if (d('juice')) S.maxHp = Math.min(20, S.maxHp + 2);
    if (d('smoothie')) { S.speed *= 1.12; S.dmg *= 1.15; }
    if (d('lemonade')) { S.luck += 0.15; S.crit += 0.05; }
    if (d('cocoa')) S.warm = true;
    if (d('milkshake')) { S.len *= 1.15; S.dmg *= 1.08; }
    if (d('icedtea')) S.turn *= 1.25;
    if (d('slushie')) { S.maxHp = Math.min(20, S.maxHp + 2); S.speed *= 1.06; S.dmg *= 1.08; S.luck += 0.06; }
    if (this.wears('teddy')) S.maxHp = Math.min(20, S.maxHp + 2);   // (and a trinket: the Teddy Bear)
  }
  // the Toy Workshop's toys
  updateToys(dt) {
    const { S, p, fx } = this;
    const live = this.enemies.filter(e => !e.dead && e.spawnT <= 0 && !e.hidden);
    const nearest = (x, z, max = 99) => { let b = null, bd = max; for (const e of live) { const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < bd) { bd = d; b = e; } } return b; };
    // Coconut Shy: a coconut lobbed at the nearest frog every few seconds; it lands with a bonk
    if (S.coconut) {
      this.cocoT = (this.cocoT ?? 1.5) - dt;
      const e = this.cocoT <= 0 && nearest(p.x, p.z, 7);
      if (e) {
        this.cocoT = 2.6;
        const tx = e.x + (e.mvx || 0) * 0.3, tz = e.z + (e.mvz || 0) * 0.3, x0 = p.x, z0 = p.z, c = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(0x6b4a2b, { roughness: 1 }));
        let k = 0; fx.sfx.whoosh();
        this.prop(c, dt => {
          k += dt / 0.6; const q = Math.min(1, k);
          c.position.set(x0 + (tx - x0) * q, 0.6 + Math.sin(Math.PI * q) * 1.8, z0 + (tz - z0) * q); c.rotation.x += dt * 9;
          if (q < 1) return true;
          this.aoe(tx, tz, 1.1, S.dmg * 2.2, 0xfff6e8); fx.puff(tx, 0.3, tz, 12, [0xffffff, 0x6b4a2b], 3, 0.08); fx.sfx.pop();
          return false;
        });
      }
    }
    // Grabby Hand: a zombie hand bursts up under the nearest frog, holds it still and squeezes
    if (S.zhand) {
      this.zhandT = (this.zhandT ?? 1.5) - dt;
      const e = this.zhandT <= 0 && nearest(p.x, p.z, 6);
      if (e) {
        this.zhandT = 2.6; e.slowT = 1.4; e.kx = e.kz = 0;
        const h = new THREE.Group(), skin = mat(0x8fae7a, { roughness: 0.8 }), palm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), skin);
        palm.scale.set(1, 1.3, 0.6); h.add(palm);
        for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 6), skin); f.position.set((i - 1.5) * 0.065, 0.24, 0); f.rotation.z = (i - 1.5) * -0.12; h.add(f); }
        const dirt = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16).rotateX(-Math.PI / 2), mat(0x6b5340, { roughness: 1 })); dirt.position.y = 0.02;
        const g = new THREE.Group(); g.add(h, dirt); g.position.set(e.x, 0, e.z); fx.puff(e.x, 0.2, e.z, 10, [0x6b5340, 0x8a6f4f], 2.5, 0.08);
        let k = 0, hit = false;
        this.prop(g, dt => {
          k += dt; g.position.set(e.x, 0, e.z); h.position.y = Math.min(1, k / 0.15) * 0.25 - Math.max(0, k - 0.9) * 2; h.scale.setScalar(k > 0.3 && k < 0.8 ? 1 + Math.sin(k * 30) * 0.06 : 1);
          if (!hit && k > 0.3) { hit = true; if (!e.dead) this.damage(e, S.dmg * 1.8, {}); }
          return k < 1.05 && !(e.dead && k > 0.4);
        });
      }
    }
    // Little Love Ghost: floats by Rae, and every so often blows a heart that chases the nearest frog
    if (S.ghosthug) {
      if (!this.loveM && frogModel('loveghost')) { this.loveM = makeFrog('loveghost', 0.42, null); this.loveM.material.transparent = true; this.loveM.material.opacity = 0.85; }
      if (this.loveM && !this.loveM.parent) this.scene.add(this.loveM);
      if (this.loveM) {
        const L = this.loveM; L.visible = true; L.position.set(p.x - 0.65, 0.75 + Math.sin(this.clock * 2.4) * 0.1, p.z + 0.25); L.rotation.y = Math.sin(this.clock) * 0.3;
        this.kissT = (this.kissT ?? 1) - dt;
        const e = this.kissT <= 0 && nearest(L.position.x, L.position.z, 6);
        if (e) { this.kissT = 1.5; this.shot(L.position.x, L.position.z, Math.atan2(e.x - L.position.x, e.z - L.position.z), 6, { dmg: S.dmg * 0.9, home: true, kind: 'heart', life: 1.8 }); fx.sfx.pop(); }
      }
    }
    // Big Grin: a fright for every frog near her (bosses just flinch)
    if (S.grin) {
      this.grinT = (this.grinT ?? 3) - dt;
      if (this.grinT <= 0 && nearest(p.x, p.z, 2.6)) {
        this.grinT = 3.6; fx.ring(p.x, p.z, 2.6, 0xb36bff); fx.puff(p.x, 1.2, p.z, 10, [0xb36bff, 0xffffff], 2, 0.08);
        for (const e of live) if (Math.hypot(e.x - p.x, e.z - p.z) < 2.6 + e.r) { if (!e.boss) e.muddle = 1.8; this.damage(e, S.dmg * 0.7, { ang: Math.atan2(e.x - p.x, e.z - p.z), kb: 5 }); }
      }
    }
    // Banana Peels: dropped as she runs; a frog that steps on one skids off and falls over
    if (S.peel) {
      this.peels = this.peels || [];
      this.peelT = (this.peelT ?? 2) - dt;
      if (this.peelT <= 0 && p.moveSpeed > 1 && live.length) {
        this.peelT = 2.2;
        const m = new THREE.Group(), y = mat(0xffe14d);
        for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), y); l.scale.set(0.6, 0.25, 1.4); l.position.set(Math.sin(i * 2.1) * 0.08, 0.03, Math.cos(i * 2.1) * 0.08); l.rotation.y = i * 2.1; m.add(l); }
        m.position.set(p.x, 0, p.z); m.rotation.y = Math.random() * 6;
        const P = { x: p.x, z: p.z, t: 0 }; this.peels.push(P);
        this.prop(m, dt => {
          P.t += dt; if (P.t > 9 || P.used) { this.peels.splice(this.peels.indexOf(P), 1); return false; }
          for (const e of this.enemies) {
            if (e.dead || e.flying || e.air || e.hidden || Math.hypot(e.x - P.x, e.z - P.z) > e.r * 0.7 + 0.25) continue;
            P.used = true; const a = Math.atan2(e.mvx || Math.random() - 0.5, e.mvz || Math.random() - 0.5);
            if (!e.boss && !e.T.heavy) { e.kx = Math.sin(a) * 10; e.kz = Math.cos(a) * 10; e.slowT = 1.2; }
            this.damage(e, S.dmg * (e.boss ? 1 : 1.6), {}); fx.puff(P.x, 0.2, P.z, 8, [0xffe14d, 0xffffff], 2.5, 0.07); fx.sfx.squeak();
            break;
          }
        });
      }
    }
    // Kite: flies along behind Rae; its string cuts frogs
    if (this.kiteM && S.kite) {
      const K = this.kite || (this.kite = { x: p.x, z: p.z + 2 });
      const back = p.moveSpeed > 0.5 ? Math.atan2(-(p.vx || 0), -(p.vz || 0)) : Math.atan2(K.x - p.x, K.z - p.z);
      const tx = p.x + Math.sin(back) * 2.4, tz = p.z + Math.cos(back) * 2.4, k = 1 - Math.exp(-2.5 * dt);
      K.x += (tx - K.x) * k; K.z += (tz - K.z) * k;
      const y = 1.7 + Math.sin(this.clock * 2) * 0.15, u = this.kiteM.userData;
      this.kiteM.position.set(K.x, y, K.z); u.k.rotation.z = Math.sin(this.clock * 3) * 0.25; u.k.rotation.y = Math.atan2(p.x - K.x, p.z - K.z);
      const hx = p.x - K.x, hy = 0.45 * S.size - y, hz = p.z - K.z, len = Math.hypot(hx, hy, hz);
      u.string.scale.set(1, 1, len); u.string.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(hx, hy, hz).normalize());   // (the kite's group never turns)
      for (const e of live) if ((e.cdK = (e.cdK || 0) - dt) <= 0 && segDist(e.x, e.z, p.x, p.z, K.x, K.z) < e.r + 0.1 && Math.hypot(e.x - p.x, e.z - p.z) > p.r) {
        e.cdK = 0.35; this.damage(e, S.dmg * 0.6, { elem: true, silent: true }); fx.puff(e.x, 0.4, e.z, 2, FLESH, 1.5, 0.06);
        if (S.syn.stormkite) { fx.bolt({ x: K.x, y, z: K.z }, { x: e.x, y: 0.4, z: e.z }, 0xfff04a); this.chain(e, S.dmg * 0.5, 2); }
      }
    }
    // Water Pistol: a squirt at the nearest frog every second; soggy frogs slow down
    if (S.squirt) {
      this.squirtT = (this.squirtT ?? 0.8) - dt;
      const e = this.squirtT <= 0 && nearest(p.x, p.z, 6);
      if (e) { this.squirtT = 0.9; const a = Math.atan2(e.x - p.x, e.z - p.z); this.shot(p.x + Math.sin(a) * 0.3, p.z + Math.cos(a) * 0.3, a, 11, { dmg: S.dmg * 0.45, kind: 'water', life: 0.7, slow: 1.3 }); fx.sfx.plop(); }
    }
    // Toy Drum: BOOM, every few seconds, when a frog is close: a ring that hurts and knocks back
    if (S.drum) {
      this.drumT = (this.drumT ?? 2) - dt;
      if (this.drumT <= 0 && nearest(p.x, p.z, 2.2)) {
        this.drumT = 3; fx.ring(p.x, p.z, 2.6, 0xff5a7a); fx.ring(p.x, p.z, 1.8, 0xffd23f); fx.shake = Math.max(fx.shake, 0.25); fx.sfx.pop();
        for (const e of live) if (Math.hypot(e.x - p.x, e.z - p.z) < 2.6 + e.r) this.damage(e, S.dmg * 1.2, { ang: Math.atan2(e.x - p.x, e.z - p.z), kb: e.boss ? 2 : 9 });
      }
    }
    // Bubble Wand: a slow bubble floats off now and then, drifts after a frog and pops on it
    if (S.bubbles) {
      this.wandT = (this.wandT ?? 1) - dt;
      if (this.wandT <= 0 && live.length) { this.wandT = 1.2; const e = nearest(p.x, p.z), a = e ? Math.atan2(e.x - p.x, e.z - p.z) + (Math.random() - 0.5) : Math.random() * 6; this.shot(p.x, p.z, a, 2.6, { dmg: S.dmg * 1.1, kind: 'bubble', home: true, life: 4 }); }
    }
    // Jack-in-the-Box: springs up under a frog: BOING, and it comes down hard
    if (S.jackbox) {
      this.jackT = (this.jackT ?? 1.5) - dt;
      const e = this.jackT <= 0 && nearest(p.x, p.z, 6.5);
      if (e) {
        this.jackT = 2.8; const g = makeJackBox(), u = g.userData; g.position.set(e.x, 0, e.z); fx.puff(e.x, 0.2, e.z, 8, CONFETTI, 2, 0.07);
        let k = 0, hit = false;
        this.prop(g, dt => {
          k += dt; const pop = clamp((k - 0.25) / 0.12, 0, 1); u.lid.rotation.x = -pop * 2; u.jack.position.y = 0.1 + pop * (0.55 + Math.sin(k * 30) * 0.06 * (1 - Math.min(1, (k - 0.37) * 3)));
          if (!hit && k > 0.3) { hit = true; if (!e.dead) { this.damage(e, S.dmg * 2.2, {}); if (!e.boss && !e.T.heavy) { e.slowT = Math.max(e.slowT || 0, 1); e.sq = 0.4; } } fx.sfx.squeak(); }
          g.scale.setScalar(k > 0.9 ? Math.max(0.01, 1 - (k - 0.9) * 5) : Math.min(1, k * 8));
          return k < 1.1;
        });
      }
    }
    // Spinning Top: whizzes round the room on its own, bouncing off the walls, cutting frogs
    if (S.spintop) {
      if (!this.topM) { this.topM = makeTop(); this.scene.add(this.topM); }
      const T = this.top && this.top.room === this.room ? this.top : (this.top = { room: this.room, x: p.x, z: p.z, vx: 3.2, vz: 2.4 });
      const sp = live.length ? 1 : 0.4; T.x += T.vx * sp * dt; T.z += T.vz * sp * dt;
      const bx = this.W / 2 - 0.6, bz = this.H / 2 - 0.6;
      if (Math.abs(T.x) > bx) { T.x = Math.sign(T.x) * bx; T.vx *= -1; } if (Math.abs(T.z) > bz) { T.z = Math.sign(T.z) * bz; T.vz *= -1; }
      if (this.blocked(T.x, T.z, 0.2)) { T.vx *= -1; T.vz *= -1; T.x += T.vx * dt * 2; T.z += T.vz * dt * 2; }
      this.topM.visible = true; this.topM.position.set(T.x, 0, T.z); this.topM.userData.spin.rotation.y += dt * 25; this.topM.userData.spin.rotation.z = Math.sin(this.clock * 3) * 0.12;
      for (const e of live) if ((e.cdTop = (e.cdTop || 0) - dt) <= 0 && Math.hypot(e.x - T.x, e.z - T.z) < e.r + 0.3) { e.cdTop = 0.4; this.damage(e, S.dmg * 0.8, { ang: Math.atan2(e.x - T.x, e.z - T.z), kb: 3, elem: true }); fx.puff(T.x, 0.3, T.z, 3, CONFETTI, 2, 0.05); }
    } else if (this.topM) this.topM.visible = false;
    // Paper Plane: thrown every few seconds; it loops about and homes in on a frog
    if (S.plane) {
      this.planeT = (this.planeT ?? 1.5) - dt;
      if (this.planeT <= 0 && live.length) { this.planeT = 2.2; this.shot(p.x, p.z, p.angle + Math.PI * (Math.random() < 0.5 ? 0.5 : -0.5), 6, { dmg: S.dmg * 1.6, kind: 'plane', home: true, life: 3 }); fx.sfx.whoosh(); }
    }
    // Toy Soldier: marches beside Rae and fires peas
    for (const o of this.soldiers || []) {
      const tx = p.x + Math.sin(p.angle + o.side * 1.9) * 1, tz = p.z + Math.cos(p.angle + o.side * 1.9) * 1;
      const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), sp = Math.min(d * 5, S.speed * 1.4);
      if (d > 0.05) { o.x += dx / d * sp * dt; o.z += dz / d * sp * dt; }
      o.t -= dt;
      const e = nearest(o.x, o.z, 7);
      if (e) o.face = Math.atan2(e.x - o.x, e.z - o.z); else if (sp > 0.3) o.face = Math.atan2(dx, dz);
      if (e && o.t <= 0) { o.t = 1.1; this.shot(o.x, o.z, o.face, 10, { dmg: S.dmg * 0.7, kind: 'pea', life: 0.9 }); fx.sfx.shoot(); o.recoil = 0.12; }
      o.recoil = Math.max(0, (o.recoil || 0) - dt);
      const u = o.m.userData, walk = sp > 0.3 ? Math.sin(this.clock * 16) : 0;
      o.m.visible = true; o.m.position.set(o.x, 0, o.z); o.m.rotation.y += wrap(o.face - o.m.rotation.y) * (1 - Math.exp(-10 * dt));
      u.legs[0].rotation.x = walk * 0.5; u.legs[1].rotation.x = -walk * 0.5; u.body.position.y = Math.abs(walk) * 0.03; u.body.position.z = -o.recoil * 0.4;
    }
    // Pinwheel: spins over Rae's shoulder, faster when she runs
    if (this.pinM && S.pinwheel) { const u = this.pinM.userData; this.pinM.position.set(p.x + 0.3 * S.size, 1.15 * S.size, p.z - 0.1); u.w.rotation.z -= dt * (4 + p.moveSpeed * 2); u.ring.position.set(p.x, 0.04, p.z); u.ring.rotation.y += dt * 0.5; }
    // Boomerang: thrown at the nearest frog every 1.6 seconds; out and back, cutting both ways
    if (S.boomerang) {
      p.boomT = (p.boomT ?? 1) - dt;
      if (p.boomT <= 0 && !this.boom) {
        const e = nearest(p.x, p.z, 8);
        if (!e) p.boomT = 0.3;
        else {
          p.boomT = 1.6; fx.sfx.whoosh();
          const a = Math.atan2(e.x - p.x, e.z - p.z), B = this.boom = { x: p.x, z: p.z, a, t: 0, hit: new Set(), back: false };
          const m = makeBoomerang(); m.position.set(p.x, 0.5, p.z);
          this.prop(m, step => {
            if (this.boom !== B) return false;
            B.t += step; m.rotation.y += step * 18;
            if (!B.back) { const k = Math.min(1, B.t / 0.45), r = 4.6 * (1 - (1 - k) ** 2); B.x = B.ox + Math.sin(a) * r; B.z = B.oz + Math.cos(a) * r; if (k >= 1) { B.back = true; B.hit.clear(); } }
            else { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz), v = Math.min(d, step * 11); B.x += dx / d * v; B.z += dz / d * v; if (d < 0.4) { this.boom = null; return false; } }
            m.position.set(B.x, 0.5, B.z);
            for (const f of this.enemies) if (!f.dead && f.spawnT <= 0 && !f.hidden && !B.hit.has(f) && Math.hypot(f.x - B.x, f.z - B.z) < f.r + 0.3) { B.hit.add(f); this.damage(f, S.dmg * 1.1, { ang: Math.atan2(f.x - B.x, f.z - B.z), kb: 3, elem: true }); }
            for (let j = this.bullets.length - 1; j >= 0; j--) { const bl = this.bullets[j]; if (Math.hypot(bl.x - B.x, bl.z - B.z) < 0.35) { this.actors.remove(bl.m); this.bullets.splice(j, 1); } }
          });
          B.ox = p.x; B.oz = p.z;
        }
      }
    }
  }

  // the boss items that do something every frame
  updateExtras(dt) {
    const { S, p, fx } = this;
    const live = this.enemies.filter(e => !e.dead && e.spawnT <= 0 && !e.hidden);
    const nearest = (x, z, max = 99) => { let b = null, bd = max; for (const e of live) { const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < bd) { bd = d; b = e; } } return b; };
    // Tie-Dye Shirt: fire, ice, sour, zap, a second each
    if (S.tiedye) {
      const ph = Math.floor(this.clock) % 4;
      if (ph !== this.tdPhase) {
        this.tdPhase = ph; const col = [0xff5a1e, 0x6fd3ff, 0x8fe04a, 0xfff04a][ph];
        this.elemCol = new THREE.Color(col);
        for (const c of this.carriers) c.sword.traverse(o => { if (o.isMesh && o.material.emissive) { o.material.emissive.setHex(col); o.material.emissiveIntensity = 0.6; } });
      }
    }
    const moving = p.moveSpeed > 0.5;
    // Triple Espresso: hot coffee spilt everywhere. Rainbow Road: a rainbow behind Rae.
    p.spillT = (p.spillT || 0) - dt;
    if (moving && p.spillT <= 0 && (S.espresso || S.rainbow)) {
      p.spillT = 0.12;
      if (S.espresso && Math.random() < 0.5) this.zone(p.x + (Math.random() - 0.5) * 0.3, p.z + (Math.random() - 0.5) * 0.3, 0.3, 2.2, 'coffee');
      if (S.rainbow) this.zone(p.x, p.z, 0.42, 2.6, 'rainbow');
    }
    // Mermaid Tail: ripples, and bubbles from the sword while swimming
    if (this.swimming) {
      p.ripT = (p.ripT || 0) - dt; if (p.ripT <= 0) { p.ripT = 0.35; fx.ring(p.x, p.z, 0.6, 0xe8fbff, 0.5); }
      p.bubT = (p.bubT || 0) - dt;
      if (p.bubT <= 0 && live.length) { p.bubT = 0.45; for (const t of this.carriers[0].tips) this.shot(t.x, t.z, t.a, 6.5, { dmg: S.dmg * 0.8, kind: 'bubble', life: 1.5 }); }
    }
    // Frost Bite: a ring of cold round Rae; frogs in it freeze solid, bosses just slow down
    if (this.frostM) this.frostM.position.set(p.x, 0.03, p.z);
    if (S.frost) for (const e of this.enemies) {
      if (e.dead || e.frozen || e.spawnT > 0) continue;
      if (Math.hypot(e.x - p.x, e.z - p.z) < 2 + e.r * 0.5 && !e.hidden && !e.air && !e.harmless) {   // not one hiding (in snow, underwater): it'd never come out
        if (e.T.boss) { e.chill = Math.max(e.chill, 0.25); continue; }
        e.frost = (e.frost || 0) + dt * (S.syn.deepfreeze ? 2 : 1);
        if (e.frost > 1.8) { e.frozen = true; e.mvx = e.mvz = 0; fx.puff(e.x, e.cap.y, e.z, 10, [0xffffff, 0xbfefff], 2, 0.08); fx.sfx.block(); }
      } else e.frost = Math.max(0, (e.frost || 0) - dt * 0.6);
    }
    // Frog Tongue: snaps at the nearest frog, pulls it in, swallows little ones
    const tg = this.tongueM;
    if (S.tongue) {
      p.tongueT = (p.tongueT ?? 1) - dt;
      if (!this.tongue && p.tongueT <= 0) { const e = nearest(p.x, p.z, 5.5); if (e) { this.tongue = { e, t: 0 }; p.tongueT = 1.4; fx.sfx.pop(); } else p.tongueT = 0.3; }
      const T = this.tongue;
      if (T) {
        T.t += dt; const e = T.e, out = Math.min(1, T.t / 0.12), back = T.t > 0.12;
        if (back && !T.hit) {
          T.hit = true;
          const small = !e.T.boss && !e.dead && e.r <= 0.36 && e.hp <= S.dmg * 3;
          if (small) { T.gulp = true; } else if (!e.dead) { const a = Math.atan2(p.x - e.x, p.z - e.z), k = e.T.boss ? 3 : 14; e.kx += Math.sin(a) * k; e.kz += Math.cos(a) * k; this.damage(e, S.dmg, { ang: a, silent: false }); }
        }
        const f = back ? Math.max(0, 1 - (T.t - 0.12) / 0.2) : out;
        if (T.gulp && !e.dead) { e.x += (p.x - e.x) * Math.min(1, dt * 14); e.z += (p.z - e.z) * Math.min(1, dt * 14); if (Math.hypot(e.x - p.x, e.z - p.z) < p.r + 0.2) { this.kill(e, p.angle); this.rae.kick(5); if (S.syn.gulp) this.heal(1); } }
        const ex = T.gulp && !e.dead ? e.x : p.x + (e.x - p.x) * f, ez = T.gulp && !e.dead ? e.z : p.z + (e.z - p.z) * f;
        const dx = ex - p.x, dz = ez - p.z, len = Math.hypot(dx, dz);
        tg.visible = len > 0.05; tg.position.set(p.x, 0.45 * S.size, p.z); tg.rotation.y = Math.atan2(dx, dz);
        tg.userData.rope.scale.set(1, 1, len); tg.userData.tip.position.set(0, 0, len);
        if (T.t > 0.36 || (e.dead && !T.gulp) || (T.gulp && e.dead)) { this.tongue = null; tg.visible = false; }
      }
    } else if (tg) tg.visible = false;
    // Good Boy: follows Rae, runs off after frogs, grabs one and shakes it about
    const pm = this.pupMesh;
    if (S.puppy && pm) {
      const P = this.pup || (this.pup = { x: p.x - 0.8, z: p.z + 0.6, state: 'follow', t: 1, face: 0 });
      P.t -= dt;
      let tx = p.x - Math.sin(p.angle + 2.2) * 1.1, tz = p.z - Math.cos(p.angle + 2.2) * 1.1, sp = S.speed * 1.2;
      if (P.state === 'follow' && P.t <= 0) { const e = nearest(P.x, P.z, 7); if (e) { P.state = 'chase'; P.e = e; P.t = 3; } else P.t = 0.5; }
      if (P.state === 'chase') {
        const e = P.e; if (e.dead || e.hidden || P.t <= 0) { P.state = 'follow'; P.t = 0.8; }
        else { tx = e.x; tz = e.z; sp = 7.5; if (Math.hypot(e.x - P.x, e.z - P.z) < e.r + 0.3) { P.state = 'shake'; P.t = 1; P.bite = 0; fx.sfx.pop(); } }
      }
      if (P.state === 'shake') {
        const e = P.e; sp = 0;
        if (e.dead || e.hidden || P.t <= 0) { P.state = 'follow'; P.t = 1.2; }
        else {
          P.x = e.x - Math.sin(P.face) * (e.r + 0.15); P.z = e.z - Math.cos(P.face) * (e.r + 0.15);
          if (!e.T.boss) { e.kx += (Math.random() - 0.5) * 30 * dt * 10; e.kz += (Math.random() - 0.5) * 30 * dt * 10; }
          P.bite -= dt; if (P.bite <= 0) { P.bite = 0.18; this.damage(e, S.dmg * (S.syn.guard ? 1.1 : 0.45), { silent: true, elem: true }); fx.puff(e.x, 0.4, e.z, 2, FLESH, 2, 0.06); }
        }
      }
      const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
      if (sp && d > 0.08) { const v = Math.min(sp, d * 6); P.x += dx / d * v * dt; P.z += dz / d * v * dt; P.face = Math.atan2(dx, dz); P.moving = v > 0.3; } else P.moving = false;
      P.x = clamp(P.x, -this.W / 2 + 0.3, this.W / 2 - 0.3); P.z = clamp(P.z, -this.H / 2 + 0.3, this.H / 2 - 0.3);
      const u = pm.userData, k = this.clock;
      pm.visible = true; pm.position.set(P.x, 0, P.z);
      pm.rotation.y = P.face + (P.state === 'shake' ? Math.sin(k * 40) * 0.5 : 0);
      u.body.position.y = P.moving ? Math.abs(Math.sin(k * 14)) * 0.08 : 0;
      u.tail.rotation.y = Math.sin(k * 20) * 0.6;
    } else if (pm) pm.visible = false;
  }

  updateEnemies(dt) {
    const { S, p, W, H, fx } = this;
    const list = [...this.enemies];
    for (const e of list) {
      if (e.dead) continue;
      e.age += dt;
      const m = e.mesh;
      if (e.spawnT > 0) { e.spawnT -= dt; const k = clamp(1 - e.spawnT / 0.7, 0.05, 1); m.scale.setScalar(k * k * (3 - 2 * k)); m.rotation.y = e.face = Math.atan2(p.x - e.x, p.z - e.z); continue; }
      m.scale.setScalar(1);
      e.cd -= dt; e.cdB -= dt; e.cdZ -= dt; e.flash -= dt; e.slowT -= dt; if (e.wobT > 0) e.wobT -= dt;
      e.tick -= dt;
      if (e.tick <= 0) { e.tick = 0.5; if (e.burn > 0) this.damage(e, S.dmg * 0.3, { silent: true }); if (e.poison > 0 && !e.dead) this.damage(e, S.dmg * 0.12 * e.poison, { silent: true }); if (e.dead) continue; }
      e.burn -= dt; e.chill -= dt; e.poisonT -= dt; if (e.poisonT <= 0) e.poison = 0;
      if (e.globeT > 0) {   // Snow Globe
        e.globeT -= dt;
        if (e.T.boss || e.hidden || e.air) e.chill = Math.max(e.chill, 0.3);
        else if (!e.frozen) { e.frozen = e.globeF = true; }
        if (e.globeT <= 0 && e.globeF) { e.frozen = e.globeF = false; fx.puff(e.x, e.cap.y, e.z, 8, [0xffffff, 0xbfefff], 2, 0.07); }
      }

      if (e.frozen) { e.mvx = e.mvz = 0; e.jit = 0; } else e.T.ai(e, dt * (e.tempo || 1), this);   // (tempo: later chapters' bosses think faster) frozen solid: does nothing at all
      if (e.dead) continue;
      if (e.muddle > 0) { e.muddle -= dt; e.mvx = -e.mvx; e.mvz = -e.mvz; }    // Rainbow Road: the wrong way
      const hadX = e.hitX, hadZ = e.hitZ; e.hitX = e.hitZ = false;
      const swim = !e.flying && !e.air && !e.T.boss && !e.T.needsPond && this.wet(e.x, e.z);
      const slow = (e.chill > 0 ? 0.5 : 1) * (e.slowT > 0 ? 0.5 : 1) * (swim ? e.T.swim || 0.8 : 1);
      if (!e.air) {
        e.x += (e.mvx * slow + e.kx) * dt; e.z += (e.mvz * slow + e.kz) * dt;
        this.collide(e, e.r, e.flying);
        const bx = W / 2 - e.r, bz = H / 2 - e.r;
        if (e.x < -bx) { e.x = -bx; e.hitX = true; } if (e.x > bx) { e.x = bx; e.hitX = true; }
        if (e.z < -bz) { e.z = -bz; e.hitZ = true; } if (e.z > bz) { e.z = bz; e.hitZ = true; }
        if (S.rubber && (e.hitX || e.hitZ) && Math.hypot(e.kx, e.kz) > 5) { fx.ring(e.x, e.z, 0.8, 0xff7fb8, 0.25); if (e.hitX) e.kx *= -0.6; if (e.hitZ) e.kz *= -0.6; this.damage(e, S.dmg * 1.3, {}); if (e.dead) continue; }
      }
      const f = Math.exp(-7 * dt); e.kx *= f; e.kz *= f;

      // sticky / magic floor
      for (const z of this.zones) {
        if (Math.hypot(e.x - z.x, e.z - z.z) > z.r + e.r * 0.6) continue;
        if (z.kind === 'honey') e.slowT = 0.2;
        if (z.kind === 'rainbow') { if (!(e.muddle > 0)) fx.puff(e.x, e.cap.y + 0.2, e.z, 4, CONFETTI, 1.5, 0.05); e.muddle = e.T.boss ? 0.8 : 2.5; continue; }
        if (e.cdZ <= 0) { e.cdZ = 0.4; if (z.kind === 'trail') this.damage(e, S.dmg * 0.4, { elem: true }); else if (z.kind === 'coffee') { e.burn = Math.max(e.burn, 1.5); this.damage(e, S.dmg * 0.3, { silent: true }); } else if (this.elemCol) this.damage(e, S.dmg * 0.25, { elem: true, silent: true }); }
        if (e.dead) break;
      }
      if (e.dead) continue;

      // touching Rae
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d < p.r + e.r * 0.8 && e.y < 0.7 && !e.hidden && !e.harmless && !e.frozen) {
        if (S.thorns && e.cdB <= 0) { e.cdB = 0.5; this.damage(e, S.dmg, { ang: Math.atan2(e.x - p.x, e.z - p.z), kb: 7 }); }
        this.hurt(e.dmg);
      }

      // looks
      if (e.anim) e.anim.update(dt, e);
      e.sqV += (-e.sq * 200 - e.sqV * 12) * dt; e.sq += e.sqV * dt;
      const sy = clamp(1 + e.sq, 0.5, 1.5), sxz = 1 / Math.sqrt(sy);
      e.body.scale.set(sxz, sy, sxz);
      const moving = Math.hypot(e.mvx, e.mvz) > 0.1;
      e.body.position.y = e.sway ? Math.sin(e.age * 3 + e.seed) * 0.07 : e.hop && moving ? Math.abs(Math.sin(e.age * e.hop + e.seed)) * 0.12 : 0;
      const j = e.jit || 0;
      // swimming: lower in the water, with ripples
      e.sink = (e.sink || 0) + ((swim ? -Math.min(0.3, e.cap.y * 0.45) : 0) - (e.sink || 0)) * Math.min(1, dt * 8);
      if (swim) { e.rip = (e.rip || 0) - dt; if (e.rip <= 0) { e.rip = 0.45; fx.ring(e.x, e.z, e.r * 1.6, 0xe8fbff, 0.5); } }
      m.position.set(e.x + Math.sin(e.age * 70) * 0.03 * j, e.y + e.sink, e.z + Math.cos(e.age * 83) * 0.03 * j);
      m.rotation.y += wrap(e.face - m.rotation.y) * (1 - Math.exp(-12 * dt));
      let c = 0, k = 0;
      if (e.flash > 0) { c = 0xffffff; k = 0.85; } else if (e.frozen) { c = 0x9fe6ff; k = 0.75; } else if (e.muddle > 0) { c = 0xd59bff; k = 0.35 + 0.2 * Math.sin(e.age * 12); } else if (e.burn > 0) { c = 0xff5a1e; k = 0.45 + 0.25 * Math.sin(e.age * 20); } else if (e.poison > 0) { c = 0x6fd34a; k = 0.45; } else if (e.chill > 0) { c = 0x6fd3ff; k = 0.5; } else if (j) { c = 0xff4d4d; k = 0.3; }
      if (c !== e.glow || k) { e.glow = c; for (const mt of e.mats) { mt.emissive.setHex(c); mt.emissiveIntensity = k; } }
      void hadX; void hadZ;
    }
    // keep them from piling up
    for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) {
      const a = list[i], b = list[k]; if (a.dead || b.dead || a.air || b.air) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = (a.r + b.r) * 0.9;
      if (d >= min || d < 1e-4) continue;
      const push = (min - d) * 0.5, wa = a.T.heavy ? 0 : b.T.heavy ? 1 : 0.5;
      a.x -= dx / d * push * wa * 2; a.z -= dz / d * push * wa * 2; b.x += dx / d * push * (1 - wa) * 2; b.z += dz / d * push * (1 - wa) * 2;
    }
  }

  updateShots(dt) {
    const { p, W, H, S } = this;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i]; b.age += dt;
      if (b.turn) { const c = Math.cos(b.turn * dt), s = Math.sin(b.turn * dt), vx = b.vx; b.vx = vx * c + b.vz * s; b.vz = -vx * s + b.vz * c; }
      if (b.accel) { const k = Math.max(0.2, 1 + b.accel * dt / Math.max(0.5, Math.hypot(b.vx, b.vz))); b.vx *= k; b.vz *= k; }
      if (b.home) { const want = Math.atan2(p.x - b.x, p.z - b.z), have = Math.atan2(b.vx, b.vz), sp = Math.hypot(b.vx, b.vz), a = have + clamp(wrap(want - have), -b.home * dt, b.home * dt); b.vx = Math.sin(a) * sp; b.vz = Math.cos(a) * sp; }
      if (b.stopAt !== undefined) {
        if (!b.stage && b.age > b.stopAt) { b.stage = 1; b.vx = b.vz = 0; }
        else if (b.stage === 1 && b.age > b.stopAt + b.wait) { b.stage = 2; const a = Math.atan2(p.x - b.x, p.z - b.z); b.vx = Math.sin(a) * b.sp * b.go; b.vz = Math.cos(a) * b.sp * b.go; }
      }
      const gust = S.pinwheel && Math.hypot(b.x - p.x, b.z - p.z) < 2.2 ? 0.45 : 1;   // Pinwheel: a breeze round Rae
      b.x += b.vx * dt * gust; b.z += b.vz * dt * gust; b.life -= dt; b.m.position.set(b.x, 0.4, b.z);
      if (b.spin) { b.m.rotation.y += dt * 6; b.m.rotation.x += dt * 4; } else if (b.vx || b.vz) b.m.rotation.y = Math.atan2(b.vx, b.vz);
      if (b.bounce > 0) {
        if (Math.abs(b.x) > W / 2 - b.r) { b.vx = -b.vx; b.x = Math.sign(b.x) * (W / 2 - b.r); b.bounce--; }
        if (Math.abs(b.z) > H / 2 - b.r) { b.vz = -b.vz; b.z = Math.sign(b.z) * (H / 2 - b.r); b.bounce--; }
      }
      let gone = b.life <= 0 || Math.abs(b.x) > W / 2 || Math.abs(b.z) > H / 2 || this.blocked(b.x, b.z, 0.05);
      if (!gone && Math.hypot(b.x - p.x, b.z - p.z) < b.r + p.r * 0.75) { this.hurt(b.dmg); gone = true; }
      if (gone) { this.actors.remove(b.m); this.bullets.splice(i, 1); if (b.life <= 0) this.popped(b); }
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      if (s.home) {   // Glitter Bomb: curls round toward the nearest frog it hasn't hit
        let t = null, bd = 6; for (const e of this.enemies) { if (e.dead || e.hidden || e.spawnT > 0 || s.hit.has(e)) continue; const d = Math.hypot(e.x - s.x, e.z - s.z); if (d < bd) { bd = d; t = e; } }
        if (t) { const want = Math.atan2(t.x - s.x, t.z - s.z), have = Math.atan2(s.vx, s.vz), a = have + clamp(wrap(want - have), -9 * dt, 9 * dt); s.vx = Math.sin(a) * s.sp * 1.4; s.vz = Math.cos(a) * s.sp * 1.4; }
      }
      s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt; s.m.position.set(s.x, 0.42, s.z);
      if (s.kind === 'water' || s.kind === 'plane') { s.m.rotation.y = Math.atan2(s.vx, s.vz); if (s.kind === 'plane') { s.m.position.y = 0.6 + Math.sin(s.life * 6) * 0.08; s.m.rotation.z = Math.sin(s.life * 5) * 0.3; } }
      else if (s.kind !== 'carrot' && s.kind !== 'bubble') { s.m.rotation.y += dt * 9; s.m.rotation.x += dt * 5; }
      let gone = s.life <= 0 || Math.abs(s.x) > W / 2 || Math.abs(s.z) > H / 2 || (!s.pierce && this.blocked(s.x, s.z, 0.05));
      if (!gone) for (const e of this.enemies) {
        if (e.dead || e.spawnT > 0 || s.hit.has(e) || Math.hypot(e.x - s.x, e.z - s.z) > e.r + s.r) continue;
        s.hit.add(e); this.damage(e, s.dmg, { ang: s.ang, kb: 2, elem: true });
        if (s.slow && !e.dead) { e.slowT = Math.max(e.slowT || 0, s.slow); if (s.kind === 'water') this.fx.puff(s.x, 0.4, s.z, 5, [0x7fe0ff, 0xffffff], 1.6, 0.05); }
        if (!s.pierce) { gone = true; break; }
      }
      if (gone) { this.actors.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); this.shots.splice(i, 1); }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; z.life -= dt;
      z.m.material.opacity = Math.min(1, z.life / z.max * 2) * (z.kind === 'honey' || z.kind === 'coffee' || z.kind === 'rainbow' ? 0.72 : 1);
      if (z.kind === 'trail') z.m.rotation.y += dt * 6;
      if (z.life <= 0) { this.actors.remove(z.m); z.m.geometry.dispose(); z.m.material.dispose(); this.zones.splice(i, 1); }
    }
    void S;
  }

  updateRoom(dt) {
    const { room, p, S, fx, H } = this;
    if (!room.cleared && !this.enemies.some(e => !e.dead) && !(room.type === 'rabbit' && room.wave < room.waves)) {
      room.cleared = true; if (room.type === 'boss') fx.sfx.fanfare(); else fx.sfx.clear(); this.tally.rooms++;
      for (const d in room.doors) if (d !== room.shore) {   // a little burst of sparkle at each door as it opens
        const x = d === 'w' ? -this.W / 2 : d === 'e' ? this.W / 2 : 0, z = d === 'n' ? -this.H / 2 : d === 's' ? this.H / 2 : 0;
        this.later(0.12, () => fx.puff(x, 0.55, z, 9, [0xfff1a8, 0xffffff, 0xffb3cf], 2.4, 0.07));
      }
      if (this.temp) { this.temp = null; this.recompute(true); fx.puff(p.x, 1, p.z, 10, 0xffffff, 2, 0.08); }
      if (room.type === 'boss' && this.floorNum > LAST_FLOOR) this.winRun();
      else if (room.type === 'boss') {
        const xs = [-2.2, 0, 2.2];
        xs.forEach(x => { const it = this.draw(); if (it) { const d = { x, z: -1.2, item: it, choice: 'boss' }; room.pedestals.push(d); this.addThing('ped', d); } });
        room.trapdoor = { x: 0, z: 1.8 }; this.addThing('trap', room.trapdoor);
        this.dropHeart(-1.8, 1.8); this.dropHeart(1.8, 1.8);
        if (Math.random() < 0.3 + S.luck) this.drop('chest', 0, -H / 2 + 1.4);
        this.hud.banner('Pick one!', 'Then hop down the hole', 2.5, false, 'trophy');
        if (this.floorNum === LAST_FLOOR) this.hud.banner('Something big is waiting...', 'Down the hole: the biggest frog of all', 3, true, 'boss');
      } else if (room.type === 'rabbit') this.freeRabbit();
      else {
        if (Math.random() < 0.22 + S.luck) { const s = this.randomSpot(1); this.dropHeart(s.x, s.z); }
        if (room.keyRoom || Math.random() < 0.1 + S.luck * 0.3) { const s = this.randomSpot(1); this.drop('key', s.x, s.z); }
        if (Math.random() < (this.wears('luckycat') ? 0.7 : 0.4) + S.luck) for (let k = 1 + (Math.random() < 0.35) + (S.piggy ? 1 : 0) + (this.wears('luckycat') ? 1 : 0); k--;) { const s = this.randomSpot(1); this.drop('coin', s.x, s.z); }
        if (Math.random() < 0.08 + S.luck * 0.3) { const s = this.chestSpot(); this.drop('chest', s.x, s.z); fx.puff(s.x, 0.5, s.z, 12, [0xffd23f, 0xffffff], 2.5, 0.08); }
        if (Math.random() < 0.015 + S.luck * 0.1) { const it = this.draw(), s = this.freeSpot(0, 0, 0.5); if (it && s) { const d = { x: 0, z: 0, item: it }; room.pedestals.push(d); this.addThing('ped', d); fx.puff(0, 0.5, 0, 14, CONFETTI, 3, 0.08); } }
      }
      this.hud.map(this.floor, room);
    }
    for (const d in this.built.doors) { const door = this.built.doors[d], y = room.cleared && !room.doors[d].locked ? -door.h : door.h / 2; door.leaf.position.y += (y - door.leaf.position.y) * (1 - Math.exp(-10 * dt)); }

    for (let i = this.things.length - 1; i >= 0; i--) {
      const t = this.things[i]; t.t += dt;
      if (t.fly) {   // flying out of a chest
        const f = t.fly; f.t += dt; const k = Math.min(1, f.t / f.dur);
        t.m.position.set(f.x + (t.data.x - f.x) * k, (t.kind === 'heart' ? 0.4 : 0) + Math.sin(k * Math.PI) * f.h, f.z + (t.data.z - f.z) * k);
        if (k < 1) continue;
        t.fly = null; t.m.position.y = t.kind === 'heart' ? 0.4 : 0;
      }
      if (this.wears('magnet') && (t.kind === 'carrot' || t.kind === 'key' || t.kind === 'coin' || (t.kind === 'heart' && p.hp < this.S.maxHp))) {   // Magnet: pickups drift over
        const dx = p.x - t.data.x, dz = p.z - t.data.z, dd = Math.hypot(dx, dz);
        if (dd < 3 && dd > 0.05) { const v = Math.min(dd, dt * (1.5 + (3 - dd) * 2.5)); t.data.x += dx / dd * v; t.data.z += dz / dd * v; t.m.position.x = t.data.x; t.m.position.z = t.data.z; }
      }
      const d = Math.hypot(p.x - t.data.x, p.z - t.data.z);
      // a pedestal or hole that appears under Rae (when a boss dies where she's standing) only works once
      // she has stepped off it, so she can't grab an item or fall down the hole without seeing them
      const reach = t.kind === 'ped' ? 0.55 + p.r : t.kind === 'heart' ? 0.4 + p.r : t.kind === 'chest' ? 0.5 + p.r : 0.4;
      if (t.armed === undefined) t.armed = d > reach;
      else if (!t.armed && d > reach + 0.15) t.armed = true;
      if (!t.armed && t.kind === 'ped' && !t.data.choice) { t.wait = (t.wait || 0) + dt; if (t.wait > 0.8) t.armed = true; }   // a lone item: picked up after a moment to look at it (a boss's pick-one-of-three, and the hole, wait till she steps off)
      if (t.kind === 'ped') {
        t.m.userData.spr.position.y = 0.95 + Math.sin(t.t * 2.5) * 0.08;
        if (d < reach && t.armed) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          if (t.data.choice) for (let k = this.things.length - 1; k >= 0; k--) { const o = this.things[k]; if (o.kind === 'ped' && o.data.choice === t.data.choice) { o.data.taken = true; this.pool.unshift(o.data.item); fx.puff(o.data.x, 0.5, o.data.z, 8, 0xffffff, 2, 0.08); this.actors.remove(o.m); this.things.splice(k, 1); } }
          this.give(t.data.item);
          return;
        }
      } else if (t.kind === 'carrot') {
        t.m.userData.spr.rotation.y += dt * 2.5; t.m.userData.spr.position.y = 0.45 + Math.sin(t.t * 4) * 0.06;
        if (d < 0.45 + p.r) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          addCarrots(1); p.carrots++; this.hud.carrots(save.carrots, true);
          fx.sfx.pickup(); fx.puff(t.data.x, 0.5, t.data.z, 8, [0xff8a2a, 0x4cc35b, 0xffffff], 2, 0.07);
        }
      } else if (t.kind === 'pill') {   // a love pill lying about (the Pill Bottle's): eat it, and see what happens
        const b = t.m.userData.body; b.position.y = 0.05 + Math.abs(Math.sin(t.t * 3.2)) * 0.12; b.rotation.z = Math.sin(t.t * 3.2) * 0.12;
        t.m.rotation.y += wrap(Math.atan2(p.x - t.data.x, p.z - t.data.z) - t.m.rotation.y) * 0.1;
        if (d < 0.45 + p.r && t.armed) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          this.takePill(t.data.col, t.data.x, t.data.z);
        }
      } else if (t.kind === 'key') {
        t.m.userData.spr.rotation.y += dt * 2.5; t.m.userData.spr.position.y = 0.5 + Math.sin(t.t * 4) * 0.06;
        if (d < 0.45 + p.r) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          p.keys++; this.hud.keys(p.keys, true);
          fx.sfx.pickup(); fx.puff(t.data.x, 0.5, t.data.z, 8, [0xffd23f, 0xffffff], 2, 0.07);
        }
      } else if (t.kind === 'coin') {
        t.m.userData.spr.rotation.y += dt * 3.5; t.m.userData.spr.position.y = 0.42 + Math.sin(t.t * 4) * 0.06;
        if (d < 0.45 + p.r) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          p.coins++; this.hud.coins(p.coins, true);
          fx.sfx.coin(); fx.puff(t.data.x, 0.5, t.data.z, 8, [0xffd23f, 0xffffff, 0xffe27a], 2, 0.07);
        }
      } else if (t.kind === 'ware') {
        this.updateWare(t, d, i);
      } else if (t.kind === 'chest') {
        const u = t.m.userData;
        if (t.data.opened) u.lid.rotation.x += (-1.9 - u.lid.rotation.x) * (1 - Math.exp(-10 * dt));
        else {
          t.wob = Math.max(0, (t.wob || 0) - dt); u.body.rotation.z = Math.sin(t.t * 40) * 0.08 * t.wob / 0.4;   // rattles when it won't open
          u.glow.material.opacity = 0.3 + 0.15 * Math.sin(t.t * 3);
          if (d < reach && t.armed) this.openChest(t);
        }
      } else if (t.kind === 'dice') {
        const u = t.m.userData; u.cube.position.y = 0.45 + Math.sin(t.t * 3) * 0.07; u.cube.rotation.set(t.t * 1.3, t.t * 1.7, 0.3); u.glow.material.opacity = 0.35 + 0.15 * Math.sin(t.t * 4);
        if (d < 0.4 + p.r && t.armed) { this.actors.remove(t.m); this.things.splice(i, 1); this.reroll(); }
      } else if (t.kind === 'heart') {
        t.m.position.y = 0.4 + Math.sin(t.t * 4) * 0.05;
        if (d < 0.4 + p.r && this.heal(t.data.rose ? 1 : 2)) { t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1); }
      } else {
        t.m.userData.spr.position.y = 1 + Math.sin(t.t * 3) * 0.1;
        if (d < reach && t.armed) { this.leave('down'); return; }
      }
    }
  }

  // put Rae, her sword and friends where they should be
  syncPlayer(dt) {
    const { p, S, rae } = this;
    const sink = this.swimming ? -0.2 : 0, jit = S.espresso ? 0.035 : 0;   // low in the water; far too much coffee
    this.carriers.forEach(c => {
      const r = c.rae, sp = c.kind === 'rae' || c.kind === 'shadow' ? p.moveSpeed : c.speed || 0, y = c.kind === 'rae' ? sink + (this.arrival || this.fall ? this.raeY : 0) : 0;
      const jx = jit * (Math.random() - 0.5), jz = jit * (Math.random() - 0.5);
      r.group.position.set(c.x + jx, y, c.z + jz); r.group.rotation.y = p.angle + c.angOff;
      r.update(dt, { mode: 'walk', speed: sp * 0.8, grounded: true, hold: !this.ship });
      c.sword.position.set(c.x + jx, c.h + y, c.z + jz); c.sword.rotation.y = p.angle + c.angOff;
    });
    for (const s of rae.spinners || []) s.rotation.y += dt * 25;
    rae.group.visible = !(p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0 && p.hp > 0 && p.inv < 1.2);
    for (const c of this.carriers) { c.sword.visible = !this.ship && !(this.fall && this.raeY < -0.2); if (c.rae !== rae) c.rae.group.visible = true; }
    this.bubble.visible = !!p.shield; this.bubble.position.set(p.x, 0.5 * S.size, p.z); this.bubble.scale.setScalar(S.size);
  }
}
Object.assign(Game.prototype, deck);   // the ship between runs (deck.js)
