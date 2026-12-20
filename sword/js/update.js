// "A new version is ready" prompt.
//
// A game saved to the Home Screen can sit in memory for days and come back without loading again, so
// it never sees a new publish. tools/stamp.py writes version.json next to index.html on every publish;
// this asks for it (never from the cache) when the game opens, whenever it comes back to the front, and
// every few minutes. If it names a later version, a card offers Update now. It waits until you're on the
// menu or the ship, so a run in progress is never cut short. Update now loads the page again at a new
// address (?v=<version>) so no old copy of index.html can be used.

export function watchUpdates(busy) {
  const mine = window.GAME_VERSION;
  if (!mine || location.protocol === 'file:') return;
  let found = null, snoozed = false;

  const card = document.createElement('div');
  card.id = 'update';
  card.innerHTML = `<img src="ui/app/icon-192.png" alt="">
    <div class="ut"><b>Update ready!</b><span>New things for Rae to find.</span></div>
    <button class="go">Update now</button><button class="later" aria-label="Later">✕</button>`;
  document.body.appendChild(card);
  card.querySelector('.go').onclick = () => {
    card.querySelector('.go').textContent = 'Updating…';
    const q = new URLSearchParams(location.search); q.set('v', found);
    location.replace(location.pathname + '?' + q);
  };
  card.querySelector('.later').onclick = () => { snoozed = true; card.classList.remove('show'); };

  async function check() {
    if (found) return;
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = String((await r.json()).version || '');
      if (v > mine) found = v;   // versions are dates (YYYYMMDD-HHMM), so later ones sort higher
    } catch { /* offline: try again later */ }
  }
  setTimeout(check, 2500);
  setInterval(check, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { snoozed = false; check(); }
  });
  setInterval(() => {
    card.classList.toggle('show', !!found && !snoozed && !busy());
  }, 700);
}
