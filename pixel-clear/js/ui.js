// Phone interface. The rules run instantly on every tap; everything here only
// replays the events that the rules return. Each box in the row replays its own
// events at its own pace, so boxes collect side by side and a new tap never
// has to wait for the others.

import { LEVELS, LEVELS_VERSION } from './levels.js';
import { createState, tap, whyNot, analyse } from './rules.js';

const KEY = 'pixel-clear:v1';
const SPEEDS = [1, 2, 4];
const VISIBLE = 3; // boxes shown per column: the front one and the next two. The rest stay hidden.
const LICK = 6;                    // treats per lick
const OUT_MS = 90, BACK_MS = 140;  // tongue out, tongue back
const FREE_MS = 140;
const CATCH_UP = 3; // boxes from earlier taps replay this much faster once a newer tap exists
const PIC_BG = '169,222,240'; // pond water showing where treats have been eaten
const $ = (id) => document.getElementById(id);
const el = { app: $('app'), pic: $('pic'), slots: $('slots'), cols: $('cols'), links: $('links'), fx: $('fx') };
const ctx = el.pic.getContext('2d');

// The frog art is one green sheet of four expressions (art/frogs.png: idle,
// eating, asleep, happy). It is recoloured here for each box colour: every
// green pixel becomes the same shade of the new colour, and the eyes, cheeks
// and mouth are left as painted.
const sheet = new Image();
const tinted = {};       // colour -> url of the recoloured sheet
let sheetData = null;
sheet.onload = () => {
  const c = document.createElement('canvas');
  c.width = sheet.width; c.height = sheet.height;
  c.getContext('2d').drawImage(sheet, 0, 0);
  sheetData = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  $('endFrog').innerHTML = frogHTML('#46b85e');
  if (state) render();
};
sheet.src = 'art/frogs.png';

const SKIN_LIGHT = 0.47; // lightness of the plain green skin in the art
function tint(hex) {
  if (tinted[hex]) return tinted[hex];
  const v = parseInt(hex.slice(1), 16), target = [v >> 16, (v >> 8) & 255, v & 255];
  const out = new ImageData(new Uint8ClampedArray(sheetData.data), sheetData.width, sheetData.height), d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (g !== max || max - min < 28 || g - Math.max(r, b) < 14) continue; // not green: eyes, cheeks, mouth
    const light = (max + min) / 510;
    for (let k = 0; k < 3; k++) {
      d[i + k] = light <= SKIN_LIGHT ? target[k] * (0.25 + 0.75 * light / SKIN_LIGHT)
        : target[k] + (255 - target[k]) * ((light - SKIN_LIGHT) / (1 - SKIN_LIGHT)) * 1.15;
    }
  }
  const c = document.createElement('canvas');
  c.width = out.width; c.height = out.height;
  c.getContext('2d').putImageData(out, 0, 0);
  return (tinted[hex] = c.toDataURL());
}
// Until the art has loaded (or if it fails to), the code-drawn frog below stands in.
const frogHTML = (hex) => (sheetData ? `<i class="spr" style="background-image:url(${tint(hex)})"></i>` : FROG);

