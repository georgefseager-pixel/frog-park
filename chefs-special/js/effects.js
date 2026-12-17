// Effects: the take effect (freeze beat, cartoon blood burst, stains, shake, red flash, pop sound)
// and the small sounds. All gore is made here from simple shapes; the characters stay cute.
const Effects = (() => {
  let scene, T, E, droplets, live = [], stains = [], stainMeshes = [];
  let freezeLeft = 0, vignetteLeft = 0, audio = null;
  const vignette = document.getElementById('vignette');
  const dummy = new THREE.Object3D();
  const rand = (a, b) => a + Math.random() * (b - a);
  let stainMat;

  function create(scene_, tuning) {
    scene = scene_; T = tuning; E = T.takeEffect;
    const glossy = new THREE.MeshStandardMaterial({ color: T.palette.stainRed, roughness: 0.15 });
    droplets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), glossy, 160);
    droplets.count = 0;
    droplets.frustumCulled = false;
    scene.add(droplets);
    stainMat = new THREE.MeshStandardMaterial({ color: T.palette.stainRed, roughness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 });
    // browsers only allow sound after the first key or touch
    const wake = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {} };
    window.addEventListener('keydown', wake); window.addEventListener('pointerdown', wake); window.addEventListener('touchstart', wake);
  }

  function addStain(x, z, r) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), stainMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.03 + stainMeshes.length * 0.0004, z);
    m.receiveShadow = true;
    scene.add(m);
    stainMeshes.push(m);
    return m;
  }

  // Cleaning: the nearest stain within reach, scrubbing it smaller, and wiping it away for good.
  function nearestStain(pos, range) {
    let best = null, bestD = range;
    for (const s of stains) { const d = Math.hypot(s.x - pos.x, s.z - pos.z); if (d < bestD) { best = s; bestD = d; } }
    return best;
  }
  function scrub(stain, done) { for (const m of stain.meshes) m.scale.setScalar(Math.max(0.02, 1 - done)); }
  function wipe(stain) {
    for (const m of stain.meshes) { scene.remove(m); m.geometry.dispose(); stainMeshes.splice(stainMeshes.indexOf(m), 1); }
    stains.splice(stains.indexOf(stain), 1);
    stain.gone = true;
    sound('clean');
  }

  // The whole take effect, at a spot on the ground.
  function take(x, z) {
    freezeLeft = E.freezeSeconds;
    vignetteLeft = E.vignetteSeconds;
    GameCamera.shake(E.shakeAmount, E.shakeSeconds);
    for (let i = 0; i < E.droplets && live.length < 160; i++) {
      const a = rand(0, Math.PI * 2), out = rand(E.dropletSpeedOut[0], E.dropletSpeedOut[1]);
      live.push({ x, y: 0.8, z, vx: Math.cos(a) * out, vy: rand(E.dropletSpeedUp[0], E.dropletSpeedUp[1]), vz: Math.sin(a) * out, s: rand(0.6, 1.6) });
    }
    const meshes = [addStain(x, z, E.stainRadius)];
    for (let i = 0; i < E.extraSplats; i++) {
      const a = rand(0, Math.PI * 2), d = rand(0.4, E.splatSpread);
      meshes.push(addStain(x + Math.cos(a) * d, z + Math.sin(a) * d, rand(0.1, 0.28)));
    }
    stains.push({ x, z, r: E.stainRadius, meshes });   // what civilians and police can notice, and what you can scrub away
    sound('pop');
  }

  // dt here is real time, so the freeze beat itself isn't slowed down
  function update(realDt) {
    freezeLeft = Math.max(0, freezeLeft - realDt);
    vignetteLeft = Math.max(0, vignetteLeft - realDt);
    vignette.style.opacity = (vignetteLeft / E.vignetteSeconds * 0.9).toFixed(3);

    const dt = realDt * timeScale();
    for (const d of live) {
      d.vy -= E.gravity * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y <= 0.02) { d.dead = true; if (Math.random() < 0.35) addStain(d.x, d.z, rand(0.06, 0.16)); }
    }
    live = live.filter(d => !d.dead);
    droplets.count = live.length;
    live.forEach((d, i) => {
      dummy.position.set(d.x, d.y, d.z);
      dummy.scale.setScalar(d.s);
      dummy.updateMatrix();
      droplets.setMatrixAt(i, dummy.matrix);
    });
    droplets.instanceMatrix.needsUpdate = true;
  }

  // Tension: someone is starting to notice you. The edges of the screen close in and a heartbeat speeds up.
  let tensionNow = 0, beatLeft = 0;
  const tensionEl = document.getElementById('tension');
  function tension(level, realDt) {
    const X = T.tension;
    tensionNow += (level - tensionNow) * (1 - Math.exp(-X.smoothing * realDt));
    tensionEl.style.opacity = (tensionNow * X.vignetteMax).toFixed(3);
    beatLeft -= realDt;
    if (tensionNow > X.heartbeatFrom && beatLeft <= 0) {
      beatLeft = X.heartbeatSlowSeconds + (X.heartbeatFastSeconds - X.heartbeatSlowSeconds) * tensionNow;
      sound('heart', 0.25 + tensionNow * 0.5);
    }
    return tensionNow;
  }

  const timeScale = () => freezeLeft > 0 ? E.freezeTimeScale : 1;

  function tone(type, from, to, seconds, volume, delay) {
    const t = audio.currentTime + (delay || 0), o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + seconds + 0.02);
  }
  function sound(name, volume, pitch) {
    if (!audio || audio.state !== 'running') return;
    if (name === 'pop') {
      tone('sine', 520, 70, 0.16, 0.5);
      // the squelch: a short burst of filtered noise
      const len = Math.floor(audio.sampleRate * 0.22), buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.5;
      src.connect(f).connect(g).connect(audio.destination);
      src.start(audio.currentTime + 0.03);
    }
    if (name === 'pickup') tone('triangle', 220, 440, 0.1, 0.25);
    if (name === 'drop') tone('triangle', 300, 120, 0.12, 0.25);
    if (name === 'load') { tone('square', 440, 440, 0.07, 0.12); tone('square', 660, 660, 0.1, 0.12, 0.08); }
    if (name === 'scrub') tone('sawtooth', 180 + Math.random() * 120, 90, 0.09, 0.05);
    if (name === 'clean') { tone('sine', 880, 1320, 0.12, 0.15); tone('sine', 1320, 1760, 0.18, 0.12, 0.1); }
    if (name === 'blip') tone('triangle', pitch, pitch * 0.92, 0.055, volume);
    if (name === 'heart') { tone('sine', 70, 38, 0.13, volume); tone('sine', 62, 34, 0.16, volume * 0.7, 0.16); }
    if (name === 'clink') { tone('square', 1500, 900, 0.06, 0.2); tone('square', 1900, 1100, 0.08, 0.15, 0.09); tone('square', 1300, 800, 0.1, 0.1, 0.2); }
    if (name === 'alarm') { tone('square', 880, 880, 0.12, 0.16); tone('square', 660, 660, 0.12, 0.16, 0.14); tone('square', 880, 880, 0.12, 0.16, 0.28); }
    if (name === 'caught') { tone('sawtooth', 400, 90, 0.6, 0.25); }
    if (name === 'end') { tone('triangle', 523, 523, 0.15, 0.2); tone('triangle', 659, 659, 0.15, 0.2, 0.15); tone('triangle', 784, 784, 0.3, 0.2, 0.3); }
  }

  function reset() {
    for (const m of stainMeshes) scene.remove(m);
    stainMeshes = []; stains = []; live = []; droplets.count = 0;
    freezeLeft = vignetteLeft = 0;
  }

  return { create, nearestStain, scrub, wipe, tension, take, update, timeScale, sound, reset, get stains() { return stains; } };
})();
