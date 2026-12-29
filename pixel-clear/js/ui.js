// Phone interface. The rules run instantly on every tap; everything here only
// replays the events that the rules return. Each box in the row replays its own
// events at its own pace, so boxes collect side by side and a new tap never
// has to wait for the others.

// The ?v= numbers match index.html and go up together on every publish, so a phone never mixes old and new files.
import { LEVELS_VERSION, LEVEL_COUNT, LEVEL_SIGS } from './levels/index.js?v=69';
import { CHAPTERS as EVERY_CHAPTER, LEVELS_PER_CHAPTER, FINALE, NEWS, DLC } from './chapters.js?v=69';
import { MOTIFS, INK } from './motifs.js?v=69';
import { PLAYER, XP_FOR, RANKS, BEYOND, WAS, rankAt, gateFor } from './ranks.js?v=69';
import { Music, Chimes, CHIME_GAP } from './music.js?v=69';
import { makeBook } from './book.js?v=69';
import { createState, tap, whyNot, freeSlots, canEat, analyse, exposed, ANY } from './rules.js?v=69';

// A chapter is in the game once its levels are made. One that is still being
// drawn (listed in chapters.js, with no levels yet) does not appear anywhere.
// Neither does a DLC that is not live yet, unless Debug is showing it (which is settled once, as the page loads).
const KEY = 'froggy-feast:v1';
const DLC_SHOWN = (() => { try { return !!JSON.parse(localStorage.getItem(KEY)).debug.dlc; } catch (e) { return false; } })();
const DLCS = DLC.filter((d) => d.live || DLC_SHOWN);
const CHAPTERS = EVERY_CHAPTER.filter((ch) => LEVEL_COUNT[ch.id] && (!ch.dlc || DLCS.some((d) => d.id === ch.dlc)));

const SPEEDS = [1, 2, 4];
const VISIBLE = 3; // boxes shown per column: the front one and the next two. The rest stay hidden.
const PACE = 0.6;     // how fast the eating runs at 1x. Everything below is timed for a pace of 1; smaller is slower
const STEP_MS = 36;   // a treat leaves the picture this often
const SLIDE_MS = 210; // and takes this long to slide down the tongue into the mouth
const SPRING = 55;    // how briskly the tip of the tongue follows the treat it is after (per second)
const HOME = 0.45;    // and how much more gently it goes back in, carrying the last treats
const FREE_MS = 140;
const WAIT_MS = 320;  // a tongue whose next treat is still covered waits where it is for this long, then goes back in until the treat is uncovered
const OWED_MS = 280;  // treats left behind by a frog that had to make room are cleared in about this long, however many there are
const CATCH_UP = 3; // boxes from earlier taps replay this much faster once a newer tap exists
const PIC_BG = '169,222,240'; // pond water showing where treats have been eaten
const $ = (id) => document.getElementById(id);
const el = { app: $('app'), pic: $('pic'), over: $('over'), slots: $('slots'), cols: $('cols'), links: $('links'), linksTop: $('linksTop'), fx: $('fx') };
const ctx = el.pic.getContext('2d');

// The frog art is one green sheet of four expressions (art/frogs.png: idle,
// eating, asleep, happy). It is recoloured here for each box colour: every
// green pixel becomes the same shade of the new colour, and the eyes, cheeks
// and mouth are left as painted.
//
// A chapter may have other creatures in place of the frogs (`model` in chapters.js), on a sheet of the same kind:
// four green frames in a row. mouth: the middle of its open mouth, in parts of a box's width and height, where the
// tongue starts. A sheet is fetched when a chapter first needs it.
const MODELS = {
  frog: { src: 'art/frogs.png', mouth: [0.49, 0.375], look: '' },
  rabbit: { src: 'art/rabbits.png', mouth: [0.505, 0.485], look: ' rabbit' }, // (its frames are taller than a box, by its ears: see .spr.rabbit)
};
const sheets = {};       // model -> its sheet's pixels, once it is here
const tinted = {};       // model and colour -> url of the recoloured sheet
function fetchModel(model) {
  if (model in sheets) return;
  sheets[model] = null;
  const sheet = new Image();
  sheet.onload = () => {
    const c = document.createElement('canvas');
    c.width = sheet.width; c.height = sheet.height;
    c.getContext('2d').drawImage(sheet, 0, 0);
    sheets[model] = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    if (state) render();
    if (tipsUp && !$('tipCard').hidden) showTips(tipsUp.map((t) => t.again()), true); // its frogs were stand-ins until now
  };
  sheet.src = MODELS[model].src;
}
fetchModel('frog');
const modelOf = (ch) => (ch && ch.model) || 'frog';
// What the game says about frogs, said about the creatures of this chapter.
const worded = (ch, text) => (modelOf(ch) === 'frog' ? text : text.replace(/frog/g, modelOf(ch)).replace(/Frog/g, modelOf(ch).replace(/^./, (c) => c.toUpperCase())));

const SKIN_LIGHT = 0.47; // lightness of the plain green skin in the art
const RAINBOW = 'rainbow'; // in place of a colour: the frog that eats everything
const BANDS = [[229, 72, 77], [245, 147, 58], [243, 211, 74], [70, 184, 94], [63, 116, 224], [166, 107, 240]];
function tint(hex, model) {
  const key = model + hex, sheetData = sheets[model];
  if (tinted[key]) return tinted[key];
  const v = hex === RAINBOW ? 0 : parseInt(hex.slice(1), 16);
  let target = [v >> 16, (v >> 8) & 255, v & 255];
  const out = new ImageData(new Uint8ClampedArray(sheetData.data), sheetData.width, sheetData.height), d = out.data;
  const frame = out.width / 4;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (g !== max || max - min < 28 || g - Math.max(r, b) < 14) continue; // not green: eyes, cheeks, mouth
    if (hex === RAINBOW) { // slanted stripes, blended where they meet
      const x = (i / 4) % out.width, y = Math.floor(i / 4 / out.width);
      const at = ((((x % frame) / frame) * 0.9 + (y / out.height) * 0.45 + 0.02) * BANDS.length) % BANDS.length, k = Math.floor(at), f = Math.min(1, Math.max(0, (at - k - 0.8) * 5));
      target = BANDS[k].map((c, n) => c + (BANDS[(k + 1) % BANDS.length][n] - c) * f);
    }
    const light = (max + min) / 510;
    for (let k = 0; k < 3; k++) {
      d[i + k] = light <= SKIN_LIGHT ? target[k] * (0.25 + 0.75 * light / SKIN_LIGHT)
        : target[k] + (255 - target[k]) * ((light - SKIN_LIGHT) / (1 - SKIN_LIGHT)) * 1.15;
    }
  }
  const c = document.createElement('canvas');
  c.width = out.width; c.height = out.height;
  c.getContext('2d').putImageData(out, 0, 0);
  return (tinted[key] = c.toDataURL());
}
// Until the art has loaded (or if it fails to), the code-drawn frog below stands in.
const frogHTML = (hex, model = modelOf(tipsOf || chapter)) => {
  fetchModel(model);
  return sheets[model] ? `<i class="spr${MODELS[model].look}" style="background-image:url(${tint(hex, model)})"></i>` : FROG;
};
// A box's colour: its treats' colour, or the rainbow.
const hueOf = (b) => (b.c === ANY ? RAINBOW : level.palette[b.c]);
const inkOf = (b) => (b.c === ANY ? '#ff8fc0' : level.palette[b.c]);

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
// A mystery frog hides until it reaches the front: under a lily leaf, or by
// chapter in a present, behind a disguise (art/covers.png) or under a dish cover.
const cover = (skin) => `<i class="spr cover ${skin in COVERS ? skin : 'leaf'}"></i>`;
const COVERS = { disguise: 0, present: 1, leaf: 2, cloche: 3, tophat: 4, helmet: 5 }; // the cloche, top hat and helmet are a second sheet: art/covers2.png

// A frog behind a gate cannot hop yet. A timer (a bubble, ice, a web or a cage,
// by chapter) counts hops made while it waits at the front; a padlock waits for
// its key, which sits on the picture; a sleepy frog waits for a colour.
// The web, cage, nightcap, padlock, key and bud are painted (art/extras.png), and so
// are the bubble, the ice, the jelly and the blanket (art/traps.png).
const KEYS = ['none', 'grayscale(1) brightness(1.2)', 'hue-rotate(-80deg) saturate(1.25)']; // a lock and its key share a colour: gold, silver, pink
const keyHTML = (n, attrs, style) => `<i class="key" ${attrs} style="${style}"><i style="filter:${KEYS[n % KEYS.length]}"></i></i>`;
function gateHTML(b) {
  const g = b.g;
  if (!g || g.open) return '';
  if (g.k === 'timer') return `<i class="gate timer ${chapter.skin.timer || 'bubble'}"><b>${g.left}</b></i>`;
  if (g.k === 'lock') return `<i class="gate lock"><i style="filter:${KEYS[keyOf[b.id] % KEYS.length]}"></i></i>`;
  return `<i class="gate nap"><b><i style="background:${level.palette[g.c]}"></i>${g.n - state.ate[g.c]}</b></i>`;
}

// Linked frogs go to the lily pads together. Each pair has its own colour and
// badge, worn by both frogs, and a rope in that colour between the two.
const TIES = [
  { c: '#ff4f9a', icon: '<path d="M12 20.6C5.6 15.7 3 12.5 3 9c0-2.7 2.1-4.8 4.6-4.8 1.8 0 3.4 1 4.4 2.6 1-1.6 2.6-2.6 4.4-2.6C18.9 4.2 21 6.3 21 9c0 3.5-2.6 6.7-9 11.6z"/>' },
  { c: '#7a5cff', icon: '<path d="M12 2.6l2.8 6 6.6.7-4.9 4.4 1.4 6.5L12 16.9l-5.9 3.3 1.4-6.5-4.9-4.4 6.6-.7z"/>' },
  { c: '#ff8a1f', icon: '<path d="M12 2.4l8.2 9.6-8.2 9.6L3.8 12z"/>' },
  { c: '#12a89b', icon: '<circle cx="12" cy="7.2" r="4.3"/><circle cx="12" cy="16.8" r="4.3"/><circle cx="7.2" cy="12" r="4.3"/><circle cx="16.8" cy="12" r="4.3"/>' },
];
const tieHTML = (id) => `<i class="tie" data-tie="${id}" style="--tie:${TIES[tieOf[id] % TIES.length].c}"><svg viewBox="0 0 24 24" aria-hidden="true">${TIES[tieOf[id] % TIES.length].icon}</svg></i>`;

let store = loadStore();
let level = null, state = null;
let levels = [];         // every level of the chapter being played
let chapter = null;      // the frog whose chapter the level belongs to
let tipsOf = null;       // while the twists of a chapter are being put into words: that chapter
let view = null;          // what is on screen: lags behind state while events replay
let mystery = {};        // box id -> true while it is shown as "?" (until it reaches the front)
let tieOf = {};          // box id -> which link it is half of (its number in the level's list)
let keyOf = {};          // box id -> which of the level's locks it wears
let wasGated = {};       // box id -> it was behind its gate when the columns were last drawn
let lastT = 0, cell = 10, endShown = false;
let tongues = [];        // one tongue per place in the row
let picAt = [0, 0];      // where the top left treat of the picture is on screen
const dirty = { row: false, pic: false, links: false, over: false }; // what a frame of replay has changed
let warned = false;      // the frog has already said that the lily pads are running out

// A finished level is remembered by its id and by a stamp of what the level
// was. Ticks survive new levels being added; if a level is rebuilt its stamp
// changes and its own tick goes, since the level that was beaten is no more.
// A half-played level is dropped whenever any level is rebuilt.
function sigOf(id) {
  const i = id.lastIndexOf('-');
  return (LEVEL_SIGS[id.slice(0, i)] || [])[+id.slice(i + 1) - 1] || null;
}
// (Debug's "Beat all levels" makes every level count as finished without touching what was really won.)
const isDone = (id) => (store.debug.beaten ? !!sigOf(id) : !!store.done[id] && store.done[id] === sigOf(id));
function loadStore() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no saved game */ }
  const had = s && typeof s === 'object' ? s : null;
  s = { levelId: null, state: null, done: {}, seen: {}, met: null, speed: 1, xp: 0, paid: {}, debug: {}, ...had };
  if (!s.met) {
    // a game saved before chapters wore a NEW stamp: the ones already played are not new
    s.met = {};
    if (had) for (const id of [...Object.keys(s.done), s.levelId || '']) if (id) s.met[id.slice(0, id.lastIndexOf('-'))] = true;
  }
  if (!had) { s.news = NEWS.id; s.told = DLC.filter((d) => d.live).map((d) => d.id); } // to somebody starting today nothing is news
  if (s.version !== LEVELS_VERSION) { s.version = LEVELS_VERSION; s.state = null; }
  for (const id of Object.keys(s.done)) if (s.done[id] !== sigOf(id)) delete s.done[id];
  delete s.era;
  for (const id of Object.keys(s.done)) earn(id, s); // levels finished before there was any experience to earn
  // A rank once reached is kept, even when the ranks later ask for more. (A game saved before the highest rank
  // was remembered had the rank its experience bought at the time: see WAS in ranks.js.)
  if (s.best == null) s.best = had ? WAS.reduce((at, xp, i) => (s.xp >= xp ? i : at), 0) : 0;
  s.best = Math.max(s.best, rankAt(s.xp));
  return s;
}

