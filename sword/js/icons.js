// Every icon, from one picture. tools/stamp.py packs all of ui/*.png into ui/icons.webp (128px each,
// 16 to a row, in the order of window.ICONS). The game fetches that one file while it loads (one
// request instead of two hundred, so on a slow phone connection the icons are all here before the
// menu shows), cuts it into little pictures, and hands out their addresses. Until it's in, or if it
// can't be fetched, each icon falls back to its own file in ui/.
const V = window.ART_VERSION || window.GAME_VERSION || '';
const COLS = 16, S = 128;
const urls = {}, canvases = {};
let loading = null;

export const iconUrl = id => urls[id] || `ui/${id}.png?v=${V}`;
export const iconCanvas = id => canvases[id] || null;

export function loadIcons() {
  if (loading) return loading;
  const names = window.ICONS || [];
  loading = new Promise(done => {
    if (!names.length) return done(false);
    const sheet = new Image();
    sheet.onerror = () => done(false);
    sheet.onload = () => {
      const jobs = names.map((id, i) => new Promise(ok => {
        const c = document.createElement('canvas'); c.width = c.height = S;
        c.getContext('2d').drawImage(sheet, (i % COLS) * S, Math.floor(i / COLS) * S, S, S, 0, 0, S, S);
        canvases[id] = c;
        c.toBlob(b => { if (b) urls[id] = URL.createObjectURL(b); ok(); }, 'image/png');
      }));
      Promise.all(jobs).then(() => done(true));
    };
    sheet.src = `ui/icons.webp?v=${V}`;
  });
  return loading;
}
