// The sticker book: painted pages to flick through, and a tray of stickers to
// peel off and stick wherever you like.
//
// What is stuck where is kept in the save (see ui.js) as
//   { at: page number, pages: { page id: [[sticker id, x, y, size, turn, flipped], ...] }, seen: { sticker id: 1 } }
// x and y are the sticker's middle as fractions of the page, so a page looks
// the same on every screen. Later in a page's list is higher in the pile.
// A sticker id is "r:<rank id>" for one of the player's forms, "p:<prop id>"
// for a prop, or "<chapter id>:<mood>" for a frog.

export const PAGES = [
  { id: 'pond', name: 'The Pond', art: 'art/pond.jpg' },
  { id: 'teaparty', name: 'Tea Party' },
  { id: 'bath', name: 'Bath Time' },
  { id: 'castle', name: 'The Castle' },
  { id: 'sea', name: 'Under the Sea' },
  { id: 'beach', name: 'Surf Beach' },
  { id: 'village', name: 'Froggy Village' },
  { id: 'spooky', name: 'Spooky Night' },
  { id: 'christmas', name: 'Christmas Eve' },
];
export const RATIO = 1.5;      // a page is two wide by three tall
export const BASE = 0.34;      // a sticker's width at size 1, as a fraction of the page's width
export const SIZES = [0.25, 2.6];
export const FULL = 60;        // stickers a page holds

// Props: stickers that are there from the start, for dressing the frogs up and furnishing the scenes.
// size: how big one is when it first goes down (a frog is 1), so a hat lands about the size of a head.
// The pictures are art/prop/<id>.webp, cut from three sheets by tools/cut_chars.py.
export const PROPS = [
  // to wear
  { id: 'partyhat', name: 'Party hat', size: 0.5 },
  { id: 'tophat', name: 'Top hat', size: 0.55 },
  { id: 'crown', name: 'Crown', size: 0.5 },
  { id: 'santahat', name: 'Santa hat', size: 0.6 },
  { id: 'wizardhat', name: 'Wizard hat', size: 0.65 },
  { id: 'sunhat', name: 'Sun hat', size: 0.7 },
  { id: 'cowboyhat', name: 'Cowboy hat', size: 0.7 },
  { id: 'garland', name: 'Flower garland', size: 0.6 },
  { id: 'sunglasses', name: 'Sunglasses', size: 0.5 },
  { id: 'heartglasses', name: 'Heart glasses', size: 0.5 },
  { id: 'moustache', name: 'Moustache', size: 0.35 },
  { id: 'bowtie', name: 'Bow tie', size: 0.3 },
  { id: 'hairbow', name: 'Hair bow', size: 0.35 },
  { id: 'scarf', name: 'Scarf', size: 0.5 },
  { id: 'wings', name: 'Fairy wings', size: 0.9 },
  { id: 'wand', name: 'Magic wand', size: 0.5 },
  // furniture
  { id: 'armchair', name: 'Armchair', size: 1 },
  { id: 'table', name: 'Round table', size: 0.8 },
  { id: 'bed', name: 'Bed', size: 1.2 },
  { id: 'throne', name: 'Throne', size: 1.1 },
  { id: 'bench', name: 'Bench', size: 1.1 },
  // little things
  { id: 'teaset', name: 'Tea set', size: 0.6 },
  { id: 'cake', name: 'Birthday cake', size: 0.6 },
  { id: 'coffee', name: 'Coffee', size: 0.4 },
  { id: 'icecream', name: 'Ice cream', size: 0.4 },
  { id: 'apple', name: 'Apple', size: 0.35 },
  { id: 'balloons', name: 'Balloons', size: 0.8 },
  { id: 'present', name: 'Present', size: 0.5 },
  { id: 'plant', name: 'Potted plant', size: 0.6 },
  { id: 'beachball', name: 'Beach ball', size: 0.5 },
  { id: 'surfboard', name: 'Surfboard', size: 1 },
  { id: 'duck', name: 'Rubber duck', size: 0.45 },
  { id: 'pumpkin', name: 'Pumpkin lantern', size: 0.5 },
  { id: 'snowman', name: 'Snowman', size: 0.9 },
  { id: 'tree', name: 'Christmas tree', size: 1.1 },
  { id: 'chest', name: 'Treasure chest', size: 0.7 },
];
const propStickers = () => PROPS.map((p) => ({ id: 'p:' + p.id, src: `art/prop/${p.id}.webp`, name: p.name, size: p.size }));

