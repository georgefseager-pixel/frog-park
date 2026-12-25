// Lets the game start with no signal once it has been opened once. Every file is fetched
// fresh when the network is there; the copies kept here are only used when the phone is
// offline. Bump VERSION whenever the game changes: a new VERSION is how a phone with the
// game on its home screen learns there is an update, and the game then offers to switch.
const VERSION = 'froggy-18';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/landmarks.js',
  'js/outings.js',
  'js/pictures.js',
  'js/pretty.js',
  'js/works.js',
  'js/yearlook.js',
  'lib/three.core.min.js',
  'lib/three.module.min.js',
  'js/audio.js',
  'js/buildings.js',
  'js/camera.js',
  'js/checkup.js',
  'js/coats.js',
  'js/crowd.js',
  'js/faces.js',
  'js/frog.js',
  'js/geo.js',
  'js/goods.js',
  'js/health.js',
  'js/input.js',
  'js/life.js',
  'js/lives.js',
  'js/main.js',
  'js/map.js',
  'js/music.js',
  'js/levels.js',
  'js/title.js',
  'js/progress.js',
  'js/rabbit.js',
  'js/rabbits.js',
  'js/ragdoll.js',
  'js/render.js',
  'js/rng.js',
  'js/seasons.js',
  'js/sim.js',
  'js/social.js',
  'js/stores.js',
  'js/town.js',
  'js/ui.js',
  'js/valley.js',
  'js/valleyview.js',
  'js/water.js',
  'js/weather.js',
  'js/workshops.js',
  'js/world.js',
  'icons/apple-touch-icon.png',
  'icons/favicon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
];

// A new version downloads in the background, then waits until the player says to switch
// (or the game is next started). The very first install has nothing to wait for.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => (self.registration.active ? null : self.skipWaiting())));
});

self.addEventListener('message', (e) => {
  if (e.data === 'update') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('froggy-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Ask the server whether each file has changed, rather than trusting the browser's copy.
  const fresh = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' });
  e.respondWith(fresh.then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))));
});
