// Camera: third person. It sits behind and above the otter and can be turned (mouse, right
// thumb, right stick). Left alone, it swings round to follow the way the otter is walking.
// Walls push it in so it never ends up inside a building. A few "feel" touches live here too:
// it widens when you dash, leans in during a take and when someone is noticing you, and drops low when you hide.
const GameCamera = (() => {
  let camera, T, C;
  let yaw = Math.PI, pitch = 0, distWanted = 0, sinceLook = 99;
  let dist = 0, pitchNow = 0, fov = 0;          // what is actually shown, after smoothing
  const focus = { x: 0, z: 0 };
  let shakeAmount = 0, shakeLeft = 0, shakeTotal = 1;
  const v = new THREE.Vector3();
  const rad = d => d * Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function create(tuning) {
    T = tuning; C = T.camera;
    camera = new THREE.PerspectiveCamera(C.fovDeg, window.innerWidth / window.innerHeight, 0.1, 200);
    pitch = pitchNow = rad(C.pitchDeg); dist = distWanted = C.distance; fov = C.fovDeg;
    snapTo({ x: 0, z: 0 });
    return camera;
  }

  function place() {
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;   // forward and right, on the ground
    const tx = focus.x + rx * C.shoulderOffset, tz = focus.z + rz * C.shoulderOffset;
    // a wall behind the otter? come in closer rather than go through it
    let d = dist;
    const flat = Math.cos(pitchNow) * d, free = World.rayDistance(tx, tz, -fx, -fz, flat + C.collisionPadding) - C.collisionPadding;
    if (free < flat) d = Math.max(C.minCollisionDistance, free / Math.cos(pitchNow));
    // squeezed in close, it also rises to look down over the otter's head instead of into the back of it
    const lift = (dist - d) * C.collisionLift;
    camera.position.set(tx - fx * Math.cos(pitchNow) * d, C.lookHeight + Math.sin(pitchNow) * d + lift, tz - fz * Math.cos(pitchNow) * d);
    camera.lookAt(tx, C.lookHeight, tz);
    if (shakeLeft > 0) {
      const a = shakeAmount * shakeLeft / shakeTotal;
      camera.position.x += (Math.random() * 2 - 1) * a;
      camera.position.y += (Math.random() * 2 - 1) * a;
    }
    camera.updateMatrixWorld();
  }

  // jump straight to the target; facing (optional) also swings the camera round behind it
  function snapTo(target, facing) {
    focus.x = target.x; focus.z = target.z;
    if (facing !== undefined) { yaw = facing; pitch = pitchNow = rad(C.pitchDeg); sinceLook = 99; }
    place();
  }

  // state: { heading, moving, dashing, hidden, chased, taking 0-1, tension 0-1 }
  function update(dt, target, state) {
    shakeLeft = Math.max(0, shakeLeft - dt);

    const look = Input.takeLook(C);
    const lx = look.x + look.padX * C.padLookSpeed * dt, ly = look.y + look.padY * C.padLookSpeed * dt;
    if (lx || ly) sinceLook = 0; else sinceLook += dt;
    yaw -= lx;
    pitch = clamp(pitch + ly, rad(C.minPitchDeg), rad(C.maxPitchDeg));
    // hands off: drift round behind the way the otter is going (not when it walks straight at the camera)
    if (state.moving && sinceLook > C.autoFollowDelaySeconds) yaw += Math.sin(state.heading - yaw) * C.autoFollowRate * dt;

    distWanted = clamp(distWanted + Input.takeZoom(C) * (C.maxDistance - C.minDistance), C.minDistance, C.maxDistance);
    const wantDist = distWanted * (state.hidden ? C.hiddenDistanceMultiplier : 1) * (1 - state.taking * C.takePushIn) * (1 - state.tension * C.tensionPushIn) + (state.dashing ? C.dashPullBack : 0);
    const wantPitch = pitch * (state.hidden ? C.hiddenPitchMultiplier : 1);
    const wantFov = (C.fovDeg + (state.dashing ? C.dashFovAdd : 0) + (state.chased ? C.chaseFovAdd : 0)) * (camera.aspect < 1 ? C.portraitFovMultiplier : 1);
    const feel = 1 - Math.exp(-C.feelSmoothing * dt);
    dist += (wantDist - dist) * feel;
    pitchNow += (wantPitch - pitchNow) * (1 - Math.exp(-C.followSmoothing * dt));
    fov += (wantFov - fov) * feel;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    const k = 1 - Math.exp(-C.followSmoothing * dt);
    focus.x += (target.x - focus.x) * k;
    focus.z += (target.z - focus.z) * k;
    place();
  }

  function shake(amount, seconds) { shakeAmount = amount; shakeLeft = shakeTotal = seconds; }

  // where a point in the world is on the screen, in pixels
  function toScreen(x, y, z) {
    v.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
    const behind = v.z > 0;
    v.applyMatrix4(camera.projectionMatrix);
    return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight, behind };
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  return { create, update, snapTo, resize, shake, toScreen, get yaw() { return yaw; }, set yaw(y) { yaw = y; sinceLook = 0; }, get distance() { return dist; } };
})();