const artOf = (page) => page.art || `art/book/${page.id}.webp`;
export const stickerSrc = (id) => (id.startsWith('r:') ? `art/rank/${id.slice(2)}.webp` : id.startsWith('p:') ? `art/prop/${id.slice(2)}.webp` : `art/who/${id.replace(':', '-')}.webp`);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v, places) => +v.toFixed(places);

// A saved book made safe to use: anything malformed is dropped, every number is brought into range.
export function tidy(saved) {
  const book = { at: 0, pages: {}, seen: {} };
  if (!saved || typeof saved !== 'object') return book;
  if (Number.isInteger(saved.at)) book.at = clamp(saved.at, 0, PAGES.length - 1);
  if (saved.seen && typeof saved.seen === 'object') for (const id of Object.keys(saved.seen)) book.seen[id] = 1;
  if (saved.told) book.told = 1;
  for (const { id } of PAGES) {
    const list = saved.pages && saved.pages[id];
    if (!Array.isArray(list)) continue;
    const good = [];
    for (const s of list) {
      if (!Array.isArray(s) || typeof s[0] !== 'string' || !/^[a-z0-9]+:[a-z0-9]+$/.test(s[0])) continue;
      const [x, y, k, r] = [s[1], s[2], s[3], s[4]].map(Number);
      if (![x, y, k, r].every(Number.isFinite)) continue;
      good.push([s[0], round(clamp(x, 0, 1), 4), round(clamp(y, 0, 1), 4), round(clamp(k, ...SIZES), 3), Math.round(r) % 360, s[5] ? 1 : 0]);
    }
    if (good.length) book.pages[id] = good.slice(-FULL);
  }
  return book;
}

// Where a point on the page falls on a sticker's own square: across and down from its middle, each from
// -0.5 to 0.5 when the point is on the square. px and py are fractions of the page's width and height.
export function onSticker([, x, y, k, r, f], px, py) {
  const dx = px - x, dy = (py - y) * RATIO, a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const u = (dx * c + dy * s) / (BASE * k), v = (-dx * s + dy * c) / (BASE * k);
  return [f ? -u : u, v];
}

