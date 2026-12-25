// Starts the game and runs the loop: step the simulation, play its events, draw.
// Also loads and saves the town, and connects the buttons in ui.js to the simulation.
import { Sim } from './sim.js';
import { Camera } from './camera.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { Sound, buzz, setBuzz, buzzing, canBuzz } from './audio.js';
import { Music } from './music.js';
import { UI } from './ui.js';
import { KINDS, dayFrac, NIGHT_AT, canPlace, squareFor, rect, buildingById, unlocked, sizeFor, SIZES, UPGRADES, GOODS, costOf, costWords, canPay, nameOf } from './town.js';
import { ILLS } from './health.js';
import { weatherNow, seasonOf } from './seasons.js';
import { AREAS, pondAt } from './world.js';
import { gapAt, areaName, trails } from './valley.js';
import { pondName } from './water.js';
import { RABBITS } from './rabbits.js';
import { Title, summary } from './title.js';
import { cleanName } from './levels.js';
import { boardOf } from './outings.js';
import { pictureAhead } from './pictures.js';

const STEP = 1 / 60;
// Three places to keep a town. The first is where towns were saved before there were three.
const SLOTS = [1, 2, 3];
const slotKey = (n) => (n === 1 ? 'froggy-village-1' : `froggy-village-1-slot${n}`);
let slot = 1;
try { slot = SLOTS.includes(+localStorage.getItem('froggy-slot')) ? +localStorage.getItem('froggy-slot') : 1; } catch { /* storage can be blocked */ }
// Set just before a reload: a new town to found at this level, or a town to go straight into.
let foundLevel = null, foundName = '', straightIn = false;
try {
  foundLevel = sessionStorage.getItem('froggy-new');
  foundName = sessionStorage.getItem('froggy-name') || '';
  sessionStorage.removeItem('froggy-name');
  straightIn = !!foundLevel || sessionStorage.getItem('froggy-skip') === '1';
  sessionStorage.removeItem('froggy-new');
  sessionStorage.removeItem('froggy-skip');
} catch { /* ignore */ }

const canvas = document.getElementById('game');
const hintEl = document.getElementById('hint');

// ---- loading ----

function load(n = slot) {
  try {
    const text = localStorage.getItem(slotKey(n));
    if (!text) return null;
    const data = JSON.parse(text);
    return data && data.v === 1 ? data : null;
  } catch {
    return null;
  }
}

let sim;
const saved = foundLevel ? null : load();
try {
  sim = saved ? new Sim(saved.seed, saved) : null;
} catch (err) {
  // A save this version cannot read: start afresh rather than not at all.
  console.warn('Could not load the saved town', err);
  sim = null;
}
if (!sim) sim = new Sim((Date.now() & 0x7fffffff) || 1, null, foundLevel || 'normal', foundName);

const cam = new Camera();
// A town carried on from a save opens on its stump, the middle of town, rather than the pond.
{
  const stump = saved && sim.town.buildings.find((b) => b.kind === 'stump');
  if (stump && sim.town.buildings.length > 6) { const r = rect(stump); cam.x = r.mx; cam.y = r.my + 150; }
}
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
const music = new Music(sound);
sound.weather(weatherNow(sim.town));

let saving = true;
// A town is only kept once it has been chosen: loaded, or founded with a level and a name.
let begun = !!saved || straightIn;
function save() {
  if (!saving || !begun) return;
  try { localStorage.setItem(slotKey(slot), JSON.stringify(sim.save())); } catch { /* storage full or blocked */ }
}
// Goes to another town (or a new one) by starting the page again.
let leaving = false;
function reloadInto(n, level = null, name = '') {
  if (leaving) return;
  leaving = true;
  if (sim.time > 0) save();
  saving = false;
  try {
    localStorage.setItem('froggy-slot', String(n));
    if (level) { localStorage.removeItem(slotKey(n)); sessionStorage.setItem('froggy-new', level); sessionStorage.setItem('froggy-name', name); }
    else { sessionStorage.removeItem('froggy-new'); sessionStorage.setItem('froggy-skip', '1'); }
  } catch { /* ignore */ }
  // A soft fade, rather than a blink, on the way to the other town.
  document.body.classList.add('leaving');
  setTimeout(() => location.reload(), 220);
}
let saveSoon = 0; // seconds until a save that something asked for
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

// ---- speed ----

let speed = 1; // 0 paused, 1 normal, 2 fast
function setSpeed(s) {
  speed = s;
  document.body.classList.toggle('paused', s === 0);
}

// ---- placing a building ----

let plan = null; // { kind, cx, cy, ok, why }
function planAt(world) {
  if (!plan) return;
  const sq = squareFor(plan.kind, world.x, world.y);
  if (sq.cx === plan.cx && sq.cy === plan.cy && plan.checked) return;
  plan.cx = sq.cx; plan.cy = sq.cy;
  recheck();
}
function recheck() {
  if (!plan) return;
  const check = canPlace(sim.town, sim.world, plan.kind, plan.cx, plan.cy);
  plan.ok = check.ok;
  plan.why = check.why || '';
  plan.lift = !!check.lift;
  plan.checked = true;
}
function startPlacing(kind) {
  ui.close();
  const k = KINDS[kind];
  if (!unlocked(sim.town, kind)) {
    ui.toast(k.from && !sim.town.open.includes(k.from) ? `That comes once the way into ${AREAS[k.from].name} is open` : `${k.name}s come when the town grows into a ${SIZES[sizeFor(kind)].name.toLowerCase()}`);
    return;
  }
  // (Stepping stones can always be taken up again, even with no pebbles left.)
  const cost = costOf(kind), short = Object.keys(cost).find((g) => (sim.town[g] || 0) < cost[g]);
  if (short && !(k.paving && Object.keys(sim.town.stones).length)) {
    const G = GOODS[short], have = sim.town[short] || 0;
    ui.toast(`${/s$/.test(k.name) ? k.name : `A ${k.name.toLowerCase()}`} needs ${costWords(cost)}. ${have ? `The town has ${costWords({ [short]: have })}` : short === 'reeds' ? 'The town has no reeds' : `${G.name} ${G.many === 'rope' || short === 'tonic' ? 'comes' : 'come'} from a ${KINDS[G.from].name.toLowerCase()}`}`);
    return;
  }
  plan = { kind, cx: 0, cy: 0, ok: false, why: '', checked: false };
  // Start in the middle of the screen, a little above the buttons.
  planAt(cam.toWorld(cam.vw / 2, cam.vh * 0.45, 0));
  sound.unlock();
  sound.plip();
}
function stopPlacing() {
  plan = null;
  renderer.ghostPlan = null;
  ui.placing(null);
}

