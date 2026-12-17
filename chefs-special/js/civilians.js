// Civilians: greybox animals that wander the block's walking routes and pause at points of interest.
// They sense through Perception. Unaware -> Suspicious (stop and stare, or go and look at a stain)
// -> Alerted (run for the nearest way out and raise the alarm a few seconds later).
// They can be grabbed, knocked out (flop over as a body), carried and put in the van.
// New ones are made up every night: random species, clothing colour and starting point.
const Civilians = (() => {
  let scene, T, B, speciesList, list = [], routeLines = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
  const UP = ['walk', 'pause', 'idle', 'suspicious', 'look', 'investigate', 'returning', 'checkout', 'alerted', 'grabbed', 'stunned'];   // on their feet
  const SENSING = ['walk', 'pause', 'idle', 'suspicious', 'look', 'investigate', 'returning', 'checkout'];

  function create(scene_, tuning, species) { scene = scene_; T = tuning; speciesList = species; }

  // a new block to live in
  function setBlock(block) {
    B = block;
    if (routeLines) { scene.remove(routeLines); routeLines.geometry.dispose(); }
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

    if (species.id === 'goat') { for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 8), mat('#8A5A44')), s * 0.15, top + 0.1, -0.04).rotation.z = -s * 0.35; add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), mat('#FFFFFF')), 0, eyeY - 0.26, eyeZ).rotation.x = Math.PI; }
    if (species.id === 'raccoon') { add(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.12), mat('#55506A')), 0, eyeY, eyeZ - 0.04); for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), dark), s * 0.2, top + 0.02, 0); }
    if (species.id === 'deer') for (const s of [-1, 1]) { add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), mat('#8A5A44')), s * 0.16, top + 0.18, 0).rotation.z = -s * 0.4; add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), mat('#8A5A44')), s * 0.3, top + 0.3, 0).rotation.z = s * 0.5; }

    g.rotation.order = 'YXZ';
    return { group: g, eyes, xEyes };
  }

  function clear() {
    for (const c of list) { c.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(c.group); Perception.detach(c); }
    list = [];
  }

  // Sitting or standing at their own spot until something disturbs them.
  function settle(c) {
    const h = c.home, pos = c.group.position;
    c.state = 'idle'; c.route = null; c.hurry = false;
    pos.set(h.x, h.y || 0, h.z);
    c.seated = !!h.y; c.standAt = h.stand; c.seatY = h.y || 0;
    c.facing = h.facingDeg * Math.PI / 180;
    c.homeTimer = rand(T.civilian.moveOnSeconds[0], T.civilian.moveOnSeconds[1]);
  }
  // getting up from a seat: step out in front of it first
  function getUp(c) {
    if (!c.seated) return;
    c.seated = false;
    if (c.standAt) { c.group.position.x = c.standAt.x; c.group.position.z = c.standAt.z; }
    c.group.position.y = 0;
  }
  // had enough of this spot: wander off to another free one of the same sort
  function moveOn(c) {
    const pos = c.group.position, R = T.civilian;
    const options = c.home.pool.filter(h => !h.taken && h.kind === c.home.kind && Math.hypot(h.x - pos.x, h.z - pos.z) < R.moveOnRange);
    if (!options.length || c.home.kind === 'keeper') { c.homeTimer = rand(R.moveOnSeconds[0], R.moveOnSeconds[1]); return; }
    getUp(c);
    c.home.taken = false; c.home = pick(options); c.home.taken = true;
    goBack(c);
  }

  function spawn(count, speciesIds) {
    clear();
    const R = T.civilian.roles, start = B.playerStart, far = h => Math.hypot(h.x - start.x, h.z - start.z) > T.civilian.homeMinDistanceFromStart;
    const seats = (B.seats || []).filter(far).sort(() => Math.random() - 0.5), spots = (B.spots || []).filter(far).sort(() => Math.random() - 0.5);
    for (const h of seats) { h.taken = false; h.pool = seats; h.kind = 'seat'; }
    for (const h of spots) { h.taken = false; h.pool = spots; }
    // shopkeepers and stallholders first, then whoever else is standing about
    spots.sort((a, b) => (b.kind === 'keeper') - (a.kind === 'keeper'));
    const homes = seats.slice(0, Math.round(count * R.sitting)).concat(spots.slice(0, Math.round(count * R.standing)));
    const nodes = Object.keys(B.walkNodes).filter(n => !B.noSpawnNodes.includes(n) && !B.policeRoute.slice(0, 1).includes(n)).sort(() => Math.random() - 0.5);
    for (let i = 0; i < count; i++) {
      const id = pick(speciesIds), species = speciesList.find(s => s.id === id);
      const at = nodes[i % nodes.length], node = B.walkNodes[at];
      const c = Object.assign(build(species, pick(T.civilian.clothingColours)), {
        species, state: 'walk', from: at, to: pick(node.next), facing: rand(0, Math.PI * 2), timer: 0, flopT: 0, shake: 0, route: null, n: i + 1, trust: Math.random(), wary: false
      });
      c.group.position.set(node.x, 0, node.z);
      scene.add(c.group);
      Perception.attach(c, T.civilian);
      list.push(c);
      if (i < homes.length) { c.home = homes[i]; c.home.taken = true; settle(c); }
    }
  }

  // creeped out: hurry to whichever nearby junction is furthest from where the otter called
  function leave(c) {
    if (c.home) { c.home.taken = false; c.home = null; }   // not coming back to that spot tonight
    const pos = c.group.position, here = Nav.nearestNode(pos.x, pos.z), from = c.leaveFrom;
    let best = here, bestD = -1;
    for (const id of [here].concat(B.walkNodes[here].next)) { const n = B.walkNodes[id], d = Math.hypot(n.x - from.x, n.z - from.z); if (d > bestD) { best = id; bestD = d; } }
    c.route = Nav.routeToNode(pos.x, pos.z, best);
    c.backTo = best; c.state = 'returning'; c.hurry = true; c.leaveFrom = null;
  }

  // go back to wandering: walk to the nearest junction, then carry on as before
  function goBack(c) {
    if (c.leaveFrom) return leave(c);
    c.hurry = false;
    if (c.home) { const t = c.home.stand || c.home, p = c.group.position; c.route = Nav.routeTo(p.x, p.z, t.x, t.z); c.state = 'returning'; return; }
    const pos = c.group.position, node = Nav.nearestNode(pos.x, pos.z);
    c.route = [{ x: B.walkNodes[node].x, z: B.walkNodes[node].z, node }];
    c.backTo = node;
    c.state = 'returning';
  }

  // Alerted: run to the nearest officer and tell them. The alarm is only raised when they get there,
  // so a witness can be stopped on the way. After telling, they leave the block.
  function alert(c, ev) {
    const pos = c.group.position;
    getUp(c);
    c.state = 'alerted';
    c.awareness = 1;
    c.alertPos = ev && !ev.player ? { x: ev.x, z: ev.z } : { x: Player.position.x, z: Player.position.z };
    if (ev && ev.body) ev.body.reported = true;
    if (ev && ev.stain) ev.stain.reported = true;
    c.why = ev ? ev.kind : 'unknown';
    c.alarmed = false; c.rerouteTimer = 0; c.route = null;
    Night.noteAlerted(c);
  }

  // The otter called out. Will this one come over? Returns 'coming', 'no', 'wary', or null if it's in no state to answer.
  function hearCall(c, x, z, heat) {
    if (!['walk', 'pause', 'idle', 'returning', 'look', 'checkout'].includes(c.state)) return null;
    const pos = c.group.position;
    getUp(c);
    const act = list => { c.reaction = pick(list); c.reactT = 0; };
    if (c.wary || c.awareness >= T.perception.suspiciousAt) {
      // creeped out: a start, then hurry off the other way
      act(T.call.waryReactions);
      c.state = 'look'; c.source = { x, z }; c.timer = T.call.notComingLookSeconds; c.leaveFrom = { x, z };
      return 'wary';
    }
    if (c.trust < T.call.ignoreBelow + heat * T.call.suspicionPerAlarm) { c.state = 'look'; c.source = { x, z }; c.timer = T.call.notComingLookSeconds; c.friendly = true; act(T.call.notComingReactions); return 'no'; }
    c.state = 'checkout'; c.source = { x, z, call: true }; c.friendly = true; act(T.call.comingReactions);
    c.followLeft = T.call.followSeconds; c.rerouteTimer = 0;
    c.route = Nav.routeTo(pos.x, pos.z, x, z);
    return 'coming';
  }

  // an unaware civilian notices something
  function react(c, ev) {
    const pos = c.group.position;
    getUp(c);
    c.friendly = false;
    if (ev.kind === 'stain') { c.state = 'investigate'; c.target = ev; c.route = Nav.routeTo(pos.x, pos.z, ev.x, ev.z); }
    else if (ev.kind === 'noise' && ev.pull) { c.state = 'checkout'; c.source = ev; c.route = Nav.routeTo(pos.x, pos.z, ev.x, ev.z); }
    else if (ev.kind === 'noise') { c.state = 'look'; c.source = ev; c.timer = T.civilian.lookSeconds; }
    else { c.state = 'suspicious'; c.source = ev; }
  }

  function update(dt) {
    routeLines.visible = Debug.visible;
    const cv = T.civilian, turnSpeed = cv.turnSpeedDegPerSec;
    for (const c of list) {
      const pos = c.group.position;
      const frozen = Debug.freezeAI && UP.includes(c.state) && c.state !== 'grabbed';

      if (!frozen && SENSING.includes(c.state)) {
        const ev = Perception.sense(c, dt);
        if (c.awareness >= 1) alert(c, ev);
        else if (ev && (c.state === 'walk' || c.state === 'pause' || c.state === 'idle' || c.state === 'returning' || c.state === 'look' || c.state === 'checkout')) {
          if (!((c.state === 'look' || c.state === 'checkout') && ev.kind === 'noise' && !ev.pull) && !(c.state === 'checkout' && ev.kind === 'noise' && ev.x === c.source.x && ev.z === c.source.z)) react(c, ev);
        } else if (ev && c.state === 'suspicious') c.source = ev;
      }

      if (c.seated && !['idle', 'grabbed', 'stunned', 'body', 'carried', 'stored', 'stashed'].includes(c.state)) getUp(c);
      if (c.state === 'carried' || c.state === 'stored') c.seated = false;

      if (frozen) { /* stand still */ }
      else if (c.state === 'idle') {
        // sitting on a bench or standing at a counter, glancing about now and then
        const h = c.home;
        pos.y = h.y || 0;
        c.facing = h.facingDeg * Math.PI / 180 + Math.sin(performance.now() / 1000 * cv.idleLookSpeed + c.n * 1.7) * cv.idleLookDeg * Math.PI / 180;
        c.homeTimer -= dt;
        if (c.homeTimer <= 0) moveOn(c);
      } else if (c.state === 'walk') {
        const target = B.walkNodes[c.to], dx = target.x - pos.x, dz = target.z - pos.z, dist = Math.hypot(dx, dz);
        Nav.turn(c, Math.atan2(dx, dz), dt, turnSpeed);
        const step = cv.walkSpeed * dt;
        if (dist <= step) {
          pos.x = target.x; pos.z = target.z;
          const options = target.next.filter(n => n !== c.from);
          c.from = c.to;
          c.to = pick(options.length ? options : target.next);
          if (target.poi && Math.random() < cv.pauseChance) { c.state = 'pause'; c.timer = rand(cv.pauseSeconds[0], cv.pauseSeconds[1]); c.lookFrom = c.facing; }
        } else { pos.x += dx / dist * step; pos.z += dz / dist * step; }
        pos.y = Math.abs(Math.sin(performance.now() / 130 + c.n)) * 0.04;   // a little bobbing walk
      } else if (c.state === 'pause') {
        c.timer -= dt;
        c.facing = c.lookFrom + Math.sin(c.timer * 1.3) * 0.7;   // looking about
        pos.y = 0;
        if (c.timer <= 0) c.state = 'walk';
      } else if (c.state === 'suspicious') {
        // stop and stare at whatever it is, until sure (alerted) or it stops mattering
        pos.y = 0;
        const s = c.source.player && Perception.playerVisible(c) ? Player.position : c.source;
        Nav.faceTo(c, s.x, s.z, dt, turnSpeed);
        if (c.awareness <= 0.02) goBack(c);
      } else if (c.state === 'look') {
        pos.y = 0;
        Nav.faceTo(c, c.source.x, c.source.z, dt, turnSpeed);
        c.timer -= dt;
        if (c.timer <= 0) goBack(c);
      } else if (c.state === 'checkout') {
        // wander over to see what that noise was, have a look, then go back
        pos.y = 0;
        const called = c.source.call, near = called ? T.call.stopShortDistance : 0.9;
        if (called && c.followLeft > 0) {
          // called over: tag along after the otter for a while, wherever it goes, unless it vanishes or gets too far ahead
          c.followLeft -= dt; c.rerouteTimer -= dt;
          const pp = Player.position, gap = Math.hypot(pp.x - pos.x, pp.z - pos.z);
          if (Player.hidden || gap > T.call.followGiveUpDistance) c.followLeft = 0;
          else {
            if (c.rerouteTimer <= 0) { c.rerouteTimer = T.call.followRerouteSeconds; c.source.x = pp.x; c.source.z = pp.z; c.route = Nav.routeTo(pos.x, pos.z, pp.x, pp.z); }
            if (gap > near) Nav.follow(c, dt, T.call.followSpeed, turnSpeed); else Nav.faceTo(c, pp.x, pp.z, dt, turnSpeed);
          }
        } else if (Nav.follow(c, dt, called ? T.call.walkSpeed : cv.investigateSpeed, turnSpeed) || Math.hypot(pos.x - c.source.x, pos.z - c.source.z) < near) { c.route = null; c.state = 'look'; c.timer = T.call.checkSeconds; }
      } else if (c.state === 'investigate') {
        // walk over to the stain. Getting there settles it.
        const there = Nav.follow(c, dt, cv.investigateSpeed, turnSpeed) || Math.hypot(pos.x - c.target.x, pos.z - c.target.z) < 1.1;
        if (c.target.stain && c.target.stain.gone) { c.awareness = 0; goBack(c); }   // it's been cleaned up: nothing to see
        else if (there) alert(c, c.target);
      } else if (c.state === 'returning') {
        if (Nav.follow(c, dt, c.hurry ? T.call.leaveSpeed : cv.walkSpeed, turnSpeed)) { if (c.home) { settle(c); continue; } c.hurry = false; c.from = c.backTo; c.to = pick(B.walkNodes[c.backTo].next); c.state = 'walk'; }
      } else if (c.state === 'alerted') {
        pos.y = Math.abs(Math.sin(performance.now() / 70 + c.n)) * 0.09;   // a panicky run
        if (!c.alarmed) {
          // head for the nearest officer, who keeps moving, so keep re-aiming
          let cop = null, best = Infinity;
          for (const o of Police.all) { const d = Math.hypot(o.group.position.x - pos.x, o.group.position.z - pos.z); if (d < best) { best = d; cop = o; } }
          c.rerouteTimer -= dt;
          if (cop && (c.rerouteTimer <= 0 || !c.route)) { c.rerouteTimer = cv.tellRerouteSeconds; c.route = Nav.routeTo(pos.x, pos.z, cop.group.position.x, cop.group.position.z); }
          if (!cop || best < cv.tellPoliceDistance) {
            c.alarmed = true;
            Night.alarm(c.alertPos, 'A ' + c.species.name.toLowerCase() + ' told the police');
            c.route = Nav.routeToNode(pos.x, pos.z, Nav.closestOf(pos.x, pos.z, B.exitNodes));
          } else if (c.route) Nav.follow(c, dt, cv.fleeSpeed, turnSpeed * 2);
        } else if (Nav.follow(c, dt, cv.fleeSpeed, turnSpeed * 2)) { c.state = 'gone'; c.group.visible = false; }
      } else if (c.state === 'grabbed') {
        c.shake += dt * 60;
        c.group.rotation.z = Math.sin(c.shake) * 0.06;   // a startled shiver
      } else if (c.state === 'stunned') {
        c.timer -= dt;
        if (c.timer <= 0) { if (c.wasAlerted) { c.state = 'alerted'; } else goBack(c); }
      } else if (c.state === 'body') {
        // flop over and bounce to a stop
        c.flopT += dt;
        const tilt = Math.PI / 2 * (1 - Math.abs(Math.cos(c.flopT * 9)) * Math.exp(-c.flopT * 5));
        c.group.rotation.x = tilt;
        pos.y = Math.sin(tilt) * cv.radius + (c.seated ? c.seatY + 0.2 : 0);
      } else if (c.state === 'carried') {
        // lying across the otter's outstretched arms
        const yaw = Player.facing + Math.PI / 2;
        c.facing = yaw;
        c.group.rotation.x = Math.PI / 2;
        const fwd = T.carry.carryForward, fx = Math.sin(Player.facing), fz = Math.cos(Player.facing);
        pos.set(Player.position.x + fx * fwd - Math.sin(yaw) * cv.height / 2, T.carry.carryHeight + Player.bob, Player.position.z + fz * fwd - Math.cos(yaw) * cv.height / 2);
      }
      if (c.state !== 'grabbed') c.group.rotation.z = 0;
      c.group.rotation.y = c.facing;
      // a little reaction to being called: hop, spin, shake the head, shiver...
      if (c.reaction && UP.includes(c.state) && c.state !== 'grabbed') {
        c.reactT += dt / T.call.reactionSeconds;
        const k = Math.min(1, c.reactT), arc = Math.sin(k * Math.PI), g = c.group;
        const base = c.seated ? c.seatY : 0;
        pos.y = base;
        if (c.reaction === 'hop') pos.y = base + arc * 0.35;
        else if (c.reaction === 'bounce') pos.y = base + Math.abs(Math.sin(k * Math.PI * 3)) * 0.16;
        else if (c.reaction === 'spin') { g.rotation.y += k * Math.PI * 2; pos.y = base + arc * 0.12; }
        else if (c.reaction === 'shake') g.rotation.y += Math.sin(k * Math.PI * 5) * 0.45 * (1 - k);
        else if (c.reaction === 'turnaway') g.rotation.y += arc * 1.3;
        else if (c.reaction === 'shrug') { g.scale.y = 1 - arc * 0.12; g.rotation.z = Math.sin(k * Math.PI * 2) * 0.1; }
        else if (c.reaction === 'startle') { pos.y = base + Math.sin(Math.min(1, k * 2.5) * Math.PI) * 0.3; g.rotation.x = -arc * 0.25; }
        else if (c.reaction === 'shiver') g.rotation.z = Math.sin(k * 60) * 0.08 * (1 - k);
        else if (c.reaction === 'backaway') { g.rotation.x = -arc * 0.3; pos.x -= Math.sin(c.facing) * dt * 0.8 * (1 - k); pos.z -= Math.cos(c.facing) * dt * 0.8 * (1 - k); }
        if (k >= 1) { c.reaction = null; g.scale.y = 1; g.rotation.x = 0; pos.y = base; }
      }

      const mode = !UP.includes(c.state) || c.state === 'grabbed' || c.state === 'stunned' ? 'off'
        : c.state === 'alerted' ? 'alert'
        : c.awareness >= T.perception.suspiciousAt || c.state === 'suspicious' || (!c.friendly && (c.state === 'investigate' || c.state === 'look' || c.state === 'checkout')) || c.state === 'investigate' ? 'suspicious' : 'calm';
      if (c.awareness >= T.perception.suspiciousAt) { c.wary = true; c.friendly = false; }   // once suspicious of you, no longer trusting tonight
      if (c.state === 'walk' || c.state === 'pause' || c.state === 'idle') c.friendly = false;
      Perception.draw(c, mode);
      if (UP.includes(c.state)) Debug.line(c.species.name.toLowerCase() + ' ' + c.n, c.awareness.toFixed(2) + ' ' + c.state);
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

  const grab = c => { if (UP.includes(c.state) && c.state !== 'grabbed') { c.wasAlerted = c.state === 'alerted'; c.state = 'grabbed'; if (!c.seated) c.group.position.y = 0; } };
  const release = c => { if (c.state === 'grabbed') { c.state = 'stunned'; c.timer = T.take.releasedStunSeconds; } };
  function knockOut(c) {
    c.state = 'body'; c.flopT = 0; c.reported = false;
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
  const stash = c => { c.state = 'stashed'; c.group.visible = false; };
  const unstash = c => { c.state = 'carried'; c.group.visible = true; };

  return {
    create, setBlock, spawn, update, model: build, clear, nearest, isBehind, grab, release, knockOut, pickUp, dropAt, store, stash, unstash, hearCall,
    takeable: UP,
    count: state => list.filter(c => !state || c.state === state).length,
    get all() { return list; },
    alive: () => list.filter(c => UP.includes(c.state)).length
  };
})();
