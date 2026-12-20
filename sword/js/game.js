// The game itself: Rae, her sword, rooms, fighting, items.
import * as THREE from 'three';
import { ITEM, ITEMS, SYNERGIES, computeStats } from './items.js';
import { generateFloor, makeFormation, OPP } from './dungeon.js';
import { buildRoom, makePedestal, makeHeart, makeTrapdoor, chapterOf, CHAPTERS } from './room.js';
import { makeEnemy, prepEnemy, BOSSES, TYPES } from './enemies.js';
import { applyLooks, buildSwords, elementColor } from './looks.js';
import { Rae } from './rae.js';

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
  return { ball: new THREE.SphereGeometry(1, 12, 8), heart: h, paper: new THREE.BoxGeometry(1.5, 0.12, 1.1), bean, cube: new THREE.BoxGeometry(1.2, 1.2, 1.2) };
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
// what a tile of ice looks like when it's cracked (lines spreading from the middle), or broken through
// (dark water with white chunks of ice round the edge). The pictures are made once.
const iceTex = {};
function icePic(kind) {
  if (iceTex[kind]) return iceTex[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  let s = kind === 'crack' ? 3 : 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'crack') {
    for (let i = 0; i < 7; i++) {
      let x = 64, y = 64, a = i / 7 * Math.PI * 2 + r() * 0.6; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); }
      g.strokeStyle = 'rgba(70,120,170,0.75)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2; g.stroke();
    }
  } else {
    g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 56 + r() * 8; g.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } g.fill();
    g.fillStyle = '#2f6fae'; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 44 + r() * 10; g.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(50, 50, 16, 6, -0.6, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return iceTex[kind] = t;
}
function iceTile(th) {
  const g = new THREE.Group(), plane = new THREE.PlaneGeometry(1.08, 1.08).rotateX(-Math.PI / 2);
  const crack = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: icePic('crack'), transparent: true, opacity: 0, depthWrite: false }));
  const hole = new THREE.Mesh(plane.clone(), new THREE.MeshBasicMaterial({ map: icePic('hole'), color: new THREE.Color(th.hole || 0x2f6fae).lerp(new THREE.Color(0xffffff), 0.35), transparent: true, depthWrite: false }));
  hole.position.y = 0.004; hole.visible = false;
  g.add(crack, hole); g.userData = { crack, hole };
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
    this.stop = 0; this.steamCd = 0;
  }

  // ------------------------------------------------------------ run / floors / rooms

  newRun(opts = {}) {
    this.floorNum = (opts.floor || 1) - 1;
    this.owned = [];
    this.pool = ITEMS.map(i => i.id).sort(() => Math.random() - 0.5);
    this.p = { x: 0, z: 0, r: 0.38, hp: 6, inv: 0, angle: 0, angVel: 0, kills: 0, shield: false, beamT: 0, trailT: 0, cloudT: 1, moveSpeed: 0, aimed: 0 };
    this.tally = { rooms: 0, floors: 0 };
    this.S = computeStats([]);
    this.god = !!opts.god; this.forceBoss = opts.boss; this.metBosses = [];
    for (const id of opts.items || []) if (ITEM[id]) { this.owned.push(id); this.pool = this.pool.filter(x => x !== id); }
    this.recompute(true);
    this.p.hp = this.S.maxHp;
    this.state = 'play';
    this.nextFloor(opts.room);
  }

  draw() { return this.pool.pop() || null; }

  nextFloor(jumpTo) {
    this.floorNum++;
    this.floor = generateFloor(this.floorNum, this.VW, this.VH);
    // a boss of this chapter not met yet this run (once all are met, any of this chapter's)
    const ch = chapterOf(this.floorNum), ours = BOSSES.filter(b => (TYPES[b].ch || 1) === ch && (TYPES[b].minFloor || 1) <= this.floorNum);
    let fresh = ours.filter(b => !this.metBosses.includes(b));
    if (!fresh.length) fresh = ours;
    this.floor.boss.boss = this.forceBoss || fresh[(Math.random() * fresh.length) | 0];
    this.metBosses.push(this.floor.boss.boss); this.floor.boss.icon = TYPES[this.floor.boss.boss].icon;
    prepEnemy(this.floor.boss.boss);
    for (const r of this.floor.rooms.values()) if (r.type === 'item') { const it = this.draw(); if (it) r.pedestals.push({ x: 0, z: 0, item: it }); }
    let room = this.floor.start;
    if (jumpTo) room = [...this.floor.rooms.values()].find(r => r.type === jumpTo) || room;
    this.enterRoom(room, null);
    if (this.floorNum > 1 && chapterOf(this.floorNum) !== chapterOf(this.floorNum - 1)) this.hud.banner('Chapter ' + ch, CHAPTERS[ch - 1].name, 2.6, true, 'sparkle');
    this.hud.banner('Floor ' + this.floorNum, this.built.theme.name, 2, false, this.built.theme.ice ? 'snowflake' : 'lily');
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
    this.built = buildRoom(room, W, H, this.floorNum);
    scene.add(this.built.group);
    // ponds: open water (pondSet, water), or in winter ice (this.ice) that cracks into open water
    const tk = t => Math.round(t.x) + ',' + Math.round(t.z);
    if (this.built.theme.ice) { this.ice = new Map(room.ponds.map(t => [tk(t), { x: t.x, z: t.z, crack: 0, open: 0, m: null }])); this.pondSet = new Set(); this.water = []; }
    else { this.ice = null; this.pondSet = new Set(room.ponds.map(tk)); this.water = room.ponds; }
    scene.background = new THREE.Color(this.built.theme.bg);

    p.x = 0; p.z = 0; p.vx = p.vz = p.kx = p.kz = 0;
    if (dir === 'n') p.z = H / 2 - 0.9; if (dir === 's') p.z = -H / 2 + 0.9;
    if (dir === 'w') p.x = W / 2 - 0.9; if (dir === 'e') p.x = -W / 2 + 0.9;
    if (!dir && room.type === 'boss') p.z = H / 2 - 0.9;
    p.shield = !!this.S.shield; p.inv = Math.max(p.inv, 0.4); this.snapCam = true;
    for (const c of this.carriers) { c.x = p.x; c.z = p.z; c.prev = null; if (c.rae) c.rae.settle(); }

    if (!room.cleared) {
      if (room.type === 'boss') {
        const T = TYPES[room.boss], b = this.spawn(room.boss, T.partner ? -1.8 : 0, -H / 4, {}); this.boss = b; this.hud.boss(b.T.name, 1, T.icon);
        if (T.partner) { const c = this.spawn(T.partner, 1.8, -H / 4, {}); b.pal = c; c.pal = b; this.bosses = [b, c]; }   // a pair: one bar between them
        this.fx.sfx.boss(); this.hud.banner(b.T.name, b.T.title || 'Boss', 1.8, false, b.T.icon || 'boss');
      } else for (const t of makeFormation(this.floorNum, room)) {
        const T = TYPES[t], s = T.needsPond ? this.pondSpot() : this.randomSpot(3.6);
        for (let k = 0; k < (T.pack || 1); k++) this.spawn(t, s.x + (k ? (Math.random() - 0.5) * 1.4 : 0), s.z + (k ? (Math.random() - 0.5) * 1.4 : 0), {});
      }
    }
    for (const d in this.built.doors) this.built.doors[d].leaf.position.y = room.cleared ? -1 : this.built.doors[d].h / 2;
    for (const ped of room.pedestals) if (!ped.taken) this.addThing('ped', ped);
    for (const pk of room.pickups) if (!pk.taken) this.addThing('heart', pk);
    if (room.trapdoor) this.addThing('trap', room.trapdoor);
    this.hud.map(this.floor, room);
  }

  addThing(kind, data) {
    const m = kind === 'ped' ? makePedestal(data.item) : kind === 'heart' ? makeHeart() : makeTrapdoor();
    m.position.x = data.x; m.position.z = data.z; this.actors.add(m);
    this.things.push({ kind, data, m, t: Math.random() * 6 });
  }

  // ------------------------------------------------------------ items

  recompute(quiet) {
    const before = this.S, p = this.p, rae = this.rae;
    const S = this.S = computeStats(this.owned);
    if (!quiet) { p.hp += Math.max(0, S.maxHp - before.maxHp); }
    p.hp = Math.min(p.hp, S.maxHp); p.r = 0.38 * S.size;
    rae.setScale(BASE_SCALE * S.size);
    applyLooks(rae, this.owned, S);

    for (const c of this.carriers) { this.scene.remove(c.sword); if (c.rae && c.rae !== rae) this.scene.remove(c.rae.group); }
    const old = this.carriers; this.carriers = [];
    const carrier = (r, size, lenMult, dmgMult, i) => {
      const c = { rae: r, size, lenMult, dmgMult, x: old[i] ? old[i].x : p.x, z: old[i] ? old[i].z : p.z, prev: null, tips: [] };
      c.sword = buildSwords(S, size, lenMult); this.scene.add(c.sword); this.carriers.push(c);
    };
    carrier(rae, S.size, 1, 1, 0);
    if (S.baby) {
      this.babyRae = this.babyRae || new Rae(Rae.src, 0.47);
      this.babyRae.setCentreHeight(0);
      const full = S.syn.royal;
      this.scene.add(this.babyRae.group);
      carrier(this.babyRae, 0.5, full ? 1 : 0.55, full ? 1 : 0.5, 1);
    }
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
    this.elemCol = elementColor(S);
    this.hud.items(this.owned);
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
    const b = { x, z, vx: Math.sin(ang) * sp, vz: Math.cos(ang) * sp, r, life: o.life ?? 7, m, dmg: this.floorNum >= 3 ? 2 : 1, sp, age: 0, pop: o.pop, turn: o.turn || 0, accel: o.accel || 0, home: o.home || 0, bounce: o.bounce || 0, stopAt: o.stopAt, wait: o.wait ?? 0.5, go: o.go ?? 1.4, spin: shape === 'cube' || shape === 'bean' };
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
    const geo = kind === 'carrot' ? new THREE.ConeGeometry(0.16, 0.6, 8).rotateX(Math.PI / 2) : kind === 'shard' ? new THREE.TetrahedronGeometry(0.14) : new THREE.OctahedronGeometry(0.15);
    const col = kind === 'carrot' ? 0xff8a2a : kind === 'shard' ? 0xa8e6ff : kind === 'bounce' ? 0xff9ec4 : 0xffe66d;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6 }));
    m.position.set(x, 0.42, z); m.rotation.y = ang; this.actors.add(m);
    this.shots.push({ x, z, vx: Math.sin(ang) * speed, vz: Math.cos(ang) * speed, r: kind === 'carrot' ? 0.26 : 0.18, life: o.life || 1.6, dmg: o.dmg, pierce: !!o.pierce, hit: new Set(), m, kind, ang });
  }
  zone(x, z, r, life, kind) {
    if (this.zones.length > 70) { const o = this.zones.shift(); this.actors.remove(o.m); }
    let m;
    if (kind === 'honey') { m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.elemCol ? this.elemCol.clone().lerp(new THREE.Color(0xffc23d), 0.5) : 0xffc23d, transparent: true, opacity: 0.75, depthWrite: false })); m.position.set(x, 0.03, z); }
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
    t.m.userData.crack.material.opacity = t.open ? 0 : Math.pow(t.crack, 0.7);
    t.m.userData.hole.visible = !!t.open;
  }
  updateIce(dt) {
    if (!this.ice) return;
    const p = this.p, under = this.iceAt(p.x, p.z);
    if (under) this.crack(under, dt / 1.6);
    for (const t of this.water) {
      if (!this.ice.has(Math.round(t.x) + ',' + Math.round(t.z))) continue;
      t.open -= dt;
      if (t.open <= 0) {   // freezes over again, still a bit cracked (not under Rae)
        if (Math.abs(p.x - t.x) < 0.5 + p.r && Math.abs(p.z - t.z) < 0.5 + p.r) { t.open = 0.5; continue; }
        t.open = 0; t.crack = 0.45; this.pondSet.delete(Math.round(t.x) + ',' + Math.round(t.z)); this.fx.puff(t.x, 0.05, t.z, 6, 0xffffff, 1.5, 0.06); this.iceLook(t);
      }
    }
    this.water = this.water.filter(t => !this.ice.has(Math.round(t.x) + ',' + Math.round(t.z)) || t.open > 0);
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
    amt *= e.dmgMult ?? 1;
    if (e.T.onHit) e.T.onHit(e, this, amt);
    e.hp -= amt; e.flash = 0.1; e.sq = 0.18;
    if (!o.silent) { fx.sfx.hit(); fx.puff(e.x, e.cap.y, e.z, crit ? 7 : 2, FLESH, 2.5, 0.07); }
    if (o.elem) { if (S.fire) e.burn = 3; if (S.ice) e.chill = 3; if (S.sour) { e.poison = Math.min(6, e.poison + 1); e.poisonT = 4; } }
    if (o.kb) { const k = o.kb * (e.boss ? 0.06 : e.T.heavy ? 0.15 : 1); e.kx += Math.sin(o.ang) * k; e.kz += Math.cos(o.ang) * k; }
    if (o.proc) {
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
    if (this.bosses && this.bosses.includes(e)) {   // one of a pair down: the other carries on, cross
      const left = this.bosses.find(b => !b.dead);
      if (left) { this.boss = left; if (left.T.palDown) left.T.palDown(left, this); return; }
      this.boss = e;
    }
    if (e === this.boss) { this.hud.boss(null); this.boss = null; for (const o of [...this.enemies]) if (o !== e) this.kill(o, Math.random() * 6); for (const b of this.bullets) this.actors.remove(b.m); this.bullets = []; this.clearProps(); }
  }
  dropHeart(x, z) { const d = this.dry(x, z); this.room.pickups.push(d); this.addThing('heart', d); }
  heal(n) { const p = this.p; if (p.hp >= this.S.maxHp) return false; p.hp = Math.min(this.S.maxHp, p.hp + n); this.fx.sfx.heart(); this.fx.puff(p.x, 0.9, p.z, 6, 0xff5a7a, 2, 0.07); return true; }
  hurt(n) {
    const p = this.p, S = this.S, fx = this.fx;
    if (p.inv > 0 || this.god || this.state !== 'play') return;
    if (p.shield) { p.shield = false; p.inv = 0.7; fx.ring(p.x, p.z, 1.3, 0x9fe8ff); fx.sfx.block(); return; }
    p.hp -= n * S.dmgTaken; p.inv = 1.2; fx.shake = 0.5; fx.sfx.hurt(); this.hud.hurt(); this.rae.kick(-4);
    if (S.thorns) this.aoe(p.x, p.z, 3, S.dmg * 3, 0xdfe6ee);
    if (p.hp <= 0) { p.hp = 0; this.state = 'over'; fx.puff(p.x, 0.5, p.z, 40, STUFFING, 5, 0.13); this.hud.gameOver(this); }
  }

  // ------------------------------------------------------------ update

  update(dt) {
    const fx = this.fx;
    if (this.state !== 'play') { fx.update(dt); if (this.state === 'over') { this.rae.group.visible = false; for (const c of this.carriers) { c.sword.visible = false; c.rae.group.visible = false; } } return; }
    this.rae.group.visible = true;
    if (this.trans) {
      const t = this.trans; t.t += dt;
      if (!t.done && t.t > 0.17) { t.done = true; if (t.dir === 'down') { this.tally.floors++; this.nextFloor(); } else this.enterRoom(t.to, t.dir); this.hud.fade(false); }
      if (t.t > 0.34) this.trans = null;
      this.syncPlayer(dt * 0.2); return;
    }
    if (this.stop > 0) { this.stop -= dt; fx.update(dt * 0.15); return; }
    this.steamCd -= dt;
    for (let i = this.timers.length - 1; i >= 0; i--) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i, 1); t.fn(); } }

    this.updatePlayer(dt);
    this.updateIce(dt);
    for (const c of this.carriers) this.sweep(c);
    this.updateHelpers(dt);
    this.updateEnemies(dt);
    this.updateShots(dt);
    for (let i = this.props.length - 1; i >= 0; i--) { const o = this.props[i]; if (o.step(dt) === false) { this.props.splice(i, 1); if (o.m) { this.actors.remove(o.m); o.m.traverse(c => { if (c.isMesh) { c.geometry.dispose(); if (!c.material.userData.keep) c.material.dispose(); } }); } } }
    this.updateRoom(dt);
    this.enemies = this.enemies.filter(e => !e.dead);
    this.syncPlayer(dt);
    fx.update(dt);
    this.hud.hearts(this.p.hp, this.S.maxHp);
    if (this.boss) { const bs = this.bosses || [this.boss]; const T0 = (this.bosses ? this.bosses[0] : this.boss).T; this.hud.boss(T0.name, Math.max(0, bs.reduce((a, b) => a + Math.max(0, b.dead ? 0 : b.hp), 0) / bs.reduce((a, b) => a + b.maxHp, 0)), T0.icon); }
  }

  updatePlayer(dt) {
    const { p, S, input, W, H, room } = this;
    const mv = input.move;
    // on ice Rae only slowly speeds up, slows down and turns: she slides
    const k = this.iceAt(p.x, p.z) ? 1 - Math.exp(-2.4 * dt) : 1;
    p.vx = (p.vx || 0) + (mv.x * S.speed - (p.vx || 0)) * k; p.vz = (p.vz || 0) + (mv.y * S.speed - (p.vz || 0)) * k;
    const ox = p.x, oz = p.z;
    p.x += (p.vx + (p.kx || 0)) * dt; p.z += (p.vz + (p.kz || 0)) * dt;
    const kf = Math.exp(-(k < 1 ? 1.2 : 5) * dt); p.kx = (p.kx || 0) * kf; p.kz = (p.kz || 0) * kf;   // pushes last longer on ice
    p.moveSpeed = Math.hypot(p.vx, p.vz);
    this.collide(p, p.r, false); this.collidePonds(p, p.r);
    // walls and doorways
    const bx = W / 2 - p.r, bz = H / 2 - p.r, open = room.cleared, D = room.doors;
    const through = (d, lateral, depth) => open && D[d] && Math.abs(lateral) < 0.5 && (depth > 0.35 ? (this.leave(d), true) : true);
    if (p.z < -bz && !through('n', p.x, -p.z - H / 2)) p.z = -bz;
    if (p.z > bz && !through('s', p.x, p.z - H / 2)) p.z = bz;
    if (p.x < -bx && !through('w', p.z, -p.x - W / 2)) p.x = -bx;
    if (p.x > bx && !through('e', p.z, p.x - W / 2)) p.x = bx;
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

  // every blade of one carrier against every enemy and every enemy shot
  sweep(c) {
    const { S, p } = this;
    const a1 = p.angle, a0 = c.prev ?? a1; c.prev = a1;
    const d = wrap(a1 - a0), steps = Math.min(5, 1 + Math.floor(Math.abs(d) / 0.22));
    const power = (S.crown && p.hp >= S.maxHp ? 1.7 : 1) * (S.dizzy ? 1 + Math.min(Math.abs(p.angVel), 14) / 14 * 1.6 : 1) * c.dmgMult;
    const swing = clamp(p.angVel * 0.08, -1.1, 1.1);
    c.tips.length = 0;
    for (const b of S.blades) {
      const len = S.len * S.swordSize * b.len * c.lenMult, s0 = 0.1 * c.size, s1 = 0.4 * c.size + len;
      for (let k = 1; k <= steps; k++) {
        const a = a0 + d * k / steps + b.off, sx = Math.sin(a), cz = Math.cos(a);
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
    const baby = this.carriers[1];
    this.carriers[0].x = p.x; this.carriers[0].z = p.z;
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

  updateEnemies(dt) {
    const { S, p, W, H, fx } = this;
    const list = [...this.enemies];
    for (const e of list) {
      if (e.dead) continue;
      e.age += dt;
      const m = e.mesh;
      if (e.spawnT > 0) { e.spawnT -= dt; const k = clamp(1 - e.spawnT / 0.7, 0.05, 1); m.scale.setScalar(k * k * (3 - 2 * k)); m.rotation.y = e.face = Math.atan2(p.x - e.x, p.z - e.z); continue; }
      m.scale.setScalar(1);
      e.cd -= dt; e.cdB -= dt; e.cdZ -= dt; e.flash -= dt; e.slowT -= dt;
      e.tick -= dt;
      if (e.tick <= 0) { e.tick = 0.5; if (e.burn > 0) this.damage(e, S.dmg * 0.3, { silent: true }); if (e.poison > 0 && !e.dead) this.damage(e, S.dmg * 0.12 * e.poison, { silent: true }); if (e.dead) continue; }
      e.burn -= dt; e.chill -= dt; e.poisonT -= dt; if (e.poisonT <= 0) e.poison = 0;

      e.T.ai(e, dt, this);
      if (e.dead) continue;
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
        if (e.cdZ <= 0) { e.cdZ = 0.4; if (z.kind === 'trail') this.damage(e, S.dmg * 0.4, { elem: true }); else if (this.elemCol) this.damage(e, S.dmg * 0.25, { elem: true, silent: true }); }
        if (e.dead) break;
      }
      if (e.dead) continue;

      // touching Rae
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d < p.r + e.r * 0.8 && e.y < 0.7 && !e.hidden && !e.harmless) {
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
      if (e.flash > 0) { c = 0xffffff; k = 0.85; } else if (e.burn > 0) { c = 0xff5a1e; k = 0.45 + 0.25 * Math.sin(e.age * 20); } else if (e.poison > 0) { c = 0x6fd34a; k = 0.45; } else if (e.chill > 0) { c = 0x6fd3ff; k = 0.5; } else if (j) { c = 0xff4d4d; k = 0.3; }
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
      b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; b.m.position.set(b.x, 0.4, b.z);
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
      const s = this.shots[i]; s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt; s.m.position.set(s.x, 0.42, s.z);
      if (s.kind !== 'carrot') { s.m.rotation.y += dt * 9; s.m.rotation.x += dt * 5; }
      let gone = s.life <= 0 || Math.abs(s.x) > W / 2 || Math.abs(s.z) > H / 2 || (!s.pierce && this.blocked(s.x, s.z, 0.05));
      if (!gone) for (const e of this.enemies) {
        if (e.dead || e.spawnT > 0 || s.hit.has(e) || Math.hypot(e.x - s.x, e.z - s.z) > e.r + s.r) continue;
        s.hit.add(e); this.damage(e, s.dmg, { ang: s.ang, kb: 2, elem: true });
        if (!s.pierce) { gone = true; break; }
      }
      if (gone) { this.actors.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); this.shots.splice(i, 1); }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; z.life -= dt;
      z.m.material.opacity = Math.min(1, z.life / z.max * 2) * (z.kind === 'honey' ? 0.75 : 1);
      if (z.kind === 'trail') z.m.rotation.y += dt * 6;
      if (z.life <= 0) { this.actors.remove(z.m); z.m.geometry.dispose(); z.m.material.dispose(); this.zones.splice(i, 1); }
    }
    void S;
  }

  updateRoom(dt) {
    const { room, p, S, fx } = this;
    if (!room.cleared && !this.enemies.some(e => !e.dead)) {
      room.cleared = true; fx.sfx.clear(); this.tally.rooms++;
      if (room.type === 'boss') {
        const xs = [-2.2, 0, 2.2];
        xs.forEach(x => { const it = this.draw(); if (it) { const d = { x, z: -1.2, item: it, choice: 'boss' }; room.pedestals.push(d); this.addThing('ped', d); } });
        room.trapdoor = { x: 0, z: 1.8 }; this.addThing('trap', room.trapdoor);
        this.dropHeart(-1.8, 1.8); this.dropHeart(1.8, 1.8);
        this.hud.banner('Pick one!', 'Then hop down the hole', 2.5, false, 'trophy');
      } else {
        if (Math.random() < 0.22 + S.luck) { const s = this.randomSpot(1); this.dropHeart(s.x, s.z); }
        if (Math.random() < 0.04 + S.luck * 0.5) { const it = this.draw(), s = this.freeSpot(0, 0, 0.5); if (it && s) { const d = { x: 0, z: 0, item: it }; room.pedestals.push(d); this.addThing('ped', d); fx.puff(0, 0.5, 0, 14, CONFETTI, 3, 0.08); } }
      }
      this.hud.map(this.floor, room);
    }
    for (const d in this.built.doors) { const door = this.built.doors[d], y = room.cleared ? -door.h : door.h / 2; door.leaf.position.y += (y - door.leaf.position.y) * (1 - Math.exp(-10 * dt)); }

    for (let i = this.things.length - 1; i >= 0; i--) {
      const t = this.things[i]; t.t += dt;
      const d = Math.hypot(p.x - t.data.x, p.z - t.data.z);
      // a pedestal or hole that appears under Rae (when a boss dies where she's standing) only works once
      // she has stepped off it, so she can't grab an item or fall down the hole without seeing them
      const reach = t.kind === 'ped' ? 0.55 + p.r : t.kind === 'heart' ? 0.4 + p.r : 0.4;
      if (t.armed === undefined) t.armed = d > reach;
      else if (!t.armed && d > reach + 0.15) t.armed = true;
      if (t.kind === 'ped') {
        t.m.userData.spr.position.y = 0.95 + Math.sin(t.t * 2.5) * 0.08;
        if (d < reach && t.armed) {
          t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1);
          if (t.data.choice) for (let k = this.things.length - 1; k >= 0; k--) { const o = this.things[k]; if (o.kind === 'ped' && o.data.choice === t.data.choice) { o.data.taken = true; this.pool.unshift(o.data.item); fx.puff(o.data.x, 0.5, o.data.z, 8, 0xffffff, 2, 0.08); this.actors.remove(o.m); this.things.splice(k, 1); } }
          this.give(t.data.item);
          return;
        }
      } else if (t.kind === 'heart') {
        t.m.position.y = 0.4 + Math.sin(t.t * 4) * 0.05;
        if (d < 0.4 + p.r && this.heal(2)) { t.data.taken = true; this.actors.remove(t.m); this.things.splice(i, 1); }
      } else {
        t.m.userData.spr.position.y = 1 + Math.sin(t.t * 3) * 0.1;
        if (d < reach && t.armed) { this.leave('down'); return; }
      }
    }
  }

  // put Rae, her sword and friends where they should be
  syncPlayer(dt) {
    const { p, S, rae } = this;
    this.carriers.forEach((c, i) => {
      const r = c.rae, sp = i ? c.speed || 0 : p.moveSpeed;
      r.group.position.set(c.x, 0, c.z); r.group.rotation.y = p.angle;
      r.update(dt, { mode: 'walk', speed: sp * 0.8, grounded: true, hold: true });
      c.sword.position.set(c.x, 0.4 * BASE_SCALE * (i ? 0.45 : S.size), c.z); c.sword.rotation.y = p.angle;
    });
    for (const s of rae.spinners || []) s.rotation.y += dt * 25;
    rae.group.visible = !(p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0 && p.hp > 0 && p.inv < 1.2);
    for (const c of this.carriers) { c.sword.visible = true; if (c.rae !== rae) c.rae.group.visible = true; }
    this.bubble.visible = !!p.shield; this.bubble.position.set(p.x, 0.5 * S.size, p.z); this.bubble.scale.setScalar(S.size);
  }
}
