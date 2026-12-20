// Hearts, items, map, banners and the menus.
import { ITEM, ITEMS, SYNERGIES } from './items.js';
import { save, slotInfo, deleteSlot, SLOTS } from './save.js';

const $ = id => document.getElementById(id);
// every icon is a little picture in ui/ (cut from the icon sheets made by art/make_art.py), all packed
// into one sheet the game fetches while it loads (js/icons.js)
import { iconUrl, loadIcons } from './icons.js';
import { view, onView } from './screen.js';
export { iconUrl };
export const icon = (id, cls = 'ic') => `<img class="${cls}" src="${iconUrl(id)}" alt="">`;
const pics = {};
const pic = id => pics[id] || (pics[id] = Object.assign(new Image(), { src: iconUrl(id) }));

// If the icon sheet couldn't be fetched: fetch every icon on its own instead (quietly, a few at a time),
// so none is still loading the first time it's shown: in a banner, a shop, or over an item on its pedestal.
export async function preloadIcons() {
  if (await loadIcons()) return;
  const list = (window.ICONS || []).slice();
  const next = () => { const id = list.shift(); if (!id) return; const im = pic(id); if (im.complete) next(); else { im.onload = im.onerror = next; } };
  for (let i = 0; i < 6; i++) next();
}

export function createHud() {
  const hud = {};
  let lastHearts = '', lastHp = null;
  // Rae's faces for hearts: the one lost shakes (and the row with it), one gained bounces in, and on the
  // last heart it beats (with a soft pink glow round the screen)
  hud.hearts = (hp, max) => {
    const k = hp + '/' + max; if (k === lastHearts) return; lastHearts = k;
    const was = lastHp; lastHp = hp;
    let h = '';
    for (let i = 0; i < max / 2; i++) {
      const lo = i * 2, cls = was === null ? '' : hp < was && was > lo && hp <= lo + 1 ? ' lost' : hp > was && hp > lo && was <= lo + 1 ? ' gain' : '';
      h += icon('rae-' + (hp >= lo + 2 ? 'full' : hp >= lo + 1 ? 'half' : 'empty'), 'face' + (cls || (hp > 0 && hp <= 2 && i === 0 ? ' beat' : '')));
    }
    $('hearts').innerHTML = h;
    if (was !== null && hp < was) { const el = $('hearts'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    $('low').classList.toggle('on', hp > 0 && hp <= 2 && max > 2);
  };
  // the items she's carrying: one row of the newest (tap for the whole list), and how many more
  let lastCount = null;
  hud.items = (owned, temp) => {
    const grew = lastCount !== null && owned.length + (temp ? 1 : 0) > lastCount; lastCount = owned.length + (temp ? 1 : 0);
    hud.owned = owned; hud.temp = temp;
    const all = temp ? [...owned, temp] : owned, cap = Math.max(4, Math.floor(Math.min(view.w * 0.6, 420) / 32)), more = all.length > cap ? all.length - (cap - 1) : 0;
    const show = more ? all.slice(-(cap - 1)) : all;
    $('items').innerHTML = (more ? `<span class="more">+${more}</span>` : '') + show.map((id, i) => `<span class="${id === temp && temp ? 'temp' : ''}${grew && i === show.length - 1 ? ' new' : ''}">${icon(id)}</span>`).join('');
  };
  onView(() => { if (hud.owned) hud.items(hud.owned, hud.temp); });
  // carrots: money kept between runs
  // and keys, for this run only (locked treasure rooms, chests)
  // (on the ship: carrots and rabbits saved)
  // (and the trinket she's wearing, and on the ship the drink waiting for the next run)
  let carrotN = 0, keyN = 0, coinN = 0, rabbitN = 0, mode = 'run', gear = [];
  const pill = pop => {
    const el = $('carrots'); el.innerHTML = `<span>${icon('carrots')}<b>${carrotN}</b></span>` + (mode === 'ship' ? `<span>${icon('bunny')}<b>${rabbitN}</b></span>` : `<span>${icon('key')}<b>${keyN}</b></span><span>${icon('coin')}<b>${coinN}</b></span>`)
      + (gear.length ? `<span class="gear">${gear.map(g => icon(g)).join('')}</span>` : ''); el.className = 'on' + (mode === 'ship' ? ' ship' : '');
    if (pop) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  };
  hud.carrots = (n, pop) => { carrotN = n; pill(pop); };
  hud.keys = (n, pop) => { keyN = n; pill(pop); };
  hud.coins = (n, pop) => { coinN = n; pill(pop); };   // coins: spent in Pip's shop, this run only
  hud.rabbits = (n, pop) => { rabbitN = n; pill(pop); };
  hud.mode = m => { mode = m; pill(); };
  hud.gear = (trinkets, drinks) => { gear = [...[].concat(trinkets || []), ...(mode === 'ship' ? [].concat(drinks || []) : [])].filter(Boolean); pill(); };

  // A shop or the Notice Board: a list of rows (icon, name, what it does, a tag, a button with a price).
  // build() makes the list; it's made again after every button press. The game waits while it's open.
  hud.open = false;
  hud.panel = build => {
    const draw = () => {
      const P = build();
      $('shophead').innerHTML = icon(P.icon, 'big') + `<div><h1>${P.title}</h1><p>${P.sub || ''}</p></div>`;
      $('shopbody').innerHTML = P.rows.map((r, i) => `<div class="row${r.dim ? ' dim' : ''}"><em>${icon(r.icon)}</em><div><b>${r.name}</b>${r.tag ? ` <i>${r.tag}</i>` : ''}<br>${r.desc}</div>`
        + (r.btn ? `<button data-i="${i}" ${r.btn.disabled ? 'disabled' : ''}>${r.btn.label}${r.btn.price !== undefined ? `<span>${icon(r.btn.unit || 'carrots')}${r.btn.price}</span>` : ''}</button>` : '') + '</div>').join('')
        + (P.foot ? `<p class="foot">${P.foot}</p>` : '');
      $('shopcarrots').innerHTML = `${icon('carrots')}<b>${save.carrots}</b>`;
      $('shopbody').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const r = P.rows[+b.dataset.i]; if (r.btn && !r.btn.disabled) { r.btn.on(); draw(); } }));
    };
    draw(); hud.open = true; $('shop').style.display = 'flex';
  };
  hud.closePanel = () => { hud.open = false; $('shop').style.display = 'none'; };
  $('closeshop').addEventListener('click', () => hud.closePanel());
  $('shop').addEventListener('click', e => { if (e.target.id === 'shop') hud.closePanel(); });
  addEventListener('keydown', e => { if (hud.open && (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); hud.closePanel(); } });
  // the main menu's save slots: each game's rabbits, carrots, furthest floor, boss items and wins (or New game).
  // pick(n) plays slot n. Delete asks twice.
  hud.title = pick => {
    const all = ITEMS.filter(i => i.boss);
    $('slots').innerHTML = Array.from({ length: SLOTS }, (_, k) => {
      const n = k + 1, s = slotInfo(n);
      if (!s) return `<div class="slot empty"><button class="go" data-n="${n}">${icon('bunny')}<div><b>Game ${n}</b><small>New game</small></div></button></div>`;
      const got = all.filter(i => s.unlocked.includes(i.id)).length;
      return `<div class="slot"><button class="go" data-n="${n}">${icon('rae-full')}<div><b>Game ${n}</b><small>`
        + `<span>${icon('bunny')}${s.rescued.length}</span><span>${icon('carrots')}${s.carrots}</span><span>${icon('map')}floor ${Math.max(1, s.stats.maxFloor || 1)}</span>`
        + `<span>${icon('sparkle')}${got}/${all.length}</span>` + (s.stats.wins ? `<span>${icon('wincup')}${s.stats.wins}</span>` : '')
        + `</small></div></button><button class="del" data-n="${n}" aria-label="Delete game ${n}">✕</button></div>`;
    }).join('');
    $('slots').querySelectorAll('.go').forEach(b => b.addEventListener('click', () => pick(+b.dataset.n)));
    $('slots').querySelectorAll('.del').forEach(b => b.addEventListener('click', () => {
      if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Delete?'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.textContent = '✕'; } }, 3000); return; }
      deleteSlot(+b.dataset.n); hud.title(pick);
    }));
  };

  // banners queue up so a synergy shows after the item that caused it
  const queue = []; let showing = 0;
  hud.banner = (title, sub, secs = 2.5, special = false, ic = null) => { queue.push({ title, sub, secs, special, ic }); };
  hud.tick = dt => {
    showing -= dt;
    // (a banner waits a moment for its picture, so it never pops up with a blank space)
    if (showing <= 0 && queue.length && queue[0].ic && !pic(queue[0].ic).complete && (queue[0].wait = (queue[0].wait || 0) + dt) < 0.5) return;
    if (showing <= 0 && queue.length) {
      const b = queue.shift(), el = $('banner');
      el.innerHTML = (b.ic ? icon(b.ic, 'bic') : '') + `<div><b>${b.title}</b><span>${b.sub || ''}</span></div>`;
      el.className = 'show' + (b.special ? ' special' : '') + (b.ic ? ' withic' : '') + (b.title.length > 18 ? ' long' : ''); showing = b.secs;
      if (queue.length) showing = Math.min(showing, b.special ? 3 : 1.6);   // an unlock or synergy stays up long enough to read
    } else if (showing <= 0) $('banner').className = '';
  };
  let bossName = '';
  // a boss's entrance (js/game.js startIntro): 'on' (bars in), 'named' (its name card), 'out', 'off'
  hud.intro = (stage, T) => {
    const el = $('intro');
    if (T) { $('introname').textContent = T.name; $('introtitle').textContent = T.title || 'Boss'; }
    if (stage === 'on') { el.className = 'on'; document.body.classList.add('intro'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show'))); }
    else if (stage === 'named') el.classList.add('named');
    else if (stage === 'out') { el.classList.remove('show'); el.classList.add('out'); }
    else { el.className = ''; document.body.classList.remove('intro'); }
  };
  hud.boss = (name, frac, ic = 'boss') => {
    const el = $('boss');
    if (!name) { el.style.display = 'none'; bossName = ''; hud.bossF = -1; $('bosslag').style.width = '100%'; return; }
    if (name !== bossName) { bossName = name; $('bossname').textContent = name; $('bossic').src = iconUrl(ic); }
    const f = Math.max(0, Math.min(1, frac)), fill = $('bossfill'), lag = $('bosslag');
    if (el.style.display === 'flex' && f === hud.bossF) return;
    el.style.display = 'flex'; hud.bossF = f;
    fill.style.width = (f * 100) + '%';
    if (parseFloat(lag.style.width || 100) < f * 100) lag.style.width = (f * 100) + '%';
    clearTimeout(hud.lagT); hud.lagT = setTimeout(() => { lag.style.width = (f * 100) + '%'; }, 350);
    el.classList.toggle('low', f < 0.3);
  };
  hud.fade = on => { $('fade').className = on ? 'on' : ''; };
  hud.hurt = () => { const el = $('hurt'); el.className = ''; void el.offsetWidth; el.className = 'on'; };

  hud.map = (floor, cur) => {
    const c = $('map'), g = c.getContext('2d'); c.className = 'on';
    if (cur.type === 'ship') { c.className = ''; return; }   // no map on the ship
    const rooms = [...floor.rooms.values()].filter(r => r.seen);
    const dpr = Math.min(devicePixelRatio || 1, 2); c.width = c.height = 96 * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, 96, 96);
    const cw = 15, ch = 11;
    const box = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
    for (const r of rooms) {
      const x = 48 + (r.gx - cur.gx) * (cw + 3) - cw / 2, y = 48 + (r.gy - cur.gy) * (ch + 3) - ch / 2;
      if (x < -cw || y < -ch || x > 96 || y > 96) continue;
      box(x, y, cw, ch, 4);
      g.fillStyle = r === cur ? '#ff8db0' : r.visited ? '#f3e3c3' : '#b8d9a6'; g.fill();
      g.lineWidth = 2; g.strokeStyle = '#5a3a2e'; g.stroke();
      const ic = r.type === 'boss' ? r.icon || 'boss' : r.type === 'item' ? (r.locked ? 'padlock' : 'chest') : r.type === 'shop' ? (r.locked ? 'padlock' : r.lab ? 'lab' : 'stall') : r.type === 'rabbit' ? (r.freed ? 'cage-open' : 'cage') : null;
      if (ic && pic(ic).complete && pic(ic).naturalWidth) g.drawImage(pic(ic), x + cw / 2 - 8, y + ch / 2 - 8, 16, 16);
    }
    for (const k of ['boss', 'chest', 'padlock', 'cage', 'cage-open', 'stall', 'lab', ...rooms.map(r => r.icon).filter(Boolean)]) if (!pic(k).complete && !pic(k).onload) pic(k).onload = () => hud.map(floor, cur);
  };

  hud.showItems = () => {
    const owned = hud.temp ? [...(hud.owned || []), hud.temp] : hud.owned || [];
    const syn = SYNERGIES.filter(s => s.needs.every(n => owned.includes(n)));
    $('listbody').innerHTML = (owned.length ? owned.map(id => `<p><em>${icon(id)}</em><b>${ITEM[id].name}</b>${id === hud.temp ? ' <i>(cracker, this room only)</i>' : ''}<br>${ITEM[id].desc}</p>`).join('') : '<p>No items yet. Look for the gold doors.</p>')
      + syn.map(s => `<p class="syn"><em>${icon('sparkle')}</em><b>${s.name}</b><br>${s.desc}</p>`).join('');
    $('list').style.display = 'flex';
  };
  hud.gameOver = G => {
    $('over').querySelector('h1').textContent = 'Out of stuffing!';
    $('overtext').innerHTML = `You reached floor <b>${G.floorNum}</b>, cleared <b>${G.tally.rooms}</b> rooms and cut <b>${G.p.kills}</b> frogs in half.`
      + (G.p.carrots ? `<br>You found <b>${G.p.carrots}</b> carrot${G.p.carrots > 1 ? 's' : ''} (<b>${save.carrots}</b> in the bank).` : '')
      + (G.p.rabbits ? `<br>You saved <b>${G.p.rabbits}</b> rabbit${G.p.rabbits > 1 ? 's' : ''} (<b>${save.rescued.length}</b> in all).` : '')
      + `<br><span class="row">${G.owned.map(id => icon(id)).join('')}</span>`;
    setTimeout(() => { $('over').style.display = 'flex'; }, 900);
  };
  // the run is won: the graveyard's boss on the last floor is beaten
  hud.win = (G, bonus) => {
    $('over').querySelector('h1').textContent = 'You beat the frogs!';
    $('overtext').innerHTML = `${icon('wincup')}<br>All <b>${Math.min(G.floorNum, 12)}</b> floors cleared and Jiggle Jaggle beaten: <b>${G.tally.rooms}</b> rooms and <b>${G.p.kills}</b> frogs cut in half.`
      + `<br>A winner's prize: <b>${bonus}</b> carrots (<b>${save.carrots}</b> in the bank).`
      + (G.p.rabbits ? `<br>You saved <b>${G.p.rabbits}</b> rabbit${G.p.rabbits > 1 ? 's' : ''} (<b>${save.rescued.length}</b> in all).` : '')
      + `<br>Runs won: <b>${save.stats.wins}</b>`
      + `<br><span class="row">${G.owned.map(id => icon(id)).join('')}</span>`;
    $('over').style.display = 'flex';
  };
  return hud;
}