// Stand-in frog, drawn in code: takes any colour (--c on the parent) and
// changes expression with a class: .eat (mouth open), .stalled (asleep), .held.
const FROG = `<svg class="frog" viewBox="0 0 64 60" aria-hidden="true">
<ellipse class="ground" cx="32" cy="55.5" rx="23" ry="4"/>
<ellipse class="skin" cx="12" cy="50" rx="9" ry="5"/><ellipse class="skin" cx="52" cy="50" rx="9" ry="5"/>
<circle class="skin" cx="17" cy="15" r="11.5"/><circle class="skin" cx="47" cy="15" r="11.5"/>
<ellipse class="skin" cx="32" cy="37" rx="27.5" ry="19.5"/>
<ellipse class="belly" cx="32" cy="44" rx="17" ry="11.5"/>
<g class="eyes-open"><circle cx="17" cy="15" r="7.5" fill="#fff"/><circle cx="47" cy="15" r="7.5" fill="#fff"/>
<circle class="ink" cx="18.5" cy="16" r="4"/><circle class="ink" cx="45.5" cy="16" r="4"/>
<circle cx="20" cy="14.3" r="1.4" fill="#fff"/><circle cx="47" cy="14.3" r="1.4" fill="#fff"/></g>
<g class="eyes-shut"><path d="M11 15 Q17 21 23 15"/><path d="M41 15 Q47 21 53 15"/></g>
<circle class="cheek" cx="8.5" cy="32" r="3.6"/><circle class="cheek" cx="55.5" cy="32" r="3.6"/>
<path class="smile" d="M24 27.5 Q32 34 40 27.5"/>
<ellipse class="gape" cx="32" cy="29.5" rx="7.5" ry="5.5"/>
</svg>`;
// A mystery frog hides under a lily leaf until it reaches the front.
const LEAF = `<svg class="frog" viewBox="0 0 64 60" aria-hidden="true">
<ellipse class="ground" cx="32" cy="55.5" rx="23" ry="4"/>
<path d="M32 6 C52 6 60 22 58 36 C56 50 44 56 32 56 C20 56 8 50 6 36 C4 22 12 6 32 6 Z M32 6 L32 30" fill="#6fcf7f" stroke="#3f9a58" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M32 30 L14 20 M32 30 L50 20 M32 30 L12 40 M32 30 L52 40" stroke="#3f9a58" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".6"/>
</svg>`;

let store = loadStore();
let idx = 0, level = null, state = null;
let view = null;          // what is on screen: lags behind state while events replay
let mystery = {};        // box id -> true while it is shown as "?" (until it reaches the front)
let pairName = {};       // box id -> letter shared by the two halves of a link
let lastT = 0, cell = 10, endShown = false;
let tongues = [];        // one tongue per place in the row, re-aimed at each treat

function loadStore() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no saved game */ }
  if (!s || s.version !== LEVELS_VERSION) s = { version: LEVELS_VERSION, idx: 0, state: null, done: {}, speed: 1, reach: false };
  return s;
}
function saveStore() {
  store.idx = idx; store.state = state;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage full or blocked */ }
}

// view.slots are places on screen, not the rules' slots: a box that has already
// finished in the rules keeps its place here until its replay is done.
// Each holds { id, r: number shown, q: events still to replay, lick: the mouthful in progress }.
function viewOf(s) {
  return { grid: s.grid.slice(), slots: s.slots.map((id) => (id === null ? null : { id, r: s.boxes[id].r, q: [], lick: null })) };
}
const place = (id) => view.slots.findIndex((v) => v && v.id === id);
const busy = () => view.slots.some((v) => v && (v.q.length || v.lick));

function startLevel(i, saved) {
  idx = i; level = LEVELS[i];
  pairName = {}; mystery = {};
  for (const col of level.columns) for (const b of col) if (b.q) mystery[b.id] = true;
  level.links.forEach(([a, b], n) => { pairName[a] = pairName[b] = 'ABCDEFGH'[n] || '+'; });
  state = saved && saved.levelId === level.id ? saved : createState(level);
  view = viewOf(state);
  endShown = false;
  $('btnLevels').textContent = 'Level ' + (i + 1);
  $('endCard').hidden = true; $('levelCard').hidden = true;
  el.fx.textContent = ''; el.slots.textContent = '';
  tongues = view.slots.map(() => {
    const t = document.createElement('div');
    t.className = 'tongue'; t.hidden = true;
    el.fx.append(t);
    return t;
  });
  saveStore();
  layout();
}

// ---------- input ----------

function onTap(col) {
  const result = tap(state, col);
  if (!result.ok) return reject(col, result.reason);
  for (const ev of result.events) {
    if (ev.t === 'enter') {
      let k = view.slots.indexOf(null);
      if (k < 0) k = finishOne();
      view.slots[k] = { id: ev.id, r: state.boxes[ev.id].n, q: [], lick: null };
    } else if (ev.t === 'take' || ev.t === 'free') {
      const k = place(ev.id);
      if (k >= 0) view.slots[k].q.push({ ...ev, gen: state.taps });
      else if (ev.t === 'take') view.grid[ev.i] = null;
    }
  }
  saveStore();
  render();
}