// Experience. Each level pays once, the first time it is won, and what has
// been earned is never taken back: not even if the level is later rebuilt and
// its tick goes. Returns what this win earned.
function earn(id, s = store) {
  const ch = CHAPTERS.find((c) => id.startsWith(c.id + '-'));
  if (!ch || s.paid[id]) return 0;
  s.paid[id] = 1;
  s.xp += XP_FOR[ch.stars];
  return XP_FOR[ch.stars];
}
// Within a chapter the levels open one at a time: the first, any level already
// finished, and the one after each finished level.
const levelOpen = (list, l) => store.debug.unlock || l.n === 1 || isDone(l.id) || list.some((m) => m.n === l.n - 1 && isDone(m.id));
// A chapter stays shut until the rank that opens its difficulty is reached.
const locked = (ch) => !store.debug.unlock && rankNow() < gateFor(ch.stars);
// A chapter wears a NEW stamp from the moment it opens (by rank, or by arriving in an update)
// until its page is first visited. Debug's switches neither stamp a chapter nor wear a stamp off.
const earned = (ch) => rankReal() >= gateFor(ch.stars);
const isNew = (ch) => earned(ch) && !store.met[ch.id] && !fullyDone(ch);
// The experience that counts: what has been earned, or with Debug's "Beat all levels" all there is.
const ALL_XP = CHAPTERS.reduce((sum, ch) => sum + (LEVEL_COUNT[ch.id] || 0) * XP_FOR[ch.stars], 0);
const xpNow = () => (store.debug.beaten ? ALL_XP : store.xp);
// The rank that counts: the highest ever really reached, or with Debug's "Beat all levels" the rank all that experience buys.
const rankReal = () => Math.max(rankAt(store.xp), store.best || 0);
const rankNow = () => (store.debug.beaten ? rankAt(ALL_XP) : rankReal());
const rankPic = (r) => `art/rank/${r.id}.webp`;
// Where the experience bar stands: this rank, the next (a mystery above the last), and how full the bar is.
function standing() {
  const xp = xpNow(), at = rankNow(), rank = RANKS[at], next = RANKS[at + 1] || { name: '???', xp: BEYOND };
  return { at, rank, next, part: Math.max(0, Math.min(1, (xp - rank.xp) / (next.xp - rank.xp))) };
}
function saveStore() {
  if (level) { store.levelId = level.id; store.state = state; }
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage full or blocked */ }
}

// ---------- the frogs and their chapters ----------

const CHAPTER = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
// A chapter's levels are a file of their own, fetched when the chapter is first opened.
const fetched = {};
function loadLevels(ch) {
  if (!fetched[ch.id]) {
    fetched[ch.id] = (LEVEL_COUNT[ch.id] ? import(`./levels/${ch.id}.js?v=${LEVELS_VERSION}`).then((m) => m.LEVELS) : Promise.resolve([]))
      .catch(() => { delete fetched[ch.id]; return []; }); // offline: try again next time
  }
  return fetched[ch.id];
}
const doneIn = (ch) => (store.debug.beaten ? LEVEL_COUNT[ch.id] || 0 : Object.keys(store.done).filter((id) => id.startsWith(ch.id + '-') && isDone(id)).length);
const face = (ch, mood) => `art/who/${ch.id}-${ch.moods.includes(mood) ? mood : 'neutral'}.webp`;
// A frog with more than the three moods says (faces, in chapters.js) which of them go with an occasion.
const faceFor = (ch, when, mood) => face(ch, ch.faces && ch.faces[when] ? pick(ch.faces[when]) : mood);
// The sticker with everybody in it is wide, with empty bands above and below it in its square file:
// where a frog's picture is shown large, it gets a wide frame that trims them (style.css, .face.banner).
function wideFace(img, ch) {
  img.classList.toggle('banner', !!ch.banner);
  if (ch.banner) img.style.setProperty('--banner', ch.banner); else img.style.removeProperty('--banner');
}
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
function say(lines, now, when) {
  const t = performance.now();
  if (!lines || sheetOpen() || (!now && t - saidAt < 9000)) return;
  saidAt = t;
  const box = $('say'), r = $('btnLevels').getBoundingClientRect(), a = el.app.getBoundingClientRect();
  box.style.left = r.right - a.left + 8 + 'px';
  box.style.top = r.top - a.top + 'px';
  box.style.height = r.height + 'px';
  box.firstElementChild.textContent = pick(lines);
  box.classList.add('on');
  const img = $('btnLevels').querySelector('img');
  if (img && chapter.faces) img.src = faceFor(chapter, when, 'neutral'); // (one with moods to spare pulls a face to go with it)
  clearTimeout(sayTimer);
  sayTimer = setTimeout(hush, 2600);
}
function hush() {
  clearTimeout(sayTimer);
  $('say').classList.remove('on');
  const img = $('btnLevels').querySelector('img');
  if (img && chapter && chapter.faces) img.src = face(chapter, 'neutral');
}

// view.slots are places on screen, not the rules' slots: a box that has already
// finished in the rules keeps its place here until its replay is done.
// Each holds { id, r: number shown, q: events still to replay, meal: the slurp in progress, gen: the tap it arrived on }.
// The view also keeps its own count of treats eaten, and with it which frozen
// walls still stand and which lily pads are still shut, as far as the replay
// has shown. flood: the bare cells of the picture on screen that are joined to
// its bottom edge (worked out when asked for, see uncovered). owed: treats
// whose frog has already had to leave its pad (see finishOne), which still go
// from the picture in their turn; owedDue: how many of them may go now.
function viewOf(s) {
  return {
    grid: s.grid.slice(), eaten: s.eaten, walls: s.walls.map((w) => !w.open), shut: s.shut.slice(), flood: null, owed: [], owedDue: 0,
    slots: s.slots.map((id) => (id === null ? null : { id, r: s.boxes[id].r, q: [], meal: null, gen: 0 })),
  };
}
const place = (id) => view.slots.findIndex((v) => v && v.id === id);

// Can the treat at cell i be reached in the picture as it stands on screen? The rules settle a
// tap at once, so a frog's next treat may be one that only another frog's eating uncovers, and
// that frog may not have got that far on screen yet. A treat is never taken from behind the ones
// in front of it: its frog waits for them to go. (The earliest treat still to be shown can always
// be reached, since everything eaten before it has gone, so nobody waits for ever.)
function uncovered(i) {
  if (!view.flood) view.flood = analyse(view.grid, state.w, state.h, state.entry).flooded;
  const x = i % state.w, y = (i - x) / state.w;
  if (state.walls.some((w, k) => view.walls[k] && x >= w.rect[0] && x <= w.rect[2] && y >= w.rect[1] && y <= w.rect[3])) return false; // still frozen over, on screen
  return exposed(view.flood, state.w, state.h, state.entry, i);
}
const busy = () => view.owed.length > 0 || view.slots.some((v) => v && (v.q.length || v.meal));

function startLevel(l, saved) {
  level = l; chapter = CHAPTER[level.chapter];
  tieOf = {}; keyOf = {}; mystery = {}; wasGated = {}; warned = false;
  let locks = 0;
  for (const col of level.columns) for (const b of col) {
    if (b.q) mystery[b.id] = true;
    if (b.g && b.g.k === 'lock') keyOf[b.id] = locks++;
  }
  level.links.forEach(([a, b], n) => { tieOf[a] = tieOf[b] = n; });
  state = saved && saved.levelId === level.id ? saved : createState(level);
  view = viewOf(state);
  endShown = false;
  $('btnLevels').innerHTML = `<img src="${face(chapter, 'neutral')}" alt=""><span>${level.n}<small>/${LEVELS_PER_CHAPTER}</small></span>`;
  $('btnLevels').setAttribute('aria-label', `${chapter.name}, level ${level.n}. Show levels`);
  for (const mood of chapter.moods) new Image().src = face(chapter, mood); // ready for the end card
  for (const id of ['endCard', 'chapterCard', 'menu', 'tipCard', 'partyCard', 'ranksCard']) $(id).hidden = true;
  hush();
  el.fx.textContent = ''; el.slots.textContent = ''; el.over.textContent = '';
  tongues = view.slots.map(() => {
    const t = document.createElement('div');
    t.className = 'tongue'; t.hidden = true;
    el.fx.append(t);
    return t;
  });
  saveStore();
  layout();
  if (!newTips()) setTimeout(() => { if (level === l) say(chapter.start, true, 'start'); }, 500);
}

// Explains any twist of this level that has not been explained before. Only
// once the level itself is on show: never over the title screen or the menus.
function newTips() {
  if (!level || !$('splash').hidden || !$('menu').hidden || !$('chapterCard').hidden) return false;
  const fresh = extrasIn(level).map((x) => tipFor(chapter, x)).filter((tip) => !store.seen[tip.key]);
  if (fresh.length) showTips(fresh);
  return fresh.length > 0;
}

// Opens a chapter's level by number, fetching the chapter first if need be.
function play(ch, n, saved) {
  return loadLevels(ch).then((list) => {
    if (!list.length) return false;
    levels = list;
    const want = list.find((x) => x.n === n) || list[0];
    // a level that is not open yet gives way to the first one still to do
    startLevel(levelOpen(list, want) ? want : list.find((x) => !isDone(x.id)) || list[0], saved);
    return true;
  });
}

// ---------- input ----------

function onTap(col) {
  const result = tap(state, col);
  if (!result.ok) return reject(col, result.reason);
  for (const ev of result.events) {
    if (ev.t === 'enter') {
      let k = view.slots.findIndex((v, j) => v === null && !view.shut[j]);
      if (k < 0) {
        // the rules have opened a lily pad that the replay has not reached yet: open it now
        k = view.slots.findIndex((v, j) => v === null && !state.shut[j]);
        if (k >= 0) bloom(k); else k = finishOne();
      }
      view.slots[k] = { id: ev.id, r: state.boxes[ev.id].n, q: [], meal: null, gen: state.taps };
    } else if (ev.t === 'take' || ev.t === 'free') {
      const k = place(ev.id);
      if (k >= 0) view.slots[k].q.push({ ...ev, gen: state.taps });
      else if (ev.t === 'take') view.owed.push(ev);
    }
  }
  saveStore();
  render();
  if (!warned && state.status === 'play' && freeSlots(state) === 1) { warned = true; say(chapter.tight, true, 'tight'); }
}

// A treat has left the picture on screen. Counts it, and lets go of whatever
// was waiting for it: a key, a frozen wall, a shut lily pad.
function gone(i) {
  view.grid[i] = null;
  view.flood = null;
  view.eaten++;
  dirty.over = true;
  const key = el.over.querySelector(`.key[data-i="${i}"]`);
  if (key) flyKey(key);
  state.walls.forEach((w, k) => {
    const [x0, y0, x1, y1] = w.rect, x = i % state.w, y = Math.floor(i / state.w);
    if (view.walls[k] && (view.eaten >= w.n || (x >= x0 && x <= x1 && y >= y0 && y <= y1))) melt(k);
  });
  view.shut.forEach((n, k) => { if (n && view.eaten >= n) bloom(k); });
}

function melt(k) {
  view.walls[k] = false;
  dirty.pic = true;
  const wall = el.over.querySelector(`.wall[data-w="${k}"]`);
  if (!wall) return;
  wall.removeAttribute('data-w');
  wall.classList.add('melting');
  wall.addEventListener('animationend', () => wall.remove());
}

function bloom(k) {
  view.shut[k] = 0;
  dirty.row = true;
  const pad = el.slots.children[k];
  if (pad) { pad.classList.add('bloom'); setTimeout(() => pad.classList.remove('bloom'), 500); }
}

