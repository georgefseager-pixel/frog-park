// Little bits of juice: puffs of dust, tufts of Rae's stuffing, glass, beer, confetti, sparks, and a camera shake.
// One pool of soft round points, sized in metres, updated on the CPU.
import * as THREE from 'three';

const N = 500;
const KINDS = {
  //          colours                                  size0 size1  life  grav  drag  spread up
  dust:     { c: ['#e2dbcc', '#d3cbb9', '#ece7dc'],      s0: 0.25, s1: 0.95, t: 0.9, g: 0.6,  d: 3.2, v: 2.2, up: 0.8, a: 0.42 },
  fluff:    { c: ['#f6efe2', '#e6d3b0', '#fffaf0', '#d9c29a'], s0: 0.14, s1: 0.19, t: 2.4, g: -2.2, d: 2.4, v: 4.5, up: 2.5, a: 0.95 },
  glass:    { c: ['#d9f0fa', '#ffffff', '#a9d4e6'],      s0: 0.05, s1: 0.04, t: 1.0, g: -14,  d: 0.6, v: 3.5, up: 1.5, a: 1 },
  beer:     { c: ['#d99a1f', '#f2c14e', '#fff4d6'],      s0: 0.06, s1: 0.03, t: 0.6, g: -12,  d: 0.8, v: 2.2, up: 2.2, a: 0.9 },
  confetti: { c: ['#e84a8a', '#3fa7d6', '#f2c14e', '#59cd90', '#ee6352', '#ac80a0'], s0: 0.06, s1: 0.06, t: 1.8, g: -3, d: 2.5, v: 4, up: 2.5, a: 1 },
  spark:    { c: ['#ffd36b', '#ffb020', '#fff3c4'],      s0: 0.06, s1: 0.01, t: 0.45, g: -9,  d: 1.2, v: 6,   up: 2,   a: 1 },
  smoke:    { c: ['#3a3a3a', '#555555', '#6b6b6b'],      s0: 0.15, s1: 0.7,  t: 1.6, g: 1.4,  d: 2.2, v: 0.7, up: 0.8, a: 0.5 },
  coin:     { c: ['#ffe27a', '#fff6c8'],                 s0: 0.12, s1: 0.0,  t: 0.6, g: 0,    d: 2,   v: 1.5, up: 1,   a: 1 },
};
for (const k in KINDS) KINDS[k].c = KINDS[k].c.map(h => new THREE.Color(h));

export function createFx(scene, camera, renderer) {
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), alpha = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 500 } },
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale;
      void main() { vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uScale / max(0.3, -mv.z); }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vC, vA * (1.0 - r * r)); }`,
    transparent: true, depthWrite: false,
  });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = 5; scene.add(points);
  const P = Array.from({ length: N }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, T: 1, k: null, c: null, spin: 0 }));
  let next = 0, trauma = 0, live = 0;
  const shakeOff = new THREE.Vector3();

  const fx = {
    // a burst of n particles of one kind at a point; dir (optional) pushes them that way
    burst(kind, p, n = 12, dir = null, power = 1) {
      const K = KINDS[kind]; if (!K) return;
      for (let i = 0; i < n; i++) {
        const q = P[next]; next = (next + 1) % N;
        const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), sp = K.v * power * (0.4 + Math.random() * 0.8);
        q.on = true; q.k = K; q.c = K.c[Math.floor(Math.random() * K.c.length)];
        q.x = p.x + (Math.random() - 0.5) * 0.2; q.y = p.y + (Math.random() - 0.5) * 0.2; q.z = p.z + (Math.random() - 0.5) * 0.2;
        q.vx = Math.cos(a) * r * sp; q.vy = Math.abs(u) * sp * 0.6 + K.up * power * Math.random(); q.vz = Math.sin(a) * r * sp;
        if (dir) { q.vx += dir.x * power; q.vy += dir.y * power; q.vz += dir.z * power; }
        q.t = 0; q.T = K.t * (0.7 + Math.random() * 0.6); q.spin = Math.random() * 6;
      }
    },
    // dust ring where something heavy came down
    thump(p, strength = 1) { fx.burst('dust', { x: p.x, y: Math.max(0.05, p.y - 0.25), z: p.z }, Math.round(6 + 10 * Math.min(1, strength)), null, 0.5 + strength * 0.6); },
    shake(amount) { trauma = Math.min(1, trauma + amount); },
    get shakeOffset() { return shakeOff; },
    update(dt) {
      mat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
      trauma = Math.max(0, trauma - dt * 1.6);
      const s = trauma * trauma * 0.35, tt = performance.now() * 0.001;
      shakeOff.set(Math.sin(tt * 47.3) * s, Math.sin(tt * 53.1 + 1) * s * 0.7, Math.sin(tt * 41.7 + 2) * s);
      live = 0;
      for (let i = 0; i < N; i++) {
        const q = P[i];
        if (!q.on) { alpha[i] = 0; size[i] = 0; continue; }
        q.t += dt; if (q.t >= q.T) { q.on = false; alpha[i] = 0; size[i] = 0; continue; }
        live++;
        const K = q.k, f = Math.exp(-K.d * dt), k = q.t / q.T;
        q.vx *= f; q.vz *= f; q.vy = q.vy * f + K.g * dt;
        if (K === KINDS.fluff || K === KINDS.confetti) { q.vx += Math.sin(q.t * 5 + q.spin) * 1.2 * dt; q.vz += Math.cos(q.t * 4 + q.spin) * 1.2 * dt; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        if (q.y < 0.02 && K.g < 0) { q.y = 0.02; q.vy *= -0.25; q.vx *= 0.6; q.vz *= 0.6; }
        pos[i * 3] = q.x; pos[i * 3 + 1] = q.y; pos[i * 3 + 2] = q.z;
        col[i * 3] = q.c.r; col[i * 3 + 1] = q.c.g; col[i * 3 + 2] = q.c.b;
        size[i] = K.s0 + (K.s1 - K.s0) * k; alpha[i] = K.a * (k < 0.15 ? k / 0.15 : 1 - Math.pow((k - 0.15) / 0.85, 2));
      }
      points.visible = live > 0;
      if (live || fx._was) { for (const n of ['position', 'color', 'size', 'alpha']) geo.attributes[n].needsUpdate = true; }
      fx._was = live > 0;
    },
  };
  return fx;
}
