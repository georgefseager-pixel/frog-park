// Police: Patrol a fixed route -> Investigate an alarm, a noise, a stain or a body ->
// Chase when they themselves see the player take, carry a body, or dash about for too long.
// Touching the player while chasing ends the night. They sense through Perception, like civilians.
const Police = (() => {
  let scene, T, B, list = [], loop = [];
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });

  function create(scene_, block, tuning) {
    clear();
    scene = scene_; B = block; T = tuning;
    // the patrol loop: the route's key junctions, joined up by the shortest way between each pair
    const keys = B.policeRoute;
    loop = [];
    keys.forEach((k, i) => { const ids = Nav.path(k, keys[(i + 1) % keys.length]).ids; loop.push(...ids.slice(0, -1)); });
  }

  // A navy capsule with a cap, a gold badge and a little torch.
  function build(kind) {
    const p = T.police, g = new THREE.Group(), navy = mat(T.palette.nightNavy), cap = mat(kind.cap), dark = mat('#1A2038'), gold = mat(T.palette.butter);
    const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.castShadow = true; g.add(mesh); return mesh; };
    add(new THREE.Mesh(new THREE.CylinderGeometry(p.radius, p.radius, p.height - p.radius * 2, 16), navy), 0, p.height / 2, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(p.radius, 16, 10), mat('#C9B8A0')), 0, p.height - p.radius, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(p.radius, 16, 10), navy), 0, p.radius, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.9, p.radius * 1.02, 0.22, 16), cap), 0, p.height - 0.02, 0);          // cap
    add(new THREE.Mesh(new THREE.BoxGeometry(p.radius * 1.5, 0.05, 0.28), navy), 0, p.height - 0.12, p.radius * 0.95);                // brim
    add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gold), 0, p.height + 0.02, p.radius * 0.88);                             // badge
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), gold), p.radius + 0.05, p.height * 0.5, 0.2).rotation.x = Math.PI / 2;   // torch
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dark), s * p.radius * 0.42, p.height * 0.74, p.radius * 0.88);
    return g;
  }

  function clear() {
    for (const c of list) { c.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(c.group); Perception.detach(c); }
    list = [];
  }

  function add(loopIndex, kindName) {
    const node = B.walkNodes[loop[loopIndex]], kind = T.police.kinds[kindName] || T.police.kinds.normal;
    const c = { kind, group: build(kind), facing: 0, state: 'patrol', loopIndex, route: null, timer: 0, n: list.length + 1, lastKnown: null, stall: 0, source: null };
    c.group.position.set(node.x, 0, node.z);
    scene.add(c.group);
    Perception.attach(c, Object.assign({}, T.police, { visionRange: T.police.visionRange * kind.sight }));
    list.push(c);
    return c;
  }
  // kinds: a list of patrol kinds, one per patrol (or just a number of ordinary ones)
  function spawn(kinds) {
    clear();
    if (typeof kinds === 'number') kinds = new Array(kinds).fill('normal');
    kinds.forEach((k, i) => add(Math.floor(i * loop.length / kinds.length), k));
  }
  // heat: one more patrol, starting at the point of the route furthest from the player
  function addExtra() {
    let best = 0, bestD = -1;
    loop.forEach((id, i) => { const n = B.walkNodes[id], d = Math.hypot(n.x - Player.position.x, n.z - Player.position.z); if (d > bestD) { best = i; bestD = d; } });
    add(best, 'normal');
  }

  function investigate(c, x, z) {
    const pos = c.group.position;
    c.state = 'investigate';
    c.target = { x, z };
    c.route = Nav.routeTo(pos.x, pos.z, x, z);
  }
  function backToPatrol(c) {
    const pos = c.group.position, id = Nav.closestOf(pos.x, pos.z, loop);
    c.route = Nav.routeToNode(pos.x, pos.z, id);
    c.loopIndex = loop.indexOf(id);
    c.state = 'return';
  }
  function startChase(c) {
    if (c.state === 'chase') return;
    c.state = 'chase';
    c.awareness = 1;
    c.lastKnown = { x: Player.position.x, z: Player.position.z };
    c.route = null; c.stall = 0; c.timer = 0;
    Night.chaseStarted(c);
  }

  function update(dt) {
    const p = T.police, turnSpeed = p.turnSpeedDegPerSec;
    const investigateSpeed = Math.min(p.chaseSpeed, p.patrolSpeed * p.investigateSpeedMultiplier * (1 + Night.heat * T.heat.investigateSpeedUpPerAlarm));
    for (const c of list) {
      const pos = c.group.position, patrolSpeed = p.patrolSpeed * c.kind.speed, chaseSpeed = p.chaseSpeed * c.kind.chase;
      if (Debug.freezeAI) { Perception.draw(c, c.state === 'chase' ? 'alert' : 'calm'); continue; }

      if (c.state !== 'chase') {
        const ev = Perception.sense(c, dt);
        if (ev && ev.player && c.awareness >= 1) startChase(c);
        else if (ev && ev.kind === 'body' && c.awareness >= 1) { ev.body.reported = true; Night.alarm({ x: ev.x, z: ev.z }, 'The police found a body', c); investigate(c, ev.x, ev.z); }
        else if (ev && ev.kind === 'stain') { c.pendingStain = ev.stain; investigate(c, ev.x, ev.z); }
        else if (ev && ev.kind === 'noise' && (c.state === 'patrol' || c.state === 'return')) investigate(c, ev.x, ev.z);
        else if (ev && (ev.player || ev.kind === 'body') && c.state !== 'suspicious') { c.state = 'suspicious'; c.source = ev; }
        else if (ev && c.state === 'suspicious') c.source = ev;
      }

      if (c.state === 'patrol') {
        const n = B.walkNodes[loop[c.loopIndex]];
        c.route = [{ x: n.x, z: n.z }];
        if (Nav.follow(c, dt, patrolSpeed, turnSpeed)) c.loopIndex = (c.loopIndex + 1) % loop.length;
      } else if (c.state === 'suspicious') {
        const s = c.source.player && Perception.playerVisible(c) ? Player.position : c.source;
        Nav.faceTo(c, s.x, s.z, dt, turnSpeed);
        if (c.awareness <= 0.02) backToPatrol(c);
      } else if (c.state === 'investigate') {
        if (Nav.follow(c, dt, Math.min(chaseSpeed, investigateSpeed * c.kind.speed), turnSpeed) || Math.hypot(pos.x - c.target.x, pos.z - c.target.z) < 1) {
          if (c.pendingStain) { if (!c.pendingStain.gone) c.pendingStain.reported = true; c.pendingStain = null; }
          c.state = 'lookaround'; c.timer = p.lookAroundSeconds;
        }
      } else if (c.state === 'lookaround') {
        c.facing += dt * Math.PI * 2 / p.lookAroundSeconds * 1.2;   // a slow turn on the spot
        c.timer -= dt;
        if (c.timer <= 0) backToPatrol(c);
      } else if (c.state === 'return') {
        if (Nav.follow(c, dt, patrolSpeed, turnSpeed)) c.state = 'patrol';
      } else if (c.state === 'chase') {
        const sees = Perception.chaseSees(c);
        if (sees) { c.lastKnown = { x: Player.position.x, z: Player.position.z }; c.timer = 0; c.route = null; }
        const dx = c.lastKnown.x - pos.x, dz = c.lastKnown.z - pos.z, d = Math.hypot(dx, dz);
        if (d > 0.5) {
          const before = { x: pos.x, z: pos.z };
          if (c.route && c.route.length) Nav.follow(c, dt, chaseSpeed, turnSpeed * 2);
          else {
            Nav.turn(c, Math.atan2(dx, dz), dt, turnSpeed * 2);
            pos.x += dx / d * chaseSpeed * dt; pos.z += dz / d * chaseSpeed * dt;
            World.resolve(pos, p.radius);
          }
          // stuck on a corner? take the long way round by the walking routes
          c.stall = Math.hypot(pos.x - before.x, pos.z - before.z) < chaseSpeed * dt * 0.3 ? c.stall + dt : 0;
          if (c.stall > 0.4 && !sees) { c.route = Nav.routeTo(pos.x, pos.z, c.lastKnown.x, c.lastKnown.z); c.stall = 0; }
        } else if (!sees) {
          // reached where they were last seen, and they're not here: look about, then give up
          c.facing += dt * 3;
          c.timer += dt;
          if (c.timer >= p.searchSeconds) { c.awareness = 0.3; Night.chaseEnded(c); backToPatrol(c); }
        }
        const reach = Math.hypot(Player.position.x - pos.x, Player.position.z - pos.z);
        if (reach < p.catchDistance && (!Player.hidden || Player.hideSeen)) Night.end('caught');
      }
      c.group.position.y = c.state === 'chase' ? Math.abs(Math.sin(performance.now() / 70)) * 0.1 : 0;
      c.group.rotation.y = c.facing;
      Perception.draw(c, c.state === 'chase' ? 'alert' : c.awareness >= T.perception.suspiciousAt || ['suspicious', 'investigate', 'lookaround'].includes(c.state) ? 'suspicious' : 'calm');
      Debug.line('police ' + c.n, c.awareness.toFixed(2) + ' ' + c.state);
    }
  }

  // send the nearest officer who isn't busy chasing to look at a spot
  function dispatch(x, z, except) {
    let best = null, bestD = Infinity;
    for (const c of list) {
      if (c.state === 'chase' || c === except) continue;
      const d = Math.hypot(c.group.position.x - x, c.group.position.z - z);
      if (d < bestD) { best = c; bestD = d; }
    }
    if (best) investigate(best, x, z);
  }

  // an officer on the beat who hears the otter call out comes to see what the noise is
  function hearCall(x, z, radius) {
    for (const c of list) {
      const d = Math.hypot(c.group.position.x - x, c.group.position.z - z);
      if (d <= Math.min(radius, c.hearing || radius) && (c.state === 'patrol' || c.state === 'return')) investigate(c, x, z);
    }
  }

  return {
    create, spawn, addExtra, update, dispatch, hearCall,
    get chasing() { return list.some(c => c.state === 'chase'); },
    watchingPlayer: () => list.some(c => c.state === 'chase' && Perception.chaseSees(c)),
    get all() { return list; }
  };
})();