// The key leaves the picture and flies to its padlock (if that frog is on show).
function flyKey(key) {
  const from = key.getBoundingClientRect(), lock = el.cols.querySelector(`[data-id="${key.dataset.id}"]`);
  key.remove();
  const k = document.createElement('i');
  k.className = 'key flying';
  k.style.cssText = `left:${from.left + from.width / 2}px;top:${from.top + from.height / 2}px;width:${from.width}px;height:${from.height}px`;
  k.innerHTML = key.innerHTML;
  el.fx.append(k);
  const to = lock ? lock.getBoundingClientRect() : null;
  const dx = to ? to.left + to.width / 2 - from.left - from.width / 2 : 0, dy = to ? to.top + to.height / 2 - from.top - from.height / 2 : -40;
  k.animate([
    { transform: 'translate(-50%,-50%) scale(1)' },
    { transform: 'translate(-50%,-50%) scale(1.9) rotate(-20deg)', offset: 0.25 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.2) rotate(40deg)`, opacity: 1, offset: 0.9 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4) rotate(90deg)`, opacity: 0 },
  ], { duration: 650 / store.speed, easing: 'ease-in-out' }).onfinish = () => k.remove();
}

// Every place on screen is taken, but the rules have room: some box here has
// already finished and is only replaying. The one nearest its end hops off at
// once to make room. The treats it had not got to are still owed: they leave
// the picture by themselves, quickly, each as soon as it is uncovered (frame).
// Never one that arrived on this same tap: a linked partner that has only just
// landed must stay and eat.
function finishOne() {
  let best = -1;
  view.slots.forEach((v, k) => {
    if (v && state.boxes[v.id].where === 'gone' && v.gen < state.taps && (best < 0 || v.q.length < view.slots[best].q.length)) best = k;
  });
  const done = view.slots[best];
  for (const ev of done.q) if (ev.t === 'take') view.owed.push(ev);
  if (done.meal) endMeal(done.meal);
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
  if (reason === 'partner') { // its partner is not at the front yet: show where the partner is
    const mate = state.boxes[front].link, far = el.cols.querySelector(`.more .tie[data-tie="${mate}"]`);
    shake(far ? far.parentNode : el.cols.querySelector(`[data-id="${mate}"]`));
  }
  if (reason === 'slots') {
    el.slots.classList.add('full');
    setTimeout(() => el.slots.classList.remove('full'), 350);
  }
  if (reason === 'gate') { // show what it is waiting for: its key on the picture, if it has one
    const key = el.over.querySelector(`.key[data-id="${front}"]`);
    if (key) { key.classList.remove('hint'); void key.offsetWidth; key.classList.add('hint'); }
  }
}

// ---------- event replay ----------

// A frog eats in one long slurp. Its tongue comes out to the first treat and
// stays out: the tip glides from treat to treat, and each treat it touches
// lets go of the picture and slides down the tongue into the mouth, one after
// another, until none are left and the tongue slips back in.
// A meal is { k: place in the row, mx, my: the mouth, x, y, vx, vy: the tip of
// the tongue, nextAt: when the next treat may go, dots: treats on their way down }.
const hasTreats = (v) => !!v.meal || v.q.some((e) => e.t === 'take');

// A linked frog stays on its pad until its partner has eaten everything.
function mustWait(v) {
  const k = place(state.boxes[v.id].link);
  return k >= 0 && hasTreats(view.slots[k]);
}

function frame(t) {
  const dt = Math.min(64, t - lastT);
  lastT = t;
  dirty.row = dirty.pic = dirty.links = dirty.over = false;
  view.slots.forEach((v, k) => {
    if (!v) return;
    const rate = store.speed * PACE * (v.q.length && v.q[0].gen < state.taps ? CATCH_UP : 1);
    if (!v.meal && v.q.length && v.q[0].t === 'take' && uncovered(v.q[0].i)) { v.meal = startMeal(k, t); v.freeAt = 0; dirty.row = true; }
    if (v.meal) {
      slurp(v, v.meal, t, dt, rate);
      if (v.meal) return;
    }
    if (!v.q.length || v.q[0].t === 'take') return; // (a treat still to come: it is covered for now, and the frog waits with its tongue in)
    if (mustWait(v)) {
      v.freeAt = 0;
    } else if (!v.freeAt) {
      v.freeAt = t + FREE_MS / rate;
    } else if (t >= v.freeAt) {
      v.q.shift(); view.slots[k] = null; dirty.row = dirty.links = true;
      hopAway(k, v.id);
      if (state.status === 'play' && Math.random() < 0.35) say(chapter.cheer, false, 'cheer');
    }
  });
  // Treats owed by a frog that has already left go by themselves, and like any other only once
  // the treats in front of them have gone: at the pace of a frog catching up, or faster when
  // there are many, so that quick tapping is never kept waiting for long.
  if (view.owed.length) {
    view.owedDue += dt * Math.max((store.speed * PACE * CATCH_UP) / STEP_MS, view.owed.length / OWED_MS);
    while (view.owedDue >= 1) {
      const at = view.owed.findIndex((ev) => uncovered(ev.i));
      if (at < 0) { view.owedDue = 1; break; } // all still covered: the next goes the moment it can
      const [ev] = view.owed.splice(at, 1);
      gone(ev.i);
      eraseTile(ev.i);
      view.owedDue -= 1;
    }
  } else view.owedDue = 0;
  // Only the picture and the row change during a replay. The columns are left
  // alone, so a finger that is down on one is never pulled out from under.
  if (dirty.pic) drawPicture();
  if (dirty.row) drawSlots();
  if (dirty.links) drawLinks();
  if (dirty.over) countDown();
  if (!busy() && state.status !== 'play' && !endShown) showEnd();
  requestAnimationFrame(frame);
}

const tileMid = (i) => [picAt[0] + ((i % state.w) + 0.5) * cell, picAt[1] + (Math.floor(i / state.w) + 0.5) * cell];

function measure() {
  const r = el.pic.getBoundingClientRect();
  picAt = [r.left + el.pic.clientLeft, r.top + el.pic.clientTop];
}

// Puts a meal's tongue in its frog's mouth.
function aim(m) {
  const to = el.slots.children[m.k].getBoundingClientRect();
  const [x, y] = MODELS[modelOf(chapter)].mouth;
  m.mx = to.left + to.width * x; m.my = to.top + to.height * y; // the middle of the open mouth
  tongues[m.k].style.left = m.mx + 'px'; tongues[m.k].style.top = m.my + 'px';
}

function startMeal(k, t) {
  measure();
  const m = { k, mx: 0, my: 0, x: 0, y: 0, vx: 0, vy: 0, nextAt: t, dots: [], hx: 0, hy: 0, wait: 0, out: true };
  aim(m);
  m.x = m.hx = m.mx; m.y = m.hy = m.my;
  tongues[k].style.width = '0px';
  tongues[k].hidden = false;
  return m;
}

function endMeal(m) {
  for (const dot of m.dots) dot.node.remove();
  m.dots = [];
  tongues[m.k].hidden = true;
}

// One frame of a meal, `dt` milliseconds long.
function slurp(v, m, t, dt, rate) {
  // treats already on the tongue slide on down; at the mouth they are swallowed
  m.dots = m.dots.filter((dot) => {
    dot.u += (dt * rate) / SLIDE_MS;
    if (dot.u < 1) return true;
    dot.node.remove(); v.r--; dirty.row = true;
    return false;
  });

  // The tip follows the next treat (or heads home to the mouth) like a damped
  // spring, so it never starts or stops with a jerk. Worked out in short
  // slices of time so that it runs the same at any speed and frame rate.
  const step = STEP_MS / rate, w = (SPRING * rate) / 1000, near = cell * 1.3;
  for (let now = t - dt; now < t;) {
    const h = Math.min(t - now, step / 2);
    // The next treat is taken only once it can be reached on screen. While it is still covered the
    // tip stays where it last ate (hx, hy), and if the wait is a long one the tongue goes back in.
    const head = v.q.length && v.q[0].t === 'take' ? v.q[0] : null;
    const next = head && uncovered(head.i) ? head : null;
    if (next || !head) m.wait = 0; else if (!m.wait) m.wait = now;
    const held = !next && !!head && now - m.wait < WAIT_MS / rate;
    m.out = !!next || held;
    const [tx, ty] = next ? tileMid(next.i) : held ? [m.hx, m.hy] : [m.mx, m.my];
    const k = m.out ? w : w * HOME, e = Math.exp(-k * h);
    let d = m.x - tx, push = (m.vx + k * d) * h;
    m.vx = (m.vx - k * push) * e; m.x = tx + (d + push) * e;
    d = m.y - ty; push = (m.vy + k * d) * h;
    m.vy = (m.vy - k * push) * e; m.y = ty + (d + push) * e;
    now += h;
    if (!next || now < m.nextAt || Math.hypot(m.x - tx, m.y - ty) > near) continue;
    // the tip has reached the treat: it lets go of the picture
    v.q.shift();
    gone(next.i);
    eraseTile(next.i);
    m.hx = tx; m.hy = ty;
    const born = now - m.nextAt > step ? now : m.nextAt; // on the beat unless the tip had to travel
    m.nextAt = born + step;
    // and sings: the next note of this frog's scale, or, when that was all it had room for, the last
    const full = !!v.q.length && v.q[0].t !== 'take';
    if (full || !(born - v.sangAt < CHIME_GAP)) { chimes.sing(m.k, (v.sung = (v.sung ?? -1) + 1), t - born, full); v.sangAt = born; }
    const node = document.createElement('div');
    node.className = 'px';
    node.style.cssText = `width:${cell}px;height:${cell}px;background:${level.palette[next.c]}`;
    el.fx.append(node);
    m.dots.push({ node, x: tx, y: ty, u: ((t - born) * rate) / SLIDE_MS });
  }

  const dx = m.x - m.mx, dy = m.y - m.my, len = Math.hypot(dx, dy);
  const goingHome = !m.out;
  const tongue = tongues[m.k];
  tongue.style.width = len + 'px';
  tongue.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  m.dots = m.dots.filter((dot) => {
    const u = dot.u;
    const join = Math.min(1, u / 0.3), on = join * join * (3 - 2 * join); // leaves its square and joins the tongue
    const f = 1 - u ** 1.6;                                               // then gathers speed towards the mouth
    // the last treats ride the tongue as it goes back in, and are swallowed as they arrive
    if (goingHome && on === 1 && f * len < 5) { dot.node.remove(); v.r--; dirty.row = true; return false; }
    const x = dot.x + (m.mx + dx * f - dot.x) * on, y = dot.y + (m.my + dy * f - dot.y) * on;
    const size = u < 0.25 ? 1 - 0.88 * u : 0.78 - 0.4 * ((u - 0.25) / 0.75) ** 2;
    dot.node.style.transform = `translate(${x - cell / 2}px,${y - cell / 2}px) scale(${size})`;
    dot.node.style.opacity = u > 0.86 ? (1 - u) / 0.14 : 1;
    return true;
  });
  if (goingHome && !m.dots.length && len < 2) { endMeal(m); v.meal = null; dirty.row = true; }
}

function eraseTile(i) {
  ctx.fillStyle = `rgb(${PIC_BG})`;
  ctx.fillRect((i % state.w) * cell, Math.floor(i / state.w) * cell, cell, cell);
}

