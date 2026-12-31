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
export const pic = name => `<img class="art" src="art/${name}.webp" alt="" decoding="sync" draggable="false">`;
const ART = 'door crowd home aisle ajar ours atbeds atdoor atkitchen atwall atwatch block breach cafe card caught chased chemist church closed corner dog dusk end fall farm flats fuel gear hospital hotel hurt industry landmark locked lost office paper people police pub school shed shop shout shutin siege siegeday stairs station super swap tools van atroad spare pantry bunks sickbay workshop butts post armoury talk talkday wake knock row sick party bitten leaving'.split(' '), THINGS = 'food water medicine materials fuel ammo pack crowbar vest radio box scrap dog'.split(' '), have = [];
const fetch_ = async src => { if (have.some(i => i.src.endsWith(src))) return; const i = new Image(); have.push(i); i.src = src; await i.decode().catch(() => {}); };
// Fetches them all quietly beforehand, so none turns up late. `names` are the people in the house: their big pictures, as they are and as they might be
export async function warm(names = []) { for (const n of names) for (const e of ['', '-h']) await fetch_(`art/people/big/${n.toLowerCase()}${e}.webp`); if (warm.done) return; warm.done = true; for (const n of ART) await fetch_(`art/${n}.webp`); for (const n of THINGS) await fetch_(`art/things/${n}.webp`); }
