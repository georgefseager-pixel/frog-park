// Phone interface. The rules run instantly on every tap; everything here only
// replays the events that the rules return. Each box in the row replays its own
// events at its own pace, so boxes collect side by side and a new tap never
// has to wait for the others.

import { LEVELS, LEVELS_VERSION } from './levels.js';
import { CHAPTERS, LEVELS_PER_CHAPTER } from './chapters.js';
import { MOTIFS, INK } from './motifs.js';
import { createState, tap, whyNot, analyse } from './rules.js';

const KEY = 'froggy-feast:v1';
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
let chapter = null;      // the frog whose chapter the level belongs to
let view = null;          // what is on screen: lags behind state while events replay
let mystery = {};        // box id -> true while it is shown as "?" (until it reaches the front)
let pairName = {};       // box id -> letter shared by the two halves of a link
let lastT = 0, cell = 10, endShown = false;
let tongues = [];        // one tongue per place in the row, re-aimed at each treat
let warned = false;      // the frog has already said that the lily pads are running out

// Finished levels are remembered by id, so they survive new levels being
// added. Only a half-played level is dropped when the levels are rebuilt.
function loadStore() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no saved game */ }
  s = { levelId: null, state: null, done: {}, speed: 1, reach: false, ...(s && typeof s === 'object' ? s : {}) };
  if (s.version !== LEVELS_VERSION) { s.version = LEVELS_VERSION; s.state = null; }
  return s;
}
function saveStore() {
  store.levelId = level.id; store.state = state;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage full or blocked */ }
}

// ---------- the frogs and their chapters ----------

const CHAPTER = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
const levelsOf = (ch) => LEVELS.filter((l) => l.chapter === ch.id);
const face = (ch, mood) => `art/who/${ch.id}-${ch.moods.includes(mood) ? mood : 'neutral'}.webp`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const sheetOpen = () => !!document.querySelector('.sheet:not([hidden])');

// Each frog's menus have their own wallpaper: the frog's colours with its two
// pixel motifs tiled over them. Returns a CSS background.
const papers = {};
function wallpaper(ch) {
  if (!papers[ch.id]) {
    const TILE = 104, PX = 4, k = 2; // CSS size of one tile and of one motif pixel; drawn at 2x to stay sharp
    const c = document.createElement('canvas');
    c.width = c.height = TILE * k;
    const g = c.getContext('2d');
    g.globalAlpha = 0.6;
    ch.look.motifs.forEach((name, n) => {
      const rows = MOTIFS[name], w = Math.max(...rows.map((r) => r.length));
      const mid = TILE * (n ? 0.75 : 0.25), ox = Math.round(mid - (w * PX) / 2), oy = Math.round(mid - (rows.length * PX) / 2);
      rows.forEach((row, y) => [...row].forEach((ink, x) => {
        if (ink === '.') return;
        g.fillStyle = INK[ink];
        g.fillRect((ox + x * PX) * k, (oy + y * PX) * k, PX * k, PX * k);
      }));
    });
    papers[ch.id] = `url(${c.toDataURL()}) 0 0 / ${TILE}px ${TILE}px, ${ch.look.bg}`;
  }
  return papers[ch.id];
}

// One motif on its own, faint: it marks a level that is still to come.
const stamps = {};
function stamp(name) {
  if (!stamps[name]) {
    const rows = MOTIFS[name], w = Math.max(...rows.map((r) => r.length)), k = 6;
    const c = document.createElement('canvas');
    c.width = w * k; c.height = rows.length * k;
    const g = c.getContext('2d');
    g.globalAlpha = 0.34;
    rows.forEach((row, y) => [...row].forEach((ink, x) => { if (ink !== '.') { g.fillStyle = INK[ink] === '#ffffff' ? '#b9a9d6' : INK[ink]; g.fillRect(x * k, y * k, k, k); } }));
    stamps[name] = `url(${c.toDataURL()}) center / ${w * 3}px ${rows.length * 3}px no-repeat`;
  }
  return stamps[name];
}

// A level's picture, small, for its button on the chapter page.
const thumbs = {};
function thumb(l) {
  if (!thumbs[l.id]) {
    const k = 3, c = document.createElement('canvas');
    c.width = l.picture[0].length * k; c.height = l.picture.length * k;
    const g = c.getContext('2d');
    l.picture.forEach((row, y) => [...row].forEach((ink, x) => { g.fillStyle = l.palette[ink]; g.fillRect(x * k, y * k, k, k); }));
    thumbs[l.id] = c.toDataURL();
  }
  return thumbs[l.id];
}