// A full frog hops off its lily pad, arcs down the screen and plops into the pond.
function hopAway(k, id) {
  const pad = el.slots.children[k];
  if (!pad) return;
  const r = pad.getBoundingClientRect(), speed = store.speed;
  const frog = document.createElement('div');
  frog.className = 'box held hopper';
  frog.innerHTML = frogHTML(hueOf(state.boxes[id]));
  frog.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--c:${inkOf(state.boxes[id])}`;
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
  if (!state) return; // (a new game on the menu has no level yet, and the phone can still be turned round)
  const maxW = el.app.clientWidth - 40, maxH = Math.max(120, window.innerHeight * 0.4);
  cell = Math.max(4, Math.floor(Math.min(maxW / state.w, maxH / state.h)));
  const dpr = window.devicePixelRatio || 1;
  el.pic.style.width = cell * state.w + 14 + 'px';
  el.pic.style.height = cell * state.h + 14 + 'px';
  el.pic.width = cell * state.w * dpr; el.pic.height = cell * state.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  el.pic.className = state.entry;
  drawOver();
  render();
  measure();
  for (const v of view.slots) if (v && v.meal) aim(v.meal);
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
  for (let i = 0; i < view.grid.length; i++) {
    const c = view.grid[i];
    if (c === null) continue;
    const x = (i % state.w) * cell, y = Math.floor(i / state.w) * cell;
    ctx.fillStyle = level.palette[c];
    ctx.fillRect(x, y, cell, cell);
    // little raised tile: light on the top and left edges, shade on the bottom and right
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, cell - lip, lip); ctx.fillRect(x, y + lip, lip, cell - 2 * lip);
    ctx.fillStyle = 'rgba(40,20,60,.2)'; ctx.fillRect(x, y + cell - lip, cell, lip); ctx.fillRect(x + cell - lip, y, lip, cell - lip);
  }
}

// What lies over the picture: the keys, each on the treat that holds it, and
// the frozen walls with their counts. Rebuilt when the level is laid out;
// after that the pieces only ever leave.
function drawOver() {
  let out = '';
  state.walls.forEach((w, k) => {
    if (!view.walls[k]) return;
    const [x0, y0, x1, y1] = w.rect;
    out += `<div class="wall ${chapter.skin.wall || 'ice'}" data-w="${k}" style="left:${x0 * cell}px;top:${y0 * cell}px;width:${(x1 - x0 + 1) * cell}px;height:${(y1 - y0 + 1) * cell}px"><b></b></div>`;
  });
  const size = Math.max(26, Math.round(cell * 3));
  for (const col of level.columns) for (const b of col) {
    if (!b.g || b.g.k !== 'lock' || view.grid[b.g.i] === null) continue;
    const [x, y] = [(b.g.i % state.w + 0.5) * cell, (Math.floor(b.g.i / state.w) + 0.5) * cell];
    out += keyHTML(keyOf[b.id], `data-i="${b.g.i}" data-id="${b.id}"`, `left:${x}px;top:${y}px;width:${size}px;height:${size}px`);
  }
  el.over.innerHTML = out;
  countDown();
}

// The numbers that tick down as treats are eaten: on the walls and on the shut lily pads.
function countDown() {
  state.walls.forEach((w, k) => {
    const label = el.over.querySelector(`.wall[data-w="${k}"] b`);
    if (label) label.textContent = Math.max(1, w.n - view.eaten);
  });
  view.shut.forEach((n, k) => {
    const label = n && el.slots.children[k] && el.slots.children[k].querySelector('.bud b');
    if (label) label.textContent = Math.max(1, n - view.eaten);
  });
}

function boxNode(b, number) {
  const d = document.createElement('div');
  // a linked frog wears its badge on the side that faces its partner
  d.className = 'box' + (b.link ? (state.boxes[b.link].col > b.col ? ' linked tieR' : ' linked') : '') + (b.c === ANY ? ' rainbow' : '');
  d.dataset.id = b.id;
  d.style.setProperty('--c', inkOf(b));
  d.innerHTML = `${frogHTML(hueOf(b))}<span class="num">${number}</span>${b.link ? tieHTML(b.id) : ''}`;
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
    // a shut lily pad is a bud, with the number of treats still to be eaten before it opens
    if (!v && view.shut[k]) {
      if (!node || !node.classList.contains('bud')) { pad.innerHTML = `<i class="bud"><b>${Math.max(1, view.shut[k] - view.eaten)}</b></i>`; pad.classList.add('shut'); }
      return;
    }
    pad.classList.remove('shut');
    if (node && node.classList.contains('bud')) { pad.textContent = ''; node = null; }
    if (!v) { if (node) pad.textContent = ''; return; }
    const b = state.boxes[v.id];
    if (!node || node.dataset.id !== v.id) { pad.textContent = ''; node = boxNode(b, v.r); node.classList.add('arrive'); pad.append(node); }
    const num = node.querySelector('.num');
    if (num.textContent !== String(v.r)) num.textContent = v.r;
    if (b.link && place(b.link) >= 0) node.classList.toggle('tieR', place(b.link) > k);
    const tag = hasTreats(v) ? 'eat' : v.q.length ? '' : v.r === 0 ? 'held' : canEat(state, b.c) === 0 ? 'stalled' : '';
    for (const t of ['eat', 'held', 'stalled']) node.classList.toggle(t, t === tag);
    if (tag === 'eat') node.classList.remove('arrive'); // the little hop of arriving is over; it must not play again after the meal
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
      const b = state.boxes[id], shut = !!(b.g && !b.g.open);
      const node = boxNode(b, b.n);
      if (n > 0 && mystery[id]) { node.classList.add('mystery'); node.innerHTML = `${cover(chapter.skin.mystery)}<span class="num">?</span>${b.link ? tieHTML(id) : ''}`; }
      if (shut) { node.classList.add('gated'); node.insertAdjacentHTML('beforeend', gateHTML(b)); }
      else if (wasGated[id]) node.classList.add('freed'); // its gate has just opened
      wasGated[id] = shut;
      if (n === 0) node.classList.add('front');
      if (n === VISIBLE - 1) node.classList.add('far');
      if (n === 0 && !whyNot(state, ci)) node.classList.add('ok');
      col.append(node);
    });
    if (ids.length > VISIBLE) {
      const more = document.createElement('div');
      more.className = 'more';
      more.innerHTML = `<span>+${ids.length - VISIBLE}</span>`;
      // A frog on show whose partner is still waiting further back in this
      // column: the partner's badge sits here, so the rope has somewhere to go.
      for (const id of ids.slice(VISIBLE)) {
        const mate = state.boxes[state.boxes[id].link];
        if (mate && state.columns[mate.col].indexOf(mate.id) < VISIBLE) more.insertAdjacentHTML(mate.col < ci ? 'afterbegin' : 'beforeend', tieHTML(id));
      }
      col.append(more);
    }
    el.cols.append(col);
  });
}

// A rope for every pair with at least one frog on show. It is drawn twice:
// once behind the frogs, and once over them (faintly, in the columns) so that
// it can be followed where it passes a frog.
function drawLinks() {
  const base = el.links.getBoundingClientRect();
  const mid = (node) => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]; };
  let out = '', over = '';
  level.links.forEach(([a, b], n) => {
    let na = el.app.querySelector(`.tie[data-tie="${a}"]`), nb = el.app.querySelector(`.tie[data-tie="${b}"]`);
    if (!na || !nb) return;
    const waiting = !!(na.closest('.more') || nb.closest('.more'));
    if (na.closest('.more')) [na, nb] = [nb, na];
    const [x1, y1] = mid(na), [x2, y2] = mid(nb);
    // To a partner still waiting further back: down beside the frog, then along
    // to the partner's column. Between two frogs in the columns: straight, with
    // a little slack. On the lily pads it hangs below any frog sitting between the two.
    const pads = !!na.closest('#slots'), far = Math.hypot(x2 - x1, y2 - y1);
    const slack = pads ? (far > 60 ? 58 : 6) : Math.min(14, far * 0.1);
    const d = waiting ? `M${x1} ${y1}Q${x1} ${y2} ${x2} ${y2}` : `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + slack} ${x2} ${y2}`;
    const rope = `<path class="rope case" d="${d}"/><path class="rope${waiting ? ' waiting' : ''}" d="${d}" stroke="${TIES[n % TIES.length].c}"/>`;
    out += rope;
    if (pads) over += `<g>${rope}</g>`; else if (!waiting) over += `<g opacity=".4">${rope}</g>`;
  });
  el.links.innerHTML = out;
  el.linksTop.innerHTML = over;
  // the copy on top stops short of the badges at each end, so they stay crisp
  for (const path of el.linksTop.querySelectorAll('path')) {
    const length = path.getTotalLength(), gap = 14;
    if (length < gap * 2 + 6) path.style.display = 'none';
    else { path.style.strokeDasharray = `${length - gap * 2} ${length}`; path.style.strokeDashoffset = -gap; }
  }
}

// ---------- cards ----------

// After a win: the next level, or once the last one is done, whichever level is still to do.
const nextInChapter = () => levels.find((l) => l.n === level.n + 1) || levels.find((l) => l !== level && !isDone(l.id));

// The twists a level has, and a few words about each. A twist is explained the
// first time a level has it (once for each look it comes in), and again
// whenever its chip on the chapter page is tapped.
function extrasIn(l) {
  const all = l.columns.flat(), out = [];
  if (l.links.length) out.push('links');
  if (all.some((b) => b.q)) out.push('mystery');
  for (const k of ['timer', 'lock', 'nap']) if (all.some((b) => b.g && b.g.k === k)) out.push(k);
  if (l.closed) out.push('closed');
  if (l.walls) out.push('wall');
  if (all.some((b) => b.c === ANY)) out.push('rainbow');
  return out;
}
const DEMO = (inner, cls = '') => `<span class="demo box ${cls}" style="--c:#46b85e">${frogHTML('#46b85e')}${inner}</span>`;
const COUNTS = 'While it waits at the front, every other frog you send takes one off its number.';
const WORDS = {
  mystery: {
    leaf: ['Hiding frogs', 'A frog under a leaf keeps its colour a secret until it reaches the front.'],
    present: ['Presents', 'Who is inside? A wrapped frog shows its colour when it reaches the front.'],
    disguise: ['Disguises', 'A frog in disguise shows its true colour only when it reaches the front.'],
    helmet: ['Helmets', 'Who goes there? A frog in a helmet shows its colour when it reaches the front.'],
    tophat: ['Top hats', 'Who is under there? A frog under a top hat shows its colour when it reaches the front.'],
    cloche: ['Covered dishes', 'What is for dinner? A frog under a dish cover shows its colour when it reaches the front.'],
  },
  timer: {
    bubble: ['Bubble frogs', `A frog in a bubble cannot hop. ${COUNTS} At zero the bubble pops.`],
    ice: ['Frozen frogs', `A frozen frog cannot hop. ${COUNTS} At zero it thaws.`],
    web: ['Tangled frogs', `A frog caught in a web cannot hop. ${COUNTS} At zero it is free.`],
    cage: ['Caged frogs', `A caged frog cannot hop. ${COUNTS} At zero the cage opens.`],
    jelly: ['Jellied frogs', `A frog set in jelly cannot hop. ${COUNTS} At zero it wobbles free.`],
    blanket: ['Bashful frogs', `A frog hiding under its blanket cannot hop. ${COUNTS} At zero it peeks out.`],
  },
  wall: {
    ice: ['Ice', 'Part of the picture is frozen. Nothing in the ice can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
    cloud: ['Clouds', 'Part of the picture is hidden in cloud. Nothing in the cloud can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
    fog: ['Fog', 'Part of the picture is lost in fog. Nothing in the fog can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
    blanket: ['Blankets', 'Part of the picture is tucked under a blanket. Nothing under the blanket can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
    jelly: ['Jelly', 'Part of the picture is set in jelly. Nothing in the jelly can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
    shield: ['Force field', 'Part of the picture is behind a force field. Nothing inside can be eaten until its number reaches zero. Every treat eaten anywhere counts.'],
  },
};
const TIPS = {
  links: () => ['Tied frogs', 'Two frogs with the same badge hop together. Both must be at the front, and they need two free lily pads.',
    DEMO(`<i class="tie" style="--tie:${TIES[0].c}"><svg viewBox="0 0 24 24">${TIES[0].icon}</svg></i>`)],
  mystery: (skin) => [...WORDS.mystery[skin], `<span class="demo box">${cover(skin)}<span class="num">?</span></span>`],
  timer: (skin) => [...WORDS.timer[skin], DEMO(`<i class="gate timer ${skin}"><b>3</b></i>`, 'gated')],
  lock: () => ['Lock and key', 'A locked frog waits for its key. The key is on the picture: eat the treat under it and the frog is free.',
    DEMO('<i class="gate lock"><i></i></i>', 'gated') + '<i class="key demo"><i></i></i>'],
  nap: () => ['Sleepy frogs', 'A sleepy frog dreams of one colour. It wakes up once that many treats of that colour have been eaten.',
    DEMO('<i class="gate nap"><b><i style="background:#96603a"></i>20</b></i>', 'gated')],
  closed: () => ['Lily buds', 'A bud is a lily pad that is not open yet. It opens once that many treats have been eaten.',
    '<span class="demo slot shut"><i class="bud"><b>50</b></i></span>'],
  wall: (skin) => [...WORDS.wall[skin], `<span class="demo wall ${skin}"><b>200</b></span>`],
  rainbow: () => ['Rainbow frog', 'A bonus frog that eats every colour, lowest treats first. The other frogs can clear the picture without it, so send it whenever it helps you most.',
    `<span class="demo box rainbow">${frogHTML(RAINBOW)}</span>`],
};
const SKINS = { mystery: 'leaf', timer: 'bubble', wall: 'ice' }; // the look a twist has where the chapter does not give it one
function tipFor(ch, x) {
  tipsOf = ch; // (the frogs in the little pictures are this chapter's)
  const skin = SKINS[x] ? ch.skin[x] || SKINS[x] : '', [name, text, demo] = TIPS[x](skin);
  tipsOf = null;
  return { name: worded(ch, name), text: worded(ch, text), demo, key: skin ? `${x}:${skin}` : x, again: () => tipFor(ch, x) };
}

let tipsUp = null; // what the card is showing, so it can be drawn again when the painted frogs arrive
function showTips(tips, again) {
  tipsUp = tips;
  $('tipList').innerHTML = tips.map((t) => `<div class="tip"><div class="tipDemo">${t.demo}</div><div><b>${t.name}</b><p>${t.text}</p></div></div>`).join('');
  if (again) return;
  $('tipTitle').textContent = tips.some((t) => !store.seen[t.key]) ? 'Something new!' : 'How it works';
  for (const t of tips) store.seen[t.key] = true;
  saveStore();
  $('tipCard').hidden = false;
}

function showEnd() {
  endShown = true;
  hush();
  const won = state.status === 'won', fresh = won && !isDone(level.id);
  const rankBefore = rankNow(), gained = won ? earn(level.id) : 0;
  store.best = Math.max(store.best || 0, rankAt(store.xp));
  if (won) { store.done[level.id] = sigOf(level.id); saveStore(); }
  if (rankNow() > rankBefore) showRankUp(rankBefore); // over whichever card comes next, until it is tapped away
  if (fresh && fullyDone(chapter)) return showParty(chapter, levels); // the last level of the chapter: a proper send-off
  const next = nextInChapter(), now = standing();
  $('endXp').hidden = !gained;
  $('endXpGain').textContent = `+${gained} XP`;
  $('endXpFill').style.width = now.part * 100 + '%';
  $('endXpNote').textContent = `${PLAYER} the ${now.rank.name}`;
  $('endBand').style.background = wallpaper(chapter);
  $('endFace').src = faceFor(chapter, won ? 'win' : 'lose', won ? 'happy' : 'sad');
  wideFace($('endFace'), chapter);
  $('endSay').textContent = pick(won ? chapter.win : chapter.lose);
  $('endTitle').textContent = won ? 'Yum! All gobbled up!' : 'Oh no, no room!';
  $('endText').textContent = won
    ? `Every treat eaten in ${state.taps} hops.`
    : `${state.pixels} treats left and ${freeSlots(state) ? worded(chapter, 'no frog can hop') : 'every lily pad is taken'}.`;
  $('endRetry').textContent = won ? 'Play again' : 'Try again';
  $('endNext').hidden = !won;
  $('endNext').textContent = !next ? 'More frogs' : next.n === level.n + 1 ? 'Next level' : `Level ${next.n}`;
  $('endCard').hidden = false;
}

// How hard a chapter is: one to five stars, then a single skull, two skulls, and for the hardest of all three.
const SKULL = '<svg class="skull" viewBox="0 0 24 24" aria-hidden="true"><path class="bone" d="M12 2.200C6.600 2.200 2.800 5.900 2.800 10.700c0 2.700 1.200 4.700 3 6v3.100c0 1.100.9 2 2 2h8.400c1.100 0 2-.9 2-2v-3.100c1.800-1.300 3-3.300 3-6 0-4.800-3.800-8.500-9.200-8.500z"/><circle cx="8.300" cy="11.200" r="2.500"/><circle cx="15.700" cy="11.200" r="2.500"/><path d="M12 13.800l-1.300 2.400h2.600z"/><path class="teeth" d="M9.700 18.300v3.300M12 18.300v3.300M14.300 18.300v3.300"/></svg>';
const starsHTML = (ch) => ch.stars > 5 ? `<em class="stars" role="img" aria-label="Difficulty: ${ch.stars > 7 ? 'three skulls: impossible' : ch.stars > 6 ? 'two skulls, harder than one' : 'one skull, harder than five stars'}">${SKULL.repeat(ch.stars - 5)}</em>` : `<em class="stars" role="img" aria-label="Difficulty: ${ch.stars} of 5">${'<u>★</u>'.repeat(ch.stars)}${'★'.repeat(5 - ch.stars)}</em>`;

// A chapter is finished when every one of its levels has its tick.
const fullyDone = (ch) => LEVEL_COUNT[ch.id] === LEVELS_PER_CHAPTER && doneIn(ch) === LEVELS_PER_CHAPTER;
const GRADES = ['', 'Warm-up', 'Tricky', 'Hard', 'Very hard', 'Fiendish', 'Merciless', 'Nightmare', 'Impossible']; // what one to five stars are called, then one skull, two and three

// The main menu: a card for each frog under a bar for its difficulty, from the
// gentlest to the hardest. Finished chapters move to their own section at the bottom.
function showMenu() {
  hush();
  const box = $('frogs');
  box.textContent = '';
  const bar = (cls, html) => {
    const h = document.createElement('h3');
    h.className = 'grade ' + cls; h.innerHTML = html;
    box.append(h);
  };
  const card = (ch, fin) => {
    const b = document.createElement('button'), shut = locked(ch);
    const fresh = !shut && !fin && isNew(ch);
    b.className = 'frogCard' + (shut ? ' locked' : '') + (ch === chapter ? ' current' : '') + (ch.small ? ' small' : '') + (fin ? ' fin' : '') + (fresh ? ' fresh' : '');
    b.dataset.who = ch.id;
    b.style.setProperty('--tint', ch.tint);
    if (ch.banner && !fin) { b.classList.add('banner'); b.style.setProperty('--banner', ch.banner); } // everybody in one sticker: right across the menu, until it is finished
    else if (ch.wide) b.style.setProperty('--wide', ch.wide); // several frogs side by side: drawn bigger, out towards the card's edges
    if (ch.tall) { b.classList.add('tall'); b.style.setProperty('--tall', ch.tall); } // too tall for his card: his head pokes out of the top
    b.innerHTML = `<span class="art" style="background:${wallpaper(ch)}"><img src="${face(ch, 'neutral')}" alt=""></span>` +
      `<b>${ch.name}</b><span>${ch.theme}</span>${fin || ch.dlc ? starsHTML(ch) : ''}<i>${shut ? `${LOCK} ${ch.dlc ? `<span class="at">Opens at </span>${RANKS[gateFor(ch.stars)].name}` : 'Locked'}` : `${fin ? '✓ ' : ''}${doneIn(ch)} / ${LEVELS_PER_CHAPTER}`}</i>` +
      (fresh ? '<em class="newStamp">NEW</em>' : '') + (fin && ch.dlc ? '<em class="dlcStamp">DLC</em>' : ''); // (among the other finished chapters, a DLC's are told apart by a stamp)
    b.addEventListener('click', () => {
      if (!locked(ch)) return showChapter(ch);
      b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); // not yet: a shake of the head
    });
    box.append(b);
  };
  for (let stars = 1; stars < GRADES.length; stars++) {
    const set = CHAPTERS.filter((ch) => !ch.dlc && ch.stars === stars && !fullyDone(ch));
    if (!set.length) continue;
    const gate = RANKS[gateFor(stars)];
    bar('g' + stars, `<span>${GRADES[stars]}</span>${!store.debug.unlock && rankNow() < gateFor(stars) ? `<small>${LOCK} Opens at ${gate.name}</small>` : ''}${starsHTML({ stars })}`);
    for (const ch of set) card(ch, false);
  }
  // The DLCs, under all of that: chapters of any difficulty, so each card shows its own (and, while it is locked, the rank that opens it).
  for (const d of DLCS) {
    const set = CHAPTERS.filter((ch) => ch.dlc === d.id && !fullyDone(ch));
    if (!set.length) continue;
    bar('dlc ' + d.id, `<span><b>DLC</b><u> - </u>${d.name}</span>`);
    for (const ch of set) card(ch, false);
  }
  const fin = CHAPTERS.filter(fullyDone);
  if (fin.length) {
    bar('fin', `<span>✓ Completed</span><small>${fin.length} of ${CHAPTERS.length} frogs</small>`);
    for (const ch of fin) card(ch, true);
  }
  drawProfile();
  drawBookButton();
  $('lead').textContent = fin.length === CHAPTERS.length ? 'Every frog is fed! Fancy seconds?' : 'Who shall we feed today?';
  $('chapterCard').hidden = $('partyCard').hidden = true;
  $('menu').hidden = false;
}

// The profile at the top of the menu: who is playing, her rank, and how far it is to the next.
const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path class="hoop" d="M7.500 10.500V7.500a4.500 4.500 0 0 1 9 0v3"/><rect x="4.500" y="10" width="15" height="11.500" rx="3"/><circle class="hole" cx="12" cy="15.500" r="1.800"/></svg>';
function drawProfile() {
  const { rank, next, part } = standing();
  $('profPic').src = rankPic(rank);
  $('profName').textContent = `${PLAYER} the ${rank.name}`;
  $('profFill').style.width = part * 100 + '%';
  $('profNote').textContent = `${xpNow().toLocaleString('en')} / ${next.xp.toLocaleString('en')} XP to ${next.name === '???' ? 'the next rank' : next.name}`;
}

// Every rank, what it takes and what it opens. Ranks still to come are
// shadows, and above the last there is always one more.
// Scrolls `box` so that `item` is in the middle of it. Never use scrollIntoView: it scrolls the whole page as well.
function centre(item, box) {
  const a = item.getBoundingClientRect(), b = box.getBoundingClientRect();
  box.scrollTop += (a.top + a.height / 2 - (b.top + b.height / 2)) * (box.offsetHeight / b.height || 1); // (a card that is popping open is still drawn small)
}

function showRanks() {
  const { at } = standing();
  const opens = (r) => {
    const set = r.opens > 1 ? CHAPTERS.filter((c) => c.stars === r.opens) : [];
    return set.length > 1 ? `Opens the ${GRADES[r.opens]} frogs` : set.length ? `Opens ${set[0].name}` : '';
  };
  $('ranksTitle').textContent = `${PLAYER}'s ranks`;
  $('ranksList').innerHTML = RANKS.map((r, i) => `<div class="rank${i < at ? ' had' : i === at ? ' now' : ' todo'}">` +
    `<img src="${rankPic(r)}" alt=""><div><b>${r.name}</b><p>${r.xp.toLocaleString('en')} XP${opens(r) ? ' · ' + opens(r) : ''}</p></div>${i <= at ? '<i>✓</i>' : ''}</div>`).join('') +
    '<div class="rank todo"><span class="who">?</span><div><b>???</b><p>More to come</p></div></div>';
  $('ranksCard').hidden = false;
  const now = $('ranksList').querySelector('.now');
  if (now) centre(now, $('ranksList'));
}

