// ============================================================
// player.js — you: Rosie, the chef
// ============================================================
// Runs about the kitchen, turns to face where you're going, bumps into
// counters, carries one thing at a time in both hands, chops, and can do
// a quick dash. Movement follows the screen: push up, go up the screen.

const Player = {
  pos: new THREE.Vector3(1, 0, -4.3),
  vel: new THREE.Vector2(0, 0),
  facing: Math.PI,     // radians; 0 = facing +z (towards the camera)
  radius: 0.3,
  speed: 4.2,
  accel: 14,
  held: null,
  chopping: null,      // the station being chopped at, if any

  dashT: 0,
  dashCooldown: 0,
  dashDir: { x: 0, z: 0 },

  walkPhase: 0,
  walkAmt: 0,
  carryBlend: 0,
  t: 0,
  lastStep: 0,

  init(scene) {
    // Rosie: long dark purple hair in a ponytail, and a big smile
    this.mesh = Models.character({ hair: 0x4a2270, longHair: true, lashes: true, hairTie: 0xf2c14e, cheeks: 0xf59a9a });
    this.parts = this.mesh.userData;
    scene.add(this.mesh);
    // a knife that appears in your hand while chopping
    this.knife = Models.knife();
    this.knife.position.set(0, -0.29, 0.02);
    this.knife.rotation.set(-Math.PI / 2 + 0.3, 0, 0);
    this.knife.visible = false;
    this.parts.armR.add(this.knife);
    this.blood = Models.addBlood(this.parts);
    this.reset();
  },

  reset() {
    this.pos.set(1, 0, -4.3);
    this.vel.set(0, 0);
    this.facing = Math.PI;
    this.held = null;
    this.dashT = 0;
    this.dashCooldown = 0;
    this.setBloody(false);
  },

  // evidence on your apron and hands (scrub it off at the sink)
  bloody: false,
  setBloody(v) {
    this.bloody = v;
    for (const m of this.blood) m.visible = v;
  },

  hold(item) {
    this.held = item;
    this.parts.body.add(item.mesh);
    item.mesh.position.set(0, 0.2, 0.36);
    item.mesh.rotation.set(0, 0, 0);
    item.mesh.scale.setScalar(1);
  },

  drop() {
    const it = this.held;
    this.held = null;
    if (it && it.mesh.parent) it.mesh.parent.remove(it.mesh);
    return it;
  },

  // camRight / camUp: the ground directions that are "right" and "up" on screen
  update(dt, camRight, camUp, dashPressed) {
    this.t += dt;
    const move = Input.getMove();
    let wx = camRight.x * move.x + camUp.x * move.y;
    let wz = camRight.z * move.x + camUp.z * move.y;
    const amt = Math.min(1, Math.hypot(move.x, move.y));
    if (this.chopping) { wx = 0; wz = 0; }

    // ---- turning ----
    if (amt > 0.1) {
      const want = Math.atan2(wx, wz);
      this.facing = this.turnTowards(this.facing, want, dt * 16);
    } else if (this.chopping) {
      const want = Math.atan2(this.chopping.x - this.pos.x, this.chopping.z - this.pos.z);
      this.facing = this.turnTowards(this.facing, want, dt * 10);
    }

    // ---- dash ----
    this.dashCooldown -= dt;
    if (dashPressed && this.dashCooldown <= 0 && !this.chopping) {
      this.dashT = 0.17;
      this.dashCooldown = 0.45;
      const dx = amt > 0.1 ? wx / amt : Math.sin(this.facing), dz = amt > 0.1 ? wz / amt : Math.cos(this.facing);
      const l = Math.hypot(dx, dz) || 1;
      this.dashDir = { x: dx / l, z: dz / l };
      Sound.dash();
      Fx.dust(this.pos.x, this.pos.z, 5);
      Tutorial.done("dash");
    }

    // ---- moving ----
    // dragging someone along slows you right down
    const speed = this.speed * (Customers.dragging ? 0.6 : 1);
    const tx = wx * speed, tz = wz * speed;
    const k = 1 - Math.exp(-this.accel * dt);
    this.vel.x += (tx - this.vel.x) * k;
    this.vel.y += (tz - this.vel.y) * k;
    let vx = this.vel.x, vz = this.vel.y;
    if (this.dashT > 0) {
      const d = 11 * Math.min(1, this.dashT / 0.12);
      vx = this.dashDir.x * d; vz = this.dashDir.z * d;
      this.vel.set(this.dashDir.x * this.speed, this.dashDir.z * this.speed);
      this.dashT -= dt;
      if (Math.random() < 0.5) Fx.dust(this.pos.x, this.pos.z, 1);
    }
    // move in small steps so a dash can't tunnel through a counter
    const steps = Math.ceil(Math.hypot(vx, vz) * dt / 0.12) || 1;
    for (let i = 0; i < steps; i++) {
      this.pos.x += vx * dt / steps;
      this.pos.z += vz * dt / steps;
      this.collide();
    }

    this.animate(dt);
  },

  turnTowards(a, b, maxStep) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + Math.max(-maxStep, Math.min(maxStep, d));
  },

  // push the player's circle out of every box it overlaps
  collide() {
    const r = this.radius;
    for (let pass = 0; pass < 2; pass++) {
      for (const b of World.colliders) {
        const cx = Math.max(b.minX, Math.min(this.pos.x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(this.pos.z, b.maxZ));
        const dx = this.pos.x - cx, dz = this.pos.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          this.pos.x = cx + (dx / d) * r;
          this.pos.z = cz + (dz / d) * r;
        } else {
          // centre inside the box: push out the shortest way
          const opts = [[b.minX - r, this.pos.z, this.pos.x - b.minX], [b.maxX + r, this.pos.z, b.maxX - this.pos.x],
                        [this.pos.x, b.minZ - r, this.pos.z - b.minZ], [this.pos.x, b.maxZ + r, b.maxZ - this.pos.z]];
          opts.sort((a, c) => a[2] - c[2]);
          this.pos.x = opts[0][0]; this.pos.z = opts[0][1];
        }
      }
    }
  },

  animate(dt) {
    const P = this.parts;
    const speed = Math.hypot(this.vel.x, this.vel.y);
    const moving = Math.min(1, speed / this.speed);
    this.walkAmt += (moving - this.walkAmt) * Math.min(1, dt * 10);
    this.walkPhase += speed * dt * 3.2;
    const s = Math.sin(this.walkPhase), a = this.walkAmt;
    this.carryBlend += ((this.held ? 1 : 0) - this.carryBlend) * Math.min(1, dt * 14);

    // footsteps on each footfall
    const step = Math.floor(this.walkPhase / Math.PI);
    if (step !== this.lastStep && a > 0.3) {
      this.lastStep = step;
      Sound.step(World.zoneAt(this.pos.x, this.pos.z) !== "dining");
    }

    P.legL.rotation.x = s * 0.8 * a;
    P.legR.rotation.x = -s * 0.8 * a;
    P.body.position.y = 0.3 + Math.abs(Math.cos(this.walkPhase)) * 0.045 * a + Math.sin(this.t * 2.4) * 0.004;
    P.body.rotation.z = s * 0.04 * a;
    // lean into a dash
    const dashLean = this.dashT > 0 ? 0.35 : 0;
    P.body.rotation.x += (dashLean + a * 0.06 - P.body.rotation.x) * Math.min(1, dt * 14);

    // arms: swinging, carrying (both out in front), or chopping
    const swingL = -s * 0.7 * a, swingR = s * 0.7 * a;
    const carry = -1.3;
    let armL = swingL + (carry - swingL) * this.carryBlend;
    let armR = swingR + (carry - swingR) * this.carryBlend;
    if (this.chopping) {
      armL = -0.9;
      armR = -1.5 + Math.max(0, Math.sin(this.t * 32)) * 0.9;
    }
    P.armL.rotation.x += (armL - P.armL.rotation.x) * Math.min(1, dt * 20);
    if (Customers.dragging) armR = 0.9;   // hauling someone along behind you
    if (this.encourageT > 0) {
      // waving the knife at a slacker
      this.encourageT -= dt;
      armR = -2.5 + Math.sin(this.t * 30) * 0.4;
    }
    P.armR.rotation.x = this.chopping ? armR : P.armR.rotation.x + (armR - P.armR.rotation.x) * Math.min(1, dt * 20);
    P.armL.rotation.z = -0.12 + this.carryBlend * 0.25;   // hands come together to carry
    P.armR.rotation.z = 0.12 - this.carryBlend * 0.25;
    this.knife.visible = !!this.chopping || this.encourageT > 0;
    // head bobs and looks down a bit while chopping
    P.head.rotation.x += ((this.chopping ? 0.3 : 0) - P.head.rotation.x) * Math.min(1, dt * 8);
    P.head.rotation.z = Math.sin(this.walkPhase) * 0.05 * a;

    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.facing;
  },
};