// A short remark from the chapter's frog, in a bubble beside its face in the
// top bar. It never takes a tap and never covers the puzzle, and the frog
// stays quiet for a while afterwards unless `now` is set.
let saidAt = -1e9, sayTimer = 0;
function say(lines, now) {
  const t = performance.now();
  if (!lines || sheetOpen() || (!now && t - saidAt < 9000)) return;
  saidAt = t;
  const box = $('say'), r = $('btnLevels').getBoundingClientRect(), a = el.app.getBoundingClientRect();
  box.style.left = r.right - a.left + 8 + 'px';
  box.style.top = r.top - a.top + 'px';
  box.style.height = r.height + 'px';
  box.firstElementChild.textContent = pick(lines);
  box.classList.add('on');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => box.classList.remove('on'), 2600);
}
const hush = () => { clearTimeout(sayTimer); $('say').classList.remove('on'); };

// view.slots are places on screen, not the rules' slots: a box that has already
// finished in the rules keeps its place here until its replay is done.
// Each holds { id, r: number shown, q: events still to replay, lick: the mouthful in progress }.
function viewOf(s) {
  return { grid: s.grid.slice(), slots: s.slots.map((id) => (id === null ? null : { id, r: s.boxes[id].r, q: [], lick: null })) };
}
const place = (id) => view.slots.findIndex((v) => v && v.id === id);
const busy = () => view.slots.some((v) => v && (v.q.length || v.lick));