// A new rank: shown over the win card until it is tapped away.
function showRankUp(before) {
  const { at, rank } = standing();
  // (a rank can open a difficulty whose chapters are not in the game yet: then there is nothing to announce)
  const opened = RANKS.slice(before + 1, at + 1).filter((r) => r.opens).map((r) => r.opens).filter((stars) => CHAPTERS.some((c) => c.stars === stars));
  $('rankPic').src = rankPic(rank);
  $('rankName').textContent = `${PLAYER} the ${rank.name}`;
  $('rankNote').innerHTML = opened.length
    ? opened.map((stars) => {
      const set = CHAPTERS.filter((c) => c.stars === stars).map((c) => c.name);
      return set.length > 1 ? `The <b>${GRADES[stars]}</b> frogs are open: ${set.join(', ')}.` : `<b>${set[0]}</b> is ready for you. ${GRADES[stars]}!`;
    }).join(' ')
    : 'Keep feeding those frogs!';
  $('rankNote').innerHTML += ` A new ${PLAYER} sticker is in your sticker book.`;
  $('rankCard').hidden = false;
}

// The send-off when the last level of a chapter is finished: the frog at its
// happiest, every picture that was cleared, and where to go next.
const sprites = {};
function sprite(name) {
  if (!sprites[name]) {
    const rows = MOTIFS[name], w = Math.max(...rows.map((r) => r.length)), k = 4;
    const c = document.createElement('canvas');
    c.width = w * k; c.height = rows.length * k;
    const g = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ink, x) => { if (ink !== '.') { g.fillStyle = INK[ink]; g.fillRect(x * k, y * k, k, k); } }));
    sprites[name] = c.toDataURL();
  }
  return sprites[name];
}
function showParty(ch, made, tour) {
  hush();
  const at = CHAPTERS.indexOf(ch), n = CHAPTERS.length;
  // (Debug's tour shows each send-off as if the chapters were being finished in menu order)
  const fin = tour ? at + 1 : CHAPTERS.filter(fullyDone).length, all = fin === n;
  const next = all ? null : tour ? CHAPTERS[at + 1]
    : [...CHAPTERS.slice(at + 1), ...CHAPTERS.slice(0, at)].find((c) => !fullyDone(c) && LEVEL_COUNT[c.id] && !locked(c));
  tourStrip(tour);
  $('partyCard').classList.remove('finale');
  $('partyCard').style.background = wallpaper(ch);
  $('partyRibbon').textContent = 'Chapter complete!';
  $('partyFace').src = face(ch, 'happy');
  $('partyFace').classList.toggle('small', !!ch.small);
  $('partyFace').classList.toggle('big', !!ch.big);
  wideFace($('partyFace'), ch);
  $('partyName').textContent = ch.name;
  $('partyTheme').innerHTML = `${ch.theme} ${starsHTML(ch)}`;
  $('partySay').textContent = pick(ch.done);
  $('partyTitle').textContent = `All ${made.length} feasts finished!`;
  const pics = $('partyPics');
  pics.textContent = '';
  made.forEach((l, k) => {
    const img = document.createElement('img');
    img.src = thumb(l); img.alt = ''; img.style.animationDelay = 300 + k * 45 + 'ms';
    pics.append(img);
  });
  $('partyNote').innerHTML = `<b>${fin} of ${n}</b> frogs are now full to the brim.` +
    (all ? ' That is every last one of them!' : next ? ` ${next.name} is waiting ${starsHTML(next)}` : '') +
    '<br>The stickers for this chapter are in your sticker book.';
  const go = $('partyNext');
  go.hidden = !next && !all;
  go.style.background = ch.look.accent; go.style.color = ch.look.accentInk;
  if (all) { // the last chapter of all: its own send-off first, and then the one for the whole game
    go.textContent = 'See the whole pond';
    go.onclick = () => (tour ? tourParty(n) : showFinale());
  } else if (next) {
    go.textContent = `Visit ${next.call || next.name}`;
    go.onclick = () => showChapter(next);
  }
  partyRain((k) => ch.look.motifs[k % 2]); // the frog's own two motifs, raining down behind everything
  for (const id of ['endCard', 'chapterCard', 'menu', 'tipCard']) $(id).hidden = true;
  $('partyCard').hidden = false;
  $('partyCard').lastElementChild.scrollTop = 0;
}
function partyRain(motif) {
  const rain = $('partyRain');
  rain.textContent = '';
  for (let k = 0; k < 16; k++) {
    const d = document.createElement('i');
    d.style.cssText = `left:${(k * 37 + 11) % 96}%; background-image:url(${sprite(motif(k))}); ` +
      `animation-duration:${4.6 + (k % 5) * 0.7}s; animation-delay:${-((k * 1.37) % 6)}s; --spin:${k % 2 ? 40 : -40}deg`;
    rain.append(d);
  }
}
// (the strip Debug's tour of the send-offs adds at the top: which one this is, back, on, and stop)
function tourStrip(tour) {
  $('partyTour').hidden = !tour;
  if (!tour) return;
  $('tourAt').textContent = `Ending ${tour.at + 1} of ${CHAPTERS.length + 1}`;
  $('tourPrev').disabled = tour.at === 0;
  $('tourNext').disabled = tour.at === CHAPTERS.length;
  $('tourPrev').onclick = () => tourParty(tour.at - 1);
  $('tourNext').onclick = () => tourParty(tour.at + 1);
}

