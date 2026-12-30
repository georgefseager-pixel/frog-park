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
const ART = 'door crowd home aisle ajar ours atbeds atdoor atkitchen atwall atwatch block breach cafe card caught chased chemist church closed corner dog dusk end fall farm flats fuel gear hospital hotel hurt industry landmark locked lost office paper people police pub school shed shop shout shutin siege siegeday stairs station super swap tools van atroad spare pantry bunks sickbay workshop butts post armoury talk talkday wake knock row sick party bitten leaving'.split(' '), have = [];
// Fetches them all quietly beforehand, so none turns up late
export async function warm() { if (have.length) return; for (const n of ART) { const i = new Image(); have.push(i); i.src = `art/${n}.webp`; await i.decode().catch(() => {}); } }
