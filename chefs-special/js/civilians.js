// Civilians: greybox animals that wander the block's walking routes, pause at points of interest,
// and can be grabbed, knocked out (they flop over as a body), carried and put in the van.
// New ones are made up every night: random species, clothing colour and starting point.
const Civilians = (() => {
  let scene, T, B, speciesList, list = [], routeLines = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });

  function create(scene_, block, tuning, species) {
    scene = scene_; B = block; T = tuning; speciesList = species;
    for (const [a, b] of B.walkEdges) {
      (B.walkNodes[a].next = B.walkNodes[a].next || []).push(b);
      (B.walkNodes[b].next = B.walkNodes[b].next || []).push(a);
    }
    // debug: the walking routes
    const pts = [];
    for (const [a, b] of B.walkEdges) pts.push(new THREE.Vector3(B.walkNodes[a].x, 0.05, B.walkNodes[a].z), new THREE.Vector3(B.walkNodes[b].x, 0.05, B.walkNodes[b].z));
    routeLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: T.palette.sky, transparent: true, opacity: 0.5 }));
    scene.add(routeLines);
  }

  // A capsule in the species colour with a clothing band, dot eyes (X eyes when knocked out) and one telltale feature.
  function build(species, clothing) {
    const c = T.civilian, g = new THREE.Group(), body = mat(species.colour), dark = mat('#1A2038');
    const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.castShadow = true; g.add(mesh); return mesh; };
    add(new THREE.Mesh(new THREE.CylinderGeometry(c.radius, c.radius, c.height - c.radius * 2, 16), body), 0, c.height / 2, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(c.radius, 16, 10), body), 0, c.height - c.radius, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(c.radius, 16, 10), body), 0, c.radius, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(c.radius + 0.03, c.radius + 0.03, 0.3, 16), mat(T.palette[clothing] || clothing)), 0, c.height * 0.42, 0);

    const eyeY = c.height * 0.78, eyeZ = c.radius * 0.88, eyeX = c.radius * 0.42;
    const eyes = new THREE.Group(), xEyes = new THREE.Group();
    for (const side of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dark);
      e.position.set(side * eyeX, eyeY, eyeZ);
      eyes.add(e);
      for (const turn of [-1, 1]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.04), dark);
        bar.position.set(side * eyeX, eyeY, eyeZ + 0.02);
        bar.rotation.z = turn * Math.PI / 4;
        xEyes.add(bar);
      }
    }
    xEyes.visible = false;
    g.add(eyes, xEyes);

    const top = c.height;
    if (species.id === 'rabbit') for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8), body), s * 0.14, top + 0.2, 0);
    if (species.id === 'fox') for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 8), body), s * 0.2, top + 0.08, 0);
    if (species.id === 'duck') add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.2), mat(T.palette.orange)), 0, eyeY - 0.14, eyeZ + 0.06);
    if (species.id === 'pig') add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10), mat('#E89AB0')), 0, eyeY - 0.14, eyeZ + 0.03).rotation.x = Math.PI / 2;
    if (species.id === 'sheep') for (const [x, z] of [[-0.16, 0], [0.16, 0], [0, -0.14], [0, 0.12]]) add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat('#FFFFFF')), x, top - 0.02, z);
    if (species.id === 'frog') for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), body), s * 0.17, top - 0.02, 0.12);

    g.rotation.order = 'YXZ';
    return { group: g, eyes, xEyes };
  }

  function clear() {
    for (const c of list) scene.remove(c.group);
    list = [];
  }

  function spawn(count, speciesIds) {
    clear();
    const nodes = Object.keys(B.walkNodes).filter(n => !B.noSpawnNodes.includes(n)).sort(() => Math.random() - 0.5);
    for (let i = 0; i < count; i++) {
      const id = pick(speciesIds), species = speciesList.find(s => s.id === id);
      const at = nodes[i % nodes.length], node = B.walkNodes[at];
      const c = Object.assign(build(species, pick(T.civilian.clothingColours)), {
        species, state: 'walk', from: at, to: pick(node.next), facing: rand(0, Math.PI * 2), timer: 0, flopT: 0, shake: 0
      });
      c.group.position.set(node.x, 0, node.z);
      scene.add(c.group);
      list.push(c);
    }
  }

  function turnToward(c, want, dt) {
    let d = want - c.facing;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const max = T.civilian.turnSpeedDegPerSec * Math.PI / 180 * dt;
    c.facing += Math.max(-max, Math.min(max, d));
  }

  function update(dt) {
    routeLines.visible = Debug.visible;
    const cv = T.civilian;
    for (const c of list) {
      const pos = c.group.position;
      if (c.state === 'walk' && !Debug.freezeAI) {
        const target = B.walkNodes[c.to], dx = target.x - pos.x, dz = target.z - pos.z, dist = Math.hypot(dx, dz);
        turnToward(c, Math.atan2(dx, dz), dt);
        const step = cv.walkSpeed * dt;
        if (dist <= step) {
          pos.x = target.x; pos.z = target.z;
          const options = target.next.filter(n => n !== c.from);
          c.from = c.to;
          c.to = pick(options.length ? options : target.next);
          if (target.poi && Math.random() < cv.pauseChance) { c.state = 'pause'; c.timer = rand(cv.pauseSeconds[0], cv.pauseSeconds[1]); c.lookFrom = c.facing; }
        } else { pos.x += dx / dist * step; pos.z += dz / dist * step; }
        pos.y = Math.abs(Math.sin(performance.now() / 130 + list.indexOf(c))) * 0.04;   // a little bobbing walk
      } else if (c.state === 'pause' && !Debug.freezeAI) {
        c.timer -= dt;
        c.facing = c.lookFrom + Math.sin(c.timer * 1.3) * 0.7;   // looking about
        pos.y = 0;
        if (c.timer <= 0) c.state = 'walk';
      } else if (c.state === 'grabbed') {
        c.shake += dt * 60;
        c.group.rotation.z = Math.sin(c.shake) * 0.06;   // a startled shiver
      } else if (c.state === 'stunned') {
        c.timer -= dt;
        if (c.timer <= 0) c.state = 'walk';
      } else if (c.state === 'body') {
        // flop over and bounce to a stop
        c.flopT += dt;
        const tilt = Math.PI / 2 * (1 - Math.abs(Math.cos(c.flopT * 9)) * Math.exp(-c.flopT * 5));
        c.group.rotation.x = tilt;
        pos.y = Math.sin(tilt) * cv.radius;
      } else if (c.state === 'carried') {
        // lying across above the player's head
        const yaw = Player.facing + Math.PI / 2;
        c.facing = yaw;
        c.group.rotation.x = Math.PI / 2;
        pos.set(Player.position.x - Math.sin(yaw) * cv.height / 2, T.carry.carryHeight + Player.bob, Player.position.z - Math.cos(yaw) * cv.height / 2);
      }
      if (c.state !== 'grabbed') c.group.rotation.z = 0;
      c.group.rotation.y = c.facing;
    }
  }

  function nearest(pos, range, states) {
    let best = null, bestDist = range;
    for (const c of list) {
      if (!states.includes(c.state)) continue;
      const d = Math.hypot(pos.x - c.group.position.x, pos.z - c.group.position.z);
      if (d < bestDist) { best = c; bestDist = d; }
    }
    return best;
  }

  // Is this point behind the civilian (in the rear arc it can't see)?
  function isBehind(c, pos) {
    const toPlayer = Math.atan2(pos.x - c.group.position.x, pos.z - c.group.position.z);
    let d = Math.abs(toPlayer - c.facing) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d > Math.PI - T.take.behindAngleDeg * Math.PI / 360;
  }

  const grab = c => { if (c.state === 'walk' || c.state === 'pause' || c.state === 'stunned') { c.resume = 'walk'; c.state = 'grabbed'; } };
  const release = c => { if (c.state === 'grabbed') { c.state = 'stunned'; c.timer = T.take.releasedStunSeconds; } };
  function knockOut(c) {
    c.state = 'body'; c.flopT = 0;
    c.eyes.visible = false; c.xEyes.visible = true;
    c.facing = Math.random() * Math.PI * 2;   // falls whichever way
  }
  const pickUp = c => { c.state = 'carried'; };
  function dropAt(c, x, z) {
    const p = { x, z };
    World.resolve(p, T.civilian.radius);
    c.group.position.set(p.x, 0, p.z);
    c.state = 'body'; c.flopT = 0;
    c.facing = Math.random() * Math.PI * 2;
  }
  const store = c => { c.state = 'stored'; c.group.visible = false; };

  return {
    create, spawn, update, nearest, isBehind, grab, release, knockOut, pickUp, dropAt, store,
    count: state => list.filter(c => !state || c.state === state).length,
    get all() { return list; },
    alive: () => list.filter(c => ['walk', 'pause', 'grabbed', 'stunned'].includes(c.state)).length
  };
})();
