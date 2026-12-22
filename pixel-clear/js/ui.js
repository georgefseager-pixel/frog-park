// Phone interface. The rules run instantly on every tap; everything here only
// replays the event list that the rules return.

import { LEVELS, LEVELS_VERSION } from './levels.js';
import { createState, tap, whyNot, analyse } from './rules.js';

const KEY = 'pixel-clear:v1';
const SPEEDS = [1, 2, 4];
const VISIBLE = 3; // boxes shown per column: the front one and the next two. The rest stay hidden.
const TAKE_MS = 30, FREE_MS = 140, END_MS = 250;
const PIC_BG = '104,112,138'; // mid tone, so both the darkest and the lightest pixels show
const $ = (id) => document.getElementById(id);
const el = { app: $('app'), info: $('info'), pic: $('pic'), slots: $('slots'), cols: $('cols'), links: $('links'), fx: $('fx') };
const ctx = el.pic.getContext('2d');

let store = loadStore();
let idx = 0, level = null, state = null;
let view = null;          // what is on screen: lags behind state while events replay
let mystery = {};        // box id -> true while it is shown as "?" (until it reaches the front)
let pairName = {};       // box id -> letter shared by the two halves of a link
let queue = [], acc = 0, lastT = 0, cell = 10, endShown = false;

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

function viewOf(s) {
  return { grid: s.grid.slice(), slots: s.slots.map((id) => (id === null ? null : { id, r: s.boxes[id].r })) };
}

function startLevel(i, saved) {
  idx = i; level = LEVELS[i];
  pairName = {}; mystery = {};
  for (const col of level.columns) for (const b of col) if (b.q) mystery[b.id] = true;
  level.links.forEach(([a, b], n) => { pairName[a] = pairName[b] = 'ABCDEFGH'[n] || '+'; });
  state = saved && saved.levelId === level.id ? saved : createState(level);
  view = viewOf(state);
  queue = []; acc = 0; endShown = false;
  $('endCard').hidden = true; $('levelCard').hidden = true;
  el.fx.textContent = '';
  saveStore();
  layout();
}

// ---------- input ----------

function onTap(col) {
  if (queue.length) flush();
  const result = tap(state, col);
  if (!result.ok) return reject(col, result.reason);
  for (const ev of result.events) {
    if (ev.t === 'enter') view.slots[ev.slot] = { id: ev.id, r: state.boxes[ev.id].n };
    else queue.push(ev);
  }
  saveStore();
  render();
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

function apply(ev, animate) {
  if (ev.t === 'take') {
    view.grid[ev.i] = null;
    const v = view.slots[ev.slot];
    if (v) v.r--;
    if (animate) fly(ev);
  } else if (ev.t === 'free') {
    view.slots[ev.slot] = null;
  }
}
function flush() {
  for (const ev of queue) apply(ev, false);
  queue = []; acc = 0;
}
const cost = (ev) => (ev.t === 'take' ? TAKE_MS : ev.t === 'free' ? FREE_MS : END_MS);

function frame(t) {
  const dt = Math.min(100, t - lastT);
  lastT = t;
  if (queue.length) {
    acc += dt * store.speed;
    let changed = false;
    while (queue.length && acc >= cost(queue[0])) {
      acc -= cost(queue[0]);
      apply(queue.shift(), true);
      changed = true;
    }
    if (changed) render();
  } else {
    acc = 0;
    if (state.status !== 'play' && !endShown) showEnd();
  }
  requestAnimationFrame(frame);
}

function fly(ev) {
  const from = el.pic.getBoundingClientRect(), slot = el.slots.children[ev.slot];
  if (!slot || el.fx.childElementCount > 40) return;
  const to = slot.getBoundingClientRect();
  const x = from.left + el.pic.clientLeft + (ev.i % state.w) * cell, y = from.top + el.pic.clientTop + Math.floor(ev.i / state.w) * cell;
  const dot = document.createElement('div');
  dot.className = 'px';
  dot.style.cssText = `left:${x}px;top:${y}px;width:${cell}px;height:${cell}px;background:${level.palette[ev.c]}`;
  el.fx.append(dot);
  const dx = to.left + to.width / 2 - x - cell / 2, dy = to.top + to.height / 2 - y - cell / 2;
  dot.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0.6 }],
    { duration: 260 / store.speed, easing: 'ease-in' }).onfinish = () => dot.remove();
}

// ---------- drawing ----------