// Every place on screen is taken, but the rules have room: some box here has
// already finished and is only replaying. Complete the one nearest its end.
function finishOne() {
  let best = -1;
  view.slots.forEach((v, k) => {
    if (state.boxes[v.id].where === 'gone' && (best < 0 || v.q.length < view.slots[best].q.length)) best = k;
  });
  const done = view.slots[best];
  for (const ev of [...(done.lick ? done.lick.evs : []), ...done.q]) if (ev.t === 'take') view.grid[ev.i] = null;
  tongues[best].hidden = true; tongues[best].replaceChildren();
  hopAway(best, done.id);
  view.slots[best] = null;
  return best;
}

function reject(col, reason) {
  const shake = (node) => {
    if (!node) return;
    node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake');
  };
  const front = state.columns[col] && state.columns[col][0];
  if (!front) return;
  shake(el.cols.querySelector(`[data-id="${front}"]`));
  if (reason === 'partner') shake(el.cols.querySelector(`[data-id="${state.boxes[front].link}"]`));
  if (reason === 'slots') {
    el.slots.classList.add('full');
    setTimeout(() => el.slots.classList.remove('full'), 350);
  }
}

// ---------- event replay ----------

// A frog eats in licks: the tongue shoots out to a treat, sticks, and snaps
// back pulling a small mouthful with it.
const hasTreats = (v) => !!v.lick || v.q.some((e) => e.t === 'take');

// A linked frog stays on its pad until its partner has eaten everything.
function mustWait(v) {
  const k = place(state.boxes[v.id].link);
  return k >= 0 && hasTreats(view.slots[k]);
}

function frame(t) {
  lastT = t;
  let changed = false;
  view.slots.forEach((v, k) => {
    if (!v) return;
    const lick = v.lick;
    if (lick) {
      if (!lick.hit && t >= lick.hitAt) {
        lick.hit = true; changed = true;
        for (const ev of lick.evs) view.grid[ev.i] = null;
        pull(lick);
      }
      if (t < lick.endAt) return;
      v.r -= lick.evs.length; v.lick = null; changed = true;
    }
    if (!v.q.length) return;
    const rate = store.speed * (v.q[0].gen < state.taps ? CATCH_UP : 1);
    if (v.q[0].t === 'take') {
      const evs = [];
      while (evs.length < LICK && v.q.length && v.q[0].t === 'take') evs.push(v.q.shift());
      v.lick = { evs, rate, hit: false, hitAt: t + OUT_MS / rate, endAt: t + (OUT_MS + BACK_MS) / rate };
      v.freeAt = 0; changed = true;
      shoot(v.lick, k);
    } else if (mustWait(v)) {
      v.freeAt = 0;
    } else if (!v.freeAt) {
      v.freeAt = t + FREE_MS / rate;
    } else if (t >= v.freeAt) {
      v.q.shift(); view.slots[k] = null; changed = true;
      hopAway(k, v.id);
    }
  });
  // Only the picture and the row change during a replay. The columns are left
  // alone, so a finger that is down on one is never pulled out from under.
  if (changed) { drawPicture(); drawSlots(); drawLinks(); }
  if (!busy() && state.status !== 'play' && !endShown) showEnd();
  requestAnimationFrame(frame);
}

const tileXY = (i) => {
  const r = el.pic.getBoundingClientRect();
  return [r.left + el.pic.clientLeft + (i % state.w) * cell, r.top + el.pic.clientTop + Math.floor(i / state.w) * cell];
};

