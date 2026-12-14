// Service worker: keeps a copy of the game on the phone so it opens instantly
// and plays with no signal. Each release has its own cache, filled whole
// from the network when it installs, so a phone never mixes files from two
// versions. A new release (a new CACHE name) downloads in the background and
// then waits: the game offers it ("A new version is ready"), and only when
// the player says yes does it take over, the page reloads, and the old copy
// is thrown away. The very first install takes over at once.
const CACHE = "godsworn-v47";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css", "art/plates/title.webp", "art/logo.webp", "art/crests/etched.webp",
  "art/crests/halloran.webp", "art/crests/ashgrave.webp", "art/crests/morrow.webp", "art/crests/thornwick.webp", "art/crests/corvane.webp", "art/crests/aurel.webp", "art/crests/pell.webp", "art/crests/rook.webp",
  "lib/three.min.js", "lib/gltf-loader.js", "js/models.js", "art/models/odile.glb", "js/character.js", "js/core.js", "js/fx.js", "js/music.js", "js/input.js", "js/build.js",
  "js/world.js", "js/quad.js", "js/interiors.js", "js/sky.js", "js/weather.js", "js/crows.js", "js/anim.js", "js/player.js",
  "js/cast.js", "js/faces.js", "js/roster.js", "js/voices.js", "js/lines.js", "js/bonds.js", "js/blood.js", "js/schedule.js", "js/people.js", "js/staff.js", "js/say.js", "js/mine.js", "js/idle.js", "js/talk.js", "js/hearts.js", "js/director.js", "js/events.js", "js/schemes.js", "js/accidents.js", "js/prologue.js", "js/year.js", "js/create.js",
  "js/journal.js", "js/games.js", "js/day.js", "js/seat.js", "js/who.js", "js/court.js", "js/now.js", "js/plates.js", "js/ui.js", "js/tutor.js", "js/main.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-192.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/favicon-64.png",
];
self.addEventListener("install", e => {
  // straight from the network, past the browser's own cache, so the new copy is all new
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => {
    if (!self.registration.active) return self.skipWaiting();      // nothing older running: no need to ask
  }));
});
// the game says yes to the new version
self.addEventListener("message", e => { if (e.data === "update") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(e.request, { ignoreSearch: true }).then(cached => {
    if (cached) return cached;
    return fetch(e.request).then(res => {
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    });
  })));
});
