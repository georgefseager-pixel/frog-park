import * as THREE from 'three';
import { Rae } from './rae.js';
import { createInput } from './input.js';
import { createHud } from './hud.js';
import { createFx } from './fx.js';
import { Game } from './game.js';
import { loadFrogs, loadExtras } from './frogs.js';
import { loadRabbits } from './rabbits.js';
import { COLOURS, prepEnemy, makeEnemy, BOSSES, TYPES } from './enemies.js';
import { playStory, preloadStory, storyPlaying } from './story.js';
import { watchUpdates } from './update.js';
import { playMusic, sound } from './audio.js';
import { chapterOf, LAST_FLOOR } from './room.js';
import { useSlot } from './save.js';

const $ = id => document.getElementById(id);
const TILT = (+new URLSearchParams(location.search).get('tilt') || 62) * Math.PI / 180;

async function start() {
  const canvas = $('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;   // for cutting things in half

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fc79a);
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8e8, 1.9));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9);
  sun.position.set(-5, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; sc.near = 1; sc.far = 40;
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // What the screen shows: wide on a wide screen and tall on a tall one. Rooms are this size or
  // bigger; in a bigger room the camera follows Rae.
  const portrait = innerHeight > innerWidth;
  const W = portrait ? 7 : 11, H = portrait ? 9 : 7;
  const look = new THREE.Vector3();

  // Fit the whole room on screen; on a tall screen leave the bottom free for thumbs.
  const zoom = +new URLSearchParams(location.search).get('zoom') || 0;   // for looking at Rae up close
  let camDist = 30;
  const corners = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) corners.push(new THREE.Vector3(sx * (W / 2 + 0.8), sz < 0 ? 0.8 : 0, sz * (H / 2 + 0.8)));
  const v = new THREE.Vector3();
  function place(d) { camera.position.set(look.x, d * Math.sin(TILT), look.z + d * Math.cos(TILT)); camera.lookAt(look.x, zoom ? 0.6 : 0, look.z); camera.updateMatrixWorld(); }
  function bounds() { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const c of corners) { v.copy(c).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1 }; }
  function fit() {
    const keep = look.clone(); look.set(0, 0, 0);   // fitted for a view centred on the middle
    try { fitView(); } finally { look.copy(keep); }
  }
  function fitView() {
    const w = innerWidth, h = innerHeight, tall = h > w;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix();
    const rect = tall ? { l: 4, r: w - 4, t: 112, b: Math.max(h * 0.5, h - 250) } : { l: 8, r: w - 8, t: 30, b: h - 6 };
    let lo = 4, hi = 150;
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; place(d); const b = bounds(); if ((b.x1 - b.x0) * w / 2 <= rect.r - rect.l && (b.y1 - b.y0) * h / 2 <= rect.b - rect.t) hi = d; else lo = d; }
    camDist = hi; place(hi);
    const b = bounds(), cx = (b.x0 + b.x1) / 2 * w / 2 + w / 2, cy = h / 2 - (b.y0 + b.y1) / 2 * h / 2;
    if (zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); return; }
    camera.setViewOffset(w, h, cx - (rect.l + rect.r) / 2, cy - (tall ? rect.t + (b.y1 - b.y0) * h / 4 : (rect.t + rect.b) / 2), w, h);
  }
  fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));

  let viewCam = camera;   // the camera the last frame was drawn with (the ship's close-up, the boss intro)
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const groundAt = (x, y) => { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, viewCam); return ray.ray.intersectPlane(ground, hit); };

  const rae = await Rae.load(`models/rae.glb?v=${window.GAME_VERSION}`, 1.05);
  rae.setCentreHeight(0);
  $('loading').textContent = 'Waking the frogs…';
  await loadFrogs(Object.values(COLOURS));
  prepEnemy('biggle'); prepEnemy('tiggle');   // they can turn up in any room
  const extras = loadExtras(); loadRabbits();
  const fx = createFx(scene), hud = createHud(), input = createInput($('touch'));
  const game = new Game({ scene, fx, hud, input, rae, W, H, groundAt });
  window.G = game;

  const q = new URLSearchParams(location.search);
  if (q.has('lineup')) { await extras; return lineup(renderer, q); }
  const opts = { items: (q.get('items') || '').split(',').filter(Boolean), floor: +q.get('floor') || 1, room: q.get('room'), boss: q.get('boss'), god: q.has('god'), keys: +q.get('keys') || 0 };
  const begin = async () => { if (opts.floor >= 4 || opts.boss) await extras; fx.unlockAudio(); $('title').style.display = 'none'; $('over').style.display = 'none'; game.newRun(opts); };
  $('how').innerHTML = matchMedia('(pointer: coarse)').matches
    ? '<b>Left thumb</b> moves Rae.<br><b>Right thumb</b> points her sword.'
    : '<b>WASD</b> moves Rae.<br><b>Mouse</b> or <b>arrow keys</b> point her sword.';
  // Play, and Back to the ship: Rae's ship between runs (?auto skips straight into a run, ?ship to the ship)
  const toShip = () => { fx.unlockAudio(); $('title').style.display = 'none'; $('over').style.display = 'none'; game.goShip(opts); };
  $('again').addEventListener('click', toShip);
  // The main menu: three save slots. A new game starts with the story, then the ship.
  const showMenu = () => { hud.closePanel(); hud.title(pick); $('title').style.display = 'flex'; $('over').style.display = 'none'; };
  const pick = async n => {
    fx.unlockAudio();
    const fresh = useSlot(n);
    if (fresh) { $('title').style.display = 'none'; await playStory('intro', () => fx.sfx.whoosh()); }
    toShip();
  };
  game.playEnding = () => playStory('ending', () => fx.sfx.whoosh());
  $('watch').addEventListener('click', () => { fx.unlockAudio(); playStory('intro', () => fx.sfx.whoosh()); });
  preloadStory('intro');
  const menuBtn = $('menubtn'); menuBtn.innerHTML = `<img src="ui/hutch.png?v=${window.GAME_VERSION}" alt="">`;
  menuBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
  menuBtn.addEventListener('click', ev => { ev.stopPropagation(); showMenu(); });
  // music on/off: a note button on the ship, and Music / Sounds on the menu
  const noteSvg = on => `<svg viewBox="0 0 32 32"><path d="M12 6v15.5a4.5 4.5 0 1 1-3-4.2V9l15-3.5v13a4.5 4.5 0 1 1-3-4.2V9.3l-9 2" fill="none" stroke="#5a3a2e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>${on ? '' : '<path d="M5 5l22 22" stroke="#d94a78" stroke-width="3.2" stroke-linecap="round"/>'}</svg>`;
  const soundBtn = $('soundbtn');
  const showSound = () => {
    soundBtn.innerHTML = noteSvg(sound.music); soundBtn.setAttribute('aria-label', sound.music ? 'Music off' : 'Music on');
    $('musictog').textContent = '♪ Music'; $('musictog').classList.toggle('off', !sound.music);
    $('sfxtog').textContent = 'Sounds'; $('sfxtog').classList.toggle('off', !sound.sfx);
  };
  showSound();
  soundBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
  soundBtn.addEventListener('click', ev => { ev.stopPropagation(); fx.unlockAudio(); sound.setMusic(!sound.music); showSound(); });
  $('musictog').addEventListener('click', () => { fx.unlockAudio(); sound.setMusic(!sound.music); showSound(); });
  $('sfxtog').addEventListener('click', () => { fx.unlockAudio(); sound.setSfx(!sound.sfx); showSound(); });
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('button')) fx.sfx.tap(); }, true);   // a soft tick on every button
  {   // the menu's picture: painted (ui/story/menu.webp) if there is one; else a pond drawn in CSS with icons bobbing on it
    const bg = document.querySelector('.menubg'), im = new Image();
    im.onload = () => { bg.style.backgroundImage = `url("${im.src}")`; bg.classList.add('painted'); };
    const tall = true;   // (the game is played upright: the tall painting)
    im.onerror = () => { if (tall && im.src.includes('-tall')) im.src = `ui/story/menu.webp?v=${window.GAME_VERSION}`; };
    im.src = `ui/story/menu${tall ? '-tall' : ''}.webp?v=${window.GAME_VERSION}`;
    const pics = { f1: 'frog', f2: 'frog', f3: 'frogking', b1: 'bunny', r1: 'rae-full', pad1: 'lily', pad2: 'lily' };
    for (const k in pics) bg.querySelector('.' + k).src = `ui/${pics[k]}.png?v=${window.GAME_VERSION}`;
  }
  // a boss's entrance (game.startIntro): close on its face, the camera creeping in, the boss high enough
  // to leave room below for its name card
  const introCam = new THREE.PerspectiveCamera(30, 1, 0.3, 120);
  function introView(I) {
    const L = I.list, cx = L.reduce((a, e) => a + e.x, 0) / L.length, cz = L.reduce((a, e) => a + e.z, 0) / L.length;
    const h = Math.max(...L.map(e => e.cap.y * 2)), wide = L.length > 1 ? Math.abs(L[0].x - L[1].x) + h * 1.1 : h * 1.15;
    const a = innerWidth / innerHeight, tf = Math.tan(introCam.fov / 2 * Math.PI / 180), k = Math.min(1, I.t / I.dur);
    const d = Math.max(h * 1.65 / (2 * tf), wide * (L.length > 1 ? 1.02 : 1.2) / (2 * tf * a)) * (1.15 - 0.15 * k * (2 - k));
    introCam.aspect = a; introCam.updateProjectionMatrix();
    introCam.position.set(cx + d * 0.1, h * 0.6 + d * 0.1, cz + d);
    introCam.lookAt(cx + d * 0.05, h * (a < 1 ? 0.3 : 0.45), cz);
    return introCam;
  }
  // On the ship: a button to swap the overhead view for a low close-up that follows Rae, to see the models
  const closeCam = new THREE.PerspectiveCamera(34, 1, 0.2, 150), zb = $('zoombtn');
  let shipZoom = false, zk = 0;
  const zoomIcon = () => { zb.innerHTML = `<img src="ui/${shipZoom ? 'zoomout' : 'zoomin'}.png?v=${window.GAME_VERSION}" alt="">`; zb.setAttribute('aria-label', shipZoom ? 'Zoom out' : 'Zoom in'); };
  zoomIcon();
  zb.addEventListener('pointerdown', ev => ev.stopPropagation());
  zb.addEventListener('click', ev => { ev.stopPropagation(); shipZoom = !shipZoom; zoomIcon(); fx.sfx.whoosh(); });
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), pB = new THREE.Vector3();
  function closeView(k) {   // k: 0 the overhead camera, 1 the close-up
    const e = k * k * (3 - 2 * k), p = game.p, w = innerWidth, h = innerHeight, tall = h > w;
    const d = tall ? 5.6 : 4.4;
    tA.set(look.x, 0, look.z); tB.set(p.x, 0.62, p.z); pB.set(p.x, 0.62 + d * Math.sin(0.3), p.z + d * Math.cos(0.3));
    closeCam.position.copy(camera.position).lerp(pB, e);
    closeCam.fov = camera.fov + (closeCam.userData.fov - camera.fov) * e; closeCam.aspect = w / h;
    const v = camera.view;
    if (v && v.enabled) closeCam.setViewOffset(w, h, v.offsetX * (1 - e), v.offsetY * (1 - e), w, h); else closeCam.clearViewOffset();
    closeCam.updateProjectionMatrix();
    closeCam.lookAt(tA.lerp(tB, e)); closeCam.updateMatrixWorld();
    return closeCam;
  }
  closeCam.userData.fov = 34;
  addEventListener('pointerdown', () => game.skipIntro());
  addEventListener('keydown', ev => { if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'Escape') game.skipIntro(); });
  let paused = false;
  $('items').addEventListener('click', () => { if (game.state !== 'play') return; paused = true; hud.showItems(); });
  $('closelist').addEventListener('click', () => { paused = false; $('list').style.display = 'none'; });
  for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => fx.unlockAudio());   // (sound may only start from a tap; touchend for older iPhones)
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  $('ver').textContent = 'version ' + window.GAME_VERSION;
  if ($('logo')) $('logo').src = 'ui/title.webp?v=' + window.GAME_VERSION;   // the painted title (art/make_art.py storylogo), if made
  hud.title(pick);
  $('loading').style.display = 'none';
  if (q.has('auto')) begin(); else if (q.has('ship')) toShip();
  watchUpdates(() => storyPlaying() || (game.state === 'play' && !game.ship));   // never mid-run

  // the tune for where Rae is (js/audio.js crossfades when it changes)
  const TUNES = ['meadow', 'ice', 'jungle', 'grave'];
  const tune = () => {
    if (storyPlaying()) return 'story';
    if ($('title').style.display !== 'none') return 'menu';
    if (game.state === 'over') return null;
    if (game.state === 'won') return 'story';
    if (game.ship) return 'ship';
    if (!game.room) return null;
    if (game.enemies.some(e => e.boss && !e.dead)) return game.floorNum > LAST_FLOOR ? 'final' : 'boss';
    if (game.room.type === 'shop') return 'shop';
    return TUNES[chapterOf(Math.min(game.floorNum, LAST_FLOOR)) - 1];
  };

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    playMusic(tune());
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   // never backwards (the first frame can be stamped early)
    if (!paused && !hud.open) { input.poll(); game.update(dt); hud.tick(dt); }
    const s = fx.shake * fx.shake * 0.35;
    if (game.state === 'play' && game.p) {   // follow Rae, but never past the edge of the room
      const free = game.arrival ? 3.2 : 0;   // arriving by raft: the camera follows it in from the sea
      const ox = Math.max(0, (game.W - W) / 2) + free, oz = Math.max(0, (game.H - H) / 2) + free;
      const tx = Math.max(-ox, Math.min(ox, game.p.x)), tz = Math.max(-oz, Math.min(oz, game.p.z));
      const k = game.trans || game.snapCam ? 1 : 1 - Math.exp(-(game.arrival || game.settle > 0 ? 2.5 : 6) * dt); game.snapCam = false; game.settle = (game.settle || 0) - dt;
      look.x += (tx - look.x) * k; look.z += (tz - look.z) * k;
    }
    if (game.intro && game.state === 'play') { renderer.render(scene, viewCam = introView(game.intro)); return; }
    place(camDist);
    const onShip = !!(game.ship && game.state === 'play' && game.p);
    const deckBtns = onShip && !hud.open && !game.ship.sailing && $('title').style.display === 'none';
    zb.classList.toggle('on', deckBtns); menuBtn.classList.toggle('on', deckBtns); soundBtn.classList.toggle('on', deckBtns);
    if (!onShip) { if (shipZoom) { shipZoom = false; zoomIcon(); } zk = 0; }
    else {   // (setting sail pulls back to the overhead view, so the Carrot can sail off the screen)
      const sailing = !!game.ship.sailing, zt = shipZoom && !sailing ? 1 : 0;
      zk += (zt - zk) * (1 - Math.exp(-(sailing ? 2.2 : 4) * dt)); if (Math.abs(zt - zk) < 0.002) zk = zt;
    }
    if (zk > 0) { renderer.render(scene, viewCam = closeView(zk)); return; }
    viewCam = camera;
    camera.position.x += (Math.random() - 0.5) * s; camera.position.y += (Math.random() - 0.5) * s;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
