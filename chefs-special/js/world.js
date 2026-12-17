// World: builds the greybox block from data/block.js, knows what is solid, and fades any
// building that gets between the camera and the player.
const World = (() => {
  let B, T;
  const colliders = [];    // solid boxes on the ground: { x0, x1, z0, z1 }
  const buildings = [];    // { mesh, box, opacity }
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), target = new THREE.Vector3();

  const mat = colour => new THREE.MeshStandardMaterial({ color: colour, roughness: 1 });
  // solid: can't be walked through. tall: also blocks sight.
  function box(scene, x0, x1, z0, z1, y0, y1, colour, solid, tall) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(colour));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    if (solid) colliders.push({ x0, x1, z0, z1, tall: !!tall });
    return m;
  }

  function create(scene, block, tuning) {
    B = block; T = tuning;
    const pal = T.palette, b = B.bounds;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0 + 40, b.z1 - b.z0 + 40), mat(B.groundColour));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
    ground.receiveShadow = true;
    scene.add(ground);

    const park = new THREE.Mesh(new THREE.PlaneGeometry(B.park.x1 - B.park.x0, B.park.z1 - B.park.z0), mat(B.park.colour));
    park.rotation.x = -Math.PI / 2;
    park.position.set((B.park.x0 + B.park.x1) / 2, 0.02, (B.park.z0 + B.park.z1) / 2);
    park.receiveShadow = true;
    scene.add(park);

    for (const d of B.buildings) {
      const mesh = box(scene, d.x0, d.x1, d.z0, d.z1, 0, d.h, pal[d.colour] || d.colour, true, true);
      buildings.push({ mesh, box: new THREE.Box3().setFromObject(mesh), opacity: 1 });
    }

    // a low fence round the edge of the block
    const f = 0.25, fenceColour = '#55608F';
    box(scene, b.x0 - f, b.x1 + f, b.z0 - f, b.z0, 0, 0.9, fenceColour);
    box(scene, b.x0 - f, b.x1 + f, b.z1, b.z1 + f, 0, 0.9, fenceColour);
    box(scene, b.x0 - f, b.x0, b.z0, b.z1, 0, 0.9, fenceColour);
    box(scene, b.x1, b.x1 + f, b.z0, b.z1, 0, 0.9, fenceColour);

    for (const t of B.trees) {
      box(scene, t.x - 0.25, t.x + 0.25, t.z - 0.25, t.z + 0.25, 0, 1.6, pal.warmBrown, true);
      const top = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10), mat('#3E7A66'));
      top.position.set(t.x, 2.4, t.z);
      top.castShadow = true;
      scene.add(top);
    }
    for (const n of B.benches) box(scene, n.x - n.length / 2, n.x + n.length / 2, n.z - n.width / 2, n.z + n.width / 2, 0, 0.5, pal.warmBrown, true);

    for (const l of B.lamps) {
      box(scene, l.x - 0.08, l.x + 0.08, l.z - 0.08, l.z + 0.08, 0, 3, '#55608F', false);
      colliders.push({ x0: l.x - 0.12, x1: l.x + 0.12, z0: l.z - 0.12, z1: l.z + 0.12 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: pal.butter }));
      bulb.position.set(l.x, 3.1, l.z);
      scene.add(bulb);
      const light = new THREE.PointLight(pal.butter, T.lighting.lamp, T.lighting.lampReach, 1.5);
      light.position.set(l.x, 2.9, l.z);
      scene.add(light);
    }

    // the van: a mint box with a cream roof and dark wheels
    const v = B.van, vx0 = v.x - v.length / 2, vx1 = v.x + v.length / 2, vz0 = v.z - v.width / 2, vz1 = v.z + v.width / 2;
    box(scene, vx0, vx1, vz0, vz1, 0.35, v.height * 0.8, pal.mint, true, true);
    box(scene, vx0 + 0.1, vx1 - 0.1, vz0 + 0.1, vz1 - 0.1, v.height * 0.8, v.height, pal.cream, false);
    for (const wx of [vx0 + 0.8, vx1 - 0.8]) for (const wz of [vz0, vz1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.25, 14), mat('#1A2038'));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.4, wz);
      scene.add(wheel);
    }
  }

  // Push a circle (the player) out of anything solid, and keep it inside the block.
  function resolve(pos, radius) {
    for (let pass = 0; pass < 4; pass++) {
      for (const c of colliders) {
        const nx = Math.max(c.x0, Math.min(c.x1, pos.x)), nz = Math.max(c.z0, Math.min(c.z1, pos.z));
        const dx = pos.x - nx, dz = pos.z - nz, d = Math.hypot(dx, dz);
        if (d >= radius) continue;
        if (d > 1e-6) { pos.x = nx + dx / d * radius; pos.z = nz + dz / d * radius; continue; }
        // the centre is inside the box: leave by the nearest side
        const out = [[pos.x - c.x0, -1, 0], [c.x1 - pos.x, 1, 0], [pos.z - c.z0, 0, -1], [c.z1 - pos.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        pos.x += out[1] * (out[0] + radius); pos.z += out[2] * (out[0] + radius);
      }
    }
    const b = B.bounds;
    pos.x = Math.max(b.x0 + radius, Math.min(b.x1 - radius, pos.x));
    pos.z = Math.max(b.z0 + radius, Math.min(b.z1 - radius, pos.z));
  }

  function addCollider(c) { colliders.push(c); }

  // How far along a ray (from x,z going dx,dz, a unit direction) until it hits something that blocks sight.
  function rayDistance(x, z, dx, dz, max) {
    let best = max;
    for (const c of colliders) {
      if (!c.tall) continue;
      let t0 = 0, t1 = best;
      if (Math.abs(dx) < 1e-9) { if (x < c.x0 || x > c.x1) continue; }
      else { let a = (c.x0 - x) / dx, b = (c.x1 - x) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      if (Math.abs(dz) < 1e-9) { if (z < c.z0 || z > c.z1) continue; }
      else { let a = (c.z0 - z) / dz, b = (c.z1 - z) / dz; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      if (t0 <= t1) best = Math.min(best, t0);
    }
    return best;
  }

  // Is the straight line between two points blocked? tallOnly: only by things that block sight.
  // pad widens every obstacle (use a walker's radius to ask "could I walk this line?").
  function blocked(x0, z0, x1, z1, pad, tallOnly) {
    const dx = x1 - x0, dz = z1 - z0;
    for (const c of colliders) {
      if (tallOnly && !c.tall) continue;
      let t0 = 0, t1 = 1, miss = false;
      for (const [o, d, lo, hi] of [[x0, dx, c.x0 - pad, c.x1 + pad], [z0, dz, c.z0 - pad, c.z1 + pad]]) {
        if (Math.abs(d) < 1e-9) { if (o <= lo || o >= hi) { miss = true; break; } }
        else { let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      }
      if (!miss && t0 < t1) return true;
    }
    return false;
  }

  // Any building between the camera and the player turns see-through.
  function updateSeeThrough(dt, cameraPos, playerPos) {
    const c = T.camera;
    let hidden = 0;
    for (const b of buildings) {
      let blocked = false;
      for (const y of [0.3, 1.3]) {
        target.set(playerPos.x, y, playerPos.z);
        const dist = cameraPos.distanceTo(target);
        ray.origin.copy(cameraPos);
        ray.direction.copy(target).sub(cameraPos).normalize();
        if (ray.intersectBox(b.box, hit) && cameraPos.distanceTo(hit) < dist) blocked = true;
      }
      if (blocked) hidden++;
      const want = blocked ? c.seeThroughOpacity : 1;
      b.opacity += (want - b.opacity) * Math.min(1, c.seeThroughFadeSpeed * dt);
      const m = b.mesh.material, solid = b.opacity > 0.99;
      if (m.transparent === solid) { m.transparent = !solid; m.depthWrite = solid; m.needsUpdate = true; }
      m.opacity = solid ? 1 : b.opacity;
      b.mesh.castShadow = b.opacity > 0.6;
    }
    return hidden;
  }

  return { create, resolve, addCollider, updateSeeThrough, rayDistance, blocked };
})();
