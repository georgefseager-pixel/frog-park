// Service worker: keeps a copy of the game on the phone so it opens instantly
// and plays with no signal. It answers from the copy first and quietly
// fetches a fresh one in the background, so an update shows up the next
// time the game is opened.
const CACHE = "godsworn-v4";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "lib/three.min.js", "js/character.js", "js/core.js", "js/input.js", "js/build.js",
  "js/world.js", "js/quad.js", "js/interiors.js", "js/sky.js", "js/anim.js", "js/player.js",
  "js/cast.js", "js/lines.js", "js/bonds.js", "js/schedule.js", "js/people.js", "js/staff.js", "js/talk.js",
  "js/journal.js", "js/games.js", "js/day.js", "js/ui.js", "js/main.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
