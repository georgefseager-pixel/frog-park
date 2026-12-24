// The look of the valley beyond the meadow: how Reed Marsh and Pebble Hill are painted, the
// signposts and thickets at the trails that lead to them, and stepping stones.
import * as THREE from '../lib/three.module.min.js';
import { AREAS, W, H } from './world.js';
import { merge, mat, ball } from './geo.js';
import { CELL } from './town.js';
import { makeRng } from './rng.js';
import { gapAt, atGap, priceOf } from './valley.js';

const TAU = Math.PI * 2;

// ---- painting the ground ----

// The ground colour of an open area, laid over the meadow's green and fading into it at the join.
const GROUND = { marsh: ['52,112,92', 0.62], hill: ['222,206,128', 0.5] };

export function paintAreas(g, world) {
  for (const id of world.open) {
    if (!GROUND[id]) continue;
    const A = AREAS[id], x0 = A.col * W, west = A.col < 0;
    const [rgb, a] = GROUND[id], join = west ? x0 + W : x0, out = west ? -1 : 1;
    const grad = g.createLinearGradient(join - out * 30, 0, join + out * 210, 0);
    grad.addColorStop(0, `rgba(${rgb},0)`);
    grad.addColorStop(1, `rgba(${rgb},${a})`);
    g.fillStyle = grad;
    g.beginPath();
    const l = west ? x0 - 10 : x0 - 30, w = W + 40;
    if (g.roundRect) g.roundRect(l, -10, w, H + 20, west ? [120, 0, 0, 120] : [0, 120, 120, 0]); else g.rect(l, -10, w, H + 20);
    g.fill();
  }
}

export function paintDetails(g, world) {
  const rng = makeRng(8101);
  // Wet mud, with a lighter rim where it has dried and a few glints of water.
  for (const m of world.mud) {
    const blob = (k) => {
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * TAU, r = k * (1 + 0.09 * Math.sin(a * 3 + m.x) + 0.05 * Math.sin(a * 5 + m.y));
        g[i ? 'lineTo' : 'moveTo'](m.x + Math.cos(a) * m.rx * r, m.y + Math.sin(a) * m.ry * r);
      }
      g.closePath();
      g.fill();
    };
    g.fillStyle = 'rgba(146,128,84,0.55)'; blob(1.1);
    g.fillStyle = '#80694a'; blob(1);
    g.fillStyle = '#6d573d'; blob(0.8);
    g.fillStyle = 'rgba(88,68,48,0.65)'; blob(0.5);
    for (let i = 0; i < 6; i++) {
      const a = rng.range(0, TAU), d = rng.range(0.1, 0.7);
      g.fillStyle = 'rgba(190,214,206,0.4)';
      g.beginPath();
      g.ellipse(m.x + Math.cos(a) * m.rx * d, m.y + Math.sin(a) * m.ry * d, rng.range(5, 13), rng.range(2, 4), 0, 0, TAU);
      g.fill();
    }
  }
  // Scree: drifts of small pale stones.
  if (world.open.includes('hill')) {
    const x0 = AREAS.hill.col * W, r = makeRng(431);
    for (let i = 0; i < 17; i++) {
      const cx = r.range(x0 + 140, x0 + W - 110), cy = r.range(150, H - 150), rx = r.range(70, 150), ry = r.range(34, 74);
      for (let k = 0; k < 95; k++) {
        const a = r.range(0, TAU), d = Math.sqrt(r()), s = r.range(1.6, 5) * (1.2 - d * 0.5);
        const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
        g.fillStyle = 'rgba(90,84,60,0.25)';
        g.beginPath(); g.ellipse(x + 0.8, y + 1.4, s, s * 0.8, 0, 0, TAU); g.fill();
        g.fillStyle = `rgba(${r.pick(['236,230,212', '214,208,192', '198,196,188', '226,206,176'])},0.85)`;
        g.beginPath(); g.ellipse(x, y, s, s * 0.75, 0, 0, TAU); g.fill();
      }
    }
  }
}

