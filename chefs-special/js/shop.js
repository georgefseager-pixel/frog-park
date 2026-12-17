// Shop: the screen between closing the restaurant and going out for the night. Spend the day's
// coins on night gear or on the restaurant, and pick which district to work tonight.
const Shop = (() => {
  let D, el, onDone = null, tab = 'night';
  const TABS = [['night', 'Night kit'], ['restaurant', 'Restaurant'], ['where', 'Where tonight']];

  function create(data) {
    D = data; el = document.getElementById('shop');
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.tab) tab = b.dataset.tab;
      else if (b.dataset.buy) { if (Upgrades.buy(b.dataset.buy)) Effects.sound('clink'); }
      else if (b.dataset.district) Save.district = b.dataset.district;
      else if (b.id === 'shop-go') return close();
      render();
    });
  }
  function open(done) { onDone = done; tab = 'night'; el.hidden = false; render(); }
  function close() { el.hidden = true; const d = onDone; onDone = null; if (d) d(); }

  function item(u) {
    const lv = Upgrades.level(u.id), n = Upgrades.next(u.id), have = u.levels[lv - 1];
    return '<div class="shop-item' + (n ? '' : ' maxed') + '"><div><b>' + u.name + '</b> <span class="pips">' + u.levels.map((l, i) => i < lv ? '●' : '○').join('') + '</span>' +
      '<p>' + (n ? n.text : 'All bought. ' + have.text) + '</p></div>' +
      (n ? '<button data-buy="' + u.id + '"' + (Save.money < n.cost ? ' disabled' : '') + '>' + n.cost + '<small>coins</small></button>' : '<em>Done</em>') + '</div>';
  }
  function where() {
    const now = Upgrades.district(), plan = Upgrades.nightPlan();
    return D.districts.map(d => {
      const ok = Upgrades.open(d), left = d.unlockNights - Save.goodNights;
      const kinds = [...new Set(d.species)].map(id => { const s = D.species.find(x => x.id === id); return '<i style="background:' + s.colour + '">' + s.flavour + '</i>'; }).join(' ');
      return '<div class="shop-item' + (d === now ? ' chosen' : '') + '"><div><b>' + d.name + '</b><p>' + d.blurb + '</p><p>' + kinds + '</p>' +
        (ok ? '' : '<p class="lock">Opens after ' + left + ' more night' + (left === 1 ? '' : 's') + ' you get home from.</p>') + '</div>' +
        (d === now ? '<em>Tonight</em>' : ok ? '<button data-district="' + d.id + '">Go here</button>' : '<em>Locked</em>') + '</div>';
    }).join('') + '<p class="shop-note">Tonight in ' + now.name + ': ' + plan.civilians + ' animals about, ' + plan.patrols.length + ' patrols. Nights played: ' + Save.nights + '. Stars so far: ' + Save.stars + '.</p>';
  }
  function render() {
    el.innerHTML = '<div id="shop-card"><div id="shop-head"><h1>Before tonight</h1><span id="shop-money">' + Save.money + ' coins</span></div>' +
      '<div id="shop-tabs">' + TABS.map(t => '<button data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>' +
      '<div id="shop-list">' + (tab === 'where' ? where() : D.upgrades.filter(u => u.group === tab).map(item).join('')) + '</div>' +
      '<button id="shop-go">Head out tonight</button></div>';
  }
  return { create, open, close, get isOpen() { return !el.hidden; } };
})();
