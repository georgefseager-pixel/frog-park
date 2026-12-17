// Perception: the one sensing system that civilians and police share.
// Each of them has a vision cone, a hearing radius and an awareness meter from 0 to 1.
// Seeing something suspicious fills the meter (faster when closer, instantly for a take in view);
// seeing nothing lets it drain. This file also draws the cones and the ? and ! icons.
const Perception = (() => {
  let scene, T, P, clock = 0, lastTake = -99, noises = [], rings = [];
  const icons = {};

  function iconTexture(ch, colour) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#141A30'; g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = colour; g.beginPath(); g.arc(48, 48, 37, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#141A30'; g.font = 'bold 62px Trebuchet MS, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, 48, 52);
    return new THREE.CanvasTexture(c);
  }

  function create(scene_, tuning) {
    scene = scene_; T = tuning; P = T.perception;
    icons.q = iconTexture('?', T.palette.butter);
    icons.x = iconTexture('!', T.palette.alertRed);
  }

  // Give someone senses. v: { visionRange, visionAngleDeg, hearingRadius, height }
  function attach(agent, v) {
    agent.awareness = 0;
    agent.vision = { range: v.visionRange, half: v.visionAngleDeg * Math.PI / 360 };
    agent.hearing = v.hearingRadius;
    agent.known = new Set();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((P.coneSegments + 2) * 3), 3));
    const idx = [];
    for (let i = 1; i <= P.coneSegments; i++) idx.push(0, i + 1, i);
    geo.setIndex(idx);
    agent.cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: T.palette.cream, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
    agent.cone.frustumCulled = false;
    agent.cone.renderOrder = 2;
    agent.icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: icons.q, depthTest: false, transparent: true }));
    agent.icon.renderOrder = 10;
    agent.icon.visible = false;
    agent.iconHeight = v.height + 0.75;
    scene.add(agent.cone, agent.icon);
  }
  function detach(agent) {
    if (agent.cone) { agent.cone.geometry.dispose(); agent.cone.material.dispose(); }
    if (agent.icon) agent.icon.material.dispose();   // (the icon pictures and sprite shape are shared, so they stay)
    scene.remove(agent.cone, agent.icon);
  }

  function canSee(agent, x, z, range) {
    const pos = agent.group.position, dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz);
    if (d > (range || agent.vision.range)) return false;
    if (d > 0.3) {
      let a = Math.abs(Math.atan2(dx, dz) - agent.facing) % (Math.PI * 2);
      if (a > Math.PI) a = Math.PI * 2 - a;
      if (a > agent.vision.half) return false;
    }
    return !World.blocked(pos.x, pos.z, x, z, 0, true);
  }
  // Can this one see the player? A hidden player can't be seen, unless a chasing officer watched them hide.
  function playerVisible(agent) {
    if (Player.hidden && !Player.hideSeen) return false;
    return canSee(agent, Player.position.x, Player.position.z);
  }
  // An officer in a chase looks all round, and a bit further.
  function chaseSees(agent) {
    if (Player.hidden && !Player.hideSeen) return false;
    const pos = agent.group.position, x = Player.position.x, z = Player.position.z;
    if (Math.hypot(x - pos.x, z - pos.z) > agent.vision.range * T.police.chaseSightMultiplier) return false;
    return !World.blocked(pos.x, pos.z, x, z, 0, true);
  }

  // One frame of sensing. Updates agent.awareness and returns the most important thing noticed:
  // { kind: 'take' | 'carry' | 'dash' | 'body' | 'stain' | 'noise', x, z, player: true if it's the player }
  function sense(agent, dt) {
    const pos = agent.group.position;
    const closeness = d => Math.max(0.5, Math.min(1.5, 1.5 - d / agent.vision.range));
    let ev = null, rate = 0;

    if (playerVisible(agent)) {
      const x = Player.position.x, z = Player.position.z, d = Math.hypot(x - pos.x, z - pos.z);
      if (Actions.taking || clock - lastTake < P.takeSeenSeconds) { agent.awareness = 1; ev = { kind: 'take', player: true, x, z }; }
      else if (Player.carrying) { rate = closeness(d) / P.carryFillSeconds; ev = { kind: 'carry', player: true, x, z }; }
      else if (Actions.cleaning) { rate = closeness(d) / P.cleanFillSeconds; ev = { kind: 'clean', player: true, x, z }; }
      else if (Player.dashing && d < P.dashSuspicionRange) { rate = closeness(d) / P.dashFillSeconds; ev = { kind: 'dash', player: true, x, z }; }
    }
    if (!ev) for (const b of Civilians.all) {
      if (b.state !== 'body' || b.reported || b === agent) continue;
      const bp = b.group.position;
      if (!canSee(agent, bp.x, bp.z)) continue;
      rate = closeness(Math.hypot(bp.x - pos.x, bp.z - pos.z)) / P.bodyFillSeconds;
      ev = { kind: 'body', x: bp.x, z: bp.z, body: b };
      break;
    }
    if (!ev) for (const s of Effects.stains) {
      if (s.reported || agent.known.has(s) || !canSee(agent, s.x, s.z, P.stainSightRange)) continue;
      agent.known.add(s);
      agent.awareness = Math.max(agent.awareness, P.stainAwareness);
      ev = { kind: 'stain', x: s.x, z: s.z, stain: s };
      break;
    }
    if (!ev) for (const n of noises) {
      const d = Math.hypot(n.x - pos.x, n.z - pos.z);
      if (d > n.radius || d > agent.hearing) continue;
      agent.awareness = Math.max(agent.awareness, P.noiseAwareness);
      ev = { kind: 'noise', x: n.x, z: n.z, pull: n.pull };
      break;
    }
    if (rate > 0) agent.awareness = Math.min(1, agent.awareness + rate * dt);
    else if (!ev) agent.awareness = Math.max(0, agent.awareness - P.decayPerSecond * (Player.hidden ? P.hiddenDecayMultiplier : 1) * dt);
    return ev;
  }

  // A noise at a spot. Anyone within the radius (and within their own hearing) notices.
  // pull: worth walking over to look at (a thrown can), not just turning toward.
  function noise(x, z, radius, pull) {
    noises.push({ x, z, radius, pull: !!pull });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: T.palette.sky, transparent: true, opacity: 0.5, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.07, z);
    ring.userData = { radius, age: 0 };
    scene.add(ring);
    rings.push(ring);
  }
  const noteTake = () => { lastTake = clock; };

  // Draw the cone (cut off by walls) and the icon. mode: 'calm', 'suspicious', 'alert' or 'off'.
  function draw(agent, mode) {
    agent.cone.visible = mode !== 'off';
    agent.icon.visible = mode === 'suspicious' || mode === 'alert';
    if (mode === 'off') return;
    const pos = agent.group.position, arr = agent.cone.geometry.attributes.position.array, n = P.coneSegments;
    arr[0] = pos.x; arr[1] = 0.06; arr[2] = pos.z;
    for (let i = 0; i <= n; i++) {
      const a = agent.facing - agent.vision.half + agent.vision.half * 2 * i / n, dx = Math.sin(a), dz = Math.cos(a);
      const d = World.rayDistance(pos.x, pos.z, dx, dz, agent.vision.range);
      arr[(i + 1) * 3] = pos.x + dx * d; arr[(i + 1) * 3 + 1] = 0.06; arr[(i + 1) * 3 + 2] = pos.z + dz * d;
    }
    agent.cone.geometry.attributes.position.needsUpdate = true;
    const m = agent.cone.material;
    m.color.set(mode === 'alert' ? T.palette.alertRed : mode === 'suspicious' ? T.palette.butter : T.palette.cream);
    m.opacity = mode === 'alert' ? 0.3 : mode === 'suspicious' ? 0.14 + agent.awareness * 0.16 : 0.15;
    if (agent.icon.visible) {
      agent.icon.material.map = mode === 'alert' ? icons.x : icons.q;
      const size = mode === 'alert' ? 0.95 : 0.55 + agent.awareness * 0.4;
      agent.icon.scale.set(size, size, 1);
      agent.icon.position.set(pos.x, agent.iconHeight, pos.z);
    }
  }

  function update(dt) {
    clock += dt;
    for (const r of rings) {
      r.userData.age += dt;
      const k = Math.min(1, r.userData.age / 0.5);
      r.scale.setScalar(Math.max(0.01, r.userData.radius * k));
      r.material.opacity = 0.5 * (1 - k);
      if (k >= 1) scene.remove(r);
    }
    rings = rings.filter(r => r.userData.age < 0.5);
  }
  const endFrame = () => { noises = []; };
  function reset() { for (const r of rings) scene.remove(r); rings = []; noises = []; lastTake = -99; }

  return { create, attach, detach, canSee, playerVisible, chaseSees, sense, noise, noteTake, draw, update, endFrame, reset };
})();
