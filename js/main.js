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
  if (!started) Nights.begin(); // first time: "Night 1" title card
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
  if (!started || paused || Nights.ended) return;
  paused = true;
  overlayMsg.textContent = "Paused";
  overlay.classList.remove("hidden");
  document.body.classList.add("menu");
  Sound.setPaused(true);
  if (document.pointerLockElement) document.exitPointerLock();
}

overlay.addEventListener("click", play);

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
    if (Input.confirmPressed() || Input.pausePressed()) play();
    Input.consumeLook(dt); // throw away any look input while paused
    Input.interactQueued = false;
  } else {
    if (Input.pausePressed()) pause();
    else {
      Player.update(dt, camera);
      Litter.update(dt, time, camera);
      Nights.update(dt, time);
      Statues.update(dt, time);
    }
  }
  if (!started) Player.update(0, camera); // place the camera for the title screen

  World.update(dt, time, Player.pos, camera);
  renderer.render(scene, camera);
}

frame();
