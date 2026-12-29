// The camera, the lights, the weather and the clock everything moves to.
import * as THREE from 'three';
import { U, MAT, materials, halo } from './shade.js'; import { sky, HAZE } from './sky.js';

export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.12; r.setClearColor(0x0a0d1a);
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog(0x0b0f1f, 34, 70); materials();
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.12, 200); this.view = { x: 9, z: 22, yaw: 0.42, tilt: 0.92, dist: 21 }; this.goal = { ...this.view }; this.shake = 0;
    s.add(this.sky0 = new THREE.HemisphereLight(0x9aabdc, 0x352e4c, 1.35)); const moon = this.moon = new THREE.DirectionalLight(0xc2d2ff, 1.8); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); const c = moon.shadow.camera; c.left = -17; c.right = 17; c.top = 20; c.bottom = -20; c.near = 1; c.far = 60; moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.03; moon.position.set(22, 26, 24); moon.target.position.set(10, 0, 13); s.add(moon, moon.target);
    this.siren = new THREE.PointLight(0x3a6bff, 0, 7, 1.6); s.add(this.siren); this.flash = new THREE.PointLight(0xffd9a0, 0, 9, 1.5); s.add(this.flash);
    s.add(this.sky = sky()); this.k = 0; this.night = new THREE.Color(0x0b0f1f); this.haze = new THREE.Color(HAZE); this.rain(); this.t = 0; this.busy = 0; this.frame = 0; this.dusk = 1; this.resize();
  }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.sharp || 2)); this.r.setSize(w, h, false); U.uDot.value = 5.2 * this.r.getPixelRatio(); this.cam.aspect = w / h; this.wide = w > h; this.cam.fov = this.fov0 = this.wide ? 27 : 37; this.cam.updateProjectionMatrix(); }
  // Put a street on the stage, and take the last one off
  setLevel(level, city) {
    if (this.city) { this.scene.remove(this.city.group); for (const l of this.lights) { this.scene.remove(l.m); l.m.geometry.dispose(); l.m.material.dispose(); } this.city.dispose(); this.seenTex.dispose(); }
    this.level = level; this.city = city; this.houses = city.houses; this.scene.add(city.group); this.lit = new Set(); this.dim = level.dark ? 0.62 : 1; this.wild = level.weather === 'storm'; U.uRain.value = { drizzle: 0.5, storm: 1.25 }[level.weather] || 1; this.bolt = 0; this.next = 6;
    const n = level.w * level.h; this.seen = new Float32Array(n).fill(1); this.want = new Float32Array(n).fill(1); this.seenPx = new Uint8Array(n).fill(255); const t = this.seenTex = new THREE.DataTexture(this.seenPx, level.w, level.h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.uSeen.value = t;
    const p = level.props.find(q => q.kind === 'police'); this.cop = !!p; if (p) this.siren.position.set(p.x + p.w / 2, 1.6, p.z + p.d / 2); this.lights = city.glows.map(l => { const m = halo(l.c, l.s, l.k); m.position.set(...l.p); this.scene.add(m); return { m, ...l }; });
  }
  rain() {
    const n = 1100, p = new Float32Array(n * 6), a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (let k = 0; k < 2; k++) { p[i * 6 + k * 3] = x; p[i * 6 + k * 3 + 1] = y; p[i * 6 + k * 3 + 2] = z; a[i * 2 + k] = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(a, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uAt: { value: new THREE.Vector3() }, uRain: U.uRain, uLight: U.uLight, uArea: U.uArea }, vertexShader: `attribute float end; uniform float uTime; uniform vec3 uAt; uniform sampler2D uLight; uniform vec4 uArea; varying float vA; varying vec3 vC; void main() { vec3 q = position; float sp = 1.1 + fract(q.x * 91.7) * 0.5; q.y = fract(q.y - uTime * sp); vec3 w = vec3((q.x - 0.5) * 30.0, q.y * 11.0 - 0.2, (q.z - 0.5) * 30.0); w.xz += floor(uAt.xz); w.x += w.y * 0.07; w += vec3(0.03, 0.42, 0.0) * end; vA = (1.0 - end) * 0.5; vec3 l = texture2D(uLight, (w.xz - uArea.xy) / uArea.zw).rgb; vC = vec3(0.42, 0.52, 0.72) + l * 1.3; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`, fragmentShader: `uniform float uRain; varying float vA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, vA * 0.55 * uRain); }` });
    this.drops = new THREE.LineSegments(g, m); this.drops.frustumCulled = false; this.scene.add(this.drops);
  }
  see(vis, seen, now) { for (let i = 0; i < vis.length; i++) this.want[i] = vis[i] ? 1 : seen[i] ? 0.34 : 0.1; if (now) this.seen.set(this.want); this.stale = true; }
  look(x, z, o = {}) { const g = this.goal; g.x = Math.max(1, Math.min(this.level.w - 1, x)); g.z = Math.max(0, Math.min(this.level.h, z)); if (o.dist) g.dist = o.dist; if (o.yaw !== undefined) g.yaw = o.yaw; if (o.now) Object.assign(this.view, g); }
  // where a finger on the screen is on the ground, at a height
  pick(px, py, y = 0) { const v = new THREE.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(this.cam).sub(this.cam.position), k = (y - this.cam.position.y) / v.y; return k > 0 ? { x: this.cam.position.x + v.x * k, z: this.cam.position.z + v.z * k } : null; }
  ray(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam); return r; }
  screen(x, y, z) { const v = (this._v ||= new THREE.Vector3()).set(x, y, z).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, on: v.z < 1 }; }
  // ---- street-level camera. shot: { at, look, fov, to: { at, look, fov }, secs, hold }: hold is how long it keeps still first. at and look can be functions of time, to follow somebody ----
  kick(k) { const r = this.rc ||= { z: 0, v: 0, p: 0, vp: 0 }; r.v += k * 3.4; r.vp += k * (0.8 + Math.random() * 0.3); this.roll = (this.roll || 0) + (Math.random() - 0.5) * 0.02 * k; }   // the camera feels a shot: shoved back, tipped up, and it settles
  tight(secs) { if (this.shot) this.squeeze = { t: 0, secs }; }   // leans in a little just before one
  film(shot) { this.squeeze = null; this.shot = { t: 0, secs: 2.4, ...shot }; this.k = this.kGoal = 1; }
  go() { if (this.shot?.hold) this.shot.hold = this.shot.t; }   // let a held shot move
  unfilm(cut) { this.kGoal = 0; if (cut || !this.shot) { this.k = 0; this.shot = null; } }
  get filming() { return !!this.shot && this.kGoal === 1; }
  street(dt) {   // mixes the street camera with the overhead one
    const s = this.shot, c = this.cam; if (!s) return; s.t += dt; if (this.kGoal < this.k) { this.k = Math.max(0, this.k - dt / 0.5); if (!this.k) { this.shot = null; return; } }
    const q = Math.max(0, Math.min(1, (s.t - (s.hold || 0)) / s.secs)), e = 1 - (1 - q) ** 2, val = (a, b) => { const p = typeof a === 'function' ? a(s.t, dt) : a; return b ? p.map((v, i) => v + (b[i] - v) * e) : p; }, at = val(s.at, s.to?.at), look = val(s.look, s.to?.look), sway = 0.011;
    const A = (this._a ||= new THREE.Vector3()).set(at[0] + Math.sin(this.t * 1.3) * sway, at[1] + Math.sin(this.t * 1.7 + 1) * sway, at[2] + Math.sin(this.t * 1.1 + 2) * sway), L = (this._l ||= new THREE.Vector3()).set(...look), m = (this._m ||= new THREE.Matrix4()).lookAt(A, L, c.up), Q = (this._q ||= new THREE.Quaternion()).setFromRotationMatrix(m), k = this.k * this.k * (3 - 2 * this.k), j = this.shake * 0.35;
    A.x += (Math.random() - 0.5) * j; A.y += (Math.random() - 0.5) * j; c.position.lerp(A, k); c.quaternion.slerp(Q, k); const rc = this.rc; if (rc) { c.translateZ(rc.z * 0.5 * k); c.rotateX(rc.p * 0.5 * k); c.rotateZ((this.roll || 0) * k); } const sq = this.squeeze ? Math.min(1, (this.squeeze.t += dt) / this.squeeze.secs) : 0, fov = (s.fov + ((s.to?.fov ?? s.fov) - s.fov) * e) * (1 - sq * sq * 0.05) + (rc ? rc.z * 16 : 0); this.lens = this.fov0 + (fov - this.fov0) * k;
  }
  place() {
    const v = this.view, d = v.dist, y = Math.sin(v.tilt) * d, h = Math.cos(v.tilt) * d, c = this.cam, j = this.shake; const off = (this.lift ?? 0) * (1 - this.k), over = (this.side ?? 0) * (1 - this.k);
    c.position.set(v.x + Math.sin(v.yaw) * h, y, v.z + Math.cos(v.yaw) * h); c.lookAt(v.x, 0.4, v.z); if (off || over) c.setViewOffset(innerWidth, innerHeight, -over, off, innerWidth, innerHeight); else if (c.view) c.clearViewOffset(); if (j > 0.001) { c.position.x += (Math.random() - 0.5) * j; c.position.y += (Math.random() - 0.5) * j; }
    if (this.rc && this.k < 1) c.position.y += this.rc.z * 0.9 * (1 - this.k); this.lens = this.fov0; this.street(this.dt || 0); const K = this.k; if (c.fov !== this.lens) { c.fov = this.lens; c.updateProjectionMatrix(); } this.sky.visible = K > 0; this.sky.position.copy(c.position); U.uFine.value = 1 - K * 0.52; const f = this.scene.fog; f.near = 34 - K * 25; f.far = 70 - K * 12; f.color.lerpColors(this.night, this.haze, K);
    c.updateMatrixWorld(); const low = K > 0.5; if (this.houses) for (const q of this.houses) { if (low) { q.full.visible = true; q.stub.visible = false; continue; } const cx = Math.sin(v.yaw), cz = Math.cos(v.yaw); const show = q.faces.every(f => f[0] * cx + f[1] * cz > 0.12) && !(this.near && Math.hypot(q.x - c.position.x, q.z - c.position.z) < 4); q.full.visible = show; q.stub.visible = !show; }
  }
  tick(dt) {
    this.t += dt; this.dt = dt; U.uTime.value = this.t % 1000; const v = this.view, g = this.goal, k = 1 - Math.exp(-dt * (this.speed || 7)); for (const q of ['x', 'z', 'dist', 'tilt', 'yaw']) v[q] += (g[q] - v[q]) * k; this.shake *= Math.exp(-dt * 7); if (this.rc) { const r = this.rc, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { r.v += (-520 * r.z - 26 * r.v) * h; r.z += r.v * h; r.vp += (-420 * r.p - 22 * r.vp) * h; r.p += r.vp * h; } this.roll *= Math.exp(-dt * 12); } this.lift = (this.lift || 0) + ((this.wantLift || 0) - (this.lift || 0)) * (1 - Math.exp(-dt * 9)); if (Math.abs(this.lift) < 0.3) this.lift = 0; this.side = (this.side || 0) + ((this.wantSide || 0) - (this.side || 0)) * (1 - Math.exp(-dt * 9)); if (Math.abs(this.side) < 0.3) this.side = 0;
    { const p = this.k > 0.5 ? this.cam.position : v; this.drops.material.uniforms.uAt.value.set(p.x, 0, p.z); } let moving = false; const K = 1 - Math.exp(-dt * 6); for (let i = 0; i < this.seen.length; i++) { const d = this.want[i] - this.seen[i]; if (Math.abs(d) > 0.004) { this.seen[i] += d * K; this.seenPx[i] = this.seen[i] * 255; moving = true; } } if (moving || this.stale) { this.seenTex.needsUpdate = true; this.stale = false; }
    const b = (this.t * 1.6) % 1; this.siren.intensity = !this.cop ? 0 : b < 0.12 || (b > 0.2 && b < 0.32) ? 26 : 0; this.flash.intensity *= Math.exp(-dt * 14);
    if (this.wild && (this.next -= dt) <= 0) { this.next = 7 + Math.random() * 14; this.bolt = 1; this.thunder?.(); } this.bolt *= Math.exp(-dt * 5); const zap = this.bolt > 0.03 ? this.bolt * (Math.random() < 0.7 ? 1 : 0.3) : 0; this.sky0.intensity = 1.35 * this.dim + zap * 2.2; this.moon.intensity = 1.8 * this.dim + zap * 1.5;
    for (const l of this.lights || []) { l.m.material.uniforms.uK.value = l.blink ? (this.t % 1.5 < 0.75 ? l.k : 0.06) : l.breathe ? l.k * (0.75 + 0.25 * Math.sin(this.t * 1.3)) : l.k; if (l.later !== undefined) l.m.visible = this.lit.has(l.later); if (l.house !== undefined && this.houses) l.m.visible = this.houses[l.house].full.visible; }
    this.place(); this.frame++; this.r.shadowMap.autoUpdate = false; if (this.busy > 0 || this.frame % 3 === 1) this.r.shadowMap.needsUpdate = true; this.busy -= dt; this.r.render(this.scene, this.cam);
  }
}
