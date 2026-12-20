// The story: cutscenes, picture by picture, with a line of text under each. Each picture slowly pans and
// zooms (from one spot to another), and they cross-fade. Tap to go on to the next one, or Skip.
//
// The pictures are painted story pages, ui/story/<scene>.webp (art/make_art.py story). Until a page has
// been painted, a stand-in is drawn here instead: a soft sky and ground in the scene's colours with the
// game's own icons standing in for what happens.
//
//   playStory('intro')    when a new game starts: why Rae goes to war with the frogs
//   playStory('ending')   after Jiggle Jaggle is beaten

const $ = id => document.getElementById(id);
import { iconUrl } from './icons.js';
import { view } from './screen.js';
const V = () => window.GAME_VERSION || '1';

// focus [x, y] (0..1 across the picture) and zoom (1: the picture just covers the screen), at the start and the end
export const STORIES = {
  intro: [
    { pic: 'home', text: 'Once upon a time, Rae and her rabbit friends lived in peace, in a lovely house by the pond.', from: [0.35, 0.55, 1.25], to: [0.6, 0.5, 1.05],
      sky: ['#ffe9c7', '#ffd1dc'], ground: '#c99b72', icons: [['hutch', 1180, 470, 330], ['heart', 760, 230, 120], ['heart', 905, 175, 90], ['rae-full', 520, 640, 250], ['bunny', 780, 680, 220], ['lop-face', 1010, 690, 210], ['bunny-grey', 270, 720, 190], ['bunny-brown', 1280, 800, 170], ['daisy', 120, 880, 120]] },
    { pic: 'frogs', text: 'Then the frogs came. They took all the attention, and all the cuddles, from Mum and Dad.', from: [0.62, 0.45, 1.3], to: [0.3, 0.6, 1.1],
      sky: ['#ffe9c7', '#ffc8d8'], ground: '#c99b72', icons: [['frog', 900, 470, 260], ['frog', 1150, 430, 220], ['frog', 1330, 560, 200], ['hearts', 1030, 200, 150], ['heart', 830, 210, 100], ['heart', 1260, 250, 90], ['rae-full', 330, 720, 230], ['brokenheart', 330, 470, 120]] },
    { pic: 'party', text: 'Even the other rabbits fell for their wiles, and hopped off to join them on the island in the middle of the pond for a big party.', from: [0.65, 0.4, 1.35], to: [0.4, 0.55, 1.05],
      sky: ['#3b3f78', '#ff9eb8'], ground: '#4f9fc0', icons: [['lilyring', 900, 640, 360], ['frog', 790, 470, 180], ['frogking', 950, 410, 220], ['bunny', 1090, 480, 160], ['lop-face', 680, 520, 150], ['fireworks', 900, 170, 260], ['confetti', 1180, 300, 170], ['balloons', 620, 280, 180], ['cake', 1060, 640, 130], ['lily', 300, 880, 160], ['rae-full', 200, 760, 160]] },
    { pic: 'war', text: 'Rae had no choice. She declared war: to bring back her fellow rabbits, and to defeat the frogs once and for all!', from: [0.5, 0.45, 1.4], to: [0.5, 0.5, 1.1],
      sky: ['#5b3b52', '#ff8a6b'], ground: '#7a4e3a', icons: [['rae-full', 768, 380, 330], ['map', 768, 790, 330], ['fire', 380, 330, 160], ['fire', 1160, 330, 160], ['frog', 460, 760, 110], ['skull', 1080, 780, 110]] },
    { pic: 'sword', text: 'In the kitchen drawer, she found a big sword...', from: [0.45, 0.6, 1.1], to: [0.55, 0.45, 1.35],
      sky: ['#ffe7b8', '#bfe3ff'], ground: '#d7b08a', icons: [['sword', 820, 430, 420], ['sparkle', 960, 230, 160], ['sparkle', 650, 600, 110], ['rae-full', 520, 640, 230], ['tea', 1220, 720, 140], ['cookie', 1340, 820, 110]] },
    { pic: 'basket', text: '...and on a bedside table, a basket shaped like a carrot.', from: [0.6, 0.5, 1.35], to: [0.45, 0.5, 1.1],
      sky: ['#283b6e', '#7d6bb5'], ground: '#5d4a6b', icons: [['moon', 1220, 220, 220], ['carrot', 830, 520, 380], ['lantern', 470, 420, 170], ['rae-full', 470, 720, 210], ['sword', 340, 700, 200]] },
    { pic: 'sail', text: 'And so Rae set sail, to defeat the frogs!', from: [0.3, 0.55, 1.35], to: [0.6, 0.5, 1.05],
      sky: ['#ffd59e', '#9fd8ff'], ground: '#4fa6cf', icons: [['carrot', 560, 650, 340], ['rae-full', 600, 480, 190], ['sword', 740, 390, 170], ['lilyring', 1260, 560, 200], ['frog', 1230, 470, 110], ['frog', 1330, 500, 90], ['lily', 260, 860, 150], ['lily', 1000, 880, 120]] },
  ],
  ending: [
    { pic: 'victory', text: 'The pond scum have been defeated! The rabbits are safe once more.', from: [0.36, 0.5, 1.25], to: [0.68, 0.55, 1.05],
      sky: ['#fff0b8', '#ffb8d0'], ground: '#7cc46b', icons: [['boss-jiggle', 1060, 620, 300], ['sparkle', 1060, 400, 120], ['rae-full', 560, 520, 260], ['sword', 690, 360, 190], ['wincup', 300, 300, 170], ['bunny', 330, 760, 170], ['lop-face', 760, 790, 160], ['bunny-grey', 1380, 820, 150], ['confetti', 1330, 230, 170]] },
    { pic: 'sunset', text: 'For now...', from: [0.3, 0.62, 1.15], to: [0.5, 0.55, 1.3],
      sky: ['#ff9a6b', '#7d5ba6'], ground: '#5f7fb5', icons: [['lily', 440, 760, 230], ['rae-full', 440, 640, 150], ['lily', 1100, 820, 140], ['lilyring', 1220, 600, 150]] },
    { pic: 'deep', text: 'But darker things lurk beneath these waters...', from: [0.5, 0.35, 1.05], to: [0.5, 0.6, 1.4],
      sky: ['#24485a', '#081820'], ground: '#06121a', dark: true, icons: [['eye', 640, 620, 200], ['eye', 900, 620, 200], ['tadpole', 280, 300, 120], ['tadpole', 1250, 380, 100], ['carrot', 768, 90, 160]] },
    { pic: 'celebrate', text: 'Oh well! Time to go back to the ship and celebrate!', from: [0.5, 0.55, 1.3], to: [0.5, 0.5, 1.05],
      sky: ['#bfe8ff', '#fff0b8'], ground: '#e8a45c', icons: [['rae-full', 768, 520, 260], ['sword', 900, 360, 170], ['fireworks', 380, 220, 230], ['fireworks', 1180, 200, 200], ['juice', 450, 700, 150], ['cake', 1080, 720, 160], ['bunny', 300, 820, 160], ['lop-face', 1300, 820, 160], ['bunny-ginger', 620, 830, 140], ['bunny-grey', 940, 840, 140], ['confetti', 1180, 520, 150]] },
  ],
};

