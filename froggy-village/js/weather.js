// How the seasons and the weather look: the colours of the meadow through the year,
// snow on the ground, ice on the ponds, rain, snowfall, fog and lightning.
import * as THREE from '../lib/three.module.min.js';
import { murkOf } from './water.js';
import { W, H, WATER_Z } from './world.js';
import { seasonOf, weatherNow, inDrought } from './seasons.js';
import { dials } from './yearlook.js';

// What each part of the scenery is multiplied by, season by season. (Turning leaves and
// settling snow are in yearlook.js.)
const TINT = {
  spring: { ground: [1, 1, 1], leaves: [1.04, 1.06, 1], tuft: [1, 1, 1], reed: [1, 1, 1], snow: 0 },
  summer: { ground: [1.05, 1, 0.86], leaves: [0.92, 1, 0.88], tuft: [1.08, 1, 0.8], reed: [1, 1, 1], snow: 0 },
  autumn: { ground: [1.45, 0.96, 0.56], leaves: [1, 1, 1], tuft: [1.8, 0.98, 0.5], reed: [1.7, 1.05, 0.6], snow: 0 },
  winter: { ground: [1, 1, 1], leaves: [1.5, 1.05, 1.5], tuft: [2.3, 1.3, 2.7], reed: [1.9, 1.5, 1.9], snow: 0.9 },
};
// How gloomy each kind of weather makes the light, and how thick the air.
const SKY = {
  clear: { gloom: 0, fog: 0, fall: null },
  rain: { gloom: 0.55, fog: 0.12, fall: 'rain', amount: 0.6 },
  storm: { gloom: 0.9, fog: 0.2, fall: 'rain', amount: 1 },
  fog: { gloom: 0.25, fog: 1, fall: null },
  heat: { gloom: -0.25, fog: 0, fall: null },
  drought: { gloom: -0.12, fog: 0, fall: null },
  snow: { gloom: 0.35, fog: 0.3, fall: 'snow', amount: 0.8 },
};
const DROPS = 900;
const LEAVES = 46; // in the air at once, in autumn
const BOX = 520; // half the width of the box of rain or snow that follows the camera

const lerp = (a, b, k) => a + (b - a) * k;

export class WeatherView {
  // parts: { grounds: [meshes], leaves: [materials], tufts: [materials], reeds: [materials], flowers: [meshes], water, ice: [meshes], pads: [groups] }
  constructor(renderer, parts) {
    this.r = renderer;
    const scene = renderer.scene;
    this.now = { ground: [1, 1, 1], leaves: [1, 1, 1], tuft: [1, 1, 1], reed: [1, 1, 1], snow: 0 };
    this.gloom = 0; this.fogK = 0; this.autumn = 0; this.fall = 0; this.kind = 'rain'; this.flash = 0; this.dry = 0; this.frost = 0;
    this.first = true;

    // Snow lying on the meadow: a white sheet just above the grass that fades in.
    this.snowMat = new THREE.MeshLambertMaterial({ color: 0xe9f0fa, transparent: true, opacity: 0, depthWrite: false });
    this.attach(parts);

    // Rain and snow: points in a box round the camera that fall and wrap round.
    const streak = document.createElement('canvas');
    streak.width = 16; streak.height = 64;
    let g = streak.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(210,235,255,0)');
    grad.addColorStop(1, 'rgba(225,242,255,0.95)');
    g.strokeStyle = grad;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(10, 3); g.lineTo(6, 61); g.stroke();
    const flake = document.createElement('canvas');
    flake.width = flake.height = 32;
    g = flake.getContext('2d');
    const fg = g.createRadialGradient(16, 16, 0, 16, 16, 15);
    fg.addColorStop(0, 'rgba(255,255,255,1)');
    fg.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, 32, 32);
    this.maps = { rain: new THREE.CanvasTexture(streak), snow: new THREE.CanvasTexture(flake) };
    for (const m of Object.values(this.maps)) m.colorSpace = THREE.SRGBColorSpace;

