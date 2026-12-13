// ============================================================
// player.js — the protagonist on the ground, and the camera that follows
// ============================================================
// GW.player: where you are, which way you face, walking and running with a
//            simple procedural animation on the model's joints.
// GW.cam:    a third-person camera that orbits the player. Drag to turn it,
//            pinch to zoom. It stays inside the courtyard walls.

GW.player = (function () {
  const api = { pos: new THREE.Vector3(0, 0, 17), yaw: Math.PI, speed: 0, radius: 0.35 };
  const WALK = GW.anim.WALK, RUN = GW.anim.RUN;          // metres per second
  let model, rig;
  const glow = [];                       // materials that carry their own light (the painted face)

  let scene0 = null, lookKey = "{}";
  api.build = function (scene, look) {
    scene0 = scene;
    model = GW.anim.build(look || {});
    rig = GW.anim.create(model);
    GW.anim.temper(rig, ["honest", "watchful"], 1);
    api.meshCount = model.userData.meshes.length;
    glow.length = 0;
    model.traverse(o => {
      if (o.isMesh && o.material.emissive && o.material.emissive.getHex() !== 0) glow.push({ m: o.material, i: o.material.emissiveIntensity });
    });
    scene.add(model);
    api.model = model;
    lookKey = JSON.stringify(look || {});
  };
  // a new face, hair or house colours (chosen at the gate): build the model again
  api.rebuild = function (look) {
    if (JSON.stringify(look || {}) === lookKey) return;
    const old = model;
    scene0.remove(old);
    old.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); }
    });
    api.build(scene0, look);
    pose(0);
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
    pose(dt);
  };
  // turn on the spot to face a point (when talking to someone)
  api.face = function (dt, x, z) {
    api.yaw += GW.angleDelta(api.yaw, Math.atan2(x - api.pos.x, z - api.pos.z)) * GW.ease(7, dt);
    api.speed = GW.lerp(api.speed, 0, GW.ease(12, dt));
    // turning to someone to speak: a greeting
    if (sinceFace > 2.5 && !api.held) GW.anim.play(rig, "greet");
    sinceFace = 0; facing = true;
    pose(dt);
  };

  // hold a pose in a lesson: sat at a desk, on the drill line... (null to stand)
  api.hold = function (poseName, spot) {
    api.held = poseName ? { pose: poseName, seatY: spot && spot.sitY } : null;
    if (spot) { api.pos.set(spot.x, GW.world.heightAt(spot.x, spot.z), spot.z); api.yaw = Math.atan2(spot.fx - spot.x, spot.fz - spot.z); api.speed = 0; }
  };
  api.idle = function (dt) { api.speed = 0; pose(dt); };

  const opts = { pose: "stand", seatY: undefined, heading: 0, listen: 0 };
  let sinceFace = 9, facing = false;
  function pose(dt) {
    const h = api.held;
    sinceFace += dt;
    // seated in the hall at a mealtime: at the plate, not hands in the lap
    opts.pose = !h ? "stand" : h.pose === "sit" && GW.world.current.id === "hall" && GW.day.mealtime() ? "eat" : h.pose;
    opts.seatY = h ? h.seatY : undefined; opts.heading = api.yaw; opts.listen = facing ? 1 : 0;
    facing = false;
    const bob = GW.anim.update(rig, dt, api.speed, opts);
    model.position.set(api.pos.x, api.pos.y + bob, api.pos.z);
    model.rotation.y = api.yaw;
  }

  // The painted face glows a little by itself; turn that down in the dark
  api.setGlow = function (k) { for (const g of glow) g.m.emissiveIntensity = g.i * k; };
  return api;
})();

