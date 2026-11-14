// ============================================================
// statues.js — dirty Friggle Fraggle figures that need cleaning
// ============================================================
// From Night 2, some of the Friggle Fraggle figures have been mucked up:
// grimy, splattered with mud, flies buzzing round. Stand in front of one and
// HOLD Use (E / left mouse, or A / X on a controller) for a few seconds to
// scrub it clean. Let go and your progress stays; come back to finish it.

const Statues = {
  scrubTime: 3.5,     // seconds of scrubbing to clean one completely
  cleaned: 0,         // cleaned tonight
  scrubbing: null,    // the figure being scrubbed this frame (or null)
  scrubSoundT: 0,
  suds: [],

  init(scene) {
    this.scene = scene;
    this.sudsGeo = new THREE.IcosahedronGeometry(0.05, 0);
    this.sudsMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.9 });
  },

  // Start of a night: clean every figure, then muck up `count` random ones
  setDirty(count) {
    this.cleaned = 0;
    for (const f of World.friggles) setFriggleDirt(f, 0);
    const pool = World.friggles.slice();
    for (let i = 0; i < count && pool.length; i++) {
      const f = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      setFriggleDirt(f, 1);
    }
  },

  dirtyCount() { return World.friggles.filter((f) => f.userData.dirt > 0).length; },

  // A dirty figure you're standing in front of and facing (or null)
  findTarget(px, pz, fx, fz) {
    let best = null, bestD = Infinity;
    for (const f of World.friggles) {
      if (!(f.userData.dirt > 0)) continue;
      const dx = f.position.x - px, dz = f.position.z - pz;
      const d = Math.hypot(dx, dz);
      if (d > 2.0) continue;
      if ((dx * fx + dz * fz) / d < 0.55) continue;
      if (d < bestD) { best = f; bestD = d; }
    }
    return best;
  },

  // Called each frame you're holding Use on a dirty figure
  scrub(fig, dt) {
    this.scrubbing = fig;
    setFriggleDirt(fig, fig.userData.dirt - dt / this.scrubTime);

    // Scrubbing noises and soap suds
    this.scrubSoundT -= dt;
    if (this.scrubSoundT <= 0) {
      this.scrubSoundT = 0.13;
      Sound.scrub();
      this.spawnSuds(fig);
    }

    if (fig.userData.dirt <= 0) {
      this.cleaned++;
      Sound.sparkle();
      for (let i = 0; i < 10; i++) this.spawnSuds(fig);
      Litter.toast("Friggle Fraggle is sparkling clean!");
      Nights.onCleaned();
    }
  },

  spawnSuds(fig) {
    // Bubbles on the side of the figure facing you
    const toPlayer = new THREE.Vector3(Player.pos.x - fig.position.x, 0, Player.pos.z - fig.position.z).normalize();
    const s = new THREE.Mesh(this.sudsGeo, this.sudsMat.clone());
    s.position.set(
      fig.position.x + toPlayer.x * 0.4 + (Math.random() - 0.5) * 0.6,
      0.6 + Math.random() * 1.3,
      fig.position.z + toPlayer.z * 0.4 + (Math.random() - 0.5) * 0.6
    );
    s.scale.setScalar(0.6 + Math.random() * 0.9);
    s.userData = { life: 0.9 + Math.random() * 0.5, vy: 0.2 + Math.random() * 0.4 };
    this.scene.add(s);
    this.suds.push(s);
  },

  update(dt, time) {
    for (const f of World.friggles) {
      if (f.userData.dirt > 0) updateFriggleFlies(f, time);
    }
    // A figure being scrubbed wobbles very slightly
    for (const f of World.friggles) {
      f.position.y = f === this.scrubbing ? Math.abs(Math.sin(time * 30)) * 0.012 : 0;
    }
    this.scrubbing = null;

    for (let i = this.suds.length - 1; i >= 0; i--) {
      const s = this.suds[i];
      s.userData.life -= dt;
      s.position.y += s.userData.vy * dt;
      s.material.opacity = Math.max(0, Math.min(0.9, s.userData.life));
      if (s.userData.life <= 0) {
        this.scene.remove(s);
        s.material.dispose();
        this.suds.splice(i, 1);
      }
    }
  },
};
