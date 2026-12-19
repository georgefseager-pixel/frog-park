// Hearts, items, map, banners and the menus.
import { ITEM, SYNERGIES } from './items.js';

const $ = id => document.getElementById(id);

export function createHud() {
  const hud = {};
  let lastHearts = '';
  hud.hearts = (hp, max) => {
    const k = hp + '/' + max; if (k === lastHearts) return; lastHearts = k;
    let h = '';
    for (let i = 0; i < max / 2; i++) h += `<i class="${hp >= i * 2 + 2 ? 'full' : hp >= i * 2 + 1 ? 'half' : 'empty'}">♥</i>`;
    $('hearts').innerHTML = h;
  };
  hud.items = owned => { $('items').innerHTML = owned.map(id => `<span>${ITEM[id].icon}</span>`).join(''); hud.owned = owned; };

  // banners queue up so a synergy shows after the item that caused it
  const queue = []; let showing = 0;
  hud.banner = (title, sub, secs = 2.5, special = false) => { queue.push({ title, sub, secs, special }); };
  hud.tick = dt => {
    showing -= dt;
    if (showing <= 0 && queue.length) {
      const b = queue.shift(), el = $('banner');
      el.innerHTML = `<b>${b.title}</b><span>${b.sub || ''}</span>`;
      el.className = 'show' + (b.special ? ' special' : ''); showing = b.secs;
      if (queue.length) showing = Math.min(showing, 1.6);
    } else if (showing <= 0) $('banner').className = '';
  };
  hud.boss = (name, frac) => {
    const el = $('boss');
    if (!name) { el.style.display = 'none'; return; }
    el.style.display = 'block'; $('bossname').textContent = name; $('bossfill').style.width = (frac * 100) + '%';
  };
  hud.fade = on => { $('fade').className = on ? 'on' : ''; };
  hud.hurt = () => { const el = $('hurt'); el.className = ''; void el.offsetWidth; el.className = 'on'; };

  hud.map = (floor, cur) => {
    const c = $('map'), g = c.getContext('2d'), rooms = [...floor.rooms.values()].filter(r => r.seen);
    const dpr = Math.min(devicePixelRatio || 1, 2); c.width = c.height = 96 * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, 96, 96);
    const cw = 14, ch = 10;
    for (const r of rooms) {
      const x = 48 + (r.gx - cur.gx) * (cw + 2) - cw / 2, y = 48 + (r.gy - cur.gy) * (ch + 2) - ch / 2;
      if (x < -cw || y < -ch || x > 96 || y > 96) continue;
      g.fillStyle = r === cur ? '#fff' : r.visited ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.28)';
      if (g.roundRect) { g.beginPath(); g.roundRect(x, y, cw, ch, 3); g.fill(); } else g.fillRect(x, y, cw, ch);
      const dot = r.type === 'boss' ? '#e5484d' : r.type === 'item' ? '#f5b700' : null;
      if (dot) { g.fillStyle = dot; g.beginPath(); g.arc(x + cw / 2, y + ch / 2, 3, 0, 7); g.fill(); }
    }
  };

  hud.showItems = () => {
    const owned = hud.owned || [];
    const syn = SYNERGIES.filter(s => s.needs.every(n => owned.includes(n)));
    $('listbody').innerHTML = (owned.length ? owned.map(id => `<p><em>${ITEM[id].icon}</em><b>${ITEM[id].name}</b><br>${ITEM[id].desc}</p>`).join('') : '<p>No items yet. Look for the gold doors.</p>')
      + syn.map(s => `<p class="syn"><em>✨</em><b>${s.name}</b><br>${s.desc}</p>`).join('');
    $('list').style.display = 'flex';
  };
  hud.gameOver = G => {
    $('overtext').innerHTML = `You reached floor <b>${G.floorNum}</b>, cleared <b>${G.tally.rooms}</b> rooms and cut <b>${G.p.kills}</b> frogs in half.<br><span>${(G.owned.map(id => ITEM[id].icon).join(' ')) || ''}</span>`;
    setTimeout(() => { $('over').style.display = 'flex'; }, 900);
  };
  return hud;
}
