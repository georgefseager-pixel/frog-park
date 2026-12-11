// ============================================================
// player.js — the protagonist on the ground, and the camera that follows
// ============================================================
// GW.player: where you are, which way you face, walking and running with a
//            simple procedural animation on the model's joints.
// GW.cam:    a third-person camera that orbits the player. Drag to turn it,
//            pinch to zoom. It stays inside the courtyard walls.

GW.player = (function () {
  const api = { pos: new THREE.Vector3(0, 0, 17), yaw: Math.PI, speed: 0, radius: 0.35 };
  const WALK = 1.75, RUN = 4.5;          // metres per second
  let model, J;
  const base = {};                       // each joint's resting rotation
  const glow = [];                       // materials that carry their own light (the painted face)
  let phase = 0, moveBlend = 0, runBlend = 0, idleT = 0;

  api.build = function (scene) {
    model = makeProtagonist();
    J = model.userData;
    for (const k of ["pelvis", "spine", "neck", "head", "shoulderL", "shoulderR", "elbowL", "elbowR", "hipL", "hipR", "kneeL", "kneeR"]) {
      base[k] = J[k].rotation.clone();
    }
    api.meshCount = GW.build.mergeRig(model, Object.keys(base).map(k => J[k]));
    model.traverse(o => {
      if (o.isMesh && o.material.emissive && o.material.emissive.getHex() !== 0) glow.push({ m: o.material, i: o.material.emissiveIntensity });
    });
    scene.add(model);
    api.model = model;
  };

  api.place = function (x, z, yaw) {
    api.pos.set(x, GW.world.heightAt(x, z), z); api.yaw = yaw; api.speed = 0;
  };

  // moveX / moveY: the stick (right, forward) as seen from the camera at camYaw
  api.update = function (dt, moveX, moveY, camYaw) {
    const mag = Math.min(1, Math.hypot(moveX, moveY));
    let target = 0;
    if (mag > 0.01) target = mag < 0.6 ? WALK * (0.45 + 0.55 * mag / 0.6) : GW.lerp(WALK, RUN, (mag - 0.6) / 0.4);
    api.speed = GW.lerp(api.speed, target, GW.ease(target > api.speed ? 9 : 12, dt));
    if (mag > 0.01) {
      // camera-relative: forward is away from the camera
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      const dx = (fx * moveY + rx * moveX) / mag, dz = (fz * moveY + rz * moveX) / mag;
      const want = Math.atan2(dx, dz);
      api.yaw += GW.angleDelta(api.yaw, want) * GW.ease(11, dt);
      api.pos.x += dx * api.speed * dt; api.pos.z += dz * api.speed * dt;
      GW.world.resolve(api.pos, api.radius);
    }
    api.pos.y = GW.lerp(api.pos.y, GW.world.heightAt(api.pos.x, api.pos.z), GW.ease(14, dt));
    animate(dt);
  };

  function animate(dt) {
    const moving = api.speed > 0.15;
    moveBlend = GW.lerp(moveBlend, moving ? 1 : 0, GW.ease(9, dt));
    runBlend = GW.lerp(runBlend, GW.clamp((api.speed - WALK) / (RUN - WALK), 0, 1), GW.ease(7, dt));
    idleT += dt;
    if (moving) phase += api.speed * GW.lerp(4.4, 2.5, runBlend) * dt;
    else phase = GW.lerp(phase, Math.round(phase / Math.PI) * Math.PI, GW.ease(8, dt));   // settle with feet together

    const A = GW.lerp(0.4, 0.72, runBlend) * moveBlend;
    const s = Math.sin(phase), c = Math.cos(phase);
    const set = (k, x, y, z) => { J[k].rotation.set(base[k].x + (x || 0), base[k].y + (y || 0), base[k].z + (z || 0)); };
    set("hipL", -s * A); set("hipR", s * A);
    set("kneeL", Math.max(0, c) * A * 1.5 + 0.06 * moveBlend); set("kneeR", Math.max(0, -c) * A * 1.5 + 0.06 * moveBlend);
    const armA = A * GW.lerp(0.75, 1.0, runBlend);
    set("shoulderL", s * armA); set("shoulderR", -s * armA);
    const bend = 0.12 * moveBlend + 0.75 * runBlend;
    set("elbowL", -bend - Math.max(0, -s) * armA * 0.5); set("elbowR", -bend - Math.max(0, s) * armA * 0.5);
    const breath = Math.sin(idleT * 1.5);
    set("spine", 0.03 * moveBlend + 0.13 * runBlend + breath * 0.012, s * 0.07 * moveBlend);
    set("pelvis", 0, -s * 0.05 * moveBlend, c * 0.02 * moveBlend);
    set("neck", -0.05 * runBlend - breath * 0.008, Math.sin(idleT * 0.43) * 0.07 * (1 - moveBlend));
    set("head", -0.05 * runBlend, -s * 0.03 * moveBlend + Math.sin(idleT * 0.31 + 1) * 0.06 * (1 - moveBlend));

    const bob = Math.abs(c) * (0.018 + 0.03 * runBlend) * moveBlend;
    model.position.set(api.pos.x, api.pos.y + bob - 0.012 * moveBlend, api.pos.z);
    model.rotation.y = api.yaw;
  }

  // The painted face glows a little by itself; turn that down in the dark
  api.setGlow = function (k) { for (const g of glow) g.m.emissiveIntensity = g.i * k; };
  return api;
})();

