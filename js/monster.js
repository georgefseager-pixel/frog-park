// ============================================================
// monster.js — the real Friggle Fraggle
// ============================================================
// It looks just like the figures dotted round the park (same plush, same
// poses), apart from some dark red stains round its mouth, on its tummy and
// its hands, and a faint red glint in its eyes.
//
// How it hunts:
//   - It only moves while you can't see it: when it's off-screen, hidden
//     behind a tree or the statue, or lost in the dark and fog. Look at it
//     and it freezes, posed like one of the figures, always facing you.
//     Every time it moves it takes up a new pose.
//   - It gives you a moment (a blink) before moving again when you look away.
//   - From far off it tries to come at you from behind, rather than head on.
//   - Sometimes it lurks: stands still among the trees and figures for a while
//     to blend in, before carrying on.
//   - Stare at it for a long time and it gives up and slips away... then
//     reappears somewhere behind you.
//   - If it's far away it relocates closer, out of sight.
//   - Get too close while watching it and it pounces anyway.
//   - You can hear it: soft thudding footsteps (left / right) when it's moving
//     nearby, a heartbeat that quickens as it gets close, and a sting of
//     music when you turn round and find it right there.
//
// If it reaches you: jumpscare. It locks on to your view, grabs you, its head
// splits open along the smile and it bites. The screen goes black and the
// night starts again.

