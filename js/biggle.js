// ============================================================
// biggle.js — Biggle Baggle (Night 3)
// ============================================================
// A smaller Friggle Fraggle with a pink bowtie. On Night 3 it's slumped among
// the broken old figures in the storeroom, and when you pick up the
// flashlight it wakes up, giggling.
//
// Unlike Friggle Fraggle, it doesn't care whether you're watching: it hops
// after you openly, a little faster than you walk (but slower than you run),
// finding its way in and out of the storeroom. It patters and giggles, so you
// can hear it coming.
//
// Shine the flashlight on it and it hisses and runs away for a few seconds,
// before coming back for you. Let it get close without the light on it and
// it crouches... then leaps at your face: the jumpscare. It latches on, you
// fall backwards, it bites. Black, and the night starts again.

const Biggle = {
  fig: null,
  state: "off",       // "off", "dormant", "waking", "chase", "pounce", "flee", "caught"
  cfg: null,
  scale: 0.55,

  init(scene) {
    this.scene = scene;
    const f = makeFriggle("stand", { monster: true, clean: true }); // (no bloodstains... yet)
    f.scale.setScalar(this.scale);
    f.visible = false;
    scene.add(f);
    this.fig = f;

    // The pink bowtie
    const pink = new THREE.MeshPhongMaterial({ color: 0xff6fae, flatShading: true, shininess: 30 });
    const tie = new THREE.Group();
    tie.position.set(0, 1.2, 0.27);
    f.add(tie);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), pink);
      wing.rotation.z = s * Math.PI / 2;
      wing.position.x = s * 0.1;
      wing.scale.set(1, 1, 0.45);
      tie.add(wing);
    }
    const knot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), pink);
    knot.scale.set(1, 1, 0.7);
    tie.add(knot);

    this.blackout = document.getElementById("blackout");
    this.blackoutText = document.getElementById("blackout-text");
    this.flash = document.getElementById("bite-flash");
    this.scareLight = new THREE.PointLight(0xffd0d0, 0, 3, 1.5);
    scene.add(this.scareLight);
  },

  get caught() { return this.state === "caught"; },
  get awake() { return this.state === "chase" || this.state === "pounce" || this.state === "flee"; },

  reset(cfg) {
    document.body.classList.remove("cutscene");
    this.cfg = cfg || null;
    this.scareT = 0;
    this.litFor = 0;
    this.giggleT = 3;
    this.stepT = 0;
    this.hop = 0;
    this.bitten = this.blackedOut = this.textShown = false;
    this.scareLight.intensity = 0;
    const f = this.fig;
    f.scale.setScalar(this.scale);
    f.rotation.set(0, Math.PI, 0);
    setFriggleJaw(f, 0);
    if (!cfg) { this.state = "off"; f.visible = false; return; }
    // Slumped among the broken figures in the storeroom, pretending to be one
    this.state = "dormant";
    f.visible = true;
    f.position.set(-57.9, 0, 3.3); // by the door, between you and the way out
    f.rotation.y = -2.4;
    applyFrigglePose(f, "slump");
  },

  // ---------- the cutscene when you pick up the flashlight ----------
  // You turn round on your own to find it hopping at you; the light catches
  // it, it hisses, and it bolts out of the door. Then it's loose.
  get revealing() { return this.state === "reveal"; },

  startReveal() {
    if (this.state !== "dormant") { this.wake(1.2); return; }
    this.state = "reveal";
    this.revT = 0;
    this.revStart = { yaw: Player.yaw, pitch: Player.pitch };
    this.revCam = { yaw: Player.yaw, pitch: Player.pitch };
    this.revSounds = {};
    this.revStage = 0;
    document.body.classList.add("cutscene");
  },

  updateReveal(dt, camera) {
    const t = (this.revT += dt);
    const f = this.fig, ud = f.userData;
    const once = (key, fn) => { if (!this.revSounds[key]) { this.revSounds[key] = true; fn(); } };
    const toPlayer = () => Math.atan2(Player.pos.x - f.position.x, Player.pos.z - f.position.z);
    const d = this.distance();
    const pan = 0;

    // ---- Biggle ----
    let speed = 0, tx = 0, tz = 0;
    if (t < 0.55) {
      // A giggle behind you; it gets up
      once("giggle", () => Sound.giggle(-0.6, 1));
      if (t > 0.35) { applyFrigglePose(f, "stand"); f.rotation.y = toPlayer(); }
    } else if (t < 1.4) {
      // Coming at you
      once("giggle2", () => Sound.giggle(0, 1));
      if (d > 1.9) {
        speed = 4.2;
        tx = Player.pos.x; tz = Player.pos.z;
      }
      f.rotation.y = toPlayer();
    } else if (t < 2.0) {
      // Caught in the light: hiss, cower, mouth wide
      once("hiss", () => Sound.hiss(pan));
      f.position.y = 0;
      applyFrigglePose(f, "cheer");                              // arms up over its face
      ud.shoulderL.rotation.x = ud.shoulderR.rotation.x = -1.1;
      f.rotation.y = toPlayer() + Math.sin(t * 40) * 0.08;     // shaking
      setFriggleJaw(f, 0.7 + Math.sin(t * 25) * 0.15);
      // stumbles back a step
      const bx = f.position.x - Player.pos.x, bz = f.position.z - Player.pos.z, bl = Math.hypot(bx, bz) || 1;
      f.position.x += (bx / bl) * dt * 0.8; f.position.z += (bz / bl) * dt * 0.8;
    } else {
      // Bolts out of the door and away
      if (this.revStage === 0) { applyFrigglePose(f, "stand"); this.revStage = 1; }
      setFriggleJaw(f, 0.5);
      speed = 7;
      if (f.position.x < -56.4 && Math.abs(f.position.z) > 0.6) { tx = -56.8; tz = 0; } // line up with the door
      else { tx = -46; tz = 0; }                                                       // out and away
    }
    if (speed > 0) {
      let dx = tx - f.position.x, dz = tz - f.position.z;
      const len = Math.hypot(dx, dz) || 1;
      dx /= len; dz /= len;
      const prev = { x: f.position.x, z: f.position.z };
      f.position.x += dx * speed * dt;
      f.position.z += dz * speed * dt;
      World.keepWalkable(f.position, prev, 0.3);
      if (t >= 2.0) f.rotation.y = Math.atan2(dx, dz);
      this.hop += dt * speed * 2.6;
      f.position.y = Math.abs(Math.sin(this.hop)) * 0.18;
      ud.shoulderL.rotation.set(-0.6 + Math.sin(this.hop) * 0.6, 0, -0.5);
      ud.shoulderR.rotation.set(-0.6 - Math.sin(this.hop) * 0.6, 0, 0.5);
      this.stepT -= dt;
      if (this.stepT <= 0) { this.stepT = Math.PI / (speed * 2.6); Sound.biggleStep(0, 0.9); }
    }

    // ---- you: turn round to face it, then follow it with your eyes ----
    // (once it's out of the door, keep looking at the doorway)
    const lookX = f.position.x > -55.6 ? -55.6 : f.position.x;
    const lookZ = f.position.x > -55.6 ? 0 : f.position.z;
    const lookY = f.position.x > -55.6 ? 0.9 : 0.75 * this.scale + f.position.y;
    const wantYaw = Math.atan2(-(lookX - Player.pos.x), -(lookZ - Player.pos.z));
    const wantPitch = Math.atan2(lookY - Player.eyeHeight, Math.hypot(lookX - Player.pos.x, lookZ - Player.pos.z));
    const turn = t < 0.35 ? 0 : 1 - Math.exp(-(t < 1 ? 6 : 9) * dt);
    let dyaw = wantYaw - this.revCam.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    this.revCam.yaw += dyaw * turn;
    this.revCam.pitch += (wantPitch - this.revCam.pitch) * turn;
    const startle = t > 1.35 && t < 1.6 ? (Math.random() - 0.5) * 0.02 : 0;
    camera.position.set(Player.pos.x, Player.eyeHeight, Player.pos.z);
    camera.rotation.set(this.revCam.pitch + startle, this.revCam.yaw + startle, 0, "YXZ");

    // ---- done: it's out there now ----
    const gone = f.position.x > -53.5;
    if ((t > 2.0 && gone && t > 2.9) || t > 4.5) {
      Player.yaw = this.revCam.yaw;
      Player.pitch = this.revCam.pitch;
      document.body.classList.remove("cutscene");
      setFriggleJaw(f, 0);
      this.state = "flee";             // keeps running out into the park for a bit...
      this.fleeT = 3;
      this.giggleT = 5;
      Litter.toast("Whatever that was, it's loose in the park.");
    }
  },

  // Picked up the flashlight: it wakes, after a moment
  wake(delay) {
    if (this.state !== "dormant") return;
    this.state = "waking";
    this.wakeT = delay;
  },

  distance() {
    return Math.hypot(this.fig.position.x - Player.pos.x, this.fig.position.z - Player.pos.z);
  },

  // Which bit of the map is this point in?
  zone(x) { return x < -56.4 ? "room" : x < -48.6 ? "path" : "park"; },

  update(dt, time, camera) {
    if (this.state === "off" || this.state === "dormant") return;
    if (this.state === "caught") { this.updateScare(dt, camera); return; }
    const f = this.fig, ud = f.userData;
    const d = this.distance();
    // Which side is it on? (for sounds)
    const rx = Math.cos(Player.yaw), rz = -Math.sin(Player.yaw);
    const pan = Math.max(-1, Math.min(1, ((f.position.x - Player.pos.x) * rx + (f.position.z - Player.pos.z) * rz) / (d || 1)));

    if (this.state === "waking") {
      this.wakeT -= dt;
      if (this.wakeT <= 0) {
        this.state = "chase";
        applyFrigglePose(f, "stand");
        Sound.giggle(pan, 0.9);
      }
      return;
    }

    // In the flashlight beam? It hisses and runs
    const head = new THREE.Vector3(f.position.x, 0.8 * this.scale + f.position.y, f.position.z);
    if (Flashlight.lights(head)) this.litFor += dt; else this.litFor = Math.max(0, this.litFor - dt * 2);
    if (this.litFor > 0.15 && this.state !== "flee") {
      this.state = "flee";
      this.fleeT = 3.5 + Math.random() * 2;
      Sound.hiss(pan);
      this.squash = 1;
    }

    let speed = 0, tx = Player.pos.x, tz = Player.pos.z;
    if (this.state === "flee") {
      this.fleeT -= dt;
      if (this.litFor > 0.15) this.fleeT = Math.max(this.fleeT, 1.5); // keep it running while lit
      // Away from you
      const ax = f.position.x - Player.pos.x, az = f.position.z - Player.pos.z, al = Math.hypot(ax, az) || 1;
      tx = f.position.x + (ax / al) * 10; tz = f.position.z + (az / al) * 10;
      speed = 6.2;
      if (this.fleeT <= 0) { this.state = "chase"; this.giggleT = 1 + Math.random(); }
    } else if (this.state === "chase") {
      speed = this.cfg.speed;
      // Find the way in or out of the storeroom
      const bz = this.zone(f.position.x), pz = this.zone(Player.pos.x);
      if (bz !== pz) {
        if (bz === "room") { tx = -55.2; tz = 0; if (Math.abs(f.position.z) > 0.9) tx = -57.2; }
        else if (bz === "path") { tx = pz === "park" ? -47 : -58; tz = 0; }
        else if (pz !== "park") { tx = -47.5; tz = 0; if (f.position.x < -46) tx = -52; }
      }
      // Close enough: crouch... and leap
      if (d < 2.3) { this.state = "pounce"; this.pounceT = 0.3; Sound.giggle(pan, 1); }
      // Giggling as it comes
      this.giggleT -= dt;
      if (this.giggleT <= 0 && d < 30) { this.giggleT = 3.5 + Math.random() * 4; Sound.giggle(pan, Math.max(0.2, 1 - d / 30)); }
    } else if (this.state === "pounce") {
      this.pounceT -= dt;
      applyFrigglePose(f, "hug");
      f.scale.y = this.scale * (1 - 0.25 * Math.min(1, (0.3 - this.pounceT) / 0.2)); // crouch
      f.rotation.y = Math.atan2(Player.pos.x - f.position.x, Player.pos.z - f.position.z);
      if (this.pounceT <= 0) { if (this.distance() < 3.2) this.catchPlayer(); else { this.state = "chase"; f.scale.setScalar(this.scale); applyFrigglePose(f, "stand"); } }
      return;
    }

    // Hop towards the target
    if (speed > 0) {
      let dx = tx - f.position.x, dz = tz - f.position.z;
      const len = Math.hypot(dx, dz) || 1;
      dx /= len; dz /= len;
      const prev = { x: f.position.x, z: f.position.z };
      f.position.x += dx * speed * dt;
      f.position.z += dz * speed * dt;
      for (const c of World.colliders) {
        const cx = f.position.x - c.x, cz = f.position.z - c.z, min = c.r + 0.3, d2 = cx * cx + cz * cz;
        if (d2 < min * min && d2 > 1e-8) { const k = Math.sqrt(d2); f.position.x = c.x + cx / k * min; f.position.z = c.z + cz / k * min; }
      }
      World.keepWalkable(f.position, prev, 0.3);
      f.rotation.y = Math.atan2(dx, dz);

      // Hop hop hop
      this.hop += dt * speed * 2.6;
      f.position.y = Math.abs(Math.sin(this.hop)) * 0.18;
      ud.shoulderL.rotation.set(-0.6 + Math.sin(this.hop) * 0.6, 0, -0.5);
      ud.shoulderR.rotation.set(-0.6 - Math.sin(this.hop) * 0.6, 0, 0.5);
      ud.neck.rotation.z = Math.sin(this.hop * 0.5) * 0.15;
      // Little pattering feet
      this.stepT -= dt;
      if (this.stepT <= 0 && d < 26) { this.stepT = Math.PI / (speed * 2.6); Sound.biggleStep(pan, Math.max(0.1, 1 - d / 26)); }
    }
    // Hissing with its mouth open while it runs from the light
    setFriggleJaw(f, this.state === "flee" ? 0.5 + Math.sin(time * 20) * 0.1 : 0);
  },

  // ---------- the jumpscare: it leaps on you ----------
  catchPlayer() {
    this.state = "caught";
    this.scareT = 0;
    this.start = this.fig.position.clone();
    this.camStart = { yaw: Player.yaw, pitch: Player.pitch };
    this.fig.scale.setScalar(this.scale);
    document.body.classList.add("scare");
    Sound.biggleShriek();
  },

  updateScare(dt, camera) {
    const t = (this.scareT += dt);
    const f = this.fig, ud = f.userData, s = this.scale;
    const ease = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const smooth = (x) => x * x * (3 - 2 * x);

    // You: snap round to face it, then fall over backwards
    const lock = smooth(ease(0, 0.12));
    const toIt = Math.atan2(-(this.start.x - Player.pos.x), -(this.start.z - Player.pos.z));
    let dyaw = toIt - this.camStart.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    const fall = smooth(ease(0.35, 0.85));
    const shake = 0.01 + 0.05 * ease(0.3, 0.8);
    const yaw = this.camStart.yaw + dyaw * lock + (Math.random() - 0.5) * shake;
    const pitch = this.camStart.pitch * (1 - lock) - 0.05 * lock + fall * 0.9 + (Math.random() - 0.5) * shake;
    camera.position.set(Player.pos.x, Player.eyeHeight - fall * 1.25, Player.pos.z);
    camera.rotation.set(pitch, yaw, fall * 0.35 + (Math.random() - 0.5) * shake, "YXZ");
    const fov = 72 - 10 * ease(0.2, 0.6);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();

    // It: leaps in an arc from where it was onto your face, and clings on
    const camPos = camera.position.clone();
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const faceAt = camPos.clone().add(dir.clone().multiplyScalar(0.52));
    const leap = smooth(ease(0, 0.3));
    const headLocal = new THREE.Vector3(0, 1.55 * s, 0);
    const from = this.start.clone().add(headLocal);
    const headPos = from.clone().lerp(faceAt, leap);
    headPos.y += Math.sin(leap * Math.PI) * 0.6;                // arc
    if (t > 0.3) headPos.add(new THREE.Vector3((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0)); // thrashing
    f.position.copy(headPos);
    f.lookAt(camPos);
    f.position.sub(headLocal.clone().applyQuaternion(f.quaternion));
    // Arms and legs flung out, then wrapped round your head
    const wrap = smooth(ease(0.2, 0.4));
    ud.shoulderL.rotation.set(-1.5 * wrap - 0.5, 0, -2.4 + 1.6 * wrap);
    ud.shoulderR.rotation.set(-1.5 * wrap - 0.5, 0, 2.4 - 1.6 * wrap);
    ud.hipL.rotation.x = ud.hipR.rotation.x = -1.2 * leap;
    // Jaw: wide open in the air, then chomp chomp chomp
    let jaw = 1.3 * smooth(ease(0.05, 0.25));
    if (t > 0.35) jaw = 0.6 + 0.7 * Math.abs(Math.sin((t - 0.35) * 22));
    if (t > 0.8) jaw *= Math.max(0, 1 - (t - 0.8) / 0.05);
    setFriggleJaw(f, jaw);
    if (t > 0.35 && !this.chomped && Math.sin((t - 0.35) * 22) > 0.95) { Sound.bite(); this.chomped = true; }
    if (Math.sin((t - 0.35) * 22) < 0) this.chomped = false;

    this.scareLight.position.copy(camPos).add(dir.clone().multiplyScalar(0.1));
    this.scareLight.intensity = 1.3;

    if (t > 0.82 && !this.bitten) {
      this.bitten = true;
      Sound.bite();
      this.flash.classList.remove("show");
      void this.flash.offsetWidth;
      this.flash.classList.add("show");
    }
    if (t > 0.88 && !this.blackedOut) {
      this.blackedOut = true;
      this.blackout.classList.add("on");
      Sound.silence(true);
    }
    if (t > 2.1 && !this.textShown) {
      this.textShown = true;
      this.blackoutText.textContent = `Night ${Nights.number}`;
      this.blackoutText.classList.add("show");
    }
    if (t > 4.1) {
      this.bitten = this.blackedOut = this.textShown = false;
      this.blackoutText.classList.remove("show");
      this.blackout.classList.remove("on");
      this.flash.classList.remove("show");
      document.body.classList.remove("scare");
      camera.fov = 72; camera.updateProjectionMatrix();
      this.scareLight.intensity = 0;
      Sound.silence(false);
      Nights.restartNight();
    }
  },
};