// Tongue out to the first treat of the mouthful, then back.
function shoot(lick, k) {
  const pad = el.slots.children[k];
  if (!pad) return;
  const to = pad.getBoundingClientRect();
  lick.mx = to.left + to.width * 0.49; lick.my = to.top + to.height * 0.375; // the middle of the open mouth
  const [x, y] = tileXY(lick.evs[0].i);
  const dx = x + cell / 2 - lick.mx, dy = y + cell / 2 - lick.my, len = Math.hypot(dx, dy);
  const t = tongues[k];
  for (const a of t.getAnimations()) a.cancel();
  t.replaceChildren();
  lick.k = k; lick.ang = Math.atan2(dy, dx);
  t.hidden = false;
  t.style.cssText = `left:${lick.mx}px;top:${lick.my}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
  const total = (OUT_MS + BACK_MS) / lick.rate;
  t.animate([{ width: '0px', easing: 'ease-out' }, { width: len + 'px', offset: OUT_MS / (OUT_MS + BACK_MS), easing: 'ease-in' }, { width: '0px' }],
    { duration: total }).onfinish = () => { t.hidden = true; };
}

// The mouthful sticks to the tip of the tongue: the treats snap onto it, then
// ride it back into the mouth. They are attached to the tongue itself, so
// they cannot drift away from it.
function pull(lick) {
  if (lick.mx === undefined) return;
  const t = tongues[lick.k], back = BACK_MS / lick.rate;
  const [tx, ty] = tileXY(lick.evs[0].i);
  const hold = document.createElement('div');
  hold.className = 'catch';
  lick.evs.forEach((ev, n) => {
    const [x, y] = tileXY(ev.i);
    const dot = document.createElement('div');
    dot.className = 'px';
    dot.style.cssText = `left:${-cell / 2}px;top:${-cell / 2}px;width:${cell}px;height:${cell}px;background:${level.palette[ev.c]}`;
    const a = n * 2.4, r = n ? cell * 0.45 : 0; // a tight clump around the tip
    dot.animate([{ transform: `translate(${x - tx}px,${y - ty}px)` }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.8)` }],
      { duration: back * 0.4, easing: 'ease-out', fill: 'forwards' });
    hold.append(dot);
  });
  t.append(hold);
  hold.animate([{ transform: `rotate(${-lick.ang}rad) scale(1)` }, { transform: `rotate(${-lick.ang}rad) scale(1)`, offset: 0.6 }, { transform: `rotate(${-lick.ang}rad) scale(.35)` }],
    { duration: back, fill: 'forwards' }).onfinish = () => hold.remove();
}

