// Player: a greybox capsule that walks around. Dash, hiding and taking arrive in later phases.
const Player = (() => {
  let mesh, T;
  const vel = { x: 0, z: 0 };
  let facing = 0;   // radians, 0 = facing down the screen (+z)

  function create(scene, tuning) {
    T = tuning;
    const p = T.player, pal = T.palette;
    mesh = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({ color: pal.warmBrown, roughness: 0.9 });
    const bodyHeight = p.height - p.radius * 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(p.radius, p.radius, bodyHeight, 20), mat);
    body.position.y = p.height / 2;
    const top = new THREE.Mesh(new THREE.SphereGeometry(p.radius, 20, 12), mat);
    top.position.y = p.height - p.radius;
    const bottom = top.clone();
    bottom.position.y = p.radius;
    // a cream nose so you can see which way the capsule faces
    const nose = new THREE.Mesh(new THREE.SphereGeometry(p.radius * 0.35, 12, 8), new THREE.MeshStandardMaterial({ color: pal.cream, roughness: 0.9 }));
    nose.position.set(0, p.height * 0.75, p.radius * 0.95);
    for (const m of [body, top, bottom, nose]) { m.castShadow = true; mesh.add(m); }

    scene.add(mesh);
    reset();
    return mesh;
  }

  function reset() {
    mesh.position.set(0, 0, 0);
    vel.x = vel.z = 0;
    facing = 0;
    mesh.rotation.y = 0;
  }

  function update(dt) {
    const p = T.player;
    const input = Input.move();
    // The camera never turns, so "up the screen" is always -z.
    const targetX = input.x * p.walkSpeed;
    const targetZ = -input.y * p.walkSpeed;

    // move the velocity toward the target at a fixed acceleration: snappy, but not instant
    const dx = targetX - vel.x, dz = targetZ - vel.z;
    const diff = Math.hypot(dx, dz);
    const step = p.acceleration * dt;
    if (diff <= step) { vel.x = targetX; vel.z = targetZ; }
    else { vel.x += dx / diff * step; vel.z += dz / diff * step; }

    mesh.position.x += vel.x * dt;
    mesh.position.z += vel.z * dt;

    // stay on the test plane
    const limit = T.testPlane.size / 2 - p.radius;
    mesh.position.x = Math.max(-limit, Math.min(limit, mesh.position.x));
    mesh.position.z = Math.max(-limit, Math.min(limit, mesh.position.z));

    // turn to face the way we're pushing
    if (Math.hypot(input.x, input.y) > 0.1) {
      const want = Math.atan2(targetX, targetZ);
      let delta = want - facing;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurn = p.turnSpeedDegPerSec * Math.PI / 180 * dt;
      facing += Math.max(-maxTurn, Math.min(maxTurn, delta));
      mesh.rotation.y = facing;
    }
  }

  return {
    create, reset, update,
    get position() { return mesh.position; },
    get speed() { return Math.hypot(vel.x, vel.z); },
    get facingDeg() { return ((facing * 180 / Math.PI) % 360 + 360) % 360; }
  };
})();
