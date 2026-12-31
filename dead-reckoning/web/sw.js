// Keeps the game working offline. Map files never change within a numbered folder, so once fetched they're kept.
// Everything else is fetched fresh when there's signal, and falls back to the last copy when there isn't.
const SHELL = 'dead-reckoning-shell', MAP = 'dead-reckoning-map-1';
const FILES = ['./', 'style.css', 'js/main.js', 'js/map.js', 'js/save.js', 'js/building.js', 'js/kinds.js', 'js/geo.js', 'js/search.js', 'js/net.js', 'js/streets.js', 'js/crowd.js', 'js/ground.js', 'js/tiles.js', 'js/city.js', 'js/citywork.js', 'lib/earcut.js', 'js/sound.js', 'js/game/hold.js', 'js/game/jobs.js', 'js/game/dead.js', 'js/game/strays.js', 'js/game/nerve.js', 'js/game/morale.js', 'js/game/ui.js', 'js/game/sim.js', 'js/game/trouble.js', 'js/game/stock.js', 'js/game/people.js', 'js/game/scraps.js', 'js/game/face.js', 'js/scrawl.js', 'js/plan.js', 'js/pinch.js', 'js/patch.js', 'js/game/raid.js', 'js/game/rooms.js', 'js/game/inside.js', 'js/game/voices.js', 'js/game/errand.js', 'js/game/matter.js', 'js/game/house.js', 'js/game/stage.js', 'js/game/drama.js', 'js/game/looks.js', 'js/game/lives.js', 'js/game/tales.js',
  'lib/maplibre-gl.mjs', 'lib/maplibre-gl-worker.mjs', 'lib/maplibre-gl.css', 'manifest.webmanifest', 'icons/icon-192.png',
  ...['barlow-latin-400', 'barlow-latin-500', 'barlow-latin-600', 'barlow-latin-ext-400', 'barlow-latin-ext-600', 'barlow-semi-condensed-latin-600', 'newsreader-latin-400', 'newsreader-latin-500', 'newsreader-latin-ext-400'].map(f => `fonts/${f}-normal.woff2`),
  ...'aisle ajar armoury atbeds atdoor atkitchen atwall atwatch backyard bedside bitten block bolt bonfire boxroom breach bunks butts cafe calling caught chair chased chemist church closed coat corner crowd decoy dinner dog door dusk end fall farm few fight flats fuel gear home hospital hotel hurt industry knock knockday lamppost landmark leaving locked lockup lost lurk music office ours pantry paper party people photo police post pub row school shed shop shout shut shutin sick sickbay siege siegeday spare stairs station super swap talk talkday title tools turned van wake workshop'.split(' ').map(f => `pics/${f}.webp`),
  ...['food', 'water', 'medicine', 'materials', 'fuel', 'ammo', 'pack', 'crowbar', 'vest', 'radio', 'box', 'scrap', 'dog'].flatMap(f => [`pics/things/${f}.webp`, `pics/things/cut/${f}.webp`]),
  ...'carol siobhan moira eilidh pauline hannah bea denise joe ken gary callum patrick terry neil colin derek ray magda rosa ilona tomasz luca stefan jan amara ngozi shanice ifeoma grace kwame winston femi marlon kofi chidi priya sunita meena raj vikram anil leila fatima ayesha zainab noor yusuf omar ali emre mei thuy linh wei minh huy jun'.split(' ').flatMap(n => [n, n + '-h', n + '-t']).map(f => `pics/people/${f}.webp`),
  'map/1/labels.json.gz', 'map/1/search-2.json.gz', 'map/1/postcodes.json.gz', 'map/1/crowd-1.json.gz'];
const looked = new Set();
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all(FILES.map(f => (f.startsWith('map/') ? fetch(f).then(r => r.ok && caches.open(MAP).then(c => c.put(f, r))) : caches.open(SHELL).then(c => c.add(new Request(f, { cache: 'no-cache' })))).catch(() => {})))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dead-reckoning-') && n !== SHELL && n !== MAP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  if (u.pathname.includes('/map/')) {
    e.respondWith(caches.open(MAP).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else if (/\/(pics|fonts|icons)\//.test(u.pathname)) {       // straight off the phone, then looked at again once in case it's changed
    const fresh = () => fetch(new Request(e.request, { cache: 'no-cache' })).then(r => { if (r.ok) { const k = r.clone(); caches.open(SHELL).then(c => c.put(e.request, k)); } return r; });
    e.respondWith(caches.match(e.request).then(r => { if (!r) return fresh(); if (!looked.has(u.pathname)) { looked.add(u.pathname); e.waitUntil(fresh().catch(() => {})); } return r; }));
  } else {
    e.respondWith(fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then(r => { if (r.ok) { const k = r.clone(); caches.open(SHELL).then(c => c.put(e.request, k)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
  }
});