const W = 1536, H = 1024;
const loadImg = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
const iconSrc = id => iconUrl(id);

// a stand-in page: a soft sky, the ground or water, some glowing dots, and the icons
async function standIn(s) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62); sky.addColorStop(0, s.sky[0]); sky.addColorStop(1, s.sky[1]);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const x = (i * 337) % W, y = (i * 191) % (H * 0.6), r = 10 + (i * 13) % 40; g.fillStyle = s.dark ? 'rgba(120,220,200,.10)' : 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = s.ground; g.beginPath(); g.moveTo(0, H * 0.62);
  for (let x = 0; x <= W; x += 64) g.lineTo(x, H * 0.62 + Math.sin(x / 140) * 14);
  g.lineTo(W, H); g.lineTo(0, H); g.fill();
  const shade = g.createLinearGradient(0, H * 0.6, 0, H); shade.addColorStop(0, 'rgba(255,255,255,.18)'); shade.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = shade; g.fillRect(0, H * 0.6, W, H * 0.4);
  const ims = await Promise.all(s.icons.map(([id]) => loadImg(iconSrc(id))));
  s.icons.forEach(([, x, y, size], i) => {
    const im = ims[i]; if (!im) return;
    g.fillStyle = 'rgba(40,20,30,.18)'; g.beginPath(); g.ellipse(x, y + size * 0.46, size * 0.36, size * 0.08, 0, 0, 7); g.fill();
    g.drawImage(im, x - size / 2, y - size / 2, size, size);
  });
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, s.dark ? 'rgba(0,0,0,.6)' : 'rgba(60,20,40,.3)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c.toDataURL('image/jpeg', 0.9);
}
// the page's picture: { src, w, h }. On a screen held upright the tall painting (<pic>-tall.webp), else the
// wide one; whichever there is; and if neither has been painted yet, the stand-in.
export const tallScreen = () => true;   // (only the tall paintings were made: on a wide screen they're shown whole, see place)
const pageCache = new Map();
function pagePic(s) {
  const tall = tallScreen(), key = s.pic + (tall ? '-tall' : '');
  if (!pageCache.has(key)) {
    const names = tall ? [s.pic + '-tall', s.pic] : [s.pic, s.pic + '-tall'];
    pageCache.set(key, (async () => {
      for (const n of names) { const im = await loadImg(`ui/story/${n}.webp?v=${V()}`); if (im) return { src: im.src, w: im.naturalWidth, h: im.naturalHeight, tall: im.naturalHeight > im.naturalWidth }; }
      return { src: await standIn(s), w: W, h: H, tall: false };
    })());
  }
  return pageCache.get(key);
}
export function preloadStory(name) { for (const s of STORIES[name] || []) pagePic(s); }

