// Things to do: ride bikes and trolleys, hang off buses, Evie the dachshund, cash machines, football, hats, the warden, and the to-do list.
import * as THREE from 'three';
import { Builder, C, centroid, polyArea, pointInPoly } from './geo.js';
import { sfx, ambience } from './sfx.js';
import { createInside } from './inside.js';
import { createSecrets } from './secrets.js';

const TODO = [
  ['bike', 'Ride a Lime bike'], ['bell', 'Ring your bell at someone'], ['trolley', 'Go for a spin in a trolley'],
  ['surf', 'Bus surf for 8 seconds'], ['hang', 'Hang off the side of a bus'], ['cone', 'Wear a traffic cone'],
  ['goal', 'Score a goal on Haven Green'], ['cash', 'Empty a cash machine'], ['dog', 'Get carried off by Evie the dachshund'],
  ['strike', 'Strike! Bowl over 3 of a bus queue'], ['bounce', 'Trampoline off a bus shelter'], ['pigeons', 'Scatter every flock of pigeons'],
  ['church', 'Get up on the church'], ['warden', 'Flatten the warden'], ['jam', 'Cause a traffic jam'], ['alarm', 'Set off a car alarm'],
  ['hit', 'Get hit by a bus'], ['crash', 'Make a driver swerve and crash'], ['roofs', 'Bounce across 3 car roofs'],
  ['train', 'Get hit by a train'], ['trainsurf', 'Ride on the roof of a train'], ['fare', 'Jump the ticket barriers'], ['coffee', 'Get to Puccino\'s on the platform'],
  ['pints', 'Smash 6 pints in the Shanakee'], ['beans', 'Topple the beans in Sainsbury\'s'], ['bagging', 'Be an unexpected item in the bagging area'], ['domino', 'Domino the bookcases in Waterstones'],
  ['queue', 'Push in at the front of the Blank Street queue'], ['zap', 'Touch the live rail on the Underground tracks'], ['sausage', 'Knock 5 sausage rolls on the floor in Greggs'], ['jackpot', 'Win big at Ladbrokes'], ['balloons', 'Pop 5 balloons in Card Factory'], ['mcd', 'Send the McDonald\'s tray tower flying'], ['escape', 'Wriggle out of the warden\'s arms'], ['crack', 'Crack a shop window'], ['carrots', 'Find the 6 carrots hidden on the rooftops'], ['trainhang', 'Hang off a moving train'], ['busker', 'Silence the busker'], ['aww', 'Get your photo taken'], ['gap', 'Mind the gap (don\'t)'], ['chaos', 'Reach 1000 chaos'],
];
const BANKS = /bank|lloyds|hsbc|barclays|santander|nationwide|halifax|natwest|building society|tsb/i;
const RIDES = { lime: { speed: 11.5, accel: 1.6, turn: 2.8, sit: 0.72, wobble: 1, label: 'RIDE' }, trolley: { speed: 8, accel: 0.9, turn: 1.8, sit: 0.42, label: 'GET IN' } };

