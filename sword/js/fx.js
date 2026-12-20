// Juice: puffs, rings, lightning, frogs cut in half, sounds.
import * as THREE from 'three';
import { fleshInside } from './frogs.js';
import { bakeSkinned } from './bossfrog.js';

export function createFx(scene) {
  const fx = { shake: 0 };
  const root = new THREE.Group(); scene.add(root);

  // ---- particles (one instanced mesh)
  const N = 360;
  const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), N);
  inst.frustumCulled = false; scene.add(inst);
  const parts = Array.from({ length: N }, () => ({ life: 0 }));
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < N; i++) { inst.setMatrixAt(i, m4.makeScale(0, 0, 0)); inst.setColorAt(i, col.set(0xffffff)); }
  let next = 0;
  fx.puff = (x, y, z, n, color, speed = 3, size = 0.1) => {
    for (let i = 0; i < n; i++) {
      const idx = next, p = parts[idx]; next = (next + 1) % N;
      const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random() * 0.7);
      p.x = x; p.y = y; p.z = z; p.vx = Math.cos(a) * s; p.vz = Math.sin(a) * s; p.vy = 1.5 + Math.random() * speed * 0.9;
      p.life = p.max = 0.45 + Math.random() * 0.5; p.size = size * (0.6 + Math.random() * 0.8);
      inst.setColorAt(idx, col.set(Array.isArray(color) ? color[(Math.random() * color.length) | 0] : color));
    }
    inst.instanceColor.needsUpdate = true;
  };

  // ---- short-lived things: rings, bolts, halves
  const temps = [];
  fx.ring = (x, z, r, color, life = 0.35, y = 0.08) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.set(x, y, z); root.add(m);
    temps.push({ m, t: 0, life, step(k) { m.scale.setScalar(r * (0.25 + 0.75 * Math.sqrt(k))); m.material.opacity = 1 - k; } });
  };
  fx.bolt = (a, b, color = 0xfff04a) => {
    const pts = [], n = 6;
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? 0.25 : 0; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k + (Math.random() - 0.5) * j, a.y + (b.y - a.y) * k + (Math.random() - 0.5) * j, a.z + (b.z - a.z) * k + (Math.random() - 0.5) * j)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.035, 4), new THREE.MeshBasicMaterial({ color, transparent: true }));
    root.add(m);
    temps.push({ m, t: 0, life: 0.16, step(k) { m.material.opacity = 1 - k; } });
  };

  // Cut a frog in two with a horizontal slice, as the sword is held flat. The bottom stays where it
  // stood, flesh showing on top; the top is knocked off in direction `flyAngle` and flips over.
  // `visual` is taken over and thrown away afterwards.
  fx.halves = (visual, flyAngle, cap, big) => {
    // a rigged frog is frozen in its pose first, so both halves can be cut from it
    const skinned = []; visual.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
    for (const sm of skinned) { const m = bakeSkinned(sm); sm.parent.add(m); sm.parent.remove(sm); }
    const pos = visual.position.clone();
    const size = new THREE.Box3().setFromObject(visual).getSize(new THREE.Vector3());
    const base = new THREE.Box3().setFromObject(visual).min.y;
    const cutY = base + (cap.y - Math.max(0, base - pos.y)) * 0.95;   // about halfway up the frog
    const topH = base + size.y - cutY;
    const fly = new THREE.Vector3(Math.sin(flyAngle), 0, Math.cos(flyAngle));
    const axis = new THREE.Vector3(fly.z, 0, -fly.x);                 // flips forward over this
    const copies = [visual, visual.clone(true)];                       // copy before either half is changed
    for (const top of [false, true]) {
      // the outside is clipped away past the cut; looking into the cut you see the inside faces, painted as flesh
      const h = new THREE.Group(); h.position.set(pos.x, cutY, pos.z);
      const vis = copies[top ? 1 : 0]; vis.position.set(0, pos.y - cutY, 0); h.add(vis);
      const plane = new THREE.Plane(), up = new THREE.Vector3(0, top ? 1 : -1, 0);
      const meshes = []; vis.traverse(o => { if (o.isMesh) meshes.push(o); });
      for (const o of meshes) {
        o.material = o.material.clone(); o.material.clippingPlanes = [plane]; o.material.side = THREE.FrontSide; o.material.emissiveIntensity = 0; o.castShadow = false;
        o.parent.add(fleshInside(o, plane));
      }
      root.add(h);
      const set = () => plane.setFromNormalAndCoplanarPoint(v.copy(up).applyQuaternion(h.quaternion), h.position);
      set();
      const life = big ? 2.6 : 1.8;
      if (!top) {
        // the stump: a little wobble, then it shrinks away
        temps.push({ m: h, t: 0, life, step(k) {
          const w = Math.sin(k * 40) * Math.max(0, 0.12 - k * 0.4);
          h.scale.set(1 + w, Math.max(0.001, k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1), 1 + w);
          set();
        } });
        continue;
      }
      const vel = fly.clone().multiplyScalar(big ? 2.6 : 3.2); let vy = big ? 4 : 3.6, roll = 0;
      const rest = topH + 0.02;   // it lands upside down, resting on its top
      temps.push({ m: h, t: 0, life, step(k, dt) {
        if (h.position.y > rest || vy > 0) { vy -= 14 * dt; h.position.y = Math.max(rest, h.position.y + vy * dt); h.position.addScaledVector(vel, dt); }
        roll = Math.min(Math.PI, roll + dt * 7);
        h.quaternion.setFromAxisAngle(axis, roll);
        if (k > 0.7) h.scale.setScalar(Math.max(0.001, 1 - (k - 0.7) / 0.3));
        set();
      } });
    }
  };

  fx.update = dt => {
    let any = false;
    for (let i = 0; i < N; i++) {
      const p = parts[i]; if (p.life <= 0) continue;
      p.life -= dt; any = true;
      if (p.life <= 0) { inst.setMatrixAt(i, m4.makeScale(0, 0, 0)); continue; }
      p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
      const s = p.size * Math.min(1, p.life / p.max * 2);
      inst.setMatrixAt(i, m4.compose(v.set(p.x, p.y, p.z), q, sc.set(s, s, s)));
    }
    if (any) inst.instanceMatrix.needsUpdate = true;
    for (let i = temps.length - 1; i >= 0; i--) {
      const t = temps[i]; t.t += dt;
      if (t.t >= t.life) { kill(t.m); temps.splice(i, 1); } else t.step(t.t / t.life, dt);
    }
    fx.shake = Math.max(0, fx.shake - dt * 2.2);
  };
  function kill(m) { root.remove(m); m.traverse(o => { if (o.isMesh) { if (!o.geometry.userData.shared) o.geometry.dispose(); o.material.dispose(); } }); }
  fx.clear = () => { for (const t of temps) kill(t.m); temps.length = 0; for (let i = 0; i < N; i++) { parts[i].life = 0; inst.setMatrixAt(i, m4.makeScale(0, 0, 0)); } inst.instanceMatrix.needsUpdate = true; };

  // ---- sound: tiny synth
  let ac = null;
  fx.unlockAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* no sound */ } };
  let lastHit = 0;
  function tone(f0, f1, dur, type = 'sine', vol = 0.12, delay = 0) {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  fx.sfx = {
    hit() { const n = performance.now(); if (n - lastHit < 45) return; lastHit = n; tone(520 + Math.random() * 120, 260, 0.07, 'triangle', 0.1); },
    cut() { tone(900, 180, 0.16, 'sawtooth', 0.08); tone(300, 80, 0.2, 'sine', 0.14); },
    hurt() { tone(220, 70, 0.3, 'square', 0.12); },
    pickup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.12, i * 0.08)); },
    synergy() { [523, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.12, 0.4 + i * 0.07)); },
    clear() { tone(660, 660, 0.1, 'triangle', 0.1); tone(990, 990, 0.2, 'triangle', 0.1, 0.1); },
    door() { tone(180, 120, 0.12, 'sine', 0.12); },
    shoot() { tone(700, 400, 0.08, 'square', 0.04); },
    zap() { tone(1400, 300, 0.09, 'sawtooth', 0.05); },
    pop() { tone(160, 50, 0.25, 'sine', 0.2); tone(1200, 400, 0.1, 'square', 0.04); },
    heart() { tone(700, 1100, 0.15, 'sine', 0.12); },
    block() { tone(1200, 1500, 0.06, 'triangle', 0.07); },
    boss() { tone(110, 55, 0.8, 'sawtooth', 0.12); },
    fall() { tone(500, 80, 0.5, 'sine', 0.14); },
    creak() { tone(140 + Math.random() * 60, 90, 0.12, 'sawtooth', 0.04); },
    coin() { tone(988, 988, 0.06, 'square', 0.05); tone(1319, 1319, 0.16, 'square', 0.05, 0.06); },
    squeak() { tone(900, 1500, 0.08, 'square', 0.06); tone(1500, 800, 0.1, 'square', 0.05, 0.08); tone(140, 60, 0.2, 'sine', 0.16); },
    whoosh() { tone(300, 900, 0.18, 'triangle', 0.05); },
    build() { tone(200, 400, 0.15, 'sine', 0.16); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.12, 0.15 + i * 0.07)); },
    plop() { tone(500, 900, 0.07, 'sine', 0.1); },
    splash() { tone(700, 90, 0.35, 'sine', 0.16); tone(1500, 300, 0.18, 'triangle', 0.06, 0.04); tone(400, 120, 0.3, 'sine', 0.08, 0.12); },
  };
  return fx;
}
