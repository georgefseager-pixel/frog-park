// What's kept on the phone. Always read through load(), so old saves can be brought up to date in one place.
const KEY = 'dead-reckoning', NEW = { v: 3, base: null, view: null, met: false, game: null, best: 0, mute: false };
let data = null;

function upgrade(d) {
  if (!d || typeof d !== 'object' || !d.v) return null;
  if (d.v === 1) d = { ...d, v: 2, game: null, best: 0 };              // a base picked before there was a game: kept, ready to start in
  if (d.v === 2) d = { ...d, v: 3, game: d.game && { walls: [], held: [], zone: null, dead: null, ...d.game } };      // games begun before there was any ground to hold
  return d.v === 3 ? { ...NEW, ...d } : null;
}

export function load() {
  if (data) return data;
  try { data = upgrade(JSON.parse(localStorage.getItem(KEY))); } catch { data = null; }
  return data ||= { ...NEW };
}

// Returns false if the phone wouldn't keep it (private browsing, or full).
export function save(change) {
  Object.assign(load(), change);
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

// Phones can clear a website's storage, so a game can be taken out as a file and put back.
export async function exportSave(name) {
  const file = new File([JSON.stringify(load())], name, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'Saved to your downloads.';
}
// true if a game was loaded, false if the file wasn't one, null if nothing was chosen
export const importSave = () => new Promise(done => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i);
  i.oncancel = () => { i.remove(); done(null); };
  i.onchange = async () => { i.remove(); try { const d = upgrade(JSON.parse(await i.files[0].text())); if (!d || !d.game?.people?.length || !d.game.base?.id || !Array.isArray(d.game.runs)) return done(false); data = d; done(save({})); } catch { done(false); } };
  i.click();
});
