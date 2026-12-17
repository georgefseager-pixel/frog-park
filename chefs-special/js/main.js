// Main: builds the scene and runs the game loop.
(() => {
  const fail = msg => { const e = document.getElementById('error'); e.textContent = msg; e.hidden = false; };
  if (!window.THREE) return fail("Couldn't load lib/three.min.js. Is the lib folder next to index.html?");
  const D = window.GAME_DATA || {};
  for (const name of ['tuning', 'species', 'upgrades', 'districts']) {
    if (!D[name]) return fail('Data file missing or broken: data/' + name + '.js');
  }
  const T = D.tuning, pal = T.palette;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;   // so model textures show their true colours
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(pal.nightNavy);

  // night look: lavender ambient, one soft moon light
  scene.add(new THREE.HemisphereLight(pal.lavender, pal.nightNavy, 0.9));
  const moon = new THREE.DirectionalLight(pal.cream, 0.6);
  moon.position.set(-8, 16, 6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  const half = T.testPlane.size / 2;
  Object.assign(moon.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 60 });
  scene.add(moon);

  // the flat test plane, with a 1 m grid so speeds are easy to judge
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(T.testPlane.size, T.testPlane.size),
    new THREE.MeshStandardMaterial({ color: '#262E52', roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(T.testPlane.size, T.testPlane.size, pal.lavender, '#3F4A78');
  grid.position.y = 0.01;
  scene.add(grid);

  Player.create(scene, T);
  const camera = GameCamera.create(T);

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    GameCamera.resize();
  });

  function reset() {
    Player.reset();
    GameCamera.snapTo(Player.position);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;

    Debug.update(dt, reset);
    Player.update(dt);
    GameCamera.update(dt, Player.position);

    Debug.line('position', Player.position.x.toFixed(1) + ', ' + Player.position.z.toFixed(1));
    Debug.line('speed', Player.speed.toFixed(2) + ' m/s');
    Debug.line('zoom', (GameCamera.zoom * 100).toFixed(0) + '% out');
    Debug.line('facing', Player.facingDeg.toFixed(0) + ' deg');
    Debug.render();

    renderer.render(scene, camera);
    Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__game = { Player, Debug, tuning: T };   // for testing from the console
})();