// Hedges, walls and stepping stones are laid one square after another.
const inRows = (kind) => !!KINDS[kind].fence || !!KINDS[kind].paving || !!KINDS[kind].row;
const canAfford = (kind) => canPay(sim.town, costOf(kind));
let lastSquare = null;
// Carries on the row in the direction of the last two, or finds any free square beside this one.
function nextSquare(kind, cx, cy, prev) {
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  if (prev && Math.abs(prev.cx - cx) + Math.abs(prev.cy - cy) === 1) dirs.unshift([cx - prev.cx, cy - prev.cy]);
  startPlacing(kind);
  if (!plan) return;
  for (const [dx, dy] of dirs) {
    plan.cx = cx + dx; plan.cy = cy + dy;
    recheck();
    if (plan.ok && !plan.lift) return;
  }
  plan.cx = cx + dirs[0][0]; plan.cy = cy + dirs[0][1];
  recheck();
}

// ---- following a frog with the camera ----

let glide = null;
function lookAt(x, y) {
  glide = { x, y, t: 0 };
}

// A card has opened for a frog or a building: if the card or the buttons at the top cover it,
// the view slides over so that it can be seen.
function showAbove(what) {
  if (ui.open !== what) return;
  const b = what.type === 'building' ? sim.town.buildings.find((o) => o.id === what.id) : null, f = b ? null : sim.frogs[what.id];
  const r = b && rect(b), at = b ? { x: r.mx, y: r.my } : f && f.state !== 'gone' ? { x: f.x, y: f.y } : null;
  if (!at) return;
  const box = canvas.getBoundingClientRect(), banner = document.getElementById('raid').getBoundingClientRect(), roof = Math.max(118, banner.height ? banner.bottom - box.top + 8 : 0), floor = document.getElementById('sheet').getBoundingClientRect().top - box.top;
  const p = cam.toScreen(at.x, at.y), tall = b ? Math.min(90, (r.y1 - r.y0) * 0.6) * cam.zoom : 40 * cam.zoom;
  const inside = p.y - tall > roof - 30 && p.y + tall * 0.6 < floor && p.x > 30 && p.x < cam.vw - 30;
  if (inside || floor - roof < 60) return;
  const want = Math.min(floor - 14 - tall * 0.6, Math.max(roof + tall, (roof + floor) / 2 + tall * 0.25));
  cam.lift = cam.liftGoal = Math.max(0, cam.vh - want) * 0.8;
  const from = cam.toWorld(cam.vw / 2, want), x = p.x > 30 && p.x < cam.vw - 30 ? cam.x : at.x;
  lookAt(x, cam.y + at.y - from.y);
}

// ---- interface ----