// ?lineup: every boss (and Biggle and Tiggle) standing in rows, front on, at their real sizes.
// &yaw=180 turns them round, &only=fig,cino shows just those.
function lineup(renderer, q) {
  const names = q.get('only') ? q.get('only').split(',') : ['friggle', 'biggle', 'tiggle', ...BOSSES.filter(b => b !== 'friggle').flatMap(b => TYPES[b].partner ? [b, TYPES[b].partner] : [b])];
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf3ead8);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8e8, 1.9));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.6); sun.position.set(-4, 8, 10); scene.add(sun);
  const cols = Math.min(names.length, +(q.get('cols') || 7)), rows = Math.ceil(names.length / cols), cw = 2.6, rh = 3.9;
  const yaw = +(q.get('yaw') || 0) * Math.PI / 180;
  const labels = document.createElement('div'); document.body.appendChild(labels);
  names.forEach((t, i) => {
    prepEnemy(t);
    const c = i % cols, r = Math.floor(i / cols), x = (c - (cols - 1) / 2) * cw, y = -r * rh;
    const e = makeEnemy(t, 0, 0, 1); e.mvx = e.mvz = 0;
    e.mesh.position.set(x, y, 0); e.mesh.rotation.y = yaw; scene.add(e.mesh);
    if (e.anim) for (let k = 0; k < 30; k++) e.anim.update(1 / 30, e);
    e.mesh.traverse(o => { if (o.isMesh) o.material.opacity = 1; });
    const l = document.createElement('div'); l.textContent = TYPES[t].short || TYPES[t].name;
    l.style.cssText = 'position:fixed;font:700 15px system-ui;color:#4a3b2a;transform:translate(-50%,0);white-space:nowrap';
    l.dataset.x = x; l.dataset.y = y - 0.25; labels.appendChild(l);
  });
  const w = innerWidth, h = innerHeight, worldW = cols * cw + 0.4, worldH = rows * rh + 0.2, k = Math.max(worldW / w, worldH / h);
  const cam = new THREE.OrthographicCamera(-w * k / 2, w * k / 2, h * k / 2, -h * k / 2, 0.1, 100);
  const cy = 2.6 - (rows * rh) / 2 + 0.2;
  cam.position.set(0, cy + 2, 30); cam.lookAt(0, cy, 0);
  renderer.setSize(w, h, false); renderer.shadowMap.enabled = false;
  renderer.render(scene, cam);
  for (const l of labels.children) { const v = new THREE.Vector3(+l.dataset.x, +l.dataset.y, 0).project(cam); l.style.left = (v.x + 1) / 2 * w + 'px'; l.style.top = (1 - v.y) / 2 * h + 'px'; }
  for (const el of document.body.children) if (el !== labels && el.id !== 'game' && el.tagName !== 'SCRIPT') el.style.display = 'none';
  window.LINEUP = true;
}
start().catch(e => { $('loading').textContent = 'Something went wrong: ' + e.message; console.error(e); });
