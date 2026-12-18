import * as THREE from 'three';
import RAPIER from '../vendor/rapier.es.js';
import { Rae } from './rae.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createPlayer, TUNE } from './player.js';

const GRAVITY = -20;

async function start() {
  await RAPIER.init();
  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe3f2);
  scene.fog = new THREE.Fog(0xbfe3f2, 30, 70);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 150);

  scene.add(new THREE.HemisphereLight(0xdff1ff, 0x9a8f78, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 11; sc.bottom = -11; sc.near = 1; sc.far = 50;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const physics = new RAPIER.World({ x: 0, y: GRAVITY, z: 0 });
  const world = createWorld(scene, RAPIER, physics);
  const rae = await Rae.load('models/rae.glb', 0.7);
  scene.add(rae.group);
  const player = createPlayer(RAPIER, physics, rae);
  const input = createInput(canvas);

  // ---- HUD
  const chaosEl = document.getElementById('chaos'), hintEl = document.getElementById('hint');
  world.onChaos = total => {
    chaosEl.textContent = 'CHAOS ' + total;
    chaosEl.classList.add('bump'); setTimeout(() => chaosEl.classList.remove('bump'), 120);
  };
  document.getElementById('reset').addEventListener('click', () => location.reload());
  const touch = matchMedia('(pointer: coarse)').matches;
  hintEl.innerHTML = touch
    ? 'Left thumb: move &nbsp;·&nbsp; Right thumb: hold to charge, drag to aim, let go to fling'
    : 'WASD: move &nbsp;·&nbsp; Hold mouse or Space to charge, drag to aim, let go to fling';
  let hintTime = 9;

  // ---- aim arc
  const DOTS = 28;
  const arc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0.85 }), DOTS);
  arc.frustumCulled = false; arc.visible = false; scene.add(arc);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0.8 }));
  ring.visible = false; scene.add(ring);
  const m4 = new THREE.Matrix4(), v0 = new THREE.Vector3();

  // ---- camera
  let camYaw = 0, camDist = 2.4, sinceDrag = 9;
  const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3(), look = new THREE.Vector3();
  let camReady = false;

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 55;      // wider when held upright
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 25);
    input.update(dt);

    // dragging the aim thumb turns the view
    if (input.dragX) { camYaw -= input.dragX * 0.0052; sinceDrag = 0; } else sinceDrag += dt;

    player.update(dt, input, camYaw);
    physics.timestep = dt;
    physics.step();
    player.sync();
    world.update();
    rae.update(dt, player);
    input.setPower(player.mode === 'charge' ? player.charge : 0);

    // camera drifts round behind her as she walks
    if (player.mode === 'walk' && player.speed > 1 && !input.holding && sinceDrag > 0.8) {
      let d = (player.yaw - camYaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      if (Math.abs(d) < 2.4) camYaw += d * Math.min(1, 1.1 * dt);
    }
    const flying = player.mode === 'fling' || player.mode === 'tumble';
    const wantDist = 2.4 + (flying ? Math.min(1.6, player.vel.length() * 0.1) : 0) + (player.mode === 'charge' ? 1.1 * player.charge : 0);
    camDist += (wantDist - camDist) * Math.min(1, 4 * dt);
    look.copy(player.pos); look.y += 0.4;
    if (player.mode === 'charge') {   // look up and ahead so the arc is in view
      const c = player.charge;
      look.y += 0.55 * c;
    }
    if (!camReady) { camTarget.copy(look); }
    camTarget.lerp(look, Math.min(1, (flying ? 14 : 9) * dt));
    camPos.set(camTarget.x - Math.sin(camYaw) * camDist, Math.max(0.4, camTarget.y + 0.75 + camDist * 0.12 + (player.mode === 'charge' ? 0.25 * player.charge : 0)), camTarget.z - Math.cos(camYaw) * camDist);
    if (!camReady) { camera.position.copy(camPos); camReady = true; }
    camera.position.lerp(camPos, Math.min(1, 16 * dt));
    camera.lookAt(camTarget);

    sun.target.position.copy(camTarget);
    sun.position.copy(camTarget).add(v0.set(7, 14, -5));

    // aim arc
    const aiming = player.mode === 'charge' && player.charge > 0;
    arc.visible = ring.visible = aiming;
    if (aiming) {
      player.launchVelocity(camYaw, v0);
      let landed = false;
      for (let i = 0; i < DOTS; i++) {
        const t = (i + 1) * 0.065;
        const x = player.pos.x + v0.x * t, y = player.pos.y + v0.y * t + 0.5 * GRAVITY * t * t, z = player.pos.z + v0.z * t;
        if (y < 0.05 && !landed) { landed = true; ring.position.set(x, 0.04, z); }
        m4.makeTranslation(x, landed ? -5 : y, z);
        arc.setMatrixAt(i, m4);
      }
      ring.visible = landed;
      arc.instanceMatrix.needsUpdate = true;
    }

    if (hintTime > 0) { hintTime -= dt; if (hintTime <= 0 || player.mode === 'fling') { hintTime = 0; hintEl.style.opacity = 0; } }

    renderer.render(scene, camera);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  document.getElementById('loading').remove();
  window.__rae = { rae, player, camera, scene, renderer, world, input, TUNE, THREE, setYaw: y => { camYaw = y; } };
  requestAnimationFrame(frame);
}

start().catch(err => {
  document.getElementById('loading').textContent = 'Something went wrong: ' + err.message;
  console.error(err);
});
