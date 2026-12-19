import * as THREE from 'three';
import RAPIER from '../vendor/rapier.es.js';
import { Rae } from './rae.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { buildEaling } from './ealing.js';
import { createLife } from './life.js';
import { createPeopleKit } from './people.js';
import { createPlayer, TUNE } from './player.js';
import { createFun } from './fun.js';
import { createFx } from './fx.js';
import { createBuffs } from './buffs.js';
import { createSkyline } from './skyline.js';
import { chunkStatic, cheapenMaterials } from './geo.js';
import './sfx.js';

const GRAVITY = -20;

async function start() {
  await RAPIER.init();
  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;      // redrawn every other frame (see frame()): half the shadow cost, a one-frame lag nobody sees      // the soft variant costs several times more per pixel on phones
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  {   // soft sky: pale at the horizon, bluer overhead
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#7fb4de'); gr.addColorStop(0.55, '#bfe0f2'); gr.addColorStop(1, '#e6f1f5');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
  }
  scene.fog = new THREE.Fog(0xd3e8f2, 90, 330);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.3, 420);

  scene.add(new THREE.HemisphereLight(0xdff1ff, 0x9a8f78, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 140;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  const physics = new RAPIER.World({ x: 0, y: GRAVITY, z: 0 });
  // The edge of the map: everything thickens into haze past the edges (fog by world position, on top of the usual distance fog),
  // and a tall invisible fence a little way out stops her wandering off into it.
  function edgeOfTheWorld([X0, X1, Y0, Y1]) {
    const f = n => n.toFixed(1), cx = (X0 + X1) / 2, cz = -(Y0 + Y1) / 2, hx = (X1 - X0) / 2, hz = (Y1 - Y0) / 2;
    const SC = THREE.ShaderChunk;
    SC.fog_pars_vertex += '\n#ifdef USE_FOG\nvarying vec2 vEdgeXZ;\n#endif\n';
    SC.fog_vertex += '\n#ifdef USE_FOG\nvEdgeXZ = (transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz)).xz;\n#endif\n';
    SC.fog_pars_fragment += '\n#ifdef USE_FOG\nvarying vec2 vEdgeXZ;\n#endif\n';
    SC.fog_fragment = SC.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
      `{ vec2 eo = abs(vEdgeXZ - vec2(${f(cx)}, ${f(cz)})) - vec2(${f(hx)}, ${f(hz)}); fogFactor = max(fogFactor, smoothstep(-14.0, 26.0, max(eo.x, eo.y))); }
      gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`);
    const M = 8, H = 80, T = 2;
    for (const [x, z, sx, sz] of [[cx, -(Y1 + M + T), hx + M + 2 * T, T], [cx, -(Y0 - M - T), hx + M + 2 * T, T], [X0 - M - T, cz, T, hz + M + 2 * T], [X1 + M + T, cz, T, hz + M + 2 * T]])
      physics.createCollider(RAPIER.ColliderDesc.cuboid(sx, H, sz).setTranslation(x, H - 8, z).setFriction(0));
    edge = { X0: X0 - M, X1: X1 + M, Y0: Y0 - M, Y1: Y1 + M };
  }
  let edge = null, skyline = null;
  const hud = document.getElementById('hud');
  const yard = new URLSearchParams(location.search).has('yard');     // the old grey test yard
  let world, life = null;
  if (yard) world = createWorld(scene, RAPIER, physics);
  else {
    const data = await (await fetch('data/ealing.json')).json();
    world = buildEaling(scene, RAPIER, physics, data);
    const peopleKit = createPeopleKit(RAPIER, physics); await peopleKit.load();
    life = createLife(scene, RAPIER, physics, world, hud, peopleKit);
    scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.receiveShadow = true; } });
    edgeOfTheWorld(world.data.bounds);
    skyline = createSkyline(scene);
  }
  const rae = await Rae.load('models/rae.glb', 0.7);
  scene.add(rae.group);
  const player = createPlayer(RAPIER, physics, rae);
  const input = createInput(canvas);
  if (!yard) {
    player.spawnAt = [world.spawn[0], -world.spawn[1]];
    player.yaw = Math.atan2(world.spawnFace[0], -world.spawnFace[1]);
    player.respawn();
  }

  // ---- HUD
  const chaosEl = document.getElementById('chaos'), hintEl = document.getElementById('hint');
  // floating "+25 run over" chips under the counter; a run of the same thing adds up in one chip
  const popsEl = document.getElementById('pops');
  let lastTotal = 0, lastPop = null;
  const popFor = (n, why) => {
    if (n <= 0) return;
    const name = typeof why === 'string' ? why : why && why.name || '', now = performance.now();
    if (lastPop && lastPop.name === name && now - lastPop.t < 900 && lastPop.el.isConnected) { lastPop.n += n; lastPop.k++; lastPop.t = now; clearTimeout(lastPop.kill); const el = lastPop.el; lastPop.kill = setTimeout(() => el.remove(), 1700); }
    else { const el = document.createElement('div'); el.className = 'pop'; popsEl.appendChild(el); lastPop = { el, name, n, k: 1, t: now, kill: setTimeout(() => el.remove(), 1700) }; while (popsEl.children.length > 4) popsEl.firstChild.remove(); }
    const p = lastPop; p.el.textContent = `+${p.n} ${p.name}${p.k > 1 ? ' ×' + p.k : ''}`; p.el.classList.toggle('big', p.n >= 30);
    if (p.k > 1) { p.el.style.animation = 'none'; void p.el.offsetWidth; p.el.style.animation = ''; }
  };
  (life || world).onChaos = (total, why) => {
    popFor(total - lastTotal, why); lastTotal = total;
    chaosEl.textContent = 'CHAOS ' + total;
    chaosEl.classList.add('bump'); setTimeout(() => chaosEl.classList.remove('bump'), 120);
  };
  document.getElementById('reset').addEventListener('click', () => location.reload());
  const touch = matchMedia('(pointer: coarse)').matches;
  hintEl.innerHTML = touch
    ? 'Left thumb: move &nbsp;·&nbsp; Right thumb: swipe to look, or press and hold to charge, then drag to aim and let go &nbsp;·&nbsp; ✔ = things to do'
    : 'WASD: move &nbsp;·&nbsp; Drag the mouse to look &nbsp;·&nbsp; Hold the mouse still (or Space) to charge, drag to aim, let go to fling &nbsp;·&nbsp; E: ride / grab';
  let hintTime = 9;

  // ---- aim arc
  const DOTS = 28;
  const arc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0.85 }), DOTS);
  arc.frustumCulled = false; arc.visible = false; scene.add(arc);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0.8 }));
  ring.visible = false; scene.add(ring);
  const m4 = new THREE.Matrix4(), v0 = new THREE.Vector3(), shook = new THREE.Vector3();

  // ---- camera
  let camYaw = player.yaw, camDist = 2.4, sinceDrag = 9;
  const camRay = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
  const placeEl = document.getElementById('place'), toastEl = document.getElementById('toast');
  let placeTick = 0, lastPlace = '', inCut = 0, toastTime = 0;
  const toast = text => { toastEl.textContent = text; toastEl.style.opacity = 1; toastTime = 3; };
  const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3(), look = new THREE.Vector3();
  let camReady = false;
  const fx = createFx(scene, camera, renderer); if (life) life.fx = fx;
  const buffs = life ? createBuffs({ player, rae, life, hud, toast, fx, scene }) : null;
  const fun = life ? createFun({ scene, RAPIER, physics, world, life, player, rae, hud, toast, fx, buffs, onRespawn: () => { camReady = false; } }) : null;
  if (world.sealWalls) world.sealWalls();      // if nothing cut doorways into the buildings, still make their walls solid

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 55;      // wider when held upright
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const clock = new THREE.Clock();
  // keep it smooth on phones: drop the render resolution (then shadow detail) when frames run slow, raise it when there's headroom
  const maxRatio = Math.min(devicePixelRatio, 2);
  let ratio = maxRatio, perfT = 0, perfN = 0, perfLast = performance.now(), settled = 0;
  const autoRes = !new URLSearchParams(location.search).has('fixedres');
  function tunePerf() {
    if (!autoRes) return;
    const now = performance.now(), ms = now - perfLast; perfLast = now;
    if (ms > 250 || document.hidden) return;      // a hitch or a background tab: ignore
    perfT += ms; perfN++;
    if (perfT < 2000) return;
    const avg = perfT / perfN; perfT = 0; perfN = 0; settled++;
    if (settled < 2) return;                                   // let loading finish first
    let r = ratio;
    if (avg > 20 && r > 0.75) r = Math.max(0.75, r - 0.25);      // below ~50 fps: fewer pixels
    else if (avg < 14 && r < maxRatio) r = Math.min(maxRatio, r + 0.25);
    if (avg > 20 && r === 0.75 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    if (r !== ratio) { ratio = r; renderer.setPixelRatio(ratio); resize(); }
  }
  let shadowTick = 0;
  function frame() {
    tunePerf();
    const dt = Math.min(clock.getDelta(), 1 / 25);
    input.update(dt);
    if (buffs) buffs.steer(input, dt);

    // dragging the aim thumb turns the view
    if (input.dragX) { camYaw -= input.dragX * 0.0052; sinceDrag = 0; } else sinceDrag += dt;

    player.update(dt, input, camYaw);
    physics.timestep = dt;
    physics.step();
    player.sync();
    if (life) { life.update(dt, player, camera); fun.update(dt, input); } else world.update();
    rae.update(dt, player);
    if (buffs) buffs.update(dt);
    input.setPower(player.mode === 'charge' || player.mode === 'ride' ? player.charge : 0);

    // camera drifts round behind her as she walks
    if (player.mode === 'walk' && player.speed > 1 && !input.holding && sinceDrag > 0.8) {
      let d = (player.yaw - camYaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      if (Math.abs(d) < 2.4) camYaw += d * Math.min(1, 1.1 * dt);
    }
    const flying = player.mode === 'fling' || player.mode === 'tumble';
    const riding = player.mode === 'ride', heldNow = player.mode === 'held';
    if (riding && !input.holding && sinceDrag > 0.8 && player.rideSpeed > 1) {      // swing round behind the bike
      let d = (player.yaw - camYaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      camYaw += d * Math.min(1, 2.2 * dt);
    }
    if (fun && fun.wantYaw != null) { let d = (fun.wantYaw - camYaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; camYaw += d * Math.min(1, 5 * dt); }
    const wantDist = 2.4 + (flying ? Math.min(1.6, player.vel.length() * 0.1) : 0) + (player.charge > 0 ? 1.1 * player.charge : 0) + (riding ? 1.3 + player.rideSpeed * 0.08 : 0) + (heldNow ? 2 : 0) - (fun && fun.inside.place ? 0.5 : 0) + (buffs ? buffs.camExtra() : 0);      // a little closer indoors
    camDist += (wantDist - camDist) * Math.min(1, 4 * dt);
    look.copy(player.pos); look.y += 0.4 + (riding ? 0.7 : 0) + (buffs ? Math.max(-0.2, buffs.camExtra() * 0.45) : 0);
    if (player.charge > 0) {   // look up and ahead so the arc is in view
      const c = player.charge;
      look.y += 0.55 * c;
    }
    if (!camReady) { camTarget.copy(look); }
    camTarget.lerp(look, Math.min(1, (flying || riding || heldNow ? 14 : 9) * dt));
    camPos.set(camTarget.x - Math.sin(camYaw) * camDist, Math.max(player.pos.y < -8 ? -10.9 : -4.9, camTarget.y + 0.75 + camDist * 0.12 + (player.charge > 0 ? 0.25 * player.charge : 0)), camTarget.z - Math.cos(camYaw) * camDist);
    if (!camReady) { camera.position.copy(camPos); camReady = true; }
    // keep walls from getting between the camera and Rae
    v0.copy(camPos).sub(camTarget); const want = v0.length(); v0.divideScalar(want);
    camRay.origin.x = camTarget.x; camRay.origin.y = camTarget.y; camRay.origin.z = camTarget.z; camRay.dir.x = v0.x; camRay.dir.y = v0.y; camRay.dir.z = v0.z;
    const blocked = physics.castRay(camRay, want, true, undefined, undefined, undefined, player.body, c => c.parent() === null || c.parent().isFixed());
    if (blocked) { const tt = blocked.timeOfImpact ?? blocked.toi; camPos.copy(camTarget).addScaledVector(v0, Math.max(0.5, tt - 0.25)); }
    camera.position.sub(shook).lerp(camPos, Math.min(1, 16 * dt));
    camera.lookAt(camTarget); if (buffs) camera.rotateZ(buffs.roll());
    fx.update(dt); shook.copy(fx.shakeOffset); camera.position.add(shook);      // shake on top, taken off again next frame

    if (life) {
      // which street is she on?
      if (++placeTick % 20 === 0) {
        let best = null, bd = 40;
        for (const r of world.data.roads) { if (!r.n) continue; for (const p of r.p) { const d = Math.hypot(p[0] - player.pos.x, p[1] + player.pos.z); if (d < bd) { bd = d; best = r.n; } } }
        if (world.inPark(player.pos.x, -player.pos.z)) best = 'Haven Green';
        if (world.inMall) best = world.inMall(player.pos.x, -player.pos.z) || best;
        if (fun && fun.inside.place) best = fun.inside.place;
        if (fun && fun.secrets.place) best = fun.secrets.place;
        if (best && best !== lastPlace) { lastPlace = best; placeEl.textContent = best.toUpperCase() + '  W5'; }
      }
      // at the edge of the map
      if (edge && player.mode !== 'held') { const x = player.pos.x, y = -player.pos.z, cx = Math.min(edge.X1 - 1, Math.max(edge.X0 + 1, x)), cy = Math.min(edge.Y1 - 1, Math.max(edge.Y0 + 1, y));
        if (Math.hypot(cx - x, cy - y) > 2) { if (world.inBuilding(cx, cy)) { player.respawn(); camReady = false; } else { player.body.setTranslation({ x: cx, y: Math.max(player.pos.y, 0.6), z: -cy }, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true); } } }
      if (edge && (player.pos.x < edge.X0 + 1.5 || player.pos.x > edge.X1 - 1.5 || -player.pos.z < edge.Y0 + 1.5 || -player.pos.z > edge.Y1 - 1.5) && toastTime <= 0 && Math.random() < 0.03)
        toast(['Beyond here: Acton. Rae does not go to Acton.', 'Rae\'s Oyster card doesn\'t cover Zone 4', 'Here be Hanwell', 'Turn back, it\'s just fog and Ruislip'][Math.floor(Math.random() * 4)]);
      // fell onto the railway
      inCut = player.pos.y < -4.8 && player.pos.y > -8 ? inCut + dt : 0;      // down on the track itself; the platforms are fine
      if (inCut > 14) { inCut = 0; player.respawn(); camReady = false; toast('Please mind the gap'); fun.event('gap'); }
      if (toastTime > 0) { toastTime -= dt; if (toastTime <= 0) toastEl.style.opacity = 0; }
    }

    sun.target.position.copy(camTarget);
    sun.position.copy(camTarget).add(v0.set(22, 44, -16));

    // aim arc
    const aiming = (player.mode === 'charge' || player.mode === 'ride') && player.charge > 0;
    arc.visible = ring.visible = aiming;
    if (aiming) {
      player.launchVelocity(camYaw, v0);
      let landed = false;
      for (let i = 0; i < DOTS; i++) {
        const t = (i + 1) * 0.065;
        const x = player.pos.x + v0.x * t, y = player.pos.y + v0.y * t + 0.5 * GRAVITY * player.body.gravityScale() * t * t, z = player.pos.z + v0.z * t;
        if (y < 0.05 && !landed) { landed = true; ring.position.set(x, 0.04, z); }
        m4.makeTranslation(x, landed ? -5 : y, z);
        arc.setMatrixAt(i, m4);
      }
      ring.visible = landed;
      arc.instanceMatrix.needsUpdate = true;
    }

    if (hintTime > 0) { hintTime -= dt; if (hintTime <= 0 || player.mode === 'fling') { hintTime = 0; hintEl.style.opacity = 0; } }

    if (skyline) skyline.follow(camera);
    if ((++shadowTick & 1) === 0 || !camReady) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  cheapenMaterials(scene);  // matte Standard materials -> Lambert
  chunkStatic(scene);      // tile the big static meshes so off-screen parts are skipped
  document.getElementById('loading').remove();
  window.__rae = { buffs, fx, fun, rae, player, camera, scene, renderer, world, life, input, TUNE, THREE, physics, RAPIER, setYaw: y => { camYaw = y; } };
  requestAnimationFrame(frame);
}

start().catch(err => {
  document.getElementById('loading').textContent = 'Something went wrong: ' + err.message;
  console.error(err);
});
