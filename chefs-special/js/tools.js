// Tools: the distraction. Hold Throw to see where the can will land (the way the otter is facing),
// let go to throw. Where it lands it makes a noise that pulls civilians and police over to look.
const Tools = (() => {
  let scene, T, D, left = 0, wasHeld = false, flying = [], cans = [];
  let marker, canGeo, canMat;

  function create(scene_, tuning) {
    scene = scene_; T = tuning; D = T.distract;
    marker = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 28), new THREE.MeshBasicMaterial({ color: T.palette.butter, transparent: true, opacity: 0.9, depthWrite: false }));
    const reach = new THREE.Mesh(new THREE.RingGeometry(D.noiseRadius - 0.06, D.noiseRadius, 64), new THREE.MeshBasicMaterial({ color: T.palette.butter, transparent: true, opacity: 0.35, depthWrite: false }));
    for (const m of [ring, reach]) { m.rotation.x = -Math.PI / 2; marker.add(m); }
    marker.position.y = 0.08;
    marker.visible = false;
    scene.add(marker);
    canGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10);
    canMat = new THREE.MeshStandardMaterial({ color: T.palette.sky, roughness: 0.4 });
  }

  // where a throw would land: straight ahead, stopping short of walls and the edge of the block
  function landing() {
    const b = GAME_DATA.block.bounds, px = Player.position.x, pz = Player.position.z, dx = Math.sin(Player.facing), dz = Math.cos(Player.facing);
    const d = Math.max(0.5, Math.min(D.throwDistance, World.rayDistance(px, pz, dx, dz, D.throwDistance) - 0.4));
    return { x: Math.max(b.x0 + 0.3, Math.min(b.x1 - 0.3, px + dx * d)), z: Math.max(b.z0 + 0.3, Math.min(b.z1 - 0.3, pz + dz * d)) };
  }

  function update(dt) {
    const can = left > 0 && !Player.hidden && !Player.carrying && !Player.busy;
    const held = can && Input.throwHeld();
    if (held) { const l = landing(); marker.position.x = l.x; marker.position.z = l.z; }
    marker.visible = held;
    if (wasHeld && !held && can && !Input.throwHeld()) {
      // let go: throw
      const to = landing(), mesh = new THREE.Mesh(canGeo, canMat);
      mesh.castShadow = true;
      scene.add(mesh);
      flying.push({ mesh, from: { x: Player.position.x, z: Player.position.z }, to, t: 0 });
      left--;
      Effects.sound('pickup');
    }
    wasHeld = held;

    for (const f of flying) {
      f.t += dt / D.flightSeconds;
      const k = Math.min(1, f.t);
      f.mesh.position.set(f.from.x + (f.to.x - f.from.x) * k, 1.2 * (1 - k) + 0.13 + Math.sin(k * Math.PI) * D.arcHeight, f.from.z + (f.to.z - f.from.z) * k);
      f.mesh.rotation.x += dt * 14;
      if (k >= 1) {
        f.mesh.rotation.set(Math.PI / 2, 0, Math.random() * 3);
        f.landed = true; cans.push(f.mesh);
        Perception.noise(f.to.x, f.to.z, D.noiseRadius, true);
        Effects.sound('clink');
      }
    }
    flying = flying.filter(f => !f.landed);
    Hud.cans(left);
  }

  function reset() {
    for (const f of flying) scene.remove(f.mesh);
    for (const m of cans) scene.remove(m);
    flying = []; cans = []; left = D.count; wasHeld = false; marker.visible = false;
  }

  return { create, update, reset, get left() { return left; } };
})();