GW.cam = (function () {
  const api = { yaw: 0, pitch: 0.24, dist: 5.4, target: new THREE.Vector3(0, 1.45, 17) };
  const off = new THREE.Vector3(), want = new THREE.Vector3();
  let sinceLook = 9;

  api.snap = function () {
    api.yaw = GW.player.yaw + Math.PI;           // behind the player
    api.target.copy(GW.player.pos); api.target.y += 1.45;
  };

  api.update = function (dt, camera) {
    const [dx, dy] = GW.input.takeLook();
    // Left alone, the camera drifts round behind you as you walk, so the
    // game can be played with one thumb. Any look-drag takes over for a while.
    sinceLook = (dx || dy) ? 0 : sinceLook + dt;
    if (sinceLook > 1.4 && GW.player.speed > 0.6) {
      const d = GW.angleDelta(api.yaw, GW.player.yaw + Math.PI);
      if (Math.abs(d) < 2.5) api.yaw += d * GW.ease(0.75, dt);   // but not when you run towards it
    }
    api.yaw -= dx * 0.0055;
    api.pitch = GW.clamp(api.pitch + dy * 0.004, -0.08, 1.15);
    api.dist = GW.clamp(api.dist * GW.input.takeZoom(), 2.2, 11);

    want.copy(GW.player.pos); want.y += 1.45;
    api.target.lerp(want, GW.ease(12, dt));
    off.set(Math.sin(api.yaw) * Math.cos(api.pitch), Math.sin(api.pitch), Math.cos(api.yaw) * Math.cos(api.pitch));

    // Don't let the camera pass through the outer walls: pull it in instead
    const b = GW.world.cameraBounds;
    let d = api.dist;
    if (off.x > 1e-4) d = Math.min(d, (b.maxX - api.target.x) / off.x);
    if (off.x < -1e-4) d = Math.min(d, (b.minX - api.target.x) / off.x);
    if (off.z > 1e-4) d = Math.min(d, (b.maxZ - api.target.z) / off.z);
    if (off.z < -1e-4) d = Math.min(d, (b.minZ - api.target.z) / off.z);
    if (off.y < -1e-4) d = Math.min(d, (0.35 - api.target.y) / off.y);    // nor through the floor
    d = Math.max(0.9, d);
    camera.position.copy(api.target).addScaledVector(off, d);
    camera.lookAt(api.target);
  };

  // A slow turn around the statue, behind the title
  api.title = function (time, camera) {
    const a = time * 0.045 + 0.5;
    const tall = camera.aspect < 1;       // upright phone: keep the statue below the title
    camera.position.set(Math.sin(a) * 17, 3.0 + Math.sin(time * 0.1) * 0.4, Math.cos(a) * 17);
    camera.lookAt(0, tall ? 9.5 : 5.6, 0);
  };
  return api;
})();
