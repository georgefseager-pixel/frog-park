// Changes only what's different on a panel, and leaves the rest of it alone. Rebuilding one drops its pictures for a moment, which shows as a black flicker on a phone
const id = n => n.nodeType === 1 ? n.dataset.key || n.dataset.person || n.dataset.room || n.dataset.who || n.id : '', same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && id(a) === id(b);
function merge(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; } if (a.isEqualNode(b) || 'still' in a.dataset) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name); for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value); kids(a, b);
}
function kids(a, b) {
  const next = [...b.childNodes], want = new Set(next.map(id)); for (const n of [...a.childNodes]) if (id(n) && !want.has(id(n))) n.remove();        // gone first, so what's staying doesn't have to be moved
  let x = a.firstChild; for (const y of next) {
    if (x && !same(x, y) && id(y)) { let n = x; while (n && !same(n, y)) n = n.nextSibling; if (n) { a.insertBefore(n, x); x = n; } }
    if (!x) a.append(y); else if (same(x, y)) { const n = x.nextSibling; merge(x, y); x = n; } else a.insertBefore(y, x);
  }
  while (x) { const n = x.nextSibling; x.remove(); x = n; }
}
export function patch(el, html) { const t = document.createElement('template'); t.innerHTML = html; kids(el, t.content); return el; }

// A picture filling whatever it's put in. Drawn along with everything round it, never a moment later
// Not painted yet. Until they are, whatever wants one does without: no empty box and nothing broken. Take a name out once its picture's in web/pics, and put it in sw.js
const SOON = 'robbers upstairs lying envoy raidnight campgate campday campnight handover captive painted rivals runaway smoke league'.split(' ').filter(Boolean); export const painted = name => !SOON.includes(name);
// The ones painted out of doors in daylight. After dark there's a shadow drawn over the top of them (`body.night`, style.css), and nothing's done to the picture itself
const DAYLIT = new Set('street crowd few block van people shout caught shutin closed looking lurk lamppost park woods graves dogs hunthome queue standoff garden grown2 grown3 cart handsup swap fall stuck snares lost coat heap haul'.split(' '));
export const pic = name => painted(name) ? `<img class="art" src="pics/${name}.webp" alt="" decoding="sync" draggable="false">${DAYLIT.has(name) ? '<i class="late"></i>' : ''}` : '';
const ART = 'home flats super hospital office pub corner cafe chemist tools fuel police gear school church industry station farm shop landmark shed hotel atbeds atdoor atkitchen atwall atwatch spare bunks sickbay workshop butts pantry post armoury ours closed crowd chased block van fall shout dusk street people swap dog locked aisle stairs ajar siege siegeday door breach caught shutin knock lurk decoy shut hurt bitten sick lost wake row fight party dinner talk talkday leaving turned photo bonfire paper end coat knockday bolt lockup chair calling lamppost backyard boxroom music bedside few garden wash homes canteen remember cells classroom local meeting market radioroom arcade cinema library brewery growroom hens forge musicroom boxinggym sewing bikes lab railway broadcast butcher smokehouse snares archery kennels f-arcade f-cinema f-library f-brewery f-growroom f-hens f-forge f-musicroom f-boxinggym f-sewing f-bikes f-lab f-railway f-broadcast f-archery f-kennels stuck grown1 grown2 grown3 grown4 park woods graves cart handsup looking league queue standoff upstairs robbers lying envoy raidnight campgate campday campnight smoke handover captive painted rivals runaway overtop blaze heap haul g-pigeon g-rabbit g-goose g-muntjac g-deer hunthome dogs'.split(' '), THINGS = 'food water medicine materials fuel ammo pack crowbar vest radio box scrap dog'.split(' '), have = [];
const fetch_ = async src => { if (have.some(i => i.src.endsWith(src))) return; const i = new Image(); have.push(i); i.src = src; await i.decode().catch(() => {}); };
// Fetches them all quietly beforehand, so none turns up late. `names` are the people in the house: their big pictures, as they are and as they might be
export async function warm(names = []) { for (const n of names) for (const e of ['', '-h']) await fetch_(`pics/people/big/${n.toLowerCase()}${e}.webp`); if (warm.done) return; warm.done = true; for (const n of ART.filter(painted)) await fetch_(`pics/${n}.webp`); for (const n of THINGS) await fetch_(`pics/things/${n}.webp`); }
