// Keeps the game working offline. Map files never change within a numbered folder, so once fetched they're kept.
// Everything else is fetched fresh when there's signal, and falls back to the last copy when there isn't.
const SHELL = 'dead-reckoning-shell', MAP = 'dead-reckoning-map-1';
const FILES = ['./', 'style.css', 'js/main.js', 'js/map.js', 'js/save.js', 'js/building.js', 'js/kinds.js', 'js/geo.js', 'js/search.js', 'js/net.js',
  'lib/maplibre-gl.mjs', 'lib/maplibre-gl-worker.mjs', 'lib/maplibre-gl.css', 'manifest.webmanifest', 'icons/icon-192.png',
  ...['cabin-latin-400', 'cabin-latin-700', 'cabin-latin-ext-400', 'cabin-latin-ext-700', 'cabin-condensed-latin-600', 'cabin-condensed-latin-700', 'cabin-condensed-latin-ext-600',
    'cabin-condensed-latin-ext-700', 'shantell-sans-latin-700', 'shantell-sans-latin-ext-700'].map(f => `fonts/${f}-normal.woff2`),
  'map/1/labels.json.gz', 'map/1/search-2.json.gz', 'map/1/postcodes.json.gz'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all(FILES.map(f => (f.startsWith('map/') ? fetch(f).then(r => r.ok && caches.open(MAP).then(c => c.put(f, r))) : caches.open(SHELL).then(c => c.add(new Request(f, { cache: 'no-cache' })))).catch(() => {})))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dead-reckoning-') && n !== SHELL && n !== MAP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  if (u.pathname.includes('/map/')) {
    e.respondWith(caches.open(MAP).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else {
    e.respondWith(fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then(r => { if (r.ok) { const k = r.clone(); caches.open(SHELL).then(c => c.put(e.request, k)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
  }
});
