// Camera: fixed tilt, never turns, slides smoothly after the player.
const GameCamera = (() => {
  let camera, T;

  function create(tuning) {
    T = tuning;
    camera = new THREE.PerspectiveCamera(T.camera.fovDeg, window.innerWidth / window.innerHeight, 0.1, 200);
    snapTo({ x: 0, z: 0 });
    return camera;
  }

  function snapTo(target) {
    camera.position.set(target.x, T.camera.height, target.z + T.camera.distanceBack);
    camera.lookAt(target.x, 0, target.z);
  }

  function update(dt, target) {
    const c = T.camera;
    const k = 1 - Math.exp(-c.followSmoothing * dt);
    camera.position.x += (target.x - camera.position.x) * k;
    camera.position.z += (target.z + c.distanceBack - camera.position.z) * k;
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  return { create, update, snapTo, resize };
})();
