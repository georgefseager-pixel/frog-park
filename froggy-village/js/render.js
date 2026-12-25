// Draws the meadow in 3D: ground, ponds, lily pads, scenery, frogs and effects.
// Meadow positions (x across, y towards the camera, z up) become scene positions (x, z, y).
import * as THREE from '../lib/three.module.min.js';
import { AREAS, W, H, WATER_Z, POND_DEPTH, PAD_Z, pondEdge, pondAt, areaAt, spanOf } from './world.js';
import { FOV } from './camera.js';
import { merge, mat, ball, flat, outline } from './geo.js';
import { FrogView, getShared } from './frog.js';
import { Crowd } from './crowd.js';
import { makeRng, clamp } from './rng.js';
import { UNIT } from './ragdoll.js';
import { KINDS, CELL, DAY, rect, buildingAt, bedsOf, jobsOf, wardOf, storeFull } from './town.js';
import { worry } from './life.js';
import { lookKey } from './coats.js';
import { isWaiting } from './works.js';
import { BuildingView, Ghost, setNight } from './buildings.js';
import { WeatherView, iceMaterial, ICE_Z } from './weather.js';
import { seasonOf } from './seasons.js';
import { dress } from './yearlook.js';
import { RabbitView } from './rabbit.js';
import { RABBITS } from './rabbits.js';
import { murkOf } from './water.js';
import { trails, inGap } from './valley.js';
import { paintAreas, paintDetails, paintTrails, onTrail, pineGeos, rockGeo, moundGeo, TrailView, StonesView, gapLabel } from './valleyview.js';

const TAU = Math.PI * 2;
// The painted part of the ground reaches this far past the open land. Beyond it the ground is plain dark green.
const TX = 300, TY0 = -400, TY1 = H + 300;
const POND_STEPS = 96;

const lambert = (o) => new THREE.MeshLambertMaterial(o);

