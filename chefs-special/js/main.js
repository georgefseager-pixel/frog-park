// Main: builds the scene and runs the game loop.
(() => {
  const fail = msg => { const e = document.getElementById('error'); e.textContent = msg; e.hidden = false; };
  if (!window.THREE) return fail("Couldn't load lib/three.min.js. Is the lib folder next to index.html?");
  const D = window.GAME_DATA || {};
  for (const name of ['tuning', 'species', 'upgrades', 'districts', 'block', 'generator', 'dishes', 'restaurant']) {
    if (!D[name]) return fail('Data file missing or broken: data/' + name + '.js');
  }
  const T = D.tuning, pal = T.palette, G = D.generator;
  // ?seed=123 in the address always gives that city; ?block=fixed gives the old hand-made test block
  const query = new URLSearchParams(location.search), fixedBlock = query.get('block') === 'fixed';
  const fixedSeed = query.has('seed') ? Number(query.get('seed')) : G.seed;
  let block = null, forcedSeed = null, gen = G;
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
  const hemi = new THREE.HemisphereLight(pal.lavender, pal.nightNavy, T.lighting.ambient);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(pal.cream, T.lighting.moon);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  const reach = T.lighting.shadowReach;   // the moon's shadows follow the player rather than covering the whole city
  Object.assign(moon.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 80 });
  scene.add(moon, moon.target);

  Upgrades.create(D);
  Shop.create(D);
  World.create(scene, T);
  Hiding.create(scene, T);
  Player.create(scene, T, startAt);
  Perception.create(scene, T);
  Civilians.create(scene, T, D.species);
  Effects.create(scene, T);
  Tools.create(scene, T);
  Speech.create(T);
  Arrows.create(T);
  Minimap.create(T);
  Night.create(D, () => startDay());
  Orders.create(scene, D);
  Minigames.create(T);
  Day.create(D, () => reset());
  const camera = GameCamera.create(T);

  // a new block: made up from a seed, built, and its walking routes joined up
  function newBlock() {
    const seed = forcedSeed !== null ? forcedSeed : fixedSeed === null || isNaN(fixedSeed) ? Math.floor(Math.random() * 1e6) : fixedSeed;
    // tonight's district can change what the streets are made of
    const dg = Upgrades.district().generator || {}, lots = {};
    for (const n in G.lotTypes) lots[n] = Object.assign({}, G.lotTypes[n], (dg.lotTypes || {})[n]);
    gen = Object.assign({}, G, dg, { lotTypes: lots });
    block = fixedBlock ? D.block : BlockGen.make(seed, gen, T);
    World.build(block);
    Hiding.build(block);
    if (block.generated) BlockGen.link(block, gen);
    Nav.create(block);
    Civilians.setBlock(block);
    Police.create(scene, block, T);
    Actions.create(block, T);
    Object.assign(startAt, block.playerStart);
    game.block = block;
  }
  const game = window.__game = { Player, Debug, Hiding, World, GameCamera, Civilians, Actions, Night, Effects, Police, Perception, Nav, Tools, Speech, BlockGen, Save, Day, Orders, Minigames, Restaurant, Upgrades, Shop, startDay, scene, renderer, tuning: T, block: null };   // for testing from the console

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    GameCamera.resize();
  });

  // start a fresh night: new civilians, clean streets, full timer
  function reset() {
    Day.stop();
    mode = 'night';
    document.body.classList.remove('day');
    Input.paused = false; Input.noLook = false;
    Player.busy = false; Player.doing = null;
    light(false);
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
  // night and day look: dark and foggy with lamp pools, or bright and clear
  function light(day) {
    const L = T.lighting, Y = T.day.lighting, sky = day ? Y.sky : '#141A30';
    scene.background.set(sky); scene.fog.color.set(sky);
    scene.fog.near = day ? Y.fogNear : L.fogNear; scene.fog.far = day ? Y.fogFar : L.fogFar;
    hemi.intensity = day ? Y.ambient : L.ambient; hemi.color.set(day ? '#FFFFFF' : pal.lavender); hemi.groundColor.set(day ? pal.cream : pal.nightNavy);
    moon.intensity = day ? Y.sun : L.moon;
  }
  // the day at the restaurant: the night's haul is in the pantry
  function startDay() {
    mode = 'day';
    document.body.classList.add('day');
    Input.paused = false; Input.noLook = true;
    document.getElementById('results').hidden = true;
    Civilians.clear(); Police.spawn(0);
    Effects.reset(); Perception.reset(); Tools.reset(); Speech.reset(); Hiding.reset();
    block = Restaurant.block(D.restaurant);
    World.build(block);
    for (const c of Restaurant.colliders().concat(Restaurant.plants())) World.addCollider(c);
    Hiding.build(block);
    Civilians.setBlock({ walkNodes: {}, walkEdges: [] });
    Object.assign(startAt, block.playerStart);
    Player.reset(); Player.busy = false; Player.doing = null; Player.carrying = false;
    GameCamera.yaw = Math.PI;   // "up" on the stick is away from the street, into the kitchen
    Object.assign(dayFocus, startAt);
    light(true);
    game.block = block;
    Day.start();
  }
  const dayFocus = { x: 0, z: 0 };
  let mode = 'night';
  reset();
  if (query.has('day')) { if (!Save.totalStock()) for (const id in T.day.debugStock) Save.addStock(id, T.day.debugStock[id]); startDay(); }   // testing: ?day opens straight into a day
  game.city = seed => { forcedSeed = seed; reset(); forcedSeed = null; };   // console: __game.city(123) builds that city

  let last = performance.now(), dashNoise = 0;
  function frame(now) {
    const realDt = Math.max(0, Math.min((now - last) / 1000, 0.1));
    last = now;
    const dt = realDt * Effects.timeScale();   // the take effect briefly slows time

    Debug.update(realDt, reset);
    if (Input.wasPressed('KeyK')) { Save.wipe(); Upgrades.apply(); reset(); }
    if (Input.wasPressed('KeyM')) Save.bonus(T.progression.debugCoins);   // debug: free coins   // debug: wipe the save and start again
    if (mode === 'day') {
      // the restaurant: no sneaking, just the day's business, seen from above the street side
      if (Input.wasPressed('KeyN')) Day.endNow();
      Player.update(realDt);
      Perception.update(realDt);
      Effects.update(realDt);
      Effects.tension(0, realDt);
      Input.takeLook(T.camera); Input.takeZoom(T.camera);   // the view is fixed here: throw away any turning
      const C = D.restaurant.camera, P = Player.position, k = 1 - Math.exp(-C.smoothing * realDt);
      const back = Math.max(1, Math.min(C.maxPullBack, C.fitAspect / camera.aspect));
      dayFocus.x += (Math.max(Upgrades.level('patio') ? D.restaurant.patio.cameraMinX : C.minX, Math.min(C.maxX, P.x)) - dayFocus.x) * k;
      dayFocus.z += (Math.max(C.minZ, Math.min(C.maxZ, P.z)) - dayFocus.z) * k;
      camera.position.set(dayFocus.x, C.lookY + C.height * back, dayFocus.z + C.back * back);
      camera.lookAt(dayFocus.x, C.lookY, dayFocus.z);
      if (camera.fov !== C.fovDeg) { camera.fov = C.fovDeg; camera.updateProjectionMatrix(); }
      camera.updateMatrixWorld();
      World.updateSeeThrough(realDt, camera.position, Player.position);
      World.updateLights(Player.position);
      moon.position.set(-12, 26, 10); moon.target.position.set(0, 0, 0);
      Day.update(realDt);
      Hud.stamina(Player.staminaFraction, Player.tired);
      Speech.update(realDt);
      Minimap.update();
      Debug.line('mode', 'day ' + Save.day + ', ' + Day.state + ', ' + Orders.present + ' customers');
      Debug.line('pantry', D.species.map(s => s.flavour + ' ' + Save.stockOf(s.id)).join(', '));
      Debug.line('keys', 'N close up, R new night, K wipe save, M free coins');
      Debug.render();
      renderer.render(scene, camera);
      Input.endFrame();
      requestAnimationFrame(frame);
      return;
    }
    if (Input.wasPressed('KeyN')) Night.end('timer');   // debug: end the night now
    if (Night.over) {
      if (Input.wasPressed('Enter')) startDay();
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
    Minimap.update();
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
    Debug.line('pantry', D.species.map(s => s.flavour + ' ' + Save.stockOf(s.id)).join(', ') + ' | ' + Save.money + ' coins');
    Debug.line('progress', Night.district.name + ', night ' + (Save.nights + 1) + ', ' + Save.goodNights + ' home, ' + Save.stars + ' stars, sight ×' + (T.civilian.visionRange / Upgrades.base.civilian.visionRange).toFixed(2) + ', police ' + Police.all.map(c => c.kind.name).join(' / '));
    Debug.line('keys', 'N end night, R new night + city, K wipe save, M free coins');
    Debug.render();

    renderer.render(scene, camera);
    Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