// where a picture (pw x ph) sits for focus f = [x, y, zoom]: covering the screen, the focus as near the middle
// as it can be. A tall painting on a wide screen is shown whole instead (as tall as the screen, in the
// middle, a soft blurred copy of it filling the sides: index.html #story .back), not cut to a thin strip.
function place(el, f, pw, ph) {
  const sw = view.w, sh = view.h, whole = ph > pw && sw > sh;
  const k = (whole ? sh / ph : Math.max(sw / pw, sh / ph)) * f[2], w = pw * k, h = ph * k;
  const x = whole ? sw / 2 - w / 2 : Math.min(0, Math.max(sw - w, sw / 2 - f[0] * w)), y = Math.min(0, Math.max(sh - h, sh / 2 - f[1] * h));
  el.style.width = pw + 'px'; el.style.height = ph + 'px';
  el.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
}
// a tall page's pan and zoom: its own (s.tall), or a slow push in, drifting up from the words
const TALL_MOVE = { from: [0.5, 0.42, 1.12], to: [0.5, 0.36, 1.0] };
const ease = t => t * t * (3 - 2 * t);

let playing = null;
export const storyPlaying = () => !!playing;
// plays a story; resolves when it's over (or skipped)
export function playStory(name, sfx) {
  const pages = STORIES[name]; if (!pages) return Promise.resolve();
  const box = $('story'), text = $('storytext'), skip = $('storyskip'), layers = [...box.querySelectorAll('.page')];
  return new Promise(done => {
    let i = -1, t = 0, dur = 0, live = 0, raf = 0, last = performance.now(), busy = false, pic = null, move = null;
    const end = () => { cancelAnimationFrame(raf); box.classList.remove('on'); box.onclick = null; skip.onclick = null; playing = null; setTimeout(() => { box.style.display = 'none'; }, 400); done(); };
    const next = async () => {
      if (busy) return; busy = true;
      i++; if (i >= pages.length) { busy = false; return end(); }
      const s = pages[i]; pic = await pagePic(s); move = pic.tall ? (s.tall || TALL_MOVE) : s;
      if (pages[i + 1]) pagePic(pages[i + 1]);   // (the next one, ready)
      live = 1 - live; const L = layers[live], O = layers[1 - live];
      L.style.backgroundImage = `url("${pic.src}")`; place(L, move.from, pic.w, pic.h);
      box.querySelector('.back').style.backgroundImage = `url("${pic.src}")`; L.style.opacity = 1; O.style.opacity = 0;
      text.classList.remove('show'); void text.offsetWidth; text.textContent = s.text; text.classList.add('show');
      dur = 3.2 + s.text.length * 0.045; t = 0; busy = false;
      if (sfx) sfx();
    };
    const step = now => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = pages[i]; if (!s || busy) return;
      t += dt; const k = ease(Math.min(1, t / (dur + 0.8)));
      place(layers[live], move.from.map((a, j) => a + (move.to[j] - a) * k), pic.w, pic.h);
      if (t >= dur) next();
    };
    playing = { name };
    box.style.display = 'block'; requestAnimationFrame(() => box.classList.add('on'));
    box.onclick = e => { if (e.target !== skip) next(); };
    skip.onclick = e => { e.stopPropagation(); end(); };
    next().then(() => { last = performance.now(); raf = requestAnimationFrame(step); });
  });
}