function layout() {
  const maxW = el.app.clientWidth - 26, maxH = Math.max(120, window.innerHeight * 0.4);
  cell = Math.max(4, Math.floor(Math.min(maxW / state.w, maxH / state.h)));
  const dpr = window.devicePixelRatio || 1;
  el.pic.style.width = cell * state.w + 6 + 'px';
  el.pic.style.height = cell * state.h + 6 + 'px';
  el.pic.width = cell * state.w * dpr; el.pic.height = cell * state.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  el.pic.className = state.entry;
  render();
}

function render() {
  drawPicture();
  drawInfo();
  drawSlots();
  drawColumns();
  drawLinks();
}

function drawPicture() {
  ctx.fillStyle = `rgb(${PIC_BG})`;
  ctx.fillRect(0, 0, cell * state.w, cell * state.h);
  const rmask = store.reach ? analyse(view.grid, state.w, state.h, state.entry).rmask : null;
  for (let i = 0; i < view.grid.length; i++) {
    const c = view.grid[i];
    if (c === null) continue;
    const x = (i % state.w) * cell, y = Math.floor(i / state.w) * cell;
    ctx.fillStyle = level.palette[c];
    ctx.fillRect(x, y, cell, cell);
    if (rmask && !rmask[i]) { ctx.fillStyle = `rgba(${PIC_BG},.7)`; ctx.fillRect(x, y, cell, cell); }
  }
}

function drawInfo() {
  const left = view.grid.reduce((n, c) => n + (c === null ? 0 : 1), 0);
  el.info.innerHTML = `<b>Level ${idx + 1}</b> of ${LEVELS.length} · ${left} pixels left · ` +
    (state.entry === 'bottom' ? 'opens from the bottom only' : 'opens from every side');
}

function isDark(hex) {
  const v = parseInt(hex.slice(1), 16);
  return 0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255) < 90;
}

function boxNode(b, number) {
  const d = document.createElement('div');
  d.className = 'box' + (b.link ? ' linked' : '');
  if (b.link) d.dataset.pair = pairName[b.id];
  d.dataset.id = b.id;
  d.style.background = level.palette[b.c];
  if (isDark(level.palette[b.c])) d.classList.add('dark');
  d.textContent = number;
  return d;
}

function drawSlots() {
  const idle = queue.length === 0;
  el.slots.textContent = '';
  for (const v of view.slots) {
    const s = document.createElement('div');
    s.className = 'slot';
    if (v) {
      const b = state.boxes[v.id], node = boxNode(b, v.r);
      const tag = !idle ? '' : v.r === 0 ? 'held' : state.reach[b.c] === 0 ? 'stalled' : '';
      if (tag) {
        node.classList.add(tag);
        const label = document.createElement('small');
        label.textContent = tag === 'held' ? 'held' : 'waiting';
        node.append(label);
      }
      s.append(node);
    }
    el.slots.append(s);
  }
}

function drawColumns() {
  el.cols.textContent = '';
  state.columns.forEach((ids, ci) => {
    const col = document.createElement('div');
    col.className = 'col';
    col.addEventListener('click', () => onTap(ci));
    ids.slice(0, VISIBLE).forEach((id, n) => {
      const node = boxNode(state.boxes[id], state.boxes[id].n);
      if (n > 0 && mystery[id]) { node.classList.add('mystery'); node.style.background = ''; node.textContent = '?'; }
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
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8eaee" stroke-width="12" stroke-linecap="round"/>`;
  }
  el.links.innerHTML = out;
}

// ---------- cards ----------

function showEnd() {
  endShown = true;
  const won = state.status === 'won';
  if (won) { store.done[level.id] = true; saveStore(); }
  $('endTitle').textContent = won ? 'Cleared' : 'Stuck';
  $('endText').textContent = won
    ? `Every pixel is gone. ${state.taps} taps.`
    : `${state.pixels} pixels remain and no box can be placed.`;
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
      `<span>${l.slots} slots · ${l.links.length} links${l.entry === 'bottom' ? ' · bottom' : ''}</span>` +
      `<span>random play: ${Math.round(l.meta.random * 100)}%</span>`;
    b.addEventListener('click', () => startLevel(i));
    list.append(b);
  });
  $('levelCard').hidden = false;
}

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

$('btnSpeed').textContent = store.speed + 'x';
$('btnReach').setAttribute('aria-pressed', store.reach);
startLevel(Math.min(store.idx || 0, LEVELS.length - 1), store.state);
requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