function startLevel(i, saved) {
  idx = i; level = LEVELS[i]; chapter = CHAPTER[level.chapter];
  pairName = {}; mystery = {}; warned = false;
  for (const col of level.columns) for (const b of col) if (b.q) mystery[b.id] = true;
  level.links.forEach(([a, b], n) => { pairName[a] = pairName[b] = 'ABCDEFGH'[n] || '+'; });
  state = saved && saved.levelId === level.id ? saved : createState(level);
  view = viewOf(state);
  endShown = false;
  $('btnLevels').innerHTML = `<img src="${face(chapter, 'neutral')}" alt=""><span>${level.n}<small>/${LEVELS_PER_CHAPTER}</small></span>`;
  $('btnLevels').setAttribute('aria-label', `${chapter.name}, level ${level.n}. Show levels`);
  for (const mood of chapter.moods) new Image().src = face(chapter, mood); // ready for the end card
  for (const id of ['endCard', 'chapterCard', 'menu']) $(id).hidden = true;
  hush();
  el.fx.textContent = ''; el.slots.textContent = '';
  tongues = view.slots.map(() => {
    const t = document.createElement('div');
    t.className = 'tongue'; t.hidden = true;
    el.fx.append(t);
    return t;
  });
  saveStore();
  layout();
  setTimeout(() => { if (level === LEVELS[i]) say(chapter.start, true); }, 500);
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
  if (!warned && state.status === 'play' && state.slots.filter((v) => v === null).length === 1) { warned = true; say(chapter.tight, true); }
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
      if (state.status === 'play' && Math.random() < 0.35) say(chapter.cheer);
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

const nextInChapter = () => LEVELS.find((l) => l.chapter === level.chapter && l.n === level.n + 1);

function showEnd() {
  endShown = true;
  hush();
  const won = state.status === 'won', next = nextInChapter();
  if (won) { store.done[level.id] = true; saveStore(); }
  $('endBand').style.background = wallpaper(chapter);
  $('endFace').src = face(chapter, won ? 'happy' : 'sad');
  $('endSay').textContent = pick(won ? chapter.win : chapter.lose);
  $('endTitle').textContent = won ? 'Yum! All gobbled up!' : 'Oh no, no room!';
  $('endText').textContent = won
    ? `Every treat eaten in ${state.taps} hops.` + (next ? '' : ` That is every level ${chapter.name} has for now.`)
    : `${state.pixels} treats left and every lily pad is taken.`;
  $('endRetry').textContent = won ? 'Play again' : 'Try again';
  $('endNext').hidden = !won;
  $('endNext').textContent = next ? 'Next level' : 'More frogs';
  $('endCard').hidden = false;
}

// The main menu: one card for each frog.
function showMenu() {
  hush();
  const box = $('frogs');
  box.textContent = '';
  for (const ch of CHAPTERS) {
    const done = levelsOf(ch).filter((l) => store.done[l.id]).length;
    const b = document.createElement('button');
    b.className = 'frogCard' + (ch === chapter ? ' current' : '') + (ch.small ? ' small' : '');
    b.style.setProperty('--tint', ch.tint);
    b.innerHTML = `<span class="art" style="background:${wallpaper(ch)}"><img src="${face(ch, 'neutral')}" alt=""></span>` +
      `<b>${ch.name}</b><span>${ch.theme}</span><i>${done} / ${LEVELS_PER_CHAPTER}</i>`;
    b.addEventListener('click', () => showChapter(ch));
    box.append(b);
  }
  $('chapterCard').hidden = true;
  $('menu').hidden = false;
}

// One frog's chapter, in that frog's own style: every level it will have,
// most of them still to come.
function showChapter(ch) {
  hush();
  const made = levelsOf(ch), todo = made.find((l) => !store.done[l.id]) || made[0];
  const playing = ch === chapter && state.status === 'play';
  $('chapterCard').style.background = wallpaper(ch);
  $('chFace').src = face(ch, 'neutral');
  $('chFace').classList.toggle('small', !!ch.small);
  $('chName').textContent = ch.name;
  $('chTheme').textContent = ch.theme;
  $('chSay').textContent = pick(ch.hello);
  const list = $('levelList');
  list.textContent = '';
  for (let n = 1; n <= LEVELS_PER_CHAPTER; n++) {
    const l = made.find((m) => m.n === n);
    const b = document.createElement('button');
    if (!l) {
      b.disabled = true; b.className = 'soon';
      b.innerHTML = `<b>${n}</b>`;
      b.style.background = stamp(ch.look.motifs[n % 2]);
      b.setAttribute('aria-label', `Level ${n}, coming soon`);
    }
    else {
      const done = !!store.done[l.id];
      b.className = (done ? 'done ' : '') + (l === level ? 'current' : '');
      b.innerHTML = `<img src="${thumb(l)}" alt=""><b>${n}</b>${done ? '<i>✓</i>' : ''}`;
      b.setAttribute('aria-label', `Level ${n}${done ? ', finished' : ''}`);
      b.addEventListener('click', () => startLevel(LEVELS.indexOf(l)));
    }
    list.append(b);
  }
  $('chNote').textContent = `${made.length} of ${LEVELS_PER_CHAPTER} levels ready. More are on the way!`;
  const play = $('chPlay');
  play.textContent = playing ? 'Keep playing' : made.every((l) => store.done[l.id]) ? 'Play again' : 'Play';
  play.style.background = ch.look.accent; play.style.color = ch.look.accentInk;
  play.onclick = () => {
    if (playing) { $('chapterCard').hidden = true; $('menu').hidden = true; } else startLevel(LEVELS.indexOf(todo));
  };
  $('chapterCard').hidden = false;
  $('chapterCard').firstElementChild.scrollTop = 0;
}

// Stop the phone treating the game as a web page: no pinch or double-tap zoom,
// no long-press magnifier or menu. Buttons still get their normal taps, and
// the cards can still scroll.
for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener('touchstart', (e) => {
  if (e.touches.length > 1 || !e.target.closest('button, .card, .panel')) e.preventDefault();
}, { passive: false });
document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1 || !e.target.closest('.card, .panel')) e.preventDefault();
}, { passive: false });

// Taps act the moment the finger lands, not on release.
el.cols.addEventListener('pointerdown', (e) => {
  const col = e.target.closest('.col');
  if (col) onTap([...el.cols.children].indexOf(col));
});
$('btnLevels').addEventListener('click', () => showChapter(chapter));
$('chFrogs').addEventListener('click', showMenu);
$('btnRestart').addEventListener('click', () => startLevel(idx));
$('endRetry').addEventListener('click', () => startLevel(idx));
$('endNext').addEventListener('click', () => {
  const next = nextInChapter();
  if (next) startLevel(LEVELS.indexOf(next)); else showMenu();
});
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

$('splashPlay').addEventListener('click', () => { $('splash').hidden = true; showMenu(); });
$('btnSpeed').textContent = store.speed + 'x';
$('btnReach').setAttribute('aria-pressed', store.reach);
startLevel(Math.max(0, LEVELS.findIndex((l) => l.id === store.levelId)), store.state);
requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
