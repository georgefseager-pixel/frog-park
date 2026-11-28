// ============================================================
// main.js — renderer, the isometric camera, and the game loop
// ============================================================

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x9fd4e8);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x9fd4e8, 40, 80);

// ---- lights: warm daylight with soft shadows ----
scene.add(new THREE.HemisphereLight(0xfff4e2, 0x7a6a58, 0.72));
const sun = new THREE.DirectionalLight(0xfff0d8, 0.62);
sun.position.set(7, 16, 9);
sun.target.position.set(0, 0, -1);
sun.castShadow = true;
const lowEnd = (window.devicePixelRatio || 1) > 2.5 || /Android|iPhone|iPad/i.test(navigator.userAgent);
sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 45 });
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

// ---- the camera: orthographic, from the front and a little to the right ----
const CAM = {
  azimuth: THREE.MathUtils.degToRad(18),   // swung this far round to the east
  elevation: THREE.MathUtils.degToRad(54), // looking down this steeply
  distance: 40,
  target: new THREE.Vector3(1, 0, -4),
  viewH: 10,
};
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
// ground directions for "right" and "up" on screen (used for movement)
const camRight = new THREE.Vector3(Math.cos(CAM.azimuth), 0, -Math.sin(CAM.azimuth));
const camUp = new THREE.Vector3(-Math.sin(CAM.azimuth), 0, -Math.cos(CAM.azimuth));

function resize() {
  const w = window.innerWidth, h = window.innerHeight, aspect = w / h;
  renderer.setSize(w, h);
  // Portrait (the way it's meant to be played): about 9 m across, so the
  // camera follows you side to side and the whole restaurant fits top to
  // bottom. Wider screens: about 10 m top to bottom.
  CAM.viewH = aspect >= 1 ? 9.6 : Math.max(9.6, 9.2 / aspect);
  CAM.portrait = aspect < 1;
  const halfH = CAM.viewH / 2, halfW = halfH * aspect;
  Object.assign(camera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
  camera.updateProjectionMatrix();
  CAM.halfW = halfW;
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 200));
resize();

// How far down the screen the HUD reaches (top bar + order tickets), in
// pixels. Measured now and then, not every frame.
let hudPx = 60, hudCheckT = 0;
function hudBottom() {
  const now = performance.now();
  if (now - hudCheckT > 250) {
    hudCheckT = now;
    const checklist = document.getElementById("checklist");
    const tickets = document.getElementById("tickets");
    let b = hudPx;
    // (ignore the checklist while it's dropped down: that's a menu, not HUD)
    if (checklist.classList.contains("collapsed") || checklist.classList.contains("finished")) b = document.getElementById("topbar").getBoundingClientRect().bottom;
    if (tickets.children.length) b = Math.max(b, tickets.getBoundingClientRect().bottom);
    if (document.body.classList.contains("playing")) hudPx = b + 4;
  }
  return hudPx;
}

function updateCamera(dt, snap) {
  // follow the player, but keep the view inside the restaurant and the street
  const want = new THREE.Vector3(Player.pos.x, 0, Player.pos.z - 0.6);
  const lim = Math.max(0, 11.5 - CAM.halfW);
  want.x = Math.max(-lim, Math.min(lim, want.x));
  // Don't show much beyond the back wall (keep its top just under the HUD)
  // or past the road at the front. On a tall phone the whole restaurant
  // fits top to bottom, so the kitchen sits at the top and the street
  // under your thumbs at the bottom.
  // (the top of the back wall sits just under the HUD, whatever its height)
  const halfH = CAM.viewH / 2, sinE = Math.sin(CAM.elevation), cosE = Math.cos(CAM.elevation);
  const hudFrac = Math.min(0.45, hudBottom() / window.innerHeight);
  const topLimit = halfH * (1 - 2 * hudFrac) - 0.1;
  const zMin = (topLimit - World.TALL * cosE) / sinE + World.Z0;
  const zMax = 11.5 - halfH / sinE;
  want.z = zMin > zMax ? zMin : Math.max(zMin, Math.min(zMax, want.z));
  if (snap) CAM.target.copy(want);
  else CAM.target.lerp(want, 1 - Math.exp(-5 * dt));
  const ce = Math.cos(CAM.elevation);
  camera.position.set(
    CAM.target.x + Math.sin(CAM.azimuth) * ce * CAM.distance,
    CAM.target.y + Math.sin(CAM.elevation) * CAM.distance,
    CAM.target.z + Math.cos(CAM.azimuth) * ce * CAM.distance);
  camera.lookAt(CAM.target);
}