// A trodden path through each gap in the trees.
export function paintTrails(g, ids) {
  for (const id of ids) {
    const { gap, side } = AREAS[id], out = side === 'west' ? -1 : 1;
    g.lineCap = 'round';
    for (const [w, c] of [[66, 'rgba(206,184,124,0.28)'], [48, 'rgba(214,192,132,0.6)'], [32, 'rgba(226,206,150,0.7)']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(gap.x - out * 70, gap.y + 6);
      g.quadraticCurveTo(gap.x + out * 30, gap.y - 4, gap.x + out * 260, gap.y - 34);
      g.stroke();
    }
  }
}

// Is this spot in the way of a trail? (Trees and bushes there are left out.)
export function onTrail(ids, x, y) {
  return ids.some((id) => {
    const { gap, side } = AREAS[id];
    return Math.abs(y - gap.y + 6) < 58 && (side === 'west' ? x < gap.x + 20 && x > gap.x - 330 : x > gap.x - 20 && x < gap.x + 330);
  });
}

// ---- models for the scenery ----

export function pineGeos() {
  const cone = (r, h, y) => ({ g: new THREE.ConeGeometry(r, h, 9), m: mat(0, y, 0) });
  return { trunk: new THREE.CylinderGeometry(4.5, 7, 34, 7).translate(0, 17, 0), leaves: merge([cone(34, 52, 50), cone(27, 46, 78), cone(18, 40, 104)]) };
}
export function rockGeo() {
  const g = merge([ball(19, 0, 5, 0, 1, 0.62, 0.8, { w: 7, h: 5 }), ball(12, 13, 4, 5, 1, 0.6, 0.9, { w: 6, h: 4 }), ball(9, -13, 3, 6, 1, 0.6, 1, { w: 6, h: 4 })]);
  return g;
}
export const moundGeo = () => new THREE.SphereGeometry(1, 28, 10, 0, TAU, 0, Math.PI / 2);

// ---- signposts and thickets ----

function board(name) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 72;
  const g = c.getContext('2d');
  g.fillStyle = '#c99b5f';
  g.fillRect(0, 0, 256, 72);
  g.strokeStyle = 'rgba(122,82,48,0.35)';
  g.lineWidth = 3;
  for (const y of [18, 40, 58]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y - 6, 170, y + 7, 256, y); g.stroke(); }
  g.fillStyle = '#fff8e2';
  g.strokeStyle = '#6a4526';
  g.lineWidth = 7;
  g.lineJoin = 'round';
  g.font = '900 36px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.strokeText(name, 128, 38, 232);
  g.fillText(name, 128, 38, 232);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const thicketGeo = () => {
  const parts = [], rng = makeRng(55);
  for (let i = 0; i < 9; i++) {
    const z = -42 + i * 10.5, r = rng.range(14, 21);
    parts.push(ball(r, rng.range(-12, 12), r * 0.7, z, 1, 0.9, 1, { w: 8, h: 6, color: i % 2 ? 0x3c7d45 : 0x4a9150 }));
    parts.push({ g: new THREE.ConeGeometry(1.6, 16, 5), m: mat(rng.range(-10, 10), r * 1.5, z, 1, 1, 1, rng.range(-0.8, 0.8), rng.range(0, TAU)), color: 0x8a6a45 });
    parts.push(ball(2.6, rng.range(-14, 14), r * 1.2, z + 5, 1, 1, 1, { w: 6, h: 5, color: 0xd9486a }));
  }
  return merge(parts);
};

