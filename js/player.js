// ============================================================
// player.js — first-person night-shift worker
// ============================================================
// Walks, runs (no jumping), bumps into things, and the camera gently sways
// with each step: a bob up and down, a little side-to-side and a slight
// roll, a touch stronger when running. Standing still there's a faint
// breathing drift.

const Player = {
  pos: new THREE.Vector3(0, 0, 44),   // feet position, just inside the main gate
  vel: new THREE.Vector2(0, 0),       // x / z speed in m/s
  yaw: 0,                             // 0 = facing north (towards the statue)
  pitch: 0,
  eyeHeight: 1.65,
  radius: 0.35,
  walkSpeed: 3.0,
  runSpeed: 5.8,
  accel: 10,                          // how quickly you get up to speed / stop

  // Camera sway
  stepPhase: 0,       // advances with distance walked
  swayAmount: 0,      // 0 standing still .. 1 full stride (smoothed)
  runBlend: 0,        // 0 walking .. 1 running (smoothed)
  breathT: 0,
  lastStepSign: 1,

  update(dt, camera) {
    // ---- look ----
    const look = Input.consumeLook(dt);
    this.yaw += look.yaw;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + look.pitch));

    // ---- move ----
    const wish = Input.getMove();
    const moving = Math.hypot(wish.x, wish.y) > 0.05;
    const running = Input.isRunning(moving) && wish.y > -0.2; // no sprinting backwards
    const speed = running ? this.runSpeed : this.walkSpeed;

    // Turn the stick / keys into a world direction
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const fx = -sin, fz = -cos;   // forward
    const rx = cos, rz = -sin;    // right
    const tx = (fx * wish.y + rx * wish.x) * speed;
    const tz = (fz * wish.y + rz * wish.x) * speed;
    const k = 1 - Math.exp(-this.accel * dt);
    this.vel.x += (tx - this.vel.x) * k;
    this.vel.y += (tz - this.vel.y) * k;

    const prevX = this.pos.x, prevZ = this.pos.z;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.y * dt;
    this.collide(prevX, prevZ);

    // ---- camera sway ----
    const groundSpeed = this.vel.length();
    this.runBlend += ((running && moving ? 1 : 0) - this.runBlend) * (1 - Math.exp(-5 * dt));
    this.swayAmount += (Math.min(groundSpeed / this.walkSpeed, 1) - this.swayAmount) * (1 - Math.exp(-6 * dt));
    // One full phase cycle = two steps (left foot, right foot)
    const strideLength = 1.5 + this.runBlend * 0.9;
    this.stepPhase += (groundSpeed * dt / strideLength) * Math.PI * 2;
    this.breathT += dt;

    const amp = this.swayAmount * (1 + this.runBlend * 0.8);
    const bobY = Math.abs(Math.sin(this.stepPhase)) * 0.045 * amp - 0.02 * amp;
    const bobX = Math.sin(this.stepPhase) * 0.025 * amp;
    const roll = Math.sin(this.stepPhase) * 0.008 * amp;
    const breath = Math.sin(this.breathT * 1.6) * 0.006 * (1 - this.swayAmount);

    // Footstep sound each time a foot lands (the bob hits its lowest point)
    const stepSign = Math.sign(Math.sin(this.stepPhase));
    if (stepSign !== this.lastStepSign && this.swayAmount > 0.3) Sound.footstep(this.runBlend > 0.5, World.surfaceAt(this.pos.x, this.pos.z));
    this.lastStepSign = stepSign;

    camera.position.set(
      this.pos.x + rx * bobX,
      this.eyeHeight + bobY + breath,
      this.pos.z + rz * bobX
    );
    camera.rotation.set(this.pitch + breath * 0.3, this.yaw, roll, "YXZ");

    // A slightly wider view when running, for a sense of speed
    const fov = 72 + this.runBlend * 5 * this.swayAmount;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  },

  // Slide around round colliders and stay inside the fence
  collide(prevX, prevZ) {
    for (let pass = 0; pass < 2; pass++) {
      for (const c of World.colliders) {
        const dx = this.pos.x - c.x, dz = this.pos.z - c.z;
        const min = c.r + this.radius;
        const d2 = dx * dx + dz * dz;
        if (d2 < min * min && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          this.pos.x = c.x + (dx / d) * min;
          this.pos.z = c.z + (dz / d) * min;
        }
      }
    }
    // Friggle Fraggle is solid while he's still pretending to be a figure
    if (Monster.state === "dormant") {
      const m = Monster.fig.position, dx = this.pos.x - m.x, dz = this.pos.z - m.z;
      const d = Math.hypot(dx, dz), min = 0.55 + this.radius;
      if (d < min && d > 1e-4) { this.pos.x = m.x + dx / d * min; this.pos.z = m.z + dz / d * min; }
    }
    // Stay inside the fence (or the storeroom and its path, when it's open)
    World.keepWalkable(this.pos, { x: prevX === undefined ? this.pos.x : prevX, z: prevZ === undefined ? this.pos.z : prevZ }, this.radius);
  },
};
