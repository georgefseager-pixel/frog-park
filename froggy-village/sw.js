// Lets the game start with no signal once it has been opened once. Every file is fetched
// fresh when the network is there, so an update shows up on the next visit; the copies
// kept here are only used when the phone is offline. Bump VERSION when files are added.
const VERSION = 'froggy-12';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'lib/three.core.min.js',
  'lib/three.module.min.js',
  'js/audio.js',
  'js/buildings.js',
  'js/camera.js',
  'js/coats.js',
  'js/faces.js',
  'js/frog.js',
  'js/geo.js',
  'js/health.js',
  'js/input.js',
  'js/life.js',
  'js/lives.js',
  'js/main.js',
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
  'js/town.js',
  'js/ui.js',
  'js/weather.js',
  'js/world.js',
  'icons/apple-touch-icon.png',
  'icons/favicon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('froggy-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))));
});