export class TrailView {
  constructor(renderer, id) {
    this.r = renderer;
    this.id = id;
    const { gap, side, name } = AREAS[id], out = side === 'west' ? -1 : 1;
    this.gap = gap;
    const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.group = new THREE.Group();
    this.sign = new THREE.Group();
    this.sign.add(new THREE.Mesh(merge([
      { g: new THREE.CylinderGeometry(3, 3.8, 56, 8), m: mat(0, 28, 0), color: 0x8a5d39 },
      ball(4, 0, 57, 0, 1, 0.8, 1, { color: 0x9a6a3e, w: 8, h: 6 }),
      // The pointed end of the board shows which way to go.
      { g: new THREE.CylinderGeometry(12.6, 12.6, 4.6, 3), m: mat(out * 41, 42, 2.4, 1, 1, 0.85, Math.PI / 2, 0, 0).multiply(new THREE.Matrix4().makeRotationY(out > 0 ? Math.PI / 2 : -Math.PI / 2)), color: 0xc99b5f },
      { g: new THREE.BoxGeometry(80, 22, 4.4), m: mat(0, 42, 2.4), color: 0xb8894f },
    ]), paint));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(79, 21.4), new THREE.MeshLambertMaterial({ map: board(name) }));
    face.position.set(0, 42, 4.8);
    this.sign.add(face);
    this.sign.position.set(gap.x - out * 26, 0, gap.y - 66);
    this.thicket = new THREE.Mesh(thicketGeo(), paint);
    this.thicket.position.set(gap.x + out * 46, 0, gap.y - 4);
    this.group.add(this.sign, this.thicket);
    renderer.land.add(this.group);
    this.mark = document.createElement('div');
    this.mark.className = 'bmark';
    renderer.tagBox?.append(this.mark);
    this.text = null;
  }

  // Swings when a frog is in the hand, and the thicket thins as it is cleared.
  update(t) {
    const { sim, cam } = this.r, V = sim.valley, opening = V.opening === this.id;
    const done = opening ? Math.min(1, V.work / priceOf(sim).work) : 0;
    this.sign.rotation.z = sim.held ? Math.sin(t * 6) * 0.05 : 0;
    this.thicket.scale.set(1, 1 - done * 0.8, 1 - done * 0.55);
    const text = opening ? `<i class="bar"><b style="width:${Math.round(done * 100)}%"></b></i>` : '';
    if (text !== this.text) { this.text = text; this.mark.innerHTML = text; this.mark.style.display = text ? 'block' : 'none'; }
    if (text) {
      const p = cam.toScreen(this.sign.position.x, this.gap.y - 66, 74);
      this.mark.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  dispose() { this.mark.remove(); }
}

// What letting go of the frog in the hand at a gap would do, for the label by the finger.
export function gapLabel(sim, f) {
  const id = gapAt(sim, f.hx, f.hy);
  if (!id) return null;
  return { text: atGap(sim, f, id).why, x: AREAS[id].gap.x + (AREAS[id].side === 'west' ? 62 : -62), y: AREAS[id].gap.y + 10 };
}

// ---- stepping stones ----

export class StonesView {
  constructor(parent) {
    this.parent = parent;
    this.mesh = null;
    this.key = null;
    const flat = (x, z, r, c) => ({ g: new THREE.CylinderGeometry(r * 0.92, r, 3, 9), m: mat(x, 1, z, 1.1, 1, 0.9), color: c });
    this.geo = merge([flat(-10, -11, 11, 0xd8d3c6), flat(12, -4, 10, 0xc3bfb4), flat(-4, 13, 11.5, 0xcdc6b4)]);
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true });
  }

  update(town) {
    const keys = Object.keys(town.stones), key = `${town.stoneRev || 0}:${keys.length}`;
    if (key === this.key) return;
    this.key = key;
    if (this.mesh) { this.parent.remove(this.mesh); this.mesh.dispose(); this.mesh = null; }
    if (!keys.length) return;
    this.mesh = new THREE.InstancedMesh(this.geo, this.material, keys.length);
    const o = new THREE.Object3D();
    keys.forEach((k, i) => {
      const [cx, cy] = k.split(',').map(Number);
      o.position.set((cx + 0.5) * CELL, 0, (cy + 0.5) * CELL);
      o.rotation.y = ((cx * 7 + cy * 13) % 8) * (TAU / 8);
      o.updateMatrix();
      this.mesh.setMatrixAt(i, o.matrix);
    });
    this.parent.add(this.mesh);
  }
}