GW.cam = (function () {
  const api = { yaw: 0, pitch: 0.24, dist: 5.4, target: new THREE.Vector3(0, 1.45, 17) };
  const off = new THREE.Vector3(), want = new THREE.Vector3(), look = new THREE.Vector3();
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
    // a room too small to follow you round in: watch from a high corner
    const F = GW.world.current.fixedCam;
    if (F) {
      // it slides along the end wall to keep you in the middle of the picture
      const b = GW.world.cameraBounds;
      const railX = GW.clamp(GW.lerp(F.x, api.target.x, 0.85), b.minX + 0.25, b.maxX - 0.25);
      const fresh = Math.abs(camera.position.z - F.z) > 0.01 || Math.abs(camera.position.y - F.y) > 0.01;   // just came in
      camera.position.set(fresh ? railX : GW.lerp(camera.position.x, railX, GW.ease(5, dt)), F.y, F.z);
      look.copy(api.target); look.y -= 0.45;
      look.x = GW.lerp(look.x, F.lookX, 0.3); look.z = GW.lerp(look.z, F.lookZ, 0.3);
      camera.lookAt(look);
      api.yaw = Math.atan2(F.x - GW.player.pos.x, F.z - GW.player.pos.z);   // so the stick still means what it shows
      return;
    }
    // Boxed in (a narrow corridor, just inside a door): rather than sit inside
    // your own head, the camera climbs and looks down over your shoulder. It
    // tries steeper angles and takes the one that lets it stand furthest back.
    const b = GW.world.cameraBounds;
    let best = api.pitch, bestScore = -1e9, bestD = reach(api.pitch, b);
    if (bestD < api.dist - 0.3) {
      for (let p = api.pitch; p <= Math.max(api.pitch, 0.78); p += 0.05) {
        const d = reach(p, b), score = Math.min(d, api.dist) - (p - api.pitch) * 2.2;
        if (score > bestScore) { bestScore = score; best = p; }
      }
    }
    lift = GW.lerp(lift, best - api.pitch, GW.ease(lift < best - api.pitch ? 6 : 2.5, dt));
    const pitch = api.pitch + lift;
    const d = Math.max(0.9, reach(pitch, b));
    camera.position.copy(api.target).addScaledVector(off, d);
    const short = api.dist - d;
    look.copy(api.target);
    if (short > 0.4) {
      // still cramped: rise a little and look ahead of you rather than at the back of your head
      const k = Math.min(short, 3);
      camera.position.y = Math.min((b.maxY || 60) - 0.12, camera.position.y + k * 0.28);
      look.x -= off.x * k * 0.6; look.z -= off.z * k * 0.6; look.y -= k * 0.12;
    }
    // never inside a wall, however close you stand to it
    camera.position.x = GW.clamp(camera.position.x, b.minX, b.maxX);
    camera.position.z = GW.clamp(camera.position.z, b.minZ, b.maxZ);
    camera.lookAt(look);
  };
  let lift = 0;
  // how far back the camera can stand at this pitch without leaving the room (sets `off`)
  function reach(pitch, b) {
    off.set(Math.sin(api.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(api.yaw) * Math.cos(pitch));
    let d = api.dist;
    const t = api.target;
    if (off.x > 1e-4) d = Math.min(d, (b.maxX - t.x) / off.x);
    if (off.x < -1e-4) d = Math.min(d, (b.minX - t.x) / off.x);
    if (off.z > 1e-4) d = Math.min(d, (b.maxZ - t.z) / off.z);
    if (off.z < -1e-4) d = Math.min(d, (b.minZ - t.z) / off.z);
    if (off.y < -1e-4) d = Math.min(d, (0.35 - t.y) / off.y);    // nor through the floor
    if (off.y > 1e-4 && b.maxY) d = Math.min(d, (b.maxY - t.y) / off.y);   // nor the ceiling
    return d;
  }

  // A slow turn around the statue, behind the title
  api.title = function (time, camera) {
    const a = time * 0.045 + 0.5;
    const tall = camera.aspect < 1;       // upright phone: keep the statue below the title
    camera.position.set(Math.sin(a) * 17, 3.0 + Math.sin(time * 0.1) * 0.4, Math.cos(a) * 17);
    camera.lookAt(0, tall ? 9.5 : 5.6, 0);
  };
  return api;
})();