// ---- build everything ----
World.build(scene);
Player.init(scene);
Fx.init(scene);
UI.init();
Tutorial.init();
Kitchen.init(scene, camera);
Customers.init(scene, camera);
Suspicion.init();
Input.init();
updateCamera(0, true);

// ---- title, pause ----
const titleEl = document.getElementById("title");
const pauseEl = document.getElementById("pause");
let state = "title";

function start() {
  if (state !== "title") return;
  Sound.init();
  state = "play";
  titleEl.classList.add("hidden");
  document.body.classList.add("playing");
  // phones: go fullscreen and stay upright if the browser lets us
  if (Input.mode === "touch") {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      const p = req.call(el, { navigationUI: "hide" });
      if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("portrait").catch(() => {})).catch(() => {});
    }
  }
  Input.clear();
}
titleEl.addEventListener("pointerup", start);
window.addEventListener("keydown", (e) => { if (state === "title" && !e.repeat) start(); });

function setPaused(p) {
  if (state === "title") return;
  state = p ? "paused" : "play";
  pauseEl.classList.toggle("hidden", !p);
  Input.clear();
}
document.getElementById("btn-resume").addEventListener("click", () => setPaused(false));
function restart() {
  Customers.reset();
  Kitchen.reset();
  Player.reset();
  Tutorial.reset();
  Suspicion.reset();
  updateCamera(0, true);
}
document.getElementById("btn-restart").addEventListener("click", () => { restart(); setPaused(false); });
const caughtEl = document.getElementById("caught");
function busted() {
  state = "caught";
  Sound.siren();
  const n = Customers.victims.length;
  document.getElementById("caught-text").textContent = Customers.escapedName
    ? Customers.escapedName + " limped out of the front door and went straight to the police. Oops."
    : n
    ? "The neighbours noticed. " + Customers.victims.slice(-3).join(", ") + (n > 3 ? " and " + (n - 3) + " more" : "") + " won't be coming back for dinner... and neither will anyone else."
    : "The neighbours got suspicious. The police have closed the restaurant.";
  document.getElementById("caught-stats").textContent = "Takings: £" + Customers.money + " · Happy customers: " + Customers.happy + " · Ingredients sourced: " + n;
  caughtEl.classList.remove("hidden");
}
document.getElementById("btn-again").addEventListener("click", () => {
  caughtEl.classList.add("hidden");
  restart();
  state = "play";
  Input.clear();
});
const soundBtn = document.getElementById("btn-sound");
soundBtn.addEventListener("click", () => {
  Sound.setMuted(!Sound.muted);
  soundBtn.textContent = Sound.muted ? "Sound: off" : "Sound: on";
});
document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play") setPaused(true); });

// ---- the loop ----
let last = performance.now();
let inFreezer = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  Input.poll();

  if (state === "title") {
    // a slow drift round the kitchen behind the title
    Input.clear();
  } else if (state === "caught") {
    Input.clear();
  } else if (Input.pressed("pause")) {
    setPaused(state === "play");
  }

  if (state === "play") {
    const grab = Input.pressed("grab");
    const usePressed = Input.pressed("use");
    const dash = Input.pressed("dash");
    Player.update(dt, camRight, camUp, dash);
    Customers.update(dt, Player);
    Kitchen.update(dt, Player, Input.held("use"), usePressed);
    if (grab) Kitchen.grab(Player);
    // (re-target after grabbing so labels are right straight away)
    Kitchen.pickTarget(Player);
    UI.update(dt, Kitchen.describe(Player));
    World.updateDoors(dt, [Player.pos, ...Customers.positions()]);
    const zone = World.zoneAt(Player.pos.x, Player.pos.z);
    if (zone === "freezer" && !inFreezer) Tutorial.done("freezer");
    inFreezer = zone === "freezer";
    if (Suspicion.update(dt, Player)) busted();
    // the loose "for" on the sign sways in the breeze, and hangs lower
    // with every... ingredient you source
    if (World.forBoard) World.forBoard.rotation.z = -Math.min(1.5, 0.55 + Customers.victims.length * 0.25) + Math.sin(now / 900) * 0.05;
    updateCamera(dt);
  } else if (state === "paused") {
    Input.clear();
  } else {
    Player.animate(dt);
  }
  Fx.update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// for testing from the console
window.Game = { Player, Kitchen, World, Input, Tutorial, Customers, Suspicion, get state() { return state; } };