    const pos = new Float32Array(DROPS * 3);
    this.seed = new Float32Array(DROPS);
    for (let i = 0; i < DROPS; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * BOX;
      pos[i * 3 + 1] = Math.random() * 420;
      pos[i * 3 + 2] = (Math.random() * 2 - 1) * BOX;
      this.seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.fallMat = new THREE.PointsMaterial({ map: this.maps.rain, size: 30, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.points = new THREE.Points(geo, this.fallMat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
    this.points.visible = false;
    scene.add(this.points);

    // Autumn leaves, tumbling down.
    const leaf = new THREE.CircleGeometry(4.4, 6).scale(0.62, 1, 1);
    this.leafMesh = new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), LEAVES);
    this.leafMesh.frustumCulled = false;
    this.leafMesh.visible = false;
    this.leaves = Array.from({ length: LEAVES }, (_, i) => {
      this.leafMesh.setColorAt(i, new THREE.Color([0xe9a02c, 0xdf7426, 0xc4452c, 0xd9b53c][i % 4]));
      return { x: (Math.random() * 2 - 1) * BOX, y: Math.random() * 260, z: (Math.random() * 2 - 1) * BOX, s: Math.random() };
    });
    this.leafPose = new THREE.Object3D();
    scene.add(this.leafMesh);

    // Fog: far enough away to be invisible until the weather calls for it.
    this.fogColor = new THREE.Color(0xdfe9e4);
    scene.fog = new THREE.Fog(this.fogColor.clone(), 1e5, 2e5);

    // A bolt of lightning: a jagged streak on a tall card.
    const bolt = document.createElement('canvas');
    bolt.width = 64; bolt.height = 256;
    g = bolt.getContext('2d');
    const path = [[34, 0], [22, 60], [36, 70], [20, 140], [34, 150], [26, 256]];
    for (const [w, c] of [[16, 'rgba(160,200,255,0.35)'], [8, 'rgba(210,230,255,0.8)'], [3.5, '#ffffff']]) {
      g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath();
      path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    const boltMap = new THREE.CanvasTexture(bolt);
    boltMap.colorSpace = THREE.SRGBColorSpace;
    this.bolt = new THREE.Sprite(new THREE.SpriteMaterial({ map: boltMap, transparent: true, depthWrite: false, fog: false }));
    this.bolt.center.set(0.5, 0);
    this.bolt.scale.set(120, 480, 1);
    this.bolt.renderOrder = 7;
    this.bolt.visible = false;
    scene.add(this.bolt);
    this.boltT = 0;
    this.murk = []; // how dirty each pond looks just now
  }

  // Takes charge of the land's changing parts, now and whenever the land is made again.
  attach(parts) {
    this.parts = parts;
    this.first = true;
    if (this.snow) this.r.scene.remove(this.snow);
    this.snow = new THREE.Group();
    this.snow.position.y = 0.12;
    this.snow.visible = false;
    for (const g of parts.grounds) this.snow.add(new THREE.Mesh(g.geometry, this.snowMat));
    this.r.scene.add(this.snow);
  }

  // Lightning comes down at (x, y) in the meadow.
  strike(x, y) {
    this.bolt.position.set(x, 0, y);
    this.bolt.material.rotation = 0;
    this.bolt.scale.x = Math.random() < 0.5 ? 120 : -120;
    this.boltT = 0.22;
    this.flash = 1;
  }

  // Called every frame, after the day-and-night lighting has been set.
  update(t, dt) {
    const r = this.r, sim = r.sim, town = sim.town, parts = this.parts;
    const season = seasonOf(town.day), sky = weatherNow(town);
    const want = TINT[season], look = SKY[sky] || SKY.clear;
    // Everything eases towards what it should be, so seasons and showers drift in.
    const k = this.first ? 1 : 1 - Math.exp(-dt * 0.5), kq = this.first ? 1 : 1 - Math.exp(-dt * 1.6);
    this.first = false;
    for (const key of ['ground', 'leaves', 'tuft', 'reed']) for (let i = 0; i < 3; i++) this.now[key][i] = lerp(this.now[key][i], want[key][i], k);
    // Snow settles while it falls, even before winter has whitened everything.
    const lying = Math.max(want.snow, sky === 'snow' ? 0.9 : 0);
    this.now.snow = lerp(this.now.snow, lying, k);
    this.autumn = lerp(this.autumn, season === 'autumn' ? 1 : 0, k);
    dials.uSnow.value = this.now.snow;
    dials.uAutumn.value = this.autumn;
    this.gloom = lerp(this.gloom, look.gloom, kq);
    this.fogK = lerp(this.fogK, look.fog, kq);
    this.fall = lerp(this.fall, look.fall ? look.amount : 0, kq);
    if (look.fall) this.kind = look.fall;
    this.dry = lerp(this.dry, inDrought(town) ? 1 : 0, k);
    this.frost = lerp(this.frost, sim.world.frozen ? 1 : 0, kq);

    const n = this.now;
    for (const g of parts.grounds) g.material.color.setRGB(...n.ground);
    for (const m of parts.leaves) m.color.setRGB(...n.leaves);
    for (const m of parts.tufts) m.color.setRGB(...n.tuft);
    for (const m of parts.reeds) m.color.setRGB(...n.reed);
    const bloom = season === 'spring' || season === 'summer';
    for (const mesh of parts.flowers) mesh.visible = bloom;
    this.snow.visible = n.snow > 0.01;
    this.snowMat.opacity = n.snow;

    // Water: muddy in a drought, green when it is dirty, and under ice in winter.
    parts.water.forEach((w, i) => {
      const murk = murkOf(town, i);
      this.murk[i] = lerp(this.murk[i] ?? murk, murk, k);
      const g = Math.min(1, this.murk[i] * 1.3);
      w.color.setRGB(lerp(lerp(1, 0.95, this.dry), 1.9, g), lerp(lerp(1, 0.74, this.dry), 0.74, g), lerp(lerp(1, 0.5, this.dry), 0.16, g));
      w.opacity = Math.max(lerp(0.8, 0.93, this.dry), lerp(0.8, 0.95, g));
    });
    for (const ice of parts.ice) {
      ice.visible = this.frost > 0.01;
      ice.material.opacity = 0.94 * this.frost;
    }
    for (const pad of parts.pads) pad.visible = this.frost < 0.5;

    // Light: dimmer and greyer under cloud, brighter and warmer in the heat.
    const night = r.night, gl = this.gloom;
    r.hemi.intensity *= 1 - (gl > 0 ? 0.42 : 0.3) * gl;
    r.sun.intensity *= 1 - 0.6 * gl;
    if (gl > 0) r.sun.color.lerp(GREY, gl * 0.6);
    else r.sun.color.lerp(WARM, -gl);
    // Snow on the ground throws the light back up.
    if (n.snow > 0.01) r.hemi.groundColor.lerp(SNOWLIGHT, n.snow * 0.7 * (1 - night * 0.6));

    // Fog closes the view in. Its colour follows the time of day.
    const fog = r.scene.fog;
    const dist = r.cam.dist;
    if (this.fogK > 0.01) {
      const dim = 1 - 0.72 * night;
      fog.color.copy(this.fogColor).multiplyScalar(dim * (1 - 0.25 * Math.max(0, gl)));
      fog.near = dist * lerp(2.5, 0.55, this.fogK);
      fog.far = dist * lerp(30, 1.9, this.fogK);
      r.scene.background.lerp(fog.color, Math.min(1, this.fogK));
    } else { fog.near = 1e5; fog.far = 2e5; }

    // Rain or snow, in a box that stays round the spot the camera is looking at.
    this.points.visible = this.fall > 0.02;
    if (this.points.visible) {
      const snow = this.kind === 'snow';
      const mat = this.fallMat;
      if (mat.map !== this.maps[this.kind]) { mat.map = this.maps[this.kind]; mat.needsUpdate = true; }
      mat.size = snow ? 22 : 120;
      mat.opacity = Math.min(1, this.fall * 1.2) * (snow ? 0.95 : 0.5) * (1 - 0.45 * night);
      const p = this.points.geometry.attributes.position;
      const speed = snow ? 55 : 950, cx = r.cam.x, cz = r.cam.y;
      const count = Math.floor(DROPS * Math.min(1, this.fall + 0.15));
      this.points.geometry.setDrawRange(0, count);
      for (let i = 0; i < count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        y -= speed * (0.75 + 0.5 * this.seed[i]) * dt;
        if (snow) { x += Math.sin(t * 1.3 + this.seed[i] * 40) * 14 * dt; z += Math.cos(t * 1.1 + this.seed[i] * 31) * 10 * dt; } else x -= 110 * dt;
        if (y < 0) { y += 420; x = cx + (Math.random() * 2 - 1) * BOX; z = cz + (Math.random() * 2 - 1) * BOX; }
        // Keep it inside the box as the camera moves.
        if (x < cx - BOX) x += BOX * 2; else if (x > cx + BOX) x -= BOX * 2;
        if (z < cz - BOX) z += BOX * 2; else if (z > cz + BOX) z -= BOX * 2;
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true;
      // Rings on the ponds where the rain comes down.
      if (!snow && !sim.world.frozen && dt > 0 && Math.random() < this.fall * dt * 14) {
        const near = sim.world.ponds.filter((p) => Math.abs(p.cx - cx) < 900);
        const pond = near.length ? near[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * near.length)] : sim.world.ponds[0];
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 0.8;
        r.ripple(pond.cx + Math.cos(a) * pond.rx * d, pond.cy + Math.sin(a) * pond.ry * d, 0.25);
      }
    }

    this.leafMesh.visible = this.autumn > 0.5;
    if (this.leafMesh.visible) {
      const o = this.leafPose, cx = r.cam.x, cz = r.cam.y;
      this.leaves.forEach((l, i) => {
        l.y -= (20 + 16 * l.s) * dt;
        l.x -= (14 + Math.sin(t * 1.1 + l.s * 50) * 26) * dt;
        l.z += Math.cos(t * 0.9 + l.s * 37) * 12 * dt;
        if (l.y < 1) { l.y += 260; l.x = cx + (Math.random() * 2 - 1) * BOX; l.z = cz + (Math.random() * 2 - 1) * BOX; }
        if (l.x < cx - BOX) l.x += BOX * 2; else if (l.x > cx + BOX) l.x -= BOX * 2;
        if (l.z < cz - BOX) l.z += BOX * 2; else if (l.z > cz + BOX) l.z -= BOX * 2;
        o.position.set(l.x, l.y, l.z);
        o.rotation.set(t * (1 + l.s) + l.s * 20, t * 0.7 + l.s * 40, Math.sin(t + l.s * 30));
        o.updateMatrix();
        this.leafMesh.setMatrixAt(i, o.matrix);
      });
      this.leafMesh.instanceMatrix.needsUpdate = true;
    }

    // Lightning: a white flash over everything, and the bolt for a moment.
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 3.2);
      r.hemi.intensity += this.flash * 3.5;
      r.hemi.color.lerp(WHITE, this.flash);
    }
    if (this.boltT > 0) {
      this.boltT -= dt;
      this.bolt.visible = this.boltT > 0 && Math.floor(this.boltT * 30) % 3 !== 1;
    } else this.bolt.visible = false;
  }
}

const GREY = new THREE.Color(0x9fb0c0), WARM = new THREE.Color(0xffd27a), WHITE = new THREE.Color(0xffffff), SNOWLIGHT = new THREE.Color(0xe8f0ff);

// The sheet of ice over a pond: pale, with a few skate-like scratches.
export function iceMaterial() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#dff1fa';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, len = 20 + Math.random() * 60, a = Math.random() * Math.PI;
    g.strokeStyle = `rgba(255,255,255,${0.5 + Math.random() * 0.4})`;
    g.lineWidth = 1 + Math.random() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = 14 + Math.random() * 30;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(170,215,240,0.5)');
    grad.addColorStop(1, 'rgba(170,215,240,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.12, transparent: true, opacity: 0, envMapIntensity: 0.6 });
}

export const ICE_Z = WATER_Z + 2.4;
export const MEADOW = { W, H };