function canvasOf(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function textureOf(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A small picture used for a floating effect, drawn once.
function sprite64(draw) {
  const c = canvasOf(64, 64);
  const g = c.getContext('2d');
  g.translate(32, 32);
  draw(g);
  return textureOf(c);
}

function pondPoints(p, scale) {
  const pts = [];
  for (let i = 0; i < POND_STEPS; i++) pts.push(pondEdge(p, (i / POND_STEPS) * TAU, scale));
  return pts;
}

// The little picture over a frog's head while it spends time with another.
function socialIcon(a) {
  switch (a.kind) {
    case 'chat': return a.talking ? 'chat' : null;
    case 'hug': return a.t > 0.35 ? 'heart' : null;
    case 'highfive': return a.t > 0.95 ? 'star' : null;
    case 'dance': case 'duet': return 'note';
    case 'leapfrog': case 'chase': return a.lead ? 'laugh' : null;
    case 'squabble': return 'angry';
    case 'court': return a.lead ? (a.t < 3.4 ? 'note' : 'heart') : a.t > 3.6 ? 'heart' : null;
    case 'date': return a.t < 1.1 ? null : a.click ? 'heart' : 'angry';
    default: return null;
  }
}

export class Renderer {
  constructor(canvas, sim, cam) {
    this.canvas = canvas;
    this.sim = sim;
    this.cam = cam;
    this.time = 0;
    this.rng = makeRng(20240607);

    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2f6f43);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 50, 9000);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9fd08a, 1.8);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff3d8, 2.3);
    this.sun.position.set(-0.55, 1, 0.5);
    this.scene.add(this.sun);
    this.rim = new THREE.DirectionalLight(0xd8f4ff, 0.7);
    this.rim.position.set(0.7, 0.5, -0.6);
    this.scene.add(this.rim);
    this.night = 0;
    this.nightGround = new THREE.Color(0x1d3f52);
    this.moonColor = new THREE.Color(0x9db7ff);
    this.duskColor = new THREE.Color(0xffa860);
    // Set from outside: the plan being placed, and the frog or building the player has chosen.
    this.ghostPlan = null;
    this.chosenFrog = null;
    this.chosenBuilding = null;
    this.scenery = [];

    this.buildSky();
    this.buildLand();
    this.buildFrogs();
    this.buildTown();
    this.buildEffects();
    this.buildButterflies();
    this.weather = new WeatherView(this, this.seasonal);
  }

  // ---- building the scene ----

  // The land itself: made again whenever the town opens a new area, or a trail comes into view.
  buildLand() {
    const again = !!this.land, keep = this.rng;
    if (again) {
      this.scene.remove(this.land);
      for (const t of this.trails) t.dispose();
      this.land.traverse((o) => {
        o.geometry?.dispose();
        if (o.isInstancedMesh) o.dispose();
        if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
      });
      // Drawn from the same dice each time, so that the old ground looks just as it did.
      this.rng = makeRng(20240607);
    }
    this.land = new THREE.Group();
    this.scene.add(this.land);
    this.scenery = [];
    this.landKey = this.landIs();
    this.trailIds = trails(this.sim);
    this.cam.span = spanOf(this.sim.world);
    this.buildGround();
    this.buildPonds();
    this.buildPads();
    this.buildScenery();
    this.tagBox = document.getElementById('tags');
    this.trails = this.trailIds.map((id) => new TrailView(this, id));
    this.stones = new StonesView(this.land);
    if (again) {
      this.rng = keep;
      this.buildingCount = -1; // so the grass under the buildings is cleared again
      this.fitGrid();
      this.weather.attach(this.seasonal);
    }
  }

  landIs() { return `${this.sim.world.rev}:${trails(this.sim).join()}`; }

  // Nothing above the meadow is ever seen directly, but glossy things reflect it:
  // a pale sky with a couple of bright patches, like a toy under studio lights.
  buildSky() {
    const env = new THREE.Scene();
    const dome = new THREE.SphereGeometry(60, 24, 16);
    const pos = dome.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const top = new THREE.Color(0xdff1ff), mid = new THREE.Color(0xf4fbe6), low = new THREE.Color(0x5fae55), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i) / 60;
      if (h > 0) c.copy(mid).lerp(top, h); else c.copy(mid).lerp(low, Math.min(1, -h * 2.5));
      col.set([c.r, c.g, c.b], i * 3);
    }
    dome.setAttribute('color', new THREE.BufferAttribute(col, 3));
    env.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const lamp = (x, y, z, size, power) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power * 0.94) }));
      m.position.set(x, y, z);
      env.add(m);
    };
    lamp(-28, 42, 24, 11, 9);
    lamp(30, 30, 30, 7, 5);
    lamp(10, 46, -30, 9, 4);
    const pm = new THREE.PMREMGenerator(this.gl);
    this.scene.environment = pm.fromScene(env, 0.03).texture;
    this.scene.environmentIntensity = 0.32;
    pm.dispose();
  }

  buildGround() {
    const world = this.sim.world, rng = this.rng, { x0, x1 } = this.cam.span;
    // Little flecks, so the grass is not one flat colour.
    const flecks = [];
    for (let i = 0; i < 2600; i++) flecks.push([rng.range(10, W - 10), rng.range(10, H - 10), rng.chance(0.5)]);
    // One painted sheet for each open area, those at the ends reaching out into the woods.
    const cols = world.open.map((id) => AREAS[id].col);
    this.grounds = cols.map((col) => {
      const lo = col * W - (col === cols[0] ? TX : 0), hi = (col + 1) * W + (col === cols.at(-1) ? TX : 0);
      return this.groundTile(lo, hi, x0, x1, flecks);
    });
    // The parts of the scene that change with the seasons and the weather.
    this.seasonal = { grounds: this.grounds, leaves: [], tufts: [], reeds: [], flowers: [], ice: [], pads: [], water: null };
  }

  // The ground from `lo` to `hi` across, painted in one picture. The land runs from x0 to x1.
  groundTile(lo, hi, x0, x1, flecks) {
    const world = this.sim.world;
    const cw = Math.round((1024 * (hi - lo)) / (W + TX * 2)), ch = 1600;
    const c = canvasOf(cw, ch);
    const g = c.getContext('2d');
    g.fillStyle = '#2f6f43';
    g.fillRect(0, 0, cw, ch);
    g.setTransform(cw / (hi - lo), 0, 0, ch / (TY1 - TY0), (-lo * cw) / (hi - lo), (-TY0 * ch) / (TY1 - TY0));

    // The meadow, fading softly into the darker woods around it.
    const soft = (color, grow, blur) => {
      g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = blur;
      g.beginPath();
      if (g.roundRect) g.roundRect(x0 - grow, -grow, x1 - x0 + grow * 2, H + grow * 2, 120 + grow);
      else g.rect(x0 - grow, -grow, x1 - x0 + grow * 2, H + grow * 2);
      g.fill();
      g.shadowBlur = 0;
    };
    soft('#3d8a49', 130, 50);
    soft('#58a94f', 40, 40);
    soft('#74c556', -30, 34);
    paintAreas(g, world);
    const near = (x, r) => x > lo - r && x < hi + r;

    // Lighter and darker patches.
    for (const p of world.patches) {
      if (!near(p.x, p.rx * 1.3)) continue;
      g.save();
      g.translate(p.x, p.y);
      g.scale(p.rx * 1.3, p.ry * 1.9);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, p.light ? 'rgba(170,232,110,0.32)' : 'rgba(70,160,70,0.26)');
      grad.addColorStop(1, p.light ? 'rgba(170,232,110,0)' : 'rgba(70,160,70,0)');
      g.fillStyle = grad;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    g.lineCap = 'round';
    g.lineWidth = 1.7;
    for (const id of world.open) for (const [fx, y, pale] of flecks) {
      const x = fx + AREAS[id].col * W;
      if (!near(x, 4)) continue;
      g.strokeStyle = pale ? 'rgba(215,250,150,0.22)' : 'rgba(60,150,66,0.2)';
      g.beginPath();
      g.moveTo(x - 2.4, y - 3);
      g.lineTo(x, y);
      g.lineTo(x + 2.4, y - 3);
      g.stroke();
    }
    paintDetails(g, world);
    paintTrails(g, this.trailIds);
    // Soft shadows under the scenery.
    const shade = (x, y, r, a) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(20,70,40,${a})`);
      grad.addColorStop(0.6, `rgba(20,70,40,${a * 0.7})`);
      grad.addColorStop(1, 'rgba(20,70,40,0)');
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (const p of world.props) {
      if (!near(p.x, 60) || onTrail(this.trailIds, p.x, p.y)) continue;
      if (p.type === 'tree' || p.type === 'pine') shade(p.x + 6, p.y + 4, 50 * p.s, 0.4);
      else if (p.type === 'bush') shade(p.x + 3, p.y + 2, 28 * p.s, 0.36);
      else if (p.type === 'mushroom') shade(p.x + 1, p.y + 1, 10 * p.s, 0.34);
      else if (p.type === 'pebble') shade(p.x + 1, p.y + 1, 9 * p.s, 0.3);
      else if (p.type === 'rock') shade(p.x + 2, p.y + 3, 30 * p.s, 0.34);
      else if (p.type === 'reed') shade(p.x, p.y, 9, 0.22);
    }
    // A sandy rim around each pond.
    g.lineJoin = 'round';
    for (const p of world.ponds) {
      if (!near(p.cx, p.rx * 1.4)) continue;
      const pts = pondPoints(p, 1);
      g.beginPath();
      pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
      g.closePath();
      for (const [width, color] of [[46, 'rgba(240,226,170,0.3)'], [30, 'rgba(240,226,170,0.75)'], [20, '#efe0aa'], [7, '#e0cd92']]) {
        g.lineWidth = width;
        g.strokeStyle = color;
        g.stroke();
      }
    }

    const map = textureOf(c);
    map.anisotropy = Math.min(8, this.gl.capabilities.getMaxAnisotropy());

    // Where this is the end of the land, the plain ground goes on far beyond the picture.
    const far = 3200, l = lo < x0 ? lo - far : lo, r = hi > x1 ? hi + far : hi;
    const shape = new THREE.Shape([[l, -far], [r, -far], [r, H + far], [l, H + far]].map(([x, y]) => new THREE.Vector2(x, y)));
    for (const p of world.ponds) if (p.cx > lo && p.cx < hi) shape.holes.push(new THREE.Path(pondPoints(p, 1).map((q) => new THREE.Vector2(q.x, q.y))));
    const geo = flat(shape, 0);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - lo) / (hi - lo), 1 - (pos.getZ(i) - TY0) / (TY1 - TY0));
    const ground = new THREE.Mesh(geo, lambert({ map }));
    this.land.add(ground);
    return ground;
  }

  buildPonds() {
    // Wavy pale lines that drift slowly across the water.
    const c = canvasOf(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#43b9d6';
    g.fillRect(0, 0, 256, 256);
    g.lineCap = 'round';
    const rng = this.rng;
    for (let i = 0; i < 30; i++) {
      const x = rng.range(0, 256), y = rng.range(0, 256), len = rng.range(18, 46), bend = rng.range(-5, 5);
      g.strokeStyle = `rgba(215,250,255,${rng.range(0.25, 0.5)})`;
      g.lineWidth = rng.range(2.2, 4.2);
      for (const ox of [-256, 0, 256]) {
        for (const oy of [-256, 0, 256]) {
          g.beginPath();
          g.moveTo(x + ox - len / 2, y + oy);
          g.quadraticCurveTo(x + ox, y + oy + bend, x + ox + len / 2, y + oy);
          g.stroke();
        }
      }
    }
    this.waterMap = textureOf(c);
    this.waterMap.wrapS = this.waterMap.wrapT = THREE.RepeatWrapping;
    const waterMat = new THREE.MeshStandardMaterial({
      map: this.waterMap, transparent: true, opacity: 0.8, roughness: 0.16, depthWrite: false, envMapIntensity: 0.5,
    });
    this.seasonal.water = []; // one for each pond, as each gets dirty by itself
    this.scum = [];
    const iceMat = iceMaterial();
    const bankMat = lambert({ vertexColors: true, side: THREE.DoubleSide });
    const bedMat = lambert({ color: 0x2b8f9e });
    const sand = new THREE.Color(0xe9d9a2), deep = new THREE.Color(0x2f93a0);

    for (const p of this.sim.world.ponds) {
      const top = pondPoints(p, 1), low = pondPoints(p, 0.86);
      // The sloping bank.
      const n = POND_STEPS;
      const pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
      for (let i = 0; i < n; i++) {
        pos.set([top[i].x, 0, top[i].y, low[i].x, -POND_DEPTH, low[i].y], i * 6);
        col.set([sand.r, sand.g, sand.b, deep.r, deep.g, deep.b], i * 6);
        const a = i * 2, b = ((i + 1) % n) * 2;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      const bank = new THREE.BufferGeometry();
      bank.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      bank.setAttribute('color', new THREE.BufferAttribute(col, 3));
      bank.setIndex(idx);
      bank.computeVertexNormals();
      this.land.add(new THREE.Mesh(bank, bankMat));
      this.land.add(new THREE.Mesh(flat(outline(low), -POND_DEPTH), bedMat));

      const water = flat(outline(top), WATER_Z);
      const wp = water.attributes.position, uv = water.attributes.uv;
      for (let i = 0; i < wp.count; i++) uv.setXY(i, wp.getX(i) / 240, wp.getZ(i) / 240);
      const mine = waterMat.clone();
      this.seasonal.water.push(mine);
      const mesh = new THREE.Mesh(water, mine);
      mesh.renderOrder = 1;
      this.land.add(mesh);

      // Rafts of green scum that spread out from the banks as the water gets dirty.
      const spots = [], srng = makeRng(77 + p.id);
      const many = p.id === 0 ? 46 : p.id === 2 ? 34 : 16;
      for (let i = 0; i < many; i++) {
        const u = i / many, e = pondEdge(p, srng.range(0, TAU), 0.93 - u * 0.62 + srng.range(-0.05, 0.05));
        spots.push({ x: e.x, y: e.y, r: srng.range(9, 24) * (p.id === 0 ? 1 : 0.7), rot: srng.range(0, TAU), from: 0.14 + u * 0.7 });
      }
      const blob = new THREE.Shape();
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5); blob[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      const raft = new THREE.InstancedMesh(flat(blob, 0), lambert({ color: 0x9dc04a, transparent: true, opacity: 0.86, depthWrite: false }), many);
      raft.renderOrder = 1.5;
      raft.frustumCulled = false;
      raft.visible = false;
      this.land.add(raft);
      this.scum.push({ raft, spots, shown: -1 });

      // The ice that covers it in winter.
      const sheet = flat(outline(top), ICE_Z);
      const ip = sheet.attributes.position, iuv = sheet.attributes.uv;
      for (let i = 0; i < ip.count; i++) iuv.setXY(i, ip.getX(i) / 300, ip.getZ(i) / 300);
      const ice = new THREE.Mesh(sheet, iceMat);
      ice.renderOrder = 1;
      ice.visible = false;
      this.land.add(ice);
      this.seasonal.ice.push(ice);
    }
  }

  // Spreads or clears the scum on each pond to match how dirty the water is.
  syncScum() {
    this.scum.forEach((s, i) => {
      const murk = this.sim.world.frozen ? 0 : murkOf(this.sim.town, i);
      if (Math.abs(murk - s.shown) < 0.01) return;
      s.shown = murk;
      s.raft.visible = murk > 0.14;
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      s.spots.forEach((o, k) => {
        const grow = Math.max(0.0001, Math.min(1, (murk - o.from) * 5)) * o.r;
        m.compose(new THREE.Vector3(o.x, WATER_Z + 0.25 + k * 0.004, o.y), q.setFromAxisAngle(up, o.rot), new THREE.Vector3(grow, 1, grow * 0.8));
        s.raft.setMatrixAt(k, m);
      });
      s.raft.instanceMatrix.needsUpdate = true;
    });
  }

  buildPads() {
    const leaf = new THREE.Shape();
    leaf.moveTo(0, 0);
    leaf.absarc(0, 0, 1, 0.3, TAU - 0.3, false);
    leaf.lineTo(0, 0);
    const top = flat(leaf, 0, 30);
    const under = flat(leaf, -0.7, 30);
    const topMat = lambert({ color: 0x62c468 }), underMat = lambert({ color: 0x3f9d50 });

    // A lotus: a ring of pink petals round a yellow middle.
    const parts = [ball(2, 0, 3, 0, 1, 1, 1, { color: 0xffd84a })];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      parts.push({ g: new THREE.SphereGeometry(1, 10, 8), m: mat(Math.sin(a) * 4.2, 2.6, Math.cos(a) * 4.2, 2.5, 1.1, 4.8, -0.5, a), color: 0xff9fc6 });
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      parts.push({ g: new THREE.SphereGeometry(1, 10, 8), m: mat(Math.sin(a) * 2.2, 3.6, Math.cos(a) * 2.2, 1.9, 0.9, 3.6, -1.0, a), color: 0xffd3e4 });
    }
    const lotus = merge(parts);
    const lotusMat = lambert({ vertexColors: true });

    this.pads = this.sim.world.pads.map((pad) => {
      const group = new THREE.Group();
      const a = new THREE.Mesh(top, topMat), b = new THREE.Mesh(under, underMat);
      a.scale.set(pad.r, 1, pad.r);
      b.scale.set(pad.r * 1.05, 1, pad.r * 1.05);
      group.add(a, b);
      if (pad.flower) {
        const f = new THREE.Mesh(lotus, lotusMat);
        f.position.set(-pad.r * 0.74, 0, 0);
        group.add(f);
      }
      group.rotation.y = pad.rot;
      group.position.set(pad.x, PAD_Z, pad.y);
      this.land.add(group);
      this.seasonal.pads.push(group);
      return group;
    });
  }

  // Many copies of one model, each with its own place, size and tint. Each area has a
  // few batches of its own, so that those out of sight are not drawn. Returns the batches.
  instances(geo, material, all) {
    const out = [];
    for (const id of this.sim.world.open) {
      const here = all.filter((it) => (it.area || 'home') === id);
      // A lot of them, over the length of an area: a batch for each third of it.
      if (here.length > 30) for (let k = 0; k < 3; k++) out.push(this.batch(geo, material, here.filter((it) => clamp(Math.floor(it.y / 600), 0, 2) === k)));
      else out.push(this.batch(geo, material, here));
    }
    return out.filter(Boolean);
  }

  batch(geo, material, items) {
    if (!items.length) return null;
    const mesh = new THREE.InstancedMesh(geo, material, items.length);
    const o = new THREE.Object3D(), c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.x, it.h ?? 0, it.y);
      o.rotation.set(0, it.rot ?? 0, 0);
      o.scale.set(it.s, it.s * (it.tall ?? 1), it.s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      if (it.color !== undefined) mesh.setColorAt(i, c.set(it.color));
    });
    this.land.add(mesh);
    this.scenery.push({ mesh, items });
    return mesh;
  }

  // Hides the grass tufts, flowers and pebbles where a building stands, and puts them back if it goes.
  clearGround() {
    const small = new Set(['tuft', 'flower', 'mushroom', 'pebble', 'rock', 'reed']);
    const o = this.scratch || new THREE.Object3D();
    const town = this.sim.town;
    for (const { mesh, items } of this.scenery) {
      let changed = false;
      items.forEach((it, i) => {
        if (!small.has(it.type)) return;
        const hide = !!buildingAt(town, it.x, it.y, 4);
        if (hide === !!it.hidden) return;
        it.hidden = hide;
        o.position.set(it.x, it.h ?? 0, it.y);
        o.rotation.set(0, it.rot ?? 0, 0);
        const s = hide ? 0 : it.s;
        o.scale.set(s, s * (it.tall ?? 1), s);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
        changed = true;
      });
      if (changed) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  buildScenery() {
    const rng = this.rng, { x0, x1 } = this.cam.span, ids = this.trailIds;
    const by = { tuft: [], flower: [], mushroom: [], pebble: [], reed: [], bush: [], tree: [], pine: [], rock: [], mound: [] };
    for (const p of this.sim.world.props) {
      // Trees along the near edge would hide the meadow behind them, so they become bushes.
      const type = (p.type === 'tree' || p.type === 'pine') && p.y > H - 110 ? 'bush' : p.type;
      if ((type === 'tree' || type === 'bush') && onTrail(ids, p.x, p.y)) continue;
      by[type].push({ ...p, rot: p.seed * TAU });
    }
    // More woods beyond the fence of bushes, so the view never runs out of scenery.
    // Behind Pebble Hill are pines, and bare round hills.
    const wood = (p) => {
      if (onTrail(ids, p.x, p.y)) return;
      p.area = areaAt(clamp(p.x, x0 + 1, x1 - 1));
      by[p.area === 'hill' ? 'pine' : 'tree'].push(p);
    };
    for (let y = -70; y > -450; y -= 120) {
      for (let x = x0 - 380; x < x1 + 380; x += 120) wood({ x: x + rng.range(-28, 28), y: y + rng.range(-24, 24), s: rng.range(1, 1.45), seed: rng() });
    }
    for (const side of [-1, 1]) {
      for (let col = 0; col < 3; col++) {
        for (let y = -40; y < H + 60; y += 120) {
          const x = side < 0 ? x0 - 95 - col * 120 : x1 + 95 + col * 120;
          wood({ x: x + rng.range(-28, 28), y: y + rng.range(-26, 26), s: rng.range(0.95, 1.3), seed: rng() });
        }
      }
    }
    for (let x = x0 - 300; x < x1 + 300; x += 60) {
      by.bush.push({ area: areaAt(clamp(x, x0 + 1, x1 - 1)), x: x + rng.range(-14, 14), y: H + 46 + rng.range(-10, 10), s: rng.range(1, 1.4), seed: rng() });
    }

    if (this.sim.world.open.includes('hill')) {
      const hx = AREAS.hill.col * W;
      for (const [x, y, s, tall] of [[hx + 260, -330, 330, 0.62], [hx + 760, -400, 420, 0.7], [hx + W + 420, 180, 330, 0.7], [hx + W + 470, 820, 400, 0.6], [hx + W + 430, 1480, 340, 0.66]]) by.mound.push({ x, y, s, tall, area: 'hill', seed: (x % 97) / 97, h: -14 });
    }

    const green = (it, a, b) => new THREE.Color(a).lerp(new THREE.Color(b), it.seed);

    // Grass tufts.
    const blade = (lean, turn, h) => ({ g: new THREE.ConeGeometry(2.1, h, 5), m: mat(Math.sin(turn) * 2.4, h / 2 - 0.5, Math.cos(turn) * 2.4, 1, 1, 1, lean, turn) });
    const S = this.seasonal;
    const keep = (list, material) => { list.push(material); return material; };
    this.instances(merge([blade(0.1, 0, 13), blade(0.42, 2.2, 10), blade(0.42, 4.3, 11)]), keep(S.tufts, lambert({})),
      by.tuft.map((p) => ({ ...p, rot: p.seed * TAU, color: green(p, 0x58b84c, 0x8fda62) })));

    // Flowers: tinted petals, and a stem and middle that are not tinted.
    const petals = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      petals.push({ g: new THREE.SphereGeometry(1, 6, 4), m: mat(Math.sin(a) * 2.6, 10.6, Math.cos(a) * 2.6, 2.3, 1.1, 2.3) });
    }
    const petalColors = [0xffffff, 0xff9ec4, 0xffd84a, 0xb9a2ff];
    S.flowers.push(...this.instances(merge(petals), lambert({}), by.flower.map((p) => ({ ...p, color: petalColors[p.color] }))));
    S.flowers.push(...this.instances(merge([
      { g: new THREE.CylinderGeometry(0.6, 0.7, 10, 5), m: mat(0, 5, 0), color: 0x4f9d47 },
      ball(1.9, 0, 11.1, 0, 1, 0.8, 1, { color: 0xffb93c, w: 8, h: 6 }),
      { g: new THREE.SphereGeometry(1, 6, 5), m: mat(2.6, 3.4, 0, 2.6, 0.5, 1.3, 0, 0, 0.4), color: 0x58ad4c },
    ]), lambert({ vertexColors: true }), by.flower.map((p) => ({ ...p, color: p.color === 2 ? 0xfff1e0 : 0xffffff }))));

    // Mushrooms.
    this.instances(new THREE.SphereGeometry(7.6, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1, 0.72, 1).translate(0, 5.5, 0), dress(lambert({})),
      by.mushroom.map((p) => ({ ...p, color: p.color ? 0xdca561 : 0xea5a4c })));
    const dots = [{ g: new THREE.CylinderGeometry(2.5, 3.3, 7, 8), m: mat(0, 3.5, 0), color: 0xfff3da }];
    for (const [x, y, z, r] of [[0, 10.6, 0, 1.5], [4.2, 8.6, 1.5, 1.2], [-3.6, 8.9, 2.6, 1.3], [-1.4, 8.7, -4.4, 1.2], [3, 8.2, -4, 1]]) {
      dots.push(ball(r, x, y, z, 1, 0.6, 1, { color: 0xffffff, w: 8, h: 6 }));
    }
    this.instances(merge(dots), lambert({ vertexColors: true }), by.mushroom.map((p) => ({ ...p, color: undefined })));

    // Pebbles.
    this.instances(new THREE.IcosahedronGeometry(6, 1).scale(1, 0.55, 0.8).translate(0, 1.6, 0), lambert({}),
      by.pebble.map((p) => ({ ...p, color: new THREE.Color(0xa9aaa6).lerp(new THREE.Color(0xd3d0c4), p.seed) })));

    // Cattails.
    const reed = [];
    for (const [x, z, h, lean, turn] of [[0, 0, 56, 0.05, 0], [5, 3, 44, 0.16, 1.4], [-4, 4, 50, 0.13, 4.2]]) {
      reed.push({ g: new THREE.CylinderGeometry(0.8, 1.1, h, 4, 1, true).translate(0, h / 2, 0), m: mat(x, 0, z, 1, 1, 1, lean, turn), color: 0x5fa34c });
      reed.push({ g: new THREE.CapsuleGeometry(2.5, 8, 2, 6).translate(0, h - 9, 0), m: mat(x, 0, z, 1, 1, 1, lean, turn), color: 0x8a5632 });
      reed.push({ g: new THREE.SphereGeometry(1, 5, 4), m: mat(x + 5 * Math.sin(turn), 9, z + 5 * Math.cos(turn), 1.6, 9, 0.8, 0.5, turn), color: 0x6cb555 });
    }
    this.instances(merge(reed), keep(S.reeds, lambert({ vertexColors: true })), by.reed);

    // Bushes.
    const lump = { w: 8, h: 6 };
    this.instances(merge([ball(17, 0, 11, 0, 1, 0.9, 1, lump), ball(12, -14, 8, 3, 1, 0.9, 1, lump), ball(11.5, 13, 7.5, -2, 1, 0.9, 1, lump), ball(9, 3, 6, 11, 1, 0.9, 1, lump)]),
      keep(S.leaves, dress(lambert({}), { leaves: true })), by.bush.map((p) => ({ ...p, color: green(p, 0x3f9d4c, 0x55b558) })));

    // Trees: a trunk and a cloud of leaves.
    this.instances(new THREE.CylinderGeometry(6.5, 9.5, 50, 8).translate(0, 25, 0), lambert({ color: 0x9a6a3e }), by.tree);
    this.instances(merge([ball(37, 0, 78, 0, 1, 0.92, 1, lump), ball(25, -24, 62, 8, 1, 0.9, 1, lump), ball(25, 23, 60, -7, 1, 0.9, 1, lump), ball(22, 2, 58, 22, 1, 0.9, 1, lump)]),
      keep(S.leaves, dress(lambert({}), { leaves: true })), by.tree.map((p) => ({ ...p, color: green(p, 0x38924a, 0x53b257) })));

    // Pebble Hill's pines, boulders and far-off hills.
    if (by.pine.length) {
      const pine = pineGeos();
      this.instances(pine.trunk, lambert({ color: 0x8a5d39 }), by.pine);
      this.instances(pine.leaves, dress(lambert({})), by.pine.map((p) => ({ ...p, color: green(p, 0x2f7d55, 0x4a9a62) })));
      this.instances(rockGeo(), dress(lambert({})), by.rock.map((p) => ({ ...p, color: green(p, 0xb4afa2, 0xd9d3c2) })));
      this.instances(moundGeo(), keep(S.tufts, dress(lambert({}))), by.mound.map((p) => ({ ...p, color: green(p, 0x8fbf62, 0xa9cc72) })));
    }
  }

  buildFrogs() {
    const blob = canvasOf(64, 64);
    const g = blob.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const shadowMap = textureOf(blob);
    this.shadowMap = shadowMap;
    const shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

    this.shadowGeo = shadowGeo;
    // Only frogs still about are drawn; the long gone cost nothing.
    this.frogs = this.sim.frogs.filter((f) => f.state !== 'gone').map((f) => this.frogView(f));
    this.frogCount = this.sim.frogs.length;

    // A ring on the ground showing where a carried frog will come down.
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 1, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.ring.renderOrder = 3;
    this.ring.visible = false;
    this.scene.add(this.ring);
  }

  // What a frog's model depends on: when this changes (it grows old, say) the model is made again.
  static lookOf(f) {
    return `${lookKey(f)}:${f.stage === 'elder'}:${f.rare}:${!!f.ill && !f.dead}`;
  }

  // The model, shadow, name tag and sign for one frog.
  frogView(f) {
    {
      const view = new FrogView(f, this.scene);
      let tag = null, mark = null;
      if (this.tagBox) {
        tag = document.createElement('div');
        tag.className = 'tag';
        tag.textContent = f.name;
        mark = document.createElement('div');
        mark.className = 'mark';
        this.tagBox.append(tag, mark);
      }
      return { f, view, tag, shown: false, mark, worry: null, name: f.name, look: Renderer.lookOf(f) };
    }
  }

  // A frog laid to rest or gone for good: its body, shadow and labels are cleared away.
  dropView(v) {
    v.view.dispose(this.scene);
    v.tag?.remove();
    v.mark?.remove();
    return false;
  }

  // ---- the town ----

  buildTown() {
    this.bviews = new Map();
    this.buildingCount = -1;
    this.ghost = new Ghost(this.scene);

    // Faint squares over the meadow while a building is being placed.
    const c = canvasOf(64, 64);
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, 64, 64);
    const map = textureOf(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    this.grid = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.22, depthWrite: false }));
    this.fitGrid();
    this.grid.renderOrder = 2;
    this.grid.visible = false;
    this.scene.add(this.grid);

    // A label that says what letting go of the frog here would do.
    this.hoverTag = document.createElement('div');
    this.hoverTag.className = 'tag hover';
    this.tagBox?.append(this.hoverTag);

    // Fireflies for the night.
    const glow = sprite64((gg) => {
      const grad = gg.createRadialGradient(0, 0, 0, 0, 0, 30);
      grad.addColorStop(0, 'rgba(255,255,220,1)');
      grad.addColorStop(0.25, 'rgba(230,255,120,0.8)');
      grad.addColorStop(1, 'rgba(200,255,80,0)');
      gg.fillStyle = grad;
      gg.fillRect(-32, -32, 64, 64);
    });
    this.fireflies = [];
    for (let i = 0; i < 18; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.visible = false;
      this.scene.add(sp);
      this.fireflies.push({ sp, x: this.rng.range(120, W - 120), y: this.rng.range(160, H - 260), phase: this.rng.range(0, 40), rate: this.rng.range(0.5, 1.1) });
    }
  }

  // Stretches the grid of squares over all the open land.
  fitGrid() {
    const { x0, x1 } = this.cam.span;
    this.grid.scale.x = (x1 - x0) / W;
    this.grid.position.set((x0 + x1) / 2, 0.5, H / 2);
    this.grid.material.map.repeat.set((x1 - x0) / CELL, H / CELL);
  }

  // Fireflies and butterflies are few, so each keeps to whichever area is being looked at.
  // Returns how far to shift one that would be at `x` in the home meadow.
  nearView(x) {
    const { x0, x1 } = this.cam.span;
    return clamp(Math.round((this.cam.x - x) / W), x0 / W, x1 / W - 1) * W;
  }

  // A frog's work clothes: a hat for its job, or a hard hat while it helps build,
  // and a tool in its hand while it is at work.
  outfit(f) {
    const town = this.sim.town;
    const job = f.job !== null ? town.buildings.find((b) => b.id === f.job) : null;
    const building = (f.act && f.act.type === 'build') || (f.errand && f.errand.type === 'build');
    const HATS = { farm: 'straw', reeds: 'bucket', nursery: 'bonnet', graveyard: 'top', clinic: 'nurse', herbs: 'leaf', guard: 'acorn', tower: 'feather', hut: 'sou', quarry: 'hard', bigreeds: 'bucket' };
    const hat = f.dead ? null : job ? HATS[job.kind] || 'bucket' : building ? 'hard' : null;
    // A frog that is leaving town carries its bundle on a stick.
    let tool = f.dead ? null : f.away ? 'bundle' : f.state === 'act' && f.act ? f.act.tool || null : null;
    if (tool === 'none') tool = null;
    // A guard carries its spear whenever it is on duty.
    if (!f.dead && job && job.kind === 'guard' && (tool || (f.state === 'act' && f.act && (f.act.type === 'fight' || f.act.type === 'ready')) || (f.errand && (f.errand.type === 'fight' || f.errand.type === 'ready')))) tool = 'spear';
    return [hat, tool, !!f.ill && !f.dead];
  }

  // Keeps one model per building, adding and removing them as the town changes.
  syncTown(t, dt) {
    const sim = this.sim, town = sim.town, cam = this.cam;
    const seen = new Set();
    const held = sim.held;
    const under = held && !inGap(sim, held.hx, held.hy) ? buildingAt(town, held.hx, held.hy) : null;
    let label = null;
    for (const b of town.buildings) {
      seen.add(b.id);
      let v = this.bviews.get(b.id);
      if (!v) {
        v = new BuildingView(b, this.scene, this.shadowMap);
        v.mark = document.createElement('div');
        v.mark.className = 'bmark';
        this.tagBox?.append(v.mark);
        v.markText = null;
        this.bviews.set(b.id, v);
      }
      let glow = 0;
      if (held) {
        const what = sim.wouldAccept(held, b);
        if (b === under) {
          glow = what === 'full' || what === 'young' ? 4 : what === 'none' ? 0 : 2;
          const k = KINDS[b.kind];
          label = what === 'treat' ? `Treat here: ${wardOf(b) - (b.patients || []).length} free` : what === 'bury' ? 'Lay to rest' : what === 'young' ? 'Too young' : what === 'build' ? 'Help build' : what === 'job' ? `${k.job}: ${jobsOf(b) - b.workers.length} free` : what === 'home' ? `Move in: ${bedsOf(b) - b.residents.length} free` : what === 'same' ? (held.ward === b.id ? 'Being treated here' : k.jobs ? 'Works here' : 'Lives here') : what === 'full' ? 'Full' : null;
        } else if (what === 'build' || what === 'job' || what === 'home' || what === 'bury' || what === 'treat') glow = 1;
      } else if (this.chosenBuilding === b.id) glow = 3;
      b.busy = sim.here.some((f) => f.state === 'act' && f.act.type === 'build' && f.act.b === b.id);
      v.update(b, t, dt, glow, b.residents.map((id) => sim.frogs[id]).filter(Boolean), sim);

      // A little sign over it: how far along the building work is, who is asleep inside, a full store.
      let text = '';
      if (isWaiting(b)) text = '<span class="full">Ready for the next stage</span>';
      else if (!b.built) text = `<i class="bar"><b style="width:${Math.round(b.progress * 100)}%"></b></i>`;
      else if (sim.here.some((f) => f.state === 'inside' && f.ward === b.id)) text = '<span class="care">+</span>';
      else if (sim.here.some((f) => f.state === 'inside' && f.ward === null && (f.home === b.id || f.nest === b.id))) text = '<span class="zzz">z<small>z</small><small>z</small></span>';
      else if (b.workers.length && storeFull(this.sim.town, b)) text = '<span class="full">Store full</span>';
      if (text !== v.markText) { v.mark.innerHTML = text; v.markText = text; v.mark.style.display = text ? 'block' : 'none'; }
      if (text) {
        const p = cam.toScreen(v.x, v.y, (b.built ? v.tall : v.high ? v.high + 10 : 34) + 14);
        v.mark.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
        this.tuck(v.mark, p, 44);
      }
    }
    for (const [id, v] of this.bviews) {
      if (seen.has(id)) continue;
      v.dispose(this.scene);
      v.mark.remove();
      this.bviews.delete(id);
    }
    if (town.buildings.length !== this.buildingCount) {
      this.buildingCount = town.buildings.length;
      this.clearGround();
    }

    // Over a gap in the trees: what going through it would mean.
    const gap = held && !under ? gapLabel(sim, held) : null;
    if (gap) label = gap.text;
    if (label && (under || gap)) {
      const v = gap || this.bviews.get(under.id);
      const p = cam.toScreen(v.x, v.y, 0);
      this.hoverTag.textContent = label;
      this.hoverTag.style.transform = `translate(${p.x.toFixed(1)}px, ${(p.y + 44).toFixed(1)}px) translate(-50%, 0)`;
    }
    if (!!label !== this.hoverShown) { this.hoverShown = !!label; this.hoverTag.style.display = label ? 'block' : 'none'; }

    this.ghost.set(this.ghostPlan, t);
    this.grid.visible = !!this.ghostPlan;
  }

  // Signs make way for the counters and buttons along the top, rather than poking out behind them.
  tuck(el, p, half) {
    const y = p.y - 22 - (this.roof ??= document.getElementById('hud')?.offsetTop ?? 10) + 10;
    const under = y < 58 || (y < 102 && p.x + half > this.cam.vw - 128);
    if (el.under !== under) { el.under = under; el.style.visibility = under ? 'hidden' : ''; }
  }

  // Day and night: how dark it is now, from 0 (broad day) to 1 (night).
  light(t) {
    const smooth = (u) => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };
    let f = this.sim.town.clock / DAY;
    if (f < 0.04) f += 1;
    const n = f < 0.68 ? 0 : f < 0.77 ? smooth((f - 0.68) / 0.09) : f < 0.955 ? 1 : 1 - smooth((f - 0.955) / 0.075);
    this.night = n;
    const glowing = 4 * n * (1 - n); // sunset and sunrise
    this.hemi.intensity = 1.8 - 0.9 * n;
    this.hemi.color.setRGB(1 - 0.5 * n, 1 - 0.38 * n, 1 - 0.1 * n);
    this.hemi.groundColor.set(0x9fd08a).lerp(this.nightGround, n);
    this.sun.intensity = 2.3 - 1.75 * n;
    this.sun.color.set(0xfff3d8).lerp(this.moonColor, n).lerp(this.duskColor, glowing * 0.75);
    this.rim.intensity = 0.7 - 0.3 * n;
    this.scene.environmentIntensity = 0.32 - 0.2 * n;
    this.scene.background.set(0x2f6f43).lerp(this.nightGround, n * 0.8);
    setNight(smooth((n - 0.35) / 0.4));
    for (const b of this.butterflies) b.group.visible = n < 0.5;
    this.fireflies.forEach((ff, i) => {
      const on = n > 0.35;
      ff.sp.visible = on;
      if (!on) return;
      const a = t * 0.31 * ff.rate + ff.phase, c = t * 0.23 * ff.rate + ff.phase * 1.3;
      ff.sp.position.set(ff.x + this.nearView(ff.x) + Math.sin(a) * 60 + Math.sin(c * 2.7) * 14, 28 + Math.sin(c * 1.9 + i) * 14, ff.y + Math.cos(c) * 50);
      const blink = 0.5 + 0.5 * Math.sin(t * 2.2 * ff.rate + ff.phase * 3);
      ff.sp.material.opacity = (n - 0.35) * 1.5 * (0.25 + 0.75 * blink * blink);
      ff.sp.scale.setScalar(9 + blink * 4);
    });
  }

  // A word or number that floats up from a spot and fades: "+1" over a worker, say.
  pop(x, y, z, html, cls = '') {
    if (!this.tagBox) return;
    const p = this.cam.toScreen(x, y, z);
    if (p.x < -40 || p.x > this.cam.vw + 40 || p.y < -40 || p.y > this.cam.vh + 40) return;
    const el = document.createElement('div');
    el.className = `pop ${cls}`;
    el.innerHTML = html;
    el.style.left = `${p.x.toFixed(0)}px`;
    el.style.top = `${p.y.toFixed(0)}px`;
    this.tagBox.append(el);
    setTimeout(() => el.remove(), 1300);
  }

  buildEffects() {
    const heart = (g) => {
      g.beginPath();
      g.moveTo(0, 20);
      g.bezierCurveTo(-34, -4, -18, -30, 0, -12);
      g.bezierCurveTo(18, -30, 34, -4, 0, 20);
    };
    this.maps = {
      puff: sprite64((g) => {
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, 30);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.6)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(-32, -32, 64, 64);
      }),
      heart: sprite64((g) => {
        heart(g);
        g.fillStyle = '#ff6f9c';
        g.fill();
        g.lineWidth = 4;
        g.strokeStyle = '#ffffff';
        g.stroke();
      }),
      star: sprite64((g) => {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 12 : 27, a = (i / 10) * TAU - Math.PI / 2;
          g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        g.closePath();
        g.lineJoin = 'round';
        g.fillStyle = '#ffe14a';
        g.fill();
        g.lineWidth = 4;
        g.strokeStyle = '#fff8cf';
        g.stroke();
      }),
      ghost: sprite64((g) => {
        // A sheet with a wavy hem, two dots for eyes and a little "o" of a mouth.
        g.beginPath();
        g.moveTo(-20, 24);
        g.lineTo(-20, -4);
        g.arc(0, -4, 20, Math.PI, 0);
        g.lineTo(20, 24);
        for (let i = 0; i < 4; i++) g.quadraticCurveTo(15 - i * 10, 16 + (i % 2) * 14, 10 - i * 10, 24);
        g.closePath();
        g.fillStyle = 'rgba(255,255,255,0.92)';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#cfe6ff';
        g.stroke();
        g.fillStyle = '#3a3f4f';
        for (const ex of [-7, 7]) { g.beginPath(); g.ellipse(ex, -6, 3, 4.5, 0, 0, TAU); g.fill(); }
        g.beginPath(); g.ellipse(0, 6, 2.6, 3.4, 0, 0, TAU); g.fill();
      }),
      leaf: sprite64((g) => {
        g.rotate(0.6);
        g.beginPath();
        g.ellipse(0, 0, 26, 12, 0, 0, TAU);
        g.fillStyle = '#54b257';
        g.fill();
        g.strokeStyle = '#3c9449';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-22, 0);
        g.lineTo(22, 0);
        g.stroke();
      }),
    };

    // Floating pictures: dust, hearts, stars and leaves.
    this.bits = [];
    for (let i = 0; i < 56; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.maps.puff, transparent: true, depthWrite: false }));
      sprite.visible = false;
      sprite.renderOrder = 5;
      this.scene.add(sprite);
      this.bits.push({ sprite, life: 0 });
    }
    this.nextBit = 0;

    // Water droplets.
    this.drops = [];
    for (let i = 0; i < 96; i++) this.drops.push({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 1 });
    this.dropMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xd9f6fc, roughness: 0.2 }),
      this.drops.length,
    );
    this.dropMesh.frustumCulled = false;
    this.scene.add(this.dropMesh);
    this.nextDrop = 0;

    // Rings spreading on the water.
    const ringGeo = new THREE.RingGeometry(0.86, 1, 44).rotateX(-Math.PI / 2);
    this.ripples = [];
    for (let i = 0; i < 20; i++) {
      const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
      mesh.visible = false;
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      this.ripples.push({ mesh, t: 0, dur: 0, r0: 0, r1: 0, wait: 0 });
    }
    this.nextRipple = 0;

    // Stars that circle a dizzy frog's head.
    this.dizzy = [];
    for (let i = 0; i < 30; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.maps.star, transparent: true, depthWrite: false }));
      sprite.scale.setScalar(9);
      sprite.visible = false;
      sprite.renderOrder = 5;
      this.scene.add(sprite);
      this.dizzy.push(sprite);
    }
    this.scratch = new THREE.Object3D();
  }

  buildButterflies() {
    const wing = new THREE.Shape();
    wing.moveTo(0, -1.5);
    wing.quadraticCurveTo(7, -7, 7.5, -1);
    wing.quadraticCurveTo(7.5, 3, 4.5, 3.2);
    wing.quadraticCurveTo(6, 6.5, 2.5, 6.5);
    wing.quadraticCurveTo(0.5, 5, 0, 2);
    const geo = flat(wing, 0);
    this.butterflies = [0xffffff, 0xffe36a, 0xa9d8ff].map((color, i) => {
      const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
      const group = new THREE.Group();
      const a = new THREE.Mesh(geo, material), b = new THREE.Mesh(geo, material);
      b.scale.x = -1;
      group.add(a, b);
      this.scene.add(group);
      return { group, a, b, phase: i * 2.1, cx: 220 + i * 280, cy: 380 + i * 520 };
    });
  }

  // ---- effects the game asks for (positions are in meadow coordinates) ----

  bit(map, x, y, z, o = {}) {
    const b = this.bits[this.nextBit];
    this.nextBit = (this.nextBit + 1) % this.bits.length;
    Object.assign(b, {
      x, y, z, vx: 0, vy: 0, vz: 0, g: 0, slow: 0, life: 0.8, s0: 10, s1: 10, alpha: 1, wait: 0, turn: 0, ...o,
    });
    b.max = b.life;
    b.sprite.material.map = map;
    b.sprite.material.color.set(o.color ?? 0xffffff);
    b.sprite.material.rotation = this.rng.range(-0.4, 0.4);
    b.sprite.visible = false;
  }

  dust(x, y, strength) {
    const rng = this.rng;
    const z = pondAt(this.sim.world, x, y) ? WATER_Z : 0;
    for (let i = 0; i < 6; i++) {
      const a = rng.range(0, TAU), sp = rng.range(30, 70) * (0.5 + strength);
      this.bit(this.maps.puff, x, y, z + 4, {
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rng.range(8, 30), slow: 3, life: rng.range(0.35, 0.6),
        s0: 7 + strength * 6, s1: 20 + strength * 14, alpha: 0.7, color: 0xf6f1d6,
      });
    }
  }

  splash(x, y, strength, small) {
    const rng = this.rng;
    const n = small ? 6 : 24;
    if (!small) {
      for (let i = 0; i < 5; i++) {
        const a = rng.range(0, TAU);
        this.bit(this.maps.puff, x + Math.cos(a) * 8, y + Math.sin(a) * 8, WATER_Z + 6, {
          vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, vz: rng.range(40, 110), g: 260, slow: 2, life: rng.range(0.35, 0.55),
          s0: 12, s1: 30 + strength * 10, alpha: 0.85,
        });
      }
    }
    for (let i = 0; i < n; i++) {
      const d = this.drops[this.nextDrop];
      this.nextDrop = (this.nextDrop + 1) % this.drops.length;
      const a = rng.range(0, TAU), sp = rng.range(30, 120) * (0.5 + strength * 0.7);
      d.x = x + Math.cos(a) * 6; d.y = y + Math.sin(a) * 6; d.z = WATER_Z + 2;
      d.vx = Math.cos(a) * sp; d.vy = Math.sin(a) * sp; d.vz = rng.range(170, 380) * (0.45 + strength * 0.6);
      d.r = rng.range(1.6, 3.2) * (small ? 0.8 : 1.35);
      d.life = 1.6;
    }
    this.ripple(x, y, small ? 0.8 : 1.5 + strength * 0.5);
    if (!small) this.ripple(x, y, 2.3 + strength * 0.5, 0.16);
  }

  ripple(x, y, size, wait = 0) {
    const r = this.ripples[this.nextRipple];
    this.nextRipple = (this.nextRipple + 1) % this.ripples.length;
    r.t = 0; r.wait = wait; r.dur = 0.9 + size * 0.35; r.r0 = 8 + size * 4; r.r1 = 26 + size * 30;
    r.mesh.position.set(x, WATER_Z + 0.25, y);
    r.mesh.visible = false;
  }

  stars(x, y) {
    const rng = this.rng;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + rng.range(-0.3, 0.3);
      this.bit(this.maps.star, x, y, 30, {
        vx: Math.cos(a) * 80, vy: Math.sin(a) * 50, vz: rng.range(120, 220), g: 420, life: rng.range(0.6, 0.9), s0: 14, s1: 6, turn: rng.range(-5, 5),
      });
    }
  }

  hearts(x, y) {
    const rng = this.rng;
    for (let i = 0; i < 3; i++) {
      this.bit(this.maps.heart, x + rng.range(-14, 14), y, 62 + rng.range(-4, 8), {
        vx: rng.range(-10, 10), vz: rng.range(26, 40), life: 1.25, s0: 9, s1: 15, wait: i * 0.16,
      });
    }
  }

  // A little ghost puffs up out of a frog that has died, wobbling as it rises.
  spirit(x, y) {
    this.bit(this.maps.ghost, x, y, 30, { vz: 38, slow: 0.5, life: 2.6, s0: 16, s1: 30, turn: 0 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      this.bit(this.maps.puff, x + Math.cos(a) * 10, y + Math.sin(a) * 6, 14, {
        vx: Math.cos(a) * 40, vy: Math.sin(a) * 25, vz: 30, slow: 3, life: 0.7, s0: 10, s1: 24, alpha: 0.8,
      });
    }
  }

  // A bolt of lightning, and a scorched puff where it lands.
  lightning(x, y) {
    this.weather.strike(x, y);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      this.bit(this.maps.puff, x + Math.cos(a) * 8, y + Math.sin(a) * 6, 8, {
        vx: Math.cos(a) * 60, vy: Math.sin(a) * 40, vz: 50, slow: 3, life: 0.8, s0: 12, s1: 34, alpha: 0.7, color: 0x4a4f5c,
      });
    }
    this.stars(x, y);
  }

  // A little puff of breath from a coughing or sneezing frog.
  puff(x, y, z = 26) {
    this.bit(this.maps.puff, x, y + 6, z, { vy: 26, vz: 12, slow: 2, life: 0.6, s0: 5, s1: 16, alpha: 0.7 });
  }

  leaves(x, y, z) {
    const rng = this.rng;
    for (let i = 0; i < 7; i++) {
      this.bit(this.maps.leaf, x + rng.range(-12, 12), y + rng.range(-8, 8), z + rng.range(10, 40), {
        vx: rng.range(-70, 70), vy: rng.range(-40, 40), vz: rng.range(60, 170), g: 330, slow: 1.4, life: rng.range(0.8, 1.2),
        s0: 13, s1: 10, turn: rng.range(-6, 6),
      });
    }
  }

  // ---- every frame ----

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    this.maxRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (!this.ratio || this.ratio > this.maxRatio) this.ratio = this.maxRatio;
    this.gl.setPixelRatio(this.ratio);
    this.gl.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.cam.resize(w, h);
  }

  // Keeps the game smooth on slower phones: if frames come too slowly, draw fewer pixels;
  // when there is time to spare again, sharpen back up. `frame` is the time since the last frame.
  adapt(frame) {
    const a = this.speed ||= { t: 0, n: 0, sum: 0, sq: 0, good: 0, fps: 60 };
    a.t += frame; a.n++; a.sum += frame; a.sq += frame * frame;
    if (a.t < 2) return;
    const mean = a.sum / a.n, jitter = Math.sqrt(Math.max(0, a.sq / a.n - mean * mean));
    a.fps = 1 / mean;
    // A phone in power saving holds a steady 30 frames a second: that is a cap, not a struggle.
    const capped = Math.abs(mean - 1 / 30) < 0.003 && jitter < 0.004;
    let next = this.ratio;
    if (mean > 1 / 45 && !capped) { next = Math.max(1, this.ratio - 0.25); a.good = 0; }
    else if (mean < 1 / 56) { if ((a.good += a.t) >= 8) { next = Math.min(this.maxRatio, this.ratio + 0.25); a.good = 0; } }
    else a.good = 0;
    if (next !== this.ratio) { this.ratio = next; this.resize(); }
    a.t = 0; a.n = 0; a.sum = 0; a.sq = 0;
  }

  draw(dt) {
    this.time += dt;
    const t = this.time, cam = this.cam, world = this.sim.world;

    const e = cam.eye, dist = cam.dist;
    // Frogs well out of sight need not wobble. (See Sim.offView.)
    const reach = cam.vw / cam.zoom + 160;
    this.sim.view = { x0: cam.x - reach, x1: cam.x + reach, y0: cam.y - cam.top1 / cam.zoom - 160, y1: cam.y + cam.bottom1 / cam.zoom + 220 };
    this.camera.position.set(e.x, e.z, e.y);
    this.camera.lookAt(cam.x, 0, cam.y);
    this.camera.near = dist * 0.25;
    this.camera.far = dist * 3 + 2500;
    this.camera.updateProjectionMatrix();

    if (this.landIs() !== this.landKey) this.buildLand();
    for (const tr of this.trails) tr.update(t);
    this.stones.update(this.sim.town);
    this.waterMap.offset.set(t * 0.011, t * 0.006);
    this.syncScum();
    this.light(t);
    this.weather.update(t, dt);
    // Butterflies keep out of the rain and the cold.
    if (this.weather.fall > 0.1 || seasonOf(this.sim.town.day) === 'winter') for (const b of this.butterflies) b.group.visible = false;
    this.syncTown(t, dt);

    world.pads.forEach((pad, i) => {
      const g = this.pads[i];
      g.position.y = PAD_Z + pad.bob * 2.5;
      g.rotation.x = Math.sin(t * 0.9 + pad.phase) * 0.025 + pad.bobV * 0.02;
      g.rotation.z = Math.cos(t * 0.7 + pad.phase) * 0.025;
    });

    // Frogs hatched since the last frame, and frogs whose look has changed.
    while (this.frogCount < this.sim.frogs.length) this.frogs.push(this.frogView(this.sim.frogs[this.frogCount++]));
    if (this.frogs.some((v) => v.f.state === 'gone')) {
      this.frogs = this.frogs.filter((v) => v.f.state !== 'gone' || this.dropView(v));
    }
    for (let i = 0; i < this.frogs.length; i++) {
      const v = this.frogs[i];
      if (Renderer.lookOf(v.f) === v.look) continue;
      v.view.dispose(this.scene);
      const fresh = new FrogView(v.f, this.scene);
      v.view = fresh;
      v.look = Renderer.lookOf(v.f);
    }

    // Frogs small on the screen get plainer shapes (with a gap, so it does not flick back and forth),
    // and so do those in a big crowd a little closer to.
    const plainAt = this.onScreen > 24 ? 0.95 : 0.72;
    if (this.cam.zoom < plainAt) this.farAway = true;
    else if (this.cam.zoom > plainAt + 0.1) this.farAway = false;
    this.crowd ||= new Crowd(this.scene, getShared(), this.shadowGeo, this.shadowMap);
    this.crowd.lo = !!this.farAway;
    this.onScreen = 0;
    let dizzyUsed = 0;
    for (const v of this.frogs) {
      v.view.setDetail(!!this.farAway);
      const f = v.f, view = v.view;
      // A frog tucked up indoors (or in its grave) is not drawn at all.
      // Nor is one well off the edge of the screen: with a hundred and fifty frogs, that is most of them.
      const at = cam.toScreen(f.x, f.y, f.z), edge = 60 + 90 * cam.zoom;
      const indoors = f.state === 'inside' || f.state === 'gone' || f.state === 'trip'
        || (f !== this.sim.held && (at.x < -edge || at.x > cam.vw + edge || at.y < -edge || at.y > cam.vh + edge * 1.6));
      view.group.visible = !indoors;
      if (indoors) {
        if (v.shown) { v.tag.style.display = 'none'; v.shown = false; }
        if (v.worry) { v.mark.style.display = 'none'; v.worry = null; }
        continue;
      }
      this.onScreen++;
      view.dressUp(...this.outfit(f));
      view.update(f);
      // Shivering with cold.
      view.group.position.x = f.cold ? Math.sin(t * 55) * 0.8 : 0;
      // Stomped flat by a rabbit.
      view.group.scale.y = f.dead && f.flat ? 0.3 : 1;
      // A guard's spear thrust.
      if (f.state === 'act' && f.act && f.act.type === 'fight' && f.act.thrust > 0) {
        f.act.thrust -= dt;
        view.group.position.x += Math.sin(f.dir) * 6 * Math.sin((f.act.thrust / 0.25) * Math.PI);
        view.group.position.z = Math.cos(f.dir) * 6 * Math.sin((f.act.thrust / 0.25) * Math.PI);
      } else view.group.position.z = 0;

      // The blob shadow sits on whatever is underneath: grass, water or a lily pad.
      const s = f.size * UNIT;
      const overWater = pondAt(world, view.cx, view.cy);
      const floor = f.state === 'pad' ? f.padZ + 0.4 : overWater ? WATER_Z + 0.3 : 0.35;
      const up = Math.max(0, view.cz - floor - 19 * s);
      const size = (f.state === 'swim' ? 44 : 40) * s * (1 - clamp(up / 300, 0, 0.45));
      this.crowd.shadow(view.cx, floor, view.cy, size, (f.state === 'swim' ? 0.16 : 0.34) * (1 - clamp(up / 260, 0, 0.6)));
      if (view.crowd) this.crowd.add(view);

      if (f.state === 'dizzy') {
        for (let k = 0; k < 3 && dizzyUsed < this.dizzy.length; k++) {
          const a = t * 5 + (k / 3) * TAU;
          const sp = this.dizzy[dizzyUsed++];
          sp.position.set(view.topX + Math.cos(a) * 15 * s, view.topZ + 3, view.topY + Math.sin(a) * 9 * s);
          sp.visible = true;
        }
      }

      if (v.tag) {
        if (v.name !== f.name || v.fav !== !!f.fav) { v.name = f.name; v.fav = !!f.fav; v.tag.textContent = f.name; v.tag.classList.toggle('fav', v.fav); }
        // What it most needs, as a little sign over its head.
        // Or, while it is with another frog, what they are up to.
        const w = f.dead || f.state === 'held' || f.state === 'air' ? null
          : f.state === 'act' && f.act && f.act.type === 'social' ? socialIcon(f.act)
            : f.state === 'act' && f.act && f.act.type === 'mourn' ? 'sad'
              : f.state === 'act' && f.act && f.act.type === 'lay' ? 'heart'
                : f.fright > 0 ? 'scared'
                  : f.natterT > 0 && f.state === 'act' ? (worry(f) || 'chat') : worry(f);
        if (w !== v.worry) {
          v.worry = w;
          v.mark.style.display = w ? 'block' : 'none';
          v.mark.innerHTML = w === 'sleep' ? '<span class="zzz">z<small>z</small><small>z</small></span>' : w ? `<svg class="${w}"><use href="#i-${w}"/></svg>` : '';
        }
        if (w) {
          const p = cam.toScreen(view.topX, view.topY, view.topZ + 4);
          v.mark.style.transform = `translate(${p.x.toFixed(1)}px, ${(p.y - (f.tag > 0 || (f.fav && cam.zoom > 0.55) ? 26 : 0)).toFixed(1)}px) translate(-50%, -100%)`;
          this.tuck(v.mark, p, 14);
        }
        // A favourite's name always shows, unless the view is far out.
        const always = f.fav && !f.dead && cam.zoom > 0.55, show = f.tag > 0 || always;
        if (show) {
          const p = cam.toScreen(view.topX, view.topY, view.topZ + 5);
          v.tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
          this.tuck(v.tag, p, 34);
          v.tag.style.opacity = always ? '1' : Math.min(1, f.tag * 3).toFixed(2);
        }
        if (show !== v.shown) {
          v.tag.style.display = show ? 'block' : 'none';
          v.shown = show;
        }
      }
    }
    this.crowd.end();
    dizzyUsed = this.syncRabbits(t, dt, dizzyUsed);
    for (let i = dizzyUsed; i < this.dizzy.length; i++) this.dizzy[i].visible = false;

    const held = this.sim.held;
    const chosen = !held && this.chosenFrog !== null ? this.sim.frogs[this.chosenFrog] : null;
    const onBuilding = held && !inGap(this.sim, held.hx, held.hy) && buildingAt(this.sim.town, held.hx, held.hy);
    this.ring.visible = (!!held && !onBuilding) || (!!chosen && !['inside', 'gone', 'trip'].includes(chosen.state));
    if (held) {
      const over = pondAt(world, held.hx, held.hy);
      const size = 17 * held.size * (1 + Math.sin(t * 7) * 0.06);
      this.ring.position.set(held.hx, over ? WATER_Z + 0.5 : 0.6, held.hy);
      this.ring.scale.set(size, 1, size);
    } else if (chosen) {
      // The frog whose card is open has a ring at its feet.
      const size = 21 * chosen.size;
      this.ring.position.set(chosen.x, pondAt(world, chosen.x, chosen.y) ? WATER_Z + 0.5 : 0.6, chosen.y);
      this.ring.scale.set(size, 1, size);
    }

    this.stepEffects(dt);
    this.stepButterflies(t);
    this.gl.render(this.scene, this.camera);
  }

  // One model per rabbit, with stars round a dazed one and its name over it when tapped.
  syncRabbits(t, dt, dizzyUsed) {
    if (!this.rabbits) {
      this.rabbits = new Map();
      this.pebbles = [];
      this.pebbleGeo = new THREE.SphereGeometry(2.6, 8, 6);
      this.pebbleMat = new THREE.MeshLambertMaterial({ color: 0x9c998f });
    }
    const cam = this.cam;
    const seen = new Set();
    for (const r of this.sim.rabbits) {
      seen.add(r.id);
      let v = this.rabbits.get(r.id);
      if (!v) {
        v = new RabbitView(r, this.scene, this.shadowGeo, this.shadowMap);
        if (this.tagBox) {
          v.tag = document.createElement('div');
          v.tag.className = 'tag rabbit';
          v.tag.textContent = RABBITS[r.kind].name;
          v.tag.style.display = 'none';
          this.tagBox.append(v.tag);
        }
        this.rabbits.set(r.id, v);
      }
      v.update(r, t, dt);
      const top = (30 * RABBITS[r.kind].size) + r.z;
      if ((r.state === 'stun' || r.state === 'snared') && r.state !== 'gone') {
        const K = RABBITS[r.kind];
        for (let k = 0; k < 3 && dizzyUsed < this.dizzy.length; k++) {
          const a = t * 5 + (k / 3) * TAU;
          const sp = this.dizzy[dizzyUsed++];
          sp.position.set(r.x + Math.cos(a) * 14 * K.size, top + 4, r.y + Math.sin(a) * 9 * K.size);
          sp.visible = true;
        }
      }
      if (v.tag) {
        if (r.tag > 0) r.tag -= dt;
        const show = r.tag > 0 && r.state !== 'gone';
        if (show) {
          const p = cam.toScreen(r.x, r.y, top + 10);
          v.tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
        }
        if (show !== v.shown) { v.shown = show; v.tag.style.display = show ? 'block' : 'none'; }
      }
    }
    for (const [id, v] of this.rabbits) {
      if (seen.has(id)) continue;
      v.dispose(this.scene);
      v.tag?.remove();
      this.rabbits.delete(id);
    }
    // Pebbles thrown from the watchtowers.
    for (const pb of this.pebbles) {
      if (pb.t >= pb.dur) continue;
      pb.t += dt;
      const u = Math.min(1, pb.t / pb.dur);
      pb.mesh.position.set(pb.x0 + (pb.x - pb.x0) * u, pb.z0 * (1 - u) + 30 * Math.sin(u * Math.PI) + 18 * u, pb.y0 + (pb.y - pb.y0) * u);
      pb.mesh.visible = u < 1;
    }
    return dizzyUsed;
  }

  pebble(x0, y0, z0, x, y, dur) {
    if (!this.pebbles) return;
    let pb = this.pebbles.find((p) => p.t >= p.dur);
    if (!pb) {
      pb = { mesh: new THREE.Mesh(this.pebbleGeo, this.pebbleMat) };
      this.scene.add(pb.mesh);
      this.pebbles.push(pb);
    }
    Object.assign(pb, { x0, y0, z0, x, y, t: 0, dur });
  }

  stepEffects(dt) {
    for (const b of this.bits) {
      if (b.life <= 0) continue;
      if (b.wait > 0) { b.wait -= dt; continue; }
      b.life -= dt;
      if (b.life <= 0) { b.sprite.visible = false; continue; }
      const k = Math.exp(-b.slow * dt);
      b.vx *= k; b.vy *= k;
      b.vz -= b.g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const u = 1 - b.life / b.max;
      const size = b.s0 + (b.s1 - b.s0) * u;
      b.sprite.position.set(b.x, b.z, b.y);
      b.sprite.scale.set(size, size, 1);
      b.sprite.material.opacity = b.alpha * Math.min(1, (1 - u) * 2.5);
      b.sprite.material.rotation += b.turn * dt;
      b.sprite.visible = true;
    }

    const o = this.scratch;
    this.drops.forEach((d, i) => {
      if (d.life > 0) {
        d.life -= dt;
        d.vz -= 900 * dt;
        d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
        if (d.z < WATER_Z - 1 && d.vz < 0) d.life = 0;
      }
      o.position.set(d.x, d.z, d.y);
      o.scale.setScalar(d.life > 0 ? d.r : 0);
      o.updateMatrix();
      this.dropMesh.setMatrixAt(i, o.matrix);
    });
    this.dropMesh.instanceMatrix.needsUpdate = true;

    for (const r of this.ripples) {
      if (r.dur <= 0) continue;
      if (r.wait > 0) { r.wait -= dt; continue; }
      r.t += dt;
      const u = r.t / r.dur;
      if (u >= 1) { r.dur = 0; r.mesh.visible = false; continue; }
      const size = r.r0 + (r.r1 - r.r0) * (1 - (1 - u) * (1 - u));
      r.mesh.scale.set(size, 1, size);
      r.mesh.material.opacity = 0.6 * (1 - u);
      r.mesh.visible = true;
    }
  }

  stepButterflies(t) {
    for (const b of this.butterflies) {
      const a = t * 0.23 + b.phase, c = t * 0.31 + b.phase * 1.7;
      const x = b.cx + this.nearView(b.cx) + Math.sin(a) * 150 + Math.sin(c * 2.3) * 30;
      const y = b.cy + Math.sin(c) * 190 + Math.cos(a * 2.1) * 30;
      const dx = Math.cos(a) * 150 * 0.23, dy = Math.cos(c) * 190 * 0.31;
      b.group.position.set(x, 46 + Math.sin(t * 2.3 + b.phase) * 9, y);
      b.group.rotation.y = Math.atan2(dx, dy) + Math.PI;
      const flap = Math.sin(t * 17 + b.phase) * 0.95;
      b.a.rotation.z = flap;
      b.b.rotation.z = -flap;
    }
  }
}
