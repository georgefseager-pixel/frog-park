// Main: builds the scene and runs the game loop.
(() => {
  const fail = msg => { const e = document.getElementById('error'); e.textContent = msg; e.hidden = false; };
  if (!window.THREE) return fail("Couldn't load lib/three.min.js. Is the lib folder next to index.html?");
  const D = window.GAME_DATA || {};
  for (const name of ['tuning', 'species', 'upgrades', 'districts', 'block', 'generator']) {
    if (!D[name]) return fail('Data file missing or broken: data/' + name + '.js');
  }
  const T = D.tuning, pal = T.palette, G = D.generator;
  // ?seed=123 in the address always gives that city; ?block=fixed gives the old hand-made test block
  const query = new URLSearchParams(location.search), fixedBlock = query.get('block') === 'fixed';
  const fixedSeed = query.has('seed') ? Number(query.get('seed')) : G.seed;
  let block = null, forcedSeed = null;
  const startAt = { x: 0, z: 0 };

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;   // so model textures show their true colours
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#141A30');
  scene.fog = new THREE.Fog('#141A30', T.lighting.fogNear, T.lighting.fogFar);   // the far end of the street fades into the night

  // night look: lavender ambient, one soft moon light, warm lamp pools (the lamps are in world.js)
  scene.add(new THREE.HemisphereLight(pal.lavender, pal.nightNavy, T.lighting.ambient));
  const moon = new THREE.DirectionalLight(pal.cream, T.lighting.moon);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  const reach = T.lighting.shadowReach;   // the moon's shadows follow the player rather than covering the whole city
  Object.assign(moon.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 80 });
  scene.add(moon, moon.target);

  World.create(scene, T);
  Hiding.create(scene, T);
  Player.create(scene, T, startAt);
  Perception.create(scene, T);
  Civilians.create(scene, T, D.species);
  Effects.create(scene, T);
  Tools.create(scene, T);
  Speech.create(T);
  Arrows.create(T);
  Night.create(D, () => reset());
  const camera = GameCamera.create(T);

  // a new block: made up from a seed, built, and its walking routes joined up
  function newBlock() {
    const seed = forcedSeed !== null ? forcedSeed : fixedSeed === null || isNaN(fixedSeed) ? Math.floor(Math.random() * 1e6) : fixedSeed;
    block = fixedBlock ? D.block : BlockGen.make(seed, G, T);
    World.build(block);
    Hiding.build(block);
    if (block.generated) BlockGen.link(block, G);
    Nav.create(block);
    Civilians.setBlock(block);
    Police.create(scene, block, T);
    Actions.create(block, T);
    Object.assign(startAt, block.playerStart);
    game.block = block;
  }
  const game = window.__game = { Player, Debug, Hiding, World, GameCamera, Civilians, Actions, Night, Effects, Police, Perception, Nav, Tools, Speech, BlockGen, scene, renderer, tuning: T, block: null };   // for testing from the console

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    GameCamera.resize();
  });

  // start a fresh night: new civilians, clean streets, full timer
  function reset() {
    newBlock();
    Hiding.reset();
    Player.reset();
    Actions.reset();
    Effects.reset();
    Perception.reset();
    Tools.reset();
    Speech.reset();
    Night.start();
    GameCamera.snapTo(Player.position, Math.PI);
  }
  reset();
  game.city = seed => { forcedSeed = seed; reset(); forcedSeed = null; };   // console: __game.city(123) builds that city

  let last = performance.now(), dashNoise = 0;
  function frame(now) {
    const realDt = Math.max(0, Math.min((now - last) / 1000, 0.1));
    last = now;
    const dt = realDt * Effects.timeScale();   // the take effect briefly slows time

    Debug.update(realDt, reset);
    if (Input.wasPressed('KeyN')) Night.end('timer');   // debug: end the night now
    if (Night.over) {
      if (Input.wasPressed('Enter')) reset();
      if (document.pointerLockElement) document.exitPointerLock();   // give the mouse back for the results screen
    } else {
      Night.update(dt);
      Actions.update(dt);
      Tools.update(dt);
      Hiding.update(dt);
      Player.update(dt);
      // dashing is noisy: a pulse of noise every so often while it lasts
      dashNoise = Player.dashing ? dashNoise - dt : 0;
      if (Player.dashing && dashNoise <= 0) { Perception.noise(Player.position.x, Player.position.z, T.perception.dashNoiseRadius); dashNoise = T.perception.dashNoiseEverySeconds; }
      Civilians.update(dt);
      Police.update(dt);
      Perception.endFrame();
    }
    Perception.update(realDt);
    Effects.update(realDt);
    // how close is anyone to working out what you're up to? (0 = nobody cares, 1 = about to be caught out)
    let notice = 0;
    if (!Night.over && !Police.chasing) {
      for (const c of Civilians.all) if (['walk', 'pause', 'idle', 'suspicious', 'look', 'returning'].includes(c.state)) notice = Math.max(notice, c.awareness);
      for (const c of Police.all) notice = Math.max(notice, c.awareness);
    }
    const tension = Effects.tension(Night.over ? 0 : Police.chasing ? 1 : notice, realDt);
    GameCamera.update(realDt, Player.position, { heading: Player.facing, moving: Player.speed > 0.5, dashing: Player.dashing, hidden: Player.hidden, chased: Police.chasing && !Night.over, taking: Actions.takeProgress, tension });
    const seeThrough = World.updateSeeThrough(realDt, camera.position, Player.position);
    World.updateLights(Player.position);
    const mx = Math.round(Player.position.x), mz = Math.round(Player.position.z);
    moon.position.set(mx - 12, 26, mz + 10);
    moon.target.position.set(mx, 0, mz);

    Hud.stamina(Player.staminaFraction, Player.tired);
    Hud.hidden(Player.hidden, Player.hideSeen);
    Arrows.update();
    Speech.update(realDt);
    Night.hud();

    Debug.line('city', block.generated ? 'seed ' + block.seed + ', ' + block.lots.map(l => l.kind || l.type).join(' ') : 'hand-made test block');
    Debug.line('position', Player.position.x.toFixed(1) + ', ' + Player.position.z.toFixed(1));
    Debug.line('speed', Player.speed.toFixed(2) + ' m/s' + (Player.dashing ? ' DASH' : '') + (Player.carrying ? ' CARRY' : ''));
    Debug.line('stamina', (Player.staminaFraction * 100).toFixed(0) + '%' + (Player.tired ? ' tired' : ''));
    Debug.line('hidden', Player.hidden ? 'yes (' + Hiding.current.type + ')' : 'no');
    Debug.line('civilians', Civilians.alive() + ' up, ' + Civilians.count('body') + ' on ground, ' + Civilians.count('stashed') + ' stashed, ' + Civilians.count('gone') + ' fled');
    Debug.line('heat', Night.heat + (Police.chasing ? ' CHASED' : ''));
    Debug.line('stains', String(Effects.stains.length));
    Debug.line('camera', GameCamera.distance.toFixed(1) + ' m back, tension ' + tension.toFixed(2));
    Debug.line('see-through', seeThrough + ' building' + (seeThrough === 1 ? '' : 's'));
    Debug.line('keys', 'N end night, R new night + city');
    Debug.render();

    renderer.render(scene, camera);
    Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