// The send-off for the whole game, after the last chapter's own: the player at her rank, at the pond, with every
// frog she has fed. (More frogs may come, so it does not say goodbye.)
function showFinale(tour) {
  hush();
  const n = CHAPTERS.length, rank = tour ? RANKS[rankAt(ALL_XP)] : standing().rank;
  tourStrip(tour);
  $('partyCard').classList.add('finale');
  $('partyCard').style.background = ''; // the pond itself
  $('partyRibbon').textContent = 'Every frog is fed!';
  $('partyFace').src = rankPic(rank);
  $('partyFace').classList.remove('small', 'big');
  $('partyName').textContent = `${PLAYER} the ${rank.name}`;
  $('partyTheme').textContent = 'Friend of every frog in the pond';
  $('partySay').textContent = pick(FINALE).replaceAll('{name}', PLAYER);
  $('partyTitle').textContent = `All ${n} frogs, full to the brim!`;
  const pics = $('partyPics');
  pics.textContent = '';
  CHAPTERS.forEach((c, k) => {
    const img = document.createElement('img');
    img.src = face(c, 'happy'); img.alt = c.name; img.style.animationDelay = 300 + k * 60 + 'ms';
    pics.append(img);
  });
  $('partyNote').innerHTML = `<b>All ${(n * LEVELS_PER_CHAPTER).toLocaleString('en')} levels.</b> The whole pond is full, and it is all thanks to you. ` +
    'When new frogs hop along one day, they will be hungry too.';
  $('partyNext').hidden = true;
  partyRain((k) => CHAPTERS[(k * 5) % n].look.motifs[k % 2]); // a little of everybody's
  for (const id of ['endCard', 'chapterCard', 'menu', 'tipCard']) $(id).hidden = true;
  $('partyCard').hidden = false;
  $('partyCard').lastElementChild.scrollTop = 0;
}

// Debug: every chapter's send-off, one after another in menu order, and then the one for finishing the whole
// game. Nothing is saved or changed: the screens are only shown.
let touring = 0;
async function tourParty(at) {
  const mine = ++touring;
  if (at >= CHAPTERS.length) return showFinale({ at });
  const made = await loadLevels(CHAPTERS[at]);
  if (mine === touring) showParty(CHAPTERS[at], made, { at });
}

// One frog's chapter, in that frog's own style: how hard it is, what twists it
// has, and all of its levels.
let showing = null; // the chapter whose page is open
function showChapter(ch) {
  if (locked(ch)) return showMenu();
  if (earned(ch) && !store.met[ch.id]) { store.met[ch.id] = true; saveStore(); } // no longer new
  hush();
  showing = ch;
  $('partyCard').hidden = true;
  $('chParty').hidden = true;
  const playing = ch === chapter && state && state.status === 'play';
  $('chapterCard').style.background = wallpaper(ch);
  $('chFace').src = faceFor(ch, 'hello', 'neutral');
  fetchModel(modelOf(ch));
  $('chFace').classList.toggle('small', !!ch.small);
  $('chFace').classList.toggle('big', !!ch.big);
  wideFace($('chFace'), ch);
  $('chName').textContent = ch.name;
  $('chTheme').innerHTML = `${ch.theme} ${starsHTML(ch)}`;
  $('chSay').textContent = pick(ch.hello);
  const chips = $('chExtras');
  chips.textContent = '';
  for (const x of ch.extras) {
    const tip = tipFor(ch, x), b = document.createElement('button');
    b.textContent = tip.name;
    b.addEventListener('click', () => showTips([tipFor(ch, x)])); // (made afresh: its creature's picture may have arrived since)
    chips.append(b);
  }
  const list = $('levelList'), play = $('chPlay');
  const fill = (made) => {
    list.textContent = '';
    for (let n = 1; n <= LEVELS_PER_CHAPTER; n++) {
      const l = made.find((m) => m.n === n);
      const b = document.createElement('button');
      if (!l) {
        b.disabled = true; b.className = 'soon';
        b.innerHTML = `<b>${n}</b>`;
        b.style.background = stamp(ch.look.motifs[n % 2]);
        b.setAttribute('aria-label', `Level ${n}, coming soon`);
      } else {
        const done = isDone(l.id), shut = !levelOpen(made, l);
        b.className = (done ? 'done ' : '') + (shut ? 'shut ' : '') + (l === level ? 'current' : '');
        b.innerHTML = `<img src="${thumb(l)}" alt=""><b>${n}</b>${done ? '<i>✓</i>' : shut ? `<u>${LOCK}</u>` : ''}`;
        b.setAttribute('aria-label', `Level ${n}${done ? ', finished' : shut ? ', locked: finish the level before it first' : ''}`);
        b.addEventListener('click', () => {
          if (levelOpen(made, l)) { levels = made; return startLevel(l); }
          b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); // not yet
        });
      }
      list.append(b);
    }
  };
  fill([]);
  $('chNote').textContent = LEVEL_COUNT[ch.id] ? 'Fetching the levels...' : 'These levels are on the way!';
  play.disabled = !playing;
  play.textContent = playing ? 'Keep playing' : 'Play';
  play.style.background = ch.look.accent; play.style.color = ch.look.accentInk;
  play.onclick = () => { $('chapterCard').hidden = true; $('menu').hidden = true; newTips(); };
  loadLevels(ch).then((made) => {
    if (showing !== ch) return;
    fill(made);
    if (!made.length) { if (LEVEL_COUNT[ch.id]) $('chNote').textContent = 'The levels would not load. Check the connection and try again.'; return; }
    const todo = made.find((l) => !isDone(l.id)) || made[0], done = made.filter((l) => isDone(l.id)).length;
    $('chNote').textContent = made.length < LEVELS_PER_CHAPTER ? `${made.length} of ${LEVELS_PER_CHAPTER} levels ready. More are on the way!`
      : done === made.length ? 'Every level finished!' : `${done} of ${made.length} finished`;
    play.disabled = false;
    if (!playing) {
      play.textContent = done === made.length ? 'Play again' : 'Play';
      play.onclick = () => { levels = made; startLevel(todo); };
    }
    $('chParty').hidden = !fullyDone(ch);
    $('chParty').onclick = () => showParty(ch, made);
  });
  $('chapterCard').hidden = false;
  $('chapterCard').firstElementChild.scrollTop = 0;
}

// Stop the phone treating the game as a web page: no pinch or double-tap zoom,
// no long-press magnifier or menu. Buttons still get their normal taps, and
// the cards can still scroll, and so can the sticker book's tray.
for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) {
  document.addEventListener(type, (e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }, { passive: false }); // the one text box (Debug's password) works as usual
}
document.addEventListener('touchstart', (e) => {
  if (e.cancelable && (e.touches.length > 1 || !e.target.closest('button, .card, .panel, #bookTray'))) e.preventDefault(); // (a touch that lands on a scroll still coasting cannot be cancelled)
}, { passive: false });
document.addEventListener('touchmove', (e) => {
  if (e.cancelable && (e.touches.length > 1 || !e.target.closest('.card, .panel, #bookTray'))) e.preventDefault();
}, { passive: false });

// Taps act the moment the finger lands, not on release.
// Only the frog at the front of a column answers a tap. The frogs waiting
// behind it do nothing, so a stray finger cannot send the wrong one.
el.cols.addEventListener('pointerdown', (e) => {
  const front = e.target.closest('.box.front');
  if (front) onTap([...el.cols.children].indexOf(front.parentNode));
});
$('btnLevels').addEventListener('click', () => showChapter(chapter));
$('chFrogs').addEventListener('click', showMenu);
$('partyMenu').addEventListener('click', showMenu);
$('profile').addEventListener('click', showRanks);

// Debug, at the very bottom of the menu, behind a password. Its switches lie
// on top of the real progress and never change it, so "Undo changes" puts
// everything back exactly as it was: what has really been won, and no more.
const DEBUG_WORD = 'scrumbly';
const BACK = 'froggy-feast:back';
function drawDebug() {
  $('debugUnlock').setAttribute('aria-pressed', !!store.debug.unlock);
  $('debugBeat').setAttribute('aria-pressed', !!store.debug.beaten);
  $('debugDlc').setAttribute('aria-pressed', !!store.debug.dlc);
  $('debugDlc').textContent = store.debug.dlc ? 'Hide DLC stages' : 'Show DLC stages';
  $('debugDlc').hidden = DLC.every((d) => d.live);
  $('debugUndo').disabled = !store.debug.unlock && !store.debug.beaten && !store.debug.dlc;
  $('debugNote').textContent = [store.debug.beaten ? 'Every level counts as beaten.' : store.debug.unlock ? 'Every frog and level is open.' : '', store.debug.dlc ? 'The DLC stages are showing.' : ''].filter(Boolean).join(' ') || 'Nothing is switched on.';
}
function setDebug(change) {
  store.debug = { ...store.debug, ...change };
  saveStore();
  // which chapters there are is settled as the page loads: load it again, and come straight back to the menu
  if (!!store.debug.dlc !== DLC_SHOWN) { try { sessionStorage.setItem(BACK, store.debug.dlc ? 'dlc' : 'menu'); } catch (e) { /* then it starts at the title */ } return location.reload(); }
  drawDebug(); showMenu();
}
$('btnDebug').addEventListener('click', () => {
  $('debugForm').hidden = false; $('debugTools').hidden = true; $('debugWrong').hidden = true;
  $('debugWord').value = '';
  $('debugCard').hidden = false;
  $('debugWord').focus();
});
$('debugForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = $('debugWord').value.trim().toLowerCase() === DEBUG_WORD;
  $('debugWrong').hidden = ok;
  if (!ok) return $('debugWord').select();
  $('debugWord').blur();
  $('debugForm').hidden = true; $('debugTools').hidden = false;
  drawDebug();
});
$('debugUnlock').addEventListener('click', () => setDebug({ unlock: true }));
$('debugBeat').addEventListener('click', () => setDebug({ beaten: true }));
$('debugUndo').addEventListener('click', () => setDebug({ unlock: false, beaten: false, dlc: false }));
$('debugDlc').addEventListener('click', () => setDebug({ dlc: !store.debug.dlc }));
$('debugEndings').addEventListener('click', () => { $('debugCard').hidden = true; tourParty(0); });
$('tourStop').addEventListener('click', () => { touring++; showMenu(); });
for (const id of ['debugCancel', 'debugClose']) $(id).addEventListener('click', () => { $('debugCard').hidden = true; });
$('ranksOk').addEventListener('click', () => { $('ranksCard').hidden = true; });
$('rankOk').addEventListener('click', () => { $('rankCard').hidden = true; });
$('btnRestart').addEventListener('click', () => startLevel(level));
$('endRetry').addEventListener('click', () => startLevel(level));
$('endNext').addEventListener('click', () => {
  const next = nextInChapter();
  if (next) startLevel(next); else showMenu();
});
$('tipOk').addEventListener('click', () => { $('tipCard').hidden = true; });
$('btnSpeed').addEventListener('click', () => {
  store.speed = SPEEDS[(SPEEDS.indexOf(store.speed) + 1) % SPEEDS.length];
  $('btnSpeed').textContent = store.speed + 'x';
  saveStore();
});
window.addEventListener('resize', layout);
// The page itself must never be scrolled, or the top buttons slide off the screen. If anything does it all the same, put it
// back (except while something is being typed: the phone may have moved the page to show the box above its keyboard).
function stayPut() {
  if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
  for (const e of [document.documentElement, document.body, el.app]) if (e.scrollTop || e.scrollLeft) { e.scrollTop = 0; e.scrollLeft = 0; }
}
document.addEventListener('scroll', (e) => { if ([document, document.documentElement, document.body, el.app].includes(e.target)) stayPut(); }, true);
document.addEventListener('focusout', () => setTimeout(stayPut, 50));
document.addEventListener('visibilitychange', stayPut);
window.addEventListener('resize', stayPut);

