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
document.body.classList.add("menu");

const overlay = document.getElementById("overlay");
const overlayMsg = document.getElementById("overlay-msg");
let started = false;
let paused = true;

function play() {
  if (Nights.ended) return;
  Sound.init();
  Sound.resume();
  if (!started) {
    const item = menuItems[menuChoice];
    if (item.scene) {
      // A scene in the manager's office first, then straight into its night
      // (a scene after the last night leads to "to be continued")
      Intro.start(item.scene, item.after ? () => Nights.toBeContinued() : () => { Nights.setUp(); Nights.begin(); });
    } else Nights.begin(); // "Night N" title card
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
  overlayMsg.textContent = "Paused";
  nightSelect.classList.add("hidden");
  startLabel.textContent = "Resume";
  overlay.classList.remove("hidden");
  document.body.classList.add("menu");
  Sound.setPaused(true);
  if (document.pointerLockElement) document.exitPointerLock();
}

// ---------- Scene / night select (title screen) ----------
// Click one, or use left / right on the D-pad or stick, then Start.
// The list runs in story order: Intro, Night 1, Briefing, Night 2, ...
const nightSelect = document.getElementById("night-select");
const nightButtons = document.getElementById("night-buttons");
const startLabel = document.getElementById("start-label");
const startBtn = document.getElementById("start-btn");
let navCooldown = 0;
let menuChoice = 0;

const menuItems = [{ label: "Intro", sub: "the start", scene: "intro", night: 0, start: "Start the Game" }];
NIGHTS.forEach((n, i) => {
  if (n.sceneBefore) menuItems.push({ label: "Briefing", sub: `after night ${i}`, scene: n.sceneBefore, night: i, start: "Play the Briefing" });
  const sub = n.flashlight ? "litter + flashlight" : n.statues ? "litter + statues" : "litter";
  menuItems.push({ label: `Night ${i + 1}`, sub, night: i, start: `Start Night ${i + 1}` });
  if (n.sceneAfter) menuItems.push({ label: "Briefing", sub: `after night ${i + 1}`, scene: n.sceneAfter, night: i, after: true, start: "Play the Briefing" });
});
menuItems.forEach((item, k) => {
  const b = document.createElement("button");
  b.className = "night-btn";
  b.innerHTML = `${item.label}<small>${item.sub}</small>`;
  b.addEventListener("click", (e) => { e.stopPropagation(); chooseNight(k); });
  nightButtons.appendChild(b);
});
function chooseNight(k) {
  if (started) return;
  menuChoice = Math.max(0, Math.min(menuItems.length - 1, k));
  const item = menuItems[menuChoice];
  Nights.selectNight(item.night); // (a scene leads into its night)
  [...nightButtons.children].forEach((b, i) => b.classList.toggle("selected", i === menuChoice));
  startLabel.textContent = item.start;
}
// ?night=2 in the address picks that night; otherwise the intro
chooseNight(new URLSearchParams(location.search).get("night")
  ? menuItems.findIndex((it) => !it.scene && it.night === Nights.index) : 0);

startBtn.addEventListener("click", (e) => { e.stopPropagation(); play(); });
// Clicking anywhere on the pause screen resumes
overlay.addEventListener("click", () => { if (started) play(); });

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

  // Controller: A to start / resume, Menu to pause or resume
  if (Nights.ended) {
    // End of night screen: A picks "Start next night"
    if (Input.confirmPressed()) Nights.nextNight();
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else if (paused) {
    // Title screen: left / right picks a night
    if (!started) {
      navCooldown -= dt;
      const m = Input.getMove();
      if (Math.abs(m.x) < 0.3) navCooldown = 0;
      else if (navCooldown <= 0) {
        chooseNight(menuChoice + Math.sign(m.x));
        navCooldown = 0.3;
      }
    }
    if (Input.confirmPressed() || Input.pausePressed()) play();
    Input.consumeLook(dt); // throw away any look input while paused
    Input.interactQueued = false;
  } else if (Intro.active) {
    // The job interview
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
    // Jumpscare: no control, the monster has the camera
    Monster.update(dt, time, camera);
    Input.consumeLook(dt);
    Input.interactQueued = false;
  } else {
    if (Input.pausePressed()) pause();
    else {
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
  if (Intro.active) renderer.render(Intro.scene, Intro.camera);
  else renderer.render(scene, camera);
}

frame();