const ICON = {
  smaller: '<path d="M5 10.500h14v3H5z"/>',
  bigger: '<path d="M10.500 5h3v5.500H19v3h-5.500V19h-3v-5.500H5v-3h5.500z"/>',
  left: '<path d="M12 5.500a7 7 0 1 1-6.700 9h3.200a4 4 0 1 0 3.500-6v3L6.500 7 12 2.500z"/>',
  right: '<path d="M12 5.500a7 7 0 1 0 6.700 9h-3.200a4 4 0 1 1-3.500-6v3L17.500 7 12 2.500z"/>',
  flip: '<path d="M10.500 3h3v18h-3zM8.500 6.500v11H3zM15.500 6.500 21 17.500h-5.500z"/>',
  bin: '<path d="M9 3h6l1 2h4v3H4V5h4zM5.500 9.500h13L17.300 20a1.500 1.500 0 0 1-1.500 1.300H8.200A1.500 1.500 0 0 1 6.700 20z"/>',
  lock: '<path d="M7.500 10.500V7.500a4.500 4.500 0 0 1 9 0v3h1.500a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 20v-8A1.500 1.500 0 0 1 6 10.500zm2.500 0h4V7.500a2 2 0 0 0-4 0z"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const TOOLS = [['smaller', 'Smaller'], ['bigger', 'Bigger'], ['left', 'Turn left'], ['right', 'Turn right'], ['flip', 'Flip'], ['bin', 'Take it off']];

// makeBook({ stickers, load, save }): the book on the page (index.html holds its frame).
//   stickers()  every character sticker there is, in tray order: { id, src, name } for one that is earned,
//               { locked: true, src (or none), how } for one that is not, with how to earn it.
//               (The props are the book's own: see PROPS. The tray has a tab for each kind.)
//   load()      the book as saved (anything at all: it is tidied here); save(book) keeps it
export function makeBook({ stickers, load, save }) {
  const $ = (id) => document.getElementById(id);
  const root = $('book'), stage = $('bookStage'), strip = $('bookStrip'), tray = $('bookTray');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let book = null, built = false;
  let W = 0, H = 0, STEP = 0, pad = 0; // the page's size on screen, the distance from one page to the next, and the room beside it
  let sel = null;                       // the sticker that is picked out (its element), if any
  let tab = 0;                          // which tray is showing: 0 the frogs, 1 the props
  let fresh = new Set();                // stickers not seen before this visit to the book: each wears a dot in the tray
  let looked = new Set();               // the trays looked into on this visit (the other wears a dot while it holds something new)
  const trays = () => [stickers(), propStickers()];
  let drag = null, hand = null, pend = null;
  const pageEls = [], fingers = new Map();

  const keep = () => save(book);
  const listOf = (n = book.at) => book.pages[PAGES[n].id] || (book.pages[PAGES[n].id] = []);
  const count = (n) => (book.pages[PAGES[n].id] || []).length;
  const total = () => PAGES.reduce((sum, p, n) => sum + count(n), 0);
  const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* not allowed: never mind */ } };

  let sayTimer = 0;
  function say(text) {
    const s = $('bookSay');
    s.textContent = text; s.hidden = false;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { s.hidden = true; }, 2600);
  }

  // ----- the pages -----

  function put(el) { // a sticker's element, drawn where its entry says
    const [, x, y, k, r, f] = el.entry;
    el.style.left = x * 100 + '%'; el.style.top = y * 100 + '%';
    el.style.setProperty('--k', k);
    el.style.transform = `translate(-50%, -50%) rotate(${r}deg) scale(${k}) scaleX(${f ? -1 : 1})`;
  }
  function stickerEl(entry) {
    const el = document.createElement('div'), img = new Image();
    el.className = 'stk'; el.entry = entry;
    img.alt = ''; img.draggable = false; img.src = stickerSrc(entry[0]);
    el.append(img);
    put(el);
    maskOf(stickerSrc(entry[0]));
    return el;
  }
  const emptyMark = (n) => pageEls[n].classList.toggle('empty', !count(n));
  function build() {
    built = true;
    PAGES.forEach((page, n) => {
      const el = document.createElement('div');
      el.className = 'bookPage';
      strip.append(el); pageEls.push(el);
      for (const entry of book.pages[page.id] || []) el.append(stickerEl(entry));
      emptyMark(n);
      const dot = document.createElement('button');
      dot.className = 'dot'; dot.setAttribute('aria-label', page.name);
      dot.addEventListener('click', () => go(n));
      $('bookDots').append(dot);
    });
    for (const [name, label] of TOOLS) {
      const b = document.createElement('button');
      b.innerHTML = svg(name); b.setAttribute('aria-label', label); b.dataset.tool = name;
      $('bookTools').append(b);
    }
  }
  function layout() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    W = Math.floor(Math.min(r.width - 28, (r.height - 14) / RATIO));
    H = Math.round(W * RATIO);
    pad = (r.width - W) / 2;
    STEP = W + Math.max(14, pad - 10); // the next page just peeps in at the edge of a wide screen
    strip.style.setProperty('--w', W + 'px'); strip.style.setProperty('--h', H + 'px'); strip.style.setProperty('--gap', STEP - W + 'px');
    slide(0, false);
  }
  function slide(dx, smooth) {
    strip.classList.toggle('dragging', !smooth);
    strip.style.transform = `translateX(${(pad - book.at * STEP + dx).toFixed(1)}px)`;
  }
  function go(n, smooth = true) {
    book.at = clamp(n, 0, PAGES.length - 1);
    pick(null);
    for (const k of [book.at - 1, book.at, book.at + 1]) if (pageEls[k] && !pageEls[k].style.backgroundImage) pageEls[k].style.backgroundImage = `url(${artOf(PAGES[k])})`;
    pageEls.forEach((el, k) => el.classList.toggle('here', k === book.at));
    $('bookName').textContent = PAGES[book.at].name;
    [...$('bookDots').children].forEach((d, k) => d.classList.toggle('on', k === book.at));
    $('bookPrev').disabled = book.at === 0; $('bookNext').disabled = book.at === PAGES.length - 1;
    slide(0, smooth && !calm);
    keep();
  }

  // ----- which sticker is under a finger -----

  // Stickers are squares with a lot of nothing round the frog: a touch counts only where there is some picture.
  const M = 40, masks = {};
  function maskOf(src) {
    if (src in masks) return masks[src];
    masks[src] = null;
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = M;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0, M, M);
        const a = g.getImageData(0, 0, M, M).data, m = new Uint8Array(M * M);
        for (let i = 0; i < M * M; i++) m[i] = a[i * 4 + 3] > 40 ? 1 : 0;
        masks[src] = m;
      } catch (e) { /* no reading pictures here: the whole square counts */ }
    };
    im.src = src;
    return null;
  }
  function touches(entry, px, py) {
    const [u, v] = onSticker(entry, px, py);
    if (Math.abs(u) >= 0.5 || Math.abs(v) >= 0.5) return false;
    const m = maskOf(stickerSrc(entry[0]));
    return !m || !!m[Math.min(M - 1, Math.floor((v + 0.5) * M)) * M + Math.min(M - 1, Math.floor((u + 0.5) * M))];
  }
  const pagePoint = (x, y) => { const r = pageEls[book.at].getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  // The topmost sticker at a point of the screen: exactly under it if there is one, else within a fingertip of it.
  function stickerAt(x, y) {
    const [px, py] = pagePoint(x, y), els = [...pageEls[book.at].querySelectorAll('.stk:not(.off)')].reverse();
    const near = 10 / W;
    for (const spots of [[[0, 0]], [[near, 0], [-near, 0], [0, near / RATIO], [0, -near / RATIO]]]) {
      for (const el of els) if (spots.some(([ox, oy]) => touches(el.entry, px + ox, py + oy))) return el;
    }
    return null;
  }

  // ----- picking a sticker out, and the buttons that change it -----

  function pick(el) {
    if (sel) sel.classList.remove('sel');
    sel = el;
    if (sel) sel.classList.add('sel');
    $('bookTools').hidden = !sel; $('bookTurn').hidden = !!sel;
  }
  function toTop(el) {
    const list = listOf(), i = list.indexOf(el.entry);
    if (i >= 0) { list.splice(i, 1); list.push(el.entry); }
    el.parentNode.append(el);
  }
  function takeOff(el, wait = 0) {
    const n = pageEls.indexOf(el.parentNode), list = listOf(n), i = list.indexOf(el.entry);
    if (i >= 0) list.splice(i, 1);
    if (sel === el) pick(null);
    el.classList.remove('held', 'stick');
    const gone = () => { el.remove(); emptyMark(n); };
    if (calm) return gone();
    el.firstChild.style.animationDelay = wait + 'ms';
    el.classList.add('off');
    setTimeout(gone, wait + 230);
  }
  function stick(el) { // the little squash as a sticker goes down
    el.classList.remove('stick'); void el.offsetWidth; el.classList.add('stick');
    buzz();
  }
  $('bookTools').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !sel) return;
    const s = sel.entry, tool = b.dataset.tool;
    if (tool === 'bin') { takeOff(sel); return keep(); }
    if (tool === 'smaller' || tool === 'bigger') {
      const k = round(clamp(s[3] * (tool === 'bigger' ? 1.15 : 1 / 1.15), ...SIZES), 3);
      if (k === s[3]) return say(tool === 'bigger' ? 'That is as big as it goes.' : 'That is as small as it goes.');
      s[3] = k;
    }
    if (tool === 'left' || tool === 'right') s[4] = (s[4] + (tool === 'right' ? 15 : -15)) % 360;
    if (tool === 'flip') s[5] = s[5] ? 0 : 1;
    put(sel); keep();
  });

  // ----- fingers on the page: move a sticker, pinch it, or flick to the next page -----

  const overTray = (y) => y > $('bookShelf').getBoundingClientRect().top;
  function follow(e) { // the held sticker goes where the finger goes
    const r = pageEls[book.at].getBoundingClientRect(), s = drag.el.entry;
    s[1] = round(clamp((e.clientX - drag.gx - r.left) / r.width, 0.02, 0.98), 4);
    s[2] = round(clamp((e.clientY - drag.gy - r.top) / r.height, 0.02, 0.98), 4);
    put(drag.el);
    const out = overTray(e.clientY);
    $('bookShelf').classList.toggle('bin', out);
    drag.el.classList.toggle('going', out);
  }
  const grip = (e) => { // where on the sticker the finger has hold of it
    const r = pageEls[book.at].getBoundingClientRect(), s = drag.el.entry;
    drag.gx = e.clientX - (r.left + s[1] * r.width); drag.gy = e.clientY - (r.top + s[2] * r.height);
  };
  function twoFingers() {
    const [a, b] = [...fingers.values()];
    return { far: Math.hypot(b.x - a.x, b.y - a.y) || 1, turn: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || hand) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that is already gone */ }
    if (drag && drag.kind === 'sticker' && fingers.size === 2) { // a second finger: pinch to resize and turn
      const s = drag.el.entry;
      drag.pinch = { ...twoFingers(), k: s[3], r: s[4] };
      drag.moved = true; drag.el.classList.remove('stick'); drag.el.classList.add('held');
      return;
    }
    if (drag) return;
    const el = stickerAt(e.clientX, e.clientY);
    if (el) {
      pick(el); toTop(el);
      drag = { kind: 'sticker', id: e.pointerId, el, x0: e.clientX, y0: e.clientY, moved: false };
      grip(e);
    } else {
      pick(null);
      drag = { kind: 'page', id: e.pointerId, x0: e.clientX, t0: e.timeStamp, dx: 0 };
    }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId) || !drag) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (drag.kind === 'page') {
      if (e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      const edge = (drag.dx > 0 && book.at === 0) || (drag.dx < 0 && book.at === PAGES.length - 1);
      slide(edge ? drag.dx * 0.3 : drag.dx, false); // no page beyond the first or the last: the book resists
      return;
    }
    if (drag.pinch && fingers.size >= 2) {
      const now = twoFingers(), s = drag.el.entry;
      s[3] = round(clamp(drag.pinch.k * (now.far / drag.pinch.far), ...SIZES), 3);
      s[4] = Math.round(drag.pinch.r + now.turn - drag.pinch.turn) % 360;
      if (e.pointerId !== drag.id) return put(drag.el);
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
    if (!drag.moved) { drag.moved = true; drag.el.classList.remove('stick'); drag.el.classList.add('held'); }
    follow(e);
  });
  function lift(e) {
    if (!fingers.delete(e.pointerId) || !drag) return;
    if (drag.kind === 'page') {
      if (e.pointerId !== drag.id) return;
      const fast = Math.abs(drag.dx) > 24 && Math.abs(drag.dx) / Math.max(1, e.timeStamp - drag.t0) > 0.45;
      const turn = e.type === 'pointerup' && (Math.abs(drag.dx) > W * 0.22 || fast) ? -Math.sign(drag.dx) : 0;
      drag = null;
      return go(book.at + turn);
    }
    if (drag.pinch) { // one finger of the pinch has gone: the other carries on moving the sticker
      drag.pinch = null;
      const rest = [...fingers.entries()][0];
      if (rest) { drag.id = rest[0]; grip({ clientX: rest[1].x, clientY: rest[1].y }); return; }
    }
    if (e.pointerId !== drag.id && fingers.size) return;
    const { el, moved } = drag;
    drag = null;
    $('bookShelf').classList.remove('bin');
    el.classList.remove('held', 'going');
    if (moved && e.type === 'pointerup' && overTray(e.clientY)) takeOff(el); // dropped back on the tray: off it comes
    else if (moved) stick(el);
    keep();
  }
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  $('bookPrev').addEventListener('click', () => go(book.at - 1));
  $('bookNext').addEventListener('click', () => go(book.at + 1));

  // ----- the tray: drag a sticker up off it, or tap one and it hops onto the page -----

  function fillTray() {
    const all = trays();
    tray.textContent = '';
    looked.add(tab);
    [...$('bookTabs').children].forEach((b, k) => {
      b.setAttribute('aria-selected', String(k === tab));
      b.classList.toggle('new', !looked.has(k) && all[k].some((s) => fresh.has(s.id))); // something new waits in the other tray
    });
    for (const s of all[tab]) {
      const tile = document.createElement('div');
      tile.className = 'tile' + (s.locked ? ' locked' : '');
      tile.setAttribute('role', 'button');
      tile.setAttribute('aria-label', s.locked ? s.how : s.name);
      tile.innerHTML = (s.src ? `<img src="${s.src}" alt="" draggable="false">` : '<b>?</b>') + (s.locked ? svg('lock') : '');
      tile.sticker = s;
      if (!s.locked) {
        if (fresh.has(s.id)) tile.classList.add('new');
        maskOf(s.src);
      }
      tray.append(tile);
    }
    tray.scrollLeft = 0;
  }
  $('bookTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || hand || pend) return;
    tab = +b.dataset.tab;
    fillTray();
  });
  function carry(h, x, y) { // a peeled sticker, moved to a point of the screen
    const r = root.getBoundingClientRect();
    h.style.left = x - r.left + 'px'; h.style.top = y - r.top + 'px';
    h.x = x; h.y = y;
  }
  function peel(tile, x, y) { // a copy of the tile's sticker comes away, full size
    const h = document.createElement('div');
    h.className = 'bookHand';
    h.style.setProperty('--s', W * BASE * (tile.sticker.size || 1) + 'px');
    h.innerHTML = `<img src="${tile.sticker.src}" alt="">`;
    h.sticker = tile.sticker; h.t0 = performance.now(); h.tilt = 0;
    root.append(h);
    carry(h, x, y);
    tile.classList.remove('peeled'); void tile.offsetWidth; tile.classList.add('peeled');
    pick(null);
    return h;
  }
  function handMove(e) {
    const rise = pend && pend.touch ? Math.min(1, (performance.now() - hand.t0) / 140) * W * BASE * 0.3 : 0; // clear of the fingertip, to see where it is going
    const x = e.clientX, y = e.clientY - rise;
    hand.tilt = hand.tilt * 0.75 + clamp((x - hand.x) * 0.9, -14, 14) * 0.25; // it swings a little as it is carried
    hand.style.transform = `rotate(${hand.tilt.toFixed(1)}deg)`;
    carry(hand, x, y);
    const [px, py] = pagePoint(x, y);
    hand.classList.toggle('off', px < 0 || px > 1 || py < 0 || py > 1);
  }
  function drop(h) { // a peeled sticker goes down where it is, if that is on the page
    const [px, py] = pagePoint(h.x, h.y), list = listOf();
    if (px < 0 || px > 1 || py < 0 || py > 1 || list.length >= FULL) {
      if (list.length >= FULL && px >= 0 && px <= 1 && py >= 0 && py <= 1) say('This page is full. Try the next one!');
      h.classList.add('back');
      return setTimeout(() => h.remove(), calm ? 0 : 200);
    }
    h.remove();
    const entry = [h.sticker.id, round(clamp(px, 0.02, 0.98), 4), round(clamp(py, 0.02, 0.98), 4), h.sticker.size || 1, 0, 0];
    list.push(entry);
    const el = stickerEl(entry);
    pageEls[book.at].append(el);
    emptyMark(book.at);
    stick(el);
    if (!book.told) { book.told = 1; say('Tap a sticker to resize it, turn it or take it off.'); }
    keep();
  }
  function hop(tile) { // tapped, not dragged: it flies up and lands near the middle of the page
    if (count(book.at) >= FULL) return say('This page is full. Try the next one!');
    const from = tile.getBoundingClientRect(), page = pageEls[book.at].getBoundingClientRect();
    const h = peel(tile, from.left + from.width / 2, from.top + from.height / 2), n = book.at; // (not "the hand": several can be in the air at once)
    const x = page.left + page.width * (0.5 + (Math.random() - 0.5) * 0.4), y = page.top + page.height * (0.48 + (Math.random() - 0.5) * 0.34);
    const land = () => { if (book.at !== n || root.hidden) return h.remove(); carry(h, x, y); drop(h); }; // (the page was turned under it: it is not stuck anywhere)
    if (calm) return land();
    h.classList.add('flying');
    requestAnimationFrame(() => requestAnimationFrame(() => carry(h, x, y)));
    setTimeout(land, 300);
  }
  tray.addEventListener('pointerdown', (e) => {
    const tile = e.target.closest('.tile');
    if (!tile || e.button || hand || pend) return;
    pend = { id: e.pointerId, tile, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, touch: e.pointerType !== 'mouse' };
    try { tile.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that is already gone */ }
    if (!tile.sticker.locked) pend.hold = setTimeout(() => { if (pend && pend.tile === tile && !hand) { hand = peel(tile, pend.x0, pend.y0); buzz(); } }, 320); // a long press peels too
  });
  tray.addEventListener('pointermove', (e) => {
    if (!pend || e.pointerId !== pend.id) return;
    if (hand) return handMove(e);
    const dx = e.clientX - pend.x0, dy = e.clientY - pend.y0;
    if (Math.hypot(dx, dy) > 8) { clearTimeout(pend.hold); pend.strayed = true; }
    // a finger must go up and away to peel (sideways is the tray scrolling); a mouse can go anywhere
    if (!pend.tile.sticker.locked && (pend.touch ? dy < -9 && -dy > Math.abs(dx) * 0.8 : Math.hypot(dx, dy) > 6)) { hand = peel(pend.tile, pend.x0, pend.y0); handMove(e); }
  });
  function trayEnd(e) {
    if (!pend || e.pointerId !== pend.id) return;
    const p = pend;
    clearTimeout(p.hold);
    pend = null;
    if (hand) {
      const h = hand;
      hand = null;
      return e.type === 'pointerup' ? drop(h) : h.remove(); // (cancelled: the browser took the gesture away)
    }
    if (e.type !== 'pointerup' || p.strayed) return;
    if (p.tile.sticker.locked) say(p.tile.sticker.how);
    else hop(p.tile);
  }
  tray.addEventListener('pointerup', trayEnd);
  tray.addEventListener('pointercancel', trayEnd);
  tray.addEventListener('touchmove', (e) => { if (hand && e.cancelable) e.preventDefault(); }, { passive: false }); // a sticker in the hand: the tray must not scroll under it

  // ----- starting again -----

  const ask = $('bookAsk');
  function askReset() {
    const here = count(book.at), all = total();
    $('bookAskTitle').textContent = 'Start again?';
    $('bookAskText').textContent = all ? 'Stickers that come off go back in the tray: you never lose one.' : 'There are no stickers stuck down yet.';
    $('bookAskPage').hidden = $('bookAskAll').hidden = false; $('bookAskYes').hidden = true;
    $('bookAskPage').textContent = `Clear this page (${here})`; $('bookAskPage').disabled = !here;
    $('bookAskAll').textContent = `Clear every page (${all})`; $('bookAskAll').disabled = !all;
    $('bookAskNo').textContent = 'Cancel';
    ask.hidden = false;
  }
  function clearPage(n) {
    [...pageEls[n].querySelectorAll('.stk')].forEach((el, k) => takeOff(el, n === book.at ? Math.min(k * 22, 400) : 0));
    delete book.pages[PAGES[n].id];
  }
  $('bookReset').addEventListener('click', askReset);
  $('bookAskNo').addEventListener('click', () => { ask.hidden = true; });
  $('bookAskPage').addEventListener('click', () => { ask.hidden = true; clearPage(book.at); keep(); });
  $('bookAskAll').addEventListener('click', () => { // every page is a lot to lose to a slip of the thumb: ask once more
    const all = total(), on = PAGES.filter((p, n) => count(n)).length;
    $('bookAskTitle').textContent = 'Clear every page?';
    $('bookAskText').textContent = `${all === 1 ? 'The one sticker' : `All ${all} stickers`} will come off ${on === 1 ? 'its page' : `${on} pages`}. This cannot be undone.`;
    $('bookAskPage').hidden = $('bookAskAll').hidden = true; $('bookAskYes').hidden = false;
    $('bookAskNo').textContent = 'No, keep them';
  });
  $('bookAskYes').addEventListener('click', () => { ask.hidden = true; PAGES.forEach((p, n) => clearPage(n)); keep(); });

  // ----- opening and closing -----

  window.addEventListener('resize', () => { if (!root.hidden && built) layout(); });
  return {
    // How many earned stickers have not been seen in the tray yet (for the badge on the book's button).
    fresh() { const seen = (book || tidy(load())).seen; return trays().flat().filter((s) => !s.locked && !seen[s.id]).length; },
    open() {
      if (!built) { book = tidy(load()); build(); } // (read once: after that the pages on screen are the book)
      root.hidden = false;
      ask.hidden = true; $('bookSay').hidden = true;
      const known = Object.keys(book.seen).length;
      fresh = new Set(trays().flat().filter((s) => !s.locked && !book.seen[s.id]).map((s) => s.id));
      for (const id of fresh) book.seen[id] = 1;
      looked = new Set();
      if (fresh.size && ![...fresh].some((id) => !id.startsWith('p:'))) tab = 1; // only props are new: open on them
      fillTray();
      layout();
      go(book.at, false);
      if (fresh.size && known) say(fresh.size === 1 ? 'A new sticker!' : `${fresh.size} new stickers!`); // (not on the very first visit, when all of them are)
    },
    close() { root.hidden = true; if (book) keep(); },
  };
}
