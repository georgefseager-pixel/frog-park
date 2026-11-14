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
    if (menuChoice === -1) {
      // The intro first, then straight into Night 1
      Intro.start(() => { Nights.setUp(); Nights.begin(); });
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
  if (!started || paused || Nights.ended || Monster.caught) return;
  paused = true;
  overlayMsg.textContent = "Paused";
  nightSelect.classList.add("hidden");
  startLabel.textContent = "Resume";
  overlay.classList.remove("hidden");
  document.body.classList.add("menu");
  Sound.setPaused(true);
  if (document.pointerLockElement) document.exitPointerLock();
}

// ---------- Intro / night select (title screen) ----------
// Click one, or use left / right on the D-pad or stick, then Start.
// -1 = the intro (the start of the game), 0 = Night 1, 1 = Night 2, ...
const nightSelect = document.getElementById("night-select");
const nightButtons = document.getElementById("night-buttons");
const startLabel = document.getElementById("start-label");
const startBtn = document.getElementById("start-btn");
let navCooldown = 0;
let menuChoice = -1;

const menuItems = [{ label: "Intro", sub: "the start", choice: -1 }]
  .concat(NIGHTS.map((n, i) => ({ label: `Night ${i + 1}`, sub: n.statues ? "litter + statues" : "litter", choice: i })));
menuItems.forEach((item) => {
  const b = document.createElement("button");
  b.className = "night-btn";
  b.innerHTML = `${item.label}<small>${item.sub}</small>`;
  b.addEventListener("click", (e) => { e.stopPropagation(); chooseNight(item.choice); });
  nightButtons.appendChild(b);
});
function chooseNight(c) {
  if (started) return;
  menuChoice = Math.max(-1, Math.min(NIGHTS.length - 1, c));
  Nights.selectNight(Math.max(0, menuChoice)); // (the intro leads into Night 1)
  [...nightButtons.children].forEach((b, k) => b.classList.toggle("selected", k === menuChoice + 1));
  startLabel.textContent = menuChoice === -1 ? "Start the Game" : `Start Night ${Nights.number}`;
}
// ?night=2 in the address picks that night; otherwise the intro
chooseNight(new URLSearchParams(location.search).get("night") ? Nights.index : -1);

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
    }
  }
  if (!started) Player.update(0, camera); // place the camera for the title screen

  World.update(dt, time, Player.pos, camera);
  if (Intro.active) renderer.render(Intro.scene, Intro.camera);
  else renderer.render(scene, camera);
}

frame();
