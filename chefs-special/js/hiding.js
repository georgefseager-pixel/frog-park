// Hiding spots: bins, bushes and doorways. Actions decides when to get in and out; this file owns the spots.
const Hiding = (() => {
  let T, scene, root = null, spots = [], current = null, cameFrom = null;

  function create(scene_, tuning) { scene = scene_; T = tuning; }

  // put out the hiding spots for a new block (World.build must come first: it clears the colliders)
  function build(block) {
    if (root) { root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(root); }
    root = new THREE.Group(); scene.add(root);
    spots = []; current = null;
    const pal = T.palette;
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
    for (const d of block.hidingSpots) {
      const group = new THREE.Group();
      group.position.set(d.x, 0, d.z);
      if (d.type === 'bin') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 1.0, 14), mat('#7D88B5'));
        body.position.y = 0.5;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 14), mat(pal.lavender));
        lid.position.y = 1.05;
        group.add(body, lid);
        World.addCollider({ x0: d.x - 0.4, x1: d.x + 0.4, z0: d.z - 0.4, z1: d.z + 0.4 });
      } else if (d.type === 'bush') {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), mat('#4C9A7F'));
        bush.scale.y = 0.75;
        bush.position.y = 0.55;
        group.add(bush);
        World.addCollider({ x0: d.x - 0.5, x1: d.x + 0.5, z0: d.z - 0.5, z1: d.z + 0.5 });
      } else {
        // a dark doorway set into the wall behind the spot
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.25), mat('#1A2038'));
        door.position.set(0, 1.15, -0.5);
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.9), mat(pal.lavender));
        step.position.set(0, 0.04, 0);
        group.add(door, step);
        group.rotation.y = (d.facingDeg || 0) * Math.PI / 180;
      }
      group.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      // debug: how close you need to be
      const ring = new THREE.Mesh(new THREE.RingGeometry(T.hide.range - 0.04, T.hide.range, 40), new THREE.MeshBasicMaterial({ color: pal.mint, transparent: true, opacity: 0.5 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(d.x, 0.04, d.z);
      root.add(group, ring);
      // a little foot poking out, shown when a body is stashed here
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(pal.cream));
      foot.position.set(d.x + 0.42, d.type === 'bin' ? 1.08 : 0.18, d.z + (d.type === 'bin' ? 0.3 : 0.82));   // on the side facing the camera
      foot.visible = false;
      root.add(foot);
      spots.push({ data: d, group, ring, foot, pop: 0, stashed: null });
    }
  }

  function nearest(pos) {
    let best = null, bestDist = T.hide.range;
    for (const s of spots) {
      const d = Math.hypot(pos.x - s.data.x, pos.z - s.data.z);
      if (d < bestDist) { best = s; bestDist = d; }
    }
    return best;
  }

  function update(dt) {
    for (const s of spots) {
      s.ring.visible = Debug.visible;
      s.pop = Math.max(0, s.pop - dt * 4);
      const k = 1 + Math.sin(s.pop * Math.PI) * 0.18;
      s.group.scale.set(k, 2 - k, k);
    }

  }

  function enter(s) {
    current = s;
    cameFrom = { x: Player.position.x, z: Player.position.z };
    s.pop = 1;
    Player.hideSeen = Police.watchingPlayer();   // hiding in front of a chasing officer doesn't work
    Player.hide(s.data);
  }

  function leave() {
    if (!current) return;
    current.pop = 1;
    Player.unhide(current.data.type === 'doorway' ? current.data : cameFrom);
    current = null;
  }

  function stash(s, body) { s.stashed = body; s.pop = 1; s.foot.material.color.set(body.species.colour); s.foot.visible = true; }
  function unstash(s) { const b = s.stashed; s.stashed = null; s.pop = 1; s.foot.visible = false; return b; }

  function reset() { current = null; for (const s of spots) { s.stashed = null; s.foot.visible = false; } }

  return { create, build, update, reset, nearest, enter, leave, stash, unstash, get current() { return current && current.data; } };
})();