// A full frog hops off its lily pad, arcs down the screen and plops into the pond.
function hopAway(k, id) {
  const pad = el.slots.children[k];
  if (!pad) return;
  const r = pad.getBoundingClientRect(), speed = store.speed;
  const frog = document.createElement('div');
  frog.className = 'box held hopper';
  frog.innerHTML = frogHTML(level.palette[state.boxes[id].c]);
  frog.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--c:${level.palette[state.boxes[id].c]}`;
  el.fx.append(frog);
  ripple(r.left + r.width / 2, r.top + r.height * 0.75);
  // land somewhere in the open water near the bottom of the screen
  const x = Math.max(30, Math.min(window.innerWidth - 30, r.left + r.width / 2 + (Math.random() - 0.5) * 200));
  const y = window.innerHeight - 50 - Math.random() * 70;
  const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
  frog.animate([
    { transform: 'translate(0,0) scale(1.12,.82)', easing: 'ease-out' },
    { transform: `translate(${dx * 0.45}px,${Math.min(-70, dy * 0.1 - 70)}px) scale(.95,1.08)`, offset: 0.4, easing: 'ease-in' },
    { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: 1, offset: 0.88 },
    { transform: `translate(${dx}px,${dy + 14}px) scale(.5,.1)`, opacity: 0 },
  ], { duration: 720 / speed }).onfinish = () => frog.remove();
  setTimeout(() => ripple(x, y + 8), 620 / speed);
}

function ripple(x, y) {
  const ring = document.createElement('div');
  ring.className = 'splash';
  ring.style.cssText = `left:${x}px;top:${y}px`;
  el.fx.append(ring);
  ring.addEventListener('animationend', () => ring.remove());
}

// ---------- drawing ----------

function layout() {
  const maxW = el.app.clientWidth - 40, maxH = Math.max(120, window.innerHeight * 0.4);
  cell = Math.max(4, Math.floor(Math.min(maxW / state.w, maxH / state.h)));
  const dpr = window.devicePixelRatio || 1;
  el.pic.style.width = cell * state.w + 14 + 'px';
  el.pic.style.height = cell * state.h + 14 + 'px';
  el.pic.width = cell * state.w * dpr; el.pic.height = cell * state.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  el.pic.className = state.entry;
  render();
}

function render() {
  drawPicture();
  drawSlots();
  drawColumns();
  drawLinks();
}

function drawPicture() {
  ctx.fillStyle = `rgb(${PIC_BG})`;
  ctx.fillRect(0, 0, cell * state.w, cell * state.h);
  const lip = Math.max(1, Math.round(cell * 0.1));
  const rmask = store.reach ? analyse(view.grid, state.w, state.h, state.entry).rmask : null;
  for (let i = 0; i < view.grid.length; i++) {
    const c = view.grid[i];
    if (c === null) continue;
    const x = (i % state.w) * cell, y = Math.floor(i / state.w) * cell;
    ctx.fillStyle = level.palette[c];
    ctx.fillRect(x, y, cell, cell);
    // little raised tile: light on the top and left edges, shade on the bottom and right
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, cell - lip, lip); ctx.fillRect(x, y + lip, lip, cell - 2 * lip);
    ctx.fillStyle = 'rgba(40,20,60,.2)'; ctx.fillRect(x, y + cell - lip, cell, lip); ctx.fillRect(x + cell - lip, y, lip, cell - lip);
    if (rmask && !rmask[i]) { ctx.fillStyle = `rgba(${PIC_BG},.72)`; ctx.fillRect(x, y, cell, cell); }
  }
}

function boxNode(b, number) {
  const d = document.createElement('div');
  d.className = 'box' + (b.link ? ' linked' : '');
  if (b.link) d.dataset.pair = pairName[b.id];
  d.dataset.id = b.id;
  d.style.setProperty('--c', level.palette[b.c]);
  d.innerHTML = `${frogHTML(level.palette[b.c])}<span class="num">${number}</span>`;
  return d;
}

// The row is updated in place, so a frog keeps its element (and its
// animations) for as long as it sits on its lily pad.
function drawSlots() {
  if (el.slots.children.length !== view.slots.length) {
    el.slots.textContent = '';
    for (const v of view.slots) el.slots.append(Object.assign(document.createElement('div'), { className: 'slot' }));
  }
  view.slots.forEach((v, k) => {
    const pad = el.slots.children[k];
    let node = pad.firstElementChild;
    if (!v) { if (node) pad.textContent = ''; return; }
    const b = state.boxes[v.id];
    if (!node || node.dataset.id !== v.id) { pad.textContent = ''; node = boxNode(b, v.r); pad.append(node); }
    node.querySelector('.num').textContent = v.r;
    const tag = hasTreats(v) ? 'eat' : v.q.length ? '' : v.r === 0 ? 'held' : state.reach[b.c] === 0 ? 'stalled' : '';
    for (const t of ['eat', 'held', 'stalled']) node.classList.toggle(t, t === tag);
    const snore = node.querySelector('small');
    if (tag === 'stalled' && !snore) node.insertAdjacentHTML('beforeend', '<small>z z</small>');
    if (tag !== 'stalled' && snore) snore.remove();
  });
}

function drawColumns() {
  el.cols.textContent = '';
  state.columns.forEach((ids, ci) => { // ci: column index, matched by position in the tap handler
    const col = document.createElement('div');
    col.className = 'col';
    ids.slice(0, VISIBLE).forEach((id, n) => {
      const node = boxNode(state.boxes[id], state.boxes[id].n);
      if (n > 0 && mystery[id]) { node.classList.add('mystery'); node.innerHTML = `${LEAF}<span class="num">?</span>`; }
      if (n === 0) node.classList.add('front');
      if (n === VISIBLE - 1) node.classList.add('far');
      if (n === 0 && !whyNot(state, ci)) node.classList.add('ok');
      col.append(node);
    });
    if (ids.length > VISIBLE) {
      const more = document.createElement('div');
      more.className = 'more';
      more.textContent = '+' + (ids.length - VISIBLE);
      col.append(more);
    }
    el.cols.append(col);
  });
}

function drawLinks() {
  const base = el.links.getBoundingClientRect();
  let out = '';
  for (const [a, b] of level.links) {
    const na = el.app.querySelector(`.box[data-id="${a}"]`), nb = el.app.querySelector(`.box[data-id="${b}"]`);
    if (!na || !nb) continue;
    const ra = na.getBoundingClientRect(), rb = nb.getBoundingClientRect();
    const x1 = ra.left + ra.width / 2 - base.left, y1 = ra.top + ra.height / 2 - base.top;
    const x2 = rb.left + rb.width / 2 - base.left, y2 = rb.top + rb.height / 2 - base.top;
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>` +
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ff8fc0" stroke-width="7" stroke-linecap="round"/>`;
  }
  el.links.innerHTML = out;
}

