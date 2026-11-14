// ============================================================
// main.js — sets things up and runs the game loop
// ============================================================

const renderer = new THREE.WebGLRenderer({ antialias: false });
// Drawn at a slightly lower resolution then scaled up: a chunky, retro feel
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1) * 0.75);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.imageRendering = "pixelated";
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 600);

World.build(scene);
Litter.build(scene);
Statues.init(scene);
Monster.init(scene);
Flashlight.init(scene, camera);
Biggle.init(scene);
Nights.init(scene);
Settings.load();
Menu.init();
Atmos.init();
document.body.classList.add("menu");

const overlay = document.getElementById("overlay");
let started = false;
let paused = true;

function play() {
  if (Nights.ended) return;
  Sound.init();
  Settings.apply(); // (the volume, now there's sound)
  Sound.resume();
  if (!started) {
    const item = menuItems[menuChoice];
    if (item.scene) {
      // A scene in the manager's office first, then straight into its night
      // (a scene after the last night leads to "to be continued")
      Intro.start(item.scene, item.after ? () => Nights.toBeContinued() : () => { Nights.setUp(); Nights.begin(); });
    } else {
      Nights.begin(); // "Night N" title card
      fadeIn();
    }
  }
  started = true;
  paused = false;
  overlay.classList.add("hidden");
  document.body.classList.remove("menu");
  Sound.setPaused(false);
  // Mouse look needs the pointer locked (not needed on a controller)
  if (Input.mode === "keyboard" && renderer.domElement.requestPointerLock) {
    const p = renderer.domElement.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  }
}

function pause() {
  if (!started || paused || Nights.ended || Monster.caught || Biggle.caught || Biggle.revealing) return;
  paused = true;
  Menu.open("pause");
  overlay.classList.remove("hidden");
  document.body.classList.add("menu");
  Sound.setPaused(true);
  if (document.pointerLockElement) document.exitPointerLock();
}

// Fade in from black (starting a night straight from the title screen)
function fadeIn() {
  const black = document.getElementById("blackout");
  black.style.transition = "none";
  black.classList.add("on");
  void black.offsetWidth;
  black.style.transition = "";
  black.classList.remove("on");
}

// ---------- Scene / night select (title screen) ----------
// Click one, or use left / right on the D-pad or stick, then Start.
// The list runs in story order: Intro, Night 1, Briefing, Night 2, ...
const nightButtons = document.getElementById("night-buttons");
const startLabel = document.getElementById("start-label");
const startBtn = document.getElementById("start-btn");
let menuChoice = 0;

const menuItems = [{ label: "Intro", sub: "the start", scene: "intro", night: 0, start: "Start the Game", id: "scene:intro" }];
NIGHTS.forEach((n, i) => {
  if (n.sceneBefore) menuItems.push({ label: "Briefing", sub: `after night ${i}`, scene: n.sceneBefore, night: i, start: "Play the Briefing", id: "scene:" + n.sceneBefore });
  const sub = n.flashlight ? "litter + flashlight" : n.statues ? "litter + statues" : "litter";
  menuItems.push({ label: `Night ${i + 1}`, sub, night: i, start: `Start Night ${i + 1}`, id: "night:" + i });
  if (n.sceneAfter) menuItems.push({ label: "Briefing", sub: `after night ${i + 1}`, scene: n.sceneAfter, night: i, after: true, start: "Play the Briefing", id: "scene:" + n.sceneAfter });
});
const storyOrder = menuItems.map((it) => it.id);
// Remember how far you've got (called when a scene or night starts)
function reached(id) { Progress.reach(id, storyOrder); }

const saved = Progress.get();
const savedIndex = storyOrder.indexOf(saved);
menuItems.forEach((item, k) => {
  const b = document.createElement("button");
  b.className = "night-btn";
  b.innerHTML = `${item.label}<small>${item.sub}</small>`;
  if (k === savedIndex) b.classList.add("saved"); // where you got to
  b.addEventListener("click", (e) => { e.stopPropagation(); chooseNight(k); });
  nightButtons.appendChild(b);
});
function chooseNight(k) {
  if (started) return;
  menuChoice = Math.max(0, Math.min(menuItems.length - 1, k));
  const item = menuItems[menuChoice];
  Nights.selectNight(item.night); // (a scene leads into its night)
  [...nightButtons.children].forEach((b, i) => b.classList.toggle("selected", i === menuChoice));
  startLabel.textContent = menuChoice === savedIndex && menuChoice > 0 ? `Continue: ${item.label}` : item.start;
}
// ?night=2 in the address picks that night; otherwise wherever you got to last time
chooseNight(new URLSearchParams(location.search).get("night")
  ? menuItems.findIndex((it) => !it.scene && it.night === Nights.index)
  : Math.max(0, savedIndex));
Menu.open("title");

startBtn.addEventListener("click", (e) => { e.stopPropagation(); play(); });
// Clicking the dark background of the pause screen resumes
overlay.addEventListener("click", (e) => { if (started && Menu.view === "pause" && e.target === overlay) play(); });

// Esc releases the mouse, which pauses the game
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && Input.mode === "keyboard") pause();
});
window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") pause();
});
// Clicking the game while playing (e.g. after alt-tab) grabs the mouse again
renderer.domElement.addEventListener("click", () => {
  if (!paused && !document.pointerLockElement) renderer.domElement.requestPointerLock();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let time = 0;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;
  Input.poll();
  let playing = false;

  if (Nights.ended) {
    // End of night screen: A picks "Start next night"
    if (Input.confirmPressed()) Nights.nextNight();
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else if (paused) {
    // Title / pause / settings menus
    Menu.update(dt, (dir) => chooseNight(menuChoice + dir));
    Input.consumeLook(dt); // throw away any look input while paused
    Input.interactQueued = false;
  } else if (Intro.active) {
    // A scene in the manager's office
    if (Input.pausePressed()) pause();
    else Intro.update(dt);
  } else if (Biggle.revealing) {
    // The flashlight cutscene: you turn round on your own
    Biggle.updateReveal(dt, camera);
    Flashlight.update(dt, time);
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else if (Biggle.caught) {
    // Biggle Baggle's jumpscare
    Biggle.update(dt, time, camera);
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else if (Monster.caught) {
    // Friggle Fraggle's jumpscare: no control, the monster has the camera
    Monster.update(dt, time, camera);
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else {
    if (Input.pausePressed()) pause();
    else {
      playing = true;
      Player.update(dt, camera);
      Litter.update(dt, time, camera);
      Nights.update(dt, time);
      Statues.update(dt, time);
      Monster.update(dt, time, camera);
      if (!Monster.caught) Biggle.update(dt, time, camera);
      Flashlight.update(dt, time);
    }
  }
  if (!started) Player.update(0, camera); // place the camera for the title screen

  World.update(dt, time, Player.pos, camera);
  Atmos.update(dt, time, playing);
  if (Intro.active) renderer.render(Intro.scene, Intro.camera);
  else renderer.render(scene, camera);
}

frame();
