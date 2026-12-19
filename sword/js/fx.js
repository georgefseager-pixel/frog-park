// Juice: stuffing puffs, rings, lightning, enemies cut in half, sounds.
import * as THREE from 'three';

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
  fx.ring = (x, z, r, color, life = 0.35) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.set(x, 0.08, z); root.add(m);
    temps.push({ m, t: 0, life, step(k) { m.scale.setScalar(r * (0.25 + 0.75 * Math.sqrt(k))); m.material.opacity = 1 - k; } });
  };
  fx.bolt = (a, b, color = 0xfff04a) => {
    const pts = [], n = 6;
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? 0.25 : 0; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k + (Math.random() - 0.5) * j, a.y + (b.y - a.y) * k + (Math.random() - 0.5) * j, a.z + (b.z - a.z) * k + (Math.random() - 0.5) * j)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.035, 4), new THREE.MeshBasicMaterial({ color, transparent: true }));
    root.add(m);
    temps.push({ m, t: 0, life: 0.16, step(k) { m.material.opacity = 1 - k; } });
  };

  // Cut a creature's model in two along the sword. `visual` is taken over and thrown away afterwards.
  fx.halves = (visual, cutAngle, cap, big) => {
    const dir = new THREE.Vector3(Math.sin(cutAngle), 0, Math.cos(cutAngle));
    const n = new THREE.Vector3(dir.z, 0, -dir.x);
    const pos = visual.position.clone();
    for (const s of [1, -1]) {
      const h = new THREE.Group(); h.position.copy(pos);
      const vis = s === 1 ? visual : visual.clone(true);
      vis.position.set(0, 0, 0); h.add(vis);
      const plane = new THREE.Plane();
      const local = n.clone().multiplyScalar(s);
      vis.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [plane]; o.material.side = THREE.DoubleSide; o.material.emissiveIntensity = 0; o.castShadow = false; } });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(cap.r, 24), new THREE.MeshLambertMaterial({ color: cap.color, side: THREE.DoubleSide }));
      disc.scale.y = cap.sy; disc.position.set(0, cap.y, 0); disc.position.addScaledVector(local, 0.005); disc.rotation.y = Math.atan2(n.x, n.z); h.add(disc);
      root.add(h);
      const vel = local.clone().multiplyScalar(big ? 2.4 : 1.9).addScaledVector(dir, 0.8); let vy = big ? 3.5 : 2.6, roll = 0;
      const set = () => plane.setFromNormalAndCoplanarPoint(v.copy(local).applyQuaternion(h.quaternion), h.position);
      set();
      temps.push({ m: h, t: 0, life: big ? 2.6 : 1.7, step(k, dt) {
        if (h.position.y > 0 || vy > 0) { vy -= 14 * dt; h.position.y = Math.max(0, h.position.y + vy * dt); h.position.addScaledVector(vel, dt); }
        roll = Math.min(0.8, roll + dt * 4);
        h.quaternion.setFromAxisAngle(dir, -s * roll);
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
  function kill(m) { root.remove(m); m.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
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
  };
  return fx;
}
