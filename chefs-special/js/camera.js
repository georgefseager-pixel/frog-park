// Camera: tilted, never turns, slides smoothly after the player.
// Zoom (pinch or mouse wheel) glides between the "near" and "far" positions in tuning: 0 = near, 1 = far.
const GameCamera = (() => {
  let camera, T, zoom = 0, zoomTarget = 0;
  const focus = { x: 0, z: 0 };
  let shakeAmount = 0, shakeLeft = 0, shakeTotal = 1;
  const v = new THREE.Vector3();

  function create(tuning) {
    T = tuning;
    camera = new THREE.PerspectiveCamera(T.camera.fovDeg, window.innerWidth / window.innerHeight, 0.1, 200);
    zoom = zoomTarget = T.camera.startZoom;
    snapTo({ x: 0, z: 0 });
    return camera;
  }

  function place() {
    const n = T.camera.near, f = T.camera.far;
    const height = n.height + (f.height - n.height) * zoom;
    const back = n.distanceBack + (f.distanceBack - n.distanceBack) * zoom;
    camera.position.set(focus.x, height, focus.z + back);
    camera.lookAt(focus.x, 0, focus.z);
    if (shakeLeft > 0) {
      const a = shakeAmount * shakeLeft / shakeTotal;
      camera.position.x += (Math.random() * 2 - 1) * a;
      camera.position.y += (Math.random() * 2 - 1) * a;
    }
  }

  function snapTo(target) {
    focus.x = target.x; focus.z = target.z;
    place();
  }

  function update(dt, target) {
    const c = T.camera;
    shakeLeft = Math.max(0, shakeLeft - dt);
    zoomTarget = Math.max(0, Math.min(1, zoomTarget + Input.takeZoom(c)));
    zoom += (zoomTarget - zoom) * (1 - Math.exp(-c.zoomSmoothing * dt));
    const k = 1 - Math.exp(-c.followSmoothing * dt);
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

  return { create, update, snapTo, resize, shake, toScreen, get zoom() { return zoom; } };
})();