let chosenFrog = null;
const act = {
  speed: (s) => { setSpeed(s); sound.unlock(); ui.hud(speed); hudT = 0; },
  pick: (kind) => startPlacing(kind),
  placeOk: () => {
    if (!plan) return;
    recheck();
    if (!plan.ok) return;
    const { kind, cx, cy } = plan;
    const b = sim.place(kind, cx, cy);
    stopPlacing();
    if (b) did('build');
    // Offer the next square along straight away.
    if (b && inRows(kind) && canAfford(kind)) nextSquare(kind, cx, cy, lastSquare);
    lastSquare = b && inRows(kind) ? { cx, cy } : null;
  },
  placeCancel: () => stopPlacing(),
  rename: (id) => {
    const f = sim.frogs[id];
    const name = window.prompt('A new name for this frog', f.name);
    if (name && name.trim()) { f.name = name.trim().slice(0, 16); saveSoon = 0.5; }
  },
  renameTown: () => {
    const name = window.prompt('A new name for this town', sim.name || '');
    if (name && cleanName(name)) { sim.name = cleanName(name); saveSoon = 0.5; ui.refresh(); }
  },
  quitJob: (id) => { sim.quitJob(sim.frogs[id]); saveSoon = 0.5; },
  cam: () => cam,
  goTo: (x, y) => { cam.vx = cam.vy = 0; lookAt(x, y); },
  favourite: (id) => {
    const f = sim.frogs[id];
    f.fav = !f.fav;
    sound.unlock();
    if (f.fav) { sound.sparkle(); ui.toast(`${f.name} is a favourite now. You will hear its news first`, [f]); }
    saveSoon = 0.5;
  },
  renameArea: (id) => {
    const name = window.prompt('A name for this neighbourhood', areaName(sim, id));
    if (name === null) return;
    const clean = cleanName(name);
    if (clean && clean !== AREAS[id].name) sim.valley.names[id] = clean; else delete sim.valley.names[id];
    saveSoon = 0.5;
  },
  openArea: (id) => { sound.unlock(); if (sim.openArea(id)) { ui.close(); lookAt(AREAS[id].gap.x, AREAS[id].gap.y); } },
  find: (id) => { const f = sim.frogs[id]; lookAt(f.x, f.y); },
  remove: (id) => { sim.remove(id); },
  growTown: () => { sound.unlock(); sim.growTown(); },
  payStage: (id) => { sound.unlock(); if (sim.payStage(id)) { sound.chime(1.2); saveSoon = 0.5; } },
  feast: () => { sound.unlock(); if (sim.feast()) ui.close(); },
  enlarge: (id) => { sound.unlock(); sim.enlarge(id); },
  raidNow: () => {
    sound.unlock();
    if (speed === 0) setSpeed(1);
    if (!sim.raidNow()) ui.toast('A raid is already on');
  },
  ringBell: () => { sound.unlock(); sim.ringBell(!sim.raid?.bell); },
  sound: () => { sound.unlock(); sound.setMuted(!sound.muted); },
  music: () => { sound.unlock(); music.setOn(!music.on); },
  musicOn: () => music.on,
  buzz: () => setBuzz(!buzzing()),
  speedo: () => { showSpeed = !showSpeed; perfEl.hidden = !showSpeed; },
  speedOn: () => showSpeed,
  buzzOn: () => buzzing(),
  hints: () => {
    hintsOn = !hintsOn;
    try { localStorage.setItem('froggy-hints', hintsOn ? '1' : '0'); } catch { /* ignore */ }
    if (hintsOn) { hintSeen.clear(); hintGapUntil = 0; } else setHint('');
  },
  hintsOn: () => hintsOn,
  canBuzz,
  // A copy of the town as a file, to keep or to move to another phone.
  exportTown: async () => {
    save();
    const data = { game: 'froggy-village', saved: new Date().toISOString(), town: sim.save() };
    const name = `${(sim.name || 'froggy-village').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'froggy-village'}-day-${sim.town.day}.json`;
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Froggy Village town' }); return; }
    } catch (err) { if (err?.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    ui.toast('Town saved to a file');
  },
  // Load a town from a file: checked first, and only then does it replace this one.
  importTown: (file) => {
    const read = new FileReader();
    read.onload = () => {
      let data;
      try {
        data = JSON.parse(read.result);
        const town = data.game === 'froggy-village' ? data.town : data;
        if (!town || town.v !== 1 || !Array.isArray(town.frogs)) throw new Error('not a town');
        // Frogs are numbered in order and have plain names; anything else is not a real town.
        if (!town.frogs.every((f, i) => f && f.id === i && typeof f.name === 'string')) throw new Error('not a town');
        new Sim(town.seed, town); // throws if it cannot be read
      } catch {
        ui.toast('That file is not a Froggy Village town');
        return;
      }
      try {
        localStorage.setItem(slotKey(slot), JSON.stringify(data.game === 'froggy-village' ? data.town : data));
        saving = false;
        location.reload();
      } catch {
        ui.toast('There is no room on this phone for that town');
      }
    };
    read.readAsText(file);
  },
  isMuted: () => sound.muted,
  // Choose a level for a new town in this slot; nothing is lost until one is chosen.
  newTown: () => { ui.close(); openTitle('level', slot); },
  towns: () => { ui.close(); save(); openTitle('home'); },
  slot: () => slot,
  opened: (what) => {
    chosenFrog = what?.type === 'frog' ? what.id : null;
    renderer.chosenFrog = chosenFrog;
    renderer.chosenBuilding = what?.type === 'building' ? what.id : null;
    cam.liftGoal = 0;
    if (chosenFrog !== null || renderer.chosenBuilding !== null) requestAnimationFrame(() => showAbove(what));
  },
};
const ui = new UI(sim, act);
// Every button answers with a soft pop.
document.addEventListener('click', (e) => {
  if (!e.target.closest('button')) return;
  sound.unlock();
  sound.tick();
});

// A finger on the meadow takes over from the view's own sliding about.
canvas.addEventListener('pointerdown', () => { glide = null; });

// ---- hints ----

// First a short guided discovery of the toy; after that, advice about the town.
const firstHints = [
  ['grab', 'Press a frog to pick it up'],
  ['toss', 'Flick and let go to toss it'],
  ['splash', 'Now toss a frog into the pond. Frogs love a splash'],
];
let hintStep = 0;
let hintText = '';
let hintWait = 0;
// A hint shows for a few seconds, then gets out of the way. The same one only comes back
// a couple of minutes later if it still matters, and after one goes there is a pause before
// the next (unless rabbits are coming, or a frog is leaving). Tapping a hint puts it away.
const HINT_FOR = 9, HINT_GUIDE_FOR = 16, HINT_GAP = 25, HINT_AGAIN = 120;
let hintClock = 0, hintShownAt = 0, hintGapUntil = 0;
const hintSeen = new Map();
const hintKey = (t) => t.replace(/\d+/g, '#');
const urgent = (t) => /^Rabbits|is leaving!/.test(t);
let hintsOn = true;
try { hintsOn = localStorage.getItem('froggy-hints') !== '0'; } catch { /* storage can be blocked */ }
function did(what) {
  if (hintStep < firstHints.length && firstHints[hintStep][0] === what) {
    hintStep++;
    hintWait = 0.9;
  }
}
function updateHint(dt) {
  hintClock += dt;
  if (hintWait > 0) { hintWait -= dt; setHint(''); return; }
  let text = '', guide = false;
  if (plan || !hintsOn) text = '';
  else if (speed === 0) text = 'Paused. Tap play to carry on';
  else if (!saved && hintStep < firstHints.length && sim.time < 120) { text = firstHints[hintStep][1]; guide = true; }
  else text = ui.advice() || '';
  if (text && text === hintText) {
    if (hintClock - hintShownAt > (guide ? HINT_GUIDE_FOR : HINT_FOR)) putHintAway();
    return;
  }
  if (text) {
    const seen = hintSeen.get(hintKey(text));
    if (seen !== undefined && hintClock - seen < HINT_AGAIN) text = '';
    else if (hintClock < hintGapUntil && !urgent(text)) text = '';
  }
  if (text) hintShownAt = hintClock;
  setHint(text);
}
function putHintAway() {
  if (!hintText) return;
  hintSeen.set(hintKey(hintText), hintClock);
  hintGapUntil = hintClock + HINT_GAP;
  setHint('');
}
hintEl.addEventListener('click', putHintAway);
function setHint(text) {
  if (text === hintText) return;
  // One hint giving way to another counts as seen.
  if (hintText) hintSeen.set(hintKey(hintText), hintClock);
  hintText = text;
  if (text) hintEl.textContent = text;
  hintEl.classList.toggle('show', !!text);
}

// ---- touch ----

// A tap on or near one of the signposts at the edge of the meadow.
const signAt = (p) => gapAt(sim, p.x, p.y) || trails(sim).find((id) => { const g = AREAS[id].gap; return Math.abs(p.x - g.x) < 90 && p.y > g.y - 130 && p.y < g.y + 50; });

const input = new Input(canvas, sim, cam, {
  onFirstTouch: () => sound.unlock(),
  onGrab: () => { did('grab'); glide = null; },
  onRelease: (frog, toss) => { if (toss) did('toss'); },
  canGrab: () => speed > 0,
  ghost: () => {
    if (!plan) return null;
    const r = rect({ kind: plan.kind, cx: plan.cx, cy: plan.cy });
    return { x: r.mx, y: r.my };
  },
  onGhost: (world) => planAt(world),
  onTapRabbit: (r) => {
    if (plan) return;
    if (!seenRabbit[r.kind]) { seenRabbit[r.kind] = true; ui.toast(`${RABBITS[r.kind].name}: ${RABBITS[r.kind].about}`); }
  },
  onTapFrog: (frog) => {
    if (plan) return;
    ui.show({ type: 'frog', id: frog.id });
  },
  onTapGround: (world) => {
    if (plan) { planAt(world); return; }
    const b = sim.buildingAt(world.x, world.y, 6);
    const pond = b ? null : pondAt(sim.world, world.x, world.y);
    if (b) ui.show({ type: 'building', id: b.id });
    else if (pond) ui.show({ type: 'pond', id: pond.id });
    else if (signAt(world)) ui.show({ type: 'map' });
    else ui.close();
  },
});

// ---- events ----

// How loud something is depends on how far it is from the middle of the screen.
function loudness(x, y) {
  const d = Math.hypot(x - cam.x, y - cam.y) * cam.zoom;
  const reach = Math.hypot(cam.vw, cam.vh) * 0.75;
  return Math.max(0, 1 - d / reach);
}

const seenRabbit = {};
const rabbitName = (id) => {
  const r = sim.rabbits.find((q) => q.id === id);
  return r ? RABBITS[r.kind].name.toLowerCase() : 'rabbit';
};
const kindList = (kinds) => {
  const n = {};
  for (const k of kinds) n[k] = (n[k] || 0) + 1;
  const parts = Object.entries(n).map(([k, c]) => `${c === 1 ? 'a' : c} ${RABBITS[k].name.toLowerCase()}${c > 1 ? 's' : ''}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
};

const icon = (name) => `<svg><use href="#${name}"/></svg>`;

function handle(e) {
  switch (e.type) {
    case 'pickup':
      sound.squeak(e.pitch);
      buzz(8);
      break;
    case 'toss':
      if (e.dead) { sound.rustle(); break; }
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
      if (!e.small) did('splash');
      if (e.small) sound.plip(); else { sound.splash(e.strength); buzz(14); }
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

    // ---- the town ----
    case 'placed':
      sound.thud(0.4);
      sound.rustle();
      renderer.dust(e.x, e.y, 0.7);
      saveSoon = 0.5;
      break;
    case 'built':
      sound.sparkle();
      renderer.stars(e.x, e.y);
      renderer.dust(e.x, e.y, 0.8);
      ui.toast(`The ${KINDS[e.kind].name.toLowerCase()} is ${e.repaired ? 'mended' : 'finished'}`);
      buzz(12);
      saveSoon = 0.5;
      break;
    case 'removed':
      sound.rustle();
      renderer.dust(e.x, e.y, 1);
      saveSoon = 0.5;
      break;
    case 'assign': {
      const f = sim.frogs[e.id];
      sound.sparkle();
      renderer.stars(e.x, e.y);
      const k = KINDS[e.kind];
      const text = e.role === 'job' ? `${f.name} is now a ${k.job.toLowerCase()}`
        : e.role === 'home' ? `${f.name} moves into the ${k.name.toLowerCase()}`
        : e.role === 'build' ? `${f.name} helps build the ${k.name.toLowerCase()}`
        : e.role === 'treat' ? `${f.name} goes into the clinic`
        : '';
      if (text) ui.toast(text, [f]);
      if (e.role === 'job') did('job');
      saveSoon = 0.5;
      break;
    }
    case 'full': {
      const k = KINDS[e.kind];
      sound.wobble();
      ui.toast(k.ward ? (sim.frogs[e.id].ill || sim.frogs[e.id].health < 0.5 ? 'The clinic has no free bed' : 'The clinic already has a nurse') : k.beds ? `The ${k.name.toLowerCase()} has no free bed` : `The ${k.name.toLowerCase()} has all the workers it needs`);
      break;
    }
    case 'forage':
    case 'eat':
      sound.plip();
      break;
    case 'produce':
      sound.plip();
      renderer.pop(e.x, e.y, 34, `+${e.n || 1} ${icon(GOODS[e.what].icon)}`);
      break;
    case 'dusk':
      ui.toast('Night is falling. Frogs head to bed');
      break;
    case 'dawn':
      ui.toast(e.spoiled ? `Day ${e.day}. ${e.spoiled} flies spoiled in the night` : `Day ${e.day}`);
      save();
      break;
    case 'bed':
    case 'wake':
      break;

    // ---- frogs together ----
    case 'greet':
      sound.croak(1.25, loudness(e.x, e.y) * 0.45);
      break;
    case 'hug':
      sound.squeak(1.15);
      renderer.hearts(e.x, e.y);
      break;
    case 'clap':
      sound.sparkle();
      renderer.stars(e.x, e.y);
      break;
    case 'natter':
      if (loudness(e.x, e.y) > 0.3) sound.croak(1.3 + Math.random() * 0.3, loudness(e.x, e.y) * 0.3);
      break;
    case 'note':
      if (loudness(e.x, e.y) > 0.2) sound.croak(1.4 + Math.random() * 0.5, loudness(e.x, e.y) * 0.5);
      break;
    case 'giggle':
      if (loudness(e.x, e.y) > 0.2) sound.squeak(e.pitch * 1.35);
      break;
    case 'grumble':
      if (loudness(e.x, e.y) > 0.2) sound.croak(e.pitch * 0.7, loudness(e.x, e.y) * 0.7);
      break;
    case 'boing':
      if (loudness(e.x, e.y) > 0.2) sound.boing(e.strength);
      break;
    case 'shove':
      sound.thud(0.4);
      sound.squeak(e.pitch * 1.3);
      renderer.dust(e.x, e.y, 0.6);
      break;
    case 'friends':
      sound.sparkle();
      renderer.hearts(e.x, e.y);
      ui.toast(`${sim.frogs[e.a].name} and ${sim.frogs[e.b].name} are friends now`, [sim.frogs[e.a], sim.frogs[e.b]], true);
      saveSoon = 0.5;
      break;
    case 'fallout':
      ui.toast(`${sim.frogs[e.a].name} and ${sim.frogs[e.b].name} have fallen out`, [sim.frogs[e.a], sim.frogs[e.b]], true);
      saveSoon = 0.5;
      break;
    case 'social':
      break;

    // ---- lives ----
    case 'couple': {
      const [a, b] = [sim.frogs[e.a], sim.frogs[e.b]];
      sound.chime(1.2);
      renderer.hearts(e.x, e.y);
      setTimeout(() => renderer.hearts(e.x, e.y), 400);
      ui.toast(`${a.name} and ${b.name} are in love`, [a, b], true);
      saveSoon = 0.5;
      break;
    }
    case 'gift':
      sound.sparkle();
      renderer.pop(e.x, e.y, 46, `${icon('i-fly')}${icon('i-heart')}`);
      break;
    case 'shrug':
      ui.toast(`${sim.frogs[e.b].name} is flattered, but not in love`, [sim.frogs[e.b]]);
      break;
    case 'slap': {
      const [a, b] = [sim.frogs[e.a], sim.frogs[e.b]];
      sound.slap();
      sound.squeak(e.pitch * 1.4);
      renderer.stars(e.x, e.y);
      buzz(16);
      ui.toast(`${a.name} did not think much of ${b.name}`, [a, b]);
      break;
    }
    case 'movein':
      saveSoon = 0.5;
      break;
    case 'eggs': {
      const [a, b] = [sim.frogs[e.a], sim.frogs[e.b]];
      sound.plip();
      renderer.hearts(e.x, e.y);
      ui.toast(`${a.name} and ${b.name} laid ${e.n === 1 ? 'an egg' : `${e.n} eggs`}`, [a, b], true);
      saveSoon = 0.5;
      break;
    }
    case 'feed':
      if (loudness(e.x, e.y) > 0.3) sound.plip();
      break;
    case 'hatch': {
      const f = sim.frogs[e.id];
      sound.chime(1.4);
      renderer.splash(e.x, e.y, 0.4, true);
      renderer.stars(e.x, e.y);
      ui.toast(f.rare ? `A ${f.rare} froglet! Say hello to ${f.name}` : `A froglet has hatched: ${f.name}`, [f], !f.rare);
      saveSoon = 0.5;
      break;
    }
    case 'grownup': {
      const f = sim.frogs[e.id];
      sound.sparkle();
      ui.toast(`${f.name} is all grown up`, [f], true);
      saveSoon = 0.5;
      break;
    }
    case 'elder':
      ui.toast(`${sim.frogs[e.id].name} is getting on a bit`, [sim.frogs[e.id]], true);
      break;
    case 'starving':
      sound.wobble();
      ui.toast(`${sim.frogs[e.id].name} is starving! It needs flies soon`, [sim.frogs[e.id]]);
      break;
    case 'death': {
      const f = sim.frogs[e.id];
      sound.ghost();
      renderer.spirit(e.x, e.y);
      buzz(30);
      ui.toast(`${f.name} ${{
        hunger: 'has starved', cold: 'froze in the night', dry: 'has dried out', sniffles: 'has died of the sniffles',
        tummy: 'has died of a bad tummy', rot: 'has died of pond rot', cough: 'has died of the hopping cough',
        trip: 'has died of its wounds from exploring', lightning: 'was struck by lightning', toss: 'did not survive being thrown', rabbit: 'was stomped by a rabbit',
      }[e.cause] || 'has died of old age'}`, [f]);
      save();
      break;
    }
    case 'pickupBody':
      buzz(8);
      break;
    case 'lift':
      sound.thud(0.2);
      break;
    case 'buried': {
      const f = sim.frogs[e.id];
      sound.rustle();
      renderer.dust(e.x, e.y, 0.5);
      ui.toast(`${f.name} has been laid to rest`, [f]);
      saveSoon = 0.5;
      break;
    }
    case 'horror':
      if (loudness(e.x, e.y) > 0.2) sound.wobble();
      break;
    case 'tadpoleLost':
      sound.wobble();
      ui.toast('A tadpole went hungry and did not make it');
      saveSoon = 0.5;
      break;
    case 'tadpolesHungry':
      ui.toast(e.minder ? 'The tadpoles are hungry. The town needs more flies' : 'The tadpoles are hungry! Drop a frog on the nursery pond');
      break;
    case 'young':
      sound.wobble();
      ui.toast(`${sim.frogs[e.id].name} is too young for that`, [sim.frogs[e.id]]);
      break;
    case 'newcomer': {
      const f = sim.frogs[e.id];
      sound.chime();
      ui.toast(f.marsh ? `A marsh frog called ${f.name} has waded into town` : `A stranger called ${f.name} has wandered into town`, [f]);
      saveSoon = 0.5;
      break;
    }

    // ---- trouble ----
    case 'season':
      sound.chime(e.season === 'winter' ? 0.7 : 1.1);
      ui.toast({
        spring: 'Spring! The ponds thaw and everything grows again',
        summer: 'Summer. Bugs are plentiful, and the sun is drying',
        autumn: 'Autumn. The harvest thins: stock up for winter',
        winter: 'Winter! The ponds freeze and nothing grows',
      }[e.season]);
      save();
      break;
    case 'sky': {
      sound.weather(e.kind);
      const text = {
        rain: 'It is raining. The frogs love it', storm: 'A storm! Mind the lightning', fog: 'Fog rolls in',
        heat: 'A heatwave. Frogs dry out fast', drought: 'Drought! The ponds are mud for a few days. A well gives clean water', snow: 'It is snowing',
      }[e.kind];
      if (text) ui.toast(text);
      else if (e.was === 'drought') ui.toast('The drought has broken');
      break;
    }
    case 'freeze':
    case 'thaw':
      sound.sparkle();
      saveSoon = 0.5;
      break;
    case 'lightning':
      sound.thunder(0.5 + loudness(e.x, e.y) * 0.5);
      renderer.lightning(e.x, e.y);
      buzz(40);
      for (const id of e.hit || []) ui.toast(`${sim.frogs[id].name} was struck by lightning!`, [sim.frogs[id]]);
      break;
    case 'ill': {
      const f = sim.frogs[e.id];
      sound.sneeze(f.pitch || 1);
      renderer.puff(e.x, e.y);
      ui.toast(`${f.name} has ${ILLS[e.kind].name}`, [f], true);
      saveSoon = 0.5;
      break;
    }
    case 'better': {
      const f = sim.frogs[e.id];
      sound.sparkle();
      renderer.stars(e.x, e.y);
      ui.toast(`${f.name} is over ${ILLS[e.kind].name}`, [f], true);
      saveSoon = 0.5;
      break;
    }
    case 'murky':
      sound.wobble();
      ui.toast(`${pondName(e.pond)} has turned murky. Frogs can catch pond rot there`);
      saveSoon = 0.5;
      break;
    case 'cleared':
      sound.sparkle();
      ui.toast(`${pondName(e.pond)} is clean again`);
      break;
    case 'skim':
      if (loudness(e.x, e.y) > 0.3) sound.plip();
      break;
    case 'cough':
      if (loudness(e.x, e.y) > 0.2) { if (sim.frogs[e.id].ill?.kind === 'cough') sound.cough(sim.frogs[e.id].pitch || 1); else sound.sneeze(sim.frogs[e.id].pitch || 1); }
      renderer.puff(e.x, e.y);
      break;
    case 'dose':
      sound.plip();
      renderer.pop(e.x, e.y, 46, `-1 ${icon(e.tonic ? 'i-tonic' : 'i-herb')}`);
      break;
    case 'discharged': {
      const f = sim.frogs[e.id];
      sound.chime(1.3);
      ui.toast(`${f.name} is well again and leaves the clinic`, [f], true);
      saveSoon = 0.5;
      break;
    }
    case 'parched':
      sound.wobble();
      ui.toast(`${sim.frogs[e.id].name} is drying out! It needs water`, [sim.frogs[e.id]]);
      break;
    case 'cold':
      ui.toast(`${sim.frogs[e.id].name} is freezing with no bed to sleep in`, [sim.frogs[e.id]]);
      break;
    case 'drink':
      sound.plip();
      renderer.splash(e.x, e.y, 0.25, true);
      break;
    case 'ouch': {
      const f = sim.frogs[e.id];
      sound.wobble();
      ui.toast(`Careful! ${f.name} is too frail to be thrown`, [f]);
      break;
    }
    case 'restless':
      sound.wobble();
      ui.toast(`${sim.frogs[e.id].name} is miserable, and thinking of leaving town`, [sim.frogs[e.id]]);
      break;
    case 'leaving':
      sound.wobble();
      ui.toast(`${sim.frogs[e.id].name} has had enough, and is leaving town!`, [sim.frogs[e.id]]);
      break;
    case 'stayed':
      sound.sparkle();
      ui.toast(`${sim.frogs[e.id].name} has cheered up, and will stay`, [sim.frogs[e.id]]);
      break;
    case 'left':
      sound.ghost();
      ui.toast(`${sim.frogs[e.id].name} has left town for good`, [sim.frogs[e.id]]);
      save();
      break;

    // ---- the valley ----
    case 'gap': {
      const f = sim.frogs[e.id];
      if (e.what === 'no') { sound.wobble(); ui.toast(`${f.name} stays: ${e.why[0].toLowerCase()}${e.why.slice(1)}`, [f]); }
      else if (e.what === 'clear') { sound.sparkle(); ui.toast(`${f.name} helps clear the way`, [f]); }
      break;
    }
    case 'setoff':
      sound.chime(1.2);
      renderer.leaves(e.x, e.y, 10);
      ui.toast(`${sim.frogs[e.id].name} sets off to explore ${AREAS[e.area].name}. Back in a day or two`, [sim.frogs[e.id]]);
      save();
      break;
    case 'explored': {
      const f = sim.frogs[e.id];
      sound.chime(e.hurt ? 0.8 : 1.3);
      renderer.leaves(e.x, e.y, 10);
      if (!e.hurt) renderer.stars(e.x, e.y);
      buzz(20);
      // Its tale, unless the player is in the middle of something.
      if (!ui.open && !plan && !sim.held && !sim.raid?.warned) ui.show({ ...e, type: 'tale' });
      else ui.toast(`${f.name} is back from ${AREAS[e.area].name}${e.hurt ? ', hurt' : e.find ? ` with ${e.find.n} ${e.find.what}` : e.friend !== null ? ' with a friend' : ''}`, [f]);
      save();
      break;
    }
    case 'lost':
      sound.ghost();
      ui.toast(`${sim.frogs[e.id].name} went exploring, and never came back`, [sim.frogs[e.id]]);
      save();
      break;
    case 'clearing':
      sound.chime(1.1);
      ui.toast(`The frogs start clearing the way into ${AREAS[e.area].name}. Drop some here to help`);
      save();
      break;
    case 'opened':
      sound.chime(1.2); sound.chime(1.6);
      buzz([20, 40, 20, 40, 30]);
      ui.toast(`The way into ${AREAS[e.area].name} is open! New things to build`);
      if (!plan && !sim.held) lookAt(e.x + (AREAS[e.area].side === 'west' ? -220 : 220), e.y + 40);
      save();
      break;
    case 'moved': {
      const f = sim.frogs[e.id], mate = e.with !== null ? sim.frogs[e.with] : null;
      ui.toast(mate ? `${f.name} and ${mate.name} have moved nearer to work` : `${f.name} has moved nearer to work`, mate ? [f, mate] : [f], true);
      saveSoon = 0.5;
      break;
    }
    case 'paved':
      sound.tock();
      renderer.dust(e.x, e.y, 0.3);
      saveSoon = 0.5;
      break;

    // ---- rabbits ----
    case 'rationing':
      sound.wobble();
      ui.toast('The flies will not last till spring, so the frogs are eating less');
      break;
    case 'scoutOff':
      sound.boing();
      ui.toast('The rabbit scout bolts back into the woods');
      break;
    case 'raidWarn':
      sound.drum(0.7);
      buzz([20, 80, 20]);
      ui.toast(e.told
        ? `The lookout spots ${kindList(e.kinds)} gathering to ${e.from}. They will raid ${e.day === sim.town.day ? 'this evening' : 'tomorrow evening'}`
        : e.mist ? 'The marsh mist stirs... rabbits will raid this evening!' : `Thumping in the woods... rabbits will raid ${e.day === sim.town.day ? 'this evening' : 'tomorrow evening'}`);
      save();
      break;
    case 'thump':
      sound.drum(e.loud * Math.max(0.3, loudness(e.x, e.y)));
      break;
    case 'raid':
      sound.drum(1);
      sound.squeal(0.9);
      buzz([30, 60, 30]);
      ui.toast(e.n === 1 && e.kinds[0] === 'scout' ? `A rabbit scout is sniffing round from ${e.from}! Flick it away` : `Rabbit raid from ${e.from}! Flick them, toss frogs at them, ring the bell`);
      break;
    case 'lesson':
      if (loudness(e.x, e.y) > 0.3) renderer.pop(e.x, e.y, 46, icon('i-star'));
      break;
    case 'taught':
      sound.sparkle();
      renderer.stars(e.x, e.y);
      ui.toast(`${sim.frogs[e.id].name} has finished school`, [sim.frogs[e.id]]);
      saveSoon = 1;
      break;
    case 'band': {
      const vol = loudness(e.x, e.y);
      sound.band(e.n, vol);
      if (vol > 0.2 && e.n % 2) renderer.pop(e.x, e.y, 60, icon('i-note'));
      break;
    }
    case 'dive':
      if (loudness(e.x, e.y) > 0.2) { sound.whee(420, 0.8); sound.boing(0.8); }
      break;
    case 'stage':
      sound.chime(1.2); sound.sparkle();
      buzz([20, 40, 20]);
      renderer.stars(e.x, e.y);
      ui.toast(`The ${KINDS[e.kind].name.toLowerCase()} has its ${e.name}! Tap it to pay for the ${e.next}`);
      save();
      break;
    case 'deed':
      sound.chime(1.3);
      ui.toast(`A deed is done: ${e.name}`);
      saveSoon = 0.5;
      break;
    case 'grew': {
      sound.chime(1.2); sound.chime(1.5);
      buzz([20, 40, 20]);
      renderer.stars(e.x, e.y); renderer.stars(e.x, e.y - 30);
      const names = e.unlocks.map((k) => KINDS[k].name.toLowerCase());
      if (e.unlocks.length < SIZES[e.size].unlocks.length) names.push(SIZES[e.size].unlocks.includes('finest') ? 'the finest buildings (level 3)' : 'better buildings (level 2)');
      ui.toast(`The town is now a ${e.name.toLowerCase()}! New: ${names.join(', ')}`);
      save();
      break;
    }
    case 'feast':
      sound.sparkle();
      renderer.stars(e.x, e.y);
      for (const f of sim.here) if (!f.dead && f.state !== 'inside' && Math.random() < 0.6) renderer.pop(f.x, f.y, 40, icon(Math.random() < 0.5 ? 'i-pie' : 'i-heart'));
      ui.toast('A feast! Everyone eats their fill');
      save();
      break;
    case 'enlarged':
      sound.chime(1.3);
      renderer.stars(e.x, e.y);
      ui.toast(`${nameOf(buildingById(sim.town, e.b)) === KINDS[e.kind].name ? `The ${KINDS[e.kind].name.toLowerCase()} is level ${e.level}` : `Now it is a ${nameOf(buildingById(sim.town, e.b)).toLowerCase()}`}. ${UPGRADES[e.kind].gains[e.level - 2]}`);
      break;
    case 'milestone':
      sound.sparkle();
      ui.toast(`Milestone: ${e.name}`);
      saveSoon = 1;
      break;
    case 'book':
      sound.sparkle();
      ui.toast(`New in the frog book: ${e.what.join(', ')}`);
      break;
    case 'collapse':
      sound.chime(0.6);
      ui.toast('The town has fallen quiet. Wait, and new frogs will come');
      save();
      break;
    case 'refound':
      sound.chime(1.1); sound.croak(1.1);
      renderer.stars(e.x, e.y);
      lookAt(e.x, e.y);
      ui.toast('Two wandering frogs have found the old town. Help them build it again!');
      save();
      break;
    case 'raidOver':
      sound.chime(0.8);
      ui.toast(e.scout ? 'The scout has gone' : e.lost ? `The raid is over. ${e.lost} ${e.lost > 1 ? 'frogs were' : 'frog was'} lost` : e.stolen ? `The raid is over. ${e.stolen} flies were stolen` : 'The raid is over, and nobody was hurt!');
      save();
      break;
    case 'rout':
      sound.chime(1.1);
      ui.toast('The rabbits are running for the woods!');
      break;
    case 'leap':
      if (loudness(e.x, e.y) > 0.3) sound.whee(400, 0.7);
      break;
    case 'stomp':
      sound.stomp(e.hit ? 1 : 0.5);
      renderer.dust(e.x, e.y, e.hit ? 1.2 : 0.7);
      if (e.hit) { renderer.stars(e.x, e.y); buzz(e.kill ? 40 : 20); }
      if (e.hit && !e.kill) ui.toast(`${sim.frogs[e.id].name} was stomped by a ${rabbitName(e.r)}!`, [sim.frogs[e.id]]);
      break;
    case 'dodge':
      sound.whee(500, 1.3);
      renderer.dust(e.x, e.y, 0.5);
      break;
    case 'jab':
      sound.slap();
      sound.squeal(1.1);
      renderer.stars(e.x, e.y);
      break;
    case 'pebble':
      renderer.pebble(e.x0, e.y0, e.z0, e.x, e.y, e.t);
      setTimeout(() => sound.tock(), e.t * 1000);
      break;
    case 'rabbitHurt':
      sound.squeal(1);
      break;
    case 'rabbitDead':
      sound.squeal(0.7);
      renderer.dust(e.x, e.y, 1);
      ui.toast(`A ${RABBITS[e.kind].name.toLowerCase()} has been beaten!`);
      break;
    case 'rabbitFlee':
      if (e.why === 'hurt' || e.why === 'flicked' || e.why === 'nerve') sound.squeal(1.2);
      break;
    case 'flick':
      sound.whee(e.speed, 0.8);
      sound.squeal(1.3);
      buzz(12);
      break;
    case 'rabbitLand':
      sound.thud(0.5);
      renderer.dust(e.x, e.y, 0.9);
      if (e.out) renderer.stars(e.x, e.y);
      break;
    case 'shrugRabbit':
      sound.thud(0.3);
      if (e.heavy) ui.toast('Bruisers are too heavy to flick. Toss frogs at them, or get guards');
      break;
    case 'stun':
      sound.wobble();
      renderer.stars(e.x, e.y);
      break;
    case 'bonkRabbit':
      sound.thud(0.8);
      sound.squeal(1);
      renderer.stars(e.x, e.y);
      buzz(16);
      break;
    case 'snared':
      sound.slap();
      sound.squeal(1.2);
      renderer.dust(e.x, e.y, 0.6);
      ui.toast(`A ${RABBITS[e.kind].name.toLowerCase()} is caught in a snare!`);
      break;
    case 'free':
      sound.rustle();
      break;
    case 'sniff':
      break;
    case 'steal':
      if (loudness(e.x, e.y) > 0.2) sound.rustle();
      break;
    case 'dropLoot':
      sound.sparkle();
      break;
    case 'chew':
      if (loudness(e.x, e.y) > 0.3) sound.chew();
      break;
    case 'smash':
      sound.thud(1);
      renderer.dust(e.x, e.y, 1);
      buzz(15);
      break;
    case 'wrecked':
      sound.crash();
      renderer.dust(e.x, e.y, 1.5);
      buzz(40);
      ui.toast(`The ${KINDS[e.kind].name.toLowerCase()} has been wrecked! Its workers will rebuild it`);
      saveSoon = 0.5;
      break;
    case 'bell':
      if (e.on) { sound.bell(); buzz([20, 40, 20]); } else sound.chime(1);
      ui.toast(e.on ? 'The bell rings! Frogs run for shelter' : 'All clear: the frogs come back out');
      break;
    case 'scared':
      if (loudness(e.x, e.y) > 0.5 && Math.random() < 0.3) sound.squeak(1.6);
      break;
    case 'liftRabbit':
      sound.rustle();
      buzz(8);
      break;
    case 'dumped':
      sound.thud(0.4);
      break;
    default:
  }
}

function resize() {
  renderer.resize();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

// ---- the loop ----

// The evening chorus: at dusk, happy frogs sing. The happier the town, the fuller it is.
let chorusT = 1;
function chorus(dt) {
  if ((chorusT -= dt) > 0) return;
  const f = dayFrac(sim.town);
  const dusk = f > NIGHT_AT - 0.09 && f < NIGHT_AT + 0.04 && !sim.raid;
  const happy = dusk ? sim.here.filter((o) => !o.dead && o.state !== 'gone' && o.mood > 0.6 && ['idle', 'hop', 'act', 'swim'].includes(o.state)) : [];
  chorusT = dusk ? 3 / (1 + happy.length * 0.6) + Math.random() * 0.4 : 1;
  if (!happy.length) return;
  const o = happy[Math.floor(Math.random() * happy.length)];
  if (o.croakT <= 0) o.croakT = 0.75;
  sound.croak(o.pitch * (0.92 + Math.random() * 0.16), Math.max(0.12, loudness(o.x, o.y)) * 0.5);
}

// Wind chimes tinkle now and then, more often when the wind is up.
let chimeT = 3;
function chimes(dt) {
  if ((chimeT -= dt) > 0) return;
  const windy = sim.sky && sim.sky !== 'clear';
  chimeT = (windy ? 2 : 5) + Math.random() * 5;
  for (const b of sim.town.buildings) {
    if (b.kind !== 'chimes' || !b.built) continue;
    const r = rect(b);
    sound.windChime(loudness(r.mx, r.my) * (windy ? 0.9 : 0.6));
  }
}

// The title card: the town waits behind it until a choice is made, and the first tap
// also turns the sound on. It lists the three towns and founds new ones.
let titleUp = !straightIn;
const title = new Title(document.getElementById('title'), {
  slots: () => SLOTS.map((n) => ({
    n, current: n === slot,
    info: n === slot ? (saved || sim.time > 0 ? summary(sim.save()) : null) : summary(load(n)),
  })),
  carry: () => { titleUp = false; title.hide(); },
  open: (n) => reloadInto(n),
  found: (n, level, name) => {
    // A brand new town nobody has played yet just takes the level and name; anything else starts afresh.
    if (n === slot && !saved && sim.setLevel(level, name)) { begun = true; titleUp = false; title.hide(); ui.refresh(); save(); greet(); return; }
    reloadInto(n, level, name);
  },
});
function openTitle(view, n) {
  titleUp = true;
  const empty = !saved && sim.time === 0;
  title.show(view, n, !empty || SLOTS.some((k) => k !== slot && load(k)));
}
function greet() {
  if (sim.name) setTimeout(() => ui.toast(`${sim.time > 5 ? 'Back in' : 'Welcome to'} ${sim.name}`), 600);
}
if (straightIn) { document.getElementById('title').hidden = true; save(); greet(); }
// A first visit, with no towns anywhere, goes straight to choosing how hard the new town is.
else if (!saved && !SLOTS.some((n) => load(n))) openTitle('level', slot);
else openTitle('home');
// Any first tap wakes the sound, wherever it lands.
for (const type of ['pointerup', 'click']) window.addEventListener(type, () => sound.unlock(), { once: true, capture: true });

let showSpeed = false;
let last = performance.now();
let acc = 0;
let hudT = 0;
let lastPicture = 0;
let autoSave = 30;
const perfEl = document.getElementById('perf');
function frame(now) {
  // A long gap means the tab was hidden: the town simply waited.
  const dt = Math.min(0.1, (now - last) / 1000);
  if (now - last < 250) renderer.adapt((now - last) / 1000);
  if (showSpeed && renderer.speed) {
    const i = renderer.gl.info.render;
    perfEl.textContent = `${Math.round(renderer.speed.fps)} fps · ${i.calls} draws · ${Math.round(i.triangles / 1000)}k tris · ${renderer.ratio}x · ${renderer.farAway ? 'far' : 'near'}`;
  }
  last = now;
  acc = titleUp ? 0 : Math.min(acc + dt * speed, STEP * 8);
  input.update(dt);
  if (glide) {
    glide.t += dt;
    const k = 1 - Math.exp(-dt * 7);
    cam.x += (glide.x - cam.x) * k;
    cam.y += (glide.y - cam.y) * k;
    cam.clamp();
    if (glide.t > 1) glide = null;
  }
  cam.update(dt);
  while (acc >= STEP) {
    sim.update(STEP);
    acc -= STEP;
  }
  for (const e of sim.drainEvents()) handle(e);

  if (plan) {
    if (!plan.checked || speed === 0) recheck();
    renderer.ghostPlan = { kind: plan.kind, cx: plan.cx, cy: plan.cy, ok: plan.ok, dir: KINDS[plan.kind].bank ? boardOf(sim.world, plan)?.dir : 0 };
    ui.placing(plan);
    plan.checked = false; // frogs and stores change: look again next frame
  }
  if (chosenFrog !== null) sim.frogs[chosenFrog].tag = Math.max(sim.frogs[chosenFrog].tag, 0.5);

  hudT -= dt;
  if (hudT <= 0) {
    hudT = 0.25;
    ui.hud(speed);
    ui.refresh();
    updateHint(0.25);
    // The build menu's pictures are taken ahead of time, one now and then while nothing much is going on.
    if (!titleUp && !sim.held && !plan && !ui.open && now > 6000 && now - lastPicture > 700) lastPicture = pictureAhead(ui.pictured) ? now : Infinity;
  }
  if (saveSoon > 0) { saveSoon -= dt; if (saveSoon <= 0) save(); }
  autoSave -= dt * Math.max(speed, 0.2);
  if (autoSave <= 0) { autoSave = 30; save(); }

  renderer.draw(dt * (speed || 0));
  music.update({ season: seasonOf(sim.town.day), night: renderer.night || 0, raid: sim.raid ? (sim.raid.stage === 'on' ? 'on' : sim.raid.warned ? 'coming' : null) : null, paused: speed === 0 });
  chorus(dt * speed);
  if (!titleUp) chimes(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Works offline once it has been opened: the service worker keeps a copy of the files.
// It also notices when a new version has been put up. A game kept on the home screen is
// mostly woken rather than opened afresh, so it looks for one each time it comes back,
// and every so often while open; when one has downloaded, the player is asked whether to
// switch to it now (the town is saved first) or later (it is used next time the game starts).
let swReg = null, updating = false, laterAt = -Infinity;
const updateEl = document.getElementById('update');
function offerUpdate() {
  if (!swReg?.waiting || updating || performance.now() - laterAt < 30 * 60e3) return;
  updateEl.hidden = false;
}
function checkForUpdate() {
  if (!swReg) return;
  swReg.update().catch(() => { /* offline: try again later */ });
  offerUpdate();
}
document.getElementById('update-go').addEventListener('click', () => {
  if (!swReg?.waiting) { updateEl.hidden = true; return; }
  updating = true;
  sound.tick?.();
  if (begun) save();
  updateEl.hidden = true;
  document.body.classList.add('leaving');
  swReg.waiting.postMessage('update');
  // If the switch never comes (it should within a moment), reload anyway: the new files load from the network.
  setTimeout(() => location.reload(), 4000);
});
document.getElementById('update-later').addEventListener('click', () => { laterAt = performance.now(); updateEl.hidden = true; });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      swReg = reg;
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        // A first install has nothing to replace; only an update to a game already here is offered.
        w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(); });
      });
      offerUpdate();
      reg.update().catch(() => {});
    }).catch(() => { /* fine without it */ });
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkForUpdate(); });
  setInterval(checkForUpdate, 20 * 60e3);
}

// Handy for poking at the game from the browser console and for automated checks.
window.froggy = { checkForUpdate, sim, cam, renderer, input, sound, music, ui, act, save, setSpeed, get plan() { return plan; }, startPlacing };