// A newer version on the site: the page compares its own ?v= number with the
// one in the page on the server, whenever the game comes back to the front and
// every few minutes while it is open, and offers to load the new one.
const RUNNING = +new URL(import.meta.url).searchParams.get('v') || 0;
let offered = 0, checkedAt = 0;
async function checkForUpdate() {
  const t = Date.now();
  if (!RUNNING || document.hidden || t - checkedAt < 60000) return;
  checkedAt = t;
  try {
    const page = await (await fetch(`index.html?check=${t}`, { cache: 'no-store' })).text();
    const latest = +(/js\/ui\.js\?v=(\d+)/.exec(page) || [])[1] || 0;
    if (latest > RUNNING && latest !== offered) { offered = latest; $('update').hidden = false; }
  } catch (e) { /* offline: ask again later */ }
}
document.addEventListener('visibilitychange', checkForUpdate);
setInterval(checkForUpdate, 5 * 60000);
checkForUpdate();
$('updateGo').addEventListener('click', () => { saveStore(); location.replace(`./?v=${offered}`); }); // a new address, so nothing old is reused
$('updateLater').addEventListener('click', () => { $('update').hidden = true; });

$('splashPlay').addEventListener('click', () => { $('splash').hidden = true; showMenu(); });

// The sticker book. Its stickers are every form of the player up to her rank, and every picture of each frog
// that has been fed all its levels; the rest wait in the tray as shadows, each saying how it is earned.
function stickerList() {
  const at = rankNow(), mine = [], shut = [];
  RANKS.forEach((r, i) => { if (i <= at) mine.push({ id: 'r:' + r.id, src: rankPic(r), name: `${PLAYER} the ${r.name}` }); });
  if (at < RANKS.length - 1) shut.push({ locked: true, how: `Reach the next rank for a new ${PLAYER} sticker.` });
  for (const ch of CHAPTERS) {
    if (fullyDone(ch)) for (const mood of ch.moods) mine.push({ id: `${ch.id}:${mood}`, src: face(ch, mood), name: ch.name, size: ch.banner ? 2 : 1 }); // (everybody in one sticker goes down twice the size)
    else if (LEVEL_COUNT[ch.id]) shut.push({ locked: true, src: face(ch, 'neutral'), how: `Finish all ${LEVELS_PER_CHAPTER} levels of ${ch.name} to earn its stickers.` });
  }
  return [...mine, ...shut];
}
const book = makeBook({ stickers: stickerList, load: () => store.book, save: (b) => { store.book = b; saveStore(); } });
// Its button on the menu wears the number of stickers not yet seen in the tray (NEW before the book has ever been opened).
function drawBookButton() {
  const n = book.fresh();
  $('bookNew').hidden = !n;
  $('bookNew').textContent = store.book ? n : 'NEW';
}
$('btnBook').addEventListener('click', () => book.open());
$('bookBack').addEventListener('click', () => { book.close(); drawBookButton(); });

// George's letter to Rosie. It comes up over the title screen on every visit until its button has been pressed;
// after that it stays away, and the heart in the corner of the title screen brings it back.
const HEART = $('splashHeart').innerHTML;
const letterMore = () => { const t = $('letterText'); t.classList.toggle('fades', t.scrollTop + t.clientHeight < t.scrollHeight - 6); };
function showLetter() {
  $('letter').classList.remove('sent');
  $('letterHearts').textContent = '';
  $('letter').hidden = false;
  $('letterText').scrollTop = 0;
  letterMore();
}
$('letterText').addEventListener('scroll', letterMore);
window.addEventListener('resize', letterMore);
$('splashHeart').addEventListener('click', showLetter);
$('letterOk').addEventListener('click', () => {
  if ($('letter').classList.contains('sent')) return;
  store.loved = true;
  saveStore();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { $('letter').hidden = true; whatsNew(); return; }
  // a flutter of hearts from the button, and the letter folds away behind them
  const from = $('letterOk').getBoundingClientRect(), box = $('letter').getBoundingClientRect();
  let hearts = '';
  for (let k = 0; k < 18; k++) {
    const x = from.left - box.left + from.width * (0.08 + 0.84 * Math.random()), y = from.top - box.top + from.height / 2;
    hearts += HEART.replace('<svg ', `<svg style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--dx:${((Math.random() - 0.5) * 220).toFixed(0)}px;--dy:${(-180 - Math.random() * 320).toFixed(0)}px;` +
      `--k:${(0.8 + Math.random() * 1.2).toFixed(2)};--turn:${((Math.random() - 0.5) * 70).toFixed(0)}deg;animation-delay:${(Math.random() * 0.25).toFixed(2)}s" `);
  }
  $('letterHearts').innerHTML = hearts;
  $('letter').classList.add('sent');
  setTimeout(() => { $('letter').hidden = true; whatsNew(); }, 1300);
});

// What the last update added (NEWS in chapters.js). A game already under way is told once, over the title screen
// (after the letter, if that is up): the new frogs are dealt out as two cards, drop into them, get their NEW
// stamps, and take turns to say hello. It counts as told once either button, or a card, has been pressed.
let newsTimer = 0;
function showNews() {
  const list = NEWS.chapters.map((id) => CHAPTERS.find((c) => c.id === id)).filter(Boolean);
  if (store.news === NEWS.id || !list.length) return;
  const pair = $('newsPair'), say = $('newsSay'), burst = $('newsBurst');
  $('newsTitle').textContent = NEWS.title;
  pair.textContent = burst.textContent = '';
  pair.dataset.n = list.length;
  list.forEach((ch, k) => {
    const b = document.createElement('button');
    b.className = 'newsCard' + (k && k === list.length - 1 ? ' right' : k ? ' middle' : '');
    b.style.setProperty('--at', 0.35 + k * 0.2 + 's'); // each a beat after the one before
    b.innerHTML = `<span class="art" style="background:${wallpaper(ch)}"><em class="newStamp">NEW</em></span><span class="who"><img src="${face(ch, 'happy')}" alt=""></span><b>${ch.name}</b>`;
    b.addEventListener('click', () => closeNews(ch));
    pair.append(b);
  });
  const same = list.every((ch) => ch.stars === list[0].stars), shut = same && locked(list[0]); // (new chapters of different difficulties: the menu says the rest)
  $('newsNote').innerHTML = `<b>${list.length * LEVELS_PER_CHAPTER} new levels</b> ${same ? starsHTML(list[0]) : ''}` + (shut ? `<br><small>${LOCK} Opens at ${RANKS[gateFor(list[0].stars)].name}</small>` : '');
  // their own little pictures, and some stars, fly out from behind the card as the stamps land
  const bits = [...list.flatMap((ch) => ch.look.motifs), 'star'];
  for (let k = 0; k < 26; k++) {
    const d = document.createElement('i'), turn = (k / 26) * 2 * Math.PI, far = 210 + (k * 67) % 130;
    d.style.cssText = `background-image:url(${sprite(bits[k % bits.length])});--dx:${(Math.cos(turn) * far * 0.8).toFixed(0)}px;--dy:${(Math.sin(turn) * far * 1.25).toFixed(0)}px;` +
      `--k:${(0.8 + (k % 4) * 0.2).toFixed(1)};--turn:${k % 2 ? 50 : -50}deg;animation-delay:${(1.15 + (k % 5) * 0.05).toFixed(2)}s`;
    burst.append(d);
  }
  // the two of them take turns, and the speech bubble's tail moves to whoever is talking
  let turn = -1;
  const talk = () => {
    turn++;
    const k = turn % list.length, ch = list[k];
    say.textContent = ch.hello[Math.floor(turn / list.length) % ch.hello.length];
    say.style.setProperty('--tail', (k + 0.5) / list.length * 100 + '%');
    say.style.animation = 'none'; void say.offsetWidth; say.style.animation = '';
    say.style.animationDelay = turn ? '0s' : '1.1s'; // (the first of them has to land before it can speak)
    [...pair.children].forEach((c, i) => c.classList.toggle('talks', i === k));
  };
  talk();
  clearInterval(newsTimer);
  newsTimer = setInterval(talk, 3600);
  $('news').hidden = false;
}
function closeNews(ch) {
  if ($('news').hidden) return;
  clearInterval(newsTimer);
  store.news = NEWS.id;
  saveStore();
  $('news').hidden = true;
  if (!ch) return;
  $('splash').hidden = true;
  showMenu();
  const card = $('frogs').querySelector(`[data-who="${ch.id}"]`);
  if (card) centre(card, $('menu').firstElementChild);
}
// One announcement a visit: a DLC that has gone live and has not been told of yet, or else the last update's new chapters.
function whatsNew() {
  const d = DLC.find((x) => x.live && x.inside && !(store.told || []).includes(x.id) && CHAPTERS.some((ch) => ch.dlc === x.id));
  if (d) showDlc(d); else showNews();
}

// A new DLC is announced by a scene of its own (`show` in chapters.js): three pulls, and there they are.
// The crate: there are eyes at its air holes and voices inside it, and each pull on the lid
// loosens it, until at the third it flies off: out jump the frogs, down comes the title, and they take turns to
// say hello (or whoever is tapped does). `rehearse`: shown from Debug, so it does not count as told.
// The shelf: a row of books, with somebody very shy behind it. Each pull moves some of the books, and after the third
// the lights come on and, one by one, they are brave enough to smile.
const DLC_PULLS = 3;
// where each frog lands: x and y (up from the floor) of its feet, in hundredths of the stage's width; how high it jumps; behind the crate (1) or in front (4)
const DLC_SPOTS = {
  crate: [[14, 0, 40, 4], [15, 43, 14, 1], [85, 43, 14, 1], [86, 0, 40, 4], [37, 35, 24, 1], [63, 35, 24, 1]],
  shelf: [[33, 4, 0, 2], [22.5, 43, 0, 2], [66, 4, 0, 2], [82, 43, 0, 2], [53, 43, 0, 2]],
};
// the books on the upper board and on the lower: width, height, colour, and the pull that moves them (0: they stay)
const DLC_BOOKS = [[43, [[9, 31, 0], [7, 28, 1], [10, 33, 2], [6, 30, 3], [9, 24, 4], [8, 34, 5], [10, 30, 0], [11, 32, 1], [8, 30, 2, 1], [9, 33, 3, 1], [5, 28, 5]]],
  [4, [[7, 30, 4, 0], [6, 33, 1, 0], [9, 31, 5, 2], [9, 28, 0, 2], [10, 33, 3], [8, 23, 2], [7, 32, 1], [9, 30, 4], [10, 33, 5], [5, 28, 3], [6, 33, 2, 0], [6, 30, 0, 0]]]];
