import './net.js';   // (downloads that drop are tried again)
import * as THREE from 'three';
import { Rae } from './rae.js';
import { createInput } from './input.js';
import { createHud, preloadIcons } from './hud.js';
import { loadIcons, iconUrl } from './icons.js';
import { createFx } from './fx.js';
import { Game } from './game.js';
import { loadFrogs, loadExtras } from './frogs.js';
import { loadRabbits } from './rabbits.js';
import { COLOURS, prepEnemy, makeEnemy, BOSSES, TYPES } from './enemies.js';
import { playStory, preloadStory, storyPlaying } from './story.js';
import { watchUpdates } from './update.js';
import { playMusic } from './audio.js';
import { settingsScreen } from './settings.js';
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
  // bigger; in a bigger room the camera follows Rae. (Turning the phone changes it; rooms already made
  // keep their size, and the camera follows Rae round any part that doesn't fit.)
  let W = 7, H = 9;
  const look = new THREE.Vector3();

  // Fit the whole room on screen; on a tall screen leave the bottom free for thumbs.
  const zoom = +new URLSearchParams(location.search).get('zoom') || 0;   // for looking at Rae up close
  let camDist = 30;
  const corners = [];
  // The screen's shape decides the shape of the rooms (upright 7 x 9, sideways 11 x 7). Turning the phone
  // mid-floor keeps the rooms already made, so the camera frames the shape the floor was made for (the
  // whole room still shows, with more around it) and the next floor is made for the new shape.
  const screenShape = () => innerHeight > innerWidth ? [7, 9] : [11, 7];
  let game = null, fitted = '';
  const dims = () => {
    [W, H] = (game && game.shape) || screenShape(); fitted = W + 'x' + H;
    corners.length = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) corners.push(new THREE.Vector3(sx * (W / 2 + 0.8), sz < 0 ? 0.8 : 0, sz * (H / 2 + 0.8)));
  };
  const v = new THREE.Vector3();
  function place(d) { camera.position.set(look.x, d * Math.sin(TILT), look.z + d * Math.cos(TILT)); camera.lookAt(look.x, zoom ? 0.6 : 0, look.z); camera.updateMatrixWorld(); }
  function bounds() { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const c of corners) { v.copy(c).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1 }; }
  function fit() {
    dims();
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
  const resized = () => { if (game) [game.VW, game.VH] = screenShape(); fit(); };
  fit(); addEventListener('resize', resized); addEventListener('orientationchange', () => setTimeout(resized, 300));

  let viewCam = camera;   // the camera the last frame was drawn with (the ship's close-up, the boss intro)
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const groundAt = (x, y) => { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, viewCam); return ray.ray.intersectPlane(ground, hit); };

  const icons = loadIcons();   // the icon sheet (js/icons.js), fetched alongside the models
  for (const f of ['title.webp', 'story/menu-tall.webp']) new Image().src = `ui/${f}?v=${window.GAME_VERSION}`;   // (and the menu's pictures, so they're in when it shows)
  const rae = await Rae.load(`models/rae.glb?v=${window.GAME_VERSION}`, 1.05);
  rae.setCentreHeight(0);
  $('loading').textContent = 'Waking the frogs…';
  await loadFrogs(Object.values(COLOURS));
  prepEnemy('biggle'); prepEnemy('tiggle');   // they can turn up in any room
  const extras = loadExtras(); loadRabbits();
  $('loading').textContent = 'Painting the icons…';
  await Promise.race([icons, new Promise(ok => setTimeout(ok, 15000))]);   // (on a very slow connection, don't wait forever)
  const fx = createFx(scene), hud = createHud(), input = createInput($('touch'));
  game = new Game({ scene, fx, hud, input, rae, W, H, groundAt });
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
  const menuBtn = $('menubtn'); menuBtn.innerHTML = `<img src="${iconUrl('hutch')}" alt="">`;
  menuBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
  menuBtn.addEventListener('click', ev => { ev.stopPropagation(); showMenu(); });
  // Settings (js/settings.js): from the menu, the cog on the ship, and the pause card in a run
  const ink = '#5a3a2e';
  const cogSvg = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="none" stroke="${ink}" stroke-width="5" stroke-dasharray="4.3 4.34"/><circle cx="16" cy="16" r="8" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="16" cy="16" r="2.6" fill="${ink}"/></svg>`;
  const pauseSvg = `<svg viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="2" fill="${ink}"/><rect x="14" y="4" width="5" height="16" rx="2" fill="${ink}"/></svg>`;
  let settingsOpen = false;
  const openSettings = settingsScreen(o => { settingsOpen = o; input.release(); });
  const soundBtn = $('soundbtn'); soundBtn.innerHTML = cogSvg;
  soundBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
  soundBtn.addEventListener('click', ev => { ev.stopPropagation(); fx.unlockAudio(); openSettings(); });
  $('setbtn').addEventListener('click', () => { fx.unlockAudio(); openSettings(); });
  $('listset').addEventListener('click', () => openSettings());
  const pauseBtn = $('pausebtn'); pauseBtn.innerHTML = pauseSvg;
  pauseBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
  pauseBtn.addEventListener('click', ev => { ev.stopPropagation(); if (game.state !== 'play') return; paused = true; input.release(); hud.showItems(); });
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('button')) fx.sfx.tap(); }, true);   // a soft tick on every button
  {   // the menu's picture: painted (ui/story/menu.webp) if there is one; else a pond drawn in CSS with icons bobbing on it
    const bg = document.querySelector('.menubg'), im = new Image();
    im.onload = () => { bg.style.backgroundImage = `url("${im.src}")`; bg.classList.add('painted'); };
    const tall = true;   // (the game is played upright: the tall painting)
    im.onerror = () => { if (tall && im.src.includes('-tall')) im.src = `ui/story/menu.webp?v=${window.GAME_VERSION}`; };
    im.src = `ui/story/menu${tall ? '-tall' : ''}.webp?v=${window.GAME_VERSION}`;
    const pics = { f1: 'frog', f2: 'frog', f3: 'frogking', b1: 'bunny', r1: 'rae-full', pad1: 'lily', pad2: 'lily' };
    for (const k in pics) bg.querySelector('.' + k).src = iconUrl(pics[k]);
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
  const zoomIcon = () => { zb.innerHTML = `<img src="${iconUrl(shipZoom ? 'zoomout' : 'zoomin')}" alt="">`; zb.setAttribute('aria-label', shipZoom ? 'Zoom out' : 'Zoom in'); };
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
  preloadIcons();   // (only if the icon sheet couldn't be fetched: every icon on its own)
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
    if (!paused && !hud.open && !settingsOpen) { input.poll(); game.update(dt); hud.tick(dt); }
    if (game.shape && game.shape.join('x') !== fitted) fit();   // (a new floor, made for a turned screen)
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
    const inRun = game.state === 'play' && !game.ship && !!game.p && $('title').style.display === 'none' && !storyPlaying();
    pauseBtn.classList.toggle('on', inRun && !paused && !hud.open && !settingsOpen);
    input.show(game.state === 'play' && !!game.p && !(game.ship && game.ship.sailing) && $('title').style.display === 'none' && !storyPlaying() && !paused && !hud.open && !settingsOpen && !game.intro);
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
// If it still can't load (no signal at all): say so kindly, with a button to try again
start().catch(e => {
  console.error(e);
  const box = $('loading'); box.style.display = 'flex'; box.style.flexDirection = 'column'; box.style.gap = '14px'; box.style.textAlign = 'center'; box.style.padding = '24px';
  const net = /load failed|failed to fetch|network/i.test(e && e.message || '');
  box.innerHTML = `<div>${net ? 'Rae couldn\'t download everything.<br>Check your connection.' : 'Something went wrong.'}</div>
    <button style="font: inherit; font-size: 18px; padding: 10px 26px; border-radius: 16px; border: 3px solid #5a3a2e; background: #fff6e8; color: #5a3a2e; text-shadow: none">Try again</button>
    <div style="font-size: 12px; font-weight: 600; opacity: 0.8">${String(e && e.message || e).replace(/[<&]/g, '')}</div>`;
  box.querySelector('button').addEventListener('click', () => location.reload());
});
