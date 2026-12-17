// World: builds a greybox block (hand-made in data/block.js, or made up by blockgen.js), knows what is
// solid, fades any building that gets between the camera and the player, lifts the roof off a room
// when you walk in, and keeps a handful of real lights on the lamps nearest to you.
// build() can be called again and again: each night gets a new block.
const World = (() => {
  let B, T, scene, root = null, glowTexture = null;
  let colliders = [];    // solid boxes on the ground: { x0, x1, z0, z1, tall }
  let buildings = [];    // { mesh, box, opacity }
  let rooms = [];        // { data, roof, opacity }
  let lamps = [];        // { x, y, z, d }
  const lights = [];     // a small pool of real lights, shared out among the nearest lamps
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), target = new THREE.Vector3();

  const mat = colour => new THREE.MeshStandardMaterial({ color: colour, roughness: 1 });
  const glowMat = colour => new THREE.MeshBasicMaterial({ color: colour });
  const colourOf = c => (T.palette[c] || c);
  function put(mesh, shadow) {
    if (shadow !== false) mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  // solid: can't be walked through. tall: also blocks sight.
  function box(x0, x1, z0, z1, y0, y1, colour, solid, tall, glow) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), glow ? glowMat(colourOf(colour)) : mat(colourOf(colour)));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    put(m, !glow);
    if (solid) colliders.push({ x0, x1, z0, z1, tall: !!tall });
    return m;
  }
  function flat(x0, x1, z0, z1, y, colour) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat(colourOf(colour)));
    m.rotation.x = -Math.PI / 2;
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.receiveShadow = true;
    root.add(m);
    return m;
  }

  function create(scene_, tuning) {
    scene = scene_; T = tuning;
    for (let i = 0; i < T.lighting.realLamps; i++) {
      const l = new THREE.PointLight(T.palette.butter, 0, T.lighting.lampReach, 1.5);
      scene.add(l); lights.push(l);
    }
    // a soft round pool of light to lay on the ground under every lamp
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.5, 'rgba(255,255,255,0.35)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    glowTexture = new THREE.CanvasTexture(c);
  }

  function clear() {
    if (root) {
      root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      scene.remove(root);
    }
    root = new THREE.Group();
    scene.add(root);
    colliders = []; buildings = []; rooms = []; lamps = [];
  }

  // A room you can walk into: four walls with gaps for the doors, a floor, and a roof that lifts away when you're inside.
  function room(d) {
    const t = d.wallThickness || 0.3, wall = colourOf(d.wall);
    flat(d.x0, d.x1, d.z0, d.z1, 0.03, d.floor);
    for (const side of ['n', 's', 'w', 'e']) {
      const along = side === 'n' || side === 's', lo = along ? d.x0 : d.z0, hi = along ? d.x1 : d.z1;
      const gaps = (d.doors || []).filter(o => o.side === side).map(o => [o.at - o.width / 2, o.at + o.width / 2]).sort((a, b) => a[0] - b[0]);
      let from = lo;
      const piece = (a, b) => {
        if (b - a < 0.05) return;
        if (side === 'n') box(a, b, d.z0, d.z0 + t, 0, d.h, wall, true, true);
        if (side === 's') box(a, b, d.z1 - t, d.z1, 0, d.h, wall, true, true);
        if (side === 'w') box(d.x0, d.x0 + t, a, b, 0, d.h, wall, true, true);
        if (side === 'e') box(d.x1 - t, d.x1, a, b, 0, d.h, wall, true, true);
      };
      for (const [a, b] of gaps) {
        piece(from, a); from = b;
        // a lit strip over the door, so you can tell from the street that you can go in
        const y0 = d.h - 0.75, y1 = d.h, o = 0.02;
        if (side === 'n') { box(a, b, d.z0, d.z0 + t, y0, y1, wall); box(a + 0.1, b - 0.1, d.z0 - o, d.z0, y0 + 0.15, y1 - 0.15, d.sign || 'butter', false, false, true); }
        if (side === 's') { box(a, b, d.z1 - t, d.z1, y0, y1, wall); box(a + 0.1, b - 0.1, d.z1, d.z1 + o, y0 + 0.15, y1 - 0.15, d.sign || 'butter', false, false, true); }
        if (side === 'w') { box(d.x0, d.x0 + t, a, b, y0, y1, wall); box(d.x0 - o, d.x0, a + 0.1, b - 0.1, y0 + 0.15, y1 - 0.15, d.sign || 'butter', false, false, true); }
        if (side === 'e') { box(d.x1 - t, d.x1, a, b, y0, y1, wall); box(d.x1, d.x1 + o, a + 0.1, b - 0.1, y0 + 0.15, y1 - 0.15, d.sign || 'butter', false, false, true); }
      }
      piece(from, hi);
    }
    const roof = box(d.x0 - 0.15, d.x1 + 0.15, d.z0 - 0.15, d.z1 + 0.15, d.h, d.h + 0.3, d.roof || d.wall);
    roof.material.transparent = true;
    rooms.push({ data: d, roof, opacity: 1 });
  }

  function build(block) {
    B = block;
    clear();
    const pal = T.palette, b = B.bounds;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0 + 60, b.z1 - b.z0 + 60), mat(B.groundColour));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
    ground.receiveShadow = true;
    root.add(ground);

    if (B.park) flat(B.park.x0, B.park.x1, B.park.z0, B.park.z1, 0.02, B.park.colour);
    for (const g of B.grounds || []) flat(g.x0, g.x1, g.z0, g.z1, g.y || 0.02, g.colour);

    for (const d of B.buildings || []) {
      const mesh = box(d.x0, d.x1, d.z0, d.z1, 0, d.h, d.colour, true, true);
      buildings.push({ mesh, box: new THREE.Box3().setFromObject(mesh), opacity: 1 });
    }
    for (const d of B.rooms || []) room(d);
    for (const d of B.boxes || []) box(d.x0, d.x1, d.z0, d.z1, d.y0 || 0, d.y1, d.colour, d.solid, d.tall, d.glow);
    for (const d of B.shapes || []) {
      const geo = d.kind === 'ball' ? new THREE.SphereGeometry(d.r, 14, 10) : d.kind === 'cone' ? new THREE.ConeGeometry(d.r, d.h, 14) : new THREE.CylinderGeometry(d.r2 === undefined ? d.r : d.r2, d.r, d.h, 18);
      const m = put(new THREE.Mesh(geo, d.glow ? glowMat(colourOf(d.colour)) : mat(colourOf(d.colour))), !d.glow);
      m.position.set(d.x, d.y, d.z);
      if (d.squash) m.scale.y = d.squash;
      if (d.lie) m.rotation.z = Math.PI / 2, m.rotation.y = d.lie * Math.PI / 180;
    }

    // a low fence round the edge of the block
    const f = 0.25, fenceColour = '#55608F';
    box(b.x0 - f, b.x1 + f, b.z0 - f, b.z0, 0, 0.9, fenceColour);
    box(b.x0 - f, b.x1 + f, b.z1, b.z1 + f, 0, 0.9, fenceColour);
    box(b.x0 - f, b.x0, b.z0, b.z1, 0, 0.9, fenceColour);
    box(b.x1, b.x1 + f, b.z0, b.z1, 0, 0.9, fenceColour);

    for (const t of B.trees || []) {
      const s = t.size || 1;
      box(t.x - 0.25, t.x + 0.25, t.z - 0.25, t.z + 0.25, 0, 1.6 * s, pal.warmBrown, true);
      const top = put(new THREE.Mesh(new THREE.SphereGeometry(1.2 * s, 14, 10), mat(t.colour || '#3E7A66')));
      top.position.set(t.x, 2.4 * s, t.z);
    }
    for (const n of B.benches || []) {
      box(n.x - n.length / 2, n.x + n.length / 2, n.z - n.width / 2, n.z + n.width / 2, 0, 0.5, n.colour || pal.warmBrown, true);
    }

    for (const l of B.lamps || []) {
      const y = l.indoor ? l.y : 3.1;
      if (!l.indoor) {
        box(l.x - 0.08, l.x + 0.08, l.z - 0.08, l.z + 0.08, 0, 3, '#55608F', false);
        colliders.push({ x0: l.x - 0.12, x1: l.x + 0.12, z0: l.z - 0.12, z1: l.z + 0.12 });
      }
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(l.indoor ? 0.18 : 0.28, 12, 8), glowMat(pal.butter));
      bulb.position.set(l.x, y, l.z);
      root.add(bulb);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(T.lighting.poolSize, T.lighting.poolSize),
        new THREE.MeshBasicMaterial({ color: pal.butter, map: glowTexture, transparent: true, opacity: T.lighting.poolOpacity * (l.power !== undefined ? l.power : l.indoor ? 0.4 : 1), depthWrite: false, blending: THREE.AdditiveBlending }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(l.x, 0.05, l.z);
      pool.renderOrder = 1;
      root.add(pool);
      lamps.push({ x: l.x, y: y - 0.2, z: l.z, d: 0, power: l.power !== undefined ? l.power : l.indoor ? T.lighting.indoorLampPower : 1 });
    }

    // the van: a mint box with a cream roof and dark wheels
    const v = B.van, vx0 = v.x - v.length / 2, vx1 = v.x + v.length / 2, vz0 = v.z - v.width / 2, vz1 = v.z + v.width / 2;
    box(vx0, vx1, vz0, vz1, 0.35, v.height * 0.8, pal.mint, true, true);
    box(vx0 + 0.1, vx1 - 0.1, vz0 + 0.1, vz1 - 0.1, v.height * 0.8, v.height, pal.cream, false);
    for (const wx of [vx0 + 0.8, vx1 - 0.8]) for (const wz of [vz0, vz1]) {
      const wheel = put(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.25, 14), mat('#1A2038')));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.4, wz);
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
  // is this spot clear of everything solid, with room to stand?
  function free(x, z, pad) {
    for (const c of colliders) if (x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad) return false;
    return true;
  }

  // which room is this point in, if any?
  function roomAt(x, z) {
    for (const r of rooms) if (x > r.data.x0 && x < r.data.x1 && z > r.data.z0 && z < r.data.z1) return r.data;
    return null;
  }

  // Any building between the camera and the player turns see-through; the roof comes off the room you're in.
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
    const inside = roomAt(playerPos.x, playerPos.z), camIn = roomAt(cameraPos.x, cameraPos.z);
    for (const r of rooms) {
      const want = (r.data === inside || r.data === camIn) ? 0 : 1;
      r.opacity += (want - r.opacity) * Math.min(1, c.seeThroughFadeSpeed * dt);
      r.roof.visible = r.opacity > 0.02;
      r.roof.material.opacity = r.opacity;
      r.roof.material.depthWrite = r.opacity > 0.99;
      r.roof.castShadow = r.opacity > 0.6;
    }
    return hidden;
  }

  // Share the few real lights out among the lamps nearest the player. Each fades to nothing
  // before it is handed to another lamp, so nothing pops.
  function updateLights(pos) {
    const L = T.lighting, n = lights.length;
    for (const l of lamps) l.d = Math.hypot(l.x - pos.x, l.z - pos.z);
    lamps.sort((a, b) => a.d - b.d);
    const edge = lamps.length > n ? lamps[n].d : Infinity;
    for (let i = 0; i < n; i++) {
      const l = lamps[i], light = lights[i];
      if (!l) { light.intensity = 0; continue; }
      light.position.set(l.x, l.y, l.z);
      light.intensity = L.lamp * l.power * Math.max(0, Math.min(1, (edge - l.d) / L.lampFadeMetres));
    }
  }

  return { create, build, resolve, addCollider, updateSeeThrough, updateLights, rayDistance, blocked, free, roomAt, get block() { return B; }, get colliderCount() { return colliders.length; } };
})();