const shelfHTML = () => DLC_BOOKS.map(([y, row], r) => { let x = 4; return row.map(([w, h, c, pull = 3], k) => { x += w; return `<i class="book p${pull}" style="--bx:${x - w};--by:${y};--w:${w};--h:${h};--c:var(--c${c});--out:${(k + r) % 2 ? 1 : -1};--wait:${((k * 0.381) % 0.3).toFixed(2)}s"></i>`; }).join(''); }).join('') +
  '<span class="slip"><b>For Rosie</b>please knock softly</span><span class="peep four"><i></i><i></i></span><span class="peep five"><i></i><i></i></span>';
let dlcTimer = 0, dlcNow = null, dlcNext = []; // (dlcNext: more of them to rehearse after this one)
const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); }; // plays an animation from its start
function dlcSpeak(text, at = 50) {
  $('dlcSay').textContent = text;
  $('dlcSay').style.setProperty('--tail', at + '%');
  again($('dlcSay'), 'says');
}
function showDlc(d, rehearse = false) {
  const chapters = CHAPTERS.filter((ch) => ch.dlc === d.id), list = chapters.filter((ch) => !ch.banner && !ch.offstage), box = $('dlc'), crate = d.show.scene === 'crate'; // (a banner is all of them again)
  if (!list.length) return;
  dlcNow = { d, chapters, list, rehearse, pulls: 0, said: list.map(() => 0), spots: DLC_SPOTS[d.show.scene] };
  box.className = 'sheet ' + d.show.scene;
  box.dataset.pulls = 0;
  if (crate) for (const [q, f] of [['.lid', 'lid'], ['.crate', 'crate'], ['.straw', 'straw'], ['.tl', 'vines'], ['.tr', 'vines'], ['.bl', 'leaves'], ['.br', 'leaves']]) box.querySelector(q).src = `art/dlc/${f}.webp`;
  if (crate) box.querySelector('.tag img').src = 'art/app-64.png';
  box.querySelector('.books').innerHTML = crate ? '' : shelfHTML();
  $('dlcBox').setAttribute('aria-label', d.show.open);
  $('dlcTitle').innerHTML = `<span class="ribbon">${d.show.ribbon}</span>`;
  $('dlcNote').textContent = d.show.note;
  $('dlcGo').textContent = d.show.buttons[0];
  $('dlcBurst').textContent = '';
  for (const old of box.querySelectorAll('.dlcFrog')) old.remove();
  list.forEach((ch, k) => {
    const [x, y, up, z] = dlcNow.spots[k % dlcNow.spots.length], b = document.createElement('button');
    b.className = 'dlcFrog' + (y > 40 ? ' high' : '');
    b.dataset.who = ch.id;
    b.style.cssText = `--x:${x};--y:${y};--up:${up};--z:${z};--at:${(crate ? 0.25 + k * 0.17 : 0.9 + k * 0.28).toFixed(2)}s;--beat:${(k * 0.37 % 1).toFixed(2)}s`;
    b.innerHTML = `<span>${crate ? '' : `<img class="shy" src="${face(ch, 'neutral')}" alt="">`}<img class="glad" src="${face(ch, 'happy')}" alt="${ch.name}"></span>`;
    b.addEventListener('click', () => dlcTalk(k));
    $('dlcStage').append(b);
  });
  let turn = 0;
  const mutter = () => { dlcSpeak(d.inside[turn++ % d.inside.length]); again($('dlcBox'), 'rattle'); };
  $('dlcBox').className = '';
  dlcSpeak('');
  clearTimeout(dlcTimer);
  // it waits (not for ever) until all its pictures are here, so that nothing pops in late
  const here = [...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {}));
  Promise.race([Promise.all(here), new Promise((r) => setTimeout(r, 4000))]).then(() => {
    if (!rehearse && $('splash').hidden && $('menu').hidden) return; // she is playing already: another time
    box.hidden = false;
    dlcTimer = setTimeout(() => { mutter(); dlcTimer = setInterval(mutter, 2800); }, 1100); // (once the crate has landed)
  });
}
function pullLid() {
  const { d, list, chapters } = dlcNow, box = $('dlc'), last = DLC_PULLS;
  if (box.classList.contains('open')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  dlcNow.pulls = calm ? last : dlcNow.pulls + 1;
  clearInterval(dlcTimer);
  if (dlcNow.pulls < last) {
    box.dataset.pulls = dlcNow.pulls;
    $('dlcGo').textContent = d.show.buttons[dlcNow.pulls];
    dlcSpeak(d.pulls[dlcNow.pulls - 1]);
    again($('dlcBox'), 'jolt');
    return;
  }
  box.classList.add('open');
  // the frogs' own little pictures fly out with the lid
  const bits = [...list.flatMap((ch) => ch.look.motifs), 'star'];
  for (let k = 0; k < (d.show.scene === 'shelf' ? 14 : 34); k++) {
    const i = document.createElement('i'), turn = Math.PI * (1.02 + 0.96 * ((k * 0.618) % 1)), far = 190 + (k * 71) % 260;
    i.style.cssText = `background-image:url(${sprite(bits[k % bits.length])});--dx:${(Math.cos(turn) * far * 0.8).toFixed(0)}px;--dy:${(Math.sin(turn) * far * 1.3).toFixed(0)}px;` +
      `--k:${(0.8 + (k % 4) * 0.25).toFixed(2)};--turn:${k % 2 ? 80 : -80}deg;animation-delay:${((k % 7) * 0.05).toFixed(2)}s`;
    $('dlcBurst').append(i);
  }
  $('dlcTitle').innerHTML = `<span class="big" role="text" aria-label="${d.name}">${[...d.show.title.join('|')].map((c, k) => (c === '|' ? '<br>' : c === ' ' ? ' ' : `<i aria-hidden="true" style="--k:${k};--lean:${((k * 5) % 9) - 4}deg">${c}</i>`)).join('')}</span><em class="dlcStamp">DLC</em>`;
  $('dlcNote').innerHTML = `<b>${chapters.length} ${d.show.count}, ${chapters.length * LEVELS_PER_CHAPTER} new levels!</b>` + (chapters.some(locked) ? '<small>Climb the ranks to open them all.</small>' : '');
  $('dlcGo').textContent = d.show.go;
  dlcSpeak('');
  dlcTimer = setTimeout(() => dlcTalk(0), calm ? 0 : 2100);
}
function dlcTalk(k) {
  const { list, said } = dlcNow, ch = list[k], frogs = [...$('dlc').querySelectorAll('.dlcFrog')];
  clearTimeout(dlcTimer);
  dlcSpeak(ch.hello[said[k]++ % ch.hello.length], 8 + 84 * dlcNow.spots[k % dlcNow.spots.length][0] / 100);
  frogs.forEach((f, i) => f.classList.toggle('talks', i === k));
  again(frogs[k].querySelector('.glad'), 'natters');
  dlcTimer = setTimeout(() => dlcTalk((k + 1) % list.length), 3600);
}
function toDlc(d) { // the menu, at this DLC's section (or at the first there is)
  const at = $('frogs').querySelector(d ? `.grade.dlc.${d.id}` : '.grade.dlc');
  if (at) $('menu').firstElementChild.scrollTop += at.getBoundingClientRect().top - 12; // (see centre)
}
function closeDlc(go) {
  clearTimeout(dlcTimer);
  if (!dlcNow.rehearse) { store.told = [...(store.told || []), dlcNow.d.id]; saveStore(); }
  $('dlc').hidden = true;
  $('dlcBurst').textContent = '';
  if (dlcNow.rehearse && dlcNext.length) setTimeout(() => showDlc(dlcNext.shift(), true), 350);
  if (!go) return;
  $('splash').hidden = true;
  showMenu();
  toDlc(dlcNow && dlcNow.d);
}
$('dlcBox').addEventListener('click', pullLid);
$('dlcGo').addEventListener('click', () => ($('dlc').classList.contains('open') ? closeDlc(true) : pullLid()));
$('dlcLater').addEventListener('click', () => closeDlc(false));
$('newsLater').addEventListener('click', () => closeNews());
$('newsGo').addEventListener('click', () => closeNews(CHAPTERS.find((c) => c.id === NEWS.chapters[0])));

let back = null; // set when Debug has just loaded the page again
try { back = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); } catch (e) { /* no session storage */ }
if (back) $('splash').classList.add('passing'); else if (!store.loved) showLetter(); else whatsNew();

// Music: low-key, made in code (music.js), and on unless she has switched it off. A browser
// lets no sound start before the first touch, so every touch offers to start it, and it
// stops while the page is out of sight.
const music = new Music(store.music !== false);
// The tongues' little scales (music.js too), on in the same way. The cog in the top bar and on the menu has a switch for each.
const chimes = new Chimes(store.chimes !== false);
function paintSettings() {
  for (const [id, on] of [['setMusic', music.on], ['setChimes', chimes.on]]) $(id).setAttribute('aria-checked', String(on));
}
for (const id of ['setMusic', 'setChimes']) $(id).setAttribute('role', 'switch');
$('setMusic').addEventListener('click', () => { store.music = !music.on; saveStore(); music.set(store.music); paintSettings(); });
$('setChimes').addEventListener('click', () => { store.chimes = !chimes.on; saveStore(); chimes.set(store.chimes); if (chimes.on) chimes.taste(); paintSettings(); });
for (const id of ['btnSettings', 'menuSettings']) $(id).addEventListener('click', () => { paintSettings(); $('settingsCard').hidden = false; });
$('settingsOk').addEventListener('click', () => { $('settingsCard').hidden = true; });
for (const touch of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(touch, () => { music.wake(); chimes.wake(); }, true);
document.addEventListener('visibilitychange', () => { for (const sound of [music, chimes]) if (document.hidden) sound.hush(); else sound.wake(); });

// The title screen: the frogs pop up to say hello. They bob up from the bottom
// edge or lean in from a side, a few at a time and never the same frog twice
// at once, for as long as the title is showing.
const SPOTS = [
  { from: 'bottom', at: 15 }, { from: 'bottom', at: 39, talks: true }, { from: 'bottom', at: 62, talks: true }, { from: 'bottom', at: 85 },
  { from: 'left', at: 13 }, { from: 'right', at: 14 }, // (the right one starts below the heart button)
];
function popUp() {
  const cast = $('splashCast');
  if ($('splash').hidden) { clearInterval(castTimer); cast.textContent = ''; return; }
  const title = $('logo').firstElementChild;
  if (!document.hidden && !title.classList.contains('wiggle') && Math.random() < 0.13) { // the title wiggles every five seconds or so
    title.classList.add('wiggle');
    title.addEventListener('animationend', () => title.classList.remove('wiggle'), { once: true });
  }
  const free = SPOTS.filter((s) => !s.busy), waiting = CHAPTERS.filter((c) => !c.banner && !cast.querySelector(`[data-who="${c.id}"]`)); // (the whole gang at once is too wide to pop up)
  if (document.hidden || !free.length || !waiting.length) return;
  const spot = pick(free), ch = pick(waiting), d = document.createElement('div'), img = new Image();
  d.className = `pop ${spot.from}` + (ch.small ? ' small' : ch.big ? ' big' : '');
  d.dataset.who = ch.id;
  d.style[spot.from === 'bottom' ? 'left' : 'top'] = spot.at + '%';
  img.alt = '';
  d.append(img);
  if (spot.talks && !cast.querySelector('q') && Math.random() < 0.5) { // one of them at a time has something to say
    const q = document.createElement('q');
    q.textContent = pick(ch.cheer);
    d.append(q);
  }
  spot.busy = true;
  img.onload = () => cast.append(d); // only once its picture is there
  img.onerror = () => { spot.busy = false; };
  img.src = face(ch, Math.random() < 0.5 ? 'happy' : 'neutral');
  d.addEventListener('animationend', (e) => { if (e.target === d) { d.remove(); spot.busy = false; } });
}
const castTimer = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(popUp, 600);
$('btnSpeed').textContent = store.speed + 'x';
// Pick up where the last visit left off, or start at the very beginning.
const [lastChapter, lastN] = (store.levelId || '').split('-');
play(CHAPTER[lastChapter] && !locked(CHAPTER[lastChapter]) ? CHAPTER[lastChapter] : CHAPTERS[0], +lastN || 1, store.state)
  .then((ok) => ok || play(CHAPTERS.find((c) => LEVEL_COUNT[c.id]), 1))
  .then(() => {
    if (!back) return;
    $('splash').hidden = true;
    showMenu();
    const at = $('frogs').querySelector('.grade.dlc');
    if (back === 'dlc' && at) { toDlc(); dlcNext = DLC.filter((d) => !d.live && d.inside).reverse(); showDlc(dlcNext.shift(), true); } // (Debug plays the announcements every time, the newest first)
  })
  .then(() => requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); }));