export function createFun({ scene, RAPIER, physics, world, life, player, rae, hud, toast, fx, buffs, onRespawn }) {
  const fun = {};
  // ------------------------------------------------------------ the live rails on the Underground tracks
  let zapCool = 0, singe = 0;
  const arcGeo = new THREE.BufferGeometry(); arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 3 * 7), 3));
  const arcs = new THREE.LineSegments(arcGeo, new THREE.LineBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.95 })); arcs.visible = false; arcs.frustumCulled = false; scene.add(arcs);
  const raeMat = rae.mesh && rae.mesh.material;
  const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;inset:0;background:#cfe6ff;opacity:0;pointer-events:none;transition:opacity .08s;mix-blend-mode:screen'; document.body.appendChild(flashEl);
  function liveRailNear(x, y, r) {
    let best = null;
    for (const s of world.liveRails || []) {
      if (Math.min(s[0], s[2]) - r > x || Math.max(s[0], s[2]) + r < x || Math.min(s[1], s[3]) - r > y || Math.max(s[1], s[3]) + r < y) continue;
      const dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (L2 || 1)));
      const px = s[0] + dx * t, py = s[1] + dy * t, d = Math.hypot(x - px, y - py); if (d < r && (!best || d < best.d)) best = { d, x: px, y: py };
    }
    return best;
  }
  function drawArcs(from, to) {      // three crackling bolts from the rail up into her
    const a = arcGeo.attributes.position.array; let k = 0;
    for (let b = 0; b < 3; b++) { let px = from.x + (Math.random() - 0.5) * 0.3, py = from.y, pz = from.z + (Math.random() - 0.5) * 0.3;
      for (let i = 1; i <= 7; i++) { const f = i / 7, j = i === 7 ? 0 : 0.12; const nx = from.x + (to.x - from.x) * f + (Math.random() - 0.5) * j * 2, ny = from.y + (to.y - from.y) * f + (Math.random() - 0.5) * j, nz = from.z + (to.z - from.z) * f + (Math.random() - 0.5) * j * 2;
        a[k++] = px; a[k++] = py; a[k++] = pz; a[k++] = nx; a[k++] = ny; a[k++] = nz; px = nx; py = ny; pz = nz; } }
    arcGeo.attributes.position.needsUpdate = true; arcs.visible = true;
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const CENTRE = 0.38;       // Rae's middle above her feet
  let time = 0, tick = 0;

  // ------------------------------------------------------------ to-do list
  let done;
  try { done = new Set(JSON.parse(localStorage.getItem('rae-todo') || '[]')); } catch { done = new Set(); }
  const listBtn = document.createElement('button'); listBtn.id = 'todoBtn';
  const panel = document.createElement('div'); panel.id = 'todo';
  hud.append(listBtn, panel);
  function drawList() {
    listBtn.textContent = `✔ ${done.size}/${TODO.length}`;
    panel.innerHTML = '<b>Things to do in Ealing</b>' + TODO.map(([id, text]) => `<div class="${done.has(id) ? 'done' : ''}">${done.has(id) ? '✔' : '○'} ${text}</div>`).join('') + '<small>tap to close</small>';
  }
  listBtn.addEventListener('click', () => panel.classList.toggle('open'));
  panel.addEventListener('click', () => panel.classList.remove('open'));
  drawList();
  function complete(id) {
    if (done.has(id)) return;
    done.add(id);
    try { localStorage.setItem('rae-todo', JSON.stringify([...done])); } catch { /* private mode */ }
    drawList();
    toast('✔ ' + TODO.find(t => t[0] === id)[1] + `  (${done.size}/${TODO.length})`);
    sfx('done'); life.score(100, 'to-do');
    fx.burst('confetti', v.copy(player.pos).setY(player.pos.y + 0.9), 46, null, 1.2);
    for (const [elId, cls] of [['toast', 'win'], ['todoBtn', 'bump']]) { const el = document.getElementById(elId); if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_' + cls]); el['_' + cls] = setTimeout(() => el.classList.remove(cls), 3000); } }
  }
  fun.complete = complete; fun.done = done;

  // ------------------------------------------------------------ the action button
  const actBtn = document.createElement('button'); actBtn.id = 'act'; hud.append(actBtn);
  let actPressed = false, offer = null;
  actBtn.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); actPressed = true; });
  addEventListener('keydown', ev => { if (ev.code === 'KeyE' && !ev.repeat) actPressed = true; });
  const setOffer = o => { offer = o; actBtn.textContent = o ? o.label : ''; actBtn.style.display = o ? 'block' : 'none'; };
  setOffer(null);

  // ------------------------------------------------------------ riding
  let mount = null, lean = 0, tips = {};
  const tip = (id, text) => { if (!tips[id]) { tips[id] = 1; toast(text); } };
  function mountProp(prop) {
    const r = RIDES[prop.ride];
    prop.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
    prop.body.collider(0).setEnabled(false);
    mount = { prop, r };
    player.mount(r);
    sfx('pop');
    if (prop.ride === 'lime') { complete('bike'); tip('lime', 'Unlocked with someone else\'s account. Tap = bell'); } else { complete('trolley'); tip('trolley', 'Wheeee'); }
  }
  function releaseMount(vel) {
    if (!mount) return;
    const { prop } = mount, m = prop.mesh;
    prop.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    prop.body.setTranslation({ x: m.position.x, y: m.position.y + 0.05, z: m.position.z }, true);
    prop.body.setRotation({ x: m.quaternion.x, y: m.quaternion.y, z: m.quaternion.z, w: m.quaternion.w }, true);
    prop.body.collider(0).setEnabled(true);
    prop.body.setLinvel({ x: vel.x, y: 0.5, z: vel.z }, true);
    prop.body.setAngvel({ x: (Math.random() - 0.5) * 2, y: 0, z: (Math.random() - 0.5) * 2 }, true);
    prop.body.wakeUp(); prop.scored = true;
    mount = null;
  }
  player.onLaunch = () => releaseMount(player.vel);
  player.onCrash = () => {
    const sp = Math.max(4, player.rideSpeed);
    v.set(Math.sin(player.yaw) * sp * 0.8, 5 + sp * 0.25, Math.cos(player.yaw) * sp * 0.8);
    releaseMount(v2.set(v.x * 0.4, 0, v.z * 0.4));
    player.toss(v);
    sfx('clatter'); sfx('squeak'); life.score(15, 'crash');
  };
  player.onBell = () => {
    if (!mount) return;
    if (mount.prop.ride === 'lime') {
      sfx('bell');
      const n = life.people.filter(p => p.state !== 'down' && Math.hypot(p.x - player.pos.x, p.y + player.pos.z) < 6).length;
      life.scare(player.pos.x, -player.pos.z, 6, 0.9);
      if (n) complete('bell');
    } else sfx('clatter');
  };
  // anything with a kinematic body that she is stood on carries her along
  player.platform = body => { const veh = life.vehicleOf(body); return veh ? veh.vel : null; };

  // ------------------------------------------------------------ held: hanging off a bus, or in the dog's mouth
  let held = null;
  function hangOn(veh) {
    const rx = player.pos.x - veh.pos.x, rz = player.pos.z - veh.pos.z;
    let f = rx * veh.dir.x + rz * veh.dir.z, s = rx * -veh.dir.z + rz * veh.dir.x;
    if (veh.train) { s = Math.sign(s || 1) * (veh.W / 2 + 0.22); f = Math.max(-veh.L / 2 + 1, Math.min(veh.L / 2 - 1, f)); }
    else if (Math.abs(f) / (veh.L / 2) > Math.abs(s) / (veh.W / 2)) { f = Math.sign(f) * (veh.L / 2 + 0.24); s = Math.max(-veh.W / 2 + 0.3, Math.min(veh.W / 2 - 0.3, s)); }
    else { s = Math.sign(s) * (veh.W / 2 + 0.24); f = Math.max(-veh.L / 2 + 0.4, Math.min(veh.L / 2 - 0.4, f)); }
    held = { by: 'bus', veh, f, s, t: 0 };
    player.setMode('held'); sfx('pop');
    tip('hang', 'Tap to let go');
  }
  function letGo(vel) { held = null; player.hang = null; player.toss(vel, 5); sfx('boing', 0.3); }

  // ------------------------------------------------------------ hat
  let hat = null;
  function wearCone(prop) {
    if (hat) return;
    prop.body.setTranslation({ x: 9999, y: -60, z: 9999 }, true); prop.body.sleep(); prop.mesh.position.set(9999, -60, 9999);
    const b = new Builder();
    b.box(0, 0, 0, 0.42, 0.04, 0.42, C('#ff6a13')); b.cyl(0, 0.01, 0, 0.17, 0.03, 0.62, C('#ff6a13'), 10); b.cyl(0, 0.23, 0, 0.115, 0.085, 0.14, C('#f4f4f4'), 10, false);
    hat = b.mesh(mat); hat.castShadow = true;
    hat.position.set(0, 0.3, 0.01); hat.rotation.z = 0.12; hat.scale.setScalar(0.62);
    rae.head.add(hat);
    complete('cone'); sfx('pop');
  }

  // ------------------------------------------------------------ cash machines
  const atms = [], NOTES = 70, notes = [];
  {
    const b = new Builder();
    b.box(0, 0, 0, 0.75, 1.1, 0.14, C('#9aa1a8')); b.box(0, 0.22, 0.075, 0.42, 0.32, 0.02, C('#2b6fd6')); b.box(0, -0.1, 0.075, 0.36, 0.05, 0.02, C('#1c1c1c')); b.box(0, -0.28, 0.08, 0.3, 0.2, 0.03, C('#c9ced2')); b.box(0, 0.48, 0.075, 0.6, 0.1, 0.02, C('#1f8a3b'));
    const geo = b.geometry();
    for (const sgn of world.signs || []) {
      if (atms.length >= 7 || !BANKS.test(sgn.poi.n)) continue;
      const { e: ed, len, at, w } = sgn, dx = (ed.c[0] - ed.a[0]) / len, dy = (ed.c[1] - ed.a[1]) / len, nx = dy, ny = -dx;
      let s = at + w / 2 + 0.7; if (s > len - 0.5) s = at - w / 2 - 0.7; if (s < 0.5) continue;
      const x = ed.a[0] + dx * s + nx * 0.1, y = ed.a[1] + dy * s + ny * 0.1;
      const m = new THREE.Mesh(geo, mat); m.position.set(x, 1.2, -y); m.rotation.y = Math.atan2(nx, -ny); scene.add(m);
      atms.push({ x, z: -y, nx, nz: -ny, cool: 0, name: sgn.poi.n });
    }
    fun.atms = atms;
  }
  const noteMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0x8a5cc2, side: THREE.DoubleSide }), NOTES);
  noteMesh.frustumCulled = false; noteMesh.count = 0; scene.add(noteMesh);
  const m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  function payOut(a) {
    a.cool = 25; fx.burst('coin', v2.set(a.x, 1.2, a.z), 16); fx.burst('confetti', v2, 18);
    for (let i = 0; i < 40; i++) {
      if (notes.length >= NOTES) notes.shift();
      const sp = 2 + Math.random() * 4, an = (Math.random() - 0.5) * 2;
      notes.push({ x: a.x + a.nx * 0.2, y: 1.1, z: a.z + a.nz * 0.2, vx: (a.nx * Math.cos(an) - a.nz * Math.sin(an)) * sp, vy: 2 + Math.random() * 5, vz: (a.nz * Math.cos(an) + a.nx * Math.sin(an)) * sp, t: Math.random() * 6, life: 14 });
    }
    sfx('cash'); setTimeout(() => sfx('alarm'), 500);
    life.attract(a.x + a.nx * 2.5, -(a.z + a.nz * 2.5), 24, 'Free money!');
    life.score(60, 'cash'); complete('cash');
    toast('Please take your cash');
  }

  // ------------------------------------------------------------ Haven Green: football, and Evie
  const green = (world.parks || []).filter(p => Math.abs(polyArea(p.p)) > 3000).sort((a, b) => Math.abs(polyArea(b.p)) - Math.abs(polyArea(a.p)))[0];
  const balls = [], goals = [];
  let dog = null, pitch = null;
  if (green) {
    const ctr = centroid(green.p);
    const clear = (x, y, r) => pointInPoly(x, y, green.p) && !world.onRoad(x, y, 2) && !world.trees.some(t => Math.hypot(t[0] - x, t[1] - y) < r);
    // find a clear bit of grass for a kickabout
    for (let i = 0; i < 60 && !pitch; i++) {
      const x = ctr[0] + ((i * 37) % 90 - 45), y = ctr[1] + ((i * 53) % 70 - 35);
      if (clear(x - 11, y, 4) && clear(x + 11, y, 4) && clear(x, y, 3)) pitch = [x, y];
    }
    if (pitch) {
      const white = C('#f4f4f4');
      for (const side of [-1, 1]) {
        const gx = pitch[0] + side * 11, b = new Builder();
        for (const o of [-1.8, 1.8]) { b.cyl(gx, 0, -(pitch[1] + o), 0.06, 0.06, 2, white, 8); b.box(gx + side * 0.6, 1, -(pitch[1] + o), 1.2, 0.04, 0.04, white); }
        b.box(gx, 2, -pitch[1], 0.12, 0.12, 3.72, white); b.box(gx + side * 1.2, 1, -pitch[1], 0.04, 2, 3.6, C('#dfe6e9'));
        const m = b.mesh(mat); m.castShadow = true; scene.add(m);
        for (const o of [-1.8, 1.8]) physics.createCollider(RAPIER.ColliderDesc.cylinder(1, 0.07).setTranslation(gx, 1, -(pitch[1] + o)).setRestitution(0.6));
        physics.createCollider(RAPIER.ColliderDesc.cuboid(0.06, 0.06, 1.86).setTranslation(gx, 2, -pitch[1]));
        physics.createCollider(RAPIER.ColliderDesc.cuboid(0.05, 1, 1.8).setTranslation(gx + side * 1.2, 1, -pitch[1]).setRestitution(0.1));
        goals.push({ x: gx, z: -pitch[1], side });
      }
      for (let i = 0; i < 3; i++) {
        const p = life.addProp('ball', b => { b.blob(0, 0, 0, 0.22, 0.22, 0.22, C('#f6f6f6'), 10, 7); for (const [x, y, z] of [[0, 0.2, 0], [0, -0.2, 0], [0.2, 0, 0], [-0.2, 0, 0], [0, 0, 0.2], [0, 0, -0.2]]) b.blob(x, y, z, 0.07, 0.07, 0.07, C('#1c1c1c'), 6, 4); },
          RAPIER.ColliderDesc.ball(0.22), pitch[0] + (i - 1) * 2.5, pitch[1] + (i % 2) * 2 - 1, 0.23, 0, { density: 7, restitution: 0.75, friction: 0.6, points: 5, name: 'football' });
        p.body.setAngularDamping(0.6); p.body.setLinearDamping(0.15);
        p.home = [pitch[0] + (i - 1) * 2.5, pitch[1] + (i % 2) * 2 - 1]; p.last = 0; p.reset = 0;
        balls.push(p);
      }
    }
    // Evie: a brown miniature dachshund. A stand-in sausage until her model arrives.
    let home = null;
    for (let i = 0; i < 40 && !home; i++) { const x = ctr[0] + ((i * 29) % 60 - 30) + 25, y = ctr[1] + ((i * 41) % 50 - 25) - 15; if (clear(x, y, 3) && (!pitch || Math.hypot(x - pitch[0], y - pitch[1]) > 14)) home = [x, y]; }
    if (home) {
      const b = new Builder(), fur = C('#5a3420');
      b.box(0, 0.2, 0, 0.2, 0.18, 0.7, fur); b.box(0, 0.32, 0.4, 0.18, 0.18, 0.24, fur);
      const m = new THREE.Group(), box = b.mesh(mat); m.add(box); scene.add(m);
      life.loadModel('models/evie.glb', 1.0, false, model => { m.remove(box); m.add(model); });
      dog = { m, home, x: home[0], y: home[1], yaw: 0, state: 'idle', t: 0, cool: 4, tx: home[0], ty: home[1], hold: 0 };
      fun.dog = dog;
    }
  }

  // ------------------------------------------------------------ bus shelter roofs are trampolines
  const shelters = (world.shelters || []).map(([x, y, rot]) => {
    q.setFromAxisAngle(UP, rot);
    physics.createCollider(RAPIER.ColliderDesc.cuboid(2.1, 0.1, 0.78).setTranslation(x, 2.52, -y).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
      .setRestitution(1.15).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setFriction(0.2));
    return { x, z: -y };
  });

  // ------------------------------------------------------------ the warden
  const warden = life.warden;
  let chase = 0, wardenCool = 20, nag = 0, lurk = null;
  fun.callWarden = () => { wardenCool = 0; };      // for testing
  function endChase() {
    chase = 0; wardenCool = 45; lurk = null;
    if (warden && warden.state !== 'down') { warden.chasing = false; warden.state = 'go'; warden.gx = warden.home[0]; warden.gy = warden.home[1]; warden.gspeed = 1.6; warden.then = 'home'; warden.timer = 0; }
  }

  // ------------------------------------------------------------ things that happen out there
  const flocksSeen = new Set();
  let emptyCrate = null;
  life.onEvent = (type, a, b) => {
    if (type === 'knock') {
      sfx('oof', 0.5, 0.03);
      if (!b.byRae) return;
      if (a.kind === 'queue' && b.row >= 3) { complete('strike'); toast('STRIKE!'); sfx('cheer'); }
      if (a.kind === 'busker') complete('busker');
      if (a.kind === 'warden') { complete('warden'); chase = 0; wardenCool = 30; }
    } else if (type === 'honk') sfx(a.bus ? 'bushonk' : 'honk', 0.5, 0.4);
    else if (type === 'busstop') sfx('ding', 0.5, 1);
    else if (type === 'jam') complete('jam');
    else if (type === 'hit') {
      // run over. She is a stuffed toy: she goes a very long way.
      const sp = a.train ? Math.min(34, a.cur * 1.1 + 6) : a.cur * (a.bus ? 1.15 : 1.3) + 3;
      v.set(a.dir.x * sp + (Math.random() - 0.5) * 3, 6.5 + a.cur * 0.45, a.dir.z * sp + (Math.random() - 0.5) * 3);
      if (held) held = null;
      if (mount) releaseMount(v2.set(a.dir.x * a.cur, 0, a.dir.z * a.cur));
      player.toss(v, 9);
      fx.burst('fluff', player.pos, a.train ? 40 : 24, v2.copy(v).multiplyScalar(0.15)); fx.thump(player.pos, 1); fx.shake(a.train ? 1 : 0.75);
      sfx('crash', 0.8); sfx('squeak'); toast(a.train ? 'HIT BY A TRAIN' : a.bus ? 'HIT BY A BUS' : 'HIT BY A CAR');
      life.gawk(player.pos.x, -player.pos.z);
      if (a.train) { life.score(60, 'train'); complete('train'); life.shout(a.pos, 'We apologise for the delay'); return; }
      life.shout(a.pos, a.bus ? 'Was that a rabbit?!' : 'I didn\'t see her!'); life.score(a.bus ? 40 : 25, 'run over');
      if (a.bus) complete('hit');
    } else if (type === 'trainhorn') sfx('trainhorn', 0.6);
    else if (type === 'trainstop') { if (Math.hypot(a.cars[0].m.position.x - player.pos.x, a.cars[0].m.position.z - player.pos.z) < 140) sfx('ding', 0.4); }
    else if (type === 'traindoors') { if (Math.hypot(a.cars[0].m.position.x - player.pos.x, a.cars[0].m.position.z - player.pos.z) < 140) { sfx('doors', 0.5); life.shout(a.cars[0].m.position, 'Mind the doors'); } }
    else if (type === 'swerve') {
      sfx('skid'); life.shout(a.pos, a.bus ? 'HOLD ON!' : 'WHOA!'); life.scare(a.pos.x, -a.pos.z, 12, 1); life.score(20, 'swerve');
    } else if (type === 'crash') {
      sfx('crash', Math.min(1, b / 8), 0.25); life.score(30, 'crash');
      { const dd = a.pos.distanceTo(player.pos); if (dd < 60) { fx.burst('spark', v2.set(a.pos.x + a.dir.x * a.L * 0.45, 0.7, a.pos.z + a.dir.z * a.L * 0.45), 14, null, 1); fx.thump(a.pos, 0.8); fx.shake(Math.max(0, 0.5 - dd / 40)); } } complete('crash'); if (!a.bus && !(a.alarm > 0)) { a.alarm = 7; sfx('alarm'); }
      if (!a.crashSaid) { a.crashSaid = 1; life.shout(a.pos, a.bus ? 'Everybody off.' : 'My no-claims bonus!'); }
    } else if (type === 'recover') a.crashSaid = 0;
    else if (type === 'aww') { sfx('pop'); complete('aww'); }
    else if (type === 'pigeons') { sfx('flap'); flocksSeen.add(a); if (flocksSeen.size >= (life.flockCount || 99)) complete('pigeons'); }
    else if (type === 'prop') {
      if (a.fruit && !a.spilled) {      // the fruit goes everywhere
        a.spilled = true; const t = a.body.translation(), lv = a.body.linvel();
        if (!emptyCrate) { const b = new Builder(); b.box(0, 0, 0, 0.6, 0.3, 0.4, C('#3c6e47')); b.box(0, 0.14, 0, 0.54, 0.02, 0.34, C('#2a4d32')); emptyCrate = b.geometry(); }
        a.mesh.geometry = emptyCrate;
        for (let k = 0; k < 7; k++) {
          const f = life.addProp('fruit' + a.fruit, b => b.blob(0, 0, 0, 0.055, 0.052, 0.055, C(a.fruit), 7, 4), RAPIER.ColliderDesc.ball(0.055), t.x + (Math.random() - 0.5) * 0.4, -t.z + (Math.random() - 0.5) * 0.3, t.y + 0.25, 0, { density: 12, restitution: 0.45, friction: 0.6, points: 1, name: 'fruit' });
          f.scored = true; f.body.wakeUp(); f.body.setLinvel({ x: lv.x * 0.7 + (Math.random() - 0.5) * 3, y: 1.5 + Math.random() * 2.5, z: lv.z * 0.7 + (Math.random() - 0.5) * 3 }, true);
        }
        if (Math.random() < 0.6) life.shout(a.mesh.position, ['My apples!', 'Oi! That\'s a pound a bowl!', 'Two for a pound, NOT free!'][Math.floor(Math.random() * 3)]);
      }
      sfx(a.name === 'football' ? 'kick' : 'clatter', 0.5, 0.05);
      if (a.name === 'cone' && Math.hypot(a.mesh.position.x - player.pos.x, a.mesh.position.z - player.pos.z) < 1.3 && player.vel.length() > 3.5) wearCone(a);
    } else if (type === 'caught' && chase > 0 && !held && !mount) {
      // he scoops her up and marches her off to lost property at the station
      chase = 0; held = { by: 'warden', t: 0, taps: 0 }; player.setMode('held'); sfx('whistle'); sfx('pop'); fx.shake(0.3); fx.burst('fluff', player.pos, 6);
      warden.chasing = false; warden.carry = true; warden.state = 'go'; warden.gx = world.spawn[0]; warden.gy = world.spawn[1]; warden.gspeed = 1.9; warden.then = 'home'; warden.timer = 0;
      life.gawk(player.pos.x, -player.pos.z, 18, ['Leave her alone!', 'Ha! Busted', 'Free Rae!']);
      life.shout(warden.g.position, ['Got you, you little menace.', 'Right. Lost property for you.', 'Gotcha!'][Math.floor(Math.random() * 3)]);
      toast('Caught! Tap to wriggle free');
    }
  };
  fun.event = id => { if (id === 'gap') complete('gap'); };

  // ------------------------------------------------------------ every frame
  let lastMode = player.mode, lastSpeed = 0, surfT = 0, lastVy = 0, roofs = [], rideT = 0, wheelie = 0;
  fun.riding = () => !!mount;
  const inside = createInside({ scene, RAPIER, physics, world, life, player, toast, complete, fx, buffs, secret: id => fun.secrets && fun.secrets.found(id) });
  fun.inside = inside;
  // ------------------------------------------------------------ cracked glass
  // Fling Rae into a shop window hard enough and it cracks; hit the same place again and the crack spreads.
  const crackTex = (() => {
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 4; k++) {
      const ox = (k % 2) * 256 + 128, oy = Math.floor(k / 2) * 256 + 128, rays = 9 + k * 2, pts = [];
      g.save(); g.beginPath(); g.rect(ox - 128, oy - 128, 256, 256); g.clip();
      const line = (w, col, path) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); path(); g.stroke(); };
      for (let i = 0; i < rays; i++) {
        let a = i / rays * Math.PI * 2 + (rnd() - 0.5) * 0.5, r = 4, x = ox, y = oy; const ray = [[x, y]];
        const end = 70 + rnd() * 55;
        while (r < end) { r += 8 + rnd() * 14; a += (rnd() - 0.5) * 0.35; x = ox + Math.cos(a) * r; y = oy + Math.sin(a) * r; ray.push([x, y]); }
        pts.push(ray);
      }
      const draw = (w, col) => {
        for (const ray of pts) line(w, col, () => { g.moveTo(ray[0][0], ray[0][1]); for (const p of ray) g.lineTo(p[0], p[1]); });
        for (const ring of [0.3, 0.55, 0.8]) for (let i = 0; i < pts.length; i++) {      // the rings that join the rays up
          const A = pts[i], Bq = pts[(i + 1) % pts.length]; if (rnd() < 0.35) continue;
          const pa = A[Math.min(A.length - 1, Math.floor(A.length * ring))], pb = Bq[Math.min(Bq.length - 1, Math.floor(Bq.length * ring))];
          line(w * 0.8, col, () => { g.moveTo(pa[0], pa[1]); g.quadraticCurveTo((pa[0] + pb[0]) / 2 + (rnd() - 0.5) * 8, (pa[1] + pb[1]) / 2 + (rnd() - 0.5) * 8, pb[0], pb[1]); });
        }
      };
      const s0 = seed; draw(4, 'rgba(20,25,30,0.35)'); seed = s0; draw(1.6, 'rgba(255,255,255,0.95)');
      const gr = g.createRadialGradient(ox, oy, 0, ox, oy, 26); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(ox - 30, oy - 30, 60, 60);     // crushed glass where she hit
      g.restore();
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const cracks = [];
  let crackCool = 0;
  const glassRay = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
  function crackGlass(hitSpeed) {
    if (!world.glassAt || crackCool > 0) return;
    const gy = player.pos.y - CENTRE + 0.4, gl = world.glassAt(player.pos.x, -player.pos.z, gy);
    if (!gl) return;
    { // only real glass: there must be something solid between her and it (the station's open entrances aren't windows)
      const dx = gl.x - player.pos.x, dy = gl.y + player.pos.z, d = Math.hypot(dx, dy);
      if (d > 0.05) {
        glassRay.origin.x = player.pos.x; glassRay.origin.y = gy; glassRay.origin.z = player.pos.z; glassRay.dir.x = dx / d; glassRay.dir.y = 0; glassRay.dir.z = -dy / d;
        const hit = physics.castRay(glassRay, d + 0.45, true, undefined, undefined, undefined, player.body, c => c.parent() === null || c.parent().isFixed());
        if (!hit) return;
      }
    }
    // face the side she hit it from
    let nx = gl.nx, ny = gl.ny, off = gl.off;
    if ((player.pos.x - gl.x) * nx + (-player.pos.z - gl.y) * ny < 0) { nx = -nx; ny = -ny; off = 0.05; }
    crackCool = 0.4;
    fx.burst('glass', { x: player.pos.x, y: gy, z: player.pos.z }, Math.round(6 + hitSpeed), { x: nx * 1.5, y: 0.5, z: -ny * 1.5 }); fx.shake(0.25);
    const near = cracks.find(c => Math.hypot(c.x - gl.x, c.y - gl.y) < 0.9 && Math.abs(c.h - gy) < 0.9);
    if (near) { near.size = Math.min(3.4, near.size * 1.35); near.m.scale.setScalar(near.size); }
    else {
      const k = cracks.length % 4, geo = new THREE.PlaneGeometry(1, 1), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (k % 2) * 0.5 + uv.getX(i) * 0.5, 0.5 - Math.floor(k / 2) * 0.5 + uv.getY(i) * 0.5);
      const m = new THREE.Mesh(geo, crackMat), size = Math.min(2.2, 0.9 + hitSpeed * 0.07);
      m.position.set(gl.x + nx * off, Math.max(0.6, gy), -(gl.y + ny * off)); m.rotation.set(0, Math.atan2(nx, -ny), Math.random() * 6.3); m.scale.setScalar(size);
      scene.add(m); cracks.push({ m, x: gl.x, y: gl.y, h: gy, size });
      if (cracks.length > 40) { const old = cracks.shift(); scene.remove(old.m); old.m.geometry.dispose(); }
    }
    sfx('smash', Math.min(1, hitSpeed / 14)); sfx('thud', 0.6);
    life.score(15, 'window'); life.scare(gl.x, gl.y, 9, 0.7); complete('crack');
    if (Math.random() < 0.5) life.shout(new THREE.Vector3(gl.x + nx * 2, 2.2, -(gl.y + ny * 2)), ['My window!', 'That\'s plate glass, that!', 'Who\'s paying for that?!', 'We\'re closed!'][Math.floor(Math.random() * 4)]);
  }
  fun.cracks = cracks;

  // ------------------------------------------------------------ carrots on the roofs
  const carrots = [];
  {
    let got; try { got = new Set(JSON.parse(localStorage.getItem('rae-carrots') || '[]')); } catch { got = new Set(); }
    const sp = world.spawn || [0, 0], pick = [];
    // spread out over low roofs she can reach: start nearest the station, then keep taking the one furthest from the rest
    const cand = (world.roofs || []).filter(r => r.h < 13 && Math.hypot(r.x - sp[0], r.y - sp[1]) < 170);
    if (cand.length) pick.push(cand.reduce((a, b) => Math.hypot(a.x - sp[0], a.y - sp[1]) < Math.hypot(b.x - sp[0], b.y - sp[1]) ? a : b));
    while (pick.length < 6 && pick.length < cand.length) pick.push(cand.reduce((a, b) => { const da = Math.min(...pick.map(q => Math.hypot(q.x - a.x, q.y - a.y))), db = Math.min(...pick.map(q => Math.hypot(q.x - b.x, q.y - b.y))); return da > db ? a : b; }));
    const b = new Builder();
    b.cyl(0, -0.3, 0, 0.02, 0.13, 0.55, C('#ff7a1a'), 10); for (let k = 0; k < 4; k++) b.box(Math.cos(k * 1.6) * 0.05, 0.33, Math.sin(k * 1.6) * 0.05, 0.05, 0.26, 0.05, C('#3fae2a'), k);
    const geo = b.geometry(), cmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x552200 });
    pick.forEach((r, i) => { const id = 'c' + r.id; const m = new THREE.Mesh(geo, cmat); m.position.set(r.x, r.h + 0.75, -r.y); m.rotation.z = 0.3; m.scale.setScalar(1.3); m.castShadow = true; m.visible = !got.has(id); scene.add(m); carrots.push({ m, id, r, got: got.has(id) }); });
    fun.carrots = carrots;
    fun.carrotUpdate = (dt) => {
      for (const c of carrots) {
        if (c.got) continue;
        c.m.rotation.y += dt * 2; c.m.position.y = c.r.h + 0.75 + Math.sin(time * 2.5 + c.r.x) * 0.12;
        if (Math.abs(player.pos.y - c.m.position.y) < 1.4 && Math.hypot(player.pos.x - c.m.position.x, player.pos.z - c.m.position.z) < 1.2) {
          c.got = true; c.m.visible = false; got.add(c.id);
          try { localStorage.setItem('rae-carrots', JSON.stringify([...got])); } catch { /* private mode */ }
          const n = carrots.filter(q => q.got).length;
          sfx('ding', 0.8); sfx('pop'); life.score(40, 'carrot'); toast(`🥕 Carrot ${n} of ${carrots.length}`);
          if (n >= carrots.length) { complete('carrots'); if (buffs) buffs.give('golden'); }
        }
      }
    };
  }
  // ------------------------------------------------------------ secrets (secrets.js) and power-ups (buffs.js)
  fun.secrets = createSecrets({ scene, RAPIER, physics, world, life, player, rae, hud, toast, fx, buffs, onTeleport: onRespawn, avoidRoofs: carrots.map(c => c.r.id) });
  fun.update = (dt, input) => {
    time += dt; tick++;
    inside.update(dt);
    fun.carrotUpdate(dt); fun.secrets.update(dt);
    const px = player.pos.x, pz = player.pos.z, speed = player.vel.length(), flying = player.mode === 'fling' || player.mode === 'tumble';

    // the live rails
    zapCool -= dt;
    if (!held && !mount && zapCool <= 0 && world.liveRails && player.pos.y < world.railY + 0.85 && player.pos.y > -8 && player.mode !== 'held') {
      const hit = liveRailNear(px, -pz, 0.35);
      if (hit) {
        held = { by: 'zap', t: 0, x: px, y: player.pos.y, z: pz, yaw: player.yaw || 0, rail: new THREE.Vector3(hit.x, world.railY + 0.26, -hit.y) }; player.setMode('held');
        sfx('zap'); life.score(40, 'electrocuted'); life.gawk(px, -pz, 26, ['Did you SEE that?', 'Filming this', 'She\'s fine… I think?', 'Mind the gap, mate']); complete('zap'); toast('⚡ ZZZAP! ⚡');
        let nb = null, nd = 30; for (const pp of life.people) { const d = Math.hypot(pp.x - px, pp.y + pz); if (d < nd && pp.state !== 'down') { nd = d; nb = pp; } }
        if (nb) life.shout(nb.g.position, ['Did that rabbit just…', 'MIND THE RAIL!', 'Somebody call TfL!', 'Is she… OK?'][Math.floor(Math.random() * 4)]);
      }
    }
    if (singe > 0 && raeMat && !(held && held.by === 'zap')) {      // singed for a bit, smoking gently
      singe = Math.max(0, singe - dt / 7); const k = 1 - 0.55 * singe; raeMat.color.setRGB(k, k * 0.97, k * 0.94);
      if (tick % 9 === 0 && singe > 0.3) fx.burst('smoke', v.set(px, player.pos.y + 0.25, pz), 1, null, 0.4);
    }
    // footsteps, the town murmuring away, the odd bird
    if (player.mode === 'walk' && player.grounded && speed > 0.6) { fun.stepD = (fun.stepD || 0) + speed * dt; if (fun.stepD > 0.42) { fun.stepD = 0; sfx(world.railY && player.pos.y < world.railY + 1 ? 'crunch' : 'step', 0.6 + Math.random() * 0.4, 0.1); } }
    if (tick % 30 === 0) ambience(inside.inside() ? 0.45 : 1, inside.inside());
    if (!inside.inside() && Math.random() < dt / 9) sfx('chirp', 0.5, 2);
    // a wisp of stuffing behind her when she's really flying
    if (flying && speed > 11 && tick % 3 === 0) fx.burst('fluff', player.pos, 1, v2.copy(player.vel).multiplyScalar(-0.08), 0.3);
    // sounds for what Rae herself is up to
    if (player.mode !== lastMode) {
      if (player.mode === 'fling') { sfx('boing', Math.min(1, speed / 19)); if (speed > 12) sfx('whoosh', Math.min(1, (speed - 12) / 10)); if (speed > 7 && player.pos.y < 1.5) fx.thump(player.pos, speed / 25); }
      else if (player.mode === 'tumble') { sfx('thud', Math.min(1, lastSpeed / 15)); sfx('squeak'); if (lastSpeed > 5) { fx.thump(player.pos, lastSpeed / 14); fx.shake(Math.min(0.55, lastSpeed / 30)); } if (lastSpeed > 10) fx.burst('fluff', player.pos, 4); }
      lastMode = player.mode;
    }

    // what could she do right here?
    if (tick % 6 === 0) {
      let o = null;
      if (mount) o = { label: 'HOP OFF', off: true };
      else if (held && held.by === 'bus') o = { label: 'LET GO', off: true };
      else if (held && held.by === 'warden') o = { label: 'WRIGGLE', off: true };
      else if (player.mode === 'walk' && !held) {
        let bd = 1.8;
        for (const p of life.props) { if (!p.ride) continue; const d = Math.hypot(p.mesh.position.x - px, p.mesh.position.z - pz); if (d < bd && Math.abs(p.mesh.position.y - player.pos.y) < 1.5) { bd = d; o = { label: RIDES[p.ride].label, prop: p }; } }
        if (!o) for (const veh of life.vehicles) {
          if (!veh.bus) continue;
          const rx = px - veh.pos.x, rz = pz - veh.pos.z, f = rx * veh.dir.x + rz * veh.dir.z, s = rx * -veh.dir.z + rz * veh.dir.x;
          if (Math.abs(f) < veh.L / 2 + 1 && Math.abs(s) < veh.W / 2 + 1 && player.pos.y < 2) { o = { label: 'HANG ON', veh }; break; }
        }
        if (!o) for (const veh of life.trainCars || []) {      // and trains: grab on at a door
          if (!veh.m.visible || player.pos.y > veh.base + 3 || player.pos.y < veh.base) continue;
          const rx = px - veh.pos.x, rz = pz - veh.pos.z, f = rx * veh.dir.x + rz * veh.dir.z, s = rx * -veh.dir.z + rz * veh.dir.x;
          if (Math.abs(f) < veh.L / 2 && Math.abs(s) < veh.W / 2 + 1.1) { o = { label: 'HANG ON', veh }; break; }
        }
      }
      if ((o && o.label) !== (offer && offer.label) || (o && o.prop) !== (offer && offer.prop)) setOffer(o); else offer = o;
    }
    if (actPressed) {
      actPressed = false;
      if (mount) { releaseMount(player.vel); player.dismount(); sfx('pop'); }
      else if (held && held.by === 'bus') letGo(v.copy(held.veh.vel).addScaledVector(UP, 6));
      else if (held && held.by === 'warden') { held.taps++; fx.burst('fluff', player.pos, 3); fx.shake(0.12); sfx('squeak', 0.4); }
      else if (offer && offer.prop && player.mode === 'walk') mountProp(offer.prop);
      else if (offer && offer.veh && player.mode === 'walk') hangOn(offer.veh);
      setOffer(null);
    }

    // riding: the bike goes where she goes
    if (mount) {
      if (player.mode !== 'ride') releaseMount(player.vel);
      else {
        const { prop, r } = mount, gy = player.pos.y - CENTRE, lime = prop.ride === 'lime';
        lean += ((Math.max(-1, Math.min(1, player.lean || 0)) * -0.4 * Math.min(1, player.rideSpeed / 6)) - lean) * Math.min(1, 6 * dt);
        // far too small for it: the bike weaves about, rears up when she sets off, and she bounces around on the saddle
        rideT += dt * (3 + player.rideSpeed * 0.5);
        const slow = lime ? Math.max(0.25, 1 - player.rideSpeed / 9) : 0, wob = Math.sin(rideT * 1.9) * 0.2 * slow * Math.min(1, player.rideSpeed);
        wheelie += ((lime && player.rideSpeed - (mount.last || 0) > 0.6 * dt && player.rideSpeed > 0.5 && player.rideSpeed < 5.5 ? 0.3 : 0) - wheelie) * Math.min(1, 5 * dt);
        mount.last = player.rideSpeed;
        prop.mesh.position.set(px, gy + (lime ? 0.52 : 0.5) + wheelie * 0.5, pz);
        prop.mesh.quaternion.setFromEuler(e.set(lime ? lean + wob : 0, player.yaw - Math.PI / 2, wheelie, 'YXZ'));
        prop.body.setTranslation(prop.mesh.position, true);
        rae.group.position.y += r.sit + (lime ? Math.abs(Math.sin(rideT * 2.3)) * 0.07 * Math.min(1, player.rideSpeed / 3) + wheelie * 0.25 : 0);
        if (lime) {
          const back = 0.18 + wheelie * 0.5, side = Math.sin(rideT * 1.9) * 0.1 * slow - wob * 0.6;
          rae.group.position.x += -Math.sin(player.yaw) * back + Math.cos(player.yaw) * side; rae.group.position.z += -Math.cos(player.yaw) * back - Math.sin(player.yaw) * side;
          rae.group.rotateZ(-(lean + wob) * 1.3); rae.group.rotateX(-wheelie * 0.8);
        }
        if (player.rideSpeed > 9 && tick % 240 === 0) life.score(5, 'speeding');
      }
    }

    fun.wantYaw = null;
    // held
    if (!held) player.hang = null;
    if (held) {
      if (player.mode !== 'held') { if (held.by === 'zap') { arcs.visible = false; flashEl.style.opacity = 0; if (raeMat) { raeMat.emissive.setRGB(0, 0, 0); raeMat.color.setScalar(1); } } if (held.by === 'warden' && warden) warden.carry = false; held = null; player.hang = null; }
      else if (held.by === 'zap') {
        const z = held; z.t += dt;
        v.set(z.x + (Math.random() - 0.5) * 0.06, z.y + 0.12 + Math.random() * 0.05, z.z + (Math.random() - 0.5) * 0.06);
        player.body.setTranslation(v, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        player.body.setRotation(q.setFromEuler(e.set((Math.random() - 0.5) * 0.3, z.yaw + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.3)), true);
        drawArcs(z.rail, v); if (tick % 2 === 0) fx.burst('spark', z.rail, 3, null, 0.8);
        if (raeMat) { const on = tick % 4 < 2; raeMat.emissive.setRGB(on ? 0.9 : 0, on ? 1.1 : 0, on ? 1.5 : 0); raeMat.color.setScalar(on ? 1 : 0.08); }      // cartoon X-ray strobe
        flashEl.style.opacity = tick % 4 < 2 ? 0.28 : 0.05;
        for (let i = 0; i < 2; i++) { const f = Math.random(); fx.burst('spark', v2.set(z.rail.x + (v.x - z.rail.x) * f, z.rail.y + (v.y - z.rail.y) * f, z.rail.z + (v.z - z.rail.z) * f), 1, null, 0.3); }
        fx.shake(0.05);
        if (z.t > 0.95) {
          arcs.visible = false; flashEl.style.opacity = 0; if (raeMat) raeMat.emissive.setRGB(0, 0, 0);
          const a = Math.random() * 6.28; letGo(v2.set(Math.cos(a) * 3, 10, Math.sin(a) * 3)); sfx('boing');
          fx.burst('fluff', player.pos, 18); fx.burst('smoke', player.pos, 16); fx.burst('spark', z.rail, 20, null, 1.4); fx.shake(0.7);
          zapCool = 2.5; singe = 1;
        }
      }
      else if (held.by === 'warden') {
        const w = warden; held.t += dt;
        const fy = Math.sin(w.yaw), fz = Math.cos(w.yaw), wr = Math.sin(time * 17) * (0.1 + Math.min(held.taps, 6) * 0.04);
        v.set(w.x + fy * 0.5 - fz * wr * 0.3, 0.86 * w.tall + 0.3 + Math.abs(wr) * 0.2 + Math.sin(time * 6) * 0.02, -w.y + fz * 0.5 + fy * wr * 0.3);
        player.body.setTranslation(v, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        player.body.setRotation(q.setFromEuler(e.set(0.35 + wr, w.yaw + Math.PI / 2 + wr * 2, 1.25)), true);      // tucked under his arms, wriggling
        fun.wantYaw = w.yaw + 0.9;
        if (tick % 70 === 0) { sfx('squeak', 0.5); if (Math.random() < 0.5) life.shout(w.g.position, ['Stop wriggling!', 'Nearly there…', 'Keep still!', 'You\'re in big trouble.'][Math.floor(Math.random() * 4)]); }
        const home = Math.hypot(w.x - world.spawn[0], w.y - world.spawn[1]);
        if (w.state === 'down') { w.carry = false; letGo(v2.set(0, 5, 0)); }
        else if (held.taps >= 6) {      // free! and he goes over
          w.carry = false; held = null; sfx('boing'); toast('Wriggled free!'); fx.burst('fluff', player.pos, 14); fx.shake(0.35); life.score(30, 'escape'); complete('escape');
          letGo(v2.set(fz * 1.5, 7, -fy * 1.5)); life.knock(w, -fy * 2.5, 2, -fz * 2.5, true); wardenCool = 40;
        } else if (home < 1.2 || held.t > 16) {      // handed in
          w.carry = false; held = null; player.setMode('walk'); w.safe = performance.now() + 2500;
          if (home > 25) { player.respawn(); if (onRespawn) onRespawn(); }
          else player.toss(v2.set(fy * 2.2, 2.5, fz * 2.2), 2);      // plonked down in front of him
          toast('Confiscated. Returned to lost property.'); sfx('whistle'); life.shout(w.g.position, 'And STAY there.'); endChase();
        }
      }
      else if (held.by === 'bus') {
        const veh = held.veh;
        held.t += dt;
        const sp = veh.train ? veh.cur : veh.vel.length();
        if (veh.train && !veh.m.visible) { player.hang = null; letGo(v2.set(0, 4, 0)); }
        else {
        v.set(veh.pos.x + veh.dir.x * held.f - veh.dir.z * held.s, (veh.train ? veh.base + 2.15 : 1.25) + Math.sin(time * 9) * 0.03 * (1 + sp * 0.1), veh.pos.z + veh.dir.z * held.f + veh.dir.x * held.s);
        player.body.setTranslation(v, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        player.yaw = Math.atan2(veh.pos.x - v.x, veh.pos.z - v.z);
        player.body.setRotation(q.setFromAxisAngle(UP, player.yaw), true);
        fun.wantYaw = Math.atan2(veh.pos.x - v.x, veh.pos.z - v.z) + 0.5 * Math.sign(held.f || 1);      // camera outside the bus, a bit to one side
        if (held.t > 3 && !veh.train) complete('hang');
        if (tick % 60 === 0) life.score(3, 'hanging on');
        // for the pose (rae.js): how fast, and which way the wind blows her legs
        player.hang = sp; player.hangTrail = -Math.sign(held.s) * Math.sign(veh.vel.dot(veh.dir) || 1) * (veh.train ? 1 : 1);
        if (veh.train && sp > 5) { fun.trainHang = (fun.trainHang || 0) + dt; if (fun.trainHang > 1) complete('trainhang'); }
        if (input.released) letGo(v2.copy(veh.vel).addScaledVector(UP, 6.5).add(v.set(-veh.dir.z * held.s, 0, veh.dir.x * held.s).normalize().multiplyScalar(2)));
        }
      }
    }

    // train surfing
    { const tv = player.surfing && player.ground && life.vehicleOf(player.ground); if (tv && tv.train && tv.t.v > 4) { fun.trainT = (fun.trainT || 0) + dt; if (fun.trainT > 0.5) tip('trainsurf', 'Train surfing!'); if (fun.trainT > 4) complete('trainsurf'); if (tick % 30 === 0) life.score(4, 'train surfing'); } else if (player.grounded) fun.trainT = 0; }
    // bus surfing
    if (player.surfing && !held && !(life.vehicleOf(player.ground) || {}).train) { surfT += dt; if (surfT > 0.6) tip('surf', 'Bus surfing!'); if (surfT > 8) complete('surf'); if (tick % 45 === 0) life.score(3, 'surfing'); } else if (player.grounded) surfT = 0;

    // the station: she has no ticket
    const stn = world.station;
    if (stn && Math.abs(px - stn.gate.at[0]) < 30 && Math.abs(-pz - stn.gate.at[1]) < 30) {
      const gx = px - stn.gate.at[0], gy = -pz - stn.gate.at[1], side = gx * stn.gate.n[0] + gy * stn.gate.n[1], lat = Math.abs(gx * stn.gate.n[1] - gy * stn.gate.n[0]);
      if (fun.gateSide !== undefined && fun.gateSide < 0 && side >= 0 && lat < stn.gate.half && player.pos.y > -1 && player.pos.y < 6) {
        complete('fare'); toast('FARE DODGER'); sfx('alarm'); life.score(30, 'fare dodging');
        life.shout(v.set(stn.gate.at[0], 1.6, -stn.gate.at[1]), 'Oi! Ticket!');
      }
      fun.gateSide = side;
      if (!fun.coffee && Math.hypot(px - stn.kiosk[0], -pz - stn.kiosk[1]) < 3.2 && player.pos.y < stn.plat + 2) { fun.coffee = 1; complete('coffee'); life.score(15, 'coffee'); life.shout(v.set(stn.kiosk[0], stn.plat + 2, -stn.kiosk[1]), 'One babyccino for the rabbit?'); sfx('ding'); }
    }

    // trampolining across car roofs
    if (flying && lastVy < -2 && player.vel.y > 1.5) {
      for (const veh of life.vehicles) {
        if (veh.bus || Math.abs(veh.pos.x - px) > 4 || Math.abs(veh.pos.z - pz) > 4 || player.pos.y < veh.pos.y + veh.H * 0.6) continue;
        roofs = roofs.filter(r => time - r.t < 12 && r.veh !== veh); roofs.push({ veh, t: time });
        sfx('boing', 0.8); life.score(10, 'roof'); if (roofs.length > 1) toast(roofs.length + ' roofs!');
        if (roofs.length >= 3) complete('roofs');
        break;
      }
    }

    // bonking into traffic
    for (const veh of life.vehicles) {
      veh.alarm = Math.max(0, (veh.alarm || 0) - dt);
      if (veh.lights) veh.lights.visible = veh.alarm > 0 && Math.floor(time * 5) % 2 === 0;
      if (!flying || lastSpeed < 6 || veh.alarm > 0 || Math.abs(veh.pos.x - px) > 8 || Math.abs(veh.pos.z - pz) > 8) continue;
      const rx = px - veh.pos.x, rz = pz - veh.pos.z, f = rx * veh.dir.x + rz * veh.dir.z, s = rx * -veh.dir.z + rz * veh.dir.x;
      if (Math.abs(f) > veh.L / 2 + 0.45 || Math.abs(s) > veh.W / 2 + 0.45 || player.pos.y > veh.H + 1) continue;
      veh.alarm = 6;
      if (veh.bus) { sfx('thud', 1); life.shout(veh.pos, 'Driver! A rabbit!'); life.score(15, 'bus'); }
      else {
        if (!veh.lights) { const b = new Builder(); for (const x of [-1, 1]) { b.box(x * veh.W * 0.33, veh.H * 0.535, veh.L / 2 - 0.36, 0.3, 0.09, 0.3, C("#ffb020"), x * 0.3); b.box(x * veh.W * 0.295, veh.H * 0.615, -(veh.L / 2 - 0.24), 0.26, 0.1, 0.3, C("#ffb020"), -x * 0.25); } veh.lights = new THREE.Mesh(b.geometry(), new THREE.MeshBasicMaterial({ color: 0xffb020 })); veh.m.add(veh.lights); }      // the hazards, in the headlights and tail lights
        sfx('alarm'); life.shout(veh.pos, 'WEE-OO WEE-OO'); life.score(20, 'car alarm'); complete('alarm');
      }
    }

    // cash machines
    for (const a of atms) {
      a.cool -= dt;
      if (a.cool <= 0 && lastSpeed > 5.5 && Math.abs(a.x - px) < 1.1 && Math.abs(a.z - pz) < 1.1 && player.pos.y < 2.4) payOut(a);
    }
    if (notes.length) {
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i]; n.life -= dt; n.t += dt;
        if (n.life <= 0) { notes.splice(i, 1); continue; }
        if (n.y > 0.04) { n.vy -= 5 * dt; n.vx *= 1 - 1.5 * dt; n.vz *= 1 - 1.5 * dt; if (n.vy < -1.2) n.vy = -1.2; n.x += (n.vx + Math.sin(n.t * 5) * 0.8) * dt; n.z += (n.vz + Math.cos(n.t * 4) * 0.8) * dt; n.y = Math.max(0.04, n.y + n.vy * dt); }
        m4.compose(v.set(n.x, n.y, n.z), q.setFromEuler(e.set(n.y > 0.05 ? n.t * 5 : Math.PI / 2, n.t * (n.y > 0.05 ? 3 : 0) + i, 0)), one);
        noteMesh.setMatrixAt(i, m4);
      }
      noteMesh.count = notes.length; noteMesh.instanceMatrix.needsUpdate = true;
    } else noteMesh.count = 0;

    // football
    for (const b of balls) {
      const t = b.body.translation(), lv = b.body.linvel(), sp = Math.hypot(lv.x, lv.y, lv.z);
      if (sp - b.last > 3) sfx('kick', 0.5, 0.08);
      b.last = sp;
      if (b.reset > 0) { b.reset -= dt; if (b.reset <= 0) { b.body.setTranslation({ x: b.home[0], y: 0.4, z: -b.home[1] }, true); b.body.setLinvel({ x: 0, y: 0, z: 0 }, true); } continue; }
      for (const g of goals) {
        const d = (t.x - g.x) * g.side;
        if (d > 0.15 && d < 1.3 && Math.abs(t.z - g.z) < 1.75 && t.y < 2) { b.reset = 2.5; toast('GOOOAL!'); sfx('cheer'); life.score(50, 'goal'); complete('goal'); life.shout(v.set(g.x, 1, g.z), 'GOOOAL!'); }
      }
      if (t.y < -3 || Math.hypot(t.x - b.home[0], -t.z - b.home[1]) > 70) b.reset = 0.1;
    }

    // Evie: potters about, spots a stuffed toy, cannot help herself
    if (dog) {
      const d = Math.hypot(dog.x - px, dog.y + pz);
      dog.cool -= dt; dog.t += dt;
      let sp = 0;
      if (dog.state === 'idle') {
        if (dog.t > 3) { dog.t = 0; const a = Math.random() * 6.3, r = Math.random() * 9; dog.tx = dog.home[0] + Math.cos(a) * r; dog.ty = dog.home[1] + Math.sin(a) * r; }
        sp = Math.hypot(dog.tx - dog.x, dog.ty - dog.y) > 0.5 ? 1.6 : 0;
        if (dog.cool <= 0 && d < 17 && player.pos.y < 1.3 && !held && player.mode !== 'ride') { dog.state = 'chase'; dog.t = 0; sfx('bark'); life.shout(dog.m.position, 'WOOF!'); }
      } else if (dog.state === 'chase') {
        dog.tx = px; dog.ty = -pz; sp = 6.6;
        if (tick % 50 === 0) sfx('bark', 0.5, 0.3);
        if (dog.t > 11 || d > 26 || held) { dog.state = 'idle'; dog.cool = 6; dog.t = 3; }
        else if (d < 0.75 && player.pos.y < 1.2 && player.mode !== 'ride' && player.mode !== 'held') {
          if (flying && lastSpeed > 6) { dog.state = 'idle'; dog.cool = 9; dog.t = 3; sfx('bark'); life.shout(dog.m.position, 'Yelp!'); life.score(10, 'dog'); }
          else {
            dog.state = 'carry'; dog.t = 0; dog.hold = 3.2; held = { by: 'dog' }; player.setMode('held'); fx.burst('fluff', player.pos, 10);
            sfx('growl'); life.shout(dog.m.position, 'Evie! DROP IT!'); complete('dog'); life.score(40, 'dog');
            const a = Math.random() * 6.3; dog.tx = dog.home[0] + Math.cos(a) * 12; dog.ty = dog.home[1] + Math.sin(a) * 12;
          }
        }
      } else if (dog.state === 'carry') {
        sp = 5.5;
        if (Math.hypot(dog.tx - dog.x, dog.ty - dog.y) < 1 || dog.t % 1.1 < dt) { const a = Math.random() * 6.3; dog.tx = dog.home[0] + Math.cos(a) * 12; dog.ty = dog.home[1] + Math.sin(a) * 12; }
        if (tick % 40 === 0) sfx('growl', 0.5, 0.3);
        dog.hold -= dt;
        const sh = Math.sin(time * 26) * 0.22;
        v.set(dog.x + Math.sin(dog.yaw) * 0.72 + Math.cos(dog.yaw) * sh, 0.5 + Math.abs(sh) * 0.3, -dog.y + Math.cos(dog.yaw) * 0.72 - Math.sin(dog.yaw) * sh);
        if (held && held.by === 'dog' && player.mode === 'held') {
          player.body.setTranslation(v, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
          player.body.setRotation(q.setFromEuler(e.set(1.2, dog.yaw + sh * 3, sh * 2)), true);
          if (dog.hold <= 0) { letGo(v2.set(Math.sin(dog.yaw) * 6, 8.5, Math.cos(dog.yaw) * 6)); dog.state = 'idle'; dog.cool = 14; dog.t = 0; }
        } else { dog.state = 'idle'; dog.cool = 14; }
      }
      if (sp > 0) {
        const dx = dog.tx - dog.x, dy = dog.ty - dog.y, l = Math.hypot(dx, dy) || 1, nx = dog.x + dx / l * sp * dt, ny = dog.y + dy / l * sp * dt;
        if (!world.inBuilding(nx, ny) && !world.inCutting(nx, ny)) { dog.x = nx; dog.y = ny; } else if (dog.state !== 'chase') { dog.tx = dog.home[0]; dog.ty = dog.home[1]; }
        let dyaw = Math.atan2(dx, -dy) - dog.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); dog.yaw += dyaw * Math.min(1, 10 * dt);
      }
      dog.m.position.set(dog.x, sp > 0 ? Math.abs(Math.sin(time * (6 + sp * 2.2))) * 0.07 : 0, -dog.y);
      dog.m.rotation.set(sp > 3 ? Math.sin(time * (6 + sp * 2.2)) * 0.18 : 0, dog.yaw + (sp > 0 ? Math.sin(time * 14) * 0.12 : 0), 0);
      dog.m.visible = d < 130;
    }

    // trampolines
    if (player.vel.y > 6 && lastVy < 0 && player.pos.y > 2.5 && player.pos.y < 5.5) for (const s of shelters) if (Math.abs(s.x - px) < 2.6 && Math.abs(s.z - pz) < 2.6) { sfx('boing', 1); life.score(15, 'trampoline'); complete('bounce'); break; }

    // the warden
    if (warden) {
      wardenCool -= dt;
      if (chase <= 0 && wardenCool <= 0 && life.chaos >= 250 && warden.state !== 'down' && Math.hypot(warden.x - px, warden.y + pz) < 70 && !held && !inside.inside()) {
        chase = 24; nag = 0; warden.chasing = true; warden.state = 'go'; warden.gspeed = 4.1; warden.then = 'rejoin'; warden.timer = 0;
        sfx('whistle'); life.shout(warden.g.position, 'OI! YOU!'); toast('The warden has had enough');
      } else if (chase > 0) {
        chase -= dt; nag += dt;
        if (nag > 4 && !lurk) { nag = 0; sfx('whistle'); life.shout(warden.g.position, ['Stop that rabbit!', 'Come here!', 'That\'s a fixed penalty!'][Math.floor(Math.random() * 3)]); }
        if (warden.state === 'down') chase = 0;
        else if (inside.inside() && !lurk) {      // she's gone into a shop: wait by the door
          const r = inside.room(); lurk = { t: 16, r }; warden.chasing = false; warden.state = 'go'; warden.gspeed = 3.2; warden.then = 'stand'; warden.timer = 0;
          warden.gx = r.out.at[0] + r.out.n[0] * 1.6; warden.gy = r.out.at[1] + r.out.n[1] * 1.6; warden.standT = 99;
          life.shout(warden.g.position, 'I know you\'re in there!');
        } else if (lurk) {
          chase = Math.max(chase, 2); lurk.t -= dt; if (warden.state === 'stand') warden.watch = true;
          if (!inside.inside() && Math.hypot(warden.x - px, warden.y + pz) < 9) { lurk = null; warden.watch = false; warden.chasing = true; warden.state = 'go'; warden.gspeed = 4.3; warden.then = 'rejoin'; chase = 12; sfx('whistle'); life.shout(warden.g.position, 'THERE you are!'); }
          else if (lurk.t <= 0) { lurk = null; warden.watch = false; life.shout(warden.g.position, 'I\'ll be back.'); endChase(); }
        }
        else if (chase <= 0 || !warden.chasing) { life.shout(warden.g.position, 'I\'m too old for this.'); endChase(); }
      }
    }

    if (world.church && player.pos.y > 11 && Math.hypot(world.church[0] - px, world.church[1] + pz) < 34) complete('church');
    if (life.chaos >= 1000) complete('chaos');
    crackCool -= dt;
    { const hs = Math.hypot(player.vel.x, player.vel.z); if ((flying || player.mode === 'getup') && fun.lastHs > 6 && hs < fun.lastHs * 0.45) crackGlass(fun.lastHs); fun.lastHs = hs; }
    lastSpeed = speed; lastVy = player.vel.y;
  };
  return fun;
}