const Monster = {
  fig: null,
  state: "off",         // "off" (not tonight), "dormant", "stalk", "lurk", "caught"
  cfg: null,            // tonight's settings (from NIGHTS in nights.js)
  graceLeft: 0,
  seen: false,
  seenFor: 0,           // how long you've been looking at it
  unseenFor: 0,         // how long since you last saw it
  closeSeenFor: 0,      // how long you've watched it from too close
  relocate: false,      // slip away and come back from behind next time it's unseen
  lurkLeft: 0,
  stuckFor: 0,
  sidestep: 0,
  stepT: 0, beatT: 0,
  stingerCooldown: 0,
  moving: false,
  needPose: false,
  scareT: 0,

  init(scene) {
    this.scene = scene;
    this.fig = makeFriggle("stand", { monster: true });
    this.fig.visible = false;
    scene.add(this.fig);

    // A faint red glint in each eye
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xa8241a });
    this.glints = this.fig.userData.eyes.map((eye) => {
      const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.009, 0), glintMat);
      g.position.set(0.01, 0.012, 0.036);
      eye.add(g);
      return g;
    });

    // Light on its face during the jumpscare (otherwise it'd be in the dark)
    this.scareLight = new THREE.PointLight(0xffd0b0, 0, 4, 1.5);
    scene.add(this.scareLight);

    this.blackout = document.getElementById("blackout");
    this.blackoutText = document.getElementById("blackout-text");
    this.flash = document.getElementById("bite-flash");
  },

  // Start of a night (or a restart after being caught)
  reset(cfg) {
    this.cfg = cfg || null;
    this.seenFor = this.unseenFor = this.closeSeenFor = 0;
    this.relocate = false;
    this.lurkLeft = 0;
    this.stuckFor = 0;
    this.stingerCooldown = 0;
    this.scareT = 0;
    this.fig.scale.setScalar(1);
    setFriggleJaw(this.fig, 0);
    this.scareLight.intensity = 0;
    if (!cfg) { this.state = "off"; this.fig.visible = false; return; }

    // Waits, disguised as a figure, somewhere far from the gate
    this.state = "dormant";
    this.graceLeft = cfg.grace;
    this.fig.visible = true;
    const spots = [[-30, -30], [28, -34], [-40, -8], [36, 12], [-22, -44], [14, -40]];
    const [x, z] = spots[Math.floor(Math.random() * spots.length)];
    this.fig.position.set(x, 0, z);
    this.collide(); this.collide(); // not inside a tree
    this.fig.rotation.y = Math.atan2(Player.pos.x - x, Player.pos.z - z);
    applyFrigglePose(this.fig, "stand");
  },

  get active() { return this.state === "stalk" || this.state === "lurk"; },
  get caught() { return this.state === "caught"; },

  distance() {
    return Math.hypot(this.fig.position.x - Player.pos.x, this.fig.position.z - Player.pos.z);
  },

  // ---------- can you see it right now? ----------
  frustum: new THREE.Frustum(),
  projView: new THREE.Matrix4(),
  sphere: new THREE.Sphere(new THREE.Vector3(), 0.6),

  canPlayerSee(camera) {
    const p = this.fig.position;
    const d = this.distance();
    if (d > 36) return false; // lost in the dark and fog
    this.projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projView);
    this.sphere.center.set(p.x, 1.2, p.z);
    if (!this.frustum.intersectsSphere(this.sphere)) return false;
    return !this.blocked(Player.pos.x, Player.pos.z, p.x, p.z);
  },

  // Is the straight line from a to b hidden behind a tree / the statue?
  blocked(ax, az, bx, bz) {
    if (World.wallBetween(ax, az, bx, bz)) return true; // storeroom walls
    const dx = bx - ax, dz = bz - az;
    const len2 = dx * dx + dz * dz;
    for (const o of World.occluders) {
      // (ignore the one you're both standing inside)
      if (Math.hypot(o.x - ax, o.z - az) < o.r || Math.hypot(o.x - bx, o.z - bz) < o.r) continue;
      let t = ((o.x - ax) * dx + (o.z - az) * dz) / len2;
      t = Math.max(0, Math.min(1, t));
      const cx = ax + dx * t, cz = az + dz * t;
      if (Math.hypot(o.x - cx, o.z - cz) < o.r * 0.85) return true;
    }
    return false;
  },

  // ---------- every frame ----------
  update(dt, time, camera) {
    if (this.state === "off") return;
    if (this.state === "caught") { this.updateScare(dt, camera); return; }

    const wasSeen = this.seen;
    this.seen = this.canPlayerSee(camera);
    const d = this.distance();
    this.stingerCooldown -= dt;

    if (this.seen) { this.seenFor += dt; this.unseenFor = 0; this.needPose = true; }
    else { this.unseenFor += dt; this.seenFor = 0; }

    // Glinting eyes, only once it's awake and within sight
    const glint = this.state !== "dormant" && d < 22;
    for (const g of this.glints) g.visible = glint;

    if (this.state === "dormant") {
      this.graceLeft -= dt;
      if (this.graceLeft <= 0 && !this.seen) this.state = "stalk";
      return;
    }

    // You turned round and there it is, close: sting!
    if (this.seen && !wasSeen && d < 9 && this.stingerCooldown <= 0) {
      Sound.stinger();
      this.stingerCooldown = 8;
    }

    // Stared at for a long while from a distance: it'll slip away and come at you from behind
    if (this.seen && this.seenFor > 7 && d > 9) this.relocate = true;

    // Too close while you watch it: it pounces anyway
    if (this.seen && d < 2.1) {
      this.closeSeenFor += dt;
      if (this.closeSeenFor > 1.1) { this.catchPlayer(); return; }
    } else this.closeSeenFor = 0;

    this.moving = false;
    if (!this.seen && this.unseenFor > 0.35) this.hunt(dt, d);
    this.sounds(dt, d, camera);

    // Reached you
    if (!this.seen && this.distance() < 1.05) this.catchPlayer();
  },

  hunt(dt, d) {
    const f = this.fig;

    // Slip away and reappear behind you
    if (this.relocate || d > 42) {
      if (this.moveBehindPlayer(this.relocate ? 14 + Math.random() * 8 : 24 + Math.random() * 6)) {
        this.relocate = false;
        this.newPose();
        return;
      }
    }

    // Lurking: standing still among the trees for a bit, blending in
    if (this.lurkLeft > 0) {
      this.lurkLeft -= dt;
      return;
    }
    if (d > 20 && Math.random() < dt * 0.04) {
      this.lurkLeft = 4 + Math.random() * 6;
      this.newPose();
      return;
    }

    // Where to head: from far off, aim for a spot behind you; up close, straight for you
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    let tx = Player.pos.x, tz = Player.pos.z;
    if (d > 12) { tx -= fx * 7; tz -= fz * 7; }
    let dx = tx - f.position.x, dz = tz - f.position.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    // Stuck on something? Step sideways for a moment
    if (this.sidestep > 0) {
      this.sidestep -= dt;
      const sx = -dz, sz = dx;
      dx = dx * 0.3 + sx * 0.95; dz = dz * 0.3 + sz * 0.95;
    }

    let speed = this.cfg.speed;
    if (d > 25) speed *= 1.7;      // closing the distance fast while you can't see
    else if (d < 7) speed *= 1.2;  // the final rush
    const ox = f.position.x, oz = f.position.z;
    f.position.x += dx * speed * dt;
    f.position.z += dz * speed * dt;
    this.collide();
    const moved = Math.hypot(f.position.x - ox, f.position.z - oz);
    if (moved < speed * dt * 0.3) {
      this.stuckFor += dt;
      if (this.stuckFor > 0.4) { this.sidestep = 0.8; this.stuckFor = 0; }
    } else this.stuckFor = 0;

    // First move since you last saw it: a new pose for when you next look
    if (this.needPose) { this.newPose(); this.needPose = false; }
    this.moving = true;

    // Always facing you (so whenever you look, it's looking right back)
    f.rotation.y = Math.atan2(Player.pos.x - f.position.x, Player.pos.z - f.position.z);
  },

  // Pick a new pose (any of the figures' poses, except sitting)
  newPose() {
    const poses = FRIGGLE_POSES.filter((p) => p !== "sit" && p !== this.fig.userData.pose);
    applyFrigglePose(this.fig, poses[Math.floor(Math.random() * poses.length)]);
    this.fig.rotation.y = Math.atan2(Player.pos.x - this.fig.position.x, Player.pos.z - this.fig.position.z);
  },

  // Jump to a hidden spot behind the player, `dist` metres away
  moveBehindPlayer(dist) {
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    for (let i = 0; i < 12; i++) {
      const a = Math.atan2(-fx, -fz) + (Math.random() - 0.5) * 1.6;
      const x = Player.pos.x + Math.sin(a) * dist, z = Player.pos.z + Math.cos(a) * dist;
      if (Math.abs(x) > World.bounds - 1 || Math.abs(z) > World.bounds - 1) continue;
      if (World.colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.5)) continue;
      // must be out of view: behind you
      if ((x - Player.pos.x) * fx + (z - Player.pos.z) * fz > -dist * 0.3) continue;
      this.fig.position.set(x, 0, z);
      return true;
    }
    return false;
  },

  collide() {
    const p = this.fig.position;
    for (const c of World.colliders) {
      const dx = p.x - c.x, dz = p.z - c.z;
      const min = c.r + 0.4;
      const d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        p.x = c.x + (dx / d) * min;
        p.z = c.z + (dz / d) * min;
      }
    }
    const b = World.bounds;
    p.x = Math.max(-b, Math.min(b, p.x));
    p.z = Math.max(-b, Math.min(b, p.z));
  },

  // Footsteps you can hear (left or right) and your heartbeat when it's near
  sounds(dt, d, camera) {
    // Which side is it on? (-1 left .. 1 right)
    const rx = Math.cos(Player.yaw), rz = -Math.sin(Player.yaw);
    const dx = this.fig.position.x - Player.pos.x, dz = this.fig.position.z - Player.pos.z;
    const pan = Math.max(-1, Math.min(1, (dx * rx + dz * rz) / (d || 1)));

    if (this.moving && d < 20) {
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.stepT = d > 12 ? 0.42 : 0.34;
        Sound.monsterStep(pan, Math.pow(1 - d / 20, 1.5));
      }
    }
    if (d < 13) {
      this.beatT -= dt;
      if (this.beatT <= 0) {
        const k = 1 - d / 13; // 0 far .. 1 right on top of you
        this.beatT = 1.0 - k * 0.6;
        Sound.heartbeat(0.15 + k * 0.6);
      }
    }
  },

  // ---------- the jumpscare ----------
  catchPlayer() {
    this.state = "caught";
    this.scareT = 0;
    document.body.classList.add("scare");
    // Snap right in front of you
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    const f = this.fig;
    applyFrigglePose(f, "stand");
    f.scale.setScalar(1.12);
    f.position.set(Player.pos.x + fx * 1.6, 0, Player.pos.z + fz * 1.6);
    f.rotation.y = Math.atan2(-fx, -fz);
    f.visible = true;
    this.camStart = { yaw: Player.yaw, pitch: Player.pitch };
    for (const g of this.glints) g.visible = true;
    Sound.screech();
  },

  updateScare(dt, camera) {
    const t = (this.scareT += dt);
    const f = this.fig, ud = f.userData;
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    const ease = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const smooth = (x) => x * x * (3 - 2 * x);

    // How far in front of you it is: 1.6m, leaning in to 1.15m, then the lunge
    const dist = 1.6 - 0.45 * smooth(ease(0.25, 0.75)) - 0.85 * smooth(ease(0.78, 0.95));
    f.position.set(Player.pos.x + fx * dist, 0, Player.pos.z + fz * dist);

    // Grab: both arms come up and round your head
    const grab = smooth(ease(0.05, 0.3));
    ud.shoulderL.rotation.set(-1.45 * grab, 0, -0.28 + 0.75 * grab);
    ud.shoulderR.rotation.set(-1.45 * grab, 0, 0.28 - 0.75 * grab);
    // Head tilts, then the top of the head swings open along the smile...
    ud.neck.rotation.set(0.15 * smooth(ease(0.3, 0.7)), 0, Math.sin(t * 3) * 0.06);
    let jaw = 1.25 * smooth(ease(0.3, 0.7));
    // ...and snaps shut on you
    if (t > 0.86) jaw *= Math.max(0, 1 - (t - 0.86) / 0.07);
    setFriggleJaw(f, jaw);

    // Camera locked on to its face, shaking harder and harder
    const headY = 1.6 * f.scale.y;
    const lookYaw = Player.yaw;
    const toHead = Math.atan2(headY - Player.eyeHeight, dist);
    const lock = smooth(ease(0, 0.12));
    const shake = 0.004 + 0.03 * ease(0.2, 0.9);
    camera.position.set(
      Player.pos.x + (Math.random() - 0.5) * shake,
      Player.eyeHeight + (Math.random() - 0.5) * shake - 0.1 * ease(0.8, 0.95),
      Player.pos.z + (Math.random() - 0.5) * shake
    );
    camera.rotation.set(
      this.camStart.pitch + (toHead - this.camStart.pitch) * lock + (Math.random() - 0.5) * shake,
      lookYaw + (Math.random() - 0.5) * shake,
      (Math.random() - 0.5) * shake * 2,
      "YXZ"
    );
    const fov = 72 - 14 * smooth(ease(0.2, 0.8));
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    // Light its face
    this.scareLight.position.set(Player.pos.x + fx * 0.15, Player.eyeHeight + 0.2, Player.pos.z + fz * 0.15);
    this.scareLight.intensity = 1.4;

    if (t > 0.9 && !this.bitten) {
      this.bitten = true;
      Sound.bite();
      this.flash.classList.remove("show");
      void this.flash.offsetWidth;
      this.flash.classList.add("show");
    }
    // Black
    if (t > 0.97 && !this.blackedOut) {
      this.blackedOut = true;
      this.blackout.classList.add("on");
      Sound.silence(true);
    }
    if (t > 2.2 && !this.textShown) {
      this.textShown = true;
      this.blackoutText.textContent = `Night ${Nights.number}`;
      this.blackoutText.classList.add("show");
    }
    // The night starts again
    if (t > 4.2) {
      this.bitten = this.blackedOut = this.textShown = false;
      this.blackoutText.classList.remove("show");
      this.blackout.classList.remove("on");
      this.flash.classList.remove("show");
      document.body.classList.remove("scare");
      camera.fov = 72; camera.updateProjectionMatrix();
      Sound.silence(false);
      Nights.restartNight();
    }
  },
};