// ---------- cards ----------

function showEnd() {
  endShown = true;
  const won = state.status === 'won';
  if (won) { store.done[level.id] = true; saveStore(); }
  $('endTitle').textContent = won ? 'Yum! All gobbled up!' : 'Oh no, no room!';
  $('endFrog').className = 'box ' + (won ? 'held' : 'stalled');
  $('endText').textContent = won
    ? `Every treat eaten in ${state.taps} hops.`
    : `${state.pixels} treats left and every lily pad is taken.`;
  $('endRetry').textContent = won ? 'Play again' : 'Try again';
  $('endNext').hidden = !won || idx + 1 >= LEVELS.length;
  $('endCard').hidden = false;
}

function showLevels() {
  const list = $('levelList');
  list.textContent = '';
  LEVELS.forEach((l, i) => {
    const b = document.createElement('button');
    b.className = (store.done[l.id] ? 'done ' : '') + (i === idx ? 'current' : '');
    b.innerHTML = `<b>${i + 1}${store.done[l.id] ? ' ✓' : ''}</b>` +
      `<span>${l.slots} slots · ${l.links.length} linked</span>` +
      `<span>random play: ${Math.round(l.meta.random * 100)}%</span>`;
    b.addEventListener('click', () => startLevel(i));
    list.append(b);
  });
  $('levelCard').hidden = false;
}

// Stop the phone treating the game as a web page: no pinch or double-tap zoom,
// no long-press magnifier or menu. Buttons still get their normal taps, and
// the cards can still scroll.
for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener('touchstart', (e) => {
  if (e.touches.length > 1 || !e.target.closest('button, .card')) e.preventDefault();
}, { passive: false });
document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1 || !e.target.closest('.card')) e.preventDefault();
}, { passive: false });

// Taps act the moment the finger lands, not on release.
el.cols.addEventListener('pointerdown', (e) => {
  const col = e.target.closest('.col');
  if (col) onTap([...el.cols.children].indexOf(col));
});
$('btnLevels').addEventListener('click', showLevels);
$('levelClose').addEventListener('click', () => { $('levelCard').hidden = true; });
$('btnRestart').addEventListener('click', () => startLevel(idx));
$('endRetry').addEventListener('click', () => startLevel(idx));
$('endNext').addEventListener('click', () => startLevel(idx + 1));
$('btnSpeed').addEventListener('click', () => {
  store.speed = SPEEDS[(SPEEDS.indexOf(store.speed) + 1) % SPEEDS.length];
  $('btnSpeed').textContent = store.speed + 'x';
  saveStore();
});
$('btnReach').addEventListener('click', () => {
  store.reach = !store.reach;
  $('btnReach').setAttribute('aria-pressed', store.reach);
  saveStore(); render();
});
window.addEventListener('resize', layout);

$('endFrog').innerHTML = FROG;
$('splashPlay').addEventListener('click', () => { $('splash').hidden = true; });
$('btnSpeed').textContent = store.speed + 'x';
$('btnReach').setAttribute('aria-pressed', store.reach);
startLevel(Math.min(store.idx || 0, LEVELS.length - 1), store.state);
requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
