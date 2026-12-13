// Starts the toy and runs the loop: step the simulation, play its events, draw.
import { Sim } from './sim.js';
import { Camera } from './camera.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { Sound, buzz } from './audio.js';

const STEP = 1 / 60;

const canvas = document.getElementById('game');
const hintEl = document.getElementById('hint');
const soundBtn = document.getElementById('sound');

const sim = new Sim((Date.now() & 0x7fffffff) || 1);
const cam = new Camera();
let renderer;
try {
  renderer = new Renderer(canvas, sim, cam);
} catch (err) {
  // No 3D graphics on this device or browser.
  hintEl.textContent = 'Sorry, this browser cannot show 3D graphics';
  hintEl.classList.add('show');
  throw err;
}
const sound = new Sound();

// A short guided discovery: each hint goes away once the player has done it.
const hints = [
  ['grab', 'Press a frog to pick it up'],
  ['toss', 'Flick and let go to toss it'],
  ['splash', 'Try landing one in the pond'],
];
let hintStep = 0;
function showHint() {
  if (hintStep < hints.length) {
    hintEl.textContent = hints[hintStep][1];
    hintEl.classList.add('show');
  } else {
    hintEl.classList.remove('show');
  }
}
function did(what) {
  if (hintStep < hints.length && hints[hintStep][0] === what) {
    hintStep++;
    hintEl.classList.remove('show');
    setTimeout(showHint, 900);
  }
}
showHint();

const input = new Input(canvas, sim, cam, {
  onFirstTouch: () => sound.unlock(),
  onGrab: () => did('grab'),
  onRelease: (frog, toss) => { if (toss) did('toss'); },
});

function setSoundButton() {
  soundBtn.classList.toggle('off', sound.muted);
  soundBtn.setAttribute('aria-pressed', String(!sound.muted));
  soundBtn.setAttribute('aria-label', sound.muted ? 'Turn sound on' : 'Turn sound off');
}
soundBtn.addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  setSoundButton();
});
setSoundButton();

// How loud something is depends on how far it is from the middle of the screen.
function loudness(x, y) {
  const d = Math.hypot(x - cam.x, y - cam.y) * cam.zoom;
  const reach = Math.hypot(cam.vw, cam.vh) * 0.75;
  return Math.max(0, 1 - d / reach);
}

function handle(e) {
  switch (e.type) {
    case 'pickup':
      sound.squeak(e.pitch);
      buzz(8);
      break;
    case 'toss':
      sound.whee(e.speed, e.pitch);
      break;
    case 'bounce':
      sound.boing(e.strength);
      renderer.dust(e.x, e.y, e.strength);
      if (e.n === 1) buzz(10);
      break;
    case 'thud':
      sound.thud(e.strength);
      break;
    case 'splash':
      if (e.small) sound.plip(); else { sound.splash(e.strength); buzz(14); did('splash'); }
      renderer.splash(e.x, e.y, e.strength, e.small);
      break;
    case 'skip':
      sound.plip();
      renderer.splash(e.x, e.y, e.strength, true);
      break;
    case 'padland':
      sound.sparkle();
      sound.boing(0.4);
      renderer.stars(e.x, e.y);
      buzz(10);
      did('splash');
      break;
    case 'joy': {
      const f = sim.frogById(e.id);
      setTimeout(() => renderer.hearts(f.x, f.y), 550);
      break;
    }
    case 'bonk':
      sound.rustle();
      renderer.leaves(e.x, e.y, e.z);
      break;
    case 'bump':
      sound.squeak(e.pitch * 1.3);
      break;
    case 'knock':
      sound.thud(0.25 + e.strength * 0.4);
      sound.squeak(e.pitch * (e.onTop ? 1.5 : 1.3));
      renderer.dust(e.x, e.y, e.strength * 0.8);
      if (e.strength > 0.7) renderer.stars(e.x, e.y);
      buzz(12);
      break;
    case 'dizzy':
      sound.wobble();
      break;
    case 'shake':
      renderer.splash(e.x, e.y, 0.3, true);
      break;
    case 'ripple':
      renderer.ripple(e.x, e.y, e.size);
      break;
    case 'croak':
      sound.croak(e.pitch, loudness(e.x, e.y) * 0.8);
      break;
  }
}

function resize() {
  renderer.resize();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

let last = performance.now();
let acc = 0;
function frame(now) {
  // A long gap means the tab was hidden: the town simply waited.
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  input.update(dt);
  cam.update(dt);
  while (acc >= STEP) {
    sim.update(STEP);
    acc -= STEP;
  }
  for (const e of sim.drainEvents()) handle(e);
  renderer.draw(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for poking at the toy from the browser console and for automated checks.
window.froggy = { sim, cam, renderer, input, sound };
